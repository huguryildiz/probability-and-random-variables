/* ==========================================================================
   Probability figures — the shapes every module of this course draws.

   A Venn diagram, a row of outcome chips, the 6×6 grid of two dice, a
   two-stage tree and the unit square of probability as area. They are shared
   by the scenes, the laboratories and the lecture notes, so one drawing serves
   every surface. Colours come from PLOT.COL at call time, so a figure follows
   the theme it is drawn in.
   ========================================================================== */
const PFIG = (() => {
const P = PLOT, C = P.COL;
const TX = (s, o) => P.texName(s, o);
const f2 = v => (+v).toFixed(2);
let UID = 0;

/* A fill in an event's own colour at a fixed opacity, so a shaded region is
   visible on both themes without a colour of its own. */
const tint = (col, op) => {
  const a = Math.min(op==null ? 0.30 : op, 0.34), h = String(col).replace('#','');
  if(h.length!==6) return `fill="${col}" fill-opacity="${a}"`;
  const n = parseInt(h, 16);
  return `fill="rgba(${n>>16&255},${n>>8&255},${n&255},${a})"`;
};

/* Pads a figure sideways to at least `ratio` = width/height, keeping it
   centred, so a square figure sits in a wide frame without growing tall. */
function widen(svg, ratio){
  return svg.replace(/viewBox="0 0 ([\d.]+) ([\d.]+)"/, (m, w, h) => {
    w = +w; h = +h; const W = Math.max(w, ratio*h), off = (W-w)/2;
    return `viewBox="${(-off).toFixed(1)} 0 ${W.toFixed(1)} ${h}"`; });
}

/* ---- Venn diagram ----------------------------------------------------
   Two events inside a sample space. `shade` names the regions to fill:
   a (A only), b (B only), ab (both), out (neither), each with a colour key
   ('in', 'mid', 'h', 'out', 'err'). `layout` is 'overlap', 'disjoint' or
   'subset' (A inside B). Labels sit outside every circle, inside S, so no
   outline crosses them. Each region is cut with a clip path, so a
   shaded region is exactly the set it names. */
function venn(o){
  o = Object.assign({w:560, h:360, shade:{}, layout:'overlap', A:'A', B:'B', S:'S', op:0.32}, o||{});
  const id = 'vn'+(++UID), W = o.w, H = o.h, m = 22;
  let ax, bx, ay = H/2+8, by = H/2+8, ra, rb;
  if(o.layout==='disjoint'){ ra = rb = H*0.27; ax = W*0.30; bx = W*0.70; }
  else if(o.layout==='subset'){ rb = H*0.36; ra = H*0.18; bx = W*0.52; ax = W*0.47; ay = by+H*0.06; }
  else { ra = rb = H*0.31; ax = W*0.39; bx = W*0.61; }
  const cA = `cx="${f2(ax)}" cy="${f2(ay)}" r="${f2(ra)}"`, cB = `cx="${f2(bx)}" cy="${f2(by)}" r="${f2(rb)}"`;
  const S = `x="${m}" y="${m}" width="${W-2*m}" height="${H-2*m}"`;
  const col = k => C[k] || k;
  /* a circle as a path, so a clip path can subtract it with the even-odd rule */
  const cp = (x, y, r) => `M${f2(x-r)} ${f2(y)}a${f2(r)} ${f2(r)} 0 1 0 ${f2(2*r)} 0a${f2(r)} ${f2(r)} 0 1 0 ${f2(-2*r)} 0Z`;
  const box = `M0 0H${W}V${H}H0Z`, pA = cp(ax, ay, ra), pB = cp(bx, by, rb);
  /* the complement of a region is the box with that region cut out */
  const cut = (k, d) => `<clipPath id="${id}${k}"><path d="${box}${d}" clip-rule="evenodd"/></clipPath>`;
  const g = [`<defs>
    <clipPath id="${id}cb"><circle ${cB}/></clipPath>
    ${cut('na', pA)}${cut('nb', pB)}
  </defs>`];
  const sh = o.shade;
  /* outside both circles: the box minus A, clipped again to the box minus B */
  if(sh.out) g.push(`<g clip-path="url(#${id}na)"><rect ${S} ${tint(col(sh.out), o.op*0.8)} clip-path="url(#${id}nb)"/></g>`);
  /* in the subset layout A lies inside B, so A is shaded whole rather than cut by B */
  if(sh.a)   g.push(`<circle ${cA} ${tint(col(sh.a), o.op)}${o.layout==='subset' ? '' : ` clip-path="url(#${id}nb)"`}/>`);
  if(sh.b)   g.push(`<circle ${cB} ${tint(col(sh.b), o.op)} clip-path="url(#${id}na)"/>`);
  if(sh.ab)  g.push(`<circle ${cA} ${tint(col(sh.ab), o.op*1.4)} clip-path="url(#${id}cb)"/>`);
  g.push(`<rect ${S} fill="none" stroke="${C.axis}" stroke-width="1.6" rx="3"/>`);
  g.push(`<circle ${cA} fill="none" stroke="${C.in}" stroke-width="2.4"/>`);
  g.push(`<circle ${cB} fill="none" stroke="${C.mid}" stroke-width="2.4"/>`);
  /* labels: S in the top-left corner, A up and left of its circle, B up and right */
  g.push(TX(o.S, {xLeft:m+12, baseline:m+30, size:20, color:C.ink, figW:W}));
  const la = o.layout==='subset' ? [ax-ra*0.15, ay-ra-14] : [ax-ra*0.78, ay-ra*0.82];
  const lb = o.layout==='subset' ? [bx+rb*0.70, by-rb*0.80] : [bx+rb*0.78, by-rb*0.82];
  g.push(TX(o.A, {xRight:la[0], baseline:la[1], size:20, color:C.in, figW:W}));
  g.push(TX(o.B, {xLeft:lb[0], baseline:lb[1], size:20, color:C.mid, figW:W}));
  /* optional marks inside regions: [region, tex] with region a, b, ab or out */
  const at = { a:[ax-ra*0.5, ay+6], b:[bx+rb*0.5, by+6], ab:[(ax+bx)/2, ay+6], out:[W-m-16, H-m-16] };
  if(o.layout==='disjoint'){ at.a = [ax, ay+6]; at.b = [bx, by+6]; }
  if(o.layout==='subset'){ at.a = [ax, ay+6]; at.b = [bx+rb*0.55, by-rb*0.15]; }
  (o.marks||[]).forEach(([r, t, c])=>{
    const p = at[r]; if(!p) return;
    g.push(TX(t, r==='out' ? {xRight:p[0], baseline:p[1], size:17, color:col(c||'ink'), figW:W}
                           : {xMid:p[0], baseline:p[1], size:17, color:col(c||'ink'), figW:W}));
  });
  return `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" role="img" font-family="Inter,-apple-system,sans-serif">${g.join('')}</svg>`;
}

/* ---- outcome chips ---------------------------------------------------
   A finite sample space drawn as a row (or rows) of labelled discs. `kind(s)`
   returns a colour key for the disc of outcome s, or null for a plain disc;
   `ring(s)` an outline key. Used for a die, an urn and short bit strings. */
function chips(o){
  o = Object.assign({w:600, perRow:6, r:26, gap:18, top:56, kind:()=>null, ring:()=>null, caption:null}, o||{});
  const n = o.items.length, rows = Math.ceil(n/o.perRow), cell = 2*o.r+o.gap;
  const W = o.w, x0 = (W - Math.min(n,o.perRow)*cell + o.gap)/2 + o.r, H = o.top + rows*cell + 18;
  const g = [`<rect x="12" y="12" width="${W-24}" height="${H-24}" fill="none" stroke="${C.axis}" stroke-width="1.6" rx="3"/>`];
  g.push(TX(o.S||'S', {xLeft:26, baseline:44, size:20, color:C.ink, figW:W}));
  o.items.forEach((s,i)=>{
    const x = x0 + (i % o.perRow)*cell, y = o.top + Math.floor(i/o.perRow)*cell + o.r;
    const k = o.kind(s, i), rk = o.ring(s, i);
    g.push(`<circle cx="${f2(x)}" cy="${f2(y)}" r="${o.r}" ${k ? tint(C[k], 0.34) : `fill="${C.plate}"`} stroke="${rk ? C[rk] : C.ruleStrong}" stroke-width="${rk ? 3 : 1.4}"/>`);
    g.push(TX(String(o.label ? o.label(s) : s), {xMid:x, baseline:y+7, size:19, color:C.ink, figW:W}));
  });
  return `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" role="img" font-family="Inter,-apple-system,sans-serif">${g.join('')}</svg>`;
}

/* ---- two dice ---------------------------------------------------------
   The 36 outcomes (i, j) of two dice as a 6×6 grid: first die across, second
   die up. `kind(i,j)` gives the fill key of a cell; `ring(i,j)` an outline
   key. Axis names sit outside the grid. */
function dice(o){
  o = Object.assign({cell:54, kind:()=>null, ring:()=>null, dark:false}, o||{});
  /* on a navy opening the plate and the ink are the page's own, not the theme's */
  const plate = o.dark ? 'fill="none"' : `fill="${C.plate}"`, rule = o.dark ? 'rgba(230,226,217,.45)' : C.rule,
        ink = o.dark ? '#E6E2D9' : C.ink, mut = o.dark ? '#B9B3A8' : C.muted, op = o.dark ? 0.85 : 0.36;
  const c = o.cell, L = 84, T = 26, W = L + 6*c + 30, H = T + 6*c + 78;
  const g = [];
  for(let i=1;i<=6;i++) for(let j=1;j<=6;j++){
    const x = L + (i-1)*c, y = T + (6-j)*c, k = o.kind(i,j), rk = o.ring(i,j);
    g.push(`<rect x="${x+3}" y="${y+3}" width="${c-6}" height="${c-6}" rx="3" ${k ? tint(C[k], op) : plate} stroke="${rk ? C[rk] : rule}" stroke-width="${rk ? 2.6 : 1.2}"/>`);
  }
  for(let i=1;i<=6;i++){
    g.push(TX(String(i), {xMid:L+(i-0.5)*c, baseline:T+6*c+26, size:16, color:mut, figW:W}));
    g.push(TX(String(i), {xRight:L-12, baseline:T+(6.5-i)*c+6, size:16, color:mut, figW:W}));
  }
  g.push(TX('\\text{first die } i', {xMid:L+3*c, baseline:T+6*c+62, size:17, color:ink, figW:W}));
  g.push(`<g transform="translate(26 ${T+3*c}) rotate(-90)">${TX('\\text{second die } j', {xMid:0, baseline:6, size:17, color:ink, figW:W})}</g>`);
  return `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" role="img" font-family="Inter,-apple-system,sans-serif">${g.join('')}</svg>`;
}

/* ---- a two-stage tree ------------------------------------------------
   Root, two first-stage branches, two second-stage branches each, and the
   product of the path at each leaf. `o.b1 = [[label, prob-tex], …]`,
   `o.b2 = [[[label, prob-tex],[label, prob-tex]], …]`, `o.leaf = [tex,…]`
   (four leaf labels), `o.hi` an array of leaf indices to colour. */
function tree(o){
  o = Object.assign({w:640, h:400, hi:[], hiCol:'h'}, o||{});
  const W = o.w, H = o.h, x0 = 36, x1 = 236, x2 = 436, g = [];
  const y0 = H/2, y1 = [H*0.27, H*0.73], ys = [H*0.10, H*0.40, H*0.60, H*0.90];
  const node = (x,y) => g.push(`<circle cx="${x}" cy="${f2(y)}" r="5" fill="${C.ink}"/>`);
  const edge = (xa,ya,xb,yb,c) => g.push(`<line x1="${xa}" y1="${f2(ya)}" x2="${xb}" y2="${f2(yb)}" stroke="${c||C.ruleStrong}" stroke-width="2"/>`);
  o.b1.forEach(([lab,p],k)=>{
    const on = o.hi.some(L => Math.floor(L/2)===k);
    edge(x0,y0,x1,y1[k], on ? C[o.hiCol] : null);
    g.push(TX(p, {xMid:(x0+x1)/2-6, baseline:(y0+y1[k])/2 + (k? 30:-14), size:17, color:C.muted, figW:W}));
    g.push(TX(lab, {xLeft:x1+12, baseline:y1[k]+6, size:18, color:C.ink, figW:W}));
    o.b2[k].forEach(([lab2,p2],j)=>{
      const L = 2*k+j, yy = ys[L], hl = o.hi.includes(L);
      edge(x1+64, y1[k], x2, yy, hl ? C[o.hiCol] : null);
      g.push(TX(p2, {xMid:(x1+64+x2)/2+4, baseline:(y1[k]+yy)/2 + (j? 34:-12), size:16, color:C.muted, figW:W}));
      g.push(TX(lab2, {xLeft:x2+12, baseline:yy+6, size:18, color:C.ink, figW:W}));
      if(o.leaf) g.push(TX(o.leaf[L], {xLeft:x2+70, baseline:yy+6, size:17, color:hl ? C[o.hiCol] : C.muted, figW:W}));
      node(x2, yy);
    });
    node(x1, y1[k]);
  });
  node(x0, y0);
  return `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" role="img" font-family="Inter,-apple-system,sans-serif">${g.join('')}</svg>`;
}

/* ---- the unit square --------------------------------------------------
   Probability as area. The square is cut into a column for each first-stage
   event (widths p1[k]); each column is cut into a lower part with the
   conditional probability q[k] as its height. `hi` names the cells to fill
   ('k0' the lower part of column k, 'k1' the upper). Used for total
   probability, Bayes' rule and independence. */
function square(o){
  o = Object.assign({s:330, p:[0.5,0.5], q:[0.5,0.5], hi:{}, cols:['in','mid'], colTex:null, rowTex:null}, o||{});
  const s = o.s, L = 80, T = 44, W = L + s + 150, H = T + s + 70, g = [];
  let x = L;
  o.p.forEach((pk,k)=>{
    const w = pk*s, hLow = o.q[k]*s;
    const cellLow = o.hi[k+'0'], cellUp = o.hi[k+'1'];
    g.push(`<rect x="${f2(x)}" y="${f2(T+s-hLow)}" width="${f2(w)}" height="${f2(hLow)}" ${cellLow ? tint(C[cellLow], 0.42) : `fill="${C.plate}"`} stroke="${C.ruleStrong}" stroke-width="1.2"/>`);
    g.push(`<rect x="${f2(x)}" y="${T}" width="${f2(w)}" height="${f2(s-hLow)}" ${cellUp ? tint(C[cellUp], 0.42) : `fill="${C.plate}"`} stroke="${C.ruleStrong}" stroke-width="1.2"/>`);
    if(o.colTex && w > 34) g.push(TX(o.colTex[k], {xMid:x+w/2, baseline:T+s+30, size:17, color:C[o.cols[k]]||C.ink, figW:W}));
    x += w;
  });
  g.push(`<rect x="${L}" y="${T}" width="${s}" height="${s}" fill="none" stroke="${C.axis}" stroke-width="1.8"/>`);
  if(o.rowTex) o.rowTex.forEach(([t,y,c])=> g.push(TX(t, {xLeft:L+s+14, baseline:T+s-y*s+6, size:17, color:C[c]||C.ink, figW:W})));
  if(o.top) g.push(TX(o.top, {xMid:L+s/2, baseline:T-14, size:17, color:C.ink, figW:W}));
  return `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" role="img" font-family="Inter,-apple-system,sans-serif">${g.join('')}</svg>`;
}

/* ---- a tree of any shape ---------------------------------------------
   `o.root.kids` lists the first-stage branches. A branch is
   {lab, p, kids, leaf, hi}: the label of the node it reaches, the branch
   probability (TeX), its own branches, the leaf text when it has none, and
   `hi` (a colour key, or true for `o.hiCol`) to colour the path that ends
   at that leaf. Leaves are spaced evenly from top to bottom in the order
   they are listed; an inner node sits midway between its first and last
   branch, so a tree that stops early on some paths draws correctly. */
function treeG(o){
  o = Object.assign({w:640, h:400, hiCol:'h', x0:30, labW:58, leafW:110, top:30, bot:30, pfs:16, lfs:18, dark:false}, o||{});
  const W = o.w, H = o.h, g = [];
  /* on a navy opening the ink is the page's own, not the theme's */
  const ink = o.dark ? '#E6E2D9' : C.ink, mut = o.dark ? '#B9B3A8' : C.muted, rule = o.dark ? 'rgba(230,226,217,.55)' : C.ruleStrong;
  const isLeaf = n => !(n.kids && n.kids.length);
  const depth = n => isLeaf(n) ? 0 : 1 + Math.max(...n.kids.map(depth));
  const count = n => isLeaf(n) ? 1 : n.kids.reduce((s,k)=>s+count(k), 0);
  const D = depth(o.root), L = count(o.root);
  /* the last level keeps room for its label and the leaf text */
  const dx = (W - o.x0 - o.labW - o.leafW) / D, step = L>1 ? (H-o.top-o.bot)/(L-1) : 0;
  let leafN = 0;
  const place = (n, d) => {
    n._x = o.x0 + d*dx;
    if(isLeaf(n)) n._y = L>1 ? o.top + (leafN++)*step : H/2;
    else { n.kids.forEach(k=>place(k, d+1)); n._y = (n.kids[0]._y + n.kids[n.kids.length-1]._y)/2; }
  };
  place(o.root, 0);
  /* a path is coloured when a leaf beneath it is marked */
  const hiOf = n => n.hi ? (n.hi===true ? o.hiCol : n.hi) : isLeaf(n) ? null
                  : n.kids.map(hiOf).find(Boolean) || null;
  const draw = (n, isRoot) => {
    const xs = isRoot ? n._x : n._x + o.labW;
    (n.kids||[]).forEach(k=>{
      const hk = hiOf(k), col = hk ? C[hk] : rule;
      g.push(`<line x1="${f2(xs)}" y1="${f2(n._y)}" x2="${f2(k._x)}" y2="${f2(k._y)}" stroke="${col}" stroke-width="${hk ? 2.6 : 2}"/>`);
      /* the branch probability sits beside the middle of its edge, pushed
         along the edge's normal to the outer side (up for a rising edge, down
         for a falling one) far enough that the text box clears the line */
      if(k.p!=null){
        const dx = k._x-xs, dy = k._y-n._y, L = Math.hypot(dx,dy) || 1;
        const nx = dy > 0.5 ? -dy/L : dy/L, ny = dy > 0.5 ? dx/L : -dx/L;
        const tw = 0.6*o.pfs*String(k.p).replace(/\\[a-z]+|[{}]/g,'').length, th = o.pfs;
        const d = 10 + 0.5*tw*Math.abs(nx) + 0.5*th*Math.abs(ny);
        const cx = (xs+k._x)/2 + nx*d, cy = (n._y+k._y)/2 + ny*d;
        g.push(TX(k.p, {xMid:cx, baseline:cy + 0.36*th, size:o.pfs, color:mut, figW:W}));
      }
      g.push(TX(k.lab, {xLeft:k._x+11, baseline:k._y+6, size:o.lfs, color:ink, figW:W}));
      if(isLeaf(k) && k.leaf!=null) g.push(TX(k.leaf, {xLeft:k._x+o.labW+6, baseline:k._y+6, size:o.pfs+1, color:hk ? C[hk] : mut, figW:W}));
      draw(k, false);
      g.push(`<circle cx="${f2(k._x)}" cy="${f2(k._y)}" r="5" fill="${ink}"/>`);
    });
  };
  draw(o.root, true);
  g.push(`<circle cx="${f2(o.root._x)}" cy="${f2(o.root._y)}" r="5" fill="${ink}"/>`);
  return `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" role="img" font-family="Inter,-apple-system,sans-serif">${g.join('')}</svg>`;
}

/* A seeded uniform generator (mulberry32): every simulated run is the same
   on every build, so the artifact stays byte-reproducible. */
function urng(seed){
  let a = seed>>>0;
  return () => { a = (a + 0x6D2B79F5)>>>0; let t = a;
    t = Math.imul(t ^ (t>>>15), t | 1); t ^= t + Math.imul(t ^ (t>>>7), t | 61);
    return ((t ^ (t>>>14))>>>0) / 4294967296; };
}

/* ---- a probability mass function --------------------------------------
   Stems at the values of a discrete random variable, one stem a value, with
   the height its probability, and a round tip.
   o.xs, o.ps   the values and their probabilities
   o.key(x)     colour key of the stem at x ('out', 'h', 'err', 'mid'), or
                null for the neutral C.in
   o.lab(x,p)   TeX written above the stem at x, or null; `labs:true` writes
                every probability as given in o.pl (strings) or o.ps
   o.xr, o.yr, o.xticks, o.yticks, o.xlabel, o.ylabel, o.w, o.h, o.pad
   Returns the svg. */
function pmf(o){
  const xs = o.xs, ps = o.ps, pmax = Math.max(...ps);
  const xr = o.xr || [Math.min(...xs) - 0.8, Math.max(...xs) + 0.8];
  const a = P.Axes(Object.assign({ w:o.w||560, h:o.h||320, xr, yr:o.yr || [0, pmax*1.24],
    xlabel:o.xlabel!=null ? o.xlabel : 'x', ylabel:o.ylabel!=null ? o.ylabel : 'P_X(x)',
    xticksOverride:o.xticks || xs, yticksOverride:o.yticks || null, ytarget:4, zeroAxes:false,
    pad:o.pad || {l:62, r:20, t:20, b:44} }, o.xtickfmt ? {xtickfmt:o.xtickfmt} : {}, o.axes || {}));
  xs.forEach((x, i)=>{
    const k = o.key ? o.key(x) : null;
    /* a stem with a round tip: an arrowhead is kept for impulses, which a
       later module uses for the density of a discrete random variable */
    const col = k ? C[k] : C.in, X = a.sx(x).toFixed(2), Y = a.sy(ps[i]).toFixed(2);
    a.raw(`<line x1="${X}" y1="${a.sy(0).toFixed(2)}" x2="${X}" y2="${Y}" stroke="${col}" stroke-width="2.4"/>`);
    a.raw(`<circle cx="${X}" cy="${Y}" r="5.4" fill="${col}"/>`);
    const t = o.lab ? o.lab(x, ps[i]) : o.labs ? (o.pl ? o.pl[i] : String(ps[i])) : null;
    /* the label clears the round tip; a stacked fraction reaches further down */
    if(t) a.note(x, ps[i], t, { tex:true, anchor:'middle', color:k ? C[k] : C.ink, fs:o.lfs || (/frac/.test(t) ? 17 : 15),
      dy:/frac/.test(t) ? -30 : -17 });
  });
  if(o.extra) o.extra(a);
  return a.svg();
}

/* ---- a cumulative distribution function -------------------------------
   The staircase of a discrete random variable: flat between its values,
   jumping by P_X(x_i) at x_i. A closed dot marks the value the function
   takes at a jump, an open dot the limit from the left, so the drawing
   says F_X(x) = P(X <= x) is continuous from the right.
   o.xs, o.ps   the values and their probabilities (sorted by value)
   o.key(i)     colour key of step i (the flat piece starting at xs[i]),
                or null; step -1 is the piece before the first value
   o.jumps      draw the jumps as faint dotted lines
   o.upto       x where a coloured flat piece ends; past it the piece is neutral
   o.xr, o.yticks, o.xlabel, o.ylabel, o.w, o.h, o.pad
   Returns the svg. */
function cdf(o){
  const xs = o.xs, ps = o.ps, n = xs.length;
  const xr = o.xr || [xs[0] - 1, xs[n-1] + 1];
  const F = []; ps.reduce((s, p, i)=> (F[i] = s + p), 0);
  const a = P.Axes(Object.assign({ w:o.w||560, h:o.h||320, xr, yr:[0, 1.12],
    xlabel:o.xlabel!=null ? o.xlabel : 'x', ylabel:o.ylabel!=null ? o.ylabel : 'F_X(x)',
    xticksOverride:o.xticks || xs, yticksOverride:o.yticks || [0, 0.5, 1], zeroAxes:false,
    pad:o.pad || {l:62, r:20, t:20, b:44} }, o.xtickfmt ? {xtickfmt:o.xtickfmt} : {}, o.axes || {}));
  const col = i => { const k = o.key ? o.key(i) : null; return k ? C[k] : C.in; };
  /* the flat pieces: before the first value, between values, after the last */
  a.poly([[xr[0], 0], [xs[0], 0]], { color:col(-1) });
  for(let i=0;i<n;i++){
    const end = i < n-1 ? xs[i+1] : xr[1];
    /* with `upto`, a coloured piece stops at that x and the rest is neutral,
       so a marked interval (a,b] does not run past b */
    if(o.upto != null && col(i) !== C.in && end > o.upto && xs[i] < o.upto){
      a.poly([[xs[i], F[i]], [o.upto, F[i]]], { color:col(i) });
      a.poly([[o.upto, F[i]], [end, F[i]]], { color:C.in });
    } else a.poly([[xs[i], F[i]], [end, F[i]]], { color:o.upto != null && xs[i] >= o.upto ? C.in : col(i) });
  }
  /* the jumps, dotted, then the dots: open at the left limit, closed at the value */
  const r = 5.2, sw = 2;
  for(let i=0;i<n;i++){
    const lo = i ? F[i-1] : 0;
    if(o.jumps) a.poly([[xs[i], lo], [xs[i], F[i]]], { color:C.muted, dash:'3 4', width:1.2 });
    a.raw(`<circle cx="${a.sx(xs[i]).toFixed(2)}" cy="${a.sy(lo).toFixed(2)}" r="${r}" fill="${C.plate}" stroke="${col(i-1)}" stroke-width="${sw}"/>`);
    a.raw(`<circle cx="${a.sx(xs[i]).toFixed(2)}" cy="${a.sy(F[i]).toFixed(2)}" r="${r}" fill="${col(i)}" stroke="${col(i)}" stroke-width="${sw}"/>`);
  }
  if(o.extra) o.extra(a, F);
  return a.svg();
}

/* ---- a probability density function -----------------------------------
   The density of a continuous random variable as a curve, with the
   probability asked for as a shaded area under it.
   o.f(x)       the density; 0 outside the support
   o.brk        x values where f has a corner or a jump; the curve is sampled
                on each side of them so corners stay sharp and jumps vertical
   o.shade      list of {a, b, key} areas, clipped to the plot; key is a
                colour key (default 'out')
   o.key        colour key of the curve (default 'in')
   o.xr, o.yr, o.xticks, o.yticks, o.xlabel, o.ylabel, o.w, o.h, o.pad,
   o.axes, o.extra(a)
   Returns the svg. */
function pdf(o){
  const xr = o.xr, f = o.f;
  const a = P.Axes(Object.assign({ w:o.w||560, h:o.h||320, xr, yr:o.yr,
    xlabel:o.xlabel!=null ? o.xlabel : 'x', ylabel:o.ylabel!=null ? o.ylabel : 'f_X(x)',
    xticksOverride:o.xticks || null, yticksOverride:o.yticks || null, ytarget:4, zeroAxes:false,
    pad:o.pad || {l:62, r:20, t:20, b:44} }, o.axes || {}));
  /* sample points: an even grid plus both sides of every break */
  const brk = (o.brk || []).filter(b => b > xr[0] && b < xr[1]), eps = (xr[1]-xr[0])*1e-6;
  const grid = (lo, hi, n) => { const t = []; for(let i=0;i<=n;i++) t.push(lo + (hi-lo)*i/n); return t; };
  const pts = (lo, hi) => {
    const cuts = [lo, ...brk.filter(b => b > lo && b < hi), hi], xs = [];
    for(let k=0;k<cuts.length-1;k++){
      const s = k ? cuts[k] + eps : cuts[k], e = k < cuts.length-2 ? cuts[k+1] - eps : cuts[k+1];
      xs.push(...grid(s, e, 120));
    }
    return xs;
  };
  /* the shaded areas first, under the curve */
  (o.shade || []).forEach(s => {
    const lo = Math.max(s.a, xr[0]), hi = Math.min(s.b, xr[1]);
    if(!(hi > lo)) return;
    const xs = pts(lo, hi);
    const d = `M${f2(a.sx(lo))},${f2(a.sy(0))}` + xs.map(x => `L${f2(a.sx(x))},${f2(a.sy(f(x)))}`).join('')
      + `L${f2(a.sx(hi))},${f2(a.sy(0))}Z`;
    a.raw(`<path d="${d}" ${tint(C[s.key || 'out'], 0.34)} stroke="none"/>`);
  });
  /* the curve, joined across the breaks so a jump draws as a vertical edge */
  const xs = pts(xr[0], xr[1]);
  a.poly(xs.map(x => [x, f(x)]), { color:C[o.key || 'in'] });
  if(o.extra) o.extra(a);
  return a.svg();
}

/* ---- a continuous cumulative distribution function ---------------------
   F_X as a curve from 0 to 1; flat pieces stay flat. A discrete CDF keeps
   the staircase of `cdf` above.
   o.F(x), o.brk (corners), o.key, o.marks: list of {x, key} points drawn
   on the curve with a dashed drop to the x axis,
   o.xr, o.xticks, o.yticks, o.xlabel, o.ylabel, o.w, o.h, o.pad, o.axes,
   o.extra(a)
   Returns the svg. */
function cdfc(o){
  const xr = o.xr, F = o.F;
  const a = P.Axes(Object.assign({ w:o.w||560, h:o.h||320, xr, yr:[0, 1.12],
    xlabel:o.xlabel!=null ? o.xlabel : 'x', ylabel:o.ylabel!=null ? o.ylabel : 'F_X(x)',
    xticksOverride:o.xticks || null, yticksOverride:o.yticks || [0, 0.5, 1], zeroAxes:false,
    pad:o.pad || {l:62, r:20, t:20, b:44} }, o.axes || {}));
  const brk = (o.brk || []).filter(b => b > xr[0] && b < xr[1]);
  const cuts = [xr[0], ...brk, xr[1]], ps = [];
  for(let k=0;k<cuts.length-1;k++) for(let i=0;i<=160;i++){
    const x = cuts[k] + (cuts[k+1]-cuts[k])*i/160; ps.push([x, F(x)]); }
  a.poly(ps, { color:C[o.key || 'in'] });
  (o.marks || []).forEach(m => {
    const col = C[m.key || 'h'], y = F(m.x);
    a.poly([[m.x, 0], [m.x, y]], { color:col, dash:'5 4', width:1.5 });
    a.raw(`<circle cx="${f2(a.sx(m.x))}" cy="${f2(a.sy(y))}" r="5.4" fill="${col}"/>`);
  });
  if(o.extra) o.extra(a);
  return a.svg();
}

/* ---- a region of the x, y plane ---------------------------------------
   The support of a pair of random variables and the event asked about.
   o.parts   list of {x:[a,b], lo, hi, key, brk}: the points with a <= x <= b
             and lo(x) <= y <= hi(x). lo and hi are numbers or functions.
             Without a key the part is the support: hairline outline, muted
             fill, no event colour. With a key it is an event or a strip.
   o.lines   list of {pts:[[x,y],…], key, dash, width}: boundaries, slices
   o.arrows  list of {from:[x,y], to:[x,y], key}: integration directions
   o.dots    list of {x, y, key, r}
   o.notes   list of [x, y, tex, key, anchor, fs]
   o.xr, o.yr, o.xticks, o.yticks, o.xfmt, o.yfmt, o.xlabel, o.ylabel,
   o.w, o.h, o.pad, o.extra(a)
   o.equal   true gives both axes one length per unit (for circles)
   Returns the svg. */
function region(o){
  const make = (xr, yr) => P.Axes(Object.assign({ w:o.w||560, h:o.h||360, xr, yr,
    xlabel:o.xlabel!=null ? o.xlabel : 'x', ylabel:o.ylabel!=null ? o.ylabel : 'y',
    xticksOverride:o.xticks || null, yticksOverride:o.yticks || null, grid:false, zeroAxes:true,
    ynameAtAxis:true, pad:o.pad || {l:44, r:30, t:30, b:44} },
    o.xfmt ? {xtickfmt:o.xfmt} : {}, o.yfmt ? {ytickfmt:o.yfmt} : {}));
  let a = make(o.xr, o.yr);
  if(o.equal){
    /* one length per unit on both axes, so a circle is drawn round: the
       range of the longer scale is widened about its centre */
    const ux = Math.abs(a.sx(1)-a.sx(0)), uy = Math.abs(a.sy(1)-a.sy(0));
    const grow = (r, k) => { const m = (r[0]+r[1])/2, h = (r[1]-r[0])/2*k; return [m-h, m+h]; };
    a = make(ux > uy ? grow(o.xr, ux/uy) : o.xr, uy > ux ? grow(o.yr, uy/ux) : o.yr);
  }
  const val = (f, x) => typeof f === 'function' ? f(x) : f;
  const col = k => C[k] || k;
  (o.parts || []).forEach(s => {
    const [p, q] = s.x, xs = [];
    for(let i=0;i<=180;i++) xs.push(p + (q-p)*i/180);
    (s.brk || []).forEach(b => { if(b > p && b < q) xs.push(b); });
    xs.sort((u, v)=>u-v);
    /* the upper boundary left to right, then the lower boundary back */
    const top = xs.map(x => `${f2(a.sx(x))},${f2(a.sy(val(s.hi, x)))}`);
    const bot = xs.slice().reverse().map(x => `${f2(a.sx(x))},${f2(a.sy(val(s.lo, x)))}`);
    const d = 'M' + top.concat(bot).join('L') + 'Z';
    if(s.key) a.under(`<path d="${d}" ${tint(col(s.key), s.op || 0.30)} stroke="${s.outline===false ? 'none' : col(s.key)}" stroke-width="1.8" stroke-linejoin="round"/>`);
    else a.under(`<path d="${d}" ${tint(C.muted, s.op || 0.14)} stroke="${s.outline===false ? 'none' : C.ruleStrong}" stroke-width="1.6" stroke-linejoin="round"/>`);
  });
  (o.lines || []).forEach(l => a.poly(l.pts, { color:col(l.key || 'muted'), dash:l.dash, width:l.width || 1.8 }));
  (o.arrows || []).forEach(v => {
    const x1 = a.sx(v.from[0]), y1 = a.sy(v.from[1]), x2 = a.sx(v.to[0]), y2 = a.sy(v.to[1]);
    const L = Math.hypot(x2-x1, y2-y1) || 1, ux = (x2-x1)/L, uy = (y2-y1)/L, c = col(v.key || 'h');
    a.raw(`<line x1="${f2(x1)}" y1="${f2(y1)}" x2="${f2(x2-8*ux)}" y2="${f2(y2-8*uy)}" stroke="${c}" stroke-width="2.4"/>`);
    a.raw(`<path d="M${f2(x2)},${f2(y2)} L${f2(x2-10*ux-5*uy)},${f2(y2-10*uy+5*ux)} L${f2(x2-10*ux+5*uy)},${f2(y2-10*uy-5*ux)} Z" fill="${c}"/>`);
  });
  (o.dots || []).forEach(p => a.raw(`<circle cx="${f2(a.sx(p.x))}" cy="${f2(a.sy(p.y))}" r="${p.r || 5.4}" fill="${col(p.key || 'h')}"/>`));
  if(o.extra) o.extra(a);
  (o.notes || []).forEach(([x, y, t, k, anchor, fs]) =>
    a.note(x, y, t, { tex:true, anchor:anchor || 'middle', color:k ? col(k) : C.ink, fs:fs || 16 }));
  return a.svg();
}

/* ---- a joint PMF as labelled points -----------------------------------
   One point in the x, y plane for each pair with positive probability.
   o.pts    list of {x, y, p, lab, dx, dy}: p the probability, lab its TeX
            (default String(p)); dx, dy move the label in pixels
   o.key(pt) colour key of a point in the event asked about, or null
   o.lines  guide lines, list of {pts:[[x,y],…], key, dash}
   o.notes  list of [x, y, tex, key, anchor, fs]
   o.xr, o.yr, o.xticks, o.yticks, o.xlabel, o.ylabel, o.w, o.h, o.pad
   Returns the svg. */
function joint(o){
  const xs = o.pts.map(p=>p.x), ys = o.pts.map(p=>p.y);
  const xr = o.xr || [Math.min(0, ...xs) - 0.5, Math.max(...xs) + 0.7];
  const yr = o.yr || [Math.min(0, ...ys) - 0.5, Math.max(...ys) + 0.7];
  const ints = (lo, hi) => { const t = []; for(let k=Math.ceil(lo); k<=Math.floor(hi); k++) t.push(k); return t; };
  const a = P.Axes({ w:o.w||560, h:o.h||360, xr, yr,
    xlabel:o.xlabel!=null ? o.xlabel : 'x', ylabel:o.ylabel!=null ? o.ylabel : 'y',
    xticksOverride:[], yticksOverride:[], grid:false, zeroAxes:true, ynameAtAxis:true,
    pad:o.pad || {l:50, r:30, t:30, b:70} });
  /* grid lines at the values, with the numbers at the foot and the left edge,
     so no number sits against a point that lies on an axis */
  (o.xticks || ints(xr[0], xr[1])).forEach(v => {
    a.under(`<line x1="${f2(a.sx(v))}" y1="${f2(a.y1)}" x2="${f2(a.sx(v))}" y2="${f2(a.y0)}" stroke="${C.rule}" stroke-width="1"/>`);
    a.note(v, yr[0], String(v), { tex:true, anchor:'middle', color:C.muted, fs:14, dy:20 }); });
  (o.yticks || ints(yr[0], yr[1])).forEach(v => {
    a.under(`<line x1="${f2(a.x0)}" y1="${f2(a.sy(v))}" x2="${f2(a.x1)}" y2="${f2(a.sy(v))}" stroke="${C.rule}" stroke-width="1"/>`);
    a.note(xr[0], v, String(v), { tex:true, anchor:'end', color:C.muted, fs:14, dx:-10, dy:3 }); });
  (o.lines || []).forEach(l => a.poly(l.pts, { color:C[l.key] || C.muted, dash:l.dash || '6 5', width:1.6 }));
  o.pts.forEach(p => {
    if(p.p === 0) return;
    const k = o.key ? o.key(p) : null, c = k ? C[k] : C.in;
    a.raw(`<circle cx="${f2(a.sx(p.x))}" cy="${f2(a.sy(p.y))}" r="${o.r || 8}" fill="${c}"/>`);
    const t = p.lab != null ? p.lab : String(p.p);
    if(t !== '') a.note(p.x, p.y, t, { tex:true, anchor:'middle', color:k ? c : C.ink, fs:o.lfs || 16,
      dx:p.dx || 0, dy:p.dy != null ? p.dy : -(/frac/.test(t) ? 32 : 20) });
  });
  (o.notes || []).forEach(([x, y, t, k, anchor, fs]) =>
    a.note(x, y, t, { tex:true, anchor:anchor || 'middle', color:k ? C[k] : C.ink, fs:fs || 16 }));
  return a.svg();
}

/* ---- a joint PMF table ------------------------------------------------
   x in the rows, y in the columns. With margins, the marginal PMF of X is
   the column on the right and that of Y the row at the foot.
   o.xs, o.ys    TeX of the row and column heads
   o.cells       cells[i][j] TeX of P(x_i, y_j)
   o.xn, o.yn    variable letters in the heads (default x and y)
   o.corner      TeX in the top-left cell
   o.mx, o.my    marginals (TeX lists) or null; o.total the corner of both
   o.mxn, o.myn  their names
   o.key(i,j)    colour key of a cell, or null
   o.cw, o.ch, o.hw  cell width, cell height, head column width
   Returns the svg. */
function ptable(o){
  const n = o.xs.length, m = o.ys.length;
  const cw = o.cw || 92, ch = o.ch || 56, hw = o.hw || 118, L = 8, T = 8, fs = o.fs || 18;
  const mx = o.mx || null, my = o.my || null, gap = 10;
  const W = L + hw + m*cw + (mx ? gap + cw + 12 : 0) + L;
  const H = T + ch + n*ch + (my ? gap + ch : 0) + T;
  const g = [];
  const box = (x, y, w, h, k, fill) => g.push(`<rect x="${f2(x)}" y="${f2(y)}" width="${w}" height="${h}" ${k ? tint(C[k], 0.30) : fill || 'fill="none"'} stroke="${C.ruleStrong}" stroke-width="1.2"/>`);
  const txt = (t, x, y, w, h, c, s) => g.push(TX(t, {xMid:x+w/2, baseline:y+h/2+(/frac/.test(t) ? 12 : 7), size:s || fs, color:c || C.ink, figW:W, boxHeight:44}));
  const plate = `fill="${C.plate}"`;
  box(L, T, hw, ch, null, plate); txt(o.corner || 'P_{X,Y}(x,y)', L, T, hw, ch, C.muted, 16);
  o.ys.forEach((y, j) => { const x = L+hw+j*cw; box(x, T, cw, ch, null, plate); txt(`${o.yn || 'y'}=${y}`, x, T, cw, ch, C.muted, 16); });
  o.xs.forEach((x, i) => {
    const y = T+ch+i*ch;
    box(L, y, hw, ch, null, plate); txt(`${o.xn || 'x'}=${x}`, L, y, hw, ch, C.muted, 16);
    o.ys.forEach((_, j) => { const cx = L+hw+j*cw, k = o.key ? o.key(i, j) : null;
      box(cx, y, cw, ch, k); txt(o.cells[i][j], cx, y, cw, ch, C.ink); });
  });
  if(mx){
    const x = L+hw+m*cw+gap, w = cw+12;
    box(x, T, w, ch, null, plate); txt(o.mxn || 'P_X(x)', x, T, w, ch, C.in, 16);
    mx.forEach((t, i) => { const y = T+ch+i*ch; box(x, y, w, ch, 'in'); txt(t, x, y, w, ch, C.ink); });
  }
  if(my){
    const y = T+ch+n*ch+gap;
    box(L, y, hw, ch, null, plate); txt(o.myn || 'P_Y(y)', L, y, hw, ch, C.mid, 16);
    my.forEach((t, j) => { const x = L+hw+j*cw; box(x, y, cw, ch, 'mid'); txt(t, x, y, cw, ch, C.ink); });
    if(mx && o.total) txt(o.total, L+hw+m*cw+gap, y, cw+12, ch, C.muted);
  }
  return `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" role="img" font-family="Inter,-apple-system,sans-serif">${g.join('')}</svg>`;
}

/* ---- a cloud of sample pairs ------------------------------------------
   Points on equal axes: one unit has the same length across and up. The tick
   numbers sit at the foot and the left edge, so no number lies in the cloud.
   o.pts     list of [x, y]; or o.gen(u) with u a seeded uniform generator,
             called o.n times with o.seed
   o.xr, o.yr, o.xticks, o.yticks, o.xlabel, o.ylabel, o.w, o.key, o.r,
   o.lines, o.notes (as in `joint`)
   Returns the svg. */
function scatter(o){
  let pts = o.pts;
  if(!pts){ const u = urng(o.seed || 1); pts = []; for(let i=0;i<(o.n || 200);i++) pts.push(o.gen(u)); }
  const w = o.w || 420;
  const opt = h => ({ w, h, xr:o.xr, yr:o.yr, xlabel:o.xlabel!=null ? o.xlabel : 'x', ylabel:o.ylabel!=null ? o.ylabel : 'y',
    xticksOverride:[], yticksOverride:[], grid:false, zeroAxes:true,
    ynameAtAxis:true, pad:o.pad || {l:50, r:30, t:30, b:70} });
  /* a first frame gives the margins; the height then follows from the width.
     The figure keeps this shape, so a height set from outside is dropped. */
  P.hOverride = null;
  const probe = P.Axes(opt(w));
  const dw = probe.x1 - probe.x0, margins = w - (probe.y0 - probe.y1);
  /* the axis name is measured from the zero line, so its drop adds that line's
     height above the foot of the cloud to keep it under the tick numbers */
  const unit = dw/(o.xr[1]-o.xr[0]), zero = o.yr[0] < 0 ? -o.yr[0]*unit : 0;
  const a = P.Axes(Object.assign(opt(Math.round(margins + unit*(o.yr[1]-o.yr[0]))),
    { xnameDrop:52*P.labelScale() + zero }));
  (o.lines || []).forEach(l => a.poly(l.pts, { color:C[l.key] || C.muted, dash:l.dash, width:l.width || 1.6 }));
  const c = C[o.key || 'in'];
  pts.forEach(([x, y]) => {
    if(x < o.xr[0] || x > o.xr[1] || y < o.yr[0] || y > o.yr[1]) return;
    a.raw(`<circle cx="${f2(a.sx(x))}" cy="${f2(a.sy(y))}" r="${o.r || 2.6}" fill="${c}" fill-opacity="0.75"/>`);
  });
  (o.xticks || []).forEach(v => { a.raw(`<line x1="${f2(a.sx(v))}" y1="${f2(a.y0)}" x2="${f2(a.sx(v))}" y2="${f2(a.y0+6)}" stroke="${C.axis}" stroke-width="1.2"/>`);
    a.note(v, o.yr[0], String(v), { tex:true, anchor:'middle', color:C.muted, fs:13, dy:22 }); });
  (o.yticks || []).forEach(v => { a.raw(`<line x1="${f2(a.x0-6)}" y1="${f2(a.sy(v))}" x2="${f2(a.x0)}" y2="${f2(a.sy(v))}" stroke="${C.axis}" stroke-width="1.2"/>`);
    a.note(o.xr[0], v, String(v), { tex:true, anchor:'end', color:C.muted, fs:13, dx:-10, dy:2 }); });
  (o.notes || []).forEach(([x, y, t, k, anchor, fs]) =>
    a.note(x, y, t, { tex:true, anchor:anchor || 'middle', color:k ? C[k] : C.ink, fs:fs || 16 }));
  return o.ratio ? widen(a.svg(), o.ratio) : a.svg();
}

/* ---- a derived variable pulled back to the x axis ---------------------
   A function g of X, the level W = w, and the set {x : g(x) <= w}.
   o.g(x)       the function, drawn on o.xr
   o.w          the level; a dashed line at W = w
   o.sets       list of {a, b, key}: intervals of x with g(x) <= w, drawn thick
                on the x axis with dashed drops from the curve at the ends
   o.brk        x values where g has a corner or a jump (sampled on each side)
   o.xr, o.yr, o.xticks, o.yticks, o.xlabel, o.ylabel, o.wlabel, o.w2, o.h,
   o.pad, o.extra(a)
   Returns the svg. */
function pullback(o){
  const xr = o.xr, g = o.g;
  const a = P.Axes(Object.assign({ w:o.w2||560, h:o.h||320, xr, yr:o.yr,
    xlabel:o.xlabel!=null ? o.xlabel : 'x', ylabel:o.ylabel!=null ? o.ylabel : 'g(x)',
    xticksOverride:o.xticks || null, yticksOverride:o.yticks || null, ytarget:4, zeroAxes:true,
    pad:o.pad || {l:62, r:24, t:22, b:46} }, o.axes || {}));
  /* the curve, sampled on each side of every break */
  const brk = (o.brk || []).filter(b => b > xr[0] && b < xr[1]), eps = (xr[1]-xr[0])*1e-6;
  const cuts = [xr[0], ...brk, xr[1]], ps = [];
  for(let k=0;k<cuts.length-1;k++){
    const s = k ? cuts[k] + eps : cuts[k], e = k < cuts.length-2 ? cuts[k+1] - eps : cuts[k+1];
    for(let i=0;i<=140;i++){ const x = s + (e-s)*i/140; ps.push([x, g(x)]); }
  }
  a.poly(ps, { color:C.in });
  /* the level and the sets below it */
  a.poly([[xr[0], o.w], [xr[1], o.w]], { color:C.h, dash:'6 5', width:1.6 });
  a.raw(`<circle cx="${f2(a.sx(xr[0]))}" cy="${f2(a.sy(o.w))}" r="5.2" fill="${C.h}"/>`);
  (o.sets || []).forEach(s => {
    const col = C[s.key || 'h'], lo = Math.max(s.a, xr[0]), hi = Math.min(s.b, xr[1]);
    [lo, hi].forEach(x => a.poly([[x, 0], [x, g(Math.min(Math.max(x, xr[0]+eps), xr[1]-eps))]], { color:col, dash:'4 4', width:1.3 }));
    a.raw(`<line x1="${f2(a.sx(lo))}" y1="${f2(a.sy(0))}" x2="${f2(a.sx(hi))}" y2="${f2(a.sy(0))}" stroke="${col}" stroke-width="6" stroke-linecap="round"/>`);
  });
  if(o.extra) o.extra(a);
  return a.svg();
}

/* ---- the convolution integrand ------------------------------------------
   Two densities on one axis: f_X(x), the flipped and slid f_Y(w-x), and their
   product, with the area under the product shaded. That area is f_W(w).
   o.fx, o.fy   the densities (0 outside their supports)
   o.w          the slide; o.brkx, o.brky the break points of each density
   o.ov         [lo, hi] overlap of the two supports, marked on the axis
   o.xr, o.yr, o.xticks, o.yticks, o.xlabel, o.ylabel, o.h, o.w2, o.pad, o.extra(a)
   Returns the svg. */
function overlap(o){
  const xr = o.xr, w = o.w, fx = o.fx, fy = o.fy;
  const a = P.Axes(Object.assign({ w:o.w2||560, h:o.h||320, xr, yr:o.yr,
    xlabel:o.xlabel!=null ? o.xlabel : 'x', ylabel:o.ylabel!=null ? o.ylabel : '',
    xticksOverride:o.xticks || null, yticksOverride:o.yticks || null, ytarget:4, zeroAxes:true,
    pad:o.pad || {l:62, r:24, t:22, b:46} }, o.axes || {}));
  /* sample points: an even grid plus both sides of every break of either curve */
  const brk = [...(o.brkx || []), ...(o.brky || []).map(b => w - b)].filter(b => b > xr[0] && b < xr[1]).sort((p, q) => p - q);
  const eps = (xr[1]-xr[0])*1e-6, cuts = [xr[0], ...brk, xr[1]], xs = [];
  for(let k=0;k<cuts.length-1;k++){
    const s = k ? cuts[k] + eps : cuts[k], e = k < cuts.length-2 ? cuts[k+1] - eps : cuts[k+1];
    for(let i=0;i<=120;i++) xs.push(s + (e-s)*i/120);
  }
  const prod = x => fx(x)*fy(w - x);
  /* the area under the product first */
  const d = `M${f2(a.sx(xs[0]))},${f2(a.sy(0))}` + xs.map(x => `L${f2(a.sx(x))},${f2(a.sy(prod(x)))}`).join('')
    + `L${f2(a.sx(xs[xs.length-1]))},${f2(a.sy(0))}Z`;
  a.raw(`<path d="${d}" ${tint(C.h, 0.34)} stroke="none"/>`);
  a.poly(xs.map(x => [x, fx(x)]), { color:C.in, width:1.8 });
  a.poly(xs.map(x => [x, fy(w - x)]), { color:C.out, width:1.8, dash:'6 4' });
  /* the product curve only where both densities are positive, so the axis stays neutral */
  a.poly(xs.filter(x => !o.ov || (x >= o.ov[0]-eps*2 && x <= o.ov[1]+eps*2)).map(x => [x, prod(x)]), { color:C.h, width:2.4 });
  if(o.ov) a.raw(`<line x1="${f2(a.sx(o.ov[0]))}" y1="${f2(a.sy(0))}" x2="${f2(a.sx(o.ov[1]))}" y2="${f2(a.sy(0))}" stroke="${C.h}" stroke-width="6" stroke-linecap="round"/>`);
  if(o.extra) o.extra(a);
  return a.svg();
}

return { tint, widen, venn, chips, dice, tree, treeG, square, urng, pmf, cdf, pdf, cdfc, region, joint, ptable, scatter, pullback, overlap };
})();
