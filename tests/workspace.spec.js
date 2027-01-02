const { test, expect } = require("@playwright/test");

async function signedInPage(page, options = {}) {
  const workspaces = [...(options.workspaces || [
    { id: "personal-1", type: "PERSONAL", name: "Personal", role: "OWNER" },
  ])];
  const returnHeaders = [];
  let authenticated = false;
  let created = 0;

  await page.route("https://api.returnjar.com/**", async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    const method = request.method();

    if (url.pathname === "/api/auth/csrf" && method === "GET") {
      return route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ headerName: "X-XSRF-TOKEN", token: "workspace-test-csrf" }) });
    }
    if (url.pathname === "/api/auth/register" && method === "POST") {
      return route.fulfill({ status: 201, contentType: "application/json", body: JSON.stringify({ accessToken: "registration-token" }) });
    }
    if (url.pathname === "/api/auth/login" && method === "POST") {
      authenticated = true;
      return route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ accessToken: "workspace-test-token", tokenType: "Bearer", expiresIn: 900, userId: "owner-1" }) });
    }
    if (url.pathname === "/api/account/me" && method === "GET") {
      return route.fulfill({
        status: authenticated ? 200 : 401,
        contentType: "application/json",
        body: JSON.stringify(authenticated ? { email: "owner@example.com", inboxAddress: "owner@test.returnjar.com" } : { error: "Authentication required" }),
      });
    }
    if (url.pathname === "/api/workspaces" && method === "GET") {
      return route.fulfill({ status: authenticated ? 200 : 401, contentType: "application/json", body: JSON.stringify(authenticated ? workspaces : []) });
    }
    if (url.pathname === "/api/workspaces" && method === "POST") {
      const payload = request.postDataJSON();
      created += 1;
      const workspace = { id: "business-" + created, type: "BUSINESS", name: payload.name, brandColor: payload.brandColor, role: "OWNER" };
      workspaces.push(workspace);
      return route.fulfill({ status: 201, contentType: "application/json", body: JSON.stringify(workspace) });
    }
    if (url.pathname === "/api/returns" && method === "GET") {
      returnHeaders.push(request.headers()["x-workspace-id"] || "");
      return route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify([]) });
    }
    if (url.pathname === "/api/imports" && method === "GET") {
      return route.fulfill({ status: 200, contentType: "application/json", body: "[]" });
    }
    return route.fulfill({ status: 404, contentType: "application/json", body: JSON.stringify({ message: "Not found" }) });
  });

  await page.goto("/app/");
  await page.locator("#auth-email").fill("owner@example.com");
  await page.locator("#auth-password").fill("a-strong-password");
  await page.locator("#auth-submit").click();
  await expect(page.locator("#account-menu")).toBeVisible();
  await expect(page.locator("#workspace-picker")).toBeVisible();
  return { workspaces, returnHeaders };
}

test("creates a business workspace and switches the signed-in dashboard into it", async ({ page }) => {
  const state = await signedInPage(page);
  await expect(page.locator("#workspace-picker")).toHaveValue("personal-1");
  await page.getByRole("button", { name: "Create business" }).click();
  await expect(page.getByRole("dialog", { name: "Create a business workspace" })).toBeVisible();
  await page.locator("#business-workspace-name").fill("Acme Store");
  await page.locator("#business-workspace-color").evaluate((input) => { input.value = "#335577"; input.dispatchEvent(new Event("input", { bubbles: true })); input.dispatchEvent(new Event("change", { bubbles: true })); });
  await page.getByRole("button", { name: "Create workspace" }).click();

  await expect.poll(() => page.locator("#workspace-picker").inputValue()).toBe("business-1");
  await expect(page.locator("#workspace-picker")).toContainText("Acme Store · Business");
  await expect(page.locator(".topbar h1")).toHaveText("Business returns");
  await expect(page.locator("#add-return")).toHaveText("+ Add case");
  await expect.poll(() => state.returnHeaders.includes("business-1")).toBe(true);
  expect(state.workspaces.map((item) => item.type)).toEqual(["PERSONAL", "BUSINESS"]);
});

test("switches workspace context without changing the signed-in identity", async ({ page }) => {
  const state = await signedInPage(page, { workspaces: [
    { id: "personal-1", type: "PERSONAL", name: "Personal", role: "OWNER" },
    { id: "business-1", type: "BUSINESS", name: "Acme Store", role: "OWNER" },
  ] });
  await expect(page.locator("#workspace-picker")).toHaveValue("personal-1");
  await page.locator("#workspace-picker").selectOption("business-1");
  await expect.poll(() => page.locator("#workspace-picker").inputValue()).toBe("business-1");
  await expect.poll(() => state.returnHeaders.includes("business-1")).toBe(true);
  await expect(page.locator(".topbar h1")).toHaveText("Business returns");
  await expect(page.locator("#account-email")).toHaveText("owner@example.com");
});

test("keeps workspace controls usable without horizontal overflow on mobile", async ({ page }) => {
  await signedInPage(page, { workspaces: [
    { id: "personal-1", type: "PERSONAL", name: "Personal", role: "OWNER" },
    { id: "business-1", type: "BUSINESS", name: "A very long business workspace name", role: "OWNER" },
  ] });
  for (const width of [390, 375, 320]) {
    await page.setViewportSize({ width, height: 850 });
    await expect(page.locator("#workspace-picker")).toBeVisible();
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
  }
});

test("registers a business account with a business workspace and opens it", async ({ page }) => {
  const workspaces = [{ id: "personal-1", type: "PERSONAL", name: "Personal", role: "OWNER" }];
  const returnHeaders = [];
  let authenticated = false;
  await page.route("https://api.returnjar.com/**", async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    if (url.pathname === "/api/account/me" && request.method() === "GET") {
      return route.fulfill({ status: authenticated ? 200 : 401, contentType: "application/json", body: JSON.stringify(authenticated ? { email: "new-owner@example.com" } : { error: "Authentication required" }) });
    }
    if (url.pathname === "/api/auth/register" && request.method() === "POST") {
      return route.fulfill({ status: 201, contentType: "application/json", body: JSON.stringify({ accessToken: "registration-token" }) });
    }
    if (url.pathname === "/api/auth/login" && request.method() === "POST") {
      authenticated = true;
      return route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ accessToken: "business-signup-token", tokenType: "Bearer", expiresIn: 900 }) });
    }
    if (url.pathname === "/api/workspaces" && request.method() === "GET") {
      return route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(workspaces) });
    }
    if (url.pathname === "/api/workspaces" && request.method() === "POST") {
      const payload = request.postDataJSON();
      const created = { id: "business-signup-1", type: "BUSINESS", name: payload.name, role: "OWNER" };
      workspaces.push(created);
      return route.fulfill({ status: 201, contentType: "application/json", body: JSON.stringify(created) });
    }
    if (url.pathname === "/api/returns" && request.method() === "GET") {
      returnHeaders.push(request.headers()["x-workspace-id"] || "");
      return route.fulfill({ status: 200, contentType: "application/json", body: "[]" });
    }
    if (url.pathname === "/api/imports" && request.method() === "GET") {
      return route.fulfill({ status: 200, contentType: "application/json", body: "[]" });
    }
    return route.fulfill({ status: 404, contentType: "application/json", body: JSON.stringify({ message: "Not found" }) });
  });

  await page.goto("/app/?mode=register");
  await expect(page.locator("#account-type-fields")).toBeVisible();
  await expect(page.locator("#signup-business-name-wrap")).toBeHidden();
  await page.locator('input[name="accountType"][value="BUSINESS"]').check();
  await expect(page.locator("#signup-business-name-wrap")).toBeVisible();
  await page.locator("#signup-business-name").fill("New Store Co");
  await page.locator("#auth-email").fill("new-owner@example.com");
  await page.locator("#auth-password").fill("a-strong-password");
  await page.locator("#auth-submit").click();

  await expect(page.locator("#account-menu")).toBeVisible();
  await expect(page.locator("#workspace-picker")).toHaveValue("business-signup-1");
  await expect(page.locator(".topbar h1")).toHaveText("Business returns");
  await expect.poll(() => returnHeaders.includes("business-signup-1")).toBe(true);
  expect(workspaces.map((workspace) => workspace.type)).toEqual(["PERSONAL", "BUSINESS"]);
});

test("requires a business name before creating a business account", async ({ page }) => {
  await page.route("https://api.returnjar.com/**", async (route) => {
    const url = new URL(route.request().url());
    if (url.pathname === "/api/account/me") return route.fulfill({ status: 401, contentType: "application/json", body: JSON.stringify({ error: "Authentication required" }) });
    return route.fulfill({ status: 404, body: "Not found" });
  });
  await page.goto("/app/?mode=register");
  await page.locator('input[name="accountType"][value="BUSINESS"]').check();
  await page.locator("#auth-email").fill("new-owner@example.com");
  await page.locator("#auth-password").fill("a-strong-password");
  await page.locator("#auth-submit").click();
  await expect(page.locator("#auth-error")).toContainText("Enter your business or store name");
  await expect(page.locator("#account-menu")).toBeHidden();
});
