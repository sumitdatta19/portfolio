/* Motion director: intro, logo draw, scroll progress, marquee, split headings, reveals, and the
   order the scroll modules are created in (top of page to bottom, so pin spacing lands right).
   Reduced motion or no GSAP: the page stays static and only the tiles' still states are set up. */
(function () {
  "use strict";
  var SD = (window.SD = window.SD || {});

  function heroIntro(gsap) {
    var mfs = Array.prototype.slice.call(document.querySelectorAll(".hero .mf"));
    SD.merge.hold(mfs);
    var tl = gsap.timeline({ defaults: { ease: "expo.out" } });
    tl.from(".hero__line .k", { yPercent: 110, opacity: 0, rotate: 8, duration: 1.1, stagger: 0.045 }, 0.05)
      .from("[data-intro]:not(.hero__line)", { y: 40, opacity: 0, duration: 1, stagger: 0.09 }, 0)
      .from(".portrait", { scale: 0.92, rotationY: -14, opacity: 0, duration: 1.3 }, 0.1)
      .from(".portrait__img", { y: 70, duration: 1.5 }, 0.2)
      .from(".chip", { scale: 0.6, opacity: 0, duration: 0.8, ease: "back.out(2)", stagger: 0.12 }, 0.55)
      .from(".visitor", { y: 24, opacity: 0, duration: 0.9 }, 0.7);
    mfs.forEach(function (el, i) {
      tl.call(function () { SD.merge.resolve(el); }, null, 0.8 + i * 0.14);
    });
  }

  function logoDraw(gsap) {
    gsap.timeline({ delay: 0.15 })
      .fromTo(".hdr .logo__wire", { strokeDasharray: 100, strokeDashoffset: 100 }, { strokeDashoffset: 0, duration: 1.2, ease: "power2.inOut" })
      .from(".hdr .logo__start", { scale: 0, transformOrigin: "50% 50%", duration: 0.4, ease: "back.out(3)" }, 0)
      .from(".hdr .logo__end", { scale: 0, transformOrigin: "50% 50%", duration: 0.5, ease: "back.out(3)" }, 1.05);
  }

  function progress(gsap) {
    gsap.to("#progressBar", { scaleX: 1, ease: "none", scrollTrigger: { start: 0, end: "max", scrub: 0.3 } });
  }

  /* marquee speed and the field's energy both follow scroll velocity */
  function marquee(gsap, ST) {
    var track = document.getElementById("marqueeTrack");
    if (!track) return;
    track.appendChild(track.firstElementChild.cloneNode(true));
    var loop = gsap.to(track, { xPercent: -50, duration: 28, ease: "none", repeat: -1 });
    var speed = { v: 1 };
    ST.create({
      start: 0,
      end: "max",
      onUpdate: function (self) {
        var v = self.getVelocity();
        var boost = gsap.utils.clamp(-6, 6, v / 400);
        gsap.to(speed, {
          v: (self.direction < 0 ? -1 : 1) * (1 + Math.abs(boost)),
          duration: 0.2,
          overwrite: true,
          onUpdate: function () { loop.timeScale(speed.v); }
        });
        gsap.to(speed, { v: self.direction < 0 ? -1 : 1, duration: 1.2, delay: 0.25, ease: "power2.out", onUpdate: function () { loop.timeScale(speed.v); } });
        if (SD.field) {
          SD.field.setScroll(self.progress);
          SD.field.setEnergy(1 + Math.min(1.2, Math.abs(v) / 2500));
        }
      }
    });
  }

  function splits(gsap, SplitText) {
    if (!SplitText) return;
    gsap.utils.toArray(".split").forEach(function (el) {
      SplitText.create(el, {
        type: "lines",
        linesClass: "line",
        mask: "lines",
        autoSplit: true,
        onSplit: function (self) {
          return gsap.from(self.lines, {
            yPercent: 110,
            duration: 1.1,
            ease: "expo.out",
            stagger: 0.09,
            scrollTrigger: { trigger: el, start: "top 86%", once: true }
          });
        }
      });
    });
  }

  function reveals(gsap, ST, scope) {
    var els = gsap.utils.toArray(scope + " [data-reveal]");
    if (!els.length) return;
    gsap.set(els, { opacity: 0, y: 28 });
    ST.batch(els, {
      start: "top 88%",
      once: true,
      onEnter: function (batch) {
        gsap.to(batch, { opacity: 1, y: 0, duration: 0.9, ease: "expo.out", stagger: 0.08, overwrite: true });
      }
    });
  }

  function tilesIn(gsap) {
    gsap.from("[data-tile]", {
      y: 60,
      opacity: 0,
      rotateX: -12,
      transformPerspective: 900,
      duration: 1,
      ease: "expo.out",
      stagger: 0.08,
      clearProps: "transform,translate,rotate,scale,opacity",
      scrollTrigger: { trigger: "#bento", start: "top 82%", once: true }
    });
  }

  function contactIn(gsap) {
    gsap.from(".contact__title .k", {
      yPercent: 100,
      opacity: 0,
      duration: 0.9,
      ease: "expo.out",
      stagger: 0.018,
      scrollTrigger: { trigger: ".contact__title", start: "top 85%", once: true }
    });
  }

  SD.motion = {
    init: function () {
      var gsap = window.gsap;
      var ST = window.ScrollTrigger;
      var root = document.documentElement;
      SD.motionReady = true;
      if (!gsap || !ST) {
        root.classList.remove("motion-ok");
        return;
      }
      gsap.registerPlugin(ST);
      if (window.SplitText) gsap.registerPlugin(window.SplitText);
      if (window.ScrambleTextPlugin) gsap.registerPlugin(window.ScrambleTextPlugin);
      root.classList.remove("motion-ok"); /* GSAP owns the hidden states from here */
      if (SD.reducedMotion()) {
        SD.tiles.init(gsap, ST, false);
        return;
      }
      root.classList.add("motion-live");
      heroIntro(gsap);
      logoDraw(gsap);
      SD.hero.init(gsap);
      progress(gsap);
      marquee(gsap, ST);
      SD.record.init(gsap, ST);
      splits(gsap, window.SplitText);
      reveals(gsap, ST, "#skills");
      tilesIn(gsap);
      SD.tiles.init(gsap, ST, true);
      SD.work.init(gsap, ST);
      reveals(gsap, ST, "#trace");
      reveals(gsap, ST, "#contact");
      contactIn(gsap);
    }
  };
})();
