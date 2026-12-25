/* Restored entry: load production dashboard then product-visuals handles icons. */
(function () {
  var s = document.createElement("script");
  s.src = "https://cdn.jsdelivr.net/gh/ikz-code/returnjar@63adf5a4/public/dashboard.js";
  s.onload = function () {
    console.info("ReturnJar dashboard loaded");
  };
  s.onerror = function () {
    document.body.insertAdjacentHTML("afterbegin", "<p style='padding:1rem;color:#b00'>Could not load dashboard.js. Please refresh.</p>");
  };
  document.head.appendChild(s);
})();
