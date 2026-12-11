/* ==========================================================================
   Module 4 — Continuous random variables.

   Textbook Chapter 4, Sections 4.1 to 4.6: the continuous sample space, the
   CDF, the PDF, expected values, the uniform and exponential families with
   the memoryless property, and Gaussian random variables. The order of ideas
   follows the lecture notes, weeks 5 and 6; every story and every number is
   new. Section 4.7 is not taught, so no impulse is drawn here.

   Colour roles as in Module 3: a given value or region takes C.h, a result
   C.out, an error C.err, a generic value C.in, a second variable C.mid.
   ========================================================================== */
(function(){
const P = PLOT, C = P.COL;
const TX = (s, o) => P.texName(s, o);
const { tint, widen, pmf, pdf, cdfc } = PFIG;
const SVG = (W, H, g) => `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" role="img" font-family="Inter,-apple-system,sans-serif">${g.join('')}</svg>`;
const f2 = v => (+v).toFixed(2);
/* two panels side by side, each its own plot */
const pair = (a, b) => `<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;align-items:end">${a}${b}</div>`;
/* the Gaussian (mu, sigma) density */
const gauss = (m, s) => x => Math.exp(-(x-m)*(x-m)/(2*s*s))/Math.sqrt(2*Math.PI*s*s);
/* indicator of an interval, for densities given by cases */
const on = (x, a, b) => x >= a && x <= b;

/* A gallery of four everyday cases closing a section. */
function realGallery(cfg){
  return { id:cfg.id, module:'M4', nav:cfg.nav, title:cfg.title,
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
/* the canvas of a gallery figure */
const GX = o => Object.assign({w:520, h:270}, o);

/* A laboratory scene: the lede says what to move and what to watch. */
function labScene(id, name, eyebrow, objective, keywords, lede, key){
  return { id, module:'M4', nav:`Laboratory {lab} · ${name}`, title:`Laboratory {lab} · ${name}`,
    objective, keywords, slide:true, steps:0, blocks:[
    {t:'eyebrow', text:eyebrow},
    {t:'title', text:`Laboratory {lab} · ${name}`},
    {t:'lede', text:lede},
    {t:'lab', id:key}
  ]};
}
/* A code page: the bank of programs for one section. */
function codeScene(id, name, eyebrow, objective, keywords){
  return { id, module:'M4', nav:`Code · ${name}`, title:`${name} in code`,
    objective, keywords, slide:true, steps:0, budget:'a code page: the program draws its own figure', blocks:[
    {t:'eyebrow', text:eyebrow},
    {t:'title', text:`${name} in code`},
    {t:'raw', html:()=>CODEBANK.page(id)}
  ]};
}

/* ---- shared models of the module -------------------------------------- */
/* F(x) = x^2/9 on [0, 3]: the CDF example of 4.2; its density 2x/9 in 4.3. */
const FQ = x => x < 0 ? 0 : x > 3 ? 1 : x*x/9;
const fQ = x => on(x, 0, 3) ? 2*x/9 : 0;
/* The ramp c(3 - x) on [0, 3] with c = 2/9: the worked example of 4.3 and 4.4. */
const fR = x => on(x, 0, 3) ? 2*(3-x)/9 : 0;
const FR = x => x < 0 ? 0 : x > 3 ? 1 : (6*x - x*x)/9;
/* The larger of two spins: F = y^2, f = 2y on [0, 1]. */
const FM = y => y < 0 ? 0 : y > 1 ? 1 : y*y;
const fM = y => on(y, 0, 1) ? 2*y : 0;
/* The symmetric density 5y^4/2 on [-1, 1]. */
const fS = y => on(y, -1, 1) ? 2.5*Math.pow(y, 4) : 0;
/* A delay uniform on [-2, 6] minutes. */
const fU = x => on(x, -2, 6) ? 1/8 : 0;
/* exponential (lambda) density and CDF */
const fE = l => x => x >= 0 ? l*Math.exp(-l*x) : 0;
const FE = l => x => x >= 0 ? 1 - Math.exp(-l*x) : 0;

/* ---- 4.0 figure ------------------------------------------------------- */
/* A lamp life as an exponential density with mean 1000 h, drawn for the
   dark opening page: the window from 900 h to 1100 h is shaded. */
function figOpen(){
  const W = 640, H = 380, L = 70, R = 610, T = 40, B = 320, xm = 3000, ym = 0.0011;
  const sx = x => L + x*(R-L)/xm, sy = y => B - y*(B-T)/ym, f = fE(0.001);
  const ink = '#E6E2D9', mut = '#B9B3A8', g = [];
  let d = `M${f2(sx(900))},${f2(sy(0))}`;
  for(let i=0;i<=60;i++){ const x = 900 + 200*i/60; d += `L${f2(sx(x))},${f2(sy(f(x)))}`; }
  g.push(`<path d="${d}L${f2(sx(1100))},${f2(sy(0))}Z" ${tint(C.h, 0.34)}/>`);
  let c = ''; for(let i=0;i<=200;i++){ const x = xm*i/200; c += (i ? 'L' : 'M') + f2(sx(x)) + ',' + f2(sy(f(x))); }
  g.push(`<path d="${c}" fill="none" stroke="${C.in}" stroke-width="2.6"/>`);
  g.push(`<line x1="${L}" y1="${B}" x2="${R}" y2="${B}" stroke="${mut}" stroke-width="1.4"/>`);
  g.push(`<line x1="${L}" y1="${B}" x2="${L}" y2="${T-10}" stroke="${mut}" stroke-width="1.4"/>`);
  [0,1000,2000,3000].forEach(x => g.push(TX(String(x), {xMid:sx(x), baseline:B+26, size:15, color:mut, figW:W})));
  g.push(TX('t\\ (\\text{hours})', {xMid:(L+R)/2, baseline:B+54, size:16, color:ink, figW:W}));
  g.push(TX('f_T(t)', {xLeft:L+10, baseline:T, size:16, color:ink, figW:W}));
  g.push(TX('P(900<T\\le1100)\\approx0.0737', {xLeft:sx(1250), baseline:sy(0.00055), size:17, color:C.h, figW:W}));
  return SVG(W, H, g);
}

/* ---- 4.1 figures ------------------------------------------------------ */
/* Three ranges that fill intervals: a waiting time, a voltage, a phase. */
function figIntervals(){
  const W = 640, H = 360, g = [], L = 60, R = 600;
  const row = (y, name, sub, a, b, col, both) => {
    g.push(TX(name, {xLeft:L-20, baseline:y-34, size:17, color:C.ink, figW:W}));
    g.push(TX(sub, {xRight:R+20, baseline:y-34, size:15, color:C.muted, figW:W}));
    g.push(`<line x1="${L-20}" y1="${y}" x2="${R+20}" y2="${y}" stroke="${C.axis}" stroke-width="1.4"/>`);
    g.push(`<line x1="${a}" y1="${y}" x2="${b}" y2="${y}" stroke="${col}" stroke-width="6" stroke-linecap="round"/>`);
    if(!both) g.push(`<circle cx="${a}" cy="${y}" r="7" fill="${col}"/>`);
  };
  row(80, '\\text{a waiting time } T', 'S_T=[0,\\infty)', L+40, R+14, C.in);
  row(200, '\\text{a voltage } V', 'S_V=(-\\infty,\\infty)', L-14, R+14, C.mid, true);
  row(320, '\\text{a phase angle } \\Theta', 'S_\\Theta=[0,2\\pi)', L+40, L+360, C.out);
  g.push(TX('0', {xMid:L+40, baseline:110, size:15, color:C.muted, figW:W}));
  g.push(TX('0', {xMid:L+40, baseline:350, size:15, color:C.muted, figW:W}));
  g.push(TX('2\\pi', {xMid:L+360, baseline:350, size:15, color:C.muted, figW:W}));
  return SVG(W, H, g);
}
/* A dart board cut into n equal sectors; the sector holding the dart's
   point is shaded. Frames n = 4, 8, 16, 32. */
const SECT = [4, 8, 16, 32];
function figSectors(v){
  const f = v && v.frame!=null ? Math.round(v.frame) : 0, n = SECT[f];
  const W = 640, H = 380, cx = 230, cy = 190, r = 150, g = [], th = 0.37*2*Math.PI;
  const k = Math.floor(th/(2*Math.PI)*n);
  const pt = a => [cx + r*Math.sin(a), cy - r*Math.cos(a)];
  const a0 = 2*Math.PI*k/n, a1 = 2*Math.PI*(k+1)/n, [x0,y0] = pt(a0), [x1,y1] = pt(a1);
  g.push(`<path d="M${cx},${cy}L${f2(x0)},${f2(y0)}A${r},${r} 0 0 1 ${f2(x1)},${f2(y1)}Z" ${tint(C.h, 0.34)} stroke="${C.h}" stroke-width="1.8"/>`);
  g.push(`<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${C.axis}" stroke-width="1.8"/>`);
  for(let i=0;i<n;i++){ const [x,y] = pt(2*Math.PI*i/n);
    g.push(`<line x1="${cx}" y1="${cy}" x2="${f2(x)}" y2="${f2(y)}" stroke="${C.rule}" stroke-width="1.1"/>`); }
  const [px,py] = pt(th); const qx = cx + 0.78*(px-cx), qy = cy + 0.78*(py-cy);
  g.push(`<circle cx="${f2(qx)}" cy="${f2(qy)}" r="6" fill="${C.out}"/>`);
  g.push(TX(`n=${n}`, {xLeft:430, baseline:150, size:22, color:C.ink, figW:W}));
  g.push(TX(`P(\\text{sector})=\\tfrac1{${n}}`, {xLeft:430, baseline:200, size:20, color:C.h, figW:W}));
  g.push(TX(`P(X=x)\\le\\tfrac1{${n}}`, {xLeft:430, baseline:248, size:20, color:C.out, figW:W}));
  return SVG(W, H, g);
}
/* Ten minutes from 7:55 to 8:05 as a bar, with the windows of half width
   1, 0.5 and 0.01 minutes around 8:00 nested inside. */
function figWindow(){
  const W = 640, H = 300, L = 60, R = 580, y = 150, g = [];
  const sx = t => L + (t+5)*(R-L)/10;
  g.push(`<rect x="${L}" y="${y-22}" width="${R-L}" height="44" fill="${C.plate}" stroke="${C.ruleStrong}" stroke-width="1.2"/>`);
  g.push(`<rect x="${f2(sx(-1))}" y="${y-22}" width="${f2(sx(1)-sx(-1))}" height="44" ${tint(C.in, 0.30)} stroke="${C.in}" stroke-width="1.6"/>`);
  g.push(`<rect x="${f2(sx(-0.5))}" y="${y-22}" width="${f2(sx(0.5)-sx(-0.5))}" height="44" ${tint(C.h, 0.34)} stroke="${C.h}" stroke-width="1.6"/>`);
  g.push(`<line x1="${f2(sx(0))}" y1="${y-34}" x2="${f2(sx(0))}" y2="${y+34}" stroke="${C.out}" stroke-width="2.4"/>`);
  [[-5,'7{:}55'],[0,'8{:}00'],[5,'8{:}05']].forEach(([t,s])=> g.push(TX(s, {xMid:sx(t), baseline:y+62, size:16, color:C.muted, figW:W})));
  g.push(TX('\\pm1\\text{ min}: 0.2', {xMid:sx(-2.9), baseline:y-44, size:17, color:C.in, figW:W}));
  g.push(TX('\\pm0.5\\text{ min}: 0.1', {xMid:sx(2.9), baseline:y-44, size:17, color:C.h, figW:W}));
  g.push(TX('\\text{exactly 8:00}: 0', {xMid:sx(0), baseline:y+100, size:17, color:C.out, figW:W}));
  return SVG(W, H, g);
}

/* ---- 4.2 figures ------------------------------------------------------ */
const figCdfDart = o => cdfc(Object.assign({F:x=> x<0 ? 0 : x>1 ? 1 : x, brk:[0,1], xr:[-0.4,1.4], xticks:[0,0.25,0.5,0.75,1]}, o||{}));
/* The unit square of two spins; the square [0, y]^2 holds both spins at
   most y. The squares for y = 1/2 and y = 3/4 are nested. */
function figMaxSquare(){
  const W = 640, H = 424, L = 150, T = 30, s = 320, g = [];
  g.push(`<rect x="${L}" y="${T}" width="${s}" height="${s}" fill="${C.plate}" stroke="${C.axis}" stroke-width="1.8"/>`);
  g.push(`<rect x="${L}" y="${T+s-0.75*s}" width="${0.75*s}" height="${0.75*s}" ${tint(C.out, 0.30)} stroke="${C.out}" stroke-width="1.6"/>`);
  g.push(`<rect x="${L}" y="${T+s-0.5*s}" width="${0.5*s}" height="${0.5*s}" ${tint(C.h, 0.34)} stroke="${C.h}" stroke-width="1.6"/>`);
  [[0,'0'],[0.5,'\\tfrac12'],[0.75,'\\tfrac34'],[1,'1']].forEach(([v,t])=>{
    g.push(TX(t, {xMid:L+v*s, baseline:T+s+28, size:16, color:C.muted, figW:W}));
    if(v) g.push(TX(t, {xRight:L-10, baseline:T+s-v*s+6, size:16, color:C.muted, figW:W}));
  });
  g.push(TX('\\text{first spin}', {xMid:L+s/2, baseline:T+s+60, size:16, color:C.ink, figW:W}));
  g.push(`<g transform="translate(${L-56} ${T+s/2}) rotate(-90)">${TX('\\text{second spin}', {xMid:0, baseline:6, size:16, color:C.ink, figW:W})}</g>`);
  g.push(TX('Y\\le\\tfrac12', {xMid:L+0.25*s, baseline:T+s-0.25*s+6, size:18, color:C.ink, figW:W}));
  g.push(TX('F_Y(y)=y^{2}', {xLeft:L+s+18, baseline:T+60, size:18, color:C.out, figW:W}));
  return SVG(W, H, g);
}
const figCdfQ = o => cdfc(Object.assign({F:FQ, brk:[0,3], xr:[-1,4], xticks:[-1,0,1,2,3,4], yticks:[0,1/9,0.5,1],
  axes:{ytickfmt:v=> v===0 ? '0' : Math.abs(v-1/9)<1e-9 ? '1/9' : v===0.5 ? '1/2' : '1'}}, o||{}));

/* ---- 4.3 figures ------------------------------------------------------ */
/* The CDF x^2/9 with its slope at x = 1.5, above its density 2x/9. */
function figSlope(){
  const top = figCdfQ({w:300, h:300, marks:[{x:1.5, key:'h'}], extra:a=>{
    a.poly([[0.5,0.25-1/3],[2.5,0.25+1/3]], {color:C.h, dash:'6 4', width:1.6}); }});
  const bot = pdf({w:300, h:300, f:fQ, brk:[0,3], xr:[-1,4], yr:[0,0.8], xticks:[0,1,1.5,2,3], yticks:[0,1/3,2/3],
    axes:{ytickfmt:v=> v===0 ? '0' : Math.abs(v-1/3)<1e-9 ? '1/3' : '2/3'}, shade:[{a:1.5, b:1.6, key:'h'}]});
  return pair(top, bot);
}
/* The three areas of the notes for f = 2x/9: P(1 < X <= 2), F(2), F(1). */
function figAreas(v){
  const f = v && v.frame!=null ? Math.round(v.frame) : 0;
  const sh = [[{a:1, b:2, key:'out'}], [{a:0, b:2, key:'h'}], [{a:0, b:1, key:'mid'}]][f];
  return pdf({f:fQ, brk:[0,3], xr:[-1,4], yr:[0,0.8], xticks:[0,1,2,3], yticks:[0,1/3,2/3],
    axes:{ytickfmt:v=> v===0 ? '0' : Math.abs(v-1/3)<1e-9 ? '1/3' : '2/3'}, shade:sh});
}
const figRamp = o => pdf(Object.assign({f:fR, brk:[0,3], xr:[-1,4], yr:[0,0.85], xticks:[0,1,2,3], yticks:[0,2/9,4/9,2/3],
  axes:{ytickfmt:v=> v===0 ? '0' : Math.abs(v-2/9)<1e-9 ? '2/9' : Math.abs(v-4/9)<1e-9 ? '4/9' : '2/3'}}, o||{}));
const figMaxPdf = () => pdf({f:fM, brk:[0,1], xr:[-0.3,1.3], yr:[0,2.4], xticks:[0,0.5,1], yticks:[0,1,2],
  shade:[{a:0.5, b:1, key:'out'}], extra:a=>{
    a.poly([[0,1],[1,1]], {color:C.mid, dash:'6 4', width:1.6});
    a.note(0.08, 1.12, '\\text{one spin}', {tex:true, color:C.mid, fs:15});
    a.note(0.72, 0.6, '\\tfrac34', {tex:true, anchor:'middle', color:C.out, fs:18}); }});
/* Four events between 1/4 and 3/4: a uniform density against a PMF with
   masses 0.2, 0.5, 0.3 at 1/4, 1/2, 3/4. */
const figEnds = () => pair(
  pdf({w:300, h:320, f:x=> on(x,0,1) ? 1 : 0, brk:[0,1], xr:[-0.2,1.2], yr:[0,1.4], xticks:[0,0.25,0.75,1], yticks:[0,1],
    shade:[{a:0.25, b:0.75, key:'out'}]}),
  pmf({w:300, h:320, xs:[0.25,0.5,0.75], ps:[0.2,0.5,0.3], labs:true, key:x=> x===0.25 ? 'h' : x===0.75 ? 'mid' : 'out',
    xr:[-0.2,1.2], xticks:[0,0.25,0.5,0.75,1], yr:[0,0.68], yticks:[0,0.25,0.5]}));

/* ---- 4.4 figures ------------------------------------------------------ */
/* The ramp balanced at its mean, with the staircase of width 0.5 that the
   sum approximates. */
function figBalance(){
  return figRamp({xticks:[0,2,3], extra:a=>{
    for(let k=0;k<6;k++){ const x = 0.5*k, y = fR(x);
      a.raw(`<rect x="${f2(a.sx(x))}" y="${f2(a.sy(y))}" width="${f2(a.sx(x+0.5)-a.sx(x))}" height="${f2(a.sy(0)-a.sy(y))}" ${tint(C.mid, 0.16)} stroke="${C.mid}" stroke-width="1"/>`); }
    const X = a.sx(1), Y = a.sy(0);
    a.raw(`<path d="M${f2(X)},${f2(Y)} l-14,24 h28 Z" fill="${C.out}"/>`);
    a.note(1.25, 0.08, 'E[X]=1', {tex:true, color:C.out, fs:16}); }});
}
/* The tail X > 2 of the ramp: the indicator W = 1 there. */
const figTail = () => figRamp({shade:[{a:2, b:3, key:'h'}], extra:a=>{
  a.note(2.5, 0.25, 'P(X>2)=\\tfrac19', {tex:true, anchor:'middle', color:C.h, fs:16}); }});
/* The integrand x^2 f(x) of the ramp, whose area is E[X^2] = 3/2. */
const figSecond = () => pdf({f:x=> x*x*fR(x), brk:[0,3], xr:[-0.5,3.5], yr:[0,1], xticks:[0,1,2,3], yticks:[0,0.25,0.5,0.75],
  ylabel:'x^{2}f_X(x)', shade:[{a:0, b:3, key:'out'}], extra:a=>{
    a.note(1.9, 0.18, 'E[X^{2}]=\\tfrac32', {tex:true, anchor:'middle', color:C.ink, fs:17}); }});
const figSym = () => pdf({f:fS, brk:[-1,1], xr:[-1.5,1.5], yr:[0,2.9], xticks:[-1,-0.5,0,0.5,1], yticks:[0,1,2,2.5],
  ylabel:'f_Y(y)', xlabel:'y', extra:a=>{
    a.vline(0, {color:C.out, dash:'6 4', width:1.6}); a.note(0.06, 2.65, 'E[Y]=0', {tex:true, color:C.out, fs:16});
    a.raw(`<line x1="${f2(a.sx(-0.8452))}" y1="${f2(a.sy(1.4))}" x2="${f2(a.sx(0.8452))}" y2="${f2(a.sy(1.4))}" stroke="${C.h}" stroke-width="3"/>`);
    a.note(0, 1.52, '\\pm\\sigma_Y', {tex:true, anchor:'middle', color:C.h, fs:15}); }});

/* ---- 4.5 figures ------------------------------------------------------ */
const figUnif = () => pdf({f:fU, brk:[-2,6], xr:[-4,8], yr:[0,0.18], xticks:[-2,0,2,4,6], yticks:[0],
  xlabel:'x\\ (\\text{min})', shade:[{a:4, b:6, key:'out'}], extra:a=>{
    a.poly([[-4,0.125],[-2,0.125]], {color:C.muted, dash:'4 4', width:1.2});
    a.note(-3, 0.134, '\\tfrac18', {tex:true, anchor:'middle', color:C.muted, fs:16});
    a.vline(2, {color:C.h, dash:'6 4', width:1.6}); a.note(2.15, 0.16, 'E[X]=2', {tex:true, color:C.h, fs:15});
    a.note(5, 0.06, '\\tfrac14', {tex:true, anchor:'middle', color:C.out, fs:17}); }});
function figExp(){
  const a = P.Axes({w:560, h:320, xr:[0,6], yr:[0,2.2], xlabel:'x', ylabel:'f_X(x)', xticksOverride:[0,1,2,3,4,5,6],
    yticksOverride:[0,0.5,1,2], zeroAxes:false, pad:{l:62, r:20, t:20, b:44}});
  [[0.5,'mid'],[1,'in'],[2,'h']].forEach(([l,k])=> a.curve(fE(l), {color:C[k]}));
  a.note(0.32, 1.85, '\\lambda=2', {tex:true, color:C.h, fs:15});
  a.note(1.05, 0.62, '\\lambda=1', {tex:true, color:C.in, fs:15});
  a.note(3.2, 0.33, '\\lambda=0.5', {tex:true, color:C.mid, fs:15});
  return a.svg();
}
const figGaps = () => pdf({f:fE(0.2), brk:[0], xr:[-1,16], yr:[0,0.25], xticks:[0,3,5,10,15], yticks:[0,0.1,0.2],
  xlabel:'t\\ (\\text{min})', ylabel:'f_T(t)', shade:[{a:0, b:3, key:'out'}], extra:a=>{
    a.note(1.5, 0.05, '0.4512', {tex:true, anchor:'middle', color:C.ink, fs:15}); }});
/* The exponential life with mean 4 years: the part beyond 3 years, and
   inside it the part beyond 5 years. */
const figMemory = () => pdf({f:fE(0.25), brk:[0], xr:[-0.5,12], yr:[0,0.3], xticks:[0,2,3,5,10], yticks:[0,0.1,0.2],
  xlabel:'t\\ (\\text{years})', ylabel:'f_T(t)', shade:[{a:3, b:12, key:'h'}, {a:5, b:12, key:'out'}], extra:a=>{
    a.note(3.9, 0.17, 'T>3', {tex:true, anchor:'middle', color:C.h, fs:15});
    a.note(7.6, 0.075, 'T>5', {tex:true, anchor:'middle', color:C.out, fs:15}); }});

/* ---- 4.6 figures ------------------------------------------------------ */
function figBells(){
  const a = P.Axes({w:560, h:320, xr:[-6,8], yr:[0,0.9], xlabel:'x', ylabel:'f_X(x)', xticksOverride:[-6,-3,0,3,6],
    yticksOverride:[0,0.4,0.8], zeroAxes:false, pad:{l:62, r:20, t:20, b:44}});
  [[0,0.5,'h'],[0,1,'in'],[0,2,'mid'],[3,1,'out']].forEach(([m,s,k])=> a.curve(gauss(m,s), {color:C[k]}));
  a.note(0.55, 0.78, '\\sigma=0.5', {tex:true, color:C.h, fs:15});
  a.note(-2.2, 0.3, '\\sigma=1', {tex:true, anchor:'end', color:C.in, fs:15});
  a.note(-3.6, 0.1, '\\sigma=2', {tex:true, anchor:'end', color:C.mid, fs:15});
  a.note(4.3, 0.33, '\\mu=3,\\ \\sigma=1', {tex:true, color:C.out, fs:15});
  return a.svg();
}
const figLin = () => pair(
  pdf({w:300, h:320, f:gauss(10,2), xr:[2,18], yr:[0,0.24], xticks:[6,10,14], yticks:[0,0.1,0.2]}),
  pdf({w:300, h:320, f:gauss(26,6), key:'mid', xlabel:'y', ylabel:'f_Y(y)', xr:[2,50], xticks:[14,26,38], yticks:[0,0.1,0.2], yr:[0,0.24]}));
/* The standard normal with Phi(z) shaded, and the symmetric tails. */
const figPhi = v => {
  const f = v && v.frame!=null ? Math.round(v.frame) : 0, z = 1.25;
  const sh = f===0 ? [{a:-4, b:z, key:'in'}] : [{a:-4, b:-z, key:'h'}, {a:z, b:4, key:'out'}];
  return pdf({f:gauss(0,1), xr:[-4,4], yr:[0,0.48], xticks:[-1.25,0,1.25], yticks:[0,0.2,0.4], xlabel:'z', ylabel:'f_Z(z)', shade:sh,
    extra:a=>{ if(f===0) a.note(-2.7, 0.3, '\\Phi(1.25)\\approx0.8944', {tex:true, anchor:'middle', color:C.ink, fs:15});
      else { a.note(-2.4, 0.07, '\\Phi(-1.25)', {tex:true, anchor:'middle', color:C.h, fs:15});
             a.note(2.4, 0.07, 'Q(1.25)', {tex:true, anchor:'middle', color:C.out, fs:15}); } }});
};
const figResistor = () => pdf({f:gauss(100,2), xr:[93,107], yr:[0,0.24], xticks:[94,97,100,103,106], yticks:[0,0.1,0.2],
  xlabel:'r\\ (\\Omega)', ylabel:'f_R(r)', shade:[{a:97, b:103, key:'out'}], extra:a=>{
    a.note(100, 0.06, '0.8664', {tex:true, anchor:'middle', color:C.ink, fs:16}); }});
function figSigma(){
  return pdf({f:gauss(0,1), xr:[-4,4], yr:[0,0.5], xticks:[-3,-2,-1,0,1,2,3], yticks:[0,0.2,0.4], xlabel:'(x-\\mu)/\\sigma', ylabel:'',
    shade:[{a:-3, b:3, key:'mid'}, {a:-2, b:2, key:'h'}, {a:-1, b:1, key:'out'}], extra:a=>{
      a.note(0, 0.43, '0.6827', {tex:true, anchor:'middle', color:C.out, fs:15});
      a.note(-1.5, 0.2, '0.9545', {tex:true, anchor:'middle', color:C.h, fs:14});
      a.note(-2.5, 0.06, '0.9973', {tex:true, anchor:'middle', color:C.mid, fs:14}); }});
}
/* Noise added to the symbol +1 V: the received value is Gaussian (1, 0.5),
   and an error happens when it falls below 0. */
const figNoise = () => pdf({f:gauss(1,0.5), xr:[-1.5,3], yr:[0,0.95], xticks:[-1,0,1,2,3], yticks:[0,0.4,0.8],
  xlabel:'y\\ (\\text{V})', ylabel:'f_Y(y)', shade:[{a:-1.5, b:0, key:'err'}], extra:a=>{
    a.vline(0, {color:C.err, dash:'6 4', width:1.6});
    a.note(-0.75, 0.2, 'Q(2)\\approx0.02275', {tex:true, anchor:'middle', color:C.err, fs:15}); }});

/* ---- galleries ------------------------------------------------------------ */
/* A strip showing the range of a quantity on its own axis, with units. */
function rangeStrip(o){
  const a = P.Axes(GX({xr:o.xr, yr:[0,1], xlabel:o.xlabel, ylabel:'', xticksOverride:o.xticks, yticksOverride:[],
    grid:false, zeroAxes:false, pad:{l:30, r:20, t:20, b:44}}));
  a.raw(`<line x1="${f2(a.sx(o.a))}" y1="${f2(a.sy(0.45))}" x2="${f2(a.sx(o.b))}" y2="${f2(a.sy(0.45))}" stroke="${C[o.key||'in']}" stroke-width="8" stroke-linecap="round"/>`);
  if(o.closed) a.raw(`<circle cx="${f2(a.sx(o.a))}" cy="${f2(a.sy(0.45))}" r="8" fill="${C[o.key||'in']}"/>`);
  a.note((o.a+o.b)/2, 0.68, o.tex, {tex:true, anchor:'middle', color:C.ink, fs:17});
  return a.svg();
}
const g41 = [
  [()=>rangeStrip({xr:[-1,11], xticks:[0,5,10], a:0, b:10, closed:true, xlabel:'t\\ (\\text{min})', tex:'S_T=[0,10]'}),
   'A bus that comes at some moment of a ten-minute window: every time in the window is possible.'],
  [()=>rangeStrip({xr:[-3,3], xticks:[-2,-1,0,1,2], a:-3, b:3, key:'mid', xlabel:'v\\ (\\text{V})', tex:'S_V=(-\\infty,\\infty)'}),
   'The noise voltage on a wire at one instant can be any real number, small values being more common.'],
  [()=>rangeStrip({xr:[-0.6,7], xticks:[0,3.14,6.28], a:0, b:6.2832, closed:true, key:'out', xlabel:'\\theta\\ (\\text{rad})', tex:'S_\\Theta=[0,2\\pi)'}),
   'The phase of a received radio wave, an angle in $[0,2\\pi)$ radians.'],
  [()=>rangeStrip({xr:[-2,30], xticks:[0,10,20], a:0, b:30, closed:true, key:'h', xlabel:'d\\ (\\text{mm})', tex:'S_D=[0,\\infty)'}),
   'The rain that falls in a day, a depth in millimetres. No single depth has positive probability.']
];
const g42 = [
  [()=>cdfc(GX({F:FE(0.002), brk:[0], xr:[-100,2000], xticks:[0,500,1000,1500], xlabel:'t\\ (\\text{h})', marks:[{x:500, key:'out'}]})),
   'A battery with mean life $500$ h: $F_T(t)=1-e^{-t/500}$, so $P(T\\le500)=1-e^{-1}\\approx0.6321$.'],
  [()=>cdfc(GX({F:t=> t<2 ? 0 : t>6 ? 1 : (t-2)/4, brk:[2,6], xr:[0,8], xticks:[0,2,3,4,6,8], xlabel:'t\\ (\\text{s})', marks:[{x:3, key:'out'}]})),
   'A download that takes between $2$ and $6$ s, every time equally likely: $F_T(3)=1/4$.'],
  [()=>cdfc(GX({F:FM, brk:[0,1], xr:[-0.2,1.2], xticks:[0,0.5,0.8,1], xlabel:'y', marks:[{x:0.8, key:'out'}]})),
   'The larger of two spins of a dart: $F_Y(y)=y^{2}$, so $P(Y\\le0.8)=0.64$.'],
  [()=>cdfc(GX({F:r=> r<0 ? 0 : r>20 ? 1 : r*r/400, brk:[0,20], xr:[-2,24], xticks:[0,10,20], xlabel:'r\\ (\\text{cm})', marks:[{x:10, key:'out'}]})),
   'The distance of a dart from the centre of a board of radius $20$ cm: $F_R(r)=r^{2}/400$, so $F_R(10)=1/4$.']
];
const tri = x => on(x,20,30) ? (x-20)/100 : on(x,30,40) ? (40-x)/100 : 0;
const g43 = [
  [()=>pdf(GX({f:r=> on(r,0,20) ? r/200 : 0, brk:[0,20], xr:[-2,24], yr:[0,0.13], xticks:[0,10,20], yticks:[0,0.05,0.1], xlabel:'r\\ (\\text{cm})', ylabel:'f_R(r)', shade:[{a:10, b:20}]})),
   'The dart distance has density $f_R(r)=r/200$ on $[0,20]$ cm. The outer half of the radius holds area $3/4$.'],
  [()=>pdf(GX({f:tri, brk:[20,30,40], xr:[15,45], yr:[0,0.13], xticks:[20,30,40], yticks:[0,0.05,0.1], xlabel:'t\\ (\\text{min})', ylabel:'f_T(t)', shade:[{a:20, b:25}]})),
   'A commute of $20$ to $40$ min with a triangular density peaking at $30$: $P(T\\le25)=1/8$.'],
  [()=>pdf(GX({f:v=> on(v,-1,1) ? 0.75*(1-v*v) : 0, brk:[-1,1], xr:[-1.5,1.5], yr:[0,0.95], xticks:[-1,0,1], yticks:[0,0.5,0.75], xlabel:'v\\ (\\text{V})', ylabel:'f_V(v)', key:'mid'})),
   'A clipped voltage with density $\\tfrac34(1-v^{2})$ on $[-1,1]$ V. The area under it is $1$.'],
  [()=>pdf(GX({f:fE(0.001), brk:[0], xr:[-100,4000], yr:[0,0.0012], xticks:[0,1000,2000,3000], yticks:[0,0.0005,0.001], axes:{ytickfmt:v=> v===0 ? '0' : v<0.00075 ? '0.0005' : '0.001'}, xlabel:'t\\ (\\text{h})', ylabel:'f_T(t)', key:'h'})),
   'A lamp life with density $0.001e^{-0.001t}$ per hour. The density is never above $0.001$, yet the area is $1$.']
];
const g44 = [
  [()=>pdf(GX({f:r=> on(r,0,20) ? r/200 : 0, brk:[0,20], xr:[-2,24], yr:[0,0.13], xticks:[0,10,13.33,20], yticks:[0,0.05,0.1], xlabel:'r\\ (\\text{cm})', ylabel:'f_R(r)',
     extra:a=>{ a.vline(40/3, {color:C.out, dash:'6 4', width:1.6}); }})),
   'The dart distance balances at $E[R]=\\int_0^{20}r^{2}/200\\,dr=40/3\\approx13.33$ cm.'],
  [()=>pdf(GX({f:tri, brk:[20,30,40], xr:[15,45], yr:[0,0.13], xticks:[20,30,40], yticks:[0,0.05,0.1], xlabel:'t\\ (\\text{min})', ylabel:'f_T(t)',
     extra:a=>{ a.vline(30, {color:C.out, dash:'6 4', width:1.6}); }})),
   'A symmetric commute density balances at its centre: $E[T]=30$ min.'],
  [()=>pdf(GX({f:fE(0.001), brk:[0], xr:[-100,4000], yr:[0,0.0012], xticks:[0,1000,2000,3000], yticks:[0,0.0005,0.001], axes:{ytickfmt:v=> v===0 ? '0' : v<0.00075 ? '0.0005' : '0.001'}, xlabel:'t\\ (\\text{h})', ylabel:'f_T(t)', key:'h',
     extra:a=>{ a.vline(1000, {color:C.out, dash:'6 4', width:1.6}); }})),
   'The lamp life balances at $E[T]=1000$ h, far to the right of the peak of the density at $0$.'],
  [()=>pdf(GX({f:x=> on(x,0,2*Math.PI) ? 1/(2*Math.PI) : 0, brk:[0,2*Math.PI], xr:[-1,7.3], yr:[0,0.22], xticks:[0,3.14,6.28], yticks:[0,0.159], xlabel:'\\theta\\ (\\text{rad})', ylabel:'f_\\Theta(\\theta)', key:'mid',
     extra:a=>{ a.vline(Math.PI, {color:C.out, dash:'6 4', width:1.6}); }})),
   'A uniform phase balances at $\\pi$ rad, and its second moment is $E[\\Theta^{2}]=4\\pi^{2}/3$.']
];
const g45 = [
  [()=>pdf(GX({f:x=> on(x,0,2*Math.PI) ? 1/(2*Math.PI) : 0, brk:[0,2*Math.PI], xr:[-1,7.3], yr:[0,0.22], xticks:[0,3.14,6.28], yticks:[0,0.159], xlabel:'\\theta\\ (\\text{rad})', ylabel:'f_\\Theta(\\theta)'})),
   'A received phase, uniform $(0,2\\pi)$: $f_\\Theta=1/(2\\pi)$ and $\\operatorname{Var}[\\Theta]=\\pi^{2}/3$.'],
  [()=>pdf(GX({f:fE(0.5), brk:[0], xr:[-0.5,8], yr:[0,0.6], xticks:[0,2,4,6,8], yticks:[0,0.25,0.5], xlabel:'t\\ (\\text{min})', ylabel:'f_T(t)', key:'h', shade:[{a:4, b:8}]})),
   'Gaps between calls to a desk, exponential with mean $2$ min: a gap above $4$ min has probability $e^{-2}\\approx0.1353$.'],
  [()=>pdf(GX({f:x=> on(x,-0.5,0.5) ? 1 : 0, brk:[-0.5,0.5], xr:[-1,1], yr:[0,1.35], xticks:[-0.5,0,0.5], yticks:[0,1], xlabel:'e\\ (\\text{mm})', ylabel:'f_E(e)', key:'mid'})),
   'The error of a length rounded to the nearest millimetre, uniform $(-0.5,0.5)$: $\\operatorname{Var}[E]=1/12$ mm$^{2}$.'],
  [()=>pdf(GX({f:fE(0.001), brk:[0], xr:[-100,4000], yr:[0,0.0012], xticks:[0,1000,2000,3000], yticks:[0,0.0005,0.001], axes:{ytickfmt:v=> v===0 ? '0' : v<0.00075 ? '0.0005' : '0.001'}, xlabel:'t\\ (\\text{h})', ylabel:'f_T(t)', shade:[{a:2000, b:4000}]})),
   'A lamp life, exponential with mean $1000$ h: it outlasts $2000$ h with probability $e^{-2}\\approx0.1353$.']
];
const g46 = [
  [()=>pdf(GX({f:gauss(0,2), xr:[-8,8], yr:[0,0.24], xticks:[-4,0,4], yticks:[0,0.1,0.2], xlabel:'n\\ (\\text{mV})', ylabel:'f_N(n)', shade:[{a:-8, b:-4, key:'err'}, {a:4, b:8, key:'err'}]})),
   'Thermal noise, Gaussian with mean $0$ and $\\sigma=2$ mV: $P(|N|>4)=2Q(2)\\approx0.0455$, with $Q(z)=P(Z>z)$.'],
  [()=>pdf(GX({f:gauss(1000,10), xr:[960,1040], yr:[0,0.048], xticks:[980,1000,1020], yticks:[0,0.02,0.04], xlabel:'r\\ (\\Omega)', ylabel:'f_R(r)', shade:[{a:980, b:1020}]})),
   'Resistors of $1000\\,\\Omega$ with $\\sigma=10\\,\\Omega$: within $\\pm20\\,\\Omega$ with probability $2\\Phi(2)-1\\approx0.9545$.'],
  [()=>pdf(GX({f:gauss(65,10), xr:[25,105], yr:[0,0.048], xticks:[45,65,80,95], yticks:[0,0.02,0.04], xlabel:'\\text{score}', ylabel:'f_X(x)', key:'mid', shade:[{a:80, b:105, key:'h'}]})),
   'Test scores, Gaussian with mean $65$ and $\\sigma=10$: a score above $80$ has probability $Q(1.5)\\approx0.0668$.'],
  [()=>pdf(GX({f:gauss(0,0.3), xr:[-1.2,1.2], yr:[0,1.6], xticks:[-0.6,0,0.6], yticks:[0,0.5,1,1.5], xlabel:'e\\ (^{\\circ}\\text{C})', ylabel:'f_E(e)', key:'h'})),
   'A sensor offset, Gaussian with $\\sigma=0.3\\,{}^{\\circ}$C. The peak density $1/(0.3\\sqrt{2\\pi})\\approx1.330$ exceeds $1$.']
];

/* ---- 4.7 figure ----------------------------------------------------------- */
function figChain(){
  const it = [], bw = 290, bh = 46, x = 30, gap = 58, y0 = 14;
  const steps = [['Say what X measures, its range','4.1'],['Find or check the CDF F_X','4.2'],['Differentiate to the PDF f_X','4.3'],
                 ['Probability = area under f_X','4.3'],['E[X], E[g(X)], Var[X] by integrals','4.4'],['Name a family if one fits','4.5, 4.6']];
  steps.forEach(([nm,sec],i)=>{
    const y = y0 + i*gap;
    it.push({t:'box',x,y,w:bw,h:bh,label:'',color:i===3?C.out:null});
    it.push({t:'text',x:x+bw/2,y:y+bh/2+6,label:nm,fs:16,color:C.ink});
    it.push({t:'text',x:x+bw+24,y:y+bh/2+6,label:'Section '+sec,fs:14,anchor:'start'});
    if(i<steps.length-1) it.push({t:'arrow',x1:x+bw/2,y1:y+bh,x2:x+bw/2,y2:y+gap});
  });
  return widen(P.blocks({w:480,h:y0+(steps.length-1)*gap+bh+12,items:it}), 1.35);
}

const E41 = 'Module 4 · Continuous sample space', E42 = 'Module 4 · The cumulative distribution function',
      E43 = 'Module 4 · The probability density function', E44 = 'Module 4 · Expected values',
      E45 = 'Module 4 · Families of continuous random variables', E46 = 'Module 4 · Gaussian random variables',
      EW = 'Module 4 · Worked example';

/* A teaching slide: the figure on the left, the cards on the right. */
const slide = (id, nav, eyebrow, objective, keywords, fig, cards, extra) => Object.assign({ id, module:'M4', nav, title:nav,
  objective, keywords, slide:true, steps:2, blocks:[
  {t:'eyebrow', text:eyebrow},
  {t:'title', text:nav},
  {t:'cols', ratio:'c-5-7', fill:true, left:[fig], right:cards}
]}, extra||{});
const given = (key, html, choices, answer, why, q) => ({t:'note', kind:'def', head:'Given', html,
  ask:Object.assign({key, choices, answer, why}, q ? {q} : {})});

const SC = [
/* ---------------------------------------------------------------- 4.0 ---- */
{ id:'m4-open', module:'M4', nav:'Module 4 opening', title:'Continuous Random Variables',
  objective:'State why a continuous random variable needs a density, and the two results the module ends with.',
  keywords:'module 4 overview continuous random variable density pdf cdf expected value integral',
  dark:true, steps:0, blocks:[
  {t:'eyebrow', text:'Module 4 · Continuous random variables'},
  {t:'title', level:1, text:'Continuous Random Variables'},
  {t:'lede', text:'A lamp can fail after any number of hours. The chance that it fails at exactly one instant is zero, yet the chance that it fails in a window of hours is not. How do we describe such a variable?'},
  {t:'cols', ratio:'c-6-6', vcenter:true, left:[
    {t:'stack', style:'--ts:1.6;gap:34px', items:[
      {t:'note', kind:'warn', head:'Result 1', html:'<span style="color:var(--graphite)">Probability is an area under a density: $P(a<X\\le b)=\\int_a^b f_X(x)\\,dx$.</span>'},
      {t:'note', kind:'warn', head:'Result 2', html:'<span style="color:var(--graphite)">The expected value and the variance are integrals: $E[X]=\\int x f_X(x)\\,dx$ and $\\operatorname{Var}[X]=E[X^{2}]-(E[X])^{2}$.</span>'}
    ]}
  ], right:[
    {t:'fig', svg:figOpen}
  ]}
]},

/* ---------------------------------------------------------------- 4.1 ---- */
slide('m4-cont', 'Values that fill an interval', E41,
  'Recognise random variables whose values fill an interval of real numbers.',
  'continuous random variable interval range waiting time voltage phase angle',
  {t:'fig', frame:true, grow:true, svg:figIntervals,
    caption:'Three ranges that fill intervals. A waiting time is any number from $0$ up, a voltage any real number, a phase any angle in $[0,2\\pi)$.'},
  [ {t:'note', kind:'def', head:'Interval ranges', html:'Some random variables measure rather than count. A waiting time, a voltage or an angle can take every value in an interval.'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'warn', head:'No list of values', html:'The values in an interval cannot be listed one by one. So a PMF, a probability for each value, no longer describes the variable. Section 4.2 gives the definition.'}]},
    {t:'reveal', at:2, items:[
      given('m4-cont', 'A sensor records the temperature of a room, in degrees, to any precision.<div class="nsep"></div>Its range is',
        ['a finite list','a countable list','an interval'], 2, 'Every temperature between two limits is possible.')]} ]),

slide('m4-point-zero', 'A single value has probability zero', E41,
  'Show that a single value of a variable spread over an interval has probability zero.',
  'probability zero single point dart sectors limit continuous',
  {t:'fig', frame:true, grow:true, svg:figSectors, frames:{labels:['$n=4$','$n=8$','$n=16$','$n=32$']},
    caption:'A dart lands anywhere on the board, no direction preferred. Step through the frames: the board is cut into more and more equal sectors, and the amber one holds the dart.'},
  [ {t:'eq', label:'One sector', tex:'P(\\text{the dart lands in a given sector})=\\tfrac1n'},
    {t:'eq', label:'The argument', tex:'0\\le P(X=x)\\le P(\\text{the sector that holds }x)=\\tfrac1n\\quad\\text{for every } n',
      note:'$\\{X=x\\}$ lies inside the sector that holds $x$. The bound holds for every $n$, so letting $n$ grow gives $P(X=x)=0$.'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'err', head:'Common error', html:'Reading probability zero as impossible. The dart does land at some angle. Each single angle has probability $0$.'}]},
    {t:'reveal', at:2, items:[
      given('m4-point-zero', 'The board is cut into $50$ equal sectors.<div class="nsep"></div>The sector that holds the dart has probability',
        ['$1/50$','$1/25$','$0$'], 0, 'Fifty equal sectors share probability $1$.')]} ]),

slide('m4-ex-window', 'Worked example: a shrinking time window (1/2)', EW,
  'Compute the probability of shrinking windows around one time and its limit.',
  'worked example bus arrival window uniform probability interval limit zero',
  {t:'fig', frame:true, grow:true, svg:figWindow,
    caption:'A bus comes at some moment between 7:55 and 8:05, no moment preferred. The windows of half width $1$ and $0.5$ minutes around 8:00 are shaded.'},
  [ given('m4-ex-window', 'A bus arrives at a time spread evenly over the ten minutes from 7:55 to 8:05.<div class="nsep"></div>Find the chance it arrives within $\\pm1$, $\\pm0.5$ and $\\pm0.01$ min of 8:00, and exactly at 8:00.',
      ['$0.2$','$0.1$','$0.02$'], 0, 'A window of $2$ minutes is $2/10$ of the whole range.', 'Predict the first value.'),
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 1 · The model', tex:'T \\text{ uniform on } [-5,5]\\ \\text{min},\\qquad P(T\\in I)=\\frac{\\text{length of } I}{10}',
        note:'Measure $T$ in minutes from 8:00. Spread evenly over $10$ minutes means a probability proportional to length, for any interval $I$ inside $[-5,5]$.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 2 · The two wider windows', tex:'\\begin{aligned}P(|T|\\le1)&=\\tfrac{2}{10}=0.2\\\\P(|T|\\le0.5)&=\\tfrac{1}{10}=0.1\\end{aligned}',
        note:'A window of half width $h$ has length $2h$.'}]} ]),

slide('m4-ex-window-b', 'Worked example: a shrinking time window (2/2)', EW,
  'Shrink the window to a single instant and find the probability of that instant.',
  'worked example uniform window shrink single value probability zero limit',
  {t:'fig', frame:true, grow:true, svg:figWindow, caption:'The same arrival time. As the window narrows, its probability shrinks with its length.'},
  [ {t:'eq', label:'Step 3 · A very narrow window', tex:'P(|T|\\le h)=\\frac{2h}{10},\\qquad P(|T|\\le0.01)=\\frac{0.02}{10}=0.002',
      note:'The same rule, for any half width $0\\le h\\le5$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 4 · Exactly 8:00', tex:'0\\le P(T=0)\\le P(|T|\\le h)=\\frac{2h}{10}\\to0\\quad(h\\downarrow0)',
        note:'$\\{T=0\\}$ lies inside every window, so its probability is at most $2h/10$ for every $h$. So $P(T=0)=0$.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'ok', head:'Check', html:'Halving the window halves the probability: $0.2$, $0.1$, then $0.002$ for a window $100$ times narrower than $\\pm1$.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'err', head:'Common error', html:'Reading $P(T=0)=0$ as: the bus never comes at 8:00. Every single time has probability $0$, yet the bus does arrive at some time.'}]} ], {steps:3}),

realGallery({ id:'m4-real-cont', nav:'Continuous quantities around us', title:'Continuous quantities around us', eyebrow:E41,
  objective:'Recognise everyday quantities whose values fill an interval.',
  keywords:'examples continuous random variable time voltage phase rainfall interval range',
  figs:g41,
  notes:[
    {t:'note', kind:'def', head:'Measured, not counted', html:'Each example measures a quantity on a scale with units. Any value in its range is possible.'},
    {t:'note', kind:'warn', head:'Intervals carry the probability', html:'Each single value has probability $0$. Only intervals, such as a rainfall between $5$ and $10$ mm, have positive probability.'}
  ]}),

labScene('m4-lab-sectors', 'Shrinking sectors', E41,
  'Cut a board into more sectors and watch a single point lose its probability while a window keeps its own.',
  'laboratory sectors dart board point probability zero window limit',
  'Double the number of sectors and move the point. Watch the sector that holds the point shrink toward probability $0$ while the window around it keeps its probability.', 'AR'),

codeScene('m4-code-cont', 'Continuous sample spaces', E41,
  'Compute sector and window probabilities and simulate a continuous outcome in a program.',
  'code matlab python program sectors window probability zero simulation'),

/* ---------------------------------------------------------------- 4.2 ---- */
slide('m4-cdf', 'The CDF of a continuous random variable', E42,
  'Define a continuous random variable by its CDF and read probabilities from it.',
  'cumulative distribution function cdf continuous random variable definition dart',
  {t:'fig', frame:true, grow:true, svg:()=>figCdfDart({marks:[{x:0.4, key:'h'}]}),
    caption:'The angle $X$ of the dart as a fraction of a full turn. Every arc of the same length is equally likely, so $F_X(x)=x$ on $[0,1]$. The amber point is $F_X(0.4)=0.4$.'},
  [ {t:'eq', label:'CDF', tex:'F_X(x)=P(X\\le x)\\quad\\text{for every real } x'},
    {t:'note', kind:'def', head:'Definition', html:'Every random variable has a CDF. $X$ is a <b>continuous random variable</b> when $F_X$ is a continuous function, with no jumps.'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'warn', head:'A single value', html:'A jump of $F_X$ at $x$ has height $P(X=x)$, as in Module 3. A continuous $F_X$ has no jumps, so $P(X=x)=0$ for every $x$.'}]},
    {t:'reveal', at:2, items:[
      given('m4-cdf', 'The dart CDF in the figure.<div class="nsep"></div>What is $P(X\\le0.65)$?',
        ['$0.35$','$0.65$','$0$'], 1, '$F_X(0.65)=0.65$.')]} ]),

slide('m4-cdf-props', 'Properties of the CDF', E42,
  'Use the properties of a CDF and the interval rule, and see when endpoints matter.',
  'cdf properties limits nondecreasing interval rule endpoints continuous discrete',
  {t:'fig', frame:true, grow:true, svg:()=>figCdfDart({marks:[{x:0.2, key:'h'},{x:0.7, key:'out'}]}),
    caption:'The rise of the dart CDF from $x=0.2$ to $x=0.7$ is $P(0.2<X\\le0.7)=0.7-0.2=0.5$.'},
  [ {t:'eq', label:'For any random variable', tex:'\\begin{aligned}&F_X(-\\infty)=0,\\quad F_X(\\infty)=1\\\\&F_X \\text{ is nondecreasing}\\\\&P(x_1<X\\le x_2)=F_X(x_2)-F_X(x_1)\\end{aligned}'},
    {t:'note', kind:'def', head:'Endpoints', html:'For a continuous $X$, adding or removing an endpoint changes the probability by $P(X=x_1)=0$. So $P(x_1\\le X\\le x_2)$ equals $P(x_1<X\\le x_2)$.'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'err', head:'Common error', html:'Dropping an endpoint for a discrete $X$. There $P(x_1\\le X\\le x_2)$ exceeds $P(x_1<X\\le x_2)$ by $P_X(x_1)$.'}]},
    {t:'reveal', at:2, items:[
      given('m4-cdf-props', 'The dart CDF in the figure.<div class="nsep"></div>What is $P(0.2\\le X<0.7)$?',
        ['$0.5$','$0.7$','$0.3$'], 0, 'The endpoints carry no probability: $0.7-0.2=0.5$.')]} ]),

slide('m4-ex-max', 'Worked example: the larger of two spins (1/2)', EW,
  'Find a CDF from the event it describes, using probability as area in the unit square.',
  'worked example cdf maximum two spins unit square area y squared',
  {t:'fig', frame:true, grow:true, svg:figMaxSquare,
    caption:'Two independent spins of the dart, each a fraction of a turn. Both are at most $y$ in the square $[0,y]^{2}$, of area $y^{2}$. Amber: $y=1/2$. Green: $y=3/4$.'},
  [ given('m4-ex-max', 'The dart is spun twice, independently, and $Y$ is the larger of the two fractions of a turn.<div class="nsep"></div>Find $F_Y(y)$, $P(Y\\le1/2)$ and $P(1/2<Y\\le3/4)$.',
      ['$1/4$','$1/2$','$3/4$'], 0, 'Both spins must be at most $1/2$: $(1/2)^{2}$.', 'Predict $P(Y\\le1/2)$ first.'),
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 1 · The event $\\{Y\\le y\\}$', tex:'\\{Y\\le y\\}=\\{\\text{first}\\le y\\}\\cap\\{\\text{second}\\le y\\}',
        note:'The larger spin is at most $y$ exactly when both spins are at most $y$.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 2 · Multiply, then add the cases', tex:'\\begin{aligned}F_Y(y)&=P(\\text{first}\\le y)\\,P(\\text{second}\\le y)=y\\cdot y=y^{2},\\quad 0\\le y\\le1\\\\F_Y(y)&=0\\ \\ (y<0),\\qquad F_Y(y)=1\\ \\ (y>1)\\end{aligned}',
        note:'The spins are independent, and each has $P(\\text{spin}\\le y)=y$ on $[0,1]$.'}]} ]),

slide('m4-ex-max-b', 'Worked example: the larger of two spins (2/2)', EW,
  'Find two probabilities from the CDF of the larger spin, and check the CDF.',
  'worked example maximum cdf interval check',
  {t:'fig', frame:true, grow:true, svg:figMaxSquare, caption:'The same square. $F_Y(y)$ is the area $y^{2}$ of the corner square $[0,y]^{2}$.'},
  [ {t:'eq', label:'Step 3 · At most one half', tex:'P(Y\\le\\tfrac12)=F_Y(\\tfrac12)=\\big(\\tfrac12\\big)^{2}=\\tfrac14',
      note:'Both spins must land in the first half of a turn.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 4 · An interval', tex:'P(\\tfrac12<Y\\le\\tfrac34)=F_Y(\\tfrac34)-F_Y(\\tfrac12)=\\tfrac9{16}-\\tfrac4{16}=\\tfrac5{16}',
        note:'The interval rule.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'ok', head:'Check', html:'$F_Y(0)=0$ and $F_Y(1)=1$. $F_Y$ never decreases and has no jump, as a continuous CDF must.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'err', head:'Common error', html:'Taking $F_Y(y)=y$, the CDF of one spin. The larger of two spins is more likely to be large.'}]} ], {steps:3}),

slide('m4-ex-cdf', 'Worked example: a CDF by cases (1/2)', EW,
  'Read probabilities and the median from a CDF given by cases.',
  'worked example cdf by cases interval probability quantile median',
  {t:'fig', frame:true, grow:true, svg:()=>figCdfQ({marks:[{x:1, key:'h'},{x:3/Math.SQRT2, key:'out'}]}),
    caption:'$F_X(x)=x^{2}/9$ on $[0,3]$, $0$ below and $1$ above. Amber: $F_X(1)=1/9$. Green: the median, where $F_X$ reaches $1/2$.'},
  [ given('m4-ex-cdf', '$F_X(x)=0$ for $x<0$, $x^{2}/9$ for $0\\le x\\le3$, and $1$ for $x>3$.<div class="nsep"></div>Find $P(X\\le1)$, $P(-1<X\\le2)$, $P(X>2.5)$ and the median.',
      ['$1/9$','$1/3$','$1$'], 0, '$F_X(1)=1/9$.', 'Predict $P(X\\le1)$ first.'),
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 1 · At most one', tex:'P(X\\le1)=F_X(1)=\\tfrac{1^{2}}9=\\tfrac19',
        note:'$1$ lies in $[0,3]$, so use the middle case of $F_X$.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 2 · An interval that starts below the support', tex:'P(-1<X\\le2)=F_X(2)-F_X(-1)=\\tfrac49-0=\\tfrac49',
        note:'$-1$ lies below $0$, where $F_X=0$.'}]} ]),

slide('m4-ex-cdf-b', 'Worked example: a CDF by cases (2/2)', EW,
  'Find a tail probability and the median from a CDF given by cases.',
  'worked example cdf tail median quantile check',
  {t:'fig', frame:true, grow:true, svg:()=>figCdfQ({marks:[{x:1, key:'h'},{x:3/Math.SQRT2, key:'out'}]}), caption:'The same CDF. The median is where the curve crosses the height $1/2$.'},
  [ {t:'eq', label:'Step 3 · The tail above $2.5$', tex:'P(X>2.5)=1-F_X(2.5)=1-\\tfrac{6.25}9=\\tfrac{2.75}9=\\tfrac{11}{36}\\approx0.3056',
      note:'The complement of $\\{X\\le2.5\\}$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 4 · The median', tex:'\\tfrac{a^{2}}9=\\tfrac12,\\qquad a^{2}=4.5,\\qquad a=\\sqrt{4.5}=\\tfrac3{\\sqrt2}\\approx2.121',
        note:'The median is the value $a$ with $F_X(a)=1/2$. Keep the root in $[0,3]$.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'ok', head:'Check', html:'$F_X(3/\\sqrt2)=\\tfrac{(3/\\sqrt2)^{2}}9=\\tfrac{9/2}9=\\tfrac12$.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'err', head:'Common error', html:'Taking the midpoint $1.5$ of $[0,3]$ as the median. $F_X(1.5)=0.25$, not $0.5$.'}]} ], {steps:3}),

realGallery({ id:'m4-real-cdf', nav:'CDFs around us', title:'CDFs around us', eyebrow:E42,
  objective:'Read probabilities from the CDFs of everyday continuous quantities.',
  keywords:'examples cdf battery life download time maximum dart distance',
  figs:g42,
  notes:[
    {t:'note', kind:'def', head:'Read the height', html:'The height of each curve at $x$ is $P(X\\le x)$. A rise between two points is the probability of the interval between them.'},
    {t:'note', kind:'warn', head:'No jumps', html:'Each curve is continuous, so each single value has probability $0$ and endpoints do not matter.'}
  ]}),

labScene('m4-lab-cdf', 'Reading a CDF', E42,
  'Choose a CDF, read interval probabilities in all four endpoint forms, and find quantiles.',
  'laboratory cdf interval probability endpoints quantile median maximum spins',
  'Choose a CDF and move $a$, $b$ and the level $q$. Watch the rise $F_X(b)-F_X(a)$ and the value where the curve reaches $q$.', 'CF'),

codeScene('m4-code-cdf', 'The CDF', E42,
  'Simulate the larger of two spins, read intervals from a CDF and find a median in a program.',
  'code matlab python program cdf maximum simulation interval median bisection'),

/* ---------------------------------------------------------------- 4.3 ---- */
slide('m4-pdf', 'The probability density function', E43,
  'Define the PDF as the slope of the CDF and use it to approximate the probability of a short interval.',
  'probability density function pdf derivative slope cdf density not probability',
  {t:'fig', frame:true, svg:figSlope,
    caption:'Left: $F_X(x)=x^{2}/9$ with its slope $1/3$ at $x=1.5$, dashed. Right: the density $f_X(x)=2x/9$. The amber strip from $1.5$ to $1.6$ has area close to $f_X(1.5)\\times0.1$.'},
  [ {t:'eq', label:'PDF', tex:'f_X(x)=\\frac{dF_X(x)}{dx}'},
    {t:'note', kind:'def', head:'Definition', html:'The <b>probability density function</b> (PDF) is the slope of the CDF. For a short width $\\Delta$, $P(x<X\\le x+\\Delta)\\approx f_X(x)\\Delta$.'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'err', head:'Common error', html:'Reading $f_X(x)$ as $P(X=x)$. A density is probability per unit length: a uniform $X$ on $[0,0.5]$ has density $2$, above $1$.'}]},
    {t:'reveal', at:2, items:[
      given('m4-pdf', '$X$ has density $2$ on $[0,0.5]$ and $0$ elsewhere.<div class="nsep"></div>What is $P(X\\le0.1)$?',
        ['$0.1$','$0.2$','$2$'], 1, 'Density times width: $2\\times0.1=0.2$.')]} ]),

slide('m4-pdf-props', 'Properties of the PDF', E43,
  'Use the properties of a PDF and find probabilities as areas under it.',
  'pdf properties nonnegative area one cdf integral probability area',
  {t:'fig', frame:true, grow:true, svg:figAreas, frames:{labels:['$P(1<X\\le2)$','$F_X(2)$','$F_X(1)$']},
    caption:'Step through the frames for $f_X(x)=2x/9$. The area from $1$ to $2$ is the area left of $2$ minus the area left of $1$.'},
  [ {t:'eq', label:'Properties', tex:'\\begin{aligned}&f_X(x)\\ge0,\\quad \\int_{-\\infty}^{\\infty}f_X(x)\\,dx=1,\\quad F_X(x)=\\int_{-\\infty}^{x}f_X(u)\\,du\\\\&P(x_1<X\\le x_2)=\\int_{x_1}^{x_2}f_X(x)\\,dx\\end{aligned}'},
    {t:'eq', label:'From the CDF', tex:'\\begin{aligned}\\int_{x_1}^{x_2}f_X(x)\\,dx&=F_X(x_2)-F_X(x_1)=P(x_1<X\\le x_2)\\\\\\int_{-\\infty}^{\\infty}f_X(x)\\,dx&=F_X(\\infty)-F_X(-\\infty)=1-0=1\\end{aligned}',
      note:'For a continuous $X$, $F_X$ is the integral of its slope $f_X=dF_X/dx$. A slope of a nondecreasing $F_X$ is never negative.'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'warn', head:'Area, not height', html:'A probability is always an area under $f_X$, never a value of $f_X$ read off the curve.'}]},
    {t:'reveal', at:2, items:[
      given('m4-pdf-props', 'The density $f_X(x)=2x/9$ on $[0,3]$.<div class="nsep"></div>What is $P(1<X\\le2)$?',
        ['$1/9$','$1/3$','$4/9$'], 1, '$\\int_1^2 2x/9\\,dx=(4-1)/9=1/3$.')]} ]),

slide('m4-ex-const', 'Worked example: a PDF up to a constant (1/2)', EW,
  'Find the constant of a PDF, a probability, and the CDF by cases.',
  'worked example pdf constant normalise integral cdf by cases continuity check',
  {t:'fig', frame:true, grow:true, svg:()=>figRamp({shade:[{a:0, b:1, key:'out'}]}),
    caption:'$f_X(x)=\\tfrac29(3-x)$ on $[0,3]$. The green area is $P(X\\le1)$.'},
  [ given('m4-ex-const', '$X$ has PDF $f_X(x)=c(3-x)$ for $0\\le x\\le3$ and $0$ otherwise.<div class="nsep"></div>Find $c$, $P(X\\le1)$ and the CDF.',
      ['$2/9$','$1/3$','$1/9$'], 0, 'The triangle has base $3$ and height $3c$, so its area is $9c/2$.', 'Predict $c$ first.'),
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 1 · The total area is $1$', tex:'\\begin{aligned}\\int_0^3 c(3-x)\\,dx&=c\\left[3x-\\tfrac{x^{2}}2\\right]_0^3=c\\left(9-\\tfrac92\\right)=\\tfrac{9c}2\\\\\\tfrac{9c}2&=1,\\qquad c=\\tfrac29\\end{aligned}',
        note:'A PDF has area $1$. The antiderivative of $3-x$ is $3x-x^{2}/2$.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 2 · The CDF on $[0,3]$', tex:'\\begin{aligned}F_X(x)&=\\int_0^x\\tfrac29(3-u)\\,du=\\tfrac29\\left(3x-\\tfrac{x^{2}}2\\right)\\\\&=\\tfrac{6x-x^{2}}9\\end{aligned}',
        note:'Integrate the PDF from the left end of the support up to $x$.'}]} ]),

slide('m4-ex-const-b', 'Worked example: a PDF up to a constant (2/2)', EW,
  'Write the CDF for every x, use it for a probability, and check it.',
  'worked example pdf constant cdf cases probability check',
  {t:'fig', frame:true, grow:true, svg:()=>figRamp({shade:[{a:0, b:1, key:'out'}]}), caption:'The ramp $f_X(x)=\\tfrac29(3-x)$. The green area up to $x=1$ is $F_X(1)$.'},
  [ {t:'eq', label:'Step 3 · The CDF at every $x$', tex:'F_X(x)=\\begin{cases}0, & x<0\\\\(6x-x^{2})/9, & 0\\le x\\le3\\\\1, & x>3\\end{cases}',
      note:'No area lies below $0$, and all of it lies below $3$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 4 · At most one', tex:'P(X\\le1)=F_X(1)=\\tfrac{6-1}9=\\tfrac59',
        note:'Put $x=1$ into the middle case.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'ok', head:'Check', html:'$F_X(0)=0$ and $F_X(3)=(18-9)/9=1$, so $F_X$ joins the outer cases with no jump.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'err', head:'Common error', html:'Taking $c(3)(3)=1$, so $c=1/9$. The region under the line is a triangle, with half that area.'}]} ], {steps:3}),

slide('m4-ex-maxpdf', 'Worked example: the density of the larger spin (1/2)', EW,
  'Differentiate a CDF to a PDF and compute a probability two ways.',
  'worked example pdf derivative maximum two spins area cdf compare',
  {t:'fig', frame:true, grow:true, svg:figMaxPdf,
    caption:'The density $f_Y(y)=2y$ of the larger of two spins, with the area $P(Y>1/2)$ in green. The dashed line is the density $1$ of a single spin.'},
  [ given('m4-ex-maxpdf', '$Y$ is the larger of two spins, with $F_Y(y)=y^{2}$ on $[0,1]$.<div class="nsep"></div>Find $f_Y$ and $P(Y>1/2)$.',
      ['$1/4$','$1/2$','$3/4$'], 2, 'The larger spin tends to be large: $1-(1/2)^{2}$.', 'Predict $P(Y>1/2)$ first.'),
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 1 · Differentiate the CDF', tex:'f_Y(y)=\\frac{d}{dy}\\,y^{2}=2y,\\quad 0<y<1,\\qquad f_Y(y)=0\\ \\text{elsewhere}',
        note:'The PDF is the slope of the CDF. Outside $[0,1]$ the CDF is flat.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 2 · Check the area', tex:'\\int_0^1 2y\\,dy=\\big[y^{2}\\big]_0^1=1',
        note:'A PDF must have area $1$.'}]} ]),

slide('m4-ex-maxpdf-b', 'Worked example: the density of the larger spin (2/2)', EW,
  'Find a probability as an area under the density, and check it with the CDF.',
  'worked example density maximum area probability check',
  {t:'fig', frame:true, grow:true, svg:figMaxPdf, caption:'The density $f_Y(y)=2y$. The shaded area above $1/2$ is $P(Y>1/2)$.'},
  [ {t:'eq', label:'Step 3 · The area above one half', tex:'P(Y>\\tfrac12)=\\int_{1/2}^{1}2y\\,dy=\\big[y^{2}\\big]_{1/2}^{1}=1-\\tfrac14=\\tfrac34',
      note:'A probability is an area under the PDF.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 4 · The same from the CDF', tex:'P(Y>\\tfrac12)=1-F_Y(\\tfrac12)=1-\\tfrac14=\\tfrac34',
        note:'The complement of $\\{Y\\le\\tfrac12\\}$.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'ok', head:'Check', html:'One spin is above $1/2$ with probability $1/2$. The larger of two is above it more often, $3/4$.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'err', head:'Common error', html:'Reading $f_Y(\\tfrac12)=1$ as a probability. A density value is not a probability. Only an area is.'}]} ], {steps:3}),

slide('m4-endpoints', 'Endpoints: continuous against discrete', E43,
  'Compare the four events between two numbers for a continuous and for a discrete random variable.',
  'endpoints open closed interval continuous discrete probability comparison',
  {t:'fig', frame:true, svg:figEnds,
    caption:'Left: a uniform density on $[0,1]$, the area from $1/4$ to $3/4$ in green. Right: a PMF with masses $0.2$, $0.5$, $0.3$ at $1/4$, $1/2$, $3/4$.'},
  [ {t:'eq', label:'Four events', tex:'\\begin{aligned}&\\{\\tfrac14<X<\\tfrac34\\},\\ \\{\\tfrac14\\le X\\le\\tfrac34\\},\\\\&\\{\\tfrac14\\le X<\\tfrac34\\},\\ \\{\\tfrac14<X\\le\\tfrac34\\}\\end{aligned}'},
    {t:'note', kind:'def', head:'Continuous', html:'For the uniform $X$ all four events have probability $1/2$, because each endpoint has probability $0$.'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'warn', head:'Discrete', html:'For the PMF they have probabilities $0.5$, $1$, $0.7$ and $0.8$. The end masses $0.2$ and $0.3$ are in or out.'}]},
    {t:'reveal', at:2, items:[
      given('m4-endpoints', 'The PMF of the figure.<div class="nsep"></div>What is $P(\\tfrac14\\le X<\\tfrac34)$?',
        ['$0.5$','$0.7$','$0.8$'], 1, 'It holds the masses at $1/4$ and $1/2$: $0.2+0.5=0.7$.')]} ]),

realGallery({ id:'m4-real-pdf', nav:'Densities around us', title:'Densities around us', eyebrow:E43,
  objective:'Read probabilities as areas under the densities of everyday quantities.',
  keywords:'examples pdf density dart distance commute voltage lamp life area',
  figs:g43,
  notes:[
    {t:'note', kind:'def', head:'Area is probability', html:'Each shaded area is a probability. Each density has total area $1$, whatever its height.'},
    {t:'note', kind:'warn', head:'Units of a density', html:'A density is probability per unit of $x$: per centimetre, per minute, per volt or per hour.'}
  ]}),

labScene('m4-lab-density', 'Density and area', E43,
  'Change the shape of a density, read areas as probabilities, and compare a thin strip with its approximation.',
  'laboratory pdf density area constant normalise strip approximation cdf',
  'Choose a density and its parameter, then move $a$, $b$ and the strip width. Watch the constant and the shaded area, and compare the strip $f_X(a)\\Delta$ with its exact probability.', 'DN'),

codeScene('m4-code-pdf', 'The PDF', E43,
  'Normalise a density, recover it from a CDF and test the strip approximation in a program.',
  'code matlab python program pdf normalise integral finite difference strip'),

/* ---------------------------------------------------------------- 4.4 ---- */
slide('m4-mean', 'Expected value of a continuous random variable', E44,
  'Compute the expected value of a continuous random variable as an integral and see it as a balance point.',
  'expected value integral continuous balance point staircase approximation limit',
  {t:'fig', frame:true, grow:true, svg:figBalance,
    caption:'The ramp $f_X(x)=\\tfrac29(3-x)$ balances at $E[X]=1$. The violet bars of width $0.5$ form the staircase that the sum below uses.'},
  [ {t:'eq', label:'Expected value', tex:'E[X]=\\mu_X=\\int_{-\\infty}^{\\infty}x\\,f_X(x)\\,dx'},
    {t:'note', kind:'def', head:'From a sum to an integral', html:'Round $X$ down to a multiple of $\\Delta$. Its mean is close to $\\sum_k k\\Delta\\,f_X(k\\Delta)\\Delta$, which tends to the integral as $\\Delta\\to0$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'For the ramp', tex:'\\begin{aligned}E[X]&=\\int_0^3 x\\cdot\\tfrac29(3-x)\\,dx\\\\&=\\tfrac29\\left[\\tfrac{3x^{2}}2-\\tfrac{x^{3}}3\\right]_0^3\\\\&=\\tfrac29\\left(\\tfrac{27}2-9\\right)=1\\end{aligned}'}]},
    {t:'reveal', at:2, items:[
      given('m4-mean', 'The staircase sum with $\\Delta=0.5$ gives $0.9722$.<div class="nsep"></div>As $\\Delta$ shrinks, the sum approaches',
        ['$0.9722$','$1$','$1.5$'], 1, 'The sum tends to the integral, $E[X]=1$.')]} ]),

slide('m4-eg', 'Expected value of a function', E44,
  'Compute E[g(X)] for a continuous X, and see that g(X) need not be continuous.',
  'expected value function g of X integral indicator bernoulli continuous',
  {t:'fig', frame:true, grow:true, svg:figTail,
    caption:'The ramp density with its tail beyond $x=2$ in amber. The variable $W$ is $1$ when $X>2$ and $0$ otherwise.'},
  [ {t:'eq', label:'Expected value of $g(X)$', tex:'E[g(X)]=\\int_{-\\infty}^{\\infty}g(x)\\,f_X(x)\\,dx'},
    {t:'note', kind:'def', head:'No new density needed', html:'Weight each value $g(x)$ by the density of $X$, as $\\sum_x g(x)P_X(x)$ did in Module 3.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'An indicator', tex:'\\begin{aligned}E[W]&=\\int_2^3 1\\cdot\\tfrac29(3-x)\\,dx\\\\&=\\tfrac29\\left[3x-\\tfrac{x^{2}}2\\right]_2^3=\\tfrac29\\cdot\\tfrac12=\\tfrac19\\end{aligned}'}]},
    {t:'reveal', at:2, items:[
      given('m4-eg', '$W=1$ when $X>2$ and $W=0$ otherwise, for the ramp.<div class="nsep"></div>$W$ is',
        ['continuous','Bernoulli $(1/9)$','uniform'], 1, 'It takes two values, $1$ with probability $P(X>2)=1/9$.')]} ]),

slide('m4-rules', 'Rules for expected value and variance', E44,
  'Apply the rules for E[aX+b], the variance shortcut and moments to a continuous random variable.',
  'expected value linear variance shortcut moments second moment power integral',
  {t:'fig', frame:true, grow:true, svg:figSecond,
    caption:'The integrand $x^{2}f_X(x)$ for the ramp. Its green area is the second moment $E[X^{2}]=3/2$.'},
  [ {t:'eq', label:'The same rules as Module 3', tex:'\\begin{aligned}&E[X-\\mu_X]=0,\\quad E[aX+b]=aE[X]+b\\\\&\\operatorname{Var}[X]=E[(X-\\mu_X)^{2}]=E[X^{2}]-\\mu_X^{2}\\\\&\\operatorname{Var}[aX+b]=a^{2}\\operatorname{Var}[X]\\end{aligned}'},
    {t:'note', kind:'def', head:'Moments', html:'The $n$-th moment is $E[X^{n}]=\\int x^{n}f_X(x)\\,dx$. For a voltage $X$ across a $1\\,\\Omega$ resistor, $E[X^{2}]$ is the average power.'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'warn', head:'Integrals replace sums', html:'Each rule was proved with sums. The same steps with integrals prove them for a continuous $X$.'}]},
    {t:'reveal', at:2, items:[
      given('m4-rules', 'A voltage $V$ is spread evenly over $[-1,1]$ V, density $1/2$.<div class="nsep"></div>The average power $E[V^{2}]$ in a $1\\,\\Omega$ resistor is',
        ['$0$','$1/3$','$1/2$'], 1, '$\\int_{-1}^{1}v^{2}\\cdot\\tfrac12\\,dv=\\tfrac13$.')]} ]),

slide('m4-rules-b', 'Rules for expected value and variance (derivation)', E44,
  'Derive the linear rule, the variance shortcut and the variance of aX + b with integrals.',
  'derivation expected value linear rule variance shortcut integral average power',
  {t:'fig', frame:true, grow:true, svg:figSecond, caption:'Each rule splits one integral against $f_X$ into simpler ones. The ramp gives $E[X^{2}]=3/2$.'},
  [ {t:'eq', label:'Step 1 · The linear rule', tex:'\\begin{aligned}E[aX+b]&=\\int_{-\\infty}^{\\infty}(ax+b)f_X(x)\\,dx\\\\&=a\\int_{-\\infty}^{\\infty}xf_X(x)\\,dx+b\\int_{-\\infty}^{\\infty}f_X(x)\\,dx=aE[X]+b\\end{aligned}',
      note:'Split the integral, and use $\\int f_X(x)\\,dx=1$. All integrals run over the whole line and are assumed finite.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · The variance shortcut', tex:'\\begin{aligned}\\operatorname{Var}[X]&=\\int_{-\\infty}^{\\infty}(x-\\mu_X)^{2}f_X(x)\\,dx\\\\&=\\int x^{2}f_X\\,dx-2\\mu_X\\int xf_X\\,dx+\\mu_X^{2}\\int f_X\\,dx=E[X^{2}]-\\mu_X^{2}\\end{aligned}',
        note:'Expand the square. The middle integral is $\\mu_X$, so the last two terms give $-2\\mu_X^{2}+\\mu_X^{2}$.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 3 · Scale and shift', tex:'\\operatorname{Var}[aX+b]=E\\big[(aX+b-a\\mu_X-b)^{2}\\big]=a^{2}E\\big[(X-\\mu_X)^{2}\\big]=a^{2}\\operatorname{Var}[X]',
        note:'Use Step 1 for the mean of $aX+b$. The shift $b$ cancels.'}]},
    {t:'reveal', at:3, items:[
      {t:'eq', label:'Step 4 · The average power', tex:'E[V^{2}]=\\int_{-1}^{1}v^{2}\\cdot\\tfrac12\\,dv=\\tfrac12\\left[\\tfrac{v^{3}}3\\right]_{-1}^{1}=\\tfrac12\\cdot\\tfrac23=\\tfrac13',
        note:'The voltage $V$ is uniform on $[-1,1]$ V with density $\\tfrac12$.'}]} ], {steps:3}),

slide('m4-ex-var', 'Worked example: the variance of the ramp (1/2)', EW,
  'Compute the second moment, the variance and the standard deviation of a continuous random variable.',
  'worked example variance second moment standard deviation ramp integral',
  {t:'fig', frame:true, grow:true, svg:figSecond,
    caption:'The green area under $x^{2}f_X(x)$ is $E[X^{2}]$, the first step to the variance.'},
  [ given('m4-ex-var', 'The ramp $f_X(x)=\\tfrac29(3-x)$ on $[0,3]$, with $E[X]=1$.<div class="nsep"></div>Find $E[X^{2}]$, $\\operatorname{Var}[X]$ and $\\sigma_X$.',
      ['$1/2$','$3/2$','$1$'], 0, '$E[X^{2}]=3/2$ and $3/2-1^{2}=1/2$.', 'Predict the variance first.'),
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 1 · Set up the second moment', tex:'E[X^{2}]=\\int_0^3x^{2}\\cdot\\tfrac29(3-x)\\,dx=\\tfrac29\\int_0^3(3x^{2}-x^{3})\\,dx',
        note:'Use $E[g(X)]$ with $g(x)=x^{2}$, and multiply out.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 2 · Integrate', tex:'\\begin{aligned}E[X^{2}]&=\\tfrac29\\left[x^{3}-\\tfrac{x^{4}}4\\right]_0^3=\\tfrac29\\left(27-\\tfrac{81}4\\right)\\\\&=\\tfrac29\\cdot\\tfrac{27}4=\\tfrac32\\end{aligned}',
        note:'The antiderivatives of $3x^{2}$ and $x^{3}$ are $x^{3}$ and $x^{4}/4$.'}]} ]),

slide('m4-ex-var-b', 'Worked example: the variance of the ramp (2/2)', EW,
  'Find the variance by the shortcut, then the standard deviation, and check by the definition.',
  'worked example variance shortcut standard deviation check definition',
  {t:'fig', frame:true, grow:true, svg:figSecond, caption:'The green area under $x^{2}f_X(x)$ is $E[X^{2}]=3/2$. The ramp itself has mean $1$.'},
  [ {t:'eq', label:'Step 3 · The variance', tex:'\\operatorname{Var}[X]=E[X^{2}]-(E[X])^{2}=\\tfrac32-1^{2}=\\tfrac12',
      note:'The shortcut, with $E[X]=1$ from the expected-value slide.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 4 · The standard deviation', tex:'\\sigma_X=\\sqrt{\\tfrac12}\\approx0.7071',
        note:'$\\sigma_X$ is in the units of $X$.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'ok', head:'Check', html:'By the definition: $(x-1)^{2}(3-x)=-x^{3}+5x^{2}-7x+3$, and $\\int_0^3$ of it is $-\\tfrac{81}4+45-\\tfrac{63}2+9=\\tfrac94$. Then $\\tfrac29\\cdot\\tfrac94=\\tfrac12$.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'err', head:'Common error', html:'Stopping at $E[X^{2}]=\\tfrac32$. The variance subtracts $(E[X])^{2}=1$.'}]} ], {steps:3}),

slide('m4-ex-sym', 'Worked example: a symmetric density (1/2)', EW,
  'Use symmetry for the mean, then find the second moment and the standard deviation.',
  'worked example symmetric density mean zero second moment standard deviation common error',
  {t:'fig', frame:true, grow:true, svg:figSym,
    caption:'$f_Y(y)=\\tfrac52y^{4}$ on $[-1,1]$. It is symmetric about $0$, so $E[Y]=0$. The amber bar spans $\\pm\\sigma_Y$.'},
  [ given('m4-ex-sym', '$Y$ has PDF $f_Y(y)=\\tfrac52y^{4}$ for $-1\\le y\\le1$ and $0$ otherwise.<div class="nsep"></div>Find $E[Y]$, $E[Y^{2}]$ and $\\sigma_Y$.',
      ['$0$','$1/2$','$5/7$'], 0, 'The density is symmetric about $0$.', 'Predict $E[Y]$ first.'),
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 1 · Check the area', tex:'\\int_{-1}^{1}\\tfrac52y^{4}\\,dy=\\tfrac52\\left[\\tfrac{y^{5}}5\\right]_{-1}^{1}=\\tfrac52\\cdot\\tfrac25=1',
        note:'The density is a valid PDF.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 2 · The mean', tex:'E[Y]=\\int_{-1}^{1}y\\cdot\\tfrac52y^{4}\\,dy=\\tfrac52\\left[\\tfrac{y^{6}}6\\right]_{-1}^{1}=\\tfrac52\\left(\\tfrac16-\\tfrac16\\right)=0',
        note:'The integrand $y^{5}$ is odd, so the two halves cancel.'}]} ]),

slide('m4-ex-sym-b', 'Worked example: a symmetric density (2/2)', EW,
  'Find the second moment, the variance and the standard deviation of a symmetric density.',
  'worked example symmetric density second moment variance check',
  {t:'fig', frame:true, grow:true, svg:figSym, caption:'The density $\\tfrac52y^{4}$. Most of its area sits near $\\pm1$, far from the mean $0$.'},
  [ {t:'eq', label:'Step 3 · The second moment', tex:'E[Y^{2}]=\\int_{-1}^{1}y^{2}\\cdot\\tfrac52y^{4}\\,dy=\\tfrac52\\left[\\tfrac{y^{7}}7\\right]_{-1}^{1}=\\tfrac52\\cdot\\tfrac27=\\tfrac57',
      note:'Here the integrand $y^{6}$ is even, so the halves add.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 4 · Variance and standard deviation', tex:'\\operatorname{Var}[Y]=\\tfrac57-0^{2}=\\tfrac57,\\qquad\\sigma_Y=\\sqrt{5/7}\\approx0.8452',
        note:'The shortcut, with $E[Y]=0$.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'ok', head:'Check', html:'$|Y|\\le1$, so $\\sigma_Y$ must be below $1$. It is close to $1$ because the area sits near $\\pm1$.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'err', head:'Common error', html:'Taking $E[Y^{2}]$ as $(E[Y])^{2}=0$. In general $E[g(Y)]\\ne g(E[Y])$.'}]} ], {steps:3}),

realGallery({ id:'m4-real-mean', nav:'Expected values around us', title:'Expected values around us', eyebrow:E44,
  objective:'See expected values of everyday continuous quantities as balance points of their densities.',
  keywords:'examples expected value balance point dart commute lamp life phase',
  figs:g44,
  notes:[
    {t:'note', kind:'def', head:'Balance point', html:'Each dashed line is $E[X]$, the point where the density would balance as a thin plate.'},
    {t:'note', kind:'warn', head:'Not the peak', html:'The mean need not sit at the peak of the density. A long tail to the right pulls it right.'}
  ]}),

labScene('m4-lab-balance', 'Expected value as a balance point', E44,
  'Choose a density and a function g, and compare E[g(X)] with g(E[X]).',
  'laboratory expected value balance point function g integrand variance indicator',
  'Choose a density and a function $g$. Watch the fulcrum at $E[X]$, the signed area of $g(x)f_X(x)$, and $E[g(X)]$ beside $g(E[X])$.', 'MO'),

codeScene('m4-code-mean', 'Expected values', E44,
  'Approximate an expected value by a staircase sum and compute moments and variances in a program.',
  'code matlab python program expected value staircase integral moment variance'),

/* ---------------------------------------------------------------- 4.5 ---- */
slide('m4-uniform', 'Uniform random variables', E45,
  'Use the PDF, CDF, mean and variance of a uniform (a, b) random variable.',
  'uniform random variable pdf cdf mean variance interval delay',
  {t:'fig', frame:true, grow:true, svg:figUnif,
    caption:'A delay uniform on $[-2,6]$ minutes has density $1/8$. The mean is the midpoint $2$. The green area is $P(X>4)=1/4$.'},
  [ {t:'eq', label:'Uniform $(a,b)$, $b>a$', tex:'\\begin{aligned}f_X(x)&=\\tfrac1{b-a},\\quad a\\le x<b\\\\F_X(x)&=\\tfrac{x-a}{b-a},\\quad a<x\\le b\\end{aligned}'},
    {t:'note', kind:'def', head:'Mean and variance', html:'$E[X]=\\tfrac{a+b}2$, the midpoint, and $\\operatorname{Var}[X]=\\tfrac{(b-a)^{2}}{12}$. The next slide derives both.'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'warn', head:'The delay', html:'For $a=-2$, $b=6$: $E[X]=2$ min, $\\operatorname{Var}[X]=64/12=16/3$ min$^{2}$, $\\sigma_X\\approx2.309$ min.'}]},
    {t:'reveal', at:2, items:[
      given('m4-uniform', 'The delay of the figure.<div class="nsep"></div>What is $P(X>4)$?',
        ['$1/8$','$1/4$','$1/2$'], 1, 'Length $2$ of $8$: $2/8=1/4$.')]} ]),

slide('m4-uniform-b', 'Uniform random variables (derivation)', E45,
  'Derive the mean and the variance of a uniform random variable.',
  'derivation uniform mean variance second moment integral delay',
  {t:'fig', frame:true, grow:true, svg:figUnif, caption:'The uniform density on $[a,b]$. Its balance point is the midpoint.'},
  [ {t:'eq', label:'Step 1 · The mean', tex:'E[X]=\\int_a^b\\frac{x}{b-a}\\,dx=\\frac{b^{2}-a^{2}}{2(b-a)}=\\frac{(b-a)(b+a)}{2(b-a)}=\\frac{a+b}2',
      note:'The antiderivative of $x$ is $x^{2}/2$. Factor $b^{2}-a^{2}$ and cancel $b-a$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · The second moment', tex:'E[X^{2}]=\\int_a^b\\frac{x^{2}}{b-a}\\,dx=\\frac{b^{3}-a^{3}}{3(b-a)}=\\frac{a^{2}+ab+b^{2}}3',
        note:'Use $b^{3}-a^{3}=(b-a)(a^{2}+ab+b^{2})$.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 3 · The variance', tex:'\\begin{aligned}\\operatorname{Var}[X]&=\\frac{a^{2}+ab+b^{2}}3-\\frac{(a+b)^{2}}4\\\\&=\\frac{4a^{2}+4ab+4b^{2}-3a^{2}-6ab-3b^{2}}{12}=\\frac{(b-a)^{2}}{12}\\end{aligned}',
        note:'The shortcut, over the common denominator $12$. The top is $a^{2}-2ab+b^{2}$.'}]},
    {t:'reveal', at:3, items:[
      {t:'eq', label:'Step 4 · The delay, $a=-2$, $b=6$', tex:'E[X]=\\tfrac{-2+6}2=2,\\qquad\\operatorname{Var}[X]=\\tfrac{8^{2}}{12}=\\tfrac{16}3,\\qquad\\sigma_X\\approx2.309\\ \\text{min}',
        note:'$\\sigma_X=\\sqrt{16/3}=4/\\sqrt3$.'}]} ], {steps:3}),

slide('m4-exponential', 'Exponential random variables', E45,
  'Use the PDF, CDF, mean and variance of an exponential random variable.',
  'exponential random variable pdf cdf mean variance lambda rate decay',
  {t:'fig', frame:true, grow:true, svg:figExp,
    caption:'Exponential densities $\\lambda e^{-\\lambda x}$ for $\\lambda=0.5$, $1$, $2$. A larger $\\lambda$ starts higher and decays faster. The shape recalls the geometric PMF of Module 3.'},
  [ {t:'eq', label:'Exponential $(\\lambda)$, $\\lambda>0$', tex:'f_X(x)=\\lambda e^{-\\lambda x},\\quad x\\ge0'},
    {t:'eq', label:'The CDF', tex:'\\begin{aligned}F_X(x)&=\\int_0^x\\lambda e^{-\\lambda u}\\,du=\\left[-e^{-\\lambda u}\\right]_0^x\\\\&=1-e^{-\\lambda x},\\quad x\\ge0\\end{aligned}'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'def', head:'Mean and variance', html:'$E[X]=1/\\lambda$ and $\\operatorname{Var}[X]=1/\\lambda^{2}$, derived on the next slide. So $\\lambda$ is a rate and $1/\\lambda$ the mean of $X$.'}]},
    {t:'reveal', at:2, items:[
      given('m4-exponential', '$X$ is exponential with $\\lambda=0.5$.<div class="nsep"></div>What is $P(X>2)$?',
        ['$e^{-1}\\approx0.3679$','$e^{-2}\\approx0.1353$','$0.5$'], 0, '$e^{-0.5\\times2}=e^{-1}$.')]} ]),

slide('m4-exponential-b', 'Exponential random variables (derivation)', E45,
  'Derive the mean, the second moment and the variance of an exponential random variable by parts.',
  'derivation exponential mean variance integration by parts tail',
  {t:'fig', frame:true, grow:true, svg:figExp, caption:'The exponential density. Its long right tail pulls the mean $1/\\lambda$ to the right of the peak at $0$.'},
  [ {t:'eq', label:'Step 1 · The mean, by parts', tex:'\\begin{aligned}E[X]&=\\int_0^\\infty x\\,\\lambda e^{-\\lambda x}\\,dx=\\Big[-xe^{-\\lambda x}\\Big]_0^\\infty+\\int_0^\\infty e^{-\\lambda x}\\,dx\\\\&=0+\\Big[-\\tfrac1\\lambda e^{-\\lambda x}\\Big]_0^\\infty=\\frac1\\lambda\\end{aligned}',
      note:'Take $u=x$ and $dv=\\lambda e^{-\\lambda x}dx$, so $v=-e^{-\\lambda x}$. The bracket is $0$ at both ends, since $xe^{-\\lambda x}\\to0$ as $x\\to\\infty$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · The second moment, by parts', tex:'E[X^{2}]=\\int_0^\\infty x^{2}\\lambda e^{-\\lambda x}dx=\\Big[-x^{2}e^{-\\lambda x}\\Big]_0^\\infty+\\int_0^\\infty2x\\,e^{-\\lambda x}\\,dx=\\frac2\\lambda\\,E[X]=\\frac2{\\lambda^{2}}',
        note:'Now $u=x^{2}$, and $x^{2}e^{-\\lambda x}\\to0$ as $x\\to\\infty$. The last integral is $\\tfrac2\\lambda\\int_0^\\infty x\\,\\lambda e^{-\\lambda x}dx$.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 3 · The variance', tex:'\\operatorname{Var}[X]=E[X^{2}]-(E[X])^{2}=\\frac2{\\lambda^{2}}-\\frac1{\\lambda^{2}}=\\frac1{\\lambda^{2}}',
        note:'The shortcut. So $\\sigma_X=1/\\lambda$, equal to the mean.'}]},
    {t:'reveal', at:3, items:[
      {t:'eq', label:'Step 4 · The tail, $\\lambda=0.5$', tex:'P(X>x)=1-F_X(x)=e^{-\\lambda x},\\qquad P(X>2)=e^{-0.5\\times2}=e^{-1}\\approx0.3679',
        note:'The complement of the CDF, for $x\\ge0$.'}]} ], {steps:3}),

slide('m4-ex-gaps', 'Worked example: gaps between requests (1/2)', EW,
  'Compute an exponential probability with the rate and the time in matching units.',
  'worked example exponential gap rate units minutes hours common error',
  {t:'fig', frame:true, grow:true, svg:figGaps,
    caption:'The gap $T$ between two requests, exponential with $\\lambda=0.2$ per minute. The green area is $P(T<3)$.'},
  [ given('m4-ex-gaps', 'Requests reach a server at $12$ an hour. The gap between two requests is assumed exponential with that rate.<div class="nsep"></div>Find the chance that a gap is shorter than $3$ minutes.',
      ['$0.4512$','$0.5488$','$1$'], 0, '$1-e^{-0.2\\times3}=1-e^{-0.6}$.', 'Predict the answer first.'),
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 1 · The rate in minutes', tex:'\\lambda=\\frac{12}{60}=0.2\\ \\text{per minute}',
        note:'The question asks about minutes, so convert the rate first.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 2 · The CDF at $3$ minutes', tex:'P(T<3)=F_T(3)=1-e^{-0.2\\times3}=1-e^{-0.6}\\approx1-0.5488=0.4512',
        note:'For a continuous $T$, $P(T<3)=P(T\\le3)$.'}]} ]),

slide('m4-ex-gaps-b', 'Worked example: gaps between requests (2/2)', EW,
  'Repeat the calculation in hours and check it with the complement.',
  'worked example exponential units hours minutes complement check',
  {t:'fig', frame:true, grow:true, svg:figGaps, caption:'The exponential density of a gap, with mean $5$ minutes. The shaded area below $3$ minutes is $0.4512$.'},
  [ {t:'eq', label:'Step 3 · The same in hours', tex:'\\lambda=12\\ \\text{per hour},\\quad t=\\tfrac{3}{60}=0.05\\ \\text{h},\\quad 1-e^{-12\\times0.05}=1-e^{-0.6}\\approx0.4512',
      note:'The product $\\lambda t$ has no unit, so it is the same in any unit.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 4 · A gap of $3$ minutes or more', tex:'P(T\\ge3)=e^{-0.6}\\approx0.5488',
        note:'The exponential tail.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'ok', head:'Check', html:'$0.4512+0.5488=1$. The answer $0.4512$ is below $\\tfrac12$, so a gap under $3$ minutes is less likely than not.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'err', head:'Common error', html:'Using $\\lambda=12$ with $t=3$. That reads $3$ hours: $1-e^{-36}$. The rate and the time must share one unit.'}]} ], {steps:3}),

slide('m4-memoryless', 'The memoryless property', E45,
  'State and prove the memoryless property of an exponential random variable.',
  'memoryless property exponential conditional probability battery wait uniform contrast',
  {t:'fig', frame:true, grow:true, svg:figMemory,
    caption:'A battery life $T$, exponential with mean $4$ years. Given $T>3$ (amber), the chance of $T>5$ (green) equals the chance a new battery lasts $2$ years.'},
  [ {t:'eq', label:'Memoryless', tex:'P(X>t+h\\mid X>t)=P(X>h),\\quad t,h\\ge0'},
    {t:'eq', label:'Proof', tex:'\\frac{P(X>t+h)}{P(X>t)}=\\frac{e^{-\\lambda(t+h)}}{e^{-\\lambda t}}=e^{-\\lambda h}=P(X>h)'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'warn', head:'The conditioning', html:'$\\{X>t+h\\}$ lies inside $\\{X>t\\}$, and $P(X>t)>0$.'},
      {t:'note', kind:'err', head:'Not every variable', html:'A wait uniform on $[0,10]$ min fails: $P(T>8\\mid T>5)=0.4$, while $P(T>3)=0.7$.'}]},
    {t:'reveal', at:2, items:[
      given('m4-memoryless', 'The battery, mean life $4$ years, has already lasted $3$ years.<div class="nsep"></div>The chance it lasts $2$ more years is',
        ['$e^{-0.5}\\approx0.6065$','$e^{-1.25}\\approx0.2865$','$0.5$'], 0, 'The past does not count: $P(T>2)=e^{-2/4}$.')]} ]),

realGallery({ id:'m4-real-families', nav:'Uniform and exponential around us', title:'Uniform and exponential around us', eyebrow:E45,
  objective:'Recognise uniform and exponential models in everyday quantities.',
  keywords:'examples uniform exponential phase call gaps rounding error lamp life',
  figs:g45,
  notes:[
    {t:'note', kind:'def', head:'Uniform', html:'A uniform model says every value in an interval is equally likely, as for a phase or a rounding error.'},
    {t:'note', kind:'warn', head:'Exponential', html:'An exponential model fits a waiting time or a life with no ageing: what is left does not depend on what has passed.'}
  ]}),

labScene('m4-lab-families', 'Uniform, exponential and memory', E45,
  'Change the parameters of a uniform or an exponential variable and test the memoryless property.',
  'laboratory uniform exponential parameters interval probability memoryless conditional',
  'Choose a family and its parameters. In shape mode, move $c$ and $d$. In memory mode, move the wait $t$ and the horizon $h$ and compare the two probabilities.', 'FC'),

codeScene('m4-code-families', 'Uniform and exponential families', E45,
  'Check the uniform and exponential formulas by simulation and test memorylessness in a program.',
  'code matlab python program uniform exponential simulation units memoryless'),

/* ---------------------------------------------------------------- 4.6 ---- */
slide('m4-gauss', 'Gaussian random variables', E46,
  'Use the Gaussian PDF and its parameters, the mean and the standard deviation.',
  'gaussian normal random variable pdf mean standard deviation bell curve parameters',
  {t:'fig', frame:true, grow:true, svg:figBells,
    caption:'Gaussian densities with $\\mu=0$ and $\\sigma=0.5$, $1$, $2$, and one with $\\mu=3$, $\\sigma=1$. The mean moves the bell; $\\sigma$ sets its width.'},
  [ {t:'eq', label:'Gaussian $(\\mu,\\sigma)$, $\\sigma>0$', tex:'f_X(x)=\\frac{1}{\\sqrt{2\\pi\\sigma^{2}}}\\,e^{-(x-\\mu)^{2}/2\\sigma^{2}}'},
    {t:'note', kind:'def', head:'Parameters', html:'$E[X]=\\mu$ and $\\operatorname{Var}[X]=\\sigma^{2}$, so $\\sigma$ is the standard deviation. Many books write $N(\\mu,\\sigma^{2})$ for Gaussian $(\\mu,\\sigma)$.'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'err', head:'Common error', html:'Reading the second parameter as the variance. Gaussian $(3,4)$ has $\\sigma=4$ and variance $16$.'}]},
    {t:'reveal', at:2, items:[
      given('m4-gauss', '$X$ is Gaussian with mean $5$ and variance $9$.<div class="nsep"></div>In the form Gaussian $(\\mu,\\sigma)$ it is',
        ['$(5,9)$','$(5,3)$','$(9,5)$'], 1, '$\\sigma=\\sqrt9=3$.')]} ]),

slide('m4-gauss-lin', 'A linear function of a Gaussian', E46,
  'Find the parameters of aX + b for a Gaussian X.',
  'gaussian linear transformation scale shift mean standard deviation',
  {t:'fig', frame:true, svg:figLin,
    caption:'Left: $X$ Gaussian $(10,2)$. Right: $Y=3X-4$, Gaussian $(26,6)$. The bell keeps its shape. Its centre and width change.'},
  [ {t:'eq', label:'Linear function', tex:'Y=aX+b \\text{ is Gaussian } (a\\mu+b,\\ |a|\\sigma),\\quad a\\ne0'},
    {t:'note', kind:'def', head:'Mean and spread', html:'$E[Y]=aE[X]+b$ and $\\operatorname{Var}[Y]=a^{2}\\sigma^{2}$, as for any random variable. The new fact is that $Y$ is again Gaussian.'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'warn', head:'A negative scale', html:'$Y=-X$ is Gaussian $(-10,2)$. The standard deviation is $|a|\\sigma$, never negative. For $a=0$, $Y=b$ is a constant.'}]},
    {t:'reveal', at:2, items:[
      given('m4-gauss-lin', '$X$ is Gaussian $(10,2)$ and $Y=0.5X+1$.<div class="nsep"></div>$Y$ is Gaussian',
        ['$(6,1)$','$(6,2)$','$(5,1)$'], 0, '$0.5(10)+1=6$ and $0.5\\times2=1$.')]} ]),

slide('m4-phi', 'The standard normal CDF', E46,
  'Read the standard normal CDF Φ from a table and use its symmetry and Q(z).',
  'standard normal phi table symmetry complementary cdf Q function',
  {t:'fig', frame:true, grow:true, svg:figPhi, frames:{labels:['$\\Phi(1.25)$','$\\Phi(-1.25)=Q(1.25)$']},
    caption:'The standard normal density. Frame 1: the area left of $1.25$ is $\\Phi(1.25)$. Frame 2: the two tails beyond $\\pm1.25$ have equal areas.'},
  [ {t:'eq', label:'Standard normal $Z$, Gaussian $(0,1)$', tex:'\\Phi(z)=P(Z\\le z)=\\frac1{\\sqrt{2\\pi}}\\int_{-\\infty}^{z}e^{-u^{2}/2}\\,du'},
    {t:'note', kind:'def', head:'A table', html:'$\\Phi$ has no closed form, so it is read from a table, given for $z\\ge0$. Symmetry gives $\\Phi(-z)=1-\\Phi(z)$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Complementary CDF', tex:'Q(z)=P(Z>z)=1-\\Phi(z)'}]},
    {t:'reveal', at:2, items:[
      given('m4-phi', '$\\Phi(1.25)\\approx0.8944$ from the table.<div class="nsep"></div>What is $\\Phi(-1.25)$?',
        ['$0.1056$','$0.8944$','$-0.8944$'], 0, '$1-0.8944=0.1056$, which is also $Q(1.25)$.')]} ]),

slide('m4-standardise', 'Probabilities of any Gaussian', E46,
  'Standardise a Gaussian random variable and find interval probabilities with Φ.',
  'standardise z score gaussian cdf phi interval probability resistor',
  {t:'fig', frame:true, grow:true, svg:figResistor,
    caption:'A resistance $R$, Gaussian with mean $100\\,\\Omega$ and $\\sigma=2\\,\\Omega$. The green area is $P(97<R\\le103)$.'},
  [ {t:'eq', label:'Standardise', tex:'\\begin{aligned}F_X(x)&=\\Phi\\!\\left(\\tfrac{x-\\mu}{\\sigma}\\right)\\\\P(a<X\\le b)&=\\Phi\\!\\left(\\tfrac{b-\\mu}{\\sigma}\\right)-\\Phi\\!\\left(\\tfrac{a-\\mu}{\\sigma}\\right)\\end{aligned}'},
    {t:'note', kind:'def', head:'Standard normal', html:'$Z=(X-\\mu)/\\sigma$ is Gaussian $(0,1)$ by the linear rule. So $X\\le x$ exactly when $Z\\le(x-\\mu)/\\sigma$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'The resistor', tex:'\\begin{aligned}P(97<R\\le103)&=\\Phi(1.5)-\\Phi(-1.5)\\\\&=2\\Phi(1.5)-1\\\\&\\approx2(0.9332)-1=0.8664\\end{aligned}'}]},
    {t:'reveal', at:2, items:[
      given('m4-standardise', 'The resistor of the figure, with $Q(z)=P(Z>z)$ and $\\Phi(2)\\approx0.97725$.<div class="nsep"></div>What is $P(R>104)$?',
        ['$0.02275$','$0.97725$','$0.0455$'], 0, '$z=(104-100)/2=2$, and $Q(2)=1-0.97725$.')]} ]),

slide('m4-sigma', 'One, two and three standard deviations', E46,
  'State the share of a Gaussian within one, two and three standard deviations of its mean.',
  'gaussian standard deviations 68 95 99.7 three sigma event Q table',
  {t:'fig', frame:true, grow:true, svg:figSigma,
    caption:'The standard normal with the bands $\\pm1$, $\\pm2$, $\\pm3$. Each band holds $2\\Phi(k)-1$ of the probability.'},
  [ {t:'eq', label:'Within $k$ standard deviations', tex:'\\begin{aligned}P(|X-\\mu|\\le k\\sigma)&=P(-k\\le Z\\le k)=\\Phi(k)-\\Phi(-k)\\\\&=\\Phi(k)-\\big(1-\\Phi(k)\\big)=2\\Phi(k)-1\\end{aligned}',
      note:'Take $k\\ge0$ and divide by $\\sigma$, so $Z=(X-\\mu)/\\sigma$. Then use $\\Phi(-k)=1-\\Phi(k)$.'},
    {t:'note', kind:'def', head:'Three values', html:'For $k=1,2,3$: about $0.6827$, $0.9545$ and $0.9973$. These hold for every Gaussian. For other densities they need not hold.'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'warn', head:'From the table', html:'The table gives $2(0.8413)-1=0.6826$ for $k=1$, because the table rounds. A three-sigma event has $Q(3)\\approx0.00135$, with $Q(z)=P(Z>z)$.'}]},
    {t:'reveal', at:2, items:[
      given('m4-sigma', '$X$ is Gaussian with mean $50$ and $\\sigma=5$.<div class="nsep"></div>$P(40<X\\le60)$ is about',
        ['$0.6827$','$0.9545$','$0.9973$'], 1, '$40$ and $60$ are two standard deviations from the mean.')]} ]),

slide('m4-ex-noise', 'Worked example: noise and a wrong decision (1/2)', EW,
  'Find the chance that Gaussian noise flips a received symbol, using Q.',
  'worked example gaussian noise symbol error Q function receiver additive',
  {t:'fig', frame:true, grow:true, svg:figNoise,
    caption:'The symbol $+1$ V plus Gaussian noise with $\\sigma=0.5$ V. The receiver decides $-1$ when the value falls below $0$: the red area.'},
  [ given('m4-ex-noise', 'A symbol $+1$ V is sent and noise $N$, Gaussian $(0,\\sigma)$, is added. The receiver decides $-1$ when $1+N<0$.<div class="nsep"></div>Find the error probability for $\\sigma=0.5$ and $\\sigma=0.25$, with $Q(z)=P(Z>z)$.',
      ['$Q(2)$','$Q(0.5)$','$\\Phi(2)$'], 0, 'The noise must fall below $-1$, which is $2$ standard deviations.', 'Predict the form for $\\sigma=0.5$.'),
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 1 · The error event', tex:'\\{1+N<0\\}=\\{N<-1\\}',
        note:'The receiver errs when the noise pushes the received value below $0$.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 2 · Standardise the noise', tex:'P(N<-1)=P\\Big(Z<-\\frac1\\sigma\\Big)=\\Phi\\Big(-\\frac1\\sigma\\Big)=Q\\Big(\\frac1\\sigma\\Big)',
        note:'$Z=N/\\sigma$ is Gaussian $(0,1)$, and $\\Phi(-z)=1-\\Phi(z)=Q(z)$.'}]} ]),

slide('m4-ex-noise-b', 'Worked example: noise and a wrong decision (2/2)', EW,
  'Evaluate the error probability for two noise levels and compare them.',
  'worked example gaussian noise q function error probability compare',
  {t:'fig', frame:true, grow:true, svg:figNoise, caption:'The received value $1+N$. The red area below $0$ is the error probability.'},
  [ {t:'eq', label:'Step 3 · $\\sigma=0.5$', tex:'Q\\Big(\\frac1{0.5}\\Big)=Q(2)=1-\\Phi(2)\\approx1-0.97725=0.02275',
      note:'Read $\\Phi(2)$ from the table.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 4 · $\\sigma=0.25$', tex:'Q\\Big(\\frac1{0.25}\\Big)=Q(4)\\approx3.17\\times10^{-5}',
        note:'$\\Phi(4)$ is too close to $1$ for the table, so use a table of $Q$.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'ok', head:'Check', html:'$0.02275/(3.17\\times10^{-5})\\approx718$. Halving the noise cuts the errors by a factor near $700$.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'err', head:'Common error', html:'Dividing by the variance: $1/\\sigma^{2}=4$ for $\\sigma=0.5$. Standardise with $\\sigma$, not $\\sigma^{2}$.'}]} ], {steps:3}),

realGallery({ id:'m4-real-gauss', nav:'Gaussians around us', title:'Gaussians around us', eyebrow:E46,
  objective:'Recognise Gaussian models of noise and measurement and compute their probabilities.',
  keywords:'examples gaussian noise resistor test score sensor offset Q phi',
  figs:g46,
  notes:[
    {t:'note', kind:'def', head:'A common model', html:'Noise, manufacturing spread and measurement error are often modelled as Gaussian. The model is checked against data.'},
    {t:'note', kind:'warn', head:'Standardise first', html:'Every probability above comes from $z=(x-\\mu)/\\sigma$ and the table of $\\Phi$ or $Q$.'}
  ]}),

labScene('m4-lab-gauss', 'Gaussian areas and the table', E46,
  'Move the mean and the standard deviation of a Gaussian and read its areas from the standard normal table.',
  'laboratory gaussian mean standard deviation standardise phi table Q tail',
  'Set $\\mu$, $\\sigma$ and an event. Watch the area under $f_X$ and the same area under the standard normal, between the standardised limits.', 'GS'),

codeScene('m4-code-gauss', 'Gaussian random variables', E46,
  'Compute Φ and Q without a toolbox and check Gaussian probabilities by simulation in a program.',
  'code matlab python program gaussian phi erfc Q simulation resistor sigma'),

/* ---------------------------------------------------------------- 4.7 ---- */
{ id:'m4-chain', module:'M4', nav:'From a CDF to a mean and a spread', title:'From a CDF to a mean and a spread',
  objective:'Follow one problem through the module: CDF, PDF, areas, mean and variance.',
  keywords:'summary chain method cdf pdf area expected value variance family',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 4 · Summary'},
  {t:'title', text:'From a CDF to a mean and a spread'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figChain,
      caption:'The tools of the module, in the order a problem uses them. Each box names the section where the tool is built.'}
  ], right:[
    {t:'note', kind:'def', head:'Method', html:'<ol class="steps"><li>Say what $X$ measures and over which interval.</li><li>Get $F_X$, or $f_X$ with its constant from total area $1$.</li><li>Find probabilities as areas, or as differences of $F_X$.</li><li>Integrate for $E[X]$ and $E[X^{2}]$, then $\\operatorname{Var}[X]=E[X^{2}]-(E[X])^{2}$.</li></ol>'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'warn', head:'Check', html:'The density is not negative and has area $1$. The CDF is continuous and ends at $1$. The mean lies inside the range.'}]},
    {t:'reveal', at:2, items:[
      given('m4-chain', '$X$ is uniform on $[0,6]$.<div class="nsep"></div>What is $\\operatorname{Var}[X]$?',
        ['$3$','$6$','$12$'], 0, '$(6-0)^{2}/12=3$.')]}
  ]}
]},

{ id:'m4-families', module:'M4', nav:'The three families at a glance', title:'The three families at a glance',
  objective:'Collect the range, PDF, CDF, mean and variance of the uniform, exponential and Gaussian families.',
  keywords:'summary table families uniform exponential gaussian pdf cdf mean variance',
  budget:'a reference table of the three families, each drawn in sections 4.5 and 4.6',
  slide:true, steps:0, blocks:[
  {t:'eyebrow', text:'Module 4 · Summary'},
  {t:'title', text:'The three families at a glance'},
  {t:'eq', label:'Range, PDF, CDF, mean and variance', tex:'\\begin{array}{llllll}\\text{family} & S_X & f_X(x) & F_X(x) & E[X] & \\operatorname{Var}[X]\\\\[4pt]\\hline\\\\[-8pt]'
    +'\\text{uniform }(a,b) & [a,b) & \\tfrac1{b-a} & \\tfrac{x-a}{b-a} & \\tfrac{a+b}2 & \\tfrac{(b-a)^{2}}{12}\\\\[8pt]'
    +'\\text{exponential }(\\lambda) & [0,\\infty) & \\lambda e^{-\\lambda x} & 1-e^{-\\lambda x} & \\tfrac1\\lambda & \\tfrac1{\\lambda^{2}}\\\\[8pt]'
    +'\\text{Gaussian }(\\mu,\\sigma) & (-\\infty,\\infty) & \\tfrac{1}{\\sqrt{2\\pi\\sigma^{2}}}e^{-(x-\\mu)^{2}/2\\sigma^{2}} & \\Phi\\!\\left(\\tfrac{x-\\mu}\\sigma\\right) & \\mu & \\sigma^{2}\\end{array}'},
  {t:'note', kind:'warn', head:'Using the table', html:'The CDF column holds on the range. Below it $F_X=0$ and above it $F_X=1$. Each row holds only when the model behind the family holds.'}
]},

{ id:'m4-quick', module:'M4', nav:'Quick check', title:'Quick check',
  objective:'Check the module ideas with six short predictions.',
  keywords:'quick check predict probability zero density endpoints expected value memoryless gaussian',
  budget:'a set of six prediction cards. The questions carry no figure',
  slide:true, steps:0, blocks:[
  {t:'eyebrow', text:'Module 4 · Quick check'},
  {t:'title', text:'Quick check'},
  {t:'grid', cols:3, gap:'22px 20px', style:'flex:1;grid-auto-rows:1fr;padding-bottom:8px', items:[
    [{t:'note', kind:'def', head:'A single value', html:'$X$ is continuous. $P(X=2)$ is',
      ask:{key:'m4-qc0', choices:['$0$','$f_X(2)$','$F_X(2)$'], answer:0,
        why:'A continuous CDF has no jumps.'}}],
    [{t:'note', kind:'def', head:'Density', html:'$X$ is uniform on $[0,0.25]$. Its density is',
      ask:{key:'m4-qc1', choices:['$0.25$','$1$','$4$'], answer:2,
        why:'Area $1$ over a width $0.25$ needs height $4$.'}}],
    [{t:'note', kind:'def', head:'Endpoints', html:'$X$ is continuous and $P(1\\le X\\le2)=0.3$. $P(1<X<2)$ is',
      ask:{key:'m4-qc2', choices:['$0.3$','less than $0.3$','unknown'], answer:0,
        why:'The two endpoints have probability $0$.'}}],
    [{t:'note', kind:'def', head:'Expected value', html:'$X$ is uniform on $[0,2]$, so $E[X]=1$. $E[X^{2}]$ is',
      ask:{key:'m4-qc3', choices:['$1$','$4/3$','$2$'], answer:1,
        why:'$\\int_0^2 x^{2}/2\\,dx=4/3$, not $(E[X])^{2}=1$.'}}],
    [{t:'note', kind:'def', head:'Memoryless', html:'A wait is exponential with mean $5$ min, and you have waited $10$. The chance of $5$ more is',
      ask:{key:'m4-qc4', choices:['$e^{-1}\\approx0.3679$','$e^{-3}\\approx0.0498$','$0.5$'], answer:0,
        why:'$P(T>5)=e^{-5/5}$, whatever has passed.'}}],
    [{t:'note', kind:'def', head:'Gaussian', html:'The share of a Gaussian within $2\\sigma$ of its mean is about',
      ask:{key:'m4-qc5', choices:['$0.6827$','$0.9545$','$0.9973$'], answer:1,
        why:'$2\\Phi(2)-1\\approx0.9545$.'}}]
  ]}
]},

{ id:'m4-synth', module:'M4', nav:'Summary', title:'Module 4 summary',
  objective:'Collect the results this module contributes to the rest of the course.',
  keywords:'summary continuous random variable cdf pdf expected value variance uniform exponential gaussian recall',
  dark:true, steps:1, blocks:[
  {t:'eyebrow', text:'Module 4 · Summary'},
  {t:'title', text:'Module 4 summary'},
  {t:'raw', html:()=>RECALL.deck('m4', [
    {q:'When is $X$ a continuous random variable?', a:'When its CDF $F_X(x)=P(X\\le x)$ is a continuous function. Then $P(X=x)=0$ for every $x$.'},
    {q:'How does the CDF give interval probabilities?', a:'$P(x_1<X\\le x_2)=F_X(x_2)-F_X(x_1)$. For a continuous $X$ the endpoints do not matter.'},
    {q:'What is the PDF, and what are its properties?', a:'$f_X(x)=dF_X(x)/dx$. It is not negative, $F_X(x)=\\int_{-\\infty}^{x}f_X(u)\\,du$, and its total area is $1$.'},
    {q:'How is a probability found from the PDF?', a:'As an area: $P(x_1<X\\le x_2)=\\int_{x_1}^{x_2}f_X(x)\\,dx$. A value of $f_X$ is a density, not a probability.'},
    {q:'What are $E[X]$ and $E[g(X)]$?', a:'$E[X]=\\int x f_X(x)\\,dx$ and $E[g(X)]=\\int g(x)f_X(x)\\,dx$. In general $E[g(X)]\\ne g(E[X])$.'},
    {q:'What are the variance shortcut and the linear rule?', a:'$\\operatorname{Var}[X]=E[X^{2}]-\\mu_X^{2}$ and $\\operatorname{Var}[aX+b]=a^{2}\\operatorname{Var}[X]$.'},
    {q:'What are the uniform $(a,b)$ mean and variance?', a:'$E[X]=(a+b)/2$ and $\\operatorname{Var}[X]=(b-a)^{2}/12$, with density $1/(b-a)$ on the interval.'},
    {q:'What does the exponential $(\\lambda)$ model give?', a:'$F_X(x)=1-e^{-\\lambda x}$ for $x\\ge0$, mean $1/\\lambda$, and $P(X>t+h\\mid X>t)=P(X>h)$.'},
    {q:'How is a Gaussian probability found?', a:'Standardise: $P(a<X\\le b)=\\Phi((b-\\mu)/\\sigma)-\\Phi((a-\\mu)/\\sigma)$, and $Q(z)=P(Z>z)=1-\\Phi(z)$.'},
    {q:'What are the quantile and the median?', a:'The $q$-quantile is a value $a$ with $F_X(a)=q$. The median is the $1/2$-quantile.'}
  ], {cols:2})}
]},

{ id:'m4-projects', module:'M4', nav:'Projects to try', title:'Projects to try',
  objective:'Offer three optional projects that use the module on simulated experiments.',
  keywords:'projects matlab python simulation histogram density exponential memoryless gaussian noise error rate',
  dark:true, steps:0, blocks:[
  {t:'eyebrow', text:'Module 4 · Projects'},
  {t:'title', text:'Projects to try'},
  {t:'raw', html:()=>PROJECTS.deck('m4', [
    {title:'A histogram becomes a density',
     aim:'Simulate the larger of two spins many times and compare a scaled histogram with the density $2y$.',
     learn:['The PDF as probability per unit length.','Why a histogram must be scaled by the bin width.','How the fit improves with more samples.'],
     steps:['Draw $10^{4}$ pairs of uniform $(0,1)$ numbers with a fixed seed and keep the larger of each pair.',
            'Make a histogram with $20$ bins and divide each count by $n$ times the bin width.',
            'Plot it over $f_Y(y)=2y$ and print the largest gap between the two.',
            'Repeat with $10^{3}$ and $10^{5}$ pairs.'],
     look:'The scaled bars sit on the line $2y$. The largest gap shrinks as the number of pairs grows.'},
    {title:'Waiting with no memory',
     aim:'Simulate exponential waiting times and test the memoryless property against a uniform wait.',
     learn:['The exponential CDF and tail.','Conditional probability from simulated data.','Why the uniform wait has memory.'],
     steps:['Draw $10^{5}$ exponential waits with mean $5$ min, using $-5\\ln U$ for uniform $U$.',
            'Among waits longer than $t=4$, count the share longer than $t+h=7$. Compare it with the share of all waits longer than $3$.',
            'Repeat with waits uniform on $[0,10]$.',
            'Plot both shares against $t$ for a fixed $h=3$.'],
     look:'For the exponential the two shares agree for every $t$. For the uniform the conditional share falls as $t$ grows.'},
    {title:'Noise and bit errors',
     aim:'Send random $\\pm1$ symbols through Gaussian noise and compare the error rate with $Q(1/\\sigma)$.',
     learn:['Standardising a Gaussian.','The function $Q(z)=P(Z>z)$.','How fast the error rate falls as the noise shrinks.'],
     steps:['Draw $10^{6}$ symbols, each $+1$ or $-1$ with probability $1/2$, and add Gaussian noise $(0,\\sigma)$.',
            'Decide $+1$ when the received value is positive and count the errors.',
            'Do this for $\\sigma=0.3,0.4,\\dots,1$ and plot the error rate on a log scale.',
            'Plot $Q(1/\\sigma)$ from $\\operatorname{erfc}$ on the same axes.'],
     look:'The simulated error rates lie on the curve $Q(1/\\sigma)$. At small $\\sigma$ few errors occur, so more symbols are needed.'}
  ])}
]}
];

window.SCENES_M4 = SC;
})();
