import { test, expect } from "@playwright/test";

test("the six About choices keep a fixed hit area, wires and reading column", async ({ page }) => {
  test.setTimeout(75000);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/zh/about/");
  const field = page.locator(".constellation");
  const buttons = field.locator("[data-example]");
  const geometry = () =>
    field.evaluate((el) => {
      const rect = el.getBoundingClientRect();
      return [
        rect.height,
        ...Array.from(
          el.querySelectorAll("[data-example],.routes,.goal,[data-idea]:not([inert]) a"),
          (node) => {
            const box = node.getBoundingClientRect();
            return [box.x, box.y - rect.y, box.width, box.height];
          }
        )
      ]
        .flat()
        .map((n) => Math.round(n));
    });
  for (const width of [1440, 1060, 845, 375, 320]) {
    await page.setViewportSize({ width, height: 900 });
    await page.evaluate(() => document.fonts.ready);
    await field.scrollIntoViewIfNeeded();
    const baseline = await geometry();
    for (const n of [2, 3, 4, 3, 0, 1, 5]) {
      const option = buttons.nth(n);
      const box = await option.boundingBox();
      await page.mouse.move(box.x + 12, box.y + 2);
      await page.mouse.click(box.x + 12, box.y + 2);
      await expect(option).toHaveAttribute("aria-pressed", "true");
      await expect(field.locator("[data-idea]:visible")).toHaveCount(1);
      const stable = await field.evaluate((el) => {
        const current = el.querySelector("[data-idea]:not([inert])");
        for (const a of current.getAnimations()) a.finish();
        return !!el.querySelector('[data-example][aria-pressed="true"]:hover');
      });
      expect(stable).toBe(true);
      const result = await geometry();
      expect(Math.max(...result.map((val, j) => Math.abs(val - baseline[j])))).toBeLessThanOrEqual(1);
    }
  }
});

test("the whole pointer sweep clears all six capsules, including their focus rings", async ({ page }) => {
  for (const lang of ["zh", "en", "ja"]) {
    await page.goto("/" + lang + "/kaguya/architecture/");
    await page.evaluate(() => document.fonts.ready);
    for (const width of [320, 375, 390, 410, 768, 900, 1051, 1200, 1440]) {
      await page.setViewportSize({ width, height: 920 });
      const gap = await page.locator(".system-map").evaluate((el) => {
        const dial = el.querySelector(".dial").getBoundingClientRect();
        const m = el.querySelector(".inner-orbit").getScreenCTM();
        const sweep = 142 * Math.hypot(m.a, m.b);
        return Math.min(
          ...Array.from(el.querySelectorAll("[data-tab]"), (tab) => {
            const r = tab.getBoundingClientRect();
            const horizontal = Math.max(
              0,
              Math.abs(r.left + r.width / 2 - dial.left - dial.width / 2) - (r.width - r.height) / 2
            );
            const vertical = r.top + r.height / 2 - dial.top - dial.height / 2;
            return (
              Math.hypot(horizontal, vertical) -
              r.height / 2 -
              sweep -
              parseFloat(getComputedStyle(tab).outlineOffset) -
              2
            );
          })
        );
      });
      expect(gap, lang + " " + width).toBeGreaterThan(0);
    }
  }
});

test("Moonlog returns to the chosen row after jumping within the article", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 680 });
  await page.goto("/zh/moonlog/?month=2026-06");
  await page.locator("[data-filter-toggle]").click();
  const story = page.locator('[data-article="interface-redesign"]');
  await story.scrollIntoViewIfNeeded();
  const before = await story.boundingBox();
  await story.click();
  await page.locator(".paper-byline a").click();
  await expect(page).toHaveURL(/#read$/);
  await page.locator(".return-articles").click();
  await expect(page).toHaveURL(/moonlog\/\?month=2026-06$/);
  await expect(page.locator("[data-article-filters]")).toBeHidden();
  await expect(story).toBeInViewport();
  const after = await story.boundingBox();
  expect(Math.abs(before.y - after.y)).toBeLessThan(3);
});

test("Moonlog moves only its cover and light on hover and keeps a single latest entry", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/zh/moonlog/");
  const lead = page.locator("[data-dispatch]");
  await expect(lead).toHaveCount(1);
  await page.evaluate(() => document.fonts.ready);
  const cover = lead.locator(".entry-image");
  const measure = () =>
    lead.evaluate((el) => [el.offsetTop, el.offsetHeight, el.querySelector("h2").offsetTop]);
  const before = await measure();
  await lead.hover({ position: { x: 50, y: 60 } });
  await expect(lead.locator(".log-trace")).toHaveCSS("opacity", "1");
  await expect(cover).not.toHaveCSS("transform", "none");
  expect(await measure()).toEqual(before);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(cover).toHaveCSS("transform", "none");
  await expect(lead.locator(".log-trace")).toHaveCSS("opacity", "0");
  await page.locator("[data-filter-toggle]").click();
  await page.locator("[name=sort]").selectOption("oldest");
  await expect(lead).toHaveCount(0);
  await page.locator("[type=reset]").click();
  await expect(lead).toHaveCount(1);
});
