import { test, expect } from "@playwright/test";
import { AxeBuilder } from "@axe-core/playwright";

for (const theme of ["dark", "light"]) {
  test("automated WCAG checks in " + theme + " mode", async ({ page }) => {
    test.setTimeout(150000);
    await page.addInitScript((value) => localStorage.setItem("moonweave-theme", value), theme);
    await page.setViewportSize(theme === "light" ? { width: 375, height: 812 } : { width: 1440, height: 900 });
    const issues = [];
    for (const route of [
      "en/home",
      "zh/kaguya",
      "zh/projects",
      "ja/projects/orsus",
      "zh/projects/virea",
      "en/kaguya/architecture",
      "ja/kaguya/roadmap",
      "zh/repositories",
      "en/research",
      "zh/research/architecture-atlas",
      "zh/moonlog",
      "zh/about",
      "ja/moonlog/december-2026",
      "zh/governance"
    ]) {
      await page.goto("/" + route + "/");
      await page.evaluate(() => document.fonts.ready);
      const { violations } = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
        .analyze();
      for (const violation of violations) {
        issues.push([
          route,
          violation.id,
          violation.nodes.map((node) => node.target),
          violation.nodes[0].failureSummary
        ]);
      }
    }
    expect(issues).toEqual([]);
  });
}
