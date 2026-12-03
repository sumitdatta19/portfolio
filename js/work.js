/* Work: on wide screens the section pins and vertical scroll pans the pipeline sideways. A lead token
   rides the wire and each stage lights as it passes. Narrow screens keep the stacked board. */
(function () {
  "use strict";
  var SD = (window.SD = window.SD || {});

  SD.work = {
    init: function (gsap, ST) {
      var section = document.getElementById("work");
      var pin = document.getElementById("workPin");
      var track = document.getElementById("workTrack");
      if (!section || !track) return;

      gsap.matchMedia().add("(min-width: 1001px) and (min-height: 600px)", function () {
        section.classList.add("is-pan");
        var distance = function () { return Math.max(0, track.scrollWidth - innerWidth); };
        var pan = gsap.to(track, {
          x: function () { return -distance(); },
          ease: "none",
          scrollTrigger: {
            trigger: section,
            pin: pin,
            start: "top top",
            end: function () { return "+=" + distance(); },
            scrub: 0.6,
            invalidateOnRefresh: true
          }
        });
        var lane = track.querySelector(".work__lane");
        var ride = { trigger: lane, containerAnimation: pan, start: "left 75%", end: "right 75%", scrub: true };
        gsap.fromTo("#laneFill", { scaleX: 0 }, { scaleX: 1, ease: "none", scrollTrigger: ride });
        gsap.fromTo("#laneToken", { xPercent: 0 }, { xPercent: 100, ease: "none", scrollTrigger: ride });
        gsap.utils.toArray(".work .stage").forEach(function (stage) {
          ST.create({
            trigger: stage,
            containerAnimation: pan,
            start: "left 75%",
            onEnter: function () { stage.classList.add("is-lit"); },
            onLeaveBack: function () { stage.classList.remove("is-lit"); }
          });
          gsap.from(stage.querySelectorAll(".card"), {
            y: 40,
            rotate: 3,
            opacity: 0,
            stagger: 0.1,
            duration: 0.7,
            ease: "back.out(1.5)",
            clearProps: "transform,translate,rotate,opacity",
            scrollTrigger: { trigger: stage, containerAnimation: pan, start: "left 92%", once: true }
          });
        });
        return function () { section.classList.remove("is-pan"); };
      });

      gsap.matchMedia().add("(max-width: 1000px), (max-height: 599px)", function () {
        gsap.utils.toArray(".work .stage").forEach(function (stage) {
          gsap.from(stage.querySelectorAll(".card"), {
            x: -30,
            rotate: -2,
            opacity: 0,
            stagger: 0.1,
            duration: 0.7,
            ease: "back.out(1.5)",
            clearProps: "transform,translate,rotate,opacity",
            scrollTrigger: { trigger: stage, start: "top 85%", once: true }
          });
        });
      });
    }
  };
})();
