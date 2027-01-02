const { test, expect } = require("@playwright/test");

async function mockApi(page, options = {}) {
  const accounts = new Map(options.accounts || []);
  const returns = [...(options.initialReturns || [])];
  const calls = { create: 0, update: 0, reset: 0, resetConfirm: 0, csrf: 0 };
  let authenticatedEmail = null;

  await page.route("https://api.returnjar.com/**", async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    const method = request.method();

    if (url.pathname === "/api/auth/password-reset/confirm" && method === "POST") {
      calls.resetConfirm += 1;
      return route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ message: "Your password has been reset. You can now sign in." }) });
    }

    if (url.pathname === "/api/auth/password-reset" && method === "POST") {
      calls.reset += 1;
      return route.fulfill({ status: 202, contentType: "application/json", body: JSON.stringify({ message: "If an account exists for that email, a password reset link will be sent." }) });
    }

    if (url.pathname === "/api/imports" && method === "GET") {
      return route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify(options.imports || []),
      });
    }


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
        body: JSON.stringify({ email: authenticatedEmail, inboxAddress: "0123456789abcdef0123456789abcdef0123@returnjar.com" }),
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

    if (url.pathname.startsWith("/api/returns/") && method === "PATCH") {
      calls.update += 1;
      const id = url.pathname.split("/").pop();
      const payload = request.postDataJSON();
      const record = returns.find((item) => item.id === id);
      if (!record || record.version !== payload.expectedVersion) {
        return route.fulfill({ status: 409, contentType: "application/json", body: JSON.stringify({ message: "Return was changed; reload and try again" }) });
      }
      Object.assign(record, {
        retailer: payload.retailer,
        itemName: payload.itemName,
        orderReference: payload.orderReference,
        purchasedAt: payload.purchasedAt,
        returnDeadline: payload.returnDeadline,
        reason: payload.reason,
        refundAmount: payload.refundAmount,
        currency: payload.currency,
        version: record.version + 1,
      });
      return route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(record) });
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
  return calls;
}

async function signIn(page, email = "shopper@example.com", password = "a-strong-password", options = {}) {
  const calls = await mockApi(page, { ...options, accounts: [[email, password]] });
  await page.goto("/app/");
  await page.locator("#auth-email").fill(email);
  await page.locator("#auth-password").fill(password);
  await page.locator("#auth-submit").click();
  await expect(page.locator("#account-menu")).toBeVisible();
  return calls;
}

test("shows the guest preview without a guest label and links to sign-in and registration", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText("GUEST DEMO")).toHaveCount(0);
  await expect(page.getByText("Recent orders")).toBeVisible();
  await expect(page.getByRole("link", { name: "Sign in" })).toHaveAttribute("href", "/app/");
  await expect(page.getByRole("link", { name: "Create your account" })).toHaveAttribute("href", "/app/?mode=register");
});

test("gives Recent orders a balanced search control and keeps product/store/order matching responsive", async ({ page }) => {
  await page.goto("/");
  const toolbar = page.locator(".demo-workspace .toolbar");
  const search = page.locator("#search");
  await expect(page.getByText("Find an item by product, store or order number.")).toBeVisible();
  await expect(toolbar.locator(".search-control")).toBeVisible();
  await expect(search).toHaveAttribute("placeholder", "Search products, stores or order #");
  await expect(toolbar.locator("#platform-filter")).toBeVisible();
  await search.fill("Nike");
  await expect(page.locator("#orders .order")).toHaveCount(1);
  await expect(page.locator("#orders")).toContainText("Air Max running shoes");
  await search.fill("NK-48291");
  await expect(page.locator("#orders .order")).toHaveCount(1);
  await search.fill("no matching order");
  await expect(page.locator("#orders")).toContainText("No matching orders. Try another search or add an order.");
  for (const width of [1440, 1024, 768, 390, 320]) {
    await page.setViewportSize({ width, height: 900 });
    await expect.poll(async () => page.evaluate(() =>
      document.documentElement.scrollWidth <= document.documentElement.clientWidth
    )).toBe(true);
  }
});

test("frames the quick demo as a polished sample workspace on desktop and mobile", async ({ page }) => {
  await page.goto("/");
  const workspace = page.locator(".demo-workspace");
  await expect(workspace).toBeVisible();
  await expect(workspace.locator(".demo-workspace-title")).toHaveText("A clearer view of every return");
  await expect(workspace.locator(".demo-preview-pill")).toContainText("Sample data");
  await expect(workspace.locator("#total")).toHaveText("6");
  await expect(workspace.locator("#orders .order")).toHaveCount(5);
  for (const width of [1440, 1024, 768, 390, 320]) {
    await page.setViewportSize({ width, height: 900 });
    await expect.poll(async () => page.evaluate(() =>
      document.documentElement.scrollWidth <= document.documentElement.clientWidth
    )).toBe(true);
  }
});

test("presents the sample dashboard with a clear urgent return and accurate summary", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("region", { name: "Order summary" })).toBeVisible();
  await expect(page.locator("#total")).toHaveText("6");
  await expect(page.locator("#pending")).toHaveText("4");
  await expect(page.locator("#urgent")).toHaveText("1");
  await expect(page.locator("#attention-card")).toContainText("Classic denim jacket");
  await expect(page.locator("#attention-card")).toContainText("3 days left");
  await expect(page.getByRole("heading", { name: "Recent orders" })).toBeVisible();
  await expect(page.locator("#orders")).not.toContainText("Classic denim jacket");
  await expect(page.locator("#orders")).toContainText("Air Max running shoes");
});

test("opens registration directly from the guest demo link", async ({ page }) => {
  await mockApi(page);
  await page.goto("/app/?mode=register");
  await expect(page.getByRole("heading", { name: "Create your account" })).toBeVisible();
  await expect(page.getByRole("button", { name: "I already have an account" })).toBeVisible();
});

test("shows the dedicated sign-in entry before the private dashboard", async ({ page }) => {
  await mockApi(page);
  await page.goto("/app/");
  await expect(page.getByRole("dialog", { name: "Sign in" })).toBeVisible();
  await expect(page.locator("#auth-email")).toBeVisible();
  await expect(page.locator("#auth-password")).toBeVisible();
  await expect(page.locator("#dashboard")).toBeHidden();
  await expect(page.locator("#account-menu")).toBeHidden();
});

test("shows a useful duplicate-email error during account creation", async ({ page }) => {
  await mockApi(page, { accounts: [["taken@example.com", "a-strong-password"]] });
  await page.goto("/app/");
  await page.getByRole("button", { name: "Create an account" }).click();
  await page.locator("#auth-email").fill(" TAKEN@example.com ");
  await page.locator("#auth-password").fill("a-strong-password");
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page.locator("#auth-error")).toBeVisible();
  await expect(page.locator("#auth-error")).toContainText("already exists");
  await expect(page.locator("#account-menu")).toBeHidden();
});

test("shows inline errors for invalid email and short registration password", async ({ page }) => {
  await mockApi(page);
  await page.goto("/app/");
  await page.getByRole("button", { name: "Create an account" }).click();
  await page.locator("#auth-email").fill("not-an-email");
  await page.locator("#auth-password").fill("short");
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
  await page.goto("/app/");
  await page.getByRole("button", { name: "Create an account" }).click();
  await page.locator("#auth-email").fill("new@example.com");
  await page.locator("#auth-password").fill("a-strong-password");
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page.locator("#account-menu")).toBeVisible();
  await expect(page.locator("#account-email")).toHaveText("new@example.com");
  await expect(page.locator("#app-message")).toContainText("Account created.");
  await expect(page.getByRole("button", { name: "+ Add order" })).toBeVisible();
});

test("shows a clear error for an incorrect password", async ({ page }) => {
  await mockApi(page, { accounts: [["shopper@example.com", "a-strong-password"]] });
  await page.goto("/app/");
  await page.locator("#auth-email").fill("shopper@example.com");
  await page.locator("#auth-password").fill("wrong-password");
  await page.locator("#auth-submit").click();
  await expect(page.locator("#auth-error")).toContainText("Email or password is incorrect");
});

test("keeps sign out inside the account menu and returns to sign in", async ({ page }) => {
  await signIn(page);
  await page.locator("#account-menu summary").click();
  await expect(page.getByText("shopper@example.com")).toBeVisible();
  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page.locator("#account-menu")).toBeHidden();
  await expect(page.getByRole("dialog", { name: "Sign in" })).toBeVisible();
});


test("shows the private forwarding address directly in Add Item email import", async ({ page }) => {
  await signIn(page);
  await page.getByRole("button", { name: "+ Add order" }).click();
  await page.getByRole("tab", { name: "Email import" }).click();
  const panel = page.locator("#forward-entry-panel");
  await expect(panel.locator("#forwarding-address")).toHaveText("Ready to copy when you need it.");
  await expect(panel).not.toContainText("0123456789abcdef0123456789abcdef0123@returnjar.com");
  await expect(panel.locator("#copy-forwarding-address")).toBeEnabled();
  await expect(panel).toContainText("adds or updates the matching item");
  await expect(panel).not.toContainText("Preview Return Finder");
  await expect(panel).not.toContainText("Review");
  await expect(page.locator("#preview-email")).toHaveCount(0);
  await expect(page.locator(".email-drafts-details")).toHaveCount(0);
});

test("adds a return through manual entry and updates the dashboard", async ({ page }) => {
  await signIn(page);
  await page.getByRole("button", { name: "+ Add order" }).click();
  await page.locator("#return-retailer").selectOption("Target");
  await expect(page.locator("#form-policy-guidance")).toBeVisible();
  await expect(page.locator("#form-policy-guidance")).toContainText("Target");
  await expect(page.locator("#return-policies")).not.toBeVisible();
  await expect(page.locator("#selected-policy-note")).toContainText("Target");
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
  await page.getByRole("button", { name: "+ Add order" }).click();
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

test("uses neutral retailer monograms for known, unsupported, and custom platforms", async ({ page }) => {
  await signIn(page, "shopper@example.com", "a-strong-password", { initialReturns: [
    { id: "amazon-1", retailer: "Amazon", itemName: "Wireless headphones", status: "TO_RETURN", version: 1 },
    { id: "bestbuy-1", retailer: "Best Buy", itemName: "USB-C dock", status: "TO_RETURN", version: 1 },
    { id: "custom-1", retailer: "Local Bike Shop", itemName: "Road helmet", status: "TO_RETURN", version: 1 },
  ] });
  const cards = page.locator(".return-card");
  await expect(cards.nth(0).locator(".retailer-fallback")).toHaveText("AM");
  await expect(cards.nth(1).locator(".retailer-fallback")).toHaveText("BB");
  await expect(cards.nth(2).locator(".retailer-fallback")).toHaveText("LB");
  for (const icon of await page.locator(".retailer-icon").all()) {
    await expect(icon.locator("img")).toHaveCount(0);
    const box = await icon.boundingBox();
    expect(box.width).toBeGreaterThan(0);
    expect(box.height).toBeGreaterThan(0);
  }
});
test("shows update action for the same platform, order ID, and item", async ({ page }) => {
  const initialReturns = [{
    id: "existing-1", retailer: "Amazon", itemName: "Wireless headphones",
    orderReference: "123-1234567-1234567", status: "TO_RETURN",
    returnDeadline: "2027-01-10", refundAmount: 89.99, currency: "USD", version: 1,
  }];
  await signIn(page, "shopper@example.com", "a-strong-password", { initialReturns });
  await page.getByRole("button", { name: "+ Add order" }).click();
  await page.locator("#order-details-file").setInputFiles({
    name: "amazon-order.txt",
    mimeType: "text/plain",
    buffer: Buffer.from(["Amazon", "Order number: 123-1234567-1234567", "Item: Wireless headphones", "Return by: Jan 10, 2027"].join("\n")),
  });
  await expect(page.locator("#duplicate-order-notice")).toContainText("update it");
  await expect(page.getByRole("button", { name: "Update existing item" })).toBeVisible();
});


test("saves a named Other retailer and offers it in future platform choices", async ({ page }) => {
  const calls = await signIn(page);
  await page.getByRole("button", { name: "+ Add order" }).click();
  await page.locator("#return-retailer").selectOption("Other");
  await expect(page.locator("#custom-retailer-field")).toBeVisible();
  await page.locator("#custom-retailer-name").fill("Local Bike Shop");
  await page.locator('#return-form input[name="item"]').fill("Road helmet");
  await page.getByRole("button", { name: "Save return" }).click();
  await expect(page.locator("#returns")).toContainText("Road helmet");
  await expect(page.locator("#app-message")).toContainText("Return saved");
  await expect(page.locator("#return-retailer")).toContainText("Local Bike Shop");
  expect(calls.create).toBe(1);
});

test("opens return details and edits the saved return", async ({ page }) => {
  const initialReturns = [{
    id: "return-1", retailer: "Amazon", itemName: "Wireless headphones",
    orderReference: "ORDER-123", purchasedAt: "2026-12-01", returnDeadline: "2027-01-10",
    reason: "Wrong color", status: "TO_RETURN", refundAmount: 89.99, currency: "USD", version: 1,
  }];
  const calls = await signIn(page, "shopper@example.com", "a-strong-password", { initialReturns });
  await page.locator(".return-card").click();
  await expect(page.getByRole("dialog", { name: "Return details" })).toBeVisible();
  await expect(page.locator("#detail-item")).toHaveText("Wireless headphones");
  await page.getByRole("button", { name: "Edit" }).click();
  await expect(page.getByRole("heading", { name: "Edit return" })).toBeVisible();
  await page.locator('#return-form input[name="item"]').fill("Wireless headphones - blue");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.locator("#returns")).toContainText("Wireless headphones - blue");
  await expect(page.locator("#app-message")).toContainText("Return details updated");
  expect(calls.update).toBe(1);
});

test("opens the edit form from Deadline needed and saves the missing return deadline", async ({ page }) => {
  const calls = await signIn(page, "shopper@example.com", "a-strong-password", { initialReturns: [
    { id: "missing-deadline", retailer: "Best Buy", itemName: "Wireless headphones", orderReference: "ORDER-456", purchasedAt: "2026-12-20", returnDeadline: "", status: "TO_RETURN", refundAmount: 121, currency: "USD", version: 1 },
  ] });

  const deadlineButton = page.getByRole("button", { name: "Deadline needed for Wireless headphones" });
  await expect(deadlineButton).toBeEnabled();
  await deadlineButton.click();

  await expect(page.getByRole("heading", { name: "Edit return" })).toBeVisible();
  await expect(page.locator('#return-form input[name="item"]')).toHaveValue("Wireless headphones");
  await page.locator('#return-form input[name="deadline"]').fill("2027-02-01");
  await page.getByRole("button", { name: "Save changes" }).click();

  await expect(page.locator("#returns")).toContainText("Feb 1, 2027");
  await expect(page.locator("#app-message")).toContainText("Return details updated");
  expect(calls.update).toBe(1);
});

test("keeps the simplified email forwarding card aligned on mobile", async ({ page, isMobile }) => {
  test.skip(!isMobile, "iPhone layout check");
  await signIn(page);
  await page.getByRole("button", { name: "+ Add order" }).click();
  await page.getByRole("tab", { name: "Email import" }).click();
  await expect(page.locator("#forwarding-address")).toBeVisible();
  const dimensions = await page.evaluate(() => {
    const viewport = document.documentElement.clientWidth;
    const content = document.documentElement.scrollWidth;
    const address = document.querySelector("#forwarding-address").getBoundingClientRect();
    const button = document.querySelector("#copy-forwarding-address").getBoundingClientRect();
    return { viewport, content, addressRight: address.right, buttonRight: button.right };
  });
  expect(dimensions.content).toBeLessThanOrEqual(dimensions.viewport);
  expect(dimensions.addressRight).toBeLessThanOrEqual(dimensions.viewport);
  expect(dimensions.buttonRight).toBeLessThanOrEqual(dimensions.viewport);
});

test("keeps the mobile dashboard within the viewport", async ({ page, isMobile }) => {
  test.skip(!isMobile, "Mobile viewport check");
  await mockApi(page);
  await page.goto("/app/");
  const dimensions = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    content: document.documentElement.scrollWidth,
  }));
  expect(dimensions.content).toBeLessThanOrEqual(dimensions.viewport);
  await expect(page.getByRole("dialog", { name: "Sign in" })).toBeVisible();
});


test("forgot password opens an email reset form and submits the request", async ({ page }) => {
  const calls = await mockApi(page);
  await page.goto("/app/");
  await page.locator("#auth-email").fill("shopper@example.com");
  await page.getByRole("button", { name: "Forgot password?" }).click();
  await expect(page.locator("#reset-email")).toHaveValue("shopper@example.com");
  await page.getByRole("button", { name: "Send reset link" }).click();
  await expect(page.locator("#password-reset-message")).toContainText("If an account exists");
  expect(calls.reset).toBe(1);
});

test("filters forwarded email imports by retailer platform", async ({ page }) => {
  await signIn(page, "shopper@example.com", "a-strong-password", { imports: [
    { id: "import-amazon", source: "FORWARDED", status: "APPROVED", createdAt: "2027-01-01T12:00:00Z", items: [{ id: "a1", retailer: "Amazon", itemName: "Wireless headphones", reviewState: "APPROVED", returnId: "1" }] },
    { id: "import-target", source: "FORWARDED", status: "PARTIAL", createdAt: "2027-01-01T11:00:00Z", items: [{ id: "t1", retailer: "Target", itemName: "Desk lamp", reviewState: "REVIEW" }] },
    { id: "import-ebay", source: "FORWARDED", status: "RECEIVED", createdAt: "2027-01-01T10:00:00Z", items: [{ id: "e1", retailer: "eBay", itemName: "USB hub", reviewState: "REVIEW" }] }
  ] });
  await page.locator("#email-activity-tab").click();
  const filter = page.locator("#email-platform-filter");
  await expect(filter).toBeVisible();
  await expect(filter.locator("option")).toHaveCount(4);
  await expect(page.locator(".email-activity-count")).toHaveText("3 emails");
  await filter.selectOption("Target");
  await expect(page.locator(".email-activity-count")).toHaveText("1 matching email");
  await expect(page.locator("#email-activity")).toContainText("Desk lamp");
  await expect(page.locator("#email-activity")).not.toContainText("Wireless headphones");
  await filter.selectOption("all");
  await expect(page.locator(".email-activity-count")).toHaveText("3 emails");
  await expect(page.locator("#email-activity")).toContainText("Wireless headphones");
  await expect(page.locator("#email-activity")).toContainText("USB hub");
});

test("does not show a forwarded email draft review queue", async ({ page }) => {
  await signIn(page);
  await page.getByRole("button", { name: "+ Add order" }).click();
  await page.getByRole("tab", { name: "Email import" }).click();
  await expect(page.locator(".email-drafts-details")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Review" })).toHaveCount(0);
});


test("does not offer Gmail inbox search or a preview workflow", async ({ page }) => {
  await signIn(page);
  await page.getByRole("button", { name: "+ Add order" }).click();
  await page.getByRole("tab", { name: "Email import" }).click();
  await expect(page.locator("#connect-gmail")).toHaveCount(0);
  await expect(page.locator("#open-return-finder")).toHaveCount(0);
  await expect(page.locator("#gmail-search-controls")).toHaveCount(0);
  await expect(page.locator("#email-import-list")).toHaveCount(0);
});

test("reset email link lets the user choose a new password", async ({ page }) => {
  const calls = await mockApi(page);
  await page.goto("/app/?resetToken=one-time-token");
  await expect(page.getByRole("dialog", { name: "Choose a new password" })).toBeVisible();
  await page.locator("#new-password").fill("a-new-strong-password");
  await page.locator("#confirm-new-password").fill("a-different-password");
  await page.getByRole("button", { name: "Update password" }).click();
  await expect(page.locator("#password-reset-confirm-message")).toContainText("passwords do not match");
  expect(calls.resetConfirm).toBe(0);
  await page.locator("#confirm-new-password").fill("a-new-strong-password");
  await page.getByRole("button", { name: "Update password" }).click();
  await expect(page.locator("#password-reset-confirm-message")).toContainText("Your password has been reset");
  expect(calls.resetConfirm).toBe(1);
});


test("restores the password-reset button and shows an error when the reset request fails", async ({ page }) => {
  await mockApi(page);
  await page.route("https://api.returnjar.com/api/auth/password-reset", (route) => route.abort("failed"));
  await page.goto("/app/");
  await page.locator("#auth-email").fill("shopper@example.com");
  await page.getByRole("button", { name: "Forgot password?" }).click();
  const submit = page.getByRole("button", { name: "Send reset link" });
  await submit.click();
  await expect(page.locator("#password-reset-message")).toContainText("We couldn't reach ReturnJar. Check your connection and try again.");
  await expect(submit).toBeEnabled();
  await expect(submit).toHaveText("Send reset link");
});

test("updates the return-policy guidance when the selected platform changes", async ({ page }) => {
  await signIn(page);
  await page.getByRole("button", { name: "+ Add order" }).click();
  const platform = page.locator("#return-retailer");
  await platform.selectOption("Target");
  await expect(page.locator("#form-policy-guidance")).toBeVisible();
  await expect(page.locator("#form-policy-guidance")).toContainText("Target");
  await expect(page.locator("#return-policies")).not.toBeVisible();
  await expect(page.locator("#selected-policy-note")).toContainText("Target");
  await platform.selectOption("Amazon");
  await expect(page.locator("#selected-policy-note")).toContainText("Amazon");
  await expect(page.locator("#selected-policy-note")).not.toContainText("Target");
});


test("extracts multiple products from one uploaded order and saves each after review", async ({ page }) => {
  const calls = await signIn(page);
  await page.getByRole("button", { name: "+ Add order" }).click();
  await page.locator("#order-details-file").setInputFiles({
    name: "amazon-order.txt", mimeType: "text/plain",
    buffer: Buffer.from(["Amazon", "Order number: 114-9876543-2109876", "Item 1: Kindle Paperwhite (16 GB) - 6.8 Display, Waterproof, Black - $149.99", "Item 2: Echo Dot (5th Gen, 2022 release) - Charcoal - $49.99", "Order total: $198.34"].join("\n")),
  });
  await expect(page.locator("#extracted-items-review")).toBeVisible();
  await expect(page.locator("#extracted-items-list [data-extracted-item]")).toHaveCount(2);
  await expect(page.locator("#order-read-status")).toContainText("2 items found");
  await page.getByRole("button", { name: "Save return" }).click();
  await expect(page.locator("#to-return-count")).toHaveText("2");
  await expect(page.locator("#returns")).toContainText("Kindle Paperwhite");
  await expect(page.locator("#returns")).toContainText("Echo Dot");
  expect(calls.create).toBe(2);
});

test("accepts common order file extensions and shows selected retailer policy only", async ({ page }) => {
  await signIn(page);
  await page.getByRole("button", { name: "+ Add order" }).click();
  await expect(page.locator("#order-details-file")).toHaveAttribute("accept", /\.pdf/);
  await expect(page.locator("#order-details-file")).toHaveAttribute("accept", /\.heic/);
  await page.locator("#return-retailer").selectOption("Walmart");
  await expect(page.locator("#form-policy-guidance")).toBeVisible();
  await expect(page.locator("#form-policy-guidance .policy-guidance-card")).toContainText("Marketplace sellers");
  await expect(page.locator("#form-policy-guidance .policy-guidance-card a")).toHaveAttribute("href", /walmart.com/);
  await expect(page.locator("#return-policies")).not.toBeVisible();
});

test("reads an order screenshot through OCR and separates item prices from the order total", async ({ page }) => {
  const calls = await signIn(page);
  await page.evaluate(() => {
    window.Tesseract = {
      recognize: async () => ({
        data: { text: [
          "Amazon",
          "Order number: 114-9876543-2109876",
          "Item 1: Kindle Paperwhite (16 GB) - $149.99",
          "Quantity: 1",
          "Item 2: Echo Dot (5th Gen, 2022 release) - $49.99",
          "Quantity: 2",
          "Order total: $249.97",
        ].join("\n") },
      }),
    };
  });
  await page.getByRole("button", { name: "+ Add order" }).click();
  await page.locator("#order-details-file").setInputFiles({
    name: "amazon-order.png", mimeType: "image/png", buffer: Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/lWQAAAAASUVORK5CYII=", "base64"),
  });
  const rows = page.locator("#extracted-items-list [data-extracted-item]");
  await expect(rows).toHaveCount(2);
  await expect(rows.nth(0).locator("input").nth(1)).toHaveValue("149.99");
  await expect(rows.nth(0).locator("input").nth(2)).toHaveValue("1");
  await expect(rows.nth(1).locator("input").nth(1)).toHaveValue("49.99");
  await expect(rows.nth(1).locator("input").nth(2)).toHaveValue("2");
  await expect(page.locator("#return-form [name=value]")).toHaveValue("149.99");
  await page.getByRole("button", { name: "Save return" }).click();
  await expect(page.locator("#to-return-count")).toHaveText("2");
  expect(calls.create).toBe(2);
});


test("shows the first hero walkthrough step immediately on load", async ({ page }) => {
  await page.goto("/");
  const firstStep = page.locator(".walkthrough-card").first();
  await expect(firstStep).toContainText("1. Add a purchase");
  await expect.poll(() => firstStep.evaluate((element) => getComputedStyle(element).opacity)).not.toBe("0");
});

test("uses a balanced desktop landing layout without horizontal overflow", async ({ page, isMobile }) => {
  test.skip(isMobile, "Desktop landing layout check");
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/");
  const layout = await page.evaluate(() => {
    const shell = document.querySelector(".shell").getBoundingClientRect();
    const hero = document.querySelector(".landing-intro");
    const walkthrough = document.querySelector(".walkthrough").getBoundingClientRect();
    const cards = [...document.querySelectorAll(".add-methods > .stat")].map((card) => card.getBoundingClientRect());
    const panel = document.querySelector('.shell > section.stat[aria-labelledby="demo-how-title"]').getBoundingClientRect();
    return {
      viewport: document.documentElement.clientWidth,
      scrollWidth: document.documentElement.scrollWidth,
      shellWidth: shell.width,
      heroColumns: getComputedStyle(hero).gridTemplateColumns.split(" ").length,
      walkthroughWidth: walkthrough.width,
      cardWidths: cards.map((card) => card.width),
      panelWidth: panel.width,
      iconCount: document.querySelectorAll(".walkthrough-icon svg, .step-icon svg").length,
    };
  });
  expect(layout.scrollWidth).toBeLessThanOrEqual(layout.viewport);
  expect(layout.shellWidth).toBeGreaterThan(1100);
  expect(layout.heroColumns).toBe(2);
  expect(layout.walkthroughWidth).toBeGreaterThanOrEqual(420);
  expect(Math.abs(layout.cardWidths[0] - layout.cardWidths[1])).toBeLessThanOrEqual(1);
  expect(layout.panelWidth).toBeGreaterThan(1100);
  // The current walkthrough intentionally uses emoji; only the two add-method cards use SVG icons.
  expect(layout.iconCount).toBe(2);
});

test("keeps the two add-method cards balanced and styles the selected tour tab", async ({ page, isMobile }) => {
  await page.goto("/");
  const columns = await page.locator(".add-methods").evaluate((element) => getComputedStyle(element).gridTemplateColumns.split(" ").length);
  expect(columns).toBe(isMobile ? 1 : 2);
  await page.getByRole("button", { name: "Choose how to add a return" }).click();
  const manual = page.locator("#manual-tab");
  const email = page.locator("#email-tab");
  await expect(manual).toHaveAttribute("aria-selected", "true");
  await expect(email).toHaveAttribute("aria-selected", "false");
  await expect(page.locator("#manual-policy")).toContainText("Amazon return windows vary");
  await email.click();
  await expect(email).toHaveAttribute("aria-selected", "true");
  await expect(manual).toHaveAttribute("aria-selected", "false");
});

test("renders public footer links and crawlable policy pages in the sitemap", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("link", { name: "Privacy Policy" })).toHaveAttribute("href", "/privacy.html");
  await expect(page.getByRole("link", { name: "Terms of Service" })).toHaveAttribute("href", "/terms.html");
  await expect(page.getByRole("link", { name: "Contact / Support" })).toHaveAttribute("href", /mailto:orders@returnjar.com/);
  await expect(page.getByRole("link", { name: "Frequently asked questions" })).toHaveAttribute("href", "#faq-dialog");
  const sitemap = await page.request.get("/sitemap.xml");
  expect(sitemap.ok()).toBeTruthy();
  const sitemapText = await sitemap.text();
  expect(sitemapText).toContain("https://returnjar.com/privacy.html");
  expect(sitemapText).toContain("https://returnjar.com/terms.html");
});

test("shows legal links only on registration and keeps forgot password on sign-in", async ({ page }) => {
  await mockApi(page);
  await page.goto("/app/?mode=register");
  await expect(page.getByRole("dialog", { name: "Create your account" })).toBeVisible();
  await expect(page.locator("#auth-legal")).toBeVisible();
  await expect(page.locator("#auth-legal a", { hasText: "Privacy Policy" })).toHaveAttribute("href", "/privacy.html");
  await expect(page.locator("#auth-legal a", { hasText: "Terms of Service" })).toHaveAttribute("href", "/terms.html");
  await expect(page.locator("#forgot-password")).toBeHidden();
  await page.locator("#auth-toggle").click();
  await expect(page.locator("#auth-legal")).toBeHidden();
  await expect(page.locator("#forgot-password")).toBeVisible();
  const headingFont = await page.locator("#auth-title").evaluate((element) => getComputedStyle(element).fontFamily);
  expect(headingFont).not.toContain("Georgia");
  const logoOutline = await page.locator(".auth-brand").evaluate((element) => getComputedStyle(element).outlineStyle);
  expect(logoOutline).toBe("none");
});


test("FAQ popup opens from the footer and keeps the page uncluttered", async ({ page }) => {
  await page.goto("/");
  const dialog = page.locator("#faq-dialog");
  await expect(dialog).toBeHidden();
  await page.getByRole("link", { name: "Frequently asked questions" }).click();
  await expect(dialog).toBeVisible();
  await expect(page.getByRole("heading", { name: "Frequently asked questions" })).toBeVisible();
  await expect(dialog.locator(".faq-list details")).toHaveCount(8);
  await expect(dialog.getByText("Does ReturnJar process returns for me?")).toBeVisible();
  await expect(dialog.getByText("ReturnJar is an independent tracking tool, not the retailer.")).toBeVisible();
  await page.getByRole("button", { name: "Close frequently asked questions" }).click();
  await expect(dialog).toBeHidden();
});


test("finds unlabeled product names in retailer-independent receipt text locally", async ({ page }) => {
  await signIn(page);
  await page.getByRole("button", { name: "+ Add order" }).click();
  await page.locator("#order-details-file").setInputFiles({
    name: "store-receipt.txt", mimeType: "text/plain",
    buffer: Buffer.from([
      "PURCHASE CONFIRMATION",
      "Wireless Noise Cancelling Headphones",
      "$89.99",
      "Quantity: 1",
      "Order total: $94.99",
      "Thank you for shopping",
    ].join(String.fromCharCode(10))),
  });
  await expect(page.locator("#return-form [name=item]")).toHaveValue("Wireless Noise Cancelling Headphones");
  await expect(page.locator("#return-form [name=value]")).toHaveValue("89.99");
  await expect(page.locator("#order-read-status")).toContainText("Order details found");
});


test("extracts every product from a Target-style multi-item order screenshot", async ({ page }) => {
  const calls = await signIn(page);
  await page.evaluate(() => {
    window.Tesseract = {
      recognize: async () => ({
        data: { text: [
          "TARGET",
          "Thank you for your order!",
          "Order #9876543210",
          "Placed today",
          "Estimated delivery: Wed, Nov 18",
          "Keurig K-Elite Single-Serve Coffee Maker -",
          "Brushed Slate",
          "Qty: 1",
          "$149.99",
          "Target Home Velvet Throw Pillow - Forest",
          "Green",
          "Qty: 2",
          "$30.00 ($15.00 each)",
          "Alex Johnson",
          "789 Pine Street",
          "Chicago, IL 60614",
          "Order Summary",
          "Subtotal (3 items) $179.99",
          "Delivery Free",
          "Discounts (Target Circle) -$15.00",
          "Estimated Tax $14.85",
          "Total $179.84",
          "Target RedCard",
        ].join(String.fromCharCode(10)) },
      }),
    };
  });
  await page.getByRole("button", { name: "+ Add order" }).click();
  await page.locator("#order-details-file").setInputFiles({
    name: "target-order.png", mimeType: "image/png",
    buffer: Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/lWQAAAAASUVORK5CYII=", "base64"),
  });
  const rows = page.locator("#extracted-items-list [data-extracted-item]");
  await expect(rows).toHaveCount(2);
  await expect(rows.nth(0).locator("input").nth(0)).toHaveValue("Keurig K-Elite Single-Serve Coffee Maker Brushed Slate");
  await expect(rows.nth(0).locator("input").nth(1)).toHaveValue("149.99");
  await expect(rows.nth(0).locator("input").nth(2)).toHaveValue("1");
  await expect(rows.nth(1).locator("input").nth(0)).toHaveValue("Target Home Velvet Throw Pillow - Forest Green");
  await expect(rows.nth(1).locator("input").nth(1)).toHaveValue("30.00");
  await expect(rows.nth(1).locator("input").nth(2)).toHaveValue("2");
  await expect(page.locator("#order-read-status")).toContainText("2 items found");
  await page.getByRole("button", { name: "Save return" }).click();
  await expect(page.locator("#returns")).toContainText("Keurig K-Elite Single-Serve Coffee Maker");
  await expect(page.locator("#returns")).toContainText("Target Home Velvet Throw Pillow");
  expect(calls.create).toBe(2);
});

test("handles varied receipt layouts without mistaking totals, addresses, or payment text for products", async ({ page }) => {
  const cases = [
    {
      name: "inline-price-and-quantity",
      text: ["Walmart", "Order #W12345678", "USB-C Charging Hub $24.99 Qty: 1", "Wireless Mouse $18.50 Qty: 2", "Subtotal $61.99", "Tax $4.20", "Total $66.19"],
      expected: [["USB-C Charging Hub", "24.99", "1"], ["Wireless Mouse", "18.50", "2"]],
    },
    {
      name: "unlabeled-lines-separated-from-price",
      text: ["PURCHASE CONFIRMATION", "Sony WH-1000XM5 Wireless Headphones", "$299.99", "Qty: 1", "Shipping $0.00", "Order total $299.99"],
      expected: [["Sony WH-1000XM5 Wireless Headphones", "299.99", "1"]],
    },
    {
      name: "explicit-product-labels",
      text: ["Order confirmation", "Product: Ceramic Table Lamp", "Price: $42.00", "Quantity: 1", "Item 2: Linen Cushion Cover", "$16.00", "Qty: 2", "Subtotal $74.00"],
      expected: [["Ceramic Table Lamp", "42.00", "1"], ["Linen Cushion Cover", "16.00", "2"]],
    },
    {
      name: "summary-and-address-no-item",
      text: ["ORDER CONFIRMATION", "Order number: 987654321", "Alex Johnson", "789 Pine Street", "Chicago, IL 60614", "Subtotal $50.00", "Delivery Free", "Estimated Tax $4.00", "Total $54.00", "Visa ending 1234"],
      expected: [],
    },
  ];
  for (const scenario of cases) {
    await signIn(page);
    await page.getByRole("button", { name: "+ Add order" }).click();
    await page.locator("#order-details-file").setInputFiles({
      name: scenario.name + ".txt", mimeType: "text/plain",
      buffer: Buffer.from(scenario.text.join(String.fromCharCode(10))),
    });
    const rows = page.locator("#extracted-items-list [data-extracted-item]");
    if (scenario.expected.length) {
      await expect(rows).toHaveCount(scenario.expected.length);
      for (let index = 0; index < scenario.expected.length; index += 1) {
        await expect(rows.nth(index).locator("input").nth(0)).toHaveValue(scenario.expected[index][0]);
        await expect(rows.nth(index).locator("input").nth(1)).toHaveValue(scenario.expected[index][1]);
        await expect(rows.nth(index).locator("input").nth(2)).toHaveValue(scenario.expected[index][2]);
      }
    } else {
      await expect(rows).toHaveCount(0);
      await expect(page.locator("#return-form [name=item]")).toHaveValue("");
    }
    await page.goto("/app/");
  }
});


test("runs retailer-independent extraction matrix across all 100 supported retailers", async ({ page }) => {
  await signIn(page);
  const retailers = ["Amazon","Walmart","eBay","Target","Best Buy","Costco","Sam's Club","Home Depot","Lowe's","Macy's","Kohl's","Nordstrom","Nordstrom Rack","TJ Maxx","Marshalls","Ross","Burlington","JCPenney","Dillard's","Neiman Marcus","Saks Fifth Avenue","Bloomingdale's","Gap","Old Navy","Banana Republic","Athleta","Nike","Adidas","Foot Locker","Dick's Sporting Goods","REI","Patagonia","Lululemon","Sephora","Ulta Beauty","Bath & Body Works","Victoria's Secret","IKEA","Wayfair","Chewy","Petco","PetSmart","Etsy","Temu","Shein","AliExpress","Apple","Samsung","Dell","HP","Kroger","Publix","Aldi","Trader Joe's","Whole Foods Market","Albertsons","Safeway","Meijer","H-E-B","Wegmans","Grocery Outlet","Sprouts Farmers Market","CVS","Walgreens","Rite Aid","Dollar General","Family Dollar","Five Below","Dollar Tree","GameStop","Micro Center","B&H Photo Video","Newegg","Adorama","Sony","Microsoft Store","Nintendo","Lenovo","Asus","Acer","Zappos","ASOS","Zara","H&M","Uniqlo","American Eagle","Abercrombie & Fitch","Hollister","Carter's","Gap Factory","The Children's Place","Overstock","Ashley Furniture","Pottery Barn","West Elm","Crate & Barrel","Williams Sonoma","Bed Bath & Beyond","Lands' End","LL Bean"];
  const results = await page.evaluate((names) => {
    const layouts = [
      (store) => [store, "Order #AB123456", "Wireless Noise Cancelling Headphones $89.99 Qty: 1", "Subtotal $89.99", "Tax $7.20", "Total $97.19"],
      (store) => [store, "Confirmation #ZX987654", "Product: Stainless Steel Water Bottle", "$24.50", "Quantity: 2", "Shipping Free", "Grand total $49.00"],
      (store) => [store, "Order ID: CD7654321", "1. Ergonomic Office Chair - Black $129.00 Qty: 1", "2. USB-C Docking Station $59.99 Qty: 1", "Discount -$10.00", "Order total $178.99"],
      (store) => [store, "Order #EF246810", "Item: Cotton Bath Towel Set", "Price: $34.00", "Qty: 1", "Ship to Alex Johnson", "Visa ending 1234", "Total $34.00"],
    ];
    const failures = [];
    for (const retailer of names) {
      for (let layout = 0; layout < layouts.length; layout += 1) {
        const parsed = window.parseOrderDetails(layouts[layout](retailer).join(String.fromCharCode(10)));
        if (parsed.retailer !== retailer) failures.push({ retailer, layout, field: "retailer", actual: parsed.retailer });
        const expectedCount = layout === 2 ? 2 : 1;
        if (parsed.items.length !== expectedCount) failures.push({ retailer, layout, field: "itemCount", actual: parsed.items.length, expected: expectedCount });
        if (!parsed.items[0]?.item) failures.push({ retailer, layout, field: "firstItem", actual: parsed.items[0] });
      }
    }
    return { retailerCount: names.length, layoutsPerRetailer: layouts.length, totalCases: names.length * layouts.length, failures };
  }, retailers);
  expect(results.retailerCount).toBe(100);
  expect(results.totalCases).toBe(400);
  expect(results.failures).toEqual([]);
});


test("shows retailer-specific policy inline and in saved return details without interrupting item entry", async ({ page }) => {
  await signIn(page);
  await page.getByRole("button", { name: "+ Add order" }).click();
  await page.locator("#return-retailer").selectOption("Walmart");
  await expect(page.locator("#form-policy-guidance")).toBeVisible();
  await expect(page.locator("#form-policy-guidance")).toContainText("Marketplace sellers");
  await expect(page.locator("#return-policies")).not.toBeVisible();
  await page.locator('#return-form input[name="item"]').fill("Coffee maker");
  await page.locator('#return-form input[name="deadline"]').fill("2027-01-15");
  await page.getByRole("button", { name: "Save return" }).click();
  await page.locator("#returns").getByText("Coffee maker").click();
  await expect(page.locator("#detail-policy-guidance")).toBeVisible();
  await expect(page.locator("#detail-policy-guidance")).toContainText("Marketplace sellers");
  await expect(page.locator("#detail-deadline")).toContainText("Jan 15, 2027");
});


test("keeps guest landing add-method cards compact and readable on iPhone", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const section = page.locator('section[aria-labelledby="demo-how-title"]');
  const icons = section.locator(".step-icon");
  await expect(icons).toHaveCount(2);
  for (const icon of await icons.all()) {
    const box = await icon.boundingBox();
    expect(box.width).toBeLessThanOrEqual(44);
    expect(box.height).toBeLessThanOrEqual(44);
    const svg = await icon.locator("svg").boundingBox();
    expect(svg.width).toBeLessThanOrEqual(22);
    expect(svg.height).toBeLessThanOrEqual(22);
  }
  await expect(section.getByRole("heading", { name: "Enter an order manually" })).toBeVisible();
  await expect(section.getByRole("heading", { name: "Import from an order email" })).toBeVisible();
  await expect(section.getByText("Forward an order confirmation or choose an email file to prepare it for review.")).toBeVisible();
  await expect(section.locator("#start-add-tour")).toBeVisible();
  await expect.poll(async () => page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
});


test("shows a searchable 50-retailer policy picker and only the selected retailer policy", async ({ page }) => {
  await signIn(page);
  await page.getByRole("button", { name: "Return policies" }).click();
  const dialog = page.locator("#return-policies");
  await expect(dialog).toBeVisible();
  const retailerSelect = dialog.locator("#policy-retailer-select");
  await expect(retailerSelect).toBeEnabled();
  await expect(retailerSelect.locator("option")).toHaveCount(51);
  await expect(dialog.locator("#policy-selected-content")).toBeHidden();

  await dialog.locator("#policy-retailer-search").fill("Target");
  await expect(retailerSelect.locator("option")).toHaveCount(2);
  await retailerSelect.selectOption("Target");
  await expect(dialog.locator("#policy-selected-content")).toBeVisible();
  await expect(dialog.locator("#selected-policy-note")).toContainText("Target selected");
  await expect(dialog.locator('.policy-card[data-policy-retailer="Target"]')).toBeVisible();
  await expect(dialog.locator('.policy-card[data-policy-retailer="Amazon"]')).toBeHidden();

  await dialog.locator("#policy-retailer-search").fill("");
  await expect(retailerSelect.locator("option")).toHaveCount(51);
  await retailerSelect.selectOption("Amazon");
  await expect(dialog.locator('.policy-card[data-policy-retailer="Amazon"]')).toBeVisible();
  await expect(dialog.locator('.policy-card[data-policy-retailer="Target"]')).toBeHidden();
});


test("public return policies page searches all 50 platforms and shows only the selected guidance", async ({ page }) => {
  await page.goto("/return-policies.html");
  const search = page.locator("#platform-policy-search");
  const select = page.locator("#platform-policy-select");
  const status = page.locator("#platform-policy-status");
  const results = page.locator("#platform-policy-results");
  await expect(select.locator("option")).toHaveCount(51);
  await expect(results).toBeHidden();

  await search.fill("Walmart");
  await expect(select.locator("option")).toHaveCount(2);
  await select.selectOption("Walmart");
  await expect(results).toBeVisible();
  await expect(page.locator('.retailer[data-policy-retailer="Walmart"]')).toBeVisible();
  await expect(page.locator('.retailer[data-policy-retailer="Amazon"]')).toBeHidden();
  await expect(page.locator('.retailer[data-policy-retailer="Walmart"] a')).toHaveAttribute("href", /walmart\\.com/);

  await search.fill("Dell");
  await expect(select.locator("option")).toHaveCount(2);
  await select.selectOption("Dell");
  await expect(page.locator("#platform-policy-generic")).toBeVisible();
  await expect(page.locator("#platform-policy-generic-title")).toHaveText("Dell return policy guidance");
  await expect(status).toContainText("Dell");

  await search.fill("not-a-platform");
  await expect(select).toBeDisabled();
  await expect(page.locator("#platform-policy-empty")).toBeVisible();
  await expect(results).toBeHidden();
});
test("shows accurate timeline states and never invents missing dates across all status tabs", async ({ page }) => {
  await signIn(page, "shopper@example.com", "a-strong-password", { initialReturns: [
    { id: "to-return", retailer: "Amazon", itemName: "Not sent item", status: "TO_RETURN", returnDeadline: "2027-01-10", version: 1 },
    { id: "pending", retailer: "Target", itemName: "Refund pending item", status: "REFUND_PENDING", returnDeadline: "", updatedAt: "2026-12-29T12:00:00Z", version: 1 },
    { id: "completed", retailer: "Best Buy", itemName: "Completed item", status: "COMPLETED", returnDeadline: "", updatedAt: "2026-12-29T12:00:00Z", version: 1 },
  ] });

  const card = (name) => page.locator(".return-card").filter({ hasText: name });
  const timeline = (name) => card(name).locator(".timeline");
  await expect(timeline("Not sent item").locator(".milestone.current")).toHaveCount(1);
  await expect(timeline("Not sent item").locator(".milestone").nth(0)).toContainText("Not sent yet");
  await expect(timeline("Not sent item").locator(".milestone").nth(1)).toHaveClass(/upcoming/);

  await page.locator(".status-tabs .summary-card").nth(1).click();
  await expect(card("Refund pending item")).toBeVisible();
  await expect(timeline("Refund pending item").locator(".milestone.done")).toHaveCount(1);
  await expect(timeline("Refund pending item").locator(".milestone.missing")).toHaveCount(1);
  await expect(timeline("Refund pending item").locator(".milestone.current")).toHaveCount(1);
  await expect(timeline("Refund pending item")).not.toContainText("Dec 29, 2026");

  await page.locator(".status-tabs .summary-card").nth(2).click();
  await expect(card("Completed item")).toBeVisible();
  await expect(timeline("Completed item").locator(".milestone.done")).toHaveCount(2);
  await expect(timeline("Completed item").locator(".milestone.missing")).toHaveCount(1);
  await expect(timeline("Completed item")).not.toContainText("Dec 29, 2026");
});

test("shows a connected return timeline with Sent first and Return deadline second", async ({ page }) => {
  await signIn(page);
  await page.getByRole("button", { name: "+ Add order" }).click();
  await page.locator("#return-form [name=retailer]").selectOption("Amazon");
  await page.locator("#return-form [name=item]").fill("Timeline test item");
  await page.locator("#return-form [name=deadline]").fill("2027-01-28");
  await page.getByRole("button", { name: "Save return" }).click();

  const timeline = page.locator(".return-card").filter({ hasText: "Timeline test item" }).locator(".timeline");
  await expect(timeline.locator(".milestone")).toHaveCount(3);
  await expect(timeline.locator(".milestone").nth(0)).toContainText("Sent");
  await expect(timeline.locator(".milestone").nth(1)).toContainText("Return deadline");
  await expect(timeline.locator(".milestone").nth(2)).toContainText("Refund received");
  await expect(timeline.locator(".milestone-dot")).toHaveCount(3);
  await expect(timeline).toHaveCSS("position", "relative");
});


test("shows Smart reminders for saved deadlines and opens the existing return details", async ({ page }) => {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const deadline = [tomorrow.getFullYear(), String(tomorrow.getMonth() + 1).padStart(2, "0"), String(tomorrow.getDate()).padStart(2, "0")].join("-");
  await signIn(page, "shopper@example.com", "a-strong-password", { initialReturns: [
    { id: "urgent-reminder", retailer: "Amazon", itemName: "Running shoes", status: "TO_RETURN", returnDeadline: deadline, version: 1 },
    { id: "no-deadline", retailer: "Target", itemName: "Desk lamp", status: "TO_RETURN", returnDeadline: "", version: 1 },
    { id: "already-sent", retailer: "Walmart", itemName: "Coffee maker", status: "REFUND_PENDING", returnDeadline: deadline, version: 1 },
  ] });

  const reminders = page.locator("#smart-reminders");
  await expect(reminders).toBeVisible();
  await expect(reminders).toContainText("1 need attention");
  await expect(reminders).toContainText("Running shoes");
  await expect(reminders).toContainText("Due tomorrow");
  await expect(reminders).not.toContainText("Desk lamp");
  await expect(reminders).not.toContainText("Coffee maker");
  await reminders.getByRole("button", { name: "View return" }).click();
  await expect(page.locator("#return-details-dialog")).toBeVisible();
  await expect(page.locator("#return-details-title")).toContainText("Return details");
  await expect(page.locator("#detail-item")).toHaveText("Running shoes");
});

test("shows a calm all-clear state when saved returns have no upcoming deadlines", async ({ page }) => {
  await signIn(page, "shopper@example.com", "a-strong-password", { initialReturns: [
    { id: "no-deadline", retailer: "Amazon", itemName: "Desk organizer", status: "TO_RETURN", returnDeadline: "", version: 1 },
  ] });
  const reminders = page.locator("#smart-reminders");
  await expect(reminders).toBeVisible();
  await expect(reminders).toContainText("All clear");
  await expect(reminders).toContainText("You’re all caught up.");
  await expect(reminders).not.toContainText("Due in");
});


test("uses the same ReturnJar wordmark sizing across public, preview, and sign-in pages", async ({ page }) => {
  const pages = [
    ["/", ".brand img"],
    ["/landing-v2.html", ".logo img"],
    ["/about.html", ".brand img"],
    ["/return-policies.html", ".brand img"],
    ["/privacy.html", ".brand img"],
    ["/terms.html", ".brand img"],
    ["/dashboard-preview.html", ".logo img"],
    ["/app/", ".auth-brand img"],
  ];
  const widths = [];
  for (const [path, selector] of pages) {
    await page.goto(path);
    const logo = page.locator(selector).first();
    await expect(logo, `logo on ${path}`).toBeVisible();
    await expect.poll(() => logo.evaluate((image) => image.complete && image.naturalWidth > 0 && image.naturalHeight > 0)).toBe(true);
    const box = await logo.boundingBox();
    const viewport = page.viewportSize();
    expect(box).not.toBeNull();
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(viewport.width + 1);
    expect(box.width / box.height).toBeGreaterThan(2.75);
    expect(box.width / box.height).toBeLessThan(3.05);
    widths.push(box.width);
  }
  for (const width of widths) expect(Math.abs(width - widths[0])).toBeLessThanOrEqual(2);
});

 
test("shows a consistent local item-category icon for different product types and retailers", async ({ page }) => {
  const initialReturns = [
    { id: "shoe-1", retailer: "Amazon", itemName: "Running shoes", status: "TO_RETURN", version: 1 },
    { id: "phone-1", retailer: "Walmart", itemName: "iPhone 16", status: "TO_RETURN", version: 1 },
    { id: "jacket-1", retailer: "eBay", itemName: "Winter jacket", status: "TO_RETURN", version: 1 },
    { id: "unknown-1", retailer: "Target", itemName: "Mystery item", status: "TO_RETURN", version: 1 },
  ];
  await signIn(page, "shopper@example.com", "a-strong-password", { initialReturns });
  const cards = page.locator(".return-card");
  await expect(cards).toHaveCount(4);
  await expect(cards.nth(0).locator(".item-category-icon")).toHaveAttribute("data-category", "shoes");
  await expect(cards.nth(1).locator(".item-category-icon")).toHaveAttribute("data-category", "electronics");
  await expect(cards.nth(2).locator(".item-category-icon")).toHaveAttribute("data-category", "clothing");
  await expect(cards.nth(3).locator(".item-category-icon")).toHaveAttribute("data-category", "package");
  for (const icon of await page.locator(".item-category-icon").all()) {
    await expect(icon.locator("svg")).toBeVisible();
    const box = await icon.boundingBox();
    const expectedSize = page.viewportSize().width <= 520 ? 44 : 52;
    expect(box.width).toBe(expectedSize);
    expect(box.height).toBe(expectedSize);
  }
});


test("uses plain retailer names without third-party logos in the in-app policy cards", async ({ page }) => {
  await signIn(page);
  await page.getByRole("button", { name: "Return policies" }).click();
  const dialog = page.locator("#return-policies");
  await dialog.locator("#policy-retailer-search").fill("Amazon");
  await dialog.locator("#policy-retailer-select").selectOption("Amazon");
  const selected = dialog.locator('.policy-card[data-policy-retailer="Amazon"]');
  await expect(selected.locator("h3")).toHaveText("Amazon");
  await expect(selected.locator("img")).toHaveCount(0);
});
