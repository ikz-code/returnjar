(function () {
  function ready(fn) {
    if (document.readyState !== "loading") fn();
    else document.addEventListener("DOMContentLoaded", fn);
  }

  ready(function () {
    var dialog = document.getElementById("return-policies");
    if (!dialog) return;
    var note = document.getElementById("selected-policy-note");
    if (!document.getElementById("policy-platform-select") && note) {
      var label = document.createElement("label");
      label.className = "policy-platform-label";
      label.setAttribute("for", "policy-platform-select");
      label.textContent = "Platform";
      var select = document.createElement("select");
      select.id = "policy-platform-select";
      select.className = "field policy-platform-select";
      select.setAttribute("aria-controls", "policy-grid");
      [
        ["", "All platforms"],
        ["Amazon", "Amazon"],
        ["Walmart", "Walmart"],
        ["eBay", "eBay"],
        ["Target", "Target"]
      ].forEach(function (pair) {
        var opt = document.createElement("option");
        opt.value = pair[0];
        opt.textContent = pair[1];
        select.appendChild(opt);
      });
      note.insertAdjacentElement("afterend", label);
      label.insertAdjacentElement("afterend", select);
      var grid = dialog.querySelector(".policy-grid");
      if (grid && !grid.id) grid.id = "policy-grid";
    }

    function showPolicyForRetailer(retailer) {
      var note = document.getElementById("selected-policy-note");
      var select = document.getElementById("policy-platform-select");
      var cards = Array.prototype.slice.call(document.querySelectorAll(".policy-card"));
      var value = (retailer || "").trim();
      var matching = value
        ? cards.find(function (c) { return (c.dataset.policyRetailer || "").toLowerCase() === value.toLowerCase(); })
        : null;
      if (select) {
        if (value && Array.prototype.some.call(select.options, function (o) { return o.value === value; })) select.value = value;
        else if (!value) select.value = "";
      }
      if (!value) {
        cards.forEach(function (c) { c.hidden = false; });
        if (note) note.textContent = "Choose a platform to see its return guidance.";
      } else if (matching) {
        cards.forEach(function (c) { c.hidden = c !== matching; });
        if (note) note.textContent = "You selected " + matching.dataset.policyRetailer + ". This is general information; confirm the exact return-by date and exceptions in your order.";
      } else {
        cards.forEach(function (c) { c.hidden = true; });
        if (note) note.textContent = "No verified policy summary is available here for " + value + ". Please check the retailer's official website for the latest details.";
      }
    }

    var platformSelect = document.getElementById("policy-platform-select");
    if (platformSelect) {
      platformSelect.addEventListener("change", function (e) {
        showPolicyForRetailer(e.target.value);
      });
    }

    var authHeading = document.querySelector("#account-dialog .dialog-heading");
    if (authHeading && !document.getElementById("close-auth")) {
      var btn = document.createElement("button");
      btn.className = "icon-button";
      btn.id = "close-auth";
      btn.type = "button";
      btn.setAttribute("aria-label", "Close");
      btn.textContent = "\u00d7";
      authHeading.appendChild(btn);
      btn.addEventListener("click", function () {
        var d = document.getElementById("account-dialog");
        if (d && d.open) d.close();
      });
    }

    var toggle = document.getElementById("auth-toggle");
    if (toggle) {
      toggle.addEventListener("click", function () {
        var password = document.getElementById("auth-password");
        if (password) password.value = "";
        var err = document.getElementById("auth-error");
        if (err) { err.hidden = true; err.textContent = ""; }
      });
    }
  });
})();
