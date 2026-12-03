/* Hero interactions: role cycler, 3D portrait tilt with glare + depth chips, magnetic buttons. */
(function () {
  "use strict";
  var SD = (window.SD = window.SD || {});
  var ROLES = ["pipelines", "dashboards", "workflows", "voice bots", "funnels", "chatbots"];

  function cycler(gsap) {
    var el = document.getElementById("cycler");
    if (!el) return;
    var i = 0;
    gsap.delayedCall(2.6, function next() {
      i = (i + 1) % ROLES.length;
      gsap.to(el, { duration: 0.7, scrambleText: { text: ROLES[i], chars: "lowerCase", speed: 0.6 }, ease: "none" });
      gsap.delayedCall(2.6, next);
    });
  }

  function tilt(gsap) {
    var stage = document.getElementById("stage3d");
    var portrait = document.getElementById("portrait");
    if (!stage || !portrait) return;
    var chips = gsap.utils.toArray(".chip").map(function (c) {
      var z = parseFloat(c.dataset.z) || 60;
      gsap.set(c, { z: z });
      return { z: z, x: gsap.quickTo(c, "x", { duration: 0.9, ease: "power3" }), y: gsap.quickTo(c, "y", { duration: 0.9, ease: "power3" }) };
    });
    var rx = gsap.quickTo(portrait, "rotationX", { duration: 0.9, ease: "power3" });
    var ry = gsap.quickTo(portrait, "rotationY", { duration: 0.9, ease: "power3" });
    gsap.set([portrait].concat(gsap.utils.toArray(".chip")), { transformPerspective: 1100 });
    var hero = document.querySelector(".hero");
    hero.addEventListener("pointermove", function (e) {
      var r = stage.getBoundingClientRect();
      var nx = (e.clientX - r.left) / r.width - 0.5;
      var ny = (e.clientY - r.top) / r.height - 0.5;
      nx = Math.max(-0.8, Math.min(0.8, nx));
      ny = Math.max(-0.8, Math.min(0.8, ny));
      rx(ny * -10);
      ry(nx * 12);
      chips.forEach(function (c) { c.x(nx * c.z * 0.35); c.y(ny * c.z * 0.25); });
      portrait.style.setProperty("--gx", 50 + nx * 80 + "%");
      portrait.style.setProperty("--gy", 40 + ny * 80 + "%");
      portrait.style.setProperty("--lx", 52 + nx * 30 + "%");
      portrait.style.setProperty("--ly", 40 + ny * 30 + "%");
    });
    hero.addEventListener("pointerleave", function () {
      rx(0); ry(0);
      chips.forEach(function (c) { c.x(0); c.y(0); });
    });
  }

  function magnetic(gsap) {
    gsap.utils.toArray(".magnetic").forEach(function (btn) {
      var x = gsap.quickTo(btn, "x", { duration: 0.5, ease: "power3" });
      var y = gsap.quickTo(btn, "y", { duration: 0.5, ease: "power3" });
      btn.addEventListener("pointermove", function (e) {
        var r = btn.getBoundingClientRect();
        x((e.clientX - r.left - r.width / 2) * 0.3);
        y((e.clientY - r.top - r.height / 2) * 0.4);
      });
      btn.addEventListener("pointerleave", function () { x(0); y(0); });
    });
  }

  SD.hero = {
    init: function (gsap) {
      cycler(gsap);
      if (matchMedia("(hover: hover) and (pointer: fine)").matches) {
        tilt(gsap);
        magnetic(gsap);
      }
    }
  };
})();
