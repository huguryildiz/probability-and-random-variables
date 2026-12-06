/* ==========================================================================
   Module 7 laboratories.

   PE · Event and conditional model — a family of Modules 3 and 4 and an
        interval event B (or its complement): the kept part divided by P(B).
   EB · Conditional mean and variance — a Gaussian given a one-sided or a
        two-sided event: E[X|B], Var[X|B] and whether the spread rises.
   JB · Joint model given an event — a table or a density on [0,2]^2 cut to
        B; E[XY|B] against E[X|B] E[Y|B].
   RV · Slice and conditional density — the slice of a joint density at a
        value, before and after the division by its area.
   IE · The curve E[X|Y=y] and its weights — the full weighted mean, the
        unweighted average of the curve on a window and the weighted one.

   Every number is computed from the definitions when the reader moves a
   control. Each laboratory exposes `calc`, the routine its readouts use, in
   the integer units of its sliders, so verify/verify_labs_m7.py can sweep
   many states. A state where the conditioning event or value has
   probability or density 0 is decided on those integers, never with a
   tolerance.

   Colour roles: the support takes no event colour; the event or the slab
   C.h; the conditional model and a computed probability C.out; X C.in, Y
   C.mid; an error C.err.
   ========================================================================== */
Object.assign(LABS, (function(){
  const T = LABS.KIT.T, M = LABS.KIT.M, GH = LABS.KIT.GH, gcd = LABS.KIT.gcd;
  const P = PLOT;
  /* Four significant figures; a value four figures hold exactly prints without trailing zeros. */
  const sig4 = (v, s) => Math.abs(v - +s) <= 1e-12*Math.abs(v) ? String(+s) : s;
  /* A large or small value as a mantissa and a power of ten, in TeX. */
  const sciT = v => { const x = v.toExponential(3), [m, e] = x.split('e');
    return `${sig4(v, x) === x ? m : String(+m)}\\times10^{${+e}}`; };
  /* A decimal as plain text; a value within 1e-12 of zero prints 0; a huge one in powers of ten. */
  const N = v => !isFinite(v) ? '\\infty' : Math.abs(v) < 1e-12 ? '0' : Math.abs(v) >= 1e5 ? sciT(v) : sig4(v, v.toPrecision(4));
  /* "=" before a value that four figures hold exactly, "\approx" before a rounded one. */
  const isEx = v => Math.abs(v) < 1e5 && Math.abs(v - +N(v)) <= 1e-12*Math.max(1, Math.abs(v));
  const eqv = v => (isEx(v) ? '=' : '\\approx') + N(v);
  /* A probability in TeX: four figures, a power of ten below 0.001; just below 1 keeps its figures. */
  const pTeX = v => {
    if(v === 0) return '0';
    if(Math.abs(v) >= 0.001) return v < 1 && N(v) === '1' ? '1.000' : N(v);
    return sciT(v);
  };
  /* "=" or "\approx" before a probability as pTeX writes it. */
  const peq = v => (v === 0 || (Math.abs(v) >= 0.001 && isEx(v)) ? '=' : '\\approx') + pTeX(v);
  /* A reduced slash fraction with its decimal, "=" when exact, "\approx" when rounded. */
  const fracApx = (n, d) => { if(d < 0){ n = -n; d = -d; } const g = gcd(n, d) || 1, a = n/g, b = d/g;
    return b === 1 ? String(a) : `${a}/${b}${eqv(a/b)}`; };
  /* A reduced fraction as a small TeX fraction, or an integer. */
  const sfr = (n, d) => { if(d < 0){ n = -n; d = -d; } if(n === 0) return '0';
    const g = gcd(n, d) || 1, a = Math.abs(n)/g, b = d/g;
    return (n < 0 ? '-' : '') + (b === 1 ? String(a) : `\\tfrac{${a}}{${b}}`); };
  /* Clamp v into [lo, hi]; a value that is not a number falls to lo. */
  const clamp = (v, lo, hi) => isFinite(v) ? Math.min(hi, Math.max(lo, v)) : lo;
  /* A word set in the readout as TeX text, so no bare word reaches a number cell. */
  const W_ = s => T(`\\text{${s}}`);
  /* A value in parentheses when it is negative, for a formula. */
  const par = v => v < 0 ? `(${N(v)})` : N(v);

  /* The phone layout is one column, so each figure has a narrow variant. */
  const PHONE = () => APP.state.layout === 'phone';
  /* A grid span on the wide stage; the phone layout is one column. */
  const sp = s => PHONE() ? null : s;
  /* One legend entry: a swatch in a signal colour and a TeX label. */
  const L = (c, l, extra) => `<i class="lg-${c}${extra ? ' ' + extra : ''}">${T(l, false)}</i>`;
  /* A figure and its legend: inside the plot on the wide stage, under it on a phone. */
  const withLegend = (svg, lg, ph) => ph
    ? `<div class="plot-wrap">${svg}</div><div class="legend">${lg}</div>`
    : `<div class="plot-wrap">${svg}<div class="legend in-plot">${lg}</div></div>`;
  /* A figure with its legend under it, as one block, so it fills one cell of a pair. */
  const under = (svg, lg) => `<div><div class="plot-wrap">${svg}</div><div class="legend">${lg}</div></div>`;
  /* Two figures side by side on the wide stage, one above the other on a phone. */
  const pair = (a, b, ph) => ph ? `${a}${b}`
    : `<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px;align-items:end">${a}${b}</div>`;
  /* A readout whose cells grow to fill each row. */
  const flowRO = (dl, ph, basis) => { dl.style.display = 'flex'; dl.style.flexWrap = 'wrap';
    dl.querySelectorAll(':scope > div').forEach(d => { d.style.flex = ph ? '1 1 40%' : `1 1 ${basis || 22}%`; }); };
  /* A segmented control whose buttons wrap onto rows and grow to fill them. */
  const segWrap = (name, items) => `<span class="seg" style="display:flex;flex-wrap:wrap;width:100%">${
    items.map(([v, txt]) => `<button data-seg="${name}" data-val="${v}" style="flex:1 1 auto;padding:8px 10px">${txt}</button>`).join('')}</span>`;
  /* An equation wider than its card after a redraw is set smaller here. */
  const fitEqs = root => root.querySelectorAll('.eq').forEach(eq => {
    const ms = eq.querySelectorAll('.katex-display > .katex');
    for(let pass=0; pass<4 && ms.length && eq.scrollWidth > eq.clientWidth + 1; pass++){
      const em = parseFloat(ms[0].style.fontSize) || 1.30;
      const next = Math.max(0.75, em * eq.clientWidth / eq.scrollWidth * 0.96);
      ms.forEach(m => m.style.fontSize = next.toFixed(3) + 'em');
      if(next === 0.75) break;
    }
  });
  /* Mark the pressed button of each segmented control. */
  const pressSeg = (root, name, val) => root.querySelectorAll(`[data-seg="${name}"]`)
    .forEach(b => b.setAttribute('aria-pressed', String(b.dataset.val === val)));
  /* Set a slider and the value printed beside it. */
  const putSlider = (root, key, v, txt) => {
    const s = root.querySelector(`[data-v="${key}"]`); if(s) s.value = v;
    const o = root.querySelector(`[data-out="${key}"]`); if(o) o.textContent = txt != null ? txt : N(v);
  };
  /* Set the range and the step of a slider. */
  const rangeOf = (root, key, lo, hi, step) => { const s = root.querySelector(`[data-v="${key}"]`);
    if(s){ s.min = lo; s.max = hi; if(step) s.step = step; } };
  /* Show or hide a control block. */
  const showCtrl = (root, name, on) => root.querySelectorAll(`[data-ctl="${name}"]`)
    .forEach(c => { c.style.display = on ? '' : 'none'; });
  /* One slider control. */
  const slider = (key, label, min, max, step, v, aria, ctl, span) =>
    `<div class="ctrl"${ctl ? ` data-ctl="${ctl}"` : ''}${span ? ` style="grid-column:${span}"` : ''}><label><span data-lbl="${key}">${label}</span> <span class="val" data-out="${key}">${v}</span></label>
       <input type="range" data-v="${key}" min="${min}" max="${max}" step="${step}" value="${v}" aria-label="${aria}"></div>`;
  /* A control holding a segmented choice across the whole row; `ctl` lets it be hidden. */
  const segCtrl = (label, name, items, span, ctl) =>
    `<div class="ctrl"${ctl ? ` data-ctl="${ctl}"` : ''} style="grid-column:${sp(span || '1/-1') || 'auto'}"><label><span>${label}</span></label>${segWrap(name, items)}</div>`;
  /* The layout of every laboratory here: figures and a card on the left,
     controls, readouts and cards on the right. */
  const SHELL = right => `
        <div class="cols c-7-5" style="gap:44px">
          <div class="col stack"><div class="plots" style="display:flex;flex-direction:column;gap:6px"></div>
            <div class="derive stack under"></div></div>
          <div class="col stack">${right}</div></div>`;
  /* The right column: key equation, controls in `cols` columns, readouts, cards. */
  const RIGHT = (cols, ctrls) => `
            <div class="lab-eq eq key" style="padding:14px 20px"></div>
            <div class="ctrls" style="align-items:end;grid-template-columns:repeat(${PHONE() ? 1 : cols},minmax(0,1fr))">${ctrls}</div>
            <dl class="readout ro"></dl>
            <div class="derive stack"></div>`;
  /* Write the three text areas of a laboratory. */
  const cards = (root, top, bottom) => {
    const [t, u] = Array.isArray(top) ? top : [top, ''];
    root.querySelector('.derive:not(.under)').innerHTML = M(t);
    root.querySelector('.under').innerHTML = M(u + bottom);
  };
  /* A labelled equation card. */
  const eqCard = (label, tex) => `<div class="eq"><span class="eq-label">${label}</span>${T(tex, true)}</div>`;
  /* A note card of a kind with a heading. */
  const note = (kind, head, html) => `<div class="note ${kind}"><span class="note-h">${head}</span>${html}</div>`;

  /* ---- plotting on axes ------------------------------------------------
     PLOT puts the vertical axis at x = 0 whenever 0 is in range, so every x
     is drawn shifted by SH and the axis stays at the left edge. */
  const SH = 1000;
  const X_ = v => v + SH;
  /* about n round ticks from lo to hi */
  function ticksOf(lo, hi, n){
    const raw = (hi - lo)/n, p = Math.pow(10, Math.floor(Math.log10(raw))), m = raw/p;
    const st = (m < 1.5 ? 1 : m < 3 ? 2 : m < 7 ? 5 : 10)*p, t = [];
    for(let k = Math.ceil(lo/st - 1e-9); k*st <= hi + 1e-9*st; k++) t.push(+(k*st).toPrecision(12));
    return t;
  }
  /* A frame in plain coordinates: sx, sy map a value to pixels. */
  function frame(o){
    const ph = PHONE();
    const a = P.Axes({ w:o.w, h:o.h, xr:o.xr.map(X_), yr:o.yr,
      xlabel:o.xlabel || 'x', ylabel:o.ylabel,
      xticksOverride:o.xt.map(X_), xtickfmt:v => N(+(v - SH).toPrecision(10)),
      yticksOverride:o.yt, ytickfmt:v => N(v), zeroAxes:false, arrows:false, xnameDrop:46*P.labelScale(), pad:o.pad || { l:ph ? 54 : 66, r:16, t:24, b:40 } });
    return { a, lo:o.xr[0], hi:o.xr[1], ylo:o.yr[0], yhi:o.yr[1], sx:x => a.sx(X_(x)), sy:y => a.sy(y) };
  }
  /* x values from lo to hi, on each side of every break, so a corner stays sharp */
  function samples(lo, hi, brk, n){
    const cuts = [lo, ...(brk || []).filter(b => b > lo && b < hi).sort((p, q) => p - q), hi];
    const eps = (hi - lo)*1e-7, xs = [];
    for(let k=0;k<cuts.length-1;k++){
      const s = k ? cuts[k] + eps : cuts[k], e = k < cuts.length-2 ? cuts[k+1] - eps : cuts[k+1];
      for(let i=0;i<=(n || 120);i++) xs.push(s + (e - s)*i/(n || 120));
    }
    return xs;
  }
  /* a curve y = f(x) from lo to hi (the whole frame by default), clipped at the top */
  const trace = (F, f, brk, o, lo, hi) => F.a.poly(samples(lo != null ? lo : F.lo, hi != null ? hi : F.hi, brk)
    .map(x => [X_(x), Math.min(f(x), F.yhi*1.02)]), o || {});
  /* the area under f from lo to hi, tinted in a signal colour */
  function shade(F, f, lo, hi, brk, col, op){
    lo = Math.max(lo, F.lo); hi = Math.min(hi, F.hi);
    if(!(hi > lo)) return;
    const xs = samples(lo, hi, brk, 90);
    const d = `M${F.sx(lo).toFixed(2)},${F.sy(0).toFixed(2)}` + xs.map(x => `L${F.sx(x).toFixed(2)},${F.sy(Math.min(f(x), F.yhi*1.02)).toFixed(2)}`).join('')
      + `L${F.sx(hi).toFixed(2)},${F.sy(0).toFixed(2)}Z`;
    F.a.raw(`<path d="${d}" ${PFIG.tint(col, op || 0.3)} stroke="none"/>`);
  }
  /* a dashed vertical line at x from y0 to y1 */
  const drop = (F, x, y0, y1, col, w) => F.a.raw(`<line x1="${F.sx(x).toFixed(2)}" y1="${F.sy(y0).toFixed(2)}" x2="${F.sx(x).toFixed(2)}"`
    + ` y2="${F.sy(y1).toFixed(2)}" stroke="${col}" stroke-width="${w || 1.8}" stroke-dasharray="6 4"/>`);
  /* a dashed horizontal line at y from x0 to x1 */
  const hdash = (F, y, x0, x1, col) => F.a.raw(`<line x1="${F.sx(x0).toFixed(2)}" y1="${F.sy(y).toFixed(2)}" x2="${F.sx(x1).toFixed(2)}"`
    + ` y2="${F.sy(y).toFixed(2)}" stroke="${col}" stroke-width="2" stroke-dasharray="7 5"/>`);
  /* a dot at (x, y) */
  const dot = (F, x, y, col, r) => F.a.raw(`<circle cx="${F.sx(x).toFixed(2)}" cy="${F.sy(y).toFixed(2)}" r="${r || 5.4}" fill="${col}" stroke="${P.COL.plate}" stroke-width="1.4"/>`);
  /* one stem with a round tip at (x, p) */
  const stem = (F, x, p, col, wd) => { F.a.raw(`<line x1="${F.sx(x).toFixed(2)}" y1="${F.sy(0).toFixed(2)}" x2="${F.sx(x).toFixed(2)}" y2="${F.sy(p).toFixed(2)}" stroke="${col}" stroke-width="${wd || 2.4}"/>`);
    F.a.raw(`<circle cx="${F.sx(x).toFixed(2)}" cy="${F.sy(p).toFixed(2)}" r="${wd ? 4.2 : 5.4}" fill="${col}"/>`); };
  /* a tinted band from x0 to x1 and up to y, behind stems */
  const band = (F, x0, x1, y, col) => F.a.raw(`<rect x="${F.sx(x0).toFixed(2)}" y="${F.sy(y).toFixed(2)}" width="${(F.sx(x1) - F.sx(x0)).toFixed(2)}"`
    + ` height="${(F.sy(0) - F.sy(y)).toFixed(2)}" ${PFIG.tint(col, 0.22)} stroke="none"/>`);
  /* the top of a y axis: 1.25 times the largest value, never 0 */
  const topOf = vs => 1.25*Math.max(1e-12, ...vs.filter(v => isFinite(v)));

  /* Gauss–Legendre nodes and weights of order n, built once */
  const GL = new Map();
  function gl(n){ if(GL.has(n)) return GL.get(n);
    const x = [], w = [];
    for(let i=1;i<=n;i++){ let z = Math.cos(Math.PI*(i - 0.25)/(n + 0.5)), dp, z1;
      do{ let p1 = 1, p2 = 0; for(let j=1;j<=n;j++){ const p3 = p2; p2 = p1; p1 = ((2*j - 1)*z*p2 - (j - 1)*p3)/j; }
        dp = n*(z*p1 - p2)/(z*z - 1); z1 = z; z = z1 - p1/dp; }while(Math.abs(z - z1) > 1e-15);
      x.push(z); w.push(2/((1 - z*z)*dp*dp)); }
    GL.set(n, { x, w }); return { x, w }; }
  /* the integral of a smooth f over [a, b], order doubled until two results agree */
  function integ(f, a, b){
    if(!(b > a)) return 0;
    let prev = null;
    for(let n=16;n<=256;n*=2){ const { x, w } = gl(n); let s = 0;
      for(let i=0;i<n;i++) s += w[i]*f(a + (b - a)*(x[i] + 1)/2);
      s *= (b - a)/2;
      if(prev !== null && Math.abs(s - prev) <= 1e-14*Math.max(1e-300, Math.abs(s))) return s;
      prev = s; }
    return prev;
  }
  /* the integral over [a, b] cut at the breaks and into k equal pieces between them */
  function integP(f, a, b, brk, k){
    if(!(b > a)) return 0;
    const cuts = [a, ...(brk || []).filter(c => c > a && c < b).sort((p, q) => p - q), b];
    let s = 0;
    for(let i=0;i<cuts.length-1;i++){ const n = k || 1, h = (cuts[i+1] - cuts[i])/n;
      for(let j=0;j<n;j++) s += integ(f, cuts[i] + j*h, j === n - 1 ? cuts[i+1] : cuts[i] + (j + 1)*h); }
    return s;
  }

  /* ---- erfc, written for this course (as in the Module 4 laboratories) ----
     erfc(x) = t g(t) e^{-x^2} with t = 1/(1 + x/2) for x >= 0, g a degree-14
     polynomial; relative error below 2e-10 for 0 <= x <= 26.5. */
  const EC = [0.28209479174296326, 0.2820948063868649, 0.2468318144183533, 0.17634302632114,
    0.08322875054709844, 0.00024081570967811157, -0.08285023955728109, 0.04057014259511198,
    -0.215869622698799, 0.3092424492789723, 0.018486810670689142, -0.3759152697724403,
    0.36115577876336985, -0.15022443866394283, 0.024570384372098974];
  /* t g(t), so that erfc(x) = tg(x) e^{-x^2} for x >= 0 */
  const tg = x => { const t = 1/(1 + 0.5*x); let g = 0;
    for(let i = EC.length - 1; i >= 0; i--) g = g*t + EC[i];
    return t*g; };
  const erfc = x => x >= 0 ? tg(x)*Math.exp(-x*x) : 2 - tg(-x)*Math.exp(-x*x);
  /* Q(z) = P(Z > z) and Phi(z) = P(Z <= z), each accurate in its own far tail */
  const Qz = z => z === Infinity ? 0 : z === -Infinity ? 1 : 0.5*erfc(z/Math.SQRT2);
  const Phz = z => z === Infinity ? 1 : z === -Infinity ? 0 : 0.5*erfc(-z/Math.SQRT2);
  /* the standard normal density */
  const phi = z => Math.exp(-z*z/2)/Math.sqrt(2*Math.PI);
  /* ln k! for k up to 800 */
  const LF = [0]; for(let k=1;k<=800;k++) LF.push(LF[k-1] + Math.log(k));

  /* =======================================================================
     PE · EVENT AND CONDITIONAL MODEL
     Families of Modules 3 and 4 with the parameter grids of their own
     laboratories: n in 1..20, p in hundredths, alpha in tenths; uniform ends
     in halves, rate in hundredths, mu and sigma in tenths. The event is
     B = [a, b] or its complement. a, b, a second interval C = [c1, c2] and a
     point x lie on the grid of the display range: integers for a discrete
     family, halves for a continuous one. P(B) = 0 happens only for a
     continuous [a, a], the complement of the whole uniform support, and the
     complement of {0..n} for the binomial; each is decided on the integers.
     ======================================================================= */
  const PE = (() => {
    const FAMS = { bin:'binomial', geo:'geometric', poi:'Poisson', uni:'uniform', exp:'exponential', gau:'Gaussian' };
    const DISC = { bin:true, geo:true, poi:true };
    let st = { fam:'bin', n:10, p:30, al:15, ua:-2, ub:6, lam:50, mu:10, sg:20, ev:'in', a:4, b:10, c1:5, c2:7, x:4 };

    /* the model of a state: grid range, the PMF or PDF and the probability of a closed interval */
    function model(s){
      const disc = !!DISC[s.fam], u = disc ? 1 : 0.5;
      let lo, hi, f, Pr, name, brk = [], tail = false;
      if(s.fam === 'bin'){
        const n = s.n, p = s.p/100;
        lo = 0; hi = n; name = `\\text{binomial}\\,(${n},\\,${N(p)})`;
        f = k => k >= 0 && k <= n && k === Math.round(k) ? Math.exp(LF[n] - LF[k] - LF[n - k] + k*Math.log(p) + (n - k)*Math.log1p(-p)) : 0;
        Pr = (l, h) => { let t = 0; for(let k = Math.max(0, Math.ceil(l)); k <= Math.min(n, Math.floor(h)); k++) t += f(k); return t; };
      } else if(s.fam === 'geo'){
        const p = s.p/100;
        lo = 1; hi = 30; tail = true; name = `\\text{geometric}\\,(${N(p)})`;
        f = k => k >= 1 && k === Math.round(k) ? p*Math.exp((k - 1)*Math.log1p(-p)) : 0;
        // a finite piece is summed; the tail beyond is (1-p)^(l-1) in closed form
        Pr = (l, h) => { const l1 = Math.max(1, Math.ceil(l));
          if(h === Infinity) return Math.exp((l1 - 1)*Math.log1p(-p));
          let t = 0; for(let k = l1; k <= Math.floor(h); k++) t += f(k); return t; };
      } else if(s.fam === 'poi'){
        const al = s.al/10;
        lo = 0; hi = 30; tail = true; name = `\\text{Poisson}\\,(${N(al)})`;
        f = k => k >= 0 && k === Math.round(k) && k <= 800 ? Math.exp(-al + k*Math.log(al) - LF[k]) : 0;
        // an infinite piece is summed term by term until the terms vanish
        Pr = (l, h) => { const l1 = Math.max(0, Math.ceil(l)), h1 = h === Infinity ? l1 + 700 : Math.floor(h);
          let t = 0; for(let k = l1; k <= h1; k++) t += f(k); return t; };
      } else if(s.fam === 'uni'){
        const A = s.ua/2, B = s.ub/2;
        lo = s.ua; hi = s.ub; brk = [A, B]; name = `\\text{uniform}\\,(${N(A)},\\,${N(B)})`;
        f = x => x >= A && x <= B ? 1/(B - A) : 0;
        Pr = (l, h) => Math.max(0, Math.min(h, B) - Math.max(l, A))/(B - A);
      } else if(s.fam === 'exp'){
        const lam = s.lam/100;
        lo = 0; hi = Math.floor(1200/s.lam); brk = [0]; tail = true; name = `\\text{exponential}\\,(\\lambda=${N(lam)})`;
        f = x => x >= 0 ? lam*Math.exp(-lam*x) : 0;
        Pr = (l, h) => { const l1 = Math.max(0, l); if(h < l1) return 0;
          return h === Infinity ? Math.exp(-lam*l1) : Math.exp(-lam*l1)*(-Math.expm1(-lam*(h - l1))); };
      } else {
        const mu = s.mu/10, sg = s.sg/10;
        lo = Math.ceil((2*s.mu - 8*s.sg)/10); hi = Math.floor((2*s.mu + 8*s.sg)/10); tail = true;
        name = `\\text{Gaussian}\\,(${N(mu)},\\,${N(sg)})`;
        f = x => phi((x - mu)/sg)/sg;
        // the tail an interval sits in decides which of Q and Phi keeps its figures
        Pr = (l, h) => { if(h < l) return 0; const zl = (l - mu)/sg, zh = (h - mu)/sg;
          if(zl >= 0) return Qz(zl) - Qz(zh); if(zh <= 0) return Phz(zh) - Phz(zl); return 1 - Phz(zl) - Qz(zh); };
      }
      // the drawn range of values
      let xr;
      if(disc) xr = [lo - 0.7, hi + 0.7];
      else if(s.fam === 'uni'){ const w = (s.ub - s.ua)/2; xr = [s.ua/2 - 0.15*w, s.ub/2 + 0.15*w]; }
      else if(s.fam === 'exp'){ const E = 600/s.lam; xr = [-0.04*E, E]; }
      else xr = [s.mu/10 - 4*s.sg/10, s.mu/10 + 4*s.sg/10];
      return { disc, u, lo, hi, f, Pr, name, brk, tail, xr };
    }

    /* every value of a state: P(B), the total of the conditional model, the
       conditional PMF or PDF at x, F_{X|B}(x), P(X in C | B) and the kept mass not drawn */
    function calc(s){
      const Mo = model(s), u = Mo.u, a = s.a*u, b = s.b*u, x = s.x*u, c1 = s.c1*u, c2 = s.c2*u;
      // B as closed pieces of values; the complement of a discrete [a, b] is {k < a} and {k > b}
      const B = s.ev === 'in' ? [[a, b]] : Mo.disc ? [[-Infinity, a - 1], [b + 1, Infinity]] : [[-Infinity, a], [b, Infinity]];
      const clip = (l, h) => B.reduce((t, [p, q]) => { const L1 = Math.max(p, l), H1 = Math.min(q, h); return L1 <= H1 ? t + Mo.Pr(L1, H1) : t; }, 0);
      const zero = Mo.disc ? (s.ev === 'out' && s.fam === 'bin' && s.a === 0 && s.b === s.n)
        : s.ev === 'in' ? s.a === s.b : (s.fam === 'uni' && s.a === s.ua && s.b === s.ub);
      const PB = zero ? 0 : clip(-Infinity, Infinity);
      const inB = v => s.ev === 'in' ? (v >= a && v <= b) : (v < a || v > b);
      // the drawn range in values, and the kept mass outside it
      const vlo = Mo.disc ? Mo.lo*u : Mo.xr[0], vhi = Mo.disc ? Mo.hi*u : Mo.xr[1];
      const beyond = Mo.disc ? clip(-Infinity, vlo - 1) + clip(vhi + 1, Infinity) : clip(-Infinity, vlo) + clip(vhi, Infinity);
      if(zero) return { valid:false, PB:0, beyond:0, lo:Mo.lo, hi:Mo.hi };
      // the total of the conditional model: its drawn part added or integrated, then the part beyond
      let drawn = 0;
      if(Mo.disc){ for(let k = Mo.lo; k <= Mo.hi; k++) if(inB(k)) drawn += Mo.f(k); }
      else B.forEach(([p, q]) => { const L1 = Math.max(p, vlo), H1 = Math.min(q, vhi); drawn += integP(Mo.f, L1, H1, Mo.brk, 4); });
      const total = (drawn + beyond)/PB;
      const px = inB(x) ? Mo.f(x)/PB : 0;
      return { valid:true, PB, total, px, F:clip(-Infinity, x)/PB, PC:clip(c1, c2)/PB, beyond, lo:Mo.lo, hi:Mo.hi };
    }

    /* the event and the second interval reset to the same places in a new range */
    function resetEvent(Mo){
      const w = Mo.hi - Mo.lo;
      st.a = Mo.lo + Math.round(0.4*w); st.b = Mo.hi;
      st.c1 = Math.min(Mo.hi, st.a + 1); st.c2 = Math.min(Mo.hi, st.a + 3); st.x = st.a;
    }

    function draw(root){
      st.n = clamp(st.n, 1, 20); st.p = clamp(st.p, 1, 99); st.al = clamp(st.al, 1, 100);
      st.ua = clamp(st.ua, -10, 19); st.ub = clamp(st.ub, st.ua + 1, 20);
      st.lam = clamp(st.lam, 10, 300); st.mu = clamp(st.mu, -100, 100); st.sg = clamp(st.sg, 2, 50);
      const Mo = model(st), lo = Mo.lo, hi = Mo.hi;
      ['a', 'b', 'c1', 'c2', 'x'].forEach(k => { st[k] = clamp(st[k], lo, hi); });
      if(st.b < st.a) st.b = st.a; if(st.c2 < st.c1) st.c2 = st.c1;
      const r = calc(st), u = Mo.u, ph = PHONE(), gh = GH(root), C = P.COL, pX0 = Mo.disc ? 'P' : 'f';
      const a = st.a*u, b = st.b*u, x = st.x*u, c1 = st.c1*u, c2 = st.c2*u, v = t => N(t);
      const inB = t => st.ev === 'in' ? (t >= a && t <= b) : (t < a || t > b);
      const W = ph ? 340 : 330, H = ph ? 230 : gh(200);
      const xt = Mo.disc ? (hi - lo > 8 ? ticksOf(lo, hi, 4) : [...Array(hi - lo + 1).keys()].map(i => lo + i)) : ticksOf(Mo.xr[0], Mo.xr[1], 4);
      const yl = Mo.disc ? ['P_X(x)', 'P_{X|B}(x)'] : ['f_X(x)', 'f_{X|B}(x)'];
      const ks = Mo.disc ? [...Array(hi - lo + 1).keys()].map(i => lo + i) : [];
      // the edges of B inside the drawn range, where the conditional density jumps
      const jumps = Mo.brk.concat([a, b]);

      // top: the model faded, the part in B in amber
      const top1 = Mo.disc ? topOf(ks.map(Mo.f)) : topOf(samples(Mo.xr[0], Mo.xr[1], Mo.brk, 60).map(Mo.f));
      const Ft = frame({ w:W, h:H, xr:Mo.xr, yr:[0, top1], xlabel:'x', ylabel:yl[0], xt, yt:ticksOf(0, top1, 3) });
      if(Mo.disc) ks.forEach(k => stem(Ft, k, Mo.f(k), r.valid && inB(k) ? C.h : C.muted, r.valid && inB(k) ? null : 1.8));
      else {
        if(r.valid){ const pcs = st.ev === 'in' ? [[a, b]] : [[Mo.xr[0], a], [b, Mo.xr[1]]];
          pcs.forEach(([p, q]) => { shade(Ft, Mo.f, p, q, Mo.brk, C.h); trace(Ft, Mo.f, Mo.brk, { color:C.h }, Math.max(p, Ft.lo), Math.min(q, Ft.hi)); }); }
        trace(Ft, Mo.f, Mo.brk, { color:C.muted, dash:'6 5', width:1.6 });
      }
      [a, b].forEach(e => drop(Ft, e, 0, top1*0.94, C.h, 1.4));
      const lgT = `${L('slate', yl[0])}${L('h', 'B')}`;
      const topFig = under(Ft.a.svg(), lgT);
      let plots = topFig;

      if(r.valid){
        // bottom: the conditional model in green, the stems or area of C, and the point x
        const g = t => inB(t) ? Mo.f(t)/r.PB : 0;
        const top2 = Mo.disc ? topOf(ks.map(g)) : topOf(samples(Mo.xr[0], Mo.xr[1], jumps, 60).map(g));
        const Fb = frame({ w:W, h:H, xr:Mo.xr, yr:[0, top2], xlabel:'x', ylabel:yl[1], xt, yt:ticksOf(0, top2, 3) });
        if(Mo.disc){
          const inC = ks.filter(k => k >= st.c1 && k <= st.c2 && inB(k));
          if(inC.length) band(Fb, inC[0] - 0.4, inC[inC.length - 1] + 0.4, Math.max(...inC.map(g))*1.08, C.out);
          ks.forEach(k => { if(inB(k)) stem(Fb, k, g(k), C.out); });
        } else {
          shade(Fb, g, c1, c2, jumps, C.out, 0.26);
          trace(Fb, g, jumps, { color:C.out });
        }
        drop(Fb, x, 0, top2*0.94, C.in, 1.6);
        dot(Fb, x, Math.min(r.px, top2), C.out);
        plots = pair(topFig, under(Fb.a.svg(), `${L('out', `${yl[1]}=${pX0}_X(x)\\times${N(1/r.PB)}`)}${L('in', `x=${v(x)}`, 'lg-dash')}`), ph);
      }
      root.querySelector('.plots').innerHTML = plots;

      // the event in words of X
      const BT = st.ev === 'in' ? `B=\\{${v(a)}\\le X\\le ${v(b)}\\}` : `B=\\{X<${v(a)}\\}\\cup\\{X>${v(b)}\\}`;
      const pX = Mo.disc ? 'P' : 'f';
      root.querySelector('.lab-eq').innerHTML = T(`\\begin{gathered}X\\ ${Mo.name},\\quad ${BT}\\\\${pX}_{X|B}(x)=\\frac{${pX}_X(x)}{P(B)},\\ x\\in B\\end{gathered}`, true);
      const dl = root.querySelector('.ro'), no = W_('no conditional model');
      dl.innerHTML = M(`
        <div><dt>$P(B)$</dt><dd class="okv">${T(pTeX(r.PB))}</dd></div>
        <div><dt>${Mo.disc ? 'Sum of $P_{X|B}$' : 'Area under $f_{X|B}$'}</dt><dd>${r.valid ? T(N(r.total)) : no}</dd></div>
        <div><dt>$${pX}_{X|B}(${v(x)})$</dt><dd class="okv">${r.valid ? T(pTeX(r.px)) : no}</dd></div>
        <div><dt>$F_{X|B}(${v(x)})$</dt><dd>${r.valid ? T(pTeX(r.F)) : no}</dd></div>
        <div><dt>$P(${v(c1)}\\le X\\le ${v(c2)}\\mid B)$</dt><dd>${r.valid ? T(pTeX(r.PC)) : no}</dd></div>`);
      flowRO(dl, ph, 30);

      // the two moves: the kept part added up, then the division
      const sumT = Mo.disc
        ? (st.ev === 'in' ? `\\textstyle\\sum_{k=${st.a}}^{${st.b}}P_X(k)` : `\\textstyle\\sum_{k<${st.a}}P_X(k)+\\sum_{k>${st.b}}P_X(k)`)
        : (st.ev === 'in' ? `\\int_{${v(a)}}^{${v(b)}}f_X(x)\\,dx` : `\\int_{-\\infty}^{${v(a)}}f_X(x)\\,dx+\\int_{${v(b)}}^{\\infty}f_X(x)\\,dx`);
      let top, bot;
      if(!r.valid){
        top = ['', eqCard('The kept part', `P(B)=${sumT}=0`)];
        bot = note('err', 'Probability $0$', `The event has probability $0$: no conditional model. ${Mo.disc ? 'No value of $X$ is kept.' : 'A single point or an empty piece has no area.'} Widen $B$.`);
      } else {
        const fx = Mo.f(x);
        const div = inB(x)
          ? `${pX}_{X|B}(${v(x)})=\\frac{${pX}_X(${v(x)})}{P(B)}=\\frac{${pTeX(fx)}}{${pTeX(r.PB)}}${peq(r.px)}`
          : `${pX}_{X|B}(${v(x)})=0\\quad(${v(x)}\\notin B)`;
        const err = Mo.disc
          ? `Keeping $P_X(x)$ on $B$ without dividing. Those values add to $P(B)=${pTeX(r.PB)}$, not $1$.`
          : `Keeping $f_X(x)$ on $B$ without dividing. Its area is $P(B)=${pTeX(r.PB)}$, not $1$.`;
        const end = Mo.disc ? `x=${hi}` : `x=${v(Mo.xr[1])}`;
        const tl = Mo.tail ? note('def', 'Tail not drawn', `The axis ends at $${end}$${st.fam === 'gau' ? ' and starts at $x=' + v(Mo.xr[0]) + '$' : ''}. The kept mass outside it, $${pTeX(r.beyond)}$, is in $P(B)$ but not drawn.`) : '';
        // the tail note sits with the controls, the two steps under the figures
        top = [tl, eqCard('Step 1 · the kept part', `\\begin{aligned}P(B)&=${sumT}\\\\&${peq(r.PB)}\\end{aligned}`) + eqCard('Step 2 · divide by $P(B)$', div)];
        bot = note('err', 'Common error', err);
      }
      cards(root, top, bot);

      // the controls of the chosen family; the event sliders on its grid
      const disc = Mo.disc, step = disc ? 1 : 0.5;
      showCtrl(root, 'n', st.fam === 'bin'); showCtrl(root, 'p', st.fam === 'bin' || st.fam === 'geo');
      showCtrl(root, 'al', st.fam === 'poi'); showCtrl(root, 'ua', st.fam === 'uni'); showCtrl(root, 'ub', st.fam === 'uni');
      showCtrl(root, 'lam', st.fam === 'exp'); showCtrl(root, 'mu', st.fam === 'gau'); showCtrl(root, 'sg', st.fam === 'gau');
      ['a', 'b', 'c1', 'c2', 'x'].forEach(k => { rangeOf(root, k, lo*u, hi*u, step); putSlider(root, k, st[k]*u); });
      putSlider(root, 'n', st.n, String(st.n)); putSlider(root, 'p', st.p/100); putSlider(root, 'al', st.al/10);
      putSlider(root, 'ua', st.ua/2); putSlider(root, 'ub', st.ub/2); putSlider(root, 'lam', st.lam/100);
      putSlider(root, 'mu', st.mu/10); putSlider(root, 'sg', st.sg/10);
      pressSeg(root, 'fam', st.fam); pressSeg(root, 'ev', st.ev);
      fitEqs(root);
    }

    return { calc:s => calc(s), range:s => { const Mo = model(s); return [Mo.lo, Mo.hi]; }, mount(root){
      root.innerHTML = M(SHELL(RIGHT(4, `
              ${segCtrl('Family', 'fam', Object.keys(FAMS).map(k => [k, FAMS[k]]))}
              ${segCtrl('Event $B$', 'ev', [['in', '$a\\le X\\le b$'], ['out', 'outside $[a,b]$']], 'span 2')}
              ${slider('x', 'Point $x$', 0, 10, 1, 4, 'point x', null, sp('span 2'))}
              ${slider('n', 'Trials $n$', 1, 20, 1, 10, 'number of trials n', 'n', sp('span 2'))}
              ${slider('p', 'Success $p$', 0.01, 0.99, 0.01, 0.3, 'success probability p', 'p', sp('span 2'))}
              ${slider('al', 'Mean $\\alpha$', 0.1, 10, 0.1, 1.5, 'Poisson parameter alpha', 'al', sp('span 4'))}
              ${slider('ua', 'Left end', -5, 9.5, 0.5, -1, 'left end of the uniform support', 'ua', sp('span 2'))}
              ${slider('ub', 'Right end', -4.5, 10, 0.5, 3, 'right end of the uniform support', 'ub', sp('span 2'))}
              ${slider('lam', 'Rate $\\lambda$', 0.1, 3, 0.01, 0.5, 'rate lambda', 'lam', sp('span 4'))}
              ${slider('mu', 'Mean $\\mu$', -10, 10, 0.1, 1, 'mean mu', 'mu', sp('span 2'))}
              ${slider('sg', 'Std. dev. $\\sigma$', 0.2, 5, 0.1, 2, 'standard deviation sigma', 'sg', sp('span 2'))}
              ${slider('a', 'Bound $a$', 0, 10, 1, 4, 'lower bound a of the event', null, sp('span 1'))}
              ${slider('b', 'Bound $b$', 0, 10, 1, 10, 'upper bound b of the event', null, sp('span 1'))}
              ${slider('c1', '$C$ from', 0, 10, 1, 5, 'lower end of the interval C', null, sp('span 1'))}
              ${slider('c2', '$C$ to', 0, 10, 1, 7, 'upper end of the interval C', null, sp('span 1'))}`)));
      root.addEventListener('input', e => { const k = e.target.dataset.v; if(!k) return;
        const v = parseFloat(e.target.value), g = DISC[st.fam] ? 1 : 2;
        if(k === 'n') st.n = Math.round(v); else if(k === 'p') st.p = Math.round(100*v);
        else if(k === 'al') st.al = Math.round(10*v); else if(k === 'lam') st.lam = Math.round(100*v);
        else if(k === 'mu') st.mu = Math.round(10*v); else if(k === 'sg') st.sg = Math.round(10*v);
        else if(k === 'ua'){ st.ua = Math.round(2*v); if(st.ub < st.ua + 1) st.ub = st.ua + 1; }
        else if(k === 'ub'){ st.ub = Math.round(2*v); if(st.ua > st.ub - 1) st.ua = st.ub - 1; }
        // a bound moved past its partner takes the partner with it
        else if(k === 'a'){ st.a = Math.round(g*v); if(st.b < st.a) st.b = st.a; }
        else if(k === 'b'){ st.b = Math.round(g*v); if(st.a > st.b) st.a = st.b; }
        else if(k === 'c1'){ st.c1 = Math.round(g*v); if(st.c2 < st.c1) st.c2 = st.c1; }
        else if(k === 'c2'){ st.c2 = Math.round(g*v); if(st.c1 > st.c2) st.c1 = st.c2; }
        else if(k === 'x') st.x = Math.round(g*v);
        draw(root); });
      root.addEventListener('click', e => { const bt = e.target.closest('[data-seg]'); if(!bt) return;
        if(bt.dataset.seg === 'fam'){ if(st.fam !== bt.dataset.val){ st.fam = bt.dataset.val; resetEvent(model(st)); } }
        else st.ev = bt.dataset.val;
        draw(root); });
      draw(root);
      root.redraw = () => draw(root);
    }};
  })();

  /* =======================================================================
     EB · CONDITIONAL MEAN AND VARIANCE
     X Gaussian (mu, sigma), mu in 20..80 by 5, sigma in 2..20 by 1. The
     bound a = mu + k sigma/2 with k in -6..6 and c = j sigma/2 with j in
     1..6, both counted in half-sigmas so that c = sigma is reached exactly.
     In z = (x - mu)/sigma each event is a tail or a band of Z, and the
     conditional moments follow from the standard normal density phi:
       X > a:      P = Q(z), E = mu + sigma phi/Q, Var = sigma^2 (1 + z phi/Q - (phi/Q)^2)
       X < a:      P = Phi(z), E = mu - sigma phi/Phi, Var = sigma^2 (1 - z phi/Phi - (phi/Phi)^2)
       |X-mu| > c: P = 2Q(z), E = mu, Var = sigma^2 (1 + z phi/Q)
       |X-mu| < c: P = 1 - 2Q(z), E = mu, Var = sigma^2 (1 - 2 z phi/(1 - 2Q))
     ======================================================================= */
  const EB = (() => {
    const EVS = { gt:'$X>a$', lt:'$X<a$', out:'$|X-\\mu|>c$', inn:'$|X-\\mu|<c$' };
    let st = { mu:50, sg:10, ev:'out', k:0, j:2 };
    /* P(B), E[X|B], Var[X|B] of a state */
    function calc(s){
      const mu = s.mu, sg = s.sg;
      let PB, E, V, z;
      if(s.ev === 'gt'){ z = s.k/2; PB = Qz(z); const l = phi(z)/PB; E = mu + sg*l; V = sg*sg*(1 + z*l - l*l); }
      else if(s.ev === 'lt'){ z = s.k/2; PB = Phz(z); const l = phi(z)/PB; E = mu - sg*l; V = sg*sg*(1 - z*l - l*l); }
      else if(s.ev === 'out'){ z = s.j/2; PB = 2*Qz(z); E = mu; V = sg*sg*(1 + z*phi(z)/Qz(z)); }
      else { z = s.j/2; PB = 1 - 2*Qz(z); E = mu; V = sg*sg*(1 - 2*z*phi(z)/PB); }
      return { PB, E, V, E2:V + E*E, sd:Math.sqrt(V), raised:V > sg*sg };
    }

    function draw(root){
      st.mu = 5*Math.round(clamp(st.mu, 20, 80)/5); st.sg = clamp(st.sg, 2, 20);
      st.k = clamp(st.k, -6, 6); st.j = clamp(st.j, 1, 6);
      const r = calc(st), mu = st.mu, sg = st.sg, ph = PHONE(), gh = GH(root), C = P.COL;
      const a = mu + st.k*sg/2, c = st.j*sg/2, one = st.ev === 'gt' || st.ev === 'lt';
      const f = x => phi((x - mu)/sg)/sg;
      const inB = x => st.ev === 'gt' ? x > a : st.ev === 'lt' ? x < a : st.ev === 'out' ? Math.abs(x - mu) > c : Math.abs(x - mu) < c;
      const g = x => inB(x) ? f(x)/r.PB : 0;
      const xr = [mu - 4*sg, mu + 4*sg], xt = ticksOf(xr[0], xr[1], 4);
      const edges = one ? [a] : [mu - c, mu + c];
      const W = ph ? 340 : 330, H = ph ? 230 : gh(200);
      // the pieces of B inside the drawn range
      const pcs = st.ev === 'gt' ? [[a, xr[1]]] : st.ev === 'lt' ? [[xr[0], a]] : st.ev === 'out' ? [[xr[0], mu - c], [mu + c, xr[1]]] : [[mu - c, mu + c]];

      // top: the model faded, B in amber, the unconditional mean
      const t1 = topOf([f(mu)]);
      const Ft = frame({ w:W, h:H, xr, yr:[0, t1], xlabel:'x', ylabel:'f_X(x)', xt, yt:ticksOf(0, t1, 3) });
      pcs.forEach(([p, q]) => { shade(Ft, f, p, q, [], C.h); trace(Ft, f, [], { color:C.h }, p, q); });
      trace(Ft, f, [], { color:C.muted, dash:'6 5', width:1.6 });
      drop(Ft, mu, 0, t1*0.92, C.in);
      // bottom: the conditional density, the two means
      const t2 = topOf(samples(xr[0], xr[1], edges, 80).map(g));
      const Fb = frame({ w:W, h:H, xr, yr:[0, t2], xlabel:'x', ylabel:'f_{X|B}(x)', xt, yt:ticksOf(0, t2, 3) });
      trace(Fb, g, edges, { color:C.out });
      drop(Fb, mu, 0, t2*0.92, C.in, 1.4);
      if(r.E >= xr[0] && r.E <= xr[1]) drop(Fb, r.E, 0, t2*0.92, C.out, 2.2);
      root.querySelector('.plots').innerHTML = pair(under(Ft.a.svg(), `${L('slate', 'f_X(x)')}${L('h', 'B')}${L('in', `E[X]=${mu}`, 'lg-dash')}`),
        under(Fb.a.svg(), `${L('out', 'f_{X|B}(x)')}${L('out', `E[X\\mid B]${eqv(r.E)}`, 'lg-dash')}`), ph);

      const BT = st.ev === 'gt' ? `B=\\{X>${N(a)}\\}` : st.ev === 'lt' ? `B=\\{X<${N(a)}\\}` : st.ev === 'out' ? `B=\\{|X-${mu}|>${N(c)}\\}` : `B=\\{|X-${mu}|<${N(c)}\\}`;
      root.querySelector('.lab-eq').innerHTML = T(`\\begin{gathered}X\\ \\text{Gaussian}\\,(${mu},\\,${sg}),\\quad ${BT}\\\\E[X\\mid B]=\\int x\\,f_{X|B}(x)\\,dx\\end{gathered}`, true);
      const dl = root.querySelector('.ro');
      dl.innerHTML = M(`
        <div><dt>$P(B)$</dt><dd>${T(pTeX(r.PB))}</dd></div>
        <div><dt>$E[X\\mid B]$</dt><dd class="okv">${T(N(r.E))}</dd></div>
        <div><dt>$\\operatorname{Var}[X\\mid B]$</dt><dd class="okv">${T(N(r.V))}</dd></div>
        <div><dt>$\\sigma_{X|B}$</dt><dd class="okv">${T(N(r.sd))}</dd></div>
        <div><dt>$E[X]$</dt><dd>${T(String(mu))}</dd></div>
        <div><dt>$\\operatorname{Var}[X]$</dt><dd>${T(String(sg*sg))}</dd></div>
        <div><dt>Spread</dt><dd class="${r.raised ? 'warnv' : 'okv'}">${W_(r.raised ? 'spread raised' : 'spread lowered')}</dd></div>`);
      flowRO(dl, ph, 22);

      // the integrals with their limits, then the variance
      const lims = st.ev === 'gt' ? [[N(a), '\\infty']] : st.ev === 'lt' ? [['-\\infty', N(a)]] : st.ev === 'out' ? [['-\\infty', N(mu - c)], [N(mu + c), '\\infty']] : [[N(mu - c), N(mu + c)]];
      const ig = p => lims.map(([l, h]) => `\\int_{${l}}^{${h}}${p}f_X(x)\\,dx`).join('+');
      const top = [eqCard('Step 1 · integrate against $f_{X|B}=f_X/P(B)$', `\\begin{aligned}E[X\\mid B]&=\\tfrac{1}{P(B)}\\Big(${ig('x\\,')}\\Big)${eqv(r.E)}\\\\E[X^{2}\\mid B]&=\\tfrac{1}{P(B)}\\Big(${ig('x^{2}')}\\Big)${eqv(r.E2)}\\end{aligned}`), eqCard('Step 2 · the variance', `\\begin{aligned}\\operatorname{Var}[X\\mid B]&=E[X^{2}\\mid B]-\\big(E[X\\mid B]\\big)^{2}\\\\&${eqv(r.V)}\\end{aligned}`)];
      cards(root, top, note('err', 'Common error', 'Integrating against $f_X$ over $B$ without dividing by $P(B)$. The result is $P(B)$ times the conditional mean.'));

      showCtrl(root, 'k', one); showCtrl(root, 'j', !one);
      putSlider(root, 'mu', mu, String(mu)); putSlider(root, 'sg', sg, String(sg));
      putSlider(root, 'k', st.k, N(a)); putSlider(root, 'j', st.j, N(c));
      pressSeg(root, 'ev', st.ev);
      fitEqs(root);
    }

    return { calc:s => calc(s), mount(root){
      root.innerHTML = M(SHELL(RIGHT(3, `
              ${segCtrl('Event $B$', 'ev', Object.keys(EVS).map(k => [k, EVS[k]]))}
              ${slider('mu', 'Mean $\\mu$', 20, 80, 5, 50, 'mean mu')}
              ${slider('sg', 'Std. dev. $\\sigma$', 2, 20, 1, 10, 'standard deviation sigma')}
              ${slider('k', 'Bound $a$', -6, 6, 1, 0, 'bound a, in half standard deviations from the mean', 'k')}
              ${slider('j', 'Distance $c$', 1, 6, 1, 2, 'distance c, in half standard deviations', 'j')}`)));
      root.addEventListener('input', e => { const k = e.target.dataset.v; if(!k) return;
        const v = parseFloat(e.target.value);
        if(k === 'mu') st.mu = 5*Math.round(v/5); else st[k] = Math.round(v);
        draw(root); });
      root.addEventListener('click', e => { const b = e.target.closest('[data-seg=ev]'); if(!b) return;
        st.ev = b.dataset.val; draw(root); });
      draw(root);
      root.redraw = () => draw(root);
    }};
  })();

  /* =======================================================================
     JB · JOINT MODEL GIVEN AN EVENT
     The table of Section 7.3 in fiftieths (x down, y across), xy/4 on
     [0,2]^2 and the uniform 1/4 on [0,2]^2. The event is Y > X or X + Y > c,
     c in 3..6 for the table and in halves 1..7 (0.5..3.5) for a density.
     The table is exact in integers; X + Y > 6 keeps no cell, the one state
     with P(B) = 0. A density is integrated in y in closed form and in x by
     Gauss–Legendre cut where the lower limit changes form, so each piece is
     a polynomial and the result is exact to rounding.
     ======================================================================= */
  const JB = (() => {
    const TAB = [[10, 4, 1], [3, 12, 5], [1, 4, 10]];
    let st = { md:'tab', ev:'yx', ct:4, cc:4 };
    /* the lower limit of y in B at a given x, for a density */
    const lowY = (s, x) => s.ev === 'yx' ? x : clamp(s.cc/2 - x, 0, 2);
    /* the integral over B of x^i y^j times the density, as an exact polynomial piece by piece */
    function mom(s, i, j){
      const k = s.md === 'xy4' ? 1 : 0;
      const inner = x => { const L0 = lowY(s, x), e = j + k + 1; return 0.25*Math.pow(x, i + k)*(Math.pow(2, e) - Math.pow(L0, e))/e; };
      const c = s.cc/2;
      return integP(inner, 0, 2, s.ev === 'yx' ? [] : [c - 2, c], 1);
    }
    /* every readout of a state; the table in integers */
    function calc(s){
      if(s.md === 'tab'){
        const inB = (x, y) => s.ev === 'yx' ? y > x : x + y > s.ct;
        let n = 0, sx = 0, sy = 0, sxy = 0;
        for(let x=1;x<=3;x++) for(let y=1;y<=3;y++) if(inB(x, y)){ const t = TAB[x-1][y-1]; n += t; sx += x*t; sy += y*t; sxy += x*y*t; }
        if(!n) return { valid:false, PB:0, exact:true };
        return { valid:true, exact:true, n, sx, sy, sxy, PB:n/50, EX:sx/n, EY:sy/n, EXY:sxy/n, prod:sx*sy/(n*n), dep:sxy*n !== sx*sy };
      }
      const PB = mom(s, 0, 0), EX = mom(s, 1, 0)/PB, EY = mom(s, 0, 1)/PB, EXY = mom(s, 1, 1)/PB;
      return { valid:true, exact:false, PB, EX, EY, EXY, prod:EX*EY, dep:Math.abs(EXY - EX*EY) > 1e-9 };
    }

    function draw(root){
      st.ct = clamp(st.ct, 3, 6); st.cc = clamp(st.cc, 1, 7);
      const r = calc(st), ph = PHONE(), gh = GH(root), C = P.COL, tab = st.md === 'tab';
      const c = tab ? st.ct : st.cc/2;
      const BT = st.ev === 'yx' ? 'B=\\{Y>X\\}' : `B=\\{X+Y>${N(c)}\\}`;
      const dens = st.md === 'xy4' ? '\\tfrac{xy}{4}' : '\\tfrac14';
      if(tab){
        // the table with B in amber, then the conditional table in green
        const inB = (i, j) => st.ev === 'yx' ? j > i : i + j + 2 > st.ct;
        const cw = ph ? 70 : 84;
        const t1 = PFIG.ptable({ xs:['1','2','3'], ys:['1','2','3'], cells:TAB.map(rw => rw.map(t => `\\tfrac{${t}}{50}`)), corner:'P_{X,Y}(x,y)',
          key:(i, j) => inB(i, j) ? 'h' : null, cw, hw:118 });
        let html = `<div class="plot-wrap">${t1}</div>`;
        if(r.valid){
          const t2 = PFIG.ptable({ xs:['1','2','3'], ys:['1','2','3'], corner:'P_{X,Y|B}(x,y)', cw, hw:118,
            cells:TAB.map((rw, i) => rw.map((t, j) => inB(i, j) ? sfr(t, r.n) : '0')), key:(i, j) => inB(i, j) ? 'out' : null });
          html = pair(under(t1, `${L('h', 'B')}`), under(t2, `${L('out', 'P_{X,Y|B}')}`), ph);
        }
        root.querySelector('.plots').innerHTML = html;
      } else {
        // the square with B shaded; then the two conditional marginals with their means
        const lineB = st.ev === 'yx' ? [[0, 0], [2, 2]] : [[Math.max(0, c - 2), Math.min(2, c)], [Math.min(2, c), Math.max(0, c - 2)]];
        const rg = PFIG.region({ w:ph ? 340 : 330, h:ph ? 300 : gh(225), xr:[-0.3, 2.5], yr:[-0.3, 2.5], xticks:[1, 2], yticks:[1, 2],
          parts:[{ x:[0, 2], lo:0, hi:2 }, st.ev === 'yx' ? { x:[0, 2], lo:t => t, hi:2, key:'h' }
            : { x:[Math.max(0, c - 2), 2], lo:t => clamp(c - t, 0, 2), hi:2, key:'h', brk:[c - 2, c] }],
          lines:[{ pts:lineB, key:'h', dash:'6 5' }], notes:[[2.05, 2.32, 'B', 'h', 'start', 18]] });
        const k = st.md === 'xy4' ? 1 : 0;
        // f_{X|B}(x): the density integrated in y over B, divided by P(B); f_{Y|B}(y) the same in x
        const fx = x => { if(x < 0 || x > 2) return 0; const L0 = lowY(st, x), e = k + 1; return 0.25*Math.pow(x, k)*(Math.pow(2, e) - Math.pow(L0, e))/e/r.PB; };
        const fy = y => { if(y < 0 || y > 2) return 0; const lo = st.ev === 'yx' ? 0 : clamp(c - y, 0, 2), hi = st.ev === 'yx' ? y : 2, e = k + 1;
          return 0.25*Math.pow(y, k)*(Math.pow(hi, e) - Math.pow(lo, e))/e/r.PB; };
        const brk = [0, 2, c - 2, c], top = topOf(samples(0, 2, brk, 60).flatMap(t => [fx(t), fy(t)]));
        const Fm = frame({ w:ph ? 340 : 330, h:ph ? 240 : gh(225), xr:[-0.1, 2.15], yr:[0, top], xlabel:'x,\\ y', ylabel:'\\text{density}', xt:[0, 0.5, 1, 1.5, 2], yt:ticksOf(0, top, 3) });
        trace(Fm, fx, brk, { color:C.in }); trace(Fm, fy, brk, { color:C.mid, dash:'8 5' });
        drop(Fm, r.EX, 0, top*0.9, C.in, 1.6); drop(Fm, r.EY, 0, top*0.9, C.mid, 1.6);
        root.querySelector('.plots').innerHTML = pair(under(rg, `${L('h', 'B')}`),
          under(Fm.a.svg(), `${L('in', 'f_{X|B}(x)')}${L('mid', 'f_{Y|B}(y)', 'lg-dash')}`), ph);
      }

      const modelT = tab ? 'P_{X,Y}\\ \\text{from the table}' : `f_{X,Y}(x,y)=${dens},\\ 0\\le x,y\\le2`;
      root.querySelector('.lab-eq').innerHTML = T(`\\begin{gathered}${modelT},\\quad ${BT}\\\\E[XY\\mid B]\\ \\text{against}\\ E[X\\mid B]\\,E[Y\\mid B]\\end{gathered}`, true);
      const dl = root.querySelector('.ro'), no = W_('no conditional model');
      const val = (num, den, v) => r.exact ? T(fracApx(num, den)) : T(N(v));
      dl.innerHTML = M(r.valid ? `
        <div><dt>$P(B)$</dt><dd>${r.exact ? T(fracApx(r.n, 50)) : T(pTeX(r.PB))}</dd></div>
        <div><dt>$E[X\\mid B]$</dt><dd>${val(r.sx, r.n, r.EX)}</dd></div>
        <div><dt>$E[Y\\mid B]$</dt><dd>${val(r.sy, r.n, r.EY)}</dd></div>
        <div><dt>$E[XY\\mid B]$</dt><dd class="okv">${val(r.sxy, r.n, r.EXY)}</dd></div>
        <div><dt>$E[X\\mid B]\\,E[Y\\mid B]$</dt><dd>${val(r.sx*r.sy, r.n*r.n, r.prod)}</dd></div>
        <div><dt>Given $B$</dt><dd class="${r.dep ? 'warnv' : 'okv'}">${r.dep ? W_('dependent given B') : T('E[XY\\mid B]=E[X\\mid B]\\,E[Y\\mid B]')}</dd></div>`
        : `<div><dt>$P(B)$</dt><dd>${T('0')}</dd></div>
        <div><dt>$E[X\\mid B]$</dt><dd>${no}</dd></div><div><dt>$E[Y\\mid B]$</dt><dd>${no}</dd></div>
        <div><dt>$E[XY\\mid B]$</dt><dd>${no}</dd></div><div><dt>$E[X\\mid B]\\,E[Y\\mid B]$</dt><dd>${no}</dd></div>
        <div><dt>Given $B$</dt><dd>${no}</dd></div>`);
      flowRO(dl, ph, 30);

      let top, bot;
      if(!r.valid){
        top = eqCard('The kept cells', `P(B)=\\textstyle\\sum_{x+y>${st.ct}}P_{X,Y}(x,y)=0`);
        bot = note('err', 'Probability $0$', `The event has probability $0$: no conditional model. No cell has $x+y>${st.ct}$, since $x,y\\le3$.`);
      } else {
        const cut = tab ? `P_{X,Y|B}(x,y)=\\frac{P_{X,Y}(x,y)}{P(B)}=\\frac{P_{X,Y}(x,y)}{${sfr(r.n, 50)}},\\ (x,y)\\in B`
          : `f_{X,Y|B}(x,y)=\\frac{${dens}}{P(B)}=\\frac{${dens}}{${N(r.PB)}},\\ (x,y)\\in B`;
        const ex = tab ? `E[XY\\mid B]&=\\textstyle\\sum_{B}xy\\,P_{X,Y|B}(x,y)=${sfr(r.sxy, r.n)}`
          : `E[XY\\mid B]&=\\textstyle\\iint_{B}xy\\,f_{X,Y|B}(x,y)\\,dy\\,dx${eqv(r.EXY)}`;
        const pr = r.exact ? sfr(r.sx*r.sy, r.n*r.n) : N(r.prod);
        top = [eqCard('Step 1 · cut and divide', cut), eqCard('Step 2 · the mean of $XY$ given $B$', `\\begin{aligned}${ex}\\\\E[X\\mid B]\\,E[Y\\mid B]&${r.exact ? '=' : (isEx(r.prod) ? '=' : '\\approx')}${pr}\\end{aligned}`)];
        const err = tab ? `Dividing by the sum of the kept cells in fiftieths, $${r.n}$, instead of $P(B)=${sfr(r.n, 50)}$.`
          : `Keeping the density $${dens}$ on $B$. Its integral over $B$ is $P(B)${eqv(r.PB)}$, not $1$.`;
        const dp = r.dep
          ? note('warn', 'Dependent given $B$', `$E[XY\\mid B]\\ne E[X\\mid B]\\,E[Y\\mid B]$, so $X$ and $Y$ are dependent given $B$.${tab ? '' : ' Unconditionally they are independent.'}`)
          : note('def', 'One value', 'Given $B$ only the cell $(3,3)$ is left. Then $X=3$ and $Y=3$, so the two sides agree.');
        bot = note('err', 'Common error', err) + dp;
      }
      cards(root, top, bot);

      showCtrl(root, 'c', st.ev === 'sum');
      if(tab){ rangeOf(root, 'c', 3, 6, 1); putSlider(root, 'c', st.ct, String(st.ct)); }
      else { rangeOf(root, 'c', 0.5, 3.5, 0.5); putSlider(root, 'c', st.cc/2); }
      pressSeg(root, 'md', st.md); pressSeg(root, 'ev', st.ev);
      fitEqs(root);
    }

    return { calc:s => calc(s), mount(root){
      root.innerHTML = M(SHELL(RIGHT(2, `
              ${segCtrl('Model', 'md', [['tab', 'table'], ['xy4', '$xy/4$ on $[0,2]^{2}$'], ['uni', 'uniform on $[0,2]^{2}$']])}
              ${segCtrl('Event $B$', 'ev', [['yx', '$Y>X$'], ['sum', '$X+Y>c$']])}
              ${slider('c', 'Level $c$', 3, 6, 1, 4, 'level c of the event X plus Y greater than c', 'c', sp('1/-1'))}`)));
      root.addEventListener('input', e => { const k = e.target.dataset.v; if(!k) return;
        const v = parseFloat(e.target.value);
        if(st.md === 'tab') st.ct = Math.round(v); else st.cc = Math.round(2*v);
        draw(root); });
      root.addEventListener('click', e => { const b = e.target.closest('[data-seg]'); if(!b) return;
        st[b.dataset.seg] = b.dataset.val; draw(root); });
      draw(root);
      root.redraw = () => draw(root);
    }};
  })();

  /* =======================================================================
     RV · SLICE AND CONDITIONAL DENSITY
     Three joint densities: 4/5 (1 + xy) on the unit square; the first and
     second failures X < Y of two machines with exponential lifetimes of
     mean m, f = (2/m^2) e^{-(x+y)/m} on 0 < x < y; a signal X uniform on
     (0,4) plus independent noise uniform on (0,b), f_{X,W} = 1/(4b) on the
     band x < w < x + b. The slice is taken at the second variable (X given
     Y = y, or X given W = w) or at the first (Y or W given X = x). The slice
     position s, the point t and the bounds lo <= hi are in twentieths; m is
     an integer and b is in halves. A conditional density exists where the
     marginal at the slice is positive, decided on the integers: the machines
     at y = 0 and the signal at w = 0 and w = 4 + b have marginal 0.
     ======================================================================= */
  const RV = (() => {
    let st = { md:'sq', m:6, b2:4, giv:'xy', s:5, t:10, lo:5, hi:15 };
    /* the slice of the joint density along the slab, the marginal there, the conditional support */
    function model(s){
      const m = s.m, b = s.b2/2, v = s.s/20;
      let marg, slice, sup, ex, names;
      if(s.md === 'sq'){
        ex = s.s >= 0 && s.s <= 20;
        marg = ex ? 0.4*(2 + v) : 0; slice = u => u >= 0 && u <= 1 ? 0.8*(1 + u*v) : 0; sup = [0, 1];
        names = s.giv === 'xy' ? ['X', 'Y', 'x', 'y'] : ['Y', 'X', 'y', 'x'];
      } else if(s.md === 'mach'){
        if(s.giv === 'xy'){ ex = s.s > 0; marg = v >= 0 ? (2/m)*Math.exp(-v/m)*(-Math.expm1(-v/m)) : 0;
          slice = u => u >= 0 && u <= v ? 2/(m*m)*Math.exp(-(u + v)/m) : 0; sup = [0, Math.max(0, v)]; names = ['X', 'Y', 'x', 'y']; }
        else { ex = s.s >= 0; marg = v >= 0 ? (2/m)*Math.exp(-2*v/m) : 0;
          slice = u => u >= v ? 2/(m*m)*Math.exp(-(u + v)/m) : 0; sup = [v, Infinity]; names = ['Y', 'X', 'y', 'x']; }
      } else {
        if(s.giv === 'xy'){ ex = s.s > 0 && s.s < 80 + 10*s.b2;
          marg = !ex ? 0 : v < b ? v/(4*b) : v <= 4 ? 0.25 : (4 + b - v)/(4*b);
          sup = [Math.max(0, v - b), Math.min(4, v)]; slice = u => u >= sup[0] && u <= sup[1] ? 1/(4*b) : 0; names = ['X', 'W', 'x', 'w']; }
        else { ex = s.s >= 0 && s.s <= 80; marg = ex ? 0.25 : 0;
          sup = [v, v + b]; slice = u => u >= v && u <= v + b ? 1/(4*b) : 0; names = ['W', 'X', 'w', 'x']; }
      }
      if(!ex){ marg = 0; }
      return { ex, marg, slice, sup, names, m, b, v };
    }
    /* the slider range of the slice position, in twentieths */
    const sRange = s => s.md === 'sq' ? [0, 20] : s.md === 'mach' ? [0, 80*s.m] : s.giv === 'xy' ? [0, 80 + 10*s.b2] : [0, 80];
    /* the range of t, lo, hi in twentieths: the conditional support, cut at 4m beyond x for the machines */
    function tRange(s){
      if(s.md === 'sq') return [0, 20];
      if(s.md === 'mach') return s.giv === 'xy' ? [0, Math.max(0, s.s)] : [s.s, s.s + 80*s.m];
      return s.giv === 'xy' ? [Math.max(0, s.s - 10*s.b2), Math.min(80, s.s)] : [s.s, s.s + 10*s.b2];
    }
    /* every readout of a state */
    function calc(s){
      const Mo = model(s);
      if(!Mo.ex) return { exists:false, marg:0, area:0 };
      const [l, h] = Mo.sup, hEnd = h === Infinity ? l + 60*Mo.m : h;
      const area = integP(Mo.slice, l, hEnd, [], h === Infinity ? 30 : 1);
      const t = s.t/20, lo = s.lo/20, hi = s.hi/20;
      const dens = t >= l && t <= h ? Mo.slice(t)/Mo.marg : 0;
      const prob = integP(Mo.slice, Math.max(lo, l), Math.min(hi, h), [], 2)/Mo.marg;
      return { exists:true, marg:Mo.marg, area, div:area/Mo.marg, dens, prob };
    }

    /* the slab position and the conditional range set back inside a new model */
    function reset(){
      st.s = st.md === 'sq' ? 5 : st.md === 'mach' ? (st.giv === 'xy' ? 40*st.m : 10*st.m) : (st.giv === 'xy' ? 60 : 20);
      const [l, h] = tRange(st);
      st.t = l + Math.round((h - l)/2); st.lo = l + Math.round((h - l)/4); st.hi = l + Math.round(3*(h - l)/4);
    }

    function draw(root){
      st.m = clamp(st.m, 2, 10); st.b2 = clamp(st.b2, 2, 6);
      const [s0, s1] = sRange(st); st.s = clamp(st.s, s0, s1);
      const [t0, t1] = tRange(st);
      st.t = clamp(st.t, t0, t1); st.lo = clamp(st.lo, t0, t1); st.hi = clamp(st.hi, t0, t1); if(st.hi < st.lo) st.hi = st.lo;
      const Mo = model(st), r = calc(st), ph = PHONE(), gh = GH(root), C = P.COL;
      const [cv, gv, cl, gl_] = Mo.names, v = Mo.v, m = Mo.m, b = Mo.b, sN = N(v);
      const t = st.t/20, lo = st.lo/20, hi = st.hi/20;
      const giv2 = st.giv === 'xy';

      // top: the support and the slab at the slice
      let parts, xr, yr, tk, dlt;
      if(st.md === 'sq'){ parts = [{ x:[0, 1], lo:0, hi:1 }]; xr = [-0.12, 1.25]; yr = [-0.12, 1.25]; tk = [0.5, 1]; dlt = 0.02; }
      else if(st.md === 'mach'){ const E = 4*m; parts = [{ x:[0, E], lo:t2 => t2, hi:E }]; xr = [-0.08*E, 1.1*E]; yr = xr; tk = ticksOf(0, E, 4).filter(q => q > 0); dlt = 0.02*E; }
      else { parts = [{ x:[0, 4], lo:t2 => t2, hi:t2 => t2 + b }]; xr = [-0.3, 4.6]; yr = [-0.3, 4.6 + b]; tk = [1, 2, 3, 4]; dlt = 0.06; }
      const yE = st.md === 'mach' ? 4*m : st.md === 'sq' ? 1 : 4 + b;
      const lines = [];
      if(r.exists){
        if(giv2){ const [l, h] = [Mo.sup[0], Math.min(Mo.sup[1], xr[1])]; parts.push({ x:[l, h], lo:v - dlt, hi:v + dlt, key:'h' }); }
        else { const yl = st.md === 'sq' ? 0 : v, yh = st.md === 'sq' ? 1 : st.md === 'mach' ? 4*m : v + b; parts.push({ x:[v - dlt, v + dlt], lo:yl, hi:yh, key:'h' }); }
      } else lines.push(giv2 ? { pts:[[xr[0], v], [xr[1], v]], key:'h', dash:'6 5' } : { pts:[[v, yr[0]], [v, yr[1]]], key:'h', dash:'6 5' });
      const xn = 'x', yn = st.md === 'sig' ? 'w' : 'y';
      const rg = PFIG.region({ w:ph ? 340 : 330, h:ph ? 300 : gh(185), xr, yr, xticks:tk, yticks:st.md === 'sig' ? ticksOf(0, 4 + b, 4).filter(q => q > 0) : tk,
        xlabel:xn, ylabel:yn, parts, lines });

      // bottom: the slice before the division (amber, dashed) and after it (green)
      let html;
      const cxr = st.md === 'sq' ? [-0.05, 1.05] : st.md === 'mach' ? (giv2 ? [0, 4*m] : [v, v + 4*m]) : (giv2 ? [-0.1, 4.1] : [-0.1, 4.1 + b]);
      const brk = [Mo.sup[0], Mo.sup[1]].filter(q => isFinite(q));
      const g = q => r.exists && q >= Mo.sup[0] && q <= Mo.sup[1] ? Mo.slice(q)/Mo.marg : 0;
      if(r.exists){
        const top = topOf(samples(cxr[0], cxr[1], brk, 60).flatMap(q => [Mo.slice(q), g(q)]));
        const Fs = frame({ w:ph ? 340 : 330, h:ph ? 240 : gh(185), xr:cxr, yr:[0, top], xlabel:cl, ylabel:'\\text{density}', xt:ticksOf(cxr[0], cxr[1], 4), yt:ticksOf(0, top, 3) });
        shade(Fs, g, lo, hi, brk, C.out, 0.26);
        trace(Fs, Mo.slice, brk, { color:C.h, dash:'7 5' });
        trace(Fs, g, brk, { color:C.out });
        dot(Fs, t, Math.min(r.dens, top), C.out);
        html = pair(under(rg, `${L('h', `\\text{slab at }${gl_}=${sN}`)}`),
          under(Fs.a.svg(), `${L('h', `f_{X,${st.md === 'sig' ? 'W' : 'Y'}}\\text{ along the slab}`, 'lg-dash')}${L('out', `f_{${cv}|${gv}}(${cl}\\mid${sN})`)}`), ph);
      } else html = under(rg, `${L('h', `${gl_}=${sN}`, 'lg-dash')}`);
      root.querySelector('.plots').innerHTML = html;

      // the joint density and its marginal at the slice, in symbols
      const J = st.md === 'sq' ? 'f_{X,Y}(x,y)=\\tfrac45(1+xy),\\ 0\\le x,y\\le1'
        : st.md === 'mach' ? `f_{X,Y}(x,y)=\\tfrac{2}{${m*m}}e^{-(x+y)/${m}},\\ 0<x<y`
        : `f_{X,W}(x,w)=\\tfrac{1}{${N(4*b)}},\\ 0<x<4,\\ x<w<x+${N(b)}`;
      root.querySelector('.lab-eq').innerHTML = T(`\\begin{gathered}${J}\\\\f_{${cv}|${gv}}(${cl}\\mid ${gl_})=\\frac{f(x,${st.md === 'sig' ? 'w' : 'y'})}{f_{${gv}}(${gl_})}\\end{gathered}`, true);
      const dl = root.querySelector('.ro'), no = W_('does not exist');
      const tN = N(t), cond = `${gv}=${sN}`;
      dl.innerHTML = M(`
        <div><dt>$f_{${gv}}(${sN})$</dt><dd>${T(N(Mo.marg))}</dd></div>
        <div><dt>Area of the slice</dt><dd>${T(N(r.area))}</dd></div>
        <div><dt>Area after division</dt><dd>${r.exists ? T(N(r.div)) : no}</dd></div>
        <div><dt>$f_{${cv}|${gv}}(${tN}\\mid${sN})$</dt><dd class="okv">${r.exists ? T(N(r.dens)) : no}</dd></div>
        <div><dt>$P(${N(lo)}<${cv}<${N(hi)}\\mid ${cond})$</dt><dd class="okv">${r.exists ? T(pTeX(r.prob)) : no}</dd></div>`);
      flowRO(dl, ph, 30);

      // the marginal, then the division
      let mT, cT, supT;
      if(st.md === 'sq'){ mT = `f_{${gv}}(${sN})=\\int_0^1\\tfrac45(1+${sN}${cl})\\,d${cl}=\\tfrac25(2+${sN})`;
        cT = `\\frac{\\tfrac45(1+${sN}${cl})}{${N(Mo.marg)}}`; supT = `0\\le ${cl}\\le1`; }
      else if(st.md === 'mach' && giv2){ mT = `f_Y(${sN})=\\int_0^{${sN}}\\tfrac{2}{${m*m}}e^{-(x+${sN})/${m}}\\,dx=\\tfrac{2}{${m}}e^{-${sN}/${m}}\\big(1-e^{-${sN}/${m}}\\big)`;
        cT = `\\frac{e^{-x/${m}}}{${m}\\,(1-e^{-${sN}/${m}})}`; supT = `0<x<${sN}`; }
      else if(st.md === 'mach'){ mT = `f_X(${sN})=\\int_{${sN}}^{\\infty}\\tfrac{2}{${m*m}}e^{-(${sN}+y)/${m}}\\,dy=\\tfrac{2}{${m}}e^{-2(${sN})/${m}}`;
        cT = `\\tfrac{1}{${m}}e^{-(y-${sN})/${m}}`; supT = `y>${sN}`; }
      else if(giv2){ mT = `f_W(${sN})=\\int_{${N(Mo.sup[0])}}^{${N(Mo.sup[1])}}\\tfrac{1}{${N(4*b)}}\\,dx`;
        cT = `\\frac{1}{${N(Mo.sup[1] - Mo.sup[0])}}`; supT = `${N(Mo.sup[0])}\\le x\\le ${N(Mo.sup[1])}`; }
      else { mT = `f_X(${sN})=\\int_{${sN}}^{${N(v + b)}}\\tfrac{1}{${N(4*b)}}\\,dw`; cT = `\\tfrac{1}{${N(b)}}`; supT = `${sN}\\le w\\le ${N(v + b)}`; }
      let top, bot;
      if(!r.exists){
        top = ['', eqCard('The marginal at the slice', `f_{${gv}}(${sN})=0`)];
        bot = note('err', 'No conditional density', `The conditional density does not exist here. The marginal $f_{${gv}}(${sN})$ is $0$, so there is nothing to divide by.`);
      } else {
        top = ['', eqCard('Step 1 · the marginal at the slice', `\\begin{aligned}${mT.replace('=', '&=')}${eqv(Mo.marg)}\\end{aligned}`) + eqCard('Step 2 · divide the slice by it', `\\begin{aligned}f_{${cv}|${gv}}(${cl}\\mid${sN})&=${cT},\\quad ${supT}\\\\f_{${cv}|${gv}}(${tN}\\mid${sN})&${eqv(r.dens)}\\end{aligned}`)];
        const tl = st.md === 'mach' && !giv2 ? note('def', 'Tail not drawn', `The axis ends at $y=${N(v + 4*m)}$. The density goes on beyond it and still has area $1$.`) : '';
        bot = note('err', 'Common error', `Using the slice $f(${st.md === 'sig' ? (giv2 ? 'x,' + sN : sN + ',w') : (giv2 ? 'x,' + sN : sN + ',y')})$ as the density. Its area is $f_{${gv}}(${sN})${eqv(Mo.marg)}$, not $1$.`) + tl;
      }
      cards(root, top, bot);

      showCtrl(root, 'm', st.md === 'mach'); showCtrl(root, 'b2', st.md === 'sig');
      rangeOf(root, 's', s0/20, s1/20, 0.05); putSlider(root, 's', v);
      ['t', 'lo', 'hi'].forEach(k => { rangeOf(root, k, t0/20, t1/20, 0.05); putSlider(root, k, st[k]/20); });
      const lb = (k, txt) => { const e = root.querySelector(`[data-lbl="${k}"]`); if(e) e.innerHTML = M(txt); };
      lb('s', `Slice $${gl_}$`); lb('t', `Point $${cl}$`);
      putSlider(root, 'm', m, String(m)); putSlider(root, 'b2', b);
      pressSeg(root, 'md', st.md); pressSeg(root, 'giv', st.giv);
      fitEqs(root);
    }

    return { calc:s => calc(s), sRange, tRange, mount(root){
      root.innerHTML = M(SHELL(RIGHT(4, `
              ${segCtrl('Model', 'md', [['sq', 'unit square'], ['mach', 'machines'], ['sig', 'signal and noise']])}
              ${segCtrl('Given', 'giv', [['xy', 'the second variable'], ['yx', 'the first variable']], 'span 2')}
              ${slider('m', 'Mean life $m$ (h)', 2, 10, 1, 6, 'mean lifetime m of a machine in hours', 'm', sp('span 2'))}
              ${slider('b2', 'Noise length $b$', 1, 3, 0.5, 2, 'length b of the noise interval', 'b2', sp('span 2'))}
              ${slider('s', 'Slice $y$', 0, 1, 0.05, 0.25, 'position of the slice', null)}
              ${slider('t', 'Point $x$', 0, 1, 0.05, 0.5, 'point t where the conditional density is read', null)}
              ${slider('lo', 'Lower bound', 0, 1, 0.05, 0.25, 'lower bound of the interval', null)}
              ${slider('hi', 'Upper bound', 0, 1, 0.05, 0.75, 'upper bound of the interval', null)}`)));
      root.addEventListener('input', e => { const k = e.target.dataset.v; if(!k) return;
        const v = parseFloat(e.target.value);
        if(k === 'm'){ st.m = Math.round(v); reset(); } else if(k === 'b2'){ st.b2 = Math.round(2*v); reset(); }
        else if(k === 'lo'){ st.lo = Math.round(20*v); if(st.hi < st.lo) st.hi = st.lo; }
        else if(k === 'hi'){ st.hi = Math.round(20*v); if(st.lo > st.hi) st.lo = st.hi; }
        else if(k === 's'){ const d = st.t - st.s, dl = st.lo - st.s, dh = st.hi - st.s; st.s = Math.round(20*v);
          // for a support that starts at the slice, the points keep their distance from it
          if(st.giv === 'yx' && st.md !== 'sq'){ st.t = st.s + d; st.lo = st.s + dl; st.hi = st.s + dh; } }
        else st.t = Math.round(20*v);
        draw(root); });
      root.addEventListener('click', e => { const b = e.target.closest('[data-seg]'); if(!b) return;
        if(st[b.dataset.seg] !== b.dataset.val){ st[b.dataset.seg] = b.dataset.val; reset(); }
        draw(root); });
      draw(root);
      root.redraw = () => draw(root);
    }};
  })();

  /* =======================================================================
     IE · THE CURVE E[X|Y=y] AND ITS WEIGHTS
     The table of Section 7.3 (E[X|Y=y] at y = 1, 2, 3, weights P_Y); the
     machines (E[Y|X=x] = x + m, weights f_X(x) = (2/m) e^{-2x/m}); the
     signal model (E[X|W=w] the midpoint of (max(0, w-b), min(4, w)),
     weights f_W). A window [u, v] over the conditioning variable: integers
     for the table, halves up to 4m for the machines, quarters up to 4 + b
     for the signal. Three numbers kept apart: (a) the weighted mean over the
     whole support with the marginal mean beside it, (b) the unweighted
     average of the curve on the window, (c) the weighted average on the
     window. A window of length 0 has probability 0 and gives neither.
     ======================================================================= */
  const IE = (() => {
    const TAB = [[10, 4, 1], [3, 12, 5], [1, 4, 10]];
    /* the column totals and the sums of x n in each column of the table */
    const NY = [0, 1, 2].map(j => TAB[0][j] + TAB[1][j] + TAB[2][j]);
    const SX = [0, 1, 2].map(j => TAB[0][j] + 2*TAB[1][j] + 3*TAB[2][j]);
    let st = { md:'mach', m:6, b2:4, u:0, v:24 };
    /* the units of a window end: 1, 1/2 or 1/4 */
    const unit = s => s.md === 'tab' ? 1 : s.md === 'mach' ? 0.5 : 0.25;
    const wRange = s => s.md === 'tab' ? [1, 3] : s.md === 'mach' ? [0, 8*s.m] : [0, 16 + 2*s.b2];
    /* the curve, the density and the breaks of a continuous model */
    function cont(s){
      if(s.md === 'mach'){ const m = s.m;
        return { E:x => x + m, f:x => x >= 0 ? (2/m)*Math.exp(-2*x/m) : 0, brk:[], end:Infinity, m,
          fy:y => y >= 0 ? (2/m)*Math.exp(-y/m)*(-Math.expm1(-y/m)) : 0 }; }
      const b = s.b2/2;
      return { E:w => (Math.max(0, w - b) + Math.min(4, w))/2, f:w => w <= 0 || w >= 4 + b ? 0 : w < b ? w/(4*b) : w <= 4 ? 0.25 : (4 + b - w)/(4*b),
        brk:[b, 4], end:4 + b, b, fx:x => x >= 0 && x <= 4 ? 0.25 : 0 };
    }
    /* the integral of g over [p, q], cut at the breaks; an infinite end in pieces of 2m */
    const I = (Mo, g, p, q) => q === Infinity ? integP(g, p, p + 80*Mo.m, Mo.brk, 40) : integP(g, p, q, Mo.brk, 2);
    /* every readout of a state; the table in integers */
    function calc(s){
      if(s.md === 'tab'){
        const ys = []; for(let y = s.u; y <= s.v; y++) ys.push(y);
        // (b): the unweighted average of SX/NY over the window as a fraction
        let bn = 0, bd = 1; ys.forEach(y => { const n = SX[y-1], d = NY[y-1]; bn = bn*d + n*bd; bd = bd*d; const g = gcd(bn, bd); bn /= g; bd /= g; });
        bd *= ys.length; { const g = gcd(bn, bd); bn /= g; bd /= g; }
        const cn = ys.reduce((t, y) => t + SX[y-1], 0), cd = ys.reduce((t, y) => t + NY[y-1], 0);
        return { exact:true, a:2, an:100, ad:50, marg:2, mn:15 + 40 + 45, md:50, b:bn/bd, bn, bd, c:cn/cd, cn, cd, contrib:cn/50, Pw:cd/50, valid:true };
      }
      const Mo = cont(s), u = s.u*unit(s), v = s.v*unit(s);
      const a = I(Mo, x => Mo.E(x)*Mo.f(x), 0, Mo.end);
      const marg = s.md === 'mach' ? I(Mo, y => y*Mo.fy(y), 0, Infinity) : integP(x => x*Mo.fx(x), 0, 4, [], 1);
      if(s.u === s.v) return { exact:false, a, marg, valid:false, contrib:0, Pw:0 };
      const contrib = I(Mo, x => Mo.E(x)*Mo.f(x), u, v), Pw = I(Mo, Mo.f, u, v);
      const bv = I(Mo, Mo.E, u, v)/(v - u);
      return { exact:false, a, marg, b:bv, c:contrib/Pw, contrib, Pw, valid:true };
    }
    /* which of the three agree, in words */
    function compare(r){
      const eq = (p, q) => Math.abs(p - q) <= 1e-9*Math.max(1, Math.abs(p));
      const ab = eq(r.a, r.b), ac = eq(r.a, r.c), bc = eq(r.b, r.c);
      if(ab && ac) return 'all three agree';
      if(ab) return '(a) and (b) agree, (c) differs';
      if(ac) return '(a) and (c) agree, (b) differs';
      if(bc) return '(b) and (c) agree, (a) differs';
      return 'all three differ';
    }

    function draw(root){
      st.m = clamp(st.m, 2, 10); st.b2 = clamp(st.b2, 2, 6);
      const [w0, w1] = wRange(st); st.u = clamp(st.u, w0, w1); st.v = clamp(st.v, w0, w1); if(st.v < st.u) st.v = st.u;
      const r = calc(st), ph = PHONE(), gh = GH(root), C = P.COL, uq = unit(st), u = st.u*uq, v = st.v*uq;
      const W = ph ? 340 : 330, H = ph ? 230 : gh(200);
      const tab = st.md === 'tab';
      const cv = tab ? 'y' : st.md === 'mach' ? 'x' : 'w', CV = cv.toUpperCase(), QV = tab ? 'X' : st.md === 'mach' ? 'Y' : 'X';
      const ccol = st.md === 'mach' ? C.in : C.mid, ckey = st.md === 'mach' ? 'in' : 'mid';
      const curveN = `E[${QV}\\mid ${CV}=${cv}]`;

      // top: the curve with the three averages; bottom: the weights with the window shaded
      let Ft, Fb;
      if(tab){
        const ev = [0, 1, 2].map(j => SX[j]/NY[j]), py = NY.map(n => n/50);
        Ft = frame({ w:W, h:H, xr:[0.4, 3.6], yr:[0, 3.2], xlabel:'y', ylabel:curveN, xt:[1, 2, 3], yt:[0, 1, 2, 3] });
        if(r.valid) band(Ft, u - 0.35, v + 0.35, 3.1, C.h);
        [1, 2, 3].forEach(y => stem(Ft, y, ev[y-1], C.out));
        hdash(Ft, r.a, 0.4, 3.6, C.out);
        hdash(Ft, r.b, u - 0.35, v + 0.35, C.err); hdash(Ft, r.c, u - 0.35, v + 0.35, C.h);
        Fb = frame({ w:W, h:H, xr:[0.4, 3.6], yr:[0, 0.55], xlabel:'y', ylabel:'P_Y(y)', xt:[1, 2, 3], yt:[0, 0.2, 0.4] });
        band(Fb, u - 0.35, v + 0.35, 0.5, C.h);
        [1, 2, 3].forEach(y => stem(Fb, y, py[y-1], C.mid));
      } else {
        const Mo = cont(st), E = st.md === 'mach' ? 4*st.m : 4 + Mo.b, xr = [0, E], xt = ticksOf(0, E, 4);
        const ty = st.md === 'mach' ? 1.2*(E + st.m) : 4.8;
        Ft = frame({ w:W, h:H, xr, yr:[0, ty], xlabel:cv, ylabel:curveN, xt, yt:ticksOf(0, ty, 3) });
        if(r.valid) Ft.a.raw(`<rect x="${Ft.sx(u).toFixed(2)}" y="${Ft.sy(ty).toFixed(2)}" width="${(Ft.sx(v) - Ft.sx(u)).toFixed(2)}" height="${(Ft.sy(0) - Ft.sy(ty)).toFixed(2)}" ${PFIG.tint(C.h, 0.16)} stroke="none"/>`);
        trace(Ft, Mo.E, Mo.brk, { color:C.out });
        hdash(Ft, r.a, 0, E, C.out);
        if(r.valid){ hdash(Ft, r.b, u, v, C.err); hdash(Ft, r.c, u, v, C.h); }
        const tf = topOf(samples(0, E, Mo.brk, 60).map(Mo.f));
        Fb = frame({ w:W, h:H, xr, yr:[0, tf], xlabel:cv, ylabel:`f_${CV}(${cv})`, xt, yt:ticksOf(0, tf, 3) });
        shade(Fb, Mo.f, u, v, Mo.brk, C.h);
        trace(Fb, Mo.f, Mo.brk, { color:ccol });
        [u, v].forEach(e => drop(Fb, e, 0, tf*0.92, C.h, 1.4));
      }
      const lgT = `${L('out', curveN)}${L('out', '\\text{(a)}', 'lg-dash')}${r.valid ? L('err', '\\text{(b)}', 'lg-dash') + L('h', '\\text{(c)}', 'lg-dash') : ''}`;
      root.querySelector('.plots').innerHTML = pair(under(Ft.a.svg(), lgT),
        under(Fb.a.svg(), `${L(ckey, tab ? 'P_Y(y)' : `f_${CV}(${cv})`)}${L('h', '\\text{window}')}`), ph);

      const modelT = tab ? 'E[X\\mid Y=y]\\ \\text{from the table},\\ y\\in\\{1,2,3\\}'
        : st.md === 'mach' ? `E[Y\\mid X=x]=x+${st.m},\\quad f_X(x)=\\tfrac{2}{${st.m}}e^{-2x/${st.m}}`
        : `E[X\\mid W=w]=\\tfrac12\\big(\\max(0,w-${N(cont(st).b)})+\\min(4,w)\\big)`;
      root.querySelector('.lab-eq').innerHTML = T(`\\begin{gathered}${modelT}\\\\\\text{window }${cv}\\in[${N(u)},\\,${N(v)}]\\end{gathered}`, true);
      const dl = root.querySelector('.ro'), num = (n, d, x) => r.exact ? T(fracApx(n, d)) : T(N(x));
      const zero = W_('window has probability 0');
      const margN = tab ? '$E[X]$ from $P_X$' : st.md === 'mach' ? '$E[Y]$ from $f_Y$' : '$E[X]$ from $f_X$';
      dl.innerHTML = M(`
        <div><dt>(a) weighted, whole support</dt><dd class="okv">${num(r.an, r.ad, r.a)}</dd></div>
        <div><dt>${margN}</dt><dd>${num(r.mn, r.md, r.marg)}</dd></div>
        <div><dt>(b) unweighted, window</dt><dd>${r.valid ? num(r.bn, r.bd, r.b) : W_('window has length 0')}</dd></div>
        <div><dt>(c) weighted, window</dt><dd class="okv">${r.valid ? num(r.cn, r.cd, r.c) : zero}</dd></div>
        <div><dt>Window contribution</dt><dd>${r.exact ? T(fracApx(r.cn, 50)) : T(N(r.contrib))}</dd></div>
        <div><dt>$P(\\text{window})$</dt><dd>${r.exact ? T(fracApx(r.cd, 50)) : T(pTeX(r.Pw))}</dd></div>
        <div><dt>The three</dt><dd>${r.valid ? W_(compare(r)) : zero}</dd></div>`);
      flowRO(dl, ph, 22);

      // (a) as a weighted sum or integral; (c) over the window
      let top;
      const fN = tab ? 'P_Y(y)' : `f_${CV}(${cv})`;
      if(tab){
        const ys = []; for(let y = st.u; y <= st.v; y++) ys.push(y);
        top = [eqCard('(a) · weight by $P_Y$', `\\begin{aligned}E[X]&=\\textstyle\\sum_{y}E[X\\mid Y=y]\\,P_Y(y)\\\\&=\\tfrac{19}{14}\\cdot\\tfrac{7}{25}+2\\cdot\\tfrac{2}{5}+\\tfrac{41}{16}\\cdot\\tfrac{8}{25}=2\\end{aligned}`), eqCard('(c) · weight on the window', `\\frac{\\sum_{y=${st.u}}^{${st.v}}E[X\\mid Y=y]\\,P_Y(y)}{\\sum_{y=${st.u}}^{${st.v}}P_Y(y)}=\\frac{${sfr(r.cn, 50)}}{${sfr(r.cd, 50)}}=${sfr(r.cn, r.cd)}`)];
      } else {
        const endT = st.md === 'mach' ? '\\infty' : N(4 + cont(st).b);
        top = [eqCard('(a) · weight by the density', `E[${QV}]=\\int_0^{${endT}}${curveN}\\,${fN}\\,d${cv}${eqv(r.a)}`),
          (r.valid ? eqCard('(c) · weight on the window', `\\frac{\\int_{${N(u)}}^{${N(v)}}${curveN}\\,${fN}\\,d${cv}}{\\int_{${N(u)}}^{${N(v)}}${fN}\\,d${cv}}=\\frac{${N(r.contrib)}}{${pTeX(r.Pw)}}${eqv(r.c)}`)
            : eqCard('(c) · weight on the window', `\\int_{${N(u)}}^{${N(v)}}${fN}\\,d${cv}=0`))];
      }
      const err = note('err', 'Common error', `The unweighted average of the curve taken as $E[${QV}]$. A value of $${cv}$ with a small weight counts as much as a likely one.`);
      const zeroN = r.valid ? '' : note('warn', 'Probability $0$', 'The window has length $0$, so it has probability $0$. Neither (b) nor (c) exists. Widen the window.');
      const tl = st.md === 'mach' ? note('def', 'Tail not drawn', `The axis ends at $x=${4*st.m}$. Readout (a) integrates over the whole support, $x>0$.`) : '';
      cards(root, top, err + zeroN + tl);

      showCtrl(root, 'm', st.md === 'mach'); showCtrl(root, 'b2', st.md === 'sig');
      ['u', 'v'].forEach(k => { rangeOf(root, k, w0*uq, w1*uq, uq); putSlider(root, k, st[k]*uq); });
      putSlider(root, 'm', st.m, String(st.m)); putSlider(root, 'b2', st.b2/2);
      const lb = (k, txt) => { const e = root.querySelector(`[data-lbl="${k}"]`); if(e) e.innerHTML = M(txt); };
      lb('u', `Window from $${cv}$`); lb('v', `Window to $${cv}$`);
      pressSeg(root, 'md', st.md);
      fitEqs(root);
    }
    /* a window over the whole drawn range of a new model */
    function reset(){ st.u = st.md === 'tab' ? 1 : 0; st.v = st.md === 'tab' ? 3 : st.md === 'mach' ? 4*st.m : 16 + 2*st.b2; }

    return { calc:s => calc(s), wRange, mount(root){
      root.innerHTML = M(SHELL(RIGHT(3, `
              ${segCtrl('Model', 'md', [['tab', 'table'], ['mach', 'machines'], ['sig', 'signal and noise']])}
              ${slider('m', 'Mean life $m$ (h)', 2, 10, 1, 6, 'mean lifetime m of a machine in hours', 'm')}
              ${slider('b2', 'Noise length $b$', 1, 3, 0.5, 2, 'length b of the noise interval', 'b2')}
              ${slider('u', 'Window from $x$', 0, 24, 0.5, 0, 'lower end u of the window')}
              ${slider('v', 'Window to $x$', 0, 24, 0.5, 12, 'upper end v of the window')}`)));
      root.addEventListener('input', e => { const k = e.target.dataset.v; if(!k) return;
        const x = parseFloat(e.target.value), uq = unit(st);
        if(k === 'm'){ st.m = Math.round(x); reset(); } else if(k === 'b2'){ st.b2 = Math.round(2*x); reset(); }
        else if(k === 'u'){ st.u = Math.round(x/uq); if(st.v < st.u) st.v = st.u; }
        else { st.v = Math.round(x/uq); if(st.u > st.v) st.u = st.v; }
        draw(root); });
      root.addEventListener('click', e => { const b = e.target.closest('[data-seg=md]'); if(!b) return;
        if(st.md !== b.dataset.val){ st.md = b.dataset.val; reset(); } draw(root); });
      draw(root);
      root.redraw = () => draw(root);
    }};
  })();

  return { PE, EB, JB, RV, IE };
})());
