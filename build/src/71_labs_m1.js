/* ==========================================================================
   Module 1 laboratories.

   EV · Events on a sample space — two events built outcome by outcome on a
        die or an urn, the outcomes sorted into the four regions they make,
        and the set operations read off the result.
   RF · Relative frequency — a seeded run of trials and the running share of
        those in which the event occurs, against its probability.
   CP · Conditioning on two dice — two named events on the 36 outcomes and
        P(A|B) counted as a share of B.
   BY · Total probability and Bayes' rule — one two-hypothesis model under two
        names, drawn as a tree and as an area diagram.
   IN · Testing independence — P(A), P(B) and P(A∩B) inside the range the
        axioms allow, and the product rule tested exactly.

   Every card a laboratory draws follows the slide card language: a computed
   equation takes a coral tab naming what it computes, a note keeps its kind's
   tab and icon. Every number shown is computed from the definitions when the
   reader moves a control.

   Colour roles: event A takes COL.in, event B COL.mid, an intersection or a
   conditioning event COL.h, a result or a posterior COL.out, an error
   COL.err. The sample space outline is the axis tone.
   ========================================================================== */
Object.assign(LABS, (function(){
  const T = LABS.KIT.T, M = LABS.KIT.M, gcd = LABS.KIT.gcd, GH = LABS.KIT.GH;
  const P = PLOT;
  /* The one rounding every decimal in these laboratories goes through: four
     significant figures. A value that four figures hold exactly (a slider
     value such as 0.5) prints without trailing zeros; a rounded one keeps
     all four figures, so 0.020096 prints as 0.02010. */
  const sig4 = (v, s) => Math.abs(v - +s) <= 1e-12*Math.abs(v) ? String(+s) : s;
  /* A decimal as plain text, for readouts, slider values and inline TeX. */
  const N = v => !isFinite(v) ? '∞' : Math.abs(v) < 1e-12 ? '0' : sig4(v, v.toPrecision(4));

  /* The phone layout is one column, so each figure has a narrow variant. */
  const PHONE = () => APP.state.layout === 'phone';
  /* On a phone the legend is flow content under the figure. */
  const legendRow = (...items) => `<div class="legend">${items.join('')}</div>`;
  /* One legend entry: a swatch in a signal colour and a TeX label. */
  const L = (c,l,extra) => `<i class="lg-${c}${extra?' '+extra:''}">${T(l,false)}</i>`;

  /* A seeded generator (mulberry32), so a run is the same on every machine. */
  function rng(seed){
    let a = seed >>> 0;
    return function(){
      a = (a + 0x6D2B79F5) >>> 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* A reduced fraction in TeX; a denominator of 1 prints as an integer. */
  const fracTeX = (n, d, big) => {
    const g = gcd(n, d) || 1, a = n/g, b = d/g;
    return b === 1 ? String(a) : `\\${big?'':'t'}frac{${a}}{${b}}`;
  };
  /* The same fraction written with a slash, for readouts and figure labels. */
  const fracSl = (n, d) => { const g = gcd(n, d) || 1, a = n/g, b = d/g; return b === 1 ? String(a) : `${a}/${b}`; };
  /* The slash fraction followed by its decimal, unless it is an integer. */
  const fracApx = (n, d) => fracSl(n, d) + (n % d ? `\\approx${N(n/d)}` : '');
  /* A set of outcomes in TeX; the empty set is the null event. */
  const setT = a => a.length ? `\\{${a.join(',')}\\}` : '\\varnothing';
  /* A probability in TeX: four significant figures, written as a power of
     ten below 0.001. */
  const pTeX = v => {
    if(Math.abs(v) < 1e-12) return '0';
    if(Math.abs(v) >= 0.001) return N(v);
    // toExponential carries a mantissa that rounds up to 10 to the next power
    const x = v.toExponential(3), [m, e] = x.split('e');
    return `${sig4(v, x) === x ? m : String(+m)}\\times10^{${+e}}`;
  };

  /* A small drawing surface for figures that are not plots on axes. Every
     label is typeset by PLOT.texName, so it carries the figure halo. */
  function Fig(w, h){
    const g = [];
    const f2 = v => (+v).toFixed(2);
    // rectangles keep four decimals, so a sliver of an area diagram keeps its width
    const f4 = v => (+v).toFixed(4);
    const SW = 1 + (P.labelScale() - 1) * 0.75;   // stroke scale, as in PLOT
    const api = {
      w, h, sw:SW,
      rect(x, y, ww, hh, o={}){
        g.push(`<rect x="${f4(x)}" y="${f4(y)}" width="${f4(Math.max(0,ww))}" height="${f4(Math.max(0,hh))}"`
          + ` rx="${o.rx||0}" fill="${o.fill||'none'}" stroke="${o.stroke||'none'}"`
          + ` stroke-width="${f2((o.width||1.5)*SW)}"${o.dash?` stroke-dasharray="${o.dash}"`:''}/>`);
        return api;
      },
      line(x1, y1, x2, y2, o={}){
        g.push(`<line x1="${f2(x1)}" y1="${f2(y1)}" x2="${f2(x2)}" y2="${f2(y2)}"`
          + ` stroke="${o.color||P.COL.muted}" stroke-width="${f2((o.width||1.6)*SW)}" stroke-linecap="round"`
          + `${o.dash?` stroke-dasharray="${o.dash}"`:''}/>`);
        return api;
      },
      /* a closed polygon through the points [[x,y],…] */
      poly(pts, o={}){
        g.push(`<path d="M${pts.map(q => f2(q[0]) + ',' + f2(q[1])).join('L')}Z" fill="${o.fill||'none'}"`
          + ` stroke="${o.stroke||'none'}" stroke-width="${f2((o.width||1.5)*SW)}"/>`);
        return api;
      },
      circle(cx, cy, r, o={}){
        g.push(`<circle cx="${f2(cx)}" cy="${f2(cy)}" r="${f2(r)}" fill="${o.fill||'none'}"`
          + ` stroke="${o.stroke||'none'}" stroke-width="${f2((o.width||1.5)*SW)}"/>`);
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
     ones, so an equation wider than its card is set smaller here, the same
     way the stage does it. */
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

  /* =======================================================================
     EV · EVENTS ON A SAMPLE SPACE
     The reader picks the outcomes of A and of B. Each outcome is drawn in the
     region it belongs to, and every set operation is computed from the two
     membership lists.
     ======================================================================= */
  const EV = (() => {
    const SP = {
      die:{ out:[1,2,3,4,5,6], A:[2,4,6], B:[1,2,3] },
      urn:{ out:[0,1,2,3,4,5,6,7,8,9], A:[0,2,4,6,8], B:[6,7,8,9] }
    };
    let st = { space:'die', A:new Set(SP.die.A), B:new Set(SP.die.B) };

    /* The figure: the sample space S, event A over the left two thirds,
       event B over the right two thirds, and a strip for outcomes in neither. */
    function figure(S, A, B, ph, gh){
      const C = P.COL, LS = P.labelScale();
      const w = ph ? 360 : 680, m = 12;
      const r = ph ? 15 : 17, pitch = 2*r + (ph ? 8 : 12);
      const xi = m + 14, xe = w - m - 14, cw = (xe - xi)/3;
      // chip grid in one region, sized for the whole sample space
      const nc = Math.max(1, Math.floor((cw - 16)/pitch));
      const NMAXO = 10;                            // the urn, the larger sample space
      const rowsR = Math.ceil(NMAXO / nc);
      const labRes = (ph ? 30 : 30) * LS;          // region name at the foot of each column
      const boxTop = 76, boxNeed = 24 + rowsR*pitch + labRes;
      // the strip for (A u B)^c: name at the left on the wide stage, above on a phone
      const lw = ph ? 0 : 120;
      const ncN = Math.max(1, Math.floor((xe - xi - lw - 8)/pitch));
      const rowsN = Math.ceil(NMAXO / ncN);
      const stripName = ph ? 26*LS : 0;
      const stripNeed = stripName + rowsN*pitch + 14;
      const base = boxTop + boxNeed + 10 + 16 + stripNeed + 10 + m;
      const h = ph ? base : Math.max(base, gh(base));
      const extra = h - base;
      const boxH = boxNeed + extra*0.8;
      const stripTop = boxTop + boxH + 10 + 16;
      const stripH = stripNeed + extra*0.2;

      const f = Fig(w, h);
      // event A and event B as tinted, outlined rectangles; B sits 10 lower
      f.rect(xi, boxTop, 2*cw, boxH, { fill:C.dec.in });
      f.rect(xi + cw, boxTop + 10, 2*cw, boxH, { fill:C.dec.mid });
      f.rect(xi, boxTop, 2*cw, boxH, { stroke:C.in, width:2.2, rx:6 });
      f.rect(xi + cw, boxTop + 10, 2*cw, boxH, { stroke:C.mid, width:2.2, rx:6 });
      // the sample space, in the axis tone
      f.rect(m, 34, w - 2*m, h - 34 - m, { stroke:C.axis, width:1.5, rx:4 });
      f.tex('S', m + 2, 26, { anchor:'start', size:17 });
      f.tex('A', xi + 6, boxTop - 9, { anchor:'start', size:17, color:C.in });
      f.tex('B', xe - 6, boxTop + 1, { anchor:'end', size:17, color:C.mid });

      // one chip per outcome, in the colour of its region
      const chip = (o, cx, cy, col) => {
        f.circle(cx, cy, r, { fill:C.plate, stroke:col, width:2 });
        f.tex(String(o), cx, cy + 0.56*16*LS, { size:16 });
      };
      const place = (list, x0, x1, y0, y1, cols, col) => {
        if(!list.length) return;
        const rows = Math.ceil(list.length / cols), used = Math.min(list.length, cols);
        const cx0 = (x0 + x1)/2 - (used - 1)*pitch/2;
        const cy0 = (y0 + y1)/2 - (rows - 1)*pitch/2;
        list.forEach((o, i) => chip(o, cx0 + (i % cols)*pitch, cy0 + Math.floor(i/cols)*pitch, col));
      };
      const onlyA = S.filter(o => A.has(o) && !B.has(o));
      const both  = S.filter(o => A.has(o) && B.has(o));
      const onlyB = S.filter(o => !A.has(o) && B.has(o));
      const none  = S.filter(o => !A.has(o) && !B.has(o));
      const cy0 = boxTop + 20, cy1 = boxTop + boxH - labRes;
      place(onlyA, xi, xi + cw, cy0, cy1, nc, C.in);
      place(both,  xi + cw, xi + 2*cw, cy0, cy1, nc, C.h);
      place(onlyB, xi + 2*cw, xe, cy0, cy1, nc, C.mid);
      // region names at the foot of each column
      const ny = boxTop + boxH - 10;
      f.tex('A-B', xi + cw/2, ny, { size:15, color:C.muted });
      f.tex('A\\cap B', xi + 1.5*cw, ny, { size:15, color:C.muted });
      f.tex('B-A', xi + 2.5*cw, ny + 6, { size:15, color:C.muted });
      // outcomes in neither event
      if(ph){
        f.tex('(A\\cup B)^{c}', xi, stripTop + 20*LS, { anchor:'start', size:15, color:C.muted });
        place(none, xi, xe, stripTop + stripName, stripTop + stripH, ncN, C.axis);
      } else {
        f.tex('(A\\cup B)^{c}', xi, stripTop + stripH/2 + 7, { anchor:'start', size:15, color:C.muted });
        place(none, xi + lw, xe, stripTop, stripTop + stripH, ncN, C.axis);
      }
      return f.svg();
    }

    /* the two rows of membership buttons, rebuilt only when S changes */
    function rows(root){
      ['A','B'].forEach(E => {
        root.querySelector(`[data-row="${E}"]`).innerHTML = SP[st.space].out
          .map(o => `<button data-mem="${E}" data-o="${o}" aria-pressed="false" aria-label="outcome ${o} in ${E}">${o}</button>`).join('');
      });
    }

    function draw(root){
      const S = SP[st.space].out, A = st.A, B = st.B;
      const inA = o => A.has(o), inB = o => B.has(o);
      // every operation from its definition on the two membership lists
      const U    = S.filter(o => inA(o) || inB(o));
      const I    = S.filter(o => inA(o) && inB(o));
      const AmB  = S.filter(o => inA(o) && !inB(o));
      const BmA  = S.filter(o => inB(o) && !inA(o));
      const Ac   = S.filter(o => !inA(o));
      const Bc   = S.filter(o => !inB(o));
      const UC   = S.filter(o => !U.includes(o));                 // complement of the union
      const AcBc = Ac.filter(o => Bc.includes(o));                // intersection of the complements
      const same = UC.join(',') === AcBc.join(',');

      const ph = PHONE(), gh = GH(root);
      const fig = figure(S, A, B, ph, gh);
      const lg = `${L('in','A')}${L('mid','B')}${L('h','A\\cap B','lg-dot')}`;
      root.querySelector('.plots').innerHTML = ph
        ? `<div class="plot-wrap">${fig}</div>${legendRow(lg)}`
        : `<div class="plot-wrap">${fig}<div class="legend in-plot">${lg}</div></div>`;

      const ro = [['A\\cup B',U],['A\\cap B',I],['A-B',AmB],['B-A',BmA],['A^{c}',Ac],['B^{c}',Bc]];
      const dl = root.querySelector('.ro');
      dl.style.gridTemplateColumns = ph ? 'minmax(0,1fr)' : 'repeat(2,minmax(0,1fr))';
      dl.innerHTML = ro.map(([k,v]) => `<div><dt>${T(k)}</dt><dd>${T(setT(v))}</dd></div>`).join('');

      const excl = I.length === 0;
      root.querySelector('.under').innerHTML = M(`
        <div class="eq"><span class="eq-label">De Morgan’s law, ${same?'both sides agree':'sides differ'}</span>${
          T(`\\begin{aligned}(A\\cup B)^{c}&=${setT(UC)}\\\\A^{c}\\cap B^{c}&=${setT(AcBc)}\\end{aligned}`, true)}</div>`);
      root.querySelector('.derive:not(.under)').innerHTML = M(`
        <div class="note ${excl?'ok':'def'}"><span class="note-h">${excl?'Mutually exclusive':'Not mutually exclusive'}</span>${
          excl
          ? `$A\\cap B=\\varnothing$, so $A$ and $B$ cannot occur together.`
          : `$A$ and $B$ occur together for every outcome in $A\\cap B$.`}</div>`);

      pressSeg(root, 'space', st.space);
      root.querySelectorAll('[data-mem]').forEach(b => {
        const set = b.dataset.mem === 'A' ? A : B;
        b.setAttribute('aria-pressed', String(set.has(+b.dataset.o)));
      });
      fitEqs(root);
    }

    return { mount(root){
      root.innerHTML = M(`
        <div class="cols c-7-5" style="gap:44px">
          <div class="col stack"><div class="plots" style="display:flex;flex-direction:column;gap:6px"></div>
            <div class="derive stack under"></div></div>
          <div class="col stack">
            <div class="ctrls one">
              <div class="ctrl"><label>Sample space <span class="seg">
                <button data-seg="space" data-val="die">one die</button>
                <button data-seg="space" data-val="urn">urn, balls 0 to 9</button></span></label></div>
              <div class="ctrl"><div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">
                <label><span>Outcomes in $A$</span></label><span class="seg" data-row="A" style="flex-wrap:wrap"></span></div></div>
              <div class="ctrl"><div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">
                <label><span>Outcomes in $B$</span></label><span class="seg" data-row="B" style="flex-wrap:wrap"></span></div></div>
            </div>
            <dl class="readout ro"></dl>
            <div class="derive stack"></div>
          </div></div>`);
      root.addEventListener('click', e => {
        const s = e.target.closest('[data-seg=space]');
        if(s){
          if(s.dataset.val !== st.space){
            st.space = s.dataset.val;
            st.A = new Set(SP[st.space].A); st.B = new Set(SP[st.space].B);
            rows(root);
          }
          draw(root); return;
        }
        const b = e.target.closest('[data-mem]'); if(!b) return;
        const set = b.dataset.mem === 'A' ? st.A : st.B, o = +b.dataset.o;
        if(set.has(o)) set.delete(o); else set.add(o);
        draw(root);
      });
      rows(root);
      draw(root);
      root.redraw = () => draw(root);
    }};
  })();

  /* =======================================================================
     RF · RELATIVE FREQUENCY
     Trial i is a success when u_i < p, with u_i from one seeded stream per
     run. Changing p or N reuses the same draws, so only the parameter moves.
     ======================================================================= */
  const RF = (() => {
    const NS = [10,20,50,100,200,500,1000,2000,5000], NMAX = 5000;
    const SEED = { '1':20261201, '2':20261202, '3':20261203 };
    const cache = {};
    const stream = s => cache[s] || (cache[s] = (() => {
      const r = rng(SEED[s]); const u = new Float64Array(NMAX);
      for(let i=0;i<NMAX;i++) u[i] = r();
      return u; })());
    let st = { p:0.3, ni:6, seed:'1' };

    function draw(root){
      const p = st.p, Nn = NS[st.ni], u = stream(st.seed);
      // running count, running share, and how often the gap grew or left the band
      const share = new Float64Array(Nn + 1);
      let c = 0, grew = 0, outside = 0, prev = null;
      for(let n=1;n<=Nn;n++){
        if(u[n-1] < p) c++;
        share[n] = c/n;
        const gap = Math.abs(share[n] - p);
        if(prev !== null && gap > prev + 1e-12) grew++;
        prev = gap;
        if(gap > Math.sqrt(p*(1-p)/n) + 1e-12) outside++;
      }
      const fN = c/Nn, gapN = Math.abs(fN - p);

      const ph = PHONE(), gh = GH(root);
      const lx = Math.log10(Nn);
      // decade ticks on the log axis, plus N itself when it is not a decade
      const xt = [1e-9]; for(let k=1;k<=Math.floor(lx+1e-9);k++) xt.push(k);
      if(Math.abs(lx - Math.round(lx)) > 1e-9) xt.push(lx);
      const a = P.Axes({w:ph?320:680, h:ph?300:gh(320), xr:[0,lx], yr:[0,1],
        xlabel:'n\\;(\\text{log scale})', ylabel:'n_A/n',
        pad:{l:ph?44:56,r:ph?18:26,t:24,b:40}, xticksOverride:xt,
        xtickfmt:v=>String(Math.round(Math.pow(10,v))), ytarget:4});
      // the band p +- sqrt(p(1-p)/n), clipped to [0,1], drawn under the axes
      const ns = []; for(let i=0;i<=240;i++){ const n = Math.pow(10, lx*i/240); ns.push(n); }
      const up = ns.map(n => [a.sx(Math.log10(n)), a.sy(Math.min(1, p + Math.sqrt(p*(1-p)/n)))]);
      const dn = ns.map(n => [a.sx(Math.log10(n)), a.sy(Math.max(0, p - Math.sqrt(p*(1-p)/n)))]).reverse();
      a.under(`<path d="M${up.concat(dn).map(q=>q[0].toFixed(2)+','+q[1].toFixed(2)).join('L')}Z" fill="${P.COL.dec.out}" stroke="none"/>`);
      a.hline(p, {color:P.COL.out, dash:'8 6', width:1.8, opacity:1});
      const pts = []; for(let n=1;n<=Nn;n++) pts.push([Math.log10(n), share[n]]);
      a.poly(pts, {color:P.COL.in, width:2});

      const lg = `${L('in','n_A/n')}${L('out','p','lg-dash')}`;
      root.querySelector('.plots').innerHTML = ph
        ? `<div class="plot-wrap">${a.svg()}</div>${legendRow(lg)}`
        : `<div class="plot-wrap">${a.svg()}<div class="legend in-plot">${lg}</div></div>`;

      root.querySelector('.lab-eq').innerHTML =
        T(`P(A)=p=${N(p)},\\quad N=${Nn}`, true);

      root.querySelector('.ro').innerHTML = M(`
        <div><dt>Count $n_A$</dt><dd>${c}</dd></div>
        <div><dt>Share $n_A/N$</dt><dd>${N(fN)}</dd></div>
        <div><dt>$p$</dt><dd>${N(p)}</dd></div>
        <div><dt>Gap $|n_A/N-p|$</dt><dd>${N(gapN)}</dd></div>`);

      root.querySelector('.derive:not(.under)').innerHTML = M(`
        <div class="eq"><span class="eq-label">Relative frequency</span>${
          T(`\\frac{n_A}{N}=\\frac{${c}}{${Nn}}=${N(fN)}`, true)}</div>
        <div class="note warn"><span class="note-h">Not a steady approach</span>
          The gap $|n_A/n-p|$ grew at ${grew} of the ${Nn-1} steps of this run. The share settles near $p$ only as $n$ becomes large.</div>`);
      root.querySelector('.under').innerHTML = M(`
        <div class="note def"><span class="note-h">Typical spread</span>
          The shaded band is $p\\pm\\sqrt{p(1-p)/n}$. It is a typical spread, not a guarantee: the share lies outside it at ${outside} of the ${Nn} trials.</div>`);

      root.querySelector('[data-v=p]').value = st.p;
      root.querySelector('[data-out=p]').textContent = N(st.p);
      root.querySelector('[data-v=ni]').value = st.ni;
      root.querySelector('[data-out=ni]').textContent = String(Nn);
      pressSeg(root, 'seed', st.seed);
      fitEqs(root);
    }

    return { mount(root){
      root.innerHTML = M(`
        <div class="cols c-7-5" style="gap:44px">
          <div class="col stack"><div class="plots" style="display:flex;flex-direction:column;gap:6px"></div>
            <div class="derive stack under"></div></div>
          <div class="col stack">
            <div class="lab-eq eq key" style="padding:14px 20px"></div>
            <div class="ctrls">
              <div class="ctrl"><label><span>Probability $p$</span> <span class="val" data-out="p">0.3</span></label>
                <input type="range" data-v="p" min="0.05" max="0.95" step="0.01" value="0.3"></div>
              <div class="ctrl"><label><span>Trials $N$</span> <span class="val" data-out="ni">1000</span></label>
                <input type="range" data-v="ni" min="0" max="8" step="1" value="6"></div>
              <div class="ctrl" style="grid-column:1/-1"><label>Run <span class="seg">
                <button data-seg="seed" data-val="1">run 1</button>
                <button data-seg="seed" data-val="2">run 2</button>
                <button data-seg="seed" data-val="3">run 3</button></span></label></div>
            </div>
            <dl class="readout ro"></dl>
            <div class="derive stack"></div>
          </div></div>`);
      root.addEventListener('input', e => { const k = e.target.dataset.v; if(!k) return;
        st[k] = k === 'ni' ? parseInt(e.target.value,10) : parseFloat(e.target.value); draw(root); });
      root.addEventListener('click', e => { const b = e.target.closest('[data-seg=seed]'); if(!b) return;
        st.seed = b.dataset.val; draw(root); });
      draw(root);
      root.redraw = () => draw(root);
    }};
  })();

  /* =======================================================================
     CP · CONDITIONING ON TWO DICE
     X is the first die and Y the second. Each event is a named rule with at
     most one parameter; its outcomes are found by testing all 36 pairs.
     ======================================================================= */
  const CP = (() => {
    const K = [
      { id:'sum',   seg:'X{+}Y{=}s',     ev:v=>`X+Y=${v}`,          par:'s', lo:2, hi:13, def:7, f:(x,y,v)=>x+y===v },
      { id:'sumge', seg:'X{+}Y{\\ge}s', ev:v=>`X+Y\\ge ${v}`,      par:'s', lo:2, hi:13, def:9, f:(x,y,v)=>x+y>=v },
      { id:'first', seg:'X{=}k',         ev:v=>`X=${v}`,            par:'k', lo:1, hi:6,  def:3, f:(x,y,v)=>x===v },
      { id:'even',  seg:'Y\\,\\text{even}', ev:()=>`Y\\ \\text{even}`, par:null, f:(x,y)=>y%2===0 },
      { id:'dbl',   seg:'X{=}Y',         ev:()=>`X=Y`,              par:null, f:(x,y)=>x===y },
      { id:'max',   seg:'\\max{\\ge}k', ev:v=>`\\max(X,Y)\\ge ${v}`, par:'k', lo:1, hi:6, def:5, f:(x,y,v)=>Math.max(x,y)>=v },
      { id:'diff',  seg:'|X{-}Y|{\\le}d', ev:v=>`|X-Y|\\le ${v}`,  par:'d', lo:0, hi:5,  def:1, f:(x,y,v)=>Math.abs(x-y)<=v }
    ];
    const kind = id => K.find(k => k.id === id);
    let st = { A:{ k:'sumge', v:9 }, B:{ k:'first', v:6 } };

    /* the 36 outcomes of one event, as a membership grid g[x][y] */
    const grid = E => { const k = kind(E.k), g = [];
      for(let x=1;x<=6;x++){ g[x] = []; for(let y=1;y<=6;y++) g[x][y] = k.f(x, y, E.v); }
      return g; };

    function figure(gA, gB, pr, ph, gh){
      const C = P.COL, LS = P.labelScale();
      const w = ph ? 360 : 680;
      const top = 46, bot = 66, left = ph ? 50 : 62;
      const h = ph ? 0 : gh(340);
      // grid side: the height on the wide stage (capped), the width on a phone
      const side = ph ? w - left - 24 : Math.min(360, h - top - bot);
      const H = ph ? top + side + bot + 3*70 + 8 : h;
      const x0 = left, y0 = ph ? top : top + (h - top - bot - side)/2, c = side/6;
      const f = Fig(w, H);
      for(let x=1;x<=6;x++) for(let y=1;y<=6;y++){
        const rx = x0 + (x-1)*c, ry = y0 + (6-y)*c;
        // B shaded violet, A framed cyan, A and B together marked with an amber disc
        if(gB[x][y]) f.rect(rx + 1.5, ry + 1.5, c - 3, c - 3, { fill:C.dec.mid, stroke:C.mid, width:1.2 });
        else f.rect(rx + 1.5, ry + 1.5, c - 3, c - 3, { stroke:C.rule, width:1 });
        if(gA[x][y]) f.rect(rx + 6, ry + 6, c - 12, c - 12, { stroke:C.in, width:2.4, rx:3 });
        if(gA[x][y] && gB[x][y]) f.circle(rx + c/2, ry + c/2, c*0.15, { fill:C.h });
      }
      f.rect(x0, y0, side, side, { stroke:C.axis, width:1.5 });
      // die faces along both edges, and the names of the two dice
      for(let k=1;k<=6;k++){
        f.tex(String(k), x0 + (k-0.5)*c, y0 + side + 24*LS, { size:15, color:C.muted });
        f.tex(String(k), x0 - 10, y0 + (6.5-k)*c + 6*LS, { anchor:'end', size:15, color:C.muted });
      }
      f.tex('\\text{first die } X', x0 + side, y0 + side + 52*LS, { anchor:'end', size:16 });
      f.tex('\\text{second die } Y', x0, y0 - 14, { anchor:'start', size:16 });

      // bars for P(A), P(B) and P(A|B) on a common [0,1] scale
      const bx0 = ph ? x0 : x0 + side + 54, bx1 = w - 18;
      const by0 = ph ? y0 + side + bot + 10 : y0 + side/2 - 105;
      const bars = [
        { lab:`P(A)=${pr.pA}`, v:pr.vA, col:C.in },
        { lab:`P(B)=${pr.pB}`, v:pr.vB, col:C.mid },
        { lab:pr.vAB==null ? 'P(A\\mid B)\\ \\text{undefined}' : `P(A\\mid B)=${pr.pAB}`, v:pr.vAB, col:C.out }
      ];
      bars.forEach((b, i) => {
        const yb = by0 + i*70;
        f.tex(b.lab, bx0, yb + 24*LS, { anchor:'start', size:16, color:C.ink });
        f.rect(bx0, yb + 34*LS, bx1 - bx0, 16, { stroke:C.rule, width:1 });
        if(b.v) f.rect(bx0, yb + 34*LS, (bx1 - bx0)*b.v, 16, { fill:b.col });
      });
      return f.svg();
    }

    function draw(root){
      const kA = kind(st.A.k), kB = kind(st.B.k);
      // clamp each parameter into the range of its rule
      [['A',kA],['B',kB]].forEach(([E,k]) => { if(k.par) st[E].v = Math.max(k.lo, Math.min(k.hi, st[E].v)); });
      const gA = grid(st.A), gB = grid(st.B);
      let nA = 0, nB = 0, nAB = 0;
      for(let x=1;x<=6;x++) for(let y=1;y<=6;y++){
        if(gA[x][y]) nA++; if(gB[x][y]) nB++; if(gA[x][y] && gB[x][y]) nAB++; }
      const vAB = nB ? nAB/nB : null;
      const pr = { pA:fracSl(nA,36), pB:fracSl(nB,36), pAB: nB ? fracSl(nAB,nB) : '',
                   vA:nA/36, vB:nB/36, vAB };

      const ph = PHONE(), gh = GH(root);
      const lg = `${L('in','A')}${L('mid','B')}${L('h','A\\cap B','lg-dot')}`;
      const fig = figure(gA, gB, pr, ph, gh);
      root.querySelector('.plots').innerHTML = ph
        ? `<div class="plot-wrap">${fig}</div>${legendRow(lg)}`
        : `<div class="plot-wrap">${fig}<div class="legend in-plot">${lg}</div></div>`;

      const evA = kA.ev(st.A.v), evB = kB.ev(st.B.v);
      root.querySelector('.lab-eq').innerHTML = T(`A=\\{${evA}\\},\\quad B=\\{${evB}\\}`, true);

      const dl = root.querySelector('.ro');
      dl.style.gridTemplateColumns = ph ? 'repeat(2,minmax(0,1fr))' : 'repeat(3,minmax(0,1fr))';
      dl.innerHTML = M(`
        <div><dt>$|B|$</dt><dd>${nB}</dd></div>
        <div><dt>$|A\\cap B|$</dt><dd>${nAB}</dd></div>
        <div><dt>$P(A\\cap B)$</dt><dd>${T(fracApx(nAB,36))}</dd></div>
        <div><dt>$P(B)$</dt><dd>${T(fracApx(nB,36))}</dd></div>
        <div><dt>$P(A\\mid B)$</dt><dd class="${nB?'okv':'warnv'}">${nB
          ? T(fracApx(nAB,nB)) : T('\\text{undefined}')}</dd></div>
        <div><dt>$P(A)$</dt><dd>${T(fracApx(nA,36))}</dd></div>`);

      let note;
      if(!nB){
        note = `<div class="note err"><span class="note-h">Conditioning on an impossible event</span>
          $B$ holds no outcome, so $P(B)=0$. The definition $P(A\\mid B)=P(A\\cap B)/P(B)$ needs $P(B)>0$, so $P(A\\mid B)$ is not defined.</div>`;
      } else {
        // compare P(A|B) with P(A) exactly: nAB/nB against nA/36
        const cmp = Math.sign(36*nAB - nA*nB);
        note = cmp > 0
          ? `<div class="note ok"><span class="note-h">Effect of conditioning</span>
              $P(A\\mid B)=${N(vAB)}$ is larger than $P(A)=${N(nA/36)}$. Knowing that $B$ occurred makes $A$ more likely.</div>`
          : cmp < 0
          ? `<div class="note warn"><span class="note-h">Effect of conditioning</span>
              $P(A\\mid B)=${N(vAB)}$ is smaller than $P(A)=${N(nA/36)}$. Knowing that $B$ occurred makes $A$ less likely.</div>`
          : `<div class="note def"><span class="note-h">Effect of conditioning</span>
              $P(A\\mid B)=P(A)=${fracSl(nA,36)}$. Knowing that $B$ occurred leaves the probability of $A$ unchanged.</div>`;
      }
      const eq = nB
        ? `P(A\\mid B)=\\frac{|A\\cap B|}{|B|}=\\frac{${nAB}}{${nB}}`
          + (gcd(nAB,nB) > 1 || nAB === 0 ? `=${fracTeX(nAB,nB,true)}` : '')     // reduced form, when it differs
          + (nAB % nB ? `\\approx${N(vAB)}` : '')                              // decimal, when not an integer
        : `P(B)=\\frac{|B|}{36}=0,\\quad\\text{so } P(A\\mid B)\\text{ is undefined}`;
      root.querySelector('.derive:not(.under)').innerHTML = M(`
        <div class="eq"><span class="eq-label">Conditional probability</span>${T(eq, true)}</div>`);
      root.querySelector('.under').innerHTML = M(note);

      pressSeg(root, 'ka', st.A.k); pressSeg(root, 'kb', st.B.k);
      [['A','va',kA],['B','vb',kB]].forEach(([E,key,k]) => {
        const s = root.querySelector(`[data-v=${key}]`);
        if(k.par){ s.min = k.lo; s.max = k.hi; s.disabled = false; s.value = st[E].v; }
        else { s.disabled = true; }
        root.querySelector(`[data-out=${key}]`).textContent = k.par ? String(st[E].v) : '—';
        root.querySelector(`[data-name=${key}]`).innerHTML = k.par ? T(k.par) : '';
      });
      fitEqs(root);
    }

    return { mount(root){
      const ph = PHONE();
      const bst = ph ? 'flex:1 1 24%;padding:8px 4px' : 'padding:6px 12px';
      const segs = name => K.map(k => `<button data-seg="${name}" data-val="${k.id}" style="${bst}">$${k.seg}$</button>`).join('');
      root.innerHTML = M(`
        <div class="cols c-7-5" style="gap:44px">
          <div class="col stack"><div class="plots" style="display:flex;flex-direction:column;gap:6px"></div>
            <div class="derive stack under"></div></div>
          <div class="col stack">
            <div class="lab-eq eq key" style="padding:14px 20px"></div>
            <div class="ctrls">
              <div class="ctrl" style="grid-column:1/-1"><label><span>Event $A$</span></label>
                <span class="seg" style="flex-wrap:wrap;${ph?'display:flex':'width:fit-content'}">${segs('ka')}</span></div>
              <div class="ctrl" style="grid-column:1/-1"><label><span>Event $B$</span></label>
                <span class="seg" style="flex-wrap:wrap;${ph?'display:flex':'width:fit-content'}">${segs('kb')}</span></div>
              <div class="ctrl"><label><span>Parameter <span data-name="va"></span> of $A$</span> <span class="val" data-out="va">9</span></label>
                <input type="range" data-v="va" min="2" max="13" step="1" value="9"></div>
              <div class="ctrl"><label><span>Parameter <span data-name="vb"></span> of $B$</span> <span class="val" data-out="vb">6</span></label>
                <input type="range" data-v="vb" min="1" max="6" step="1" value="6"></div>
            </div>
            <dl class="readout ro"></dl>
            <div class="derive stack"></div>
          </div></div>`);
      root.addEventListener('input', e => { const k = e.target.dataset.v; if(!k) return;
        const E = k === 'va' ? 'A' : 'B';
        if(!kind(st[E].k).par) return;
        st[E].v = parseInt(e.target.value,10); draw(root); });
      root.addEventListener('click', e => { const b = e.target.closest('[data-seg=ka],[data-seg=kb]'); if(!b) return;
        const E = b.dataset.seg === 'ka' ? 'A' : 'B';
        if(st[E].k !== b.dataset.val){ st[E].k = b.dataset.val; const k = kind(st[E].k); if(k.par) st[E].v = k.def; }
        draw(root); });
      draw(root);
      root.redraw = () => draw(root);
    }};
  })();

  /* =======================================================================
     BY · TOTAL PROBABILITY AND BAYES' RULE
     One model, two names. A hypothesis H with prior P(H), and an observed
     event o with likelihoods P(o|H) and P(o|H^c). The channel reads H as
     X=0 and o as Y=y; the screening test reads H as the condition and o as
     the result.
     ======================================================================= */
  const BY = (() => {
    const PREV = [0.0001,0.0002,0.0005,0.001,0.002,0.005,0.01,0.02,0.05,0.1,0.2,0.3,0.5];
    const CTX = {
      ch:{ H:'X=0', Hc:'X=1', obs:{ a:'Y=0', b:'Y=1' }, segObs:{ a:'$Y=0$', b:'$Y=1$' }, nodeW:58,
           pr:{ min:0.01, max:0.99, step:0.01, lab:'Prior $P(X=0)$' },
           c1:{ min:0, max:0.5, step:0.01, lab:'$\\varepsilon_0=P(Y=1\\mid X=0)$' },
           c2:{ min:0, max:0.5, step:0.01, lab:'$\\varepsilon_1=P(Y=0\\mid X=1)$' },
           // P(o|H) and P(o|H^c) from the two crossover probabilities
           like:(s,o) => o==='a' ? [1 - s.c1, s.c2] : [s.c1, 1 - s.c2] },
      sc:{ H:'H', Hc:'H^{c}', obs:{ a:'+', b:'-' }, segObs:{ a:'$+$', b:'$-$' }, nodeW:30,
           pr:{ min:0, max:PREV.length-1, step:1, lab:'Prevalence $P(H)$' },
           c1:{ min:0.5, max:1, step:0.005, lab:'Sensitivity $P(+\\mid H)$' },
           c2:{ min:0, max:0.3, step:0.005, lab:'False positive $P(+\\mid H^{c})$' },
           like:(s,o) => o==='a' ? [s.c1, s.c2] : [1 - s.c1, 1 - s.c2] }
    };
    let st = { ctx:'ch',
      ch:{ pr:0.5, c1:0.1, c2:0.2, obs:'a' },
      sc:{ pr:6, c1:0.95, c2:0.05, obs:'a' } };
    const prior = () => st.ctx === 'sc' ? PREV[st.sc.pr] : st.ch.pr;

    /* the tree: prior branches, then the two outcomes under each hypothesis */
    function tree(cx, s, pi, ph, gh){
      const C = P.COL, LS = P.labelScale();
      const w = ph ? 440 : 680, h = ph ? 260 : gh(200);
      const f = Fig(w, h);
      const rowH = (h - 16)/4, ly = i => 8 + (i + 0.5)*rowH;
      const yH = (ly(0) + ly(1))/2, yHc = (ly(2) + ly(3))/2;
      const X = ph ? { root:10, l1:110, node:118, v:206, l2:300, leaf:308 }
                   : { root:14, l1:180, node:188, v:262, l2:446, leaf:454 };
      const o = s.obs;
      const lH  = cx.like(s, 'a'), lHo = cx.like(s, 'b');
      // the four leaves: hypothesis, outcome, conditional, path probability
      const leaves = [
        { h:cx.H,  o:cx.obs.a, key:'a', q:lH[0],  p:pi*lH[0] },
        { h:cx.H,  o:cx.obs.b, key:'b', q:lHo[0], p:pi*lHo[0] },
        { h:cx.Hc, o:cx.obs.a, key:'a', q:lH[1],  p:(1-pi)*lH[1] },
        { h:cx.Hc, o:cx.obs.b, key:'b', q:lHo[1], p:(1-pi)*lHo[1] }];
      const fs = 15, mid = y => y + 0.42*16*LS;
      // root and the two prior branches
      f.line(X.root, yH, X.root, yHc, { color:C.muted });
      f.line(X.root, yH, X.l1, yH, { color:C.muted });
      f.line(X.root, yHc, X.l1, yHc, { color:C.muted });
      f.circle(X.root, (yH + yHc)/2, 4, { fill:C.muted });
      f.tex(ph ? pTeX(pi) : `P(${cx.H})=${pTeX(pi)}`, X.root + 10, yH - 9, { anchor:'start', size:fs, color:C.in });
      f.tex(ph ? pTeX(1-pi) : `P(${cx.Hc})=${pTeX(1-pi)}`, X.root + 10, yHc - 9, { anchor:'start', size:fs, color:C.ink });
      f.tex(cx.H, X.node, mid(yH), { anchor:'start', size:16, color:C.in });
      f.tex(cx.Hc, X.node, mid(yHc), { anchor:'start', size:16 });
      [[yH,0,1],[yHc,2,3]].forEach(([yn,i0,i1]) => {
        f.line(X.node + cx.nodeW*LS, yn, X.v, yn, { color:C.muted });
        f.line(X.v, ly(i0), X.v, ly(i1), { color:C.muted });
      });
      // conditional branches; the observed ones are drawn heavier, in the
      // colour of the area they lead to
      leaves.forEach((L2, i) => {
        const y = ly(i), seen = L2.key === o;
        const col = seen ? (i < 2 ? C.out : C.h) : C.muted;
        f.line(X.v, y, X.l2, y, { color:col, width:seen ? 3 : 1.6 });
        f.tex(ph ? pTeX(L2.q) : `P(${L2.o}\\mid ${L2.h})=${pTeX(L2.q)}`, X.v + 10, y - 9,
          { anchor:'start', size:fs, color:C.ink });
        f.tex(ph ? pTeX(L2.p) : `P(${L2.h}\\cap ${L2.o})=${pTeX(L2.p)}`, X.leaf, mid(y),
          { anchor:'start', size:fs, color:seen ? col : C.muted });
      });
      return f.svg();
    }

    /* the area diagram: one column per hypothesis, width = its prior, and the
       observed part of each column at the foot, height = its likelihood */
    function area(cx, s, pi, ph, gh){
      const C = P.COL, LS = P.labelScale();
      const w = ph ? 360 : 680, h = ph ? 230 : gh(160);
      const f = Fig(w, h);
      const x0 = ph ? 16 : 30, x1 = w - (ph ? 16 : 30), y0 = 40, y1 = h - 40*LS;
      const W = x1 - x0, H = y1 - y0;
      const [a, b] = cx.like(s, s.obs);
      const oT = cx.obs[s.obs];
      // exact geometry: column width = prior, filled height = likelihood
      const wH = pi*W, xm = x0 + wH;
      const cols = [
        { x:x0, ww:wH, q:a, p:pi*a, fill:C.dec.out, stroke:C.out, name:cx.H },
        { x:xm, ww:W - wH, q:b, p:(1-pi)*b, fill:C.dec.h, stroke:C.h, name:cx.Hc }];
      const sw = 1.6*f.sw;                       // drawn width of an outline
      let tiny = null;                           // a filled part too small to see
      cols.forEach(c => {
        const hh = c.q*H;
        if(c.ww > 0) f.rect(c.x, y0, c.ww, H - hh, { stroke:C.rule, width:1 });
        if(hh > 0 && c.ww > 0){
          const thin = Math.min(c.ww, hh);
          // the fill carries the area; the outline sits inside it, so it adds none
          if(thin > 2*sw){
            f.rect(c.x, y1 - hh, c.ww, hh, { fill:c.fill });
            f.rect(c.x + sw/2, y1 - hh + sw/2, c.ww - sw, hh - sw, { stroke:c.stroke, width:1.6 });
          } else {
            // thinner than its outline: a solid fill at the exact size
            f.rect(c.x, y1 - hh, c.ww, hh, { fill:c.stroke });
            if(thin < 1.5 && !tiny) tiny = c;            // too thin to see; the H part first
          }
        }
        // the path probability inside its rectangle when there is room for it
        if(c.ww > 96 && hh > 30*LS) f.tex(pTeX(c.p), c.x + c.ww/2, y1 - hh/2 + 0.42*15*LS, { size:15 });
        f.tex(c.name, c.x + c.ww/2, h - 12*LS, { size:16, color:C.ink });
      });
      f.rect(x0, y0, W, H, { stroke:C.axis, width:1.5 });
      // a part too thin to see gets a marker on the frame above it, and a key
      // at the top left gives its probability; the marker shows where the part
      // is, not its size
      if(tiny){
        const xc = tiny.x + tiny.ww/2, tb = y0 - 14*LS;
        const tri = (x, yTip, s) => f.poly([[x - s, yTip - 1.6*s], [x + s, yTip - 1.6*s], [x, yTip]], { fill:tiny.stroke });
        tri(xc, y0 - 1, 5);                                   // the marker
        tri(x0 + 5, tb - 2, 5);                               // its key
        // the phone figure is narrow, so its key drops the word "marker"
        f.tex(`\\text{${ph ? 'not to scale' : 'marker, not to scale'}: }P(${tiny.name}\\cap ${oT})=${pTeX(tiny.p)}`,
          x0 + 16, tb, { anchor:'start', size:ph ? 13 : 14, color:C.ink });
      }
      return f.svg();
    }

    function draw(root){
      const cx = CTX[st.ctx], s = st[st.ctx], pi = prior();
      const [a, b] = cx.like(s, s.obs);
      const oT = cx.obs[s.obs];
      // law of total probability, then Bayes' rule
      const tot = a*pi + b*(1 - pi);
      const post = a*pi/tot, postc = 1 - post;

      const ph = PHONE(), gh = GH(root);
      const lg = `${L('out', `${cx.H},\\ ${oT}`)}${L('h', `${cx.Hc},\\ ${oT}`)}`;
      const t1 = tree(cx, s, pi, ph, gh), t2 = area(cx, s, pi, ph, gh);
      root.querySelector('.plots').innerHTML = ph
        ? `<div class="plot-wrap">${t1}</div><div class="plot-wrap">${t2}</div>${legendRow(lg)}`
        : `<div class="plot-wrap">${t1}</div><div class="plot-wrap">${t2}<div class="legend in-plot">${lg}</div></div>`;

      const Po = `P(${oT})`, H = cx.H, Hc = cx.Hc;
      root.querySelector('.ro').style.gridTemplateColumns = ph ? 'minmax(0,1fr)' : '';
      root.querySelector('.ro').innerHTML = M(`
        <div><dt>$${Po}$</dt><dd>${T(pTeX(tot))}</dd></div>
        <div><dt>$P(${H}\\mid ${oT})$</dt><dd class="okv">${T(pTeX(post))}</dd></div>
        <div><dt>$P(${Hc}\\mid ${oT})$</dt><dd>${T(pTeX(postc))}</dd></div>`);

      const tp = ph
        ? `\\begin{aligned}${Po}&=P(${oT}\\mid ${H})P(${H})\\\\&\\quad+P(${oT}\\mid ${Hc})P(${Hc})\\\\&=${pTeX(tot)}\\end{aligned}`
        : `\\begin{aligned}${Po}&=P(${oT}\\mid ${H})P(${H})+P(${oT}\\mid ${Hc})P(${Hc})\\\\&=(${pTeX(a)})(${pTeX(pi)})+(${pTeX(b)})(${pTeX(1-pi)})=${pTeX(tot)}\\end{aligned}`;
      const by = ph
        ? `\\begin{aligned}&P(${H}\\mid ${oT})\\\\&\\quad=\\frac{P(${oT}\\mid ${H})P(${H})}{${Po}}\\\\&\\quad=\\frac{${pTeX(a*pi)}}{${pTeX(tot)}}=${pTeX(post)}\\end{aligned}`
        : `P(${H}\\mid ${oT})=\\frac{P(${oT}\\mid ${H})P(${H})}{${Po}}=\\frac{${pTeX(a*pi)}}{${pTeX(tot)}}=${pTeX(post)}`;
      const base = st.ctx === 'sc' && s.obs === 'a' && pi <= 0.05 && post < 0.5 && s.c1 >= 0.8 && s.c2 <= 0.1;
      const dir = post > pi + 1e-12 ? 'raised' : post < pi - 1e-12 ? 'lowered' : 'left unchanged';
      const note = base
        ? `<div class="note warn"><span class="note-h">Base-rate effect</span>
            Only a share $${pTeX(pi)}$ of people have $H$. Most positive results come from the much larger group without it, so $P(H\\mid +)=${pTeX(post)}$ stays low although the test is good.</div>`
        : `<div class="note def"><span class="note-h">Prior and posterior</span>
            Before the observation, $P(${H})=${pTeX(pi)}$. After $${oT}$ is observed, $P(${H}\\mid ${oT})=${pTeX(post)}$. The observation ${dir} the probability of $${H}$.</div>`;
      root.querySelector('.derive:not(.under)').innerHTML = M(`
        <div class="eq"><span class="eq-label">Total probability</span>${T(tp, true)}</div>
        <div class="eq"><span class="eq-label">Bayes’ rule</span>${T(by, true)}</div>`);
      root.querySelector('.under').innerHTML = M(note);

      // controls follow the context: ranges, labels, values
      pressSeg(root, 'ctx', st.ctx); pressSeg(root, 'obs', s.obs);
      root.querySelectorAll('[data-seg=obs]').forEach(bn => { bn.innerHTML = M(cx.segObs[bn.dataset.val]); });
      ['pr','c1','c2'].forEach(k => {
        const sl = root.querySelector(`[data-v=${k}]`), r = cx[k];
        sl.min = r.min; sl.max = r.max; sl.step = r.step; sl.value = s[k];
        root.querySelector(`[data-name=${k}]`).innerHTML = M(r.lab);
        root.querySelector(`[data-out=${k}]`).textContent = k === 'pr' ? N(pi) : N(s[k]);
      });
      fitEqs(root);
    }

    return { mount(root){
      root.innerHTML = M(`
        <div class="cols c-7-5" style="gap:44px">
          <div class="col stack"><div class="plots" style="display:flex;flex-direction:column;gap:6px"></div>
            <div class="derive stack under"></div></div>
          <div class="col stack">
            <div class="ctrls">
              <div class="ctrl" style="grid-column:1/-1"><label>Context <span class="seg">
                <button data-seg="ctx" data-val="ch">binary channel</button>
                <button data-seg="ctx" data-val="sc">screening test</button></span></label></div>
              <div class="ctrl"><label><span data-name="pr"></span> <span class="val" data-out="pr">0.5</span></label>
                <input type="range" data-v="pr" min="0.01" max="0.99" step="0.01" value="0.5"></div>
              <div class="ctrl"><label>Observed <span class="seg">
                <button data-seg="obs" data-val="a">$Y=0$</button>
                <button data-seg="obs" data-val="b">$Y=1$</button></span></label></div>
              <div class="ctrl" style="justify-content:flex-end"><label><span data-name="c1"></span> <span class="val" data-out="c1">0.1</span></label>
                <input type="range" data-v="c1" min="0" max="0.5" step="0.01" value="0.1"></div>
              <div class="ctrl" style="justify-content:flex-end"><label><span data-name="c2"></span> <span class="val" data-out="c2">0.2</span></label>
                <input type="range" data-v="c2" min="0" max="0.5" step="0.01" value="0.2"></div>
            </div>
            <dl class="readout ro"></dl>
            <div class="derive stack"></div>
          </div></div>`);
      root.addEventListener('input', e => { const k = e.target.dataset.v; if(!k) return;
        const s = st[st.ctx];
        s[k] = (st.ctx === 'sc' && k === 'pr') ? parseInt(e.target.value,10) : parseFloat(e.target.value);
        draw(root); });
      root.addEventListener('click', e => {
        const c = e.target.closest('[data-seg=ctx]');
        if(c){ st.ctx = c.dataset.val; draw(root); return; }
        const o = e.target.closest('[data-seg=obs]');
        if(o){ st[st.ctx].obs = o.dataset.val; draw(root); }
      });
      draw(root);
      root.redraw = () => draw(root);
    }};
  })();

  /* =======================================================================
     IN · TESTING INDEPENDENCE
     P(A) and P(B) move in steps of 1/20 and P(A∩B) in steps of 1/400, so
     the product rule is tested on integers: a/20 · b/20 = c/400 exactly when
     c = a·b.
     ======================================================================= */
  const IN = (() => {
    let st = { a:8, b:10, c:120 };
    const bounds = () => ({ lo:Math.max(0, 20*st.a + 20*st.b - 400), hi:20*Math.min(st.a, st.b) });

    function figure(pa, pb, pab, ph, gh){
      const C = P.COL, LS = P.labelScale();
      const w = ph ? 360 : 680, h = ph ? 330 : gh(400);
      const f = Fig(w, h);
      const x0 = ph ? 14 : 40, x1 = w - (ph ? 82 : 90), y0 = ph ? 14 : 40, y1 = h - 50*LS;
      const W = x1 - x0, H = y1 - y0, xa = x0 + pa*W, yb = y1 - pb*H;
      // B inside each column: P(B|A) under A, P(B|A^c) under A^c
      const bA = pab/pa, bAc = (pb - pab)/(1 - pa);
      const pieces = [
        { x:x0, ww:xa - x0, y:y1 - bA*H,  hh:bA*H,        fill:C.dec.h,  stroke:C.h,   name:'A\\cap B' },
        { x:x0, ww:xa - x0, y:y0,         hh:(1-bA)*H,    fill:C.dec.in, stroke:C.in,  name:'A\\cap B^{c}' },
        { x:xa, ww:x1 - xa, y:y1 - bAc*H, hh:bAc*H,       fill:C.dec.mid, stroke:C.mid, name:'A^{c}\\cap B' },
        { x:xa, ww:x1 - xa, y:y0,         hh:(1-bAc)*H,   fill:'none',   stroke:C.rule, name:'A^{c}\\cap B^{c}' }];
      pieces.forEach(q => {
        if(q.hh < 0.5) return;
        f.rect(q.x, q.y, q.ww, q.hh, { fill:q.fill, stroke:q.stroke, width:q.stroke === C.rule ? 1 : 1.6 });
        const ty = q.y + q.hh/2;
        if(q.ww > 120 && q.hh > 34*LS && Math.abs(ty - yb) > 24*LS)
          f.tex(q.name, q.x + q.ww/2, ty + 0.42*15*LS, { size:15, color:C.ink });
      });
      f.rect(x0, y0, W, H, { stroke:C.axis, width:1.5 });
      // the independent level: both columns reach P(B) exactly when A and B are independent
      f.line(x0, yb, x1 + 6, yb, { color:C.ink, dash:'7 5', width:1.6 });
      f.tex('P(B)', x1 + 12, yb + 0.42*15*LS, { anchor:'start', size:15 });
      // column widths under the square
      f.tex(`P(A)=${N(pa)}`, (x0 + xa)/2, h - 14*LS, { size:15, color:C.in });
      f.tex(`P(A^{c})=${N(1-pa)}`, (xa + x1)/2, h - 14*LS, { size:15 });
      return f.svg();
    }

    function draw(root){
      const { lo, hi } = bounds();
      st.c = Math.max(lo, Math.min(hi, st.c));
      const a = st.a, b = st.b, c = st.c;
      const pa = a/20, pb = b/20, pab = c/400, prod = a*b/400;
      const cmp = Math.sign(c - a*b);           // exact: compare in 1/400ths
      const pAgB = pab/pb, pBgA = pab/pa, pBgAc = (pb - pab)/(1 - pa);

      const ph = PHONE(), gh = GH(root);
      const lg = `${L('in','A')}${L('mid','B')}${L('h','A\\cap B')}`;
      const fig = figure(pa, pb, pab, ph, gh);
      root.querySelector('.plots').innerHTML = ph
        ? `<div class="plot-wrap">${fig}</div>${legendRow(lg)}`
        : `<div class="plot-wrap">${fig}<div class="legend in-plot">${lg}</div></div>`;

      root.querySelector('.lab-eq').innerHTML = T(`${N(lo/400)}\\le P(A\\cap B)\\le ${N(hi/400)}`, true);

      const dl = root.querySelector('.ro');
      dl.style.gridTemplateColumns = ph ? 'repeat(2,minmax(0,1fr))' : 'repeat(3,minmax(0,1fr))';
      dl.innerHTML = M(`
        <div><dt>$P(A)P(B)$</dt><dd>${N(prod)}</dd></div>
        <div><dt>$P(A\\cap B)$</dt><dd>${N(pab)}</dd></div>
        <div><dt>$P(A\\cap B)-P(A)P(B)$</dt><dd class="${cmp?'warnv':'okv'}">${N((c - a*b)/400)}</dd></div>
        <div><dt>$P(A\\mid B)$ vs $P(A)$</dt><dd>${N(pAgB)} vs ${N(pa)}</dd></div>
        <div><dt>$P(B\\mid A)$ vs $P(B)$</dt><dd>${N(pBgA)} vs ${N(pb)}</dd></div>
        <div><dt>$P(B\\mid A^{c})$</dt><dd>${N(pBgAc)}</dd></div>`);

      const verdict = c === 0
        ? `<div class="note err"><span class="note-h">Disjoint events are dependent</span>
            $A\\cap B=\\varnothing$, so $P(A\\cap B)=0<P(A)P(B)=${N(prod)}$. Disjoint events with positive probabilities are never independent.</div>`
        : cmp === 0
        ? `<div class="note ok"><span class="note-h">Independent</span>
            $P(A\\cap B)=P(A)P(B)=${N(prod)}$. Both columns reach the dashed line, so $P(B\\mid A)=P(B\\mid A^{c})=P(B)=${N(pb)}$.</div>`
        : cmp > 0
        ? `<div class="note def"><span class="note-h">Positively dependent</span>
            $P(A\\cap B)>P(A)P(B)$. In column $A$ the part $B$ rises above the dashed line: $P(B\\mid A)=${N(pBgA)}>P(B)=${N(pb)}$.</div>`
        : `<div class="note warn"><span class="note-h">Negatively dependent</span>
            $P(A\\cap B)<P(A)P(B)$. In column $A$ the part $B$ stays below the dashed line: $P(B\\mid A)=${N(pBgA)}<P(B)=${N(pb)}$.</div>`;
      root.querySelector('.derive:not(.under)').innerHTML = M(`
        <div class="eq"><span class="eq-label">Product rule test</span>${
          T(ph ? `\\begin{aligned}P(A\\cap B)&=${N(pab)}\\\\P(A)P(B)&=(${N(pa)})(${N(pb)})=${N(prod)}\\end{aligned}`
               : `P(A\\cap B)=${N(pab)}\\quad\\text{vs}\\quad P(A)P(B)=(${N(pa)})(${N(pb)})=${N(prod)}`, true)}</div>
        ${verdict}`);

      root.querySelector('.ctrls').style.gridTemplateColumns = ph ? 'minmax(0,1fr)' : 'repeat(3,minmax(0,1fr))';
      const sa = root.querySelector('[data-v=pa]'), sb = root.querySelector('[data-v=pb]'), sc = root.querySelector('[data-v=pab]');
      sa.value = pa; sb.value = pb;
      sc.min = lo/400; sc.max = hi/400; sc.value = pab;
      root.querySelector('[data-out=pa]').textContent = N(pa);
      root.querySelector('[data-out=pb]').textContent = N(pb);
      root.querySelector('[data-out=pab]').textContent = N(pab);
      fitEqs(root);
    }

    return { mount(root){
      root.innerHTML = M(`
        <div class="cols c-7-5" style="gap:44px">
          <div class="col stack"><div class="plots" style="display:flex;flex-direction:column;gap:6px"></div></div>
          <div class="col stack">
            <div class="lab-eq eq key" style="padding:14px 20px"></div>
            <div class="ctrls" style="grid-template-columns:repeat(3,minmax(0,1fr))">
              <div class="ctrl"><label>$P(A)$ <span class="val" data-out="pa">0.4</span></label>
                <input type="range" data-v="pa" min="0.05" max="0.95" step="0.05" value="0.4"></div>
              <div class="ctrl"><label>$P(B)$ <span class="val" data-out="pb">0.5</span></label>
                <input type="range" data-v="pb" min="0.05" max="0.95" step="0.05" value="0.5"></div>
              <div class="ctrl"><label>$P(A\\cap B)$ <span class="val" data-out="pab">0.3</span></label>
                <input type="range" data-v="pab" min="0" max="0.4" step="0.0025" value="0.3"></div>
            </div>
            <dl class="readout ro"></dl>
            <div class="derive stack"></div>
          </div></div>`);
      root.addEventListener('input', e => { const k = e.target.dataset.v; if(!k) return;
        const v = parseFloat(e.target.value);
        if(k === 'pa') st.a = Math.round(v*20);
        else if(k === 'pb') st.b = Math.round(v*20);
        else st.c = Math.round(v*400);
        draw(root); });
      draw(root);
      root.redraw = () => draw(root);
    }};
  })();

  return { EV, RF, CP, BY, IN };
})());
