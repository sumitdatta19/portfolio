/* Shared state: the visitor's first name (kept in this browser only) and a tiny event bus. */
(function () {
  "use strict";
  var SD = (window.SD = window.SD || {});
  var KEY = "sd-visitor";
  var listeners = [];

  function clean(raw) {
    return String(raw || "")
      .replace(/[<>{}]/g, "")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 24);
  }

  function read() {
    try {
      return clean(localStorage.getItem(KEY));
    } catch (e) {
      return "";
    }
  }

  var visitor = read();

  SD.store = {
    getVisitor: function () {
      return visitor;
    },
    setVisitor: function (raw) {
      visitor = clean(raw);
      try {
        if (visitor) localStorage.setItem(KEY, visitor);
        else localStorage.removeItem(KEY);
      } catch (e) {}
      listeners.forEach(function (fn) {
        fn(visitor);
      });
    },
    onVisitor: function (fn) {
      listeners.push(fn);
    }
  };

  SD.reducedMotion = function () {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  };
})();
