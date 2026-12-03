/* Merge fields: every .mf shows its value (Rendered) or its {{key}} (Raw), and can resolve with a scramble. */
(function () {
  "use strict";
  var SD = (window.SD = window.SD || {});
  var GLYPHS = "abcdefghijklmnopqrstuvwxyz_.{}";
  var raw = false;
  var fields = [];

  function tag(el) {
    return "{{" + el.dataset.key + "}}";
  }

  function valueOf(el) {
    if (el.hasAttribute("data-visitor")) {
      var name = SD.store.getVisitor();
      if (!name) return el.dataset.fallback || "";
      return (el.dataset.prefix || "") + name;
    }
    return el.dataset.value;
  }

  function render(el) {
    el.classList.remove("is-resolving");
    el.textContent = raw ? tag(el) : valueOf(el);
  }

  function scramble(el, delay) {
    var target = valueOf(el);
    if (raw || SD.reducedMotion() || !window.gsap || !target) {
      render(el);
      return;
    }
    el.textContent = tag(el);
    el.classList.add("is-resolving");
    var state = { p: 0 };
    window.gsap.to(state, {
      p: 1,
      duration: 0.7,
      delay: delay || 0,
      ease: "power2.out",
      onStart: function () {
        el.classList.remove("is-resolving");
      },
      onUpdate: function () {
        var shown = Math.floor(state.p * target.length);
        var out = target.slice(0, shown);
        for (var i = shown; i < target.length; i++) {
          out += target[i] === " " ? " " : GLYPHS[(Math.random() * GLYPHS.length) | 0];
        }
        el.textContent = out;
      },
      onComplete: function () {
        render(el);
        if (SD.field) SD.field.pulseAt(el);
      }
    });
  }

  SD.merge = {
    init: function () {
      fields = Array.prototype.slice.call(document.querySelectorAll(".mf"));
      fields.forEach(function (el) {
        if (!el.hasAttribute("data-visitor")) el.dataset.value = el.textContent;
        el.setAttribute("title", tag(el));
        render(el);
      });
      SD.store.onVisitor(function () {
        fields.forEach(function (el) {
          if (el.hasAttribute("data-visitor")) render(el);
        });
      });
    },
    setRaw: function (on) {
      raw = !!on;
      document.documentElement.classList.toggle("is-raw", raw);
      fields.forEach(render);
    },
    isRaw: function () {
      return raw;
    },
    /* show the {{key}} immediately, then resolve it (used by the hero intro) */
    hold: function (els) {
      els.forEach(function (el) {
        if (!raw && !SD.reducedMotion()) {
          el.textContent = tag(el);
          el.classList.add("is-resolving");
        }
      });
    },
    resolve: scramble,
    /* show {{key}} as a chip until resolve() is called */
    showKey: function (el) {
      if (raw) return;
      el.textContent = tag(el);
      el.classList.add("is-resolving");
    },
    scrambleText: function (el, target) {
      if (SD.reducedMotion() || !window.gsap) {
        el.textContent = target;
        return;
      }
      var state = { p: 0 };
      window.gsap.to(state, {
        p: 1,
        duration: 0.6,
        ease: "power2.out",
        onUpdate: function () {
          var shown = Math.floor(state.p * target.length);
          var out = target.slice(0, shown);
          for (var i = shown; i < target.length; i++) out += GLYPHS[(Math.random() * GLYPHS.length) | 0];
          el.textContent = out;
        },
        onComplete: function () {
          el.textContent = target;
        }
      });
    }
  };
})();
