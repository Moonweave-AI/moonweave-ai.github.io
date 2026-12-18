import { expect, test } from "@playwright/test";

// Each headless Chromium process can use the whole CPU for software WebGL.
// Keep the lake tests independent while sharing one worker's GPU process.
test.describe.configure({ mode: "default" });

test("one lake survives exploration, time changes, keyboard return and reduced motion", async ({ page }) => {
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/zh/home/");
  const enter = page.locator("[data-immerse]");
  const scene = page.locator("[data-sky]");
  const view = page.locator("[data-lake-view]");
  await expect(scene).toHaveClass(/ready/);
  const original = await scene.elementHandle();
  await expect(page.locator(".scene-plate")).toBeHidden();
  await enter.focus();
  await page.keyboard.press("Enter");
  await expect(view).toBeVisible();
  const tour = page.locator("[data-tour]");
  await expect(tour).toHaveAttribute("aria-pressed", "true");
  await expect(view.locator("[data-sky]")).toHaveCount(1);
  await page.mouse.move(870, 330);
  await page.mouse.down();
  await page.mouse.move(625, 380, { steps: 6 });
  await page.mouse.up();
  await expect(tour).toHaveAttribute("aria-pressed", "false");
  await tour.click();
  await expect(tour).toHaveAttribute("aria-pressed", "true");
  await page.mouse.click(630, 612);
  await page.keyboard.press("ArrowRight");
  await expect(tour).toHaveAttribute("aria-pressed", "false");
  const slider = view.getByRole("slider");
  await slider.fill("52");
  await slider.press("ArrowRight");
  await expect(slider).toHaveValue("53");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.keyboard.press("Escape");
  await expect(view).toBeHidden();
  await expect(enter).toBeFocused();
  expect(await scene.evaluate((el, ref) => el === ref, original)).toBe(true);
  await expect(page.locator("[data-world] [data-sky]")).toBeVisible();
  expect(await page.evaluate(() => scrollY)).toBe(0);
  await enter.click();
  await expect(slider).toHaveValue("0");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(view).toBeHidden();
  await expect(enter).toBeHidden();
  await expect(page.locator(".scene-plate")).toBeVisible();
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect(scene).toHaveClass(/ready/);
  expect(errors).toEqual([]);
});

test("the soundscape defaults on and keeps one signal across the site or stays hidden without Web Audio", async ({
  page,
}) => {
  test.setTimeout(70000);
  await page.addInitScript(() => {
    // Probe before site code runs. Some WebKit builds ship without Web Audio.
    window.hasWebAudio = typeof AudioContext === "function";
    if (!window.hasWebAudio) return;
    const connect = AudioNode.prototype.connect;
    AudioNode.prototype.connect = function (destination, ...rest) {
      if (destination === this.context.destination) {
        const monitor = this.context.createAnalyser();
        connect.call(this, monitor);
        window.lakeMonitor = monitor;
      }
      return connect.call(this, destination, ...rest);
    };
  });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/en/home/");
  const audio = page.locator("[data-audio]");
  const state = () => page.evaluate(() => window.lakeMonitor?.context.state);
  const supported = await page.evaluate(() => window.hasWebAudio);
  expect(typeof supported).toBe("boolean");
  await expect(page.locator("[data-sky].ready")).toBeVisible();
  if (supported) {
    await expect(audio).toBeVisible();
    await expect(audio).toHaveClass(/audible/);
    await expect(audio).toHaveAccessibleName("Mute sound");
    await page.mouse.click(760, 606);
    await expect.poll(state).toBe("running");
    await expect
      .poll(() =>
        page.evaluate(() => {
          const analyser = window.lakeMonitor;
          const samples = new Float32Array(analyser.fftSize);
          analyser.getFloatTimeDomainData(samples);
          return samples.some((value) => Math.abs(value) > 0.001);
        }),
      )
      .toBe(true);
  } else {
    await expect(audio).toBeHidden();
  }
  await page.evaluate(() => window.scrollTo({ top: innerHeight * 1.8, behavior: "instant" }));
  const context = supported ? await page.evaluateHandle(() => window.lakeMonitor.context) : null;
  const original = await page.locator("[data-sky]").elementHandle();
  const check = async () => {
    expect(await page.locator("[data-sky]").evaluate((el, ref) => el === ref, original)).toBe(true);
    if (supported) {
      await expect.poll(state).toBe("running");
      expect(await page.evaluate((ref) => ref === window.lakeMonitor.context, context)).toBe(true);
      await expect(audio).toHaveClass(/audible/);
    } else {
      await expect(audio).toHaveAttribute("hidden", "");
      await expect(audio).toBeHidden();
      expect(await state()).toBeUndefined();
    }
  };
  await check();
  const click = async (href) => {
    await page
      .locator('a[href="' + href + '"]')
      .first()
      .evaluate((a) => a instanceof HTMLElement && a.click());
    await expect(page.locator("body")).toHaveAttribute("data-route", href.split("/").slice(2, -1).join("/"));
    await check();
  };
  await page.locator("[data-immerse]").click();
  const weather = page.getByRole("combobox", { name: "Weather" });
  await weather.click();
  await page.getByRole("option", { name: "Rain" }).click();
  await expect(weather).toHaveText("Rain");
  await weather.press("Enter");
  await weather.press("ArrowDown");
  await weather.press("Escape");
  await expect(weather).toHaveAttribute("aria-expanded", "false");
  await expect(page.locator("[data-lake-view]")).toBeVisible();
  await expect(weather).toHaveText("Rain");
  const view = page.getByRole("combobox", { name: "Viewpoint" });
  await view.press("Enter");
  await view.press("End");
  await view.press("Enter");
  await expect(view).toHaveText("Observatory");
  await expect(page.locator("[data-tour]")).toHaveAttribute("aria-pressed", "false");
  await page.keyboard.press("Escape");
  for (const href of ["/en/kaguya/", "/en/projects/", "/en/moonlog/"]) await click(href);
  await page.locator("[data-article]").first().click();
  await expect(page.locator(".article-prose")).toBeVisible();
  await check();
  await page.goBack();
  await expect(page.locator("[data-article]").first()).toBeVisible();
  await check();
  await page.goForward();
  await expect(page.locator(".article-prose")).toBeVisible();
  await check();
  await page
    .locator("[data-language=zh]")
    .first()
    .evaluate((link) => link instanceof HTMLElement && link.click());
  await expect(page.locator("html")).toHaveAttribute("lang", "zh");
  await check();
  await page.locator("[data-immerse]").click();
  await expect(page.getByRole("combobox", { name: "天气" })).toHaveText("听雨");
  await expect(page.locator("[data-weather]")).toHaveValue("rain");
  await expect(page.locator("[data-destination]")).toHaveValue("-2");
  await page.keyboard.press("Escape");
  if (supported) {
    await audio.click();
    await expect.poll(state).toBe("suspended");
    await expect(audio).not.toHaveClass(/audible/);
    await page.reload();
    await expect(audio).toBeVisible();
    await page.keyboard.press("Tab");
    await expect(audio).not.toHaveClass(/audible/);
    expect(await state()).toBeUndefined();
    await audio.click();
    await expect.poll(state).toBe("running");
    await expect(audio).toHaveClass(/audible/);
  }
});

test("mobile studio, program and vision have independent, usable lake views", async ({ page }) => {
  test.setTimeout(60000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(msg.text());
  });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.setViewportSize({ width: 375, height: 812 });
  for (const route of ["zh/about", "ja/kaguya", "en/kaguya/vision"]) {
    if (route.endsWith("vision")) await page.setViewportSize({ width: 320, height: 680 });
    await page.goto("/" + route + "/");
    const button = page.locator("[data-immerse]");
    await expect(page.locator("[data-sky].ready")).toBeVisible();
    const title = await page.locator("h1").boundingBox();
    const controls = await page.locator("[data-tools]").boundingBox();
    expect(controls.y + controls.height <= title.y || controls.y >= title.y + title.height).toBe(true);
    if (route.endsWith("vision")) {
      const back = await page.locator("[data-return]").boundingBox();
      expect(back.width).toBeGreaterThanOrEqual(44);
      expect(back.x + back.width).toBeLessThanOrEqual(controls.x);
      if (await page.evaluate(() => typeof AudioContext === "function")) {
        const mute = page.locator("[data-audio]");
        await expect(mute).toBeInViewport({ ratio: 1 });
        await mute.click();
        await expect(mute).toHaveAccessibleName("Turn sound on");
      }
    }
    await button.click();
    await expect(page.locator("[data-lake-view]")).toBeVisible();
    await button.click();
    await expect(page.locator("[data-lake-view]")).toBeHidden();
    await expect(page.locator("[data-sky].ready")).toBeVisible();
  }
  expect(errors).toEqual([]);
});

test("journal pickers restore the URL value, support keyboard, cancel and reset on a narrow screen", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto("/zh/moonlog/?sort=oldest");
  const month = page.locator("[name=month]+.picker");
  const sort = page.locator("[name=sort]+.picker");
  await expect(sort).toHaveText("最早");
  await month.click();
  const list = page.getByRole("listbox");
  await expect(list).toBeInViewport({ ratio: 1 });
  await sort.click();
  await expect(list).toHaveCount(1);
  await expect(month).toHaveAttribute("aria-expanded", "false");
  await page.keyboard.press("Tab");
  await expect(list).toHaveCount(0);
  await month.press("End");
  await page.keyboard.press("Enter");
  await expect(month).toHaveText("2026年6月");
  await expect(page).toHaveURL(/month=2026-06/);
  await page.locator(".clear-filters").click();
  await expect(sort).toHaveText("最新");
  await expect(month).toHaveText("全部月份");
  await expect(page).toHaveURL(/\/zh\/moonlog\/$/);
});

test("header menu follows directional keys and returns focus to its trigger", async ({ page }) => {
  await page.goto("/en/home/");
  const branch = page.locator(".nav-branch details").first();
  const trigger = branch.locator("summary");
  await trigger.press("ArrowDown");
  await expect(branch.locator("a").first()).toBeFocused();
  await page.keyboard.press("End");
  await expect(branch.locator("a").last()).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(trigger).toBeFocused();
  await expect(branch.locator(".choices")).toBeHidden();
});

test("home keeps the masthead transparent and title centered before and after scrolling", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/zh/home/");
  await page.evaluate(() => document.fonts.ready);
  const intro = await page.locator(".opening").evaluate((el) => {
    const r = el.getBoundingClientRect();
    return {
      offset: Math.abs(r.left + r.width / 2 - innerWidth / 2),
      title: parseFloat(getComputedStyle(el.querySelector("h1")).fontSize),
      wish: parseFloat(getComputedStyle(el.querySelector(".opening-wish")).fontSize),
    };
  });
  expect(intro.offset).toBeLessThan(1);
  expect(intro.title).toBeGreaterThanOrEqual(125);
  expect(intro.wish).toBeGreaterThanOrEqual(22);
  const header = page.locator(".site-header");
  await expect(header).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
  await page.evaluate(() => window.scrollTo({ top: innerHeight * 1.4, behavior: "instant" }));
  await expect.poll(() => header.evaluate((el) => getComputedStyle(el, "::before").opacity)).toBe("1");
  await expect(header).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
  await header.locator(".nav-branch summary").first().click();
  await expect(header).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
});

test("only explicit boarding enters a vehicle, with the original reading position preserved", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/zh/projects/");
  const lake = page.locator("[data-sky]");
  await expect(lake).toHaveClass(/ready/);
  const original = await lake.elementHandle();
  const scroll = await page.evaluate(() => {
    scrollTo({ top: 420, behavior: "instant" });
    return scrollY;
  });
  await page.locator("[data-immerse]").click();
  const view = page.locator("[data-lake-view]");
  await expect(view).not.toHaveAttribute("data-aboard-view", "");
  await page.locator("[data-aboard]").click();
  await expect(view).toHaveAttribute("data-aboard-view", "");
  await expect(page.locator("[data-tour]")).toHaveAttribute("aria-pressed", "false");
  const carriage = page.locator("[data-carriage]");
  await carriage.click();
  await expect(carriage).toHaveText("回驾驶室");
  await page.keyboard.press("0");
  await expect(carriage).toBeHidden();
  await page.mouse.move(530, 370);
  await page.mouse.wheel(0, -710);
  await page.keyboard.press("+");
  await page.keyboard.press("+");
  await expect(view).not.toHaveAttribute("data-aboard-view", "");
  await expect(carriage).toBeHidden();
  await page.locator("[data-aboard]").click();
  await expect(carriage).toBeVisible();
  await expect(carriage).toHaveText("走进车厢");
  await page.keyboard.press("Escape");
  await expect(view).toBeHidden();
  expect(await page.evaluate(() => scrollY)).toBe(scroll);
  expect(await lake.evaluate((el, before) => el === before, original)).toBe(true);
});
