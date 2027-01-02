(() => {
  "use strict";
  const API = "https://api.returnjar.com";
  const storageKey = "returnjar-workspace-id";
  const header = document.querySelector(".site-header .header-inner");
  const actions = document.querySelector(".site-header .account-actions");
  if (!header || !actions) return;

  const controls = document.createElement("div");
  controls.className = "workspace-controls";
  controls.innerHTML = '<label class="workspace-picker-label" for="workspace-picker">Workspace</label><select id="workspace-picker" class="workspace-picker" aria-label="Choose workspace"><option value="">Loading…</option></select><button type="button" class="workspace-create-button" id="create-business-workspace">Create business</button>';
  actions.insertBefore(controls, actions.querySelector("#add-return"));

  const dialog = document.createElement("dialog");
  dialog.className = "workspace-dialog";
  dialog.setAttribute("aria-labelledby", "workspace-dialog-title");
  dialog.innerHTML = '<form id="business-workspace-form" class="workspace-form"><div class="workspace-dialog-heading"><div><p class="eyebrow">NEW WORKSPACE</p><h2 id="workspace-dialog-title">Create a business workspace</h2></div><button type="button" class="workspace-close" aria-label="Close">×</button></div><p class="workspace-dialog-copy">Keep business returns and team activity separate from your personal purchases.</p><label for="business-workspace-name">Business or store name</label><input id="business-workspace-name" name="name" maxlength="160" required autocomplete="organization" placeholder="e.g. Acme Store"><label for="business-workspace-color">Brand color <span>(optional)</span></label><input id="business-workspace-color" name="brandColor" type="color" value="#24563d"><p class="workspace-form-error" id="workspace-form-error" role="alert" hidden></p><div class="workspace-dialog-actions"><button type="button" class="workspace-cancel">Cancel</button><button type="submit" class="workspace-submit">Create workspace</button></div></form>';
  document.body.append(dialog);

  const picker = controls.querySelector("#workspace-picker");
  const createButton = controls.querySelector("#create-business-workspace");
  const form = dialog.querySelector("#business-workspace-form");
  const errorNode = dialog.querySelector("#workspace-form-error");
  let workspaces = [];

  function setError(message) {
    errorNode.textContent = message || "";
    errorNode.hidden = !message;
  }

  async function request(path, options = {}) {
    const headers = new Headers(options.headers || {});
    if (options.body) headers.set("Content-Type", "application/json");
    if (["POST", "PATCH", "PUT", "DELETE"].includes((options.method || "GET").toUpperCase())) {
      const csrfResponse = await fetch(API + "/api/auth/csrf", { credentials: "include" });
      if (!csrfResponse.ok) throw new Error("Could not start a secure session. Refresh and try again.");
      const csrf = await csrfResponse.json();
      headers.set(csrf.headerName || "X-XSRF-TOKEN", csrf.token);
    }
    const response = await fetch(API + path, { ...options, headers, credentials: "include" });
    const body = await response.text();
    let data = null;
    try { data = body ? JSON.parse(body) : null; } catch { data = null; }
    if (!response.ok) throw new Error(data?.message || data?.detail || "We couldn't complete that request. Please try again.");
    return data;
  }

  function render(list, activeId) {
    picker.replaceChildren();
    list.forEach((workspace) => {
      const option = document.createElement("option");
      option.value = workspace.id;
      option.textContent = (workspace.type === "PERSONAL" ? "Personal" : workspace.name + " · Business");
      picker.append(option);
    });
    picker.value = activeId;
    const active = list.find((item) => item.id === activeId) || list[0];
    window.returnjarActiveWorkspace = active;
    const isBusiness = active.type === "BUSINESS";
    document.body.classList.toggle("business-workspace-active", isBusiness);
    const title = document.querySelector(".topbar h1");
    const intro = document.querySelector(".topbar .intro-copy");
    const addButton = document.querySelector("#add-return");
    const listLabel = document.querySelector(".list-label .sample-label");
    if (title) title.textContent = isBusiness ? "Business returns" : "Your returns";
    if (intro) intro.textContent = isBusiness
      ? "Track customer returns, seller issues, and response deadlines for " + active.name + "."
      : "Your deadlines and refunds, all in one place.";
    if (addButton) addButton.textContent = isBusiness ? "+ Add case" : "+ Add order";
    if (listLabel) listLabel.textContent = isBusiness ? "BUSINESS CASES" : "YOUR ORDERS";
    controls.hidden = false;
  }

  async function initialize() {
    try {
      workspaces = await request("/api/workspaces");
      if (!Array.isArray(workspaces) || !workspaces.length) {
        controls.hidden = true;
        return;
      }
      let activeId = "";
      try { activeId = localStorage.getItem(storageKey) || ""; } catch { activeId = ""; }
      if (!workspaces.some((item) => item.id === activeId)) {
        const hadStaleSelection = Boolean(activeId);
        activeId = workspaces.find((item) => item.type === "PERSONAL")?.id || workspaces[0].id;
        try { localStorage.setItem(storageKey, activeId); } catch { /* session still works with Personal fallback */ }
        if (hadStaleSelection) {
          window.location.reload();
          return;
        }
      }
      render(workspaces, activeId);
    } catch {
      controls.hidden = true;
    }
  }

  picker.addEventListener("change", () => {
    if (!workspaces.some((item) => item.id === picker.value)) return;
    try { localStorage.setItem(storageKey, picker.value); } catch { /* reload will use Personal fallback */ }
    window.location.reload();
  });

  function openDialog() {
    setError("");
    form.reset();
    const color = form.elements.brandColor;
    if (color) color.value = "#24563d";
    if (!dialog.open) dialog.showModal();
    form.elements.name.focus();
  }

  createButton.addEventListener("click", openDialog);
  dialog.querySelector(".workspace-close").addEventListener("click", () => dialog.close());
  dialog.querySelector(".workspace-cancel").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const submit = form.querySelector(".workspace-submit");
    const name = String(form.elements.name.value || "").trim();
    if (!name) { setError("Enter your business or store name."); form.elements.name.focus(); return; }
    submit.disabled = true;
    submit.textContent = "Creating…";
    setError("");
    try {
      const workspace = await request("/api/workspaces", {
        method: "POST",
        body: JSON.stringify({ name, brandColor: form.elements.brandColor.value })
      });
      if (!workspace?.id) throw new Error("Workspace creation could not be confirmed. Please refresh and check your workspaces.");
      try { localStorage.setItem(storageKey, workspace.id); } catch { /* server remains authoritative */ }
      dialog.close();
      window.location.reload();
    } catch (error) {
      setError(error.message || "Couldn't create the business workspace.");
    } finally {
      submit.disabled = false;
      submit.textContent = "Create workspace";
    }
  });

  window.returnjarWorkspaceUI = { initialize };
  if (!document.querySelector("#account-menu")?.hidden) initialize();
})();