import { test, expect } from "@playwright/test";
import { readFileSync, readdirSync } from "node:fs";

test("Project Kaguya has three directions, six research questions and a separate project list", async ({ page }) => {
  await page.goto("/zh/home/");
  await expect(page.locator(".scene-kicker")).toHaveText("我们是");
  await expect(page.locator(".opening-wish")).toContainText("彼此");
  await expect(page.locator(".directions dt")).toHaveText([
    "Agent · 智能体",
    "具身智能",
    "AI Infra · 基础设施"
  ]);
  await expect(page.locator("[data-work]")).toHaveCount(5);
  await expect(page.locator('a[href*="cantilune"]')).toHaveCount(0);
  await page.goto("/zh/kaguya/architecture/");
  await expect(page.getByRole("tab")).toHaveText(["自主", "记忆", "算力", "世界", "具身", "安全"]);
  await page.getByRole("tab", { name: "算力" }).click();
  const panel = page.getByRole("tabpanel");
  await expect(panel).toContainText("搭建算力集群");
  await expect(panel.locator('a[href*="/projects/"]')).toHaveCount(0);
  await panel.getByRole("link", { name: "查看五年计划" }).click();
  await expect(page).toHaveURL(/roadmap\/#track-compute-2026$/);
  await expect(page.locator("[data-track-name]")).toHaveText("算力");
  await expect(page.locator("#year-2026")).toContainText("AI Infra 研究尚未启动");
  await page.locator("#track-world-2030").click();
  await page.locator("[data-track-topic]").click();
  await expect(page).toHaveURL(/architecture\/#layer-3$/);
  await expect(page.getByRole("tab", { selected: true })).toHaveText("世界");
  await page.goto("/zh/projects/cantilune/");
  await expect(page).toHaveURL(/zh\/projects\/$/);
  await expect(page.locator(".project-feature")).toHaveCount(5);
});

test("the organization, research program and engineering projects have different homes", async ({ page }) => {
  await page.goto("/zh/home/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(/Moonweave\s*AI/);
  await page.locator(".opening a[href='/zh/kaguya/']").click();
  await expect(page.locator("h1")).toHaveText("辉夜计划");
  await page.locator(".page-head a[href='/zh/kaguya/architecture/']").click();
  await expect(page.locator(".nav-branch>a[aria-current]")).toHaveAttribute("href", "/zh/kaguya/");
  await page.locator(".desktop-nav summary[aria-label^=工程项目]").click();
  await page.locator(".desktop-nav [href='/zh/projects/virea/']").click();
  await expect(page.locator("h1")).toHaveText("VIREA");
  await expect(page.locator(".nav-branch>a[aria-current]")).toHaveAttribute("href", "/zh/projects/");
  await page.locator(".case-story a[href$='#layer-4']").click();
  await expect(page.locator(".desktop-nav [data-parent=kaguya]")).toHaveAttribute("href", "/zh/kaguya/");
  await expect(page.locator("main h1")).toHaveText("关于她的六个问题");
  await expect(page.locator("[data-tab][aria-selected=true]")).toHaveText("具身");
  await expect(page.locator("[data-return]")).toContainText("VIREA");
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await expect(page.locator("[data-return]")).toBeInViewport();
  await page.locator("[data-return]").click();
  await expect(page).toHaveURL(/projects\/virea\/$/);
  await page.locator(".site-header .brand").click();
  await expect(page).toHaveURL(/zh\/home\/$/);
});
test("changing language and going up from a question preserves the active node", async ({ page }) => {
  await page.goto("/zh/kaguya/architecture/");
  await page.getByRole("tab", { name: "记忆" }).click();
  await expect(page).toHaveURL(/#layer-1$/);
  await page.locator(".language").click();
  await page.locator("[data-language=ja]").click();
  await expect(page).toHaveURL(/ja\/kaguya\/architecture\/#layer-1$/);
  await expect(page.getByRole("tabpanel")).toHaveAttribute("id", "layer-1");
  await expect(page.locator("[data-tab][aria-selected=true]")).toHaveText("記憶");
  await page.getByRole("tabpanel").getByRole("link", { name: "Orsus" }).click();
  await expect(page).toHaveURL(/projects\/orsus\/$/);
  await page.locator("[data-return]").click();
  await expect(page.getByRole("tabpanel")).toHaveAttribute("id", "layer-1");
  await page.locator("[data-turn='-1']").click();
  await expect(page.getByRole("tabpanel")).toHaveAttribute("id", "layer-0");
  await page.locator("[data-turn='-1']").click();
  await expect(page.getByRole("tabpanel")).toHaveAttribute("id", "layer-5");
});
test("legacy pages preserve the year or layer, including after reload", async ({ page }) => {
  await page.goto("/zh/roadmap/#year-2029");
  await expect(page).toHaveURL(/zh\/kaguya\/roadmap\/#year-2029$/);
  await expect(page.getByRole("tabpanel")).toContainText("2029");
  await page.getByRole("tab", { name: "2027" }).click();
  await page.reload();
  await expect(page.getByRole("tabpanel")).toContainText("2027");
  await page.goto("/en/architecture/#layer-3");
  await expect(page.getByRole("tabpanel")).toHaveAttribute("id", "layer-3");
  await page.goto("/ja/project/vision/");
  await expect(page).toHaveURL(/ja\/kaguya\/vision\/$/);
});
test("every project leads to an internal case and a specific question in Project Kaguya", async ({ page }) => {
  await page.goto("/en/projects/");
  const targets = await page.locator(".project-feature").evaluateAll((links) => links.map((a) => a.pathname));
  expect(new Set(targets).size).toBe(5);
  for (const route of targets) {
    expect(route).toMatch(/^\/en\/projects\/[\w-]+\/$/);
    await page.goto(route);
    await expect(page.locator(".case-story a").first()).toHaveAttribute(
      "href",
      /^\/en\/kaguya\/architecture\//
    );
    await expect(page.locator(".case-file .button.primary")).toHaveAttribute(
      "href",
      /^https:\/\/github.com\/Moonweave-AI/
    );
    await expect(page.locator(".case-next a").first()).toHaveAttribute("href", /^\/en\/projects\/#/);
  }
});
test("returning from a story keeps its list filters and sort order", async ({ page }) => {
  await page.goto("/en/moonlog/");
  await page.locator("[data-filter-toggle]").click();
  await page.locator("[name='sort']").selectOption("oldest");
  await page.locator("[name='category']").selectOption({ index: 1 });
  const before = page.url();
  const rows = page.locator(".entry-row:visible");
  const activeSlugs = () => rows.evaluateAll((items) => items.map((item) => item.dataset.article));
  const original = await activeSlugs();
  await rows.first().click();
  await page.locator(".desktop-nav [data-parent=moonlog]").click();
  await expect(page).toHaveURL(before);
  await expect.poll(activeSlugs).toEqual(original);
  await expect(page.locator("[name=sort]")).toHaveValue("oldest");
});
test("interactive motion can pause, resume and settle on a rapidly changed choice", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  const issues = [];
  page.on("pageerror", (e) => issues.push(e.message));
  await page.goto("/zh/kaguya/architecture/");
  await expect(page.locator(".layer-sculpture.ready")).toBeVisible();
  const orb = page.locator(".orb");
  const rect = await orb.boundingBox();
  await page.mouse.move(rect.x + rect.width * 0.24, rect.y + rect.height * 0.5);
  await page.mouse.down();
  await page.mouse.move(rect.x + rect.width * 0.83, rect.y + rect.height * 0.44, { steps: 5 });
  await page.mouse.up();
  await page.locator(".orb-play").click();
  await expect(page.locator(".orb-play")).toHaveClass(/paused/);
  await page.locator(".orb-play").click();
  for (const i of [5, 2, 3, 1]) await page.getByRole("tab").nth(i).click();
  await expect(orb).toHaveAttribute("data-form", "1");
  await expect(page.locator("[data-tab][aria-selected=true]")).toHaveText("记忆");
  await page.getByRole("tabpanel").getByRole("link", { name: "Orsus" }).click();
  await expect(page).toHaveURL(/projects\/orsus\/$/);
  await page.goBack();
  await expect(page.getByRole("tabpanel")).toHaveAttribute("id", "layer-1");
  expect(issues).toEqual([]);
});
test("project browsing survives back navigation and locale switch", async ({ page }) => {
  await page.goto("/zh/home/");
  await page.locator('[data-step="1"]').click();
  await page.locator(".scene-text.active .inline-link").click();
  await expect(page).toHaveURL(/projects\/virea\/$/);
  await page.goBack();
  await expect(page.locator(".scene-text.active h3")).toHaveText("VIREA");
  await page.locator(".language").click();
  await page.locator("[data-language=en]").click();
  await expect(page.locator(".scene-text.active h3")).toHaveText("VIREA");
});

test("pages and redirects share versioned tab and touch icons", async ({ page }) => {
  await page.goto("/zh/about/");
  const icons = await page.locator('head link[rel="icon"], head link[rel="apple-touch-icon"]')
    .evaluateAll(links => links.map(link => new URL(link.href).pathname));
  expect(icons).toEqual([
    expect.stringMatching(/^\/_astro\/moonweave-tab\.[\w-]+\.png$/),
    expect.stringMatching(/^\/_astro\/moonweave-tab\.[\w-]+\.svg$/),
    expect.stringMatching(/^\/_astro\/moonweave-touch\.[\w-]+\.png$/)
  ]);
  expect(readFileSync("dist" + icons[1]).equals(readFileSync("public/favicon.svg"))).toBe(true);
  for (const [file, size] of [[icons[0], 32], [icons[2], 180]]) {
    const png = readFileSync("dist" + file);
    expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([size, size]);
  }
  const ico = readFileSync("dist/favicon.ico");
  expect([ico.readUInt16LE(2), ico.readUInt16LE(4)]).toEqual([1, 2]);
  for (const file of readdirSync("dist", { recursive: true })) {
    if (!file.endsWith(".html")) continue;
    const html = readFileSync("dist/" + file, "utf8");
    const paths = [...html.matchAll(/<link rel="(?:apple-touch-)?icon" [^>]*href="([^"]+)"/g)];
    expect(paths.map(match => match[1]), file).toEqual(icons);
  }
});

test("all generated anchors and paths resolve without internal redirect links", async () => {
  const pages = new Map();
  for (const file of readdirSync("dist", { recursive: true })) {
    const path = "/" + file.replaceAll("\\", "/");
    if (!path.endsWith("/index.html")) continue;
    const content = readFileSync("dist" + path, "utf8");
    pages.set(path.replace(/index\.html$/, ""), content);
  }
  const problems = [];
  let checked = 0,
    redirects = 0;
  const sitemap = readFileSync("dist/sitemap-0.xml", "utf8");
  for (const [url, body] of pages) {
    if (!body.includes("<main id=")) {
      if (url.split("/").filter(Boolean).length < 2) continue;
      redirects++;
      const path = body.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
      if (!path) {
        problems.push([url, "no destination"]);
        continue;
      }
      const dest = new URL(path);
      const canonical = pages.get(dest.pathname);
      if (!canonical?.includes("<main id=") || dest.pathname.split("/")[1] !== url.split("/")[1])
        problems.push([url, "redirect"]);
      if (dest.hash && !canonical?.includes('id="' + dest.hash.slice(1) + '"'))
        problems.push([url, "redirect anchor"]);
      if (sitemap.includes(url + "</loc>")) problems.push([url, "old URL in sitemap"]);
      continue;
    }
    checked++;
    if (!sitemap.includes(url + "</loc>")) problems.push([url, "missing from sitemap"]);
    if (url.split("/").filter(Boolean).length > 3) problems.push([url, "more than two levels"]);
    if (body.includes('class="route-bar"') || (!url.endsWith("/home/") && !body.includes("data-return")))
      problems.push([url, "unexpected second bar or missing return link"]);
    const ids = Array.from(body.matchAll(/\sid="([^"]+)"/g), (m) => m[1]);
    if (new Set(ids).size !== ids.length) problems.push([url, "duplicate id"]);
    for (const [, href] of body.matchAll(/<a\s[^>]*?href="([^"]+)"/g)) {
      const resolved = new URL(href, "https://moonweave-ai.github.io" + url);
      if (!href.startsWith("/") && !href.startsWith("#")) continue;
      const target = pages.get(resolved.pathname);
      if (!target || !target.includes("<main id=")) problems.push([url, href, "route"]);
      else if (resolved.hash && !target.includes('id="' + decodeURIComponent(resolved.hash.slice(1)) + '"'))
        problems.push([url, href, "anchor"]);
    }
  }
  expect(checked).toBeGreaterThanOrEqual(81);
  expect(redirects).toBe(66);
  expect(problems.slice(0, 20)).toEqual([]);
});

test("a shared question and a policy open inline with an explicit parent on mobile", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/zh/architecture/memory-weave/");
  await expect(page).toHaveURL(/zh\/kaguya\/architecture\/#layer-1$/);
  await expect(page.locator("main h1")).toHaveText("关于她的六个问题");
  await expect(page.locator("[data-tab][aria-selected=true]")).toHaveText("记忆");
  await expect(page.locator("[data-return]")).toHaveAttribute("href", "/zh/kaguya/");
  await page.locator(".mobile-nav summary").click();
  await page.locator(".mobile-nav a[href='/zh/kaguya/roadmap/']").click();
  await expect(page.locator("main h1")).toHaveText("五年路线图");
  await page.goto("/zh/governance/safety/");
  await expect(page).toHaveURL(/zh\/governance\/#safety$/);
  await expect(page.locator("#safety h2")).toBeInViewport();
  await expect(page.locator("#safety:target")).toHaveAttribute("data-policy", "实验安全");
  await page.locator(".agreements nav a[href='#data-transparency']").click();
  await expect(page.locator("#data-transparency:target")).toHaveAttribute("data-policy", "数据使用");
  await page.locator("[data-return]").click();
  await expect(page).toHaveURL(/zh\/about\/$/);
});
test("a cross-section return restores the inbound location without a loop", async ({ page }) => {
  await page.goto("/zh/projects/virea/");
  await page.locator(".case-story a").first().click();
  await expect(page.locator("[data-return]")).toContainText("VIREA");
  await page.reload();
  await expect(page.locator("[data-return]")).toHaveAttribute("href", "/zh/projects/virea/");
  await page.getByRole("tab", { name: "记忆" }).click();
  await page.locator("[data-return]").click();
  await expect(page).toHaveURL(/projects\/virea\/$/);
  await expect(page.locator("[data-return]")).toHaveAttribute("href", "/zh/projects/#virea");
  await page.locator("[data-return]").click();
  await expect(page).toHaveURL(/projects\/#virea$/);
  await expect(page.locator("[data-return]")).toBeHidden();
  await expect(page.locator(".site-header .brand")).toHaveAttribute("href", "/zh/home/");
});

test("side covers select, drags settle, and only the front cover opens a project", async ({ page }) => {
  await page.goto("/zh/home/");
  const covers = page.locator(".pictures");
  await covers.scrollIntoViewIfNeeded();
  const side = page.locator('.sleeve[data-offset="1"] .side-pick span');
  await side.click();
  await expect(page.locator(".scene-text.active h3")).toHaveText("VIREA");
  await expect(page).toHaveURL(/home\/\?work=virea/);
  const box = await covers.boundingBox();
  const y = box.y + box.height * 0.48;
  await page.mouse.move(box.x + box.width * 0.55, y);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * 0.27, y, { steps: 7 });
  await page.mouse.up();
  await expect(page.locator(".scene-text.active h3")).toHaveText("Moonweave Agent Ontology");
  await expect(page).toHaveURL(/home\/\?work=agent-ontology/);
  await page.locator(".work-image.active").click();
  await expect(page).toHaveURL(/projects\/agent-ontology\/$/);
  await page.locator("[data-return]").click();
  await expect(page.locator(".scene-text.active h3")).toHaveText("Moonweave Agent Ontology");
});
test("the research matrix links a topic and year, preserving the choice across visits", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/zh/kaguya/roadmap/");
  const grid = page.locator("[data-track-map]");
  await expect(grid.locator("[data-cell]")).toHaveCount(30);
  await grid.locator("#track-memory-2027").click();
  await expect(page.locator("[data-track-name]")).toHaveText("记忆");
  await expect(page.locator("[data-track-year]")).toHaveText("2027");
  await expect(grid.locator("[data-track-plan]")).toContainText("旧摘要");
  await grid.locator("#track-memory-2027").press("ArrowRight");
  await expect(page).toHaveURL(/#track-memory-2028$/);
  await expect(grid.locator("[data-track-plan]")).toContainText("亲历");
  await page.locator(".language").click();
  await page.locator("[data-language=en]").click();
  await expect(page).toHaveURL(/en\/kaguya\/roadmap\/#track-memory-2028$/);
  await expect(grid.locator("[data-track-plan]")).toContainText("hearsay");
  await grid.locator("[data-track-topic]").click();
  await expect(page).toHaveURL(/architecture\/#layer-1$/);
  await page.locator("[data-return]").click();
  await expect(page).toHaveURL(/roadmap\/#track-memory-2028$/);
  await grid.locator("[data-track-annual]").click();
  await expect(page.getByRole("tabpanel")).toContainText("2028");
});

test("each repository marker identifies a real dated row and opens it even after filtering", async ({
  page
}) => {
  await page.goto("/zh/repositories/");
  const marks = page.locator(".month-marks a");
  await expect(marks).toHaveCount(8);
  const data = await marks.evaluateAll((links) =>
    links.map((a) => [
      a.hash,
      a.getAttribute("aria-label"),
      document.getElementById(a.hash.slice(1))?.querySelector("time")?.dateTime
    ])
  );
  for (const [, label, date] of data) {
    expect(label).toContain(date);
  }
  await page.locator('[data-key="agents"]').click();
  await page.locator('.month-marks a[href="#virea"]').click();
  await expect(page.locator(".repo-row#virea")).toBeVisible();
  await expect(page.locator(".repo-row#virea")).toBeInViewport();
});

test("research layout and order are retained across article and locale changes", async ({ page }) => {
  await page.goto("/zh/research/");
  await page.locator("[data-filter-toggle]").click();
  await page.locator("[data-view-option=list]").click();
  await page.locator("[name=sort]").selectOption("oldest");
  const before = page.url();
  const first = page.locator(".entry-row:visible").first();
  const key = await first.getAttribute("data-article");
  await first.click();
  await expect(page.locator(".article-front [data-cover]")).toHaveAttribute("data-cover", key);
  await page.locator("[data-return]").click();
  await expect(page).toHaveURL(before);
  await expect(page.locator("[data-article-list]")).toHaveAttribute("data-view", "list");
  await expect(first).toHaveAttribute("data-article", key);
  await page.locator(".language").click();
  await page.locator("[data-language=en]").click();
  await expect(page.locator("[data-view-option=list]")).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("[name=sort]")).toHaveValue("oldest");
  await page.locator("[data-view-option=grid]").click();
  await expect(page.locator("[data-article-list]")).toHaveAttribute("data-view", "grid");
});

test("Moonlog keeps the selected month on return and resets an empty search", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/zh/moonlog/?month=2026-12");
  const visible = page.locator(".entry-row:visible");
  const total = await page.locator("[data-article]").count();
  await expect(page.locator("[name=month]")).toHaveValue("2026-12");
  await expect(visible.first()).toHaveAttribute("data-month", "2026-12");
  await page.locator("[name=month]").selectOption("2026-06");
  const june = await page.locator('[data-month="2026-06"]').count();
  await expect(visible).toHaveCount(june);
  await expect(visible.first().locator("time")).toHaveAttribute("datetime", /^2026-06/);
  const listing = page.url();
  await visible.first().click();
  await page.locator(".return-articles").click();
  await expect(page).toHaveURL(listing);
  await expect(visible).toHaveCount(june);
  await page.locator("[name=query]").fill("empty-result-xyz");
  await expect(page.locator("[data-empty]")).toBeVisible();
  await page.locator("[data-reset]").click();
  await expect(visible).toHaveCount(total);
  await expect(page.locator("[name=query]")).toBeFocused();
});

test("an article preserves list filters even before navigation scripts load", async ({ page }) => {
  let release;
  const hold = new Promise((resolve) => {
    release = resolve;
  });
  await page.route("**/*.js", async (route) => {
    if (page.url().includes("/moonlog/interface-redesign/")) await hold;
    await route.continue();
  });
  await page.goto("/zh/moonlog/?month=2026-12");
  await page.locator("[name=month]").selectOption("2026-06");
  const listing = page.url();
  try {
    await page.locator('[data-article="interface-redesign"]').click({ noWaitAfter: true });
    const bottom = page.locator(".return-articles");
    await expect(bottom).toHaveJSProperty("href", listing);
    await expect(page.locator("[data-return]")).toHaveJSProperty("href", listing);
  } finally {
    release();
  }
  await page.waitForLoadState("domcontentloaded");
});

test("About connects engineering projects to Project Kaguya without adding a new depth", async ({ page }) => {
  await page.goto("/zh/about/");
  const selector = page.locator("[data-example]");
  await expect(selector).toHaveCount(5);
  await selector.first().click();
  await selector.first().press("ArrowDown");
  await expect(page.locator("[data-idea]:visible h3")).toHaveText("VIREA");
  await expect(page.locator("[data-example=virea]")).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".goal")).toHaveAttribute("href", "/zh/kaguya/");
  await page.locator("[data-idea]:visible a").click();
  await expect(page).toHaveURL(/projects\/virea\/$/);
  await expect(page.locator(".desktop-nav [data-parent=projects]")).toHaveAttribute("href", "/zh/projects/");
  await expect(page.locator("[data-return]")).toHaveAttribute("href", "/zh/about/#explore-virea");
  await page.locator("[data-return]").click();
  await expect(page.locator("[data-example=virea]")).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("[data-idea=virea]")).toBeVisible();
  await page.reload();
  await expect(page.locator("[data-wire=virea]")).toHaveClass(/active/);
});

test("the research spread preserves its selection in a shared URL, in another language and after reading", async ({
  page
}) => {
  await page.goto("/zh/research/");
  const current = page.locator("[data-note]:visible");
  const order = await page
    .locator("[data-article]")
    .evaluateAll((items) => items.map((item) => item.dataset.article));
  await page.locator('[data-turn="1"]').click();
  await expect(current).toHaveAttribute("data-note", order[1]);
  expect(new URL(page.url()).searchParams.get("note")).toBe(order[1]);
  await page.locator('[data-turn="1"]').press("ArrowRight");
  await expect(current).toHaveAttribute("data-note", order[2]);
  // The most recently published note might not have an English translation yet.
  await page.goto("/zh/research/?note=embodiment-gates");
  await expect(current).toHaveAttribute("data-note", "embodiment-gates");
  await page.locator(".language").click();
  await page.locator("[data-language=en]").click();
  // The same note is visible on both sides of the in-document swap.
  await expect(page).toHaveURL(/\/en\/research\/\?note=embodiment-gates$/);
  await expect(current).toHaveAttribute("data-note", "embodiment-gates");
  const from = page.url();
  await current.click();
  await expect(page.locator(".article-image img")).toHaveAttribute("src", "/media/balance.webp");
  await page.locator(".paper-byline a").click();
  await expect(page.locator(".article-prose")).toBeInViewport();
  await page.locator(".return-articles").click();
  await expect(page).toHaveURL(from);
  await expect(current).toHaveAttribute("data-note", "embodiment-gates");
  await page.locator('[data-turn="1"]').click();
  await expect(current).not.toHaveAttribute("data-note", "embodiment-gates");
});
test("a swipe turns the illustrated page without opening an article, and search still covers tags", async ({
  page
}) => {
  await page.setViewportSize({ width: 390, height: 820 });
  await page.goto("/zh/research/");
  const next = await page.locator("[data-article]").nth(1).getAttribute("data-article");
  const rect = await page.locator("[data-note]:visible .entry-image").boundingBox();
  await page.mouse.move(rect.x + rect.width * 0.8, rect.y + rect.height / 2);
  await page.mouse.down();
  await page.mouse.move(rect.x + rect.width * 0.2, rect.y + rect.height / 2, {
    steps: 6
  });
  await page.mouse.up();
  await expect(page.locator("[data-note]")).toHaveAttribute("data-note", next);
  expect(new URL(page.url()).searchParams.get("note")).toBe(next);
  await page.locator("[data-filter-toggle]").click();
  await page.locator("[name=query]").fill("provenance");
  await expect(page.locator('[data-article="media-provenance"]')).toBeVisible();
  const matching = await page.locator(".entry-row:visible").count();
  await expect(page.locator("[data-result-count]")).toHaveText(String(matching));
  await expect(page.locator("[data-note]:visible")).toHaveCount(1);
});
test("question panels from About follow a note and return to the same explanation", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/zh/about/");
  const question = page.locator("[data-question]").nth(1);
  const title = await question.locator("strong").textContent();
  const id = await question.getAttribute("id");
  const answer = page.locator(".study-part").nth(1).locator(".study-part-body a");
  await question.click();
  await expect(page.locator("[data-question][aria-expanded=true]")).toHaveCount(1);
  expect(new URL(page.url()).hash).toBe("#" + id);
  await answer.click();
  await expect(page.locator("main h1")).toHaveText(title);
  await expect(page.locator("[data-return]")).toContainText("关于我们");
  await page.locator("[data-return]").click();
  await expect(question).toHaveAttribute("aria-expanded", "true");
  await page.reload();
  await expect(answer).toBeVisible();
});
test("home uses one canonical link per publication and a scrollable small-screen research row", async ({
  page
}) => {
  await page.setViewportSize({ width: 390, height: 820 });
  await page.goto("/zh/home/");
  await expect(page.locator(".dispatches .prints .publication")).toHaveCount(3);
  await expect(page.locator(".dispatches .briefs .publication")).toHaveCount(4);
  const last = page.locator(".dispatches .prints .publication").last();
  await last.focus();
  await expect(last).toBeInViewport();
  const target = await last.getAttribute("href");
  const cover = await last.locator("[data-cover]").getAttribute("data-cover");
  await last.press("Enter");
  await expect(page).toHaveURL(target);
  await expect(page.locator(".article-front .article-image [data-cover]")).toHaveAttribute(
    "data-cover",
    cover
  );
  await page.locator("[data-return]").click();
  await expect(page).toHaveURL(/zh\/home\/$/);
});
