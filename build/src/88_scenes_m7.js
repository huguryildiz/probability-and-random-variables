/* ==========================================================================
   Module 7 — Conditional probability models, part A.

   Textbook Chapter 7, Sections 7.1 and 7.2: a random variable conditioned on
   an event, and its conditional expected value and variance. The order of
   ideas follows the lecture notes, week 12; every story and every number is
   new. A conditional model is the old model cut to the event and divided by
   the probability of the event.

   Colour roles: the support takes no event colour; the event B is C.h; the
   conditional model and a computed probability are C.out; X is C.in; an
   error is C.err.

   Sections 7.3 to 7.5 and the summary are in their own files, which append
   their scenes to window.SCENES_M7.
   ========================================================================== */
(function(){
const P = PLOT, C = P.COL;
const TX = (s, o) => P.texName(s, o);
const { tint, widen, pmf, pdf } = PFIG;
const SVG = (W, H, g) => `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" role="img" font-family="Inter,-apple-system,sans-serif">${g.join('')}</svg>`;
const f2 = v => (+v).toFixed(2);
/* the axes skip the number at the origin, which here is a value of the variable */
const Z = a => a.note(0, 0, '0', {tex:true, anchor:'middle', color:C.muted, fs:14, dy:20});
/* the Gaussian density with mean m and standard deviation s */
const gauss = (x, m, s) => Math.exp(-0.5*((x-m)/s)**2)/(s*Math.sqrt(2*Math.PI));
/* the binomial PMF of n trials with success probability p */
const binom = (n, p) => { const out = []; let c = 1;
  for(let k=0;k<=n;k++){ out.push(c*p**k*(1-p)**(n-k)); c = c*(n-k)/(k+1); } return out; };

/* A model cut to an event and rescaled, on one pair of axes.
   PMF (o.xs, o.ps): stems outside B faded; the kept stems amber at their old
   height; the conditional stems green beside them at height p/P(B).
   PDF (o.f): the density faded; the area over B amber; the conditional
   density green on B, f/P(B), with vertical edges at the ends of B.
   o.inB(x)      PMF: whether the value x is in B
   o.parts       PDF: list of [lo, hi] intervals that make up B
   o.PB          the probability of B
   o.brk         PDF: x values where f has a corner or a jump
   o.pl          PMF: TeX labels of the conditional stems (in B order), or null
   o.marks       list of {x, key, tex, anchor, y}: dashed vertical lines with a label
   o.notes       list of [x, y, tex, key, anchor, fs]
   o.xr, o.yr, o.xticks, o.yticks, o.xlabel, o.ylabel, o.w, o.h, o.pad
   Returns the svg. */
function restrict(o){
  const a = P.Axes({ w:o.w||560, h:o.h||380, xr:o.xr, yr:o.yr,
    xlabel:o.xlabel, ylabel:o.ylabel, xticksOverride:o.xticks || null, yticksOverride:o.yticks || null,
    ytarget:4, zeroAxes:false, pad:o.pad || {l:62, r:20, t:20, b:44} });
  if(o.xs){
    /* stems: faded outside B, amber and green inside it */
    const dx = o.dx || (o.xr[1]-o.xr[0])*0.022;
    const stem = (x, p, col, wd, r) => {
      const X = f2(a.sx(x)), Y = f2(a.sy(p));
      a.raw(`<line x1="${X}" y1="${f2(a.sy(0))}" x2="${X}" y2="${Y}" stroke="${col}" stroke-width="${wd}"/>`);
      a.raw(`<circle cx="${X}" cy="${Y}" r="${r}" fill="${col}"/>`);
    };
    let j = 0;
    o.xs.forEach((x, i) => {
      const p = o.ps[i];
      if(!o.inB(x)){ stem(x, p, C.muted, 1.8, 4.2); return; }
      stem(x - dx, p, C.h, 2.2, 4.6);
      stem(x + dx, p/o.PB, C.out, 2.6, 5.4);
      const t = o.pl ? o.pl[j] : null; j++;
      if(t) a.note(x + dx, p/o.PB, t, {tex:true, anchor:'middle', color:C.out, fs:17, dy:/frac/.test(t) ? -30 : -17});
    });
  } else {
    /* sample points on [lo, hi]: an even grid plus both sides of every break */
    const eps = (o.xr[1]-o.xr[0])*1e-6, brk = o.brk || [];
    const pts = (lo, hi) => { const cuts = [lo, ...brk.filter(b => b > lo && b < hi), hi], xs = [];
      for(let k=0;k<cuts.length-1;k++){ const s = k ? cuts[k]+eps : cuts[k], e = k < cuts.length-2 ? cuts[k+1]-eps : cuts[k+1];
        for(let i=0;i<=120;i++) xs.push(s + (e-s)*i/120); }
      return xs; };
    const f = o.f;
    o.parts.forEach(([lo, hi]) => {
      /* the kept area under f, amber */
      const xs = pts(lo, hi);
      const d = `M${f2(a.sx(lo))},${f2(a.sy(0))}` + xs.map(x => `L${f2(a.sx(x))},${f2(a.sy(f(x)))}`).join('') + `L${f2(a.sx(hi))},${f2(a.sy(0))}Z`;
      a.raw(`<path d="${d}" ${tint(C.h, 0.30)} stroke="none"/>`);
    });
    /* the whole density, faded */
    a.poly(pts(o.xr[0], o.xr[1]).map(x => [x, f(x)]), {color:C.muted, width:1.6, dash:'6 5'});
    /* the conditional density on each part of B, with its vertical edges */
    o.parts.forEach(([lo, hi]) => {
      const lo2 = Math.max(lo, o.xr[0]), hi2 = Math.min(hi, o.xr[1]);
      const xs = pts(lo2, hi2), ps = xs.map(x => [x, f(x)/o.PB]);
      a.poly([[lo2, 0], ...ps, ...(hi < o.xr[1] ? [[hi2, 0]] : [])], {color:C.out});
    });
  }
  /* marks: a dashed line at a mean, with its name at the top */
  (o.marks || []).forEach(m => {
    const col = C[m.key || 'out'], top = m.y != null ? m.y : o.yr[1]*0.9;
    a.poly([[m.x, 0], [m.x, top]], {color:col, dash:'5 4', width:1.6});
    if(m.tex) a.note(m.x, top, m.tex, {tex:true, anchor:m.anchor || 'middle', color:col, fs:m.fs || 16,
      dx:m.anchor==='end' ? -5 : m.anchor==='start' ? 5 : 0, dy:m.anchor && m.anchor!=='middle' ? 4 : -8});
  });
  (o.notes || []).forEach(([x, y, t, k, anchor, fs]) =>
    a.note(x, y, t, {tex:true, anchor:anchor || 'middle', color:k ? C[k] : C.ink, fs:fs || 16}));
  if(o.extra) o.extra(a);
  return a.svg();
}

/* A gallery of four everyday cases closing a section. */
function realGallery(cfg){
  return { id:cfg.id, module:'M7', nav:cfg.nav, title:cfg.title,
    objective:cfg.objective, keywords:cfg.keywords,
    budget:cfg.budget||'a gallery of four everyday cases. Each figure is one example',
    slide:true, steps:cfg.notes.length-1, blocks:[
    {t:'eyebrow', text:cfg.eyebrow},
    {t:'title', text:cfg.title},
    {t:'cols', ratio:'c-8-4', fill:true, left:[
      {t:'grid', cols:2, gap:'18px 22px', items:cfg.figs.map(([svg,cap])=>[{t:'fig', frame:true, svg, caption:cap}])}
    ], right:cfg.notes.map((n,i)=>i ? {t:'reveal', at:i, items:[n]} : n)}
  ]};
}

/* A laboratory scene: the lede says what to move and what to watch. */
function labScene(id, name, eyebrow, objective, keywords, lede, key){
  return { id, module:'M7', nav:`Laboratory {lab} · ${name}`, title:`Laboratory {lab} · ${name}`,
    objective, keywords, slide:true, steps:0, blocks:[
    {t:'eyebrow', text:eyebrow},
    {t:'title', text:`Laboratory {lab} · ${name}`},
    {t:'lede', text:lede},
    {t:'lab', id:key}
  ]};
}
/* A code page: the bank of programs for one section. */
function codeScene(id, name, eyebrow, objective, keywords){
  return { id, module:'M7', nav:`Code · ${name}`, title:`${name} in code`,
    objective, keywords, slide:true, steps:0, budget:'a code page: the program draws its own figure', blocks:[
    {t:'eyebrow', text:eyebrow},
    {t:'title', text:`${name} in code`},
    {t:'raw', html:()=>CODEBANK.page(id)}
  ]};
}

/* ---- shared models of this part ---------------------------------------- */
/* record sizes X in kB, and the event B = {X >= 3} */
const REC_X = [1,2,3,4,5,6], REC_P = [0.30,0.25,0.20,0.12,0.08,0.05];
/* the packet length: f_X = (x+2)/16 on (0, 4) kB, and B = {X > 2} */
const ramp = x => x>=0 && x<=4 ? (x+2)/16 : 0;
/* the packet gap: exponential with mean 8 ms, and B = {T > 10} */
const gap8 = t => t>=0 ? Math.exp(-t/8)/8 : 0;
/* the defect count of a sample of four: binomial (4, 0.1) by day, (4, 0.3) by night */
const DAY = binom(4, 0.1), NIGHT = binom(4, 0.3);
const PK = DAY.map((p, k) => 0.6*p + 0.4*NIGHT[k]);

/* ---- 7.0 figure ----------------------------------------------------------- */
/* A density, the part over the event B and the same part divided by P(B),
   drawn for the dark opening page. */
function figOpen(){
  const W = 640, H = 400, L = 70, R = 610, T = 40, B = 320;
  const sx = t => L + t*(R-L)/6, sy = y => B - y*(B-T)/1.25;
  const ink = '#E6E2D9', mut = '#B9B3A8', g = [], a0 = 2, PB = Math.exp(-a0/2);
  const f = t => 0.5*Math.exp(-t/2);
  /* the axes */
  g.push(`<line x1="${L}" y1="${B}" x2="${R}" y2="${B}" stroke="${mut}" stroke-width="1.4"/>`);
  g.push(`<line x1="${L}" y1="${B}" x2="${L}" y2="${T-10}" stroke="${mut}" stroke-width="1.4"/>`);
  /* the area over B under the old density */
  const area = []; for(let i=0;i<=80;i++){ const t = a0 + (6-a0)*i/80; area.push(`${f2(sx(t))},${f2(sy(f(t)))}`); }
  g.push(`<path d="M${f2(sx(a0))},${B}L${area.join('L')}L${f2(sx(6))},${B}Z" ${tint(C.h, 0.45)} stroke="none"/>`);
  /* the old density, faded */
  const old = []; for(let i=0;i<=120;i++){ const t = 6*i/120; old.push(`${f2(sx(t))},${f2(sy(f(t)))}`); }
  g.push(`<path d="M${old.join('L')}" fill="none" stroke="${mut}" stroke-width="2.2" stroke-dasharray="7 6"/>`);
  /* the conditional density: the kept part divided by P(B) */
  const cut = [`${f2(sx(a0))},${B}`]; for(let i=0;i<=80;i++){ const t = a0 + (6-a0)*i/80; cut.push(`${f2(sx(t))},${f2(sy(f(t)/PB))}`); }
  g.push(`<path d="M${cut.join('L')}" fill="none" stroke="${C.out}" stroke-width="3"/>`);
  g.push(TX('f_X', {xLeft:sx(0.35), baseline:sy(0.62), size:20, color:ink, figW:W}));
  g.push(TX('f_{X|B}=\\dfrac{f_X}{P(B)}', {xLeft:sx(2.6), baseline:sy(0.78), size:20, color:ink, figW:W}));
  g.push(TX('B', {xMid:sx(4), baseline:B+34, size:20, color:ink, figW:W}));
  g.push(TX('x', {xLeft:R-14, baseline:B+30, size:18, color:ink, figW:W}));
  return SVG(W, H, g);
}

/* ---- 7.1 figures ---------------------------------------------------------- */
/* The record sizes cut to B = {X >= 3} and rescaled. */
const figRecord = () => restrict({ xs:REC_X, ps:REC_P, inB:x => x>=3, PB:0.45,
  pl:['\\tfrac49','\\tfrac4{15}','\\tfrac8{45}','\\tfrac19'],
  xr:[0.3,6.7], yr:[0,0.56], xticks:REC_X, yticks:[0,0.2,0.4], xlabel:'x\\ (\\text{kB})', ylabel:'P_X(x),\\ P_{X|B}(x)' });
/* The packet length cut to B = {X > 2} and rescaled. */
const figRamp = () => restrict({ f:ramp, parts:[[2,4]], PB:5/8, brk:[0,4],
  xr:[-0.5,4.6], yr:[0,0.7], xticks:[0,2,3,4], yticks:[0,0.2,0.4,0.6], xlabel:'x\\ (\\text{kB})', ylabel:'f_X(x),\\ f_{X|B}(x)',
  notes:[[0.9,0.25,'f_X','muted'],[2.3,0.66,'f_{X|B}=\\tfrac{x+2}{10}','out','start'],[3,0.14,'P(B)=\\tfrac58','h']],
  extra:Z });
/* A tree of the two shifts with the conditional PMF of the defect count at
   each leaf, drawn as small stems. */
function figTree(){
  const W = 640, H = 400, g = [], rx = 50, ry = 200, nx = 230, ys = [100, 300];
  const ink = C.ink, mut = C.muted;
  [['D','0.6',DAY,'P_{K|D}(k)'],['N','0.4',NIGHT,'P_{K|N}(k)']].forEach(([lab, p, pm, nm], i) => {
    const y = ys[i];
    /* the branch and its probability */
    g.push(`<line x1="${rx}" y1="${ry}" x2="${nx}" y2="${y}" stroke="${C.ruleStrong}" stroke-width="2"/>`);
    g.push(TX(p, {xMid:(rx+nx)/2 + (i ? 14 : -14), baseline:(ry+y)/2 + (i ? 26 : -12), size:18, color:mut, figW:W}));
    g.push(`<circle cx="${nx}" cy="${y}" r="5" fill="${ink}"/>`);
    g.push(TX(lab, {xLeft:nx+12, baseline:y+7, size:20, color:ink, figW:W}));
    /* the small PMF at the leaf: five stems over k = 0..4 */
    const x0 = 320, step = 46, base = y + 52, hs = 120;
    g.push(`<line x1="${x0-16}" y1="${base}" x2="${x0+4*step+16}" y2="${base}" stroke="${C.axis}" stroke-width="1.2"/>`);
    pm.forEach((q, k) => {
      const X = x0 + k*step, Y = base - q*hs;
      g.push(`<line x1="${X}" y1="${base}" x2="${X}" y2="${f2(Y)}" stroke="${C.out}" stroke-width="2.4"/>`);
      g.push(`<circle cx="${X}" cy="${f2(Y)}" r="5" fill="${C.out}"/>`);
      g.push(TX(String(k), {xMid:X, baseline:base+22, size:15, color:mut, figW:W}));
    });
    g.push(TX(nm, {xLeft:x0+4*step+28, baseline:base-30, size:18, color:C.out, figW:W}));
  });
  g.push(`<circle cx="${rx}" cy="${ry}" r="5" fill="${ink}"/>`);
  return widen(SVG(W, H, g), 1.25);
}
/* The PMF of the defect count, with the wrong binomial (4, 0.18) in red. */
const B18 = binom(4, 0.18);
const figDefects = () => pmf({ w:560, h:380, xs:[0,1,2,3,4], ps:PK,
  xr:[-0.6,4.7], yr:[0,0.6], xticks:[0,1,2,3,4], yticks:[0,0.2,0.4], xlabel:'k\\ (\\text{defects})', ylabel:'P_K(k)',
  extra:a => {
    /* the binomial with the averaged probability, as red rings beside the stems */
    B18.forEach((q, k) => a.raw(`<circle cx="${f2(a.sx(k+0.2))}" cy="${f2(a.sy(q))}" r="6" fill="none" stroke="${C.err}" stroke-width="2.2"/>`));
    a.note(2.25, 0.46, '\\text{red: binomial }(4,\\,0.18)', {tex:true, anchor:'start', color:C.err, fs:16});
    a.note(2.25, 0.38, '\\text{blue: }P_K', {tex:true, anchor:'start', color:C.in, fs:16});
    Z(a);
  } });
/* The chip temperature: a mixture of two Gaussians, with P(X > 43) shaded. */
const chip = x => 0.7*gauss(x, 35, 4) + 0.3*gauss(x, 47, 4);
const figChip = () => pdf({ w:560, h:380, f:chip, shade:[{a:43, b:64, key:'out'}],
  xr:[20,64], yr:[0,0.085], xticks:[35,43,47], yticks:[0,0.04,0.08], xlabel:'x\\ (^\\circ\\text{C})', ylabel:'f_X(x)',
  extra:a => {
    /* the two weighted parts, dashed */
    const ps1 = [], ps2 = [];
    for(let i=0;i<=200;i++){ const x = 20 + 44*i/200; ps1.push([x, 0.7*gauss(x,35,4)]); ps2.push([x, 0.3*gauss(x,47,4)]); }
    a.poly(ps1, {color:C.muted, dash:'6 5', width:1.5});
    a.poly(ps2, {color:C.muted, dash:'6 5', width:1.5});
    a.note(27.5, 0.05, '\\text{normal}', {tex:true, anchor:'middle', color:C.muted, fs:16});
    a.note(54.5, 0.034, '\\text{throttled}', {tex:true, anchor:'start', color:C.muted, fs:16});
    a.note(53, 0.016, 'P(X>43)', {tex:true, anchor:'start', color:C.out, fs:16});
  } });
/* The packet gap cut to B = {T > 10}: the same exponential moved 10 ms right. */
const figGap = () => restrict({ f:gap8, parts:[[10,42]], PB:Math.exp(-1.25), brk:[0],
  xr:[-2,42], yr:[0,0.15], xticks:[0,10,16,30], yticks:[0,0.05,0.1], xlabel:'t\\ (\\text{ms})', ylabel:'f_T(t),\\ f_{T|B}(t)',
  notes:[[1.2,0.135,'f_T','muted','start'],[15,0.1,'f_{T|B}=\\tfrac18e^{-(t-10)/8}','out','start']],
  extra:Z });

/* ---- 7.2 figures ---------------------------------------------------------- */
/* The record sizes again, with the two means marked. */
const figRecordMean = () => restrict({ xs:REC_X, ps:REC_P, inB:x => x>=3, PB:0.45,
  xr:[0.3,6.7], yr:[0,0.56], xticks:REC_X, yticks:[0,0.2,0.4], xlabel:'x\\ (\\text{kB})', ylabel:'P_X(x),\\ P_{X|B}(x)',
  marks:[{x:2.58, key:'in', tex:'E[X]', anchor:'end', y:0.52}, {x:178/45, key:'out', tex:'E[X\\mid B]', anchor:'start', y:0.52}] });
/* The packet length cut to B = {X > 2}, with the two means marked. */
const figRampMean = () => restrict({ f:ramp, parts:[[2,4]], PB:5/8, brk:[0,4],
  xr:[-0.5,4.6], yr:[0,0.75], xticks:[0,2,4], yticks:[0,0.2,0.4,0.6], xlabel:'x\\ (\\text{kB})', ylabel:'f_X(x),\\ f_{X|B}(x)',
  marks:[{x:7/3, key:'in', tex:'E[X]', anchor:'end', y:0.7}, {x:46/15, key:'out', tex:'E[X\\mid B]', anchor:'start', y:0.7}],
  notes:[[0.9,0.25,'f_X','muted']], extra:Z });
/* The conditional means of the two shifts as a PMF: the weighted mean and
   the unweighted one. */
const figTotal = () => pmf({ w:560, h:380, xs:[0.4,1.2], ps:[0.6,0.4], labs:true, pl:['0.6','0.4'], key:() => 'out',
  xr:[-0.05,1.65], yr:[0,0.8], xticks:[0,0.4,0.8,1.2,1.6], yticks:[0,0.2,0.4,0.6],
  xlabel:'E[K\\mid\\text{shift}]', ylabel:'P(\\text{shift})',
  extra:a => {
    a.poly([[0.72,0],[0.72,0.7]], {color:C.in, dash:'5 4', width:1.8});
    a.note(0.72, 0.7, 'E[K]=0.72', {tex:true, anchor:'end', color:C.in, fs:16, dx:-6, dy:4});
    a.poly([[0.8,0],[0.8,0.55]], {color:C.err, dash:'3 4', width:1.8});
    a.note(0.8, 0.55, '\\text{unweighted }0.8', {tex:true, anchor:'start', color:C.err, fs:16, dx:6, dy:4});
    a.note(0.4, 0.06, 'D', {tex:true, anchor:'end', color:C.ink, fs:16, dx:-10});
    a.note(1.2, 0.06, 'N', {tex:true, anchor:'end', color:C.ink, fs:16, dx:-10});
  } });
/* The packet gap given B = {T > 10}, with the two means marked. */
const figGapMean = () => restrict({ f:gap8, parts:[[10,48]], PB:Math.exp(-1.25), brk:[0],
  xr:[-2,48], yr:[0,0.15], xticks:[0,8,10,18,30], yticks:[0,0.05,0.1], xlabel:'t\\ (\\text{ms})', ylabel:'f_T(t),\\ f_{T|B}(t)',
  marks:[{x:8, key:'in', tex:'E[T]', anchor:'end', y:0.14}, {x:18, key:'out', tex:'E[T\\mid B]', anchor:'start', y:0.14}],
  extra:Z });
/* The uniform density on (-3, 3) cut to |x| > 2: two pieces of height 1/2. */
const unif3 = x => x>=-3 && x<=3 ? 1/6 : 0;
const figVarUp = () => restrict({ f:unif3, parts:[[-3,-2],[2,3]], PB:1/3, brk:[-3,3],
  xr:[-4,4], yr:[0,0.62], xticks:[-3,-2,0,2,3], yticks:[0,0.5], xlabel:'x', ylabel:'f_X(x),\\ f_{X|B}(x)',
  notes:[[1,0.22,'f_X=\\tfrac16','muted'],[1,0.56,'f_{X|B}=\\tfrac12','out']] });
/* The PMF of the defect count, with the two conditional means. */
const figVarMix = () => pmf({ w:560, h:380, xs:[0,1,2,3,4], ps:PK,
  xr:[-0.6,4.7], yr:[0,0.66], xticks:[0,1,2,3,4], yticks:[0,0.2,0.4], xlabel:'k\\ (\\text{defects})', ylabel:'P_K(k)',
  extra:a => {
    a.poly([[0.4,0],[0.4,0.6]], {color:C.out, dash:'5 4', width:1.6});
    a.note(0.4, 0.6, 'E[K\\mid D]', {tex:true, anchor:'end', color:C.out, fs:16, dx:-5, dy:4});
    a.poly([[1.2,0],[1.2,0.6]], {color:C.out, dash:'5 4', width:1.6});
    a.note(1.2, 0.6, 'E[K\\mid N]', {tex:true, anchor:'start', color:C.out, fs:16, dx:5, dy:4});
    Z(a);
  } });

/* ---- galleries ------------------------------------------------------------ */
/* the canvas of a gallery figure */
const GX = o => Object.assign({w:520, h:270}, o);
const g71 = [
  [()=>restrict(GX({ f:t => t>=0 ? Math.exp(-t/20)/20 : 0, parts:[[30,100]], PB:Math.exp(-1.5), brk:[0],
     xr:[-4,100], yr:[0,0.062], xticks:[0,30,60,90], yticks:[0,0.025,0.05], xlabel:'d\\ (\\text{ms})', ylabel:'\\text{density}', extra:Z })),
   'A network delay $D$, exponential with mean $20$ ms, given $D>30$: $f_{D|B}(d)=\\tfrac1{20}e^{-(d-30)/20}$ for $d>30$, so $P(D>50\\mid D>30)=e^{-1}\\approx0.3679$.'],
  [()=>restrict(GX({ f:v => v>=0 && v<=5 ? 0.2 : 0, parts:[[4,5]], PB:0.2, brk:[0,5],
     xr:[-0.6,5.8], yr:[0,1.25], xticks:[0,4,5], yticks:[0,0.2,1], xlabel:'v\\ (\\text{V})', ylabel:'\\text{density}', extra:Z })),
   'A sensor reading $V$, uniform on $(0,5)$ V, given that it is above the limit $4$ V: $P(V>4)=\\tfrac15$ and $f_{V|B}(v)=1$ on $(4,5)$.'],
  [()=>restrict(GX({ f:x => x>=0 && x<=10 ? x/50 : 0, parts:[[6,10]], PB:16/25, brk:[0,10],
     xr:[-0.8,11.2], yr:[0,0.38], xticks:[0,6,10], yticks:[0,0.2], xlabel:'x\\ (\\text{years})', ylabel:'\\text{density}', extra:Z })),
   'A lifetime $L$ with $f_L(x)=\\tfrac x{50}$ on $(0,10)$ years, given survival to age $6$: $P(L>6)=\\tfrac{16}{25}$ and $f_{L|B}(x)=\\tfrac x{32}$ on $(6,10)$.'],
  [()=>pmf(GX({ xs:[0,1,2,3,4], ps:NIGHT, key:() => 'out',
     xr:[-0.7,4.7], yr:[0,0.5], xticks:[0,1,2,3,4], yticks:[0,0.2,0.4], xlabel:'k\\ (\\text{items})', ylabel:'P_{K|N}(k)', extra:Z })),
   'The defect count $K$ of a sample of four, given the night shift: binomial $(4,\\,0.3)$, so $P_{K|N}(0)=0.7^{4}=0.2401$.']
];
const g72 = [
  [()=>restrict(GX({ f:t => t>=0 ? Math.exp(-t/15)/15 : 0, parts:[[10,90]], PB:Math.exp(-2/3), brk:[0],
     xr:[-3,90], yr:[0,0.15], xticks:[0,10,25,60], yticks:[0,0.05,0.1], xlabel:'t\\ (\\text{min})', ylabel:'\\text{density}',
     marks:[{x:25, key:'out', tex:'E[T\\mid B]', anchor:'start', y:0.13}], extra:Z })),
   'A wait $T$, exponential with mean $15$ min, given that the first $10$ minutes have passed: $E[T\\mid T>10]=10+15=25$ min.'],
  [()=>restrict(GX({ f:l => l>=0 && l<=20 ? 0.05 : 0, parts:[[16,20]], PB:0.2, brk:[0,20],
     xr:[-2,23], yr:[0,0.32], xticks:[0,16,18,20], yticks:[0,0.05,0.25], xlabel:'l\\ (\\text{A})', ylabel:'\\text{density}',
     marks:[{x:18, key:'out', tex:'E[L\\mid B]', anchor:'end', y:0.3}], extra:Z })),
   'A load current $L$, uniform on $(0,20)$ A, given a high-load alarm $L>16$: $f_{L|B}=\\tfrac14$ on $(16,20)$, so $E[L\\mid B]=18$ A.'],
  [()=>restrict(GX({ f:e => e>=-0.5 && e<=0.5 ? 1 : 0, parts:[[-0.5,-0.4],[0.4,0.5]], PB:0.2, brk:[-0.5,0.5],
     xr:[-0.68,0.68], yr:[0,6], xticks:[-0.5,-0.4,0,0.4,0.5], yticks:[0,5], xlabel:'e\\ (\\text{mm})', ylabel:'\\text{density}' })),
   'A measurement error $E$, uniform on $(-0.5,0.5)$ mm, given that it is an outlier, $\\lvert E\\rvert>0.4$: $\\operatorname{Var}[E\\mid B]=\\tfrac{61}{300}\\approx0.2033\\ \\text{mm}^{2}$, against $\\tfrac1{12}$.'],
  [()=>pmf(GX({ xs:[40,90], ps:[0.7,0.3], key:() => 'out',
     xr:[25,105], yr:[0,0.9], xticks:[40,55,90], yticks:[0,0.3,0.7], xlabel:'E[S\\mid\\text{class}]\\ (\\text{euros})', ylabel:'P(\\text{class})',
     extra:a => { a.poly([[55,0],[55,0.8]], {color:C.in, dash:'5 4', width:1.6});
       a.note(55, 0.8, 'E[S]', {tex:true, anchor:'start', color:C.in, fs:15, dx:5, dy:4}); } })),
   'Spending $S$ per visit: regular customers ($0.7$) spend $40$ euros on average, new ones ($0.3$) spend $90$. So $E[S]=0.7(40)+0.3(90)=55$ euros.']
];

const E71 = 'Module 7 · Conditioning a random variable by an event', E72 = 'Module 7 · Conditional expected value given an event',
      EW = 'Module 7 · Worked example';

/* A teaching slide: the figure on the left, the cards on the right. */
const slide = (id, nav, eyebrow, objective, keywords, fig, cards, extra) => Object.assign({ id, module:'M7', nav, title:nav,
  objective, keywords, slide:true, steps:2, blocks:[
  {t:'eyebrow', text:eyebrow},
  {t:'title', text:nav},
  {t:'cols', ratio:'c-5-7', fill:true, left:[fig], right:cards}
]}, extra||{});
const given = (key, html, choices, answer, why, q) => ({t:'note', kind:'def', head:'Given', html,
  ask:Object.assign({key, choices, answer, why}, q ? {q} : {})});
const later = (at, ...items) => ({t:'reveal', at, items});
const eq = (label, tex) => ({t:'eq', label, tex});
const eqn = (label, tex, note) => ({t:'eq', label, tex, note});
const note = (kind, head, html) => ({t:'note', kind, head, html});
const FIG = (svg, caption, o) => Object.assign({t:'fig', frame:true, grow:true, svg, caption}, o||{});

const SC = [
/* ---------------------------------------------------------------- 7.0 ---- */
{ id:'m7-open', module:'M7', nav:'Module 7 opening', title:'Conditional Probability Models',
  objective:'State what a conditional probability model is, and the two results the module ends with.',
  keywords:'module 7 overview conditional pmf pdf given an event given a random variable conditional mean iterated expectation',
  dark:true, steps:0, blocks:[
  {t:'eyebrow', text:'Module 7 · Conditional probability models'},
  {t:'title', level:1, text:'Conditional Probability Models'},
  {t:'lede', text:'A defect count is read knowing the shift. A delay is read knowing that the packet is still waiting. A reading is read knowing the other reading. Something is already known each time. How does the model change?'},
  {t:'cols', ratio:'c-6-6', vcenter:true, left:[
    {t:'stack', style:'--ts:1.6;gap:34px', items:[
      {t:'note', kind:'warn', head:'Result 1', html:'<span style="color:var(--graphite)">A conditional model is the old model cut down to the known part and divided by its probability.</span>'},
      {t:'note', kind:'warn', head:'Result 2', html:'<span style="color:var(--graphite)">Conditional means average back to the whole mean, each weighted by the probability of its case.</span>'}
    ]}
  ], right:[
    {t:'fig', svg:figOpen}
  ]}
]},

/* ---------------------------------------------------------------- 7.1 ---- */
slide('m7-event', 'Conditioning on an event', E71,
  'Find the conditional PMF, CDF and PDF of X given an event B by cutting the model to B and dividing by P(B).',
  'conditional pmf conditional cdf conditional pdf given an event cut and divide probability of the event',
  FIG(figRecord, 'Record sizes $X$ in kB. Amber: the stems kept by $B=\\{X\\ge3\\}$, with total $P(B)=\\tfrac9{20}$. Green: each divided by $P(B)$, so $P_{X|B}=\\big(\\tfrac49,\\tfrac4{15},\\tfrac8{45},\\tfrac19\\big)$ and $F_{X|B}=\\big(\\tfrac49,\\tfrac{32}{45},\\tfrac89,1\\big)$ on $3,\\dots,6$.'),
  [ eq('Given an event $B$ with $P(B)>0$', '\\begin{aligned}P_{X|B}(x)&=P(X=x\\mid B),\\qquad F_{X|B}(x)=P(X\\le x\\mid B)\\\\f_{X|B}(x)&=\\tfrac{d}{dx}F_{X|B}(x)\\\\P_{X|B}(x)&=\\tfrac{P_X(x)}{P(B)},\\quad f_{X|B}(x)=\\tfrac{f_X(x)}{P(B)}\\quad\\text{for }x\\in B,\\ \\text{else }0\\end{aligned}'),
    note('def', 'Cut and divide', 'Keep the model inside $B$ and divide by $P(B)$, the total of the kept part. The last line holds for an event about $X$ alone, such as $\\{X\\ge3\\}$. A model that gives a conditional PMF for each case, such as a shift, uses it as given.'),
    later(1, note('err', 'Common error', 'Keeping $0.20,0.12,0.08,0.05$ as the conditional PMF. These add to $0.45$, not $1$, so each must be divided by $P(B)=0.45$.')),
    later(2, given('m7-event', 'The record sizes of the figure and $B=\\{X\\ge3\\}$.<div class="nsep"></div>$P_{X|B}(3)$ is',
      ['$\\tfrac49$','$0.20$','$\\tfrac9{20}$'], 0, '$P_X(3)=0.20$ divided by $P(B)=0.45$.')) ]),

slide('m7-ex-ramp', 'Worked example: a long packet (1/2)', EW,
  'Find the probability of an event and the conditional PDF given it, and compare a conditional and an unconditional probability.',
  'worked example conditional pdf given an event packet length ramp density rescale area one',
  FIG(figRamp, 'The packet length density $\\tfrac{x+2}{16}$, faded. Amber: the area over $B=\\{X>2\\}$, which is $P(B)$. Green: the conditional density, the same piece divided by $\\tfrac58$.'),
  [ given('m7-ex-ramp', 'A packet has length $X$ kB with $f_X(x)=\\tfrac{x+2}{16}$ on $(0,4)$. Let $B=\\{X>2\\}$, a long packet.<div class="nsep"></div>Find $P(B)$, $f_{X|B}$ and $P(X>3\\mid B)$, and compare with $P(X>3)$.',
      ['larger','equal','smaller'], 0, 'Knowing $X>2$ removes the part below $2$, where $X>3$ cannot happen.', 'Predict how $P(X>3\\mid B)$ compares with $P(X>3)$.'),
    later(1, eqn('Step 1 · $P(B)$', 'P(B)=\\int_2^4\\tfrac{x+2}{16}\\,dx=\\Big[\\tfrac{(x+2)^{2}}{32}\\Big]_2^4=\\tfrac{36-16}{32}=\\tfrac58',
      'Integrate the density over $B=(2,4)$.')),
    later(2, eqn('Step 2 · Cut and divide', 'f_{X|B}(x)=\\frac{(x+2)/16}{5/8}=\\frac{x+2}{10},\\quad2<x<4;\\qquad0\\ \\text{elsewhere}',
      'Keep the density on $B$ and divide it by $P(B)$.')) ]),

slide('m7-ex-ramp-b', 'Worked example: a long packet (2/2)', EW,
  'Find a probability given the event and compare it with the same probability without the event.',
  'worked example conditional probability compare unconditional packet',
  FIG(figRamp, 'Green: the conditional density on $(2,4)$. Faded: the original density on $(0,4)$.'),
  [ eqn('Step 3 · Given $B$', 'P(X>3\\mid B)=\\int_3^4\\tfrac{x+2}{10}\\,dx=\\Big[\\tfrac{(x+2)^{2}}{20}\\Big]_3^4=\\tfrac{36-25}{20}=\\tfrac{11}{20}',
      'The event $\\{X>3\\}$ lies inside $B$.'),
    later(1, eqn('Step 4 · Without $B$', 'P(X>3)=\\int_3^4\\tfrac{x+2}{16}\\,dx=\\Big[\\tfrac{(x+2)^{2}}{32}\\Big]_3^4=\\tfrac{36-25}{32}=\\tfrac{11}{32}',
      'The same integral with the original density.')),
    later(2, note('ok', 'Check', '$\\tfrac{11}{20}>\\tfrac{11}{32}$, as predicted. Also $\\int_2^4\\tfrac{x+2}{10}dx=\\tfrac{36-16}{20}=1$.')),
    later(3, note('err', 'Common error', 'Leaving the density as $\\tfrac{x+2}{16}$ on $(2,4)$. Its area is $\\tfrac58$, not $1$.')) ], {steps:3}),

slide('m7-partition', 'The partition theorem', E71,
  'Write the PMF or PDF of X as a weighted sum of conditional models over a partition.',
  'partition theorem total probability conditional pmf mixture tree weights branch probabilities',
  FIG(figTree, 'A tree with two branches, the day and the night shift. Each leaf carries a conditional PMF of the defect count $K$. The branch probabilities are the weights.'),
  [ eq('Partition $B_1,\\dots,B_m$ with every $P(B_i)>0$', '\\begin{aligned}P_X(x)&=\\sum_{i=1}^{m}P_{X|B_i}(x)\\,P(B_i)\\\\f_X(x)&=\\sum_{i=1}^{m}f_{X|B_i}(x)\\,P(B_i)\\end{aligned}'),
    note('def', 'Total probability', 'This is the total probability rule of Module 1, with the event $\\{X=x\\}$ in the place of $A$. The events $B_i$ are mutually exclusive and cover the sample space. Each leaf PMF is weighted by its branch probability.'),
    later(1, note('err', 'Common error', 'Averaging the branch PMFs with equal weights. Each conditional PMF is weighted by its own $P(B_i)$.')),
    later(2, given('m7-partition', 'Two branches, each with a conditional PMF.<div class="nsep"></div>$P_X(x)$ lies between $P_{X|B_1}(x)$ and $P_{X|B_2}(x)$',
      ['always','never','only for equal weights'], 0, 'A weighted average of two numbers lies between them.')) ]),

slide('m7-ex-defects', 'Worked example: defects by shift (1/2)', EW,
  'Find the PMF of a count whose model depends on which case holds, by the partition theorem.',
  'worked example mixture binomial shift defect count partition theorem not binomial',
  FIG(figDefects, 'The PMF of the defect count $K$ (blue). The red rings are a binomial with $p=0.18$. They do not match, so $K$ is not binomial.'),
  [ given('m7-ex-defects', 'A sample of $4$ items comes from the day shift with probability $0.6$ or the night shift with $0.4$. Given the shift, each item is defective independently, with probability $0.1$ by day and $0.3$ by night. $K$ counts the defects.<div class="nsep"></div>Find $P_K$ and $P(K\\ge2)$.',
      ['no','yes, with $p=0.18$','yes, with $p=0.2$'], 0, 'The four items share one shift, so the mixture of two binomials is not binomial.', 'Predict whether $K$ is binomial.'),
    later(1, eqn('Step 1 · Binomial given the shift', 'P_{K|D}(k)=\\tbinom4k0.1^{k}0.9^{4-k},\\qquad P_{K|N}(k)=\\tbinom4k0.3^{k}0.7^{4-k}',
      'Given the shift, the four items are independent trials.')),
    later(2, eqn('Step 2 · Weight by the shift', '\\begin{aligned}P_K(k)&=0.6\\,P_{K|D}(k)+0.4\\,P_{K|N}(k)\\\\P_K(0)&=0.6(0.6561)+0.4(0.2401)=0.4897\\end{aligned}',
      'The partition theorem with $B_1=D$ and $B_2=N$.')) ]),

slide('m7-ex-defects-b', 'Worked example: defects by shift (2/2)', EW,
  'Finish the PMF of the defect count and find the probability of at least two defects.',
  'worked example mixture pmf at least two defects',
  FIG(figDefects, 'The PMF of $K$ (blue) and a binomial with $p=0.18$ (red rings). They do not match.'),
  [ eqn('Step 3 · The other values', '\\begin{aligned}P_K(1)&=0.6(0.2916)+0.4(0.4116)=0.3396\\\\P_K(2)&=0.6(0.0486)+0.4(0.2646)=0.1350\\\\P_K(3)&=0.6(0.0036)+0.4(0.0756)=0.0324\\\\P_K(4)&=0.6(0.0001)+0.4(0.0081)=0.0033\\end{aligned}',
      'The same weighting at each $k$.'),
    later(1, eqn('Step 4 · At least two', 'P(K\\ge2)=0.1350+0.0324+0.0033=0.1707',
      'Add the values for $k=2,3,4$.')),
    later(2, note('ok', 'Check', 'The five values add to $1$. A binomial $(4,0.18)$ gives $P(K=0)=0.82^{4}\\approx0.4521$, not $0.4897$.')),
    later(3, note('err', 'Common error', 'A binomial $(4,\\,0.18)$ with the averaged probability $0.6(0.1)+0.4(0.3)$. It fits one item, not the PMF of the mixture.')) ], {steps:3}),

slide('m7-ex-chip', 'Worked example: a chip that may be throttled (1/2)', EW,
  'Find a probability for a mixture of two Gaussians and the probability of each case given the event.',
  'worked example mixture of two gaussians chip temperature q function phi table bayes rule posterior',
  FIG(figChip, 'The chip temperature density, a mixture of two Gaussians. The dashed curves are the two weighted parts. Green: $P(X>43)$.'),
  [ given('m7-ex-chip', 'A chip runs normally with probability $0.7$, and its temperature $X$ is Gaussian $(35,4)$ $^\\circ$C. It is throttled with probability $0.3$, and $X$ is Gaussian $(47,4)$.<div class="nsep"></div>Find $P(X>43)$ and $P(\\text{throttled}\\mid X>43)$.',
      ['above $0.9$','about $0.3$','about $0.5$'], 0, '$43$ is two deviations above $35$ but one deviation below $47$.', 'Predict $P(\\text{throttled}\\mid X>43)$.'),
    later(1, eqn('Step 1 · Standardise each case', '\\begin{aligned}P(X>43\\mid\\text{normal})&=Q\\left(\\tfrac{43-35}4\\right)=Q(2.00)=0.02275\\\\P(X>43\\mid\\text{throttled})&=Q\\left(\\tfrac{43-47}4\\right)=\\Phi(1.00)=0.8413\\end{aligned}',
      'Use $Q(z)=P(Z>z)=1-\\Phi(z)$, and $Q(-z)=\\Phi(z)$.')),
    later(2, eqn('Step 2 · The partition theorem', 'P(X>43)=0.7(0.02275)+0.3(0.8413)=0.015925+0.25239=0.268315\\approx0.2683',
      'Weight each case by its probability.')) ]),

slide('m7-ex-chip-b', 'Worked example: a chip that may be throttled (2/2)', EW,
  'Find the probability of each case given a high temperature by Bayes rule.',
  'worked example bayes rule posterior mixture gaussian',
  FIG(figChip, 'The two weighted parts, dashed, and $P(X>43)$ in green. Most of the green area comes from the throttled part.'),
  [ eqn('Step 3 · Bayes rule', 'P(\\text{throttled}\\mid X>43)=\\frac{0.3(0.8413)}{0.268315}=\\frac{0.25239}{0.268315}\\approx0.9406',
      'Bayes rule on events, from Module 1. The condition $P(X>43)>0$ holds.'),
    later(1, eqn('Step 4 · The other case', 'P(\\text{normal}\\mid X>43)=\\frac{0.7(0.02275)}{0.268315}=\\frac{0.015925}{0.268315}\\approx0.05935',
      'The same denominator.')),
    later(2, note('ok', 'Check', '$0.9406+0.05935\\approx1$, and the answer is above $0.9$, as predicted.')),
    later(3, note('err', 'Common error', 'Using $Q(1.00)$ for the throttled part. $43$ lies below its mean $47$, so $P(X>43\\mid\\text{throttled})=\\Phi(1.00)$.')) ], {steps:3}),

slide('m7-ex-memoryless', 'Worked example: a gap that has already lasted (1/2)', EW,
  'Find the conditional density of an exponential gap given that it exceeds a time, and see that only its start moves.',
  'worked example memoryless exponential conditional pdf shift packet gap given t greater than',
  FIG(figGap, 'The gap density, faded. Amber: the area over $B=\\{T>10\\}$. Green: the conditional density, the old one moved $10$ ms to the right with the same shape.'),
  [ given('m7-ex-memoryless', 'The gap $T$ between two packets is exponential with mean $8$ ms. The gap has already lasted $10$ ms, so $B=\\{T>10\\}$.<div class="nsep"></div>Find $P(B)$, $f_{T|B}$ and $P(T>16\\mid B)$.',
      ['$\\tfrac18$','$\\tfrac18e^{-1.25}$','$1$'], 0, 'The cut density at $t=10$ is $\\tfrac18e^{-1.25}$, and it is divided by $P(B)=e^{-1.25}$.', 'Predict $f_{T|B}(10)$.'),
    later(1, eqn('Step 1 · $P(B)$', 'P(B)=\\int_{10}^{\\infty}\\tfrac18e^{-t/8}\\,dt=\\Big[-e^{-t/8}\\Big]_{10}^{\\infty}=e^{-1.25}\\approx0.2865',
      'The rate is $\\tfrac18$ per ms.')),
    later(2, eqn('Step 2 · Cut and divide', 'f_{T|B}(t)=\\frac{\\frac18e^{-t/8}}{e^{-10/8}}=\\tfrac18e^{-(t-10)/8},\\qquad t>10',
      'Use $e^{-t/8}/e^{-10/8}=e^{-(t-10)/8}$.')) ]),

slide('m7-ex-memoryless-b', 'Worked example: a gap that has already lasted (2/2)', EW,
  'Find a probability given the gap has lasted, and compare it with a fresh gap.',
  'worked example memoryless compare probability shift',
  FIG(figGap, 'Green: the conditional density, the old one moved $10$ ms to the right with the same shape.'),
  [ eqn('Step 3 · Given $B$', 'P(T>16\\mid B)=\\int_{16}^{\\infty}\\tfrac18e^{-(t-10)/8}\\,dt=\\Big[-e^{-(t-10)/8}\\Big]_{16}^{\\infty}=e^{-0.75}\\approx0.4724',
      'The same antiderivative, moved by $10$.'),
    later(1, eqn('Step 4 · Compare with a fresh gap', 'P(T>6)=e^{-6/8}=e^{-0.75}\\approx0.4724=P(T>16\\mid B)',
      'Given $B$, the remaining wait has the original exponential distribution.')),
    later(2, note('ok', 'Check', '$\\int_{10}^{\\infty}f_{T|B}\\,dt=1$, and $f_{T|B}(10)=\\tfrac18$, as predicted.')),
    later(3, note('err', 'Common error', 'Keeping $\\tfrac18e^{-t/8}$ on $t>10$. Its area is $e^{-1.25}\\approx0.2865$, not $1$.')) ], {steps:3}),

realGallery({ id:'m7-real-event', nav:'Conditioning on an event around us', title:'Conditioning on an event around us', eyebrow:E71,
  objective:'Read the conditional models of everyday quantities given an event.',
  keywords:'examples conditional pdf pmf delay threshold sensor limit lifetime survival defect count shift',
  figs:g71,
  notes:[
    {t:'note', kind:'def', head:'Cut and divide', html:'Each green curve or stem is the old model on the event, divided by the probability of the event.'},
    {t:'note', kind:'warn', head:'Area one again', html:'The cut piece has area $P(B)$. After the division it has area $1$, so it is a model again.'}
  ]}),

labScene('m7-lab-event', 'Event and conditional model', E71,
  'Choose a model and an event B, and watch the kept part divided by P(B) become the conditional model.',
  'laboratory conditional pmf pdf event interval complement binomial geometric poisson uniform exponential gaussian',
  'Choose a family and an interval $B$. Watch the kept part divided by $P(B)$, and read $F_{X|B}(x)$ and $P(X\\in C\\mid B)$.', 'PE'),

codeScene('m7-code-event', 'Conditioning on an event', E71,
  'Find a conditional PMF by enumeration and a conditional probability and a mixture PMF by simulation in a program.',
  'code matlab python program conditional pmf kept draws simulation exponential gap mixture defect count'),

/* ---------------------------------------------------------------- 7.2 ---- */
slide('m7-ev-def', 'Conditional mean and variance', E72,
  'Find the conditional expected value and variance of X given an event from the conditional model.',
  'conditional expected value conditional variance conditional standard deviation given an event e x given b',
  FIG(figRecordMean, 'The record sizes again. Given $B=\\{X\\ge3\\}$, the mean moves from $E[X]=2.58$ (blue) to $E[X\\mid B]\\approx3.956$ (green).'),
  [ eq('Given an event $B$ with $P(B)>0$', '\\begin{aligned}E[X\\mid B]&=\\sum_{x}x\\,P_{X|B}(x)\\quad\\text{or}\\quad\\int x\\,f_{X|B}(x)\\,dx\\\\E[g(X)\\mid B]&=\\sum_{x}g(x)\\,P_{X|B}(x)\\\\\\operatorname{Var}[X\\mid B]&=E[X^{2}\\mid B]-\\big(E[X\\mid B]\\big)^{2},\\qquad\\sigma_{X|B}=\\sqrt{\\operatorname{Var}[X\\mid B]}\\end{aligned}'),
    note('def', 'Record sizes, $B=\\{X\\ge3\\}$', '$E[X\\mid B]=3(\\tfrac49)+4(\\tfrac4{15})+5(\\tfrac8{45})+6(\\tfrac19)=\\tfrac{178}{45}\\approx3.956$. $E[X^{2}\\mid B]=\\tfrac{752}{45}$, so $\\operatorname{Var}[X\\mid B]=\\tfrac{752}{45}-\\big(\\tfrac{178}{45}\\big)^{2}=\\tfrac{2156}{2025}\\approx1.065$. Unconditionally, $E[X]=2.58$ and $\\operatorname{Var}[X]=2.164$.'),
    later(1, note('err', 'Common error', 'Dividing $\\sum x\\,P_X(x)$ by $P(B)$ but not $\\sum x^{2}P_X(x)$. Both sums use the conditional PMF.')),
    later(2, given('m7-ev-def', 'The record sizes and $B=\\{X\\ge3\\}$.<div class="nsep"></div>$E[X\\mid B]$ lies',
      ['between $3$ and $6$','below $3$','at $E[X]=2.58$'], 0, 'The conditional PMF lives on $3,\\dots,6$.')) ]),

slide('m7-ex-ev-pdf', 'Worked example: the mean length of a long packet (1/2)', EW,
  'Find the conditional mean and variance of a continuous random variable given an event.',
  'worked example conditional mean conditional variance pdf packet length given x greater than 2',
  FIG(figRampMean, 'The packet length given $B=\\{X>2\\}$. The conditional mean (green) lies inside $(2,4)$, to the right of $E[X]=\\tfrac73$ (blue).'),
  [ given('m7-ex-ev-pdf', 'The packet length of Section 7.1, $f_X(x)=\\tfrac{x+2}{16}$ on $(0,4)$ kB, with $f_{X|B}(x)=\\tfrac{x+2}{10}$ on $(2,4)$ for $B=\\{X>2\\}$.<div class="nsep"></div>Find $E[X\\mid B]$, $E[X^{2}\\mid B]$ and $\\operatorname{Var}[X\\mid B]$.',
      ['inside $(2,4)$','below $2$','equal to $E[X]$'], 0, 'The conditional density lives on $(2,4)$.', 'Predict where $E[X\\mid B]$ lies.'),
    later(1, eqn('Step 1 · $E[X\\mid B]$', 'E[X\\mid B]=\\int_2^4x\\,\\tfrac{x+2}{10}\\,dx=\\tfrac1{10}\\Big[\\tfrac{x^{3}}3+x^{2}\\Big]_2^4=\\tfrac1{10}\\left(\\tfrac{112}3-\\tfrac{20}3\\right)=\\tfrac{46}{15}',
      'Integrate $x$ against $f_{X|B}$ over $(2,4)$.')),
    later(2, eqn('Step 2 · $E[X^{2}\\mid B]$', 'E[X^{2}\\mid B]=\\tfrac1{10}\\Big[\\tfrac{x^{4}}4+\\tfrac{2x^{3}}3\\Big]_2^4=\\tfrac1{10}\\left(\\tfrac{320}3-\\tfrac{28}3\\right)=\\tfrac{146}{15}',
      'The same, with $x^{2}$ in place of $x$.')) ]),

slide('m7-ex-ev-pdf-b', 'Worked example: the mean length of a long packet (2/2)', EW,
  'Find the conditional variance and compare both conditional moments with the unconditional ones.',
  'worked example conditional variance compare unconditional mean',
  FIG(figRampMean, 'The conditional mean (green) lies inside $(2,4)$, to the right of $E[X]=\\tfrac73$ (blue).'),
  [ eqn('Step 3 · The conditional variance', '\\operatorname{Var}[X\\mid B]=\\tfrac{146}{15}-\\left(\\tfrac{46}{15}\\right)^{2}=\\tfrac{2190-2116}{225}=\\tfrac{74}{225}\\approx0.3289',
      'The shortcut, inside the conditional model.'),
    later(1, eqn('Step 4 · Without $B$', 'E[X]=\\tfrac1{16}\\Big[\\tfrac{x^{3}}3+x^{2}\\Big]_0^4=\\tfrac73,\\quad E[X^{2}]=\\tfrac1{16}\\Big[\\tfrac{x^{4}}4+\\tfrac{2x^{3}}3\\Big]_0^4=\\tfrac{20}3,\\quad\\operatorname{Var}[X]=\\tfrac{20}3-\\tfrac{49}9=\\tfrac{11}9',
      'The same integrals over $(0,4)$, with $f_X$.')),
    later(2, note('ok', 'Check', '$\\tfrac{46}{15}\\approx3.067$ lies inside $(2,4)$, as predicted, and above $E[X]=\\tfrac73$.')),
    later(3, note('err', 'Common error', 'Integrating $x\\,\\tfrac{x+2}{16}$ over $(2,4)$ without dividing by $P(B)=\\tfrac58$. That gives only $\\tfrac58$ of the conditional mean.')) ], {steps:3}),

slide('m7-total-ev', 'The mean over a partition', E72,
  'Find the expected value of X as the weighted sum of its conditional expected values over a partition.',
  'total expectation theorem conditional means weighted average partition defect count shift',
  FIG(figTotal, 'The two conditional means of the defect count, $0.4$ by day and $1.2$ by night, with the shift probabilities as heights. Their weighted mean is $E[K]$.'),
  [ eq('Partition $B_1,\\dots,B_m$ with every $P(B_i)>0$', 'E[X]=\\sum_{i=1}^{m}E[X\\mid B_i]\\,P(B_i)'),
    note('def', 'Defect counts by shift', 'Given the shift, $K$ is binomial, so its mean is $np$. $E[K\\mid D]=4(0.1)=0.4$ and $E[K\\mid N]=4(0.3)=1.2$. So $E[K]=0.6(0.4)+0.4(1.2)=0.72$. Check: $\\sum_kk\\,P_K(k)=0.3396+2(0.1350)+3(0.0324)+4(0.0033)=0.72$, with the PMF of Section 7.1.'),
    later(1, note('err', 'Common error', 'The unweighted average $\\tfrac{0.4+1.2}2=0.8$. The day shift is more likely, so its mean weighs more.')),
    later(2, given('m7-total-ev', 'The two conditional means $0.4$ (day, $0.6$) and $1.2$ (night, $0.4$).<div class="nsep"></div>$E[K]$ lies',
      ['closer to $0.4$','at $0.8$','closer to $1.2$'], 0, 'The day shift carries the larger weight.')) ]),

slide('m7-total-ev-b', 'The mean over a partition (derivation)', E72,
  'Derive the expected value over a partition from the partition theorem.',
  'derivation total expectation partition theorem swap sums conditional mean',
  FIG(figTotal, 'The two conditional means of the defect count, $0.4$ by day and $1.2$ by night, weighted by the shift probabilities.'),
  [ eqn('Step 1 · Use the partition theorem', 'E[X]=\\sum_xx\\,P_X(x)=\\sum_xx\\sum_{i=1}^{m}P_{X|B_i}(x)\\,P(B_i)',
      'Replace $P_X(x)$ by the partition theorem. Every $P(B_i)>0$.'),
    later(1, eqn('Step 2 · Swap the sums', 'E[X]=\\sum_{i=1}^{m}P(B_i)\\sum_xx\\,P_{X|B_i}(x)',
      'The terms can be added in either order when $E[X]$ is finite.')),
    later(2, eqn('Step 3 · The conditional mean', '\\sum_xx\\,P_{X|B_i}(x)=E[X\\mid B_i],\\qquad E[X]=\\sum_{i=1}^{m}E[X\\mid B_i]\\,P(B_i)',
      'The inner sum is the conditional mean. For a density, the sums over $x$ become integrals.')),
    later(3, eqn('Step 4 · The defect count', 'E[K]=0.6(0.4)+0.4(1.2)=0.24+0.48=0.72',
      'Given the shift, $K$ is binomial with mean $np$: $4(0.1)$ and $4(0.3)$.')) ], {steps:3}),

slide('m7-ex-residual', 'Worked example: the rest of a gap (1/2)', EW,
  'Find the conditional mean and variance of an exponential gap given that it exceeds a time.',
  'worked example memoryless exponential conditional mean conditional variance residual time substitution',
  FIG(figGapMean, 'The gap given $B=\\{T>10\\}$. The mean moves from $E[T]=8$ ms (blue) to $E[T\\mid B]=18$ ms (green). The shape does not change.'),
  [ given('m7-ex-residual', 'The packet gap of Section 7.1: $T$ exponential with mean $8$ ms, and $f_{T|B}(t)=\\tfrac18e^{-(t-10)/8}$ for $t>10$, with $B=\\{T>10\\}$.<div class="nsep"></div>Find $E[T\\mid B]$ and $\\operatorname{Var}[T\\mid B]$.',
      ['$18$','$8$','$10$'], 0, 'Given $B$, the rest $T-10$ is exponential with mean $8$ again.', 'Predict $E[T\\mid B]$ in ms.'),
    later(1, eqn('Step 1 · Substitute $u=t-10$', 'E[T\\mid B]=\\int_{10}^{\\infty}t\\,\\tfrac18e^{-(t-10)/8}\\,dt=\\int_0^{\\infty}(u+10)\\,\\tfrac18e^{-u/8}\\,du=E[U]+10',
      'Given $B$, define $U=T-10$, the remaining wait. It is exponential with mean $8$. The limits $10$ and $\\infty$ become $0$ and $\\infty$.')),
    later(2, eqn('Step 2 · The moments of $U$, by parts', '\\begin{aligned}E[U]&=\\Big[-ue^{-u/8}\\Big]_0^{\\infty}+\\int_0^{\\infty}e^{-u/8}\\,du=0+8=8\\\\E[U^{2}]&=\\Big[-u^{2}e^{-u/8}\\Big]_0^{\\infty}+16\\int_0^{\\infty}u\\,\\tfrac18e^{-u/8}\\,du=16E[U]=128\\end{aligned}',
      'Take $dv=\\tfrac18e^{-u/8}du$, so $v=-e^{-u/8}$. Each bracket is $0$ at both ends.')) ]),

slide('m7-ex-residual-b', 'Worked example: the rest of a gap (2/2)', EW,
  'Use the moments of the rest of the gap to find the conditional mean and variance.',
  'worked example conditional mean variance residual time',
  FIG(figGapMean, 'The mean moves from $E[T]=8$ ms (blue) to $E[T\\mid B]=18$ ms (green). The shape does not change.'),
  [ eqn('Step 3 · Mean and second moment', 'E[T\\mid B]=8+10=18,\\qquad E[T^{2}\\mid B]=E[U^{2}]+20E[U]+100=128+160+100=388',
      'Expand $(u+10)^{2}$ and integrate term by term.'),
    later(1, eqn('Step 4 · The conditional variance', '\\operatorname{Var}[T\\mid B]=388-18^{2}=388-324=64',
      'The shift by $10$ does not change the spread.')),
    later(2, note('ok', 'Check', '$18=10+8$ lies above $10$, as predicted. $\\operatorname{Var}[U]=128-8^{2}=64$ as well.')),
    later(3, note('err', 'Common error', '$E[T\\mid B]=8$, the unconditional mean. The $10$ ms already waited are part of $T$.')) ], {steps:3}),

slide('m7-ex-var-up', 'Worked example: conditioning that widens (1/2)', EW,
  'Show with a uniform variable that a conditional variance can be larger than the unconditional one.',
  'worked example conditional variance larger uniform two pieces symmetric mean zero spread raised',
  FIG(figVarUp, 'A uniform density on $(-3,3)$, faded. Amber: the two pieces of $B=\\{\\lvert X\\rvert>2\\}$. Green: the conditional density $\\tfrac12$ on each piece, far from the mean $0$.'),
  [ given('m7-ex-var-up', '$X$ is uniform on $(-3,3)$: $E[X]=0$, $\\operatorname{Var}[X]=3$. Let $B=\\{\\lvert X\\rvert>2\\}$.<div class="nsep"></div>Find $P(B)$, $E[X\\mid B]$, $\\operatorname{Var}[X\\mid B]$.',
      ['above $3$','below $3$','equal to $3$'], 0, 'The kept values all sit far from the mean $0$.', 'Predict $\\operatorname{Var}[X\\mid B]$ against $3$.'),
    later(1, eqn('Step 1 · $P(B)$ and the cut density', 'P(B)=\\tfrac{1+1}6=\\tfrac13,\\qquad f_{X|B}(x)=\\frac{1/6}{1/3}=\\tfrac12,\\quad2<\\lvert x\\rvert<3',
      '$B$ is two pieces of length $1$, each with probability $\\tfrac16$.')),
    later(2, eqn('Step 2 · The conditional mean', 'E[X\\mid B]=\\int_{-3}^{-2}\\tfrac x2\\,dx+\\int_2^3\\tfrac x2\\,dx=-\\tfrac54+\\tfrac54=0',
      'The two pieces are mirror images.')) ]),

slide('m7-ex-var-up-b', 'Worked example: conditioning that widens (2/2)', EW,
  'Find the conditional variance and compare it with the unconditional variance.',
  'worked example conditional variance larger than unconditional',
  FIG(figVarUp, 'Green: the conditional density $\\tfrac12$ on each piece, far from the mean $0$.'),
  [ eqn('Step 3 · The second moment', 'E[X^{2}\\mid B]=2\\int_2^3\\tfrac{x^{2}}2\\,dx=\\Big[\\tfrac{x^{3}}3\\Big]_2^3=\\tfrac{27-8}3=\\tfrac{19}3',
      'Both pieces give the same integral, since $x^{2}$ is even.'),
    later(1, eqn('Step 4 · The conditional variance', '\\operatorname{Var}[X\\mid B]=\\tfrac{19}3-0^{2}=\\tfrac{19}3\\approx6.333>3',
      'A smaller conditional spread is one case, not the rule. Here $B$ makes $X$ harder to predict.')),
    later(2, note('ok', 'Check', 'The area is $\\tfrac12+\\tfrac12=1$. Also $\\operatorname{Var}[X]=\\tfrac{6^{2}}{12}=3$.')),
    later(3, note('err', 'Common error', '"Conditioning always narrows the density." Here it widens it.')) ], {steps:3}),

slide('m7-ex-var-mix', 'Worked example: the variance of a mixture (1/2)', EW,
  'Show with numbers that the variance of a mixture is not the weighted average of the conditional variances.',
  'worked example variance of a mixture conditional variances weighted average defect count shift spread of means',
  FIG(figVarMix, 'The PMF of the defect count. The two conditional means, $0.4$ and $1.2$, lie apart. That spread between them adds to the variance of $K$.'),
  [ given('m7-ex-var-mix', 'The defect count $K$ of Section 7.1. Given the shift, $\\operatorname{Var}[K\\mid D]=4(0.1)(0.9)=0.36$ and $\\operatorname{Var}[K\\mid N]=4(0.3)(0.7)=0.84$.<div class="nsep"></div>Find $\\operatorname{Var}[K]$ and compare it with the weighted average of the two.',
      ['larger than $0.552$','equal to $0.552$','smaller than $0.552$'], 0, 'The two conditional means differ, and that spread adds.', 'Predict how $\\operatorname{Var}[K]$ compares with $0.6(0.36)+0.4(0.84)=0.552$.'),
    later(1, eqn('Step 1 · $E[K^{2}]$ from $P_K$', 'E[K^{2}]=1(0.3396)+4(0.1350)+9(0.0324)+16(0.0033)=1.224',
      'Use the PMF of $K$ from Section 7.1.')),
    later(2, eqn('Step 2 · The variance', '\\operatorname{Var}[K]=E[K^{2}]-\\big(E[K]\\big)^{2}=1.224-0.72^{2}=1.224-0.5184=0.7056',
      '$E[K]=0.72$, from the mean over a partition.')) ]),

slide('m7-ex-var-mix-b', 'Worked example: the variance of a mixture (2/2)', EW,
  'Split the variance of the mixture into the weighted conditional variances and the spread of the conditional means.',
  'worked example variance mixture conditional variances spread of means decomposition',
  FIG(figVarMix, 'The two conditional means, $0.4$ and $1.2$, lie apart. That spread adds to the variance of $K$.'),
  [ eqn('Step 3 · Split $E[K^{2}]$ over the shifts', '\\begin{aligned}E[K^{2}]&=\\sum_iP(B_i)\\big(v_i+m_i^{2}\\big)\\\\\\operatorname{Var}[K]&=\\sum_iP(B_i)\\,v_i+\\sum_iP(B_i)\\,(m_i-m)^{2}\\end{aligned}',
      'Here $m_i$ and $v_i$ are the conditional mean and variance, and $m=E[K]$. Use $E[K^{2}\\mid B_i]=v_i+m_i^{2}$ and $\\sum_iP(B_i)m_i=m$.'),
    later(1, eqn('Step 4 · The two parts', '\\begin{aligned}\\textstyle\\sum_iP(B_i)\\,v_i&=0.6(0.36)+0.4(0.84)=0.552\\\\\\textstyle\\sum_iP(B_i)(m_i-m)^{2}&=0.6(0.4-0.72)^{2}+0.4(1.2-0.72)^{2}=0.1536\\end{aligned}',
      'Each binomial variance is $np(1-p)$. The second part is the spread of the conditional means.')),
    later(2, note('ok', 'Check', '$0.552+0.1536=0.7056=\\operatorname{Var}[K]$. $\\operatorname{Var}[K]$ exceeds $0.552$, as predicted.')),
    later(3, note('err', 'Common error', '$\\operatorname{Var}[K]$ taken as the weighted average of the conditional variances. That leaves out the spread between the conditional means.')) ], {steps:3}),

realGallery({ id:'m7-real-ev', nav:'Conditional means around us', title:'Conditional means around us', eyebrow:E72,
  objective:'Read conditional means and variances of everyday quantities given an event.',
  keywords:'examples conditional mean conditional variance waiting time load alarm outlier measurement spending customer class',
  figs:g72,
  notes:[
    {t:'note', kind:'def', head:'Mean of the cut model', html:'A conditional mean is the mean of the conditional model, never the old mean with a correction.'},
    {t:'note', kind:'warn', head:'Weights', html:'Means given each case average back to $E[X]$ only with the case probabilities as weights.'}
  ]}),

labScene('m7-lab-ev', 'Conditional mean and variance', E72,
  'Choose a Gaussian and an event, and compare the conditional mean and spread with the unconditional ones.',
  'laboratory conditional mean conditional variance gaussian tail event two tails spread raised lowered',
  'Choose $\\mu$, $\\sigma$ and an event. Read $E[X\\mid B]$ and $\\sigma_{X|B}$, and see when the event raises the spread.', 'EB'),

codeScene('m7-code-ev', 'Conditional mean given an event', E72,
  'Estimate conditional means and a conditional variance from the kept draws, and the mean of a mixture from its conditional means.',
  'code matlab python program conditional mean kept draws conditional variance mixture weighted mean')
];

window.SCENES_M7 = (window.SCENES_M7||[]).concat(SC);
})();
