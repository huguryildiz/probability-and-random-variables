/* ==========================================================================
   Module 3 laboratories.

   MP · From outcomes to values — a function of two four-sided dice, the
        outcomes coloured by their value and the event {X = x} counted.
   PM · Build a PMF — five weights normalised into a PMF, and the
        probability of an event as a sum of stems.
   FA · The six families — each family's PMF with its formula filled in, the
        tail mass beyond the plotted range, and three relations between
        families drawn on top of each other.
   CD · PMF and CDF — an interval (a, b] on the stems and on the staircase,
        and P(a < X <= b) = F_X(b) - F_X(a).
   AV · Expected value as a long-run average — a seeded run of draws whose
        running mean settles near E[X].
   FN · A function of a random variable — the values of x that share one
        value of g(x) added into one stem of Y.
   NV · How many to stock — the expected profit of each stock level against
        a random demand, and E[g(X)] against g(E[X]).
   VR · Spread, shift and scale — the mean and variance of X and of aX + b,
        each computed from its own PMF.

   Every card a laboratory draws follows the slide card language: a computed
   equation takes a coral tab naming what it computes, a note keeps its kind's
   tab and icon. Every number shown is computed from the definitions when the
   reader moves a control.

   Colour roles: an observed value or event takes COL.h, a result COL.out, a
   failure COL.err, a generic value COL.in, a second variable COL.mid.
   ========================================================================== */
Object.assign(LABS, (function(){
  const T = LABS.KIT.T, M = LABS.KIT.M, GH = LABS.KIT.GH, gcd = LABS.KIT.gcd;
  const P = PLOT;
  /* Four significant figures, the rounding of every decimal in these
     laboratories. A value that four figures hold exactly prints without
     trailing zeros; a rounded one keeps all four figures. */
  const sig4 = (v, s) => Math.abs(v - +s) <= 1e-12*Math.abs(v) ? String(+s) : s;
  /* A decimal as plain text. A value within 1e-12 of zero prints 0. */
  const N = v => !isFinite(v) ? '∞' : Math.abs(v) < 1e-12 ? '0' : sig4(v, v.toPrecision(4));
  /* A probability in TeX: four significant figures, written as a power of ten
     below 0.001, so a tiny probability is never printed as 0. */
  const pTeX = v => {
    if(v === 0) return '0';
    if(Math.abs(v) >= 0.001) return N(v);
    // toExponential carries a mantissa that rounds up to 10 to the next power
    const x = v.toExponential(3), [m, e] = x.split('e');
    return `${sig4(v, x) === x ? m : String(+m)}\\times10^{${+e}}`;
  };
  /* A probability that is not exact, printed with all four figures even when
     it rounds to 1: the drawn mass of an infinite family is 0.99999… */
  const fig4 = v => Math.abs(v) >= 0.001 ? v.toPrecision(4) : pTeX(v);
  /* A reduced fraction n/d as a slash fraction; a denominator of 1 prints as an integer. */
  const fracSl = (n, d) => { const g = gcd(n, d) || 1, a = n/g, b = d/g;
    return b === 1 ? String(a) : `${a}/${b}`; };
  /* A reduced fraction in display TeX. */
  const fracTeX = (n, d) => { const g = gcd(n, d) || 1, a = n/g, b = d/g;
    return b === 1 ? String(a) : a < 0 ? `-\\frac{${-a}}{${b}}` : `\\frac{${a}}{${b}}`; };
  /* The decimal of n/d after a fraction: "=" when four figures hold it exactly, "≈" otherwise. */
  const decOf = (n, d) => { const v = n/d, s = N(v);
    return (Math.abs(v - +s) <= 1e-12*Math.max(1, Math.abs(v)) ? '=' : '\\approx') + s; };
  /* A reduced slash fraction and its decimal, unless it is an integer. */
  const fracApx = (n, d) => fracSl(n, d) + ((n % d) ? decOf(n, d) : '');

  /* The phone layout is one column, so each figure has a narrow variant. */
  const PHONE = () => APP.state.layout === 'phone';
  /* On a phone the legend is flow content under the figure. */
  const legendRow = (...items) => `<div class="legend">${items.join('')}</div>`;
  /* One legend entry: a swatch in a signal colour and a TeX label. */
  const L = (c,l,extra) => `<i class="lg-${c}${extra?' '+extra:''}">${T(l,false)}</i>`;
  /* A figure and its legend: inside the plot on the wide stage, under it on a
     phone. `left` puts the legend at the left, past the axis name above the
     data area. */
  const withLegend = (svg, lg, ph, left) => ph
    ? `<div class="plot-wrap">${svg}</div>${legendRow(lg)}`
    : `<div class="plot-wrap">${svg}<div class="legend in-plot"${left ? ' style="left:22%;right:auto"' : ''}>${lg}</div></div>`;
  /* Two figures side by side on the wide stage, one above the other on a phone. */
  const pair = (a, b, ph) => ph ? `${a}${b}`
    : `<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px;align-items:end">${a}${b}</div>`;
  /* A readout whose cells grow to fill each row, so no row is left with an
     empty cell whatever the number of cells. A basis of 'auto' sizes each
     cell by its content, so a long value takes a wider cell. */
  const flowRO = (dl, ph, basis) => { dl.style.display = 'flex'; dl.style.flexWrap = 'wrap';
    dl.querySelectorAll(':scope > div').forEach(d => {
      d.style.flex = ph ? '1 1 40%' : basis === 'auto' ? '1 1 auto' : `1 1 ${basis || 22}%`; }); };
  /* A segmented control whose buttons wrap onto rows and grow to fill them. */
  const segWrap = (name, items) => `<span class="seg" style="display:flex;flex-wrap:wrap;width:100%">${
    items.map(([v, txt]) => `<button data-seg="${name}" data-val="${v}" style="flex:1 1 auto;padding:8px 10px">${txt}</button>`).join('')}</span>`;

  /* A segmented control laid out as a grid of equal cells, for choices whose
     names are too long to share one row; hairlines separate the cells. */
  const segGrid = (name, items, cols) => `<span class="seg" style="display:grid;grid-template-columns:repeat(${cols},minmax(0,1fr));width:100%">${
    items.map(([v, txt], i) => `<button data-seg="${name}" data-val="${v}" style="padding:8px 10px;border-right:${
      (i % cols) < cols - 1 ? '1px solid var(--rule-strong)' : '0'};border-bottom:${
      i < items.length - cols ? '1px solid var(--rule-strong)' : '0'}">${txt}</button>`).join('')}</span>`;

  /* A small drawing surface for figures that are not plots on axes. Every
     label is typeset by PLOT.texName, so it carries the figure halo. */
  function Fig(w, h){
    const g = [];
    const f2 = v => (+v).toFixed(2);
    const SW = 1 + (P.labelScale() - 1) * 0.75;   // stroke scale, as in PLOT
    const api = {
      w, h, sw:SW,
      rect(x, y, ww, hh, o={}){
        g.push(`<rect x="${f2(x)}" y="${f2(y)}" width="${f2(Math.max(0,ww))}" height="${f2(Math.max(0,hh))}"`
          + ` rx="${o.rx||0}" ${o.tint ? PFIG.tint(o.tint, o.op) : `fill="${o.fill||'none'}"`} stroke="${o.stroke||'none'}"`
          + ` stroke-width="${f2((o.width||1.5)*SW)}"/>`);
        return api;
      },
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
  /* Clamp v into [lo, hi]; a value that is not a number falls to lo. */
  const clamp = (v, lo, hi) => isFinite(v) ? Math.min(hi, Math.max(lo, v)) : lo;
  /* One slider control. */
  const slider = (key, label, min, max, step, v, aria, ctl, span) =>
    `<div class="ctrl"${ctl ? ` data-ctl="${ctl}"` : ''}${span ? ` style="grid-column:${span}"` : ''}><label><span>${label}</span> <span class="val" data-out="${key}">${v}</span></label>
       <input type="range" data-v="${key}" min="${min}" max="${max}" step="${step}" value="${v}" aria-label="${aria}"></div>`;

  /* PMF stems with round tips, as PFIG.pmf draws them; an arrowhead is kept
     for impulses. `on` draws the stem heavier. */
  const stems = (a, pts, col, on, base) => pts.forEach(([x, v]) => {
    const X = a.sx(x).toFixed(2), Y = a.sy(v).toFixed(2);
    a.raw(`<line x1="${X}" y1="${a.sy(base || 0).toFixed(2)}" x2="${X}" y2="${Y}" stroke="${col}" stroke-width="${on ? 3 : 2.4}"/>`);
    a.raw(`<circle cx="${X}" cy="${Y}" r="${on ? 6.2 : 5.4}" fill="${col}"/>`);
  });
  /* Every value axis is drawn shifted by SH. PLOT puts the vertical axis and
     its numbers at x = 0 whenever 0 is in range, and leaves out the tick at
     0; with the shift the axis stays at the left edge and every value keeps
     its tick. X_ shifts a value, XF prints a shifted tick as the value. */
  const SH = 100;
  /* ticks for a range of integers: every value, every second or every fifth */
  const intTicks = (lo, hi) => { const st = hi - lo <= 12 ? 1 : hi - lo <= 24 ? 2 : 5, t = [];
    for(let x = lo; x <= hi; x++) if((x - lo) % st === 0) t.push(x); return t; };
  const X_ = v => v + SH;
  const XF = v => String(Math.round(v - SH));
  const XT = (lo, hi) => intTicks(lo, hi).map(X_);

  /* The layout of every laboratory here: the figures and a card under them
     on the left, the controls, readouts and cards on the right. */
  const SHELL = right => `
        <div class="cols c-7-5" style="gap:44px">
          <div class="col stack"><div class="plots" style="display:flex;flex-direction:column;gap:6px"></div>
            <div class="derive stack under"></div></div>
          <div class="col stack">${right}</div></div>`;

  /* =======================================================================
     MP · FROM OUTCOMES TO VALUES
     Two four-sided dice give 16 equally likely outcomes (i, j). A random
     variable X gives each outcome a number; the event {X = x} is the set of
     outcomes it sends to x, and P(X = x) is its count over 16.
     ======================================================================= */
  const MP = (() => {
    const FNS = {
      sum: { seg:'i+j',        f:(i,j) => i + j,              tex:'i+j' },
      max: { seg:'\\max(i,j)', f:(i,j) => Math.max(i, j),     tex:'\\max(i,j)' },
      min: { seg:'\\min(i,j)', f:(i,j) => Math.min(i, j),     tex:'\\min(i,j)' },
      dif: { seg:'|i-j|',      f:(i,j) => Math.abs(i - j),    tex:'|i-j|' }
    };
    let st = { fn:'sum', x:5 };

    /* every outcome with its value, and the range of X */
    function model(){
      const f = FNS[st.fn].f, cells = [];
      for(let i=1;i<=4;i++) for(let j=1;j<=4;j++) cells.push({ i, j, v:f(i, j) });
      const range = [...new Set(cells.map(c => c.v))].sort((a, b) => a - b);
      return { cells, range };
    }

    /* The 4×4 grid: first die across, second die up. Each cell is shaded by
       its value, lighter for smaller values, and the cells of {X = x} are
       ringed. */
    function grid(m, ph, gh){
      const C = P.COL, LS = P.labelScale();
      const w = 400, h = ph ? 400 : gh(400);
      const top = 50, bot = 66, left = 44, right = 16;
      const side = Math.min(w - left - right, h - top - bot);
      const x0 = left + (w - left - right - side)/2, y0 = top + (h - top - bot - side)/2, c = side/4;
      const f = Fig(w, h), r = m.range, nv = r.length;
      m.cells.forEach(({ i, j, v }) => {
        const rx = x0 + (i-1)*c, ry = y0 + (4-j)*c, on = v === st.x;
        const op = 0.05 + 0.27*(nv > 1 ? r.indexOf(v)/(nv - 1) : 0);
        f.rect(rx + 3, ry + 3, c - 6, c - 6, { tint:C.in, op, stroke:on ? C.h : C.rule, width:on ? 3.2 : 1.2, rx:5 });
        f.tex(String(v), rx + c/2, ry + c/2 + 8*LS, { size:22, color:on ? C.ink : C.muted });
      });
      for(let k=1;k<=4;k++){
        f.tex(String(k), x0 + (k-0.5)*c, y0 + side + 24*LS, { size:15, color:C.muted });
        f.tex(String(k), x0 - 10, y0 + (4.5-k)*c + 6*LS, { anchor:'end', size:15, color:C.muted });
      }
      f.tex('\\text{first die } i', x0 + side, y0 + side + 52*LS, { anchor:'end', size:16 });
      f.tex('\\text{second die } j', x0, y0 - 16, { anchor:'start', size:16 });
      f.tex(`\\{X=${st.x}\\}`, x0 + side, y0 - 16, { anchor:'end', size:16, color:C.h });
      return f.svg();
    }

    /* The values on a line, each with the number of outcomes it receives. */
    function counts(m, ph, gh){
      const C = P.COL, r = m.range;
      const n = v => m.cells.filter(c => c.v === v).length;
      const ymax = Math.max(...r.map(n));
      const a = P.Axes({ w:400, h:ph ? 300 : gh(400), xr:[X_(r[0] - 0.8), X_(r[r.length-1] + 0.8)], yr:[0, ymax*1.3],
        xlabel:'x', ylabel:'|\\{X=x\\}|', pad:{ l:50, r:16, t:24, b:44 }, xticksOverride:r.map(X_),
        xtickfmt:XF, yticksOverride:Array.from({ length:ymax + 1 }, (_, k) => k),
        ytickfmt:v => String(Math.round(v)), zeroAxes:false, arrows:false });
      r.forEach(v => {
        const on = v === st.x, col = on ? C.h : C.in;
        stems(a, [[X_(v), n(v)]], col, on);
        a.note(X_(v), n(v) + ymax*0.08, String(n(v)), { tex:true, anchor:'middle', color:on ? C.h : C.muted, fs:15 });
      });
      return a.svg();
    }

    function draw(root){
      const m = model(), r = m.range;
      st.x = clamp(st.x, r[0], r[r.length-1]);
      const ev = m.cells.filter(c => c.v === st.x);
      const k = ev.length;
      const ph = PHONE(), gh = GH(root);
      root.querySelector('.plots').innerHTML = pair(
        `<div class="plot-wrap">${grid(m, ph, gh)}</div>`, `<div class="plot-wrap">${counts(m, ph, gh)}</div>`, ph);

      root.querySelector('.lab-eq').innerHTML = T(`X(i,j)=${FNS[st.fn].tex}`, true);

      const dl = root.querySelector('.ro');
      dl.innerHTML = M(`
        <div><dt>Range $S_X$</dt><dd>${T(`\\{${r.join(',')}\\}`)}</dd></div>
        <div><dt>Count $|\\{X=${st.x}\\}|$</dt><dd>${T(String(k))}</dd></div>
        <div><dt>$P(X=${st.x})$</dt><dd class="okv">${T(`${k}/16${gcd(k, 16) > 1 ? '=' + fracSl(k, 16) : ''}`)}</dd></div>`);
      flowRO(dl, ph, 30);

      // the outcomes of the event, listed, then its probability
      const set = ev.map(c => `(${c.i},${c.j})`).join(',');
      const eq = `\\begin{aligned}\\{X=${st.x}\\}&=\\{${set}\\}\\\\P(X=${st.x})&=\\frac{${k}}{16}${gcd(k, 16) > 1 ? '=' + fracTeX(k, 16) : ''}\\end{aligned}`;
      root.querySelector('.derive:not(.under)').innerHTML = M(`
        <div class="eq"><span class="eq-label">The event $\\{X=${st.x}\\}$</span>${T(eq, true)}</div>`);

      root.querySelector('.under').innerHTML = M(`
        <div class="note err"><span class="note-h">Common error</span>
          Treating $X$ as one number. $X$ is a function of the outcome, and $\\{X=${st.x}\\}$ is the set of $${k}$ outcome${k > 1 ? 's' : ''} it sends to $${st.x}.$</div>`);

      rangeOf(root, 'x', r[0], r[r.length-1]);
      putSlider(root, 'x', st.x, String(st.x));
      pressSeg(root, 'fn', st.fn);
      fitEqs(root);
    }

    return { mount(root){
      root.innerHTML = M(SHELL(`
            <div class="lab-eq eq key" style="padding:14px 20px"></div>
            <div class="ctrls" style="grid-template-columns:minmax(0,1fr)">
              <div class="ctrl"><label><span>Function of the outcome $(i,j)$</span></label>
                ${segWrap('fn', Object.keys(FNS).map(k => [k, `$X=${FNS[k].seg}$`]))}</div>
              ${slider('x', 'Value $x$', 2, 8, 1, 5, 'value x of the random variable')}
            </div>
            <dl class="readout ro"></dl>
            <div class="derive stack"></div>`));
      root.addEventListener('input', e => { const k = e.target.dataset.v; if(!k) return;
        st[k] = parseInt(e.target.value, 10); draw(root); });
      root.addEventListener('click', e => { const b = e.target.closest('[data-seg=fn]'); if(!b) return;
        if(st.fn !== b.dataset.val){ st.fn = b.dataset.val;
          // a new function starts at the value with the most outcomes
          const m = model(), n = v => m.cells.filter(c => c.v === v).length;
          st.x = m.range.reduce((a, v) => n(v) > n(a) ? v : a, m.range[0]); }
        draw(root); });
      draw(root);
      root.redraw = () => draw(root);
    }};
  })();

  /* A grid span on the wide stage; the phone layout is one column. */
  const sp = s => PHONE() ? null : s;
  /* The five weight sliders w(0), …, w(4) that PM and VR share. */
  const weightCtrls = w => w.map((v, x) =>
    slider(`w${x}`, `$w(${x})$`, 0, 10, 1, v, `weight of the value ${x}`, null, sp('span 2'))).join('');
  /* A plain message drawn on empty axes, for a model that has no PMF. */
  const emptyAxes = (w, h, msg, ph) => {
    const a = P.Axes({ w, h, xr:[X_(-0.8), X_(4.8)], yr:[0, 1], xlabel:'x', ylabel:'P_X(x)', pad:{ l:ph ? 50 : 62, r:16, t:24, b:44 },
      xticksOverride:XT(0, 4), xtickfmt:XF, yticksOverride:[0, 0.5, 1], zeroAxes:false, arrows:false });
    a.note(X_(2), 0.55, msg, { tex:true, anchor:'middle', color:P.COL.err, fs:ph ? 15 : 18 });
    return a.svg();
  };

  /* =======================================================================
     PM · BUILD A PMF
     Integer weights w(0), …, w(4). Dividing by their total W makes a PMF,
     P_X(x) = c w(x) with c = 1/W, so every probability is the exact
     fraction w(x)/W. An event B is a set of values, and P(X in B) adds the
     stems inside it. With W = 0 there is nothing to divide by and no PMF.
     ======================================================================= */
  const PM = (() => {
    const EVS = {
      le:  { seg:'X\\le k', set:k => [0,1,2,3,4].filter(x => x <= k), tex:k => `X\\le ${k}` },
      ge:  { seg:'X\\ge k', set:k => [0,1,2,3,4].filter(x => x >= k), tex:k => `X\\ge ${k}` },
      even:{ seg:'X\\ \\text{even}', set:() => [0,2,4], tex:() => 'X\\ \\text{even}' }
    };
    let st = { w:[1,2,4,2,1], ev:'le', k:2 };

    function figure(W, B, ph, gh){
      const C = P.COL, w = ph ? 340 : 680, h = ph ? 260 : gh(240);
      if(!W) return emptyAxes(w, h, '\\text{no PMF: every weight is } 0', ph);
      const ps = st.w.map(v => v/W), pmax = Math.max(...ps), ytop = Math.max(0.3, pmax*1.32);
      const a = P.Axes({ w, h, xr:[X_(-0.8), X_(4.8)], yr:[0, ytop], xlabel:'x', ylabel:'P_X(x)',
        pad:{ l:ph ? 50 : 62, r:16, t:24, b:44 }, xticksOverride:XT(0, 4), xtickfmt:XF,
        ytarget:4, zeroAxes:false, arrows:false });
      ps.forEach((v, x) => {
        const on = B.includes(x), col = on ? C.h : C.in;
        if(v > 0) stems(a, [[X_(x), v]], col, on);
        else a.point(X_(x), 0, { color:col, r:4, ring:C.plate });
        a.note(X_(x), v + ytop*0.08, st.w[x] ? `\\tfrac{${st.w[x]}}{${W}}` : '0',
          { tex:true, anchor:'middle', color:on ? C.h : C.muted, fs:ph ? 14 : 16 });
      });
      return a.svg();
    }

    function draw(root){
      st.k = clamp(st.k, 0, 4);
      const W = st.w.reduce((s, v) => s + v, 0);
      const E = EVS[st.ev], B = E.set(st.k), nB = B.reduce((s, x) => s + st.w[x], 0);
      const ph = PHONE(), gh = GH(root);
      const lg = `${L('in','P_X(x)')}${L('h','x\\in B','lg-dot')}`;
      root.querySelector('.plots').innerHTML = W ? withLegend(figure(W, B, ph, gh), lg, ph)
        : `<div class="plot-wrap">${figure(W, B, ph, gh)}</div>`;

      root.querySelector('.lab-eq').innerHTML = T(`B=\\{${E.tex(st.k)}\\}=\\{${B.join(',')}\\}`, true);

      const dl = root.querySelector('.ro');
      const und = T('\\text{undefined}');
      dl.innerHTML = M(`
        <div><dt>Total $\\sum_x w(x)$</dt><dd>${T(String(W))}</dd></div>
        <div><dt>Constant $c$</dt><dd class="${W ? '' : 'warnv'}">${W ? T(fracApx(1, W)) : und}</dd></div>
        <div><dt>$P(X\\in B)$</dt><dd class="${W ? 'okv' : 'warnv'}">${W ? T(fracApx(nB, W)) : und}</dd></div>
        <div><dt>$\\sum_x P_X(x)$</dt><dd class="${W ? '' : 'warnv'}">${W ? T('1') : und}</dd></div>`);
      flowRO(dl, ph);

      const der = root.querySelector('.derive:not(.under)');
      if(W){
        // the probability of B as a sum of named stems, then of their values
        const names = B.map(x => `P_X(${x})`).join('+');
        const vals = B.map(x => `\\tfrac{${st.w[x]}}{${W}}`).join('+');
        const res = `\\frac{${nB}}{${W}}${gcd(nB, W) > 1 || nB === 0 ? '=' + fracTeX(nB, W) : ''}`;
        der.innerHTML = M(`
          <div class="eq"><span class="eq-label">$P(X\\in B)$ as a sum of stems</span>${
            T(`\\begin{aligned}P(X\\in B)&=${names}\\\\&=${vals}=${res}\\end{aligned}`, true)}</div>`);
      } else {
        der.innerHTML = M(`
          <div class="eq"><span class="eq-label">Constant</span>${
            T(`c=\\tfrac{1}{\\sum_x w(x)}=\\tfrac{1}{0}\\quad\\text{is not defined}`, true)}</div>`);
      }

      // the check and the note sit under the figure, where the column has room
      root.querySelector('.under').innerHTML = M(W
        ? `<div class="eq"><span class="eq-label">Check: the stems add to 1</span>${
            T(`\\textstyle\\sum_x P_X(x)=c\\sum_x w(x)=\\frac{1}{${W}}(${st.w.join('+')})=\\frac{${W}}{${W}}=1`, true)}</div>
          <div class="note def"><span class="note-h">Normalising</span>
            Each weight is divided by the total $${W}$. The stems keep the ratios of the weights and add to $1$.</div>`
        : `<div class="note err"><span class="note-h">No PMF</span>
            Every weight is $0$, so the total is $0$ and $c=1/0$ is not defined. Give at least one value a positive weight.</div>`);

      st.w.forEach((v, x) => putSlider(root, `w${x}`, v, String(v)));
      putSlider(root, 'k', st.k, String(st.k));
      showCtrl(root, 'k', st.ev !== 'even');
      pressSeg(root, 'ev', st.ev);
      fitEqs(root);
    }

    return { mount(root){
      root.innerHTML = M(SHELL(`
            <div class="lab-eq eq key" style="padding:14px 20px"></div>
            <div class="ctrls" style="grid-template-columns:repeat(${PHONE() ? 1 : 10},minmax(0,1fr))">
              ${weightCtrls(st.w)}
              <div class="ctrl" style="grid-column:${sp('span 6') || 'auto'}"><label><span>Event $B$</span></label>
                ${segWrap('ev', Object.keys(EVS).map(k => [k, `$${EVS[k].seg}$`]))}</div>
              ${slider('k', 'Bound $k$', 0, 4, 1, 2, 'bound k of the event', 'k', sp('span 4'))}
            </div>
            <dl class="readout ro"></dl>
            <div class="derive stack"></div>`));
      root.addEventListener('input', e => { const k = e.target.dataset.v; if(!k) return;
        const v = parseInt(e.target.value, 10);
        if(k === 'k') st.k = v; else st.w[+k.slice(1)] = clamp(v, 0, 10);
        draw(root); });
      root.addEventListener('click', e => { const b = e.target.closest('[data-seg=ev]'); if(!b) return;
        st.ev = b.dataset.val; draw(root); });
      draw(root);
      root.redraw = () => draw(root);
    }};
  })();

  /* =======================================================================
     VR · SPREAD, SHIFT AND SCALE
     X on {0, …, 4} with P_X(x) = w(x)/W, and Y = aX + b. The PMF of Y is
     built by sending each x to ax + b and adding the masses that land on one
     value (all of them, when a = 0). E and Var are computed from each PMF on
     its own, in integers: a moves in halves, so 2y is an integer.
     ======================================================================= */
  const VR = (() => {
    let st = { w:[1,4,3,1,1], a:2, b:-1 };
    const XR = [-14, 14];

    /* the PMF of Y: its values (as 2y) and integer masses, sorted by value */
    function ypmf(){
      const A = Math.round(2*st.a), B2 = Math.round(2*st.b), m = new Map();
      st.w.forEach((w, x) => { if(!w) return; const y2 = A*x + B2; m.set(y2, (m.get(y2) || 0) + w); });
      return [...m.entries()].sort((p, q) => p[0] - q[0]);
    }
    /* mean and variance from integer values v (scaled by s) and masses w */
    function moments(pairs, s){
      const W = pairs.reduce((t, [, w]) => t + w, 0);
      const S1 = pairs.reduce((t, [v, w]) => t + v*w, 0), S2 = pairs.reduce((t, [v, w]) => t + v*v*w, 0);
      // Var = (W S2 - S1^2)/(W^2 s^2): an integer numerator, so a one-point PMF gives exactly 0
      const vn = W*S2 - S1*S1;
      return { W, E:S1/(W*s), V:vn/(W*W*s*s), En:S1, Ed:W*s, Vn:vn, Vd:W*W*s*s };
    }

    /* X and Y on one axis, so the shift and the scale can be seen: the stems
       of each PMF (values v/s, masses m/W) and its mu +- sigma band. Where a
       value of Y falls on a value of X its stem is set a little to the right. */
    function figure(X, mx, Yp, my, ph, gh){
      const C = P.COL, w = ph ? 340 : 680, h = ph ? 260 : gh(250);
      const px = X.map(([v, m]) => [v, m/mx.W]), py = Yp.map(([v, m]) => [v/2, m/my.W]);
      const ytop = Math.max(0.3, ...px.map(q => q[1]), ...py.map(q => q[1]))*1.5;
      const a = P.Axes({ w, h, xr:XR.map(X_), yr:[0, ytop], xlabel:'x,\\ y', ylabel:'\\text{probability}',
        pad:{ l:ph ? 50 : 62, r:16, t:24, b:44 }, xticksOverride:[-12, -8, -4, 0, 4, 8, 12].map(X_),
        xtickfmt:XF, ytarget:3, zeroAxes:false, arrows:false });
      // the bands mu +- sigma, under the stems
      const band = (mo, fill) => { const sd = Math.sqrt(mo.V);
        const lo = X_(Math.max(XR[0], mo.E - sd)), hi = X_(Math.min(XR[1], mo.E + sd));
        a.under(`<rect x="${a.sx(lo).toFixed(2)}" y="${a.sy(ytop).toFixed(2)}" width="${Math.max(1, a.sx(hi) - a.sx(lo)).toFixed(2)}"`
          + ` height="${(a.sy(0) - a.sy(ytop)).toFixed(2)}" fill="${fill}" stroke="none"/>`); };
      band(mx, C.dec.in); band(my, C.dec.mid);
      a.vline(X_(mx.E), { color:C.in, dash:'6 4', width:1.8, opacity:1 });
      a.vline(X_(my.E), { color:C.mid, dash:'6 4', width:1.8, opacity:1 });
      const xv = new Set(px.map(q => q[0]));
      px.forEach(([v, p]) => stems(a, [[X_(v), p]], C.in, false));
      py.forEach(([v, p]) => stems(a, [[X_(v) + (xv.has(v) ? 0.3 : 0), p]], C.mid, false));
      return a.svg();
    }

    function draw(root){
      const ph = PHONE(), gh = GH(root);
      const W = st.w.reduce((s, v) => s + v, 0);
      const und = T('\\text{undefined}');
      putSlider(root, 'a', st.a); putSlider(root, 'b', st.b);
      st.w.forEach((v, x) => putSlider(root, `w${x}`, v, String(v)));
      root.querySelector('.lab-eq').innerHTML = T(`Y=aX+b=${N(st.a)}X${st.b < 0 ? '-' + N(-st.b) : '+' + N(st.b)}`, true);
      const dl = root.querySelector('.ro');
      if(!W){
        root.querySelector('.plots').innerHTML = `<div class="plot-wrap">${
          emptyAxes(ph ? 340 : 680, ph ? 260 : gh(330), '\\text{no PMF: every weight is } 0', ph)}</div>`;
        dl.innerHTML = M(['$E[X]$', '$\\operatorname{Var}[X]$', '$\\sigma_X$', '$E[Y]$', '$\\operatorname{Var}[Y]$', '$\\sigma_Y$']
          .map(t => `<div><dt>${t}</dt><dd class="warnv">${und}</dd></div>`).join(''));
        flowRO(dl, ph, 30);
        root.querySelector('.under').innerHTML = M(`
          <div class="eq"><span class="eq-label">Constant</span>${T('c=\\tfrac{1}{\\sum_x w(x)}=\\tfrac{1}{0}\\quad\\text{is not defined}', true)}</div>`);
        root.querySelector('.derive:not(.under)').innerHTML = M(`<div class="note err"><span class="note-h">No PMF</span>
          Every weight is $0$, so there is no PMF of $X$ and no mean or variance. Give at least one value a positive weight.</div>`);
        fitEqs(root);
        return;
      }
      const X = st.w.map((w, x) => [x, w]).filter(q => q[1] > 0), mx = moments(X, 1);
      const Yp = ypmf(), my = moments(Yp, 2);
      const sx = Math.sqrt(mx.V), sy = Math.sqrt(my.V);

      const lg = `${L('in','P_X(x),\\ \\mu_X\\pm\\sigma_X')}${L('mid','P_Y(y),\\ \\mu_Y\\pm\\sigma_Y')}`;
      root.querySelector('.plots').innerHTML = withLegend(figure(X, mx, Yp, my, ph, gh), lg, ph);

      dl.innerHTML = M(`
        <div><dt>$E[X]$</dt><dd>${T(N(mx.E))}</dd></div>
        <div><dt>$\\operatorname{Var}[X]$</dt><dd>${T(N(mx.V))}</dd></div>
        <div><dt>$\\sigma_X$</dt><dd>${T(N(sx))}</dd></div>
        <div><dt>$E[Y]$</dt><dd class="okv">${T(N(my.E))}</dd></div>
        <div><dt>$\\operatorname{Var}[Y]$</dt><dd class="okv">${T(N(my.V))}</dd></div>
        <div><dt>$\\sigma_Y$</dt><dd class="okv">${T(N(sy))}</dd></div>`);
      flowRO(dl, ph, 30);

      // each side of an identity computed separately: Y from its own PMF, then aE[X]+b and a^2 Var[X]
      const pa = `(${N(st.a)})`, pb = st.b < 0 ? `(${N(st.b)})` : N(st.b);
      const meanEq = `<div class="eq"><span class="eq-label">Mean of $Y$ by two routes</span>${
          T(`\\begin{aligned}E[Y]&=\\textstyle\\sum_y y\\,P_Y(y)=${N(my.E)}\\\\aE[X]+b&=${pa}(${N(mx.E)})+${pb}=${N(st.a*mx.E + st.b)}\\end{aligned}`, true)}</div>`;
      const varEq = `<div class="eq"><span class="eq-label">Variance of $Y$ by two routes</span>${
          T(`\\begin{aligned}\\operatorname{Var}[Y]&=\\textstyle\\sum_y (y-\\mu_Y)^2P_Y(y)=${N(my.V)}\\\\a^2\\operatorname{Var}[X]&=${pa}^2(${N(mx.V)})=${N(st.a*st.a*mx.V)}\\end{aligned}`, true)}</div>`;
      const note = st.a === 0
        ? `<div class="note ok"><span class="note-h">All mass at one point</span>
            With $a=0$ every value of $X$ goes to $Y=${N(st.b)}$. The PMF of $Y$ is one stem of height $1$, so $\\operatorname{Var}[Y]=0$.</div>`
        : `<div class="note def"><span class="note-h">Shift and scale</span>
            Adding $b$ moves every value and the mean by $b$, so the spread stays the same. Multiplying by $a$ multiplies each distance from the mean by $|a|=${N(Math.abs(st.a))}$.</div>`;
      // the mean identity and the note sit under the figure, where the column has room
      root.querySelector('.under').innerHTML = M(meanEq + note);
      root.querySelector('.derive:not(.under)').innerHTML = M(varEq);
      fitEqs(root);
    }

    return { mount(root){
      root.innerHTML = M(SHELL(`
            <div class="lab-eq eq key" style="padding:14px 20px"></div>
            <div class="ctrls" style="grid-template-columns:repeat(${PHONE() ? 1 : 10},minmax(0,1fr))">
              ${weightCtrls(st.w)}
              ${slider('a', 'Scale $a$', -2, 2, 0.5, 2, 'scale a', null, sp('span 5'))}
              ${slider('b', 'Shift $b$', -5, 5, 1, -1, 'shift b', null, sp('span 5'))}
            </div>
            <dl class="readout ro"></dl>
            <div class="derive stack"></div>`));
      root.addEventListener('input', e => { const k = e.target.dataset.v; if(!k) return;
        const v = parseFloat(e.target.value);
        if(k === 'a') st.a = clamp(Math.round(2*v)/2, -2, 2);
        else if(k === 'b') st.b = clamp(Math.round(v), -5, 5);
        else st.w[+k.slice(1)] = clamp(Math.round(v), 0, 10);
        draw(root); });
      draw(root);
      root.redraw = () => draw(root);
    }};
  })();

  /* n choose j; exact as an integer while it stays below 2^53 */
  const binom = (n, j) => { if(j < 0 || j > n) return 0; let c = 1;
    for(let i=1;i<=j;i++) c = c*(n - j + i)/i; return n <= 50 ? Math.round(c) : c; };
  /* the Poisson (a) PMF from 0 to m, each term from the one before */
  const poiTerms = (a, m) => { const t = [Math.exp(-a)]; for(let x=1;x<=m;x++) t.push(t[x-1]*a/x); return t; };
  /* P(X > m) for Poisson (a), summed directly beyond m so a tiny tail keeps its figures */
  const poiTail = (a, m) => { let t = poiTerms(a, m)[m], s = 0;
    for(let x=m+1; x<m+2000; x++){ t = t*a/x; s += t; if(t < 1e-18*s) break; } return s; };

  /* =======================================================================
     FA · THE SIX FAMILIES
     Each family's PMF from its formula. The infinite families are drawn up
     to a last value m, and the mass beyond it, P(X > m), is summed directly
     and printed; the drawn stems are never rescaled. A relation draws a
     second family as points on the stems of the first.
     ======================================================================= */
  const FA = (() => {
    const FAM = {
      bern:{ seg:'Bernoulli', name:'Bernoulli' }, geo:{ seg:'geometric', name:'geometric' },
      bin:{ seg:'binomial', name:'binomial' }, pas:{ seg:'Pascal', name:'Pascal' },
      unif:{ seg:'uniform', name:'discrete uniform' }, poi:{ seg:'Poisson', name:'Poisson' }
    };
    /* each relation and the family it is drawn on */
    const REL = {
      off: { seg:'none' },
      pas1:{ seg:'Pascal $(1,p)$ on geometric $(p)$', base:'geo' },
      bin1:{ seg:'binomial $(1,p)$ on Bernoulli $(p)$', base:'bern' },
      binN:{ seg:'binomial $(n,\\alpha/n)$ on Poisson $(\\alpha)$', base:'poi' }
    };
    const INF = { geo:1, pas:1, poi:1 };
    let st = { fam:'geo', p:0.3, n:10, k:3, ku:2, lu:7, a:1.5, x:3, rel:'off', nO:20 };

    /* the PMF of the chosen family at x */
    function pmf(x){
      const { p, n, k, ku, lu, a } = st;
      switch(st.fam){
        case 'bern': return x === 0 ? 1 - p : x === 1 ? p : 0;
        case 'geo':  return x >= 1 ? Math.pow(1 - p, x - 1)*p : 0;
        case 'bin':  return binom(n, x)*Math.pow(p, x)*Math.pow(1 - p, n - x);
        case 'pas':  return x >= k ? binom(x - 1, k - 1)*Math.pow(p, k)*Math.pow(1 - p, x - k) : 0;
        case 'unif': return x >= ku && x <= lu ? 1/(lu - ku + 1) : 0;
        default:     return x >= 0 ? poiTerms(a, x)[x] : 0;
      }
    }
    /* the mass beyond m for an infinite family, summed directly */
    function tail(m){
      const { p, k, a } = st;
      if(st.fam === 'geo') return Math.pow(1 - p, m);
      if(st.fam === 'pas'){          // fewer than k successes in the first m trials
        let s = 0; for(let j=0;j<k;j++) s += binom(m, j)*Math.pow(p, j)*Math.pow(1 - p, m - j); return s; }
      if(st.fam === 'poi') return poiTail(a, m);
      return 0;
    }
    /* the values drawn: the whole range of a finite family, and up to the
       first m with P(X > m) <= 0.01 (at least 8 values, at most 30) otherwise */
    function shown(){
      const { n, k, ku, lu } = st;
      if(st.fam === 'bern') return [0, 1];
      if(st.fam === 'bin') return [0, n];
      if(st.fam === 'unif') return [ku, lu];
      const lo = st.fam === 'geo' ? 1 : st.fam === 'pas' ? k : 0;
      let m = lo + 7; while(m < 30 && tail(m) > 0.01) m++;
      return [lo, m];
    }
    /* the second family of a relation at x */
    function overlay(x){
      const { p, a, nO } = st;
      if(st.rel === 'pas1') return x >= 1 ? binom(x - 1, 0)*p*Math.pow(1 - p, x - 1) : 0;
      if(st.rel === 'bin1') return x >= 0 && x <= 1 ? binom(1, x)*Math.pow(p, x)*Math.pow(1 - p, 1 - x) : 0;
      return x >= 0 && x <= nO ? binom(nO, x)*Math.pow(a/nO, x)*Math.pow(1 - a/nO, nO - x) : 0;
    }

    function figure(lo, hi, rel, ph, gh){
      const C = P.COL, xs = []; for(let x=lo;x<=hi;x++) xs.push(x);
      const ps = xs.map(pmf), ov = rel ? xs.map(overlay) : [];
      const xr = (st.fam === 'unif' ? [-5.8, 10.8] : [lo - 0.8, hi + 0.8]).map(X_);
      const ytop = Math.max(0.12, ...ps, ...ov)*1.32;
      const a = P.Axes({ w:ph ? 340 : 680, h:ph ? 280 : gh(300), xr, yr:[0, ytop], xlabel:'x', ylabel:'P_X(x)',
        pad:{ l:ph ? 50 : 62, r:16, t:24, b:44 }, xticksOverride:st.fam === 'unif' ? XT(-5, 10) : XT(lo, hi),
        xtickfmt:XF, ytarget:4, zeroAxes:false, arrows:false });
      xs.forEach((x, i) => {
        const on = x === st.x;
        if(ps[i] > 0) stems(a, [[X_(x), ps[i]]], on ? C.out : C.in, on);
        else a.point(X_(x), 0, { color:on ? C.out : C.in, r:3.5, ring:C.plate });
      });
      // the second family as points just right of the stems, so both stay visible
      if(rel) xs.forEach((x, i) => { if(ov[i] > 0) a.point(X_(x) + 0.24, ov[i], { color:C.h, r:5, ring:C.plate }); });
      return a.svg();
    }

    function draw(root){
      const ph = PHONE(), gh = GH(root), C = P.COL;
      // parameter ranges: 0<p<1 for geometric and Pascal, integers k<l, n >= alpha for binomial (n, alpha/n)
      const open = st.fam === 'geo' || st.fam === 'pas';
      st.p = clamp(st.p, open ? 0.01 : 0, open ? 0.99 : 1);
      const nMin = Math.max(1, Math.ceil(st.a - 1e-9));
      st.nO = clamp(st.nO, nMin, 100);
      const [lo, hi] = shown();
      st.x = clamp(st.x, lo, hi);
      const rel = st.rel !== 'off' && REL[st.rel].base === st.fam;
      const { p, n, k, ku, lu, a, x, nO } = st;
      const v = pmf(x), inf = !!INF[st.fam];
      let mass = 0; for(let t=lo;t<=hi;t++) mass += pmf(t);
      const tl = inf ? tail(hi) : 0;
      let gap = 0;
      if(rel) for(let t=Math.min(lo, 0); t<=Math.max(hi, st.rel === 'binN' ? nO : 1); t++) gap = Math.max(gap, Math.abs(pmf(t) - overlay(t)));

      const ovName = { pas1:'\\text{Pascal }(1,p)', bin1:'\\text{binomial }(1,p)', binN:'\\text{binomial }(n,\\alpha/n)' }[st.rel];
      const lg = `${L('in','P_X(x)')}${L('out',`x=${x}`)}${rel ? L('h', ovName, 'lg-dot') : ''}`;
      root.querySelector('.plots').innerHTML = withLegend(figure(lo, hi, rel, ph, gh), lg, ph);

      const par = { bern:`(${N(p)})`, geo:`(${N(p)})`, bin:`(${n},${N(p)})`, pas:`(${k},${N(p)})`,
        unif:`(${ku},${lu})`, poi:`(${N(a)})` }[st.fam];
      const SX = { bern:'\\{0,1\\}', geo:'\\{1,2,\\dots\\}', bin:`\\{0,1,\\dots,${n}\\}`, pas:`\\{${k},${k+1},\\dots\\}`,
        unif:`\\{${ku},\\dots,${lu}\\}`, poi:'\\{0,1,2,\\dots\\}' }[st.fam];
      root.querySelector('.lab-eq').innerHTML = T(`X\\sim\\text{${FAM[st.fam].name} }${par},\\quad S_X=${SX}`, true);

      const dl = root.querySelector('.ro');
      dl.innerHTML = M(`
        <div><dt>$P_X(${x})$</dt><dd class="okv">${T(pTeX(v))}</dd></div>
        <div><dt>Drawn $P(X\\le ${hi})$</dt><dd>${T(inf ? fig4(mass) : pTeX(mass))}</dd></div>
        <div><dt>Tail $P(X>${hi})$</dt><dd>${T(pTeX(tl))}</dd></div>
        ${rel ? `<div><dt>Largest gap</dt><dd>${T(pTeX(gap))}</dd></div>` : ''}`);
      flowRO(dl, ph, 30);

      // the PMF at x with the parameters filled in
      const q = N(1 - p), pp = N(p);
      const gen = { bern: x === 1 ? 'p' : '1-p', geo:'(1-p)^{x-1}p', bin:'\\binom{n}{x}p^{x}(1-p)^{n-x}',
        pas:'\\binom{x-1}{k-1}p^{k}(1-p)^{x-k}', unif:'\\frac{1}{l-k+1}', poi:'\\frac{\\alpha^{x}e^{-\\alpha}}{x!}' }[st.fam];
      const num = { bern: x === 1 ? pp : q, geo:`(${q})^{${x-1}}(${pp})`,
        bin:`\\binom{${n}}{${x}}(${pp})^{${x}}(${q})^{${n-x}}`, pas:`\\binom{${x-1}}{${k-1}}(${pp})^{${k}}(${q})^{${x-k}}`,
        unif:`\\frac{1}{${lu-ku+1}}`, poi:`\\frac{(${N(a)})^{${x}}e^{-${N(a)}}}{${x}!}` }[st.fam];
      const val = st.fam === 'unif' ? decOf(1, lu - ku + 1) : '=' + pTeX(v);
      let cards = `<div class="eq"><span class="eq-label">PMF at $x=${x}$</span>${
        T(`\\begin{aligned}P_X(${x})&=${gen}\\\\&=${num}${val}\\end{aligned}`, true)}</div>`;
      if(rel){
        const ov = overlay(x);
        const line = st.rel === 'pas1' ? `\\binom{${x-1}}{0}(${pp})^{1}(${q})^{${x-1}}`
          : st.rel === 'bin1' ? `\\binom{1}{${x}}(${pp})^{${x}}(${q})^{${1-x}}`
          : `\\binom{${nO}}{${x}}(${N(a/nO)})^{${x}}(${N(1 - a/nO)})^{${nO-x}}`;
        const head = { pas1:'Pascal $(1,p)$ at $x$', bin1:'Binomial $(1,p)$ at $x$', binN:`Binomial $(${nO},\\alpha/${nO})$ at $x$` }[st.rel];
        // the range of the second family: outside it the probability is 0, with no formula
        const [sLo, sHi, sTeX] = { pas1:[1, Infinity, '\\{1,2,\\dots\\}'], bin1:[0, 1, '\\{0,1\\}'],
          binN:[0, nO, `\\{0,\\dots,${nO}\\}`] }[st.rel];
        const body = x < sLo || x > sHi
          ? `x=${x}\\text{ is outside the range }${sTeX}\\text{, so the probability is }0`
          : `${line}=${pTeX(ov)}`;
        cards += `<div class="eq"><span class="eq-label">${head}</span>${T(body, true)}</div>`;
      }
      root.querySelector('.derive:not(.under)').innerHTML = M(cards);

      const story = {
        bern:'One trial with success probability $p$: $X=1$ for a success and $X=0$ for a failure.',
        geo:'The number of the trial on which the first success occurs, in independent trials with success probability $p$.',
        bin:'The number of successes in $n$ independent trials, each a success with probability $p$.',
        pas:'The number of the trial on which success number $k$ occurs, in independent trials with success probability $p$.',
        unif:'Each integer from $k$ to $l$ is equally likely, so each has probability $1/(l-k+1)$.',
        poi:'The number of arrivals in an interval, where $\\alpha=\\lambda T$ is the expected number of arrivals.' }[st.fam];
      const tailTxt = inf ? ` The stems beyond $x=${hi}$ are not drawn. They carry $P(X>${hi})=${pTeX(tl)}$, and the drawn stems are not rescaled.` : '';
      let note;
      if(rel && st.rel === 'pas1') note = `<div class="note ok"><span class="note-h">Pascal $(1,p)$ is geometric $(p)$</span>
          Waiting for success number $1$ is waiting for the first success. Every point sits on its stem.</div>`;
      else if(rel && st.rel === 'bin1') note = `<div class="note ok"><span class="note-h">Binomial $(1,p)$ is Bernoulli $(p)$</span>
          The number of successes in one trial is $0$ or $1$. Every point sits on its stem.</div>`;
      else if(rel) note = `<div class="note ok"><span class="note-h">Binomial approaches Poisson</span>
          Binomial $(n,\\alpha/n)$ keeps the mean $\\alpha=${N(a)}$. As $n$ grows its points approach the stems. With $n=${nO}$ the largest gap is $${pTeX(gap)}$.</div>`;
      else note = `<div class="note def"><span class="note-h">${FAM[st.fam].name[0].toUpperCase() + FAM[st.fam].name.slice(1)} $${par}$</span>${story}${tailTxt}</div>`;
      root.querySelector('.under').innerHTML = M(note);

      // which parameters this family has
      const has = { bern:['p'], geo:['p'], bin:['n','p'], pas:['k','p'], unif:['ku','lu'], poi:['a'] }[st.fam];
      ['p','n','k','ku','lu','a'].forEach(c => showCtrl(root, c, has.includes(c)));
      showCtrl(root, 'nO', rel && st.rel === 'binN');
      rangeOf(root, 'p', open ? 0.01 : 0, open ? 0.99 : 1);
      rangeOf(root, 'nO', nMin, 100);
      rangeOf(root, 'x', lo, hi);
      putSlider(root, 'p', p); putSlider(root, 'a', a);
      ['n','k','ku','lu','x','nO'].forEach(c => putSlider(root, c, st[c], String(st[c])));
      pressSeg(root, 'fam', st.fam);
      pressSeg(root, 'rel', rel ? st.rel : 'off');
      fitEqs(root);
    }

    return { mount(root){
      const s3 = sp('span 2');
      root.innerHTML = M(SHELL(`
            <div class="lab-eq eq key" style="padding:14px 20px"></div>
            <div class="ctrls" style="grid-template-columns:repeat(${PHONE() ? 1 : 6},minmax(0,1fr))">
              <div class="ctrl" style="grid-column:${sp('1/-1') || 'auto'}"><label><span>Family</span></label>
                ${segWrap('fam', Object.keys(FAM).map(f => [f, FAM[f].seg]))}</div>
              ${slider('p', 'Success $p$', 0.01, 0.99, 0.01, 0.3, 'success probability p', 'p', s3)}
              ${slider('n', 'Trials $n$', 1, 20, 1, 10, 'number of trials n', 'n', s3)}
              ${slider('k', 'Successes $k$', 1, 6, 1, 3, 'number of successes k', 'k', s3)}
              ${slider('ku', 'Lowest $k$', -5, 9, 1, 2, 'lowest value k', 'ku', s3)}
              ${slider('lu', 'Highest $l$', -4, 10, 1, 7, 'highest value l', 'lu', s3)}
              ${slider('a', 'Mean $\\alpha$', 0.1, 10, 0.1, 1.5, 'Poisson parameter alpha', 'a', s3)}
              ${slider('x', 'Value $x$', 1, 30, 1, 3, 'value x', null, s3)}
              <div class="ctrl" style="grid-column:${sp('1/-1') || 'auto'}"><label><span>Relation</span></label>
                ${segGrid('rel', Object.keys(REL).map(r => [r, REL[r].seg]), PHONE() ? 1 : 2)}</div>
              ${slider('nO', 'Binomial $n$', 2, 100, 1, 20, 'number of trials of the binomial drawn on the Poisson', 'nO', sp('1/-1'))}
            </div>
            <dl class="readout ro"></dl>
            <div class="derive stack"></div>`));
      root.addEventListener('input', e => { const k = e.target.dataset.v; if(!k) return;
        const v = parseFloat(e.target.value);
        if(k === 'p') st.p = Math.round(v*100)/100;
        else if(k === 'a') st.a = clamp(Math.round(v*10)/10, 0.1, 10);
        else if(k === 'ku'){ st.ku = clamp(Math.round(v), -5, 9); if(st.lu <= st.ku) st.lu = st.ku + 1; }
        else if(k === 'lu'){ st.lu = clamp(Math.round(v), -4, 10); if(st.ku >= st.lu) st.ku = st.lu - 1; }
        else st[k] = Math.round(v);
        draw(root); });
      root.addEventListener('click', e => {
        const b = e.target.closest('[data-seg=fam],[data-seg=rel]'); if(!b) return;
        if(b.dataset.seg === 'fam'){ st.fam = b.dataset.val; if(st.rel !== 'off' && REL[st.rel].base !== st.fam) st.rel = 'off'; }
        else { st.rel = b.dataset.val; if(st.rel !== 'off') st.fam = REL[st.rel].base; }
        draw(root); });
      draw(root);
      root.redraw = () => draw(root);
    }};
  })();

  /* =======================================================================
     CD · PMF AND CDF
     F_X(x) = P(X <= x) for every real x. The three fixed PMFs are integers
     over a common denominator, so F_X is an exact fraction; the geometric
     has F_X(x) = 1 - (1-p)^floor(x) for x >= 1. The interval (a, b] leaves
     out a and keeps b, and its probability is F_X(b) - F_X(a).
     ======================================================================= */
  const CD = (() => {
    const PMFS = {
      dice:{ seg:'two dice', xs:[2,3,4,5,6,7,8], num:[1,2,3,4,3,2,1], D:16, lo:0, hi:10, ab:[3,6],
             tex:'X=i+j,\\ \\text{two four-sided dice}' },
      cx:  { seg:'$c/x$', xs:[1,2,3,6], num:[6,3,2,1], D:12, lo:0, hi:7, ab:[1,3],
             tex:'P_X(x)=c/x,\\ x\\in\\{1,2,3,6\\},\\ c=1/2' },
      ex:  { seg:'staircase', xs:[0,1,2,4], num:[2,3,4,1], D:10, lo:-1, hi:5, ab:[0,2],
             tex:'P_X(0)=0.2,\\ P_X(1)=0.3,\\ P_X(2)=0.4,\\ P_X(4)=0.1' },
      geo: { seg:'geometric $(p)$', lo:0, hi:12, ab:[1,4], tex:'' }
    };
    let st = { pm:'cx', a:1, b:3, p:0.3 };
    const XG = 12;                                  // the geometric is drawn up to x = 12

    /* values and probabilities of the chosen PMF; num/D for the fixed ones */
    function model(){
      const d = PMFS[st.pm];
      if(st.pm !== 'geo') return { xs:d.xs, ps:d.num.map(v => v/d.D), num:d.num, D:d.D };
      const xs = []; for(let x=1;x<=XG;x++) xs.push(x);
      return { xs, ps:xs.map(x => Math.pow(1 - st.p, x - 1)*st.p) };
    }
    /* F_X(t): an exact numerator over D for a fixed PMF, a decimal for the geometric */
    const Fnum = (m, t) => m.xs.reduce((s, x, i) => s + (x <= t ? m.num[i] : 0), 0);
    const Fgeo = t => t < 1 ? 0 : 1 - Math.pow(1 - st.p, Math.floor(t));
    /* a probability in TeX: a fraction over 16 or 12 with its decimal, an exact decimal over 10 */
    const prob = (m, n) => m.D === 10 ? N(n/10) : fracApx(n, m.D);
    const probFrac = (m, n) => m.D === 10 ? N(n/10) : fracTeX(n, m.D);
    /* the same as a small fraction, for the terms of a sum */
    const probT = (m, n) => m.D === 10 ? N(n/10) : fracTeX(n, m.D).replace('\\frac', '\\tfrac');

    function draw(root){
      const d = PMFS[st.pm], m = model(), geo = st.pm === 'geo';
      st.a = clamp(st.a, d.lo, d.hi); st.b = clamp(st.b, d.lo, d.hi);
      if(st.a > st.b) st.b = st.a;
      const { a, b } = st;
      const inside = m.xs.filter(x => x > a && x <= b);
      const ph = PHONE(), gh = GH(root), C = P.COL;
      const xr = [X_(d.lo - 0.5), X_(d.hi + 0.5)], xt = XT(Math.ceil(d.lo), Math.floor(d.hi));
      // the two ends of the interval, dashed, on both plots
      const marks = ax => {
        ax.vline(X_(a), { color:C.h, dash:'6 4', width:1.6, opacity:1 });
        ax.vline(X_(b), { color:C.h, dash:'6 4', width:1.6, opacity:1 });
      };
      const xsS = m.xs.map(X_), pmax = Math.max(...m.ps), ytop = pmax*1.3;
      const fp = PFIG.pmf({ w:ph ? 340 : 680, h:ph ? 220 : gh(130), xs:xsS, ps:m.ps, xr, xticks:xt, yr:[0, ytop],
        key:x => x - SH > a && x - SH <= b ? 'out' : null, pad:{ l:ph ? 50 : 62, r:16, t:24, b:44 },
        xtickfmt:XF, extra:marks });
      const fc = PFIG.cdf({ w:ph ? 340 : 680, h:ph ? 220 : gh(130), xs:xsS, ps:m.ps, xr, xticks:xt,
        yticks:[0, 0.5, 1], key:i => i >= 0 && m.xs[i] > a && m.xs[i] <= b ? 'out' : null, upto:X_(b),
        pad:{ l:ph ? 50 : 62, r:16, t:24, b:44 }, xtickfmt:XF,
        extra:(ax) => {
          const Fa = geo ? Fgeo(a) : Fnum(m, a)/m.D, Fb = geo ? Fgeo(b) : Fnum(m, b)/m.D;
          // the rise F_X(b) - F_X(a), drawn as a wide band at b under the staircase
          ax.under(`<line x1="${ax.sx(X_(b)).toFixed(2)}" y1="${ax.sy(Fa).toFixed(2)}" x2="${ax.sx(X_(b)).toFixed(2)}" y2="${ax.sy(Fb).toFixed(2)}" stroke="${C.out}" stroke-opacity="0.3" stroke-width="12"/>`);
          marks(ax);
          ax.point(X_(a), Fa, { color:C.h, r:4.5, ring:C.plate });
          ax.point(X_(b), Fb, { color:C.h, r:4.5, ring:C.plate });
        } });
      const lg1 = `${L('in','P_X(x)')}${L('out','x\\in(a,b]')}${L('h','a,\\ b','lg-dash')}`;
      const lg2 = `${L('in','F_X(x)')}${L('h','F_X(a),\\ F_X(b)','lg-dot')}${L('out','F_X(b)-F_X(a)')}`;
      root.querySelector('.plots').innerHTML = withLegend(fp, lg1, ph) + withLegend(fc, lg2, ph, true);

      root.querySelector('.lab-eq').innerHTML = T(geo ? `P_X(x)=(1-p)^{x-1}p=(${N(1-st.p)})^{x-1}(${N(st.p)}),\\ x=1,2,\\dots` : d.tex, true);

      // the readouts and the two routes to P(a < X <= b)
      let Fa, Fb, diff, sum, eqC, eqS;
      const nm = inside.map(x => `P_X(${x})`);
      const shorten = arr => arr.length > 4 ? `${arr[0]}+\\dots+${arr[arr.length-1]}` : arr.join('+');
      if(geo){
        const fa = Fgeo(a), fb = Fgeo(b), q = N(1 - st.p);
        // the tail P(X > t) = (1-p)^floor(t), and 1 below x = 1
        const tailG = t => t < 1 ? 1 : Math.pow(1 - st.p, Math.floor(t));
        const tailT = t => t < 1 ? '1' : `(${q})^{${Math.floor(t)}}`;
        // the difference of the tails keeps a tiny P(a < X <= b) from cancelling to 0
        const dG = tailG(a) - tailG(b);
        // a CDF value within 1e-12 of 1 but not 1 prints with four figures, not as 1
        const F4 = v => v < 1 && N(v) === '1' ? '1.000' : N(v);
        const sm = inside.reduce((s, x) => s + Math.pow(1 - st.p, x - 1)*st.p, 0);
        Fa = F4(fa); Fb = F4(fb); diff = pTeX(dG); sum = pTeX(sm);
        const Fline = (t, v) => t < 1 ? `F_X(${N(t)})&=0\\quad(\\text{below } 1)`
          : `F_X(${N(t)})&=1-(${q})^{\\lfloor ${N(t)}\\rfloor}=1-(${q})^{${Math.floor(t)}}=${F4(v)}`;
        eqC = `\\begin{aligned}${Fline(b, fb)}\\\\${Fline(a, fa)}\\\\P(${N(a)}<X\\le ${N(b)})&=${tailT(a)}-${tailT(b)}=${pTeX(dG)}\\end{aligned}`;
        eqS = inside.length
          ? `\\begin{aligned}\\textstyle\\sum_{a<x\\le b}P_X(x)&=${shorten(nm)}\\\\&=${shorten(inside.map(x => pTeX(Math.pow(1 - st.p, x - 1)*st.p)))}=${pTeX(sm)}\\end{aligned}`
          : `\\text{no value of } X \\text{ lies in } (${N(a)},${N(b)}],\\ \\text{so the sum is } 0`;
      } else {
        const na = Fnum(m, a), nb = Fnum(m, b), ns = inside.reduce((s, x) => s + m.num[m.xs.indexOf(x)], 0);
        Fa = prob(m, na); Fb = prob(m, nb); diff = prob(m, nb - na); sum = prob(m, ns);
        eqC = `P(${N(a)}<X\\le ${N(b)})=F_X(${N(b)})-F_X(${N(a)})=${probFrac(m, nb)}-${probFrac(m, na)}=${probFrac(m, nb - na)}`;
        eqS = inside.length
          ? `\\begin{aligned}\\textstyle\\sum_{a<x\\le b}P_X(x)&=${shorten(nm)}\\\\&=${shorten(inside.map(x => probT(m, m.num[m.xs.indexOf(x)])))}=${probT(m, ns)}\\end{aligned}`
          : `\\text{no value of } X \\text{ lies in } (${N(a)},${N(b)}],\\ \\text{so the sum is } 0`;
      }
      const dl = root.querySelector('.ro');
      dl.innerHTML = M(`
        <div><dt>$F_X(a)$</dt><dd>${T(Fa)}</dd></div>
        <div><dt>$F_X(b)$</dt><dd>${T(Fb)}</dd></div>
        <div><dt>$P(a<X\\le b)$</dt><dd class="okv">${T(diff)}</dd></div>
        <div><dt>Stems in $(a,b]$</dt><dd class="okv">${T(sum)}</dd></div>`);
      flowRO(dl, ph, 'auto');
      root.querySelector('.derive:not(.under)').innerHTML = M(`
        <div class="eq"><span class="eq-label">From the CDF</span>${T(eqC, true)}</div>
        <div class="eq"><span class="eq-label">From the stems inside $(a,b]$</span>${T(eqS, true)}</div>`);

      // the endpoint a: a stem there is outside the interval
      const atA = m.xs.indexOf(a);
      root.querySelector('.under').innerHTML = M((atA >= 0 && a < b
        ? `<div class="note err"><span class="note-h">Common error</span>
            Counting the stem at $x=a=${N(a)}$. The interval $(${N(a)},${N(b)}]$ leaves out $a$, so $P_X(${N(a)})$ is not part of $F_X(b)-F_X(a)$.</div>`
        : `<div class="note err"><span class="note-h">Common error</span>
            Ignoring the endpoints. The interval $(a,b]$ leaves out $a$ and keeps $b$, so a stem at $b$ counts and a stem at $a$ does not.</div>`));

      rangeOf(root, 'a', d.lo, d.hi); rangeOf(root, 'b', d.lo, d.hi);
      putSlider(root, 'a', a); putSlider(root, 'b', b); putSlider(root, 'p', st.p);
      showCtrl(root, 'p', geo);
      pressSeg(root, 'pm', st.pm);
      fitEqs(root);
    }

    return { mount(root){
      root.innerHTML = M(SHELL(`
            <div class="lab-eq eq key" style="padding:14px 20px"></div>
            <div class="ctrls" style="grid-template-columns:repeat(${PHONE() ? 1 : 3},minmax(0,1fr))">
              <div class="ctrl" style="grid-column:${sp('1/-1') || 'auto'}"><label><span>PMF of $X$</span></label>
                ${segWrap('pm', Object.keys(PMFS).map(k => [k, PMFS[k].seg]))}</div>
              ${slider('a', 'Left end $a$', 0, 7, 0.5, 1, 'left end a of the interval')}
              ${slider('b', 'Right end $b$', 0, 7, 0.5, 3, 'right end b of the interval')}
              ${slider('p', 'Success $p$', 0.05, 0.95, 0.05, 0.3, 'success probability p', 'p')}
            </div>
            <dl class="readout ro"></dl>
            <div class="derive stack"></div>`));
      root.addEventListener('input', e => { const k = e.target.dataset.v; if(!k) return;
        const v = parseFloat(e.target.value);
        if(k === 'p') st.p = clamp(Math.round(v*20)/20, 0.05, 0.95);
        // a <= b: moving one end past the other pushes the other along
        else if(k === 'a'){ st.a = Math.round(2*v)/2; if(st.a > st.b) st.b = st.a; }
        else { st.b = Math.round(2*v)/2; if(st.b < st.a) st.a = st.b; }
        draw(root); });
      root.addEventListener('click', e => { const b = e.target.closest('[data-seg=pm]'); if(!b) return;
        if(st.pm !== b.dataset.val){ st.pm = b.dataset.val; [st.a, st.b] = PMFS[st.pm].ab; }
        draw(root); });
      draw(root);
      root.redraw = () => draw(root);
    }};
  })();

  /* =======================================================================
     AV · EXPECTED VALUE AS A LONG-RUN AVERAGE
     E[X] = sum of x P_X(x), the balance point of the stems. A seeded run of
     independent draws (one stream for each PMF and run) gives the running
     mean of the first n draws. The geometric is drawn up to x = 16 but
     sampled from its whole range, so its mean is 1/p = 4.
     ======================================================================= */
  const AV = (() => {
    const range = (a, b) => { const r = []; for(let x=a;x<=b;x++) r.push(x); return r; };
    const PMFS = {
      cx:   { seg:'$c/x$', xs:[1,2,3,6], ps:[1/2,1/4,1/6,1/12], E:2, yr:[1, 4.5],
              tex:'P_X(x)=\\tfrac{1}{2x},\\ x\\in\\{1,2,3,6\\}',
              Et:'1(\\tfrac12)+2(\\tfrac14)+3(\\tfrac16)+6(\\tfrac1{12})' },
      tests:{ seg:'tests passed', xs:[0,1,2,3], ps:[0.1,0.09,0.081,0.729], E:2.439, yr:[0.5, 3],
              tex:'P_X=0.1,\\ 0.09,\\ 0.081,\\ 0.729\\ \\text{at}\\ 0,1,2,3',
              Et:'0(0.1)+1(0.09)+2(0.081)+3(0.729)' },
      die:  { seg:'fair die', xs:range(1,6), ps:range(1,6).map(() => 1/6), E:3.5, yr:[1, 6],
              tex:'P_X(x)=\\tfrac16,\\ x=1,\\dots,6', Et:'\\tfrac{1+2+3+4+5+6}{6}' },
      geo:  { seg:'geometric $(0.25)$', xs:range(1,16), ps:range(1,16).map(x => Math.pow(0.75, x - 1)*0.25), E:4, yr:[1, 9],
              tex:'P_X(x)=(0.75)^{x-1}(0.25),\\ x=1,2,\\dots', Et:'\\textstyle\\sum_{x\\ge1}x(0.75)^{x-1}(0.25)=\\frac{1}{0.25}' }
    };
    const SEED = { '1':3501, '2':3502, '3':3503 }, NMAX = 2000;
    const cache = {};
    /* the draws of one PMF and run, by inverse transform from one seeded stream */
    const draws = (pm, s) => cache[pm + s] || (cache[pm + s] = (() => {
      const u = PFIG.urng(SEED[s]), d = PMFS[pm], out = new Float64Array(NMAX);
      const F = []; d.ps.reduce((t, p, i) => (F[i] = t + p), 0);
      for(let i=0;i<NMAX;i++){
        const r = u();
        if(pm === 'geo'){ let x = 1, q = 0.75; while(r >= 1 - q){ x++; q *= 0.75; } out[i] = x; }
        else { let j = 0; while(j < F.length - 1 && r >= F[j]) j++; out[i] = d.xs[j]; }
      }
      return out; })());
    let st = { pm:'cx', n:500, seed:'1' };

    function draw(root){
      const d = PMFS[st.pm], n = st.n = clamp(st.n, 10, NMAX), x = draws(st.pm, st.seed);
      const run = new Float64Array(n + 1); let S = 0;
      for(let i=1;i<=n;i++){ S += x[i-1]; run[i] = S/i; }
      const mean = S/n;
      const ph = PHONE(), gh = GH(root), C = P.COL;

      // the stems, with the balance point E[X] marked by a dashed line
      const pmax = Math.max(...d.ps);
      const f1 = PFIG.pmf({ w:ph ? 340 : 680, h:ph ? 230 : gh(165), xs:d.xs.map(X_), ps:d.ps, yr:[0, pmax*1.35],
        xr:[X_(d.xs[0] - 0.8), X_(d.xs[d.xs.length-1] + 0.8)], xticks:XT(d.xs[0], d.xs[d.xs.length-1]),
        pad:{ l:ph ? 50 : 62, r:16, t:24, b:44 }, xtickfmt:XF,
        extra:ax => ax.vline(X_(d.E), { color:C.out, dash:'8 6', width:1.8, opacity:1 }) });
      // the running mean on a log axis, against E[X]
      const lx = Math.log10(n), xt = [0]; for(let k=1;k<=Math.floor(lx + 1e-9);k++) xt.push(k);
      if(Math.abs(lx - Math.round(lx)) > 1e-9) xt.push(lx);
      const a2 = P.Axes({ w:ph ? 340 : 680, h:ph ? 260 : gh(185), xr:[0, lx], yr:d.yr,
        xlabel:'n\\;(\\text{log scale})', ylabel:'\\bar x_n', pad:{ l:ph ? 50 : 62, r:16, t:24, b:44 },
        xticksOverride:xt, xtickfmt:v => String(Math.round(Math.pow(10, v))), ytarget:4, zeroAxes:false, arrows:false });
      a2.hline(d.E, { color:C.out, dash:'8 6', width:1.8, opacity:1 });
      const pts = []; for(let i=1;i<=n;i++) pts.push([Math.log10(i), run[i]]);
      a2.poly(pts, { color:C.in, width:2 });
      const lg1 = `${L('in','P_X(x)')}${L('out','E[X]\\ \\text{(balance point)}','lg-dash')}`;
      const lg2 = `${L('in','\\bar x_n')}${L('out','E[X]','lg-dash')}`;
      root.querySelector('.plots').innerHTML = withLegend(f1, lg1, ph) + withLegend(a2.svg(), lg2, ph);

      root.querySelector('.lab-eq').innerHTML = T(d.tex, true);
      const dl = root.querySelector('.ro');
      const dv = mean - d.E;
      dl.innerHTML = M(`
        <div><dt>$E[X]$</dt><dd class="okv">${T(N(d.E))}</dd></div>
        <div><dt>Sample mean $\\bar x_n$</dt><dd>${T(N(mean))}</dd></div>
        <div><dt>$\\bar x_n-E[X]$</dt><dd>${T(N(dv))}</dd></div>`);
      flowRO(dl, ph, 30);
      root.querySelector('.derive:not(.under)').innerHTML = M(`
        <div class="eq"><span class="eq-label">Expected value</span>${T(`E[X]=\\textstyle\\sum_x x\\,P_X(x)=${d.Et}=${N(d.E)}`, true)}</div>
        <div class="eq"><span class="eq-label">Sample mean of $n=${n}$ draws</span>${
          T(`\\bar x_n=\\frac{1}{n}\\textstyle\\sum_{i=1}^{n}x_i=\\frac{${S}}{${n}}=${N(mean)}`, true)}</div>`);
      root.querySelector('.under').innerHTML = M(`
        <div class="note def"><span class="note-h">Long-run average</span>
          Each draw is an independent observation of $X$. The average of the draws wanders at first and settles near $E[X]=${N(d.E)}$ as $n$ grows.${
          st.pm === 'geo' ? ' The stems are drawn up to $x=16$, but the draws come from the whole geometric PMF.' : ''}</div>`);
      putSlider(root, 'n', n, String(n));
      pressSeg(root, 'pm', st.pm);
      pressSeg(root, 'seed', st.seed);
      fitEqs(root);
    }

    return { mount(root){
      root.innerHTML = M(SHELL(`
            <div class="lab-eq eq key" style="padding:14px 20px"></div>
            <div class="ctrls" style="grid-template-columns:repeat(${PHONE() ? 1 : 2},minmax(0,1fr))">
              <div class="ctrl" style="grid-column:${sp('1/-1') || 'auto'}"><label><span>PMF of $X$</span></label>
                ${segWrap('pm', Object.keys(PMFS).map(k => [k, PMFS[k].seg]))}</div>
              ${slider('n', 'Observations $n$', 10, NMAX, 10, 500, 'number of observations n')}
              <div class="ctrl"><label>Run <span class="seg">
                <button data-seg="seed" data-val="1">run 1</button>
                <button data-seg="seed" data-val="2">run 2</button>
                <button data-seg="seed" data-val="3">run 3</button></span></label></div>
            </div>
            <dl class="readout ro"></dl>
            <div class="derive stack"></div>`));
      root.addEventListener('input', e => { if(e.target.dataset.v !== 'n') return;
        st.n = Math.round(parseFloat(e.target.value)/10)*10; draw(root); });
      root.addEventListener('click', e => { const b = e.target.closest('[data-seg=pm],[data-seg=seed]'); if(!b) return;
        st[b.dataset.seg] = b.dataset.val; draw(root); });
      draw(root);
      root.redraw = () => draw(root);
    }};
  })();

  /* =======================================================================
     FN · A FUNCTION OF A RANDOM VARIABLE
     X on {-2, …, 3} with probabilities 2, 3, 5, 4, 4, 2 twentieths. Y = g(X)
     takes the value g(x) for each x, and P_Y(y) adds P_X(x) over every x
     with g(x) = y.
     ======================================================================= */
  const FN = (() => {
    const XS = [-2,-1,0,1,2,3], WX = [2,3,5,4,4,2];
    const GS = {
      sq:  { seg:'x^2',        f:x => x*x },
      ab:  { seg:'|x|',        f:x => Math.abs(x) },
      mn:  { seg:'\\min(x,1)', f:x => Math.min(x, 1) },
      lin: { seg:'2x+1',       f:x => 2*x + 1 },
      sq1: { seg:'(x-1)^2',    f:x => (x - 1)*(x - 1) }
    };
    let st = { g:'sq', yi:2 };
    const pv = k => N(k/20);

    /* the PMF of Y: each value with the x that give it and its mass in twentieths */
    function model(){
      const f = GS[st.g].f, m = new Map();
      XS.forEach((x, i) => { const y = f(x); if(!m.has(y)) m.set(y, { y, xs:[], w:0 }); const e = m.get(y); e.xs.push(x); e.w += WX[i]; });
      return [...m.values()].sort((p, q) => p.y - q.y);
    }

    function draw(root){
      const Y = model();
      st.yi = clamp(st.yi, 0, Y.length - 1);
      const sel = Y[st.yi], f = GS[st.g].f;
      const ph = PHONE(), gh = GH(root), C = P.COL;
      const ys = Y.map(e => e.y), yl = ys[0], yh = ys[ys.length-1];
      const hp = ph ? 260 : gh(300), wp = ph ? 340 : 420;
      const fx = PFIG.pmf({ w:wp, h:hp, xs:XS.map(X_), ps:WX.map(k => k/20), xr:[X_(-2.8), X_(3.8)], xticks:XT(-2, 3),
        yr:[0, 0.62], yticks:[0, 0.2, 0.4, 0.6], key:x => f(x - SH) === sel.y ? 'h' : null, lab:(x, p) => N(p),
        pad:{ l:56, r:14, t:24, b:44 }, xtickfmt:XF });
      const fy = PFIG.pmf({ w:wp, h:hp, xs:ys.map(X_), ps:Y.map(e => e.w/20), xr:[X_(yl - 0.8), X_(yh + 0.8)], xticks:XT(yl, yh),
        yr:[0, 0.62], yticks:[0, 0.2, 0.4, 0.6], key:y => y - SH === sel.y ? 'h' : 'mid', lab:(y, p) => N(p),
        xlabel:'y', ylabel:'P_Y(y)', pad:{ l:56, r:14, t:24, b:44 }, xtickfmt:XF });
      root.querySelector('.plots').innerHTML = pair(`<div class="plot-wrap">${fx}</div>`, `<div class="plot-wrap">${fy}</div>`, ph);

      root.querySelector('.lab-eq').innerHTML = T(`Y=g(X)=${GS[st.g].seg.replace(/x/g, 'X')}`, true);
      const xsT = `\\{${sel.xs.join(',')}\\}`;
      const dl = root.querySelector('.ro');
      dl.innerHTML = M(`
        <div><dt>Range $S_Y$</dt><dd>${T(`\\{${ys.join(',')}\\}`)}</dd></div>
        <div><dt>$\\{x:g(x)=${sel.y}\\}$</dt><dd>${T(xsT)}</dd></div>
        <div><dt>$P_Y(${sel.y})$</dt><dd class="okv">${T(pv(sel.w))}</dd></div>`);
      flowRO(dl, ph, 30);

      const names = sel.xs.map(x => `P_X(${x})`).join('+');
      const vals = sel.xs.map(x => pv(WX[XS.indexOf(x)])).join('+');
      const sum = sel.xs.length > 1
        ? `\\begin{aligned}P_Y(${sel.y})&=\\textstyle\\sum_{x:\\,g(x)=${sel.y}}P_X(x)=${names}\\\\&=${vals}=${pv(sel.w)}\\end{aligned}`
        : `P_Y(${sel.y})=${names}=${pv(sel.w)}`;
      const table = `\\begin{array}{c|${'c'.repeat(Y.length)}}y&${ys.join('&')}\\\\\\hline P_Y(y)&${Y.map(e => pv(e.w)).join('&')}\\end{array}`;
      root.querySelector('.derive:not(.under)').innerHTML = M(`
        <div class="eq"><span class="eq-label">$P_Y(${sel.y})$ as a sum</span>${T(sum, true)}</div>`);
      // the whole PMF of Y and the note sit under the figures
      root.querySelector('.under').innerHTML = M(`
        <div class="eq"><span class="eq-label">PMF of $Y$</span>${T(table, true)}</div>
        <div class="note err"><span class="note-h">Common error</span>
          Carrying each $P_X(x)$ over without adding. Values of $x$ with the same $g(x)$ give one value of $Y$, and their probabilities add.</div>`);

      rangeOf(root, 'yi', 0, Y.length - 1);
      putSlider(root, 'yi', st.yi, String(sel.y));
      pressSeg(root, 'g', st.g);
      fitEqs(root);
    }

    return { mount(root){
      root.innerHTML = M(SHELL(`
            <div class="lab-eq eq key" style="padding:14px 20px"></div>
            <div class="ctrls" style="grid-template-columns:minmax(0,1fr)">
              <div class="ctrl"><label><span>Function $g$</span></label>
                ${segWrap('g', Object.keys(GS).map(k => [k, `$g(x)=${GS[k].seg}$`]))}</div>
              ${slider('yi', 'Value $y$ of $Y$', 0, 3, 1, 2, 'value y of Y, by its position in the range of Y')}
            </div>
            <dl class="readout ro"></dl>
            <div class="derive stack"></div>`));
      root.addEventListener('input', e => { if(e.target.dataset.v !== 'yi') return;
        st.yi = parseInt(e.target.value, 10); draw(root); });
      root.addEventListener('click', e => { const b = e.target.closest('[data-seg=g]'); if(!b) return;
        if(st.g !== b.dataset.val){ st.g = b.dataset.val;
          // a new function starts at the value of Y that collects the most values of x
          const Y = model(); st.yi = Y.reduce((bi, e, i) => e.xs.length > Y[bi].xs.length ? i : bi, 0); }
        draw(root); });
      draw(root);
      root.redraw = () => draw(root);
    }};
  })();

  /* =======================================================================
     NV · HOW MANY TO STOCK
     Stock s items at cost c each and sell min(X, s) at price r; unsold
     items are worth nothing. The profit is g_s(x) = r min(x, s) - c s.
     E[g_s(X)] = sum of g_s(x) P_X(x). For the bakery and the uniform demand
     the PMF is integers over D and r, c move in halves, so 2D E[g_s(X)] is
     an integer and ties are found exactly. The Poisson PMF is summed until
     its tail is below 1e-12.
     ======================================================================= */
  const NV = (() => {
    const BAK = [2,4,6,5,3];                       // twentieths, on 0..4
    const SMAX = 12;
    let st = { dem:'bak', a:2, m:6, c:3, r:10, s:3 };

    /* the demand: values, probabilities, and integer masses over D when exact */
    function demand(){
      if(st.dem === 'bak') return { xs:[0,1,2,3,4], ps:BAK.map(v => v/20), num:BAK, D:20, EX:43/20 };
      if(st.dem === 'uni'){ const xs = []; for(let x=0;x<=st.m;x++) xs.push(x);
        return { xs, ps:xs.map(() => 1/(st.m + 1)), num:xs.map(() => 1), D:st.m + 1, EX:st.m/2 }; }
      let m = 0; while(poiTail(st.a, m) >= 1e-12) m++;
      const t = poiTerms(st.a, m), xs = t.map((_, x) => x);
      return { xs, ps:t, EX:st.a };
    }
    /* E[g_s(X)] for each s; exact ones also as the integer 2D E[g_s(X)] */
    function profits(d){
      const out = [];
      for(let s=0;s<=SMAX;s++){
        if(d.num){
          const em = d.xs.reduce((t, x, i) => t + Math.min(x, s)*d.num[i], 0);
          const G2 = Math.round(2*st.r)*em - Math.round(2*st.c)*s*d.D;
          out.push({ s, v:G2/(2*d.D), G2, em:em/d.D });
        } else {
          const em = d.xs.reduce((t, x, i) => t + Math.min(x, s)*d.ps[i], 0);
          out.push({ s, v:st.r*em - st.c*s, em });
        }
      }
      return out;
    }
    const gAt = (x, s) => st.r*Math.min(x, s) - st.c*s;

    function draw(root){
      const d = demand(), pr = profits(d), s = st.s = clamp(st.s, 0, SMAX);
      const exact = !!d.num;
      // the best s: exact integers compared exactly, Poisson values to 1e-9
      const top = exact ? Math.max(...pr.map(q => q.G2)) : Math.max(...pr.map(q => q.v));
      const best = pr.filter(q => exact ? q.G2 === top : Math.abs(q.v - top) <= 1e-9*Math.max(1, Math.abs(top))).map(q => q.s);
      const Eg = pr[s].v, gE = gAt(d.EX, s);
      const ph = PHONE(), gh = GH(root), C = P.COL;

      // expected profit against s, and the profit at the mean demand beside it
      const vals = pr.map(q => q.v).concat(pr.map(q => gAt(d.EX, q.s)));
      const lo = Math.min(0, ...vals), hi = Math.max(1, ...vals);
      // profits are drawn shifted up by K, so the zero line is drawn here and
      // the s numbers stay under the plot even when a profit is negative
      const K = 1000, raw = (hi - lo)/4, e10 = Math.pow(10, Math.floor(Math.log10(raw)));
      const stp = [1, 2, 2.5, 5, 10].map(f => f*e10).find(v => v >= raw);
      const yt = []; for(let v = Math.ceil(lo/stp)*stp; v <= hi + 1e-9; v += stp) yt.push(+v.toFixed(6));
      const a1 = P.Axes({ w:ph ? 340 : 680, h:ph ? 250 : gh(200), xr:[X_(-0.8), X_(SMAX + 0.9)],
        yr:[K + lo - (hi - lo)*0.08, K + hi + (hi - lo)*0.42], xlabel:'s', ylabel:'\\text{profit}',
        pad:{ l:ph ? 50 : 62, r:16, t:24, b:44 }, xticksOverride:XT(0, SMAX), xtickfmt:XF,
        yticksOverride:yt.map(v => v + K), ytickfmt:v => String(+(v - K).toFixed(6)), zeroAxes:false, arrows:false });
      a1.hline(K, { color:C.axis, dash:'none', width:1.4, opacity:1 });
      pr.forEach(q => {
        const col = q.s === s ? C.h : best.includes(q.s) ? C.out : C.in;
        stems(a1, [[X_(q.s), K + q.v]], col, q.s === s, K);
        a1.point(X_(q.s) + 0.3, K + gAt(d.EX, q.s), { color:C.mid, r:4, ring:C.plate });
      });
      // the demand PMF, with the stock level marked
      const xh = Math.max(SMAX, d.xs.filter((x, i) => d.ps.slice(i).reduce((t, p) => t + p, 0) >= 0.001).pop() || 0);
      const xs2 = d.xs.filter(x => x <= xh), ps2 = xs2.map(x => d.ps[x]);
      const f2 = PFIG.pmf({ w:ph ? 340 : 680, h:ph ? 220 : gh(155), xs:xs2.map(X_), ps:ps2, xr:[X_(-0.8), X_(xh + 0.9)],
        xticks:XT(0, xh), yr:[0, Math.max(...ps2)*1.45], key:x => x - SH >= s ? 'out' : null,
        pad:{ l:ph ? 50 : 62, r:16, t:24, b:44 }, xtickfmt:XF,
        extra:ax => ax.vline(X_(s), { color:C.h, dash:'6 4', width:1.8, opacity:1 }) });
      const lg1 = `${L('in','E[g_s(X)]')}${L('mid','g_s(E[X])','lg-dot')}${L('h','\\text{chosen } s')}${L('out','\\text{best } s')}`;
      const lg2 = `${L('in','P_X(x),\\ x<s')}${L('out','x\\ge s:\\ \\text{sold out}')}`;
      root.querySelector('.plots').innerHTML = withLegend(a1.svg(), lg1, ph) + withLegend(f2, lg2, ph);

      const dem = { bak:'P_X=0.1,\\ 0.2,\\ 0.3,\\ 0.25,\\ 0.15\\ \\text{on}\\ 0,\\dots,4',
        poi:`X\\sim\\text{Poisson }(${N(st.a)})`, uni:`X\\sim\\text{uniform }(0,${st.m})` }[st.dem];
      root.querySelector('.lab-eq').innerHTML = T(`g_s(x)=r\\min(x,s)-cs,\\quad ${dem}`, true);

      const bestT = best.length > 1 ? `${best.slice(0, -1).join(',\\ ')}\\ \\text{and}\\ ${best[best.length-1]}` : String(best[0]);
      const dl = root.querySelector('.ro');
      dl.innerHTML = M(`
        <div><dt>$E[g_s(X)]$</dt><dd class="okv">${T(N(Eg))}</dd></div>
        <div><dt>$g_s(E[X])$</dt><dd>${T(N(gE))}</dd></div>
        <div><dt>Best $s$${best.length > 1 ? ' (a tie)' : ''}</dt><dd>${T(bestT)}</dd></div>
        <div><dt>$\\max_s E[g_s(X)]$</dt><dd>${T(N(pr[best[0]].v))}</dd></div>`);
      flowRO(dl, ph);

      const neg = v => v < 0 ? `(${N(v)})` : N(v);
      root.querySelector('.derive:not(.under)').innerHTML = M(`
        <div class="eq"><span class="eq-label">Expected profit at $s=${s}$</span>${
          T(`E[g_s(X)]=r\\,E[\\min(X,s)]-cs=${N(st.r)}(${N(pr[s].em)})-${N(st.c)}(${s})=${N(Eg)}`, true)}</div>
        <div class="eq"><span class="eq-label">Profit at the mean demand</span>${
          T(`g_s(E[X])=r\\min(E[X],s)-cs=${N(st.r)}\\min(${N(d.EX)},${s})-${N(st.c)}(${s})=${neg(gE)}`, true)}</div>`);
      const same = Math.abs(Eg - gE) <= 1e-9*Math.max(1, Math.abs(Eg));
      root.querySelector('.under').innerHTML = M(same
        ? `<div class="note ok"><span class="note-h">Profit at the mean</span>
            Here $g_s(E[X])=E[g_s(X)]=${N(Eg)}$. Over the values $X$ can take, $g_s(x)$ is a straight line in $x$.</div>`
        : `<div class="note err"><span class="note-h">Common error</span>
            Planning with the mean demand. Here $g_s(E[X])=${N(gE)}$, but the expected profit is $E[g_s(X)]=${N(Eg)}$. They differ because $g_s(x)$ bends at $x=s$.</div>`);

      showCtrl(root, 'a', st.dem === 'poi');
      showCtrl(root, 'm', st.dem === 'uni');
      putSlider(root, 'a', st.a); putSlider(root, 'm', st.m, String(st.m));
      putSlider(root, 'c', st.c); putSlider(root, 'r', st.r); putSlider(root, 's', s, String(s));
      pressSeg(root, 'dem', st.dem);
      fitEqs(root);
    }

    return { mount(root){
      root.innerHTML = M(SHELL(`
            <div class="lab-eq eq key" style="padding:14px 20px"></div>
            <div class="ctrls" style="grid-template-columns:repeat(${PHONE() ? 1 : 3},minmax(0,1fr))">
              <div class="ctrl" style="grid-column:${sp('1/-1') || 'auto'}"><label><span>Demand $X$</span></label>
                ${segWrap('dem', [['bak','bakery'], ['poi','Poisson $(\\alpha)$'], ['uni','uniform $(0,m)$']])}</div>
              ${slider('c', 'Cost $c$', 0.5, 10, 0.5, 3, 'cost c of one item')}
              ${slider('r', 'Price $r$', 1, 20, 0.5, 10, 'price r of one item')}
              ${slider('s', 'Stock $s$', 0, SMAX, 1, 3, 'stock level s')}
              ${slider('a', 'Mean demand $\\alpha$', 0.5, 10, 0.5, 2, 'Poisson parameter alpha', 'a', sp('1/-1'))}
              ${slider('m', 'Largest demand $m$', 1, 12, 1, 6, 'largest demand m', 'm', sp('1/-1'))}
            </div>
            <dl class="readout ro"></dl>
            <div class="derive stack"></div>`));
      root.addEventListener('input', e => { const k = e.target.dataset.v; if(!k) return;
        const v = parseFloat(e.target.value);
        if(k === 'c') st.c = clamp(Math.round(2*v)/2, 0.5, 10);
        else if(k === 'r') st.r = clamp(Math.round(2*v)/2, 1, 20);
        else if(k === 'a') st.a = clamp(Math.round(2*v)/2, 0.5, 10);
        else if(k === 'm') st.m = clamp(Math.round(v), 1, 12);
        else st.s = Math.round(v);
        draw(root); });
      root.addEventListener('click', e => { const b = e.target.closest('[data-seg=dem]'); if(!b) return;
        st.dem = b.dataset.val; draw(root); });
      draw(root);
      root.redraw = () => draw(root);
    }};
  })();

  return { MP, PM, FA, CD, AV, FN, NV, VR };
})());
