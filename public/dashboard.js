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
const retailerIcons = {
  amazon: ["amazon", "111111"],
  walmart: ["walmart", "0071CE"],
  ebay: ["ebay", "E53238"],
  target: ["target", "CC0000"],
  "best buy": ["bestbuy", "0046BE"],
  costco: ["costco", "E31837"],
  "home depot": ["homedepot", "F96302"],
  lowes: ["lowes", "004990"],
  macys: ["macys", "E21A2C"],
  "kohls": ["kohls", "D71920"],
  nordstrom: ["nordstrom", "000000"],
  nike: ["nike", "111111"],
  adidas: ["adidas", "000000"],
  rei: ["rei", "4A7729"],
  patagonia: ["patagonia", "000000"],
  lululemon: ["lululemon", "D31334"],
  sephora: ["sephora", "000000"],
  "ulta beauty": ["ulta", "E31C79"],
  ikea: ["ikea", "0051BA"],
  wayfair: ["wayfair", "7B2D8B"],
  chewy: ["chewy", "1C49C2"],
  petco: ["petco", "001952"],
  petsmart: ["petsmart", "EA1D2C"],
  etsy: ["etsy", "F1641E"],
  temu: ["temu", "FB7701"],
  shein: ["shein", "000000"],
  aliexpress: ["aliexpress", "E43225"],
  apple: ["apple", "111111"],
  samsung: ["samsung", "1428A0"],
  dell: ["dell", "007DB8"],
  hp: ["hp", "0096D6"],
  kroger: ["kroger", "005DAA"],
  aldi: ["aldi", "00005F"],
  "trader joes": ["traderjoes", "C8102E"],
  "whole foods market": ["wholefoodsmarket", "00674B"],
  cvs: ["cvs", "CC0000"],
  walgreens: ["walgreens", "E31837"],
  gamestop: ["gamestop", "E31837"],
  newegg: ["newegg", "F15A22"],
  sony: ["sony", "000000"],
  "microsoft store": ["microsoft", "5E5E5E"],
  nintendo: ["nintendo", "E60012"],
  lenovo: ["lenovo", "E2231A"],
  asus: ["asus", "000000"],
  acer: ["acer", "83B81A"],
  zara: ["zara", "000000"],
  "h m": ["hm", "E50010"],
  uniqlo: ["uniqlo", "FF0000"],
  asos: ["asos", "000000"],
  "foot locker": ["footlocker", "000000"],
  "dicks sporting goods": ["dickssportinggoods", "00529B"],
  "bath and body works": ["bathandbodyworks", "333333"],
  "victorias secret": ["victoriassecret", "000000"],
  gap: ["gap", "000000"],
  "old navy": ["oldnavy", "003764"],
  "banana republic": ["bananarepublic", "000000"],
  athleta: ["athleta", "000000"],
  marshalls: ["marshalls", "000000"],
  "tj maxx": ["tjmaxx", "C8102E"],
  ross: ["ross", "00529B"],
  burlington: ["burlington", "003B70"],
  "jcpenney": ["jcpenney", "CC0000"],
  dillards: ["dillards", "000000"],
  "bloomingdales": ["bloomingdales", "000000"],
  "micro center": ["microcenter", "D71920"],
  "bh photo video": ["bhphoto", "E31837"],
  adorama: ["adorama", "000000"],
  "bed bath and beyond": ["bedbathandbeyond", "005DAA"],
  zappos: ["zappos", "0076BD"],
  "american eagle": ["americaneagle", "000000"],
  hollister: ["hollister", "000000"],
  "carters": ["carters", "003B70"],
  "the childrens place": ["childrensplace", "000000"],
  "pottery barn": ["potterybarn", "000000"],
  "west elm": ["westelm", "000000"],
  "crate and barrel": ["crateandbarrel", "000000"],
  "williams sonoma": ["williamssonoma", "000000"],
  "lands end": ["landsend", "000000"],
  "ll bean": ["llbean", "006B3F"],
  "family dollar": ["familydollar", "C8102E"],
  "dollar tree": ["dollartree", "00843D"],
  "dollar general": ["dollargeneral", "F4C400"],
  "five below": ["fivebelow", "00AEEF"],
  publix: ["publix", "3A8D3D"],
  safeway: ["safeway", "E31837"],
  "whole foods market": ["wholefoodsmarket", "00674B"],
  "sprouts farmers market": ["sprouts", "4A7729"],
  "b and h photo video": ["bhphoto", "E31837"],
};

function normalizeRetailerName(retailer) {
  return String(retailer || "").trim().toLowerCase()
    .replace(/&/g, "and")
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function retailerInitials(retailer) {
  const words = String(retailer || "Retailer").trim().split(/\s+/).filter(Boolean);
  if (words.length > 1) return (words[0][0] + words[1][0]).toUpperCase();
  return (words[0] || "R").slice(0, 2).toUpperCase();
}

const itemCategoryIcons = [
  { category: "clothing", terms: /\b(shirt|t shirt|tshirt|jacket|coat|sweater|hoodie|dress|jeans|pants|shorts|clothing|apparel|socks|hat)\b/i, paths: ["M8 4 12 6l4-2 4 3-2 4-2-1v10H8V10l-2 1-2-4 4-3Z"] },
  { category: "shoes", terms: /\b(shoe|shoes|sneaker|sneakers|boots|boot|sandals|slippers|heels|footwear)\b/i, paths: ["M3 16c2 0 4-1 5-3l2-5 3 2c1 2 3 3 5 3 2 0 3 1 3 3v2H3v-2Z", "M13 13l2 2"] },
  { category: "electronics", terms: /\b(phone|iphone|android|headphones|earbuds|laptop|computer|tablet|ipad|monitor|keyboard|mouse|camera|tv|television|charger|speaker|electronics|console)\b/i, paths: ["M8 3h8v18H8z", "M11 18h2"] },
  { category: "beauty", terms: /\b(makeup|cosmetic|skincare|skin care|perfume|fragrance|lotion|serum|shampoo|conditioner|beauty|lipstick|mascara)\b/i, paths: ["M9 3h6v4H9z", "M8 7h8l1 14H7L8 7Z", "M10 11h4"] },
  { category: "home", terms: /\b(sofa|couch|chair|table|lamp|bedding|pillow|blanket|furniture|home|kitchen|cookware|pan|pot|vacuum|decor)\b/i, paths: ["M4 11h16v8H4z", "M6 11V8a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v3", "M7 19v2m10-2v2"] },
  { category: "grocery", terms: /\b(food|grocery|groceries|snack|coffee|tea|drink|beverage|fruit|vegetable|milk|bread)\b/i, paths: ["M5 8h14l-1 13H6L5 8Z", "M9 8a3 3 0 0 1 6 0", "M9 13v3m6-3v3"] },
  { category: "pets", terms: /\b(pet|dog|cat|puppy|kitten|pet food|leash|collar|litter|aquarium)\b/i, paths: ["M8 12c-2 0-4 2-4 4s2 4 4 4c2 0 2-2 4-2s2 2 4 2c2 0 4-2 4-4s-2-4-4-4c-2 0-2 1-4 1s-2-1-4-1Z", "M7 8a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Zm5-2a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Zm5 2a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z"] },
  { category: "sports", terms: /\b(sport|sports|fitness|gym|yoga|dumbbell|bike|bicycle|helmet|ball|racket|camping|hiking)\b/i, paths: ["M12 3v18m-9-9h18", "M5 5l14 14M19 5 5 19"] },
  { category: "books", terms: /\b(book|books|novel|textbook|magazine|journal|notebook)\b/i, paths: ["M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 1 4 17.5z", "M4 17.5A2.5 2.5 0 0 1 6.5 15H20", "M8 7h8"] },
  { category: "toys", terms: /\b(toy|toys|game|games|puzzle|lego|doll|stuffed animal|plush)\b/i, paths: ["M8 8h8a4 4 0 0 1 4 4v5a2 2 0 0 1-3 1l-3-2h-2l-3 2a2 2 0 0 1-3-1v-5a4 4 0 0 1 4-4Z", "M8 12v4m-2-2h4m5-1h.01m2 2h.01"] },
];

function createItemCategoryIcon(itemName) {
  const name = String(itemName || "");
  const match = itemCategoryIcons.find((entry) => entry.terms.test(name));
  const category = match?.category || "package";
  const paths = match?.paths || [
    "M12 3 20 7.5v9L12 21l-8-4.5v-9L12 3Z",
    "m4.5 7.8 7.5 4.3 7.5-4.3M12 12.1V21",
    "m8 5.3 8 4.5",
  ];
  const icon = createText("span", "item-category-icon");
  icon.dataset.category = category;
  icon.setAttribute("role", "img");
  icon.setAttribute("aria-label", category === "package" ? "Item category: other" : "Item category: " + category);
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("fill", "none");
  svg.setAttribute("stroke", "currentColor");
  svg.setAttribute("stroke-width", "1.7");
  svg.setAttribute("stroke-linecap", "round");
  svg.setAttribute("stroke-linejoin", "round");
  svg.setAttribute("aria-hidden", "true");
  for (const d of paths) {
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", d);
    svg.append(path);
  }
  icon.append(svg);
  return icon;
}

function createRetailerIcon(retailer) {
  const icon = createText("span", "retailer-icon");
  const initials = createText("span", "retailer-fallback", retailerInitials(retailer));
  const config = retailerIcons[normalizeRetailerName(retailer)];
  if (!config) {
    icon.append(initials);
    return icon;
  }

  const logo = document.createElement("img");
  logo.className = "retailer-logo";
  logo.src = `https://cdn.simpleicons.org/${config[0]}/${config[1]}`;
  logo.alt = "";
  logo.loading = "lazy";
  logo.decoding = "async";
  logo.addEventListener("error", () => {
    logo.remove();
    icon.append(initials);
  }, { once: true });
  icon.append(logo);
  return icon;
}

let returns = [];
let currentUser = null;
let editingReturnId = null;
let pendingImportDraft = null;

let authMode = "login";
let activeStatus = "TO_RETURN";

const statusRoute = {
  TO_RETURN: "/returns",
  REFUND_PENDING: "/returns/pending",
  COMPLETED: "/returns/completed",
};

function statusFromPath(pathname) {
  const path = pathname.replace(/\/+$/, "") || "/";
  if (path === "/returns/pending") return "REFUND_PENDING";
  if (path === "/returns/completed") return "COMPLETED";
  return "TO_RETURN";
}

function syncStatusRoute(status, { replace = false } = {}) {
  const nextPath = statusRoute[status] || statusRoute.TO_RETURN;
  if (window.location.pathname === nextPath) return;
  window.history[replace ? "replaceState" : "pushState"]({ returnStatus: status }, "", nextPath);
}

function applyStatusFromRoute() {
  activeStatus = statusFromPath(window.location.pathname);
  document.querySelectorAll("[data-status-tab]").forEach((tab) => {
    tab.classList.toggle("active", tab.dataset.statusTab === activeStatus);
  });
  render();
}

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
  try {
    const workspaceId = localStorage.getItem("returnjar-workspace-id");
    if (workspaceId) headers.set("X-Workspace-Id", workspaceId);
  } catch { /* Private browsing may disable local storage; backend safely falls back to Personal. */ }
  try {
    const token = sessionStorage.getItem("returnjar-access-token");
    if (token) headers.set("Authorization", "Bearer " + token);
  } catch { /* A disabled session store means the user must sign in again. */ }
  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      ...options,
      method,
      headers,
      credentials: "omit",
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
    if (response.status === 403 && path === "/api/account/me") {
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
    handoffDate: record.handoffDate || record.handedOffAt || "",
    refundDate: record.refundReceivedAt || "",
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

function milestone(label, value, state) {
  const item = createText("div", `milestone ${state}`, "");
  item.append(
    createText("span", "milestone-dot", state === "done" ? "✓" : ""),
    createText("span", "milestone-copy", ""),
  );
  item.querySelector(".milestone-copy").append(
    createText("span", "milestone-label", label),
    createText("strong", "", value),
  );
  return item;
}

function createReturnCard(item) {
  const card = createText("article", "return-card");
  if (item.status === "COMPLETED") card.classList.add("completed");
  const remaining = daysUntil(item.deadline);
  if (item.status === "TO_RETURN" && remaining !== null && remaining <= 7) card.classList.add("urgent");

  const main = createText("div", "return-main");
  const content = document.createElement("div");
  const retailerName = String(item.retailer || "Retailer");
  const productRow = createText("div", "product-row");
  const productInfo = createText("div", "product-info");
  const retailerLine = createText("div", "retailer-line");
  retailerLine.append(createRetailerIcon(retailerName), createText("span", "retailer-name", retailerName));
  productInfo.append(retailerLine, createText("h3", "return-title", item.item || "Return item"));
  productRow.append(createItemCategoryIcon(item.item), productInfo);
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
    createText("span", "", item.deadline ? `Return deadline · ${formatDate(item.deadline)}` : "Return deadline not recorded"),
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
  const sentState = item.status === "TO_RETURN" ? "current" : "done";
  const deadlineState = item.deadline ? (item.status === "TO_RETURN" ? "upcoming" : "done") : "missing";
  const refundState = item.status === "COMPLETED" ? "done" : item.status === "REFUND_PENDING" ? "current" : "upcoming";
  timeline.append(
    milestone("Sent", item.handoffDate ? formatDate(item.handoffDate) : (item.status === "TO_RETURN" ? "Not sent yet" : "Date not recorded"), sentState),
    milestone("Return deadline", item.deadline ? formatDate(item.deadline) : "Date not recorded", deadlineState),
    milestone("Refund received", item.refundDate ? formatDate(item.refundDate) : (item.status === "COMPLETED" ? "Date not recorded" : "Not received yet"), refundState),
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

function renderPolicyGuidance(retailer, target) {
  const container = typeof target === "string" ? element(target) : target;
  if (!container) return;
  container.replaceChildren();
  const name = (retailer || "").trim();
  if (!name || name === "Other") {
    container.hidden = true;
    return;
  }
  container.hidden = false;
  const heading = createText("strong", "policy-guidance-heading", name + " return policy");
  const source = [...document.querySelectorAll("#return-policies .policy-card")]
    .find((card) => (card.dataset.policyRetailer || "").toLowerCase() === name.toLowerCase());
  const summary = document.createElement("div");
  summary.className = "policy-guidance-content";
  if (source) {
    const copy = source.cloneNode(true);
    copy.hidden = false;
    copy.classList.remove("policy-card");
    copy.classList.add("policy-guidance-card");
    summary.append(copy);
  } else {
    summary.append(createText("p", "", "A verified policy summary is not available for this retailer yet. Check the retailer’s official return policy for eligibility, timing, and exceptions."));
  }
  const disclaimer = createText("p", "policy-guidance-note", "General guidance only. Use the return deadline shown for your specific order when available.");
  container.append(heading, summary, disclaimer);
}

function ensurePolicyGuidanceContainers() {
  const retailerLabel = element("#return-retailer")?.closest("label");
  if (retailerLabel && !element("#form-policy-guidance")) {
    const panel = document.createElement("section");
    panel.id = "form-policy-guidance";
    panel.className = "policy-guidance";
    panel.hidden = true;
    panel.setAttribute("aria-live", "polite");
    retailerLabel.insertAdjacentElement("afterend", panel);
  }
  const details = element("#return-details-dialog");
  if (details && !element("#detail-policy-guidance")) {
    const panel = document.createElement("section");
    panel.id = "detail-policy-guidance";
    panel.className = "policy-guidance policy-guidance-details";
    panel.hidden = true;
    panel.setAttribute("aria-live", "polite");
    const edit = details.querySelector("[data-edit-return]");
    if (edit) edit.insertAdjacentElement("beforebegin", panel);
    else details.append(panel);
  }
}

function openReturnDetails(item) {
  ensurePolicyGuidanceContainers();
  renderPolicyGuidance(item.retailer, "#detail-policy-guidance");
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

function renderSmartReminders() {
  const panel = element("#smart-reminders");
  const list = element("#smart-reminders-list");
  if (!panel || !list) return;
  list.replaceChildren();
  if (!returns.length) {
    panel.hidden = true;
    return;
  }

  // Only use dates saved on the return. Never infer a retailer policy or invent a deadline.
  const attention = returns
    .filter((item) => item.status === "TO_RETURN" && item.deadline)
    .map((item) => ({ item, remaining: daysUntil(item.deadline) }))
    .filter(({ remaining }) => remaining <= 14)
    .sort((a, b) => a.remaining - b.remaining);
  panel.hidden = false;
  const count = element("#smart-reminders-count");
  const intro = element("#smart-reminders-intro");
  if (!attention.length) {
    count.textContent = "All clear";
    intro.textContent = "No return deadlines in the next 14 days. Keep your order details up to date and you’re all set.";
    list.append(createText("p", "smart-reminders-clear", "You’re all caught up."));
    return;
  }

  count.textContent = `${attention.length} need attention`;
  intro.textContent = "Returns due soon are shown first. Open an item to review its details and next step.";
  attention.slice(0, 3).forEach(({ item, remaining }) => {
    const row = createText("article", "smart-reminder");
    const copy = createText("div", "smart-reminder-copy");
    copy.append(
      createText("strong", "smart-reminder-item", item.item || "Return item"),
      createText("span", "smart-reminder-retailer", item.retailer || "Retailer"),
      createText("span", "smart-reminder-deadline", remaining < 0
        ? `Overdue by ${Math.abs(remaining)} day${remaining === -1 ? "" : "s"} · deadline ${formatDate(item.deadline)}`
        : remaining === 0 ? `Due today · ${formatDate(item.deadline)}`
          : `Due in ${remaining} day${remaining === 1 ? "" : "s"} · ${formatDate(item.deadline)}`)
    );
    const action = createText("button", "smart-reminder-action", "View return");
    action.type = "button";
    action.addEventListener("click", () => openReturnDetails(item));
    row.append(copy, action);
    list.append(row);
  });
  if (attention.length > 3) {
    list.append(createText("p", "smart-reminders-more", `+${attention.length - 3} more returns need attention. See them in Your orders below.`));
  }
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
  renderSmartReminders();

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

function updateSignupAccountTypeFields() {
  const selected = document.querySelector('input[name="accountType"]:checked')?.value || "PERSONAL";
  const wrapper = element("#signup-business-name-wrap");
  const input = element("#signup-business-name");
  const businessSelected = selected === "BUSINESS";
  if (wrapper) wrapper.hidden = !businessSelected;
  if (input) {
    input.required = businessSelected && authMode === "register";
    if (!businessSelected) input.value = "";
  }
}

function setAuthMode(mode) {
  authMode = mode;
  const accountTypeFields = element("#account-type-fields");
  if (accountTypeFields) accountTypeFields.hidden = mode !== "register";
  updateSignupAccountTypeFields();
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

document.querySelectorAll('input[name="accountType"]').forEach((input) => {
  input.addEventListener("change", updateSignupAccountTypeFields);
});

function openAuthDialog() {
  const requestedMode = new URLSearchParams(window.location.search).get("mode");
  setAuthMode(requestedMode === "register" ? "register" : "login");
  const dialog = element("#account-dialog");
  if (!dialog.open) dialog.showModal();
}

function setSignedIn(account) {
  currentUser = account;
  window.returnjarWorkspaceUI?.initialize();
  if (!window.location.pathname.startsWith("/returns")) {
    syncStatusRoute("TO_RETURN", { replace: true });
  }
  activeStatus = statusFromPath(window.location.pathname);
  const brandLink = element(".site-header .brand");
  if (brandLink) brandLink.href = "/";
  element(".site-header").hidden = false;
  element("#dashboard").hidden = false;
  const inboxAddress = account.inboxAddress || "";
  const forwardingAddress = element("#forwarding-address");
  const copyForwardingAddress = element("#copy-forwarding-address");
  const forwardingStatus = element("#forwarding-status");
  if (forwardingAddress) forwardingAddress.textContent = inboxAddress ? "Ready to copy when you need it." : "Your private forwarding address is being set up.";
  if (copyForwardingAddress) copyForwardingAddress.disabled = !inboxAddress;
  if (forwardingStatus) forwardingStatus.textContent = inboxAddress
    ? "Forward order confirmations and return or refund updates here. Emails are added to your account automatically."
    : "Your private forwarding address is not available yet. You can still add items manually.";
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
  await loadEmailActivity();
}

async function loadEmailActivity() {
  const panel = element("#email-activity");
  if (!panel || !currentUser) return;
  try {
    const imports = await apiRequest("/api/imports");
    const messages = (imports || []).filter((entry) => entry.source === "FORWARDED")
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    panel.replaceChildren();
    if (!messages.length) {
      panel.append(createText("p", "empty-state", "No forwarded emails yet. Forward a retailer order, return, or refund email to your private ReturnJar address."));
      return;
    }

    const platforms = [...new Set(messages.flatMap((entry) =>
      (entry.items || []).map((item) => String(item.retailer || "Unknown retailer").trim()).filter(Boolean)
    ))].sort((a, b) => a.localeCompare(b));
    const toolbar = document.createElement("div");
    toolbar.className = "email-activity-toolbar";
    const filterLabel = document.createElement("label");
    filterLabel.className = "email-activity-filter";
    filterLabel.htmlFor = "email-platform-filter";
    filterLabel.append(createText("span", "", "Platform"));
    const filter = document.createElement("select");
    filter.id = "email-platform-filter";
    filter.setAttribute("aria-label", "Filter email imports by platform");
    filter.add(new Option("All platforms", "all"));
    platforms.forEach((platform) => filter.add(new Option(platform, platform)));
    filterLabel.append(filter);
    const count = createText("span", "email-activity-count", "");
    count.setAttribute("aria-live", "polite");
    toolbar.append(filterLabel, count);
    const list = document.createElement("div");
    list.className = "email-activity-results";
    panel.append(toolbar, list);

    function renderFilteredMessages() {
      const selectedPlatform = filter.value;
      const visibleMessages = messages.filter((entry) => selectedPlatform === "all"
        || (entry.items || []).some((item) => String(item.retailer || "Unknown retailer").trim() === selectedPlatform));
      list.replaceChildren();
      count.textContent = selectedPlatform === "all"
        ? `${visibleMessages.length} ${visibleMessages.length === 1 ? "email" : "emails"}`
        : `${visibleMessages.length} matching ${visibleMessages.length === 1 ? "email" : "emails"}`;
      if (!visibleMessages.length) {
        list.append(createText("p", "empty-state email-activity-empty", "No email imports found for this platform."));
        return;
      }
      visibleMessages.forEach((entry) => {
        const row = document.createElement("article");
        row.className = "email-activity-card";
        const heading = document.createElement("div");
        heading.className = "email-activity-card-heading";
        const title = createText("strong", "", entry.items?.[0]?.itemName || entry.items?.[0]?.retailer || "Forwarded email");
        const status = String(entry.status || "RECEIVED").toUpperCase();
        const label = status === "APPROVED" ? "Imported" : status === "PARTIAL" ? "Needs details" : status === "REJECTED" ? "Couldn't process" : "Received";
        const badge = createText("span", "email-activity-status", label);
        heading.append(title, badge);
        row.append(heading);
        row.append(createText("p", "helper-copy", new Date(entry.createdAt).toLocaleString()));
        (entry.items || []).forEach((item) => {
          const details = [item.retailer, item.itemName, item.orderReference].filter(Boolean).join(" · ");
          if (details) row.append(createText("p", "email-activity-detail", details));
          if (item.reviewState === "REVIEW") {
            const action = createText("button", "secondary-button", "Add missing details");
            action.type = "button";
            action.addEventListener("click", () => {
              pendingImportDraft = { importId: entry.id, itemId: item.id, expectedVersion: item.version };
              const form = element("#return-form");
              form.reset();
              const retailer = form.elements.retailer;
              if (item.retailer && ![...retailer.options].some((option) => option.value === item.retailer)) {
                retailer.add(new Option(item.retailer, item.retailer));
              }
              retailer.value = item.retailer === "Unknown retailer" ? "" : (item.retailer || "");
              form.elements.namedItem("item").value = item.itemName || "";
              form.elements.orderReference.value = item.orderReference || "";
              form.elements.deadline.value = item.returnDeadline || "";
              form.elements.value.value = item.refundAmount == null ? "" : String(item.refundAmount);
              element("#add-title").textContent = "Complete forwarded email";
              form.querySelector('button[type="submit"]').textContent = "Save and add return";
              setEntryTab("manual");
              updateCustomRetailerField();
              element("#add-dialog").showModal();
            });
            row.append(action);
          } else if (item.reviewState === "APPROVED" && item.returnId) {
            const action = createText("button", "text-link", "View return");
            action.type = "button";
            action.addEventListener("click", () => {
              const found = returns.find((item) => String(item.id) === String(item.returnId));
              if (found) {
                activeStatus = found.status;
                document.querySelectorAll("[data-status-tab]").forEach((tab) => tab.classList.toggle("active", tab.dataset.statusTab === activeStatus));
                render();
                element("#returns").scrollIntoView({ behavior: "smooth", block: "start" });
              }
            });
            row.append(action);
          }
        });
        list.append(row);
  
      });
    }
    filter.addEventListener("change", renderFilteredMessages);
    renderFilteredMessages();
  } catch (error) {
    panel.replaceChildren(createText("p", "empty-state", error.message || "Email activity is temporarily unavailable."));
  }
}

async function restoreSession() {
  const isPasswordReset = new URLSearchParams(window.location.search).has("resetToken");
  try {
    const account = await apiRequest("/api/account/me");
    let businessWorkspaceSetupError = "";
    if (authMode === "register" && signupAccountType === "BUSINESS") {
      try {
        const workspace = await apiRequest("/api/workspaces", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name: signupBusinessName }),
        });
        if (!workspace?.id) throw new Error("Business workspace creation could not be confirmed.");
        localStorage.setItem("returnjar-workspace-id", workspace.id);
      } catch (error) {
        businessWorkspaceSetupError = error.message || "Business workspace setup is temporarily unavailable.";
      }
    }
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
  ensurePolicyGuidanceContainers();
  renderPolicyGuidance(retailer, "#form-policy-guidance");
  const note = element("#selected-policy-note");
  const cards = [...document.querySelectorAll("#return-policies .policy-card")];
  const matchingCard = cards.find((card) => (card.dataset.policyRetailer || "").toLowerCase() === retailer.toLowerCase());
  cards.forEach((card) => { card.hidden = Boolean(retailer) && card !== matchingCard; });
  if (note) note.textContent = matchingCard
    ? `You selected ${retailer}. This is general information; confirm the exact return-by date and exceptions in your order.`
    : retailer
      ? `No verified policy summary is available here for ${retailer}. Please check the retailer’s official website for the latest details.`
      : "Choose a platform to see its return guidance.";
});
document.querySelectorAll("[data-status-tab]").forEach((tab) => {
  tab.addEventListener("click", () => {
    activeStatus = tab.dataset.statusTab;
    document.querySelectorAll("[data-status-tab]").forEach((item) => item.classList.toggle("active", item === tab));
    syncStatusRoute(activeStatus);
    render();
  });
});

function setEntryTab(value) {
  document.querySelectorAll("[data-entry-tab]").forEach((button) => {
    const selected = button.dataset.entryTab === value;
    button.classList.toggle("active", selected);
    button.setAttribute("aria-selected", String(selected));
  });
  element("#manual-entry-panel").hidden = value !== "manual";
  element("#forward-entry-panel").hidden = value !== "forward";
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
  element("#add-dialog").close();
});
const returnRetailer = element("#return-retailer");
populateRetailers();
updateCustomRetailerField();
ensurePolicyGuidanceContainers();
renderPolicyGuidance(element("#return-retailer")?.value, "#form-policy-guidance");
element("#return-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const data = new FormData(form);
    if (pendingImportDraft) {
      const rawValue = String(data.get("value") || "").trim();
      await apiRequest("/api/imports/" + encodeURIComponent(pendingImportDraft.importId) + "/items/" + encodeURIComponent(pendingImportDraft.itemId) + "/approve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          retailer: resolveRetailer(data),
          itemName: String(data.get("item") || "").trim() || null,
          orderReference: String(data.get("orderReference") || "").trim() || null,
          purchasedAt: data.get("purchasedAt") || null,
          returnDeadline: data.get("deadline") || null,
          reason: String(data.get("reason") || "").trim() || null,
          refundAmount: rawValue ? Number(rawValue) : null,
          currency: "USD",
          expectedVersion: pendingImportDraft.expectedVersion,
        }),
      });
      pendingImportDraft = null;
      await loadReturns();
      setMessage("Forwarded email completed and added to your returns.");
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
      editingReturnId = null;
    pendingImportDraft = null;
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
  const signupAccountType = authMode === "register"
    ? (document.querySelector('input[name="accountType"]:checked')?.value || "PERSONAL")
    : "PERSONAL";
  const signupBusinessName = String(element("#signup-business-name")?.value || "").trim();
  if (authMode === "register" && signupAccountType === "BUSINESS" && !signupBusinessName) {
    showAuthError("Enter your business or store name.");
    element("#signup-business-name").focus();
    return;
  }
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
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    if (!session?.accessToken) throw new Error("Sign-in could not be confirmed. Please try again.");
    try { sessionStorage.setItem("returnjar-access-token", session.accessToken); }
    catch { throw new Error("Your browser could not save the secure sign-in session. Enable session storage and try again."); }
    const account = await apiRequest("/api/account/me");
    setSignedIn(account);
    await loadReturns();
    if (authMode === "register") {
      setMessage(businessWorkspaceSetupError
        ? "Your account is ready, but the Business workspace could not be created. You can create it from the dashboard. " + businessWorkspaceSetupError
        : "Account created.");
    }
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

element("#email-activity-tab")?.addEventListener("click", async () => {
  const panel = element("#email-activity");
  const open = panel.hidden;
  panel.hidden = !open;
  element("#email-activity-tab").setAttribute("aria-expanded", String(open));
  if (open) await loadEmailActivity();
});

window.addEventListener("popstate", () => {
  if (currentUser && window.location.pathname.startsWith("/returns")) applyStatusFromRoute();
});

element("#sign-out").addEventListener("click", () => {
  try { sessionStorage.removeItem("returnjar-access-token"); } catch { /* Session storage may be disabled. */ }
  try { localStorage.removeItem("returnjar-workspace-id"); } catch { /* Personal remains the backend fallback. */ }
  currentUser = null;
  window.history.replaceState({}, "", "/app/");
  const brandLink = element(".site-header .brand");
  if (brandLink) brandLink.href = "/";
  element(".site-header").hidden = true;
  element("#dashboard").hidden = true;
  returns = [];
  element("#account-menu").open = false;
  element("#account-menu").hidden = true;
  element("#account-button").hidden = false;
  render();
  openAuthDialog();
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
    const status = element("#forwarding-status");
    if (status) status.textContent = "Copy is unavailable in this browser. Please try another browser or device.";
  }
});
function initializePolicyRetailerPicker() {
  const search = element("#policy-retailer-search");
  const select = element("#policy-retailer-select");
  const empty = element("#policy-retailer-empty");
  const selectedContent = element("#policy-selected-content");
  const note = element("#selected-policy-note");
  if (!select || !search || !selectedContent || !note) return;

  const retailers = popularRetailers.slice(0, 50);
  let selectedRetailer = "";

  function chooseRetailer(name) {
    selectedRetailer = name;
    const cards = [...selectedContent.querySelectorAll(".policy-card[data-policy-retailer]")];
    const matchingCard = cards.find((card) =>
      (card.dataset.policyRetailer || "").toLowerCase() === name.toLowerCase()
    );
    const generic = element("#policy-generic-guidance");
    cards.forEach((card) => { card.hidden = card !== matchingCard; });
    if (generic) {
      generic.hidden = Boolean(matchingCard);
      if (!matchingCard) element("#policy-generic-retailer").textContent = name + " return policy";
    }
    selectedContent.hidden = false;
    note.textContent = name + " selected. Review the guidance below and confirm the exact deadline in your order.";
  }

  function renderOptions() {
    const query = search.value.trim().toLowerCase();
    const matches = retailers.filter((name) => name.toLowerCase().includes(query));
    const previousValue = selectedRetailer;
    select.replaceChildren();
    const placeholder = document.createElement("option");
    placeholder.value = "";
    placeholder.textContent = matches.length ? "Choose a retailer" : "No matching retailers";
    select.append(placeholder);
    matches.forEach((name) => {
      const option = document.createElement("option");
      option.value = name;
      option.textContent = name;
      select.append(option);
    });
    select.disabled = matches.length === 0;
    if (matches.includes(previousValue)) select.value = previousValue;
    else if (previousValue) {
      selectedRetailer = "";
      selectedContent.hidden = true;
      note.textContent = "Select a retailer to view its return guidance.";
    }
    if (empty) empty.hidden = matches.length > 0;
  }

  search.addEventListener("input", renderOptions);
  select.addEventListener("change", () => {
    if (select.value) chooseRetailer(select.value);
  });
  renderOptions();
}
populateRetailers();
initializePolicyRetailerPicker();
render();
restoreSession();
