import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { pages, departments } from "../../apps/web/content/site";
import { catalogue } from "../../apps/web/content/catalogue";
const widths = [320, 375, 390, 768, 1024, 1440, 1920];
async function fits(page: Page) {
  await page.evaluate(() => document.fonts.ready);
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(page.viewportSize()!.width);
}
async function capture(page: Page, id: string) {
  await fits(page);
  await page.screenshot({
    path: "test-results/a02-" + id + ".png",
    fullPage: true,
    animations: "disabled",
  });
}
for (const width of widths)
  test("public layout " + width, async ({ page }) => {
    test.setTimeout(90000);
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await expect(page.locator("h1")).toHaveText(
      "Islamic Knowledge for Every Generation.",
    );
    await capture(page, "home-" + width);
    await page.keyboard.press("Tab");
    await expect(page.locator(".skip")).toBeFocused();
    expect(
      await page
        .locator(".skip")
        .evaluate((el) => getComputedStyle(el).outlineStyle),
    ).not.toBe("none");
    if (width < 1265) {
      const toggle = page.getByRole("button", { name: "Menu" });
      await toggle.focus();
      await page.keyboard.press("Enter");
      const drawer = page.getByRole("dialog");
      await expect(drawer).toBeVisible();
      await expect(drawer.getByRole("button", { name: "Close" })).toBeFocused();
      await page.keyboard.press("Escape");
      await expect(toggle).toBeFocused();
      await toggle.click();
      await drawer.getByRole("link", { name: "Courses", exact: true }).click();
      await expect(drawer).not.toBeVisible();
    } else {
      const toggle = page.locator(".desktop summary");
      await toggle.focus();
      await page.keyboard.press("Enter");
      await expect(
        page.getByText("Quran Academy", { exact: true }),
      ).toBeVisible();
      await page.keyboard.press("Escape");
      await expect(toggle).toBeFocused();
      await page
        .locator(".desktop")
        .getByText("Courses", { exact: true })
        .click();
    }
    await expect(page).toHaveURL(/\/courses$/);
    await page.getByText("Filters", { exact: true }).click();
    await page.getByLabel("Level").selectOption("Beginner");
    await fits(page);
    await expect(page.locator("main .course")).toHaveCount(2);
    await page.getByRole("searchbox").fill("unknown");
    await expect(page.getByText("No matching courses")).toBeVisible();
    await page.getByRole("button", { name: "Clear filters" }).click();
    await expect(page.locator("main .course")).toHaveCount(5);
    if ([390, 1440].includes(width)) await capture(page, "courses-" + width);
    await page.getByRole("link", { name: /Noorani Qaida/ }).click();
    await expect(page.locator("h1")).toHaveText("Noorani Qaida");
    await fits(page);
    await page
      .locator("main")
      .getByRole("link", { name: "Book a Free Trial", exact: true })
      .click();
    await expect(page.locator("form")).toBeVisible();
    if (width === 390) await capture(page, "trial-mobile");
    await fits(page);
    await expect(page.locator("footer")).toBeVisible();
  });
for (const path of ["admissions", "book-trial"])
  test("private preview " + path, async ({ page }) => {
    await page.goto("/" + path);
    const calls: string[] = [];
    page.on("request", (r) => {
      if (r.method() !== "GET" || r.url().includes("Guardian"))
        calls.push(r.url());
    });
    const submit = page.getByRole("button", { name: "Review preferences" });
    await submit.click();
    await expect(page.getByRole("dialog")).toBeHidden();
    await expect(page.locator("form select").first()).toBeFocused();
    await page.getByLabel("Learner").selectOption({ index: 2 });
    for (const input of (await page.locator("form select").all()).slice(1))
      await input.selectOption({ index: 1 });
    await page.getByRole("checkbox").check();
    await submit.click();
    const modal = page.getByRole("dialog");
    await expect(modal).toContainText("Guardian planning");
    await expect(modal.getByRole("button")).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(submit).toBeFocused();
    expect(calls).toEqual([]);
    await page.reload();
    await expect(page.getByLabel("Learner")).toHaveValue("");
  });
for (const locale of ["ur", "ar"])
  test("language and direction " + locale, async ({ page }) => {
    test.setTimeout(90000);
    await page.goto("/");
    await page.locator("header select").selectOption(locale);
    await expect(page.locator("html")).toHaveAttribute("lang", locale);
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    for (const width of widths) {
      await page.setViewportSize({ width, height: 900 });
      await fits(page);
      if ([390, 1440].includes(width))
        await capture(page, locale + "-" + width);
    }
    await page.locator(".hero a").last().click();
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    await expect(page.getByRole("searchbox")).toBeVisible();
    await page.locator("footer select").selectOption("en");
    await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
  });
test("site links, metadata and unknown routes", async ({ page, request }) => {
  test.setTimeout(160000);
  const paths = [
    "/",
    ...(await catalogue.list())
      .filter((c) => c.status === "launch")
      .map((c) => "/book-trial?course=" + c.slug),
    ...Object.keys(pages).map((k) => "/" + k),
    ...Object.keys(departments).map((k) => "/academies/" + k),
    ...(await catalogue.list()).map((c) => "/courses/" + c.slug),
  ];
  const links = new Set<string>();
  for (const path of paths) {
    const result = await page.goto(path, { waitUntil: "domcontentloaded" });
    expect(result?.status(), path).toBe(200);
    await expect(page.locator("h1"), path).toHaveCount(1);
    await expect(page.locator("meta[name=robots]").first()).toHaveAttribute(
      "content",
      /noindex/,
    );
    await expect(page.locator("meta[name=description]")).toHaveAttribute(
      "content",
      /.+/,
    );
    for (const href of await page
      .locator("a")
      .evaluateAll((nodes) => nodes.map((n) => n.getAttribute("href"))))
      if (href?.startsWith("/")) links.add(href);
    if (
      [
        "/teachers",
        "/pricing",
        "/courses/tajweed",
        "/book-trial",
        "/academies",
        "/admissions",
      ].includes(path)
    )
      await capture(page, path.slice(1).replace("/", "-"));
  }
  for (const href of links) expect(paths, href).toContain(href);
  console.log("checked routes and links", paths.length, links.size);
  for (const path of ["/courses/missing", "/academies/missing", "/unknown"]) {
    const r = await page.goto(path);
    await expect(page.locator("h1")).toHaveText("Page not found");
    expect.soft(r?.status(), path).toBe(404);
  }
  expect(await (await request.get("/robots.txt")).text()).toContain(
    "Disallow: /",
  );
  expect((await request.get("/sitemap.xml")).ok()).toBeTruthy();
});
test("WCAG automated sample", async ({ page }) => {
  test.setTimeout(150000);
  for (const path of [
    "/",
    "/courses",
    "/courses/tajweed",
    "/book-trial",
    "/pricing",
    "/teachers",
    "/academies",
    "/contact",
  ]) {
    await page.goto(path);
    const { violations } = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();
    expect
      .soft(
        violations.map((v) => [v.id, v.nodes.map((n) => n.target)]),
        path,
      )
      .toEqual([]);
  }
});
test("local browser performance sample", async ({ page }) => {
  await page.addInitScript(() => {
    const metrics = { lcp: 0, cls: 0, interaction: 0 };
    Object.assign(window, { metrics });
    for (const type of ["largest-contentful-paint", "layout-shift", "event"]) {
      new PerformanceObserver((list) => {
        for (const raw of list.getEntries()) {
          const e = raw as PerformanceEntry & {
            value: number;
            hadRecentInput: boolean;
            interactionId: number;
          };
          if (type === "largest-contentful-paint") metrics.lcp = e.startTime;
          if (type === "layout-shift" && !e.hadRecentInput)
            metrics.cls += e.value;
          if (type === "event" && e.interactionId)
            metrics.interaction = Math.max(metrics.interaction, e.duration);
        }
      }).observe({
        type,
        buffered: true,
        durationThreshold: 16,
      } as PerformanceObserverInit);
    }
  });
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  await page.locator(".accordion summary").first().click();
  await page.waitForTimeout(600);
  console.log(
    "local sample",
    await page.evaluate(() => Reflect.get(window, "metrics")),
  );
});
test("catalogue combines filters and keeps planned programs outside admissions", async ({
  page,
}) => {
  await page.goto("/courses");
  await page.locator(".filters summary").click();
  for (const [name, value] of [
    ["Category", "Reading"],
    ["Age group", "Children"],
    ["Language preference", "Urdu"],
    ["Class format", "Group"],
    ["Availability", "Launch program"],
  ])
    await page.getByRole("combobox", { name, exact: true }).selectOption(value);
  await expect(page.locator("main .course")).toHaveCount(2);
  await page.getByRole("searchbox").fill("nazra");
  await expect(page.locator("main .course")).toHaveCount(1);
  await page.getByRole("button", { name: "Clear filters" }).click();
  await page
    .getByRole("combobox", { name: "Availability" })
    .selectOption("Coming soon");
  await expect(page.locator("main .course")).toContainText(
    "Arabic Foundations",
  );
  await page.goto("/book-trial");
  await expect(
    page
      .getByRole("combobox", { name: "Course", exact: true })
      .locator("option"),
  ).toHaveCount(4);
  await expect(page.locator("form")).not.toContainText(
    /Hifz|Arabic Foundations/,
  );
});
test("responsive sections never cover each other", async ({ page }) => {
  await page.goto("/");
  for (const width of widths) {
    await page.setViewportSize({ width, height: 850 });
    await fits(page);
    expect(
      await page.evaluate(() =>
        [...document.querySelectorAll(".section-space")].every((section) =>
          Array.from(section.children).every(
            (child) =>
              child.getBoundingClientRect().bottom <=
              section.getBoundingClientRect().bottom + 1,
          ),
        ),
      ),
    ).toBe(true);
  }
});
