/* ==========================================================================
   Module 2 laboratories.

   TR · Attempts until the first success — a stop-at-first-success tree whose
        later attempts may grow less likely, with every path product.
   CN · Counting explorer — the three sampling forms of the course, the samples
        listed when there are few, the count and its formula always.
   BI · Binomial trials — the probabilities of every count in n independent
        trials, and the smallest n that makes "at least one" likely enough.

   Every card a laboratory draws follows the slide card language: a computed
   equation takes a coral tab naming what it computes, a note keeps its kind's
   tab and icon. Every number shown is computed from the definitions when the
   reader moves a control.

   Colour roles: a generic quantity takes COL.in, a second quantity COL.mid,
   an emphasis or a conditioning COL.h, a result COL.out, a failure COL.err.
   ========================================================================== */
Object.assign(LABS, (function(){
  const T = LABS.KIT.T, M = LABS.KIT.M, GH = LABS.KIT.GH;
  const P = PLOT;
  /* Four significant figures, the rounding of every decimal in these
     laboratories. A value that four figures hold exactly prints without
     trailing zeros; a rounded one keeps all four figures. */
  const sig4 = (v, s) => Math.abs(v - +s) <= 1e-12*Math.abs(v) ? String(+s) : s;
  /* A decimal as plain text, for slider values. Only an exact zero prints 0. */
  const N = v => !isFinite(v) ? '∞' : v === 0 ? '0' : sig4(v, v.toPrecision(4));
  /* A probability in TeX: four significant figures, written as a power of ten
     below 0.001, so a probability of 1e-80 is never printed as 0. */
  const pTeX = v => {
    if(v === 0) return '0';
    if(Math.abs(v) >= 0.001) return N(v);
    // toExponential carries a mantissa that rounds up to 10 to the next power
    const x = v.toExponential(3), [m, e] = x.split('e');
    return `${sig4(v, x) === x ? m : String(+m)}\\times10^{${+e}}`;
  };
  /* An exact integer in TeX with thin-space thousands groups: 429{,}981{,}696. */
  const intTeX = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '{,}');

  /* The phone layout is one column, so each figure has a narrow variant. */
  const PHONE = () => APP.state.layout === 'phone';
  /* On a phone the legend is flow content under the figure. */
  const legendRow = (...items) => `<div class="legend">${items.join('')}</div>`;
  /* One legend entry: a swatch in a signal colour and a TeX label. */
  const L = (c,l,extra) => `<i class="lg-${c}${extra?' '+extra:''}">${T(l,false)}</i>`;
  /* A figure and its legend: inside the plot on the wide stage, under it on a phone. */
  const withLegend = (svg, lg, ph, left) => ph
    ? `<div class="plot-wrap">${svg}</div>${legendRow(lg)}`
    : `<div class="plot-wrap">${svg}<div class="legend in-plot"${left ? ' style="left:14px;right:auto"' : ''}>${lg}</div></div>`;
  /* A readout whose cells grow to fill each row, so no row is left with an
     empty cell whatever the number of cells. */
  const flowRO = (dl, ph, basis) => { dl.style.display = 'flex'; dl.style.flexWrap = 'wrap';
    dl.querySelectorAll(':scope > div').forEach(d => { d.style.flex = ph ? '1 1 40%' : `1 1 ${basis || 22}%`; }); };
  /* A segmented control laid out as a column of full-width buttons, for
     choices whose names are too long to share a row. */
  const segCol = (name, items) => `<span class="seg" style="display:flex;flex-direction:column;width:100%">${
    items.map(([v, txt], i) => `<button data-seg="${name}" data-val="${v}" style="text-align:left;border-right:0;${
      i < items.length - 1 ? 'border-bottom:1px solid var(--rule-strong)' : ''}">${txt}</button>`).join('')}</span>`;
  /* A segmented control whose buttons wrap onto rows and grow to fill them. */
  const segWrap = (name, items) => `<span class="seg" style="display:flex;flex-wrap:wrap;width:100%">${
    items.map(([v, txt]) => `<button data-seg="${name}" data-val="${v}" style="flex:1 1 auto;padding:8px 10px">${txt}</button>`).join('')}</span>`;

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
          + ` rx="${o.rx||0}" fill="${o.fill||'none'}" stroke="${o.stroke||'none'}"`
          + ` stroke-width="${f2((o.width||1.5)*SW)}"/>`);
        return api;
      },
      line(x1, y1, x2, y2, o={}){
        g.push(`<line x1="${f2(x1)}" y1="${f2(y1)}" x2="${f2(x2)}" y2="${f2(y2)}"`
          + ` stroke="${o.color||P.COL.muted}" stroke-width="${f2((o.width||1.6)*SW)}" stroke-linecap="round"/>`);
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
  /* Show or hide a control block. */
  const showCtrl = (root, name, on) => root.querySelectorAll(`[data-ctl="${name}"]`)
    .forEach(c => { c.style.display = on ? '' : 'none'; });

  /* The left column of every laboratory here: the figure, then a card under it. */
  const SHELL = right => `
        <div class="cols c-7-5" style="gap:44px">
          <div class="col stack"><div class="plots" style="display:flex;flex-direction:column;gap:6px"></div>
            <div class="derive stack under"></div></div>
          <div class="col stack">${right}</div></div>`;

  /* =======================================================================
     TR · ATTEMPTS UNTIL THE FIRST SUCCESS
     Attempt k succeeds with probability q_k = p r^(k-1), given that the
     earlier attempts failed. The experiment stops at the first success or
     after N failures, so the tree has N success leaves and one failure leaf.
     ======================================================================= */
  const TR = (() => {
    let st = { N:4, p:0.3, r:0.8 };

    /* the probabilities of the experiment, from the conditional ones */
    function model(){
      const q = [], ps = [];
      let alive = 1;                                 // P(the first k-1 attempts fail)
      for(let k=1;k<=st.N;k++){
        q.push(st.p*Math.pow(st.r, k-1));
        ps.push(alive*q[k-1]);                       // success first at attempt k
        alive *= 1 - q[k-1];
      }
      return { q, ps, fail:alive, within:ps.reduce((a,b)=>a+b, 0) };
    }

    /* The tree: at attempt k the path splits into a failure, which goes on to
       attempt k+1, and a success, which ends it. The failure branch is listed
       first, so the failure chain is coloured as its all-fail leaf. */
    function figure(m, ph, gh){
      const n = st.N;
      const kids = k => [
        { lab:`F_{${k}}`, p:pTeX(1 - m.q[k-1]),
          kids: k < n ? kids(k + 1) : null,
          leaf: k === n ? pTeX(m.fail) : null, hi: k === n ? 'err' : null },
        { lab:`S_{${k}}`, p:pTeX(m.q[k-1]), leaf:pTeX(m.ps[k-1]), hi:'out' }];
      // a phone draws the tree wide and lets it scale down: six levels need the width
      return PFIG.treeG({ root:{ kids:kids(1) },
        w: ph ? 600 : 680, h: ph ? 120 + 60*n : gh(320),
        x0:16, labW:36, leafW:84, top:38, bot:30, pfs:16, lfs:18 });
    }

    function draw(root){
      const m = model(), n = st.N;
      const ph = PHONE(), gh = GH(root);
      const lg = `${L('out','S_k:\\ \\text{success at attempt } k')}${L('err','\\text{all } N \\text{ fail}')}`;
      root.querySelector('.plots').innerHTML = withLegend(figure(m, ph, gh), lg, ph, true);

      root.querySelector('.lab-eq').innerHTML =
        T(`P(S_k\\mid F_1\\cdots F_{k-1})=p\\,r^{k-1}=${N(st.p)}\\,(${N(st.r)})^{k-1}`, true);

      // one readout per attempt, then the two totals
      const dl = root.querySelector('.ro');
      dl.innerHTML = m.ps.map((v, i) => `<div><dt>${T(`P(\\text{first at } ${i+1})`)}</dt><dd>${T(pTeX(v))}</dd></div>`).join('')
        + `<div><dt>${T('P(\\text{within } N)')}</dt><dd class="okv">${T(pTeX(m.within))}</dd></div>`
        + `<div><dt>${T('P(\\text{all fail})')}</dt><dd class="warnv">${T(pTeX(m.fail))}</dd></div>`;
      flowRO(dl, ph);

      // the leaves of the tree add to 1
      const sumTeX = m.ps.map(v => pTeX(v)).join('+');
      const total = m.within + m.fail;
      root.querySelector('.derive:not(.under)').innerHTML = M(`
        <div class="eq"><span class="eq-label">Check: the leaves add to 1</span>${
          T(`\\begin{aligned}P(\\text{within } N)&=${n <= 3 ? sumTeX : `\\textstyle\\sum_{k=1}^{${n}} P(S_k)`}=${pTeX(m.within)}\\\\`
            + `P(\\text{within } N)+P(\\text{all fail})&=${pTeX(m.within)}+${pTeX(m.fail)}=${N(total)}\\end{aligned}`, true)}</div>`);

      // with identical attempts the all-fail leaf is (1-p)^N
      const same = Math.abs(st.r - 1) < 1e-9, iid = Math.pow(1 - st.p, n);
      root.querySelector('.under').innerHTML = M(same
        ? `<div class="note ok"><span class="note-h">Identical attempts</span>
            With $r=1$ every attempt succeeds with probability $p$, so $P(\\text{all fail})=(1-p)^N=(${N(1-st.p)})^{${n}}=${pTeX(iid)}$.</div>`
        : `<div class="note def"><span class="note-h">Identical attempts</span>
            With $r=1$ the all-fail probability would be $(1-p)^N=(${N(1-st.p)})^{${n}}=${pTeX(iid)}$. Here later attempts are less likely to succeed, so it is $${pTeX(m.fail)}$.</div>`);

      putSlider(root, 'N', st.N, String(st.N));
      putSlider(root, 'p', st.p);
      putSlider(root, 'r', st.r);
      fitEqs(root);
    }

    return { mount(root){
      root.innerHTML = M(SHELL(`
            <div class="lab-eq eq key" style="padding:14px 20px"></div>
            <div class="ctrls" style="grid-template-columns:repeat(${PHONE()?1:3},minmax(0,1fr))">
              <div class="ctrl"><label><span>Attempts $N$</span> <span class="val" data-out="N">4</span></label>
                <input type="range" data-v="N" min="1" max="6" step="1" value="4" aria-label="maximum number of attempts"></div>
              <div class="ctrl"><label><span>First $p$</span> <span class="val" data-out="p">0.3</span></label>
                <input type="range" data-v="p" min="0.05" max="0.95" step="0.01" value="0.3" aria-label="success probability of the first attempt"></div>
              <div class="ctrl"><label><span>Factor $r$</span> <span class="val" data-out="r">0.8</span></label>
                <input type="range" data-v="r" min="0.5" max="1" step="0.05" value="0.8" aria-label="factor on each later success probability"></div>
            </div>
            <dl class="readout ro"></dl>
            <div class="derive stack"></div>`));
      root.addEventListener('input', e => { const k = e.target.dataset.v; if(!k) return;
        st[k] = k === 'N' ? parseInt(e.target.value,10) : parseFloat(e.target.value); draw(root); });
      draw(root);
      root.redraw = () => draw(root);
    }};
  })();

  /* =======================================================================
     CN · COUNTING EXPLORER
     n distinct objects a, b, c, … and k draws. Ordered with replacement gives
     n^k samples; ordered without replacement (n)_k = n!/(n-k)!; unordered
     without replacement n choose k. Without replacement and k > n no sample
     exists: the count is 0, which is the definition n choose k = 0 for k > n.
     ======================================================================= */
  const CN = (() => {
    const LET = 'abcdefghijkl';
    const LIST_MAX = 60;
    const FORMS = {
      rep: { seg:'ordered, with replacement · $n^k$', name:'ordered samples with replacement' },
      perm:{ seg:'ordered, without replacement · $(n)_k$', name:'ordered samples without replacement' },
      comb:{ seg:'unordered, without replacement · $\\binom{n}{k}$', name:'unordered samples without replacement' }
    };
    let st = { n:5, k:3, form:'perm' };

    /* exact counts; every one fits a double exactly (12^8 < 2^53) */
    const fact = m => { let f = 1; for(let i=2;i<=m;i++) f *= i; return f; };
    const fall = (n, k) => { let f = 1; for(let i=0;i<k;i++) f *= (n - i); return f; };   // (n)_k, 0 for k>n
    const count = (form, n, k) => form === 'rep' ? Math.pow(n, k)
      : form === 'perm' ? (k > n ? 0 : fall(n, k)) : (k > n ? 0 : fall(n, k)/fact(k));

    /* the samples themselves, as lists of object indices, in dictionary order */
    function samples(form, n, k){
      const out = [], cur = [];
      const used = new Array(n).fill(false);
      const go = start => {
        if(cur.length === k){ out.push(cur.slice()); return; }
        for(let i = form === 'comb' ? start : 0; i < n; i++){
          if(form !== 'rep' && used[i]) continue;
          cur.push(i); used[i] = true;
          go(i + 1);
          cur.pop(); used[i] = false;
        }
      };
      go(0);
      return out;
    }

    /* The figure: the samples as chips when there are few, the count drawn
       large otherwise. The k! orderings of {a, b, …} are marked, so the ratio
       of the two without-replacement counts can be seen. */
    function figure(cnt, ph, gh){
      const C = P.COL, LS = P.labelScale();
      const { n, k, form } = st;
      const w = ph ? (k >= 5 ? 520 : 360) : 680, m = 12;
      const objs = `\\{${LET.slice(0, n).split('').join(',')}\\}`;
      const head = `\\text{${k} draw${k>1?'s':''} from } ${objs}`;
      const hBase = ph ? 0 : gh(330);
      if(cnt === 0 || cnt > LIST_MAX){
        const h = ph ? 230 : hBase, f = Fig(w, h);
        f.tex(head, m, m + 22*LS, { anchor:'start', size:ph ? 14 : 17, color:C.muted });
        const big = form === 'rep' ? `n^k=${n}^{${k}}` : form === 'perm' ? `(n)_k=(${n})_{${k}}` : `\\binom{n}{k}=\\binom{${n}}{${k}}`;
        const cy = h/2 + 10;
        f.tex(big, w/2, cy - 18*LS, { size:ph ? 24 : 34, color:C.ink });
        f.tex(`=${intTeX(cnt)}`, w/2, cy + 44*LS, { size:ph ? 26 : 38, color:cnt ? C.out : C.err });
        f.tex(cnt ? `\\text{too many samples to list}` : `\\text{no such sample exists}`,
          w/2, h - m - 18*LS, { size:ph ? 14 : 17, color:C.muted });
        return f.svg();
      }
      const list = samples(form, n, k);
      const first = new Set(Array.from({ length:k }, (_, i) => i));
      const isFirstSet = s => form !== 'rep' && s.every(i => first.has(i));
      const lab = s => form === 'comb' ? `\\{${s.map(i => LET[i]).join(',')}\\}` : `(${s.map(i => LET[i]).join(',')})`;
      const top = 46*LS;
      // the largest type, from 18 down, at which every chip fits the figure
      let lay = null;
      for(const fs of ph ? [15, 14, 13, 12] : [18, 17, 16, 15, 14, 13, 12]){
        const wEm = (form === 'comb' ? 1.0 : 0.78) + 0.56*k + 0.46*(k - 1);
        const g = fs >= 15 ? 10 : 7;
        const cw = wEm*fs*LS*(ph ? 1.08 : 1) + 2*g, ch = 1.9*fs*LS;
        const cols = Math.max(1, Math.floor((w - 2*m + g)/(cw + g)));
        const rows = Math.ceil(list.length/cols);
        const need = top + rows*(ch + g) + m;
        lay = { fs, cw, ch, gx:g, gy:g, cols, rows, need };
        if(ph ? rows <= 16 : need <= hBase) break;
      }
      const h = ph ? lay.need : Math.max(hBase, lay.need), f = Fig(w, h);
      f.tex(head, m, m + 22*LS, { anchor:'start', size:ph ? 14 : 17, color:C.muted });
      const used = Math.min(list.length, lay.cols);
      const x0 = (w - used*lay.cw - (used - 1)*lay.gx)/2;
      const y0 = top + (h - top - m - lay.rows*(lay.ch + lay.gy))/2;
      list.forEach((s, i) => {
        const x = x0 + (i % lay.cols)*(lay.cw + lay.gx), y = y0 + Math.floor(i/lay.cols)*(lay.ch + lay.gy);
        const hi = isFirstSet(s);
        f.rect(x, y, lay.cw, lay.ch, { fill:hi ? C.dec.h : C.plate, stroke:hi ? C.h : C.in, width:hi ? 2.2 : 1.4, rx:5 });
        f.tex(lab(s), x + lay.cw/2, y + lay.ch/2 + 0.6*lay.fs*LS, { size:lay.fs, color:C.ink });
      });
      return f.svg();
    }

    function draw(root){
      const { n, k, form } = st;
      const cnt = count(form, n, k);
      const perm = k > n ? 0 : fall(n, k), comb = k > n ? 0 : perm/fact(k);
      const none = form !== 'rep' && k > n;

      const ph = PHONE(), gh = GH(root);
      const fig = figure(cnt, ph, gh);
      const listed = cnt > 0 && cnt <= LIST_MAX;
      const lg = form === 'rep' ? `${L('in','\\text{one sample}')}`
        : `${L('in','\\text{one sample}')}${L('h', `${form === 'perm' ? '\\text{orderings of } ' : '\\text{the set } '}\\{${LET.slice(0, Math.min(k, n)).split('').join(',')}\\}`)}`;
      root.querySelector('.plots').innerHTML = listed && form !== 'rep'
        ? withLegend(fig, lg, ph) : `<div class="plot-wrap">${fig}</div>`;

      root.querySelector('.lab-eq').innerHTML =
        T(`n=${n}\\ \\text{objects},\\quad k=${k}\\ \\text{draw${k>1?'s':''}}`, true);

      // the count with the numbers in
      const fallSeq = Array.from({ length:k }, (_, i) => n - i).map(v => v < 0 ? `(${v})` : String(v)).join('\\cdot');
      let eq;
      if(form === 'rep') eq = `n^k=${n}^{${k}}=${intTeX(cnt)}`;
      else if(form === 'perm') eq = none
        ? `(n)_k=n(n-1)\\cdots(n-k+1)=${fallSeq}=0`
        : `(n)_k=\\frac{n!}{(n-k)!}=\\frac{${n}!}{${n-k}!}=${k > 1 ? fallSeq + '=' : ''}${intTeX(cnt)}`;
      else eq = none
        ? `\\binom{n}{k}=\\binom{${n}}{${k}}=0\\quad\\text{since } k>n`
        : `\\binom{n}{k}=\\frac{n!}{k!\\,(n-k)!}=\\frac{${n}!}{${k}!\\,${n-k}!}=${intTeX(cnt)}`;

      const dl = root.querySelector('.ro');
      dl.style.gridTemplateColumns = ph ? 'repeat(2,minmax(0,1fr))' : 'repeat(3,minmax(0,1fr))';
      if(form === 'rep'){
        dl.innerHTML = M(`
          <div><dt>Count $n^k$</dt><dd class="okv">${T(intTeX(cnt))}</dd></div>
          <div><dt>No repeat $(n)_k$</dt><dd>${T(intTeX(perm))}</dd></div>
          <div><dt>Share $(n)_k/n^k$</dt><dd>${T(pTeX(perm/cnt))}</dd></div>`);
      } else {
        dl.innerHTML = M(`
          <div><dt>Ordered $(n)_k$</dt><dd class="${form==='perm'?'okv':''}">${T(intTeX(perm))}</dd></div>
          <div><dt>Unordered $\\binom{n}{k}$</dt><dd class="${form==='comb'?'okv':''}">${T(intTeX(comb))}</dd></div>
          <div><dt>Ratio $(n)_k/\\binom{n}{k}$</dt><dd class="${none?'warnv':''}">${none
            ? T('\\text{undefined}') : T(`${intTeX(perm/comb)}=${k}!`)}</dd></div>`);
      }
      flowRO(dl, ph, 30);

      root.querySelector('.derive:not(.under)').innerHTML = M(`
        <div class="eq"><span class="eq-label">Count of ${FORMS[form].name}</span>${T(eq, true)}</div>`);

      let note;
      if(none) note = `<div class="note err"><span class="note-h">No sample exists</span>
          Without replacement each draw takes a new object. There are only $n=${n}$ objects, so $k=${k}$ draws cannot all differ. The count is 0, and the ratio $0/0$ is not defined.</div>`;
      else if(form === 'rep') note = `<div class="note def"><span class="note-h">Multiplication rule</span>
          Each of the $k=${k}$ draws has $n=${n}$ choices, whatever came before, so the counts multiply: $${n}^{${k}}$.</div>`;
      else if(form === 'perm') note = `<div class="note def"><span class="note-h">Multiplication rule</span>
          The first draw has $${n}$ choices, the next $${n-1}$, and each later draw one fewer. ${listed && k > 1
            ? `The $${k}!=${intTeX(fact(k))}$ orderings of one set of objects are marked.` : ''}</div>`;
      else note = `<div class="note def"><span class="note-h">Order does not count</span>
          Each unordered sample is listed $k!=${intTeX(fact(k))}$ times among the ordered ones, so $\\binom{${n}}{${k}}=(${n})_{${k}}/${k}!$.</div>`;
      root.querySelector('.under').innerHTML = M(note);

      putSlider(root, 'n', n, String(n));
      putSlider(root, 'k', k, String(k));
      pressSeg(root, 'form', form);
      fitEqs(root);
    }

    return { mount(root){
      root.innerHTML = M(SHELL(`
            <div class="lab-eq eq key" style="padding:14px 20px"></div>
            <div class="ctrls">
              <div class="ctrl" style="grid-column:1/-1"><label><span>Sampling form</span></label>
                ${segCol('form', Object.keys(FORMS).map(f => [f, FORMS[f].seg]))}</div>
              <div class="ctrl"><label><span>Objects $n$</span> <span class="val" data-out="n">5</span></label>
                <input type="range" data-v="n" min="2" max="12" step="1" value="5" aria-label="number of objects"></div>
              <div class="ctrl"><label><span>Draws $k$</span> <span class="val" data-out="k">3</span></label>
                <input type="range" data-v="k" min="1" max="8" step="1" value="3" aria-label="number of draws"></div>
            </div>
            <dl class="readout ro"></dl>
            <div class="derive stack"></div>`));
      root.addEventListener('input', e => { const k = e.target.dataset.v; if(!k) return;
        st[k] = parseInt(e.target.value,10); draw(root); });
      root.addEventListener('click', e => { const b = e.target.closest('[data-seg=form]'); if(!b) return;
        st.form = b.dataset.val; draw(root); });
      draw(root);
      root.redraw = () => draw(root);
    }};
  })();

  /* =======================================================================
     BI · BINOMIAL TRIALS
     K counts the successes in n mutually independent trials, each a success
     with the same probability p. P(K=j) = C(n,j) p^j (1-p)^(n-j). A second
     mode finds the smallest n with P(K>=1) = 1-(1-p)^n at least a target.
     ======================================================================= */
  const BI = (() => {
    const NPLOT = 40;
    let st = { mode:'pmf', n:10, p:0.3, k:3, shade:'off', t:0.95 };

    /* n choose j, exact for n <= 40 (the largest, 40 choose 20, is below 2^53) */
    const binom = (n, j) => { let c = 1; for(let i=1;i<=j;i++) c = c*(n - j + i)/i; return Math.round(c); };
    const pmf = (n, p) => Array.from({ length:n + 1 }, (_, j) => binom(n, j)*Math.pow(p, j)*Math.pow(1 - p, n - j));
    /* A value printed beside the target t it is compared with: four
       significant figures, or more when four would make it read as t, so a
       printed value never contradicts the inequality written next to it. */
    const vsT = (v, t) => {
      if(Math.abs(v - t) <= 1e-12) return N(t);     // equal to t up to rounding: an exact tie
      for(let d=4; d<=12; d++){
        const x = v.toPrecision(d), y = +x;
        if(v >= t ? (y >= t && x !== t.toPrecision(d)) || v === t : y < t) return sig4(v, x);
      }
      return String(v);
    };
    /* The bound inside the ceiling of n* = ceil(ln(1-t)/ln(1-p)), printed so
       that the written equality holds. A bound that is an integer up to
       rounding prints as that integer; otherwise four significant figures, or
       more when four would round it onto an integer and change its ceiling. */
    const ceilArg = (raw, nStar) => {
      const r0 = Math.round(raw);
      if(Math.abs(raw - r0) <= 1e-9*Math.max(1, raw) && Math.max(1, r0) === nStar) return String(r0);
      for(let d=4; d<=15; d++){
        const x = raw.toPrecision(d), y = +x;
        if(y !== Math.round(y) && Math.max(1, Math.ceil(y)) === nStar) return sig4(raw, x);
      }
      return String(raw);
    };
    /* P(at least one success in m trials) */
    const atLeast1 = (m, p) => 1 - Math.pow(1 - p, m);

    /* The most likely counts, found exactly. P(j)/P(j-1) = (n-j+1)p / (j(1-p)),
       so P(j) = P(j-1) exactly when (n+1)p = j. p moves in hundredths, so
       (n+1)·100p is an integer and the test is exact. */
    function modes(n, p){
      const P100 = Math.round(p*100), num = (n + 1)*P100;
      const j = Math.floor(num/100);
      if(num % 100 === 0 && j >= 1 && j <= n) return [j - 1, j];
      return [Math.min(n, j)];
    }

    /* The smallest n with 1-(1-p)^n >= t. The formula gives a candidate; the
       direct evaluation at n and n-1 decides, so a value of the formula that
       lands on an integer cannot be off by one. */
    function smallestN(p, t){
      const tol = 1e-12;
      let n = Math.max(1, Math.ceil(Math.log(1 - t)/Math.log(1 - p)));
      const ok = m => atLeast1(m, p) >= t - tol;
      while(!ok(n)) n++;
      while(n > 1 && ok(n - 1)) n--;
      return n;
    }

    function pmfFigure(f, ph, gh){
      const C = P.COL, { n, k } = st;
      const ymax = Math.max(...f);
      // bar j is drawn at x = j + 1, so the vertical axis at x = 0 stays clear of bar 0
      const step = n <= 12 ? 1 : n <= 24 ? 2 : 5;
      const xt = []; for(let j=0;j<=n;j+=step) xt.push(j + 1);
      const a = P.Axes({ w:ph ? 340 : 680, h:ph ? 280 : gh(300), xr:[0, n + 1.8], yr:[0, ymax*1.12],
        xlabel:'j', ylabel:'P(K=j)', pad:{ l:ph ? 50 : 62, r:ph ? 16 : 24, t:30, b:40 },
        xticksOverride:xt, xtickfmt:v => String(Math.round(v) - 1), ytarget:4, arrows:false });
      const hw = 0.36;
      f.forEach((v, j) => {
        const hi = j === k, sh = st.shade === 'on' && j >= 1;
        const fill = hi ? C.out : sh ? C.dec.mid : C.dec.in, stroke = hi ? C.out : sh ? C.mid : C.in;
        if(v > 0) a.rect(j + 1 - hw, 0, j + 1 + hw, v, { fill, stroke, width:1.4 });
      });
      return a.svg();
    }

    function targetFigure(nStar, ph, gh){
      const C = P.COL, p = st.p, t = st.t;
      const a = P.Axes({ w:ph ? 340 : 680, h:ph ? 280 : gh(300), xr:[0, NPLOT + 1], yr:[0, 1.15],
        xlabel:'n', ylabel:'1-(1-p)^n', pad:{ l:ph ? 50 : 62, r:ph ? 16 : 24, t:30, b:40 },
        xticksOverride:[1e-9, 10, 20, 30, 40], xtickfmt:v => String(Math.round(v)),
        yticksOverride:[1e-9, 0.5, 1], ytarget:3, arrows:false });
      a.hline(t, { color:C.out, dash:'8 6', width:1.8, opacity:1 });
      const pts = [];
      for(let m=1;m<=NPLOT;m++) if(m !== nStar) pts.push([m, atLeast1(m, p)]);
      a.stem(pts, { color:C.in });
      if(nStar <= NPLOT) a.stem([[nStar, atLeast1(nStar, p)]], { color:C.out, width:2.6, r:5 });
      else a.note(NPLOT + 0.6, t, ph ? `n^{*}=${nStar}>${NPLOT}` : `n^{*}=${nStar}>${NPLOT}:\\ \\text{beyond the plotted range}`,
        { tex:true, anchor:'end', dy:-14, fs:ph ? 13 : 16, color:C.out });
      return a.svg();
    }

    function draw(root){
      const ph = PHONE(), gh = GH(root);
      const C = P.COL, p = st.p;
      st.k = Math.min(st.k, st.n);
      const ro = root.querySelector('.ro');
      ro.style.gridTemplateColumns = ph ? 'repeat(2,minmax(0,1fr))' : 'repeat(3,minmax(0,1fr))';

      if(st.mode === 'pmf'){
        const { n, k } = st, f = pmf(n, p);
        const lg = `${L('in','P(K=j)')}${st.shade==='on' ? L('mid','j\\ge 1') : ''}${L('out','j=k')}`;
        root.querySelector('.plots').innerHTML = withLegend(pmfFigure(f, ph, gh), lg, ph);
        const cdf = f.slice(0, k + 1).reduce((s, v) => s + v, 0);
        const md = modes(n, p);
        ro.innerHTML = M(`
          <div><dt>$P(K=k)$</dt><dd class="okv">${T(pTeX(f[k]))}</dd></div>
          <div><dt>$P(K\\ge 1)$</dt><dd>${T(pTeX(atLeast1(n, p)))}</dd></div>
          <div><dt>$P(K\\le k)$</dt><dd>${T(pTeX(cdf))}</dd></div>
          <div><dt>Most likely $j$</dt><dd>${T(md.join('\\ \\text{and}\\ '))}</dd></div>
          <div><dt>$np$</dt><dd>${T(N(n*p))}</dd></div>`);
        flowRO(ro, ph, 30);
        // a coefficient of 1 is left out, so the line never shows 1 times a power of ten
        const eq = ph
          ? `\\begin{aligned}P(K=${k})&=\\tbinom{${n}}{${k}}(${N(p)})^{${k}}(${N(1-p)})^{${n-k}}\\\\&=${pTeX(f[k])}\\end{aligned}`
          : `P(K=${k})=\\binom{${n}}{${k}}(${N(p)})^{${k}}(${N(1-p)})^{${n-k}}=${binom(n, k) === 1 ? "" : intTeX(binom(n, k)) + "\\cdot"}${pTeX(Math.pow(p,k)*Math.pow(1-p,n-k))}${binom(n, k) === 1 ? "" : "=" + pTeX(f[k])}`;
        const al = `P(K\\ge 1)=1-P(K=0)=1-(${N(1-p)})^{${n}}=${pTeX(atLeast1(n, p))}`;
        root.querySelector('.derive:not(.under)').innerHTML = M(`
          <div class="eq"><span class="eq-label">Binomial probability</span>${T(eq, true)}</div>
          <div class="eq"><span class="eq-label">At least one success</span>${T(al, true)}</div>`);
      } else {
        const t = st.t, nStar = smallestN(p, t);
        const lg = `${L('in','1-(1-p)^n')}${L('out','\\text{target}','lg-dash')}`;
        root.querySelector('.plots').innerHTML = withLegend(targetFigure(nStar, ph, gh), lg, ph);
        const raw = Math.log(1 - t)/Math.log(1 - p);
        ro.style.display = '';
        ro.innerHTML = M(`
          <div><dt>Smallest $n$</dt><dd class="okv">${T(String(nStar))}</dd></div>
          <div><dt>$P(K\\ge1)$ at $n$</dt><dd>${T(vsT(atLeast1(nStar, p), t))}</dd></div>
          <div><dt>$P(K\\ge1)$ at $n-1$</dt><dd>${nStar > 1 ? T(vsT(atLeast1(nStar - 1, p), t)) : T('\\text{no trial}')}</dd></div>`);
        flowRO(ro, ph, 30);
        const eq = `n^{*}=\\left\\lceil\\frac{\\ln(1-t)}{\\ln(1-p)}\\right\\rceil=\\left\\lceil\\frac{\\ln ${N(1-t)}}{\\ln ${N(1-p)}}\\right\\rceil=\\lceil ${ceilArg(raw, nStar)}\\rceil=${nStar}`;
        const chk = nStar > 1
          ? `\\begin{aligned}1-(${N(1-p)})^{${nStar}}&=${vsT(atLeast1(nStar, p), t)}\\ge ${N(t)}\\\\1-(${N(1-p)})^{${nStar-1}}&=${vsT(atLeast1(nStar-1, p), t)}<${N(t)}\\end{aligned}`
          : `1-(${N(1-p)})^{1}=${vsT(p, t)}\\ge ${N(t)}`;
        root.querySelector('.derive:not(.under)').innerHTML = M(`
          <div class="eq"><span class="eq-label">Smallest number of trials</span>${T(eq, true)}</div>
          <div class="eq"><span class="eq-label">Check at n and n − 1</span>${T(chk, true)}</div>`);
      }

      root.querySelector('.under').innerHTML = M(`
        <div class="note warn"><span class="note-h">When the formula holds</span>
          The binomial formula needs a fixed number of trials $n$, trials that are mutually independent, and one common success probability $p$.</div>`);

      showCtrl(root, 'pmf', st.mode === 'pmf');
      // on the wide stage p takes half the row when it shares it with nothing but t
      if(!ph) root.querySelector('[data-pc]').style.gridColumn = st.mode === 'pmf' ? 'span 2' : 'span 3';
      showCtrl(root, 'target', st.mode === 'target');
      root.querySelector('[data-v=k]').max = st.n;
      putSlider(root, 'n', st.n, String(st.n));
      putSlider(root, 'p', st.p);
      putSlider(root, 'k', st.k, String(st.k));
      putSlider(root, 't', st.t);
      pressSeg(root, 'mode', st.mode);
      pressSeg(root, 'shade', st.shade);
      fitEqs(root);
    }

    return { mount(root){
      root.innerHTML = M(SHELL(`
            <div class="ctrls" style="grid-template-columns:repeat(${PHONE()?1:6},minmax(0,1fr))">
              <div class="ctrl" style="grid-column:${PHONE()?'auto':'span 3'}"><label>Mode <span class="seg">
                <button data-seg="mode" data-val="pmf">counts</button>
                <button data-seg="mode" data-val="target">smallest n</button></span></label></div>
              <div class="ctrl" data-ctl="pmf" style="grid-column:${PHONE()?'auto':'span 3'}"><label>Shade $K\\ge1$ <span class="seg">
                <button data-seg="shade" data-val="off">off</button>
                <button data-seg="shade" data-val="on">on</button></span></label></div>
              <div class="ctrl" data-ctl="target" style="grid-column:${PHONE()?'auto':'span 3'}"><label><span>Target $t$</span> <span class="val" data-out="t">0.95</span></label>
                <input type="range" data-v="t" min="0.5" max="0.999" step="0.001" value="0.95" aria-label="target probability"></div>
              <div class="ctrl" data-pc style="grid-column:${PHONE()?'auto':'span 2'}"><label><span>Success $p$</span> <span class="val" data-out="p">0.3</span></label>
                <input type="range" data-v="p" min="0.01" max="0.99" step="0.01" value="0.3" aria-label="success probability"></div>
              <div class="ctrl" data-ctl="pmf" style="grid-column:${PHONE()?'auto':'span 2'}"><label><span>Trials $n$</span> <span class="val" data-out="n">10</span></label>
                <input type="range" data-v="n" min="1" max="40" step="1" value="10" aria-label="number of trials"></div>
              <div class="ctrl" data-ctl="pmf" style="grid-column:${PHONE()?'auto':'span 2'}"><label><span>Count $k$</span> <span class="val" data-out="k">3</span></label>
                <input type="range" data-v="k" min="0" max="10" step="1" value="3" aria-label="number of successes"></div>
            </div>
            <dl class="readout ro"></dl>
            <div class="derive stack"></div>`));
      root.addEventListener('input', e => { const k = e.target.dataset.v; if(!k) return;
        st[k] = (k === 'n' || k === 'k') ? parseInt(e.target.value,10) : parseFloat(e.target.value); draw(root); });
      root.addEventListener('click', e => {
        const b = e.target.closest('[data-seg=mode],[data-seg=shade]'); if(!b) return;
        st[b.dataset.seg] = b.dataset.val; draw(root); });
      draw(root);
      root.redraw = () => draw(root);
    }};
  })();

  return { TR, CN, BI };
})());
