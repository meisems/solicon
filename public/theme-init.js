(function () {
  var root = document.documentElement;
  root.classList.add("js");
  var theme = "light";
  try {
    if (window.matchMedia("(prefers-color-scheme: dark)").matches) theme = "dark";
    var stored = window.localStorage.getItem("solicon-theme");
    if (stored === "light" || stored === "dark") theme = stored;
  } catch (e) {
    /* storage blocked: follow the system */
  }
  root.dataset.theme = theme;
  var meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.content = theme === "dark" ? "#0B0D10" : "#F4EFE6";
})();
