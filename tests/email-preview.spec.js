const { test, expect } = require("@playwright/test");

test.beforeEach(async ({ page }) => {
  await page.goto("/");
});

test("shows the selected retailer and matching sample order in the email preview", async ({ page }) => {
  await page.getByRole("button", { name: /add return/i }).click();
  await page.locator("#email-retailer").selectOption("Target");
  await page.getByRole("button", { name: "Review emails" }).click();

  const dialog = page.getByRole("dialog", { name: "Email import preview" });
  await expect(dialog).toBeVisible();
  await expect(dialog.locator("#email-preview-retailer")).toHaveText("Target · Return confirmation");
  await expect(dialog.locator("#email-preview-order")).toHaveText("Kitchen organizer · Order T-48012");
  await expect(dialog.locator("#email-preview-deadline")).toContainText("Return deadline:");
  await expect(dialog).toContainText("Sample email only. No inbox is connected");
});

test("opens the top-level email preview once with the default Amazon sample", async ({ page }) => {
  await page.getByRole("button", { name: "Review emails" }).click();

  const dialog = page.getByRole("dialog", { name: "Email import preview" });
  await expect(dialog).toBeVisible();
  await expect(dialog.locator("#email-preview-retailer")).toHaveText("Amazon · Return confirmation");
  await expect(dialog.locator("#email-preview-order")).toHaveText("Wireless headphones · Order A-20481");
});
