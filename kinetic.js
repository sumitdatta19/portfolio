/* Kinetic type: letters in .kinetic thin out and lift near the cursor (variable weight 800 to 260).
   Weight only ever drops from the resting 800, so lines never grow wider or re-wrap. */
(function () {
  "use strict";
  var SD = (window.SD = window.SD || {});
  var RADIUS = 220;

  /* letters go in an aria-hidden layer; screen readers get the plain text copy */
  function split(el) {
    var text = el.textContent;
    el.textContent = "";
    var sr = document.createElement("span");
    sr.className = "sr-only";
    sr.textContent = text;
    var vis = document.createElement("span");
    vis.setAttribute("aria-hidden", "true");
    el.appendChild(sr);
    el.appendChild(vis);
    text.split(" ").forEach(function (word, wi, all) {
      var w = document.createElement("span");
      w.className = "w";
      word.split("").forEach(function (ch) {
        var k = document.createElement("span");
        k.className = "k";
        k.textContent = ch;
        w.appendChild(k);
      });
      vis.appendChild(w);
      if (wi < all.length - 1) vis.appendChild(document.createTextNode(" "));
    });
    return Array.prototype.slice.call(vis.querySelectorAll(".k"));
  }

  SD.kinetic = {
    init: function (gsap) {
      var groups = Array.prototype.slice.call(document.querySelectorAll(".kinetic"));
      if (!groups.length) return;
      var letters = [];
      groups.forEach(function (g) { letters = letters.concat(split(g)); });
      if (!matchMedia("(hover: hover) and (pointer: fine)").matches || SD.reducedMotion()) return;

      var items = letters.map(function (k) {
        return { el: k, w: 800, y: 0, tw: 800, ty: 0, cx: 0, cy: 0 };
      });
      function measure() {
        items.forEach(function (it) {
          var r = it.el.getBoundingClientRect();
          it.cx = r.left + r.width / 2 + scrollX;
          it.cy = r.top + r.height / 2 + scrollY;
        });
      }
      measure();
      addEventListener("resize", measure);
      if (window.ScrollTrigger) window.ScrollTrigger.addEventListener("refresh", measure);

      var px = -9999, py = -9999;
      addEventListener("pointermove", function (e) { px = e.clientX + scrollX; py = e.clientY + scrollY; }, { passive: true });
      document.addEventListener("pointerleave", function () { px = py = -9999; });

      gsap.ticker.add(function () {
        for (var i = 0; i < items.length; i++) {
          var it = items[i];
          var d = Math.hypot(it.cx - px, it.cy - py);
          var f = d < RADIUS ? 1 - d / RADIUS : 0;
          f = f * f * (3 - 2 * f);
          it.tw = 800 - 540 * f;
          it.ty = -10 * f;
          var nw = it.w + (it.tw - it.w) * 0.16;
          var ny = it.y + (it.ty - it.y) * 0.16;
          if (Math.abs(nw - it.w) > 0.5 || Math.abs(ny - it.y) > 0.05) {
            it.w = nw;
            it.y = ny;
            it.el.style.setProperty("--w", nw.toFixed(0));
            it.el.style.transform = "translateY(" + ny.toFixed(2) + "px)";
          }
        }
      });
    }
  };
})();
