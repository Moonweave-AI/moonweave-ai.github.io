import { test, expect } from "@playwright/test";
import { readdirSync, readFileSync } from "node:fs";

const languages = ["en", "zh", "ja"];
const pages = (lang) =>
  readdirSync("dist/" + lang, { recursive: true })
    .map((file) => file.replaceAll("\\", "/"))
    .filter((file) => file.endsWith("/index.html"))
    .map((file) => file.replace(/index\.html$/, ""))
    .filter((file) => readFileSync(`dist/${lang}/${file}index.html`, "utf8").includes("<main id="));

const allPaths = new Set(languages.flatMap((lang) => pages(lang).map((path) => "/" + lang + "/" + path)));

for (const lang of languages) {
  test(lang + " pages, internal destinations and responsive layout", async ({ page }) => {
    test.setTimeout(180000);
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    const paths = new Set(pages(lang).map((path) => "/" + lang + "/" + path));
    expect(paths.size).toBeGreaterThanOrEqual(27);
    for (const path of paths) {
      const response = await page.goto(path);
      expect(response?.status(), path).toBe(200);
      await expect(page.locator("html")).toHaveAttribute("lang", lang);
      await expect(page.locator("main h1")).toHaveCount(1);
      const links = await page.locator("a").evaluateAll((nodes) => nodes.map((a) => a.getAttribute("href")));
      for (const link of links) {
        const resolved = new URL(link, page.url());
        if (resolved.origin !== new URL(page.url()).origin && resolved.protocol === "https:") continue;
        const target = decodeURIComponent(resolved.pathname);
        if (!allPaths.has(target)) errors.push([path, link]);
      }
      for (const width of [320, 375, 768, 1280, 1920]) {
        await page.setViewportSize({ width, height: 900 });
        const measurement = await page.evaluate(async () => {
          await document.fonts.ready;
          const brand = document.querySelector(".brand").getBoundingClientRect();
          const tools = document.querySelector(".tools").getBoundingClientRect();
          const header = document.querySelector(".site-header");
          const back = header.querySelector("[data-return]:not([hidden])")?.getBoundingClientRect();
          const nav = document.querySelector(".desktop-nav").getBoundingClientRect();
          return {
            width: document.documentElement.scrollWidth,
            fits:
              !header.querySelector(".route-bar") &&
              header.clientHeight <= 80 &&
              (!back || (back.width >= 44 && back.right <= (nav.width ? nav.left : tools.left) + 1)) &&
              brand.right <= tools.left &&
              tools.right <= innerWidth + 1 &&
              (!nav.width || (nav.left >= brand.right && nav.right <= tools.left))
          };
        });
        if (!measurement.fits || measurement.width !== width) errors.push([path, width, measurement]);
      }
    }
    expect(errors).toEqual([]);
  });
}

test("language redirect, mobile menu and matching translated article", async ({ browser, baseURL }) => {
  const page = await browser.newPage({
    baseURL,
    locale: "zh-CN",
    viewport: { width: 375, height: 812 },
    hasTouch: true
  });
  await page.goto("/");
  await expect(page).toHaveURL(/\/zh\/home\//);
  await page.locator('[data-step="1"]').tap();
  await expect(page.locator(".scene-text.active h3")).toHaveText("VIREA");
  await page.locator('[data-step="-1"]').tap();
  await expect(page.locator(".scene-text.active h3")).toHaveText("Orsus");
  await expect(page.locator("h1")).toContainText("Moonweave");
  await page.locator(".mobile-nav summary").tap();
  await page.locator(".mobile-nav a[href='/zh/moonlog/']").tap();
  await page.locator('[data-article="december-2026"]').tap();
  // The list has its own language menu until the article replaces it.
  await expect(page).toHaveURL(/\/zh\/moonlog\/december-2026\/$/);
  await expect(page.locator(".article-prose h2")).toHaveCount(3);
  await page.locator(".language").tap();
  await page.locator(".choices a[lang=ja]").tap();
  await expect(page).toHaveURL(/\/ja\/moonlog\/december-2026\//);
  await expect(page.locator(".article-prose h2")).toHaveCount(3);
  await page.close();
});

test("navigation, global search and same-page project filters", async ({ page }) => {
  await page.goto("/en/home/");
  await page.keyboard.press("Control+k");
  const search = page.getByRole("dialog");
  await search.getByRole("searchbox").fill("ontotect");
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/projects\/ontotect\//);
  await page.locator(".case-story a[href*=repositories]").click();
  await expect(page).toHaveURL(/repositories\/#Ontotect/);
  await page.getByRole("button", { name: "Embodiment", exact: true }).click();
  await expect(page.locator(".repo-row:visible")).toHaveCount(1);
  await page.getByRole("button", { name: "All", exact: true }).click();
  await expect(page.locator(".repo-row:visible")).toHaveCount(8);
  await page.keyboard.press("Control+k");
  await search.getByRole("searchbox").fill("qwerty-none");
  await expect(search.getByRole("status")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(search).not.toBeVisible();
  await page.locator("[data-search-open]").click();
  await page.keyboard.press("Escape");
  await expect(page.locator("[data-search-open]")).toBeFocused();
});

test("persistent theme and system changes", async ({ page }) => {
  await page.goto("/zh/kaguya/architecture/");
  const root = page.locator("html");
  for (const name of ["light", "dark", "system"]) {
    await page.locator(".tools .dropdown").last().locator("summary").click();
    await page.locator('[data-theme-set="' + name + '"]').click();
    await expect(root).toHaveAttribute("data-theme-choice", name);
    if (name === "system") break;
    await page.reload();
    await expect(root).toHaveAttribute("data-theme", name);
  }
  await page.emulateMedia({ colorScheme: "dark" });
  await expect(root).toHaveAttribute("data-theme", "dark");
  await page.emulateMedia({ colorScheme: "light" });
  await expect(root).toHaveAttribute("data-theme", "light");
});

test("keyboard selection on system map and timeline", async ({ page }) => {
  await page.goto("/en/kaguya/architecture/");
  const tabs = page.getByRole("tab");
  await tabs.first().focus();
  await page.keyboard.press("ArrowRight");
  await expect(tabs.nth(1)).toHaveAttribute("aria-selected", "true");
  await expect(page.getByRole("tabpanel").locator(".example")).toBeVisible();
  await expect(page).toHaveURL(/architecture\/#layer-1$/);
  await page.goto("/ja/kaguya/roadmap/");
  await tabs.nth(1).click();
  await page.keyboard.press("End");
  await expect(page.getByRole("tabpanel")).toContainText("2030");
  await page.locator(".full-plan summary").click();
  await expect(page.getByRole("table").locator("tbody tr")).toHaveCount(6);
});

test("filter, sort, reset and read entries", async ({ page }) => {
  await page.goto("/en/moonlog/");
  const entries = page.locator(".entry-row:visible");
  const form = page.locator("[data-article-filters]");
  await expect(form).toBeHidden();
  await page.locator("[data-filter-toggle]").click();
  const total = await entries.count();
  await form.getByRole("searchbox").fill("nonsense404");
  await expect(entries).toHaveCount(0);
  await page.locator("[data-reset]").click();
  await expect(entries).toHaveCount(total);
  await form.locator("[name=sort]").selectOption("oldest");
  const dates = await entries.evaluateAll((items) => items.map((item) => Number(item.dataset.date)));
  expect(dates).toEqual([...dates].sort((a, b) => a - b));
  const story = page.locator('[data-article="december-2026"]');
  const category = await story.getAttribute("data-category");
  const matching = await entries.evaluateAll(
    (items, value) => items.filter((item) => item.dataset.category === value).length,
    category
  );
  await form.locator("[name=category]").selectOption(category);
  await expect(entries).toHaveCount(matching);
  await story.click();
  await page.locator(".article-toc a").last().click();
  await expect(page).toHaveURL(/#.+/);
});

test("reduced motion avoids engine download and preserves project browsing", async ({ page }) => {
  const downloads = [];
  page.on("request", (req) => {
    if (/\/(weave|three-).*\.js/.test(req.url())) downloads.push(req.url());
  });
  await page.goto("/en/home/");
  await page.getByRole("button", { name: "Next project" }).click();
  await expect(page.locator(".scene-text.active h3")).toHaveText("VIREA");
  await page.keyboard.press("ArrowRight");
  await expect(page.locator(".scene-text.active h3")).toHaveText("Moonweave Agent Ontology");
  await expect(page.locator("[data-motion]")).toBeHidden();
  expect(downloads).toEqual([]);
});

test("WebGL scene renders, responds to motion controls and honors preference changes", async ({ page }) => {
  const errors = [];
  await page.addInitScript(() => {
    const draw = WebGL2RenderingContext.prototype.drawArrays;
    let count = 0;
    Object.defineProperty(window, "skyFrames", { get: () => count });
    WebGL2RenderingContext.prototype.drawArrays = function (...args) {
      if (this.canvas.hasAttribute("data-sky")) count++;
      return draw.apply(this, args);
    };
  });
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(msg.text());
  });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/en/home/");
  await expect(page.locator("[data-sky].ready")).toBeVisible();
  await page.mouse.click(900, 350);
  await page.getByRole("button", { name: "Pause motion" }).click();
  await page.getByRole("button", { name: "Play motion" }).click();
  await page.locator(".system-map").evaluate((node) =>
    node.scrollIntoView({ block: "center", behavior: "instant" })
  );
  const drawCount = () => page.evaluate(() => Reflect.get(window, "skyFrames"));
  const moving = await drawCount();
  await expect.poll(drawCount).toBeGreaterThan(moving);
  await page.locator("[data-immerse]").hover();
  await expect(page.locator("[data-motion]")).toBeVisible();
  await page.locator("[data-motion]").click();
  await expect(page.locator("[data-voyage]")).toHaveClass(/still/);
  const frozen = await drawCount();
  await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
  expect(await drawCount()).toBe(frozen);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await page.locator("[data-motion]").click();
  await expect.poll(drawCount).toBeGreaterThan(frozen);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.locator("[data-motion]")).toBeHidden();
  expect(errors).toEqual([]);
});

test("no scripts still exposes the architecture, roadmap and navigation", async ({ browser, baseURL }) => {
  const page = await browser.newPage({ baseURL, javaScriptEnabled: false });
  await page.goto("/zh/kaguya/architecture/");
  await expect(page.locator("[data-panel]:visible")).toHaveCount(6);
  await page.goto("/en/kaguya/roadmap/");
  await expect(page.locator("[data-panel]:visible")).toHaveCount(5);
  await page.goto("/zh/home/");
  await expect(page.locator("h1")).toBeVisible();
  await expect(page.locator(".scene-plate").first()).toBeVisible();
  await page.close();
});

test("the six layer selections update one WebGL scene", async ({ page }) => {
  const errors = [];
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/zh/kaguya/architecture/");
  await expect(page.locator(".layer-sculpture.ready")).toBeVisible();
  const tabs = page.getByRole("tab");
  for (let i = 0; i < 6; i++) {
    await tabs.nth(i).click();
    await expect(page.getByRole("tabpanel")).toHaveAttribute("id", "layer-" + i);
  }
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.locator(".layer-sculpture.ready")).toHaveCount(0);
  await expect(page.locator(".orbits")).toHaveCSS("opacity", "1");
  expect(errors).toEqual([]);
});

test("unavailable WebGL leaves artwork, navigation and tabs intact", async ({ page }) => {
  await page.addInitScript(() => {
    const getContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (kind, ...args) {
      return kind === "webgl2" ? null : getContext.call(this, kind, ...args);
    };
  });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/zh/home/");
  await expect(page.locator("[data-motion]")).toBeHidden();
  await page.locator('[data-step="1"]').click();
  await expect(page.locator(".scene-text.active h3")).toHaveText("VIREA");
  await page.getByRole("tab").last().click();
  await expect(page.locator(".orbits")).toHaveCSS("opacity", "1");
  await expect(page.getByRole("tabpanel")).toHaveAttribute("id", "layer-5");
});
