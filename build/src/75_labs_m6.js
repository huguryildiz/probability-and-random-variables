/* ==========================================================================
   Module 6 laboratories.

   DP · Derived PMF — the PMF of W = g(X,Y) from a joint table whose
        marginals stay uniform while the dependence changes.
   CM · The CDF method — W = g(X) for X uniform on [a,b]: the event
        {W <= w} pulled back to the x axis, then F_W and f_W.
   MM · Maximum and minimum — F_max and F_min from the two events
        {X <= w, Y <= w} and {X > w, Y > w}, with the product formulas
        valid only for an independent pair.
   SM · Sum and convolution — f_W(w) as the area under f_X(x) f_Y(w-x),
        against its closed form; the convolution sum for two integer
        uniform variables.

   Every number is computed from the definitions when the reader moves a
   control. Each laboratory exposes `calc`, the routine its readouts use,
   so that verify/verify_labs_m6.py can sweep many states.

   Colour roles: the support takes no event colour; the set {W <= w} and
   the computed probability C.out; the level W = w, a strip or a line C.h;
   X C.in, Y C.mid; an error C.err.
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
  /* A reduced fraction as a small TeX fraction with its sign in front, or an integer. */
  const sfr = (n, d) => { if(d < 0){ n = -n; d = -d; } if(n === 0) return '0';
    const g = gcd(n, d) || 1, a = Math.abs(n)/g, b = d/g;
    return (n < 0 ? '-' : '') + (b === 1 ? String(a) : `\\tfrac{${a}}{${b}}`); };
  /* Clamp v into [lo, hi]; a value that is not a number falls to lo. */
  const clamp = (v, lo, hi) => isFinite(v) ? Math.min(hi, Math.max(lo, v)) : lo;
  /* A word set in the readout as TeX text, so no bare word reaches a number cell. */
  const W_ = s => T(`\\text{${s}}`);
  /* A coefficient times a letter, as a reader writes it: X, -X, 2X. */
  const cf = (k, v) => k === 1 ? v : k === -1 ? '-' + v : N(k) + v;
  /* a positive coefficient times a letter, the coefficient 1 left out */
  const kx = (k, v) => k === 1 ? v : N(k) + v;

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
  const dot = (F, x, y, col, r) => F.a.raw(`<circle cx="${F.sx(x).toFixed(2)}" cy="${F.sy(y).toFixed(2)}" r="${r || 5.4}" fill="${col}" stroke="${P.COL.plate}" stroke-width="1.4"/>`);
  /* one stem with a round tip at (x, p) */
  const stem = (F, x, p, col) => { F.a.raw(`<line x1="${F.sx(x).toFixed(2)}" y1="${F.sy(0).toFixed(2)}" x2="${F.sx(x).toFixed(2)}" y2="${F.sy(p).toFixed(2)}" stroke="${col}" stroke-width="2.4"/>`);
    F.a.raw(`<circle cx="${F.sx(x).toFixed(2)}" cy="${F.sy(p).toFixed(2)}" r="5.4" fill="${col}"/>`); };
  /* stems of a PMF on a shifted frame, scaled to the largest probability */
  function stems(o){
    const top = 1.25*Math.max(...o.ps), lo = o.xs[0], hi = o.xs[o.xs.length - 1];
    const F = frame({ w:o.w, h:o.h, xr:[lo - 0.7, hi + 0.7], yr:[0, top], xlabel:o.xlabel, ylabel:o.ylabel,
      xt:o.xs.length > 9 ? ticksOf(lo, hi, 6) : o.xs, yt:ticksOf(0, top, 3) });
    o.xs.forEach((x, i) => stem(F, x, o.ps[i], o.col(x)));
    return F.a.svg();
  }
  /* an upward arrowhead at (x, y): a curve cut off where it grows without bound */
  const upArrow = (F, x, y, col) => { const X = F.sx(x), Y = F.sy(y);
    F.a.raw(`<path d="M${X.toFixed(2)},${(Y - 4).toFixed(2)} L${(X - 7).toFixed(2)},${(Y + 9).toFixed(2)} L${(X + 7).toFixed(2)},${(Y + 9).toFixed(2)} Z" fill="${col}"/>`); };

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
      if(prev !== null && Math.abs(s - prev) <= 1e-13*Math.max(1, Math.abs(s))) return s;
      prev = s; }
    return prev;
  }

  /* =======================================================================
     DP · DERIVED PMF
     X, Y in {0..m}; P_{X,Y}(x,y) = (1 + t(2x-m)(2y-m)/m^2)/(m+1)^2. The
     sum of (2x-m) over x is 0, so both marginals are uniform for every t.
     Every probability is a whole number n of 1/D, D = 10 m^2 (m+1)^2, with
     n = 10 m^2 + 10t (2x-m)(2y-m). t in tenths.
     P_W(w) adds the cells with g(x,y) = w; a cell of probability 0 is not in
     S_{X,Y}, and a value that only such cells give leaves S_W.
     ======================================================================= */
  const DP = (() => {
    const GS = {
      sum:{ seg:'$X+Y$', g:(x, y) => x + y, tex:'X+Y', tx:'(x+y)' },
      dif:{ seg:'$X-Y$', g:(x, y) => x - y, tex:'X-Y', tx:'(x-y)' },
      prod:{ seg:'$XY$', g:(x, y) => x*y, tex:'XY', tx:'xy' },
      max:{ seg:'$\\max$', g:(x, y) => Math.max(x, y), tex:'\\max(X,Y)', tx:'\\max(x,y)' },
      min:{ seg:'$\\min$', g:(x, y) => Math.min(x, y), tex:'\\min(X,Y)', tx:'\\min(x,y)' },
      adif:{ seg:'$|X-Y|$', g:(x, y) => Math.abs(x - y), tex:'|X-Y|', tx:'|x-y|' }
    };
    let st = { m:2, t:5, g:'sum', w:2 };
    /* the table in numerators over D, the PMF of W and the two sums for E[W] */
    function calc(m, t, g){
      const G = GS[g].g, D = 10*m*m*(m + 1)*(m + 1), cells = [];
      for(let x=0;x<=m;x++) for(let y=0;y<=m;y++) cells.push({ x, y, n:10*m*m + t*(2*x - m)*(2*y - m), w:G(x, y) });
      const all = [...new Set(cells.map(c => c.w))].sort((p, q) => p - q);
      const pos = cells.filter(c => c.n > 0);
      const vals = all.filter(w => pos.some(c => c.w === w));
      const pw = vals.map(w => { const cs = pos.filter(c => c.w === w); return { w, cells:cs, n:cs.reduce((s, c) => s + c.n, 0) }; });
      return { D, cells, vals, pw, gone:all.filter(w => !vals.includes(w)), zero:cells.filter(c => c.n === 0),
        total:pw.reduce((s, o) => s + o.n, 0), e1:pw.reduce((s, o) => s + o.w*o.n, 0), e2:pos.reduce((s, c) => s + c.w*c.n, 0) };
    }

    function draw(root){
      st.m = clamp(st.m, 1, 4); st.t = clamp(st.t, -10, 10);
      const m = st.m, t = st.t, G = GS[st.g], r = calc(m, t, st.g), D = r.D;
      // the chosen value stays if it is still in S_W, else the nearest value takes its place
      if(!r.vals.includes(st.w)) st.w = r.vals.reduce((b, v) => Math.abs(v - st.w) < Math.abs(b - st.w) ? v : b, r.vals[0]);
      const k = r.vals.indexOf(st.w), sel = r.pw[k];
      const ph = PHONE(), gh = GH(root), C = P.COL;

      // left: the table in numerators, the cells of the chosen w lit; right: the stems of P_W
      const idx = [...Array(m + 1).keys()];
      const cell = (i, j) => r.cells[i*(m + 1) + j];
      const tb = PFIG.ptable({ xs:idx.map(String), ys:idx.map(String), cells:idx.map(i => idx.map(j => String(cell(i, j).n))),
        corner:`${D}\\,P_{X,Y}`, cw:m === 4 ? 70 : 84, hw:118,
        key:(i, j) => { const c = cell(i, j); return c.n > 0 && c.w === st.w ? 'out' : null; } });
      const sv = stems({ w:ph ? 340 : 400, h:ph ? 240 : gh(300), xs:r.vals, ps:r.pw.map(o => o.n/D),
        col:x => x === st.w ? C.out : C.in, xlabel:'w', ylabel:'P_W(w)' });
      root.querySelector('.plots').innerHTML = pair(`<div class="plot-wrap" style="align-self:center;width:100%">${tb}</div>`,
        withLegend(sv, `${L('out', `W=${st.w}`, 'lg-dot')}`, ph), ph);

      const tp = t === 0 ? '' : `${t < 0 ? '-' : '+'}${Math.abs(t) === 10 ? '' : N(Math.abs(t)/10)}${m === 1 ? '(2x-1)(2y-1)' : `\\tfrac{(2x-${m})(2y-${m})}{${m*m}}`}`;
      root.querySelector('.lab-eq').innerHTML = T(`\\begin{gathered}P_{X,Y}(x,y)=\\tfrac{1}{${(m + 1)*(m + 1)}}\\Big(1${tp}\\Big)\\\\x,y\\in\\{0,\\dots,${m}\\},\\quad W=${G.tex}\\end{gathered}`, true);
      const dl = root.querySelector('.ro');
      dl.innerHTML = M(`
        <div><dt>$P_W(${st.w})$</dt><dd class="okv">${T(fracApx(sel.n, D))}</dd></div>
        <div><dt>Cells with $W=${st.w}$</dt><dd>${T(String(sel.cells.length))}</dd></div>
        <div><dt>Values in $S_W$</dt><dd>${T(String(r.vals.length))}</dd></div>
        <div><dt>$\\sum_w P_W(w)$</dt><dd>${T(fracApx(r.total, D))}</dd></div>
        <div><dt>$E[W]$ from $P_W$</dt><dd>${T(fracApx(r.e1, D))}</dd></div>
        <div><dt>$E[W]$ from the cells</dt><dd>${T(fracApx(r.e2, D))}</dd></div>`);
      flowRO(dl, ph, 30);

      // the cells of w added term by term, three names to a line; then E[W] two ways
      const names = sel.cells.map(c => `P_{X,Y}(${c.x},${c.y})`), rows = [];
      for(let i=0;i<names.length;i+=3) rows.push(names.slice(i, i + 3).join('+'));
      const body = `P_W(${st.w})&=${rows.join('\\\\&\\quad+')}\\\\&=\\tfrac{${sel.cells.map(c => c.n).join('+')}}{${D}}=${sfr(sel.n, D)}`;
      root.querySelector('.derive:not(.under)').innerHTML = M(`
        <div class="eq"><span class="eq-label">Add the cells with $W=${st.w}$</span>${T(`\\begin{aligned}${body}\\end{aligned}`, true)}</div>`);
      const ew = M(`<div class="eq"><span class="eq-label">$E[W]$ two ways</span>${T(`\\begin{aligned}E[W]&=\\textstyle\\sum_{w}w\\,P_W(w)=${sfr(r.e1, D)}\\\\E[W]&=\\textstyle\\sum_{x}\\sum_{y}${G.tx}\\,P_{X,Y}(x,y)=${sfr(r.e2, D)}\\end{aligned}`, true)}</div>`);
      const note = r.zero.length
        ? `<div class="note warn"><span class="note-h">Cells of probability $0$</span>At $t=${N(t/10)}$, ${r.zero.length} cells have probability $0$. They are not in $S_{X,Y}$.${
            r.gone.length ? ` Only such cells give $w=${r.gone.join(',\\ ')}$, so ${r.gone.length > 1 ? 'these values leave' : 'this value leaves'} $S_W$.` : ''}</div>`
        : `<div class="note err"><span class="note-h">Common error</span>Reading $P_W(w)$ from one cell. Several cells can give the same $w$, and all of them are added.</div>`;
      root.querySelector('.under').innerHTML = ew + M(note);

      putSlider(root, 'm', m, String(m)); putSlider(root, 't', t/10);
      rangeOf(root, 'k', 0, r.vals.length - 1); putSlider(root, 'k', k, String(st.w));
      pressSeg(root, 'g', st.g);
      fitEqs(root);
    }

    return { calc:(m, t, g) => { const r = calc(m, t, g);
        return { D:r.D, pw:r.pw.map(o => [o.w, o.n]), total:r.total, e1:r.e1, e2:r.e2, gone:r.gone, zero:r.zero.length }; },
      mount(root){
      root.innerHTML = M(SHELL(RIGHT(3, `
              ${segCtrl('Function $g$', 'g', Object.keys(GS).map(k => [k, GS[k].seg]))}
              ${slider('m', 'Largest value $m$', 1, 4, 1, 2, 'largest value m of X and Y')}
              ${slider('t', 'Dependence $t$', -1, 1, 0.1, 0.5, 'dependence t')}
              ${slider('k', 'Value $w$', 0, 4, 1, 2, 'value w of W whose cells are added')}`)));
      root.addEventListener('input', e => { const k = e.target.dataset.v; if(!k) return;
        const v = parseFloat(e.target.value);
        if(k === 'm') st.m = Math.round(v); else if(k === 't') st.t = Math.round(10*v);
        else { const vals = calc(st.m, st.t, st.g).vals; st.w = vals[clamp(Math.round(v), 0, vals.length - 1)]; }
        draw(root); });
      root.addEventListener('click', e => { const b = e.target.closest('[data-seg=g]'); if(!b) return;
        st.g = b.dataset.val; draw(root); });
      draw(root);
      root.redraw = () => draw(root);
    }};
  })();

  /* =======================================================================
     CM · THE CDF METHOD
     X uniform on [a,b]. F_W(w) = P(g(X) <= w) is the length of the set
     {x in [a,b] : g(x) <= w} over b - a; f_W is its derivative, written in
     closed form for each g. At a break point F_W has a corner and f_W is not
     defined; X^2 at w = 0 with 0 in [a,b] is unbounded. 12/X with 0 in
     [a,b] is unbounded and computes nothing.
     a, b, c in halves, d in units, w in twentieths; break points are found
     on these integers, never with a tolerance.
     ======================================================================= */
  const CM = (() => {
    const GK = { lin:'$cX+d$', sq:'$X^{2}$', abs:'$|X|$', rec:'$12/X$' };
    let st = { a:-4, b:6, g:'sq', c:-4, d:1, w:45 };
    /* the model of a state: the function, the range of W, the set, F, f and the breaks */
    function model(s){
      const a = s.a/2, b = s.b/2, c = s.c/2, d = s.d, ba = b - a;
      const has0 = s.a <= 0 && s.b >= 0, valid = !(s.g === 'rec' && has0);
      const g = s.g === 'lin' ? x => c*x + d : s.g === 'sq' ? x => x*x : s.g === 'abs' ? x => Math.abs(x) : x => 12/x;
      // the range of W and its TeX
      let lo, hi, rt;
      if(s.g === 'lin'){ lo = Math.min(c*a + d, c*b + d); hi = Math.max(c*a + d, c*b + d); rt = [N(lo), N(hi)]; }
      else if(s.g === 'sq'){ lo = has0 ? 0 : Math.min(a*a, b*b); hi = Math.max(a*a, b*b); rt = [N(lo), N(hi)]; }
      else if(s.g === 'abs'){ lo = has0 ? 0 : Math.min(Math.abs(a), Math.abs(b)); hi = Math.max(Math.abs(a), Math.abs(b)); rt = [N(lo), N(hi)]; }
      else if(valid){ lo = 12/b; hi = 12/a; rt = [sfr(24, s.b), sfr(24, s.a)]; }
      // break points of F_W in twentieths
      const brk = s.g === 'lin' ? [5*s.c*s.a + 20*s.d, 5*s.c*s.b + 20*s.d]
        : s.g === 'sq' ? [5*s.a*s.a, 5*s.b*s.b, ...(has0 ? [0] : [])]
        : s.g === 'abs' ? [10*Math.abs(s.a), 10*Math.abs(s.b), ...(has0 ? [0] : [])] : [];
      const isBrk = w20 => s.g === 'rec' ? (w20*s.a === 480 || w20*s.b === 480) : brk.includes(w20);
      const brkW = s.g === 'rec' ? (valid ? [12/a, 12/b] : []) : brk.map(v => v/20);
      // the set {g(x) <= w} in [a, b] as two ends, each a value and its TeX; null when empty
      function set(w){
        const los = [{ v:a, t:N(a) }], his = [{ v:b, t:N(b) }];
        const ep = (v, t) => ({ v, t:isEx(v) ? N(v) : t });
        if(s.g === 'lin'){ const r = (w - d)/c, rT = ep(r, sfr(Math.round(20*w) - 20*d, 10*s.c));
          (c > 0 ? his : los).push(rT); }
        else if(s.g === 'sq'){ if(w < 0) return null; const r = Math.sqrt(w);
          his.push(ep(r, `\\sqrt{${N(w)}}`)); los.push(ep(-r, `-\\sqrt{${N(w)}}`)); }
        else if(s.g === 'abs'){ if(w < 0) return null; his.push(ep(w, N(w))); los.push(ep(-w, N(-w))); }
        else { if(a > 0){ if(w <= 0) return null; los.push(ep(12/w, `\\tfrac{12}{${N(w)}}`)); }
               else if(w < 0) los.push(ep(12/w, `-\\tfrac{12}{${N(-w)}}`)); }
        const l = los.reduce((p, q) => q.v > p.v + 1e-12 ? q : p), u = his.reduce((p, q) => q.v < p.v - 1e-12 ? q : p);
        return u.v < l.v - 1e-12 ? null : { l, u };
      }
      const F = w => { const S = set(w); return S ? Math.max(0, S.u.v - S.l.v)/ba : 0; };
      // the number of ends of the set that move with w, for X^2 and |X|
      const act = (w20, sq) => sq ? (s.b > 0 && w20 < 5*s.b*s.b ? 1 : 0) + (s.a < 0 && w20 < 5*s.a*s.a ? 1 : 0)
        : (s.b > 0 && w20 < 10*s.b ? 1 : 0) + (s.a < 0 && w20 < -10*s.a ? 1 : 0);
      // f_W at a level in twentieths: a value, 'undef' at a break, 'unb' where it is unbounded
      function dens(w20){
        if(!valid) return { k:'none' };
        if(s.g === 'sq' && w20 === 0 && has0) return { k:'unb' };
        if(isBrk(w20)) return { k:'undef' };
        const w = w20/20;
        if(w < lo || w > hi) return { k:'num', v:0, n:0 };
        if(s.g === 'lin') return { k:'num', v:1/(Math.abs(c)*ba) };
        if(s.g === 'sq'){ const n = act(w20, true); return { k:'num', v:n/(2*Math.sqrt(w)*ba), n }; }
        if(s.g === 'abs'){ const n = act(w20, false); return { k:'num', v:n/ba, n }; }
        return { k:'num', v:12/(w*w*ba) };
      }
      // f_W along a curve: the same formulas with float comparisons, 0 outside the range
      const fc = w => { if(!valid || w <= lo || w >= hi) return 0;
        if(s.g === 'lin') return 1/(Math.abs(c)*ba);
        if(s.g === 'sq') return ((b > 0 && w < b*b) + (a < 0 && w < a*a))/(2*Math.sqrt(w)*ba);
        if(s.g === 'abs') return ((b > 0 && w < b) + (a < 0 && w < -a))/ba;
        return 12/(w*w*ba); };
      return { a, b, c, d, ba, has0, valid, g, lo, hi, rt, brkW, isBrk, set, F, dens, fc };
    }
    /* the TeX of g with the letter v */
    const gTeX = (s, v) => s.g === 'lin' ? `${cf(s.c/2, v)}${s.d ? (s.d > 0 ? '+' : '-') + Math.abs(s.d) : ''}`
      : s.g === 'sq' ? `${v}^{2}` : s.g === 'abs' ? `|${v}|` : `12/${v}`;
    /* the slider range of w in twentieths: the range of W and 0.5 on each side */
    const wRange = Mo => Mo.valid ? [Math.floor(20*(Mo.lo - 0.5) + 1e-9), Math.ceil(20*(Mo.hi + 0.5) - 1e-9)] : [-10, 10];

    function draw(root){
      st.a = clamp(st.a, -6, 2); st.b = clamp(st.b, st.a + 1, 8); st.d = clamp(st.d, -5, 5);
      st.c = clamp(st.c, -6, 6); if(st.c === 0) st.c = 1;
      const Mo = model(st), [w0, w1] = wRange(Mo);
      st.w = clamp(st.w, w0, w1);
      const w = st.w/20, a = Mo.a, b = Mo.b, ph = PHONE(), gh = GH(root), C = P.COL;
      const gx = gTeX(st, 'X');

      if(!Mo.valid){
        // no derived model: the density of X with the point x = 0 marked
        const top = 1.4/Mo.ba, Fr = frame({ w:ph ? 340 : 680, h:ph ? 240 : gh(300), xr:[a - 0.5, b + 0.5], yr:[0, top],
          xlabel:'x', ylabel:'f_X(x)', xt:ticksOf(a - 0.5, b + 0.5, 5), yt:ticksOf(0, top, 3) });
        trace(Fr, x => x >= a && x <= b ? 1/Mo.ba : 0, [a, b], { color:C.in });
        drop(Fr, 0, 0, top*0.92, C.err);
        root.querySelector('.plots').innerHTML = withLegend(Fr.a.svg(), `${L('in', 'f_X(x)')}${L('err', 'x=0', 'lg-dash')}`, ph);
        root.querySelector('.lab-eq').innerHTML = T(`X\\ \\text{uniform on }[${N(a)},${N(b)}],\\quad W=${gx}`, true);
        const dl = root.querySelector('.ro');
        dl.innerHTML = M(`
          <div><dt>Range of $W$</dt><dd class="warnv">${W_('unbounded')}</dd></div>
          <div><dt>$F_W(w)$</dt><dd>${W_('not computed')}</dd></div>
          <div><dt>$f_W(w)$</dt><dd>${W_('not computed')}</dd></div>`);
        flowRO(dl, ph, 30);
        root.querySelector('.derive:not(.under)').innerHTML = '';
        root.querySelector('.under').innerHTML = M(`<div class="note err"><span class="note-h">$W$ is unbounded</span>The interval $[${N(a)},${N(b)}]$ contains $x=0$, where $12/x$ grows without bound. Move $a$ above $0$ or $b$ below $0$.</div>`);
      } else {
        const S = Mo.set(w), Fv = Mo.F(w), D = Mo.dens(st.w);
        // top: g against x, the level W = w and the set {g(x) <= w} on the x axis
        const yr = [Math.min(0, w0/20), Math.max(0, w1/20)], ys = yr[1] - yr[0];
        const pb = PFIG.pullback({ g:Mo.g, xr:[a, b], yr:[yr[0] - 0.04*ys, yr[1] + 0.04*ys], w,
          sets:S && S.u.v > S.l.v ? [{ a:S.l.v, b:S.u.v, key:'out' }] : [], brk:st.g === 'abs' ? [0] : [],
          xticks:ticksOf(a, b, 5), yticks:ticksOf(yr[0], yr[1], 4), xlabel:'x', ylabel:gTeX(st, 'x'),
          w2:ph ? 340 : 680, h:ph ? 250 : gh(170) });
        // bottom: F_W and f_W against w, each with a marker at w
        const xr = [w0/20, w1/20], xt = ticksOf(xr[0], xr[1], 5);
        const FF = frame({ w:ph ? 340 : 330, h:ph ? 200 : gh(130), xr, yr:[0, 1.15], xlabel:'w', ylabel:'F_W(w)', xt, yt:[0, 0.5, 1] });
        trace(FF, Mo.F, Mo.brkW, { color:C.out });
        drop(FF, w, 0, Fv, C.h); dot(FF, w, Fv, C.out);
        const unb = st.g === 'sq' && Mo.has0;
        const smp = samples(xr[0], xr[1], Mo.brkW, 80).filter(v => !unb || v >= Mo.lo + 0.05*(Mo.hi - Mo.lo));
        const top = 1.25*Math.max(1e-9, ...smp.map(Mo.fc));
        const Ff = frame({ w:ph ? 340 : 330, h:ph ? 200 : gh(130), xr, yr:[0, top], xlabel:'w', ylabel:'f_W(w)', xt, yt:ticksOf(0, top, 3) });
        trace(Ff, v => Math.min(Mo.fc(v), top), Mo.brkW, { color:C.out });
        if(unb) upArrow(Ff, Mo.lo, top, C.out);
        if(D.k === 'num'){ drop(Ff, w, 0, Math.min(D.v, top), C.h); dot(Ff, w, Math.min(D.v, top), C.out); }
        else drop(Ff, w, 0, top*0.9, C.h);
        root.querySelector('.plots').innerHTML = withLegend(pb, `${L('in', `g(x)=${gTeX(st, 'x')}`)}${L('h', 'W=w', 'lg-dash')}${L('out', '\\{g(x)\\le w\\}')}`, ph)
          + pair(`<div class="plot-wrap">${FF.a.svg()}</div>`, `<div class="plot-wrap">${Ff.a.svg()}</div>`, ph);

        root.querySelector('.lab-eq').innerHTML = T(`\\begin{gathered}X\\ \\text{uniform on }[${N(a)},${N(b)}],\\quad W=${gx}\\\\\\text{range of }W:\\ [${Mo.rt[0]},\\ ${Mo.rt[1]}]\\end{gathered}`, true);
        const setT = !S ? '\\varnothing' : S.u.v - S.l.v < 1e-12 ? `\\{${S.l.t}\\}` : `[${S.l.t},\\ ${S.u.t}]`;
        const fT = D.k === 'unb' ? W_('unbounded') : D.k === 'undef' ? W_('not defined here') : T(N(D.v));
        const dl = root.querySelector('.ro');
        dl.innerHTML = M(`
          <div><dt>Set $\\{g(x)\\le w\\}$</dt><dd>${T(setT)}</dd></div>
          <div><dt>$F_W(${N(w)})$</dt><dd class="okv">${T(pTeX(Fv))}</dd></div>
          <div><dt>$f_W(${N(w)})$</dt><dd class="okv">${fT}</dd></div>`);
        flowRO(dl, ph, 30);

        // step 1: the event about W as an event about X; step 2: the derivative
        const len = S ? Math.max(0, S.u.v - S.l.v) : 0;
        const lT = S ? (S.l.v < 0 ? `(${S.l.t})` : S.l.t) : '';
        const s1 = !S ? `F_W(${N(w)})&=P(${gx}\\le ${N(w)})=P(\\varnothing)=0`
          : `F_W(${N(w)})&=P(${gx}\\le ${N(w)})=P(${S.l.t}\\le X\\le ${S.u.t})\\\\&=\\frac{${S.u.t}-${lT}}{${N(Mo.ba)}}${eqv(Fv)}`;
        const ba = N(Mo.ba), wN = N(w);
        let s2;
        if(D.k === 'unb') s2 = `f_W(w)&=\\frac{${Mo.has0 && st.a < 0 && st.b > 0 ? 2 : 1}}{2\\sqrt{w}\\,(${ba})}\\to\\infty\\ \\text{as }w\\to0`;
        else if(D.k === 'undef') s2 = `f_W(${wN})&\\ \\text{is not defined: }F_W\\text{ has a corner here}`;
        else if(D.v === 0) s2 = `f_W(${wN})&=0\\quad(${wN}\\text{ is outside the range of }W)`;
        else if(st.g === 'lin') s2 = `f_W(${wN})&=\\frac{1}{|c|\\,(b-a)}=\\frac{1}{${N(Math.abs(Mo.c))}\\times${ba}}${eqv(D.v)}`;
        else if(st.g === 'sq') s2 = `f_W(${wN})&=\\frac{${D.n}}{2\\sqrt{${wN}}\\,(${ba})}${eqv(D.v)}`;
        else if(st.g === 'abs') s2 = `f_W(${wN})&=\\frac{${D.n}}{${ba}}${eqv(D.v)}`;
        else s2 = `f_W(${wN})&=\\frac{12}{${par(w)}^{2}\\,(${ba})}${eqv(D.v)}`;
        const step1 = `<div class="eq"><span class="eq-label">Step 1 · the event about $X$</span>${T(`\\begin{aligned}${s1}\\end{aligned}`, true)}</div>`;
        const step2 = `<div class="eq"><span class="eq-label">Step 2 · the derivative</span>${T(`\\begin{aligned}${s2}\\end{aligned}`, true)}</div>`;
        // the trap of this g
        const err = st.g === 'lin' ? (st.c < 0
            ? 'Using $F_W(w)=F_X\\big(\\tfrac{w-d}{c}\\big)$ for $c<0$. Dividing by $c<0$ turns the inequality round, so $F_W(w)=1-F_X\\big(\\tfrac{w-d}{c}\\big)$.'
            : 'Leaving out the factor $\\tfrac{1}{c}$ in $f_W$. Then the area under $f_W$ is $c$, not $1$.')
          : st.g === 'sq' ? 'Using $F_W(w)=F_X(\\sqrt{w})$. That loses the negative half, $-\\sqrt{w}\\le X<0$.'
          : st.g === 'abs' ? 'Using $F_W(w)=F_X(w)$. The event $|X|\\le w$ is $-w\\le X\\le w$.'
          : 'Not turning the inequality round. For $x>0$, $12/x\\le w$ gives $x\\ge 12/w$.';
        // step 1 sits with the controls; step 2, the common error and a break-point note under the figures
        root.querySelector('.derive:not(.under)').innerHTML = M(step1);
        root.querySelector('.under').innerHTML = M(`${step2}<div class="note err"><span class="note-h">Common error</span>${err}</div>`);
      }

      showCtrl(root, 'c', st.g === 'lin'); showCtrl(root, 'd', st.g === 'lin');
      rangeOf(root, 'b', (st.a + 1)/2, 4); rangeOf(root, 'w', w0/20, w1/20);
      putSlider(root, 'a', st.a/2); putSlider(root, 'b', st.b/2); putSlider(root, 'c', st.c/2); putSlider(root, 'd', st.d, String(st.d));
      putSlider(root, 'w', st.w/20);
      pressSeg(root, 'g', st.g);
      fitEqs(root);
    }

    return { calc:s => { const Mo = model(s); if(!Mo.valid) return { valid:false };
        const S = Mo.set(s.w/20), D = Mo.dens(s.w);
        return { valid:true, lo:Mo.lo, hi:Mo.hi, set:S ? [S.l.v, S.u.v] : null, F:Mo.F(s.w/20), k:D.k, f:D.v }; },
      mount(root){
      root.innerHTML = M(SHELL(RIGHT(4, `
              ${segCtrl('Function $g$', 'g', Object.keys(GK).map(k => [k, GK[k]]))}
              ${slider('a', 'Left end $a$', -3, 1, 0.5, -2, 'left end a of X')}
              ${slider('b', 'Right end $b$', -2.5, 4, 0.5, 3, 'right end b of X')}
              ${slider('c', 'Scale $c$', -3, 3, 0.5, -2, 'scale c', 'c')}
              ${slider('d', 'Shift $d$', -5, 5, 1, 1, 'shift d', 'd')}
              ${slider('w', 'Level $w$', -0.5, 9.5, 0.05, 2.25, 'level w', null, sp('1/-1'))}`)));
      root.addEventListener('input', e => { const k = e.target.dataset.v; if(!k) return;
        const v = parseFloat(e.target.value);
        if(k === 'a'){ st.a = Math.round(2*v); if(st.b < st.a + 1) st.b = st.a + 1; }
        else if(k === 'b') st.b = Math.round(2*v);
        // c = 0 is a constant, so the slider steps across it
        else if(k === 'c'){ const n = Math.round(2*v); st.c = n !== 0 ? n : (st.c > 0 ? -1 : 1); }
        else if(k === 'd') st.d = Math.round(v);
        else st.w = Math.round(20*v);
        draw(root); });
      root.addEventListener('click', e => { const b = e.target.closest('[data-seg=g]'); if(!b) return;
        st.g = b.dataset.val; draw(root); });
      draw(root);
      root.redraw = () => draw(root);
    }};
  })();

  /* =======================================================================
     MM · MAXIMUM AND MINIMUM
     {max <= w} = {X <= w} and {Y <= w}, so F_max(w) = P(X <= w, Y <= w);
     {min > w} = {X > w} and {Y > w}, so F_min(w) = 1 - P(X > w, Y > w).
     Three models: independent uniforms (0,p), (0,q); independent
     exponentials of rates lambda, mu; the slot model f = 1/2 on
     0 <= y <= x <= 2, where max = X and min = Y. The product formulas
     F_X F_Y and 1 - (1 - F_X)(1 - F_Y) hold only for the independent pairs.
     p, q in halves, rates in quarters, w in twentieths.
     ======================================================================= */
  const MM = (() => {
    let st = { md:'uni', p:4, q:6, l:4, mu:2, w:20 };
    /* the largest w drawn: the larger support end, or six times the larger mean */
    const wEnd = s => s.md === 'uni' ? Math.max(s.p, s.q)/2 : s.md === 'exp' ? 6*Math.max(4/s.l, 4/s.mu) : 2;
    /* every value at w: the two CDFs from their events, the product formulas, the means */
    function calc(s, w){
      let FX, FY, Fmax, Pmin, Emax, Emin, EX, EY;
      if(s.md === 'uni'){ const p = s.p/2, q = s.q/2, lo = Math.min(p, q), hi = Math.max(p, q);
        FX = clamp(w/p, 0, 1); FY = clamp(w/q, 0, 1);
        // area of the corner square inside the rectangle, and of the square beyond (w, w)
        Fmax = Math.min(w, p)*Math.min(w, q)/(p*q); Pmin = Math.max(0, p - w)*Math.max(0, q - w)/(p*q);
        Emin = lo/2 - lo*lo/(6*hi); Emax = hi/2 + lo*lo/(6*hi); EX = p/2; EY = q/2; }
      else if(s.md === 'exp'){ const l = s.l/4, m = s.mu/4;
        FX = -Math.expm1(-l*w); FY = -Math.expm1(-m*w);
        Fmax = FX*FY; Pmin = Math.exp(-(l + m)*w);
        Emin = 1/(l + m); Emax = 1/l + 1/m - 1/(l + m); EX = 1/l; EY = 1/m; }
      else { const v = clamp(w, 0, 2);
        FX = v*v/4; FY = v - v*v/4;
        // y <= x everywhere, so max = X and min = Y
        Fmax = v*v/4; Pmin = (2 - v)*(2 - v)/4;
        Emax = 4/3; Emin = 2/3; EX = 4/3; EY = 2/3; }
      const Fmin = s.md === 'exp' ? -Math.expm1(-(s.l + s.mu)/4*w) : 1 - Pmin;
      return { FX, FY, Fmax, Fmin, Pmin, prod:FX*FY, prodMin:1 - (1 - FX)*(1 - FY), Emax, Emin, EX, EY };
    }

    function draw(root){
      st.p = clamp(st.p, 2, 8); st.q = clamp(st.q, 2, 8); st.l = clamp(st.l, 1, 12); st.mu = clamp(st.mu, 1, 12);
      const E = wEnd(st), wTop = Math.floor(20*E + 1e-9);
      st.w = clamp(st.w, 0, wTop);
      const w = st.w/20, r = calc(st, w), dep = st.md === 'slot', ph = PHONE(), gh = GH(root), C = P.COL;

      // left: the support with {max <= w} and {min > w}; right: both CDFs against w
      let parts, xr, yr, tk;
      if(st.md === 'uni'){ const p = st.p/2, q = st.q/2;
        parts = [{ x:[0, p], lo:0, hi:q }];
        if(w > 0) parts.push({ x:[0, Math.min(w, p)], lo:0, hi:Math.min(w, q), key:'out' });
        if(w < Math.min(p, q)) parts.push({ x:[w, p], lo:w, hi:q, key:'h' });
        xr = [-0.3, Math.max(p, q) + 0.4]; yr = xr; tk = ticksOf(0, Math.max(p, q), 4).filter(v => v > 0); }
      else if(st.md === 'exp'){
        parts = [{ x:[0, E], lo:0, hi:E }];
        if(w > 0) parts.push({ x:[0, w], lo:0, hi:w, key:'out' });
        if(w < E) parts.push({ x:[w, E], lo:w, hi:E, key:'h' });
        xr = [-0.08*E, 1.08*E]; yr = xr; tk = ticksOf(0, E, 4).filter(v => v > 0); }
      else {
        parts = [{ x:[0, 2], lo:0, hi:x => x }];
        if(w > 0) parts.push({ x:[0, w], lo:0, hi:x => x, key:'out' });
        if(w < 2) parts.push({ x:[w, 2], lo:w, hi:x => Math.max(w, x), key:'h' });
        xr = [-0.3, 2.4]; yr = xr; tk = [1, 2]; }
      const lines = [{ pts:[[w, 0], [w, yr[1]]], key:'h', dash:'6 5', width:1.4 }, { pts:[[0, w], [xr[1], w]], key:'h', dash:'6 5', width:1.4 }];
      const rg = PFIG.region({ w:ph ? 340 : 330, h:ph ? 300 : gh(290), xr, yr, xticks:tk, yticks:tk, equal:true, parts, lines });
      const Fr = frame({ w:ph ? 340 : 330, h:ph ? 240 : gh(290), xr:[0, E], yr:[0, 1.15], xlabel:'w', ylabel:'\\text{CDF}',
        xt:ticksOf(0, E, 4), yt:[0, 0.5, 1] });
      const bk = st.md === 'uni' ? [st.p/2, st.q/2] : [];
      if(dep) trace(Fr, v => calc(st, v).prod, [], { color:C.err, dash:'7 5' });
      trace(Fr, v => calc(st, v).Fmax, bk, { color:C.out });
      trace(Fr, v => calc(st, v).Fmin, bk, { color:C.h, dash:'8 6' });
      drop(Fr, w, 0, Math.max(r.Fmax, r.Fmin), C.muted);
      dot(Fr, w, r.Fmax, C.out); dot(Fr, w, r.Fmin, C.h);
      root.querySelector('.plots').innerHTML = pair(under(rg, `${L('out', '\\{\\max\\le w\\}')}${L('h', '\\{\\min>w\\}')}`),
        under(Fr.a.svg(), `${L('out', 'F_{\\max}(w)')}${L('h', 'F_{\\min}(w)', 'lg-dash')}${dep ? L('err', 'F_X(w)F_Y(w)', 'lg-dash') : ''}`), ph);

      root.querySelector('.lab-eq').innerHTML = T(st.md === 'uni'
        ? `X\\ \\text{uniform }(0,${N(st.p/2)}),\\ Y\\ \\text{uniform }(0,${N(st.q/2)}),\\ \\text{independent}`
        : st.md === 'exp' ? `\\begin{gathered}X,\\,Y\\ \\text{exponential, rates }\\lambda=${N(st.l/4)},\\ \\mu=${N(st.mu/4)}\\\\\\text{independent}\\end{gathered}`
        : 'f_{X,Y}=\\tfrac12,\\ 0\\le y\\le x\\le2', true);
      const ok = dep ? `<dd class="warnv">${T('\\text{not valid: }X\\text{ and }Y\\text{ are dependent}')}</dd>` : `<dd class="okv">${W_('valid')}</dd>`;
      const dl = root.querySelector('.ro');
      dl.innerHTML = M(`
        <div><dt>$F_{\\max}(${N(w)})$</dt><dd class="okv">${T(pTeX(r.Fmax))}</dd></div>
        <div><dt>$F_{\\min}(${N(w)})$</dt><dd class="okv">${T(pTeX(r.Fmin))}</dd></div>
        <div><dt>$P(\\min>${N(w)})$</dt><dd>${T(pTeX(r.Pmin))}</dd></div>
        <div><dt>$F_X F_Y$</dt><dd>${T(pTeX(r.prod))}</dd></div>
        <div><dt>$1-(1-F_X)(1-F_Y)$</dt><dd>${T(pTeX(r.prodMin))}</dd></div>
        <div><dt>Product formulas</dt>${ok}</div>`);
      flowRO(dl, ph, 30);

      // the two events at w, then the means
      const wN = N(w);
      const ev = dep
        ? `F_{\\max}(${wN})&=P(X\\le ${wN},\\ Y\\le ${wN})=P(X\\le ${wN})\\\\&=\\tfrac{${par(w)}^{2}}{4}${eqv(r.Fmax)}\\\\F_{\\min}(${wN})&=1-P(X>${wN},\\ Y>${wN})=1-P(Y>${wN})\\\\&=1-\\tfrac{(2-${wN})^{2}}{4}${eqv(r.Fmin)}`
        : `F_{\\max}(${wN})&=P(X\\le ${wN})\\,P(Y\\le ${wN})\\\\&=(${N(r.FX)})(${N(r.FY)})${eqv(r.Fmax)}\\\\F_{\\min}(${wN})&=1-P(X>${wN})\\,P(Y>${wN})\\\\&=1-(${N(1 - r.FX)})(${N(1 - r.FY)})${eqv(r.Fmin)}`;
      root.querySelector('.derive:not(.under)').innerHTML = M(`
        <div class="eq"><span class="eq-label">The two events at $w=${wN}$</span>${T(`\\begin{aligned}${ev}\\end{aligned}`, true)}</div>`);
      // the means: max + min = X + Y for every outcome, so the means add the same way
      const means = `<div class="eq"><span class="eq-label">The means</span>${T(`\\begin{aligned}E[\\max]&${eqv(r.Emax)},\\quad E[\\min]${eqv(r.Emin)}\\\\E[\\max]+E[\\min]&${eqv(r.Emax + r.Emin)}=E[X]+E[Y]\\end{aligned}`, true)}</div>`;
      const note = dep
        ? `<div class="note err"><span class="note-h">Common error</span>Using $F_XF_Y$ for a dependent pair. Here $F_{\\max}(${wN})=${pTeX(r.Fmax)}$, but $F_X(${wN})F_Y(${wN})=${pTeX(r.prod)}$.</div>`
        : `<div class="note ok"><span class="note-h">Product formulas</span>$X$ and $Y$ are independent, so $P(X\\le w,\\,Y\\le w)=F_X(w)F_Y(w)$ and $P(X>w,\\,Y>w)=(1-F_X(w))(1-F_Y(w))$.</div>`;
      const tail = st.md === 'exp' ? `<div class="note def"><span class="note-h">Tail not drawn</span>The axis ends at $w=${N(E)}$, six times the larger mean. Beyond it $P(\\max>${N(E)})=${pTeX(1 - calc(st, E).Fmax)}$ is not drawn.</div>` : '';
      root.querySelector('.under').innerHTML = M(means + note + tail);

      showCtrl(root, 'p', st.md === 'uni'); showCtrl(root, 'q', st.md === 'uni');
      showCtrl(root, 'l', st.md === 'exp'); showCtrl(root, 'mu', st.md === 'exp');
      rangeOf(root, 'w', 0, wTop/20);
      putSlider(root, 'p', st.p/2); putSlider(root, 'q', st.q/2); putSlider(root, 'l', st.l/4); putSlider(root, 'mu', st.mu/4);
      putSlider(root, 'w', w);
      pressSeg(root, 'md', st.md);
      fitEqs(root);
    }

    return { calc:(s, w20) => calc(s, w20/20), end:s => wEnd(s), mount(root){
      root.innerHTML = M(SHELL(RIGHT(2, `
              ${segCtrl('Model', 'md', [['uni','uniform pair'], ['exp','exponential pair'], ['slot','slot model']])}
              ${slider('p', 'End $p$ of $X$', 1, 4, 0.5, 2, 'support end p of X', 'p')}
              ${slider('q', 'End $q$ of $Y$', 1, 4, 0.5, 3, 'support end q of Y', 'q')}
              ${slider('l', 'Rate $\\lambda$ of $X$', 0.25, 3, 0.25, 1, 'rate lambda of X', 'l')}
              ${slider('mu', 'Rate $\\mu$ of $Y$', 0.25, 3, 0.25, 0.5, 'rate mu of Y', 'mu')}
              ${slider('w', 'Level $w$', 0, 3, 0.05, 1, 'level w', null, sp('1/-1'))}`)));
      root.addEventListener('input', e => { const k = e.target.dataset.v; if(!k) return;
        const v = parseFloat(e.target.value);
        if(k === 'p' || k === 'q') st[k] = Math.round(2*v); else if(k === 'l' || k === 'mu') st[k] = Math.round(4*v);
        else st.w = Math.round(20*v);
        draw(root); });
      root.addEventListener('click', e => { const b = e.target.closest('[data-seg=md]'); if(!b) return;
        st.md = b.dataset.val; draw(root); });
      draw(root);
      root.redraw = () => draw(root);
    }};
  })();

  /* =======================================================================
     SM · SUM AND CONVOLUTION
     Mode one: X and Y independent, each uniform (0,p) or exponential of
     rate lambda. f_W(w) is the area under the product f_X(x) f_Y(w-x), here
     by Gauss–Legendre over the overlap of the two supports, and its closed
     form beside it. For lambda = mu the exponential formula divides by 0 and
     the integral gives lambda^2 w e^{-lambda w}.
     Mode two: X uniform on 1..n, Y uniform on 1..m; the convolution sum has
     a term with mass for each k with 1 <= k <= n and 1 <= w-k <= m.
     p, q in halves, rates in quarters, w in twentieths.
     ======================================================================= */
  const SM = (() => {
    let st = { md:'conv', fx:'u', fy:'u', p:4, q:2, l:4, mu:8, w:30, n:4, m:3, k:5 };
    /* the support end drawn for one variable: p, or six means */
    const end = (f, p2, r4) => f === 'u' ? p2/2 : 6*4/r4;
    /* the density of one variable */
    const dens = (f, p2, r4) => f === 'u' ? (x => x >= 0 && x <= p2/2 ? 2/p2 : 0) : (x => x >= 0 ? r4/4*Math.exp(-r4/4*x) : 0);
    /* the area under the product, the closed form, the overlap, the moments */
    function calc(s, w){
      const fX = dens(s.fx, s.p, s.l), fY = dens(s.fy, s.q, s.mu);
      const p = s.p/2, q = s.q/2, l = s.l/4, m = s.mu/4;
      // the overlap of [0, p] (or [0, inf)) with [w - q, w] (or (-inf, w])
      const lo = s.fy === 'u' ? Math.max(0, w - q) : 0, hi = s.fx === 'u' ? Math.min(p, w) : w;
      const area = hi > lo ? integ(x => fX(x)*fY(w - x), lo, hi) : 0;
      let closed;
      if(w <= 0) closed = 0;
      else if(s.fx === 'u' && s.fy === 'u') closed = Math.max(0, Math.min(p, w) - Math.max(0, w - q))/(p*q);
      else if(s.fx === 'u'){ const t = Math.min(p, w); closed = Math.exp(-m*(w - t))*(-Math.expm1(-m*t))/p; }
      else if(s.fy === 'u'){ const t = Math.min(q, w); closed = Math.exp(-l*(w - t))*(-Math.expm1(-l*t))/q; }
      else if(s.l === s.mu) closed = l*l*w*Math.exp(-l*w);
      else closed = l*m/(m - l)*(Math.exp(-l*w) - Math.exp(-m*w));
      const EX = s.fx === 'u' ? p/2 : 1/l, EY = s.fy === 'u' ? q/2 : 1/m;
      const VX = s.fx === 'u' ? p*p/12 : 1/(l*l), VY = s.fy === 'u' ? q*q/12 : 1/(m*m);
      return { area, closed, ov:hi > lo ? [lo, hi] : null, EX, EY, VX, VY };
    }
    /* TeX of one density, of x or of w - x */
    const dTeX = (f, p2, r4, arg) => f === 'u' ? sfr(2, p2) : `${r4 === 4 ? '' : N(r4/4)}e^{-${kx(r4/4, arg === 'x' ? 'x' : `(${arg})`)}}`;
    const famTeX = (f, p2, r4) => f === 'u' ? `\\text{uniform }(0,${N(p2/2)})` : `\\text{exponential, rate }${N(r4/4)}`;

    function drawConv(root){
      const ph = PHONE(), gh = GH(root), C = P.COL;
      const eX = end(st.fx, st.p, st.l), eY = end(st.fy, st.q, st.mu), wTop = Math.floor(20*(eX + eY) + 1e-9);
      st.w = clamp(st.w, 0, wTop);
      const w = st.w/20, r = calc(st, w), fX = dens(st.fx, st.p, st.l), fY = dens(st.fy, st.q, st.mu);
      const pkX = st.fx === 'u' ? 2/st.p : st.l/4, pkY = st.fy === 'u' ? 2/st.q : st.mu/4;
      // top: f_X, the flipped and slid f_Y and their product with the area under it
      const xr = [-eY, eX + eY], ytop = 1.18*Math.max(pkX, pkY);
      const ov = PFIG.overlap({ fx:fX, fy:fY, w, brkx:st.fx === 'u' ? [0, st.p/2] : [0], brky:st.fy === 'u' ? [0, st.q/2] : [0],
        ov:r.ov, xr, yr:[0, ytop], xticks:ticksOf(xr[0], xr[1], 6), yticks:ticksOf(0, ytop, 3), xlabel:'x', ylabel:'\\text{density}',
        w2:ph ? 340 : 680, h:ph ? 240 : gh(150) });
      // bottom: f_W against w with a marker
      const fw = v => calc(st, v).closed, wmax = (eX + eY);
      const bk = [st.fx === 'u' ? st.p/2 : null, st.fy === 'u' ? st.q/2 : null, st.fx === 'u' && st.fy === 'u' ? (st.p + st.q)/2 : null].filter(v => v !== null);
      const top = 1.25*Math.max(1e-9, ...samples(0, wmax, bk, 80).map(fw));
      const Fr = frame({ w:ph ? 340 : 680, h:ph ? 200 : gh(105), xr:[0, wmax], yr:[0, top], xlabel:'w', ylabel:'f_W(w)',
        xt:ticksOf(0, wmax, 6), yt:ticksOf(0, top, 3) });
      trace(Fr, fw, bk, { color:C.out });
      drop(Fr, w, 0, r.closed, C.h); dot(Fr, w, r.closed, C.out);
      root.querySelector('.plots').innerHTML = under(ov, `${L('in', 'f_X(x)')}${L('out', `f_Y(${N(w)}-x)`, 'lg-dash')}${L('h', 'f_X(x)f_Y(w-x)')}`)
        + `<div class="plot-wrap">${Fr.a.svg()}</div>`;

      root.querySelector('.lab-eq').innerHTML = T(`\\begin{gathered}X\\ ${famTeX(st.fx, st.p, st.l)},\\ Y\\ ${famTeX(st.fy, st.q, st.mu)}\\\\\\text{independent},\\quad f_W(w)=\\textstyle\\int f_X(x)f_Y(w-x)\\,dx\\end{gathered}`, true);
      const dl = root.querySelector('.ro');
      dl.innerHTML = M(`
        <div><dt>Area under the product</dt><dd class="okv">${T(N(r.area))}</dd></div>
        <div><dt>$f_W(${N(w)})$, closed form</dt><dd class="okv">${T(N(r.closed))}</dd></div>
        <div><dt>$E[X]+E[Y]$</dt><dd>${T(N(r.EX + r.EY))}</dd></div>
        <div><dt>$\\operatorname{Var}[X]+\\operatorname{Var}[Y]$</dt><dd>${T(N(r.VX + r.VY))}</dd></div>`);
      flowRO(dl, ph, 22);

      // the integral with its limits, the closed form; the sum of the means and the variances
      const wN = N(w), p = st.p/2, q = st.q/2, l = st.l/4, m = st.mu/4;
      const ig = r.ov ? `\\int_{${N(r.ov[0])}}^{${N(r.ov[1])}}${dTeX(st.fx, st.p, st.l, 'x')}\\cdot ${dTeX(st.fy, st.q, st.mu, `${wN}-x`)}\\,dx${eqv(r.area)}`
        : '0\\quad(\\text{the supports do not overlap})';
      let cl;
      if(st.fx === 'u' && st.fy === 'u') cl = `\\frac{\\min(${N(p)},w)-\\max(0,w-${N(q)})}{${N(p*q)}}`;
      else if(st.fx === 'u') cl = `\\tfrac{1}{${N(p)}}\\big(e^{-${kx(m, `(w-\\min(${N(p)},w))`)}}-e^{-${kx(m, 'w')}}\\big)`;
      else if(st.fy === 'u') cl = `\\tfrac{1}{${N(q)}}\\big(e^{-${kx(l, `(w-\\min(${N(q)},w))`)}}-e^{-${kx(l, 'w')}}\\big)`;
      else if(st.l === st.mu) cl = `\\lambda^{2}we^{-\\lambda w}=${l === 1 ? '' : N(l*l) + '\\,'}we^{-${kx(l, 'w')}}`;
      else cl = `\\frac{\\lambda\\mu}{\\mu-\\lambda}\\big(e^{-\\lambda w}-e^{-\\mu w}\\big)=${N(l*m/(m - l))}\\big(e^{-${kx(l, 'w')}}-e^{-${kx(m, 'w')}}\\big)`;
      const area = M(`
        <div class="eq"><span class="eq-label">The area under the product</span>${T(`f_W(${wN})=${ig}`, true)}</div>`);
      const closed = M(`<div class="eq"><span class="eq-label">The closed form</span>${T(`f_W(w)=${cl}`, true)}</div>`);
      const eq = st.fx === 'e' && st.fy === 'e' && st.l === st.mu
        ? `<div class="note def"><span class="note-h">Equal rates</span>With $\\lambda=\\mu$ the general formula divides by $0$. The integral gives $\\lambda^{2}we^{-\\lambda w}$.</div>`
        : st.fx === 'e' || st.fy === 'e' ? `<div class="note def"><span class="note-h">Tail not drawn</span>An exponential range is drawn to six means, so the axis ends at $w=${N(wmax)}$.</div>` : '';
      // the integral sits with the controls; the closed form and the notes under the figures
      root.querySelector('.derive:not(.under)').innerHTML = area;
      root.querySelector('.under').innerHTML = closed + M(`<div class="note err"><span class="note-h">Common error</span>Reading $f_W(w)$ as the area where the two curves overlap. It is the area under their product.</div>${eq}`);
      rangeOf(root, 'w', 0, wTop/20); putSlider(root, 'w', w);
    }

    function drawPmf(root){
      const ph = PHONE(), gh = GH(root), C = P.COL, n = st.n, m = st.m;
      st.k = clamp(st.k, 2, n + m);
      const w = st.k, k0 = Math.max(1, w - m), k1 = Math.min(n, w - 1), cnt = Math.max(0, k1 - k0 + 1);
      // top: P_X(k) and P_Y(w-k) on the k axis, the terms with mass marked
      const klo = 2 - m, khi = n + m - 1, top = 1.3*Math.max(1/n, 1/m);
      const Fk = frame({ w:ph ? 340 : 680, h:ph ? 220 : gh(230), xr:[klo - 0.8, khi + 0.8], yr:[0, top], xlabel:'k', ylabel:'\\text{PMF}',
        xt:khi - klo > 9 ? ticksOf(klo, khi, 7) : [...Array(khi - klo + 1).keys()].map(i => klo + i), yt:ticksOf(0, top, 3) });
      for(let k=1;k<=n;k++) stem(Fk, k - 0.12, 1/n, C.in);
      for(let j=1;j<=m;j++) stem(Fk, w - j + 0.12, 1/m, C.out);
      for(let k=k0;k<=k1;k++) Fk.a.raw(`<line x1="${Fk.sx(k - 0.3).toFixed(2)}" y1="${Fk.sy(0).toFixed(2)}" x2="${Fk.sx(k + 0.3).toFixed(2)}" y2="${Fk.sy(0).toFixed(2)}" stroke="${C.h}" stroke-width="6" stroke-linecap="round"/>`);
      // bottom: the stems of P_W with the chosen w lit
      const ws = [...Array(n + m - 1).keys()].map(i => i + 2), pw = ws.map(v => (Math.min(n, v - 1) - Math.max(1, v - m) + 1)/(n*m));
      const sv = stems({ w:ph ? 340 : 680, h:ph ? 220 : gh(200), xs:ws, ps:pw, col:v => v === w ? C.out : C.in, xlabel:'w', ylabel:'P_W(w)' });
      root.querySelector('.plots').innerHTML = withLegend(Fk.a.svg(), `${L('in', 'P_X(k)')}${L('out', `P_Y(${w}-k)`, 'lg-dot')}${L('h', '\\text{terms with mass}')}`, ph)
        + withLegend(sv, `${L('out', `W=${w}`, 'lg-dot')}`, ph);

      root.querySelector('.lab-eq').innerHTML = T(`X\\ \\text{uniform on }\\{1,\\dots,${n}\\},\\ Y\\ \\text{uniform on }\\{1,\\dots,${m}\\},\\ \\text{independent}`, true);
      const dl = root.querySelector('.ro');
      dl.innerHTML = M(`
        <div><dt>$P_W(${w})$</dt><dd class="okv">${T(fracApx(cnt, n*m))}</dd></div>
        <div><dt>Terms with mass</dt><dd>${T(String(cnt))}</dd></div>
        <div><dt>$E[W]=E[X]+E[Y]$</dt><dd>${T(fracApx(n + m + 2, 2))}</dd></div>
        <div><dt>$\\operatorname{Var}[W]=\\operatorname{Var}[X]+\\operatorname{Var}[Y]$</dt><dd>${T(fracApx(n*n + m*m - 2, 12))}</dd></div>`);
      flowRO(dl, ph, 40);

      const ks = k0 === k1 ? `k=${k0}` : `k=${k0},\\dots,${k1}`;
      root.querySelector('.derive:not(.under)').innerHTML = M(`
        <div class="eq"><span class="eq-label">The convolution sum at $w=${w}$</span>${T(`\\begin{aligned}P_W(${w})&=\\textstyle\\sum_{k}P_X(k)\\,P_Y(${w}-k)\\\\&=\\textstyle\\sum_{${ks}}\\tfrac{1}{${n}}\\cdot\\tfrac{1}{${m}}\\\\&=${cnt}\\cdot\\tfrac{1}{${n*m}}=${sfr(cnt, n*m)}\\end{aligned}`, true)}</div>`);
      root.querySelector('.under').innerHTML = M(`<div class="note err"><span class="note-h">Common error</span>Giving every $k$ from $1$ to $${n}$ the mass $\\tfrac1{${n*m}}$. A term has mass only if $1\\le ${w}-k\\le ${m}$, so only ${cnt} of the ${n} terms count.</div>`);
      rangeOf(root, 'k', 2, n + m);
      putSlider(root, 'n', n, String(n)); putSlider(root, 'm', m, String(m)); putSlider(root, 'k', w, String(w));
    }

    function draw(root){
      st.p = clamp(st.p, 1, 8); st.q = clamp(st.q, 1, 8); st.l = clamp(st.l, 1, 12); st.mu = clamp(st.mu, 1, 12);
      st.n = clamp(st.n, 1, 8); st.m = clamp(st.m, 1, 8);
      const conv = st.md === 'conv';
      if(conv) drawConv(root); else drawPmf(root);
      ['fx', 'fy', 'w'].forEach(k => showCtrl(root, k, conv));
      showCtrl(root, 'p', conv && st.fx === 'u'); showCtrl(root, 'l', conv && st.fx === 'e');
      showCtrl(root, 'q', conv && st.fy === 'u'); showCtrl(root, 'mu', conv && st.fy === 'e');
      ['n', 'm', 'k'].forEach(k => showCtrl(root, k, !conv));
      putSlider(root, 'p', st.p/2); putSlider(root, 'q', st.q/2); putSlider(root, 'l', st.l/4); putSlider(root, 'mu', st.mu/4);
      pressSeg(root, 'md', st.md); pressSeg(root, 'fx', st.fx); pressSeg(root, 'fy', st.fy);
      fitEqs(root);
    }

    return { calc:(s, w20) => calc(s, w20/20), end:(f, p2, r4) => end(f, p2, r4), mount(root){
      root.innerHTML = M(SHELL(RIGHT(2, `
              ${segCtrl('Mode', 'md', [['conv','two densities'], ['pmf','two integer PMFs']])}
              ${segCtrl('$X$', 'fx', [['u','uniform'], ['e','exponential']], 'span 1', 'fx')}
              ${segCtrl('$Y$', 'fy', [['u','uniform'], ['e','exponential']], 'span 1', 'fy')}
              ${slider('p', 'End $p$ of $X$', 0.5, 4, 0.5, 2, 'support end p of X', 'p')}
              ${slider('l', 'Rate $\\lambda$ of $X$', 0.25, 3, 0.25, 1, 'rate lambda of X', 'l')}
              ${slider('q', 'End $q$ of $Y$', 0.5, 4, 0.5, 1, 'support end q of Y', 'q')}
              ${slider('mu', 'Rate $\\mu$ of $Y$', 0.25, 3, 0.25, 2, 'rate mu of Y', 'mu')}
              ${slider('w', 'Slide $w$', 0, 3, 0.05, 1.5, 'slide w', 'w', sp('1/-1'))}
              ${slider('n', 'Largest $X$, $n$', 1, 8, 1, 4, 'largest value n of X', 'n')}
              ${slider('m', 'Largest $Y$, $m$', 1, 8, 1, 3, 'largest value m of Y', 'm')}
              ${slider('k', 'Value $w$', 2, 7, 1, 5, 'value w of the sum', 'k', sp('1/-1'))}`)));
      root.addEventListener('input', e => { const k = e.target.dataset.v; if(!k) return;
        const v = parseFloat(e.target.value);
        if(k === 'p' || k === 'q') st[k] = Math.round(2*v); else if(k === 'l' || k === 'mu') st[k] = Math.round(4*v);
        else if(k === 'w') st.w = Math.round(20*v); else st[k] = Math.round(v);
        draw(root); });
      root.addEventListener('click', e => { const b = e.target.closest('[data-seg=md],[data-seg=fx],[data-seg=fy]'); if(!b) return;
        st[b.dataset.seg] = b.dataset.val; draw(root); });
      draw(root);
      root.redraw = () => draw(root);
    }};
  })();

  return { DP, CM, MM, SM };
})());
