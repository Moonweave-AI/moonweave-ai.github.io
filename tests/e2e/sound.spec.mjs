import { expect, test } from "@playwright/test";

const sound = "[data-audio]";

async function monitor(page) {
  await page.addInitScript(() => {
    const Base = window.AudioContext;
    if (!Base) return;
    window.AudioContext = class extends Base {
      constructor(...args) {
        super(...args);
        (window.players ??= []).push(this);
        console.debug("lake-audio-created");
      }
    };
  });
  // Evaluating JS in the main world can grant Chromium user activation.
  // Wait for the synth to initialize before making the first probe.
  const created = page.waitForEvent("console", (message) => message.text() === "lake-audio-created");
  await page.goto("/en/home/");
  await created;
  await expect(page.locator(sound)).toHaveAccessibleName("Mute sound");
}

const states = (page) => page.evaluate(() => window.players.map((player) => player.state));

// Tracing takes DOM snapshots before the first paint. Those evaluations
// can activate a Chromium document before it receives any real input.
const allowed = test.extend({
  trace: "off",
  launchOptions: { args: ["--autoplay-policy=no-user-gesture-required"] },
});
const restricted = test.extend({
  trace: "off",
  launchOptions: { args: ["--autoplay-policy=document-user-activation-required"] },
});

test.describe("playback permission", () => {
  test.skip(({ browserName }) => browserName !== "chromium", "Chromium autoplay policy flags");
  test.use({ reducedMotion: "reduce" });

  test.describe("autoplay allowed", () => {
    allowed("sound starts without input and remains controllable with motion disabled", async ({ page }) => {
      await monitor(page);
      await expect.poll(() => states(page)).toEqual(["running"]);
      await expect(page.locator("[data-immerse]")).toBeHidden();
      await page.locator(sound).click();
      await expect.poll(() => states(page)).toEqual(["suspended"]);
      await expect(page.locator(sound)).toHaveAccessibleName("Turn sound on");
    });
  });

  test.describe("autoplay restricted", () => {
    test.use({
      viewport: { width: 320, height: 620 },
      hasTouch: true,
    });

    for (const input of ["touch", "keyboard", "mouse"]) {
      restricted(`first ${input} interaction starts the existing context`, async ({ page }) => {
        await monitor(page);
        expect(await states(page)).toEqual(["suspended"]);
        if (input === "touch") await page.touchscreen.tap(21, 156);
        if (input === "keyboard") await page.keyboard.press("Tab");
        if (input === "mouse") await page.mouse.click(21, 156);
        await expect.poll(() => states(page)).toEqual(["running"]);
        await page.locator(sound).tap();
        await expect.poll(() => states(page)).toEqual(["suspended"]);
      });
    }

    restricted("muting before playback prevents activation by a later gesture", async ({ page }) => {
      await monitor(page);
      await page.locator(sound).tap();
      await page.keyboard.press("Tab");
      await expect(page.locator(sound)).toHaveAccessibleName("Turn sound on");
      expect(await states(page)).toEqual(["suspended"]);
      await page.locator(sound).tap();
      await expect.poll(() => states(page)).toEqual(["running"]);
    });
  });
});

test("no sound control when Web Audio is unavailable", async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(window, "AudioContext", { value: undefined }));
  await page.goto("/en/home/");
  await expect(page.locator(sound)).toBeHidden();
  await page.getByRole("button", { name: "Next project" }).click();
  await expect(page.locator(".scene-text.active h3")).toHaveText("VIREA");
});
