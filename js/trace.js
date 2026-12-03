/* Trace demo: the workflow starts broken, Run trace walks each step, Apply fix corrects the merge key. */
(function () {
  "use strict";
  var SD = (window.SD = window.SD || {});
  var BAD_KEY = "{{contact.firstname}}";
  var GOOD_KEY = "{{contact.first_name}}";
  var SAMPLE_NAME = "Rahim";
  var el = {};
  var timers = [];

  function $(id) {
    return document.getElementById(id);
  }

  function setStatus(text, icon) {
    el.status.querySelector("span").textContent = text;
    el.status.querySelector("use").setAttribute("href", icon);
  }

  function log(text, kind) {
    el.log.textContent = text;
    el.log.className = "out__log" + (kind ? " is-" + kind : "");
  }

  function show(btn, on) {
    btn.hidden = !on;
  }

  function contactName() {
    return SD.store.getVisitor() || SAMPLE_NAME;
  }

  function clearTimers() {
    timers.forEach(clearTimeout);
    timers = [];
  }

  function reset() {
    clearTimers();
    el.root.dataset.state = "broken";
    el.steps.forEach(function (s) {
      s.classList.remove("is-active", "is-ok", "is-fail");
    });
    el.key.textContent = BAD_KEY;
    el.name.textContent = "";
    setStatus("1 step failing", "#i-warn");
    log("Press Run trace to walk the steps.");
    el.run.disabled = false;
    show(el.run, true);
    show(el.fix, false);
    show(el.reset, false);
  }

  function run() {
    var step = SD.reducedMotion() ? 90 : 520;
    el.run.disabled = true;
    el.root.dataset.state = "running";
    el.steps.forEach(function (s) {
      s.classList.remove("is-active", "is-ok", "is-fail");
    });
    el.steps.forEach(function (s, i) {
      timers.push(
        setTimeout(function () {
          if (i > 0) el.steps[i - 1].classList.remove("is-active");
          s.classList.add("is-active");
          setStatus("Tracing step " + (i + 1) + " of " + el.steps.length, "#i-play");
          log("Checking step " + (i + 1) + ": " + s.querySelector(".step__type").textContent + "...");
        }, i * step)
      );
      timers.push(
        setTimeout(function () {
          s.classList.remove("is-active");
          if (s === el.sms) {
            s.classList.add("is-fail");
            el.root.dataset.state = "broken";
            setStatus("Step 5 failing", "#i-warn");
            log("Step 5 failed: " + BAD_KEY + " has no value. The field key is " + GOOD_KEY + ".", "error");
            show(el.run, false);
            show(el.fix, true);
            el.fix.focus({ preventScroll: true });
          } else {
            s.classList.add("is-ok");
          }
        }, i * step + step * 0.8)
      );
    });
  }

  function fix() {
    el.root.dataset.state = "fixed";
    el.sms.classList.remove("is-fail");
    el.sms.classList.add("is-ok");
    SD.merge.scrambleText(el.key, GOOD_KEY);
    SD.merge.scrambleText(el.name, contactName());
    setStatus("All 5 steps passing", "#i-check");
    log("Fixed. The SMS now pulls the contact's first name.", "ok");
    show(el.fix, false);
    show(el.reset, true);
    el.reset.focus({ preventScroll: true });
    if (SD.field) setTimeout(function () { SD.field.pulseAt(el.bubble); }, 400);
  }

  SD.trace = {
    init: function () {
      el.root = $("tracer");
      if (!el.root) return;
      el.steps = Array.prototype.slice.call(el.root.querySelectorAll(".step"));
      el.sms = $("trSms");
      el.key = $("trKey");
      el.name = $("trName");
      el.bubble = $("trBubble");
      el.status = $("trStatus");
      el.log = $("trLog");
      el.run = $("trRun");
      el.fix = $("trFix");
      el.reset = $("trReset");
      el.run.addEventListener("click", run);
      el.fix.addEventListener("click", fix);
      el.reset.addEventListener("click", function () {
        reset();
        el.run.focus({ preventScroll: true });
      });
      SD.store.onVisitor(function () {
        if (el.root.dataset.state === "fixed") el.name.textContent = contactName();
      });
      reset();
    }
  };
})();
