const sampleReturns = [
  {
    id: 1,
    retailer: "Patagonia",
    item: "Winter jacket",
    status: "TO_RETURN",
    deadline: "2026-12-20",
    value: 129,
  },
  {
    id: 2,
    retailer: "REI",
    item: "Hiking boots",
    status: "REFUND_PENDING",
    deadline: "2026-12-28",
    value: 84,
  },
  {
    id: 3,
    retailer: "Target",
    item: "Kitchen organizer",
    status: "COMPLETED",
    deadline: "2026-12-10",
    value: 42,
  },
];

let returns = [...sampleReturns];

const statusLabels = {
  TO_RETURN: "To return",
  REFUND_PENDING: "Refund pending",
  COMPLETED: "Completed",
};

function formatDate(value) {
  if (!value) return "Check deadline";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
  }).format(new Date(`${value}T12:00:00`));
}

function formatValue(value) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(value);
}

function render() {
  const retailer = document.querySelector("#retailer-filter").value;
  const sort = document.querySelector("#sort-order").value;

  let visible = retailer === "all"
    ? [...returns]
    : returns.filter((item) => item.retailer === retailer);

  visible.sort((a, b) => {
    if (sort === "value") return b.value - a.value;
    if (sort === "retailer") return a.retailer.localeCompare(b.retailer);
    return (a.deadline || "9999").localeCompare(b.deadline || "9999");
  });

  document.querySelector("#to-return-count").textContent =
    returns.filter((item) => item.status === "TO_RETURN").length;
  document.querySelector("#pending-count").textContent =
    returns.filter((item) => item.status === "REFUND_PENDING").length;
  document.querySelector("#completed-count").textContent =
    returns.filter((item) => item.status === "COMPLETED").length;

  document.querySelector("#returns").innerHTML = visible.map((item) => {
    const urgent = item.status === "TO_RETURN" && item.deadline === "2026-12-20";
    return `
      <article class="return-card ${urgent ? "urgent" : ""} ${item.status === "COMPLETED" ? "completed" : ""}">
        <div>
          <div class="return-meta">
            <strong>${item.item}</strong>
            <span class="badge">${statusLabels[item.status]}</span>
            ${item.value > 100 ? '<span class="badge high-value">High value</span>' : ""}
          </div>
          <p class="return-details">${item.retailer} · ${formatValue(item.value)}</p>
        </div>
        <div class="deadline">
          <strong>${formatDate(item.deadline)}</strong>
          <span>${item.deadline ? "Return deadline" : "Confirm deadline"}</span>
        </div>
      </article>`;
  }).join("");
}

function populateRetailers() {
  const filter = document.querySelector("#retailer-filter");
  filter.querySelectorAll("option:not([value='all'])").forEach((option) => option.remove());
  [...new Set(returns.map((item) => item.retailer))]
    .sort()
    .forEach((retailer) => {
      const option = document.createElement("option");
      option.value = retailer;
      option.textContent = retailer;
      filter.append(option);
    });
}

document.querySelector("#retailer-filter").addEventListener("change", render);
document.querySelector("#sort-order").addEventListener("change", render);

const dialog = document.querySelector("#add-dialog");
document.querySelector("#add-return").addEventListener("click", () => dialog.showModal());
document.querySelector("#close-dialog").addEventListener("click", () => dialog.close());

document.querySelector("#return-form").addEventListener("submit", (event) => {
  event.preventDefault();

  const form = event.currentTarget;
  const data = new FormData(form);
  returns.push({
    id: returns.length + 1,
    retailer: data.get("retailer").trim(),
    item: data.get("item").trim(),
    status: "TO_RETURN",
    deadline: data.get("deadline") || "",
    value: Number(data.get("value")) || 0,
  });

  populateRetailers();
  form.reset();
  document.querySelector("#add-dialog").close();
  render();
});

populateRetailers();
render();
