import { test, expect } from "@playwright/test";

test("the compact About roster keeps the owner first and the same order across site navigation", async ({ page }) => {
  await page.goto("/zh/home/");
  await page.locator("[data-search-open]").click();
  await page.getByRole("searchbox").fill("Chika Komari");
  await page.getByRole("dialog").getByRole("link", { name: /团队成员/ }).click();
  await expect(page).toHaveURL(/\/zh\/about\/#team$/);
  const people = page.locator("#team [data-member]");
  const order = () => people.evaluateAll((links) => links.map((a) => a.dataset.member));
  await expect(page.locator(".lake-copy > h1 + #team ~ .lead")).toBeVisible();
  await expect(page.locator(".lake-copy > h1")).toBeInViewport({ ratio: 1 });
  await expect(page.locator("#team")).not.toContainText("团队成员");
  await expect(people).toHaveCount(8);
  await expect(people.first()).toHaveAttribute("data-member", "Joker-of-Gotham");
  await expect(people.first()).toBeInViewport();
  const initial = await order();
  expect(new Set(initial).size).toBe(initial.length);
  await expect.poll(() => people.evaluateAll((links) => links.every((a) =>
    a.querySelector("img").naturalWidth > 0 && a.href === "https://github.com/" + a.dataset.member
  ))).toBe(true);

  await page.locator(".language").click();
  await page.locator("[data-language=en]").click();
  await expect(page.locator("#team ul")).toHaveAccessibleName("Our team");
  expect(await order()).toEqual(initial);
  await page.locator(".lake-copy .primary").click();
  await expect(page).toHaveURL(/\/en\/kaguya\/$/);
  await page.goBack();
  await expect(people).toHaveCount(initial.length);
  expect(await order()).toEqual(initial);
});

test("portraits reveal a single profile on hover or keyboard focus without moving adjacent links", async ({ page, browserName }) => {
  await page.goto("/zh/about/");
  const people = page.locator("#team a");
  const cards = page.locator(".member-preview:visible");
  const second = await people.nth(1).boundingBox();
  await people.first().hover();
  await expect(cards).toHaveCount(1);
  await expect(cards).toContainText("@Joker-of-Gotham");
  expect(await people.nth(1).boundingBox()).toEqual(second);
  await people.first().focus();
  await page.keyboard.press("Tab");
  // With full keyboard access off, WebKit tabs between form controls only.
  if (browserName === "webkit") await people.nth(1).focus();
  await expect(people.nth(1)).toBeFocused();
  await expect(people.nth(1).locator(".member-preview")).toBeVisible();
  await expect(cards).toHaveCount(1);
  await page.keyboard.press("Escape");
  await expect(cards).toHaveCount(0);
});

test.describe("touch", () => {
  test.use({ hasTouch: true, viewport: { width: 320, height: 770 } });

  test("on narrow screens tap to preview, then follow the chosen GitHub profile", async ({ page, context }) => {
    await context.route("https://github.com/**", (route) => route.fulfill({ body: "profile" }));
    await page.goto("/ja/about/");
    const people = page.locator("#team a");
    const card = page.locator(".member-preview:visible");
    const boxes = await people.evaluateAll((links) => links.map((a) => a.getBoundingClientRect().top));
    expect(new Set(boxes).size).toBe(1);
    const intro = await page.locator(".lake-copy .lead").boundingBox();
    for (const a of [people.first(), people.last()]) {
      await a.tap();
      await expect(a.locator(".member-preview")).toBeVisible();
      await expect(card).toHaveCount(1);
      expect(context.pages()).toHaveLength(1);
      const box = await card.boundingBox();
      expect(box.x).toBeGreaterThanOrEqual(11);
      expect(box.x + box.width).toBeLessThanOrEqual(309);
      expect(box.y + box.height).toBeLessThanOrEqual(intro.y + 1);
      expect(await page.locator(".lake-copy .lead").boundingBox()).toEqual(intro);
    }
    await page.locator("h1").tap();
    await expect(card).toHaveCount(0);
    await people.first().tap();
    const popup = page.waitForEvent("popup");
    await card.tap();
    await expect(await popup).toHaveURL("https://github.com/Joker-of-Gotham");
  });
});
