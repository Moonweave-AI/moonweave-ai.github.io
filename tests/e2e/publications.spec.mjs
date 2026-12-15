import { test, expect } from "@playwright/test";
import { readdirSync } from "node:fs";

for (const section of ["moonlog", "research"]) {
  test(
    section + " has one entry per published page and feeds the home page in date order",
    async ({ page }) => {
      await page.goto("/zh/" + section + "/");
      await expect(page.locator(".site-header")).toHaveCount(1);
      await expect(page.locator(".route-bar")).toHaveCount(0);
      await expect(page.locator(".return-link")).toBeHidden();
      await expect(page.locator("[data-article-filters]")).toBeHidden();
      const published = readdirSync("dist/zh/" + section, { withFileTypes: true })
        .filter((entry) => entry.isDirectory())
        .map((entry) => entry.name);
      const links = await page.locator("main [data-article]").evaluateAll((items) =>
        items.map((item) => ({
          slug: item.dataset.article,
          path: item.pathname,
          date: Number(item.dataset.date),
          title: item.querySelector("h2").textContent
        }))
      );
      expect(links.map((link) => link.slug).sort()).toEqual(published.sort());
      const dates = links.map((link) => link.date);
      expect(dates).toEqual([...dates].sort((a, b) => b - a));
      expect(await page.locator('main a[href^="/zh/' + section + '/"]').count()).toBe(links.length);
      await page.goto("/zh/home/");
      const rows = page.locator(section === "research" ? ".dispatches .prints a" : ".dispatches .briefs a");
      const actual = await rows.evaluateAll((items) =>
        items.map((a) => [a.pathname, a.querySelector("h3").textContent])
      );
      expect(actual).toEqual(links.slice(0, section === "research" ? 3 : 4).map((a) => [a.path, a.title]));
    }
  );
}

test("mobile research keeps the same tap target and one of each note when turning repeatedly", async ({
  page
}) => {
  await page.setViewportSize({ width: 375, height: 820 });
  await page.goto("/zh/research/");
  await page.evaluate(() => document.fonts.ready);
  const order = await page
    .locator("[data-article]")
    .evaluateAll((items) => items.map((item) => item.dataset.article));
  const button = page.locator('[data-turn="1"]');
  const first = await button.boundingBox();
  for (let i = 1; i <= order.length; i++) {
    await button.click();
    await page.evaluate(() => document.fonts.ready);
    await expect(page.locator("[data-note]")).toHaveAttribute("data-article", order[i % order.length]);
    const target = await button.boundingBox();
    expect(Math.abs(target.y - first.y)).toBeLessThan(2);
    expect(target.height).toBeGreaterThanOrEqual(44);
    const remaining = await page
      .locator("[data-article]:visible")
      .evaluateAll((items) => items.map((item) => item.dataset.article));
    expect(remaining).toEqual([
      order[i % order.length],
      ...order.filter((name) => name !== order[i % order.length])
    ]);
  }
  await page.locator("[data-note]").click();
  await expect(page.locator(".article-prose")).toBeVisible();
  const sections = await page.locator(".article-prose :is(h1,h2,h3)").count();
  if (sections) {
    await expect(page.locator(".contents")).not.toHaveAttribute("open", "");
    await page.locator(".contents summary").click();
    await expect(page.locator(".article-toc a")).toHaveCount(sections);
    await expect(page.locator(".article-toc a").first()).toBeVisible();
  } else {
    await expect(page.locator(".contents")).toHaveCount(0);
  }
  await page.locator("[data-return]").click();
  await expect(page.locator("h1")).toHaveText("研究笔记");
});

test("both archives remain useful without JavaScript", async ({ browser, baseURL }) => {
  const page = await browser.newPage({
    baseURL,
    javaScriptEnabled: false,
    viewport: { width: 375, height: 812 }
  });
  for (const section of ["research", "moonlog"]) {
    await page.goto("/zh/" + section + "/");
    await expect(page.locator("[data-filter-toggle]")).toBeHidden();
    const links = page.locator("[data-article]");
    await expect(page.locator("[data-article]:visible")).toHaveCount(await links.count());
    await links.first().click();
    await expect(page.locator("[data-return]")).toHaveAttribute("href", "/zh/" + section + "/");
    await page.locator("[data-return]").click();
    await expect(page.locator("main h1")).toBeVisible();
  }
  await page.close();
});
