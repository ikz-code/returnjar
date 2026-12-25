const { test, expect } = require("@playwright/test");

async function mockApi(page, options = {}) {
  const accounts = new Map(options.accounts || []);
  const returns = [...(options.initialReturns || [])];\n  const calls = { create: 0 };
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
      calls.create += 1;
      const payload = request.postDataJSON();
      const existing = returns.find((item) =>
        item.retailer.toLowerCase() === payload.retailer.toLowerCase() &&
        (item.orderReference || "").toLowerCase() === (payload.orderReference || "").toLowerCase() &&
        item.itemName.toLowerCase() === payload.itemName.toLowerCase());
      const record = existing || { id: String(returns.length + 1), status: "TO_RETURN", version: 1 };
      Object.assign(record, {
        retailer: payload.retailer,
        itemName: payload.itemName,
        orderReference: payload.orderReference,
        returnDeadline: payload.returnDeadline,
        refundAmount: payload.refundAmount,
        currency: "USD",
        version: record.version + (existing ? 1 : 0),
      });
      if (!existing) returns.push(record);
      return route.fulfill({
        status: existing ? 200 : 201,
        contentType: "application/json",
        body: JSON.stringify(record),
      });
    }

    return route.fulfill({ status: 404, body: "Not found" });
  });
}

async function signIn(page, email = "shopper@example.com", password = "a-strong-password", options = {}) {
  const calls = await mockApi(page, { ...options, accounts: [[email, password]] });
  await page.goto("/");
  await page.locator("#auth-email").fill(email);
  await page.getByLabel("Password").fill(password);
  await page.locator("#auth-submit").click();
  await expect(page.locator("#account-menu")).toBeVisible();
  return calls;
}

test("shows the dedicated sign-in entry before the private dashboard", async ({ page }) => {
  await mockApi(page);
  await page.goto("/");
  await expect(page.getByRole("dialog", { name: "Sign in" })).toBeVisible();
  await expect(page.locator("#auth-email")).toBeVisible();
  await expect(page.locator("#auth-password")).toBeVisible();
  await expect(page.locator("#dashboard")).toBeHidden();
  await expect(page.locator("#account-menu")).toBeHidden();
});

test("shows a useful duplicate-email error during account creation", async ({ page }) => {
  await mockApi(page, { accounts: [["taken@example.com", "a-strong-password"]] });
  await page.goto("/");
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


test("automatically previews an uploaded order and submits only after review", async ({ page }) => {
  const calls = await signIn(page);
  await page.getByRole("button", { name: "+ Add return" }).click();
  await page.locator("#order-details-file").setInputFiles({
    name: "amazon-order.txt",
    mimeType: "text/plain",
    buffer: Buffer.from("Amazon\\nOrder number: 123-1234567-1234567\\nItem: Wireless headphones\\nOrder date: Dec 1, 2026\\nReturn by: Jan 10, 2027\\nTotal: $89.99"),
  });
  await expect(page.locator('#return-form input[name="item"]')).toHaveValue("Wireless headphones");
  await expect(page.locator('#return-form input[name="orderReference"]')).toHaveValue("123-1234567-1234567");
  await expect(page.locator("#order-read-status")).toContainText("Review or edit");
  await expect(page.locator("#read-order-details")).toHaveCount(0);
  expect(calls.create).toBe(0);
  await page.locator('#return-form input[name="item"]').fill("Wireless headphones - black");
  await page.getByRole("button", { name: "Save return" }).click();
  await expect(page.locator("#returns")).toContainText("Wireless headphones - black");
  expect(calls.create).toBe(1);
});

test("shows update action for the same platform, order ID, and item", async ({ page }) => {
  const initialReturns = [{
    id: "existing-1", retailer: "Amazon", itemName: "Wireless headphones",
    orderReference: "123-1234567-1234567", status: "TO_RETURN",
    returnDeadline: "2027-01-10", refundAmount: 89.99, currency: "USD", version: 1,
  }];
  await signIn(page, "shopper@example.com", "a-strong-password", { initialReturns });
  await page.getByRole("button", { name: "+ Add return" }).click();
  await page.locator("#order-details-file").setInputFiles({
    name: "amazon-order.txt",
    mimeType: "text/plain",
    buffer: Buffer.from("Amazon\\nOrder number: 123-1234567-1234567\\nItem: Wireless headphones\\nReturn by: Jan 10, 2027"),
  });
  await expect(page.locator("#duplicate-order-notice")).toContainText("update it");
  await expect(page.getByRole("button", { name: "Update existing item" })).toBeVisible();
});
\n
test("automatically previews an uploaded order and submits only after review", async ({ page }) => {
  const calls = await signIn(page);
  await page.getByRole("button", { name: "+ Add return" }).click();
  await page.locator("#order-details-file").setInputFiles({
    name: "amazon-order.txt",
    mimeType: "text/plain",
    buffer: Buffer.from(["Amazon", "Order number: 123-1234567-1234567", "Item: Wireless headphones", "Order date: Dec 1, 2026", "Return by: Jan 10, 2027", "Total: $89.99"].join("\n")),
  });
  await expect(page.locator('#return-form input[name="item"]')).toHaveValue("Wireless headphones");
  await expect(page.locator('#return-form input[name="orderReference"]')).toHaveValue("123-1234567-1234567");
  await expect(page.locator("#order-read-status")).toContainText("Review or edit");
  await expect(page.locator("#read-order-details")).toHaveCount(0);
  expect(calls.create).toBe(0);
  await page.locator('#return-form input[name="item"]').fill("Wireless headphones - black");
  await page.getByRole("button", { name: "Save return" }).click();
  await expect(page.locator("#returns")).toContainText("Wireless headphones - black");
  expect(calls.create).toBe(1);
});

test("shows update action for the same platform, order ID, and item", async ({ page }) => {
  const initialReturns = [{
    id: "existing-1", retailer: "Amazon", itemName: "Wireless headphones",
    orderReference: "123-1234567-1234567", status: "TO_RETURN",
    returnDeadline: "2027-01-10", refundAmount: 89.99, currency: "USD", version: 1,
  }];
  await signIn(page, "shopper@example.com", "a-strong-password", { initialReturns });
  await page.getByRole("button", { name: "+ Add return" }).click();
  await page.locator("#order-details-file").setInputFiles({
    name: "amazon-order.txt",
    mimeType: "text/plain",
    buffer: Buffer.from(["Amazon", "Order number: 123-1234567-1234567", "Item: Wireless headphones", "Return by: Jan 10, 2027"].join("\n")),
  });
  await expect(page.locator("#duplicate-order-notice")).toContainText("update it");
  await expect(page.getByRole("button", { name: "Update existing item" })).toBeVisible();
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
