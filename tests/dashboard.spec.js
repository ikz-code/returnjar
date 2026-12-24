const { test, expect } = require("@playwright/test");

async function mockApi(page, options = {}) {
  const accounts = new Map(options.accounts || []);
  const returns = options.returns ? [...options.returns] : [];
  let authenticatedEmail = null;

  await page.route("https://api.returnjar.com/**", async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    const method = request.method();

    if (url.pathname === "/api/auth/csrf" && method === "GET") {
      return route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ headerName: "X-XSRF-TOKEN", token: "test-csrf-token" }),
      });
    }

    if (url.pathname === "/api/auth/me" && method === "GET") {
      if (!authenticatedEmail) {
        return route.fulfill({
          status: 401,
          contentType: "application/json",
          body: JSON.stringify({ error: "Authentication required" }),
        });
      }
      return route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ email: authenticatedEmail }),
      });
    }

    if (url.pathname === "/api/auth/register" && method === "POST") {
      const payload = request.postDataJSON();
      const email = payload.email.trim().toLowerCase();
      if (accounts.has(email)) {
        return route.fulfill({
          status: 409,
          contentType: "application/problem+json",
          body: JSON.stringify({ detail: "Duplicate account" }),
        });
      }
      accounts.set(email, payload.password);
      return route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ email }),
      });
    }

    if (url.pathname === "/api/auth/login" && method === "POST") {
      const payload = new URLSearchParams(request.postData() || "");
      const email = (payload.get("email") || "").trim().toLowerCase();
      if (accounts.get(email) !== payload.get("password")) {
        return route.fulfill({
          status: 401,
          contentType: "application/json",
          body: JSON.stringify({ error: "Authentication failed" }),
        });
      }
      authenticatedEmail = email;
      return route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ authenticated: true, email }),
      });
    }

    if (url.pathname === "/api/auth/logout" && method === "POST") {
      authenticatedEmail = null;
      return route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ authenticated: false }),
      });
    }

    if (url.pathname === "/api/returns" && method === "GET") {
      return route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify(returns),
      });
    }

    if (url.pathname === "/api/returns" && method === "POST") {
      const payload = request.postDataJSON();
      const record = {
        id: String(returns.length + 1),
        retailer: payload.retailer,
        itemName: payload.itemName,
        orderReference: payload.orderReference,
        status: "TO_RETURN",
        returnDeadline: payload.returnDeadline,
        refundAmount: payload.refundAmount,
        currency: "USD",
        version: 1,
      };
      returns.push(record);
      return route.fulfill({
        status: 201,
        contentType: "application/json",
        body: JSON.stringify(record),
      });
    }

    if (url.pathname.match(/^\/api\/returns\/[^/]+\/status$/) && method === "PATCH") {
      const id = url.pathname.split("/")[3];
      const payload = request.postDataJSON();
      const item = returns.find((r) => String(r.id) === String(id));
      if (!item) {
        return route.fulfill({ status: 404, body: "Not found" });
      }
      item.status = payload.status;
      item.version = (item.version || 1) + 1;
      return route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify(item),
      });
    }

    return route.fulfill({ status: 404, body: "Not found" });
  });
}

async function signIn(page, email = "shopper@example.com", password = "a-strong-password", options = {}) {
  await mockApi(page, { accounts: [[email, password]], ...options });
  await page.goto("/");
  await page.locator("#account-button").click();
  await page.locator("#auth-email").fill(email);
  await page.getByLabel("Password").fill(password);
  await page.locator("#auth-submit").click();
  await expect(page.locator("#account-menu")).toBeVisible();
}

// --- Guest shell ---

test("shows a clear guest dashboard and sign-in entry point", async ({ page }) => {
  await mockApi(page);
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Get your money back" })).toBeVisible();
  await expect(page.locator("#account-button")).toBeVisible();
  await expect(page.locator("#account-menu")).toBeHidden();
  await expect(page.locator("#account-dialog")).toBeHidden();
  await expect(page.locator("#to-return-count")).toHaveText("0");
  await expect(page.locator("#pending-count")).toHaveText("0");
  await expect(page.locator("#completed-count")).toHaveText("0");
  await expect(page.getByRole("button", { name: "Add your first return" })).toBeVisible();
});

test("opens About and Return policies from the guest dashboard", async ({ page }) => {
  await mockApi(page);
  await page.goto("/");
  await page.getByRole("button", { name: "About returnjar" }).click();
  await expect(page.locator("#about-returnjar")).toBeVisible();
  await expect(page.locator("#about-returnjar")).toContainText("Never miss a deadline");
  await page.locator('#about-returnjar [data-close-info]').click();
  await expect(page.locator("#about-returnjar")).toBeHidden();

  await page.getByRole("button", { name: "Return policies" }).click();
  await expect(page.locator("#return-policies")).toBeVisible();
  await expect(page.locator("#return-policies")).toContainText("Amazon");
  await page.locator('#return-policies [data-close-info]').click();
  await expect(page.locator("#return-policies")).toBeHidden();
});

test("shows coming-soon email review dialog", async ({ page }) => {
  await mockApi(page);
  await page.goto("/");
  await page.locator("#preview-email").click();
  await expect(page.locator("#email-dialog")).toBeVisible();
  await expect(page.locator("#email-dialog")).toContainText("Coming soon");
  await page.locator("#close-email-action").click();
  await expect(page.locator("#email-dialog")).toBeHidden();
});

// --- Auth ---

test("shows a useful duplicate-email error during account creation", async ({ page }) => {
  await mockApi(page, { accounts: [["taken@example.com", "a-strong-password"]] });
  await page.goto("/");
  await page.locator("#account-button").click();
  await page.getByRole("button", { name: "Create an account" }).click();
  await page.locator("#auth-email").fill(" TAKEN@example.com ");
  await page.getByLabel("Password").fill("a-strong-password");
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page.locator("#auth-error")).toBeVisible();
  await expect(page.locator("#auth-error")).toContainText("already exists");
  await expect(page.locator("#account-menu")).toBeHidden();
});

test("shows inline errors for invalid email and short registration password", async ({ page }) => {
  await mockApi(page);
  await page.goto("/");
  await page.locator("#account-button").click();
  await page.getByRole("button", { name: "Create an account" }).click();
  await page.locator("#auth-email").fill("not-an-email");
  await page.getByLabel("Password").fill("short");
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page.locator("#auth-error")).toHaveText(
    "Enter a valid email address, such as name@example.com.",
  );
  await page.locator("#auth-email").fill("valid@example.com");
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page.locator("#auth-error")).toContainText("at least 12 characters");
});

test("creates an account, signs in, and shows the account menu", async ({ page }) => {
  await mockApi(page);
  await page.goto("/");
  await page.locator("#account-button").click();
  await page.getByRole("button", { name: "Create an account" }).click();
  await page.locator("#auth-email").fill("new@example.com");
  await page.getByLabel("Password").fill("a-strong-password");
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page.locator("#account-menu")).toBeVisible();
  await expect(page.locator("#account-email")).toHaveText("new@example.com");
  await expect(page.locator("#app-message")).toContainText("Account created.");
  await expect(page.getByRole("button", { name: "+ Add return" })).toBeVisible();
});

test("shows a clear error for an incorrect password", async ({ page }) => {
  await mockApi(page, { accounts: [["shopper@example.com", "a-strong-password"]] });
  await page.goto("/");
  await page.locator("#account-button").click();
  await page.locator("#auth-email").fill("shopper@example.com");
  await page.getByLabel("Password").fill("wrong-password");
  await page.locator("#auth-submit").click();
  await expect(page.locator("#auth-error")).toContainText("Email or password is incorrect");
});

test("keeps sign out inside the account menu and returns to sign in", async ({ page }) => {
  await signIn(page);
  await page.locator("#account-menu summary").click();
  await expect(page.getByText("shopper@example.com")).toBeVisible();
  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page.locator("#account-menu")).toBeHidden();
  await expect(page.locator("#account-button")).toBeVisible();
  await expect(page.getByRole("dialog", { name: "Sign in" })).toBeVisible();
});

// --- Returns basics ---

test("adds a return through manual entry and updates the dashboard", async ({ page }) => {
  await signIn(page);
  await page.getByRole("button", { name: "+ Add return" }).click();
  await page.locator("#return-retailer").selectOption("Target");
  await page.locator('#return-form input[name="item"]').fill("Desk lamp");
  await page.locator('#return-form input[name="value"]').fill("25.50");
  await page.locator('#return-form input[name="deadline"]').fill("2027-01-12");
  await page.getByRole("button", { name: "Save return" }).click();
  await expect(page.locator("#to-return-count")).toHaveText("1");
  await expect(page.locator("#returns")).toContainText("Desk lamp");
  await expect(page.locator("#app-message")).toContainText("Return saved");
});

test("status tabs filter returns and keep counts accurate", async ({ page }) => {
  const seed = [
    { id: "1", retailer: "Amazon", itemName: "Headphones", status: "TO_RETURN", returnDeadline: "2027-02-01", refundAmount: 50, currency: "USD", version: 1 },
    { id: "2", retailer: "Target", itemName: "Lamp", status: "REFUND_PENDING", returnDeadline: "2027-01-15", refundAmount: 25, currency: "USD", version: 1 },
    { id: "3", retailer: "Walmart", itemName: "Mug", status: "COMPLETED", returnDeadline: "2026-12-01", refundAmount: 10, currency: "USD", version: 1 },
  ];
  await signIn(page, "shopper@example.com", "a-strong-password", { returns: seed });
  await expect(page.locator("#to-return-count")).toHaveText("1");
  await expect(page.locator("#pending-count")).toHaveText("1");
  await expect(page.locator("#completed-count")).toHaveText("1");
  await expect(page.locator("#returns")).toContainText("Headphones");
  await expect(page.locator("#returns")).not.toContainText("Lamp");

  await page.locator('[data-status-tab="REFUND_PENDING"]').click();
  await expect(page.locator("#returns")).toContainText("Lamp");
  await expect(page.locator("#returns")).not.toContainText("Headphones");

  await page.locator('[data-status-tab="COMPLETED"]').click();
  await expect(page.locator("#returns")).toContainText("Mug");
});

test("advances a return from To return to Refund pending", async ({ page }) => {
  const seed = [
    { id: "10", retailer: "Amazon", itemName: "Keyboard", status: "TO_RETURN", returnDeadline: "2027-03-01", refundAmount: 80, currency: "USD", version: 1 },
  ];
  await signIn(page, "shopper@example.com", "a-strong-password", { returns: seed });
  await expect(page.locator("#returns")).toContainText("Keyboard");
  await page.getByRole("button", { name: "Mark as sent" }).click();
  await expect(page.locator("#app-message")).toContainText("Return status updated");
  await page.locator('[data-status-tab="REFUND_PENDING"]').click();
  await expect(page.locator("#returns")).toContainText("Keyboard");
  await expect(page.locator("#pending-count")).toHaveText("1");
  await expect(page.locator("#to-return-count")).toHaveText("0");
});

test("retailer filter and highest-value sort work", async ({ page }) => {
  const seed = [
    { id: "1", retailer: "Amazon", itemName: "A-item", status: "TO_RETURN", returnDeadline: "2027-05-01", refundAmount: 10, currency: "USD", version: 1 },
    { id: "2", retailer: "Target", itemName: "T-item", status: "TO_RETURN", returnDeadline: "2027-04-01", refundAmount: 200, currency: "USD", version: 1 },
  ];
  await signIn(page, "shopper@example.com", "a-strong-password", { returns: seed });
  await expect(page.locator("#returns")).toContainText("A-item");
  await expect(page.locator("#returns")).toContainText("T-item");

  await page.locator("#retailer-filter").selectOption("Amazon");
  await expect(page.locator("#returns")).toContainText("A-item");
  await expect(page.locator("#returns")).not.toContainText("T-item");

  await page.locator("#retailer-filter").selectOption("all");
  await page.locator("#sort-order").selectOption("value");
  await expect(page.locator(".return-title").first()).toHaveText("T-item");
});

test("add-return dialog switches between manual and upload tabs", async ({ page }) => {
  await signIn(page);
  await page.getByRole("button", { name: "+ Add return" }).click();
  await expect(page.locator("#add-dialog")).toBeVisible();
  await expect(page.locator("#return-form")).toBeVisible();
  await page.getByRole("tab", { name: "Upload & parse" }).click();
  await expect(page.locator("#email-entry-panel")).toBeVisible();
  await expect(page.locator("#return-form")).toBeHidden();
  await page.getByRole("tab", { name: "Enter manually" }).click();
  await expect(page.locator("#manual-entry-panel")).toBeVisible();
  await expect(page.locator("#return-form")).toBeVisible();
});

test("keeps the mobile dashboard within the viewport", async ({ page, isMobile }) => {
  test.skip(!isMobile, "Mobile viewport check");
  await mockApi(page);
  await page.goto("/");
  const dimensions = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    content: document.documentElement.scrollWidth,
  }));
  expect(dimensions.content).toBeLessThanOrEqual(dimensions.viewport);
  await expect(page.locator("#account-button")).toBeVisible();
});
