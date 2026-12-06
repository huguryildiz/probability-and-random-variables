/* ==========================================================================
   Module 4 laboratories.

   AR · Shrinking sectors — a uniform board cut into n sectors: the sector
        holding a point loses its probability as n doubles, a window around
        the point keeps its own.
   CF · Reading a CDF — interval probabilities in the four endpoint forms
        and the q-quantile, read off three CDFs.
   DN · Density and area — four densities, each with a parameter: the
        normalising constant, an area as a probability, and a thin strip
        f_X(a)Δ against the probability it approximates.
   MO · Expected value as a balance point — E[X] as the fulcrum of the
        density, E[g(X)] as the signed area under g(x) f_X(x).
   FC · Uniform, exponential and memory — the two families with their
        closed-form CDFs, and the memoryless property tested on both.
   GS · Gaussian areas and the table — an area under any Gaussian, the same
        area under the standard normal, and the table read at z rounded to
        the 0.01 grid against a value from erfc.

   Every card a laboratory draws follows the slide card language: a computed
   equation takes a coral tab naming what it computes, a note keeps its kind's
   tab and icon. Every number shown is computed from the definitions when the
   reader moves a control.

   Colour roles: a given value or region takes COL.h, a result COL.out, a
   failure COL.err, a generic value COL.in, a second variable COL.mid.
   ========================================================================== */
Object.assign(LABS, (function(){
  const T = LABS.KIT.T, M = LABS.KIT.M, GH = LABS.KIT.GH, gcd = LABS.KIT.gcd;
  const P = PLOT;
  /* Four significant figures, the rounding of every decimal here. A value that
     four figures hold exactly prints without trailing zeros. */
  const sig4 = (v, s) => Math.abs(v - +s) <= 1e-12*Math.abs(v) ? String(+s) : s;
  /* A decimal as plain text; a value within 1e-12 of zero prints 0. */
  const N = v => !isFinite(v) ? '\\infty' : Math.abs(v) < 1e-12 ? '0' : sig4(v, v.toPrecision(4));
  /* "=" before a value that four figures hold exactly, "\approx" before a rounded one. */
  const isEx = v => Math.abs(v - +N(v)) <= 1e-12*Math.max(1, Math.abs(v));
  const eqv = v => (isEx(v) ? '=' : '\\approx') + N(v);
  /* A probability in TeX: four figures, a power of ten below 0.001, so a tiny
     probability is never printed as 0. A value just below 1 keeps its figures. */
  const pTeX = v => {
    if(v === 0) return '0';
    if(Math.abs(v) >= 0.001) return v < 1 && N(v) === '1' ? '1.000' : N(v);
    const x = v.toExponential(3), [m, e] = x.split('e');
    return `${sig4(v, x) === x ? m : String(+m)}\\times10^{${+e}}`;
  };
  /* The same from a natural logarithm, for a tail far below the smallest double.
     A rounded value that prints as 1 keeps its four figures. */
  const pLn = (ln, approx) => {
    if(ln === -Infinity) return '0';
    if(ln > Math.log(0.001)){ const t = pTeX(Math.exp(ln)); return approx && t === '1' ? '1.000' : t; }
    const t = ln/Math.LN10; let e = Math.floor(t), m = Math.pow(10, t - e);
    let ms = m.toFixed(3); if(+ms >= 10){ e++; ms = (m/10).toFixed(3); }   // a mantissa that rounds to 10
    return `${ms}\\times10^{${e}}`;
  };
  /* A negative value in parentheses, for substituting into a formula. */
  const par = v => v < 0 ? `(${N(v)})` : N(v);
  /* A reduced slash fraction with its decimal, "=" when exact, "\approx" when rounded. */
  const fracApx = (n, d) => { const g = gcd(n, d) || 1, a = n/g, b = d/g;
    return b === 1 ? String(a) : `${a}/${b}${eqv(a/b)}`; };
  /* Clamp v into [lo, hi]; a value that is not a number falls to lo. */
  const clamp = (v, lo, hi) => isFinite(v) ? Math.min(hi, Math.max(lo, v)) : lo;

  /* The phone layout is one column, so each figure has a narrow variant. */
  const PHONE = () => APP.state.layout === 'phone';
  /* A grid span on the wide stage; the phone layout is one column. */
  const sp = s => PHONE() ? null : s;
  /* On a phone the legend is flow content under the figure. */
  const legendRow = (...items) => `<div class="legend">${items.join('')}</div>`;
  /* One legend entry: a swatch in a signal colour and a TeX label. */
  const L = (c, l, extra) => `<i class="lg-${c}${extra ? ' ' + extra : ''}">${T(l, false)}</i>`;
  /* A figure and its legend: inside the plot on the wide stage, under it on a phone. */
  const withLegend = (svg, lg, ph, left) => ph
    ? `<div class="plot-wrap">${svg}</div>${legendRow(lg)}`
    : `<div class="plot-wrap">${svg}<div class="legend in-plot"${left ? ' style="left:22%;right:auto"' : ''}>${lg}</div></div>`;
  /* Two figures side by side on the wide stage, one above the other on a phone. */
  const pair = (a, b, ph) => ph ? `${a}${b}`
    : `<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px;align-items:end">${a}${b}</div>`;
  /* A readout whose cells grow to fill each row. */
  const flowRO = (dl, ph, basis) => { dl.style.display = 'flex'; dl.style.flexWrap = 'wrap';
    dl.querySelectorAll(':scope > div').forEach(d => {
      d.style.flex = ph ? '1 1 40%' : basis === 'auto' ? '1 1 auto' : `1 1 ${basis || 22}%`; }); };
  /* A segmented control whose buttons wrap onto rows and grow to fill them. */
  const segWrap = (name, items) => `<span class="seg" style="display:flex;flex-wrap:wrap;width:100%">${
    items.map(([v, txt]) => `<button data-seg="${name}" data-val="${v}" style="flex:1 1 auto;padding:8px 10px">${txt}</button>`).join('')}</span>`;

  /* A redraw writes its equations afresh, after the stage fitted the old
     ones, so an equation wider than its card is set smaller here. */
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
  /* Set the range of a slider. */
  const rangeOf = (root, key, lo, hi) => { const s = root.querySelector(`[data-v="${key}"]`);
    if(s){ s.min = lo; s.max = hi; } };
  /* Show or hide a control block. */
  const showCtrl = (root, name, on) => root.querySelectorAll(`[data-ctl="${name}"]`)
    .forEach(c => { c.style.display = on ? '' : 'none'; });
  /* One slider control. */
  const slider = (key, label, min, max, step, v, aria, ctl, span) =>
    `<div class="ctrl"${ctl ? ` data-ctl="${ctl}"` : ''}${span ? ` style="grid-column:${span}"` : ''}><label><span>${label}</span> <span class="val" data-out="${key}">${v}</span></label>
       <input type="range" data-v="${key}" min="${min}" max="${max}" step="${step}" value="${v}" aria-label="${aria}"></div>`;
  /* A control holding a segmented choice across the whole row. */
  const segCtrl = (label, name, items) =>
    `<div class="ctrl" style="grid-column:${sp('1/-1') || 'auto'}"><label><span>${label}</span></label>${segWrap(name, items)}</div>`;

  /* The layout of every laboratory here: the figures and a card under them
     on the left, the controls, readouts and cards on the right. */
  const SHELL = right => `
        <div class="cols c-7-5" style="gap:44px">
          <div class="col stack"><div class="plots" style="display:flex;flex-direction:column;gap:6px"></div>
            <div class="derive stack under"></div></div>
          <div class="col stack">${right}</div></div>`;

  /* ---- plotting on axes ------------------------------------------------
     PLOT puts the vertical axis and its numbers at x = 0 whenever 0 is in
     range, so every x is drawn shifted by SH and the axis stays at the left
     edge. A frame that reaches below y = 0 is shifted by KY the same way, so
     the x numbers stay at its foot. */
  const SH = 100, KY = 100;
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
    const K = o.yr[0] < 0 ? KY : 0, ph = PHONE();
    const a = P.Axes({ w:o.w, h:o.h, xr:o.xr.map(X_), yr:[o.yr[0] + K, o.yr[1] + K],
      xlabel:o.xlabel || 'x', ylabel:o.ylabel, pad:o.pad || { l:ph ? 50 : 62, r:16, t:24, b:44 },
      xticksOverride:o.xt.map(X_), xtickfmt:o.xfmt || (v => N(v - SH)),
      yticksOverride:o.yt.map(v => v + K), ytickfmt:o.yfmt || (v => N(v - K)), zeroAxes:false, arrows:false });
    return { a, K, lo:o.xr[0], hi:o.xr[1], ylo:o.yr[0], yhi:o.yr[1],
      sx:x => a.sx(X_(x)), sy:y => a.sy(y + K) };
  }
  /* x values from lo to hi, on each side of every break, so a corner stays
     sharp and a jump draws as a vertical edge */
  function samples(lo, hi, brk, n){
    const cuts = [lo, ...(brk || []).filter(b => b > lo && b < hi).sort((p, q) => p - q), hi];
    const eps = (hi - lo)*1e-7, xs = [];
    for(let k=0;k<cuts.length-1;k++){
      const s = k ? cuts[k] + eps : cuts[k], e = k < cuts.length-2 ? cuts[k+1] - eps : cuts[k+1];
      for(let i=0;i<=(n || 120);i++) xs.push(s + (e - s)*i/(n || 120));
    }
    return xs;
  }
  /* a curve y = f(x) over the whole frame */
  const trace = (F, f, brk, o) => F.a.poly(samples(F.lo, F.hi, brk).map(x => [X_(x), f(x) + F.K]), o || {});
  /* the area between y = 0 and f on [lo, hi], clipped to the frame, as a tint */
  function fill(F, f, lo, hi, brk, col, op){
    lo = Math.max(lo, F.lo); hi = Math.min(hi, F.hi);
    if(!(hi > lo)) return;
    const y = x => clamp(f(x), F.ylo, F.yhi);
    const d = `M${F.sx(lo).toFixed(2)},${F.sy(0).toFixed(2)}` + samples(lo, hi, brk)
      .map(x => `L${F.sx(x).toFixed(2)},${F.sy(y(x)).toFixed(2)}`).join('') + `L${F.sx(hi).toFixed(2)},${F.sy(0).toFixed(2)}Z`;
    F.a.raw(`<path d="${d}" ${PFIG.tint(col, op || 0.34)} stroke="none"/>`);
  }
  /* a dashed vertical line at x from y0 to y1 */
  const drop = (F, x, y0, y1, col, w) => F.a.raw(`<line x1="${F.sx(x).toFixed(2)}" y1="${F.sy(y0).toFixed(2)}" x2="${F.sx(x).toFixed(2)}"`
    + ` y2="${F.sy(y1).toFixed(2)}" stroke="${col}" stroke-width="${w || 1.6}" stroke-dasharray="6 4"/>`);
  /* a dot at (x, y) */
  const dot = (F, x, y, col, r) => F.a.raw(`<circle cx="${F.sx(x).toFixed(2)}" cy="${F.sy(y).toFixed(2)}" r="${r || 5.4}" fill="${col}" stroke="${P.COL.plate}" stroke-width="1.4"/>`);
  /* the rise F(b) - F(a), drawn as a wide band at x = b under the curve */
  const rise = (F, x, y0, y1, col) => F.a.under(`<line x1="${F.sx(x).toFixed(2)}" y1="${F.sy(y0).toFixed(2)}" x2="${F.sx(x).toFixed(2)}"`
    + ` y2="${F.sy(y1).toFixed(2)}" stroke="${col}" stroke-opacity="0.3" stroke-width="12"/>`);

  /* The integral of h over [lo, hi]: 5-point Gauss–Legendre on 32 equal
     pieces. The caller splits the range at every corner or jump of h, so
     each piece is smooth. */
  const GX = [-0.9061798459386640, -0.5384693101056831, 0, 0.5384693101056831, 0.9061798459386640];
  const GW = [0.2369268850561891, 0.4786286704993665, 0.5688888888888889, 0.4786286704993665, 0.2369268850561891];
  function integ(h, lo, hi, cuts){
    const c = [lo, ...(cuts || []).filter(v => v > lo && v < hi).sort((p, q) => p - q), hi];
    let s = 0;
    for(let k=0;k<c.length-1;k++){
      const d = (c[k+1] - c[k])/32;
      for(let j=0;j<32;j++){ const m = c[k] + (j + 0.5)*d;
        for(let i=0;i<5;i++) s += GW[i]*h(m + GX[i]*d/2)*d/2; }
    }
    return s;
  }

  /* A small drawing surface for figures that are not plots on axes. Every
     label is typeset by PLOT.texName, so it carries the figure halo. */
  function Fig(w, h){
    const g = [];
    const api = {
      w, h,
      raw(s){ g.push(s); return api; },
      /* anchor: start | middle | end; y is the baseline */
      tex(src, x, y, o={}){
        const at = o.anchor==='end' ? {xRight:x} : o.anchor==='start' ? {xLeft:x} : {xMid:x};
        g.push(P.texName(src, Object.assign({ baseline:y, size:o.size||16,
          color:o.color||P.COL.ink, figW:w }, at)));
        return api;
      },
      svg(){
        return `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg" role="img"`
          + ` font-family="Inter,-apple-system,'Segoe UI',sans-serif">${g.join('')}</svg>`;
      }
    };
    return api;
  }

  /* =======================================================================
     AR · SHRINKING SECTORS
     The dart's point X is uniform on a rim of length L, measured clockwise
     from the top. Cut into n equal sectors, sector s is the arc
     ((s-1)L/n, sL/n], with x = 0 in sector 1, so s = ceil(nx/L). A sector
     has probability 1/n, so P(X = x) <= 1/n for every n. The window,
     the points within h of x measured round the circle, has
     probability 2h/L whatever x.
     Lengths are kept in whole centimetres, so every count is an integer.
     ======================================================================= */
  const AR = (() => {
    let st = { e:4, L:100, x:37, h:10 };     // n = 2^e sectors; L, x, h in centimetres

    /* The board, with its numbers in colour under it. */
    function board(n, s, ph, gh){
      const C = P.COL, LS = P.labelScale(), w = ph ? 340 : 400, dy = 32*LS;
      const r = ph ? 115 : 120, cx = w/2, cy = 44 + r, ty = cy + r + 50;
      const H = Math.max(ph ? 0 : gh(410), Math.ceil(ty + 2*dy + 14)), f = Fig(w, H);
      // a point on the circle at the clockwise angle of rim position u (centimetres)
      const pt = (u, rr) => { const th = 2*Math.PI*u/st.L; return [cx + rr*Math.sin(th), cy - rr*Math.cos(th)]; };
      const f2 = v => v.toFixed(2);
      // the sector holding x, shaded
      const [x0, y0] = pt((s - 1)*st.L/n, r), [x1, y1] = pt(s*st.L/n, r);
      f.raw(`<path d="M${cx},${f2(cy)}L${f2(x0)},${f2(y0)}A${r},${r} 0 0 1 ${f2(x1)},${f2(y1)}Z" ${PFIG.tint(C.h, 0.34)} stroke="${C.h}" stroke-width="1.8"/>`);
      // the rim and the sector boundaries: full radii up to 32 sectors, ticks beyond
      f.raw(`<circle cx="${cx}" cy="${f2(cy)}" r="${r}" fill="none" stroke="${C.axis}" stroke-width="1.8"/>`);
      for(let i=0;i<n;i++){ const [xa, ya] = pt(i*st.L/n, n <= 32 ? 0 : r - 12), [xb, yb] = pt(i*st.L/n, r);
        f.raw(`<line x1="${f2(xa)}" y1="${f2(ya)}" x2="${f2(xb)}" y2="${f2(yb)}" stroke="${C.rule}" stroke-width="1.1"/>`); }
      // the window x - h to x + h as a thick arc just outside the rim
      if(st.h > 0){
        const [wa, wb] = pt(st.x - st.h, r + 12), [wc, wd] = pt(st.x + st.h, r + 12);
        f.raw(`<path d="M${f2(wa)},${f2(wb)}A${r + 12},${r + 12} 0 0 1 ${f2(wc)},${f2(wd)}" fill="none" stroke="${C.in}" stroke-width="6" stroke-linecap="round"/>`);
      }
      // the point x on the rim
      const [px, py] = pt(st.x, r);
      f.raw(`<circle cx="${f2(px)}" cy="${f2(py)}" r="6.5" fill="${C.out}" stroke="${C.plate}" stroke-width="1.4"/>`);
      // the origin of the rim, at the top
      f.raw(`<line x1="${cx}" y1="${f2(cy - r)}" x2="${cx}" y2="${f2(cy - r - 8)}" stroke="${C.axis}" stroke-width="1.6"/>`);
      f.tex('0', cx, cy - r - 24, { size:16, color:C.muted });
      // the numbers, each in the colour of what it describes
      f.tex(`\\text{sector } ${s}:\\ P=\\tfrac{1}{${n}}`, cx, ty, { size:19, color:C.h });
      f.tex(`\\text{point } x=${N(st.x/100)}:\\ P(X=x)\\le\\tfrac{1}{${n}}`, cx, ty + dy, { size:19, color:C.out });
      f.tex(`\\text{window } x\\pm h:\\ P=${N(2*st.h/st.L)}`, cx, ty + 2*dy, { size:19, color:C.in });
      return f.svg();
    }

    /* P(sector) = 1/n for every n on the menu, against the window probability. */
    function probs(ph, gh){
      const C = P.COL, pw = 2*st.h/st.L, top = Math.max(0.3, pw)*1.25;
      const F = frame({ w:ph ? 340 : 400, h:ph ? 240 : gh(410), xr:[1.5, 8.5], yr:[0, top],
        xlabel:'n', ylabel:'\\text{probability}', xt:[2,3,4,5,6,7,8],
        xfmt:v => String(Math.pow(2, Math.round(v - SH))), yt:ticksOf(0, top, 4) });
      F.a.hline(pw + F.K, { color:C.in, dash:'8 6', width:2, opacity:1 });
      for(let e=2;e<=8;e++){
        const on = e === st.e, X = F.sx(e).toFixed(2), Y = F.sy(1/Math.pow(2, e)).toFixed(2);
        F.a.raw(`<line x1="${X}" y1="${F.sy(0).toFixed(2)}" x2="${X}" y2="${Y}" stroke="${C.h}" stroke-width="${on ? 3.2 : 2.2}" opacity="${on ? 1 : 0.6}"/>`);
        F.a.raw(`<circle cx="${X}" cy="${Y}" r="${on ? 6.4 : 5}" fill="${C.h}" opacity="${on ? 1 : 0.6}"/>`);
      }
      return F.a.svg();
    }

    function draw(root){
      // every invariant again, whatever order the inputs came in
      st.e = clamp(st.e, 2, 8); st.L = clamp(st.L, 50, 200);
      st.x = clamp(st.x, 0, st.L - 1); st.h = clamp(st.h, 0, Math.floor(st.L/4));
      const n = Math.pow(2, st.e), { L, x, h } = st;
      const s = Math.max(1, Math.floor((n*x + L - 1)/L));     // ceil(nx/L) in integers; x = 0 is in sector 1
      const ph = PHONE(), gh = GH(root);
      const lg = `${L_('h','1/n')}${L_('in','2h/L','lg-dash')}`;
      root.querySelector('.plots').innerHTML = pair(`<div class="plot-wrap">${board(n, s, ph, gh)}</div>`, withLegend(probs(ph, gh), lg, ph), ph);

      root.querySelector('.lab-eq').innerHTML = T(`X\\sim\\text{uniform on }[0,${N(L/100)}),\\quad n=${n}`, true);
      const dl = root.querySelector('.ro');
      dl.innerHTML = M(`
        <div><dt>Sector of $x$</dt><dd>${T(String(s))}</dd></div>
        <div><dt>$P(\\text{sector})$</dt><dd>${T(fracApx(1, n))}</dd></div>
        <div><dt>$P(\\text{window})$</dt><dd class="okv">${T(fracApx(2*h, L))}</dd></div>`);
      flowRO(dl, ph, 30);

      // the sector: its index and its arc, with the arc ends as decimals
      const lo = (s - 1)*L/(100*n), hi = s*L/(100*n), r = n*x/L;
      const idx = x === 0 ? `s=1\\quad(x=0\\text{ is in sector }1)`
        : `s=\\lceil nx/L\\rceil=\\lceil ${n}(${N(x/100)})/${N(L/100)}\\rceil=\\lceil ${N(r)}\\rceil=${s}`;
      const arc = `\\text{arc }\\big((s-1)L/n,\\ sL/n\\big]${isEx(lo) && isEx(hi) ? '=' : '\\approx'}(${N(lo)},\\ ${N(hi)}]`;
      // one card: the sector, the bound on a point, the window
      const bound = `P(X=x)\\le P(\\text{sector } ${s})=1/${n}${eqv(1/n)}`;
      root.querySelector('.derive:not(.under)').innerHTML = M(`
        <div class="eq"><span class="eq-label">Sector, bound and window</span>${T(`\\begin{aligned}&${idx}\\\\&${arc}\\\\&${bound}\\\\&P(\\text{window})=2h/L=2(${N(h/100)})/${N(L/100)}${eqv(2*h/L)}\\end{aligned}`, true)}</div>`);

      // the window wraps round the circle when it runs past 0 or past L
      const wraps = h > 0 && (x - h < 0 || x + h > L);
      root.querySelector('.under').innerHTML = M(h === 0
        ? `<div class="note warn"><span class="note-h">A window of width $0$</span>
            With $h=0$ the window is the single point $x$, so its probability is $0$, like every point.</div>`
        : wraps
        ? `<div class="note def"><span class="note-h">The window wraps</span>
            The window runs past ${x - h < 0 ? '$0$' : '$L$'} and continues on the other side of the circle. Its length is still $2h$, so its probability is still $2h/L$.</div>`
        : `<div class="note ok"><span class="note-h">Doubling $n$</span>
            Each doubling of $n$ halves the sector probability. The window keeps $2h/L=${N(2*h/L)}$, because its length does not change.</div>`);

      rangeOf(root, 'x', 0, (L - 1)/100); rangeOf(root, 'h', 0, Math.floor(L/4)/100);
      putSlider(root, 'e', st.e, String(n)); putSlider(root, 'L', L/100);
      putSlider(root, 'x', x/100); putSlider(root, 'h', h/100);
      fitEqs(root);
    }

    return { mount(root){
      root.innerHTML = M(SHELL(`
            <div class="lab-eq eq key" style="padding:14px 20px"></div>
            <div class="ctrls" style="align-items:end;grid-template-columns:repeat(${PHONE() ? 1 : 2},minmax(0,1fr))">
              ${slider('e', 'Sectors $n$', 2, 8, 1, 4, 'number of sectors, a power of two')}
              ${slider('L', 'Circumference $L$ (m)', 0.5, 2, 0.05, 1, 'circumference L in metres')}
              ${slider('x', 'Point $x$ (m)', 0, 0.99, 0.01, 0.37, 'point x in metres')}
              ${slider('h', 'Half width $h$ (m)', 0, 0.25, 0.01, 0.1, 'half width h of the window in metres')}
            </div>
            <dl class="readout ro"></dl>
            <div class="derive stack"></div>`));
      root.addEventListener('input', e => { const k = e.target.dataset.v; if(!k) return;
        const v = parseFloat(e.target.value);
        if(k === 'e') st.e = Math.round(v); else st[k] = Math.round(100*v);
        draw(root); });
      draw(root);
      root.redraw = () => draw(root);
    }};
  })();
  /* the legend entry, under a name that does not clash with AR's length L */
  function L_(c, l, extra){ return L(c, l, extra); }

  /* =======================================================================
     CF · READING A CDF
     Three CDFs: the dart F(x) = x on [0, 1], the larger of k spins F = x^k
     on [0, 1], and F = x^2/9 on [0, 3]. F is continuous, so P(X = a) = 0
     and the four endpoint forms of the interval share F(b) - F(a). The
     q-quantile solves F(x_q) = q on the support, where F increases.
     ======================================================================= */
  const CF = (() => {
    const CDFS = {
      dart:{ seg:'dart', hi:1 },
      max: { seg:'larger of $k$ spins', hi:1 },
      sq:  { seg:'$x^{2}/9$', hi:3 }
    };
    let st = { cdf:'sq', k:2, a:20, b:40, q:50 };   // a, b in twentieths; q in hundredths

    /* F at x, with x clipped to the support by the CDF itself */
    const Fv = x => { const d = CDFS[st.cdf], u = clamp(x, 0, d.hi);
      return st.cdf === 'dart' ? u : st.cdf === 'max' ? Math.pow(u, st.k) : u*u/9; };
    /* the q-quantile and the TeX of its derivation */
    const quant = q => st.cdf === 'dart' ? q : st.cdf === 'max' ? Math.pow(q, 1/st.k) : 3*Math.sqrt(q);
    const Ftex = () => st.cdf === 'dart' ? 'x' : st.cdf === 'max' ? `x^{${st.k}}` : 'x^{2}/9';

    function plot(ph, gh, a, b, xq, q){
      const C = P.COL, Fa = Fv(a), Fb = Fv(b);
      const F = frame({ w:ph ? 340 : 680, h:ph ? 300 : gh(265), xr:[-1.2, 4.2], yr:[0, 1.12],
        ylabel:'F_X(x)', xt:[-1, 0, 1, 2, 3, 4], yt:[0, 0.5, 1] });
      rise(F, b, Fa, Fb, C.out);
      // the quantile: across at height q, then down to x_q
      F.a.raw(`<line x1="${F.sx(-1.2).toFixed(2)}" y1="${F.sy(q).toFixed(2)}" x2="${F.sx(xq).toFixed(2)}" y2="${F.sy(q).toFixed(2)}" stroke="${C.mid}" stroke-width="1.6" stroke-dasharray="6 4"/>`);
      drop(F, xq, 0, q, C.mid);
      trace(F, Fv, [0, CDFS[st.cdf].hi], { color:C.in });
      drop(F, a, 0, Fa, C.h); drop(F, b, 0, Fb, C.h);
      dot(F, xq, q, C.mid); dot(F, a, Fa, C.h); dot(F, b, Fb, C.h);
      return F.a.svg();
    }

    function draw(root){
      // a <= b on [-1, 4], q on [0.01, 0.99], k from 1 to 5
      st.a = clamp(st.a, -20, 80); st.b = clamp(st.b, -20, 80); if(st.a > st.b) st.b = st.a;
      st.q = clamp(st.q, 1, 99); st.k = clamp(st.k, 1, 5);
      const a = st.a/20, b = st.b/20, q = st.q/100, d = CDFS[st.cdf];
      const Fa = Fv(a), Fb = Fv(b), pr = Fb - Fa, xq = quant(q);
      const ph = PHONE(), gh = GH(root);
      const lg = `${L('in','F_X(x)')}${L('h','F_X(a),\\ F_X(b)','lg-dot')}${L('out','F_X(b)-F_X(a)')}${L('mid','x_q','lg-dash')}`;
      root.querySelector('.plots').innerHTML = withLegend(plot(ph, gh, a, b, xq, q), lg, ph, true);

      const name = st.cdf === 'dart' ? '\\text{dart}' : st.cdf === 'max' ? `\\text{larger of } ${st.k} \\text{ spins}` : '';
      root.querySelector('.lab-eq').innerHTML = T(`${name ? name + ':\\ ' : ''}F_X(x)=${Ftex()},\\quad 0\\le x\\le ${d.hi}`, true);
      const dl = root.querySelector('.ro');
      dl.innerHTML = M(`
        <div><dt>$F_X(a)$</dt><dd>${T(N(Fa))}</dd></div>
        <div><dt>$F_X(b)$</dt><dd>${T(N(Fb))}</dd></div>
        <div><dt>$P(a<X\\le b)$</dt><dd class="okv">${T(N(pr))}</dd></div>
        <div><dt>Quantile $x_q$</dt><dd>${T(N(xq))}</dd></div>`);
      flowRO(dl, ph);

      // F at an end, said in words when the end lies outside the support
      const at = x => x <= 0 ? `F_X(${N(x)})&=0\\quad(\\text{at or below the support})`
        : x >= d.hi ? `F_X(${N(x)})&=1\\quad(\\text{at or above the support})`
        : `F_X(${N(x)})&=${st.cdf === 'dart' ? N(x) : st.cdf === 'max' ? `(${N(x)})^{${st.k}}` : `(${N(x)})^{2}/9`}${eqv(Fv(x))}`;
      const v = N(pr), rel = isEx(pr) ? '=' : '\\approx';
      // the quantile, solved from F(x_q) = q
      const qline = st.cdf === 'dart' ? `x_q=q=${N(q)}`
        : st.cdf === 'max' ? (st.k === 1 ? `x_q=q=${N(q)}` : `x_q^{${st.k}}=${N(q)}\\ \\Rightarrow\\ x_q=(${N(q)})^{1/${st.k}}${eqv(xq)}`)
        : `x_q^{2}/9=${N(q)}\\ \\Rightarrow\\ x_q=3\\sqrt{${N(q)}}${eqv(xq)}`;
      root.querySelector('.derive:not(.under)').innerHTML = M(`
        <div class="eq"><span class="eq-label">The other endpoint forms</span>${
          T(`P(a\\le X\\le b)=P(a<X<b)=P(a\\le X<b)${rel}${v}`, true)}</div>
        <div class="eq"><span class="eq-label">Quantile at $q=${N(q)}$</span>${
          T(`F_X(x_q)=q:\\quad ${qline}`, true)}</div>`);
      const note = a === b
        ? `<div class="note warn"><span class="note-h">An empty interval</span>
            With $a=b$ the interval $(a,b]$ holds no point, so its probability is $0$.</div>`
        : `<div class="note def"><span class="note-h">Endpoints</span>
            $F_X$ has no jumps, so $P(X=a)=P(X=b)=0$. Adding or removing an endpoint does not change the probability.</div>`;
      root.querySelector('.under').innerHTML = M(`
        <div class="eq"><span class="eq-label">From the CDF</span>${
          T(`\\begin{aligned}${at(b)}\\\\${at(a)}\\\\P(${N(a)}<X\\le ${N(b)})&=F_X(${N(b)})-F_X(${N(a)})${rel}${v}\\end{aligned}`, true)}</div>${note}`);

      showCtrl(root, 'k', st.cdf === 'max');
      putSlider(root, 'a', a); putSlider(root, 'b', b); putSlider(root, 'q', q); putSlider(root, 'k', st.k, String(st.k));
      pressSeg(root, 'cdf', st.cdf);
      fitEqs(root);
    }

    return { mount(root){
      root.innerHTML = M(SHELL(`
            <div class="lab-eq eq key" style="padding:14px 20px"></div>
            <div class="ctrls" style="align-items:end;grid-template-columns:repeat(${PHONE() ? 1 : 3},minmax(0,1fr))">
              <div class="ctrl" style="grid-column:${sp('span 2') || 'auto'}"><label><span>CDF of $X$</span></label>${segWrap('cdf', Object.keys(CDFS).map(k => [k, CDFS[k].seg]))}</div>
              ${slider('k', 'Spins $k$', 1, 5, 1, 2, 'number of spins k', 'k')}
              ${slider('a', 'Left end $a$', -1, 4, 0.05, 1, 'left end a')}
              ${slider('b', 'Right end $b$', -1, 4, 0.05, 2, 'right end b')}
              ${slider('q', 'Level $q$', 0.01, 0.99, 0.01, 0.5, 'level q of the quantile')}
            </div>
            <dl class="readout ro"></dl>
            <div class="derive stack"></div>`));
      root.addEventListener('input', e => { const k = e.target.dataset.v; if(!k) return;
        const v = parseFloat(e.target.value);
        // a <= b: moving one end past the other pushes the other along
        if(k === 'a'){ st.a = Math.round(20*v); if(st.a > st.b) st.b = st.a; }
        else if(k === 'b'){ st.b = Math.round(20*v); if(st.b < st.a) st.a = st.b; }
        else if(k === 'q') st.q = Math.round(100*v);
        else st.k = Math.round(v);
        draw(root); });
      root.addEventListener('click', e => { const b = e.target.closest('[data-seg=cdf]'); if(!b) return;
        st.cdf = b.dataset.val; draw(root); });
      draw(root);
      root.redraw = () => draw(root);
    }};
  })();

  /* ---- the densities that DN and MO share --------------------------------
     Each takes the parameters p = {L, w, k, ua, ub} and returns its support,
     its corners, the constant c, the density f, the CDF F in closed form and
     its TeX. L moves in tenths, w in twentieths, k in hundredths. */
  const SHAPES = {
    inc:{ seg:'rising', has:['L'], mk:p => { const L = p.L, c = 2/(L*L);
      return { lo:0, hi:L, brk:[0, L], c, peak:2/L,
        f:x => x >= 0 && x <= L ? c*x : 0, F:x => x <= 0 ? 0 : x >= L ? 1 : x*x/(L*L),
        tex:`f_X(x)=cx,\\ 0\\le x\\le ${N(L)}`,
        cTeX:`\\textstyle\\int_0^{L}cx\\,dx=cL^{2}/2=1\\ \\Rightarrow\\ c=2/L^{2}=2/${par(L)}^{2}${eqv(c)}` }; } },
    dec:{ seg:'falling', has:['L'], mk:p => { const L = p.L, c = 2/(L*L);
      return { lo:0, hi:L, brk:[0, L], c, peak:2/L,
        f:x => x >= 0 && x <= L ? c*(L - x) : 0, F:x => x <= 0 ? 0 : x >= L ? 1 : 1 - (L - x)*(L - x)/(L*L),
        tex:`f_X(x)=c(${N(L)}-x),\\ 0\\le x\\le ${N(L)}`,
        cTeX:`\\textstyle\\int_0^{L}c(L-x)\\,dx=cL^{2}/2=1\\ \\Rightarrow\\ c=2/L^{2}=2/${par(L)}^{2}${eqv(c)}` }; } },
    par:{ seg:'parabola', has:['w'], mk:p => { const w = p.w, c = 3/(4*w);
      return { lo:-w, hi:w, brk:[-w, w], c, peak:c,
        f:x => Math.abs(x) <= w ? c*(1 - x*x/(w*w)) : 0,
        F:x => x <= -w ? 0 : x >= w ? 1 : 0.5 + 3*x/(4*w) - x*x*x/(4*w*w*w),
        tex:`f_X(x)=c\\big(1-x^{2}/${par(w)}^{2}\\big),\\ |x|\\le ${N(w)}`,
        cTeX:`\\textstyle\\int_{-w}^{w}c(1-x^{2}/w^{2})\\,dx=4cw/3=1\\ \\Rightarrow\\ c=3/(4w)=3/(4(${N(w)}))${eqv(c)}` }; } },
    ramp:{ seg:'corner', has:['L','k'], mk:p => { const L = p.L, k = p.k, c = 1/(L - k/2);
      return { lo:0, hi:L, brk:[0, k, L], c, peak:c,
        f:x => x < 0 || x > L ? 0 : x < k ? c*x/k : c,
        F:x => x <= 0 ? 0 : x >= L ? 1 : x < k ? c*x*x/(2*k) : c*(x - k/2),
        tex:`f_X(x)=c\\min(x/${N(k)},1),\\ 0\\le x\\le ${N(L)}`,
        cTeX:`\\textstyle\\int_0^{L}f_X\\,dx=c(k/2+L-k)=1\\ \\Rightarrow\\ c=1/(L-k/2)=1/(${N(L)}-${N(k)}/2)${eqv(c)}` }; } }
  };
  /* the uniform (a, b) density, the fifth shape of MO */
  const UNI = { seg:'uniform', has:['ua','ub'], mk:p => { const a = p.ua, b = p.ub, c = 1/(b - a);
    return { lo:a, hi:b, brk:[a, b], c, peak:c,
      f:x => x >= a && x <= b ? c : 0, F:x => x <= a ? 0 : x >= b ? 1 : (x - a)*c,
      tex:`f_X(x)=1/${N(b - a)},\\ ${N(a)}\\le x\\le ${N(b)}` }; } };
  /* the parameter state of a shape: L in tenths, w in twentieths, k in hundredths, a and b in tenths */
  const shapeP = s => ({ L:s.L/10, w:s.w/20, k:s.k/100, ua:s.ua/10, ub:s.ub/10 });
  /* the shape parameters again, kept in their ranges: k from 0.1L to 0.9L */
  const fixShape = s => { s.L = clamp(s.L, 10, 40); s.w = clamp(s.w, 10, 40);
    s.k = clamp(s.k, s.L, 9*s.L); s.ua = clamp(s.ua, -20, 39); s.ub = clamp(s.ub, -19, 40);
    if(s.ub <= s.ua) s.ub = s.ua + 1; };
  /* the plotted range of a shape: its support with a margin */
  const span = m => { const d = 0.15*(m.hi - m.lo); return [m.lo - d, m.hi + d]; };
  /* the parameter sliders of DN and MO */
  const shapeCtrls = (s) => `
              ${slider('L', 'Length $L$', 1, 4, 0.1, s.L/10, 'length L', 'L')}
              ${slider('w', 'Half width $w$', 0.5, 2, 0.05, s.w/20, 'half width w', 'w')}
              ${slider('k', 'Corner $k$', 0.1, 0.9, 0.01, s.k/100, 'corner k', 'k')}`;
  /* one input of a shape slider into the state */
  const shapeInput = (s, k, v) => {
    if(k === 'L') s.L = Math.round(10*v); else if(k === 'w') s.w = Math.round(20*v);
    else if(k === 'k') s.k = Math.round(100*v);
    else if(k === 'ua'){ s.ua = Math.round(10*v); if(s.ub <= s.ua) s.ub = s.ua + 1; }
    else if(k === 'ub'){ s.ub = Math.round(10*v); if(s.ua >= s.ub) s.ua = s.ub - 1; }
    else return false;
    return true;
  };
  /* show the sliders of the chosen shape and set their values */
  const shapeShow = (root, s, has) => {
    ['L','w','k','ua','ub'].forEach(c => showCtrl(root, c, has.includes(c)));
    rangeOf(root, 'k', s.L/100, 9*s.L/100);
    putSlider(root, 'L', s.L/10); putSlider(root, 'w', s.w/20); putSlider(root, 'k', s.k/100);
    putSlider(root, 'ua', s.ua/10); putSlider(root, 'ub', s.ub/10);
  };

  /* =======================================================================
     DN · DENSITY AND AREA
     Each density is c times a shape, with c fixed by total area 1. The
     area over (a, b] is F(b) - F(a) from the closed-form CDF. A strip of
     width Δ at a has area f(a)Δ, close to P(a < X <= a + Δ) while the
     density stays nearly level across the strip.
     ======================================================================= */
  const DN = (() => {
    let st = { sh:'inc', L:15, w:20, k:60, ua:0, ub:10, a:10, b:24, d:20 };   // a, b in twentieths, Δ in hundredths

    function draw(root){
      fixShape(st);
      const m = SHAPES[st.sh].mk(shapeP(st)), [x0, x1] = span(m);
      // a <= b inside the plotted range, on the twentieths
      const lo20 = Math.ceil(20*x0 - 1e-9), hi20 = Math.floor(20*x1 + 1e-9);
      st.a = clamp(st.a, lo20, hi20); st.b = clamp(st.b, lo20, hi20); if(st.a > st.b) st.b = st.a;
      st.d = clamp(st.d, 1, 50);
      const a = st.a/20, b = st.b/20, D = st.d/100;
      const Fa = m.F(a), Fb = m.F(b), area = Fb - Fa;
      const fa = m.f(a), strip = fa*D, exact = m.F(a + D) - Fa, gap = strip - exact;
      const ph = PHONE(), gh = GH(root), C = P.COL;

      // top: the density with the area on (a, b] and the strip at a
      const top = m.peak*1.3, xt = ticksOf(x0, x1, ph ? 4 : 7);
      const F1 = frame({ w:ph ? 340 : 680, h:ph ? 240 : gh(185), xr:[x0, x1], yr:[0, top], ylabel:'f_X(x)', xt, yt:ticksOf(0, top, 4) });
      fill(F1, m.f, a, b, m.brk, C.out);
      F1.a.raw(`<rect x="${F1.sx(a).toFixed(2)}" y="${F1.sy(fa).toFixed(2)}" width="${Math.max(1, F1.sx(a + D) - F1.sx(a)).toFixed(2)}"`
        + ` height="${(F1.sy(0) - F1.sy(fa)).toFixed(2)}" ${PFIG.tint(C.h, 0.18)} stroke="${C.h}" stroke-width="2"/>`);
      trace(F1, m.f, m.brk, { color:C.in });
      // bottom: the CDF with the rise F(b) - F(a) at b
      const F2 = frame({ w:ph ? 340 : 680, h:ph ? 220 : gh(150), xr:[x0, x1], yr:[0, 1.12], ylabel:'F_X(x)', xt, yt:[0, 0.5, 1] });
      rise(F2, b, Fa, Fb, C.out);
      trace(F2, m.F, m.brk, { color:C.in });
      dot(F2, a, Fa, C.h); dot(F2, b, Fb, C.h);
      const lg1 = `${L('in','f_X(x)')}${L('out','P(a<X\\le b)')}${L('h','f_X(a)\\Delta')}`;
      const lg2 = `${L('in','F_X(x)')}${L('out','F_X(b)-F_X(a)')}`;
      root.querySelector('.plots').innerHTML = withLegend(F1.a.svg(), lg1, ph) + withLegend(F2.a.svg(), lg2, ph, true);

      root.querySelector('.lab-eq').innerHTML = T(m.tex, true);
      const dl = root.querySelector('.ro');
      dl.innerHTML = M(`
        <div><dt>Constant $c$</dt><dd>${T(N(m.c))}</dd></div>
        <div><dt>$P(a<X\\le b)$</dt><dd class="okv">${T(N(area))}</dd></div>
        <div><dt>Peak $f_X$</dt><dd>${T(N(m.peak))}</dd></div>
        <div><dt>$f_X(a)\\Delta$</dt><dd>${T(N(strip))}</dd></div>
        <div><dt>$P(a<X\\le a+\\Delta)$</dt><dd>${T(N(exact))}</dd></div>`);
      flowRO(dl, ph, 'auto');

      root.querySelector('.derive:not(.under)').innerHTML = M(`
        <div class="eq"><span class="eq-label">Constant from total area $1$, then the area over $(a,b]$</span>${
          T(`\\begin{aligned}&${m.cTeX.replace('\\ \\Rightarrow\\ ', '\\\\&')}\\\\&P(${N(a)}<X\\le ${N(b)})=F_X(${N(b)})-F_X(${N(a)})${eqv(area)}\\end{aligned}`, true)}</div>`);

      // the strip: is a corner or an edge of the support inside it, or at its left end?
      const cut = m.brk.find(v => v > a && v < a + D)
        ?? m.brk.find(v => Math.abs(v - a) < 1e-9 && Math.abs(m.f(a) - m.f(a + 1e-9)) > 1e-6);
      const kind = cut == null ? null : st.sh === 'ramp' && Math.abs(cut - m.brk[1]) < 1e-9 ? 'the corner' : 'the edge of the support';
      // the strip against the probability it approximates, then why they differ
      const sv = `$f_X(a)\\Delta=${N(fa)}(${N(D)})${eqv(strip)}$ against $F_X(${N(a + D)})-F_X(${N(a)})${eqv(exact)}$.`;
      const note = cut != null
        ? `<div class="note warn"><span class="note-h">A corner in the strip</span>
            ${sv} The strip meets ${kind} at $x=${N(cut)}$, where the density changes slope or jumps.</div>`
        : m.peak > 1
        ? `<div class="note err"><span class="note-h">Common error</span>
            Reading the density as a probability: the peak is $${N(m.peak)}>1$, yet every area is at most $1$. Strip: ${sv}</div>`
        : `<div class="note def"><span class="note-h">A thin strip</span>
            ${sv} The density changes little across $\\Delta=${N(D)}$, so the two are close.</div>`;
      root.querySelector('.under').innerHTML = M(note);

      shapeShow(root, st, SHAPES[st.sh].has);
      rangeOf(root, 'a', lo20/20, hi20/20); rangeOf(root, 'b', lo20/20, hi20/20);
      putSlider(root, 'a', a); putSlider(root, 'b', b); putSlider(root, 'd', D);
      pressSeg(root, 'sh', st.sh);
      fitEqs(root);
    }

    return { mount(root){
      root.innerHTML = M(SHELL(`
            <div class="lab-eq eq key" style="padding:14px 20px"></div>
            <div class="ctrls" style="align-items:end;grid-template-columns:repeat(${PHONE() ? 1 : 4},minmax(0,1fr))">
              <div class="ctrl" style="grid-column:${sp('span 3') || 'auto'}"><label><span>Density</span></label>${segWrap('sh', Object.keys(SHAPES).map(k => [k, SHAPES[k].seg]))}</div>
              ${slider('d', 'Strip $\\Delta$', 0.01, 0.5, 0.01, 0.2, 'strip width delta')}
              ${shapeCtrls(st)}
              ${slider('a', 'Left end $a$', -0.25, 1.75, 0.05, 0.5, 'left end a')}
              ${slider('b', 'Right end $b$', -0.25, 1.75, 0.05, 1.2, 'right end b')}
            </div>
            <dl class="readout ro"></dl>
            <div class="derive stack"></div>`));
      root.addEventListener('input', e => { const k = e.target.dataset.v; if(!k) return;
        const v = parseFloat(e.target.value);
        if(shapeInput(st, k, v)){ /* a shape parameter */ }
        else if(k === 'a'){ st.a = Math.round(20*v); if(st.a > st.b) st.b = st.a; }
        else if(k === 'b'){ st.b = Math.round(20*v); if(st.b < st.a) st.a = st.b; }
        else st.d = Math.round(100*v);
        draw(root); });
      root.addEventListener('click', e => { const b = e.target.closest('[data-seg=sh]'); if(!b) return;
        st.sh = b.dataset.val; draw(root); });
      draw(root);
      root.redraw = () => draw(root);
    }};
  })();

  /* =======================================================================
     MO · EXPECTED VALUE AS A BALANCE POINT
     E[X] is where the density balances. E[g(X)] is the signed area under
     g(x) f_X(x), integrated piece by piece between the corners of f and g.
     For the indicator of x > t, g(X) is Bernoulli with p = P(X > t).
     ======================================================================= */
  const MO = (() => {
    const GS_ = {
      x:  { seg:'$x$',            g:x => x,                      tex:'x' },
      x2: { seg:'$x^{2}$',        g:x => x*x,                    tex:'x^{2}' },
      ab: { seg:'$|x|$',          g:x => Math.abs(x),            tex:'|x|', cut:[0] },
      ex: { seg:'$e^{x}$',        g:x => Math.exp(x),            tex:'e^{x}' },
      cs: { seg:'$\\cos 2\\pi x$', g:x => Math.cos(2*Math.PI*x),  tex:'\\cos 2\\pi x' },
      ind:{ seg:'$1\\{x>t\\}$',   g:null,                        tex:'1\\{x>t\\}' }
    };
    let st = { sh:'ramp', g:'x2', t:100, L:30, w:20, k:150, ua:-10, ub:30 };   // t in hundredths

    function draw(root){
      fixShape(st); st.t = clamp(st.t, -300, 500);
      const sh = st.sh === 'uni' ? UNI : SHAPES[st.sh], m = sh.mk(shapeP(st)), t = st.t/100;
      const G = GS_[st.g], g = G.g || (x => x > t ? 1 : 0);
      const cuts = [...m.brk, ...(G.cut || []), ...(st.g === 'ind' ? [t] : [])];
      // the moments, each as an integral over the support split at every corner
      const E = integ(x => x*m.f(x), m.lo, m.hi, cuts), E2 = integ(x => x*x*m.f(x), m.lo, m.hi, cuts);
      const V = Math.max(0, E2 - E*E);
      const p = st.g === 'ind' ? 1 - m.F(t) : null;          // P(X > t) from the closed-form CDF
      const Eg = st.g === 'ind' ? p : integ(x => g(x)*m.f(x), m.lo, m.hi, cuts);
      const gE = st.g === 'ind' ? (E > t + 1e-9 ? 1 : 0) : g(E);   // E on the threshold counts as not above it
      const ph = PHONE(), gh = GH(root), C = P.COL, [x0, x1] = span(m);
      const xt = ticksOf(x0, x1, ph ? 4 : 7);

      // top: the density on a beam, balanced on a fulcrum at E[X]
      const top = m.peak*1.3, F1 = frame({ w:ph ? 340 : 680, h:ph ? 240 : gh(185), xr:[x0, x1], yr:[-0.2*top, top],
        ylabel:'f_X(x)', xt, yt:ticksOf(0, top, 3) });
      F1.a.hline(F1.K, { color:C.axis, dash:'none', width:1.4, opacity:1 });
      if(st.g === 'ind') fill(F1, m.f, t, m.hi, m.brk, C.h, 0.3);
      trace(F1, m.f, m.brk, { color:C.in });
      const fx = F1.sx(E), fy = F1.sy(0), fh = F1.sy(0) - F1.sy(-0.17*top);
      F1.a.raw(`<path d="M${fx.toFixed(2)},${fy.toFixed(2)}l${(-0.7*fh).toFixed(2)},${fh.toFixed(2)}h${(1.4*fh).toFixed(2)}Z" fill="${C.out}"/>`);
      // bottom: the integrand g(x) f(x), its positive and negative areas
      const hgf = x => g(x)*m.f(x), xs = samples(m.lo, m.hi, cuts, 200).map(hgf);
      const hmax = Math.max(0, ...xs), hmin = Math.min(0, ...xs);
      const yhi = hmax > 0 ? hmax*1.25 : 0.1, ylo = hmin < 0 ? hmin*1.25 : 0;
      const F2 = frame({ w:ph ? 340 : 680, h:ph ? 240 : gh(170), xr:[x0, x1], yr:[ylo, yhi],
        ylabel:`g(x)f_X(x)`, xt, yt:ticksOf(ylo, yhi, 4) });
      if(ylo < 0) F2.a.hline(F2.K, { color:C.axis, dash:'none', width:1.4, opacity:1 });
      fill(F2, x => Math.max(0, hgf(x)), m.lo, m.hi, cuts, C.out, 0.3);
      fill(F2, x => Math.min(0, hgf(x)), m.lo, m.hi, cuts, C.mid, 0.3);
      trace(F2, hgf, cuts, { color:C.in });
      if(st.g === 'ind'){ F1.a.vline(X_(t), { color:C.h, dash:'6 4', width:1.6, opacity:1 });
        F2.a.vline(X_(t), { color:C.h, dash:'6 4', width:1.6, opacity:1 }); }
      const lg1 = `${L('in','f_X(x)')}${L('out','E[X]\\ \\text{(fulcrum)}','lg-dot')}${st.g === 'ind' ? L('h','x>t') : ''}`;
      const lg2 = `${L('out','\\text{positive area}')}${ylo < 0 ? L('mid','\\text{negative area}') : ''}`;
      root.querySelector('.plots').innerHTML = withLegend(F1.a.svg(), lg1, ph) + withLegend(F2.a.svg(), lg2, ph);

      root.querySelector('.lab-eq').innerHTML = T(`${m.tex},\\quad g(x)=${G.tex}${st.g === 'ind' ? `,\\ t=${N(t)}` : ''}`, true);
      const dl = root.querySelector('.ro');
      dl.innerHTML = M(`
        <div><dt>$E[X]$</dt><dd>${T(N(E))}</dd></div>
        <div><dt>$E[g(X)]$</dt><dd class="okv">${T(N(Eg))}</dd></div>
        <div><dt>$g(E[X])$</dt><dd>${T(N(gE))}</dd></div>
        <div><dt>$\\operatorname{Var}[X]$</dt><dd>${T(N(V))}</dd></div>`);
      flowRO(dl, ph);

      const lim = `_{${N(m.lo)}}^{${N(m.hi)}}`;
      root.querySelector('.derive:not(.under)').innerHTML = M(`
        <div class="eq"><span class="eq-label">Balance point, $E[g(X)]$ and the variance</span>${T(`\\begin{aligned}E[X]&=\\textstyle\\int${lim}x\\,f_X(x)\\,dx${eqv(E)}\\\\E[g(X)]&=${
          st.g === 'ind' ? `P(X>${N(t)})=1-F_X(${N(t)})${eqv(Eg)}` : `\\textstyle\\int${lim}${G.tex}\\,f_X(x)\\,dx${eqv(Eg)}`}\\\\\\operatorname{Var}[X]&=E[X^{2}]-(E[X])^{2}=${N(E2)}-${par(E)}^{2}${eqv(V)}\\end{aligned}`, true)}</div>`);

      // the note: Bernoulli for the indicator; otherwise E[g(X)] against g(E[X])
      let note;
      if(st.g === 'ind') note = `<div class="note def"><span class="note-h">A Bernoulli variable</span>
          $g(X)$ is $1$ when $X>t$ and $0$ otherwise, so it is Bernoulli with $p=P(X>${N(t)})=${N(p)}$.${
          t >= m.hi ? ' Here $t$ lies at or right of the support, so $X>t$ never happens and $p=0$.'
          : t < m.lo ? ' Here $t$ lies left of the support, so $X>t$ always happens and $p=1$.' : ''}</div>`;
      else if(st.g === 'x') note = `<div class="note ok"><span class="note-h">A linear $g$</span>
          For $g(x)=x$ the two agree: $E[g(X)]=g(E[X])=${N(E)}$.</div>`;
      else if(Math.abs(Eg - gE) <= 1e-9*Math.max(1, Math.abs(Eg))) note = `<div class="note ok"><span class="note-h">Equal here</span>
          Here $E[g(X)]$ and $g(E[X])$ agree at $${N(Eg)}$. For other parameters they differ.</div>`;
      else note = `<div class="note err"><span class="note-h">Common error</span>
          Using $g(E[X])$ for $E[g(X)]$. Here $g(E[X])=${N(gE)}$, but $E[g(X)]=${N(Eg)}$.</div>`;
      root.querySelector('.under').innerHTML = M(note);

      shapeShow(root, st, sh.has);
      showCtrl(root, 't', st.g === 'ind');
      putSlider(root, 't', t);
      pressSeg(root, 'sh', st.sh); pressSeg(root, 'g', st.g);
      fitEqs(root);
    }

    return { mount(root){
      root.innerHTML = M(SHELL(`
            <div class="lab-eq eq key" style="padding:14px 20px"></div>
            <div class="ctrls" style="align-items:end;grid-template-columns:repeat(${PHONE() ? 1 : 3},minmax(0,1fr))">
              ${segCtrl('Density', 'sh', [...Object.keys(SHAPES).map(k => [k, SHAPES[k].seg]), ['uni', UNI.seg]])}
              ${segCtrl('Function $g$', 'g', Object.keys(GS_).map(k => [k, GS_[k].seg]))}
              ${shapeCtrls(st)}
              ${slider('ua', 'Left end $a$', -2, 3.9, 0.1, st.ua/10, 'left end a of the uniform', 'ua')}
              ${slider('ub', 'Right end $b$', -1.9, 4, 0.1, st.ub/10, 'right end b of the uniform', 'ub')}
              ${slider('t', 'Threshold $t$', -3, 5, 0.01, 1, 'threshold t of the indicator', 't')}
            </div>
            <dl class="readout ro"></dl>
            <div class="derive stack"></div>`));
      root.addEventListener('input', e => { const k = e.target.dataset.v; if(!k) return;
        const v = parseFloat(e.target.value);
        if(!shapeInput(st, k, v)) st.t = Math.round(100*v);
        draw(root); });
      root.addEventListener('click', e => { const b = e.target.closest('[data-seg=sh],[data-seg=g]'); if(!b) return;
        st[b.dataset.seg] = b.dataset.val; draw(root); });
      draw(root);
      root.redraw = () => draw(root);
    }};
  })();

  /* =======================================================================
     FC · UNIFORM, EXPONENTIAL AND MEMORY
     Uniform (a, b): F = (x - a)/(b - a) on [a, b]. Exponential (λ):
     F = 1 - e^{-λx} for x >= 0. Memory compares P(X > t + h | X > t), the
     ratio P(X > t + h)/P(X > t), with P(X > h). For the exponential the
     ratio is e^{-λh}; for the uniform equality is decided from the numbers.
     ======================================================================= */
  const FC = (() => {
    let st = { fam:'exp', mode:'mem', ua:-2, ub:6, lam:50, c:10, d:30, t:20, h:10 };   // a, b in halves; λ in hundredths; c, d, t, h in tenths
    const XR = { uni:[-6, 11], exp:[-1, 12] };

    /* survival P(X > x), CDF and density of the chosen family */
    function model(){
      if(st.fam === 'uni'){ const a = st.ua/2, b = st.ub/2, w = b - a;
        return { a, b, E:(a + b)/2, V:w*w/12, peak:1/w, brk:[a, b],
          f:x => x >= a && x <= b ? 1/w : 0, F:x => x <= a ? 0 : x >= b ? 1 : (x - a)/w,
          S:x => x <= a ? 1 : x >= b ? 0 : (b - x)/w }; }
      const l = st.lam/100;
      return { l, E:1/l, V:1/(l*l), peak:l, brk:[0],
        f:x => x >= 0 ? l*Math.exp(-l*x) : 0, F:x => x <= 0 ? 0 : -Math.expm1(-l*x),
        S:x => x <= 0 ? 1 : Math.exp(-l*x) };
    }

    function draw(root){
      // a < b on [-5, 10] in halves, λ on [0.1, 3], c <= d in the plotted range, t, h on [0, 12]
      st.ua = clamp(st.ua, -10, 19); st.ub = clamp(st.ub, -9, 20); if(st.ub <= st.ua) st.ub = st.ua + 1;
      st.lam = clamp(st.lam, 10, 300);
      const [x0, x1] = XR[st.fam];
      st.c = clamp(st.c, 10*x0, 10*x1); st.d = clamp(st.d, 10*x0, 10*x1); if(st.c > st.d) st.d = st.c;
      st.t = clamp(st.t, 0, 120); st.h = clamp(st.h, 0, 120);
      const m = model(), uni = st.fam === 'uni', mem = st.mode === 'mem';
      const c = st.c/10, d = st.d/10, t = st.t/10, h = st.h/10, sd = Math.sqrt(m.V);
      const ph = PHONE(), gh = GH(root), C = P.COL;
      const xt = uni ? [-6, -4, -2, 0, 2, 4, 6, 8, 10] : [0, 2, 4, 6, 8, 10, 12];

      // top: the density, with (c, d] shaded or the parts beyond t and t + h
      const top = m.peak*1.3, F1 = frame({ w:ph ? 340 : 680, h:ph ? 240 : gh(190), xr:[x0, x1], yr:[0, top],
        ylabel:'f_X(x)', xt, yt:ticksOf(0, top, 4) });
      if(mem){ fill(F1, m.f, t, x1, m.brk, C.h, 0.3); fill(F1, m.f, t + h, x1, m.brk, C.out, 0.34); }
      else {
        fill(F1, m.f, c, d, m.brk, C.out);
        // the mean and one standard deviation either side, as a bar under the top of the frame
        const yb = 1.12*m.peak;
        F1.a.raw(`<line x1="${F1.sx(Math.max(x0, m.E - sd)).toFixed(2)}" y1="${F1.sy(yb).toFixed(2)}" x2="${F1.sx(Math.min(x1, m.E + sd)).toFixed(2)}" y2="${F1.sy(yb).toFixed(2)}" stroke="${C.mid}" stroke-width="3"/>`);
        drop(F1, m.E, 0, yb, C.mid); dot(F1, m.E, yb, C.mid);
      }
      trace(F1, m.f, m.brk, { color:C.in });
      let F2, lg2;
      if(!mem){
        // bottom: the CDF with the rise F(d) - F(c)
        F2 = frame({ w:ph ? 340 : 680, h:ph ? 220 : gh(160), xr:[x0, x1], yr:[0, 1.12], ylabel:'F_X(x)', xt, yt:[0, 0.5, 1] });
        rise(F2, d, m.F(c), m.F(d), C.out);
        trace(F2, m.F, m.brk, { color:C.in });
        dot(F2, c, m.F(c), C.h); dot(F2, d, m.F(d), C.h);
        lg2 = `${L('in','F_X(x)')}${L('out','F_X(d)-F_X(c)')}`;
      } else {
        // bottom: P(X > u) for a new item against P(X > t + u | X > t), as functions of the horizon u
        const St = m.S(t);
        F2 = frame({ w:ph ? 340 : 680, h:ph ? 220 : gh(160), xr:[0, 12], yr:[0, 1.12], xlabel:'u', ylabel:'\\text{probability}',
          xt:[0, 2, 4, 6, 8, 10, 12], yt:[0, 0.5, 1] });
        F2.a.vline(X_(h), { color:C.h, dash:'6 4', width:1.6, opacity:1 });
        trace(F2, m.S, m.brk, { color:C.in });
        if(St > 0) trace(F2, u => m.S(t + u)/St, m.brk.map(v => v - t), { color:C.out, dash:'8 6' });
        dot(F2, h, m.S(h), C.in); if(St > 0) dot(F2, h, m.S(t + h)/St, C.out);
        lg2 = `${L('in','P(X>u)')}${St > 0 ? L('out','P(X>t+u\\mid X>t)','lg-dash') : ''}`;
      }
      const lg1 = mem ? `${L('in','f_X(x)')}${L('h','X>t')}${L('out','X>t+h')}`
        : `${L('in','f_X(x)')}${L('out','P(c<X\\le d)')}${L('mid','E[X]\\pm\\sigma_X')}`;
      root.querySelector('.plots').innerHTML = withLegend(F1.a.svg(), lg1, ph) + withLegend(F2.a.svg(), lg2, ph);

      root.querySelector('.lab-eq').innerHTML = T(uni
        ? `X\\sim\\text{uniform }(${N(m.a)},${N(m.b)}),\\quad f_X(x)=1/${N(m.b - m.a)},\\ ${N(m.a)}\\le x\\le ${N(m.b)}`
        : `X\\sim\\text{exponential }(${N(m.l)}),\\quad f_X(x)=${N(m.l)}e^{-${N(m.l)}x},\\ x\\ge0`, true);
      const dl = root.querySelector('.ro'), der = root.querySelector('.derive:not(.under)'), und = root.querySelector('.under');
      // the survival P(X > x) of either family, as TeX with its value
      const Stex = x => uni ? (x <= m.a ? `P(X>${N(x)})&=1` : x >= m.b ? `P(X>${N(x)})&=0`
          : `P(X>${N(x)})&=(${N(m.b)}-${N(x)})/${N(m.b - m.a)}${eqv(m.S(x))}`)
        : `P(X>${N(x)})&=e^{-${N(m.l)}(${N(x)})}${m.S(x) === 1 ? '=1' : '\\approx' + pTeX(m.S(x))}`;
      if(!mem){
        // exponential: P(c<X<=d) = e^{-l c'}(1 - e^{-l(d-c')}) with c' = max(c, 0), no cancellation
        const c0 = Math.max(c, 0);
        const pr = uni ? m.F(d) - m.F(c) : d <= c0 ? 0 : -Math.exp(-m.l*c0)*Math.expm1(-m.l*(d - c0));
        dl.innerHTML = M(`
          <div><dt>$E[X]$</dt><dd>${T(N(m.E))}</dd></div>
          <div><dt>$\\operatorname{Var}[X]$</dt><dd>${T(N(m.V))}</dd></div>
          <div><dt>$\\sigma_X$</dt><dd>${T(N(sd))}</dd></div>
          <div><dt>$P(c<X\\le d)$</dt><dd class="okv">${T(pTeX(pr))}</dd></div>`);
        const Fl = x => uni ? (x <= m.a ? `F_X(${N(x)})&=0` : x >= m.b ? `F_X(${N(x)})&=1`
            : `F_X(${N(x)})&=\\frac{${par(x)}-${par(m.a)}}{${N(m.b - m.a)}}${eqv(m.F(x))}`)
          : (x <= 0 ? `F_X(${N(x)})&=0` : `F_X(${N(x)})&=1-e^{-${N(m.l)}(${N(x)})}${eqv(m.F(x))}`);
        der.innerHTML = M(`
          <div class="eq"><span class="eq-label">Interval from the CDF</span>${
            T(uni ? `\\begin{aligned}${Fl(d)}\\\\${Fl(c)}\\\\P(${N(c)}<X\\le ${N(d)})&=F_X(${N(d)})-F_X(${N(c)})${isEx(pr) ? '=' : '\\approx'}${pTeX(pr)}\\end{aligned}`
              // exponential: the difference of two tails, so a far thin interval shows its true size
              : `\\begin{aligned}${Stex(c)}\\\\${Stex(d)}\\\\P(${N(c)}<X\\le ${N(d)})&=P(X>${N(c)})-P(X>${N(d)})${isEx(pr) ? '=' : '\\approx'}${pTeX(pr)}\\end{aligned}`, true)}</div>`);
        und.innerHTML = M(`
          <div class="note def"><span class="note-h">${uni ? 'Uniform' : 'Exponential'}</span>${uni
            ? `$E[X]=(a+b)/2=${N(m.E)}$, the midpoint, and $\\operatorname{Var}[X]=(b-a)^{2}/12=${N(m.V)}$. Equal lengths inside $[a,b]$ have equal probability.`
            : `$E[X]=1/\\lambda=${N(m.E)}$ and $\\operatorname{Var}[X]=1/\\lambda^{2}=${N(m.V)}$. A larger $\\lambda$ puts more probability near $0$.`}</div>`);
      } else {
        const St = m.S(t), Sth = m.S(t + h), Sh = m.S(h);
        const defd = St > 0, cond = defd ? Sth/St : NaN;
        const und_ = T('\\text{undefined}');
        dl.innerHTML = M(`
          <div><dt>$P(X>t)$</dt><dd>${T(pTeX(St))}</dd></div>
          <div><dt>$P(X>t+h)$</dt><dd>${T(pTeX(Sth))}</dd></div>
          <div><dt>$P(X>t+h\\mid X>t)$</dt><dd class="${defd ? 'okv' : 'warnv'}">${defd ? T(pTeX(cond)) : und_}</dd></div>
          <div><dt>$P(X>h)$</dt><dd>${T(pTeX(Sh))}</dd></div>`);
        der.innerHTML = M(defd
          ? `<div class="eq"><span class="eq-label">Given $X>t$, and a new item</span>${
              T(uni ? `\\begin{aligned}P(X>t+h\\mid X>t)&=P(X>${N(t + h)})/P(X>${N(t)})\\\\&=${pTeX(Sth)}/${pTeX(St)}${isEx(cond) ? '=' : '\\approx'}${pTeX(cond)}\\\\${Stex(h)}\\end{aligned}`
                : `\\begin{aligned}P(X>t+h\\mid X>t)&=e^{-\\lambda(t+h)}/e^{-\\lambda t}=e^{-\\lambda h}\\\\&=e^{-${N(m.l)}(${N(h)})}${cond === 1 ? '=1' : '\\approx' + pTeX(cond)}\\\\${Stex(h)}\\end{aligned}`, true)}</div>`
          : `<div class="eq"><span class="eq-label">Given $X>t$</span>${
              T(`\\begin{aligned}${Stex(t)}\\\\P(X>t+h\\mid X>t)&=P(X>t+h)/0\\quad\\text{is not defined}\\end{aligned}`, true)}</div>`);
        // equal or different, decided from the numbers themselves
        const same = defd && Math.abs(cond - Sh) <= 1e-12*Math.max(1e-300, Sh);
        let note;
        if(!defd) note = `<div class="note err"><span class="note-h">No condition to use</span>
            $X$ never exceeds $b=${N(m.b)}$, so $P(X>${N(t)})=0$ and the conditional probability is not defined.</div>`;
        else if(!uni) note = `<div class="note ok"><span class="note-h">Memoryless</span>
            Both sides equal $e^{-\\lambda h}$. An item that has lasted $t=${N(t)}$ is as good as new: the past wait does not count.</div>`;
        else if(same){
          // the reason for an equality, most specific first
          const why = Sh === 0 ? `Both sides are $0$, because $h\\ge b$.`
            : h === 0 ? `With $h=0$ both sides are $1$, since $a\\ge0$.`
            : t === 0 ? `With $t=0$ and $a\\ge0$, the condition $X>0$ always holds.`
            : t + h <= m.a ? `Both sides are $1$, because $t+h\\le a$ and $X$ always exceeds $t+h$.`
            : `The two numbers agree here, but for other $t$ and $h$ they differ.`;
          note = `<div class="note def"><span class="note-h">Equal here</span>${why}</div>`;
        } else note = `<div class="note warn"><span class="note-h">The uniform remembers</span>
            Here $P(X>t+h\\mid X>t)=${pTeX(cond)}$ but $P(X>h)=${pTeX(Sh)}$. Waiting changes the chance of lasting $h$ more.</div>`;
        und.innerHTML = M(note);
      }
      flowRO(dl, ph, 'auto');

      showCtrl(root, 'ua', uni); showCtrl(root, 'ub', uni); showCtrl(root, 'lam', !uni);
      // four sliders to a row for the uniform, three for the exponential
      if(!ph) ['ua','ub','lam','c','d','t','h'].forEach(k => root.querySelectorAll(`[data-ctl="${k}"]`)
        .forEach(c => { c.style.gridColumn = uni ? 'span 3' : 'span 4'; }));
      showCtrl(root, 'c', !mem); showCtrl(root, 'd', !mem); showCtrl(root, 't', mem); showCtrl(root, 'h', mem);
      rangeOf(root, 'c', x0, x1); rangeOf(root, 'd', x0, x1);
      putSlider(root, 'ua', st.ua/2); putSlider(root, 'ub', st.ub/2); putSlider(root, 'lam', st.lam/100);
      putSlider(root, 'c', c); putSlider(root, 'd', d); putSlider(root, 't', t); putSlider(root, 'h', h);
      pressSeg(root, 'fam', st.fam); pressSeg(root, 'mode', st.mode);
      fitEqs(root);
    }

    return { mount(root){
      root.innerHTML = M(SHELL(`
            <div class="lab-eq eq key" style="padding:14px 20px"></div>
            <div class="ctrls" style="align-items:end;grid-template-columns:repeat(${PHONE() ? 1 : 12},minmax(0,1fr))">
              <div class="ctrl" style="grid-column:${sp('span 6') || 'auto'}"><label><span>Family</span></label>${segWrap('fam', [['uni','uniform $(a,b)$'], ['exp','exponential $(\\lambda)$']])}</div>
              <div class="ctrl" style="grid-column:${sp('span 6') || 'auto'}"><label><span>Mode</span></label>${segWrap('mode', [['shape','shape'], ['mem','memory']])}</div>
              ${slider('ua', 'Left end $a$', -5, 9.5, 0.5, -1, 'left end a of the uniform', 'ua', sp('span 2'))}
              ${slider('ub', 'Right end $b$', -4.5, 10, 0.5, 3, 'right end b of the uniform', 'ub', sp('span 2'))}
              ${slider('lam', 'Rate $\\lambda$', 0.1, 3, 0.01, 0.5, 'rate lambda', 'lam', sp('span 2'))}
              ${slider('c', 'Left end $c$', -1, 12, 0.1, 1, 'left end c', 'c', sp('span 2'))}
              ${slider('d', 'Right end $d$', -1, 12, 0.1, 3, 'right end d', 'd', sp('span 2'))}
              ${slider('t', 'Wait $t$', 0, 12, 0.1, 2, 'wait t', 't', sp('span 2'))}
              ${slider('h', 'Horizon $h$', 0, 12, 0.1, 1, 'horizon h', 'h', sp('span 2'))}
            </div>
            <dl class="readout ro"></dl>
            <div class="derive stack"></div>`));
      root.addEventListener('input', e => { const k = e.target.dataset.v; if(!k) return;
        const v = parseFloat(e.target.value);
        if(k === 'ua'){ st.ua = Math.round(2*v); if(st.ub <= st.ua) st.ub = st.ua + 1; }
        else if(k === 'ub'){ st.ub = Math.round(2*v); if(st.ua >= st.ub) st.ua = st.ub - 1; }
        else if(k === 'lam') st.lam = Math.round(100*v);
        else if(k === 'c'){ st.c = Math.round(10*v); if(st.c > st.d) st.d = st.c; }
        else if(k === 'd'){ st.d = Math.round(10*v); if(st.d < st.c) st.c = st.d; }
        else st[k] = Math.round(10*v);
        draw(root); });
      root.addEventListener('click', e => { const b = e.target.closest('[data-seg=fam],[data-seg=mode]'); if(!b) return;
        st[b.dataset.seg] = b.dataset.val; draw(root); });
      draw(root);
      root.redraw = () => draw(root);
    }};
  })();

  /* ---- erfc, written for this course -------------------------------------
     erfc(x) = t g(t) e^{-x^2} with t = 1/(1 + x/2) for x >= 0, where g is a
     degree-14 polynomial fitted by weighted least squares to
     (1 + x/2) e^{x^2} erfc(x) on t in [0, 1]. As a function of x this is a
     rational function times e^{-x^2}; its relative error is below 2e-10 for
     0 <= x <= 26.5. A negative x uses erfc(-x) = 2 - erfc(x). */
  const EC = [0.28209479174296326, 0.2820948063868649, 0.2468318144183533, 0.17634302632114,
    0.08322875054709844, 0.00024081570967811157, -0.08285023955728109, 0.04057014259511198,
    -0.215869622698799, 0.3092424492789723, 0.018486810670689142, -0.3759152697724403,
    0.36115577876336985, -0.15022443866394283, 0.024570384372098974];
  /* t g(t), so that erfc(x) = tg(x) e^{-x^2} for x >= 0 */
  const tg = x => { const t = 1/(1 + 0.5*x); let g = 0;
    for(let i = EC.length - 1; i >= 0; i--) g = g*t + EC[i];
    return t*g; };
  const erfc = x => x >= 0 ? tg(x)*Math.exp(-x*x) : 2 - tg(-x)*Math.exp(-x*x);
  /* ln Q(z), Q(z) = P(Z > z), kept as a logarithm so a far tail never underflows */
  const lnQ = z => z === 0 ? Math.log(0.5) : z > 0 ? Math.log(0.5*tg(z/Math.SQRT2)) - z*z/2
    : Math.log1p(-0.5*tg(-z/Math.SQRT2)*Math.exp(-z*z/2));
  /* ln P(za < Z <= zb): a difference of two Q values on the same side of 0 */
  function lnInt(za, zb){
    if(za >= zb) return -Infinity;
    if(za >= 0) return zb === Infinity ? lnQ(za) : lnQ(za) + Math.log(-Math.expm1(lnQ(zb) - lnQ(za)));
    if(zb <= 0) return lnInt(-zb, -za);
    return Math.log(1 - Math.exp(lnQ(-za)) - (zb === Infinity ? 0 : Math.exp(lnQ(zb))));
  }

  /* =======================================================================
     GS · GAUSSIAN AREAS AND THE TABLE
     X is Gaussian (μ, σ) and Z = (X - μ)/σ is standard normal, so an event
     of X is the same area under the standard normal between the
     standardised limits. The table gives Φ(z) for z = 0.00, …, 2.99: four
     decimals below 2, five from 2. A limit is rounded to the 0.01 grid, half
     away from zero, in integers, so the rounding is exact. A negative z uses
     Φ(-z) = 1 - Φ(z); a |z| of 3 or more is beyond the table and uses erfc.
     ======================================================================= */
  const GS = (() => {
    let st = { mu:10, sg:20, ev:'int', a:-10, b:40, c:50, k:200 };   // μ, σ, a, b, c in tenths; k in hundredths

    /* z = (x - μ)/σ in hundredths, rounded half away from zero, from tenths x10, m10, s10 */
    const z100 = (x10, m10, s10) => { const n = 100*(x10 - m10), s = n < 0 ? -1 : 1;
      return s*Math.floor((2*Math.abs(n) + s10)/(2*s10)); };
    /* Φ(|z|) from the table, in units of 1e-5, for a z of 0.00 to 2.99 given in hundredths */
    const tab = z => { const v = 1 - 0.5*erfc(z/100/Math.SQRT2);
      return z < 200 ? 10*Math.round(1e4*v) : Math.round(1e5*v); };
    /* a table number in units of 1e-5 as a decimal: four places below z = 2, five from 2 */
    const dec = (u, five) => (u/1e5).toFixed(five ? 5 : 4);
    /* Φ at a rounded z (hundredths) from the table: value in 1e-5 units and its TeX steps;
       null beyond the table */
    function phiTab(z){
      const a = Math.abs(z); if(a >= 300) return null;
      const u = tab(a), five = a >= 200, zs = N(a/100);
      if(z >= 0) return { u, five, tex:`\\Phi(${zs})=${dec(u, five)}` };
      return { u:100000 - u, five, tex:`\\Phi(-${zs})=1-\\Phi(${zs})=1-${dec(u, five)}=${dec(100000 - u, five)}` };
    }

    function figX(ph, w, h, lo, hi, m, s, shade, xt, xfmt, xl, yl){
      const C = P.COL, f = x => Math.exp(-(x - m)*(x - m)/(2*s*s))/(s*Math.sqrt(2*Math.PI));
      const top = 1.3/(s*Math.sqrt(2*Math.PI));
      const F = frame({ w, h, xr:[lo, hi], yr:[0, top], xlabel:xl, ylabel:yl, xt, xfmt, yt:ticksOf(0, top, 3),
        pad:{ l:ph ? 50 : 62, r:16, t:24, b:44 } });
      shade.forEach(([a, b]) => fill(F, f, a, b, [], C.out));
      trace(F, f, [], { color:C.in });
      return F.a.svg();
    }

    function draw(root){
      // μ on [-10, 10], σ on [0.2, 5], a <= b and c on [-30, 30], k on [0, 4]
      st.mu = clamp(st.mu, -100, 100); st.sg = clamp(st.sg, 2, 50);
      st.a = clamp(st.a, -300, 300); st.b = clamp(st.b, -300, 300); if(st.a > st.b) st.b = st.a;
      st.c = clamp(st.c, -300, 300); st.k = clamp(st.k, 0, 400);
      const mu = st.mu/10, sg = st.sg/10, ev = st.ev;
      const zr = x10 => z100(x10, st.mu, st.sg);                 // a limit, rounded to the grid
      const zx = x10 => (x10 - st.mu)/st.sg;                     // the same limit, not rounded
      // the event as limits of Z: raw (za, zb] pieces, the rounded ones, and the X shading
      let raw, rnd, xs;
      if(ev === 'int'){ raw = [[zx(st.a), zx(st.b)]]; rnd = [[zr(st.a), zr(st.b)]]; xs = [[st.a/10, st.b/10]]; }
      else if(ev === 'tail'){ raw = [[zx(st.c), Infinity]]; rnd = [[zr(st.c), Infinity]]; xs = [[st.c/10, Infinity]]; }
      else { const k = st.k/100; raw = [[-Infinity, -k], [k, Infinity]];
        xs = [[-Infinity, mu - k*sg], [mu + k*sg, Infinity]]; }
      // the probability from erfc at the raw limits, as a logarithm
      const lnE = ev === 'two' ? (st.k === 0 ? 0 : Math.log(2) + lnQ(st.k/100)) : lnInt(raw[0][0], raw[0][1]);
      const ph = PHONE(), gh = GH(root), C = P.COL;

      // left: X with its area; right: Z with the same area between the standardised limits
      const w = ph ? 340 : 400, hh = ph ? 240 : gh(210);
      const xt = [-3, -2, -1, 0, 1, 2, 3].map(j => mu + j*sg);
      const fX = figX(ph, w, hh, mu - 4*sg, mu + 4*sg, mu, sg, xs, xt, null, 'x', 'f_X(x)');
      const fZ = figX(ph, w, hh, -4, 4, 0, 1, raw, [-3, -2, -1, 0, 1, 2, 3], null, 'z', '\\phi(z)');
      root.querySelector('.plots').innerHTML = pair(withLegend(fX, `${L('out','P(\\text{event})')}`, ph), withLegend(fZ, `${L('out','\\text{same area}')}`, ph), ph);

      const evTeX = ev === 'int' ? `${N(st.a/10)}<X\\le ${N(st.b/10)}` : ev === 'tail' ? `X>${N(st.c/10)}` : `|X-\\mu|>${N(st.k/100)}\\sigma`;
      root.querySelector('.lab-eq').innerHTML = T(`X\\sim\\text{Gaussian }(${N(mu)},${N(sg)}),\\quad P(${evTeX})`, true);

      // standardise: each limit, its raw z and the rounded z
      const zLine = (name, x10) => { const z = zx(x10), r = zr(x10), moved = Math.abs(100*z - r) > 1e-9;
        return `${name}=(${N(x10/10)}-${par(mu)})/${N(sg)}${moved ? '\\approx' + N(z) + '\\to' + N(r/100) : '=' + N(r/100)}`; };
      const zl = ev === 'int' ? `${zLine('z_a', st.a)}\\\\&${zLine('z_b', st.b)}` : ev === 'tail' ? zLine('z_c', st.c)
        : `z=\\pm k=\\pm${N(st.k/100)}`;
      const moved = ev === 'int' ? [st.a, st.b].some(x => Math.abs(100*zx(x) - zr(x)) > 1e-9)
        : ev === 'tail' ? Math.abs(100*zx(st.c) - zr(st.c)) > 1e-9 : false;

      // the table route: Φ at each rounded limit, then the probability, in units of 1e-5
      let tabTeX, tabP, tabExact = true;
      const beyond = z => Math.abs(z) >= 300;
      if(ev === 'int'){
        const [za, zb] = rnd[0];
        if(za === zb){ tabTeX = [`z_a=z_b=${N(za/100)}\\ \\Rightarrow\\ P=0`]; tabP = '0'; }
        else if(beyond(za) || beyond(zb)){
          // a limit past the table: Φ there from erfc, the probability as a difference of Q values
          tabExact = false;
          tabP = pLn(lnInt(za/100, zb/100), true);
          const pt = z => beyond(z) ? `\\Phi(${N(z/100)})${z > 0 ? `=1-Q(${N(z/100)})\\approx1-${pLn(lnQ(z/100))}` : `=Q(${N(-z/100)})\\approx${pLn(lnQ(-z/100))}`}\\ (\\text{erfc})` : phiTab(z).tex;
          tabTeX = [pt(zb), pt(za), `P\\approx${tabP}`];
        } else {
          const A = phiTab(za), B = phiTab(zb), five = A.five || B.five;
          tabP = dec(B.u - A.u, five);
          tabTeX = [B.tex, A.tex, `P=\\Phi(${N(zb/100)})-\\Phi(${N(za/100)})=${dec(B.u, five)}-${dec(A.u, five)}=${tabP}`];
        }
      } else {
        const z = ev === 'tail' ? rnd[0][0] : st.k, two = ev === 'two';
        if(beyond(z)){
          tabExact = false;
          const lq = z > 0 ? lnQ(z/100) : Math.log1p(-Math.exp(lnQ(-z/100)));
          tabP = pLn(two ? Math.log(2) + lq : lq, true);
          tabTeX = [`Q(${N(z/100)})\\approx${pLn(lq)}\\ (\\text{beyond the table, from erfc})`, `P${two ? '=2Q(k)' : `=Q(${N(z/100)})`}\\approx${tabP}`];
        } else {
          const A = phiTab(z), q = 100000 - A.u;
          tabP = dec(two ? 2*q : q, A.five);
          tabTeX = [A.tex, two ? `P=2Q(${N(z/100)})=2\\big(1-\\Phi(${N(z/100)})\\big)=2(${dec(q, A.five)})=${tabP}`
            : `P=Q(${N(z/100)})=1-\\Phi(${N(z/100)})=${tabP}`];
        }
      }
      const erExact = (ev === 'two' && st.k === 0) || lnE === -Infinity, erP = pLn(lnE, !erExact);   // exact only for k = 0 or an empty event

      const dl = root.querySelector('.ro');
      dl.innerHTML = M(`
        <div><dt>$P$ from the table</dt><dd class="okv">${T(tabP)}</dd></div>
        <div><dt>$P$ from erfc</dt><dd>${T(erP)}</dd></div>`);
      flowRO(dl, ph, 40);
      // erfc at the raw limits, then the notes: Q stated for a tail, rounding, beyond the table
      const zsRaw = ev === 'int' ? `\\Phi(${N(raw[0][1])})-\\Phi(${N(raw[0][0])})` : ev === 'tail' ? `Q(${N(raw[0][0])})` : `2Q(${N(st.k/100)})`;
      root.querySelector('.derive:not(.under)').innerHTML = M(`
        <div class="eq"><span class="eq-label">Standardise, then erfc at the exact limits</span>${
          T(`\\begin{aligned}&${zl}\\\\&P=${zsRaw}${erExact ? '=' : '\\approx'}${erP}\\end{aligned}`, true)}</div>`);
      // one note: erfc defined, Q stated for a tail, then rounding or the end of the table
      const qTxt = ev === 'int' ? (tabTeX.join(' ').includes('Q(') ? ' $Q(z)=P(Z>z)=1-\\Phi(z)$.' : '') : ` $Q(z)=P(Z>z)=1-\\Phi(z)$${ev === 'tail' ? ', so $P(X>c)=Q(z_c)$.' : '. The two tails are equal, so $P(|X-\\mu|>k\\sigma)=2Q(k)$.'}`;
      const eTxt = `$\\operatorname{erfc}(u)=\\tfrac{2}{\\sqrt\\pi}\\int_u^{\\infty}e^{-s^{2}}ds$ and $\\Phi(z)=\\tfrac12\\operatorname{erfc}(-z/\\sqrt2)$.${qTxt}`;
      const note = moved
        ? `<div class="note warn"><span class="note-h">Rounding moves the event</span>
            The table needs $z$ on the $0.01$ grid, so its answer is for a slightly different event. ${eTxt}</div>`
        : !tabExact
        ? `<div class="note warn"><span class="note-h">Beyond the table</span>
            The table stops at $z=2.99$. Past it, $\\Phi$ comes from symmetry and erfc. ${eTxt}</div>`
        : `<div class="note def"><span class="note-h">erfc and the table</span>${eTxt}</div>`;
      root.querySelector('.under').innerHTML = M(`
        <div class="eq"><span class="eq-label">From the table</span>${T(`\\begin{aligned}${tabTeX.map(s => '&' + s).join('\\\\')}\\end{aligned}`, true)}</div>${note}`);

      showCtrl(root, 'a', ev === 'int'); showCtrl(root, 'b', ev === 'int');
      showCtrl(root, 'c', ev === 'tail'); showCtrl(root, 'k', ev === 'two');
      putSlider(root, 'mu', mu); putSlider(root, 'sg', sg); putSlider(root, 'a', st.a/10);
      putSlider(root, 'b', st.b/10); putSlider(root, 'c', st.c/10); putSlider(root, 'k', st.k/100);
      pressSeg(root, 'ev', ev);
      fitEqs(root);
    }

    return { erfc, mount(root){
      root.innerHTML = M(SHELL(`
            <div class="lab-eq eq key" style="padding:14px 20px"></div>
            <div class="ctrls" style="align-items:end;grid-template-columns:repeat(${PHONE() ? 1 : 2},minmax(0,1fr))">
              ${slider('mu', 'Mean $\\mu$', -10, 10, 0.1, 1, 'mean mu')}
              ${slider('sg', 'Standard deviation $\\sigma$', 0.2, 5, 0.1, 2, 'standard deviation sigma')}
              ${segCtrl('Event', 'ev', [['int','$a<X\\le b$'], ['tail','$X>c$'], ['two','$|X-\\mu|>k\\sigma$']])}
              ${slider('a', 'Left end $a$', -30, 30, 0.1, -1, 'left end a', 'a')}
              ${slider('b', 'Right end $b$', -30, 30, 0.1, 4, 'right end b', 'b')}
              ${slider('c', 'Threshold $c$', -30, 30, 0.1, 5, 'threshold c', 'c', sp('1/-1'))}
              ${slider('k', 'Multiple $k$', 0, 4, 0.01, 2, 'multiple k of sigma', 'k', sp('1/-1'))}
            </div>
            <dl class="readout ro"></dl>
            <div class="derive stack"></div>`));
      root.addEventListener('input', e => { const k = e.target.dataset.v; if(!k) return;
        const v = parseFloat(e.target.value);
        if(k === 'a'){ st.a = Math.round(10*v); if(st.a > st.b) st.b = st.a; }
        else if(k === 'b'){ st.b = Math.round(10*v); if(st.b < st.a) st.a = st.b; }
        else if(k === 'k') st.k = Math.round(100*v);
        else st[k] = Math.round(10*v);
        draw(root); });
      root.addEventListener('click', e => { const b = e.target.closest('[data-seg=ev]'); if(!b) return;
        st.ev = b.dataset.val; draw(root); });
      draw(root);
      root.redraw = () => draw(root);
    }};
  })();

  return { AR, CF, DN, MO, FC, GS };
})());
