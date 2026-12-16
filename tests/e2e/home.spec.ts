import { test, expect } from "@playwright/test";
for (const width of [390, 1440]) {
  test("foundation at " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/foundation");
    await expect(page.getByRole("heading")).toContainText("Knowledge.");
    await page.getByRole("button", { name: /Check readiness/ }).click();
    await expect(page.getByText("API and database ready")).toBeVisible();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
    await page.screenshot({
      path: "test-results/home-" + width + ".png",
      fullPage: true,
    });
  });
}
