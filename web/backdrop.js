/* ==========================================================================
   web/backdrop.js — the cover page's backdrop.

   Radiant Shaders, "Luminous Silt".

     MIT License. Copyright (c) 2025 Paul Bakaus.
     Permission is hereby granted, free of charge, to any person obtaining a
     copy of this software and associated documentation files (the "Software"),
     to deal in the Software without restriction, including without limitation
     the rights to use, copy, modify, merge, publish, distribute, sublicense,
     and/or sell copies of the Software, and to permit persons to whom the
     Software is furnished to do so, subject to the following conditions:
     The above copyright notice and this permission notice shall be included in
     all copies or substantial portions of the Software.
     THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
     IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
     FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL
     THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
     LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING
     FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER
     DEALINGS IN THE SOFTWARE.

   Thousands of particles drift through a random flow field. Each one is
   faint; where many pass, their light adds up, and bright clouds show where
   the particles are dense. It is a density built from samples, the way a
   histogram of many draws approaches a probability density function.

   Changed from the original: the colour field uses the course mark's tints
   (teal, violet, cyan, amber, with cream at its centre) on the cover's page
   colour. There are under half as many particles, each brighter, kept to the left of the
   stage, where the CSS mask (`#backdrop` in `index.html`) lets them show,
   and they start from a fixed seed. Mouse input and the standalone page's
   postMessage parameter channel are gone. Canvas 2D, no dependency. It draws
   at 30 frames a second, starts after the page has loaded, pauses when the
   tab is hidden or the canvas is off screen, and draws one still frame under
   reduced motion.
   ========================================================================== */
(function () {
  var canvas = document.getElementById('backdrop');
  if (!canvas) return;
  var prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var ctx = canvas.getContext('2d');
  if (!ctx) return;

  // particle count, drift speed, scale of the flow field, share of the width used
  var COUNT = 8000, DRIFT = 0.6, NOISE_SCALE = 0.003, REGION = 0.5;
  // how much of the last frame each frame covers; a slow fade lets the light build up
  var FADE = 0.045;

  // a seeded generator, so the particles start the same way each visit
  var seed = 20260921;
  function rand() { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }

  // gradient noise for the flow angle, as in the original
  var PERM = new Uint8Array(512), GRAD = [[1, 1], [-1, 1], [1, -1], [-1, -1], [1, 0], [-1, 0], [0, 1], [0, -1]];
  (function (s) {
    var p = new Uint8Array(256), i, j, t;
    for (i = 0; i < 256; i++) p[i] = i;
    for (i = 255; i > 0; i--) { s = (s * 16807) % 2147483647; j = s % (i + 1); t = p[i]; p[i] = p[j]; p[j] = t; }
    for (i = 0; i < 512; i++) PERM[i] = p[i & 255];
  })(42);
  function fade(t) { return t * t * t * (t * (t * 6 - 15) + 10); }
  function noise2D(x, y) {
    var xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
    xi &= 255; yi &= 255;
    var u = fade(xf), v = fade(yf);
    var g00 = GRAD[PERM[PERM[xi] + yi] & 7], g10 = GRAD[PERM[PERM[xi + 1] + yi] & 7];
    var g01 = GRAD[PERM[PERM[xi] + yi + 1] & 7], g11 = GRAD[PERM[PERM[xi + 1] + yi + 1] & 7];
    var n00 = g00[0] * xf + g00[1] * yf, n10 = g10[0] * (xf - 1) + g10[1] * yf;
    var n01 = g01[0] * xf + g01[1] * (yf - 1), n11 = g11[0] * (xf - 1) + g11[1] * (yf - 1);
    var a = n00 + u * (n10 - n00), b = n01 + u * (n11 - n01);
    return a + v * (b - a);
  }

  // the colour field: four corners and a centre, turning slowly; the course mark's tints
  var TL = [42, 143, 156], TR = [143, 127, 214], BL = [95, 211, 224], BR = [240, 178, 74], MID = [255, 243, 214];
  // alpha levels: four for ordinary particles, two for sparkles; brighter than the original, for fewer particles
  var ALPHAS = [0.07, 0.1, 0.13, 0.18, 0.35, 0.5], NA = ALPHAS.length, NORMAL = 4;
  var GRID = 12, NB = GRID * GRID * NA, STYLE = new Array(NB);
  function colorAt(nx, ny, rot) {
    var c = Math.cos(rot), s = Math.sin(rot), cx = nx - 0.5, cy = ny - 0.5;
    var rx = Math.min(1, Math.max(0, cx * c - cy * s + 0.5)), ry = Math.min(1, Math.max(0, cx * s + cy * c + 0.5));
    var w = 1 - Math.min(Math.sqrt(cx * cx + cy * cy) * 2, 1); w *= w;
    var out = [];
    for (var k = 0; k < 3; k++) {
      var v = TL[k] * (1 - rx) * (1 - ry) + TR[k] * rx * (1 - ry) + BL[k] * (1 - rx) * ry + BR[k] * rx * ry;
      out.push((v + (MID[k] - v) * w + 0.5) | 0);
    }
    return out;
  }
  // fill styles for each colour cell and alpha level, rebuilt as the field turns
  function styles(rot) {
    for (var gy = 0; gy < GRID; gy++) for (var gx = 0; gx < GRID; gx++) {
      var c = colorAt((gx + 0.5) / GRID, (gy + 0.5) / GRID, rot), ci = gy * GRID + gx;
      for (var a = 0; a < NA; a++) STYLE[ci * NA + a] = 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + ALPHAS[a] + ')';
    }
  }

  var W = 0, H = 0, RW = 0, dpr = 1;
  var X, Y, V, B, S, bucket, blen, CAP;
  function resize() {
    var oldRW = RW, oldH = H;
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    W = canvas.clientWidth; H = canvas.clientHeight; RW = W * REGION;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = 'rgb(4, 5, 15)'; ctx.fillRect(0, 0, W, H);
    // particles keep their place, scaled to the new region
    if (X && oldRW > 0 && oldH > 0) for (var i = 0; i < COUNT; i++) { X[i] *= RW / oldRW; Y[i] *= H / oldH; }
  }
  function init() {
    X = new Float32Array(COUNT); Y = new Float32Array(COUNT); V = new Float32Array(COUNT);
    B = new Uint8Array(COUNT); S = new Uint8Array(COUNT);
    for (var i = 0; i < COUNT; i++) {
      X[i] = rand() * RW; Y[i] = rand() * H; V[i] = 0.3 + rand() * 0.7;
      B[i] = (rand() * NORMAL) | 0; S[i] = rand() < 0.05 ? 1 : 0;   // one in twenty is a bright sparkle
    }
    CAP = Math.ceil(COUNT / NB * 8) + 32;
    bucket = new Uint32Array(NB * CAP); blen = new Uint32Array(NB);
  }

  var time = 0, frames = 0;
  // one step: move every particle along the flow, then draw them batched by colour
  function step() {
    time += 0.0006 * DRIFT * 2;
    if (frames++ % 4 === 0) styles(time * 0.1);
    ctx.fillStyle = 'rgba(4, 5, 15, ' + FADE + ')';
    ctx.fillRect(0, 0, W, H);
    blen.fill(0);
    var sp = 1.2 * DRIFT * 2, i, k;
    for (i = 0; i < COUNT; i++) {
      var x = X[i], y = Y[i], a = noise2D(x * NOISE_SCALE, y * NOISE_SCALE + time * 10) * 6.2832, v = V[i] * sp;
      x += Math.cos(a) * v; y += Math.sin(a) * v;
      // wrap inside the region
      if (x < 0) x += RW; else if (x >= RW) x -= RW;
      if (y < 0) y += H; else if (y >= H) y -= H;
      X[i] = x; Y[i] = y;
      var gx = Math.min(GRID - 1, (x / RW * GRID) | 0), gy = Math.min(GRID - 1, (y / H * GRID) | 0);
      var id = (gy * GRID + gx) * NA + (S[i] ? NORMAL + (B[i] & 1) : B[i]), n = blen[id];
      if (n < CAP) { bucket[id * CAP + n] = i; blen[id] = n + 1; }
    }
    for (var b = 0; b < NB; b++) {
      var cnt = blen[b]; if (!cnt) continue;
      ctx.fillStyle = STYLE[b];
      for (k = 0; k < cnt; k++) { i = bucket[b * CAP + k]; ctx.fillRect(X[i], Y[i], 2, 2); }
    }
  }

  var last = 0, running = true, needsResize = true, raf = 0;
  function render(now) {
    if (!running) return;
    if (now - last < 33) { raf = requestAnimationFrame(render); return; }
    last = now;
    if (needsResize) { resize(); needsResize = false; }
    step();
    raf = requestAnimationFrame(render);
  }
  // under reduced motion the light is built up over a second and a half of steps, then left still
  function still() { for (var k = 0; k < 45; k++) step(); }
  window.addEventListener('resize', function () {
    needsResize = true;
    if (prefersReduced && X) { resize(); needsResize = false; still(); }
  });

  var onScreen = true;
  function wake() {
    var want = onScreen && !document.hidden;
    // one pending frame at a time: a pause cancels it, a resume asks for a fresh one
    if (want && !running) { running = true; cancelAnimationFrame(raf); raf = requestAnimationFrame(render); }
    else if (!want) { running = false; cancelAnimationFrame(raf); }
  }

  function start() {
    resize(); needsResize = false;
    init(); styles(0);
    canvas.classList.add('is-on');
    if (prefersReduced) { still(); return; }
    raf = requestAnimationFrame(render);
    document.addEventListener('visibilitychange', wake);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (e) { onScreen = e[0].isIntersecting; wake(); })
        .observe(canvas);
    }
  }
  if (document.readyState === 'complete') start();
  else window.addEventListener('load', function () { setTimeout(start, 120); });
})();
