/* Entry point: wires the visitor field, Raw toggle, header state and every module. */
(function () {
  "use strict";
  var SD = window.SD;

  function visitorField() {
    var input = document.getElementById("visitorName");
    var clear = document.getElementById("visitorClear");
    var form = document.getElementById("visitorForm");
    if (!input) return;
    input.value = SD.store.getVisitor();
    clear.hidden = !input.value;
    input.addEventListener("input", function () {
      SD.store.setVisitor(input.value);
      clear.hidden = !input.value;
    });
    clear.addEventListener("click", function () {
      input.value = "";
      SD.store.setVisitor("");
      clear.hidden = true;
      input.focus();
    });
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      input.blur();
    });
  }

  function rawToggle() {
    var btn = document.getElementById("rawToggle");
    if (!btn) return;
    btn.addEventListener("click", function () {
      var on = !SD.merge.isRaw();
      SD.merge.setRaw(on);
      btn.setAttribute("aria-pressed", String(on));
      btn.querySelector(".tool__label").textContent = on ? "Rendered" : "Raw";
      if (window.ScrollTrigger) window.ScrollTrigger.refresh();
    });
  }

  function headerState() {
    var hdr = document.getElementById("hdr");
    var ST = window.ScrollTrigger;
    if (!ST) {
      hdr.classList.add("is-stuck");
      return;
    }
    window.gsap.registerPlugin(ST);
    ST.create({ start: 24, end: "max", onToggle: function (self) { hdr.classList.toggle("is-stuck", self.isActive); } });
    document.querySelectorAll(".nav a").forEach(function (link) {
      var target = document.querySelector(link.getAttribute("href"));
      if (!target) return;
      ST.create({ trigger: target, start: "top 50%", end: "bottom 50%", toggleClass: { targets: link, className: "is-active" } });
    });
  }

  function start() {
    SD.merge.init();
    SD.theme.init();
    SD.field.init();
    if (window.gsap) SD.kinetic.init(window.gsap);
    SD.trace.init();
    visitorField();
    rawToggle();
    SD.motion.init();
    headerState();
    if (document.fonts && window.ScrollTrigger) document.fonts.ready.then(function () { window.ScrollTrigger.refresh(); });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
