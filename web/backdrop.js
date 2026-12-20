/* ==========================================================================
   web/backdrop.js — the cover page's backdrop.

   Radiant Shaders, "Murmuration".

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

   A flock of birds, each following three local rules (keep apart, match
   your neighbours' heading, stay near them) with a random wind on top. No
   bird is told the shape of the flock, yet one appears, with density waves
   running through it. Many random parts, one predictable whole: the idea
   this course builds up to.

   Changed from the original: the dark palette only, with the birds in the
   course tints (cyan and amber) on the cover's page colour. The flock is
   smaller and kept to the left of the stage, where the CSS mask (`#backdrop`
   in `index.html`) lets it show, and it starts from a fixed seed, so the
   still frame is the same on every visit. Mouse input, the travelling
   impulses, the twilight sky and the standalone page's postMessage parameter
   channel are gone. Canvas 2D, no dependency. It draws at 30 frames a
   second, starts after the page has loaded, pauses when the tab is hidden or
   the canvas is off screen, and draws one still frame under reduced motion.
   ========================================================================== */
(function () {
  var canvas = document.getElementById('backdrop');
  if (!canvas) return;
  var prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var ctx = canvas.getContext('2d');
  if (!ctx) return;

  // the flock and its three rules
  var COUNT = 1100, MAX_SPEED = 240, MIN_SPEED = 80;
  var SEP_R = 14, NEI_R = 50, SEP_W = 350, ALI_W = 5.0, COH_W = 0.3;
  // the wind: scale of its pattern and its strength
  var WIND_SCALE = 0.0003, WIND_STRENGTH = 120;
  // neighbour grid, and how much of the last frame is kept as a trail
  var CELL = 55, CAP = 40, TRAIL_ALPHA = 0.085;
  // the share of the width the flock lives in
  var REGION = 0.45;

  // a seeded generator, so the flock starts the same way each visit
  var seed = 20260921;
  function rand() { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }

  // smooth value noise for the wind and the drifting attractor
  function hashN(x, y) { var n = Math.sin(x * 127.1 + y * 311.7 + 917.3) * 43758.5453; return n - Math.floor(n); }
  function noise(x, y) {
    var ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy;
    fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
    var a = hashN(ix, iy), b = hashN(ix + 1, iy), c = hashN(ix, iy + 1), d = hashN(ix + 1, iy + 1);
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
  }
  function fbm(x, y) { return noise(x, y) * 0.65 + noise(x * 2.1, y * 2.1) * 0.25 + noise(x * 4.3, y * 4.3) * 0.1; }

  var W = 0, H = 0, RW = 0, dpr = 1;
  var px, py, pvx, pvy, pb;
  var cols, rows, gcount, gdata;
  var time = 0;

  function resize() {
    var oldRW = RW, oldH = H;
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    W = canvas.clientWidth; H = canvas.clientHeight; RW = W * REGION;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cols = Math.ceil(RW / CELL) + 2; rows = Math.ceil(H / CELL) + 2;
    gcount = new Int32Array(cols * rows); gdata = new Int32Array(cols * rows * CAP);
    ctx.fillStyle = 'rgb(4, 5, 15)'; ctx.fillRect(0, 0, W, H);
    // birds keep their place, scaled to the new region
    if (px && oldRW > 0 && oldH > 0) for (var i = 0; i < COUNT; i++) { px[i] *= RW / oldRW; py[i] *= H / oldH; }
  }

  function init() {
    px = new Float32Array(COUNT); py = new Float32Array(COUNT);
    pvx = new Float32Array(COUNT); pvy = new Float32Array(COUNT); pb = new Float32Array(COUNT);
    var cx = RW * 0.5, cy = H * 0.5;
    for (var i = 0; i < COUNT; i++) {
      var a = rand() * 6.2832, r = 20 + rand() * 120, d = rand() * 6.2832, s = MIN_SPEED + rand() * (MAX_SPEED - MIN_SPEED) * 0.35;
      px[i] = cx + Math.cos(a) * r; py[i] = cy + Math.sin(a) * r;
      pvx[i] = Math.cos(d) * s; pvy[i] = Math.sin(d) * s;
      pb[i] = 0.45 + rand() * 0.55;
    }
  }

  // each bird goes into the cell it is in, for the neighbour search
  function grid() {
    gcount.fill(0);
    for (var i = 0; i < COUNT; i++) {
      var c = Math.min(cols - 1, Math.max(0, ((px[i] / CELL) | 0) + 1));
      var r = Math.min(rows - 1, Math.max(0, ((py[i] / CELL) | 0) + 1));
      var k = r * cols + c, n = gcount[k];
      if (n < CAP) { gdata[k * CAP + n] = i; gcount[k] = n + 1; }
    }
  }

  function step(dt) {
    time += dt * 1000;
    grid();
    var nR2 = NEI_R * NEI_R, sR2 = SEP_R * SEP_R, windT = time * 0.00007, i, j, k;
    // the flock's centre, and a slowly wandering point it is drawn to
    var fcx = 0, fcy = 0;
    for (i = 0; i < COUNT; i++) { fcx += px[i]; fcy += py[i]; }
    fcx /= COUNT; fcy /= COUNT;
    var at = time * 0.00015, ax0 = RW * 0.15 + noise(at, 3.7) * RW * 0.7, ay0 = H * 0.15 + noise(7.1, at) * H * 0.7;
    var maxDim = Math.max(RW, H), gAngle = noise(windT * 15, 0) * 6.2832;
    for (i = 0; i < COUNT; i++) {
      var x = px[i], y = py[i], vx = pvx[i], vy = pvy[i];
      var c = Math.min(cols - 2, Math.max(1, ((x / CELL) | 0) + 1)), r = Math.min(rows - 2, Math.max(1, ((y / CELL) | 0) + 1));
      var sx = 0, sy = 0, sn = 0, lx = 0, ly = 0, ln = 0, hx = 0, hy = 0;
      // separation, alignment and cohesion from the birds in the nine cells around
      for (var dc = -1; dc <= 1; dc++) for (var dr = -1; dr <= 1; dr++) {
        var cell = (r + dr) * cols + (c + dc), n = gcount[cell], base = cell * CAP;
        for (k = 0; k < n; k++) {
          j = gdata[base + k]; if (j === i) continue;
          var dx = px[j] - x, dy = py[j] - y, d2 = dx * dx + dy * dy;
          if (d2 < sR2 && d2 > 0.1) { sx -= dx / d2; sy -= dy / d2; sn++; }
          if (d2 < nR2) { lx += pvx[j]; ly += pvy[j]; hx += px[j]; hy += py[j]; ln++; }
        }
      }
      var ax = 0, ay = 0;
      if (sn) { ax += sx * SEP_W; ay += sy * SEP_W; }
      if (ln) { ax += (lx / ln - vx) * ALI_W + (hx / ln - x) * COH_W * 0.5; ay += (ly / ln - vy) * ALI_W + (hy / ln - y) * COH_W * 0.5; }
      // a pull back to the flock for birds far from it
      var tx = fcx - x, ty = fcy - y, td = Math.sqrt(tx * tx + ty * ty);
      if (td > 120) { var fs = (td - 120) / maxDim * 40 * COH_W; ax += tx / td * fs; ay += ty / td * fs; }
      // the wandering attractor
      tx = ax0 - x; ty = ay0 - y; td = Math.sqrt(tx * tx + ty * ty);
      if (td > 10) { var as = 20 + Math.min(td * 0.05, 30); ax += tx / td * as; ay += ty / td * as; }
      // the wind, the same everywhere plus a local turbulence
      var wa = gAngle + fbm(x * WIND_SCALE, y * WIND_SCALE + windT * 3) * 1.5 - 0.75;
      ax += Math.cos(wa) * WIND_STRENGTH; ay += Math.sin(wa) * WIND_STRENGTH;
      // soft walls keep the flock in its region
      var m = 100;
      if (x < m) ax += (m - x) * 1.5; else if (x > RW - m) ax -= (x - RW + m) * 1.5;
      if (y < m) ay += (m - y) * 1.5; else if (y > H - m) ay -= (y - H + m) * 1.5;
      vx += ax * dt; vy += ay * dt;
      var sp = Math.sqrt(vx * vx + vy * vy);
      if (sp > MAX_SPEED) { vx *= MAX_SPEED / sp; vy *= MAX_SPEED / sp; }
      else if (sp < MIN_SPEED && sp > 0.1) { vx *= MIN_SPEED / sp; vy *= MIN_SPEED / sp; }
      px[i] = x + vx * dt; py[i] = y + vy * dt; pvx[i] = vx; pvy[i] = vy;
    }
  }

  // birds drawn as short streaks along their heading: dim ones cyan, bright ones amber
  function streaks(bright) {
    ctx.beginPath();
    for (var i = 0; i < COUNT; i++) {
      if ((pb[i] >= 0.72) !== bright) continue;
      var vx = pvx[i], vy = pvy[i], s2 = vx * vx + vy * vy;
      if (s2 < 100) continue;
      var s = Math.sqrt(s2), L = s / MAX_SPEED * 4.5;
      ctx.moveTo(px[i] - vx / s * L, py[i] - vy / s * L);
      ctx.lineTo(px[i] + vx / s * L * 0.3, py[i] + vy / s * L * 0.3);
    }
    ctx.stroke();
  }
  function draw(trail) {
    ctx.fillStyle = 'rgba(4, 5, 15, ' + trail + ')';
    ctx.fillRect(-1, -1, W + 2, H + 2);
    ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(79, 190, 206, 0.55)'; ctx.lineWidth = 1.0; streaks(false);
    ctx.strokeStyle = 'rgba(230, 179, 84, 0.75)'; ctx.lineWidth = 1.3; streaks(true);
  }

  var last = 0, prev = 0, running = true, needsResize = true, raf = 0;
  function render(now) {
    if (!running) return;
    if (now - last < 33) { raf = requestAnimationFrame(render); return; }
    if (needsResize) { resize(); needsResize = false; }
    var dt = prev ? Math.min((now - prev) / 1000, 0.05) : 0.033;
    prev = now; last = now;
    step(dt); draw(TRAIL_ALPHA * 2);       // trails fade at the same rate per second at half the frame rate
    raf = requestAnimationFrame(render);
  }
  // under reduced motion the flock is run on for three seconds out of sight, then drawn once
  function still() { for (var k = 0; k < 90; k++) step(1 / 30); draw(1); }
  window.addEventListener('resize', function () {
    needsResize = true;
    if (prefersReduced && px) { resize(); needsResize = false; draw(1); }
  });

  var onScreen = true;
  function wake() {
    var want = onScreen && !document.hidden;
    // one pending frame at a time: a pause cancels it, a resume asks for a fresh one
    if (want && !running) { running = true; prev = 0; cancelAnimationFrame(raf); raf = requestAnimationFrame(render); }
    else if (!want) { running = false; cancelAnimationFrame(raf); }
  }

  function start() {
    resize(); needsResize = false;
    init();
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
