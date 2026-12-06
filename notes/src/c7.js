/* Course notes — Chapter 7.

   Chapter 7 carries the teaching slides of Module 7 in their order, one h3 to a
   slide, with the step each slide leaves out written back in. A worked example
   takes an h3 of its own. The laboratories and the code pages have no
   counterpart here. Every figure below is drawn from the same data as the
   slide figure it stands for. The slide files keep three figure helpers of
   their own (restrict, slice and regcurve); this file carries the same three,
   built from the shared PFIG.pmf, PFIG.pdf, PFIG.region and PFIG.ptable. A
   figure played in frames is shown at the frames its caption names. The
   sections are 7.1 to 7.5, and the summary takes the number 7.6. */
(function(){
const P = PLOT, C = P.COL;
const TX = (s, o) => P.texName(s, o);
const { tint, widen, pmf, pdf, region, ptable, joint } = PFIG;
const SVG = (W, H, g) => `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" role="img" font-family="Inter,-apple-system,sans-serif">${Array.isArray(g) ? g.join('') : g}</svg>`;
const f2 = v => (+v).toFixed(2);
/* the frame a figure is drawn at */
const FR = v => v && v.frame!=null ? Math.round(v.frame) : 0;
/* the axes skip the number at the origin, which here is a value of the variable */
const Z = a => a.note(0, 0, '0', {tex:true, anchor:'middle', color:C.muted, fs:14, dy:20});
/* the Gaussian density with mean m and standard deviation s */
const gauss = (x, m, s) => Math.exp(-0.5*((x-m)/s)**2)/(s*Math.sqrt(2*Math.PI));
/* the binomial PMF of n trials with success probability p */
const binom = (n, p) => { const out = []; let c = 1;
  for(let k=0;k<=n;k++){ out.push(c*p**k*(1-p)**(n-k)); c = c*(n-k)/(k+1); } return out; };

/* ---- the page and the shared shapes of the chapter ---------------------- */
/* a slide figure set narrower than the text, so its labels keep a readable size */
const narrow = (s, pct) => `<div style="max-width:${pct}%;margin:0 auto">${s}</div>`;
/* the canvas of a gallery figure, as on the slides */
const GX = o => Object.assign({w:520, h:270}, o);
/* a gallery's four figures as two rows of two, each with its caption */
const gallery = figs => [0,2].map(i=>({t:'figrow', n:2, items:figs.slice(i,i+2).map(([svg,cap])=>({svg, cap}))}));

/* ---- figure helpers ------------------------------------------------------- */
/* A model cut to an event and rescaled, on one pair of axes.
   PMF (o.xs, o.ps): stems outside B faded; the kept stems amber at their old
   height; the conditional stems green beside them at height p/P(B).
   PDF (o.f): the density faded; the area over B amber; the conditional
   density green on B, f/P(B), with vertical edges at the ends of B. */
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

/* A panel placed at height y inside a larger figure, as a nested svg, so its
   labels and lines keep one coordinate frame. */
const place = (s, y, w, h) => s.replace('<svg ', `<svg x="0" y="${y}" width="${w}" height="${h}" overflow="visible" style="width:${w}px;height:${h}px;overflow:visible" `);
/* Two panels of width 560, one above the other, in one svg; `share` of the
   height goes to the top panel. */
function stack2(top, bot, share, H){
  const h1 = Math.round(H*share), h2 = H - h1;
  return SVG(560, H, place(top(h1), 0, 560, h1) + place(bot(h2), h1, 560, h2));
}
/* points of a curve on [lo, hi], with both sides of every break kept */
function samp(f, lo, hi, brk){
  const cuts = [lo, ...(brk||[]).filter(b => b > lo && b < hi), hi], eps = (hi-lo)*1e-6, pts = [];
  for(let k=0;k<cuts.length-1;k++){
    const s = k ? cuts[k]+eps : cuts[k], e = k < cuts.length-2 ? cuts[k+1]-eps : cuts[k+1];
    for(let i=0;i<=120;i++){ const t = s+(e-s)*i/120; pts.push([t, f(t)]); }
  }
  return pts;
}
/* a horizontal guide line across the plot at height y */
const hline = (a, xr, y, key, dash) => a.poly([[xr[0], y], [xr[1], y]], { color:C[key], dash:dash || '6 5', width:1.6 });
/* a TeX label in a plot */
const lab = (a, x, y, t, key, anchor, fs) => a.note(x, y, t, { tex:true, anchor:anchor || 'start', color:key ? C[key] : C.ink, fs:fs || 15 });
/* the name of the horizontal axis drawn close under it, so a short panel keeps its plot area */
const NEAR = () => ({ xnameDrop:48*P.labelScale() });

/* The support with a thin slab at the conditioning value (top), and under it
   the slice of the joint density along the slab (dashed, amber) and the slice
   divided by its area, the conditional density (green). */
function slice(o){
  const c = o.cut, s = o.sup, xn = s.xlabel || 'x';
  /* the top panel names its horizontal axis just above the arrow, not under the ticks */
  const sup = Object.assign({}, s, { xlabel:'', notes:(s.notes || []).concat([[s.xr[1] - 0.03*(s.xr[1]-s.xr[0]), 0.07*(s.yr[1]-s.yr[0]), xn, null, 'end', 16]]) });
  return stack2(h => region(Object.assign({ h }, sup)),
    h => pdf({ h, f:c.f1, key:'out', brk:c.brk, xr:c.xr, yr:c.yr, xticks:c.xticks, yticks:c.yticks,
      xlabel:c.xlabel, ylabel:c.ylabel, shade:c.shade, axes:NEAR(),
      extra:a => { if(c.f0) a.poly(samp(c.f0, c.xr[0], c.xr[1], c.brk), { color:C.h, dash:'6 5', width:1.8 });
                   if(c.extra) c.extra(a); } }),
    o.share || 0.5, o.H || 440);
}
/* A curve drawn only on the pieces of its domain, with no zero line outside. */
function curve(o){
  const a = P.Axes({ w:560, h:o.h, xr:o.xr, yr:o.yr, xlabel:o.xlabel, ylabel:o.ylabel,
    xticksOverride:o.xticks || null, yticksOverride:o.yticks || null, ytarget:4, zeroAxes:false,
    pad:{l:62, r:20, t:20, b:44} });
  (o.pieces || []).forEach(([lo, hi, g]) => a.poly(samp(g, lo, hi), { color:C[o.key || 'out'], width:2.4 }));
  if(o.extra) o.extra(a);
  return a.svg();
}
/* The conditional-mean curve (top, green) with the density or PMF of the
   variable it is given (bottom, in that variable's colour), on one axis. */
function regcurve(o){
  const t = o.top, b = o.bot;
  const top = h => t.stems
    ? pmf({ h, xs:t.stems.xs, ps:t.stems.ps, key:()=>'out', lab:(x)=>t.stems.labs[t.stems.xs.indexOf(x)],
        xr:t.xr, yr:t.yr, xticks:t.xticks, yticks:t.yticks, xlabel:'', ylabel:t.ylabel, extra:t.extra })
    : curve(Object.assign({ h }, t, { xlabel:'' }));
  const bot = h => b.stems
    ? pmf({ h, xs:b.stems.xs, ps:b.stems.ps, key:()=>b.key, lab:(x)=>b.stems.labs[b.stems.xs.indexOf(x)],
        xr:b.xr, yr:b.yr, xticks:b.xticks, yticks:b.yticks, xlabel:b.xlabel, ylabel:b.ylabel, axes:NEAR() })
    : pdf(Object.assign({ h, axes:NEAR() }, b));
  return stack2(top, bot, o.share || 0.55, o.H || 440);
}

/* ---- shared models of the chapter ---------------------------------------- */
/* record sizes X in kB, and the event B = {X >= 3} */
const REC_X = [1,2,3,4,5,6], REC_P = [0.30,0.25,0.20,0.12,0.08,0.05];
/* the packet length: f_X = (x+2)/16 on (0, 4) kB, and B = {X > 2} */
const ramp = x => x>=0 && x<=4 ? (x+2)/16 : 0;
/* the packet gap: exponential with mean 8 ms, and B = {T > 10} */
const gap8 = t => t>=0 ? Math.exp(-t/8)/8 : 0;
/* the defect count of a sample of four: binomial (4, 0.1) by day, (4, 0.3) by night */
const DAY = binom(4, 0.1), NIGHT = binom(4, 0.3);
const PK = DAY.map((p, k) => 0.6*p + 0.4*NIGHT[k]);
/* the table of two linked counts in fiftieths: x in the rows, y in the columns */
const TAB = [[10,4,1],[3,12,5],[1,4,10]];
const fifty = n => `\\tfrac{${n}}{50}`;
/* its conditional PMFs of X given each y, as TeX and as numbers, column by column */
const TAB_COND = [['\\tfrac57','\\tfrac3{14}','\\tfrac1{14}'], ['\\tfrac15','\\tfrac35','\\tfrac15'], ['\\tfrac1{16}','\\tfrac5{16}','\\tfrac58']];
const TAB_CV = [[5/7,3/14,1/14],[1/5,3/5,1/5],[1/16,5/16,5/8]];
const PX = [0.3, 0.4, 0.3], PY = [0.28, 0.4, 0.32];
/* the two machines: mean lifetime 6 h; X is the first failure, Y the second */
const MM = 6;
const fM = (x, y) => 0 < x && x < y ? 2*Math.exp(-(x+y)/MM)/(MM*MM) : 0;
/* the signal model: X uniform on (0,4), noise uniform on (0,2), W = X + N */
const sigLo = w => Math.max(0, w-2), sigHi = w => Math.min(4, w);
const fW = w => w<=0 || w>=6 ? 0 : w<2 ? w/8 : w<=4 ? 0.25 : (6-w)/8;
const EXW = w => (sigLo(w)+sigHi(w))/2;

/* ---- opening figure ------------------------------------------------------ */
/* A density, the part over the event B and the same part divided by P(B);
   the slide draws it for a dark page, here it is drawn in ink. */
function figOpen(){
  const W = 640, H = 400, L = 70, R = 610, T = 40, B = 320;
  const sx = t => L + t*(R-L)/6, sy = y => B - y*(B-T)/1.25;
  const g = [], a0 = 2, PB = Math.exp(-a0/2);
  const f = t => 0.5*Math.exp(-t/2);
  /* the axes */
  g.push(`<line x1="${L}" y1="${B}" x2="${R}" y2="${B}" stroke="${C.axis}" stroke-width="1.4"/>`);
  g.push(`<line x1="${L}" y1="${B}" x2="${L}" y2="${T-10}" stroke="${C.axis}" stroke-width="1.4"/>`);
  /* the area over B under the old density */
  const area = []; for(let i=0;i<=80;i++){ const t = a0 + (6-a0)*i/80; area.push(`${f2(sx(t))},${f2(sy(f(t)))}`); }
  g.push(`<path d="M${f2(sx(a0))},${B}L${area.join('L')}L${f2(sx(6))},${B}Z" ${tint(C.h, 0.35)} stroke="none"/>`);
  /* the old density, faded */
  const old = []; for(let i=0;i<=120;i++){ const t = 6*i/120; old.push(`${f2(sx(t))},${f2(sy(f(t)))}`); }
  g.push(`<path d="M${old.join('L')}" fill="none" stroke="${C.muted}" stroke-width="2.2" stroke-dasharray="7 6"/>`);
  /* the conditional density: the kept part divided by P(B) */
  const cut = [`${f2(sx(a0))},${B}`]; for(let i=0;i<=80;i++){ const t = a0 + (6-a0)*i/80; cut.push(`${f2(sx(t))},${f2(sy(f(t)/PB))}`); }
  g.push(`<path d="M${cut.join('L')}" fill="none" stroke="${C.out}" stroke-width="3"/>`);
  g.push(TX('f_X', {xLeft:sx(0.35), baseline:sy(0.62), size:20, color:C.ink, figW:W}));
  g.push(TX('f_{X|B}=\\dfrac{f_X}{P(B)}', {xLeft:sx(2.6), baseline:sy(0.78), size:20, color:C.out, figW:W}));
  g.push(TX('B', {xMid:sx(4), baseline:B+34, size:20, color:C.ink, figW:W}));
  g.push(TX('x', {xLeft:R-14, baseline:B+30, size:18, color:C.ink, figW:W}));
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
  [['D','0.6',DAY,'P_{K|D}(k)'],['N','0.4',NIGHT,'P_{K|N}(k)']].forEach(([lb, p, pm, nm], i) => {
    const y = ys[i];
    /* the branch and its probability */
    g.push(`<line x1="${rx}" y1="${ry}" x2="${nx}" y2="${y}" stroke="${C.ruleStrong}" stroke-width="2"/>`);
    g.push(TX(p, {xMid:(rx+nx)/2 + (i ? 14 : -14), baseline:(ry+y)/2 + (i ? 26 : -12), size:18, color:C.muted, figW:W}));
    g.push(`<circle cx="${nx}" cy="${y}" r="5" fill="${C.ink}"/>`);
    g.push(TX(lb, {xLeft:nx+12, baseline:y+7, size:20, color:C.ink, figW:W}));
    /* the small PMF at the leaf: five stems over k = 0..4 */
    const x0 = 320, step = 46, base = y + 52, hs = 120;
    g.push(`<line x1="${x0-16}" y1="${base}" x2="${x0+4*step+16}" y2="${base}" stroke="${C.axis}" stroke-width="1.2"/>`);
    pm.forEach((q, k) => {
      const X = x0 + k*step, Y = base - q*hs;
      g.push(`<line x1="${X}" y1="${base}" x2="${X}" y2="${f2(Y)}" stroke="${C.out}" stroke-width="2.4"/>`);
      g.push(`<circle cx="${X}" cy="${f2(Y)}" r="5" fill="${C.out}"/>`);
      g.push(TX(String(k), {xMid:X, baseline:base+22, size:15, color:C.muted, figW:W}));
    });
    g.push(TX(nm, {xLeft:x0+4*step+28, baseline:base-30, size:18, color:C.out, figW:W}));
  });
  g.push(`<circle cx="${rx}" cy="${ry}" r="5" fill="${C.ink}"/>`);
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

/* ---- 7.3 figures ---------------------------------------------------------- */
/* the table in fiftieths; `key(i, j)` colours a cell */
const tabFig = o => ptable(Object.assign({ xs:['1','2','3'], ys:['1','2','3'], cells:TAB.map(r => r.map(fifty)) }, o));
/* the square [0,2]^2 of the Chapter 5 model with an event drawn on it */
const sq2 = (parts, lines, notes) => region({ xr:[-0.3,2.7], yr:[-0.3,2.55], xticks:[1,2], yticks:[1,2], h:400,
  parts:[{x:[0,2], lo:0, hi:2}].concat(parts), lines, notes });
const B_DIAG = {x:[0,2], lo:t => 2-t, hi:2, key:'h'};
const L_DIAG = [{pts:[[0,2],[2,0]], key:'h', dash:'6 5'}];
/* The event in a table, then in the plane. */
const figJointEvent = v => FR(v)===0
  ? tabFig({ key:(i, j) => j > i ? 'h' : null, mx:['\\tfrac{15}{50}','\\tfrac{20}{50}','\\tfrac{15}{50}'], my:['\\tfrac{14}{50}','\\tfrac{20}{50}','\\tfrac{16}{50}'], total:'1' })
  : sq2([B_DIAG], L_DIAG, [[1.45, 1.45, 'B', null, 'middle', 20], [0.55, 0.5, '\\tfrac{xy}4', null, 'middle', 16]]);
/* The table, then the conditional table given B = {Y > X}. */
const figExTable = v => FR(v)===0
  ? tabFig({ key:(i, j) => j > i ? 'h' : null })
  : ptable({ xs:['1','2','3'], ys:['1','2','3'], corner:'P_{X,Y|B}(x,y)',
      cells:[['0','\\tfrac25','\\tfrac1{10}'],['0','0','\\tfrac12'],['0','0','0']], key:(i, j) => j > i ? 'out' : null });
/* The event above the diagonal on the Chapter 5 square. */
const figXy4 = () => sq2([B_DIAG], L_DIAG,
  [[1.5, 1.5, '\\tfrac{3xy}{10}', null, 'middle', 18], [0.5, 0.45, '0', null, 'middle', 16], [2.08, 0.18, 'x+y=2', 'h', 'start', 15]]);
/* Two events on the independent model: a slanted edge, then a vertical one. */
const figDep = v => FR(v)===0
  ? sq2([B_DIAG], L_DIAG, [[1.45, 1.45, '\\{X+Y>2\\}', null, 'middle', 17]])
  : sq2([{x:[1,2], lo:0, hi:2, key:'h'}], [{pts:[[1,0],[1,2]], key:'h', dash:'6 5'}], [[1.5, 1.05, '\\{X>1\\}', null, 'middle', 17]]);

/* ---- 7.4 figures ---------------------------------------------------------- */
/* The table with P_Y at the foot; frame k > 0 shows column k divided by P_Y(k). */
function figByRv(v){
  const k = FR(v) - 1;
  const cells = TAB.map((r, i) => r.map((n, j) => j===k ? TAB_COND[j][i] : fifty(n)));
  return ptable({ xs:['1','2','3'], ys:['1','2','3'], cells, key:(i, j) => j===k ? 'out' : null,
    my:['0.28','0.4','0.32'] });
}
/* The unit square and the slab at y = 1/4; the slice and the conditional density. */
const figSlice = () => slice({
  sup:{ xr:[-0.2,1.45], yr:[-0.2,1.25], xticks:[1], yticks:[1],
    parts:[{x:[0,1], lo:0, hi:1}, {x:[0,1], lo:0.225, hi:0.275, key:'h'}],
    notes:[[1.06, 0.2, 'y=\\tfrac14', 'h', 'start', 15]] },
  cut:{ f0:t => t>=0 && t<=1 ? 0.8*(1+t/4) : 0, f1:t => t>=0 && t<=1 ? (2*t+8)/9 : 0, brk:[0,1],
    xr:[-0.1,1.75], yr:[0,1.35], xticks:[0,0.5,1], yticks:[0,0.5,1], xlabel:'x', ylabel:'\\text{density}',
    extra:a => { lab(a, 1.05, 1.15, '\\tfrac{2x+8}9', 'out', 'start', 17); lab(a, 1.05, 0.88, '\\tfrac45(1+\\tfrac x4)', 'h', 'start', 17); } } });
/* The machines: the slab X = 3 and f_{Y|X}, then the slab Y = 12 and f_{X|Y}. */
function figMachines(v){
  const f = FR(v), sup = { xr:[-1.5,26], yr:[-1.5,26], xticks:[6,12,18], yticks:[6,12,18],
    xlabel:'x\\ (\\text{h})', ylabel:'y\\ (\\text{h})',
    parts:[{x:[0,24], lo:t => t, hi:24}, f===0 ? {x:[2.6,3.4], lo:3, hi:24, key:'h'} : {x:[0,12], lo:11.6, hi:12.4, key:'h'}],
    notes:[f===0 ? [4.2, 20.5, 'x=3', 'h', 'start', 15] : [13.3, 10.2, 'y=12', 'h', 'start', 15], [14, 21, '0<x<y', null, 'middle', 15]] };
  const d = 1 - Math.exp(-2);
  const cut = f===0
    ? { f0:t => fM(3, t), f1:t => t > 3 ? Math.exp(-(t-3)/6)/6 : 0, brk:[3], xr:[-1,30], yr:[0,0.2], xticks:[0,3,9,20,30],
        yticks:[0,0.1], xlabel:'y\\ (\\text{h})', ylabel:'f_{Y|X}(y\\mid3)', shade:[{a:9, b:30}] }
    : { f0:t => fM(t, 12), f1:t => t > 0 && t < 12 ? Math.exp(-t/6)/(6*d) : 0, brk:[0,12], xr:[-0.6,13.4], yr:[0,0.24],
        xticks:[0,6,12], yticks:[0,0.1,0.2], xlabel:'x\\ (\\text{h})', ylabel:'f_{X|Y}(x\\mid12)', shade:[{a:0, b:6}] };
  return slice({ sup, cut });
}
/* The signal model: the band in the (x, w) plane, the slab X = 1, then the
   slabs W = 1, 3, 5, each with its conditional density. */
function figNoise(v){
  const f = FR(v), wv = [null, 1, 3, 5][f];
  const slab = f===0 ? {x:[0.92,1.08], lo:1, hi:3, key:'h'} : {x:[sigLo(wv), sigHi(wv)], lo:wv-0.08, hi:wv+0.08, key:'h'};
  const sup = { xr:[-0.4,5.2], yr:[-0.4,6.7], xticks:[1,2,3,4], yticks:[2,4,6], xlabel:'x', ylabel:'w',
    parts:[{x:[0,4], lo:t => t, hi:t => t+2}, slab],
    notes:[f===0 ? [1.2, 4.0, 'x=1', 'h', 'start', 15] : [sigHi(wv)+0.15, wv-0.1, `w=${wv}`, 'h', 'start', 15]] };
  let cut;
  if(f===0) cut = { f0:t => t>1 && t<3 ? 1/8 : 0, f1:t => t>1 && t<3 ? 0.5 : 0, brk:[1,3], xr:[-0.3,6.6], yr:[0,1.25],
    xticks:[0,1,3,6], yticks:[0,0.5,1], xlabel:'w', ylabel:'f_{W|X}(w\\mid1)' };
  else { const lo = sigLo(wv), hi = sigHi(wv), ht = 1/(hi-lo);
    cut = { f0:t => t>lo && t<hi ? 1/8 : 0, f1:t => t>lo && t<hi ? ht : 0, brk:[lo,hi], xr:[-0.3,4.6], yr:[0,1.25],
      xticks:[0,1,2,3,4], yticks:[0,0.5,1], xlabel:'x', ylabel:`f_{X|W}(x\\mid${wv})` }; }
  return slice({ sup, cut });
}
/* P_X (blue) beside P_{X|Y}(.|y) (green) for the table, one frame for each y. */
function figIndep(v){
  const k = FR(v), cv = TAB_COND[k], xs = [], ps = [];
  [0,1,2].forEach(i => { xs.push(i+0.86, i+1.14); ps.push(PX[i], TAB_CV[k][i]); });
  const isCond = x => x - Math.floor(x) < 0.5;
  return pmf({ xs, ps, key:x => isCond(x) ? 'out' : null, lab:x => isCond(x) ? cv[Math.round(x)-1] : null,
    xr:[0.4,3.6], yr:[0,1.15], xticks:[1,2,3], yticks:[0,0.5,1], xlabel:'x', ylabel:'\\text{probability}', h:400 });
}

/* ---- 7.5 figures ---------------------------------------------------------- */
/* the table: E[X|Y=y] above, P_Y below; with `extra` the first label moves left of its stem */
const tabTop = extra => ({ stems:{ xs:[1,2,3], ps:[19/14, 2, 41/16], labs:[extra ? null : '\\tfrac{19}{14}','2','\\tfrac{41}{16}'] },
  xr:[0.3,3.7], yr:[0,3.6], xticks:[1,2,3], yticks:[0,1,2,3], xlabel:'y', ylabel:'E[X\\mid Y=y]',
  extra:extra ? a => { lab(a, 0.9, 1.25, '\\tfrac{19}{14}', 'out', 'end', 16); extra(a); } : null });
const tabBot = { stems:{ xs:[1,2,3], ps:PY, labs:['0.28','0.4','0.32'] }, key:'mid',
  xr:[0.3,3.7], yr:[0,0.55], xticks:[1,2,3], yticks:[0,0.2,0.4], xlabel:'y', ylabel:'P_Y(y)' };
const figEvGiven = () => regcurve({ top:tabTop(), bot:tabBot });
/* the machines: E[Y|X=x] = x + 6 above, f_X below */
const machTop = extra => ({ pieces:[[0, 24, t => t+6]], xr:[-1,25], yr:[0,34], xticks:[0,6,12,18,24], yticks:[0,15,30],
  xlabel:'x\\ (\\text{h})', ylabel:'E[Y\\mid X=x]', extra });
const machBot = { f:t => t >= 0 ? Math.exp(-t/3)/3 : 0, brk:[0], key:'in', xr:[-1,25], yr:[0,0.4], xticks:[0,6,12,18,24], yticks:[0,0.2],
  xlabel:'x\\ (\\text{h})', ylabel:'f_X(x)' };
/* the signal model: E[X|W=w] above with the conditional support dashed, f_W below */
const sigTop = extra => ({ pieces:[[0, 6, EXW]], xr:[-0.3,6.4], yr:[0,4.8], xticks:[0,2,4,6], yticks:[0,2,4],
  xlabel:'w', ylabel:'E[X\\mid W=w]', extra:a => {
    a.poly(samp(sigLo, 0, 6, [2]), { color:C.h, dash:'6 5', width:1.6 });
    a.poly(samp(sigHi, 0, 6, [4]), { color:C.h, dash:'6 5', width:1.6 });
    if(extra) extra(a); } });
const sigBot = { f:fW, brk:[0,2,4,6], key:'mid', xr:[-0.3,6.4], yr:[0,0.34], xticks:[0,2,4,6], yticks:[0,0.25], xlabel:'w', ylabel:'f_W(w)' };
const figCurve = v => FR(v)===0
  ? regcurve({ top:machTop(a => lab(a, 14, 27, 'x+6', 'out', 'end')), bot:machBot })
  : regcurve({ top:sigTop(a => { lab(a, 2.9, 3.35, '\\min(4,w)', 'h', 'end', 14); lab(a, 3.3, 0.6, '\\max(0,w-2)', 'h', 'start', 14); }), bot:sigBot });
/* the table and two cases, with E[X] dashed */
const figIter = v => FR(v)===0
  ? regcurve({ top:tabTop(a => { hline(a, [0.3,3.7], 2, 'out'); lab(a, 2.25, 2.3, 'E[X]=2', 'out', 'start', 14); }), bot:tabBot })
  : regcurve({ top:{ stems:{ xs:[1,2], ps:[1,11], labs:['1','11'] }, xr:[0.3,2.7], yr:[0,13.5], xticks:[1,2], yticks:[0,5,10],
      xlabel:'y', ylabel:'E[X\\mid Y=y]', extra:a => { hline(a, [0.3,2.7], 2, 'out'); hline(a, [0.3,2.7], 6, 'err', '3 4');
        lab(a, 1.25, 2.9, '\\text{weighted }2.0', 'out', 'start', 14); lab(a, 1.25, 6.9, '\\text{unweighted }6', 'err', 'start', 14); } },
      bot:{ stems:{ xs:[1,2], ps:[0.9,0.1], labs:['0.9','0.1'] }, key:'mid', xr:[0.3,2.7], yr:[0,1.2], xticks:[1,2], yticks:[0,0.5,1],
      xlabel:'y', ylabel:'P_Y(y)' } });
/* the same two curves with the mean they average to */
const figIterCont = v => FR(v)===0
  ? regcurve({ top:machTop(a => { hline(a, [-1,25], 9, 'out'); lab(a, 13, 3.5, 'E[Y]=9', 'out', 'start', 14); lab(a, 14, 27, 'x+6', 'out', 'end'); }), bot:machBot })
  : regcurve({ top:sigTop(a => { hline(a, [-0.3,6.4], 2, 'out'); lab(a, 0.1, 2.3, 'E[X]=2', 'out', 'start', 14); }), bot:sigBot });
/* the random rate: 1/y above with E[X] dashed and 1/E[Y] dotted, f_Y below */
const figRate = () => regcurve({
  top:{ pieces:[[1, 3, t => 1/t]], xr:[0.6,3.4], yr:[0,1.2], xticks:[1,2,3], yticks:[0,0.5,1], xlabel:'y\\ (\\text{per s})', ylabel:'E[X\\mid Y=y]',
    extra:a => { hline(a, [0.6,3.4], Math.log(3)/2, 'out'); hline(a, [0.6,3.4], 0.5, 'err', '3 4');
      lab(a, 2.3, 0.66, 'E[X]\\approx0.5493', 'out', 'start', 14); lab(a, 0.68, 0.24, '1/E[Y]=0.5', 'err', 'start', 14);
      lab(a, 1.15, 0.98, '\\tfrac1y', 'out', 'start', 16); } },
  bot:{ f:t => t > 1 && t < 3 ? 0.5 : 0, brk:[1,3], key:'mid', xr:[0.6,3.4], yr:[0,0.7], xticks:[1,2,3], yticks:[0,0.5],
    xlabel:'y\\ (\\text{per s})', ylabel:'f_Y(y)' } });

/* ---- galleries, the same figures and captions as the slides ------------- */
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
const g73 = [
  [()=>region(GX({ xr:[-0.6,6], yr:[-0.6,6], xticks:[2,4], yticks:[2,4], xlabel:'x\\ (\\text{V})', ylabel:'y\\ (\\text{V})',
     parts:[{x:[0,5], lo:0, hi:5}, {x:[3,5], lo:t => 8-t, hi:5, key:'h'}],
     notes:[[5.15, 3.0, 'x+y=8', 'h', 'start', 14]] })),
   'Two independent readings, each uniform on $(0,5)$ V. $P(X+Y>8)=\\tfrac2{25}$, and given it $E[X\\mid B]=\\tfrac{13}3\\approx4.333$ V.'],
  [()=>joint(GX({ xr:[0.3,4.7], yr:[0.3,4.7], xticks:[1,2,3,4], yticks:[1,2,3,4], xlabel:'s\\ (\\text{units})', ylabel:'d\\ (\\text{units})',
     pts:[1,2,3,4].flatMap(s => [1,2,3,4].map(d => ({x:s, y:d, p:1/16, lab:''}))), key:p => p.y > p.x ? 'h' : null,
     lines:[{pts:[[0.5,0.5],[4.5,4.5]]}], r:7 })),
   'Stock $S$ and demand $D$, independent and uniform on $\\{1,2,3,4\\}$ units. $P(D>S)=\\tfrac38$, and $E[D-S\\mid B]=\\tfrac53$ units.'],
  [()=>region(GX({ xr:[-1.2,12], yr:[-2.4,23.5], xticks:[5,10], yticks:[10,20], xlabel:'x\\ (\\text{min})', ylabel:'y\\ (\\text{min})',
     parts:[{x:[0,10], lo:0, hi:20}, {x:[5,10], lo:t => 25-t, hi:20, key:'h'}],
     notes:[[3.2, 21.0, 'x+y=25', 'h', 'middle', 14]] })),
   'An arrival offset uniform on $(0,10)$ min and a service time uniform on $(0,20)$ min, independent. $P(X+Y>25)=\\tfrac1{16}$, and $E[Y\\mid B]\\approx18.33$ min.'],
  [()=>region(GX({ xr:[1.5,1.97], yr:[42,106], xticks:[1.6,1.7,1.8,1.9], yticks:[50,75,100], xlabel:'h\\ (\\text{m})', ylabel:'w\\ (\\text{kg})',
     parts:[{x:[1.6,1.9], lo:50, hi:100}, {x:[1.6,1.9], lo:t => 27*t*t, hi:100, key:'h'}],
     notes:[[1.63, 91, 'w>27h^{2}', null, 'start', 14]] })),
   'Height uniform on $(1.6,1.9)$ m and weight uniform on $(50,100)$ kg, independent. A BMI $W/H^{2}$ above $27$ has probability $\\approx0.3422$.']
];
const g74 = [
  [()=>pdf(GX({ f:t => t > 4 ? Math.exp(-(t-4)/10)/10 : 0, brk:[4], xr:[-2,46], yr:[0,0.12], xticks:[0,4,9,20,40], yticks:[0,0.05,0.1],
     xlabel:'y\\ (\\text{h})', ylabel:'f_{Y|X}(y\\mid4)', key:'out', shade:[{a:9, b:46}] })),
   'Two pumps with independent exponential lifetimes of mean $10$ h. Given the first failure at $X=4$ h, $P(Y>9\\mid X=4)=e^{-0.5}\\approx0.6065$.'],
  [()=>pdf(GX({ f:t => t > 4 && t < 6 ? 0.5 : 0, brk:[4,6], xr:[-0.5,10.5], yr:[0,0.7], xticks:[0,4,5,6,10], yticks:[0,0.5],
     xlabel:'x\\ (\\text{m})', ylabel:'f_{X|W}(x\\mid5)', key:'out', shade:[{a:4.5, b:5.5}] })),
   'A position uniform on $(0,10)$ m, read with noise uniform on $(-1,1)$ m. Given $W=5$, $X$ is uniform on $(4,6)$, and $P(|X-5|<0.5\\mid W=5)=\\tfrac12$.'],
  [()=>pdf(GX({ f:t => t >= 0 ? Math.exp(-t/4)/4 : 0, brk:[0], xr:[-1,25], yr:[0,0.3], xticks:[0,4,10,20], yticks:[0,0.1,0.2],
     xlabel:'d\\ (\\text{ms})', ylabel:'\\text{density of }D', key:'out', shade:[{a:4, b:25}] })),
   'Given the link load $L=l$ in Mbit/s, the delay $D$ is exponential with mean $2(l+1)$ ms. So $P(D>4\\mid L=1)=e^{-1}\\approx0.3679$.'],
  [()=>pdf(GX({ f:t => t > 0 && t < 8 ? 0.125 : 0, brk:[0,8], xr:[-0.6,10], yr:[0,0.18], xticks:[0,6,8], yticks:[0,0.125],
     xlabel:'r\\ (\\text{mm})', ylabel:'f_{R|H}(r\\mid80)', key:'out', shade:[{a:6, b:8}] })),
   'Given the humidity $H=h$ in percent, the rainfall $R$ is uniform on $(0,h/10)$ mm. So $P(R>6\\mid H=80)=\\tfrac14$.']
];
const g75 = [
  [()=>pmf(GX({ xs:[30,60,90], ps:[10,20,50], key:()=>'out', labs:true, pl:['10','20','50'], xr:[10,110], yr:[0,62], xticks:[30,60,90], yticks:[0,20,40],
     xlabel:'\\text{load}\\ (\\%)', ylabel:'E[D\\mid L]\\ (\\text{ms})' })),
   'Mean delay $10$, $20$, $50$ ms at loads of $30$, $60$, $90$ %, with probabilities $0.5$, $0.3$, $0.2$. So $E[D]=5+6+10=21$ ms.'],
  [()=>pmf(GX({ xs:[1,2], ps:[800,300], key:()=>'out', labs:true, pl:['800','300'], xr:[0.3,2.7], yr:[0,1000], xticks:[1,2], yticks:[0,400,800],
     xlabel:'\\text{weather: 1 sunny, 2 rainy}', ylabel:'E[R\\mid\\text{weather}]' })),
   'Mean revenue $800$ euro on a sunny day ($0.6$) and $300$ euro on a rainy day ($0.4$). So $E[R]=480+120=600$ euro.'],
  [()=>pdf(GX({ f:t => t >= 0 ? 0.7*Math.exp(-t/400)/400 + 0.3*Math.exp(-t/250)/250 : 0, brk:[0], xr:[-40,1500], yr:[0,0.0034],
     xticks:[0,500,1000,1500], yticks:[0,0.001,0.002,0.003], xlabel:'t\\ (\\text{h})', ylabel:'f_T(t)' })),
   'Supplier A ($70$ %) gives exponential lifetimes of mean $400$ h, supplier B of mean $250$ h. So $E[T]=0.7(400)+0.3(250)=355$ h.'],
  [()=>pmf(GX({ xs:[1,2,3], ps:[8,6,3], key:()=>'out', labs:true, pl:['8','6','3'], xr:[0.3,3.7], yr:[0,10], xticks:[1,2,3], yticks:[0,4,8],
     xlabel:'\\text{type: easy, medium, hard}', ylabel:'E[S\\mid\\text{type}]' })),
   'Mean score $8$, $6$, $3$ points for question types drawn with probabilities $0.5$, $0.3$, $0.2$. So $E[S]=4+1.8+0.6=6.4$ points.']
];

/* ---- 7.6 summary ---------------------------------------------------------- */
/* The moves of the chapter as a chain of boxes, each with its sections. */
function figChain(){
  const it = [], bw = 330, bh = 46, x = 30, gap = 58, y0 = 14;
  const steps = [['\\text{An event }B\\text{ or a value }Y=y','7.1, 7.3, 7.4'],
                 ['\\text{The model cut to }B\\text{, or the slice at }y','7.1, 7.3, 7.4'],
                 ['\\text{Divided by }P(B)\\text{ or }f_Y(y)','7.1, 7.3, 7.4'],
                 ['E[X\\mid B]\\text{ or }E[X\\mid Y=y]','7.2, 7.5'],
                 ['\\text{Weighted back to }E[X]','7.2, 7.5']];
  steps.forEach(([nm,sec],i)=>{
    const y = y0 + i*gap;
    it.push({t:'box',x,y,w:bw,h:bh,label:'',color:i===0?C.h:null});
    it.push({t:'text',x:x+bw/2,y:y+bh/2+3,label:nm,fs:16,color:C.ink,tex:true});
    it.push({t:'text',x:x+bw+22,y:y+bh/2+3,label:'\\text{Section '+sec+'}',fs:14,anchor:'start',tex:true});
    if(i<steps.length-1) it.push({t:'arrow',x1:x+bw/2,y1:y+bh,x2:x+bw/2,y2:y+gap});
  });
  return widen(P.blocks({w:570,h:y0+(steps.length-1)*gap+bh+12,items:it}), 1.35);
}

/* A project card: aim, what it practises, the steps and what to look for. */
const project = (hd, aim, learn, steps, look) => ({t:'box', kind:'def', hd,
  html: aim + '<br><b>Practises:</b> ' + learn.join(' ') + '<ol>' + steps.map(s=>`<li>${s}</li>`).join('') + '</ol><b>Look for:</b> ' + look});

window.C7 = [

/* ================= CHAPTER 7 ================= */
{t:'h1', num:'CHAPTER 7', text:'Conditional probability models'},
{t:'p', lead:true, text:'A defect count is read knowing the shift. A delay is read knowing that the packet is still waiting. How does the model change when something is already known?'},
{t:'p', text:'A conditional probability model is the model of a random variable once an event, or the value of another random variable, is known. Chapter 1 conditioned one event on another. This chapter conditions a whole PMF or PDF.'},
{t:'p', text:'Given an event $B$, the model is written $P_{X|B}$, $F_{X|B}$ or $f_{X|B}$. Given the value $Y=y$, it is written $P_{X|Y}(x\\mid y)$ or $f_{X|Y}(x\\mid y)$. A conditional model is always stated with its support.'},
{t:'fig', svg:()=>narrow(figOpen(),62), cap:'An exponential density $f_X$, dashed, and the event $B=\\{X>2\\}$. The amber area is $P(B)$. The green curve is the same piece divided by $P(B)$, the conditional density.', short:'A density cut to an event and divided by its probability.'},
{t:'p', text:'Two results carry through the chapter. First, a conditional model is the old model cut down to the known part and divided by its probability. Second, conditional means average back to the whole mean, each weighted by the probability of its case.'},
{t:'p', text:'Every worked example in the chapter uses the same four moves.'},
{t:'ol', items:[
 'Name the event $B$ or the value $Y=y$, and find $P(B)$ or $f_Y(y)$. It must be positive.',
 'Cut the model to $B$, or take the slice of the joint model at $Y=y$.',
 'Divide by the number from move 1.',
 'Check that the result adds or integrates to $1$, and that a conditional mean lies between the ends of its support.'
]},

/* ---------------------------------------------------------------- 7.1 */
{t:'h2', num:'7.1', text:'Conditioning a random variable by an event'},

{t:'h3', text:'Conditioning on an event'},
{t:'p', text:'An event $B$ with $P(B)>0$ is known to have happened. Chapter 1 gave the conditional probability $P(A\\mid B)=P(AB)/P(B)$. Applied to the events $\\{X=x\\}$ and $\\{X\\le x\\}$, it gives a whole model of $X$ given $B$.'},
{t:'eqbox', cap:'Conditional PMF, CDF and PDF given $B$, with $P(B)>0$', tex:'P_{X|B}(x)=P(X=x\\mid B),\\qquad F_{X|B}(x)=P(X\\le x\\mid B),\\qquad f_{X|B}(x)=\\frac{dF_{X|B}(x)}{dx}'},
{t:'p', text:'Take an event $B$ about $X$ alone, such as $\\{X\\ge3\\}$. For $x$ in $B$, the event $\\{X=x\\}\\cap B$ is just $\\{X=x\\}$. For $x$ outside $B$, it is empty.'},
{t:'p', text:'So the conditional model is the old model cut to $B$ and divided by $P(B)$. The same holds for a density.'},
{t:'eqbox', cap:'Cut and divide, for an event $B$ about $X$ alone', tex:'P_{X|B}(x)=\\begin{cases}\\dfrac{P_X(x)}{P(B)},&x\\in B\\\\[6pt]0,&\\text{otherwise}\\end{cases}\\qquad f_{X|B}(x)=\\begin{cases}\\dfrac{f_X(x)}{P(B)},&x\\in B\\\\[6pt]0,&\\text{otherwise}\\end{cases}'},
{t:'box', kind:'def', hd:'Conditional model', html:'The <b>conditional PMF</b> $P_{X|B}$ and the <b>conditional PDF</b> $f_{X|B}$ are the model of $X$ once $B$ is known. $P(B)$ is the total of the kept part, so the conditional model adds or integrates to $1$.'},
{t:'box', kind:'warn', hd:'Events given with the model', html:'Some models give a conditional PMF for each case directly, such as a defect count for each shift. The shift is not an event about $X$, so its conditional PMF is used as given.'},
{t:'fig', svg:()=>narrow(figRecord(),58), cap:'Record sizes $X$ in kB. Amber: the stems kept by $B=\\{X\\ge3\\}$, with total $P(B)=\\tfrac9{20}$. Green: each kept stem divided by $P(B)$.', short:'Record sizes cut to an event and rescaled.'},
{t:'p', text:'For example, record sizes $X$ take the values $1$ to $6$ kB with probabilities $0.30$, $0.25$, $0.20$, $0.12$, $0.08$ and $0.05$. Take $B=\\{X\\ge3\\}$.'},
{t:'eq', tex:'P(B)=P_X(3)+P_X(4)+P_X(5)+P_X(6)=0.20+0.12+0.08+0.05=0.45=\\tfrac9{20}'},
{t:'p', text:'Each kept value is divided by $0.45$, so $P_{X|B}(3)=\\tfrac{0.20}{0.45}=\\tfrac49$. The four values on $3,\\dots,6$ are $\\tfrac49$, $\\tfrac4{15}$, $\\tfrac8{45}$ and $\\tfrac19$, and they add to $1$.'},
{t:'p', text:'The conditional CDF adds them from the left. So $F_{X|B}(3)=\\tfrac49$, $F_{X|B}(4)=\\tfrac{32}{45}$, $F_{X|B}(5)=\\tfrac89$ and $F_{X|B}(6)=1$. Below $x=3$ it is $0$.'},
{t:'box', kind:'err', hd:'Common error', html:'Keep $0.20$, $0.12$, $0.08$ and $0.05$ as the conditional PMF. These add to $0.45$, not $1$, so each must be divided by $P(B)=0.45$.'},

{t:'h3', text:'A long packet'},
{t:'p', text:'This example cuts a density to an event and compares a conditional probability with an unconditional one.'},
{t:'fig', svg:()=>narrow(figRamp(),58), cap:'The packet length density $\\tfrac{x+2}{16}$, dashed. Amber: the area over $B=\\{X>2\\}$, which is $P(B)=\\tfrac58$. Green: the conditional density $\\tfrac{x+2}{10}$ on $(2,4)$.', short:'A packet length density cut to a long packet.'},
{t:'ex', hd:'Example 7.1 — a long packet', rows:[
 ['Given','A packet has length $X$ kB with $f_X(x)=\\tfrac{x+2}{16}$ on $(0,4)$. The event $B=\\{X>2\\}$ is a long packet.'],
 ['Find','$P(B)$, $f_{X|B}$, $F_{X|B}$ and $P(X>3\\mid B)$. Compare $P(X>3\\mid B)$ with $P(X>3)$.'],
 ['Method','$B$ is an event about $X$ alone. Integrate $f_X$ over $(2,4)$ for $P(B)$, then divide $f_X$ by it on $(2,4)$.'],
 ['Solution','The antiderivative of $\\tfrac{x+2}{16}$ is $\\tfrac{(x+2)^{2}}{32}$. $$P(B)=\\int_2^4\\frac{x+2}{16}\\,dx=\\Big[\\frac{(x+2)^{2}}{32}\\Big]_2^4=\\frac{36-16}{32}=\\frac58$$ Divide on $(2,4)$, and set $0$ elsewhere. $$f_{X|B}(x)=\\frac{(x+2)/16}{5/8}=\\frac{x+2}{10},\\quad2<x<4$$ The conditional CDF integrates it from $2$. $$F_{X|B}(x)=\\int_2^x\\frac{t+2}{10}\\,dt=\\frac{(x+2)^{2}-16}{20},\\quad2\\le{x}\\le4$$ So $P(X>3\\mid B)=1-F_{X|B}(3)=1-\\tfrac9{20}=\\tfrac{11}{20}$. Without the condition, $P(X>3)=\\tfrac{36-25}{32}=\\tfrac{11}{32}$.'],
 ['Check','$F_{X|B}(2)=0$ and $F_{X|B}(4)=\\tfrac{36-16}{20}=1$, so the area is $1$. $P(X>3\\mid B)$ is the larger of the two, because $B$ removes the values below $2$.']
]},
{t:'box', kind:'err', hd:'Common error', html:'Leave the density as $\\tfrac{x+2}{16}$ on $(2,4)$. Its area is $\\tfrac58$, not $1$, so it is not a density.'},

{t:'h3', text:'The partition theorem'},
{t:'p', text:'Some models are built in two stages. First a case is chosen, and then the variable is drawn from the model of that case. The partition theorem puts the cases back together.'},
{t:'p', text:'Let $B_1,\\dots,B_m$ be a partition: mutually exclusive events that cover $S$, each with $P(B_i)>0$. The total probability rule of Chapter 1, with $A=\\{X=x\\}$, gives the PMF of $X$.'},
{t:'eq', tex:'P_X(x)=P(X=x)=\\sum_{i=1}^{m}P(X=x\\mid B_i)\\,P(B_i)=\\sum_{i=1}^{m}P_{X|B_i}(x)\\,P(B_i)'},
{t:'eqbox', cap:'Partition theorem', tex:'P_X(x)=\\sum_{i=1}^{m}P_{X|B_i}(x)\\,P(B_i),\\qquad f_X(x)=\\sum_{i=1}^{m}f_{X|B_i}(x)\\,P(B_i)'},
{t:'p', text:'The PDF form comes the same way from the CDF, $F_X(x)=\\sum_iF_{X|B_i}(x)P(B_i)$, by a derivative.'},
{t:'fig', svg:()=>narrow(figTree(),60), cap:'A tree with two branches, the day shift $D$ and the night shift $N$. Each leaf carries a conditional PMF of the defect count $K$. The branch probabilities are the weights.', short:'A tree with a conditional PMF at each leaf.'},
{t:'p', text:'A tree of Chapter 2 is a model of this kind. The branch probabilities are the weights $P(B_i)$, and each leaf carries a conditional PMF.'},
{t:'p', text:'For each $x$, the value $P_X(x)$ is a weighted average of the leaf values. So it lies between the smallest and the largest of them.'},
{t:'box', kind:'err', hd:'Common error', html:'Average the branch PMFs with equal weights. Each conditional PMF is weighted by its own $P(B_i)$. With weights $0.6$ and $0.4$, the day shift counts more.'},

{t:'h3', text:'Defects by shift'},
{t:'p', text:'This example builds the PMF of a count from two conditional binomial PMFs by the partition theorem.'},
{t:'fig', svg:()=>narrow(figDefects(),58), cap:'The PMF of the defect count $K$, in blue. The red rings are a binomial PMF with $p=0.18$. They do not match, so $K$ is not binomial.', short:'The defect count against a binomial.'},
{t:'ex', hd:'Example 7.2 — defects by shift', rows:[
 ['Given','A sample of $4$ items comes from the day shift $D$ with probability $0.6$, or from the night shift $N$ with $0.4$. All four items come from the same shift. Given the shift, each item is defective independently, with probability $0.1$ by day and $0.3$ by night. $K$ counts the defects.'],
 ['Find','$P_K$ and $P(K\\ge2)$. Is $K$ binomial?'],
 ['Method','Given the shift, $K$ counts the successes in $4$ independent trials, so it is binomial. Weight the two conditional PMFs by $0.6$ and $0.4$.'],
 ['Solution','The two conditional PMFs are binomial. $$P_{K|D}(k)=\\tbinom4k0.1^{k}0.9^{4-k},\\qquad{P_{K|N}(k)}=\\tbinom4k0.3^{k}0.7^{4-k}$$ On $k=0,\\dots,4$ they are $(0.6561,0.2916,0.0486,0.0036,0.0001)$ and $(0.2401,0.4116,0.2646,0.0756,0.0081)$. The partition theorem weights them. $$\\begin{aligned}P_K(0)&=0.6(0.6561)+0.4(0.2401)=0.4897\\\\P_K(1)&=0.6(0.2916)+0.4(0.4116)=0.3396\\\\P_K(2)&=0.6(0.0486)+0.4(0.2646)=0.1350\\end{aligned}$$ In the same way, $P_K(3)=0.0324$ and $P_K(4)=0.0033$. So $P(K\\ge2)=0.1350+0.0324+0.0033=0.1707$.'],
 ['Check','The five values add to $1$. A binomial $(4,0.18)$ gives $P(K=0)=0.82^{4}\\approx0.4521$, not $0.4897$, so $K$ is not binomial.']
]},
{t:'box', kind:'err', hd:'Common error', html:'Use a binomial $(4,0.18)$ with the averaged probability $0.6(0.1)+0.4(0.3)=0.18$. That is right for one item, but the four items share one shift. A mixture of two binomials is not binomial.'},

{t:'h3', text:'A chip that may be throttled'},
{t:'p', text:'This example mixes two Gaussian densities. It then asks which case produced an observed event.'},
{t:'fig', svg:()=>narrow(figChip(),58), cap:'The chip temperature density, a mixture of two Gaussians. The dashed curves are the two weighted parts. The green area is $P(X>43)$.', short:'A mixture of two Gaussian densities.'},
{t:'ex', hd:'Example 7.3 — a chip that may be throttled', rows:[
 ['Given','A chip runs normally with probability $0.7$, and then its temperature $X$ is Gaussian $(35,4)$ $^\\circ$C. It is throttled with probability $0.3$, and then $X$ is Gaussian $(47,4)$.'],
 ['Find','$f_X$, $P(X>43)$ and $P(\\text{throttled}\\mid X>43)$.'],
 ['Method','Use the partition theorem with the two cases. Read each Gaussian tail from the table, with $Q(z)=P(Z>z)=1-\\Phi(z)$. Then use Bayes\' rule on events from Chapter 1.'],
 ['Solution','The density is the weighted sum of the two Gaussian densities. $$f_X(x)=0.7\\,\\frac{e^{-(x-35)^{2}/32}}{4\\sqrt{2\\pi}}+0.3\\,\\frac{e^{-(x-47)^{2}/32}}{4\\sqrt{2\\pi}}$$ The value $43$ is $2$ deviations above $35$ and $1$ deviation below $47$. $$\\begin{aligned}P(X>43)&=0.7\\,Q(2.00)+0.3\\,Q(-1.00)=0.7\\,Q(2.00)+0.3\\,\\Phi(1.00)\\\\&=0.7(0.02275)+0.3(0.8413)=0.015925+0.25239=0.2683\\end{aligned}$$ Bayes\' rule divides the throttled term by the total. $$P(\\text{throttled}\\mid{X>43})=\\frac{0.25239}{0.268315}=0.9406$$'],
 ['Check','$P(\\text{normal}\\mid X>43)=\\tfrac{0.015925}{0.268315}=0.05935$, and the two cases add to $1$. A reading above $43$ points strongly to the throttled case.']
]},
{t:'box', kind:'err', hd:'Common error', html:'Use $Q(1.00)$ for the throttled part. $43$ lies below its mean $47$, so $P(X>43\\mid\\text{throttled})=\\Phi(1.00)=0.8413$, not $0.1587$.'},

{t:'h3', text:'A gap that has already lasted'},
{t:'p', text:'This example conditions an exponential on a tail event. Chapter 4 showed one probability of the memoryless property. Here the whole density is found.'},
{t:'fig', svg:()=>narrow(figGap(),58), cap:'The gap density, dashed. Amber: the area over $B=\\{T>10\\}$. Green: the conditional density, the old one moved $10$ ms to the right with the same shape.', short:'An exponential gap given that it exceeds 10 ms.'},
{t:'ex', hd:'Example 7.4 — a gap that has already lasted', rows:[
 ['Given','The gap $T$ between two packets is exponential with mean $8$ ms, so $f_T(t)=\\tfrac18e^{-t/8}$ for $t\\ge0$. The gap has already lasted $10$ ms: $B=\\{T>10\\}$.'],
 ['Find','$P(B)$, $f_{T|B}$, $F_{T|B}$ and $P(T>16\\mid B)$.'],
 ['Method','Integrate the tail for $P(B)$. Then divide $f_T$ by it for $t>10$.'],
 ['Solution','The tail is an exponential integral. $$P(B)=\\int_{10}^{\\infty}\\tfrac18e^{-t/8}\\,dt=\\Big[-e^{-t/8}\\Big]_{10}^{\\infty}=e^{-1.25}\\approx0.2865$$ The quotient of two exponentials subtracts the exponents. $$f_{T|B}(t)=\\frac{\\tfrac18e^{-t/8}}{e^{-10/8}}=\\tfrac18e^{-(t-10)/8},\\quad{t}>10$$ This is $f_T$ moved $10$ ms to the right. Its CDF is $F_{T|B}(t)=1-e^{-(t-10)/8}$ for $t\\ge10$. So $P(T>16\\mid B)=e^{-6/8}=e^{-0.75}\\approx0.4724$.'],
 ['Check','$F_{T|B}(10)=0$ and $F_{T|B}(t)\\to1$ as $t$ grows, so the area is $1$. Also $P(T>6)=e^{-6/8}$, the memoryless property of Chapter 4.']
]},
{t:'box', kind:'err', hd:'Common error', html:'Keep $\\tfrac18e^{-t/8}$ on $t>10$. Its area is $e^{-1.25}\\approx0.2865$, not $1$.'},

{t:'h3', text:'Conditioning on an event around us'},
{t:'box', kind:'def', hd:'Cut and divide', html:'Each green curve or stem is the old model on the event, divided by the probability of the event.'},
...gallery(g71),
{t:'box', kind:'warn', hd:'Area one again', html:'The cut piece has area $P(B)$. After the division it has area $1$, so it is a model again.'},

/* ---------------------------------------------------------------- 7.2 */
{t:'h2', num:'7.2', text:'Conditional expected value given an event'},

{t:'h3', text:'Conditional mean and variance'},
{t:'p', text:'Once the conditional model is known, its mean and variance follow the rules of Chapters 3 and 4. Only the model changes.'},
{t:'eqbox', cap:'Conditional expected value and variance given $B$', tex:'\\begin{aligned}E[X\\mid B]&=\\sum_{x}x\\,P_{X|B}(x)\\quad\\text{or}\\quad\\int_{-\\infty}^{\\infty}x\\,f_{X|B}(x)\\,dx\\\\E[g(X)\\mid B]&=\\sum_{x}g(x)\\,P_{X|B}(x)\\quad\\text{or}\\quad\\int_{-\\infty}^{\\infty}g(x)\\,f_{X|B}(x)\\,dx\\\\\\operatorname{Var}[X\\mid B]&=E[X^{2}\\mid B]-\\big(E[X\\mid B]\\big)^{2},\\qquad\\sigma_{X|B}=\\sqrt{\\operatorname{Var}[X\\mid B]}\\end{aligned}'},
{t:'box', kind:'def', hd:'Conditional expected value', html:'The <b>conditional expected value</b> $E[X\\mid B]$ is the mean of the conditional model. The <b>conditional variance</b> $\\operatorname{Var}[X\\mid B]$ and the <b>conditional standard deviation</b> $\\sigma_{X|B}$ measure its spread.'},
{t:'p', text:'For an event about $X$ alone, $P_{X|B}=P_X/P(B)$ on $B$. So both moments can be summed over $B$ with the old PMF, then divided by $P(B)$.'},
{t:'eq', tex:'E[X\\mid B]=\\frac1{P(B)}\\sum_{x\\in B}x\\,P_X(x),\\qquad E[X^{2}\\mid B]=\\frac1{P(B)}\\sum_{x\\in B}x^{2}P_X(x)'},
{t:'fig', svg:()=>narrow(figRecordMean(),58), cap:'The record sizes again. Given $B=\\{X\\ge3\\}$, the mean moves from $E[X]=2.58$, in blue, to $E[X\\mid B]\\approx3.956$, in green.', short:'The mean of the record sizes, with and without the event.'},
{t:'p', text:'For the record sizes and $B=\\{X\\ge3\\}$, the two sums over $B$ are $3(0.20)+4(0.12)+5(0.08)+6(0.05)=1.78$ and $9(0.20)+16(0.12)+25(0.08)+36(0.05)=7.52$.'},
{t:'eq', tex:'\\begin{aligned}E[X\\mid B]&=\\frac{1.78}{0.45}=\\frac{178}{45}\\approx3.956,\\qquad E[X^{2}\\mid B]=\\frac{7.52}{0.45}=\\frac{752}{45}\\\\\\operatorname{Var}[X\\mid B]&=\\frac{752}{45}-\\Big(\\frac{178}{45}\\Big)^{2}=\\frac{2156}{2025}\\approx1.065\\end{aligned}'},
{t:'p', text:'Without the condition, $E[X]=2.58$, $E[X^{2}]=8.82$ and $\\operatorname{Var}[X]=8.82-2.58^{2}\\approx2.164$. The event removes the small sizes, so the mean rises and the spread falls.'},
{t:'box', kind:'err', hd:'Common error', html:'Divide $\\sum x\\,P_X(x)$ by $P(B)$ but not $\\sum x^{2}P_X(x)$. That gives $E[X^{2}\\mid B]=7.52$ and a negative variance, $7.52-\\left(\\tfrac{178}{45}\\right)^{2}\\approx-8.126$.'},

{t:'h3', text:'The mean length of a long packet'},
{t:'p', text:'This example finds a conditional mean and variance by integrals against a conditional density.'},
{t:'fig', svg:()=>narrow(figRampMean(),58), cap:'The packet length given $B=\\{X>2\\}$. The conditional mean, in green, lies inside $(2,4)$, to the right of $E[X]=\\tfrac73$, in blue.', short:'The mean length of a long packet.'},
{t:'ex', hd:'Example 7.5 — the mean length of a long packet', rows:[
 ['Given','The packet length of Example 7.1: $f_X(x)=\\tfrac{x+2}{16}$ on $(0,4)$ kB, and $f_{X|B}(x)=\\tfrac{x+2}{10}$ on $(2,4)$ for $B=\\{X>2\\}$.'],
 ['Find','$E[X\\mid B]$, $E[X^{2}\\mid B]$ and $\\operatorname{Var}[X\\mid B]$. Compare them with $E[X]$ and $\\operatorname{Var}[X]$.'],
 ['Method','Integrate $x$ and $x^{2}$ against $f_{X|B}$ over $(2,4)$. Each integrand is a polynomial.'],
 ['Solution','The first moment is a cubic integral. $$E[X\\mid{B}]=\\int_2^4x\\,\\frac{x+2}{10}\\,dx=\\frac1{10}\\Big[\\frac{x^{3}}3+x^{2}\\Big]_2^4=\\frac1{10}\\Big(\\frac{112}3-\\frac{20}3\\Big)=\\frac{46}{15}$$ The second moment is found the same way. $$E[X^{2}\\mid{B}]=\\int_2^4x^{2}\\,\\frac{x+2}{10}\\,dx=\\frac1{10}\\Big[\\frac{x^{4}}4+\\frac{2x^{3}}3\\Big]_2^4=\\frac1{10}\\Big(\\frac{320}3-\\frac{28}3\\Big)=\\frac{146}{15}$$ So $\\operatorname{Var}[X\\mid B]=\\tfrac{146}{15}-\\big(\\tfrac{46}{15}\\big)^{2}=\\tfrac{2190-2116}{225}=\\tfrac{74}{225}\\approx0.3289$. Over the whole range, $E[X]=\\tfrac73$, $E[X^{2}]=\\tfrac{20}3$ and $\\operatorname{Var}[X]=\\tfrac{20}3-\\tfrac{49}9=\\tfrac{11}9$.'],
 ['Check','$E[X\\mid B]\\approx3.067$ lies inside $(2,4)$, as a conditional mean must. The conditional variance is below $\\tfrac{11}9\\approx1.222$, because the range is half as wide.']
]},
{t:'box', kind:'err', hd:'Common error', html:'Integrate $x\\,\\tfrac{x+2}{16}$ over $(2,4)$ without dividing by $P(B)=\\tfrac58$. That gives $\\tfrac{23}{12}\\approx1.917$, only $\\tfrac58$ of the conditional mean and outside $(2,4)$.'},

{t:'h3', text:'The mean over a partition'},
{t:'p', text:'The partition theorem rebuilds a PMF from its cases. Multiplying by $x$ and adding gives the same rule for the mean.'},
{t:'eq', tex:'E[X]=\\sum_xx\\,P_X(x)=\\sum_xx\\sum_{i=1}^{m}P_{X|B_i}(x)\\,P(B_i)=\\sum_{i=1}^{m}P(B_i)\\sum_xx\\,P_{X|B_i}(x)'},
{t:'p', text:'The inner sum in the last step is $E[X\\mid B_i]$. The same steps with integrals give the rule for a density.'},
{t:'eqbox', cap:'Mean over a partition', tex:'E[X]=\\sum_{i=1}^{m}E[X\\mid B_i]\\,P(B_i)'},
{t:'fig', svg:()=>narrow(figTotal(),58), cap:'The two conditional means of the defect count, $0.4$ by day and $1.2$ by night, with the shift probabilities as heights. Their weighted mean is $E[K]=0.72$.', short:'Conditional means and their weighted mean.'},
{t:'p', text:'For the defect count of Example 7.2, $K$ is binomial given the shift. A binomial $(n,p)$ has mean $np$, so $E[K\\mid D]=4(0.1)=0.4$ and $E[K\\mid N]=4(0.3)=1.2$.'},
{t:'eq', tex:'E[K]=0.6(0.4)+0.4(1.2)=0.24+0.48=0.72'},
{t:'p', text:'The PMF of Example 7.2 gives the same value: $0.3396+2(0.1350)+3(0.0324)+4(0.0033)=0.72$.'},
{t:'box', kind:'err', hd:'Common error', html:'Take the unweighted average $\\tfrac{0.4+1.2}2=0.8$. The day shift is more likely, so its mean weighs more.'},

{t:'h3', text:'The rest of a gap'},
{t:'p', text:'This example finds the conditional mean and variance of the exponential gap of Example 7.4.'},
{t:'fig', svg:()=>narrow(figGapMean(),58), cap:'The gap given $B=\\{T>10\\}$. The mean moves from $E[T]=8$ ms, in blue, to $E[T\\mid B]=18$ ms, in green. The shape does not change.', short:'The mean of a gap that has already lasted.'},
{t:'ex', hd:'Example 7.6 — the rest of a gap', rows:[
 ['Given','The gap $T$ of Example 7.4, exponential with mean $8$ ms, and $f_{T|B}(t)=\\tfrac18e^{-(t-10)/8}$ for $t>10$, with $B=\\{T>10\\}$.'],
 ['Find','$E[T\\mid B]$, $E[T^{2}\\mid B]$ and $\\operatorname{Var}[T\\mid B]$.'],
 ['Method','Substitute $u=t-10$. Then $u$ runs over $(0,\\infty)$ with the exponential density of mean $8$. Chapter 4 gives its moments: $E[U]=8$ and $E[U^{2}]=64+8^{2}=128$.'],
 ['Solution','The substitution turns the mean into a shifted exponential mean. $$E[T\\mid{B}]=\\int_{10}^{\\infty}t\\,\\tfrac18e^{-(t-10)/8}\\,dt=\\int_0^{\\infty}(u+10)\\,\\tfrac18e^{-u/8}\\,du=E[U]+10=18$$ The second moment expands $(u+10)^{2}=u^{2}+20u+100$. $$E[T^{2}\\mid{B}]=E[U^{2}]+20E[U]+100=128+160+100=388$$ So $\\operatorname{Var}[T\\mid B]=388-18^{2}=388-324=64$.'],
 ['Check','$E[T\\mid B]=18$ lies above $10$. The variance $64=8^{2}$ is that of the original gap. Given $B$, the gap is $10$ ms plus a fresh exponential.']
]},
{t:'box', kind:'err', hd:'Common error', html:'Take $E[T\\mid B]=8$, the unconditional mean. The $10$ ms already waited are part of $T$.'},

{t:'h3', text:'Conditioning that widens'},
{t:'p', text:'This example shows that a conditional variance can be larger than the unconditional one.'},
{t:'fig', svg:()=>narrow(figVarUp(),58), cap:'A uniform density on $(-3,3)$, dashed. Amber: the two pieces of $B=\\{\\lvert X\\rvert>2\\}$. Green: the conditional density $\\tfrac12$ on each piece, far from the mean $0$.', short:'A uniform density cut to its two ends.'},
{t:'ex', hd:'Example 7.7 — conditioning that widens', rows:[
 ['Given','$X$ is uniform on $(-3,3)$, so $f_X=\\tfrac16$ there, $E[X]=0$ and $\\operatorname{Var}[X]=\\tfrac{6^{2}}{12}=3$. Let $B=\\{\\lvert X\\rvert>2\\}$.'],
 ['Find','$P(B)$, $f_{X|B}$, $E[X\\mid B]$ and $\\operatorname{Var}[X\\mid B]$.'],
 ['Method','$B$ is the union of $(-3,-2)$ and $(2,3)$. Cut $f_X$ to both pieces and divide by $P(B)$.'],
 ['Solution','Each piece has length $1$, so $P(B)=\\tfrac26=\\tfrac13$. $$f_{X|B}(x)=\\frac{1/6}{1/3}=\\frac12,\\quad2<\\lvert{x}\\rvert<3$$ The two pieces are mirror images, so $E[X\\mid B]=0$. The second moment counts the right piece twice. $$E[X^{2}\\mid{B}]=2\\int_2^3\\frac{x^{2}}2\\,dx=\\Big[\\frac{x^{3}}3\\Big]_2^3=\\frac{27-8}3=\\frac{19}3$$ So $\\operatorname{Var}[X\\mid B]=\\tfrac{19}3-0^{2}=\\tfrac{19}3\\approx6.333$.'],
 ['Check','The area is $\\tfrac12+\\tfrac12=1$. The conditional variance is above $3$, because every kept value lies at least $2$ from the mean.']
]},
{t:'box', kind:'warn', hd:'Spread', html:'A smaller $\\sigma_{X|B}$ is one case, not the rule. Here $B$ makes $X$ harder to predict.'},
{t:'box', kind:'err', hd:'Common error', html:'Assume that conditioning always narrows the density. Here it widens it, from $\\operatorname{Var}[X]=3$ to $\\tfrac{19}3$.'},

{t:'h3', text:'The variance of a mixture'},
{t:'p', text:'This example shows that the variance of a mixture is not the weighted average of the conditional variances.'},
{t:'fig', svg:()=>narrow(figVarMix(),58), cap:'The PMF of the defect count. The two conditional means, $0.4$ and $1.2$, lie apart. That spread between them adds to the variance of $K$.', short:'The defect count and its two conditional means.'},
{t:'ex', hd:'Example 7.8 — the variance of a mixture', rows:[
 ['Given','The defect count $K$ of Example 7.2. Given the shift, $K$ is binomial, so $\\operatorname{Var}[K\\mid D]=4(0.1)(0.9)=0.36$ and $\\operatorname{Var}[K\\mid N]=4(0.3)(0.7)=0.84$.'],
 ['Find','$E[K^{2}]$ and $\\operatorname{Var}[K]$. Compare $\\operatorname{Var}[K]$ with the weighted average of the two conditional variances.'],
 ['Method','Find $E[K^{2}]$ from $P_K$ of Example 7.2. Then subtract $(E[K])^{2}=0.72^{2}$.'],
 ['Solution','The second moment sums $k^{2}$ against $P_K$. $$\\begin{aligned}E[K^{2}]&=1(0.3396)+4(0.1350)+9(0.0324)+16(0.0033)=1.224\\\\\\operatorname{Var}[K]&=E[K^{2}]-\\big(E[K]\\big)^{2}=1.224-0.5184=0.7056\\end{aligned}$$ The weighted average of the conditional variances is $0.6(0.36)+0.4(0.84)=0.216+0.336=0.552$. It is smaller than $\\operatorname{Var}[K]=0.7056$.'],
 ['Check','Given each shift, $E[K^{2}\\mid D]=0.36+0.4^{2}=0.52$ and $E[K^{2}\\mid N]=0.84+1.2^{2}=2.28$. The rule for the mean over a partition holds for $K^{2}$ by the same steps. It gives $0.6(0.52)+0.4(2.28)=1.224$.']
]},
{t:'box', kind:'err', hd:'Common error', html:'Take $\\operatorname{Var}[K]$ as the weighted average of the conditional variances, $0.552$. That leaves out the spread between the conditional means $0.4$ and $1.2$.'},

{t:'h3', text:'Conditional means around us'},
{t:'box', kind:'def', hd:'Mean of the cut model', html:'A conditional mean is the mean of the conditional model, never the old mean with a correction.'},
...gallery(g72),
{t:'box', kind:'warn', hd:'Weights', html:'Means given each case average back to $E[X]$ only with the case probabilities as weights.'},

/* ---------------------------------------------------------------- 7.3 */
{t:'h2', num:'7.3', text:'Conditioning two random variables by an event'},

{t:'h3', text:'Two variables given an event'},
{t:'p', text:'An event $B$ can involve both $X$ and $Y$, such as $\\{Y>X\\}$ or $\\{X+Y>2\\}$. Given $B$, the pair has a conditional joint model, found by the same cut and divide.'},
{t:'eqbox', cap:'Joint model given $B$, with $P(B)>0$', tex:'P_{X,Y|B}(x,y)=\\begin{cases}\\dfrac{P_{X,Y}(x,y)}{P(B)},&(x,y)\\in B\\\\[6pt]0,&\\text{otherwise}\\end{cases}\\qquad f_{X,Y|B}(x,y)=\\begin{cases}\\dfrac{f_{X,Y}(x,y)}{P(B)},&(x,y)\\in B\\\\[6pt]0,&\\text{otherwise}\\end{cases}'},
{t:'p', text:'$P(B)$ is the sum of the joint PMF over the cells of $B$, or the double integral of the joint PDF over $B$. Chapter 5 gave both.'},
{t:'eqbox', cap:'Conditional expected value of $W=g(X,Y)$ given $B$', tex:'E[W\\mid B]=\\sum_{(x,y)\\in B}g(x,y)\\,P_{X,Y|B}(x,y)\\quad\\text{or}\\quad\\iint_Bg(x,y)\\,f_{X,Y|B}(x,y)\\,dx\\,dy'},
{t:'figrow', n:2, items:[
 {svg:()=>figJointEvent({frame:0}), cap:'Frame 1: a joint PMF in fiftieths, $x$ in the rows and $y$ in the columns, with its marginals. Amber: the cells of $B=\\{Y>X\\}$.', short:'An event in a joint PMF table.'},
 {svg:()=>figJointEvent({frame:1}), cap:'Frame 2: the density $\\tfrac{xy}4$ on $[0,2]^{2}$. Amber: the region $B=\\{X+Y>2\\}$.', short:'An event in the plane.'}
]},
{t:'p', text:'Given $B$, every cell or point outside $B$ has probability $0$. Inside $B$, the joint model keeps its shape and is divided by $P(B)$.'},
{t:'p', text:'For example, take an event with $P(B)=0.4$ and a cell of $B$ with $P_{X,Y}(x,y)=0.1$. Given $B$, that cell has probability $\\tfrac{0.1}{0.4}=0.25$.'},
{t:'box', kind:'err', hd:'Common error', html:'Keep the cells or the part of the plane outside $B$. Given $B$ they have probability $0$.'},

{t:'h3', text:'Two linked counts'},
{t:'p', text:'This example cuts a joint PMF table to an event. It then finds the conditional mean and variance of a product.'},
{t:'figrow', n:2, items:[
 {svg:()=>figExTable({frame:0}), cap:'Frame 1: the joint PMF in fiftieths, $x$ down and $y$ across. Amber: the three cells of $B=\\{Y>X\\}$.', short:'Two linked counts and the event Y > X.'},
 {svg:()=>figExTable({frame:1}), cap:'Frame 2: the conditional table. Each kept cell is divided by $P(B)=\\tfrac15$, and every other cell is $0$.', short:'The conditional table given Y > X.'}
]},
{t:'ex', hd:'Example 7.9 — two linked counts', rows:[
 ['Given','Two linked counts $X,Y\\in\\{1,2,3\\}$ have a joint PMF in fiftieths. Its rows for $x=1,2,3$ are $(10,4,1)$, $(3,12,5)$ and $(1,4,10)$, with $y=1,2,3$ across. Let $B=\\{Y>X\\}$ and $W=XY$.'],
 ['Find','$P(B)$, $P_{X,Y|B}$, $E[W\\mid B]$ and $\\operatorname{Var}[W\\mid B]$. Compare $E[W\\mid B]$ with $E[XY]$.'],
 ['Method','The cells with $y>x$ are $(1,2)$, $(1,3)$ and $(2,3)$. Add them for $P(B)$ and divide each by it. Then sum $w$ and $w^{2}$ against the result.'],
 ['Solution','The three kept cells give $P(B)$. $$P(B)=\\tfrac4{50}+\\tfrac1{50}+\\tfrac5{50}=\\tfrac{10}{50}=\\tfrac15$$ The conditional probabilities are $\\tfrac{4/50}{1/5}=\\tfrac25$, $\\tfrac{1/50}{1/5}=\\tfrac1{10}$ and $\\tfrac{5/50}{1/5}=\\tfrac12$. The products $w=xy$ in the three cells are $2$, $3$ and $6$. $$\\begin{aligned}E[W\\mid{B}]&=2\\cdot\\tfrac25+3\\cdot\\tfrac1{10}+6\\cdot\\tfrac12=0.8+0.3+3=4.1\\\\E[W^{2}\\mid{B}]&=4\\cdot\\tfrac25+9\\cdot\\tfrac1{10}+36\\cdot\\tfrac12=1.6+0.9+18=20.5\\end{aligned}$$ So $\\operatorname{Var}[W\\mid B]=20.5-4.1^{2}=20.5-16.81=3.69$. Over all nine cells, $E[XY]=\\tfrac{222}{50}=4.44$.'],
 ['Check','The conditional table adds to $\\tfrac25+\\tfrac1{10}+\\tfrac12=1$. $E[W\\mid B]=4.1$ lies between the smallest and the largest kept products, $2$ and $6$.']
]},
{t:'box', kind:'err', hd:'Common error', html:'Divide $\\tfrac4{50}$ by $10$, the kept total counted in fiftieths. That gives $\\tfrac4{500}$. Divide by the fraction $P(B)=\\tfrac15$ instead.'},

{t:'h3', text:'An event above the diagonal'},
{t:'p', text:'This example cuts a joint density to a region with a slanted edge.'},
{t:'fig', svg:()=>narrow(figXy4(),52), cap:'The model $\\tfrac{xy}4$ on $[0,2]^{2}$ of Chapter 5. Amber: $B=\\{X+Y>2\\}$, above the line $x+y=2$. Given $B$, the density there is $\\tfrac{3xy}{10}$, and $0$ below the line.', short:'An event above the diagonal of a square.'},
{t:'ex', hd:'Example 7.10 — an event above the diagonal', rows:[
 ['Given','The model of Chapter 5, $f_{X,Y}(x,y)=\\tfrac{xy}4$ on $[0,2]^{2}$, with $X$ and $Y$ independent. Let $B=\\{X+Y>2\\}$.'],
 ['Find','$P(B)$, $f_{X,Y|B}$, $E[X\\mid B]$, $E[Y\\mid B]$ and $E[XY\\mid B]$.'],
 ['Method','Fix $x$ in $[0,2]$. In $B$, $y$ runs from the line $y=2-x$ up to $2$. The inner integrals are polynomials in $x$.'],
 ['Solution','The inner integral of $y$ is $\\int_{2-x}^{2}y\\,dy=\\tfrac{4-(2-x)^{2}}2=\\tfrac{4x-x^{2}}2$. $$P(B)=\\int_{x=0}^{2}\\frac{x}4\\cdot\\frac{4x-x^{2}}2\\,dx=\\frac18\\Big[\\frac{4x^{3}}3-\\frac{x^{4}}4\\Big]_0^2=\\frac18\\cdot\\frac{20}3=\\frac56$$ So $f_{X,Y|B}=\\tfrac{xy/4}{5/6}=\\tfrac{3xy}{10}$ on $B$, and $0$ elsewhere. $$E[X\\mid{B}]=\\int_{x=0}^{2}\\int_{y=2-x}^{2}x\\cdot\\frac{3xy}{10}\\,dy\\,dx=\\frac3{20}\\int_0^2(4x^{3}-x^{4})\\,dx=\\frac3{20}\\cdot\\frac{48}5=\\frac{36}{25}$$ The inner integral of $y^{2}$ is $\\tfrac{8-(2-x)^{3}}3=\\tfrac{12x-6x^{2}+x^{3}}3$. $$E[XY\\mid{B}]=\\int_0^2\\frac{3x^{2}}{10}\\cdot\\frac{12x-6x^{2}+x^{3}}3\\,dx=\\frac1{10}\\Big(48-\\frac{192}5+\\frac{64}6\\Big)=\\frac{152}{75}$$ By symmetry in $x$ and $y$, $E[Y\\mid B]=E[X\\mid B]=\\tfrac{36}{25}=1.44$, and $E[XY\\mid B]\\approx2.027$.'],
 ['Check','The conditional density integrates to $\\tfrac1{P(B)}\\cdot P(B)=1$. $E[X\\mid B]=1.44$ is above $E[X]=\\tfrac43$, because $B$ drops the corner near the origin where $x$ is small.']
]},
{t:'box', kind:'err', hd:'Common error', html:'Keep the density $\\tfrac{xy}4$ on $B$. Its integral over $B$ is $\\tfrac56$, not $1$.'},

{t:'h3', text:'Dependence created by an event'},
{t:'p', text:'The pair of Example 7.10 is independent. Given $B=\\{X+Y>2\\}$, it is not, because a small $x$ forces a large $y$.'},
{t:'p', text:'Independence given $B$ would make $E[XY\\mid B]$ equal to $E[X\\mid B]\\,E[Y\\mid B]$. The numbers of Example 7.10 do not agree.'},
{t:'eq', tex:'E[X\\mid B]\\,E[Y\\mid B]=\\Big(\\frac{36}{25}\\Big)^{2}=\\frac{1296}{625}\\approx2.074,\\qquad E[XY\\mid B]=\\frac{152}{75}\\approx2.027'},
{t:'eqbox', cap:'The covariance given $B=\\{X+Y>2\\}$', tex:'\\operatorname{Cov}(X,Y\\mid B)=E[XY\\mid B]-E[X\\mid B]\\,E[Y\\mid B]=\\frac{152}{75}-\\frac{1296}{625}=-\\frac{88}{1875}\\approx-0.04693'},
{t:'figrow', n:2, items:[
 {svg:()=>figDep({frame:0}), cap:'Frame 1: the event $\\{X+Y>2\\}$. Its slanted edge ties the possible $y$ to $x$.', short:'An event with a slanted edge.'},
 {svg:()=>figDep({frame:1}), cap:'Frame 2: the event $\\{X>1\\}$. Its edge is vertical, so the possible $y$ do not depend on $x$.', short:'An event about one variable.'}
]},
{t:'p', text:'An event about one variable alone keeps independence. Take $B=\\{X>1\\}$ on the same model, with $f_X(x)=\\tfrac x2$ and $f_Y(y)=\\tfrac y2$ on $[0,2]$.'},
{t:'eq', tex:'P(B)=\\int_1^2\\frac x2\\,dx=\\frac34,\\qquad f_{X,Y|B}(x,y)=\\frac{x/2}{3/4}\\cdot\\frac y2,\\quad1<x<2,\\;0<y<2'},
{t:'p', text:'The conditional density is still a function of $x$ times a function of $y$. So $X$ and $Y$ stay independent given $B$, and the mean of $Y$ does not change.'},
{t:'eq', tex:'E[X\\mid B]=\\int_1^2x\\cdot\\frac{2x}3\\,dx=\\frac{14}9,\\qquad E[XY\\mid B]=E[X\\mid B]\\,E[Y]=\\frac{14}9\\cdot\\frac43=\\frac{56}{27}'},
{t:'box', kind:'err', hd:'Common error', html:'Assume that independent variables stay independent given any event. Given $X+Y>2$, the covariance is $-\\tfrac{88}{1875}$, so the pair is dependent.'},

{t:'h3', text:'Joint models given an event around us'},
{t:'box', kind:'def', hd:'Cut and divide in the plane', html:'Each case keeps the part of the support inside an event $B$ and divides by $P(B)$. The conditional means follow from $f_{X,Y|B}$.'},
...gallery(g73),
{t:'box', kind:'warn', hd:'A new dependence', html:'In each case the two variables start independent. An event that ties them together makes them dependent given $B$.'},

/* ---------------------------------------------------------------- 7.4 */
{t:'h2', num:'7.4', text:'Conditioning by a random variable'},

{t:'h3', text:'Conditioning on a value of a random variable'},
{t:'p', text:'Now the known fact is the value of another random variable, $Y=y$. For a discrete $Y$ with $P_Y(y)>0$, the event $\\{Y=y\\}$ has positive probability, so Chapter 1 applies.'},
{t:'eq', tex:'P_{X|Y}(x\\mid y)=P(X=x\\mid Y=y)=\\frac{P(X=x,\\,Y=y)}{P(Y=y)}=\\frac{P_{X,Y}(x,y)}{P_Y(y)}'},
{t:'p', text:'So the conditional PMF is the column of $y$ in the joint table, divided by its total $P_Y(y)$.'},
{t:'eqbox', cap:'Conditional PMF and PDF given $Y=y$', tex:'P_{X|Y}(x\\mid y)=\\frac{P_{X,Y}(x,y)}{P_Y(y)},\\quad P_Y(y)>0\\qquad\\qquad f_{X|Y}(x\\mid y)=\\frac{f_{X,Y}(x,y)}{f_Y(y)},\\quad f_Y(y)>0'},
{t:'box', kind:'warn', hd:'A value of probability zero', html:'For a continuous $Y$, $P(Y=y)=0$, so $P(A\\mid B)$ cannot be used. The ratio of densities is the definition. A thin slab $y\\le Y\\le y+\\delta$ gives the same answer as $\\delta\\to0$.'},
{t:'box', kind:'def', hd:'Conditional density given a value', html:'The <b>conditional PDF</b> $f_{X|Y}(x\\mid y)$ is the slice of the joint density at $Y=y$, divided by its area $f_Y(y)$. For each fixed $y$, it is a density in $x$.'},
{t:'p', text:'Multiplying through by the marginal gives the product rule. It builds a joint model from a marginal and a conditional model.'},
{t:'eqbox', cap:'Product rule', tex:'f_{X,Y}(x,y)=f_{X|Y}(x\\mid y)\\,f_Y(y)=f_{Y|X}(y\\mid x)\\,f_X(x),\\qquad P_{X,Y}(x,y)=P_{X|Y}(x\\mid y)\\,P_Y(y)'},
{t:'figrow', n:2, items:[
 {svg:()=>figByRv({frame:1}), cap:'Frame 2: the table of Section 7.3, with $P_Y$ at the foot. The green column is $P_{X|Y}(x\\mid1)$, the column $y=1$ divided by $P_Y(1)=0.28$.', short:'A column of the table divided by its total.'},
 {svg:()=>figByRv({frame:3}), cap:'Frame 4: the green column is $P_{X|Y}(x\\mid3)$, the column $y=3$ divided by $P_Y(3)=0.32$.', short:'The column y = 3 divided by its total.'}
]},
{t:'p', text:'For the table of Example 7.9, the column totals are $P_Y=(0.28,0.4,0.32)$. The column $y=1$ holds $\\tfrac{10}{50}$, $\\tfrac3{50}$ and $\\tfrac1{50}$, which add to $\\tfrac{14}{50}=0.28$.'},
{t:'eq', tex:'P_{X|Y}(\\cdot\\mid1)=\\Big(\\frac{10}{14},\\frac3{14},\\frac1{14}\\Big)=\\Big(\\frac57,\\frac3{14},\\frac1{14}\\Big)'},
{t:'p', text:'In the same way, $P_{X|Y}(\\cdot\\mid2)=\\big(\\tfrac15,\\tfrac35,\\tfrac15\\big)$ and $P_{X|Y}(\\cdot\\mid3)=\\big(\\tfrac1{16},\\tfrac5{16},\\tfrac58\\big)$ on $x=1,2,3$.'},
{t:'box', kind:'err', hd:'Common error', html:'Read a column as a conditional PMF without dividing. Its total is $P_Y(y)$, not $1$: the column $y=1$ adds to $0.28$.'},

{t:'h3', text:'A slice of a density'},
{t:'p', text:'This example finds a marginal density and divides a slice of the joint density by it.'},
{t:'fig', svg:()=>narrow(figSlice(),56), cap:'Top: the unit square and the amber slab at $y=\\tfrac14$. Bottom: the slice $f_{X,Y}(x,\\tfrac14)$, dashed, and the slice divided by its area $0.9$, in green.', short:'A slice of a density and the conditional density.'},
{t:'ex', hd:'Example 7.11 — a slice of a density', rows:[
 ['Given','$f_{X,Y}(x,y)=\\tfrac45(1+xy)$ on the unit square $0\\le x,y\\le1$, and $0$ elsewhere.'],
 ['Find','$f_Y$, $f_{X|Y}(x\\mid\\tfrac14)$ and $f_{X|Y}(\\tfrac12\\mid\\tfrac14)$.'],
 ['Method','Integrate out $x$ for $f_Y$. Then divide the slice at $y=\\tfrac14$ by $f_Y(\\tfrac14)$.'],
 ['Solution','The marginal integrates across the square. $$f_Y(y)=\\int_0^1\\tfrac45(1+xy)\\,dx=\\tfrac45\\Big(1+\\frac{y}2\\Big)=\\tfrac25(2+y),\\quad0\\le{y}\\le1$$ At $y=\\tfrac14$ the slice is $\\tfrac45(1+\\tfrac x4)$, and its area is $f_Y(\\tfrac14)=\\tfrac25\\cdot\\tfrac94=\\tfrac9{10}$. $$f_{X|Y}(x\\mid\\tfrac14)=\\frac{\\tfrac45(1+\\tfrac{x}4)}{9/10}=\\frac89\\Big(1+\\frac{x}4\\Big)=\\frac{2x+8}9,\\quad0<x<1$$ So $f_{X|Y}(\\tfrac12\\mid\\tfrac14)=\\tfrac{1+8}9=1$.'],
 ['Check','$\\int_0^1\\tfrac{2x+8}9\\,dx=\\tfrac{1+8}9=1$. The marginal itself has area $\\tfrac25\\big(2+\\tfrac12\\big)=1$.']
]},
{t:'box', kind:'err', hd:'Common error', html:'Use the slice $\\tfrac45(1+\\tfrac x4)$ as the density. Its area is $0.9$, not $1$.'},

{t:'h3', text:'The second of two failures'},
{t:'p', text:'This example finds both conditional densities of the first and the second failure times of two machines.'},
{t:'figrow', n:2, items:[
 {svg:()=>figMachines({frame:0}), cap:'Frame 1: the support $0<x<y$ with the slab $X=3$. Below: the slice, dashed, and $f_{Y|X}(y\\mid3)$, in green. The shaded area is $P(Y>9\\mid X=3)$.', short:'The second failure given the first.'},
 {svg:()=>figMachines({frame:1}), cap:'Frame 2: the slab $Y=12$. Below: the slice, dashed, and $f_{X|Y}(x\\mid12)$, in green. The shaded area is $P(X<6\\mid Y=12)$.', short:'The first failure given the second.'}
]},
{t:'ex', hd:'Example 7.12 — the second of two failures', rows:[
 ['Given','Two machines have independent exponential lifetimes of mean $6$ h. $X$ is the first failure and $Y$ the second. The pair has $f_{X,Y}(x,y)=\\tfrac1{18}e^{-(x+y)/6}$ on $0<x<y$.'],
 ['Find','$f_X$, $f_{Y|X}$, $f_Y$ and $f_{X|Y}$. Then $P(Y>x+6\\mid X=x)$ and $P(X<6\\mid Y=12)$.'],
 ['Method','The factor $\\tfrac1{18}=2\\cdot\\tfrac16\\cdot\\tfrac16$ counts the two orders in which the machines can fail. Find each marginal by integrating across the support, then divide.'],
 ['Solution','$X$ is the minimum of two exponentials of rate $\\tfrac16$, so Chapter 6 gives $f_X(x)=\\tfrac13e^{-x/3}$. The integral over $y>x$ agrees. $$f_X(x)=\\int_{y=x}^{\\infty}\\tfrac1{18}e^{-(x+y)/6}\\,dy=\\tfrac1{18}e^{-x/6}\\cdot6e^{-x/6}=\\tfrac13e^{-x/3},\\quad{x}>0$$ $$f_{Y|X}(y\\mid{x})=\\frac{\\tfrac1{18}e^{-(x+y)/6}}{\\tfrac13e^{-x/3}}=\\tfrac16e^{-(y-x)/6},\\quad{y}>x$$ So $P(Y>x+6\\mid X=x)=e^{-6/6}=e^{-1}\\approx0.3679$ for every $x$. For $Y$, integrate over $0<x<y$. $$f_Y(y)=\\int_{x=0}^{y}\\tfrac1{18}e^{-(x+y)/6}\\,dx=\\tfrac13e^{-y/6}\\big(1-e^{-y/6}\\big),\\quad{y}>0$$ $$f_{X|Y}(x\\mid{y})=\\frac{e^{-x/6}}{6(1-e^{-y/6})},\\quad0<x<y$$ At $y=12$, $P(X<6\\mid Y=12)=\\tfrac{1-e^{-1}}{1-e^{-2}}=\\tfrac1{1+e^{-1}}\\approx0.7311$.'],
 ['Check','The product rule holds: $f_{Y|X}(y\\mid x)f_X(x)=\\tfrac16e^{-(y-x)/6}\\cdot\\tfrac13e^{-x/3}=\\tfrac1{18}e^{-(x+y)/6}$. Given $X=x$, the surviving machine starts again with mean $6$ h, by the memoryless property.']
]},
{t:'box', kind:'err', hd:'Common error', html:'Write $f_{Y|X}$ with the factor $\\tfrac1{18}$, or on $y>0$. Only $y>x$ is possible, and the factor is $\\tfrac16$.'},

{t:'h3', text:'A signal read through noise'},
{t:'p', text:'This example builds a joint density by the product rule. It then reads the joint density in the other direction.'},
{t:'figrow', n:2, items:[
 {svg:()=>figNoise({frame:0}), cap:'Frame 1: the band where $(X,W)$ lives, with the amber slab $X=1$. Below: $f_{W|X}(w\\mid1)=\\tfrac12$ on $(1,3)$.', short:'The reading given the signal.'},
 {svg:()=>figNoise({frame:1}), cap:'Frame 2: the slab $W=1$. Below: $f_{X|W}(x\\mid1)=1$ on $(0,1)$.', short:'The signal given the reading 1.'}
]},
{t:'figrow', n:2, items:[
 {svg:()=>figNoise({frame:2}), cap:'Frame 3: the slab $W=3$. Below: $f_{X|W}(x\\mid3)=\\tfrac12$ on $(1,3)$.', short:'The signal given the reading 3.'},
 {svg:()=>figNoise({frame:3}), cap:'Frame 4: the slab $W=5$. Below: $f_{X|W}(x\\mid5)=1$ on $(3,4)$.', short:'The signal given the reading 5.'}
]},
{t:'ex', hd:'Example 7.13 — a signal read through noise', rows:[
 ['Given','A signal $X$ is uniform on $(0,4)$. An independent noise $N$ is uniform on $(0,2)$. The reading is $W=X+N$.'],
 ['Find','$f_{W|X}$, $f_{X,W}$, $f_W$ and $f_{X|W}$ for each case of $w$.'],
 ['Method','Given $X=x$, the reading is $x$ plus a uniform noise. Build the joint density by the product rule. Then integrate out $x$ and divide.'],
 ['Solution','Given $X=x$, $W$ is uniform on $(x,x+2)$, so $f_{W|X}(w\\mid x)=\\tfrac12$ there. $$f_{X,W}(x,w)=f_{W|X}(w\\mid{x})\\,f_X(x)=\\tfrac12\\cdot\\tfrac14=\\tfrac18,\\quad0<x<4,\\quad{x}<w<x+2$$ For a fixed $w$, $x$ runs from $\\max(0,w-2)$ to $\\min(4,w)$. $$f_W(w)=\\int_{\\max(0,w-2)}^{\\min(4,w)}\\tfrac18\\,dx=\\begin{cases}w/8,&0<w<2\\\\1/4,&2\\le{w}\\le4\\\\(6-w)/8,&4<w<6\\end{cases}$$ The ratio $f_{X|W}=\\tfrac{1/8}{f_W(w)}$ does not depend on $x$. So given $W=w$, $X$ is uniform on $(\\max(0,w-2),\\min(4,w))$. That is $(0,w)$ for $w<2$, $(w-2,w)$ for $2\\le w\\le4$ and $(w-2,4)$ for $w>4$.'],
 ['Check','The area of $f_W$ is $\\tfrac14+\\tfrac12+\\tfrac14=1$. At $w=2$ the first two pieces both give $\\tfrac14$, and at $w=4$ the last two do.']
]},
{t:'box', kind:'err', hd:'Common error', html:'Use $f_{W|X}$ as $f_{X|W}$. Given $W=1$, $X$ has density $1$ on $(0,1)$, not $\\tfrac12$.'},

{t:'h3', text:'Independence and conditional models'},
{t:'p', text:'Chapter 5 called $X$ and $Y$ independent when the joint model is the product of the marginals. Dividing by the marginal of $Y$ turns this into a test on conditional models.'},
{t:'eqbox', cap:'Independence', tex:'\\begin{aligned}X,Y\\ \\text{independent}&\\iff f_{X|Y}(x\\mid y)=f_X(x)\\ \\text{ for every }y\\text{ with }f_Y(y)>0\\\\&\\iff P_{X|Y}(x\\mid y)=P_X(x)\\ \\text{ for every }y\\text{ with }P_Y(y)>0\\end{aligned}'},
{t:'p', text:'If $f_{X,Y}=f_Xf_Y$, dividing by $f_Y(y)$ leaves $f_X(x)$. If $f_{X|Y}=f_X$ for every such $y$, the product rule gives back $f_{X,Y}=f_Xf_Y$. So the two statements say the same thing.'},
{t:'figrow', n:2, items:[
 {svg:()=>figIndep({frame:0}), cap:'Frame 1: the table of Section 7.3. Blue: $P_X(x)$. Green, beside it: $P_{X|Y}(x\\mid1)$.', short:'A marginal PMF beside a conditional PMF.'},
 {svg:()=>figIndep({frame:2}), cap:'Frame 3: green, $P_{X|Y}(x\\mid3)$. The conditional PMF moves with $y$, so $X$ and $Y$ are dependent.', short:'The conditional PMF at y = 3.'}
]},
{t:'p', text:'The table has $P_X=\\big(\\tfrac3{10},\\tfrac25,\\tfrac3{10}\\big)$, but $P_{X|Y}(\\cdot\\mid1)=\\big(\\tfrac57,\\tfrac3{14},\\tfrac1{14}\\big)$. So $X$ and $Y$ are dependent.'},
{t:'p', text:'In the signal model, $X$ given $W=1$ is uniform on $(0,1)$, and given $W=3$ it is uniform on $(1,3)$. The conditional model moves with $w$, so $X$ and $W$ are dependent too.'},
{t:'p', text:'For the model $\\tfrac{xy}4$ on $[0,2]^{2}$, $f_Y(y)=\\tfrac y2$. So $f_{X|Y}(x\\mid y)=\\tfrac{xy/4}{y/2}=\\tfrac x2=f_X(x)$ for every $y$ in $(0,2]$, and the pair is independent.'},
{t:'box', kind:'err', hd:'Common error', html:'Test one value of $y$. The equality must hold for every $y$ with $f_Y(y)>0$.'},

{t:'h3', text:'Conditional models given a value around us'},
{t:'box', kind:'def', hd:'A model for each value', html:'Each case fixes one quantity and gives the density of the other. The joint density is that conditional density times the density of the fixed quantity.'},
...gallery(g74),
{t:'box', kind:'warn', hd:'Read the right direction', html:'The position given the reading is not the reading given the position. Each direction divides by a different marginal.'},

/* ---------------------------------------------------------------- 7.5 */
{t:'h2', num:'7.5', text:'Conditional expected value given a random variable'},

{t:'h3', text:'Conditional mean given a value'},
{t:'p', text:'Given $Y=y$, $X$ has the conditional model $P_{X|Y}(x\\mid y)$ or $f_{X|Y}(x\\mid y)$. Its mean is the conditional expected value of $X$ given $Y=y$.'},
{t:'eqbox', cap:'Conditional expected value given $Y=y$', tex:'\\begin{aligned}E[X\\mid Y=y]&=\\sum_xx\\,P_{X|Y}(x\\mid y)\\quad\\text{or}\\quad\\int_{-\\infty}^{\\infty}x\\,f_{X|Y}(x\\mid y)\\,dx\\\\E[g(X,Y)\\mid Y=y]&=\\int_{-\\infty}^{\\infty}g(x,y)\\,f_{X|Y}(x\\mid y)\\,dx\\end{aligned}'},
{t:'box', kind:'def', hd:'A function of $Y$', html:'Write $g(y)=E[X\\mid Y=y]$. Then $E[X\\mid Y]$ is the random variable $g(Y)$: it takes the value $g(y)$ when $Y=y$.'},
{t:'p', text:'For independent $X$ and $Y$, $f_{X|Y}=f_X$. So $E[X\\mid Y=y]=E[X]$ for every $y$.'},
{t:'fig', svg:()=>narrow(figEvGiven(),56), cap:'Top: $E[X\\mid Y=y]$ for the table of Section 7.3, one value for each $y$. Bottom: $P_Y(y)$, the probability of each value.', short:'Conditional means of the table and their probabilities.'},
{t:'p', text:'For the table, each conditional PMF of Section 7.4 gives one mean.'},
{t:'eq', tex:'\\begin{aligned}E[X\\mid Y=1]&=1\\cdot\\tfrac57+2\\cdot\\tfrac3{14}+3\\cdot\\tfrac1{14}=\\tfrac{19}{14}\\\\E[X\\mid Y=2]&=1\\cdot\\tfrac15+2\\cdot\\tfrac35+3\\cdot\\tfrac15=2\\\\E[X\\mid Y=3]&=1\\cdot\\tfrac1{16}+2\\cdot\\tfrac5{16}+3\\cdot\\tfrac58=\\tfrac{41}{16}\\end{aligned}'},
{t:'p', text:'So $E[X\\mid Y]$ is a random variable with three values. It is $\\tfrac{19}{14}$, $2$ or $\\tfrac{41}{16}$, with probabilities $0.28$, $0.4$ and $0.32$.'},
{t:'box', kind:'err', hd:'Common error', html:'Read $E[X\\mid Y=y]$ as one number. It changes with $y$: here $\\tfrac{19}{14}$, $2$ and $\\tfrac{41}{16}$.'},

{t:'h3', text:'Two conditional-mean curves'},
{t:'p', text:'This example finds the conditional mean and variance as functions of the given value, for the two models of Section 7.4.'},
{t:'figrow', n:2, items:[
 {svg:()=>figCurve({frame:0}), cap:'Frame 1: the machines. Top: $E[Y\\mid X=x]=x+6$, in green. Bottom: $f_X(x)=\\tfrac13e^{-x/3}$.', short:'The conditional-mean curve of the machines.'},
 {svg:()=>figCurve({frame:1}), cap:'Frame 2: the signal model. Top: $E[X\\mid W=w]$, in green, between the dashed ends of the conditional support. Bottom: $f_W(w)$.', short:'The conditional-mean curve of the signal model.'}
]},
{t:'ex', hd:'Example 7.14 — two conditional-mean curves', rows:[
 ['Given','The machines of Example 7.12, with $f_{Y|X}(y\\mid x)=\\tfrac16e^{-(y-x)/6}$ for $y>x$. The signal model of Example 7.13, where $X$ given $W=w$ is uniform on $(\\max(0,w-2),\\min(4,w))$.'],
 ['Find','$E[Y\\mid X=x]$ and $\\operatorname{Var}[Y\\mid X=x]$. Then $E[X\\mid W=w]$ and $\\operatorname{Var}[X\\mid W=w]$ on each piece of $w$.'],
 ['Method','For the machines, substitute $u=y-x$: given $X=x$, $Y=x+U$ with $U$ exponential of mean $6$. For the signal, use the mean $\\tfrac{a+b}2$ and the variance $\\tfrac{(b-a)^{2}}{12}$ of a uniform on $(a,b)$.'],
 ['Solution','The substitution gives the mean of the machines. $$E[Y\\mid{X=x}]=\\int_0^{\\infty}(x+u)\\,\\tfrac16e^{-u/6}\\,du=x+E[U]=x+6$$ A constant shift does not change a variance, so $\\operatorname{Var}[Y\\mid X=x]=\\operatorname{Var}[U]=36$ for every $x$. For the signal, the ends $(a,b)$ are $(0,w)$, $(w-2,w)$ and $(w-2,4)$ on the three pieces. $$E[X\\mid{W=w}]=\\begin{cases}w/2,&0<w<2\\\\w-1,&2\\le{w}\\le4\\\\(w+2)/2,&4<w<6\\end{cases}\\qquad\\operatorname{Var}[X\\mid{W=w}]=\\begin{cases}w^{2}/12,&0<w<2\\\\1/3,&2\\le{w}\\le4\\\\(6-w)^{2}/12,&4<w<6\\end{cases}$$'],
 ['Check','At $w=2$ the first two pieces give $1$ and $\\tfrac13$ from both sides. At $w=4$ the last two give $3$ and $\\tfrac13$. Each conditional mean lies inside its conditional support.']
]},
{t:'box', kind:'err', hd:'Common error', html:'Take a constant variance in the signal model. Near $w=0$, the reading pins $X$ to the short interval $(0,w)$, so the variance shrinks towards $0$.'},

{t:'h3', text:'Iterated expectation'},
{t:'p', text:'The random variable $E[X\\mid Y]$ has its own expected value. Weighting each conditional mean by the probability of its $y$ gives back $E[X]$.'},
{t:'eq', tex:'\\begin{aligned}E\\big[E[X\\mid Y]\\big]&=\\sum_yE[X\\mid Y=y]\\,P_Y(y)=\\sum_y\\sum_xx\\,P_{X|Y}(x\\mid y)\\,P_Y(y)\\\\&=\\sum_xx\\sum_yP_{X,Y}(x,y)=\\sum_xx\\,P_X(x)=E[X]\\end{aligned}'},
{t:'p', text:'The product rule turns $P_{X|Y}(x\\mid y)P_Y(y)$ into $P_{X,Y}(x,y)$. The sum of a row of the joint table over $y$ is the marginal $P_X(x)$.'},
{t:'p', text:'For densities, the same steps use integrals. The order of the two integrals is swapped, which is allowed for the densities of this course.'},
{t:'eqbox', cap:'Iterated expectation', tex:'\\begin{aligned}E\\big[E[X\\mid Y]\\big]&=\\sum_yE[X\\mid Y=y]\\,P_Y(y)=\\int_{-\\infty}^{\\infty}E[X\\mid Y=y]\\,f_Y(y)\\,dy=E[X]\\\\E\\big[E[g(X)\\mid Y]\\big]&=E[g(X)]\\end{aligned}'},
{t:'figrow', n:2, items:[
 {svg:()=>figIter({frame:0}), cap:'Frame 1: the conditional means of the table, with $E[X]=2$ dashed. Bottom: the weights $P_Y(y)$.', short:'Conditional means of the table and their weights.'},
 {svg:()=>figIter({frame:1}), cap:'Frame 2: two cases with means $1$ and $11$ and weights $0.9$ and $0.1$. The weighted mean is $2.0$, and the unweighted one is $6$.', short:'Two cases with unequal weights.'}
]},
{t:'p', text:'For the table, the three means and their weights give $E[X]$.'},
{t:'eq', tex:'\\frac{19}{14}\\cdot\\frac7{25}+2\\cdot\\frac25+\\frac{41}{16}\\cdot\\frac8{25}=\\frac{19}{50}+\\frac{40}{50}+\\frac{41}{50}=2'},
{t:'p', text:'The marginal agrees: $E[X]=1(0.3)+2(0.4)+3(0.3)=2$. The unweighted average of the three means is $\\tfrac13\\big(\\tfrac{19}{14}+2+\\tfrac{41}{16}\\big)\\approx1.973$.'},
{t:'p', text:'The weights matter most when they are unequal. Take $Y\\in\\{1,2\\}$ with $P_Y=(0.9,0.1)$, $E[X\\mid Y=1]=1$ and $E[X\\mid Y=2]=11$. Then $E[X]=0.9(1)+0.1(11)=2.0$, but the unweighted average is $6$.'},
{t:'box', kind:'err', hd:'Common error', html:'Take the unweighted average of the conditional means. For the two cases it gives $6$, not $2.0$.'},

{t:'h3', text:'Iterated expectation with densities'},
{t:'p', text:'This example weights a conditional-mean curve by a density, and checks the result against a marginal.'},
{t:'figrow', n:2, items:[
 {svg:()=>figIterCont({frame:0}), cap:'Frame 1: the machines. Top: $x+6$ and the mean $E[Y]=9$ it averages to, dashed. Bottom: $f_X$.', short:'Iterated expectation for the machines.'},
 {svg:()=>figIterCont({frame:1}), cap:'Frame 2: the signal model. Top: $E[X\\mid W=w]$ and $E[X]=2$, dashed. Bottom: $f_W$.', short:'Iterated expectation for the signal model.'}
]},
{t:'ex', hd:'Example 7.15 — iterated expectation with densities', rows:[
 ['Given','The machines of Example 7.14, with $E[Y\\mid X=x]=x+6$ and $f_X(x)=\\tfrac13e^{-x/3}$. The signal model, with $E[X\\mid W=w]$ in three pieces and $f_W$ from Example 7.13.'],
 ['Find','$E[Y]$ and $E\\big[E[X\\mid W]\\big]$. Check each against a marginal density.'],
 ['Method','Integrate each curve against the density of the given variable: $f_X$ for the machines and $f_W$ for the signal.'],
 ['Solution','The first failure has mean $E[X]=3$ h. $$E[Y]=\\int_0^{\\infty}(x+6)\\,\\tfrac13e^{-x/3}\\,dx=E[X]+6=3+6=9$$ For the signal, take the three pieces of $w$ in turn. $$\\begin{aligned}E\\big[E[X\\mid{W}]\\big]&=\\int_0^2\\frac{w}2\\cdot\\frac{w}8\\,dw+\\int_2^4(w-1)\\,\\frac14\\,dw+\\int_4^6\\frac{w+2}2\\cdot\\frac{6-w}8\\,dw\\\\&=\\frac16+1+\\frac56=2\\end{aligned}$$'],
 ['Check','From Example 7.12, $f_Y(y)=2\\cdot\\tfrac16e^{-y/6}-\\tfrac13e^{-y/3}$. The means of the two exponentials give $E[Y]=2(6)-3=9$. $X$ is uniform on $(0,4)$, so $E[X]=2$ directly.']
]},
{t:'box', kind:'err', hd:'Common error', html:'Weight with the density of the wrong variable. $\\int(x+6)\\,f_Y(x)\\,dx=E[Y]+6=15$, not $9$.'},

{t:'h3', text:'A random rate'},
{t:'p', text:'This example uses iterated expectation with $g(X)=X^{2}$ to find a variance.'},
{t:'fig', svg:()=>narrow(figRate(),56), cap:'Top: $E[X\\mid Y=y]=\\tfrac1y$, in green, with $E[X]$ dashed and the wrong value $1/E[Y]$ dotted in red. Bottom: the uniform density of the rate $Y$.', short:'The conditional mean of a waiting time with a random rate.'},
{t:'ex', hd:'Example 7.16 — a random rate', rows:[
 ['Given','A rate $Y$ is uniform on $(1,3)$ per second. Given $Y=y$, a waiting time $X$ is exponential with rate $y$.'],
 ['Find','$E[X]$, $E[X^{2}]$ and $\\operatorname{Var}[X]$. Compare $E[X]$ with $1/E[Y]$.'],
 ['Method','Chapter 4 gives the moments of an exponential of rate $y$: mean $\\tfrac1y$ and variance $\\tfrac1{y^{2}}$. Weight them with $f_Y=\\tfrac12$ on $(1,3)$, using $\\int dy/y=\\ln y$.'],
 ['Solution','Given $Y=y$, the second moment is the variance plus the squared mean. $$E[X\\mid{Y=y}]=\\frac1y,\\qquad{E[X^{2}\\mid{Y=y}]}=\\frac1{y^{2}}+\\frac1{y^{2}}=\\frac2{y^{2}}$$ $$E[X]=\\int_1^3\\frac1y\\cdot\\frac12\\,dy=\\frac12\\Big[\\ln{y}\\Big]_1^3=\\frac12\\ln3\\approx0.5493$$ $$E[X^{2}]=\\int_1^3\\frac2{y^{2}}\\cdot\\frac12\\,dy=\\Big[-\\frac1y\\Big]_1^3=1-\\frac13=\\frac23$$ So $\\operatorname{Var}[X]=\\tfrac23-\\big(\\tfrac12\\ln3\\big)^{2}\\approx0.3649\\ \\text{s}^{2}$. The mean rate is $E[Y]=2$, so $1/E[Y]=0.5$ s.'],
 ['Check','On $(1,3)$, $\\tfrac1y$ lies between $\\tfrac13$ and $1$, and so does $0.5493$. $E[X]$ is above $0.5$, because $\\tfrac1y$ bends upward and the small rates give the long waits.']
]},
{t:'box', kind:'err', hd:'Common error', html:'Write $E[X]=1/E[Y]=0.5$. The mean of $\\tfrac1Y$ is not $1$ over the mean of $Y$.'},

{t:'h3', text:'Weighted conditional means around us'},
{t:'box', kind:'def', hd:'Weighted back to the whole', html:'Each overall mean is $E[X]=\\sum_yE[X\\mid Y=y]\\,P_Y(y)$: the mean in each case, weighted by how often the case occurs.'},
...gallery(g75),
{t:'box', kind:'warn', hd:'Not an equal-weight average', html:'A rare case with a large mean moves the total only by its weight.'},

/* ---------------------------------------------------------------- 7.6 */
{t:'h2', num:'7.6', text:'Summary'},

{t:'h3', text:'From an event to a weighted mean'},
{t:'p', text:'A problem in this chapter uses its tools in a fixed order. The figure lists them, and the method below states the order.'},
{t:'fig', svg:()=>narrow(figChain(),60), cap:'The moves of the chapter, in the order a problem uses them. Each box names its sections.', short:'From an event to a weighted mean.'},
{t:'ol', items:[
 'Name the event $B$ or the value $Y=y$, and find $P(B)$ or $f_Y(y)$. It must be positive.',
 'Cut the model to $B$, or take the slice at $y$.',
 'Divide by the number from move 1.',
 'Sum or integrate against the result for a conditional mean.'
]},
{t:'box', kind:'warn', hd:'Check', html:'The conditional model adds or integrates to $1$. The conditional mean lies between the lower and upper ends of its support. Means of the cases average back to $E[X]$ only with their weights.'},
{t:'p', text:'For example, take $X$ uniform on $(0,1)$ and $B=\\{X<\\tfrac12\\}$. Then $f_X=1$ is divided by $P(B)=\\tfrac12$, so $f_{X|B}(x)=2$ on $(0,\\tfrac12)$.'},

{t:'h3', text:'Discrete and continuous side by side'},
{t:'p', text:'Each result of the chapter has a discrete form with sums and a continuous form with integrals. The table sets them side by side.'},
{t:'table', cap:'The discrete and continuous forms of the results of Sections 7.1 to 7.5. Every conditioning event or value has positive probability or density.', short:'Discrete and continuous side by side.', head:['Result','Discrete','Continuous'], rows:[
 ['Model given $B$, for $x\\in B$','$P_{X|B}(x)=P_X(x)/P(B)$','$f_{X|B}(x)=f_X(x)/P(B)$'],
 ['Two variables given $B$, on $B$','$P_{X,Y|B}=P_{X,Y}/P(B)$','$f_{X,Y|B}=f_{X,Y}/P(B)$'],
 ['Mean given $B$','$E[X\\mid B]=\\sum_xx\\,P_{X|B}(x)$','$E[X\\mid B]=\\int x\\,f_{X|B}(x)\\,dx$'],
 ['Partition theorem','$P_X(x)=\\sum_iP_{X|B_i}(x)P(B_i)$','$f_X(x)=\\sum_if_{X|B_i}(x)P(B_i)$'],
 ['Model given $Y=y$','$P_{X|Y}(x\\mid y)=P_{X,Y}(x,y)/P_Y(y)$','$f_{X|Y}(x\\mid y)=f_{X,Y}(x,y)/f_Y(y)$'],
 ['Mean given $Y=y$','$E[X\\mid Y=y]=\\sum_xx\\,P_{X|Y}(x\\mid y)$','$E[X\\mid Y=y]=\\int x\\,f_{X|Y}(x\\mid y)\\,dx$'],
 ['Product rule','$P_{X,Y}=P_{X|Y}P_Y$','$f_{X,Y}=f_{X|Y}f_Y=f_{Y|X}f_X$'],
 ['Iterated expectation','$\\sum_yE[X\\mid Y=y]P_Y(y)=E[X]$','$\\int E[X\\mid Y=y]f_Y(y)\\,dy=E[X]$']
]},
{t:'p', text:'Two results have one form for both kinds: $E[X]=\\sum_iE[X\\mid B_i]P(B_i)$ and $\\operatorname{Var}[X\\mid B]=E[X^{2}\\mid B]-(E[X\\mid B])^{2}$.'},
{t:'box', kind:'warn', hd:'Conditions', html:'The events $B_i$ form a partition with every $P(B_i)>0$. $X$ and $Y$ are independent if and only if $f_{X|Y}(x\\mid y)=f_X(x)$ for every $y$ with $f_Y(y)>0$.'},

{t:'h3', text:'Quick check'},
{t:'p', text:'Each question needs no calculation on paper. The answer and its reason follow the question.'},
{t:'q', n:'1', text:'Cut a PMF. $X$ is the score of a fair die. What is $P(X=5\\mid X>4)$?', ans:'$\\tfrac12$. The event $X>4$ keeps $5$ and $6$, and they are equally likely.'},
{t:'q', n:'2', text:'Cut a density. $X$ is uniform on $(0,1)$ and $B=\\{X>0.8\\}$. What is $f_{X|B}(x)$ for $0.8<x<1$?', ans:'$5$. The density $f_X=1$ is divided by $P(B)=0.2$.'},
{t:'q', n:'3', text:'Conditional mean. $X$ is uniform on $(0,6)$. What is $E[X\\mid X>4]$?', ans:'$5$. Given $X>4$, $X$ is uniform on $(4,6)$.'},
{t:'q', n:'4', text:'Conditional variance. $X$ is uniform on $(-2,2)$, so $\\operatorname{Var}[X]=\\tfrac43$. What is $\\operatorname{Var}[X\\mid\\lvert X\\rvert>1]$?', ans:'$\\tfrac73$. The mean stays $0$, and $E[X^{2}\\mid B]=\\int_1^2x^{2}\\,dx=\\tfrac73$, which is larger than $\\tfrac43$.'},
{t:'q', n:'5', text:'Independence. $X$ and $Y$ are independent. What is $f_{X|Y}(x\\mid y)$?', ans:'$f_X(x)$. The joint density $f_Xf_Y$ is divided by $f_Y(y)$.'},
{t:'q', n:'6', text:'Iterated expectation. $Y$ is uniform on $(0,2)$ and $E[X\\mid Y=y]=y$. What is $E[X]$?', ans:'$1$. $E[X]=E\\big[E[X\\mid Y]\\big]=E[Y]=1$.'},

{t:'h3', text:'Summary of results'},
{t:'table', cap:'Summary of Chapter 7: conditional probability models.', short:'Summary of Chapter 7.', head:['Question','Result','Anchor'], rows:[
 ['How is the model of $X$ given an event $B$ found?','Cut the model to $B$ and divide by $P(B)>0$. For an event about $X$ alone, $P_{X|B}(x)=P_X(x)/P(B)$ on $B$ and $0$ elsewhere.','YG 7.1'],
 ['What is the conditional CDF?','$F_{X|B}(x)=P(X\\le x\\mid B)$. For a continuous $X$, $f_{X|B}=dF_{X|B}/dx$.','YG 7.1'],
 ['What is the partition theorem?','For a partition $B_1,\\dots,B_m$ with every $P(B_i)>0$, $P_X(x)=\\sum_iP_{X|B_i}(x)P(B_i)$. The PDF form is the same.','YG 7.1'],
 ['How are the conditional mean and variance found?','$E[X\\mid B]$ sums or integrates $x$ against the conditional model. $\\operatorname{Var}[X\\mid B]=E[X^{2}\\mid B]-(E[X\\mid B])^{2}$, and it can exceed $\\operatorname{Var}[X]$.','YG 7.2'],
 ['What is the mean over a partition?','$E[X]=\\sum_iE[X\\mid B_i]P(B_i)$, with the case probabilities as weights.','YG 7.2'],
 ['What is the joint model given an event $B$?','$f_{X,Y|B}=f_{X,Y}/P(B)$ on $B$ and $0$ elsewhere, and $P_{X,Y|B}$ likewise. $E[g(X,Y)\\mid B]$ integrates $g$ against it.','YG 7.3'],
 ['Do independent $X$ and $Y$ stay independent given an event?','Not always: an event such as $\\{X+Y>2\\}$ can make them dependent. An event about one variable alone keeps them independent.','YG 7.3'],
 ['What is $f_{X|Y}(x\\mid y)$?','The slice of the joint density at $Y=y$ divided by its area: $f_{X,Y}(x,y)/f_Y(y)$, for $f_Y(y)>0$.','YG 7.4'],
 ['How is a joint model built from a conditional one?','$f_{X,Y}(x,y)=f_{Y|X}(y\\mid x)f_X(x)=f_{X|Y}(x\\mid y)f_Y(y)$. Independence holds if and only if $f_{X|Y}=f_X$ for every $y$ with $f_Y(y)>0$.','YG 7.4'],
 ['What is $E[X\\mid Y]$?','$E[X\\mid Y=y]=\\int x\\,f_{X|Y}(x\\mid y)\\,dx$ is a function $g(y)$. $E[X\\mid Y]=g(Y)$ is a random variable.','YG 7.5'],
 ['What is iterated expectation?','$E\\big[E[X\\mid Y]\\big]=E[X]$: the conditional means weighted by $P_Y$ or $f_Y$. Also $E\\big[E[g(X)\\mid Y]\\big]=E[g(X)]$.','YG 7.5']
]},
{t:'box', kind:'ok', hd:'Method', html:'Find the probability of what is known, cut the model to it and divide. Then weight conditional means with the case probabilities, never with equal weights.'},

{t:'h3', text:'Projects to try'},
{t:'p', text:'Three optional projects use the chapter on simulated experiments. Each gives an aim, what it practises, a few steps and what to look for.'},
project('A gap that has already lasted',
  'Simulate exponential gaps and compare the kept draws above a time with the conditional density.',
  ['A conditional model from kept draws.','Why the exponential density only moves.','A conditional mean from samples.'],
  ['Draw $10^{5}$ gaps of mean $8$ ms, each as $-8\\ln(1-U)$ with a fixed seed.',
   'Keep the gaps above $10$ ms.',
   'Compare the fraction of kept gaps above $16$ with $0.4724$, and their mean with $18$.',
   'Subtract $10$ from each kept gap and plot their histogram over $\\tfrac18e^{-u/8}$.'],
  'The histogram follows the original density. About $0.2865$ of the draws are kept.'),
project('Defects from two shifts',
  'Simulate a defect count whose shift is drawn first, and compare it with a binomial.',
  ['The partition theorem for a PMF.','Why a mixture of binomials is not binomial.','The mean and variance of a mixture.'],
  ['For each of $10^{5}$ samples, draw the shift: day with probability $0.6$, night with $0.4$.',
   'Draw four items, each defective with probability $0.1$ by day or $0.3$ by night.',
   'Compare the relative frequencies of $K$ with $P_K$ and with a binomial $(4,\\,0.18)$.',
   'Compare the sample mean with $0.72$ and the sample variance with $0.7056$ and $0.552$.'],
  'The frequencies follow $P_K$, not the binomial. The variance is near $0.7056$, above $0.552$.'),
project('A random rate',
  'Simulate an exponential whose rate is itself random, and compare its mean with iterated expectation.',
  ['A conditional model given a value.','Iterated expectation.','Why $E[X]$ is not $1/E[Y]$.'],
  ['Draw $10^{5}$ rates $Y$ uniform on $(1,3)$.',
   'For each rate, draw $X=-\\ln(1-U)/Y$.',
   'Compare the sample mean of $X$ with $\\tfrac12\\ln3\\approx0.5493$.',
   'Print $1/E[Y]=0.5$ beside it.'],
  'The sample mean is close to $0.5493$, above $0.5$.')

];
})();
