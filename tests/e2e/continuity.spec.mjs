import { expect, test } from "@playwright/test";

const center = (locator) =>
  locator.evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));
const position = (locator) =>
  locator.evaluate((el) => {
    const box = el.getBoundingClientRect();
    return (innerHeight * 0.42 - box.top) / box.height;
  });
async function translate(page, lang) {
  await page.locator(".language").click();
  await page.locator("[data-language=" + lang + "]").click();
  await expect(page.locator("html")).toHaveAttribute("lang", lang);
  await page.evaluate(async () => {
    await document.fonts.ready;
    await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
  });
}

for (const width of [390, 1440]) {
  test(
    "a selected question cannot pull the translated page away from projects at " + width,
    async ({ page }) => {
      await page.setViewportSize({ width, height: 860 });
      await page.goto("/zh/home/");
      await page.locator("[data-tab]").last().click();
      await page.locator('[data-step="1"]').click();
      const work = page.locator("[data-showcase]");
      await center(work);
      const before = await position(work);
      for (const lang of ["en", "ja", "zh"]) {
        await translate(page, lang);
        await expect(page).toHaveURL(/home\/\?work=virea#layer-5$/);
        await expect(page.locator("[data-tab][aria-selected=true]")).toHaveAttribute(
          "aria-controls",
          "layer-5",
        );
        await expect(page.locator(".scene-text.active h3")).toHaveText("VIREA");
        expect(Math.abs((await position(work)) - before)).toBeLessThan(0.025);
      }
      await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
      await translate(page, "ja");
      expect(await page.evaluate(() => scrollY)).toBe(0);
      await page.evaluate(() => window.scrollTo({ top: document.body.scrollHeight, behavior: "instant" }));
      await translate(page, "zh");
      await expect
        .poll(() => page.evaluate(() => document.documentElement.scrollHeight - innerHeight - scrollY))
        .toBeLessThan(3);
    },
  );
}

test("translation follows the paragraph being read, even with an older link in the address bar", async ({
  page,
}) => {
  await page.setViewportSize({ width: 414, height: 720 });
  await page.goto("/zh/research/architecture-atlas/");
  await page.locator(".paper-byline a").click();
  await expect(page).toHaveURL(/#read$/);
  const paragraph = page.locator(".article-prose > p").last();
  // Account for the article's scroll margin under the fixed header. Put
  // the midpoint of this paragraph on the reading line.
  await paragraph.evaluate((node) => {
    const box = node.getBoundingClientRect();
    window.scrollBy({ top: box.top + box.height / 2 - innerHeight * 0.42, behavior: "instant" });
  });
  const at = await position(paragraph);
  await translate(page, "en");
  await expect(paragraph).toBeInViewport();
  expect(Math.abs((await position(paragraph)) - at)).toBeLessThan(0.05);
  await expect(page).toHaveURL(/#read$/);
  // A native fragment entry without router state can restore the URL
  // while leaving the translated document on screen.
  for (const lang of ["zh", "en"]) {
    if (lang === "zh") await page.goBack();
    else await page.goForward();
    await expect(page).toHaveURL(`/${lang}/research/architecture-atlas/#read`);
    await expect(page.locator("html")).toHaveAttribute("lang", lang);
    await expect.poll(async () => Math.abs((await position(paragraph)) - at)).toBeLessThan(0.05);
  }
});

test("the countdown survives passing, hovering, local pause, language changes and scrolling out of view", async ({
  page,
}) => {
  test.setTimeout(45000);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/zh/home/");
  const deck = page.locator(".explorer");
  const button = page.locator("[data-playback=questions]");
  const arc = button.locator("[data-elapsed]");
  const time = () => arc.evaluate((node) => node.getAnimations()[0]?.currentTime);
  const state = () => arc.evaluate((node) => node.getAnimations()[0]?.playState);
  await center(deck);
  await expect.poll(state).toBe("running");
  await expect.poll(time).toBeGreaterThan(350);
  const first = await time();
  await page.locator(".orb").hover();
  await page.locator("[data-tab]").nth(2).hover();
  await expect.poll(state).toBe("paused");
  expect(await time()).toBeGreaterThan(first);
  const held = await time();
  await page.mouse.move(5, 15);
  await expect.poll(time).toBeGreaterThan(held + 180);
  await button.click();
  await expect.poll(state).toBe("paused");
  const ratio = () => arc.evaluate((node) => node.getAnimations()[0].effect.getComputedTiming().progress);
  const at = await ratio();
  await translate(page, "en");
  await expect.poll(state).toBe("paused");
  expect(Math.abs((await ratio()) - at)).toBeLessThan(0.03);
  await button.click();
  await expect.poll(state).toBe("running");
  await center(page.locator(".showcase"));
  await expect.poll(state).toBe("paused");
  const left = await time();
  await center(deck);
  await expect.poll(time).toBeGreaterThan(left);
  const url = page.url();
  await arc.evaluate((node) => node.getAnimations()[0].finish());
  await expect(page.locator(".explorer [aria-selected=true]")).toHaveAttribute("aria-controls", "layer-1");
  await expect(page.locator(".orb")).toHaveAttribute("data-form", "1");
  expect(page.url()).toEqual(url);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(button).toBeHidden();
  await expect.poll(state).toBe("paused");
});

test("the project, idea and research rotations keep their URLs and keyboard focus", async ({ page }) => {
  test.setTimeout(45000);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  for (const [path, name, item] of [
    ["home", "projects", ".scene-text.active h3"],
    ["about", "ideas", "[data-example][aria-pressed=true]"],
    ["research", "notes", "[data-note] h2"],
  ]) {
    await page.goto("/zh/" + path + "/");
    const button = page.locator("[data-playback=" + name + "]");
    await center(button);
    const before = await page.locator(item).textContent();
    const url = page.url();
    const arc = button.locator("[data-elapsed]");
    await expect.poll(() => arc.evaluate((node) => node.getAnimations()[0]?.playState)).toBe("running");
    await arc.evaluate((node) => node.getAnimations()[0].finish());
    await expect(page.locator(item)).not.toHaveText(before);
    expect(page.url()).toBe(url);
    await expect(page.locator("body")).toBeFocused();
  }
});

test("lake and article pickers mount once across repeated swaps and history", async ({ page }) => {
  const counts = async () => {
    // Simulate a second initialization on the same body, e.g. a preview update.
    await page.evaluate(() => document.dispatchEvent(new Event("astro:after-swap")));
    const originals = await page.locator(".lake-choice select, .article-filters select").count();
    expect(originals).toBeGreaterThanOrEqual(2);
    await expect(page.locator(".picker")).toHaveCount(originals);
    await expect(page.locator(".picker-list")).toHaveCount(originals);
    const valid = await page.locator(".picker-source").evaluateAll((fields) =>
      fields.every((field) => {
        const button = field.nextElementSibling;
        const options = document.querySelectorAll("#" + button.getAttribute("aria-controls"));
        return (
          button.matches(".picker") &&
          options.length === 1 &&
          options[0].children.length === field.options.length &&
          new Set(Array.from(field.options, (item) => item.value)).size === field.options.length
        );
      }),
    );
    expect(valid).toBe(true);
  };
  await page.goto("/zh/moonlog/");
  await counts();
  await page.locator("[data-filter-toggle]").click();
  await page.locator("[name=sort]+.picker").click();
  await page.getByRole("option").last().click();
  await expect(page.locator("[name=sort]")).toHaveValue("oldest");
  await translate(page, "en");
  await counts();
  await page.locator('.desktop-nav a[href="/en/research/"]').click();
  await expect(page.locator(".research-shelf")).toBeVisible();
  await counts();
  await page.goBack();
  await expect(page.locator(".log-stream")).toBeVisible();
  await counts();
  await page.goForward();
  await expect(page.locator(".research-shelf")).toBeVisible();
  await counts();
});

test("chapter changes fade out and in while the same live lake keeps running", async ({ page }) => {
  test.setTimeout(45000);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/zh/home/");
  await expect(page.locator("[data-sky].ready")).toBeVisible();
  const canvas = await page.locator("[data-sky]").elementHandle();
  await page.evaluate(() => {
    window.changes = [];
    document.addEventListener("animationstart", (event) => {
      if (event.target.matches("main") && event.animationName.startsWith("shore-"))
        window.changes.push(event.animationName);
    });
    document.addEventListener("astro:before-swap", () => {
      window.exitOpacity = getComputedStyle(document.querySelector("main")).opacity;
    });
    document.querySelector("[data-sky]").addEventListener("moored", () => {
      const world = document.querySelector("[data-world]");
      window.arrival = [
        getComputedStyle(document.querySelector("main")).opacity,
        getComputedStyle(world, "::after").opacity,
      ];
    });
    document.addEventListener("astro:after-swap", () =>
      requestAnimationFrame(() => {
        const main = document.querySelector("main");
        const world = document.querySelector("[data-world]");
        window.middle = [
          getComputedStyle(main).opacity,
          getComputedStyle(world).opacity,
          getComputedStyle(world, "::after").opacity,
          getComputedStyle(document.querySelector(".site-header")).opacity,
        ];
      }),
    );
  });
  for (const route of ["kaguya", "projects", "research", "moonlog", "about"]) {
    await page.evaluate(() => {
      window.changes = [];
      window.middle = null;
      window.arrival = null;
    });
    await page.locator('.desktop-nav .nav-branch > a[href="/zh/' + route + '/"]').click();
    await expect(page.locator("body")).toHaveAttribute("data-route", route);
    await expect.poll(() => page.evaluate(() => window.changes), { timeout: 8000 })
      .toEqual(["shore-out", "shore-in"]);
    expect(await page.evaluate(() => window.arrival)).toEqual(["0", "0"]);
    if (["projects", "research", "moonlog"].includes(route)) {
      await expect.poll(() => page.locator("[data-world]").evaluate((el) => getComputedStyle(el, "::after").opacity)).toBe("1");
    }
    expect(await page.evaluate(() => window.exitOpacity)).toBe("0");
    expect(await page.evaluate(() => window.middle)).toEqual(["0", "1", "0", "1"]);
    await expect(page.locator("main")).toHaveCSS("opacity", "1");
    await expect(page.locator("h1")).toHaveCSS("opacity", "1");
    expect(await page.locator("[data-sky]").evaluate((node, original) => node === original, canvas)).toBe(
      true,
    );
  }
  for (let i = 0; i < 2; i++) {
    await page.locator("[data-immerse]").click();
    await expect(page.getByRole("combobox")).toHaveCount(2);
    await page.getByRole("combobox", { name: "观景位置" }).click();
    await expect(page.getByRole("option")).toHaveCount(5);
    await page.getByRole("option", { name: "弦桥" }).click();
    await expect(page.locator("[data-tour]")).toHaveAttribute("aria-pressed", "false");
    await page.keyboard.press("Escape");
    await expect(page.locator("[data-lake-view]")).toBeHidden();
    expect(
      await page.locator("[data-world]").evaluate((el) => getComputedStyle(el, "::after").animationName),
    ).toBe("none");
  }
});

test("changing destination mid-fade uses one exit and reading can start before landing", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/zh/home/");
  await expect(page.locator("[data-sky].ready")).toBeVisible();
  await page
    .locator(".showcase")
    .evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));
  const position = await page.evaluate(() => scrollY);
  await page.evaluate(() => {
    window.exits = 0;
    document.addEventListener("animationstart", (event) => {
      if (event.target.matches("main") && event.animationName === "shore-out" && ++window.exits === 1)
        document.querySelector('.desktop-nav .nav-branch > a[href="/zh/moonlog/"]').click();
    });
    // Dispatch on the first frame of the new page. Waiting for a round trip
    // through the test runner can put the wheel event after the entire flight.
    document.addEventListener("astro:after-swap", () => {
      requestAnimationFrame(() => {
        const delay = () => parseFloat(document.body.style.getPropertyValue("--land"));
        const initial = delay();
        document.dispatchEvent(new WheelEvent("wheel", { deltaY: 80 }));
        window.wheelDelays = [initial, delay()];
      });
    }, { once: true });
  });
  await page.locator('.desktop-nav .nav-branch > a[href="/zh/research/"]').click();
  await expect(page.locator("body")).toHaveAttribute("data-route", "moonlog");
  expect(await page.evaluate(() => window.exits)).toBe(1);
  await page.waitForFunction(() => window.wheelDelays !== undefined);
  const [initial, afterScroll] = await page.evaluate(() => window.wheelDelays);
  expect(initial).toBeGreaterThan(0);
  expect(afterScroll).toBeGreaterThanOrEqual(0);
  expect(afterScroll).toBeLessThan(initial);
  await expect(page.locator("main")).toHaveCSS("opacity", "1");
  await page.goBack();
  await expect(page.locator("body")).toHaveAttribute("data-route", "home");
  await expect(page.locator("main")).toHaveCSS("opacity", "1");
  await expect.poll(() => page.evaluate(() => scrollY)).toBeCloseTo(position, 0);
});
