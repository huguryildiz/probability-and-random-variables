/* ==========================================================================
   web/fig.js — Figure 1 on the cover page, drawn from the scroll position.

   Three steps of the course, from a single die to the sum of eight:
     1. a fair die is rolled again and again, and the running share of
        sixes n6/n wanders, then settles near 1/6 (Module 0, probability
        as a long-run share); thirty rolls are made when the page opens,
        the rest follow the scroll;
     2. n dice are added, and the PMF of the sum W is built exactly by
        convolution, one die at a time, from n = 1 to n = 8 (section 6.5);
     3. the mean and the spread of W are marked on the n = 8 PMF:
        E[W] = 3.5n and Var[W] = 35n/12, because means add and, for
        independent dice, so do variances.

   The rolls are one fixed realisation, seeded, so every reader sees the
   same trace. The PMFs and the moments are exact.

   The drawing is a pure function of how far the reader has scrolled through
   #track, so it never runs on its own and needs no reduced-motion branch.
   index.html styles the canvas with CSS custom properties (--cyan, --green,
   --red, --fig-axis, --fig-text, --fig-grid) and data attributes
   (data-pad="L,R,T,B", data-glow), and receives the state through
   window.onFig(state) to update the caption and the label.
   ========================================================================== */
(function () {
  var cv = document.getElementById('plot'), ctx = cv.getContext('2d');
  var track = document.getElementById('track'), fig = document.getElementById('fig');
  var NR = 600, UP0 = 30;                 // rolls in all, rolls made when the page opens
  var NMAX = 8;                           // dice in the largest sum
  var W = 0, H = 0, dpr = 1, C = {};
  var pad = (cv.dataset.pad || '40,16,24,40').split(',').map(Number);
  var L = pad[0], R = pad[1], T = pad[2], B = pad[3];
  var GLOW = cv.hasAttribute('data-glow');

  /* one fixed run of die rolls: mulberry32, faces 1..6 */
  var ROLLS = (function () {
    var a = 20261206, out = [];
    function rnd() {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      var t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    }
    for (var i = 0; i < NR; i++) out.push(1 + Math.floor(6 * rnd()));
    return out;
  })();
  /* SHARE[k] = share of sixes in the first k+1 rolls */
  var SHARE = (function () {
    var c = 0, out = [];
    for (var i = 0; i < NR; i++) { if (ROLLS[i] === 6) c++; out.push(c / (i + 1)); }
    return out;
  })();

  /* PMF[n][w] = P[W = w] for the sum of n fair dice, by repeated convolution */
  var PMF = (function () {
    var out = [[1]];                      // n = 0: W = 0 with probability 1
    for (var n = 1; n <= NMAX; n++) {
      var prev = out[n - 1], next = [];
      for (var w = 0; w <= 6 * n; w++) next.push(0);
      for (var v = 0; v < prev.length; v++)
        for (var f = 1; f <= 6; f++) next[v + f] += prev[v] / 6;   // each face shifts the old PMF by f
      out.push(next);
    }
    return out;
  })();

  function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function ease(v) { return v * v * (3 - 2 * v); }
  function css(n) { return getComputedStyle(cv).getPropertyValue(n).trim(); }

  function size() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    var r = cv.getBoundingClientRect(); W = r.width; H = r.height;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    C = { cyan: css('--cyan'), green: css('--green'), red: css('--red'),
          axis: css('--fig-axis'), text: css('--fig-text'), grid: css('--fig-grid') };
  }
  function progress() {
    var r = track.getBoundingClientRect();
    var st = parseFloat(getComputedStyle(fig).top) || 0;
    var span = r.height - fig.offsetHeight;
    return span > 0 ? clamp((st - r.top) / span) : 0;
  }
  function fx(u) { return L + u * (W - L - R); }
  function fy(v, lo, hi) { return T + (1 - (v - lo) / (hi - lo)) * (H - T - B); }

  function stroke(pts, color, width, alpha, glow, dash) {
    ctx.save(); ctx.globalAlpha = alpha; ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineJoin = 'round';
    if (dash) ctx.setLineDash(dash);
    if (glow && GLOW) { ctx.shadowColor = color; ctx.shadowBlur = 10; }
    ctx.beginPath();
    for (var i = 0; i < pts.length; i++) i ? ctx.lineTo(pts[i][0], pts[i][1]) : ctx.moveTo(pts[i][0], pts[i][1]);
    ctx.stroke(); ctx.restore();
  }
  function text(txt, x, y, align, color, alpha, font) {
    ctx.save(); ctx.globalAlpha = alpha; ctx.fillStyle = color; ctx.textAlign = align || 'left';
    ctx.font = font || 'italic 15px "Iowan Old Style", Palatino, Georgia, serif'; ctx.fillText(txt, x, y); ctx.restore();
  }
  function axes(alpha) {                  // the left axis and the baseline
    ctx.save(); ctx.globalAlpha = alpha; ctx.strokeStyle = C.axis; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(L, T); ctx.lineTo(L, H - B); ctx.lineTo(W - R, H - B); ctx.stroke(); ctx.restore();
  }
  function ticks(list, xOf, yOf, align, alpha) {   // small sans tick labels
    ctx.save(); ctx.globalAlpha = alpha; ctx.fillStyle = C.text; ctx.font = '12px Inter, -apple-system, sans-serif';
    ctx.textAlign = align;
    list.forEach(function (t) { ctx.fillText(t[1], xOf(t[0]), yOf(t[0])); });
    ctx.restore();
  }

  /* step 1: the running share of sixes against the number of rolls */
  function drawShare(upto, alpha) {
    var lo = 0, hi = 0.5, k = Math.max(1, Math.floor(upto));
    function ux(i) { return i / (NR - 1); }
    axes(alpha);
    // the limit 1/6 as a dashed guide
    var y6 = fy(1 / 6, lo, hi);
    stroke([[L, y6], [W - R, y6]], C.text, 1, .45 * alpha, false, [4, 5]);
    text('1/6', W - R, y6 - 8, 'right', C.text, alpha);
    ticks([[0, '0'], [.25, '0.25'], [.5, '0.5']], function () { return L - 8; },
          function (v) { return fy(v, lo, hi) + 4; }, 'right', alpha);
    ticks([[1, '1'], [200, '200'], [400, '400'], [600, '600']], function (i) { return fx(ux(i - 1)); },
          function () { return H - B + 16; }, 'center', alpha);
    text('rolls n', W - R, H - B + 34, 'right', C.text, alpha);
    // the trace of n6/n up to the current roll
    var pts = [];
    for (var i = 0; i < k; i++) pts.push([fx(ux(i)), fy(SHARE[i], lo, hi)]);
    stroke(pts, C.cyan, 2, alpha, true);
    ctx.save(); ctx.globalAlpha = alpha; ctx.fillStyle = C.cyan;
    if (GLOW) { ctx.shadowColor = C.cyan; ctx.shadowBlur = 12; }
    ctx.beginPath(); ctx.arc(pts[k - 1][0], pts[k - 1][1], 4.5, 0, 7); ctx.fill(); ctx.restore();
    text('n₆/n', L + 8, T + 2, 'left', C.cyan, alpha);
    // the last twelve faces along the top, the sixes lit
    var from = Math.max(0, k - 12), cell = (W - L - R - 56) / 12;   // clear of the n6/n label
    for (var j = from; j < k; j++) {
      var x = W - R - (k - j - .5) * cell;
      text(String(ROLLS[j]), x, T + 2, 'center', ROLLS[j] === 6 ? C.cyan : C.text,
           alpha * (ROLLS[j] === 6 ? 1 : .55), '500 13px Inter, -apple-system, sans-serif');
    }
  }

  /* steps 2 and 3: the PMF of the sum of n dice, n possibly fractional */
  var WMAX = 6 * NMAX, PHI = 0.18;
  function wx(w) { return fx((w + .5) / (WMAX + 1)); }
  function pmfAt(nf, w) {                 // blend of the two neighbouring PMFs
    var a = Math.floor(nf), b = Math.min(NMAX, a + 1), t = nf - a;
    var pa = PMF[a][w] || 0, pb = PMF[b][w] || 0;
    return pa + (pb - pa) * t;
  }
  function drawSum(nf, alpha) {
    var lo = 0, hi = PHI, bw = (W - L - R) / (WMAX + 1);
    // faint grid at every 0.05
    ctx.save(); ctx.globalAlpha = alpha; ctx.strokeStyle = C.grid; ctx.lineWidth = 1; ctx.beginPath();
    for (var g = .05; g < hi; g += .05) { var gy = Math.round(fy(g, lo, hi)) + .5; ctx.moveTo(L, gy); ctx.lineTo(W - R, gy); }
    ctx.stroke(); ctx.restore();
    axes(alpha);
    ticks([[0, '0'], [.05, '0.05'], [.1, '0.10'], [.15, '0.15']], function () { return L - 8; },
          function (v) { return fy(v, lo, hi) + 4; }, 'right', alpha);
    var wt = []; for (var w0 = 0; w0 <= WMAX; w0 += 8) wt.push([w0, String(w0)]);
    ticks(wt, wx, function () { return H - B + 16; }, 'center', alpha);
    text('w', W - R, H - B + 34, 'right', C.text, alpha);
    // the bars
    ctx.save(); ctx.globalAlpha = alpha; ctx.fillStyle = C.green;
    if (GLOW) { ctx.shadowColor = C.green; ctx.shadowBlur = 8; }
    for (var w = 0; w <= WMAX; w++) {
      var p = pmfAt(nf, w); if (p <= 0) continue;
      var y = fy(p, lo, hi);
      ctx.fillRect(wx(w) - bw * .36, y, bw * .72, H - B - y);
    }
    ctx.restore();
    // P_W(w), with the subscript set small and low
    text('P', L + 8, T + 12, 'left', C.green, alpha);
    text('W', L + 18, T + 16, 'left', C.green, alpha, 'italic 11px "Iowan Old Style", Palatino, Georgia, serif');
    text('(w)', L + 29, T + 12, 'left', C.green, alpha);
  }
  function drawMoments(n, g, alpha) {     // E[W] and the ±σ bracket on the n-dice PMF
    var lo = 0, hi = PHI, mu = 3.5 * n, sd = Math.sqrt(35 * n / 12);
    var x0 = wx(mu), top = fy(PMF[n][Math.round(mu)] * 1.25, lo, hi);
    ctx.save(); ctx.globalAlpha = alpha * g; ctx.strokeStyle = C.red; ctx.lineWidth = 1.4; ctx.setLineDash([3, 4]);
    ctx.beginPath(); ctx.moveTo(x0, H - B); ctx.lineTo(x0, top); ctx.stroke(); ctx.restore();
    // the bracket from μ − σ to μ + σ, opening out from the mean
    var o = ease(clamp((g - .3) / .7)), xa = wx(mu - sd * o), xb = wx(mu + sd * o), yb = top + 18;
    stroke([[xa, yb - 5], [xa, yb], [xb, yb], [xb, yb - 5]], C.red, 1.8, alpha * clamp(g / .3), true);
    text('E[W]', x0, top - 8, 'center', C.red, alpha * g);
    if (o > .6) text('±σ', xb + 8, yb + 4, 'left', C.red, alpha * (o - .6) / .4);
  }

  function render() {
    if (!W) size();
    var p = progress();
    var sa = clamp(p / .34), sb = clamp((p - .36) / .28), sc = clamp((p - .68) / .3);
    var s = p < .35 ? 0 : p < .67 ? 1 : 2;
    var upto = UP0 + ease(sa) * (NR - UP0);
    var nf = 1 + ease(sb) * (NMAX - 1);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    var aA = 1 - ease(clamp((p - .3) / .08)), bA = ease(clamp((p - .33) / .08));
    if (aA > 0) drawShare(upto, aA);
    if (bA > 0) drawSum(nf, bA);
    var g = ease(clamp(sc / .6));
    if (g > 0) drawMoments(NMAX, g, 1);
    var k = Math.floor(upto), n = s === 2 ? NMAX : Math.round(nf);
    if (window.onFig) window.onFig({
      p: p, s: s, sa: sa, sb: sb, sc: sc,
      rolls: k, share: SHARE[k - 1],
      n: n, mean: 3.5 * n, sd: Math.sqrt(35 * n / 12)
    });
  }

  var queued = false;
  function queue() { if (!queued) { queued = true; requestAnimationFrame(function () { queued = false; render(); }); } }
  window.addEventListener('scroll', queue, { passive: true });
  window.addEventListener('resize', function () { size(); queue(); });
  size(); render();
})();
