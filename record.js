/* Record story: pinned on desktop. As you scroll, each JSON line lights up and its field on the
   contact record resolves from {{key}} to its value. Elsewhere the record simply resolves on entry. */
(function () {
  "use strict";
  var SD = (window.SD = window.SD || {});

  SD.record = {
    init: function (gsap, ST) {
      var pin = document.getElementById("recordPin");
      var json = document.getElementById("recordJson");
      var badge = document.getElementById("recBadge");
      if (!pin) return;
      var fields = gsap.utils.toArray(".rec__f");
      var lines = gsap.utils.toArray(".json__l");
      var count = 7;
      var shown = 0;

      function setBadge(n) {
        var done = n >= count;
        badge.textContent = done ? "Synced" : "Mapping " + n + " of " + count;
        badge.classList.toggle("is-syncing", !done);
      }

      function show(n) {
        if (n === shown) return;
        lines.forEach(function (l) { l.classList.toggle("is-on", +l.dataset.i < n); });
        fields.forEach(function (f) {
          var i = +f.dataset.i;
          var box = f.closest(".field");
          if (i < n && i >= shown) {
            SD.merge.resolve(f);
            if (box) {
              box.classList.add("is-hit");
              setTimeout(function () { box.classList.remove("is-hit"); }, 700);
            }
          } else if (i >= n && i < shown) {
            SD.merge.showKey(f);
          }
        });
        shown = n;
        setBadge(n);
      }

      var mm = gsap.matchMedia();
      mm.add("(min-width: 901px) and (min-height: 640px)", function () {
        json.classList.add("is-live");
        fields.forEach(SD.merge.showKey);
        shown = 0;
        setBadge(0);
        ST.create({
          trigger: pin,
          start: "top top+=104",
          end: "+=" + Math.round(innerHeight * 1.1),
          pin: true,
          onUpdate: function (self) { show(Math.min(count, Math.floor(self.progress * (count + 0.6)))); }
        });
        return function () {
          json.classList.remove("is-live");
          show(count);
        };
      });
      mm.add("(max-width: 900px), (max-height: 639px)", function () {
        fields.forEach(SD.merge.showKey);
        shown = 0;
        setBadge(0);
        ST.create({
          trigger: "#rec",
          start: "top 75%",
          once: true,
          onEnter: function () {
            fields.forEach(function (f, i) { gsap.delayedCall(i * 0.12, function () { SD.merge.resolve(f); }); });
            gsap.delayedCall(count * 0.12 + 0.4, function () { shown = count; setBadge(count); });
          }
        });
      });
    }
  };
})();
