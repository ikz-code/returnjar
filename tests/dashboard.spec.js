const { test, expect } = require("@playwright/test");

test.beforeEach(async ({ page }) => {
  await page.goto("/");
});

test("shows the guest demo and four sample retailers", async ({ page }) => {
  await expect(page.getByRole("heading", { name: "Get your money back" })).toBeVisible();
  await expect(page.locator(".return-card")).toHaveCount(4);
  for (const retailer of ["Amazon", "Walmart", "eBay", "Target"]) {
    await expect(page.locator(".return-card").filter({ hasText: retailer })).toHaveCount(1);
  }
  await expect(page.locator(".return-card")).toHaveCount(4);
});

test("filters the return list by platform", async ({ page }) => {
  await page.locator("#retailer-filter").selectOption("Amazon");
  await expect(page.locator(".return-card")).toHaveCount(1);
  await expect(page.locator(".return-card").first()).toContainText("Wireless headphones");
});

test("adds a return from the quick-entry dialog", async ({ page }) => {
  await page.getByRole("button", { name: /add return/i }).click();
  await page.getByRole("tab", { name: "Enter manually" }).click();
  await page.locator("#return-retailer").selectOption("Target");
  await page.locator('#return-form input[name="item"]').fill("Desk lamp");
  await page.locator('#return-form input[name="value"]').fill("25.50");
  await page.getByRole("button", { name: "Add to demo" }).click();

  await expect(page.locator(".return-card")).toHaveCount(5);
  await expect(page.locator(".return-card").filter({ hasText: "Desk lamp" })).toHaveCount(1);
  await expect(page.locator("#to-return-count")).toHaveText("3");
});

test("moves a return from to-return to refund-pending", async ({ page }) => {
  const amazon = page.locator(".return-card").filter({ hasText: "Wireless headphones" });
  await amazon.getByRole("button", { name: "Mark as sent" }).click();
  await expect(amazon.locator(".badge.pending")).toHaveText("Refund pending");
  await expect(page.locator("#pending-count")).toHaveText("2");
});

test("labels the email preview as sample data", async ({ page }) => {
  await page.getByRole("button", { name: "Review emails" }).click();
  const dialog = page.getByRole("dialog", { name: "Email import preview" });
  await expect(dialog).toBeVisible();
  await expect(dialog).toContainText("Sample email only. No inbox is connected");
  await expect(dialog).toContainText("Wireless headphones");
});

test("keeps the mobile layout within the viewport", async ({ page, isMobile }) => {
  test.skip(!isMobile, "Mobile viewport check");
  await expect(page.getByRole("heading", { name: "Get your money back" })).toBeVisible();
  const dimensions = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    content: document.documentElement.scrollWidth,
  }));
  expect(dimensions.content).toBeLessThanOrEqual(dimensions.viewport);
  await expect(page.getByRole("button", { name: /add return/i })).toBeVisible();
});

test("matches the guest demo header and keeps account-only sign-out hidden", async ({ page }) => {
  const header = page.locator(".site-header");
  await expect(header.getByRole("link", { name: "returnjar home" })).toBeVisible();
  await expect(header.getByRole("link", { name: "Sign out of demo" })).toBeHidden();
  await expect(header.getByRole("button", { name: "+ Add return" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Get your money back" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Review emails" })).toBeVisible();
  await expect(page.locator(".status-tabs [data-status-tab]")).toHaveCount(3);
});


test("labels demo behavior and calculates the initial due-soon count", async ({ page }) => {
  const notice = page.locator(".demo-notice");
  await expect(notice).toBeVisible();
  await expect(notice).toContainText("DEMO");
  await expect(notice).toContainText("no real push notifications are sent");
  await expect(notice).toContainText("Full features are coming soon");
  await expect(page.locator("#due-soon")).toHaveText("1 due in the next 7 days");
});


test("opens About ReturnJar in a dialog instead of rendering it below the returns", async ({ page }) => {
  const about = page.getByRole("dialog", { name: /Returns, without the guesswork/i });
  await expect(about).toBeHidden();
  await page.getByRole("button", { name: "About returnjar" }).click();
  await expect(about).toBeVisible();
  await expect(about).toContainText("Never miss a deadline");
  await about.getByRole("button", { name: "Close About returnjar" }).click();
  await expect(about).toBeHidden();
});

test("opens return policy guidance in a dialog on click", async ({ page }) => {
  const policies = page.getByRole("dialog", { name: /Know the rules before you send it back/i });
  await expect(policies).toBeHidden();
  await page.getByRole("button", { name: "Return policies" }).click();
  await expect(policies).toBeVisible();
  await expect(policies).toContainText("Amazon return help");
  await expect(policies).toContainText("Before you return anything");
  await policies.getByRole("button", { name: "Close Return policies" }).click();
  await expect(policies).toBeHidden();
});
