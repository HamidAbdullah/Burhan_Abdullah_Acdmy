import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { randomUUID } from "node:crypto";
test("anonymous portals and course selections", async ({ page }) => {
  for (const route of ["admin", "parent", "teacher", "student"]) {
    await page.goto("/" + route);
    expect(new URL(page.url()).pathname).toBe("/login");
  }
  await page.goto("/courses/tajweed");
  await page
    .locator("main")
    .getByRole("link", { name: "Book a Free Trial", exact: true })
    .click();
  await expect(page.locator("form select").nth(3)).toHaveValue("Tajweed");
  for (const slug of ["hifz", "unknown"])
    expect((await page.goto("/book-trial?course=" + slug))?.status()).toBe(404);
});
for (const [locale, width] of [
  ["en", 1440],
  ["ur", 390],
  ["ar", 320],
] as const)
  test("identity accessibility " + locale, async ({ page, context }) => {
    test.setTimeout(90000);
    await context.addCookies([
      { name: "academy-language", value: locale, url: "http://localhost:3180" },
    ]);
    await page.setViewportSize({ width, height: 900 });
    for (const path of [
      "login",
      "register",
      "reset-password",
      "invitation",
      "profile",
    ]) {
      await page.goto("/" + path);
      await expect(page.locator("html")).toHaveAttribute("lang", locale);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBeLessThanOrEqual(width);
      await page.screenshot({
        path: "test-results/a03-" + locale + "-" + path + ".png",
        fullPage: true,
      });
      expect(
        (
          await new AxeBuilder({ page })
            .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
            .analyze()
        ).violations.map((v) => v.id),
      ).toEqual([]);
    }
  });
test("browser verifies synthetic credentials and rejects external redirect", async ({
  page,
  request,
}) => {
  const email = randomUUID() + "@example.test",
    password = randomUUID();
  async function credentials() {
    await page.locator("[name=email]").fill(email);
    await page.locator("[name=password]").fill(password);
    await page.locator("form button").click();
  }
  await page.goto("/register");
  await page.locator("[name=kind]").selectOption("adult");
  await credentials();
  await expect(page.locator("main [role=status]")).toBeVisible();
  const inbox = await (
    await request.get(
      "http://127.0.0.1:9099/emulator/v1/projects/demo-burhan/oobCodes",
    )
  ).json();
  const code = inbox.oobCodes.find(
    (item: { email: string }) => item.email === email,
  ).oobCode;
  await page.goto("/verify-email");
  await page.locator("[name=code]").fill(code);
  await page.locator("form button").click();
  await expect(page.locator("main [role=status]")).toBeVisible();
  await page.goto("/login?next=//example.org");
  await credentials();
  await expect(page).toHaveURL("http://localhost:3180/profile");
  await page.goto("/admin");
  await expect(page).toHaveURL(/unauthorized$/);
  await page.goto("/logout");
  await page.locator("form button").click();
  await expect(page.locator("main [role=status]")).toBeVisible();
  await page.goto("/admin");
  await expect(page).toHaveURL(/login/);
});
