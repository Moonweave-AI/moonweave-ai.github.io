import { defineConfig } from "@playwright/test";

const baseURL = "http://127.0.0.1:4390";
export default defineConfig({
  testDir: "./tests/e2e",
  outputDir: ".verification/playwright",
  fullyParallel: true,
  workers: 3,
  use: {
    baseURL,
    browserName: "chromium",
    reducedMotion: "reduce",
    screenshot: "only-on-failure",
    trace: "retain-on-failure",
    actionTimeout: 8000
  },
  webServer: {
    command: "pnpm preview --host 127.0.0.1 --port 4390",
    url: baseURL + "/en/home/",
    reuseExistingServer: true
  }
});
