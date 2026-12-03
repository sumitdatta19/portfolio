/* The page-wide WebGL field: a dotted canvas (like an automation builder's grid) that drifts with noise,
   swells under the cursor, and ripples whenever a merge field resolves (SD.field.pulse).
   Raw WebGL1, one fullscreen triangle, DPR capped, paused when hidden. Reduced motion: one still frame.
   No WebGL: a CSS wash (.no-webgl). */
(function () {
  "use strict";
  var SD = (window.SD = window.SD || {});
  var MAX_RIPPLES = 6;

  var VERT = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";
  var FRAG = [
    "precision mediump float;",
    "uniform vec2 uRes;uniform float uTime;uniform vec2 uMouse;uniform float uScroll;uniform float uDpr;",
    "uniform vec3 uDot;uniform vec3 uGlow;uniform float uBase;uniform float uEnergy;",
    "uniform vec3 uRip[" + MAX_RIPPLES + "];",
    "float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}",
    "float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);",
    " return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}",
    "void main(){",
    " vec2 px=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y);",
    " float sp=26.*uDpr; vec2 cell=floor(px/sp); vec2 c=(cell+.5)*sp;",
    " float fl=n(c*.0035/uDpr+vec2(uTime*.06,uScroll*2.5))*.65+n(c*.011/uDpr-uTime*.04)*.35;",
    " float r=(.75+1.25*smoothstep(.45,.9,fl))*uDpr;",
    " float dm=distance(c,uMouse); float m=exp(-dm*dm/(2.*pow(170.*uDpr,2.)));",
    " r+=2.1*uDpr*m; float glow=m;",
    " for(int i=0;i<" + MAX_RIPPLES + ";i++){vec3 rp=uRip[i]; if(rp.z<0.)continue;",
    "  float age=uTime-rp.z; if(age<0.||age>2.4)continue;",
    "  float R=age*520.*uDpr; float d=distance(c,rp.xy);",
    "  float w=exp(-pow((d-R)/(36.*uDpr),2.))*exp(-age*1.5);",
    "  r+=2.6*uDpr*w; glow+=w;}",
    " float dotA=1.-smoothstep(r-.8*uDpr,r+.6*uDpr,distance(px,c));",
    " glow=clamp(glow+fl*.25*uEnergy,0.,1.);",
    " vec3 col=mix(uDot,uGlow,glow);",
    " float a=dotA*(uBase+.55*glow);",
    " float lm=exp(-dm*dm/(2.*pow(380.*uDpr,2.)))*.07*uEnergy;",
    " gl_FragColor=vec4(col*a+uGlow*lm,a+lm);",
    "}"
  ].join("\n");

  var gl, prog, canvas, u = {}, dpr = 1, raf = 0, running = false, start = 0;
  var mouse = { x: -9999, y: -9999, tx: -9999, ty: -9999 };
  var ripples = [], ripIdx = 0, scrollP = 0, energy = 1;
  var colors = { dot: [0.4, 0.43, 0.5], glow: [0.18, 0.29, 1], base: 0.32 };

  function hex(h) {
    h = h.trim().replace("#", "");
    if (h.length === 3) h = h.replace(/./g, "$&$&");
    var v = parseInt(h, 16);
    return [((v >> 16) & 255) / 255, ((v >> 8) & 255) / 255, (v & 255) / 255];
  }

  function readTheme() {
    var cs = getComputedStyle(document.documentElement);
    var dark = document.documentElement.getAttribute("data-theme") === "dark";
    colors.dot = hex(cs.getPropertyValue("--line-strong") || "#b9bfcb");
    colors.glow = hex(dark ? "#8796ff" : "#2f4bff");
    colors.base = dark ? 0.5 : 0.55;
  }

  function compile(type, src) {
    var s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  }

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(innerWidth * dpr);
    canvas.height = Math.round(innerHeight * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
    if (!running) draw(performance.now());
  }

  function draw(now) {
    var t = (now - start) / 1000;
    mouse.x += (mouse.tx - mouse.x) * 0.12;
    mouse.y += (mouse.ty - mouse.y) * 0.12;
    gl.uniform2f(u.uRes, canvas.width, canvas.height);
    gl.uniform1f(u.uTime, t);
    gl.uniform2f(u.uMouse, mouse.x * dpr, mouse.y * dpr);
    gl.uniform1f(u.uScroll, scrollP);
    gl.uniform1f(u.uDpr, dpr);
    gl.uniform3fv(u.uDot, colors.dot);
    gl.uniform3fv(u.uGlow, colors.glow);
    gl.uniform1f(u.uBase, colors.base);
    gl.uniform1f(u.uEnergy, energy);
    var flat = [];
    for (var i = 0; i < MAX_RIPPLES; i++) {
      var r = ripples[i];
      flat.push(r ? r.x * dpr : 0, r ? r.y * dpr : 0, r ? r.t : -1);
    }
    gl.uniform3fv(u.uRip, flat);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  function loop(now) {
    draw(now);
    raf = requestAnimationFrame(loop);
  }

  function play() {
    if (running || SD.reducedMotion() || document.hidden) return;
    running = true;
    raf = requestAnimationFrame(loop);
  }

  function pause() {
    running = false;
    cancelAnimationFrame(raf);
  }

  SD.field = {
    init: function () {
      canvas = document.getElementById("field");
      if (!canvas) return;
      try {
        gl = canvas.getContext("webgl", { premultipliedAlpha: true, antialias: false, alpha: true });
        if (!gl) throw new Error("no webgl");
        prog = gl.createProgram();
        gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
        gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG));
        gl.linkProgram(prog);
        if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
      } catch (e) {
        document.documentElement.classList.add("no-webgl");
        gl = null;
        return;
      }
      gl.useProgram(prog);
      var buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      var loc = gl.getAttribLocation(prog, "p");
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      ["uRes", "uTime", "uMouse", "uScroll", "uDpr", "uDot", "uGlow", "uBase", "uEnergy", "uRip"].forEach(function (k) {
        u[k] = gl.getUniformLocation(prog, k);
      });
      start = performance.now();
      readTheme();
      resize();
      addEventListener("resize", resize);
      if (matchMedia("(pointer: fine)").matches) {
        addEventListener("pointermove", function (e) { mouse.tx = e.clientX; mouse.ty = e.clientY; }, { passive: true });
      }
      document.addEventListener("visibilitychange", function () { document.hidden ? pause() : play(); });
      canvas.addEventListener("webglcontextlost", function (e) { e.preventDefault(); pause(); document.documentElement.classList.add("no-webgl"); });
      play();
    },
    /* ripple from a screen point (CSS px) */
    pulse: function (x, y) {
      if (!gl) return;
      ripples[ripIdx] = { x: x, y: y, t: (performance.now() - start) / 1000 };
      ripIdx = (ripIdx + 1) % MAX_RIPPLES;
      if (!running) draw(performance.now());
    },
    pulseAt: function (el) {
      if (!el) return;
      var r = el.getBoundingClientRect();
      SD.field.pulse(r.left + r.width / 2, r.top + r.height / 2);
    },
    setScroll: function (p) { scrollP = p; },
    setEnergy: function (e) { energy = e; },
    refreshTheme: function () {
      if (!gl) return;
      readTheme();
      if (!running) draw(performance.now());
    }
  };
})();
