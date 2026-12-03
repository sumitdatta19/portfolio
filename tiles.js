/* The six live skill tiles. Each tile builds a small looping scene that only plays while it is on
   screen. With reduced motion each tile shows its finished still; "Add yourself" still works. */
(function () {
  "use strict";
  var SD = (window.SD = window.SD || {});
  var SAMPLE = "Rahim";
  var gsap, live;

  function $(id) { return document.getElementById(id); }
  function visitor() { return SD.store.getVisitor() || SAMPLE; }

  /* ---------- pipelines ---------- */
  function leadRow(name, row, you) {
    var r = document.createElement("div");
    r.className = "lead-row";
    r.style.top = row * 38 + "px";
    r.innerHTML = '<div class="lead' + (you ? " is-you" : "") + '"><span class="lead__av"></span><span class="lead__n"></span></div>';
    r.querySelector(".lead__av").textContent = name.charAt(0).toUpperCase();
    r.querySelector(".lead__n").textContent = name;
    return r;
  }

  function pipeline() {
    var lane = $("pipeLane"), add = $("pipeAdd");
    var rows = ["Nadia", "Karim", "Tania"].map(function (n, i) { var r = leadRow(n, i); lane.appendChild(r); return r; });
    var tl = null;
    if (live) {
      tl = gsap.timeline({ repeat: -1, paused: true });
      rows.forEach(function (r, i) {
        var lead = r.firstChild;
        tl.fromTo(r, { xPercent: 0, opacity: 0 }, { opacity: 1, duration: 0.4 }, i * 1.7);
        [1, 2, 3].forEach(function (col) {
          tl.to(r, { xPercent: col * 25, duration: 0.55, ease: "power3.inOut" }, i * 1.7 + col * 1.05);
        });
        tl.call(function () { lead.classList.add("is-won"); }, null, i * 1.7 + 3.7)
          .to(r, { opacity: 0, duration: 0.4 }, i * 1.7 + 4.6)
          .call(function () { lead.classList.remove("is-won"); }, null, i * 1.7 + 5);
      });
    } else {
      rows.forEach(function (r, i) { r.style.transform = "translateX(" + i * 25 + "%)"; });
    }

    var busy = false;
    add.addEventListener("click", function () {
      if (busy) return;
      busy = true;
      var me = leadRow(SD.store.getVisitor() || "You", 1, true);
      lane.appendChild(me);
      var done = function () {
        me.firstChild.classList.add("is-won");
        if (SD.field) SD.field.pulseAt(me.firstChild);
        add.lastChild.textContent = "You're in Won. Add again";
        setTimeout(function () {
          me.remove();
          busy = false;
          if (tl) { gsap.to(rows, { opacity: 1, duration: 0.3 }); tl.restart(); }
        }, live ? 2200 : 1200);
      };
      if (!live) { me.style.transform = "translateX(75%)"; done(); return; }
      if (tl) tl.pause();
      gsap.to(rows, { opacity: 0.15, duration: 0.3 });
      gsap.timeline({ onComplete: done })
        .from(me, { opacity: 0, y: 12, duration: 0.35 })
        .to(me, { xPercent: 25, duration: 0.45, ease: "power3.inOut" }, "+=0.25")
        .to(me, { xPercent: 50, duration: 0.45, ease: "power3.inOut" }, "+=0.25")
        .to(me, { xPercent: 75, duration: 0.45, ease: "power3.inOut" }, "+=0.25");
    });
    return tl;
  }

  /* ---------- bots ---------- */
  var SCRIPT = [
    ["in", "Hi, can I book a call this week?"],
    ["bot", "Sure. Thursday at 3 PM or 5 PM?"],
    ["in", "3 PM works."],
    ["bot", "Booked for Thursday at 3 PM. You'll get a reminder by SMS."]
  ];

  function msg(kind, text) {
    var m = document.createElement("div");
    m.className = "msg msg--" + kind;
    if (kind === "typing") m.innerHTML = "<i></i><i></i><i></i>";
    else m.textContent = text;
    return m;
  }

  function bots() {
    var chat = $("chat");
    var bars = gsap.utils.toArray(".wave i");
    if (!live) {
      SCRIPT.forEach(function (s) { chat.appendChild(msg(s[0], s[1])); });
      bars.forEach(function (b, i) { b.style.transform = "scaleY(" + (0.25 + 0.6 * Math.abs(Math.sin(i * 0.7))) + ")"; });
      return null;
    }
    var tl = gsap.timeline({ repeat: -1, paused: true, onRepeat: function () { chat.textContent = ""; } });
    var t = 0.3;
    SCRIPT.forEach(function (s) {
      if (s[0] === "bot") {
        tl.call(function () {
          var typing = msg("typing");
          chat.appendChild(typing);
          gsap.to(typing.children, { y: -3, duration: 0.3, yoyo: true, repeat: 3, stagger: 0.1 });
        }, null, t);
        t += 1.1;
      }
      tl.call(function () {
        var last = chat.lastChild;
        if (last && last.classList.contains("msg--typing")) last.remove();
        var m = msg(s[0], s[1]);
        chat.appendChild(m);
        gsap.from(m, { y: 14, opacity: 0, scale: 0.96, duration: 0.4, ease: "back.out(1.8)", transformOrigin: s[0] === "bot" ? "100% 100%" : "0 100%" });
      }, null, t);
      t += 1.4;
    });
    tl.to({}, { duration: 2.2 }, t);
    /* the waveform loops forever, so it runs beside the chat timeline, not inside it */
    var wave = gsap.to(bars, { scaleY: "random(0.15, 1)", duration: 0.16, ease: "sine.inOut", paused: true, stagger: { each: 0.02, repeat: -1, yoyo: true }, repeatRefresh: true });
    return {
      play: function () { tl.play(); wave.play(); },
      pause: function () { tl.pause(); wave.pause(); }
    };
  }

  /* ---------- dashboards ---------- */
  function dash() {
    var num = $("dashNum"), bars = gsap.utils.toArray("#dashBars i");
    var heights = [0.35, 0.5, 0.42, 0.68, 0.55, 0.8, 0.92];
    if (!live) {
      num.textContent = "64";
      bars.forEach(function (b, i) { b.style.transform = "scaleY(" + heights[i] + ")"; });
      return null;
    }
    var o = { v: 0 };
    var show = function () { num.textContent = Math.round(o.v); };
    var tl = gsap.timeline({ paused: true });
    tl.to(o, { v: 64, duration: 1.6, ease: "power3.out", onUpdate: show })
      .to(bars, { scaleY: function (i) { return heights[i]; }, duration: 1.2, ease: "expo.out", stagger: 0.06 }, 0)
      .add(gsap.timeline({ repeat: -1, repeatDelay: 2.2, repeatRefresh: true })
        .to(o, { v: "random(57, 72, 1)", duration: 1, ease: "power2.inOut", onUpdate: show })
        .to(bars, { scaleY: "random(0.3, 1)", duration: 1, ease: "power2.inOut", stagger: 0.04 }, 0), "+=1.6");
    return tl;
  }

  /* ---------- workflows ---------- */
  var FLOW_LOG = ["trigger: form submitted", "action: add tag new-lead", "wait: 5 minutes", "action: send SMS follow-up"];

  function flow() {
    var pulse = $("flowPulse"), log = $("flowLog");
    var nodes = gsap.utils.toArray(".flow__node");
    if (!live) {
      nodes.forEach(function (n) { n.classList.add("is-on"); });
      gsap.set(pulse, { xPercent: 100 });
      log.textContent = "4 steps run, 0 failed";
      return null;
    }
    var tl = gsap.timeline({ repeat: -1, repeatDelay: 0.6, paused: true });
    tl.call(function () { nodes.forEach(function (n) { n.classList.remove("is-on"); }); });
    tl.set(pulse, { xPercent: 0 });
    nodes.forEach(function (n, i) {
      if (i) tl.to(pulse, { xPercent: (i * 100) / 3, duration: 0.75, ease: "power2.inOut" });
      tl.call(function () { n.classList.add("is-on"); log.textContent = FLOW_LOG[i]; })
        .fromTo(n, { scale: 1 }, { scale: 1.12, duration: 0.18, yoyo: true, repeat: 1, ease: "power2.out" })
        .to({}, { duration: 0.4 });
    });
    tl.call(function () { log.textContent = "4 steps run, 0 failed"; }).to({}, { duration: 1.4 });
    return tl;
  }

  /* ---------- custom values ---------- */
  function values() {
    var box = document.querySelector(".tmpl"), mode = $("tmplMode");
    var vs = gsap.utils.toArray(".tmpl__v");
    var raw = false;
    function val(v) { return v.dataset.val === "visitor" ? visitor() : v.dataset.val; }
    function set(on, animate) {
      raw = on;
      box.classList.toggle("is-raw", on);
      mode.textContent = on ? "template" : "rendered";
      vs.forEach(function (v) {
        var text = on ? v.dataset.raw : val(v);
        if (animate) gsap.to(v, { duration: 0.6, scrambleText: { text: text, chars: "{}._abcdefghijklmnop", speed: 0.5 } });
        else v.textContent = text;
      });
    }
    set(false, false);
    SD.store.onVisitor(function () { if (!raw) set(false, false); });
    if (!live) return null;
    return gsap.timeline({ repeat: -1, paused: true })
      .call(function () { set(true, true); }, null, 2.4)
      .call(function () { set(false, true); }, null, 4.8)
      .to({}, { duration: 0.1 }, 4.9);
  }

  /* ---------- funnels ---------- */
  function funnel() {
    var wrap = $("funnel"), drops = $("funnelDrops");
    var steps = gsap.utils.toArray(".funnel__step");
    if (!live) return null;
    function spawn() {
      var d = document.createElement("span");
      d.className = "drop";
      drops.appendChild(d);
      var W = wrap.offsetWidth, cx = W / 2;
      var ys = steps.map(function (s) { return s.offsetTop + s.offsetHeight / 2; });
      var spread = function (i) { return (steps[i].offsetWidth / 2 - 10) * gsap.utils.random(-1, 1); };
      var stopAt = Math.random() < 0.3 ? 1 : Math.random() < 0.45 ? 2 : 3;
      var tl = gsap.timeline({ onComplete: function () { d.remove(); } });
      tl.fromTo(d, { x: cx + spread(0), y: ys[0] - 26, opacity: 0 }, { y: ys[0], opacity: 1, duration: 0.4, ease: "power1.in" });
      for (var i = 1; i < stopAt; i++) tl.to(d, { x: cx + spread(i), y: ys[i], duration: 0.55, ease: "power1.inOut" });
      if (stopAt === 3) tl.to(d, { scale: 2.2, opacity: 0, duration: 0.35 });
      else tl.to(d, { x: "+=" + gsap.utils.random(-40, 40), y: "+=10", opacity: 0, duration: 0.4 });
    }
    return gsap.timeline({ repeat: -1, paused: true }).call(spawn).to({}, { duration: 0.42 });
  }

  function spotlight(tile) {
    tile.addEventListener("pointermove", function (e) {
      var r = tile.getBoundingClientRect();
      tile.style.setProperty("--mx", e.clientX - r.left + "px");
      tile.style.setProperty("--my", e.clientY - r.top + "px");
    });
  }

  SD.tiles = {
    init: function (g, ST, motion) {
      gsap = g;
      live = !!motion;
      if (!$("bento")) return;
      var scenes = [pipeline(), bots(), dash(), flow(), values(), funnel()];
      gsap.utils.toArray("[data-tile]").forEach(function (tile, i) {
        spotlight(tile);
        var tl = scenes[i];
        if (!tl || !ST) return;
        ST.create({
          trigger: tile,
          start: "top bottom",
          end: "bottom top",
          onToggle: function (self) { self.isActive ? tl.play() : tl.pause(); }
        });
      });
    }
  };
})();
