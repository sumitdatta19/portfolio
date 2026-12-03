/* Light / dark theme toggle. The initial theme is set by the inline script in <head>. */
(function () {
  "use strict";
  var SD = (window.SD = window.SD || {});

  function current() {
    return document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
  }

  function label(btn) {
    btn.setAttribute("aria-label", current() === "dark" ? "Switch to light theme" : "Switch to dark theme");
  }

  SD.theme = {
    init: function () {
      var btn = document.getElementById("themeToggle");
      if (!btn) return;
      label(btn);
      btn.addEventListener("click", function () {
        var next = current() === "dark" ? "light" : "dark";
        document.documentElement.setAttribute("data-theme", next);
        try {
          localStorage.setItem("sd-theme", next);
        } catch (e) {}
        label(btn);
        if (SD.field) SD.field.refreshTheme();
      });
    }
  };
})();
