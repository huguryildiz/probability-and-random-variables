/* ==========================================================================
   Module 5 laboratories.

   JC · Rectangles and the joint CDF — the probability of a rectangle from
        four corner values, for two joint CDFs and one function that is not.
   JP · Events on a joint PMF — the points of an event lit and their
        probabilities added.
   ML · Margins of a joint table — row and column sums of a table, and a
        family of tables that share one pair of marginals.
   JD · Regions and double integrals — an event probability as a double
        integral with analytic inner limits, against the area share.
   MD · Slicing a joint density — a vertical and a horizontal slice, their
        limits and the two marginal densities.
   ID · Independent or not — a joint density against the product of its
        marginals, at a point and over the whole model.
   TW · Expected value of a function of two — E[g(X,Y)] term by term, the
        cross term and the variance of a sum.
   CR · Correlation and scatter — exact covariance and coefficient against
        their sample values in a seeded cloud.

   Every card follows the slide card language of Module 4. Every number is
   computed from the definitions when the reader moves a control.

   Colour roles: the support takes no event colour; an event region or a
   counted point C.out; a slice C.h; the marginal of X C.in; the marginal
   of Y C.mid; an error C.err.
   ========================================================================== */
Object.assign(LABS, (function(){
  const T = LABS.KIT.T, M = LABS.KIT.M, GH = LABS.KIT.GH, gcd = LABS.KIT.gcd;
  const P = PLOT;
  /* Four significant figures; a value four figures hold exactly prints without trailing zeros. */
  const sig4 = (v, s) => Math.abs(v - +s) <= 1e-12*Math.abs(v) ? String(+s) : s;
  /* A decimal as plain text; a value within 1e-12 of zero prints 0. */
  const N = v => !isFinite(v) ? '\\infty' : Math.abs(v) < 1e-12 ? '0' : sig4(v, v.toPrecision(4));
  /* "=" before a value that four figures hold exactly, "\approx" before a rounded one. */
  const isEx = v => Math.abs(v - +N(v)) <= 1e-12*Math.max(1, Math.abs(v));
  const eqv = v => (isEx(v) ? '=' : '\\approx') + N(v);
  /* A probability in TeX: four figures, a power of ten below 0.001; just below 1 keeps its figures. */
  const pTeX = v => {
    if(v === 0) return '0';
    if(Math.abs(v) >= 0.001) return v < 1 && N(v) === '1' ? '1.000' : N(v);
    const x = v.toExponential(3), [m, e] = x.split('e');
    return `${sig4(v, x) === x ? m : String(+m)}\\times10^{${+e}}`;
  };
  /* A negative value in parentheses, for substituting into a formula. */
  const par = v => v < 0 ? `(${N(v)})` : N(v);
  /* A reduced slash fraction with its decimal, "=" when exact, "\approx" when rounded. */
  const fracApx = (n, d) => { const g = gcd(n, d) || 1, a = n/g, b = d/g;
    return b === 1 ? String(a) : `${a}/${b}${eqv(a/b)}`; };
  /* A reduced fraction as a small TeX fraction, or an integer. */
  const tfr = (n, d) => { if(n === 0) return '0'; const g = gcd(n, d) || 1, a = n/g, b = d/g;
    return b === 1 ? String(a) : `\\tfrac{${a}}{${b}}`; };
  /* Clamp v into [lo, hi]; a value that is not a number falls to lo. */
  const clamp = (v, lo, hi) => isFinite(v) ? Math.min(hi, Math.max(lo, v)) : lo;
  /* A word set in the readout as TeX text, so no bare word reaches a number cell. */
  const W_ = s => T(`\\text{${s}}`);

  /* The phone layout is one column, so each figure has a narrow variant. */
  const PHONE = () => APP.state.layout === 'phone';
  /* A grid span on the wide stage; the phone layout is one column. */
  const sp = s => PHONE() ? null : s;
  /* One legend entry: a swatch in a signal colour and a TeX label. */
  const L = (c, l, extra) => `<i class="lg-${c}${extra ? ' ' + extra : ''}">${T(l, false)}</i>`;
  /* A figure and its legend: inside the plot on the wide stage, under it on a phone. */
  const withLegend = (svg, lg, ph, left) => ph
    ? `<div class="plot-wrap">${svg}</div><div class="legend">${lg}</div>`
    : `<div class="plot-wrap">${svg}<div class="legend in-plot"${left ? ' style="left:22%;right:auto"' : ''}>${lg}</div></div>`;
  /* A figure with its legend under it, as one block, so it fills one cell of a pair. */
  const under = (svg, lg) => `<div><div class="plot-wrap">${svg}</div><div class="legend">${lg}</div></div>`;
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
  /* Set the range of a slider. */
  const rangeOf = (root, key, lo, hi) => { const s = root.querySelector(`[data-v="${key}"]`);
    if(s){ s.min = lo; s.max = hi; } };
  /* Set the label of a slider. */
  const labelOf = (root, key, html) => { const s = root.querySelector(`[data-lbl="${key}"]`); if(s) s.innerHTML = M(html); };
  /* Show or hide a control block. */
  const showCtrl = (root, name, on) => root.querySelectorAll(`[data-ctl="${name}"]`)
    .forEach(c => { c.style.display = on ? '' : 'none'; });
  /* One slider control. */
  const slider = (key, label, min, max, step, v, aria, ctl, span) =>
    `<div class="ctrl"${ctl ? ` data-ctl="${ctl}"` : ''}${span ? ` style="grid-column:${span}"` : ''}><label><span data-lbl="${key}">${label}</span> <span class="val" data-out="${key}">${v}</span></label>
       <input type="range" data-v="${key}" min="${min}" max="${max}" step="${step}" value="${v}" aria-label="${aria}"></div>`;
  /* A control holding a segmented choice across the whole row. */
  const segCtrl = (label, name, items, span) =>
    `<div class="ctrl" style="grid-column:${sp(span || '1/-1') || 'auto'}"><label><span>${label}</span></label>${segWrap(name, items)}</div>`;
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

  /* ---- plotting on axes ------------------------------------------------
     PLOT puts the vertical axis at x = 0 whenever 0 is in range, so every x
     is drawn shifted by SH and the axis stays at the left edge. */
  const SH = 100;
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
      xlabel:o.xlabel || 'x', ylabel:o.ylabel, pad:o.pad || { l:ph ? 50 : 62, r:16, t:24, b:44 },
      xticksOverride:o.xt.map(X_), xtickfmt:v => N(v - SH),
      yticksOverride:o.yt, ytickfmt:v => N(v), zeroAxes:false, arrows:false });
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
  /* a curve y = f(x) over the whole frame */
  const trace = (F, f, brk, o) => F.a.poly(samples(F.lo, F.hi, brk).map(x => [X_(x), f(x)]), o || {});
  /* a dashed vertical line at x from y0 to y1 */
  const drop = (F, x, y0, y1, col) => F.a.raw(`<line x1="${F.sx(x).toFixed(2)}" y1="${F.sy(y0).toFixed(2)}" x2="${F.sx(x).toFixed(2)}"`
    + ` y2="${F.sy(y1).toFixed(2)}" stroke="${col}" stroke-width="1.6" stroke-dasharray="6 4"/>`);
  /* a dot at (x, y) */
  /* stems of a PMF on a shifted frame, so a stem at x = 0 never sits on the axis */
  function stems(o){
    const F = frame({ w:o.w, h:o.h, xr:[o.xs[0] - 0.7, o.xs[o.xs.length - 1] + 0.7], yr:[0, 1.15],
      xlabel:o.xlabel, ylabel:o.ylabel, xt:o.xs, yt:[0, 0.5, 1] });
    o.xs.forEach((x, i) => { F.a.raw(`<line x1="${F.sx(x).toFixed(2)}" y1="${F.sy(0).toFixed(2)}" x2="${F.sx(x).toFixed(2)}" y2="${F.sy(o.ps[i]).toFixed(2)}" stroke="${o.col}" stroke-width="2.4"/>`);
      F.a.raw(`<circle cx="${F.sx(x).toFixed(2)}" cy="${F.sy(o.ps[i]).toFixed(2)}" r="5.4" fill="${o.col}"/>`); });
    return F.a.svg();
  }
  /* the pieces of a polyline inside the box [x0, x1] x [y0, y1], each segment clipped (Liang–Barsky) */
  function clipLine(pts, [x0, x1], [y0, y1]){
    const out = [];
    for(let i=0;i<pts.length-1;i++){
      const [ax, ay] = pts[i], [bx, by] = pts[i+1], dx = bx - ax, dy = by - ay;
      let t0 = 0, t1 = 1, ok = true;
      [[-dx, ax - x0], [dx, x1 - ax], [-dy, ay - y0], [dy, y1 - ay]].forEach(([p, q]) => {
        if(!ok) return;
        if(p === 0){ if(q < 0) ok = false; return; }
        const r = q/p; if(p < 0){ if(r > t1) ok = false; else if(r > t0) t0 = r; } else { if(r < t0) ok = false; else if(r < t1) t1 = r; }
      });
      if(ok && t1 > t0) out.push([[ax + t0*dx, ay + t0*dy], [ax + t1*dx, ay + t1*dy]]);
    }
    return out;
  }
  const dot = (F, x, y, col, r) => F.a.raw(`<circle cx="${F.sx(x).toFixed(2)}" cy="${F.sy(y).toFixed(2)}" r="${r || 5.4}" fill="${col}" stroke="${P.COL.plate}" stroke-width="1.4"/>`);

  /* =======================================================================
     JC · RECTANGLES AND THE JOINT CDF
     For any pair, P(x1 < X <= x2, y1 < Y <= y2) is the four-corner
     combination F(x2,y2) - F(x2,y1) - F(x1,y2) + F(x1,y1). Two joint CDFs
     and the function G = 1 - e^{-(x/2+y/3)} on the quadrant, which passes
     the limit checks but gives a negative combination.
     Corners in tenths, means in halves.
     ======================================================================= */
  const JC = (() => {
    let st = { fn:'exp', a:4, b:6, x1:20, x2:40, y1:30, y2:60 };
    /* the chosen function at (x, y) */
    function Fv(x, y){
      const a = st.a/2, b = st.b/2;
      if(st.fn === 'exp') return x <= 0 || y <= 0 ? 0 : (-Math.expm1(-x/a))*(-Math.expm1(-y/b));
      if(st.fn === 'uni') return clamp(x/4, 0, 1)*clamp(y/2, 0, 1);
      return x < 0 || y < 0 ? 0 : -Math.expm1(-(x/2 + y/3));
    }
    /* F(x, infinity) and F(infinity, y) */
    const Fx = x => st.fn === 'exp' ? (x <= 0 ? 0 : -Math.expm1(-x/(st.a/2))) : st.fn === 'uni' ? clamp(x/4, 0, 1) : (x < 0 ? 0 : 1);
    const Fy = y => st.fn === 'exp' ? (y <= 0 ? 0 : -Math.expm1(-y/(st.b/2))) : st.fn === 'uni' ? clamp(y/2, 0, 1) : (y < 0 ? 0 : 1);
    /* the four-corner value; a product-form CDF takes the product of two differences, with no cancellation */
    function comb(x1, x2, y1, y2){
      if(x1 === x2 || y1 === y2) return 0;
      if(st.fn === 'exp'){ const a = st.a/2, b = st.b/2, S = (u, m) => u <= 0 ? 1 : Math.exp(-u/m);
        return (S(x1, a) - S(x2, a))*(S(y1, b) - S(y2, b)); }
      if(st.fn === 'uni') return (Fx(x2) - Fx(x1))*(Fy(y2) - Fy(y1));
      const c = Fv(x2, y2) - Fv(x2, y1) - Fv(x1, y2) + Fv(x1, y1);
      return Math.abs(c) < 1e-12 ? 0 : c;
    }

    function draw(root){
      // corners on [-1, 8] in tenths, kept ordered; means 1 to 5 in halves
      ['x1','x2','y1','y2'].forEach(k => { st[k] = clamp(st[k], -10, 80); });
      if(st.x1 > st.x2) st.x2 = st.x1; if(st.y1 > st.y2) st.y2 = st.y1;
      st.a = clamp(st.a, 2, 10); st.b = clamp(st.b, 2, 10);
      const x1 = st.x1/10, x2 = st.x2/10, y1 = st.y1/10, y2 = st.y2/10, bad = st.fn === 'bad';
      const c = comb(x1, x2, y1, y2), Fn = bad ? 'G' : 'F_{X,Y}';
      const v22 = Fv(x2, y2), v21 = Fv(x2, y1), v12 = Fv(x1, y2), v11 = Fv(x1, y1);
      const ph = PHONE(), gh = GH(root), C = P.COL, ec = bad && c < 0 ? 'err' : 'out';

      // top: the plane with the support, the rectangle and its four signed corners
      const parts = [];
      if(st.fn === 'exp') parts.push({ x:[0, 8.4], lo:0, hi:8.4 });
      if(st.fn === 'uni') parts.push({ x:[0, 4], lo:0, hi:2 });
      parts.push({ x:[x1, x2], lo:y1, hi:y2, key:ec });
      const sgn = [[x2, y2, '+'], [x1, y1, '+'], [x2, y1, '-'], [x1, y2, '-']];
      const top = PFIG.region({ w:ph ? 340 : 680, h:ph ? 300 : gh(190), xr:[-1.4, 8.4], yr:[-1.4, 8.4],
        xticks:[2, 4, 6, 8], yticks:[2, 4, 6, 8], parts,
        dots:sgn.map(([x, y]) => ({ x, y, key:'h' })),
        extra:a => sgn.forEach(([x, y, s]) => a.note(x, y, s, { tex:true, anchor:'middle', color:C.h, fs:20,
          dx:(x === x2 ? 14 : -14), dy:y === y2 ? -10 : 22 })) });
      // bottom: F(x, infinity) and F(infinity, y) with the corner coordinates marked
      const mk = (f, lo, hi, name, col, nm) => { const Fr = frame({ w:ph ? 340 : 330, h:ph ? 200 : gh(140), xr:[-1, 8], yr:[0, 1.15],
          xlabel:nm, ylabel:name, xt:[0, 2, 4, 6, 8], yt:[0, 0.5, 1] });
        trace(Fr, f, [0, st.fn === 'uni' ? (nm === 'x' ? 4 : 2) : 0], { color:col });
        drop(Fr, lo, 0, f(lo), C.h); drop(Fr, hi, 0, f(hi), C.h); dot(Fr, lo, f(lo), C.h); dot(Fr, hi, f(hi), C.h);
        return Fr.a.svg(); };
      const fxs = mk(Fx, x1, x2, `${Fn}(x,\\infty)`, C.in, 'x'), fys = mk(Fy, y1, y2, `${Fn}(\\infty,y)`, C.mid, 'y');
      const lg = `${L(ec, bad ? '(x_1,x_2]\\times(y_1,y_2]' : '\\text{the rectangle}')}${L('h', '\\text{signed corners}', 'lg-dot')}`;
      root.querySelector('.plots').innerHTML = withLegend(top, lg, ph) + pair(`<div class="plot-wrap">${fxs}</div>`, `<div class="plot-wrap">${fys}</div>`, ph);

      const a = st.a/2, b = st.b/2;
      root.querySelector('.lab-eq').innerHTML = T(st.fn === 'exp'
        ? `F_{X,Y}(x,y)=(1-e^{-x/${N(a)}})(1-e^{-y/${N(b)}}),\\ x,y\\ge0`
        : st.fn === 'uni' ? `F_{X,Y}(x,y)=\\min(\\max(\\tfrac{x}{4},0),1)\\,\\min(\\max(\\tfrac{y}{2},0),1)`
        : `G(x,y)=1-e^{-(x/2+y/3)},\\ x,y\\ge0;\\ \\text{else }0`, true);
      const dl = root.querySelector('.ro');
      dl.innerHTML = M(`
        <div><dt>$${Fn}(x_2,y_2)$</dt><dd>${T(N(v22))}</dd></div>
        <div><dt>$${Fn}(x_2,y_1)$</dt><dd>${T(N(v21))}</dd></div>
        <div><dt>$${Fn}(x_1,y_2)$</dt><dd>${T(N(v12))}</dd></div>
        <div><dt>$${Fn}(x_1,y_1)$</dt><dd>${T(N(v11))}</dd></div>
        <div><dt>${bad ? 'Four-corner combination' : 'Probability'}</dt><dd class="${bad ? (c < 0 ? 'warnv' : '') : 'okv'}">${T(pTeX(c))}</dd></div>`);
      flowRO(dl, ph, 'auto');

      // the four corners substituted, then the combination
      const lhs = bad ? 'G(x_2,y_2)-G(x_2,y_1)-G(x_1,y_2)+G(x_1,y_1)'
        : `P(${N(x1)}<X\\le ${N(x2)},\\ ${N(y1)}<Y\\le ${N(y2)})`;
      const rel = isEx(c) && [v22, v21, v12, v11].every(isEx) ? '=' : '\\approx';
      root.querySelector('.derive:not(.under)').innerHTML = M(`
        <div class="eq"><span class="eq-label">${bad ? 'The four-corner combination of $G$' : 'Four corners, two added and two removed'}</span>${
          T(`\\begin{aligned}${bad ? '&' : `&${lhs}\\\\&\\quad=`}${bad ? lhs : `${Fn}(${N(x2)},${N(y2)})-${Fn}(${N(x2)},${N(y1)})-${Fn}(${N(x1)},${N(y2)})+${Fn}(${N(x1)},${N(y1)})`}\\\\&\\quad${rel}${N(v22)}-${N(v21)}-${N(v12)}+${N(v11)}${rel}${pTeX(c)}\\end{aligned}`, true)}</div>`);
      const note = !bad
        ? `<div class="note def"><span class="note-h">Open lower edges</span>
            The combination gives $P(x_1<X\\le x_2,\\,y_1<Y\\le y_2)$. The lower edges are not in the rectangle, as $F_{X,Y}$ counts $X\\le x$ and $Y\\le y$.</div>`
        : c < 0
        ? `<div class="note err"><span class="note-h">Not a joint CDF</span>
            $G$ is $0$ at $-\\infty$ and tends to $1$, yet this combination is $${pTeX(c)}<0$. A probability is never negative, so $G$ is not a joint CDF.</div>`
        : `<div class="note warn"><span class="note-h">Not a joint CDF</span>
            $G$ is not a joint CDF, so this number is not a probability. Press Counterexample to see a rectangle with a negative combination.</div>`;
      root.querySelector('.under').innerHTML = M(note);

      showCtrl(root, 'a', st.fn === 'exp'); showCtrl(root, 'b', st.fn === 'exp');
      putSlider(root, 'a', a); putSlider(root, 'b', b);
      putSlider(root, 'x1', x1); putSlider(root, 'x2', x2); putSlider(root, 'y1', y1); putSlider(root, 'y2', y2);
      pressSeg(root, 'fn', st.fn);
      pressSeg(root, 'cx', bad && st.x1 === 20 && st.x2 === 40 && st.y1 === 30 && st.y2 === 60 ? 'set' : '');
      fitEqs(root);
    }

    return { mount(root){
      root.innerHTML = M(SHELL(RIGHT(4, `
              ${segCtrl('Function', 'fn', [['exp','waiting times'], ['uni','uniform plate'], ['bad','$G$, not a CDF']])}
              ${slider('a', 'Mean $a$ (min)', 1, 5, 0.5, 2, 'mean a of X in minutes', 'a', sp('span 1'))}
              ${slider('b', 'Mean $b$ (min)', 1, 5, 0.5, 3, 'mean b of Y in minutes', 'b', sp('span 1'))}
              ${segCtrl('Preset', 'cx', [['set','Counterexample']], 'span 2')}
              ${slider('x1', 'Corner $x_1$', -1, 8, 0.1, 2, 'corner x1', null, sp('span 1'))}
              ${slider('x2', 'Corner $x_2$', -1, 8, 0.1, 4, 'corner x2', null, sp('span 1'))}
              ${slider('y1', 'Corner $y_1$', -1, 8, 0.1, 3, 'corner y1', null, sp('span 1'))}
              ${slider('y2', 'Corner $y_2$', -1, 8, 0.1, 6, 'corner y2', null, sp('span 1'))}`)));
      root.addEventListener('input', e => { const k = e.target.dataset.v; if(!k) return;
        const v = parseFloat(e.target.value);
        // corners stay ordered: moving one past the other pushes the other along
        if(k === 'a' || k === 'b') st[k] = Math.round(2*v);
        else { st[k] = Math.round(10*v);
          if(k === 'x1' && st.x1 > st.x2) st.x2 = st.x1; if(k === 'x2' && st.x2 < st.x1) st.x1 = st.x2;
          if(k === 'y1' && st.y1 > st.y2) st.y2 = st.y1; if(k === 'y2' && st.y2 < st.y1) st.y1 = st.y2; }
        draw(root); });
      root.addEventListener('click', e => { const b = e.target.closest('[data-seg=fn],[data-seg=cx]'); if(!b) return;
        if(b.dataset.seg === 'fn') st.fn = b.dataset.val;
        else Object.assign(st, { fn:'bad', x1:20, x2:40, y1:30, y2:60 });
        draw(root); });
      draw(root);
      root.redraw = () => draw(root);
    }};
  })();

  /* =======================================================================
     JP · EVENTS ON A JOINT PMF
     P(A) is the sum of P_{X,Y} over the points of A. Two models: the two
     picks with success probability p (p in twentieths, every probability a
     whole number of 1/400), and c(x+y) on x in {0..m}, y in {1,2}, where
     the sum of x+y is (m+1)(m+3).
     ======================================================================= */
  const JP = (() => {
    let st = { md:'picks', p:16, m:2, ev:'eq', k:2 };
    /* the points with their numerators over a common denominator D; zero points leave the range */
    function model(){
      if(st.md === 'picks'){ const p = st.p, q = 20 - st.p;
        return { D:400, pts:[{x:0,y:0,n:q*q}, {x:1,y:0,n:p*q}, {x:1,y:1,n:p*q}, {x:2,y:2,n:p*p}],
          xs:[0,1,2], ys:[0,1,2] }; }
      const m = st.m, pts = [];
      for(let x=0;x<=m;x++) for(let y=1;y<=2;y++) pts.push({ x, y, n:x + y });
      return { D:(m + 1)*(m + 3), pts, xs:[...Array(m + 1).keys()], ys:[1, 2] };
    }
    /* the event as a test on a point */
    const inA = (x, y) => st.ev === 'eq' ? x === y : st.ev === 'gt' ? x > y : st.ev === 'sum' ? x + y <= st.k : x <= st.k;
    const evTeX = () => st.ev === 'eq' ? 'X=Y' : st.ev === 'gt' ? 'X>Y' : st.ev === 'sum' ? `X+Y\\le ${st.k}` : `X\\le ${st.k}`;

    function draw(root){
      st.p = clamp(st.p, 0, 20); st.m = clamp(st.m, 1, 4); st.k = clamp(st.k, 0, 8);
      const md = model(), picks = st.md === 'picks', D = md.D;
      const S = md.pts.filter(q => q.n > 0), Ain = S.filter(q => inA(q.x, q.y));
      const num = Ain.reduce((s, q) => s + q.n, 0);
      const lab = q => picks ? N(q.n/400) : `\\tfrac{${q.n}}{${D}}`;
      const ph = PHONE(), gh = GH(root), C = P.COL;

      // left: the points of the plane; right: the same model as a table
      const xmax = picks ? 2 : st.m, xr = [-0.6, xmax + 0.8], yr = [-0.6, 2.8];
      const k = st.k, lines = st.ev === 'eq' || st.ev === 'gt' ? [{ pts:[[-1, -1], [9, 9]], key:'out' }]
        : st.ev === 'sum' ? [{ pts:[[k + 1, -1], [-1, k + 1]], key:'out' }] : [{ pts:[[k, -1], [k, 9]], key:'out' }];
      const jt = PFIG.joint({ w:ph ? 340 : 400, h:ph ? 300 : gh(420), xr, yr, pts:md.pts.map(q => ({ x:q.x, y:q.y, p:q.n, lab:lab(q) })),
        key:q => inA(q.x, q.y) ? 'out' : null, lines });
      const cell = (x, y) => { const q = md.pts.find(r => r.x === x && r.y === y); return q ? (picks ? N(q.n/400) : `\\tfrac{${q.n}}{${D}}`) : '0'; };
      const tb = PFIG.ptable({ xs:md.xs.map(String), ys:md.ys.map(String), cells:md.xs.map(x => md.ys.map(y => cell(x, y))),
        cw:picks ? 92 : 104, key:(i, j) => { const x = md.xs[i], y = md.ys[j], q = md.pts.find(r => r.x === x && r.y === y);
          return q && q.n > 0 && inA(x, y) ? 'out' : null; } });
      root.querySelector('.plots').innerHTML = pair(withLegend(jt, `${L('out', '\\text{in } A', 'lg-dot')}${L('in', '\\text{not in } A', 'lg-dot')}`, ph),
        `<div class="plot-wrap" style="align-self:center">${tb}</div>`, ph);

      root.querySelector('.lab-eq').innerHTML = T(picks
        ? `\\text{two picks},\\ p=${N(st.p/20)}:\\quad A=\\{${evTeX()}\\}`
        : `P_{X,Y}(x,y)=\\tfrac{x+y}{${D}},\\ x\\le ${st.m}:\\quad A=\\{${evTeX()}\\}`, true);
      const dl = root.querySelector('.ro');
      dl.innerHTML = M(`
        <div><dt>Points in $A$</dt><dd>${T(String(Ain.length))}</dd></div>
        <div><dt>Points in $S_{X,Y}$</dt><dd>${T(String(S.length))}</dd></div>
        <div><dt>$P(A)$</dt><dd class="okv">${T(fracApx(num, D))}</dd></div>`);
      flowRO(dl, ph, 30);

      // the terms of the sum, then the total
      let body;
      if(!Ain.length) body = `P(${evTeX()})&=0\\quad(\\text{no point of }S_{X,Y}\\text{ in }A)`;
      else {
        const names = Ain.map(q => `P_{X,Y}(${q.x},${q.y})`), vals = picks ? Ain.map(q => N(q.n/400)).join('+') : `\\tfrac{${Ain.map(q => q.n).join('+')}}{${D}}`;
        body = `P(${evTeX()})&=${Ain.length <= 4 ? names.join('+') : `\\textstyle\\sum_{(x,y)\\in A}P_{X,Y}(x,y)`}\\\\&=${vals}\\\\&=${picks ? N(num/400) : tfr(num, D)}`;
      }
      root.querySelector('.derive:not(.under)').innerHTML = M(`
        <div class="eq"><span class="eq-label">Add the points of $A$</span>${T(`\\begin{aligned}${body}\\end{aligned}`, true)}</div>`);
      const gone = picks && (st.p === 0 || st.p === 20);
      const note = gone
        ? `<div class="note warn"><span class="note-h">Points of probability $0$</span>
            With $p=${st.p/20}$ only one outcome of the tree can happen. Points of probability $0$ are not in $S_{X,Y}$, so they are not drawn.</div>`
        : !Ain.length
        ? `<div class="note def"><span class="note-h">An empty event</span>No point of $S_{X,Y}$ lies in $A$, so $P(A)=0$.</div>`
        : `<div class="note def"><span class="note-h">Points, not lines</span>A point exactly on the line ${st.ev === 'gt' ? 'is not in $X>Y$' : 'counts when the event allows equality'}. Check each point against the event.</div>`;
      root.querySelector('.under').innerHTML = M(note);

      showCtrl(root, 'p', picks); showCtrl(root, 'm', !picks); showCtrl(root, 'k', st.ev === 'sum' || st.ev === 'le');
      putSlider(root, 'p', st.p/20); putSlider(root, 'm', st.m, String(st.m)); putSlider(root, 'k', st.k, String(st.k));
      pressSeg(root, 'md', st.md); pressSeg(root, 'ev', st.ev);
      fitEqs(root);
    }

    return { mount(root){
      root.innerHTML = M(SHELL(RIGHT(2, `
              ${segCtrl('Model', 'md', [['picks','two picks'], ['const','$c(x+y)$']])}
              ${segCtrl('Event $A$', 'ev', [['eq','$X=Y$'], ['gt','$X>Y$'], ['sum','$X+Y\\le k$'], ['le','$X\\le k$']])}
              ${slider('p', 'Probability $p$', 0, 1, 0.05, 0.8, 'success probability p', 'p')}
              ${slider('m', 'Largest $x$', 1, 4, 1, 2, 'largest value of x', 'm')}
              ${slider('k', 'Bound $k$', 0, 8, 1, 2, 'bound k of the event', 'k')}`)));
      root.addEventListener('input', e => { const k = e.target.dataset.v; if(!k) return;
        const v = parseFloat(e.target.value);
        if(k === 'p') st.p = Math.round(20*v); else st[k] = Math.round(v);
        draw(root); });
      root.addEventListener('click', e => { const b = e.target.closest('[data-seg=md],[data-seg=ev]'); if(!b) return;
        st[b.dataset.seg] = b.dataset.val; draw(root); });
      draw(root);
      root.redraw = () => draw(root);
    }};
  })();

  /* =======================================================================
     ML · MARGINS OF A JOINT TABLE
     P_X(x) is the row sum and P_Y(y) the column sum. Mode one: six integer
     weights normalised by their total. Mode two: 1/4 + t on the diagonal
     and 1/4 - t off it; both marginals stay (1/2, 1/2). t in hundredths.
     ======================================================================= */
  const ML = (() => {
    let st = { md:'tab', w:[[2,1,3],[1,2,1]], t:10 };
    const WK = ['w00','w01','w02','w10','w11','w12'];

    function draw(root){
      st.w = st.w.map(r => r.map(v => clamp(v, 0, 10))); st.t = clamp(st.t, -25, 25);
      const tab = st.md === 'tab', ph = PHONE(), gh = GH(root), C = P.COL;
      // the table as numerators over a denominator: weights over their total, or hundredths
      const num = tab ? st.w : [[25 + st.t, 25 - st.t], [25 - st.t, 25 + st.t]];
      const D = tab ? st.w.flat().reduce((s, v) => s + v, 0) : 100, ys = tab ? [0, 1, 2] : [0, 1];
      const rs = num.map(r => r.reduce((s, v) => s + v, 0)), cs = ys.map((_, j) => num[0][j] + num[1][j]);
      const empty = D === 0;
      const fmtc = n => empty ? '0' : tab ? tfr(n, D) : N(n/100);

      // the table with its margins, then the two marginal PMFs as stems
      const tb = PFIG.ptable({ xs:['0','1'], ys:ys.map(String), cells:num.map(r => r.map(fmtc)),
        mx:empty ? null : rs.map(fmtc), my:empty ? null : cs.map(fmtc), total:'1', cw:ph ? 72 : 96 });
      let html = `<div class="plot-wrap"><div style="max-width:${ph ? 340 : 440}px;margin:0 auto">${tb}</div></div>`;
      if(!empty){
        const st1 = stems({ w:ph ? 340 : 330, h:ph ? 260 : gh(170), xs:[0, 1], ps:rs.map(n => n/D), col:C.in, xlabel:'x', ylabel:'P_X(x)' });
        const st2 = stems({ w:ph ? 340 : 330, h:ph ? 260 : gh(170), xs:ys, ps:cs.map(n => n/D), col:C.mid, xlabel:'y', ylabel:'P_Y(y)' });
        /* stacked on a phone or an upright tablet: capped like the table, so the
             labels do not grow with the width of the column */
          const cap = s => `<div class="plot-wrap"><div style="max-width:${ph ? 420 : 9999}px;margin:0 auto">${s}</div></div>`;
          html += pair(cap(st1), cap(st2), ph);
      }
      root.querySelector('.plots').innerHTML = html;

      root.querySelector('.lab-eq').innerHTML = T(tab
        ? `P_{X,Y}(x,y)=w_{xy}/${D},\\quad x\\in\\{0,1\\},\\ y\\in\\{0,1,2\\}`
        : `P_{X,Y}=\\begin{pmatrix}1/4+t&1/4-t\\\\1/4-t&1/4+t\\end{pmatrix},\\ t=${N(st.t/100)}`, true);
      const dl = root.querySelector('.ro'), fa = n => fracApx(n, D);
      dl.innerHTML = M(empty
        ? `<div><dt>Total weight</dt><dd>${T('0')}</dd></div><div><dt>$P_X$, $P_Y$</dt><dd>${W_('not defined')}</dd></div>`
        : tab ? `
        <div><dt>$P_X(0)$</dt><dd>${T(fa(rs[0]))}</dd></div>
        <div><dt>$P_X(1)$</dt><dd>${T(fa(rs[1]))}</dd></div>
        <div><dt>$P_Y(0)$</dt><dd>${T(fa(cs[0]))}</dd></div>
        <div><dt>$P_Y(1)$</dt><dd>${T(fa(cs[1]))}</dd></div>
        <div><dt>$P_Y(2)$</dt><dd>${T(fa(cs[2]))}</dd></div>`
        : `
        <div><dt>$P_{X,Y}(0,0)$</dt><dd>${T(N(num[0][0]/100))}</dd></div>
        <div><dt>$P_{X,Y}(0,1)$</dt><dd>${T(N(num[0][1]/100))}</dd></div>
        <div><dt>$P_X(0)$</dt><dd class="okv">${T(N(rs[0]/100))}</dd></div>
        <div><dt>$P_Y(0)$</dt><dd class="okv">${T(N(cs[0]/100))}</dd></div>`);
      flowRO(dl, ph, 'auto');

      // the row sums and the column sums, each written out
      const der = root.querySelector('.derive:not(.under)');
      if(empty) der.innerHTML = '';
      else {
        const row = i => `P_X(${i})&=${ys.map(j => `P_{X,Y}(${i},${j})`).join('+')}=${num[i].map(fmtc).join('+')}=${fmtc(rs[i])}`;
        der.innerHTML = M(`
        <div class="eq"><span class="eq-label">Row sums give $P_X$</span>${T(`\\begin{aligned}${row(0)}\\\\${row(1)}\\end{aligned}`, true)}</div>`);
      }
      const colCard = empty ? '' : `<div class="eq"><span class="eq-label">Column sums give $P_Y$</span>${T(`\\begin{aligned}${ys.map(j => `P_Y(${j})&=P_{X,Y}(0,${j})+P_{X,Y}(1,${j})=${fmtc(num[0][j])}+${fmtc(num[1][j])}=${fmtc(cs[j])}`).join('\\\\')}\\end{aligned}`, true)}</div>`;
      const note = empty
        ? `<div class="note err"><span class="note-h">No table</span>All six weights are $0$. Their total is $0$, so there is nothing to divide by and no joint PMF.</div>`
        : tab ? `<div class="note def"><span class="note-h">Each margin sums to $1$</span>The row sums add to $1$ and so do the column sums, because each adds every cell once.</div>`
        : `<div class="note err"><span class="note-h">Common error</span>Rebuilding a joint PMF from its margins. Every $t$ gives the margins $(\\tfrac12,\\tfrac12)$ and $(\\tfrac12,\\tfrac12)$, but a different table.${Math.abs(st.t) === 25 ? ' Here two cells are $0$.' : ''}</div>`;
      root.querySelector('.under').innerHTML = M(colCard + note);

      WK.forEach((k, i) => { showCtrl(root, k, tab); putSlider(root, k, st.w[Math.floor(i/3)][i%3], String(st.w[Math.floor(i/3)][i%3])); });
      showCtrl(root, 't', !tab); putSlider(root, 't', st.t/100);
      pressSeg(root, 'md', st.md);
      fitEqs(root);
    }

    return { mount(root){
      root.innerHTML = M(SHELL(RIGHT(3, `
              ${segCtrl('Mode', 'md', [['tab','six weights'], ['fam','the family $\\tfrac14\\pm t$']])}
              ${WK.map(k => slider(k, `Weight $w_{${k[1]}${k[2]}}$`, 0, 10, 1, st.w[+k[1]][+k[2]], `weight of cell x=${k[1]}, y=${k[2]}`, k)).join('')}
              ${slider('t', 'Shift $t$', -0.25, 0.25, 0.01, 0.1, 'shift t', 't', sp('1/-1'))}`)));
      root.addEventListener('input', e => { const k = e.target.dataset.v; if(!k) return;
        const v = parseFloat(e.target.value);
        if(k === 't') st.t = Math.round(100*v); else st.w[+k[1]][+k[2]] = Math.round(v);
        draw(root); });
      root.addEventListener('click', e => { const b = e.target.closest('[data-seg=md]'); if(!b) return;
        st.md = b.dataset.val; draw(root); });
      draw(root);
      root.redraw = () => draw(root);
    }};
  })();

  /* =======================================================================
     JD · REGIONS AND DOUBLE INTEGRALS
     P(A) = integral over x of the inner integral over y of f, with the
     inner integral in closed form. The outer range is split at the support
     ends and at every break where a limit changes form; each piece uses the
     substitution x = a + (b - a)(1 - cos(pi u))/2 and Gauss–Legendre with
     the order doubled from 8 until two results agree within 1e-9. An event
     empty or full on every piece gives exactly 0 or 1.
     The area share is the same routine with the density 1/area.
     ======================================================================= */
  const JD = (() => {
    /* ---- the tested quadrature, kept as it was tested ---- */
    const D = {
     plate:{X:[0,4], lo:x=>0, hi:x=>2, I:(x,a,b)=>(b-a)/8},
     slot: {X:[0,2], lo:x=>0, hi:x=>x, I:(x,a,b)=>(b-a)/2},
     ramp: {X:[0,2], lo:x=>0, hi:x=>1, I:(x,a,b)=>(x*(b-a)+(b*b-a*a))/4},
     xy:   {X:[0,2], lo:x=>0, hi:x=>2, I:(x,a,b)=>x*(b*b-a*a)/8}
    };
    // event: list of y intervals at x
    const E = {
     gt:  (x,p)=>[[x,Infinity]],
     sum: (x,p)=>[[-Infinity,p-x]],
     max: (x,p)=>x<=p?[[-Infinity,p]]:[],
     min: (x,p)=>x<=p?[[-Infinity,Infinity]]:[[-Infinity,p]],
     circ:(x,p)=>{ if(x>p) return []; const h=Math.sqrt(Math.max(0,p*p-x*x)); return [[-h,h]]; }
    };
    function breaks(ev,p,d){
      const out=[d.X[0],d.X[1]];
      const H=[0,1,2];                       // horizontal support edges
      if(ev==='gt'){ H.forEach(h=>out.push(h)); }
      if(ev==='sum'){ H.forEach(h=>out.push(p-h)); out.push(p/2); }
      if(ev==='max'||ev==='min'){ out.push(p); }
      if(ev==='circ'){ out.push(p, p/Math.SQRT2); H.forEach(h=>{ if(p>h) out.push(Math.sqrt(p*p-h*h)); }); }
      return [...new Set(out.filter(v=>v>=d.X[0]&&v<=d.X[1]))].sort((a,b)=>a-b);
    }
    const GL = new Map();
    function gl(n){ if(GL.has(n)) return GL.get(n);
      const x=[],w=[];
      for(let i=1;i<=n;i++){ let z=Math.cos(Math.PI*(i-0.25)/(n+0.5)), dp, z1;
        do{ let p1=1,p2=0; for(let j=1;j<=n;j++){ const p3=p2; p2=p1; p1=((2*j-1)*z*p2-(j-1)*p3)/j; }
          dp=n*(z*p1-p2)/(z*z-1); z1=z; z=z1-p1/dp; }while(Math.abs(z-z1)>1e-15);
        x.push(z); w.push(2/((1-z*z)*dp*dp)); }
      GL.set(n,{x,w}); return {x,w}; }
    const clipY=(ev,p,d,x)=>E[ev](x,p).map(([a,b])=>[Math.max(a,d.lo(x)),Math.min(b,d.hi(x))]).filter(([a,b])=>b>a);
    function prob(name,ev,p){
      const d=D[name], br=breaks(ev,p,d); let total=0, full=true, empty=true, maxn=0;
      for(let k=0;k<br.length-1;k++){
        const a=br[k], b=br[k+1]; if(b-a<1e-12) continue;
        // classify the piece at its midpoint and two inner points
        for(const t of [0.13,0.5,0.87]){ const x=a+(b-a)*t, iv=clipY(ev,p,d,x), len=iv.reduce((s,[u,v])=>s+v-u,0), all=d.hi(x)-d.lo(x);
          if(len>1e-12) empty=false; if(all-len>1e-12) full=false; }
        let prev=null, val=null;
        for(let n=8;n<=512;n*=2){
          const {x:z,w}=gl(n); let s=0;
          for(let i=0;i<n;i++){ const u=(z[i]+1)/2, x=a+(b-a)*(1-Math.cos(Math.PI*u))/2, jac=(b-a)*Math.PI*Math.sin(Math.PI*u)/2;
            let inner=0; for(const [c,e] of clipY(ev,p,d,x)) inner+=d.I(x,c,e);
            s+=w[i]/2*jac*inner; }
          if(prev!==null && Math.abs(s-prev)<1e-9){ val=s; maxn=Math.max(maxn,n); break; }
          prev=s;
        }
        if(val===null) return {v:null};
        total+=val;
      }
      if(empty) return {v:0,maxn}; if(full) return {v:1,maxn};
      return {v:total,maxn};
    }
    /* ---- the same supports with the density 1/area, for the area share ---- */
    const AREA = { plate:8, slot:2, ramp:2, xy:4 };
    Object.keys(AREA).forEach(k => { D['a_' + k] = Object.assign({}, D[k], { I:(x, a, b) => (b - a)/AREA[k] }); });
    const share = (name, ev, p) => prob('a_' + name, ev, p);

    const DENS = {
      plate:{ seg:'plate $1/8$', tex:'f_{X,Y}=\\tfrac18,\\ 0\\le x\\le4,\\ 0\\le y\\le2', ft:'\\tfrac18', hi:{ v:() => 2, t:'2' }, xr:[-0.4, 4.6], yr:[-0.4, 2.6], t:[1, 2, 3, 4] },
      slot: { seg:'slot $1/2$', tex:'f_{X,Y}=\\tfrac12,\\ 0\\le y\\le x\\le2', ft:'\\tfrac12', hi:{ v:x => x, t:'x' }, xr:[-0.4, 2.6], yr:[-0.4, 2.6], t:[1, 2] },
      ramp: { seg:'$(x+2y)/4$', tex:'f_{X,Y}=\\tfrac{x+2y}{4},\\ 0\\le x\\le2,\\ 0\\le y\\le1', ft:'\\tfrac{x+2y}{4}', hi:{ v:() => 1, t:'1' }, xr:[-0.4, 2.6], yr:[-0.4, 1.6], t:[1, 2] },
      xy:   { seg:'$xy/4$', tex:'f_{X,Y}=\\tfrac{xy}{4},\\ 0\\le x\\le2,\\ 0\\le y\\le2', ft:'\\tfrac{xy}{4}', hi:{ v:() => 2, t:'2' }, xr:[-0.4, 2.6], yr:[-0.4, 2.6], t:[1, 2] }
    };
    const EVS = { gt:'$Y>X$', sum:'$X+Y\\le s$', max:'$\\max(X,Y)\\le w$', min:'$\\min(X,Y)\\le w$', circ:'$X^{2}+Y^{2}\\le q^{2}$' };
    let st = { d:'ramp', ev:'gt', s:40, w:20, q:40 };   // s, w, q in twentieths

    /* the event's parameter, its slider key and its TeX */
    const parOf = () => st.ev === 'sum' ? st.s/20 : st.ev === 'circ' ? st.q/20 : st.w/20;
    const evTeX = p => st.ev === 'gt' ? 'Y>X' : st.ev === 'sum' ? `X+Y\\le ${N(p)}` : st.ev === 'max' ? `\\max(X,Y)\\le ${N(p)}`
      : st.ev === 'min' ? `\\min(X,Y)\\le ${N(p)}` : `X^{2}+Y^{2}\\le ${N(p)}^{2}`;
    /* the candidate inner limits at x, each a value and its TeX */
    function limits(x, p, dn){
      const los = [{ v:0, t:'0' }], his = [{ v:dn.hi.v(x), t:dn.hi.t }];
      if(st.ev === 'gt') los.push({ v:x, t:'x' });
      if(st.ev === 'sum') his.push({ v:p - x, t:p === 0 ? '-x' : `${N(p)}-x` });
      if(st.ev === 'max' && x <= p) his.push({ v:p, t:N(p) });
      if(st.ev === 'min' && x > p) his.push({ v:p, t:N(p) });
      if(st.ev === 'circ' && x <= p) his.push({ v:Math.sqrt(Math.max(0, p*p - x*x)), t:`\\sqrt{${+(p*p).toFixed(4)}-x^{2}}` });
      return { lo:los.reduce((a, b) => b.v > a.v + 1e-12 ? b : a), hi:his.reduce((a, b) => b.v < a.v - 1e-12 ? b : a) };
    }

    function draw(root){
      st.s = clamp(st.s, 0, 160); st.w = clamp(st.w, 0, 80); st.q = clamp(st.q, 0, 80);
      const dn = DENS[st.d], d = D[st.d], p = parOf(), ev = st.ev;
      const r = prob(st.d, ev, p), a = share(st.d, ev, p), br = breaks(ev, p, d);
      const ph = PHONE(), gh = GH(root), C = P.COL;

      // the support, the event inside it piece by piece, and the event's boundary
      const parts = [{ x:d.X, lo:0, hi:dn.hi.v, brk:[] }], pieces = [];
      for(let k=0;k<br.length-1;k++){
        const x0 = br[k], x1 = br[k+1]; if(x1 - x0 < 1e-12) continue;
        const m = (x0 + x1)/2; if(!clipY(ev, p, d, m).length) continue;
        const iv = x => { const v = clipY(ev, p, d, clamp(x, x0 + 1e-12, x1 - 1e-12)); return v.length ? v[0] : [d.lo(x), d.lo(x)]; };
        parts.push({ x:[x0, x1], lo:x => iv(x)[0], hi:x => iv(x)[1], key:'out', outline:false });
        // neighbouring pieces with the same inner limits are one integral in the card
        const lm = limits(m, p, dn), prev = pieces[pieces.length - 1];
        if(prev && Math.abs(prev[1] - x0) < 1e-12 && prev[2].lo.t === lm.lo.t && prev[2].hi.t === lm.hi.t) prev[1] = x1;
        else pieces.push([x0, x1, lm]);
      }
      const big = 9, bl = [];
      if(ev === 'gt') bl.push([[-1, -1], [big, big]]);
      if(ev === 'sum') bl.push([[p + 1, -1], [-1, p + 1]]);
      if(ev === 'max') bl.push([[p, -1], [p, p], [-1, p]]);
      if(ev === 'min') bl.push([[p, big], [p, p], [big, p]]);
      if(ev === 'circ'){ const c = []; for(let i=0;i<=120;i++){ const t = Math.PI/2*i/120; c.push([p*Math.cos(t), p*Math.sin(t)]); } bl.push(c); }
      const fig = PFIG.region({ w:ph ? 340 : 680, h:ph ? 300 : gh(400), xr:dn.xr, yr:dn.yr, xticks:dn.t, yticks:dn.t.filter(v => v <= dn.yr[1]),
        equal:true, parts, lines:bl.flatMap(pts => clipLine(pts, [0, dn.xr[1]], [0, dn.yr[1]])).map(pts => ({ pts, key:'out', dash:'6 5', width:1.6 })) });
      root.querySelector('.plots').innerHTML = withLegend(fig, `${L('out', 'A\\cap S_{X,Y}')}${L('out', '\\text{edge of }A', 'lg-dash')}`, ph);

      root.querySelector('.lab-eq').innerHTML = T(`${dn.tex},\\quad A=\\{${evTeX(p)}\\}`, true);
      const val = v => v === null ? W_('not computed') : T(pTeX(v));
      const dl = root.querySelector('.ro');
      dl.innerHTML = M(`
        <div><dt>$P(A)$</dt><dd class="okv">${val(r.v)}</dd></div>
        <div><dt>Area share of $S_{X,Y}$</dt><dd>${val(a.v)}</dd></div>`);
      flowRO(dl, ph, 40);

      // one inner integral a piece, with its limits named
      const exact = r.v === 0 || r.v === 1, rel = exact ? '=' : '\\approx';
      const lines = pieces.map(([x0, x1, lm]) => `\\int_{x=${N(x0)}}^{${N(x1)}}\\int_{y=${lm.lo.t}}^{${lm.hi.t}}${dn.ft}\\,dy\\,dx`);
      const body = !pieces.length ? `P(A)&=0\\quad(\\text{no part of }S_{X,Y}\\text{ is in }A)`
        : `P(A)&=${lines.join('\\\\&\\quad+')}\\\\&${rel}${r.v === null ? '\\text{not computed}' : pTeX(r.v)}`;
      root.querySelector('.derive:not(.under)').innerHTML = M(`
        <div class="eq"><span class="eq-label">Outer variable $x$, inner limits in $y$</span>${T(`\\begin{aligned}${body}\\end{aligned}`, true)}</div>`);
      const cst = st.d === 'plate' || st.d === 'slot';
      const same = r.v !== null && a.v !== null && Math.abs(r.v - a.v) < 1e-9;
      const note = r.v === null || a.v === null
        ? `<div class="note err"><span class="note-h">Not computed</span>Two quadrature orders did not agree within $10^{-9}$, so no value is shown.</div>`
        : cst ? `<div class="note def"><span class="note-h">A constant density</span>Here $f_{X,Y}$ is constant, so $P(A)$ equals the area share: ${pTeX(r.v)} and ${pTeX(a.v)}. Use the area only as a check.</div>`
        : same ? `<div class="note warn"><span class="note-h">Equal here</span>$P(A)$ and the area share agree here, at ${pTeX(r.v)}. One equal pair does not show that the density is constant.</div>`
        : `<div class="note err"><span class="note-h">Common error</span>Using the area share for a density that is not constant: ${pTeX(a.v)} here, while $P(A)${rel}${pTeX(r.v)}$.</div>`;
      root.querySelector('.under').innerHTML = M(note);

      // one slider for the event's parameter, relabelled and ranged per event
      showCtrl(root, 'p', ev !== 'gt');
      if(ev === 'sum'){ rangeOf(root, 'p', 0, 8); labelOf(root, 'p', 'Sum $s$'); }
      else if(ev === 'circ'){ rangeOf(root, 'p', 0, 4); labelOf(root, 'p', 'Radius $q$'); }
      else { rangeOf(root, 'p', 0, 4); labelOf(root, 'p', 'Level $w$'); }
      putSlider(root, 'p', p);
      pressSeg(root, 'd', st.d); pressSeg(root, 'ev', ev);
      fitEqs(root);
    }

    return { prob:(n, e, p) => prob(n, e, p).v, share:(n, e, p) => share(n, e, p).v, mount(root){
      root.innerHTML = M(SHELL(RIGHT(1, `
              ${segCtrl('Density', 'd', Object.keys(DENS).map(k => [k, DENS[k].seg]))}
              ${segCtrl('Event $A$', 'ev', Object.keys(EVS).map(k => [k, EVS[k]]))}
              ${slider('p', 'Sum $s$', 0, 8, 0.05, 2, 'parameter of the event', 'p')}`)));
      root.addEventListener('input', e => { const k = e.target.dataset.v; if(!k) return;
        const v = Math.round(20*parseFloat(e.target.value));
        if(st.ev === 'sum') st.s = v; else if(st.ev === 'circ') st.q = v; else st.w = v;
        draw(root); });
      root.addEventListener('click', e => { const b = e.target.closest('[data-seg=d],[data-seg=ev]'); if(!b) return;
        st[b.dataset.seg] = b.dataset.val; draw(root); });
      draw(root);
      root.redraw = () => draw(root);
    }};
  })();

  /* =======================================================================
     MD · SLICING A JOINT DENSITY
     f_X(x0) integrates f over the vertical slice at x0, f_Y(y0) over the
     horizontal slice at y0. The slice limits are numbers once x0 or y0 is
     fixed. A marginal is 0 only when its own slice misses the support.
     x0, y0 in hundredths.
     ======================================================================= */
  const MD = (() => {
    const sq = Math.sqrt;
    const DENS = {
      slot:{ seg:'slot $1/2$', tex:'f_{X,Y}=\\tfrac12,\\ 0\\le y\\le x\\le2', R:[[-50, 250], [-50, 250]],
        SX:[0, 2], SY:[0, 2], inS:(x, y) => 0 <= y && y <= x && x <= 2,
        v:x => [[0, x]], h:y => [[y, 2]], fX:x => x/2, fY:y => (2 - y)/2,
        iv:() => '\\tfrac12', ih:() => '\\tfrac12', sup:{ x:[0, 2], lo:0, hi:x => x }, brX:[0, 2], brY:[0, 2] },
      ramp:{ seg:'$(x+2y)/4$', tex:'f_{X,Y}=\\tfrac{x+2y}{4},\\ 0\\le x\\le2,\\ 0\\le y\\le1', R:[[-50, 250], [-50, 150]],
        SX:[0, 2], SY:[0, 1], inS:(x, y) => 0 <= x && x <= 2 && 0 <= y && y <= 1,
        v:x => [[0, 1]], h:y => [[0, 2]], fX:x => (x + 1)/4, fY:y => y + 0.5,
        iv:x => `\\tfrac{${N(x)}+2y}{4}`, ih:y => `\\tfrac{x+${N(2*y)}}{4}`, sup:{ x:[0, 2], lo:0, hi:1 }, brX:[0, 2], brY:[0, 1] },
      curve:{ seg:'$6$ on $x^{2}\\le y\\le x$', tex:'f_{X,Y}=6,\\ x^{2}\\le y\\le x,\\ 0\\le x\\le1', R:[[-25, 125], [-25, 125]],
        SX:[0, 1], SY:[0, 1], inS:(x, y) => 0 <= x && x <= 1 && x*x <= y && y <= x,
        v:x => [[x*x, x]], h:y => [[y, sq(y)]], fX:x => 6*(x - x*x), fY:y => 6*(sq(y) - y),
        iv:() => '6', ih:() => '6', sup:{ x:[0, 1], lo:x => x*x, hi:x => x }, brX:[0, 1], brY:[0, 1] },
      abs:{ seg:'$1/4$ on $0\\le y\\le|x|\\le2$', tex:'f_{X,Y}=\\tfrac14,\\ 0\\le y\\le|x|\\le2', R:[[-250, 250], [-50, 250]],
        SX:[-2, 2], SY:[0, 2], inS:(x, y) => 0 <= y && y <= Math.abs(x) && Math.abs(x) <= 2,
        v:x => [[0, Math.abs(x)]], h:y => [[-2, -y], [y, 2]], fX:x => Math.abs(x)/4, fY:y => (2 - y)/2,
        iv:() => '\\tfrac14', ih:() => '\\tfrac14', sup:{ x:[-2, 2], lo:0, hi:x => Math.abs(x), brk:[0] }, brX:[-2, 0, 2], brY:[0, 2] }
    };
    let st = { d:'slot', x:120, y:50 };

    function draw(root){
      const dn = DENS[st.d];
      st.x = clamp(st.x, dn.R[0][0], dn.R[0][1]); st.y = clamp(st.y, dn.R[1][0], dn.R[1][1]);
      const x0 = st.x/100, y0 = st.y/100;
      const inSX = x0 >= dn.SX[0] && x0 <= dn.SX[1], inSY = y0 >= dn.SY[0] && y0 <= dn.SY[1];
      const inS = dn.inS(x0, y0), fx = inSX ? dn.fX(x0) : 0, fy = inSY ? dn.fY(y0) : 0;
      const ph = PHONE(), gh = GH(root), C = P.COL;
      const xr = dn.R[0].map(v => v/100), yr = dn.R[1].map(v => v/100);

      // the support with both slices; the part of each slice inside the support drawn thick
      const lines = [{ pts:[[x0, yr[0]], [x0, yr[1]]], key:'h', dash:'6 5', width:1.4 }, { pts:[[xr[0], y0], [xr[1], y0]], key:'h', dash:'6 5', width:1.4 }];
      if(inSX) dn.v(x0).forEach(([a, b]) => lines.push({ pts:[[x0, a], [x0, b]], key:'h', width:4 }));
      if(inSY) dn.h(y0).forEach(([a, b]) => lines.push({ pts:[[a, y0], [b, y0]], key:'h', width:4 }));
      const tk = (lo, hi) => ticksOf(lo, hi, 4).filter(v => v !== 0);
      const fig = PFIG.region({ w:ph ? 340 : 680, h:ph ? 280 : gh(250), xr, yr, xticks:tk(xr[0], xr[1]), yticks:tk(yr[0], yr[1]),
        parts:[dn.sup], lines, dots:[{ x:x0, y:y0, key:'ink' }] });
      // the two marginals with a marker at x0 and y0
      const mk = (f, S, R, v, nm, col, brk) => { const top = 1.25*Math.max(...samples(S[0], S[1], brk, 60).map(f));
        const Fr = frame({ w:ph ? 340 : 330, h:ph ? 200 : gh(160), xr:R, yr:[0, top], xlabel:nm, ylabel:`f_${nm.toUpperCase()}(${nm})`,
          xt:ticksOf(R[0], R[1], 4), yt:ticksOf(0, top, 3) });
        trace(Fr, u => u >= S[0] && u <= S[1] ? f(u) : 0, brk, { color:col });
        const fv = v >= S[0] && v <= S[1] ? f(v) : 0; drop(Fr, v, 0, fv, C.h); dot(Fr, v, fv, col);
        return Fr.a.svg(); };
      const gX = mk(dn.fX, dn.SX, xr, x0, 'x', C.in, dn.brX), gY = mk(dn.fY, dn.SY, yr, y0, 'y', C.mid, dn.brY);
      root.querySelector('.plots').innerHTML = withLegend(fig, `${L('h', '\\text{slices}')}`, ph)
        + pair(`<div class="plot-wrap">${gX}</div>`, `<div class="plot-wrap">${gY}</div>`, ph);

      root.querySelector('.lab-eq').innerHTML = T(dn.tex, true);
      const yn = b => W_(b ? 'yes' : 'no');
      const dl = root.querySelector('.ro');
      dl.innerHTML = M(`
        <div><dt>$(x_0,y_0)\\in S_{X,Y}$</dt><dd>${yn(inS)}</dd></div>
        <div><dt>$x_0\\in S_X$</dt><dd>${yn(inSX)}</dd></div>
        <div><dt>$y_0\\in S_Y$</dt><dd>${yn(inSY)}</dd></div>
        <div><dt>$f_X(x_0)$</dt><dd class="okv">${T(N(fx))}</dd></div>
        <div><dt>$f_Y(y_0)$</dt><dd class="okv">${T(N(fy))}</dd></div>`);
      flowRO(dl, ph, 28);

      // each slice: its limits and its integral, or why it is 0
      /* a limit that four figures cannot hold is written as a root, so the
         integral shown gives the value shown */
      const lim = v => { if(isEx(v)) return N(v);
        const q = +(v*v).toFixed(4); return Math.abs(v*v - q) < 1e-12 ? `${v < 0 ? '-' : ''}\\sqrt{${q}}` : N(v); };
      const ints = (iv, ig, vn) => iv.map(([a, b]) => `\\int_{${vn}=${lim(a)}}^{${lim(b)}}${ig}\\,d${vn}`).join('+');
      const lx = inSX ? `f_X(${N(x0)})&=${ints(dn.v(x0), dn.iv(x0), 'y')}${eqv(fx)}`
        : `f_X(${N(x0)})&=0\\quad(\\text{the slice misses }S_{X,Y})`;
      const ly = inSY ? `f_Y(${N(y0)})&=${ints(dn.h(y0), dn.ih(y0), 'x')}${eqv(fy)}`
        : `f_Y(${N(y0)})&=0\\quad(\\text{the slice misses }S_{X,Y})`;
      root.querySelector('.derive:not(.under)').innerHTML = M(`
        <div class="eq"><span class="eq-label">Integrate along each slice</span>${T(`\\begin{aligned}${lx}\\\\${ly}\\end{aligned}`, true)}</div>`);
      const two = st.d === 'abs' && inSY && y0 < 2;
      const note = !inS && fx > 0 && fy > 0
        ? `<div class="note warn"><span class="note-h">Outside, yet both marginals positive</span>$(${N(x0)},${N(y0)})$ is not in $S_{X,Y}$, but each slice meets the support. So $f_X(${N(x0)})=${N(fx)}$ and $f_Y(${N(y0)})=${N(fy)}$.</div>`
        : two ? `<div class="note def"><span class="note-h">Two pieces</span>The horizontal slice crosses the support twice. Integrate over both pieces and add them.</div>`
        : `<div class="note err"><span class="note-h">Common error</span>Leaving the other variable in the limits of a marginal. Once $x_0$ is fixed, the limits in $y$ are numbers.</div>`;
      root.querySelector('.under').innerHTML = M(note);

      rangeOf(root, 'x', xr[0], xr[1]); rangeOf(root, 'y', yr[0], yr[1]);
      putSlider(root, 'x', x0); putSlider(root, 'y', y0);
      pressSeg(root, 'd', st.d);
      fitEqs(root);
    }

    return { mount(root){
      root.innerHTML = M(SHELL(RIGHT(2, `
              ${segCtrl('Density', 'd', Object.keys(DENS).map(k => [k, DENS[k].seg]))}
              ${slider('x', 'Vertical slice $x_0$', -0.5, 2.5, 0.01, 1.2, 'vertical slice x0')}
              ${slider('y', 'Horizontal slice $y_0$', -0.5, 2.5, 0.01, 0.5, 'horizontal slice y0')}`)));
      root.addEventListener('input', e => { const k = e.target.dataset.v; if(!k) return;
        st[k] = Math.round(100*parseFloat(e.target.value)); draw(root); });
      root.addEventListener('click', e => { const b = e.target.closest('[data-seg=d]'); if(!b) return;
        st.d = b.dataset.val; draw(root); });
      draw(root);
      root.redraw = () => draw(root);
    }};
  })();

  /* =======================================================================
     ID · INDEPENDENT OR NOT
     X and Y are independent when f_{X,Y} = f_X f_Y for all x and y. The
     verdict comes from the whole model; agreement at one point proves
     nothing. a, x0, y0 in twentieths.
     ======================================================================= */
  const ID = (() => {
    const DENS = {
      fam:{ seg:'$1+a(2x-1)(2y-1)$', tri:false,
        f:(x, y, a) => x < 0 || x > 1 || y < 0 || y > 1 ? 0 : 1 + a*(2*x - 1)*(2*y - 1),
        fX:x => x >= 0 && x <= 1 ? 1 : 0, fY:y => y >= 0 && y <= 1 ? 1 : 0,
        tex:a => `f_{X,Y}=1${a < 0 ? '-' : '+'}${N(Math.abs(a))}(2x-1)(2y-1),\\ 0\\le x,y\\le1`, mx:'f_X(x)=1', my:'f_Y(y)=1' },
      sq:{ seg:'$9x^{2}y^{2}$ on the square', tri:false,
        f:(x, y) => x < 0 || x > 1 || y < 0 || y > 1 ? 0 : 9*x*x*y*y,
        fX:x => x >= 0 && x <= 1 ? 3*x*x : 0, fY:y => y >= 0 && y <= 1 ? 3*y*y : 0,
        tex:() => 'f_{X,Y}=9x^{2}y^{2},\\ 0\\le x,y\\le1', mx:'f_X(x)=3x^{2}', my:'f_Y(y)=3y^{2}' },
      tri:{ seg:'$18x^{2}y^{2}$ on the triangle', tri:true,
        f:(x, y) => y < 0 || y > x || x > 1 ? 0 : 18*x*x*y*y,
        fX:x => x >= 0 && x <= 1 ? 6*Math.pow(x, 5) : 0, fY:y => y >= 0 && y <= 1 ? 6*y*y*(1 - y*y*y) : 0,
        tex:() => 'f_{X,Y}=18x^{2}y^{2},\\ 0\\le y\\le x\\le1', mx:'f_X(x)=6x^{5}', my:'f_Y(y)=6y^{2}(1-y^{3})' }
    };
    let st = { d:'fam', a:10, x:15, y:5 };

    function draw(root){
      st.a = clamp(st.a, -20, 20); st.x = clamp(st.x, 0, 20); st.y = clamp(st.y, 0, 20);
      const dn = DENS[st.d], a = st.a/20, x0 = st.x/20, y0 = st.y/20;
      const f = dn.f(x0, y0, a), pr = dn.fX(x0)*dn.fY(y0), df = f - pr;
      const indep = st.d === 'sq' || (st.d === 'fam' && st.a === 0);
      const ph = PHONE(), gh = GH(root), C = P.COL;

      // left: the support, the slice y = y0 and the point; right: both sides along the slice
      const sup = dn.tri ? { x:[0, 1], lo:0, hi:x => x } : { x:[0, 1], lo:0, hi:1 };
      const fig = PFIG.region({ w:ph ? 340 : 330, h:ph ? 280 : gh(330), xr:[-0.15, 1.15], yr:[-0.15, 1.15], xticks:[0.5, 1], yticks:[0.5, 1],
        equal:true, parts:[sup], lines:[{ pts:[[-0.15, y0], [1.15, y0]], key:'h', dash:'6 5', width:1.6 }], dots:[{ x:x0, y:y0, key:'out' }] });
      const g1 = x => dn.f(x, y0, a), g2 = x => dn.fX(x)*dn.fY(y0);
      const top = Math.max(0.5, ...samples(0, 1, [y0], 80).map(x => Math.max(g1(x), g2(x))))*1.25;
      const Fr = frame({ w:ph ? 340 : 330, h:ph ? 240 : gh(330), xr:[-0.1, 1.1], yr:[0, top], ylabel:'\\text{density}',
        xt:[0, 0.5, 1], yt:ticksOf(0, top, 4) });
      trace(Fr, g2, [0, 1], { color:C.in, dash:'8 6' });
      trace(Fr, g1, [0, 1, y0], { color:C.h });
      drop(Fr, x0, 0, Math.max(f, pr), C.muted);
      dot(Fr, x0, pr, C.in); dot(Fr, x0, f, C.h);
      root.querySelector('.plots').innerHTML = pair(under(fig, `${L('h', 'y=y_0')}${L('out', '(x_0,y_0)', 'lg-dot')}`),
        under(Fr.a.svg(), `${L('h', 'f_{X,Y}(x,y_0)')}${L('in', 'f_X(x)f_Y(y_0)', 'lg-dash')}`), ph);

      root.querySelector('.lab-eq').innerHTML = T(`${dn.tex(a)};\\quad ${dn.mx},\\ ${dn.my}`, true);
      const dl = root.querySelector('.ro');
      dl.innerHTML = M(`
        <div><dt>$f_{X,Y}(x_0,y_0)$</dt><dd>${T(N(f))}</dd></div>
        <div><dt>$f_X(x_0)f_Y(y_0)$</dt><dd>${T(N(pr))}</dd></div>
        <div><dt>Difference</dt><dd>${T(N(df))}</dd></div>
        <div><dt>Verdict for the model</dt><dd class="${indep ? 'okv' : 'warnv'}">${W_(indep ? 'independent' : 'dependent')}</dd></div>`);
      flowRO(dl, ph, 40);

      const pt = `(${N(x0)},${N(y0)})`;
      root.querySelector('.derive:not(.under)').innerHTML = M(`
        <div class="eq"><span class="eq-label">Both sides at $${pt}$</span>${T(`\\begin{aligned}f_{X,Y}${pt}&${eqv(f)}\\\\f_X(${N(x0)})\\,f_Y(${N(y0)})&=${N(dn.fX(x0))}\\times${N(dn.fY(y0))}${eqv(pr)}\\end{aligned}`, true)}</div>`);
      // the verdict's reason, then a warning when this point agrees in a dependent model
      const why = st.d === 'sq' ? '$9x^{2}y^{2}=3x^{2}\\cdot3y^{2}$ for all $x$ and $y$, including outside the square, where both sides are $0$.'
        : st.d === 'fam' && indep ? 'With $a=0$ the density is $1=f_X(x)f_Y(y)$ for all $x$ and $y$.'
        : st.d === 'fam' ? `At $(0,0)$ the density is $1${a < 0 ? '-' : '+'}${N(Math.abs(a))}=${N(1 + a)}$, but $f_X(0)f_Y(0)=1$.`
        : 'The support is a triangle. At $(0.5,0.75)$ the density is $0$, but $f_X(0.5)f_Y(0.75)>0$.';
      const agree = !indep && Math.abs(df) < 1e-12;
      root.querySelector('.under').innerHTML = M(`${agree ? `<div class="note warn"><span class="note-h">One point proves nothing</span>Here both sides equal $${N(f)}$, yet $X$ and $Y$ are dependent. Independence needs the equality for all $x$ and $y$.</div>` : ''}
        <div class="note ${indep ? 'ok' : 'err'}"><span class="note-h">${indep ? 'Independent' : 'Dependent'}</span>${why}</div>`);

      showCtrl(root, 'a', st.d === 'fam');
      putSlider(root, 'a', a); putSlider(root, 'x', x0); putSlider(root, 'y', y0);
      pressSeg(root, 'd', st.d);
      fitEqs(root);
    }

    return { mount(root){
      root.innerHTML = M(SHELL(RIGHT(3, `
              ${segCtrl('Density', 'd', Object.keys(DENS).map(k => [k, DENS[k].seg]))}
              ${slider('a', 'Coupling $a$', -1, 1, 0.05, 0.5, 'coupling a', 'a')}
              ${slider('x', 'Point $x_0$', 0, 1, 0.05, 0.75, 'point x0')}
              ${slider('y', 'Point $y_0$', 0, 1, 0.05, 0.25, 'point y0')}`)));
      root.addEventListener('input', e => { const k = e.target.dataset.v; if(!k) return;
        st[k] = Math.round(20*parseFloat(e.target.value)); draw(root); });
      root.addEventListener('click', e => { const b = e.target.closest('[data-seg=d]'); if(!b) return;
        st.d = b.dataset.val; draw(root); });
      draw(root);
      root.redraw = () => draw(root);
    }};
  })();

  /* =======================================================================
     TW · EXPECTED VALUE OF A FUNCTION OF TWO
     X, Y in {0, d}; 1/4 + t on (0,0) and (d,d), 1/4 - t on the other two
     points. E[g(X,Y)] is the sum of g times P over the four points. E[X+Y]
     = d for every t; the cross term E[(X-mu_X)(Y-mu_Y)] = d^2 t moves
     Var[X+Y]. t in hundredths.
     ======================================================================= */
  const TW = (() => {
    const GS_ = {
      sum:{ seg:'$X+Y$', g:(x, y) => x + y, tex:'X+Y' },
      prod:{ seg:'$XY$', g:(x, y) => x*y, tex:'XY' },
      sq:{ seg:'$(X-Y)^{2}$', g:(x, y) => (x - y)*(x - y), tex:'(X-Y)^{2}' },
      max:{ seg:'$\\max(X,Y)$', g:(x, y) => Math.max(x, y), tex:'\\max(X,Y)' }
    };
    let st = { d:2, t:10, g:'prod' };

    function draw(root){
      st.d = clamp(st.d, 1, 5); st.t = clamp(st.t, -25, 25);
      const d = st.d, t = st.t/100, G = GS_[st.g];
      // the four points and their probabilities in hundredths
      const pts = [[0, 0, 25 + st.t], [0, d, 25 - st.t], [d, 0, 25 - st.t], [d, d, 25 + st.t]];
      const Eg = pts.reduce((s, [x, y, n]) => s + G.g(x, y)*n, 0)/100;
      const mu = d/2, gE = G.g(mu, mu), cross = pts.reduce((s, [x, y, n]) => s + (x - mu)*(y - mu)*n, 0)/100;
      const vx = d*d/4, vs = 2*vx + 2*cross;
      const ph = PHONE(), gh = GH(root), C = P.COL;

      // left: the four points; right: E[X+Y] and Var[X+Y] as t moves
      const jt = PFIG.joint({ w:ph ? 340 : 330, h:ph ? 280 : gh(290), xr:[-0.6*d, 1.7*d], yr:[-0.6*d, 1.7*d], xticks:[0, d], yticks:[0, d],
        pts:pts.map(([x, y, n]) => ({ x, y, p:n, lab:N(n/100) })), key:() => 'out' });
      const ymax = 1.15*Math.max(d*d, 2*d);
      const Fr = frame({ w:ph ? 340 : 330, h:ph ? 240 : gh(290), xr:[-0.25, 0.25], yr:[0, ymax], xlabel:'t', ylabel:'\\text{value}',
        xt:[-0.25, 0, 0.25], yt:ticksOf(0, ymax, 4) });
      trace(Fr, () => d, [], { color:C.in, dash:'8 6' });
      trace(Fr, u => d*d/2 + 2*d*d*u, [], { color:C.out });
      dot(Fr, t, d, C.in); dot(Fr, t, vs, C.out);
      root.querySelector('.plots').innerHTML = pair(withLegend(jt, `${L('out', 'P_{X,Y}')}`, ph),
        withLegend(Fr.a.svg(), `${L('in', 'E[X+Y]', 'lg-dash')}${L('out', '\\operatorname{Var}[X+Y]')}`, ph, true), ph);

      root.querySelector('.lab-eq').innerHTML = T(`X,Y\\in\\{0,${d}\\},\\ t=${N(t)},\\quad g(X,Y)=${G.tex}`, true);
      const dl = root.querySelector('.ro');
      dl.innerHTML = M(`
        <div><dt>$E[g(X,Y)]$</dt><dd class="okv">${T(N(Eg))}</dd></div>
        <div><dt>$g(E[X],E[Y])$</dt><dd>${T(N(gE))}</dd></div>
        <div><dt>$E[X+Y]$</dt><dd>${T(N(2*mu))}</dd></div>
        <div><dt>Cross term</dt><dd>${T(N(cross))}</dd></div>
        <div><dt>$\\operatorname{Var}[X+Y]$</dt><dd class="okv">${T(N(vs))}</dd></div>`);
      flowRO(dl, ph, 'auto');

      // E[g] term by term, then the variance of the sum with its cross term
      const terms = pts.map(([x, y, n]) => `${N(G.g(x, y))}(${N(n/100)})`).join('+');
      root.querySelector('.derive:not(.under)').innerHTML = M(`
        <div class="eq"><span class="eq-label">$E[g(X,Y)]$ over the four points</span>${T(`\\begin{aligned}E[${G.tex}]&=\\textstyle\\sum_{x}\\sum_{y}g(x,y)P_{X,Y}(x,y)\\\\&=${terms}\\\\&=${N(Eg)}\\end{aligned}`, true)}</div>
        <div class="eq"><span class="eq-label">The variance of the sum</span>${T(`\\begin{aligned}E[(X-\\mu_X)(Y-\\mu_Y)]&=${pts.map(([x, y, n]) => `(${N(x - mu)})(${N(y - mu)})(${N(n/100)})`).join('+')}=${N(cross)}\\\\\\operatorname{Var}[X+Y]&=${N(vx)}+${N(vx)}+2(${N(cross)})=${N(vs)}\\end{aligned}`, true)}</div>`);
      const lin = st.g === 'sum', eq = Math.abs(Eg - gE) < 1e-12;
      const note = lin ? `<div class="note ok"><span class="note-h">Linear $g$</span>$E[X+Y]=E[X]+E[Y]=${N(2*mu)}$ for every $t$, whatever the dependence.</div>`
        : eq ? `<div class="note warn"><span class="note-h">Equal here</span>Here $E[g(X,Y)]=g(E[X],E[Y])=${N(Eg)}$. For other $t$ they differ.</div>`
        : `<div class="note err"><span class="note-h">Common error</span>Using $g(E[X],E[Y])=${N(gE)}$ for $E[g(X,Y)]=${N(Eg)}$.</div>`;
      root.querySelector('.under').innerHTML = M(note + (Math.abs(st.t) === 25 ? `<div class="note def"><span class="note-h">Two points of probability $0$</span>At $t=${N(t)}$ two points have probability $0$, so they leave the figure.</div>` : ''));

      putSlider(root, 'd', d, String(d)); putSlider(root, 't', t);
      pressSeg(root, 'g', st.g);
      fitEqs(root);
    }

    return { mount(root){
      root.innerHTML = M(SHELL(RIGHT(2, `
              ${segCtrl('Function $g$', 'g', Object.keys(GS_).map(k => [k, GS_[k].seg]))}
              ${slider('d', 'Scale $d$', 1, 5, 1, 2, 'scale d of the values')}
              ${slider('t', 'Shift $t$', -0.25, 0.25, 0.01, 0.1, 'shift t')}`)));
      root.addEventListener('input', e => { const k = e.target.dataset.v; if(!k) return;
        const v = parseFloat(e.target.value);
        if(k === 'd') st.d = Math.round(v); else st.t = Math.round(100*v);
        draw(root); });
      root.addEventListener('click', e => { const b = e.target.closest('[data-seg=g]'); if(!b) return;
        st.g = b.dataset.val; draw(root); });
      draw(root);
      root.redraw = () => draw(root);
    }};
  })();

  /* =======================================================================
     CR · CORRELATION AND SCATTER
     Three clouds from a seeded generator. Mode one: Y = rho X + sqrt(1 -
     rho^2) Z, U = aX, V = cY, so Cov[U,V] = ac rho and rho_{U,V} =
     sign(ac) rho, undefined at ac = 0. Mode two: Y = X + Z, signal and
     noise independent with zero means. Mode three: Y = X^2, X uniform on
     [-1, 1]: Cov = E[X^3] = 0. Sample values average over the N pairs
     (divisor N). rho in twentieths, a and c in halves, sigmas in tenths.
     ======================================================================= */
  const CR = (() => {
    /* 2000 pairs of independent standard Gaussians (Box–Muller) and 2000 uniforms, built once */
    const NMAX = 2000, G1 = [], G2 = [], U1 = [];
    (() => { const u = PFIG.urng(51);
      for(let i=0;i<NMAX;i++){ const r = Math.sqrt(-2*Math.log(1 - u())), th = 2*Math.PI*u();
        G1.push(r*Math.cos(th)); G2.push(r*Math.sin(th)); }
      const v = PFIG.urng(77); for(let i=0;i<NMAX;i++) U1.push(2*v() - 1); })();
    let st = { md:'lin', rho:16, n:20, a:2, c:2, sx:30, sz:40 };
    let last = [];

    /* the cloud of the current state */
    function cloud(){
      const n = st.n*50, out = [];
      for(let i=0;i<n;i++){
        if(st.md === 'lin'){ const r = st.rho/20, y = r*G1[i] + Math.sqrt(1 - r*r)*G2[i]; out.push([st.a/2*G1[i], st.c/2*y]); }
        else if(st.md === 'sn'){ const x = st.sx/10*G1[i]; out.push([x, x + st.sz/10*G2[i]]); }
        else out.push([U1[i], U1[i]*U1[i]]);
      }
      return out;
    }
    /* sample covariance and coefficient with divisor N; the coefficient is null when a variance is 0 */
    function stats(pts){
      const n = pts.length, mu = pts.reduce((s, q) => s + q[0], 0)/n, mv = pts.reduce((s, q) => s + q[1], 0)/n;
      let cuv = 0, cuu = 0, cvv = 0;
      pts.forEach(([u, v]) => { cuv += (u - mu)*(v - mv); cuu += (u - mu)*(u - mu); cvv += (v - mv)*(v - mv); });
      return { cov:cuv/n, rho:cuu > 0 && cvv > 0 ? cuv/Math.sqrt(cuu*cvv) : null };
    }

    function draw(root){
      st.rho = clamp(st.rho, -20, 20); st.n = clamp(st.n, 1, 40); st.a = clamp(st.a, -6, 6); st.c = clamp(st.c, -6, 6);
      st.sx = clamp(st.sx, 2, 50); st.sz = clamp(st.sz, 2, 50);
      const md = st.md, pts = cloud(), s = stats(pts), n = pts.length; last = pts;
      const r = st.rho/20, a = st.a/2, c = st.c/2, sx = st.sx/10, sz = st.sz/10;
      // the exact covariance and coefficient of the mode
      let cov, rho, cvTeX, rhTeX;
      if(md === 'lin'){ cov = a*c*r; rho = a*c === 0 ? null : Math.sign(a*c)*r;
        cvTeX = `\\operatorname{Cov}[U,V]&=ac\\operatorname{Cov}[X,Y]=ac\\rho_{X,Y}=(${N(a)})(${N(c)})(${N(r)})=${N(cov)}`;
        rhTeX = a*c === 0 ? `\\rho_{U,V}&\\ \\text{undefined, since }ac=0\\text{ gives a variance of }0`
          : `\\rho_{U,V}&=\\operatorname{sign}(ac)\\,\\rho_{X,Y}=(${a*c > 0 ? '+1' : '-1'})(${N(r)})=${N(rho)}`; }
      else if(md === 'sn'){ cov = sx*sx; rho = sx/Math.sqrt(sx*sx + sz*sz);
        cvTeX = `\\operatorname{Cov}[X,Y]&=\\operatorname{Cov}[X,X+Z]=\\sigma_X^{2}+0=${N(cov)}`;
        rhTeX = `\\rho_{X,Y}&=\\frac{\\sigma_X^{2}}{\\sigma_X\\sqrt{\\sigma_X^{2}+\\sigma_Z^{2}}}=\\frac{${N(sx)}}{\\sqrt{${N(sx*sx)}+${N(sz*sz)}}}${eqv(rho)}`; }
      else { cov = 0; rho = 0;
        cvTeX = `\\operatorname{Cov}[X,Y]&=E[X\\cdot X^{2}]-E[X]E[X^{2}]=E[X^{3}]-0=0`;
        rhTeX = `\\rho_{X,Y}&=0\\quad(\\operatorname{Var}[X]=\\tfrac13,\\ \\operatorname{Var}[Y]=\\tfrac{4}{45})`; }
      const ph = PHONE(), C = P.COL;

      // the cloud on equal axes
      let xr, yr, tk;
      if(md === 'lin'){ const Lm = 3.5*Math.max(1, Math.abs(a), Math.abs(c)); xr = [-Lm, Lm]; yr = [-Lm, Lm]; tk = ticksOf(-Lm, Lm, 4).filter(v => v !== 0); }
      else if(md === 'sn'){ const Lm = 3.2*Math.sqrt(sx*sx + sz*sz); xr = [-Lm, Lm]; yr = [-Lm, Lm]; tk = ticksOf(-Lm, Lm, 4).filter(v => v !== 0); }
      else { xr = [-1.25, 1.25]; yr = [-0.35, 1.25]; tk = [-1, 1]; }
      const nm = md === 'lin' ? ['u', 'v'] : ['x', 'y'];
      const sc = PFIG.scatter({ w:ph ? 340 : 400, pts, xr, yr, xticks:tk, yticks:md === 'sq' ? [1] : tk, xlabel:nm[0], ylabel:nm[1], key:'in', r:2.2 });
      // equal axes fix the shape, so the width is capped to keep the cloud on the stage
      root.querySelector('.plots').innerHTML = `<div class="plot-wrap"><div style="max-width:${ph ? 340 : GH(root)(520)}px;margin:0 auto">${sc}</div></div>`;

      // a coefficient times a letter, written as a reader would: X, -X, 0, 2X
      const cf = (k, v) => k === 0 ? '0' : k === 1 ? v : k === -1 ? '-' + v : N(k) + v;
      root.querySelector('.lab-eq').innerHTML = T(md === 'lin' ? `Y=${cf(r, 'X')}+\\sqrt{1-${par(r)}^{2}}\\,Z,\\quad U=${cf(a, 'X')},\\ V=${cf(c, 'Y')}`
        : md === 'sn' ? `Y=X+Z,\\quad\\sigma_X=${N(sx)}\\text{ V},\\ \\sigma_Z=${N(sz)}\\text{ V}` : 'Y=X^{2},\\quad X\\ \\text{uniform on }[-1,1]', true);
      const un = v => v === null ? W_('undefined') : T(N(v));
      const dl = root.querySelector('.ro');
      dl.innerHTML = M(`
        <div><dt>Exact $\\operatorname{Cov}$</dt><dd>${T(N(cov))}</dd></div>
        <div><dt>Exact $\\rho$</dt><dd class="okv">${un(rho)}</dd></div>
        <div><dt>Sample $\\operatorname{Cov}$</dt><dd>${T(N(s.cov))}</dd></div>
        <div><dt>Sample $\\rho$</dt><dd>${un(s.rho)}</dd></div>`);
      flowRO(dl, ph, 40);

      root.querySelector('.derive:not(.under)').innerHTML = M(`
        <div class="eq"><span class="eq-label">Exact values</span>${T(`\\begin{aligned}${cvTeX}\\\\${rhTeX}\\end{aligned}`, true)}</div>`);
      const note = md === 'sq'
        ? `<div class="note warn"><span class="note-h">Uncorrelated, yet dependent</span>$\\operatorname{Cov}[X,Y]=0$, but $Y=X^{2}$ is fixed by $X$. Zero covariance does not give independence.</div>`
        : md === 'lin' && a*c === 0
        ? `<div class="note err"><span class="note-h">Undefined</span>With $ac=0$ one of $U$, $V$ is always $0$. Its variance is $0$, so $\\rho_{U,V}$ is not defined.</div>`
        : md === 'lin' && a*c < 0
        ? `<div class="note warn"><span class="note-h">The sign flips</span>$ac<0$, so $\\rho_{U,V}=-\\rho_{X,Y}$. The size of $\\rho$ does not change.</div>`
        : md === 'sn'
        ? `<div class="note err"><span class="note-h">Common error</span>Writing $\\sigma_Y=\\sigma_X+\\sigma_Z$. Variances add: $\\sigma_Y=\\sqrt{${N(sx*sx)}+${N(sz*sz)}}${eqv(Math.sqrt(sx*sx + sz*sz))}$.</div>`
        : `<div class="note def"><span class="note-h">Sample values</span>Each sample value averages over the $N=${n}$ pairs, dividing by $N$. It comes near the exact value as $N$ grows.</div>`;
      root.querySelector('.under').innerHTML = M(note);

      ['rho','a','c'].forEach(k => showCtrl(root, k, md === 'lin')); ['sx','sz'].forEach(k => showCtrl(root, k, md === 'sn'));
      putSlider(root, 'rho', r); putSlider(root, 'n', n, String(n)); putSlider(root, 'a', a); putSlider(root, 'c', c);
      putSlider(root, 'sx', sx); putSlider(root, 'sz', sz);
      pressSeg(root, 'md', md);
      fitEqs(root);
    }

    return { pts:() => last.map(q => q.slice()), mount(root){
      root.innerHTML = M(SHELL(RIGHT(2, `
              ${segCtrl('Mode', 'md', [['lin','linear change'], ['sn','signal plus noise'], ['sq','$Y=X^{2}$']])}
              ${slider('n', 'Pairs $N$', 50, 2000, 50, 1000, 'number of pairs N')}
              ${slider('rho', 'Coefficient $\\rho_{X,Y}$', -1, 1, 0.05, 0.8, 'correlation coefficient rho', 'rho')}
              ${slider('a', 'Scale $a$', -3, 3, 0.5, 1, 'scale a of U', 'a')}
              ${slider('c', 'Scale $c$', -3, 3, 0.5, 1, 'scale c of V', 'c')}
              ${slider('sx', 'Signal $\\sigma_X$ (V)', 0.2, 5, 0.1, 3, 'signal standard deviation in volts', 'sx')}
              ${slider('sz', 'Noise $\\sigma_Z$ (V)', 0.2, 5, 0.1, 4, 'noise standard deviation in volts', 'sz')}`)));
      root.addEventListener('input', e => { const k = e.target.dataset.v; if(!k) return;
        const v = parseFloat(e.target.value);
        if(k === 'n') st.n = Math.round(v/50); else if(k === 'rho') st.rho = Math.round(20*v);
        else if(k === 'a' || k === 'c') st[k] = Math.round(2*v); else st[k] = Math.round(10*v);
        draw(root); });
      root.addEventListener('click', e => { const b = e.target.closest('[data-seg=md]'); if(!b) return;
        st.md = b.dataset.val; draw(root); });
      draw(root);
      root.redraw = () => draw(root);
    }};
  })();

  return { JC, JP, ML, JD, MD, ID, TW, CR };
})());
