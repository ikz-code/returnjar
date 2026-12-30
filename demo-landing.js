const today = new Date();
today.setHours(0, 0, 0, 0);

const dateOffset = (days) => {
  const date = new Date(today);
  date.setDate(date.getDate() + days);
  return date.toISOString().slice(0, 10);
};

const sampleOrders = [
  { id: 1, product: "Air Max running shoes", store: "Nike", platform: "Nike", orderId: "NK-48291", price: 89.99, purchased: dateOffset(-18), days: 12, icon: "👟" },
  { id: 2, product: "AirPods Pro", store: "Apple", platform: "Apple", orderId: "AP-19384", price: 199, purchased: dateOffset(-9), days: 21, icon: "🎧" },
  { id: 3, product: "Classic denim jacket", store: "Target", platform: "Target", orderId: "TG-73105", price: 65.5, purchased: dateOffset(-27), days: 3, icon: "🧥" },
  { id: 4, product: "12-cup coffee maker", store: "Walmart", platform: "Walmart", orderId: "WM-52017", price: 119, purchased: dateOffset(-42), days: -12, icon: "☕" },
  { id: 5, product: "Everyday carry backpack", store: "Amazon", platform: "Amazon", orderId: "AM-90642", price: 74.95, purchased: dateOffset(-5), days: 25, icon: "🎒" },
  { id: 6, product: "Adjustable desk lamp", store: "Best Buy", platform: "Best Buy", orderId: "BB-31478", price: 42.99, purchased: dateOffset(-31), days: -1, icon: "💡" }
];

const money = (amount) => new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD"
}).format(amount);

const dateText = (value) => new Date(value + "T12:00:00").toLocaleDateString("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric"
});

const statusFor = (order) => {
  if (order.days < 0) return { text: "Window ended", className: "expired" };
  if (order.days <= 7) return {
    text: order.days === 0 ? "Due today" : order.days + " days left",
    className: "soon"
  };
  return { text: "Return window open", className: "open" };
};

let orders = [...sampleOrders];
try {
  const savedOrders = JSON.parse(localStorage.getItem("returnjar-demo-orders") || "null");
  if (Array.isArray(savedOrders)) orders = savedOrders;
} catch {
  // Ignore invalid browser demo data and use the sample orders.
}

const element = (selector) => document.querySelector(selector);

function renderOrders() {
  const query = element("#search").value.trim().toLowerCase();
  const statusFilter = element("#filter").value;
  const platformFilter = element("#platform-filter").value;
  const visibleOrders = orders.filter((order) => {
    const searchableText = [order.product, order.store, order.orderId || ""].join(" ").toLowerCase();
    const matchesQuery = searchableText.includes(query);
    const matchesPlatform = platformFilter === "all" || (order.platform || order.store) === platformFilter;
    const matchesStatus = statusFilter === "all"
      || (statusFilter === "open" ? order.days >= 0 : order.days < 0);
    return matchesQuery && matchesPlatform && matchesStatus;
  });

  element("#total").textContent = orders.length;
  element("#pending").textContent = orders.filter((order) => order.days >= 0).length;
  element("#urgent").textContent = orders.filter((order) => order.days >= 0 && order.days <= 7).length;

  const orderList = element("#orders");
  orderList.replaceChildren();

  if (visibleOrders.length === 0) {
    const emptyState = document.createElement("div");
    emptyState.className = "empty";
    emptyState.textContent = "No matching orders. Try another search or add an order.";
    orderList.append(emptyState);
    return;
  }

  visibleOrders.forEach((order) => {
    const status = statusFor(order);
    const card = document.createElement("article");
    card.className = "order";
    card.setAttribute("role", "button");
    card.setAttribute("aria-label", "View " + order.product);
    card.tabIndex = 0;

    const icon = document.createElement("div");
    icon.className = "product-icon";
    icon.textContent = order.icon || "📦";

    const main = document.createElement("div");
    main.className = "order-main";

    const title = document.createElement("div");
    title.className = "order-title";
    title.textContent = order.product;

    const meta = document.createElement("div");
    meta.className = "order-meta";
    meta.textContent = order.store + " · " + dateText(order.purchased);
    main.append(title, meta);

    const side = document.createElement("div");
    side.className = "order-side";

    const price = document.createElement("div");
    price.className = "price";
    price.textContent = money(order.price);

    const badge = document.createElement("span");
    badge.className = "status " + status.className;
    badge.textContent = status.text;
    side.append(price, badge);

    card.append(icon, main, side);
    card.addEventListener("click", () => showOrderDetails(order));
    card.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        showOrderDetails(order);
      }
    });
    orderList.append(card);
  });
}

function showOrderDetails(order) {
  const status = statusFor(order);
  element("#detail-title").textContent = order.product;
  element("#detail-store").textContent = order.store + (order.orderId ? " · " + order.orderId : "");
  const rows = element("#detail-rows");
  rows.replaceChildren();
  const details = [
    ["Price", money(order.price)],
    ["Purchased", dateText(order.purchased)],
    ["Return status", status.text]
  ];
  details.forEach(([label, value]) => {
    const row = document.createElement("div");
    row.className = "detail-row";
    row.innerHTML = "<span>" + label + "</span><strong>" + value + "</strong>";
    rows.append(row);
  });
  element("#details").showModal();
}

element("#search").addEventListener("input", renderOrders);
element("#filter").addEventListener("change", renderOrders);
element("#platform-filter").addEventListener("change", renderOrders);
element("#close-details").addEventListener("click", () => element("#details").close());
element("#add").addEventListener("click", () => element("#add-dialog").showModal());
element("#cancel-add").addEventListener("click", () => element("#add-dialog").close());

element("#add-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const purchased = element("#purchased").value;
  const days = Math.max(0, 30 - Math.floor((today - new Date(purchased + "T00:00:00")) / 86400000));
  const platform = element("#store").value;
  const id = Date.now();

  orders.unshift({
    id,
    product: element("#product").value.trim(),
    store: platform,
    platform,
    orderId: "DEMO-" + String(id).slice(-6),
    price: Number(element("#amount").value),
    purchased,
    days,
    icon: "📦"
  });

  try {
    localStorage.setItem("returnjar-demo-orders", JSON.stringify(orders));
  } catch {
    // The order remains visible for this page session if storage is unavailable.
  }

  event.target.reset();
  element("#add-dialog").close();
  renderOrders();
});

renderOrders();

(async function syncSignedInHome() {
  const actions = document.getElementById("guest-actions");
  if (!actions) return;
  try {
    const response = await fetch("https://api.returnjar.com/api/auth/me", {
      method: "GET",
      credentials: "include",
      headers: { "Accept": "application/json" }
    });
    if (!response.ok) return;
    const account = await response.json();
    if (!account || !account.email) return;
    actions.replaceChildren();
    const openReturns = document.createElement("a");
    openReturns.className = "guest-signin";
    openReturns.href = "/returns";
    openReturns.textContent = "Open returns";
    actions.append(openReturns);
  } catch {
    // Keep the guest sign-in and registration links if session lookup is unavailable.
  }
})();
