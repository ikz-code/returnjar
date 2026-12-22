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

const popularRetailers = ["Amazon", "Walmart", "eBay", "Target"];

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

const sampleReturns = [
  {
    id: 1,
    retailer: "Amazon",
    item: "Wireless headphones",
    orderReference: "A-20481",
    status: "TO_RETURN",
    deadline: dateOffset(2),
    value: 79.99,
    handoffDate: "",
    refundDate: "",
  },
  {
    id: 2,
    retailer: "Walmart",
    item: "Coffee maker",
    orderReference: "W-58103",
    status: "REFUND_PENDING",
    deadline: dateOffset(5),
    value: 49.98,
    handoffDate: dateOffset(-2),
    refundDate: "",
  },
  {
    id: 3,
    retailer: "eBay",
    item: "Running shoes",
    orderReference: "E-73019",
    status: "TO_RETURN",
    deadline: dateOffset(8),
    value: 64.50,
    handoffDate: "",
    refundDate: "",
  },
  {
    id: 4,
    retailer: "Target",
    item: "Kitchen organizer",
    orderReference: "T-48012",
    status: "COMPLETED",
    deadline: dateOffset(-11),
    value: 34.99,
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
  productInfo.append(retailerLine, createText("h3", "return-title", item.item));
  productRow.append(productImage, productInfo);
  content.append(productRow);
  const meta = createText("div", "return-meta");
  const statusClass = item.status === "REFUND_PENDING" ? "pending" : item.status.toLowerCase();
  meta.append(createBadge(statusLabels[item.status], statusClass));
  if (item.status === "REFUND_PENDING" || item.status === "COMPLETED") {
    meta.append(createBadge("Demo update", "sample-update"));
  }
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

function setupRetailerSelect(selectSelector, selectedRetailer = "") {
  const select = element(selectSelector);
  [...popularRetailers].sort((a, b) => a.localeCompare(b)).forEach((retailer) => {
    select.add(new Option(retailer, retailer));
  });
  if (selectedRetailer) select.value = selectedRetailer;
  return select;
}

function setRetailerValue(select, retailer) {
  if (![...select.options].some((option) => option.value === retailer)) {
    select.add(new Option(retailer, retailer));
  }
  select.value = retailer;
}

function retailerFromForm(data) {
  return data.get("retailer");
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

document.querySelectorAll("[data-open-info]").forEach((button) => {
  button.addEventListener("click", () => {
    const dialog = document.getElementById(button.dataset.openInfo);
    if (dialog instanceof HTMLDialogElement) dialog.showModal();
  });
});
document.querySelectorAll("dialog.info-section, dialog.policy-section").forEach((dialog) => {
  dialog.querySelector("[data-close-info]")?.addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
});

element("#retailer-filter").addEventListener("change", render);
element("#sort-order").addEventListener("change", render);
element("#add-return").addEventListener("click", () => {
  editingId = null;
  element("#add-title").textContent = "Add a return";
  element("#return-form").reset();
  element("#add-dialog").showModal();
});
element("#close-dialog").addEventListener("click", () => element("#add-dialog").close());
const returnRetailer = setupRetailerSelect("#return-retailer");
const emailRetailer = setupRetailerSelect("#email-retailer", "Amazon");

function updateEmailPreview() {
  const sample = sampleReturns.find((item) => item.retailer === emailRetailer.value);
  const previewForm = element("#email-form");

  if (!sample) {
    element("#email-preview-retailer").textContent = "Select a platform";
    element("#email-preview-order").textContent = "Choose a retailer to see a matching sample order.";
    element("#email-preview-deadline").textContent = "No sample deadline selected.";
    previewForm.elements.deadline.value = "";
    return;
  }

  element("#email-preview-retailer").textContent = sample.retailer + " · Return confirmation";
  element("#email-preview-order").textContent = sample.item + " · Order " + sample.orderReference;
  element("#email-preview-deadline").textContent = "Return deadline: " + deadlineText(sample.deadline);
  previewForm.elements.deadline.value = sample.deadline;
}

emailRetailer.addEventListener("change", updateEmailPreview);
element("#review-email-link").addEventListener("click", updateEmailPreview);
updateEmailPreview();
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
  updateEmailPreview();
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
