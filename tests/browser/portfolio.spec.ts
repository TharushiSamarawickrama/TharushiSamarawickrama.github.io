import { test, expect } from "@playwright/test";
test("filters, details, refresh, theme persistence, and CV", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.locator("h1")).toContainText("Tharushi");
  await page.getByRole("button", { name: "Switch to light theme" }).click();
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await page.goto("/#/projects");
  await expect(page.locator(".project-card")).toHaveCount(4);
  await page.getByRole("button", { name: "Research", exact: true }).click();
  await expect(page.locator(".project-card")).toHaveCount(1);
  await page.getByRole("button", { name: "All Projects", exact: true }).click();
  await page.getByLabel("Filter by technology").selectOption("Laravel");
  await expect(page.locator(".project-card")).toHaveCount(2);
  await page
    .getByRole("link", { name: "View Details", exact: true })
    .first()
    .click();
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "Streetlight Fix", exact: true }),
  ).toBeVisible();
  await page.getByRole("link", { name: "About", exact: true }).first().click();
  await expect(page).toHaveURL(/section=about/);
  await page.goto("/#/resume");
  await expect(page.locator(".resume")).toContainText("March 2027");
  await page.emulateMedia({ media: "print" });
  await expect(page.locator(".site-header")).toBeHidden();
  await expect(page.locator("footer")).toBeHidden();
  await expect(page.locator(".resume")).toBeVisible();
});
for (const width of [320, 375, 390, 768, 1024, 1440, 1920]) {
  test(`responsive at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);
    await expect(page.locator(".portrait-frame img")).toBeVisible();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    ).toBe(true);
    if (width < 950) {
      await page.getByRole("button", { name: "Open navigation" }).click();
      await expect(page.locator("#main-navigation")).toBeVisible();
      await page
        .locator("#main-navigation")
        .getByRole("link", { name: "Contact", exact: true })
        .click();
      await expect(page.locator("#menu-toggle")).toHaveAttribute(
        "aria-expanded",
        "false",
      );
    }
    await page.locator("#contact").scrollIntoViewIfNeeded();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    ).toBe(true);
  });
}
test("all details and not found routes", async ({ page }) => {
  for (const [slug, title] of [
    ["streetlight-fix", "Streetlight Fix"],
    ["poth-pola", "Poth Pola"],
    ["gymmy-foods", "Gymmy Foods"],
    ["fitnourish-ai", "FitNourish.AI"],
  ]) {
    await page.goto(`/#/projects/${slug}`);
    await expect(page.locator("h1")).toContainText(title);
    await expect(
      page.getByRole("heading", { name: "Screenshot gallery" }),
    ).toBeVisible();
  }
  await page.goto("/#/missing");
  await expect(page.locator("h1")).toHaveText("A little off the path.");
});
test("photo fallback and honest unconfigured contact", async ({ page }) => {
  await page.route("**/Tharushiii.webp", (route) => route.abort());
  await page.goto("/");
  await expect(page.locator(".photo-fallback")).toContainText(
    "Profile photograph coming soon",
  );
  await expect(page.locator(".contact-form")).toContainText(
    "contact form is being connected",
  );
  await expect(
    page.getByRole("link", { name: "email", exact: true }),
  ).toHaveAttribute("href", "mailto:tharushinawodya80@gmail.com");
});
