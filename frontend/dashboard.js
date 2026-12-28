const API_BASE = "https://api.returnjar.com";
const popularRetailers = [
  "Amazon",
  "Walmart",
  "eBay",
  "Target",
  "Best Buy",
  "Costco",
  "Sam's Club",
  "Home Depot",
  "Lowe's",
  "Macy's",
  "Kohl's",
  "Nordstrom",
  "Nordstrom Rack",
  "TJ Maxx",
  "Marshalls",
  "Ross",
  "Burlington",
  "JCPenney",
  "Dillard's",
  "Neiman Marcus",
  "Saks Fifth Avenue",
  "Bloomingdale's",
  "Gap",
  "Old Navy",
  "Banana Republic",
  "Athleta",
  "Nike",
  "Adidas",
  "Foot Locker",
  "Dick's Sporting Goods",
  "REI",
  "Patagonia",
  "Lululemon",
  "Sephora",
  "Ulta Beauty",
  "Bath & Body Works",
  "Victoria's Secret",
  "IKEA",
  "Wayfair",
  "Chewy",
  "Petco",
  "PetSmart",
  "Etsy",
  "Temu",
  "Shein",
  "AliExpress",
  "Apple",
  "Samsung",
  "Dell",
  "HP",
  "Kroger",
  "Publix",
  "Aldi",
  "Trader Joe's",
  "Whole Foods Market",
  "Albertsons",
  "Safeway",
  "Meijer",
  "H-E-B",
  "Wegmans",
  "Grocery Outlet",
  "Sprouts Farmers Market",
  "CVS",
  "Walgreens",
  "Rite Aid",
  "Dollar General",
  "Family Dollar",
  "Five Below",
  "Dollar Tree",
  "GameStop",
  "Micro Center",
  "B&H Photo Video",
  "Newegg",
  "Adorama",
  "Sony",
  "Microsoft Store",
  "Nintendo",
  "Lenovo",
  "Asus",
  "Acer",
  "Zappos",
  "ASOS",
  "Zara",
  "H&M",
  "Uniqlo",
  "American Eagle",
  "Abercrombie & Fitch",
  "Hollister",
  "Carter's",
  "Gap Factory",
  "The Children's Place",
  "Overstock",
  "Ashley Furniture",
  "Pottery Barn",
  "West Elm",
  "Crate & Barrel",
  "Williams Sonoma",
  "Bed Bath & Beyond",
  "Lands' End",
  "LL Bean"
];
const retailerVisuals = {
  Amazon: {
    logo: "https://cdn.simpleicons.org/amazon/111111",
    product: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=240&h=180&fit=crop",
    alt: "Wireless over-ear headphones",
  },
  Walmart: {
    logo: "https://cdn.simpleicons.org/walmart/0071CE",
    product: "https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?w=240&h=180&fit=crop",
    alt: "Kitchen coffee maker",
  },
  eBay: {
    logo: "https://cdn.simpleicons.org/ebay/E53238",
    product: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=240&h=180&fit=crop",
    alt: "Red running shoe",
  },
  Target: {
    logo: "https://cdn.simpleicons.org/target/CC0000",
    product: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=240&h=180&fit=crop",
    alt: "Home storage organizer",
  },
};

let returns = [];
let currentUser = null;
let editingReturnId = null;
let csrfToken = "";
let csrfHeader = "X-XSRF-TOKEN";

let authMode = "login";
let pendingImport = null;
let emailImports = [];
let emailImportPage = 1;
const EMAIL_IMPORT_PAGE_SIZE = 5;
let gmailAccessToken = "";
let gmailTokenClient = null;
let gmailSearchResults = [];
let activeStatus = "TO_RETURN";

const statusLabels = {
  TO_RETURN: "To return",
  REFUND_PENDING: "Refund pending",
  COMPLETED: "Completed",
};
const statusOrder = { TO_RETURN: 0, REFUND_PENDING: 1, COMPLETED: 2 };

function element(selector) {
  return document.querySelector(selector);
}

function dateOffset(days) {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  date.setDate(date.getDate() + days);
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, "0"), String(date.getDate()).padStart(2, "0")].join("-");
}

function getToday() {
  return dateOffset(0);
}

function formatDate(value) {
  if (!value) return "Check deadline";
  const [year, month, day] = value.split("-").map(Number);
  return new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" })
    .format(new Date(year, month - 1, day, 12));
}

function formatValue(value, currency = "USD") {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: currency || "USD" }).format(value);
}

function daysUntil(value) {
  if (!value) return null;
  const [year, month, day] = value.split("-").map(Number);
  const [todayYear, todayMonth, todayDay] = getToday().split("-").map(Number);
  return Math.round((Date.UTC(year, month - 1, day) - Date.UTC(todayYear, todayMonth - 1, todayDay)) / 86400000);
}

function deadlineText(value) {
  const remaining = daysUntil(value);
  if (remaining === null) return "Check deadline";
  if (remaining < 0) return `${Math.abs(remaining)} day${remaining === -1 ? "" : "s"} overdue`;
  if (remaining === 0) return "Due today";
  if (remaining === 1) return "Due tomorrow";
  return `Due in ${remaining} days`;
}

function createText(tagName, className, text) {
  const node = document.createElement(tagName);
  if (className) node.className = className;
  node.textContent = text;
  return node;
}

function createBadge(text, className = "") {
  return createText("span", `badge ${className}`.trim(), text);
}

function setMessage(message, isError = false) {
  const node = element("#app-message");
  if (!node) return;
  node.textContent = message;
  node.hidden = !message;
  node.classList.toggle("error-message", isError);
}

async function getCsrfToken() {
  if (csrfToken) return;
  let response;
  try {
    response = await fetch(`${API_BASE}/api/auth/csrf`, { credentials: "include" });
  } catch {
    throw new Error("We couldn't reach ReturnJar. Check your connection and try again.");
  }
  if (!response.ok) throw new Error("Could not start a secure session. Please refresh and try again.");
  const data = await response.json();
  csrfToken = data.token;
  csrfHeader = data.headerName || "X-XSRF-TOKEN";
}

function apiErrorMessage(data, status, path) {
  if (status === 409 && path === "/api/auth/register") {
    return "An account with this email already exists. Sign in instead, or use a different email address.";
  }
  const fieldErrors = Array.isArray(data?.errors)
    ? data.errors.map((item) => item.defaultMessage || item.message).filter(Boolean)
    : data?.errors && typeof data.errors === "object"
      ? Object.values(data.errors).flat().filter((item) => typeof item === "string")
      : [];
  if (fieldErrors.length) return fieldErrors.join(" ");
  if (status === 400 && path === "/api/auth/register") {
    const detail = data?.detail || data?.message;
    if (detail && !["Invalid request content.", "Bad Request"].includes(detail)) return detail;
    return "Enter a valid email address and a password of at least 12 characters.";
  }
  if (status === 403) return "Your secure session expired. Please try again.";
  if (status === 429) return "Too many attempts. Please wait a moment and try again.";
  return data?.detail || data?.message || data?.error || data?.title || `Request failed (${status}). Please try again.`;
}

async function apiRequest(path, options = {}) {
  const method = (options.method || "GET").toUpperCase();
  const headers = new Headers(options.headers || {});
  if (["POST", "PATCH", "PUT", "DELETE"].includes(method)) {
    await getCsrfToken();
    headers.set(csrfHeader, csrfToken);
  }
  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      ...options,
      method,
      headers,
      credentials: "include",
    });
  } catch {
    throw new Error("We couldn't reach ReturnJar. Check your connection and try again.");
  }
  const contentType = response.headers.get("content-type") || "";
  const responseText = await response.text();
  let data = null;
  if (responseText) {
    if (contentType.includes("json") || responseText.trim().startsWith("{")) {
      try { data = JSON.parse(responseText); } catch { data = null; }
    } else {
      data = { message: responseText.trim() };
    }
  }
  if (!response.ok) {
    if (response.status === 401) {
      if (path === "/api/auth/register") {
        throw new Error("Your secure session expired before account creation. Please try again.");
      }
      throw new Error(path === "/api/auth/login"
        ? "Email or password is incorrect. Check your details and try again."
        : "Please sign in to continue.");
    }
    if (response.status === 403 && path === "/api/auth/me") {
      throw new Error("Please sign in to continue.");
    }
    throw new Error(apiErrorMessage(data, response.status, path));
  }
  return data;
}

function mapReturn(record) {
  return {
    id: record.id,
    retailer: record.retailer,
    item: record.itemName,
    purchasedAt: record.purchasedAt || "",
    reason: record.reason || "",
    orderReference: record.orderReference || "",
    status: record.status,
    deadline: record.returnDeadline || "",
    value: record.refundAmount == null ? null : Number(record.refundAmount),
    currency: record.currency || "USD",
    handoffDate: record.status === "TO_RETURN" ? "" : (record.updatedAt || "").slice(0, 10),
    refundDate: record.status === "COMPLETED" ? (record.updatedAt || "").slice(0, 10) : "",
    version: record.version,
  };
}

function nextAction(item) {
  if (item.status === "TO_RETURN") {
    return item.deadline
      ? { title: `Hand off by ${deadlineText(item.deadline).toLowerCase()}`, button: "Mark as sent", action: "advance" }
      : { title: "Confirm the return deadline", button: "Deadline needed", action: "" };
  }
  if (item.status === "REFUND_PENDING") {
    return { title: "Waiting for your refund", button: "Mark refund received", action: "advance" };
  }
  return { title: "Refund received", button: "Completed", action: "" };
}

function milestone(label, value, isCurrent) {
  const item = createText("div", `milestone${isCurrent ? " current" : ""}`, label);
  item.append(createText("strong", "", value));
  return item;
}

function createReturnCard(item) {
  const card = createText("article", "return-card");
  if (item.status === "COMPLETED") card.classList.add("completed");
  const remaining = daysUntil(item.deadline);
  if (item.status === "TO_RETURN" && remaining !== null && remaining <= 7) card.classList.add("urgent");

  const main = createText("div", "return-main");
  const content = document.createElement("div");
  const visual = retailerVisuals[item.retailer] || {};
  const productRow = createText("div", "product-row");
  const productImage = document.createElement("img");
  productImage.className = "product-thumbnail";
  productImage.src = visual.product || "";
  productImage.alt = visual.alt || item.item;
  productImage.loading = "lazy";
  productImage.addEventListener("error", () => { productImage.hidden = true; }, { once: true });
  const productInfo = createText("div", "product-info");
  const retailerLine = createText("div", "retailer-line");
  const retailerLogo = document.createElement("img");
  retailerLogo.className = "retailer-logo";
  retailerLogo.src = visual.logo || "";
  retailerLogo.alt = "";
  retailerLogo.loading = "lazy";
  retailerLogo.addEventListener("error", () => {
    retailerLogo.replaceWith(createText("span", "retailer-fallback", item.retailer.slice(0, 1)));
  }, { once: true });
  retailerLine.append(retailerLogo, createText("span", "retailer-name", item.retailer));
  productInfo.append(retailerLine, createText("h3", "return-title", item.item || "Return item"));
  productRow.append(productImage, productInfo);
  content.append(productRow);

  const meta = createText("div", "return-meta");
  const statusClass = item.status === "REFUND_PENDING" ? "pending" : item.status.toLowerCase();
  meta.append(createBadge(statusLabels[item.status] || item.status, statusClass));
  if (item.value > 100) meta.append(createBadge("High value", "high-value"));
  if (item.status === "TO_RETURN" && remaining !== null && remaining <= 7) {
    meta.append(createBadge(remaining < 0 ? "Overdue" : "Due soon", "urgent"));
  }
  const details = [item.retailer, item.orderReference, item.value != null ? formatValue(item.value, item.currency) : ""]
    .filter(Boolean).join(" · ");
  content.append(meta, createText("p", "return-details", details));

  const action = nextAction(item);
  const actionArea = createText("div", "next-action");
  actionArea.append(
    createText("strong", "", action.title),
    createText("span", "", item.deadline ? `Return deadline · ${formatDate(item.deadline)}` : "No confirmed date yet"),
  );
  const actionButton = createText("button", "button-small", action.button);
  actionButton.type = "button";
  actionButton.dataset.returnId = item.id;
  actionButton.dataset.action = action.action;
  actionButton.setAttribute("aria-label", `${action.button} for ${item.item || "return"}`);
  if (!action.action) actionButton.disabled = true;
  actionArea.append(actionButton);
  main.append(content, actionArea);

  const timeline = createText("div", "timeline");
  timeline.setAttribute("aria-label", `Timeline for ${item.item || "return"}`);
  timeline.append(
    milestone("Return deadline", item.deadline ? formatDate(item.deadline) : "Check deadline", item.status === "TO_RETURN"),
    milestone("Handed off", item.handoffDate ? formatDate(item.handoffDate) : "Not yet", item.status === "REFUND_PENDING"),
    milestone("Refund received", item.refundDate ? formatDate(item.refundDate) : "Not yet", item.status === "COMPLETED"),
  );
  card.append(main, timeline);
  card.dataset.returnId = item.id;
  card.tabIndex = 0;
  card.setAttribute("aria-label", "View return details for " + (item.item || "item"));
  card.addEventListener("click", (event) => {
    if (event.target.closest("button")) return;
    openReturnDetails(item);
  });
  card.addEventListener("keydown", (event) => {
    if (event.target !== card || !["Enter", " "].includes(event.key)) return;
    event.preventDefault();
    openReturnDetails(item);
  });
  return card;
}

function openReturnDetails(item) {
  const values = {
    retailer: item.retailer,
    item: item.item,
    order: item.orderReference || "Not provided",
    purchased: item.purchasedAt ? formatDate(item.purchasedAt) : "Not provided",
    deadline: item.deadline ? formatDate(item.deadline) : "Not provided",
    reason: item.reason || "Not provided",
    value: item.value != null ? formatValue(item.value, item.currency) : "Not provided",
    status: statusLabels[item.status] || item.status,
  };
  Object.entries(values).forEach(([key, value]) => {
    const node = element("#detail-" + key);
    if (node) node.textContent = value;
  });
  element("#return-details-dialog").dataset.returnId = item.id;
  element("#return-details-dialog").showModal();
}

function populateRetailers() {
  const returnSelect = element("#return-retailer");
  if (returnSelect) {
    const selectedPlatform = returnSelect.value;
    const customRetailers = [...new Set(returns.map((item) => item.retailer).filter(Boolean))]
      .filter((name) => !popularRetailers.includes(name))
      .sort((a, b) => a.localeCompare(b));
    returnSelect.replaceChildren(new Option("Choose a platform", ""));
    [...popularRetailers].sort((a, b) => a.localeCompare(b)).forEach((name) => returnSelect.add(new Option(name, name)));
    customRetailers.forEach((name) => returnSelect.add(new Option(name, name)));
    returnSelect.add(new Option("Other", "Other"));
    if ([...returnSelect.options].some((option) => option.value === selectedPlatform)) returnSelect.value = selectedPlatform;
  }
  const filter = element("#retailer-filter");
  const selected = filter.value;
  filter.replaceChildren(new Option("All platforms", "all"));
  [...new Set(returns.map((item) => item.retailer))].sort((a, b) => a.localeCompare(b))
    .forEach((retailer) => filter.add(new Option(retailer, retailer)));
  filter.value = returns.some((item) => item.retailer === selected) ? selected : "all";
}

function render() {
  const retailer = element("#retailer-filter").value;
  const sort = element("#sort-order").value;
  const visible = returns.filter((item) =>
    (retailer === "all" || item.retailer === retailer) &&
    (activeStatus === "all" || item.status === activeStatus));

  visible.sort((a, b) => {
    if (sort === "value") return (b.value || 0) - (a.value || 0);
    if (sort === "retailer") return a.retailer.localeCompare(b.retailer);
    const stateDifference = statusOrder[a.status] - statusOrder[b.status];
    if (stateDifference) return stateDifference;
    return (daysUntil(a.deadline) ?? Number.MAX_SAFE_INTEGER) -
      (daysUntil(b.deadline) ?? Number.MAX_SAFE_INTEGER);
  });

  element("#to-return-count").textContent = returns.filter((item) => item.status === "TO_RETURN").length;
  element("#pending-count").textContent = returns.filter((item) => item.status === "REFUND_PENDING").length;
  element("#completed-count").textContent = returns.filter((item) => item.status === "COMPLETED").length;
  const dueSoon = returns.filter((item) => item.status === "TO_RETURN" && daysUntil(item.deadline) !== null && daysUntil(item.deadline) <= 7).length;
  element("#due-soon").textContent = `${dueSoon} due in the next 7 days`;

  const list = element("#returns");
  list.replaceChildren();
  if (visible.length === 0) {
    if (returns.length) {
      list.append(createText("p", "empty-state", "No returns match these filters."));
    } else {
      const welcome = document.createElement("div");
      welcome.className = "empty-state empty-state-welcome";
      welcome.append(createText("h2", "", "Your returns, all in one place."));
      welcome.append(createText("p", "", "Add an item to track its return deadline and refund. You can enter details yourself or upload an order confirmation for review."));
      const addFirstReturn = createText("button", "primary-button", "Add your first return");
      addFirstReturn.type = "button";
      addFirstReturn.addEventListener("click", () => element("#add-return").click());
      welcome.append(addFirstReturn);
      list.append(welcome);
    }
    return;
  }
  visible.forEach((item) => list.append(createReturnCard(item)));
}

function setAuthMode(mode) {
  authMode = mode;
  element("#auth-title").textContent = mode === "login" ? "Sign in" : "Create your account";
  element("#auth-copy").textContent = mode === "login"
    ? "Sign in to see and manage your saved returns."
    : "Create an account to keep your returns private and available across devices.";
  element("#auth-submit").textContent = mode === "login" ? "Sign in" : "Create account";
  element("#auth-toggle").textContent = mode === "login" ? "Create an account" : "I already have an account";
  element("#forgot-password").hidden = mode !== "login";
  element("#auth-legal").hidden = mode !== "register";
  element("#auth-error").hidden = true;
  const password = element("#auth-password");
  password.setAttribute("autocomplete", mode === "login" ? "current-password" : "new-password");
  if (mode === "register") password.setAttribute("minlength", "12");
  else password.removeAttribute("minlength");
}

function openAuthDialog() {
  const requestedMode = new URLSearchParams(window.location.search).get("mode");
  setAuthMode(requestedMode === "register" ? "register" : "login");
  const dialog = element("#account-dialog");
  if (!dialog.open) dialog.showModal();
}

function setSignedIn(account) {
  currentUser = account;
  const brandLink = element(".site-header .brand");
  if (brandLink) brandLink.href = "/app/";
  element(".site-header").hidden = false;
  element("#dashboard").hidden = false;
  const inboxAddress = account.inboxAddress || "";
  const forwardingAddress = element("#forwarding-address");
  const copyForwardingAddress = element("#copy-forwarding-address");
  const forwardingStatus = element("#forwarding-status");
  const revealForwardingAddress = element("#reveal-forwarding-address");
  if (forwardingAddress) forwardingAddress.textContent = inboxAddress
    ? "Your private ReturnJar forwarding address is ready."
    : "Your private forwarding address is not configured yet.";
  if (copyForwardingAddress) copyForwardingAddress.disabled = !inboxAddress;
  if (revealForwardingAddress) {
    revealForwardingAddress.disabled = !inboxAddress;
    revealForwardingAddress.textContent = "Reveal address";
    revealForwardingAddress.setAttribute("aria-expanded", "false");
  }
  if (forwardingAddress) forwardingAddress.dataset.revealed = "false";
  if (forwardingStatus) forwardingStatus.textContent = inboxAddress
    ? "Forward retailer emails to this private address. ReturnJar routes them to your account; the sender email does not need to match your sign-in email."
    : "Your private forwarding address is being set up. You can still add items manually or import emails from Gmail.";
  element("#account-email").textContent = account.email || "Account email unavailable";
  element("#account-button").hidden = true;
  element("#account-menu").hidden = false;
  element("#account-menu").open = false;
  element("#account-dialog").close();
}

async function loadReturns() {
  const records = await apiRequest("/api/returns");
  returns = records.map(mapReturn);
  populateRetailers();
  render();
}

async function restoreSession() {
  const isPasswordReset = new URLSearchParams(window.location.search).has("resetToken");
  try {
    const account = await apiRequest("/api/auth/me");
    setSignedIn(account);
    await loadReturns();
  } catch (error) {
    if (error.message === "Please sign in to continue.") {
      currentUser = null;
      const brandLink = element(".site-header .brand");
      if (brandLink) brandLink.href = "/";
      element("#account-menu").hidden = true;
      element("#account-button").hidden = false;
      returns = [];
      render();
      if (!isPasswordReset) openAuthDialog();
      return;
    }
    setMessage(error.message, true);
    if (!isPasswordReset) openAuthDialog();
  }
}

function resolveRetailer(data) {
  const selected = String(data.get("retailer") || "").trim();
  if (selected !== "Other") return selected;
  const custom = String(data.get("customRetailer") || "").trim();
  if (!custom) throw new Error("Enter the retailer name.");
  if (custom.length > 160) throw new Error("Retailer names must be 160 characters or fewer.");
  const existing = returns.find((item) => item.retailer.toLowerCase() === custom.toLowerCase());
  return existing?.retailer || custom;
}

async function approveImport(data) {
  if (!pendingImport) throw new Error("Select a forwarded order draft to review.");
  const rawValue = data.get("value").trim();
  const payload = {
    retailer: resolveRetailer(data),
    itemName: data.get("item").trim(),
    orderReference: data.get("orderReference").trim() || null,
    purchasedAt: data.get("purchasedAt") || null,
    returnDeadline: data.get("deadline") || null,
    reason: data.get("reason").trim() || null,
    refundAmount: rawValue ? Number(rawValue) : null,
    currency: "USD",
    expectedVersion: pendingImport.version,
  };
  await apiRequest(
    `/api/imports/${encodeURIComponent(pendingImport.importId)}/items/${encodeURIComponent(pendingImport.itemId)}/approve`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    },
  );
  pendingImport = null;
  await loadReturns();
  await loadEmailImports();
  setMessage("Forwarded order approved and added to your returns.");
}

function reviewImportDraft(importId, itemId) {
  const entry = emailImports.find((candidate) => String(candidate.id) === importId);
  const draft = entry?.items?.find((candidate) => String(candidate.id) === itemId);
  if (!draft || draft.reviewState !== "REVIEW") {
    setMessage("This forwarded order is no longer waiting for review. Refresh your previews.", true);
    loadEmailImports();
    return;
  }
  pendingImport = { importId: entry.id, itemId: draft.id, version: draft.version };
  const form = element("#return-form");
  form.reset();
  element("#order-details-file").value = "";
  element("#order-details-text").value = "";
  const retailerSelect = form.elements.retailer;
  if (draft.retailer && ![...retailerSelect.options].some((option) => option.value === draft.retailer)) {
    retailerSelect.add(new Option(draft.retailer, draft.retailer));
  }
  retailerSelect.value = draft.retailer || "";
  form.elements.namedItem("item").value = draft.itemName || "";
  form.elements.orderReference.value = draft.orderReference || "";
  form.elements.deadline.value = draft.returnDeadline || "";
  form.elements.value.value = draft.refundAmount == null ? "" : String(draft.refundAmount);
  element("#order-read-status").textContent = "Review the details extracted from your forwarded email, make any corrections, then approve to add this return.";
  element("#add-title").textContent = "Review forwarded order";
  form.querySelector('button[type="submit"]').textContent = "Approve and add return";
  setEntryTab("manual");
  updateDuplicateNotice();
  const dialog = element("#add-dialog");
  if (!dialog.open) dialog.showModal();
}

async function addReturn(data, itemOverride = null) {
  const rawValue = String(itemOverride?.value ?? data.get("value") ?? "").trim();
  const payload = {
    retailer: resolveRetailer(data),
    itemName: String(itemOverride?.item ?? data.get("item") ?? "").trim(),
    quantity: Math.max(1, Number(itemOverride?.quantity ?? 1) || 1),
    orderReference: data.get("orderReference").trim() || null,
    purchasedAt: data.get("purchasedAt") || null,
    returnDeadline: data.get("deadline") || null,
    reason: data.get("reason").trim() || null,
    refundAmount: rawValue ? Number(rawValue) : null,
    currency: "USD",
  };
  await apiRequest("/api/returns", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  await loadReturns();
  setMessage("Return saved to your account.");
}

async function updateReturn(data) {
  const item = returns.find((entry) => String(entry.id) === String(editingReturnId));
  if (!item) throw new Error("This return is no longer available. Refresh and try again.");
  const rawValue = String(data.get("value") || "").trim();
  const payload = {
    retailer: resolveRetailer(data),
    itemName: String(data.get("item") || "").trim(),
    orderReference: String(data.get("orderReference") || "").trim() || null,
    purchasedAt: data.get("purchasedAt") || null,
    returnDeadline: data.get("deadline") || null,
    reason: String(data.get("reason") || "").trim() || null,
    refundAmount: rawValue ? Number(rawValue) : null,
    currency: item.currency || "USD",
    expectedVersion: item.version,
  };
  await apiRequest("/api/returns/" + encodeURIComponent(item.id), {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  editingReturnId = null;
  await loadReturns();
  setMessage("Return details updated.");
}

function startEditingReturn(item) {
  editingReturnId = item.id;
  const form = element("#return-form");
  form.reset();
  const retailer = form.elements.retailer;
  if (![...retailer.options].some((option) => option.value === item.retailer)) {
    retailer.add(new Option(item.retailer, item.retailer));
  }
  retailer.value = item.retailer;
  form.elements.namedItem("item").value = item.item || "";
  form.elements.orderReference.value = item.orderReference || "";
  form.elements.purchasedAt.value = item.purchasedAt || "";
  form.elements.deadline.value = item.deadline || "";
  form.elements.reason.value = item.reason || "";
  form.elements.value.value = item.value == null ? "" : String(item.value);
  element("#add-title").textContent = "Edit return";
  form.querySelector('button[type="submit"]').textContent = "Save changes";
  setEntryTab("manual");
  updateCustomRetailerField();
  element("#return-details-dialog").close();
  element("#add-dialog").showModal();
}

document.querySelectorAll("[data-open-info]").forEach((button) => {
  button.addEventListener("click", () => {
    const dialog = document.getElementById(button.dataset.openInfo);
    if (dialog instanceof HTMLDialogElement) dialog.showModal();
  });
});
document.querySelectorAll("dialog.info-section, dialog.policy-section").forEach((dialog) => {
  dialog.querySelector("[data-close-info]")?.addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => { if (event.target === dialog) dialog.close(); });
});

element("#retailer-filter").addEventListener("change", render);
element("#sort-order").addEventListener("change", render);
function updateCustomRetailerField() {
  const field = element("#custom-retailer-field");
  const input = element("#custom-retailer-name");
  const isOther = element("#return-retailer").value === "Other";
  if (field) field.hidden = !isOther;
  if (input) input.required = isOther;
}
element("#return-retailer")?.addEventListener("change", (event) => {
  updateCustomRetailerField();
  const retailer = event.target.value;
  if (!retailer || !popularRetailers.includes(retailer)) return;
  const dialog = element("#return-policies");
  const note = element("#selected-policy-note");
  const cards = [...document.querySelectorAll(".policy-card")];
  const matchingCard = cards.find((card) => card.dataset.policyRetailer.toLowerCase() === retailer.toLowerCase());
  cards.forEach((card) => { card.hidden = card !== matchingCard; });
  if (note) note.textContent = matchingCard
    ? `You selected ${retailer}. This is general information; confirm the exact return-by date and exceptions in your order.`
    : `No verified policy summary is available here for ${retailer}. Please check the retailer’s official website for the latest details.`;
  if (dialog instanceof HTMLDialogElement && !dialog.open) dialog.showModal();
});
document.querySelectorAll("[data-status-tab]").forEach((tab) => {
  tab.addEventListener("click", () => {
    activeStatus = tab.dataset.statusTab;
    document.querySelectorAll("[data-status-tab]").forEach((item) => item.classList.toggle("active", item === tab));
    render();
  });
});

function gmailClientId() {
  return String(window.RETURNJAR_GOOGLE_CLIENT_ID || document.querySelector('meta[name="google-client-id"]')?.content || "").trim();
}
function populateGmailRetailers() {
  const select = element("#gmail-platform");
  if (!select) return;
  const selected = select.value;
  select.replaceChildren(new Option("Choose a retailer", ""));
  popularRetailers.forEach((retailer) => select.add(new Option(retailer, retailer)));
  select.value = popularRetailers.includes(selected) ? selected : "";
}
function setGmailStatus(message, isError = false) {
  const node = element("#gmail-search-status");
  if (!node) return;
  node.textContent = message;
  node.classList.toggle("error-copy", isError);
}
function connectGmail() {
  const clientId = gmailClientId();
  if (!clientId) {
    setGmailStatus("Gmail inbox search is not configured yet. ReturnJar needs its Google OAuth client ID before you can connect.", true);
    return;
  }
  if (!window.google?.accounts?.oauth2) {
    setGmailStatus("Google sign-in is still loading. Please try again in a moment.", true);
    return;
  }
  gmailTokenClient = window.google.accounts.oauth2.initTokenClient({
    client_id: clientId,
    scope: "https://www.googleapis.com/auth/gmail.readonly",
    callback: (response) => {
      if (response.error || !response.access_token) {
        gmailAccessToken = "";
        setGmailStatus("Gmail connection was not completed. You can try again whenever you're ready.", true);
        return;
      }
      gmailAccessToken = response.access_token;
      element(".gmail-search-card")?.classList.add("gmail-authorized");
      const controls = element("#gmail-search-controls");
      const searchButton = element("#search-gmail");
      if (controls) controls.hidden = false;
      if (searchButton) { searchButton.hidden = false; searchButton.disabled = false; }
      setGmailStatus("Gmail connected. Choose a platform and search period, then preview matching emails. Access is read-only.");
      const button = element("#connect-gmail");
      if (button) { button.textContent = "Gmail connected · Read only"; button.disabled = true; }
    },
    error_callback: () => setGmailStatus("Google sign-in could not open. Check popup permissions and try again.", true),
  });
  gmailTokenClient.requestAccessToken({ prompt: gmailAccessToken ? "" : "consent" });
}
function renderGmailSearchResults() {
  const list = element("#gmail-search-results");
  const importButton = element("#import-gmail-selected");
  if (!list || !importButton) return;
  list.replaceChildren();
  if (!gmailSearchResults.length) { importButton.hidden = true; return; }
  gmailSearchResults.forEach((message) => {
    const row = document.createElement("label");
    row.className = "gmail-result-row";
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox"; checkbox.value = message.id; checkbox.className = "gmail-result-checkbox";
    const details = document.createElement("span"); details.className = "gmail-result-details";
    details.append(createText("strong", "", message.subject || "Email without a subject"));
    details.append(createText("span", "gmail-result-sender", message.sender || "Unknown sender"));
    details.append(createText("span", "gmail-result-snippet", message.snippet || "No preview text available."));
    const date = message.receivedAt ? new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" }).format(new Date(message.receivedAt)) : "";
    details.append(createText("span", "gmail-result-meta", date));
    row.append(checkbox, details); list.append(row);
  });
  importButton.hidden = false; updateGmailSelection();
}
function updateGmailSelection() {
  const selected = element("#gmail-search-results")?.querySelectorAll(".gmail-result-checkbox:checked").length || 0;
  const button = element("#import-gmail-selected");
  if (!button) return;
  button.disabled = selected === 0;
  button.textContent = selected ? "Import " + selected + (selected === 1 ? " selected email" : " selected emails") : "Import selected emails";
}
async function searchGmailMessages() {
  const retailer = element("#gmail-platform")?.value || "";
  const days = element("#gmail-days")?.value || "30";
  if (!gmailAccessToken) { setGmailStatus("Connect Gmail first. ReturnJar only requests read-only inbox access.", true); return; }
  if (!retailer) { setGmailStatus("Choose a retailer to search.", true); element("#gmail-platform")?.focus(); return; }
  const button = element("#search-gmail");
  if (!button || button.hidden || button.disabled) return;
  button.disabled = true;
  button.textContent = "Searching…";
  gmailSearchResults = []; renderGmailSearchResults();
  setGmailStatus("Looking for return, refund and order records from " + retailer + " in the last " + days + " days… ");
  try {
    const query = new URLSearchParams({ days, retailer });
    const response = await apiRequest("/api/imports/gmail/search?" + query.toString(), { headers: { "X-Gmail-Access-Token": gmailAccessToken } });
    if (!Array.isArray(response)) throw new Error("Return Finder returned an unexpected response. Please try again.");
    gmailSearchResults = response;
    renderGmailSearchResults();
    setGmailStatus(gmailSearchResults.length ? gmailSearchResults.length + " possible return-related emails found. Select records to review before importing." : "No likely return, refund or order records found for " + retailer + " in the selected period.");
  } catch (error) {
    setGmailStatus(error.message || "Gmail search failed. Reconnect and try again.", true);
    if (/sign in|token|gmail/i.test(error.message || "")) gmailAccessToken = "";
  } finally {
    button.disabled = !gmailAccessToken;
    button.textContent = "Search this platform";
  }
}
async function importSelectedGmailMessages() {
  const selectedIds = [...(element("#gmail-search-results")?.querySelectorAll(".gmail-result-checkbox:checked") || [])].map(input => input.value);
  if (!gmailAccessToken || !selectedIds.length) return;
  const button = element("#import-gmail-selected"); button.disabled = true; button.textContent = "Importing…";
  try {
    const imported = await apiRequest("/api/imports/gmail/import", {
      method: "POST", headers: { "Content-Type": "application/json", "X-Gmail-Access-Token": gmailAccessToken },
      body: JSON.stringify({ messageIds: selectedIds }),
    });
    await loadEmailImports();
    setGmailStatus((imported?.length || 0) + " email(s) imported as drafts. Review each draft before adding it to your returns.");
    gmailSearchResults = []; renderGmailSearchResults();
  } catch (error) { setGmailStatus(error.message || "Selected emails could not be imported.", true); }
  finally { button.disabled = false; button.textContent = "Import selected emails"; }
}

async function loadEmailImports() {
  const countNode = element("#import-count");
  const listNode = element("#email-import-list");
  if (!countNode || !listNode) return;
  countNode.textContent = "Loading your forwarded orders…";
  try {
    emailImports = await apiRequest("/api/imports");
    const platforms = [...new Set(emailImports.flatMap((entry) =>
      (entry.items || []).map((item) => item.retailer).filter(Boolean)))].sort((a, b) => a.localeCompare(b));
    const filter = element("#import-platform-filter");
    const selected = filter.value;
    filter.replaceChildren(new Option("All platforms", "all"));
    platforms.forEach((platform) => filter.add(new Option(platform, platform)));
    filter.value = platforms.includes(selected) ? selected : "all";
    renderEmailImports();
  } catch (error) {
    countNode.textContent = error.message || "Could not load forwarded orders.";
    listNode.replaceChildren();
  }
}

function renderEmailImports() {
  const filter = element("#import-platform-filter");
  const listNode = element("#email-import-list");
  const countNode = element("#import-count");
  const pagination = element("#email-import-pagination");
  const pageLabel = element("#email-import-page");
  const previous = element("#email-import-prev");
  const next = element("#email-import-next");
  if (!filter || !listNode || !countNode) return;
  const selected = filter.value;
  const visible = emailImports.flatMap((entry) => (entry.items || [])
    .filter((item) => selected === "all" || item.retailer === selected)
    .map((item) => ({ ...item, importId: entry.id, importStatus: entry.status, source: entry.source })));
  const totalPages = Math.max(1, Math.ceil(visible.length / EMAIL_IMPORT_PAGE_SIZE));
  emailImportPage = Math.min(Math.max(1, emailImportPage), totalPages);
  countNode.textContent = visible.length === 1
    ? "1 return found in your forwarded emails."
    : visible.length + " returns found in your forwarded emails.";
  listNode.replaceChildren();
  if (!visible.length) {
    listNode.append(createText("p", "helper-copy", "No forwarded order previews yet. Forward an order confirmation to see it here."));
    if (pagination) pagination.hidden = true;
    return;
  }
  const startIndex = (emailImportPage - 1) * EMAIL_IMPORT_PAGE_SIZE;
  visible.slice(startIndex, startIndex + EMAIL_IMPORT_PAGE_SIZE).forEach((item) => {
    const row = document.createElement("article");
    row.className = "email-import-row";
    const details = document.createElement("div");
    details.className = "email-import-details";
    details.append(createText("strong", "", item.itemName || "Order item"));
    details.append(createText("span", "helper-copy", [item.retailer || "Unknown platform", item.orderReference || "", item.reviewState || item.importStatus || "Awaiting review"].filter(Boolean).join(" · ")));
    row.append(details);
    if (item.refundAmount != null) row.append(createText("strong", "email-import-value", formatValue(Number(item.refundAmount), item.currency || "USD")));
    if (item.reviewState === "REVIEW") {
      const reviewButton = createText("button", "button-small", "Review");
      reviewButton.type = "button";
      reviewButton.dataset.reviewImport = item.importId;
      reviewButton.dataset.reviewItem = item.id;
      row.append(reviewButton);
    }
    listNode.append(row);
  });
  if (pagination) pagination.hidden = visible.length <= EMAIL_IMPORT_PAGE_SIZE;
  if (pageLabel) pageLabel.textContent = "Page " + emailImportPage + " of " + totalPages;
  if (previous) previous.disabled = emailImportPage <= 1;
  if (next) next.disabled = emailImportPage >= totalPages;
}

element("#email-import-prev")?.addEventListener("click", () => {
  emailImportPage = Math.max(1, emailImportPage - 1);
  renderEmailImports();
});
element("#email-import-next")?.addEventListener("click", () => {
  emailImportPage += 1;
  renderEmailImports();
});
element("#import-platform-filter")?.addEventListener("change", () => {
  emailImportPage = 1;
  renderEmailImports();
});

function setEntryTab(value) {
  document.querySelectorAll("[data-entry-tab]").forEach((button) => {
    const selected = button.dataset.entryTab === value;
    button.classList.toggle("active", selected);
    button.setAttribute("aria-selected", String(selected));
  });
  element("#manual-entry-panel").hidden = value !== "manual";
  element("#forward-entry-panel").hidden = value !== "forward";
  if (value === "forward" && currentUser) { populateGmailRetailers(); loadEmailImports(); }
  element("#return-form").hidden = value !== "manual";
}

function parseOrderDetails(text) {
  const source = String(text || "").replace(/\r/g, "").replace(/=\r?\n/g, "");
  const field = (pattern) => source.match(pattern)?.[1]?.trim() || "";
  const lines = source.split("\n").map((line) => line.replace(/[|¦]/g, " ").replace(/\s+/g, " ").trim()).filter(Boolean);
  const retailer = popularRetailers.slice().sort((a, b) => b.length - a.length)
    .find((name) => source.toLowerCase().includes(name.toLowerCase())) || "";
  const orderReference = field(/(?:order\s*(?:number|no\.?|#|id|reference)?|confirmation\s*(?:number|#))\s*[:#-]?\s*([A-Z0-9-]{5,})/i);
  const deadlineText = field(/(?:return\s*(?:by|deadline|before)|ship\s*by|send\s*by)\s*[:#-]?\s*([^\n]+)/i);
  const purchaseText = field(/(?:order date|purchase date|ordered on|date ordered)\s*[:#-]?\s*([^\n]+)/i);
  const refundText = field(/refund(?: amount)?\s*[:#-]?\s*\$?\s*([0-9]+(?:\.[0-9]{1,2})?)/i);
  const pricePattern = /\$\s*\d{1,5}(?:,\d{3})*(?:\.\d{2})?/;
  const priceOnly = /^\$?\s*\d{1,5}(?:,\d{3})*(?:\.\d{2})?(?:\s*\([^)]*\))?$/;
  const quantityPattern = /\b(?:qty|quantity)\s*[:x]?\s*(\d+)\b/i;
  const excluded = /^(?:purchase confirmation\b|order\b|confirmation\b|invoice\b|receipt\b|subtotal\b|grand total\b|total\b|tax\b|shipping\b|delivery\b|discounts?\b|promotions?\b|payment\b|billing\b|tracking\b|return policy\b|thank you\b|sku\b|upc\b|website\b|customer service\b|help center\b|sold by\b|ship to\b|bill to\b|card ending\b|visa\b|mastercard\b|paypal\b|gift card\b|estimated\b|placed\b|date\b|support\b)/i;
  const cleanCandidate = (value) => value
    .replace(/^\s*(?:item|product|description)\s*(?:name)?\s*#?\s*\d*\s*[:#-]\s*/i, "")
    .replace(/^\s*\d+[.)]\s*/, "")
    .replace(/\s+\b(?:qty|quantity)\s*[:x]?\s*\d+\b.*$/i, "")
    .replace(/\s*(?:[-–—|]\s*)?\$\s*\d{1,5}(?:,\d{3})*(?:\.\d{2})?/gi, "")
    .replace(/\s{2,}/g, " ").replace(/^[\W_]+|[\W_]+$/g, "").trim();
  const explicitPattern = /^(?:item|product|description)(?:\s*(?:name)?\s*#?\s*\d*)?\s*[:#-]\s*(.+)$/i;
  const retailerLine = (line) => retailer && line.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim()
    === retailer.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  const items = [];
  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index];
    if (excluded.test(line) || retailerLine(line)) continue;
    const explicit = line.match(explicitPattern);
    const inlinePrice = line.match(pricePattern)?.[0] || "";
    const inlineQuantity = line.match(quantityPattern)?.[1] || "";
    const candidateText = cleanCandidate(explicit ? explicit[1] : line);
    const words = candidateText.match(/[A-Za-z][A-Za-z0-9'&+./-]*/g) || [];
    if (candidateText.length < 4 || candidateText.length > 140 || words.length < 2) continue;
    if (/^(?:https?:|www\.|[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,})/i.test(candidateText)) continue;
    if (/\b(?:\d{1,2}[/-]\d{1,2}[/-]\d{2,4}|\d{4}-\d{2}-\d{2})\b/.test(candidateText)) continue;

    let itemName = candidateText;
    let price = inlinePrice;
    let quantity = inlineQuantity;
    let end = index;
    if (!inlinePrice) {
      let foundPrice = false;
      for (let cursor = index + 1; cursor < Math.min(lines.length, index + 4); cursor += 1) {
        const detail = lines[cursor];
        if (excluded.test(detail) || retailerLine(detail)) break;
        const detailPrice = detail.match(pricePattern)?.[0] || "";
        const detailQuantity = detail.match(quantityPattern)?.[1] || "";
        if (priceOnly.test(detail.replace(/,/g, "")) || detailPrice && /^(?:price|unit price)\b/i.test(detail)) {
          price = detailPrice || detail.match(/^\$?\s*[\d,.]+/)?.[0] || "";
          end = cursor;
          foundPrice = true;
          break;
        }
        if (detailQuantity) {
          quantity = detailQuantity;
          end = cursor;
          continue;
        }
        if (detailPrice) {
          price = detailPrice;
          end = cursor;
          foundPrice = true;
          break;
        }
        if (/^(?:size|color|colour)\s*[:#-]/i.test(detail)) {
          itemName += " " + detail.replace(/^(?:size|color|colour)\s*[:#-]\s*/i, "");
          end = cursor;
          continue;
        }
        const detailWords = detail.match(/[A-Za-z][A-Za-z0-9'&+./-]*/g) || [];
        if (!explicit && detailWords.length >= 1 && detail.length <= 55 && !/\d{3,}/.test(detail)) {
          itemName += " " + detail;
          end = cursor;
          continue;
        }
        break;
      }
      if (!foundPrice && !explicit) continue;
    }
    if (price && !quantity) {
      for (let cursor = end + 1; cursor < Math.min(lines.length, end + 3); cursor += 1) {
        const following = lines[cursor];
        const followingQuantity = following.match(quantityPattern)?.[1] || "";
        if (followingQuantity) { quantity = followingQuantity; end = cursor; break; }
        if (explicitPattern.test(following) || pricePattern.test(following)) break;
      }
    }
    itemName = cleanCandidate(itemName);
    const key = itemName.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
    if (key && !items.some((entry) => entry.item.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim() === key)) {
      items.push({ item: itemName, value: (price || "").replace(/[$,]/g, ""), quantity: Math.max(1, Number(quantity || 1)) });
    }
    index = Math.max(index, end);
  }
  if (!items.length) {
    const labelled = field(/(?:item(?: name)?|product(?: name)?|description)\s*[:#-]\s*([^\n]+)/i);
    if (labelled) items.push({ item: cleanCandidate(labelled), value: refundText, quantity: 1 });
  }
  const dateInput = (value) => {
    if (!value) return "";
    const parsed = new Date(value);
    if (Number.isNaN(parsed.getTime())) return "";
    return [parsed.getFullYear(), String(parsed.getMonth() + 1).padStart(2, "0"), String(parsed.getDate()).padStart(2, "0")].join("-");
  };
  return {
    retailer, item: items[0]?.item || "", items, orderReference,
    deadline: dateInput(deadlineText), purchasedAt: dateInput(purchaseText),
    value: items[0]?.value || refundText,
    orderTotal: field(/(?:order total|grand total|total)\s*[:#-]?\s*\$?\s*([0-9]+(?:\.[0-9]{1,2})?)/i),
  };
}function decodeEmailText(source) {
  let body = source.replace(/\r/g, "");
  const boundary = body.match(/boundary="?([^"\n;]+)"?/i)?.[1];
  body = body.split(/\n\n/).slice(1).join("\n\n") || body;
  if (boundary) {
    const textPart = body.split("--" + boundary).find((part) => /content-type:\s*text\/(plain|html)/i.test(part));
    if (textPart) body = textPart;
  }
  const encoding = body.match(/content-transfer-encoding:\s*([^\n]+)/i)?.[1]?.trim().toLowerCase();
  body = body.replace(/^.*?\n\n/s, "");
  if (encoding === "quoted-printable") {
    body = body.replace(/=([0-9A-F]{2})/gi, (_, hex) => String.fromCharCode(parseInt(hex, 16))).replace(/=\n/g, "");
  } else if (encoding === "base64") {
    try { body = atob(body.replace(/\s/g, "")); } catch { /* Keep original text for review. */ }
  }
  if (/<html[\s>]/i.test(body) || /<body[\s>]/i.test(body)) {
    body = new DOMParser().parseFromString(body, "text/html").body?.textContent || body.replace(/<[^>]*>/g, " ");
  }
  return body.replace(/&nbsp;/gi, " ").replace(/&amp;/gi, "&").trim();
}

function updateDuplicateNotice() {
  const form = element("#return-form");
  const notice = element("#duplicate-order-notice");
  if (editingReturnId) {
    notice.hidden = true;
    notice.textContent = "";
    form.querySelector('button[type="submit"]').textContent = "Save changes";
    return;
  }
  const retailer = form.elements.retailer.value.trim().toLowerCase();
  const orderId = form.elements.orderReference.value.trim().toLowerCase();
  const itemName = form.elements.namedItem("item").value.trim().toLowerCase();
  const match = retailer && orderId && itemName
    ? returns.find((item) => item.retailer.trim().toLowerCase() === retailer
      && (item.orderReference || "").trim().toLowerCase() === orderId
      && (item.itemName || item.item || "").trim().toLowerCase() === itemName)
    : null;
  notice.hidden = !match;
  notice.textContent = match
    ? "Existing item found for this platform and order number. Submitting will update it, not create a duplicate."
    : "";
  form.querySelector('button[type="submit"]').textContent = match ? "Update existing item" : "Save return";
}

function showOrderReview(parsed) {
  const form = element("#return-form");
  if (parsed.retailer) {
    let option = [...returnRetailer.options].find((entry) => entry.value.toLowerCase() === parsed.retailer.toLowerCase());
    if (!option) { option = new Option(parsed.retailer, parsed.retailer); returnRetailer.add(option); }
    form.elements.retailer.value = option.value;
  }
  if (parsed.item) form.elements.namedItem("item").value = parsed.item;
  if (parsed.orderReference) form.elements.orderReference.value = parsed.orderReference;
  if (parsed.purchasedAt) form.elements.purchasedAt.value = parsed.purchasedAt;
  if (parsed.deadline) form.elements.deadline.value = parsed.deadline;
  if (parsed.value) form.elements.value.value = parsed.value;
  const review = element("#extracted-items-review");
  const list = element("#extracted-items-list");
  list.replaceChildren();
  const items = Array.isArray(parsed.items) ? parsed.items : [];
  review.hidden = items.length < 2;
  items.forEach((item, index) => {
    const row = document.createElement("div");
    row.className = "extracted-item-row";
    row.dataset.extractedItem = "true";
    const name = document.createElement("input");
    name.type = "text"; name.maxLength = 120; name.value = item.item || "";
    name.setAttribute("aria-label", `Item ${index + 1} name`);
    const price = document.createElement("input");
    price.type = "number"; price.min = "0"; price.step = "0.01"; price.value = item.value || "";
    price.setAttribute("aria-label", `Item ${index + 1} price`);
    const quantity = document.createElement("input");
    quantity.type = "number"; quantity.min = "1"; quantity.step = "1"; quantity.value = item.quantity || 1;
    quantity.setAttribute("aria-label", `Item ${index + 1} quantity`);
    row.append(name, price, quantity); list.append(row);
  });
  form.hidden = false;
  updateDuplicateNotice();
  const found = [parsed.retailer, parsed.item, parsed.orderReference, parsed.deadline, parsed.value].some(Boolean);
  element("#order-read-status").textContent = items.length > 1
    ? `${items.length} items found. Review each item and price below; saving adds them separately under the same order number.`
    : found ? "Order details found. Review or edit the fields below, then submit to save."
      : "The file was read, but no order details were recognized. Enter the details below before submitting.";
}

let extractionRun = 0;
async function waitForTesseract(runId) {
  if (window.Tesseract?.recognize) return true;
  element("#order-read-status").textContent = "Loading image reader…";
  const deadline = Date.now() + 5000;
  while (Date.now() < deadline) {
    if (runId !== extractionRun) return false;
    if (window.Tesseract?.recognize) return true;
    await new Promise((resolve) => window.setTimeout(resolve, 100));
  }
  return Boolean(window.Tesseract?.recognize);
}
async function prepareImageForOcr(image) {
  if (!window.createImageBitmap) return image;
  let bitmap;
  try { bitmap = await window.createImageBitmap(image); } catch { return image; }
  try {
    const scale = Math.min(2.5, 3000 / Math.max(bitmap.width, bitmap.height), Math.max(1, 1800 / Math.min(bitmap.width, bitmap.height)));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const context = canvas.getContext("2d", { willReadFrequently: true });
    if (!context) return image;
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const pixels = context.getImageData(0, 0, canvas.width, canvas.height);
    for (let index = 0; index < pixels.data.length; index += 4) {
      const luminance = 0.299 * pixels.data[index] + 0.587 * pixels.data[index + 1] + 0.114 * pixels.data[index + 2];
      const enhanced = Math.max(0, Math.min(255, (luminance - 128) * 1.35 + 128));
      pixels.data[index] = enhanced;
      pixels.data[index + 1] = enhanced;
      pixels.data[index + 2] = enhanced;
    }
    context.putImageData(pixels, 0, 0);
    return canvas;
  } finally {
    bitmap.close?.();
  }
}
async function recognizeOrderImage(image, runId) {
  if (!await waitForTesseract(runId)) throw new Error("Image reader could not load. Try an EML, TXT, or PDF file, or enter details manually.");
  if (runId !== extractionRun) return "";
  const preparedImage = await prepareImageForOcr(image);
  if (runId !== extractionRun) return "";
  const result = await window.Tesseract.recognize(preparedImage, "eng", {
    logger: (progress) => {
      if (runId === extractionRun && progress.status === "recognizing text") {
        element("#order-read-status").textContent = "Reading image… " + Math.round((progress.progress || 0) * 100) + "%";
      }
    },
  });
  return result.data.text;
}
async function extractUploadedFile(file, runId) {
  if (!file || file.size < 1 || file.size > 20 * 1024 * 1024) throw new Error("Choose a file between 1 byte and 20 MB.");
  const extension = file.name.split(".").pop().toLowerCase();
  if (extension === "eml") return decodeEmailText(await file.text());
  if (["txt", "csv"].includes(extension)) return file.text();
  if (extension === "docx") {
    if (!window.mammoth?.extractRawText) throw new Error("Word document reader is unavailable. Save the file as PDF or TXT and try again.");
    return (await window.mammoth.extractRawText({ arrayBuffer: await file.arrayBuffer() })).value || "";
  }
  if (["heic", "heif"].includes(extension)) {
    if (!window.heic2any) throw new Error("HEIC image reader is unavailable. Export the image as JPG and try again.");
    const converted = await window.heic2any({ blob: file, toType: "image/jpeg", quality: 0.9 });
    return recognizeOrderImage(Array.isArray(converted) ? converted[0] : converted, runId);
  }
  if (["png", "jpg", "jpeg", "webp", "bmp", "gif"].includes(extension)) return recognizeOrderImage(file, runId);
  if (extension === "pdf") {
    if (!window.pdfjsLib?.getDocument) throw new Error("PDF reader is unavailable. Try an image, EML, or TXT file instead.");
    window.pdfjsLib.GlobalWorkerOptions.workerSrc = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
    const pdf = await window.pdfjsLib.getDocument({ data: await file.arrayBuffer() }).promise;
    const pages = [];
    for (let pageNumber = 1; pageNumber <= Math.min(pdf.numPages, 8); pageNumber += 1) {
      const page = await pdf.getPage(pageNumber);
      const content = await page.getTextContent();
      const pageText = content.items.map((item) => item.str).join(" ");
      if (pageText.trim()) pages.push(pageText);
      else {
        const viewport = page.getViewport({ scale: 1.5 });
        const canvas = document.createElement("canvas");
        canvas.width = Math.ceil(viewport.width); canvas.height = Math.ceil(viewport.height);
        await page.render({ canvasContext: canvas.getContext("2d"), viewport }).promise;
        pages.push(await recognizeOrderImage(canvas, runId));
      }
    }
    return pages.join("\n");
  }
  throw new Error("Supported files: PDF, DOCX, EML, TXT, CSV, PNG, JPG, HEIC, WebP, BMP, and GIF.");
}

async function processOrderFile(file) {
  if (!file) return;
  const runId = ++extractionRun;
  element("#order-read-status").textContent = "Reading order details…";
  element("#return-form").hidden = false;
  setEntryTab("manual");
  try {
    const text = await extractUploadedFile(file, runId);
    if (runId === extractionRun) showOrderReview(parseOrderDetails(text));
  } catch (error) {
    if (runId === extractionRun) {
      orderFileInput.value = "";
      element("#order-read-status").textContent =
        error.message || "Could not read this file. Try again or enter details manually.";
    }
  }
}

const orderDropZone = element("#order-file-drop");
const orderFileInput = element("#order-details-file");
if (orderDropZone && orderFileInput) {
  ["dragenter", "dragover"].forEach((eventName) => orderDropZone.addEventListener(eventName, (event) => {
    event.preventDefault();
    orderDropZone.classList.add("drag-over");
  }));
  ["dragleave", "drop"].forEach((eventName) => orderDropZone.addEventListener(eventName, (event) => {
    event.preventDefault();
    orderDropZone.classList.remove("drag-over");
  }));
  orderDropZone.addEventListener("drop", (event) => {
    const file = event.dataTransfer?.files?.[0];
    if (!file) return;
    if (!/\.(eml|txt|csv|docx|pdf|png|jpe?g|heic|heif|webp|bmp|gif)$/i.test(file.name)) {
      element("#order-read-status").textContent = "Supported files: PDF, DOCX, EML, TXT, CSV, PNG, JPG, HEIC, WebP, BMP, and GIF.";
      return;
    }
    const transfer = new DataTransfer();
    transfer.items.add(file);
    orderFileInput.files = transfer.files;
    processOrderFile(file);
  });
}
orderFileInput?.addEventListener("change", () => processOrderFile(orderFileInput.files?.[0]));
let pastePreviewTimer;
const previewPastedOrder = () => {
  const pasted = element("#order-details-text").value.trim();
  if (pasted) showOrderReview(parseOrderDetails(pasted));
};
element("#order-details-text")?.addEventListener("input", () => {
  window.clearTimeout(pastePreviewTimer);
  pastePreviewTimer = window.setTimeout(previewPastedOrder, 500);
});
element("#order-details-text")?.addEventListener("blur", () => {
  window.clearTimeout(pastePreviewTimer);
  previewPastedOrder();
});
element("#return-form").querySelectorAll("input, select").forEach((field) => {
  field.addEventListener("input", updateDuplicateNotice);
  field.addEventListener("change", updateDuplicateNotice);
});

document.querySelectorAll("[data-entry-tab]").forEach((button) => {
  button.addEventListener("click", () => setEntryTab(button.dataset.entryTab));
});

element("#add-return").addEventListener("click", () => {
  pendingImport = null;
  editingReturnId = null;
  extractionRun += 1;
  element("#return-form").reset();
  element("#order-details-file").value = "";
  element("#order-details-text").value = "";
  element("#order-read-status").textContent = "";
  element("#extracted-items-list").replaceChildren();
  element("#extracted-items-review").hidden = true;
  element("#duplicate-order-notice").hidden = true;
  element("#return-form").querySelector('button[type="submit"]').textContent = "Save return";
  element("#add-title").textContent = "Add Item";
  element("#return-form").querySelector('button[type="submit"]').textContent = "Save return";
  updateCustomRetailerField();
  setEntryTab("manual");
  element("#add-dialog").showModal();
});
element("#close-dialog").addEventListener("click", () => {
  editingReturnId = null;
  pendingImport = null;
  element("#add-dialog").close();
});
const returnRetailer = element("#return-retailer");
populateRetailers();
updateCustomRetailerField();
element("#return-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const data = new FormData(form);
    if (pendingImport) {
      await approveImport(data);
    } else if (editingReturnId) {
      await updateReturn(data);
    } else {
      const extractedRows = [...element("#extracted-items-list").querySelectorAll("[data-extracted-item]")];
      if (extractedRows.length > 1) {
        for (const row of extractedRows) {
          const [name, price, quantity] = row.querySelectorAll("input");
          if (name.value.trim()) await addReturn(data, { item: name.value.trim(), value: price.value, quantity: quantity.value });
        }
        await loadReturns();
        setMessage(`${extractedRows.length} items saved to your account.`);
      } else {
        await addReturn(data);
      }
    }
    pendingImport = null;
    editingReturnId = null;
    form.reset();
    updateCustomRetailerField();
    orderFileInput.value = "";
    element("#order-details-text").value = "";
    element("#order-read-status").textContent = "";
    element("#duplicate-order-notice").hidden = true;
    element("#add-dialog").close();
  } catch (error) {
    setMessage(error.message, true);
  } finally {
    submit.disabled = false;
  }
});

element("#return-details-dialog")?.querySelector("[data-close-return-details]")?.addEventListener("click", () => element("#return-details-dialog").close());
element("#return-details-dialog")?.querySelector("[data-edit-return]")?.addEventListener("click", () => {
  const item = returns.find((entry) => String(entry.id) === element("#return-details-dialog").dataset.returnId);
  if (item) startEditingReturn(item);
});

element("#returns").addEventListener("click", async (event) => {
  const button = event.target.closest("button[data-return-id]");
  if (!button || button.disabled) return;
  const item = returns.find((entry) => String(entry.id) === button.dataset.returnId);
  if (!item) return;
  const nextStatus = item.status === "TO_RETURN" ? "REFUND_PENDING"
    : item.status === "REFUND_PENDING" ? "COMPLETED" : null;
  if (!nextStatus) return;
  button.disabled = true;
  try {
    await apiRequest(`/api/returns/${encodeURIComponent(item.id)}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        status: nextStatus,
        expectedVersion: item.version,
        note: nextStatus === "REFUND_PENDING" ? "Return handed off" : "Refund received",
      }),
    });
    await loadReturns();
    setMessage("Return status updated.");
  } catch (error) {
    setMessage(error.message, true);
    button.disabled = false;
  }
});

element("#account-button").addEventListener("click", () => {
  if (!currentUser) openAuthDialog();
});
element("#close-auth")?.addEventListener("click", () => element("#account-dialog").close());
element("#auth-toggle").addEventListener("click", () => setAuthMode(authMode === "login" ? "register" : "login"));
element("#forgot-password")?.addEventListener("click", () => {
  element("#reset-email").value = element("#auth-email").value.trim();
  element("#password-reset-message").hidden = true;
  element("#password-reset-dialog").showModal();
});
element("#close-password-reset")?.addEventListener("click", () => element("#password-reset-dialog").close());
let passwordResetRequestPending = false;
element("#password-reset-form")?.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (passwordResetRequestPending) return;

  const emailInput = element("#reset-email");
  const message = element("#password-reset-message");
  const submit = element("#password-reset-submit");
  message.hidden = false;
  message.textContent = "";

  if (!emailInput.checkValidity()) {
    message.textContent = "Enter a valid email address.";
    emailInput.focus();
    return;
  }

  passwordResetRequestPending = true;
  submit.disabled = true;
  submit.textContent = "Sending…";
  message.textContent = "Sending your password reset request…";
  message.setAttribute("role", "status");
  try {
    await apiRequest("/api/auth/password-reset", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: emailInput.value.trim() }),
    });
    message.textContent = "If an account exists for that email, a reset link will be sent. Check your inbox and spam folder."
  } catch (error) {
    message.textContent = error?.message || "We couldn't request a reset link. Please try again.";
    message.setAttribute("role", "alert");
  } finally {
    passwordResetRequestPending = false;
    submit.disabled = false;
    submit.textContent = "Send reset link";
  }
});

const resetTokenFromUrl = new URLSearchParams(window.location.search).get("resetToken");
if (resetTokenFromUrl) {
  element("#password-reset-confirm-dialog")?.showModal();
}
element("#password-reset-confirm-form")?.addEventListener("submit", async (event) => {
  event.preventDefault();
  const password = element("#new-password").value;
  const confirmPassword = element("#confirm-new-password").value;
  const message = element("#password-reset-confirm-message");
  message.hidden = true;
  if (new TextEncoder().encode(password).length < 12 || new TextEncoder().encode(password).length > 72) {
    message.textContent = "Use a password between 12 and 72 UTF-8 bytes.";
    message.hidden = false;
    return;
  }
  if (password !== confirmPassword) {
    message.textContent = "The passwords do not match. Please enter the same password in both fields.";
    message.hidden = false;
    element("#confirm-new-password").focus();
    return;
  }
  const submit = element("#password-reset-confirm-submit");
  submit.disabled = true;
  try {
    await apiRequest("/api/auth/password-reset/confirm", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token: resetTokenFromUrl, password }),
    });
    message.textContent = "Your password has been reset. You can now sign in.";
    message.hidden = false;
    element("#password-reset-confirm-form").reset();
    window.history.replaceState({}, document.title, window.location.pathname);
    window.setTimeout(() => {
      element("#password-reset-confirm-dialog").close();
      openAuthDialog();
    }, 900);
  } catch (error) {
    message.textContent = error.message || "This reset link is invalid or expired. Request a new one.";
    message.hidden = false;
  } finally {
    submit.disabled = false;
  }
});

element("#auth-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const emailField = element("#auth-email");
  const email = emailField.value.trim();
  emailField.value = email;
  const password = element("#auth-password").value;
  const errorNode = element("#auth-error");
  const showAuthError = (message) => { errorNode.textContent = message; errorNode.hidden = false; };
  errorNode.textContent = ""; errorNode.hidden = true;
  if (!email || !emailField.checkValidity()) { showAuthError("Enter a valid email address, such as name@example.com."); emailField.focus(); return; }
  if (!password) { showAuthError("Enter your password."); element("#auth-password").focus(); return; }
  if (authMode === "register" && password.length < 12) { showAuthError("Your password must be at least 12 characters long."); return; }
  if (authMode === "register" && new TextEncoder().encode(password).length > 72) { showAuthError("Your password is too long. Use no more than 72 UTF-8 bytes."); return; }
  const submit = element("#auth-submit"); submit.disabled = true;
  try {
    if (authMode === "register") {
      await apiRequest("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
    }
    const session = await apiRequest("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ email, password }),
    });
    if (!session?.authenticated) throw new Error("Sign-in could not be confirmed. Please try again.");
    csrfToken = "";
    const account = await apiRequest("/api/auth/me");
    setSignedIn(account);
    await loadReturns();
    if (authMode === "register") setMessage("Account created.");
  } catch (error) { showAuthError(error.message || "We couldn't complete that request. Please try again."); }
  finally { submit.disabled = false; }
});

element("#password-toggle").addEventListener("click", () => {
  const password = element("#auth-password");
  const show = password.type === "password";
  password.type = show ? "text" : "password";
  element("#password-toggle").textContent = show ? "Hide" : "Show";
  element("#password-toggle").setAttribute("aria-label", show ? "Hide password" : "Show password");
  element("#password-toggle").setAttribute("aria-pressed", String(show));
});

element("#sign-out").addEventListener("click", async () => {
  try {
    await apiRequest("/api/auth/logout", { method: "POST" });
  } catch (error) {
    setMessage(error.message, true);
    return;
  }
  currentUser = null;
  const brandLink = element(".site-header .brand");
  if (brandLink) brandLink.href = "/";
  element(".site-header").hidden = true;
  element("#dashboard").hidden = true;
  returns = [];
  csrfToken = "";
  element("#account-menu").open = false;
  element("#account-menu").hidden = true;
  element("#account-button").hidden = false;
  render();
  openAuthDialog();
});

element("#preview-email").addEventListener("click", () => {
  if (!currentUser) { openAuthDialog(); return; }
  pendingImport = null;
  editingReturnId = null;
  element("#return-form").reset();
  element("#add-title").textContent = "Find orders in your email";
  setEntryTab("forward");
  element("#add-dialog").showModal();
});
element("#import-platform-filter")?.addEventListener("change", renderEmailImports);
element("#open-return-finder")?.addEventListener("click", () => {
  const setup = element("#gmail-finder-setup");
  const trigger = element("#open-return-finder");
  if (!setup || !trigger) return;
  setup.hidden = false;
  trigger.hidden = true;
  element("#connect-gmail")?.focus();
});
element("#connect-gmail")?.addEventListener("click", connectGmail);
element("#search-gmail")?.addEventListener("click", searchGmailMessages);
element("#gmail-search-results")?.addEventListener("change", updateGmailSelection);
element("#import-gmail-selected")?.addEventListener("click", importSelectedGmailMessages);
element("#email-import-list")?.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-review-import]");
  if (!button) return;
  reviewImportDraft(button.dataset.reviewImport, button.dataset.reviewItem);
});
element("#refresh-email-imports")?.addEventListener("click", async () => {
  const button = element("#refresh-email-imports");
  button.disabled = true;
  try {
    await loadEmailImports();
  } finally {
    button.disabled = false;
  }
});
element("#copy-forwarding-address")?.addEventListener("click", async () => {
  const address = currentUser?.inboxAddress || "";
  if (!address) return;
  try {
    await navigator.clipboard.writeText(address);
    const status = element("#forwarding-status");
    if (status) status.textContent = "Forwarding address copied. Paste it into the recipient field of your order email.";
    setMessage("Forwarding address copied.");
  } catch {
    const revealButton = element("#reveal-forwarding-address");
    const addressNode = element("#forwarding-address");
    if (addressNode) {
      addressNode.textContent = address;
      addressNode.dataset.revealed = "true";
    }
    if (revealButton) {
      revealButton.textContent = "Hide address";
      revealButton.setAttribute("aria-expanded", "true");
    }
    const status = element("#forwarding-status");
    if (status) status.textContent = "Copy is unavailable in this browser. You can now select the revealed address and copy it manually.";
  }
});
element("#reveal-forwarding-address")?.addEventListener("click", () => {
  const address = currentUser?.inboxAddress || "";
  const addressNode = element("#forwarding-address");
  const button = element("#reveal-forwarding-address");
  if (!address || !addressNode || !button) return;
  const revealed = addressNode.dataset.revealed === "true";
  addressNode.textContent = revealed ? "Your private ReturnJar forwarding address is ready." : address;
  addressNode.dataset.revealed = String(!revealed);
  button.textContent = revealed ? "Reveal address" : "Hide address";
  button.setAttribute("aria-expanded", String(!revealed));
});

populateRetailers();
render();
restoreSession();
