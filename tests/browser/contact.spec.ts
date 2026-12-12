import { test, expect } from "@playwright/test";
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    window.turnstile = {
      render: (_el, options) => {
        setTimeout(() => {
          (options.callback as (token: string) => void)("mock-token");
        }, 20);
        return "widget-id";
      },
      remove: () => {},
      reset: () => {},
    };
  });
  await page.goto("/");
  await page.locator("#contact").scrollIntoViewIfNeeded();
});
async function fill(page: import("@playwright/test").Page) {
  await page.getByLabel("Full name", { exact: true }).fill("Test Person");
  await page
    .getByLabel("Email address", { exact: true })
    .fill("test@example.com");
  await page.getByLabel("Subject", { exact: true }).fill("Opportunity");
  await page.getByLabel("Message", { exact: true }).fill("A test inquiry");
}
test("validates required fields and email before submission", async ({
  page,
}) => {
  let calls = 0;
  await page.route("**/api/contact", (route) => {
    calls++;
    return route.fulfill({ json: { ok: true }, status: 201 });
  });
  await page.getByRole("button", { name: "Send Message" }).click();
  await expect(page.locator("#name-error")).toHaveText(
    "This field is required.",
  );
  await fill(page);
  await page.getByLabel("Email address", { exact: true }).fill("invalid");
  await page.getByRole("button", { name: "Send Message" }).click();
  await expect(page.locator("#email-error")).toHaveText(
    "Enter a valid email address.",
  );
  expect(calls).toBe(0);
});
test("waits for saved response and prevents duplicates", async ({ page }) => {
  let calls = 0;
  let finish: () => void = () => {};
  const wait = new Promise<void>((resolve) => (finish = resolve));
  await page.route("**/api/contact", async (route) => {
    calls++;
    await wait;
    await route.fulfill({
      status: 201,
      json: { ok: true, message: "Message saved." },
    });
  });
  await fill(page);
  await page.getByRole("button", { name: "Send Message" }).click();
  await expect(page.getByRole("button", { name: "Sending…" })).toBeDisabled();
  await expect(page.locator(".success")).toHaveCount(0);
  finish();
  await expect(page.locator(".success")).toContainText(
    "Your message has been saved",
  );
  expect(calls).toBe(1);
});
test("backend failure offers email without success", async ({ page }) => {
  await page.route("**/api/contact", (route) =>
    route.fulfill({
      status: 503,
      json: { ok: false, error: "Your message could not be saved." },
    }),
  );
  await fill(page);
  await page.getByRole("button", { name: "Send Message" }).click();
  await expect(page.getByRole("alert")).toContainText(
    "Your message could not be saved",
  );
  await expect(page.locator(".success")).toHaveCount(0);
  await expect(
    page.getByRole("link", { name: "Email me directly" }),
  ).toHaveAttribute("href", "mailto:tharushinawodya80@gmail.com");
});
