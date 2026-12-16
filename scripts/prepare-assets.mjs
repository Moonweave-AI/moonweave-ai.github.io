import { createHash } from "node:crypto";
import { copyFile, mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";
import sharp from "sharp";
import subsetFont from "subset-font";

const require = createRequire(import.meta.url);
const directory = ".astro/optimized";
const digest = (...parts) =>
  parts
    .reduce((h, part) => h.update(part), createHash("sha256"))
    .digest("hex")
    .slice(0, 14);

// Keep the source font's variable weights and let the browser request only
// ranges present on the page. Vite fingerprints the resulting CSS and fonts.
async function fonts(dev) {
  const css = join(directory, "zh.css");
  if (dev) {
    await writeFile(
      css,
      '@import "@fontsource-variable/noto-sans-sc/wght.css";\n@import "@fontsource/noto-serif-sc/500.css";'
    );
    return;
  }
  const files = (await readdir("src", { recursive: true })).filter((f) =>
    /\.(?:mdx?|ts|json|astro)$/.test(f)
  );
  const sources = await Promise.all(files.map((f) => readFile(join("src", f), "utf8")));
  const characters = new Set(
    sources.join("").match(/[\p{Script=Han}\u2000-\u206f\u3000-\u303f\uff00-\uffef]/gu)
  );
  const points = Array.from(characters, (c) => c.codePointAt(0)).sort((a, b) => a - b);
  const rules = [];
  const pkg = "@fontsource-variable/noto-sans-sc";
  for (const [part, range] of Object.entries(require(pkg + "/unicode.json"))) {
    if (!part.startsWith("[")) continue;
    const ranges = range.split(",").map((v) =>
      v
        .slice(2)
        .split("-")
        .map((n) => parseInt(n, 16))
    );
    const used = points.filter((n) => ranges.some(([a, b = a]) => n >= a && n <= b));
    if (!used.length) continue;
    const index = part.slice(1, -1);
    const name = `noto-sans-sc-${index}-wght-normal.woff2`;
    const source = await readFile(require.resolve(pkg + "/files/" + name));
    const text = String.fromCodePoint(...used);
    const file = `sans-${digest(source, text)}.woff2`;
    if (!existsSync(join(directory, file))) {
      await writeFile(join(directory, file), await subsetFont(source, text, { targetFormat: "woff2" }));
    }
    const coverage = used.map((n) => "U+" + n.toString(16)).join(",");
    rules.push(
      `@font-face{font-family:"Noto Sans SC Variable";font-weight:100 900;font-display:swap;src:url(./${file}?no-inline) format("woff2");unicode-range:${coverage}}`
    );
  }
  // Only article titles use the Song face. Include punctuation and Latin titles.
  const titles = sources
    .flatMap((text) => text.match(/^title:[^\r\n]*(?:\r?\n[ \t]+[^\r\n]*)*/gm) || [])
    .join("");
  const serif = await readFile(
    require.resolve("@fontsource/noto-serif-sc/files/noto-serif-sc-chinese-simplified-500-normal.woff2")
  );
  const file = `serif-${digest(serif, titles)}.woff2`;
  if (!existsSync(join(directory, file))) {
    await writeFile(join(directory, file), await subsetFont(serif, titles, { targetFormat: "woff2" }));
  }
  rules.push(
    `@font-face{font-family:"Noto Serif SC";font-weight:500;font-display:swap;src:url(./${file}) format("woff2")}`
  );
  await writeFile(css, rules.join("\n"));
}

async function pictures() {
  const imports = [];
  const manifest = [];
  const images = (await readdir("public/media", { recursive: true })).filter((name) =>
    /\.(webp|png|jpe?g)$/i.test(name)
  );
  for (const name of images) {
    const original = await readFile(join("public/media", name));
    const image = sharp(original, { animated: false });
    const { width, pages } = await image.metadata();
    if (pages > 1) continue;
    const out = join(directory, "images");
    await mkdir(out, { recursive: true });
    const key = digest(original, sharp.versions.sharp, "webp-82");
    const variants = await Promise.all(
      [256, 512, 896, 1280]
        .filter((w) => width > w)
        .map(async (w) => {
          const file = `${w}-${key}.webp`;
          const target = join(out, file);
          const id = "img" + imports.length;
          imports.push(`import ${id} from "./images/${file}?url&no-inline";`);
          if (!existsSync(target))
            await image.clone().resize({ width: w }).webp({ quality: 82 }).toFile(target);
          return id + ' + " ' + w + 'w"';
        })
    );
    const url = "/media/" + name.replaceAll("\\", "/");
    variants.push(JSON.stringify(encodeURI(url) + " " + width + "w"));
    manifest.push(JSON.stringify(url) + ": [" + variants.join(",") + '].join(", ")');
  }
  const module = [
    ...imports,
    "export const sources: Record<string, string> = {",
    manifest.join(",\n"),
    "};"
  ].join("\n");
  await writeFile(join(directory, "pictures.ts"), module);
}

// Let Vite fingerprint the tab icons so cached favicons change with the artwork.
async function icons() {
  const svg = await readFile("public/favicon.svg");
  const raster = (size) => sharp(svg, { density: 288 }).resize(size, size).png().toBuffer();
  const [small, tab, touch] = await Promise.all([16, 32, 180].map(raster));
  await Promise.all([
    writeFile(join(directory, "moonweave-tab.svg"), svg),
    writeFile(join(directory, "moonweave-tab.png"), tab),
    writeFile(join(directory, "moonweave-touch.png"), touch)
  ]);

  // Clients that request /favicon.ico directly can choose a native 16 or 32 px PNG.
  const images = [small, tab];
  const header = Buffer.alloc(6 + 16 * images.length);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(images.length, 4);
  let offset = header.length;
  for (const [i, png] of images.entries()) {
    const entry = 6 + 16 * i;
    header[entry] = header[entry + 1] = png.readUInt32BE(16);
    header.writeUInt16LE(1, entry + 4);
    header.writeUInt16LE(32, entry + 6);
    header.writeUInt32LE(png.length, entry + 8);
    header.writeUInt32LE(offset, entry + 12);
    offset += png.length;
  }
  await writeFile(join(directory, "favicon.ico"), Buffer.concat([header, ...images]));
}

export function optimizeAssets() {
  return {
    name: "moonweave-assets",
    hooks: {
      "astro:config:setup": async ({ command }) => {
        if (command === "preview") return;
        await mkdir(directory, { recursive: true });
        await Promise.all([fonts(command !== "build"), pictures(), icons()]);
      },
      "astro:build:done": async ({ dir }) => {
        await copyFile(join(directory, "favicon.ico"), new URL("favicon.ico", dir));
      }
    }
  };
}
