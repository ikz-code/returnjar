const { test, expect } = require("@playwright/test");

async function mockSupabase(page, user = { id: "11111111-1111-4111-8111-111111111111", email: "shopper@example.com" }) {
  await page.addInitScript((initialUser) => {
    window.__mockAuthUser = initialUser;
  }, user);

  await page.route("https://esm.sh/@supabase/supabase-js@2.105.0", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/javascript",
      headers: { "access-control-allow-origin": "*" },
      body: `
        export function createClient() {
          return {
            auth: {
              getUser: async () => ({ data: { user: globalThis.__mockAuthUser }, error: null }),
              signOut: async () => {
                globalThis.__mockAuthUser = null;
                return { error: null };
              },
              signInWithPassword: async () => {
                globalThis.__mockAuthUser = {
                  id: "11111111-1111-4111-8111-111111111111",
                  email: "shopper@example.com"
                };
                return { error: null };
              },
              signUp: async () => ({ data: { session: null, user: null }, error: null })
            }
          };
        }
      `,
    });
  });
}

test.beforeEach(async ({ page }) => {
  await mockSupabase(page);
  await page.goto("/");
});

test("shows the signed-in demo and four sample retailers", async ({ page }) => {
  await expect(page.getByRole("heading", { name: "Get your money back" })).toBeVisible();
  await expect(page.locator(".return-card")).toHaveCount(4);
  for (const retailer of ["Amazon", "Walmart", "eBay", "Target"]) {
    await expect(page.locator(".return-card").filter({ hasText: retailer })).toHaveCount(1);
  }
  await expect(page.locator(".return-card")).toHaveCount(4);
});

test("redirects signed-out visitors to the login page", async ({ page }) => {
  await page.evaluate(() => { window.__mockAuthUser = null; });
  await page.goto("/");
  await expect(page).toHaveURL(/login\.html/);
  await expect(page.getByRole("heading", { name: "Welcome back" })).toBeVisible();
});

test("signs in with Supabase and returns to the protected dashboard", async ({ page }) => {
  await page.evaluate(() => { window.__mockAuthUser = null; });
  await page.goto("/login.html");
  await page.locator("#email").fill("shopper@example.com");
  await page.locator("#password").fill("correct horse battery staple");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/index\.html/);
  await expect(page.getByRole("heading", { name: "Get your money back" })).toBeVisible();
});

test("registration asks the user to confirm their email", async ({ page }) => {
  await page.evaluate(() => { window.__mockAuthUser = null; });
  await page.goto("/login.html");
  await page.getByRole("button", { name: "Create an account" }).click();
  await page.locator("#email").fill("new-shopper@example.com");
  await page.locator("#password").fill("correct horse battery staple");
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page.locator("#auth-status")).toContainText("Check your email for a confirmation link");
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

test("shows the authenticated account action in the dashboard header", async ({ page }) => {
  const header = page.locator(".site-header");
  await expect(header.getByRole("link", { name: "returnjar home" })).toBeVisible();
  await expect(header.getByText("shopper@example.com")).toBeVisible();
  await expect(header.getByRole("button", { name: "Sign out" })).toBeVisible();
  await expect(header.getByRole("button", { name: "+ Add return" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Get your money back" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Review emails" })).toBeVisible();
  await expect(page.locator(".status-tabs [data-status-tab]")).toHaveCount(3);
});

test("signs out and returns to the login page", async ({ page }) => {
  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page).toHaveURL(/login\.html/);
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
