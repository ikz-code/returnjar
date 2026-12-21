function dateOffset(days) {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  date.setDate(date.getDate() + days);
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
}

function getToday() {
  return dateOffset(0);
}

const popularRetailers = [
  "Academy Sports + Outdoors",
  "Adidas",
  "Amazon",
  "Apple",
  "AT&T",
  "AutoZone",
  "Bath & Body Works",
  "Best Buy",
  "BJ's Wholesale Club",
  "Chewy",
  "Costco",
  "Crate & Barrel",
  "CVS",
  "Dick's Sporting Goods",
  "DSW",
  "eBay",
  "Etsy",
  "GameStop",
  "Gap",
  "H&M",
  "Home Depot",
  "HomeGoods",
  "IKEA",
  "J.Crew",
  "Kohl's",
  "Kroger",
  "Lowe's",
  "Lululemon",
  "Macy's",
  "Marshalls",
  "New Balance",
  "Nike",
  "Nordstrom",
  "Old Navy",
  "Patagonia",
  "Petco",
  "PetSmart",
  "REI",
  "Ross",
  "Sam's Club",
  "Sephora",
  "Staples",
  "Target",
  "TJ Maxx",
  "Trader Joe's",
  "Ulta Beauty",
  "Verizon",
  "Walgreens",
  "Walmart",
  "Wayfair",
];

const sampleReturns = [
  {
    id: 1,
    retailer: "Patagonia",
    item: "Winter jacket",
    orderReference: "P-10482",
    status: "TO_RETURN",
    deadline: dateOffset(1),
    value: 129,
    handoffDate: "",
    refundDate: "",
  },
  {
    id: 2,
    retailer: "REI",
    item: "Hiking boots",
    orderReference: "R-20816",
    status: "REFUND_PENDING",
    deadline: dateOffset(7),
    value: 84,
    handoffDate: dateOffset(-2),
    refundDate: "",
  },
  {
    id: 3,
    retailer: "Target",
    item: "Kitchen organizer",
    orderReference: "T-48012",
    status: "COMPLETED",
    deadline: dateOffset(-11),
    value: 42,
    handoffDate: dateOffset(-8),
    refundDate: dateOffset(-3),
  },
];

let returns = [...sampleReturns];
let editingId = null;

const statusLabels = {
  TO_RETURN: "To return",
  REFUND_PENDING: "Refund pending",
  COMPLETED: "Completed",
};

const statusOrder = {
  TO_RETURN: 0,
  REFUND_PENDING: 1,
  COMPLETED: 2,
};

function element(selector) {
  return document.querySelector(selector);
}

function formatDate(value) {
  if (!value) return "Check deadline";
  const [year, month, day] = value.split("-").map(Number);
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(year, month - 1, day, 12));
}

function formatValue(value) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(value);
}

function daysUntil(value) {
  if (!value) return null;
  const [year, month, day] = value.split("-").map(Number);
  const [todayYear, todayMonth, todayDay] = getToday().split("-").map(Number);
  const date = Date.UTC(year, month - 1, day);
  const currentDate = Date.UTC(todayYear, todayMonth - 1, todayDay);
  return Math.round((date - currentDate) / 86400000);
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

function milestone(label, value, isCurrent) {
  const item = createText("div", `milestone${isCurrent ? " current" : ""}`, label);
  item.append(createText("strong", "", value));
  return item;
}

function nextAction(item) {
  if (item.status === "TO_RETURN") {
    return {
      title: item.deadline ? `Hand off by ${deadlineText(item.deadline).toLowerCase()}` : "Confirm return deadline",
      button: item.deadline ? "Mark as sent" : "Add deadline",
      action: item.deadline ? "advance" : "edit",
    };
  }
  if (item.status === "REFUND_PENDING") {
    return { title: "Waiting for your refund", button: "Mark refund received", action: "advance" };
  }
  return { title: "Refund received", button: "Completed", action: "" };
}

function createReturnCard(item) {
  const card = createText("article", "return-card");
  if (item.status === "COMPLETED") card.classList.add("completed");
  const remaining = daysUntil(item.deadline);
  if (item.status === "TO_RETURN" && remaining !== null && remaining <= 7) {
    card.classList.add("urgent");
  }

  const main = createText("div", "return-main");
  const content = document.createElement("div");
  const meta = createText("div", "return-meta");
  meta.append(createText("h3", "return-title", item.item));
  const statusClass = item.status === "REFUND_PENDING" ? "pending" : item.status.toLowerCase();
  meta.append(createBadge(statusLabels[item.status], statusClass));
  if (item.value > 100) meta.append(createBadge("High value", "high-value"));
  if (item.status === "TO_RETURN" && remaining !== null && remaining <= 7) {
    meta.append(createBadge(remaining < 0 ? "Overdue" : "Due soon", "urgent"));
  }

  const details = [
    item.retailer,
    item.orderReference,
    item.value > 0 ? formatValue(item.value) : "",
  ].filter(Boolean).join(" · ");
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
  actionButton.setAttribute("aria-label", `${action.button} for ${item.item}`);
  if (!action.action) actionButton.disabled = true;
  actionArea.append(actionButton);
  main.append(content, actionArea);

  const timeline = createText("div", "timeline");
  timeline.setAttribute("aria-label", `Timeline for ${item.item}`);
  timeline.append(
    milestone("Return deadline", item.deadline ? formatDate(item.deadline) : "Check deadline", item.status === "TO_RETURN"),
    milestone("Handed off", item.handoffDate ? formatDate(item.handoffDate) : "Not yet", item.status === "REFUND_PENDING"),
    milestone("Refund received", item.refundDate ? formatDate(item.refundDate) : "Not yet", item.status === "COMPLETED"),
  );
  card.append(main, timeline);
  return card;
}

function render() {
  const retailer = element("#retailer-filter").value;
  const sort = element("#sort-order").value;
  const visible = returns.filter((item) => retailer === "all" || item.retailer === retailer);

  visible.sort((a, b) => {
    if (sort === "value") return (b.value || 0) - (a.value || 0);
    if (sort === "retailer") return a.retailer.localeCompare(b.retailer);
    const stateDifference = statusOrder[a.status] - statusOrder[b.status];
    if (stateDifference) return stateDifference;
    return (daysUntil(a.deadline) ?? Number.MAX_SAFE_INTEGER)
      - (daysUntil(b.deadline) ?? Number.MAX_SAFE_INTEGER);
  });

  element("#to-return-count").textContent =
    returns.filter((item) => item.status === "TO_RETURN").length;
  element("#pending-count").textContent =
    returns.filter((item) => item.status === "REFUND_PENDING").length;
  element("#completed-count").textContent =
    returns.filter((item) => item.status === "COMPLETED").length;

  const list = element("#returns");
  list.replaceChildren();
  if (visible.length === 0) {
    list.append(createText("p", "empty-state", "No returns for this platform yet. Add one to try the demo."));
    return;
  }
  visible.forEach((item) => list.append(createReturnCard(item)));
}

function populateRetailers() {
  const filter = element("#retailer-filter");
  const selectedRetailer = filter.value;
  filter.replaceChildren(new Option("All platforms", "all"));
  [...new Set(returns.map((item) => item.retailer))]
    .sort((a, b) => a.localeCompare(b))
    .forEach((retailer) => filter.add(new Option(retailer, retailer)));
  filter.value = returns.some((item) => item.retailer === selectedRetailer) ? selectedRetailer : "all";
}

function setupRetailerSelect(selectSelector, customFieldSelector, selectedRetailer = "") {
  const select = element(selectSelector);
  const customField = element(customFieldSelector);
  const customInput = customField.querySelector("input");
  [...popularRetailers].sort((a, b) => a.localeCompare(b)).forEach((retailer) => {
    select.add(new Option(retailer, retailer));
  });
  select.add(new Option("Other", "Other"));
  select.value = selectedRetailer;

  const updateCustomField = () => {
    const isCustom = select.value === "Other";
    customField.hidden = !isCustom;
    customInput.required = isCustom;
  };
  select.addEventListener("change", updateCustomField);
  select.form.addEventListener("reset", () => requestAnimationFrame(updateCustomField));
  updateCustomField();

  return { select, customInput, updateCustomField };
}

function setRetailerValue(control, retailer) {
  if (popularRetailers.includes(retailer)) {
    control.select.value = retailer;
    control.customInput.value = "";
  } else {
    control.select.value = "Other";
    control.customInput.value = retailer;
  }
  control.updateCustomField();
}

function retailerFromForm(data) {
  return data.get("retailer") === "Other"
    ? data.get("customRetailer").trim()
    : data.get("retailer");
}

function addReturn(data) {
  const value = data.get("value").trim();
  returns.unshift({
    id: Date.now(),
    retailer: retailerFromForm(data),
    item: data.get("item").trim(),
    orderReference: "",
    status: "TO_RETURN",
    deadline: data.get("deadline") || "",
    value: value ? Number(value) : null,
    handoffDate: "",
    refundDate: "",
  });
  populateRetailers();
}

element("#retailer-filter").addEventListener("change", render);
element("#sort-order").addEventListener("change", render);
element("#add-return").addEventListener("click", () => {
  editingId = null;
  element("#add-title").textContent = "Add a return";
  element("#return-form").reset();
  element("#add-dialog").showModal();
});
element("#close-dialog").addEventListener("click", () => element("#add-dialog").close());
const returnRetailer = setupRetailerSelect("#return-retailer", "#return-custom-retailer-field");
const emailRetailer = setupRetailerSelect("#email-retailer", "#email-custom-retailer-field", "Patagonia");
element("#return-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const data = new FormData(form);
  if (editingId === null) {
    addReturn(data);
  } else {
    const item = returns.find((entry) => entry.id === editingId);
    item.retailer = retailerFromForm(data);
    item.item = data.get("item").trim();
    item.deadline = data.get("deadline") || "";
    const value = data.get("value").trim();
    item.value = value ? Number(value) : null;
    editingId = null;
    populateRetailers();
  }
  form.reset();
  element("#add-dialog").close();
  render();
});

element("#returns").addEventListener("click", (event) => {
  const button = event.target.closest("button[data-return-id]");
  if (!button) return;
  const item = returns.find((entry) => entry.id === Number(button.dataset.returnId));
  if (!item) return;

  if (button.dataset.action === "edit") {
    editingId = item.id;
    const form = element("#return-form");
    setRetailerValue(returnRetailer, item.retailer);
    form.elements.namedItem("item").value = item.item;
    form.elements.deadline.value = item.deadline;
    form.elements.value.value = item.value || "";
    element("#add-title").textContent = "Confirm return details";
    element("#add-dialog").showModal();
    return;
  }

  if (item.status === "TO_RETURN") {
    item.status = "REFUND_PENDING";
    item.handoffDate = getToday();
  } else if (item.status === "REFUND_PENDING") {
    item.status = "COMPLETED";
    item.refundDate = getToday();
  }
  render();
});

const emailDialog = element("#email-dialog");
element("#preview-email").addEventListener("click", () => {
  const form = element("#email-form");
  form.elements.deadline.value = dateOffset(1);
  emailDialog.showModal();
});
element("#close-email").addEventListener("click", () => emailDialog.close());
element("#cancel-email").addEventListener("click", () => emailDialog.close());
element("#email-form").addEventListener("submit", (event) => {
  event.preventDefault();
  addReturn(new FormData(event.currentTarget));
  event.currentTarget.reset();
  emailDialog.close();
  render();
});

populateRetailers();
render();
