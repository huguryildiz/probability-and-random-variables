/* ==========================================================================
   Module 3 — Discrete random variables.

   Textbook Chapter 3: random variables, the PMF, the six families, the CDF,
   expected value, derived random variables, their expected values, and the
   variance. The order of ideas follows the lecture notes, weeks 3 and 4;
   every story and every number is new.

   Colour roles as in Modules 1 and 2: an observed value or event takes C.h,
   a result C.out, a failure C.err, a generic value C.in, a second variable
   C.mid.
   ========================================================================== */
(function(){
const P = PLOT, C = P.COL;
const TX = (s, o) => P.texName(s, o);
const { tint, widen, treeG, pmf, cdf, urng } = PFIG;
const SVG = (W, H, g) => `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" role="img" font-family="Inter,-apple-system,sans-serif">${g.join('')}</svg>`;
/* n choose k, exact for the sizes used here, and the family PMFs */
const comb = (n, k) => { if(k<0 || k>n) return 0; let r = 1; for(let i=1;i<=k;i++) r = r*(n-k+i)/i; return Math.round(r); };
const fact = n => n <= 1 ? 1 : n*fact(n-1);
const binP = (n, p, x) => comb(n,x)*Math.pow(p,x)*Math.pow(1-p,n-x);
const geoP = (p, x) => p*Math.pow(1-p,x-1);
const pasP = (k, p, x) => comb(x-1,k-1)*Math.pow(p,k)*Math.pow(1-p,x-k);
const poiP = (a, x) => Math.pow(a,x)*Math.exp(-a)/fact(x);
const range = (a, b) => { const r = []; for(let x=a;x<=b;x++) r.push(x); return r; };
/* two panels side by side, each its own plot */
const pair = (a, b) => `<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;align-items:end">${a}${b}</div>`;

/* A gallery of four everyday cases closing a section: the figures in a 2×2
   grid, and the cards beside them revealed one at a time. */
function realGallery(cfg){
  return { id:cfg.id, module:'M3', nav:cfg.nav, title:cfg.title,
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
  return { id, module:'M3', nav:`Laboratory {lab} · ${name}`, title:`Laboratory {lab} · ${name}`,
    objective, keywords, slide:true, steps:0, blocks:[
    {t:'eyebrow', text:eyebrow},
    {t:'title', text:`Laboratory {lab} · ${name}`},
    {t:'lede', text:lede},
    {t:'lab', id:key}
  ]};
}
/* A code page: the bank of programs for one section. */
function codeScene(id, name, eyebrow, objective, keywords){
  return { id, module:'M3', nav:`Code · ${name}`, title:`${name} in code`,
    objective, keywords, slide:true, steps:0, budget:'a code page: the program draws its own figure', blocks:[
    {t:'eyebrow', text:eyebrow},
    {t:'title', text:`${name} in code`},
    {t:'raw', html:()=>CODEBANK.page(id)}
  ]};
}

/* ---- shared models of the module -------------------------------------- */
/* The sum of two four-sided dice: values 2..8, counts 1,2,3,4,3,2,1 of 16. */
const SUMX = range(2,8), SUMN = [1,2,3,4,3,2,1];
const SUMP = SUMN.map(n=>n/16), SUML = SUMN.map(n=>`\\tfrac{${n}}{16}`);
/* A PMF known up to a constant: c/x on {1,2,3,6}, so c = 1/2. */
const CX = [1,2,3,6], CP = [1/2,1/4,1/6,1/12], CL = ['\\tfrac12','\\tfrac14','\\tfrac16','\\tfrac1{12}'];
/* A part tested at most three times, stopping at the first failure; each
   test passed with probability 0.9. X counts the tests passed. */
const TX_ = [0,1,2,3], TP = [0.1,0.09,0.081,0.729], TL = ['0.1','0.09','0.081','0.729'];
/* Hours parked and the fee: 3 for the first hour, 2 for each further hour,
   at most 9. */
const HX = [1,2,3,4,5], HP = [0.3,0.25,0.2,0.15,0.1], FEE = x => Math.min(3+2*(x-1), 9);

/* ---- 3.1 figures ------------------------------------------------------ */
/* Two four-sided dice in a 4×4 grid, each cell holding the sum. `mark(i,j)`
   returns a colour key for a cell, or null. */
function figDice4(mark, title){
  const c = 70, X0 = 120, Y0 = 30, W = 600, H = Y0 + 4*c + 76, g = [];
  for(let i=1;i<=4;i++) for(let j=1;j<=4;j++){
    const k = mark ? mark(i,j) : null, x = X0 + (i-1)*c, y = Y0 + (4-j)*c;
    g.push(`<rect x="${x+3}" y="${y+3}" width="${c-6}" height="${c-6}" rx="5" ${k ? tint(C[k],0.30) : `fill="${C.plate}"`} stroke="${k ? C[k] : C.rule}" stroke-width="${k ? 1.9 : 1.2}"/>`);
    g.push(TX(String(i+j), {xMid:x+c/2, baseline:y+c/2+8, size:22, color:k ? C.ink : C.muted, figW:W}));
  }
  for(let i=1;i<=4;i++){
    g.push(TX(String(i), {xMid:X0+(i-0.5)*c, baseline:Y0+4*c+26, size:16, color:C.muted, figW:W}));
    g.push(TX(String(i), {xRight:X0-12, baseline:Y0+(4-i+0.5)*c+6, size:16, color:C.muted, figW:W}));
  }
  g.push(TX('\\text{first die}', {xMid:X0+2*c, baseline:Y0+4*c+58, size:16, color:C.ink, figW:W}));
  g.push(`<g transform="translate(46 ${Y0+2*c}) rotate(-90)">${TX('\\text{second die}', {xMid:0, baseline:6, size:16, color:C.ink, figW:W})}</g>`);
  if(title) g.push(TX(title, {xLeft:X0+4*c+26, baseline:Y0+2*c+8, size:22, color:C.out, figW:W}));
  return SVG(W, H, g);
}
/* Frames of the events {X = 5} and {X <= 3} on the grid. */
function figEvents(v){
  const f = v && v.frame!=null ? Math.round(v.frame) : 0;
  return f===0 ? figDice4((i,j)=> i+j===5 ? 'h' : null, '\\{X=5\\}')
               : figDice4((i,j)=> i+j<=3 ? 'out' : null, '\\{X\\le3\\}');
}

/* Three ranges on number lines: a finite set, a countable list without end,
   and an interval. */
function figRanges(){
  const W = 640, H = 360, g = [], L = 60, R = 600;
  const row = (y, name, sub, draw) => {
    g.push(TX(name, {xLeft:L-20, baseline:y-34, size:17, color:C.ink, figW:W}));
    g.push(TX(sub, {xRight:R+20, baseline:y-34, size:15, color:C.muted, figW:W}));
    g.push(`<line x1="${L-20}" y1="${y}" x2="${R+20}" y2="${y}" stroke="${C.axis}" stroke-width="1.4"/>`);
    draw(y);
  };
  const sx = v => L + v*(R-L)/9;
  row(80, '\\text{sum of two dice}', 'S_X=\\{2,\\dots,8\\}', y=>{ for(let v=2;v<=8;v++){
    g.push(`<circle cx="${sx(v)}" cy="${y}" r="7" fill="${C.in}"/>`);
    g.push(TX(String(v), {xMid:sx(v), baseline:y+30, size:15, color:C.muted, figW:W})); } });
  row(200, '\\text{tests until a failure}', 'S_N=\\{1,2,3,\\dots\\}', y=>{ for(let v=1;v<=8;v++){
    g.push(`<circle cx="${sx(v)}" cy="${y}" r="7" fill="${C.mid}"/>`);
    g.push(TX(String(v), {xMid:sx(v), baseline:y+30, size:15, color:C.muted, figW:W})); }
    g.push(TX('\\cdots', {xMid:sx(9), baseline:y+6, size:20, color:C.mid, figW:W})); });
  row(320, '\\text{a waiting time}', 'S_T=[0,\\infty)', y=>{
    g.push(`<line x1="${sx(0)}" y1="${y}" x2="${R+14}" y2="${y}" stroke="${C.err}" stroke-width="6" stroke-linecap="round"/>`);
    g.push(`<circle cx="${sx(0)}" cy="${y}" r="7" fill="${C.err}"/>`); });
  return SVG(W, H, g);
}

/* ---- 3.2 figures ------------------------------------------------------ */
const figSum = key => pmf({xs:SUMX, ps:SUMP, labs:true, pl:SUML, key, yr:[0,0.33], yticks:[0,0.125,0.25],
  axes:{ytickfmt:v=>v===0?'0':v===0.125?'1/8':'1/4'}});
const figConst = key => pmf({xs:CX, ps:CP, labs:true, pl:CL, key, xr:[0,7], xticks:[0,1,2,3,4,5,6,7], yr:[0,0.74], yticks:[0,0.25,0.5]});
/* The tests tree: a pass (P) carries 0.9, a failure (F) 0.1; testing stops
   at the first failure or after three tests. */
const TESTS = dark => treeG({w:640, h:400, dark, root:{kids:[
  {lab:'F', p:'0.1', leaf:'0.1', hi:'err'},
  {lab:'P', p:'0.9', kids:[
    {lab:'F', p:'0.1', leaf:'0.09', hi:'err'},
    {lab:'P', p:'0.9', kids:[
      {lab:'F', p:'0.1', leaf:'0.081', hi:'err'},
      {lab:'P', p:'0.9', leaf:'0.729', hi:'out'}]}]}]}});
const figTestsPmf = o => pmf(Object.assign({xs:TX_, ps:TP, labs:true, pl:TL, xr:[-0.8,3.8], yr:[0,0.92], yticks:[0,0.25,0.5,0.75]}, o));

/* ---- 3.3 figures ------------------------------------------------------ */
const figGeo = () => { const xs = range(1,10);
  return pmf({xs, ps:xs.map(x=>geoP(0.3,x)), key:x=> x===3 ? 'out' : null, yr:[0,0.37], yticks:[0,0.1,0.2,0.3], xr:[0.2,10.8]}); };
const figBin = () => { const xs = range(0,8);
  return pmf({xs, ps:xs.map(x=>binP(8,0.25,x)), key:x=> x===2 ? 'out' : null, yr:[0,0.38], yticks:[0,0.1,0.2,0.3]}); };
const figPas = () => { const xs = range(3,12);
  return pmf({xs, ps:xs.map(x=>pasP(3,0.5,x)), key:x=> x===5 ? 'out' : null, yr:[0,0.24], yticks:[0,0.1,0.2], xr:[2.2,12.8]}); };
const figPoi = (a, key, n) => { const xs = range(0, n||10);
  return pmf({xs, ps:xs.map(x=>poiP(a,x)), key, yr:[0, Math.max(...xs.map(x=>poiP(a,x)))*1.25], ytarget:4}); };
const figBernUnif = () => pair(
  pmf({w:300, h:340, xs:[0,1], ps:[0.7,0.3], labs:true, pl:['1-p','p'], xr:[-0.8,1.8], yr:[0,0.9], yticks:[0,0.3,0.7]}),
  pmf({w:300, h:340, xs:range(3,8), ps:range(3,8).map(()=>1/6), labs:false, key:()=>'mid', xr:[2.2,8.8], yr:[0,0.25], yticks:[0,1/6], axes:{ytickfmt:v=>v===0?'0':'1/6'}}));

/* ---- 3.4 figures ------------------------------------------------------ */
const figCdfC = o => cdf(Object.assign({xs:CX, ps:CP, xr:[-0.5,7.5], xticks:[0,1,2,3,4,5,6,7], yticks:[0,0.5,0.75,1],
  axes:{ytickfmt:v=>v===0?'0':v===0.5?'1/2':v===0.75?'3/4':'1'}}, o));
function figCdfProps(){
  return figCdfC({jumps:true, extra:a=>{
    [['\\tfrac12',1,0.25],['\\tfrac14',2,0.625],['\\tfrac16',3,0.83],['\\tfrac1{12}',6,0.955]].forEach(([t,x,y])=>
      a.note(x-0.16, y, t, {tex:true, anchor:'end', color:C.h, fs:15}));
  }});
}
const figCdfInterval = () => figCdfC({key:i=> i===1 || i===2 ? 'out' : null, upto:3, extra:a=>{
  a.vline(1, {color:C.h, dash:'5 4', width:1.6}); a.vline(3, {color:C.h, dash:'5 4', width:1.6});
  a.note(2, 1.05, '(1,3]', {tex:true, anchor:'middle', color:C.h, fs:16}); }});
const EXCX = [0,1,2,4], EXCP = [0.2,0.3,0.4,0.1];
/* Geometric (0.2): the staircase 1 - 0.8^floor(x), the wrong smooth curve
   1 - 0.8^x dashed in red, and the value at x = 3.5. */
const figGeoCdf = () => { const xs = range(1,12);
  return cdf({xs, ps:xs.map(x=>geoP(0.2,x)), xr:[0,12.8], xticks:[0,2,4,6,8,10,12], yticks:[0,0.5,1], extra:a=>{
    a.curve(x=> x < 1 ? NaN : 1-Math.pow(0.8,x), {color:C.err, dash:'6 5', width:1.6});
    a.point(3.5, 1-Math.pow(0.8,3), {color:C.out, r:6});
    a.note(3.7, 0.33, 'F_X(3.5)=0.488', {tex:true, anchor:'start', color:C.out, fs:16}); }}); };
const figCdfEx = () => cdf({xs:EXCX, ps:EXCP, xr:[-1,5], xticks:[-1,0,1,2,3,4,5], yticks:[0,0.2,0.5,0.9,1], jumps:true});

/* ---- 3.5 figures ------------------------------------------------------ */
/* Dropped calls on ten days, stacked as dots, with the mean, median and
   mode marked. */
const DATA = [3,1,4,1,5,2,6,2,2,4];
function figData(){
  const a = P.Axes({w:560, h:330, xr:[0.3,6.7], yr:[0,4.4], xlabel:'\\text{dropped calls in a day}', ylabel:'',
    xticksOverride:[1,2,3,4,5,6], yticksOverride:[], grid:false, zeroAxes:false, pad:{l:30, r:20, t:20, b:44}});
  const seen = {};
  DATA.forEach(v=>{ seen[v] = (seen[v]||0) + 1; a.point(v, seen[v]*0.8 - 0.3, {color:v===2 ? C.h : C.in, r:7}); });
  a.vline(3, {color:C.out, dash:'6 4', width:1.8}); a.note(3.08, 3.9, '\\bar x=3', {tex:true, color:C.out, fs:16});
  a.vline(2.5, {color:C.mid, dash:'2 4', width:1.8}); a.note(2.42, 3.2, '\\text{median }2.5', {tex:true, anchor:'end', color:C.mid, fs:16});
  return a.svg();
}
/* The c/x PMF balanced on a wedge at its mean, 2. */
function figMean(){
  return pmf({xs:CX, ps:CP, labs:true, pl:CL, xr:[0,7], xticks:[0,1,2,3,4,5,6,7], yr:[0,0.74], yticks:[0,0.25,0.5],
    extra:a=>{ const X = a.sx(2), Y = a.sy(0);
      a.raw(`<path d="M${X},${Y} l-14,24 h28 Z" fill="${C.out}" stroke="${C.out}" stroke-width="1.4"/>`);
      a.note(3.6, 0.1, 'E[X]=2', {tex:true, anchor:'start', color:C.out, fs:16}); }});
}
/* The running average of seeded draws from the c/x PMF, against E[X] = 2. */
function figRunning(){
  const r = urng(304), n = 400, pts = []; let s = 0;
  for(let i=1;i<=n;i++){ const u = r(); const x = u < 1/2 ? 1 : u < 3/4 ? 2 : u < 11/12 ? 3 : 6; s += x; pts.push([i, s/i]); }
  const a = P.Axes({w:560, h:330, xr:[0,n], yr:[0,4], xlabel:'n', ylabel:'\\text{average of } n \\text{ draws}', xtarget:5, yticksOverride:[0,1,2,3,4],
    pad:{l:62, r:20, t:20, b:44}});
  a.poly([[0,2],[n,2]], {color:C.out, dash:'6 5', width:1.6});
  a.poly(pts, {color:C.in, width:1.8});
  a.note(n*0.97, 2.25, 'E[X]=2', {tex:true, anchor:'end', color:C.out, fs:16});
  return a.svg();
}
const figGeoMean = () => { const xs = range(1,14);
  return pmf({xs, ps:xs.map(x=>geoP(0.25,x)), xr:[0.2,14.8], yr:[0,0.31], yticks:[0,0.1,0.2,0.3],
    extra:a=>{ a.vline(4, {color:C.out, dash:'6 4', width:1.8}); a.note(4.3, 0.27, 'E[X]=1/p=4', {tex:true, color:C.out, fs:16}); }}); };
/* Binomial (n, 2/n) for n = 10 as points over the Poisson (2) stems. */
const figLimit = () => { const xs = range(0,8);
  return pmf({xs, ps:xs.map(x=>poiP(2,x)), yr:[0,0.36], yticks:[0,0.1,0.2,0.3], extra:a=>{
    xs.forEach(x=> a.point(x+0.22, binP(10,0.2,x), {color:C.h, r:5.5})); }}); };
const figTestsMean = () => figTestsPmf({extra:a=>{ a.vline(2.439, {color:C.out, dash:'6 4', width:1.8});
  a.note(2.36, 0.62, 'E[X]=2.439', {tex:true, anchor:'end', color:C.out, fs:16}); }});

/* ---- 3.6 figures ------------------------------------------------------ */
/* Hours parked mapped to the fee they cost. */
function figMap(hi){
  const W = 640, H = 330, g = [], xs = HX, ys = [3,5,7,9];
  const xp = i => 90 + i*115, yp = j => 120 + j*130;
  g.push(TX('x\\ (\\text{hours})', {xLeft:20, baseline:58, size:16, color:C.muted, figW:W}));
  g.push(TX('y=g(x)\\ (\\text{fee})', {xLeft:20, baseline:H-18, size:16, color:C.muted, figW:W}));
  xs.forEach((x,i)=>{
    const y = FEE(x), j = ys.indexOf(y), on = hi && y===9;
    g.push(`<line x1="${xp(i)}" y1="${yp(0)+26}" x2="${xp(j)+ (i===4 ? 18 : 0)}" y2="${yp(1)-26}" stroke="${on ? C.h : C.ruleStrong}" stroke-width="${on ? 2.4 : 1.6}"/>`);
    g.push(`<circle cx="${xp(i)}" cy="${yp(0)}" r="25" ${tint(on ? C.h : C.in,0.26)} stroke="${on ? C.h : C.in}" stroke-width="1.8"/>`);
    g.push(TX(String(x), {xMid:xp(i), baseline:yp(0)+7, size:20, color:C.ink, figW:W}));
  });
  ys.forEach((y,j)=>{
    const on = hi && y===9;
    g.push(`<circle cx="${xp(j)}" cy="${yp(1)}" r="25" ${tint(on ? C.out : C.mid,0.26)} stroke="${on ? C.out : C.mid}" stroke-width="1.8"/>`);
    g.push(TX(String(y), {xMid:xp(j), baseline:yp(1)+7, size:20, color:C.ink, figW:W}));
  });
  return SVG(W, H, g);
}
/* X on {-2,...,2} and Y = X^2, side by side. */
const SQX = [-2,-1,0,1,2], SQP = [0.1,0.2,0.4,0.2,0.1];
const figSquare = () => pair(
  pmf({w:300, h:340, xs:SQX, ps:SQP, labs:true, key:x=> Math.abs(x)===1 ? 'h' : null, yr:[0,0.52], yticks:[0,0.2,0.4]}),
  pmf({w:300, h:340, xs:[0,1,4], ps:[0.4,0.4,0.2], labs:true, key:y=> y===1 ? 'out' : null, xlabel:'y', ylabel:'P_Y(y)', xr:[-0.8,4.8], xticks:[0,1,2,3,4], yr:[0,0.52], yticks:[0,0.2,0.4]}));
const figFee = () => pmf({xs:[3,5,7,9], ps:[0.3,0.25,0.2,0.25], labs:true, key:y=> y===9 ? 'out' : null, xlabel:'y', ylabel:'P_Y(y)', xr:[1.8,10.2], xticks:[3,5,7,9], yr:[0,0.38], yticks:[0,0.1,0.2,0.3]});

/* ---- 3.7 figures ------------------------------------------------------ */
const figLinear = () => pair(
  pmf({w:300, h:340, xs:CX, ps:CP, xr:[0,7], xticks:[1,2,3,6], yr:[0,0.6], yticks:[0,0.25,0.5],
    extra:a=>{ a.vline(2, {color:C.out, dash:'5 4', width:1.6}); a.note(2.3, 0.53, '\\mu_X=2', {tex:true, color:C.out, fs:15}); }}),
  pmf({w:300, h:340, xs:CX.map(x=>3*x-1), ps:CP, key:()=>'mid', xlabel:'y', ylabel:'P_Y(y)', xr:[0,19], xticks:[2,5,8,17], yr:[0,0.6], yticks:[0,0.25,0.5],
    extra:a=>{ a.vline(5, {color:C.out, dash:'5 4', width:1.6}); a.note(5.6, 0.53, '\\mu_Y=5', {tex:true, color:C.out, fs:15}); }}));
/* g(x) = x^2 over the values of the c/x PMF: E[X^2] = 6 against (E[X])^2 = 4. */
function figConvex(){
  const a = P.Axes({w:560, h:340, xr:[0,6.6], yr:[0,40], xlabel:'x', ylabel:'g(x)=x^{2}', xticksOverride:[1,2,3,6], yticksOverride:[0,4,6,9,36],
    pad:{l:62, r:20, t:20, b:44}});
  a.curve(x=>x*x, {color:C.muted, width:1.6});
  CX.forEach(x=> a.point(x, x*x, {color:C.in, r:6}));
  a.hline(6, {color:C.out, dash:'6 4', width:1.8}); a.note(4.2, 7.6, 'E[X^{2}]=6', {tex:true, color:C.out, fs:16});
  a.hline(4, {color:C.err, dash:'2 4', width:1.8}); a.note(4.2, 1.6, '(E[X])^{2}=4', {tex:true, color:C.err, fs:16});
  return a.svg();
}
/* Expected profit of the bakery against the number of cakes baked. */
const DEM = [0.1,0.2,0.3,0.25,0.15], PRICE = 10, COST = 3;
const profit = s => DEM.reduce((t,p,x)=> t + p*(PRICE*Math.min(x,s) - COST*s), 0);
const figStock = () => pmf({xs:[0,1,2,3,4], ps:[0,1,2,3,4].map(profit), labs:true, pl:['0','6','10','11','9.5'], key:s=> s===3 ? 'out' : null,
  xlabel:'s', ylabel:'E[\\text{profit}]', yr:[0,13.5], yticks:[0,5,10], xr:[-0.8,4.8]});

/* ---- 3.8 figures ------------------------------------------------------ */
const figSpread = () => pair(
  pmf({w:300, h:340, xs:[4,5,6], ps:[1/3,1/3,1/3], xr:[0,10], xticks:[1,4,5,6,9], yr:[0,0.45], yticks:[0,1/3], axes:{ytickfmt:v=>v===0?'0':'1/3'},
    extra:a=> a.raw(`<line x1="${a.sx(5-Math.sqrt(2/3))}" y1="${a.sy(0.40)}" x2="${a.sx(5+Math.sqrt(2/3))}" y2="${a.sy(0.40)}" stroke="${C.out}" stroke-width="3"/>`)}),
  pmf({w:300, h:340, xs:[1,5,9], ps:[1/3,1/3,1/3], key:()=>'mid', xr:[0,10], xticks:[1,4,5,6,9], yr:[0,0.45], yticks:[0,1/3], axes:{ytickfmt:v=>v===0?'0':'1/3'},
    extra:a=> a.raw(`<line x1="${a.sx(5-Math.sqrt(32/3))}" y1="${a.sy(0.40)}" x2="${a.sx(5+Math.sqrt(32/3))}" y2="${a.sy(0.40)}" stroke="${C.out}" stroke-width="3"/>`)}));
const figDev = () => pmf({xs:CX, ps:CP, labs:true, pl:['(1-2)^{2}','(2-2)^{2}','(3-2)^{2}','(6-2)^{2}'], xr:[0,7], xticks:[0,1,2,3,4,5,6,7], yr:[0,0.74], yticks:[0,0.25,0.5]});
const figPoiSigma = () => { const xs = range(0,12), s = 2;
  return pmf({xs, ps:xs.map(x=>poiP(4,x)), key:x=> Math.abs(x-4)<=s ? 'out' : null, yr:[0,0.25], yticks:[0,0.1,0.2],
    extra:a=>{ a.raw(`<line x1="${a.sx(4-s)}" y1="${a.sy(0.225)}" x2="${a.sx(4+s)}" y2="${a.sy(0.225)}" stroke="${C.h}" stroke-width="3"/>`);
      a.note(4, 0.238, '\\mu\\pm\\sigma', {tex:true, anchor:'middle', color:C.h, fs:15}); }}); };
const figInvest = () => pair(
  pmf({w:300, h:340, xs:[1,3], ps:[0.5,0.5], labs:true, xlabel:'a', ylabel:'P_A(a)', xr:[-5,5], xticks:[-4,1,2,3,4], yr:[0,0.95], yticks:[0,0.5]}),
  pmf({w:300, h:340, xs:[-4,4], ps:[0.25,0.75], labs:true, key:b=> b<0 ? 'err' : 'mid', xlabel:'b', ylabel:'P_B(b)', xr:[-5,5], xticks:[-4,1,2,3,4], yr:[0,0.95], yticks:[0,0.5]}));

/* ---- galleries ------------------------------------------------------------ */
const g31 = [
  [()=>pmf(GX({xs:range(0,4), ps:range(0,4).map(x=>binP(4,0.5,x)), labs:true, pl:['1/16','4/16','6/16','4/16','1/16'], yr:[0,0.48], yticks:[0,0.2,0.4]})),
   'Heads in four tosses of a fair coin: a function on $16$ equally likely outcomes, $P_X(x)=\\binom4x/16$.'],
  [()=>pmf(GX({xs:range(1,6), ps:range(1,6).map(x=>(2*x-1)/36), yr:[0,0.37], yticks:[0,0.1,0.2,0.3]})),
   'The larger of two fair dice: $36$ outcomes go to six values, $P_X(x)=(2x-1)/36$.'],
  [()=>pmf(GX({xs:range(0,3), ps:range(0,3).map(x=>binP(3,1/6,x)), yr:[0,0.72], yticks:[0,0.25,0.5]})),
   'Sixes in three rolls of a fair die, $P_X(x)=\\binom3x(1/6)^{x}(5/6)^{3-x}$.'],
  [()=>pmf(GX({xs:range(0,9), ps:range(0,9).map(()=>0.1), key:()=>'mid', yr:[0,0.14], yticks:[0,0.05,0.1]})),
   'The last digit of a random ticket number, each digit equally likely: $P_X(x)=1/10$.']
];
const g32 = [
  [()=>pmf(GX({xs:range(2,12), ps:range(2,12).map(x=>(6-Math.abs(x-7))/36), yr:[0,0.21], yticks:[0,0.1,0.2]})),
   'The sum of two fair dice, $P_X(x)=(6-|x-7|)/36$ for $x=2,\\dots,12$.'],
  [()=>pmf(GX({xs:range(1,9), ps:range(1,9).map(d=>Math.log10(1+1/d)), key:()=>'mid', yr:[0,0.36], yticks:[0,0.1,0.2,0.3]})),
   'The first digit of many measured quantities follows $P_X(d)=\\log_{10}(1+1/d)$ for $d=1,\\dots,9$.'],
  [()=>pmf(GX({xs:range(0,4), ps:range(0,4).map(x=>comb(4,x)*comb(16,5-x)/comb(20,5)), yr:[0,0.55], yticks:[0,0.25,0.5]})),
   'Defective parts in a sample of $5$ from a box of $20$ with $4$ defective: $\\binom4x\\binom{16}{5-x}/\\binom{20}5$.'],
  [()=>pmf(GX({xs:range(1,8), ps:range(1,8).map(x=>Math.pow(0.5,x)), key:()=>'h', yr:[0,0.6], yticks:[0,0.25,0.5]})),
   'Tosses of a fair coin up to the first head, $P_X(x)=(1/2)^{x}$. The stems add to $1$ over $x=1,2,\\dots$']
];
const g33 = [
  [()=>pmf(GX({xs:range(0,9), ps:range(0,9).map(x=>poiP(2.7,x)), yr:[0,0.3], yticks:[0,0.1,0.2]})),
   'Goals in a football match as Poisson $(2.7)$: $P_X(x)=2.7^{x}e^{-2.7}/x!$.'],
  [()=>pmf(GX({xs:range(0,10), ps:range(0,10).map(x=>binP(10,0.5,x)), key:()=>'mid', yr:[0,0.3], yticks:[0,0.1,0.2]})),
   'Correct guesses on $10$ true or false questions: binomial $(10,0.5)$.'],
  [()=>pmf(GX({xs:range(1,15), ps:range(1,15).map(x=>geoP(1/6,x)), key:()=>'h', yr:[0,0.21], yticks:[0,0.1,0.2], xr:[0.2,15.8]})),
   'Rolls of a fair die up to the first six: geometric $(1/6)$, $P_X(x)=(5/6)^{x-1}(1/6)$.'],
  [()=>pmf(GX({xs:range(3,10), ps:range(3,10).map(x=>pasP(3,0.7,x)), key:()=>'out', yr:[0,0.4], yticks:[0,0.1,0.2,0.3], xr:[2.2,10.8]})),
   'Free throws up to the third basket, each scored with probability $0.7$: Pascal $(3,0.7)$.']
];
const g34 = [
  [()=>cdf(GX({xs:range(1,6), ps:range(1,6).map(()=>1/6), yticks:[0,0.5,1], xr:[0,7]})),
   'The roll of a fair die: six jumps of $1/6$, so $F_X(x)=\\lfloor x\\rfloor/6$ for $1\\le x<6$.'],
  [()=>cdf(GX({xs:range(1,12), ps:range(1,12).map(x=>geoP(1/6,x)), xr:[0,12.8], xticks:[0,2,4,6,8,10,12], yticks:[0,0.5,1]})),
   'Rolls up to the first six: $F_X(x)=1-(5/6)^{\\lfloor x\\rfloor}$ for $x\\ge1$. It never reaches $1$ at a finite $x$.'],
  [()=>cdf(GX({xs:range(0,8), ps:range(0,8).map(x=>poiP(2.7,x)), xr:[-1,8.8], xticks:[0,2,4,6,8], yticks:[0,0.5,1]})),
   'Goals in a match, Poisson $(2.7)$: $F_X(2)\\approx0.4936$, so three or more goals has probability $0.5064$.'],
  [()=>cdf(GX({xs:range(1,9), ps:range(1,9).map(d=>Math.log10(1+1/d)), xr:[0,10], xticks:[1,3,5,7,9], yticks:[0,0.5,1]})),
   'First digits: $F_X(d)=\\log_{10}(d+1)$ at $d=1,\\dots,9$. A first digit of $1$, $2$ or $3$ has probability $0.6021$.']
];
const g35 = [
  [()=>pmf(GX({xs:range(1,6), ps:range(1,6).map(()=>1/6), yr:[0,0.24], yticks:[0,1/6], axes:{ytickfmt:v=>v===0?'0':'1/6'},
     extra:a=>{ a.vline(3.5, {color:C.out, dash:'6 4', width:1.6}); a.note(3.6, 0.21, 'E[X]=3.5', {tex:true, color:C.out, fs:14}); }})),
   'A fair die: $E[X]=(1+2+\\dots+6)/6=3.5$, a value the die never shows.'],
  [()=>pmf(GX({xs:[-1,1], ps:[19/37,18/37], labs:true, pl:['19/37','18/37'], key:x=> x<0 ? 'err' : 'out', xr:[-2,2], xticks:[-1,0,1], yr:[0,0.66], yticks:[0,0.25,0.5]})),
   'One unit on red at roulette with $37$ pockets: $E[X]=(18-19)/37=-1/37$ a play.'],
  [()=>pmf(GX({xs:range(1,15), ps:range(1,15).map(x=>geoP(1/6,x)), key:()=>'h', xr:[0.2,15.8], yr:[0,0.21], yticks:[0,0.1,0.2],
     extra:a=>{ a.vline(6, {color:C.out, dash:'6 4', width:1.6}); a.note(6.3, 0.18, 'E[X]=6', {tex:true, color:C.out, fs:14}); }})),
   'Rolls up to the first six: geometric $(1/6)$, so $E[X]=1/p=6$.'],
  [()=>pmf(GX({xs:range(0,9), ps:range(0,9).map(x=>poiP(2.7,x)), xr:[-0.8,8.8], yr:[0,0.3], yticks:[0,0.1,0.2],
     extra:a=>{ a.vline(2.7, {color:C.out, dash:'6 4', width:1.6}); a.note(2.9, 0.27, 'E[X]=2.7', {tex:true, color:C.out, fs:14}); }})),
   'Goals in a match, Poisson $(2.7)$: the mean is the parameter, $E[X]=\\alpha=2.7$.']
];
const g36 = [
  [()=>pmf(GX({xs:[0,1], ps:[0.5,0.5], key:()=>'mid', xlabel:'y', ylabel:'P_Y(y)', xr:[-0.8,1.8], yr:[0,0.66], yticks:[0,0.25,0.5]})),
   'Whether a fair die shows an odd number: $Y=1$ for $X\\in\\{1,3,5\\}$, so $P_Y(1)=3/6$.'],
  [()=>pmf(GX({xs:range(-5,5).filter(y=>y%2), ps:range(-5,5).filter(y=>y%2).map(()=>1/6), xlabel:'y', ylabel:'P_Y(y)', xr:[-6,6], xticks:[-5,-3,-1,1,3,5], yr:[0,0.24], yticks:[0,1/6], axes:{ytickfmt:v=>v===0?'0':'1/6'}})),
   'Win $2X-7$ units on a fair die roll $X$: six values, each with probability $1/6$.'],
  [()=>pmf(GX({xs:[0,1,2,3,4], ps:[0.5,0.25,0.125,0.0625,0.0625], labs:true, pl:['0.5','0.25','0.125','0.0625','0.0625'], key:y=> y===4 ? 'out' : null, xlabel:'y', ylabel:'P_Y(y)', yr:[0,0.66], yticks:[0,0.25,0.5]})),
   'Tosses up to the first head, counted only up to $5$: $Y=\\min(X,5)-1$ collects every $x\\ge5$ at $y=4$.'],
  [()=>pmf(GX({xs:[0,1,4], ps:[0.2,0.4,0.4], key:()=>'mid', xlabel:'y', ylabel:'P_Y(y)', xr:[-0.8,4.8], xticks:[0,1,2,3,4], yr:[0,0.52], yticks:[0,0.2,0.4]})),
   'The square of $X$, discrete uniform $(-2,2)$: $Y=X^{2}$ takes $0$, $1$, $4$ with probabilities $1/5$, $2/5$, $2/5$.']
];
const g37 = [
  [()=>pmf(GX({xs:range(1,6), ps:range(1,6).map(()=>1/6), labs:true, pl:['1','4','9','16','25','36'], yr:[0,0.24], yticks:[0,1/6], axes:{ytickfmt:v=>v===0?'0':'1/6'}})),
   'A fair die with $x^{2}$ written above each stem: $E[X^{2}]=91/6\\approx15.17$, while $(E[X])^{2}=12.25$.'],
  [()=>pmf(GX({xs:[0,1000,5000], ps:[0.9,0.08,0.02], labs:true, pl:['0.9','0.08','0.02'], key:x=> x ? 'err' : null, xr:[-600,5600], xticks:[0,1000,5000], yr:[0,1.1], yticks:[0,0.5,1]})),
   'A yearly loss of $0$, $1000$ or $5000$: $E[X]=80+100=180$, the least fair yearly premium.'],
  [()=>pmf(GX({xs:range(1,6), ps:range(1,6).map(()=>1/6), key:()=>'mid', labs:true, pl:['10','12','14','16','18','20'], yr:[0,0.24], yticks:[0,1/6], axes:{ytickfmt:v=>v===0?'0':'1/6'}})),
   'A prize of $8+2X$ on a fair die: $E[8+2X]=8+2(3.5)=15$, with no new PMF needed.'],
  [()=>pmf(GX({xs:[0,1,2,3,4], ps:[0,1,2,3,4].map(profit), key:s=> s===3 ? 'out' : null, xlabel:'s', ylabel:'E[\\text{profit}]', yr:[0,13.5], yticks:[0,5,10], xr:[-0.8,4.8]})),
   'Stocking $s$ cakes against a random demand: the expected profit $E[g_s(X)]$ peaks at $s=3$.']
];
const g38 = [
  [()=>pmf(GX({xs:range(2,12), ps:range(2,12).map(x=>(6-Math.abs(x-7))/36), yr:[0,0.24], yticks:[0,0.1,0.2],
     extra:a=> a.raw(`<line x1="${a.sx(7-Math.sqrt(35/6))}" y1="${a.sy(0.21)}" x2="${a.sx(7+Math.sqrt(35/6))}" y2="${a.sy(0.21)}" stroke="${C.out}" stroke-width="3"/>`)})),
   'The sum of two fair dice: $\\mu_X=7$ and $\\sigma_X=\\sqrt{35/6}\\approx2.415$, the green bar.'],
  [()=>{ const a = P.Axes(GX({xr:[0,1], yr:[0,0.3], xlabel:'p', ylabel:'', xtarget:6, yticksOverride:[0,0.1,0.25], pad:{l:62, r:20, t:20, b:44}}));
     a.curve(p=>p*(1-p), {color:C.in}); a.note(0.5, 0.272, 'p(1-p)', {tex:true, anchor:'middle', color:C.in, fs:15}); return a.svg(); },
   'The variance of a Bernoulli $(p)$ answer, $p(1-p)$. It is largest, $1/4$, when $p=1/2$.'],
  [()=>pmf(GX({xs:range(0,12), ps:range(0,12).map(x=>poiP(4,x)), key:()=>'mid', yr:[0,0.24], yticks:[0,0.1,0.2]})),
   'Calls in a minute, Poisson $(4)$: the mean and the variance are both $4$, so $\\sigma_X=2$.'],
  [()=>pmf(GX({xs:range(0,7), ps:range(0,7).map(x=>binP(50,0.04,x)), yr:[0,0.34], yticks:[0,0.1,0.2,0.3]})),
   'Defective parts in a batch of $50$, binomial $(50,0.04)$: $\\mu_X=2$ and $\\operatorname{Var}[X]=1.92$.']
];

/* ---- 3.9 figure ----------------------------------------------------------- */
function figChain(){
  const it = [], bw = 290, bh = 46, x = 30, gap = 58, y0 = 14;
  const steps = [['Define X on the outcomes','3.1'],['List the PMF, check the sum','3.2'],['Name a family if one fits','3.3'],
                 ['Cumulate to the CDF','3.4'],['E[X] and E[g(X)]','3.5, 3.7'],['Var[X] = E[X²] − (E[X])²','3.8']];
  steps.forEach(([nm,sec],i)=>{
    const y = y0 + i*gap;
    it.push({t:'box',x,y,w:bw,h:bh,label:'',color:i===4?C.out:null});
    it.push({t:'text',x:x+bw/2,y:y+bh/2+6,label:nm,fs:16,color:C.ink});
    it.push({t:'text',x:x+bw+24,y:y+bh/2+6,label:'Section '+sec,fs:14,anchor:'start'});
    if(i<steps.length-1) it.push({t:'arrow',x1:x+bw/2,y1:y+bh,x2:x+bw/2,y2:y+gap});
  });
  return widen(P.blocks({w:480,h:y0+(steps.length-1)*gap+bh+12,items:it}), 1.35);
}

const E31 = 'Module 3 · Definitions', E32 = 'Module 3 · The probability mass function',
      E33 = 'Module 3 · Families of discrete random variables', E34 = 'Module 3 · The cumulative distribution function',
      E35 = 'Module 3 · Averages and expected value', E36 = 'Module 3 · Functions of a random variable',
      E37 = 'Module 3 · Expected value of a derived random variable', E38 = 'Module 3 · Variance and standard deviation',
      EW = 'Module 3 · Worked example';

/* A teaching slide: the figure on the left, the cards on the right. */
const slide = (id, nav, eyebrow, objective, keywords, fig, cards, extra) => Object.assign({ id, module:'M3', nav, title:nav,
  objective, keywords, slide:true, steps:2, blocks:[
  {t:'eyebrow', text:eyebrow},
  {t:'title', text:nav},
  {t:'cols', ratio:'c-5-7', fill:true, left:[fig], right:cards}
]}, extra||{});
const given = (key, html, choices, answer, why, q) => ({t:'note', kind:'def', head:'Given', html,
  ask:Object.assign({key, choices, answer, why}, q ? {q} : {})});

const SC = [

/* ---------------------------------------------------------------- 3.0 ---- */
{ id:'m3-open', module:'M3', nav:'Module 3 opening', title:'Discrete Random Variables',
  objective:'State what a random variable is and the two results the module ends with.',
  keywords:'module 3 overview random variable pmf expected value variance discrete',
  dark:true, steps:0, blocks:[
  {t:'eyebrow', text:'Module 3 · Discrete random variables'},
  {t:'title', level:1, text:'Discrete Random Variables'},
  {t:'lede', text:'A part is tested at most three times, and testing stops at the first failure. How many tests does it pass, what is that number on average, and how far does it stray from the average?'},
  {t:'cols', ratio:'c-6-6', vcenter:true, left:[
    {t:'stack', style:'--ts:1.6;gap:34px', items:[
      {t:'note', kind:'warn', head:'Result 1', html:'<span style="color:var(--graphite)">A random variable gives each outcome a number. Its PMF lists the probability of every value, and the probabilities add to $1$.</span>'},
      {t:'note', kind:'warn', head:'Result 2', html:'<span style="color:var(--graphite)">The expected value $E[X]=\\sum_x xP_X(x)$ locates the values, and the variance $E[X^{2}]-(E[X])^{2}$ measures their spread.</span>'}
    ]}
  ], right:[
    {t:'fig', svg:()=>TESTS(true)}
  ]}
]},

/* ---------------------------------------------------------------- 3.1 ---- */
slide('m3-rv', 'Random variables', E31,
  'Describe a random variable as a function that gives every outcome a number.',
  'random variable function outcome real number sum two dice four-sided',
  {t:'fig', frame:true, grow:true, svg:()=>figDice4(null),
    caption:'Two fair four-sided dice give $16$ outcomes. Each cell holds the value of $X$, the sum of the two faces, at that outcome.'},
  [ {t:'note', kind:'def', head:'Definition', html:'A <b>random variable</b> $X$ is a function that gives each outcome $s$ of an experiment a real number $X(s)$. The capital $X$ names the variable, and a small $x$ is one of its values.'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'warn', head:'Three sources', html:'$X$ can be the observation itself, a function of the observation, or a function of another random variable. A revenue computed from a count of sales is the third kind.'}]},
    {t:'reveal', at:2, items:[
      given('m3-rv', 'The two four-sided dice in the figure.<div class="nsep"></div>How many outcomes $s$ have $X(s)=4$?',
        ['$2$','$3$','$4$'], 1, 'The cells $(1,3)$, $(2,2)$ and $(3,1)$ hold $4$.')]} ]),

slide('m3-range', 'Discrete and finite random variables', E31,
  'Find the range of a random variable and tell whether it is discrete or finite.',
  'range S_X discrete countable finite random variable values list',
  {t:'fig', frame:true, grow:true, svg:figRanges,
    caption:'Three ranges. The dice sum has seven values. The number of tests until a failure has a value for every positive integer. A waiting time fills an interval.'},
  [ {t:'eq', label:'The range', tex:'S_X=\\{x : X(s)=x \\text{ for some outcome } s\\}'},
    {t:'note', kind:'def', head:'Definition', html:'$X$ is <b>discrete</b> when its range is a countable list $x_1,x_2,\\dots$ It is <b>finite</b> when that list ends.'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'warn', head:'Countable, not finite', html:'The tests until a failure have no largest value, yet they can be listed one by one. That variable is discrete and not finite.'}]},
    {t:'reveal', at:2, items:[
      given('m3-range', 'A fair coin is tossed until the first head.<div class="nsep"></div>The number of tosses $N$ is',
        ['finite','discrete, not finite','not discrete'], 1, 'Its range $\\{1,2,3,\\dots\\}$ is a list with no end.')]} ]),

slide('m3-events', 'Events defined by a random variable', E31,
  'Write events such as {X = x} and {X ≤ x} as sets of outcomes.',
  'event X equals x set of outcomes X less than or equal common error',
  {t:'fig', frame:true, grow:true, svg:figEvents, frames:{labels:['$\\{X=5\\}$','$\\{X\\le3\\}$']},
    caption:'Step through the frames. The marked cells are the outcomes in each event.'},
  [ {t:'eq', label:'An event from $X$', tex:'\\{X=x\\}=\\{s\\in S : X(s)=x\\}'},
    {t:'note', kind:'def', head:'Events', html:'For a number $x$, the outcomes with $X(s)=x$ form an event. So do the outcomes with $X(s)\\le x$, and those with $X(s)$ in any set $B$.'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'err', head:'Common error', html:'Treating $X$ as one number. $X$ is a function, and $\\{X=5\\}$ is the set of four outcomes $(1,4)$, $(2,3)$, $(3,2)$, $(4,1)$.'}]},
    {t:'reveal', at:2, items:[
      given('m3-events', 'The dice of the figure, each of the $16$ outcomes equally likely.<div class="nsep"></div>What is $P(X\\le3)$?',
        ['$3/16$','$1/4$','$3/8$'], 0, '$\\{X\\le3\\}=\\{(1,1),(1,2),(2,1)\\}$ has $3$ of the $16$ outcomes.')]} ]),

realGallery({ id:'m3-real-rv', nav:'Random variables around us', title:'Random variables around us', eyebrow:E31,
  objective:'Recognise random variables as numbers attached to the outcomes of everyday experiments.',
  keywords:'examples random variable heads larger of two dice sixes last digit',
  figs:g31,
  notes:[
    {t:'note', kind:'def', head:'A number for each outcome', html:'Each example counts or measures something about an outcome. The same sample space can carry many random variables.'},
    {t:'note', kind:'warn', head:'Many to one', html:'Several outcomes can share one value. Four of the $16$ coin sequences have exactly one head.'}
  ]}),

labScene('m3-lab-map', 'From outcomes to values', E31,
  'Choose a function of two four-sided dice and see which outcomes give each value.',
  'laboratory random variable function outcomes values sum maximum minimum difference event',
  'Choose a function of the two dice and a value $x$. Watch the grid colour each outcome by its value and ring the outcomes in $\\{X=x\\}$.', 'MP'),

codeScene('m3-code-rv', 'Random variables', E31,
  'Tabulate a random variable over a sample space in a program.',
  'code matlab python program random variable sample space dice sum event'),

/* ---------------------------------------------------------------- 3.2 ---- */
slide('m3-pmf', 'The probability mass function', E32,
  'Find the PMF of a discrete random variable from the outcomes of an experiment.',
  'probability mass function pmf P_X(x) stems dice sum',
  {t:'fig', frame:true, grow:true, svg:()=>figSum(x=> x===5 ? 'h' : null),
    caption:'The PMF of the sum of two fair four-sided dice. Each stem stands at a value $x$, and its height is $P(X=x)$. The amber stem is $P_X(5)=4/16$.'},
  [ {t:'eq', label:'PMF', tex:'P_X(x)=P(X=x)\\quad\\text{for every real } x'},
    {t:'note', kind:'def', head:'Definition', html:'The <b>probability mass function</b> (PMF) gives the probability of each value. It is $0$ at every $x$ outside $S_X$. The textbook writes $P[X=x]$ for $P(X=x)$.'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'warn', head:'From the grid', html:'Count the cells holding each sum and divide by $16$: $1,2,3,4,3,2,1$ cells for $x=2,\\dots,8$.'}]},
    {t:'reveal', at:2, items:[
      given('m3-pmf', 'The PMF in the figure.<div class="nsep"></div>What is $P_X(7)$?',
        ['$1/16$','$1/8$','$3/16$'], 1, 'Two cells, $(3,4)$ and $(4,3)$, hold $7$: $2/16=1/8$.')]} ]),

slide('m3-pmf-props', 'Properties of a PMF', E32,
  'Use the three properties of a PMF to check a model and to find the probability of an event.',
  'pmf properties nonnegative sum to one probability of event sum of stems',
  {t:'fig', frame:true, grow:true, svg:()=>figSum(x=> x>=6 ? 'out' : null),
    caption:'The event $B=\\{X\\ge6\\}$ in green. Its probability is the sum of the three green stems.'},
  [ {t:'eq', label:'Three properties', tex:'\\begin{aligned}&P_X(x)\\ge0\\\\&\\textstyle\\sum_{x\\in S_X}P_X(x)=1\\\\&P(X\\in B)=\\textstyle\\sum_{x\\in B}P_X(x)\\end{aligned}',
      note:'The events $\\{X=x\\}$ are disjoint and together make up $S$. Axiom 1 gives the first line. Axioms 2 and 3 give the second, and axiom 3 the third.'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'warn', head:'A check', html:'A list of numbers is a PMF only if none is negative and they add to $1$. Check both before using it.'}]},
    {t:'reveal', at:2, items:[
      given('m3-pmf-props', 'The PMF in the figure.<div class="nsep"></div>What is $P(X\\ge6)$?',
        ['$3/16$','$3/8$','$1/2$'], 1, '$(3+2+1)/16=6/16=3/8$.')]} ]),

slide('m3-ex-const', 'Worked example: a PMF up to a constant (1/2)', EW,
  'Find the constant that makes a list of numbers a PMF, then the probability of events.',
  'worked example pmf constant c normalise sum to one event probability',
  {t:'fig', frame:true, grow:true, svg:()=>figConst(x=> x<=2 ? 'h' : null),
    caption:'The PMF $P_X(x)=c/x$ on $\\{1,2,3,6\\}$ with $c=1/2$. The amber stems make up $\\{X\\le2\\}$.'},
  [ given('m3-ex-const', 'A random variable has $P_X(x)=c/x$ for $x\\in\\{1,2,3,6\\}$ and $0$ otherwise.<div class="nsep"></div>Find $c$, $P(X\\le2)$ and $P(X \\text{ even})$.',
      ['$1/2$','$1/12$','$2$'], 0, 'The four terms must add to $1$.', 'Predict $c$ first.'),
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 1 · The stems add to $1$', tex:'\\begin{aligned}c\\left(1+\\tfrac12+\\tfrac13+\\tfrac16\\right)&=1\\\\c\\cdot\\tfrac{6+3+2+1}{6}=2c&=1\\\\c&=\\tfrac12\\end{aligned}',
        note:'A PMF adds to $1$ over its range. Put the four fractions over the common denominator $6$.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 2 · The PMF', tex:'P_X(1)=\\tfrac12,\\quad P_X(2)=\\tfrac14,\\quad P_X(3)=\\tfrac16,\\quad P_X(6)=\\tfrac1{12}',
        note:'Each value is $c/x=\\tfrac1{2x}$, and $P_X(x)=0$ for every other $x$.'}]} ]),

slide('m3-ex-const-b', 'Worked example: a PMF up to a constant (2/2)', EW,
  'Find the probabilities of two events by adding stems of the PMF.',
  'worked example pmf events sum of stems even check',
  {t:'fig', frame:true, grow:true, svg:()=>figConst(x=> x<=2 ? 'h' : null),
    caption:'The same PMF. The amber stems make up $\\{X\\le2\\}$.'},
  [ {t:'eq', label:'Step 3 · The event $\\{X\\le2\\}$', tex:'P(X\\le2)=P_X(1)+P_X(2)=\\tfrac12+\\tfrac14=\\tfrac34',
      note:'Add the stems at the values in the event. The values $1$ and $2$ are at most $2$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 4 · The event $\\{X \\text{ even}\\}$', tex:'P(X\\text{ even})=P_X(2)+P_X(6)=\\tfrac14+\\tfrac1{12}=\\tfrac{3+1}{12}=\\tfrac13',
        note:'The even values in the range are $2$ and $6$.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'ok', head:'Check', html:'The four stems add to $\\tfrac{6}{12}+\\tfrac{3}{12}+\\tfrac{2}{12}+\\tfrac{1}{12}=1$.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'err', head:'Common error', html:'Writing $c(1+2+3+6)=1$, so $c=\\tfrac1{12}$. The PMF is $c/x$, not $cx$.'}]} ], {steps:3}),

slide('m3-ex-tests', 'Worked example: tests until a failure (1/2)', EW,
  'Build a PMF from a tree that stops early.',
  'worked example tree pmf tests until failure stop independent 0.9',
  {t:'fig', frame:true, grow:true, svg:()=>TESTS(false),
    caption:'Each test is passed (P) or failed (F). A path stops at the first failure, red, or after three passes, green. Each leaf gives one value of $X$.'},
  [ given('m3-ex-tests', 'A part is tested at most three times. Each test is passed with probability $0.9$, independently, and testing stops at the first failure. $X$ is the number of tests passed.<div class="nsep"></div>Find the PMF of $X$.',
      ['$0.729$','$0.9$','$0.081$'], 0, 'All three tests must be passed: $0.9^{3}=0.729$.', 'Predict $P_X(3)$ first.'),
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 1 · One leaf for each value', tex:'\\{X=0\\}=F_1,\\quad\\{X=1\\}=P_1F_2,\\quad\\{X=2\\}=P_1P_2F_3,\\quad\\{X=3\\}=P_1P_2P_3',
        note:'$X$ counts the passes before testing stops. Each value of $X$ is one path of the tree.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 2 · Multiply along each path', tex:'\\begin{aligned}P_X(0)&=0.1\\\\P_X(1)&=0.9(0.1)=0.09\\\\P_X(2)&=0.9^{2}(0.1)=0.081\\\\P_X(3)&=0.9^{3}=0.729\\end{aligned}',
        note:'A test fails with probability $1-0.9=0.1$. The tests are independent, so the branches multiply.'}]} ]),

slide('m3-ex-tests-b', 'Worked example: tests until a failure (2/2)', EW,
  'Write the PMF in full, use it for an event, and check it.',
  'worked example tree pmf tests event check binomial common error',
  {t:'fig', frame:true, grow:true, svg:()=>TESTS(false),
    caption:'The same tree. The two leaves on the right of the second pass make up $\\{X\\ge2\\}$.'},
  [ {t:'eq', label:'Step 3 · The PMF in full', tex:'P_X(x)=\\begin{cases}0.1, & x=0\\\\0.09, & x=1\\\\0.081, & x=2\\\\0.729, & x=3\\\\0, & \\text{otherwise}\\end{cases}',
      note:'A PMF is defined at every real $x$, so it ends with the value $0$ elsewhere.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 4 · The event $\\{X\\ge2\\}$', tex:'P(X\\ge2)=P_X(2)+P_X(3)=0.081+0.729=0.81=0.9^{2}',
        note:'$X\\ge2$ means the first two tests are passed, so the answer is also $0.9^{2}$.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'ok', head:'Check', html:'The four stems add to $0.1+0.09+0.081+0.729=1$.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'err', head:'Common error', html:'Using binomial $(3,0.9)$: $\\binom32(0.9)^{2}(0.1)=0.243$ for $P_X(2)$. Testing stops at the first failure, so only one order is possible.'}]} ], {steps:3}),

realGallery({ id:'m3-real-pmf', nav:'PMFs around us', title:'PMFs around us', eyebrow:E32,
  objective:'Read PMFs of everyday counts and check that each adds to 1.',
  keywords:'examples pmf dice sum first digit defective sample tosses first head',
  figs:g32,
  notes:[
    {t:'note', kind:'def', head:'Stems that add to 1', html:'Each figure is a list of values and probabilities. In each one the stems add to $1$.'},
    {t:'note', kind:'warn', head:'Infinite ranges', html:'Tosses up to the first head can take any positive value. The stems still add to $1$: $\\tfrac12+\\tfrac14+\\tfrac18+\\dots=1$.'}
  ]}),

labScene('m3-lab-pmf', 'Build a PMF', E32,
  'Set weights on five values, normalise them into a PMF, and find the probability of an event.',
  'laboratory pmf weights normalise constant event probability sum',
  'Set a weight for each value. The laboratory divides by their total to make a PMF. Choose an event and read its probability as a sum of stems.', 'PM'),

codeScene('m3-code-pmf', 'The PMF', E32,
  'Compute a PMF by enumeration and by formula, and check it by simulation.',
  'code matlab python program pmf enumeration constant tests simulation'),

/* ---------------------------------------------------------------- 3.3 ---- */
slide('m3-bern-unif', 'Bernoulli and discrete uniform', E33,
  'Recognise a Bernoulli random variable and a discrete uniform random variable and write their PMFs.',
  'bernoulli discrete uniform family pmf indicator equally likely values',
  {t:'fig', frame:true, svg:figBernUnif,
    caption:'Left, Bernoulli $(p)$ with $p=0.3$. Right, discrete uniform $(3,8)$: six values, each with probability $1/6$.'},
  [ {t:'eq', label:'Bernoulli $(p)$, $0<p<1$', tex:'P_X(0)=1-p,\\qquad P_X(1)=p'},
    {t:'eq', label:'Discrete uniform $(k,l)$, $k<l$', tex:'P_X(x)=\\frac{1}{l-k+1},\\quad x=k,k+1,\\dots,l'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'def', head:'Uses', html:'A Bernoulli variable is $1$ when a trial succeeds and $0$ when it fails. A discrete uniform variable has $l-k+1$ equally likely integer values.'}]},
    {t:'reveal', at:2, items:[
      given('m3-bern-unif', 'A fair die is rolled.<div class="nsep"></div>The number shown is',
        ['Bernoulli $(1/6)$','discrete uniform $(1,6)$','discrete uniform $(0,6)$'], 1, 'Six equally likely values $1,\\dots,6$, each with probability $1/(6-1+1)=1/6$.')]} ]),

slide('m3-geometric', 'The geometric random variable', E33,
  'Find the PMF of the trial on which the first success occurs.',
  'geometric family first success trial number pmf independent trials',
  {t:'fig', frame:true, grow:true, svg:figGeo,
    caption:'Geometric $(0.3)$. The green stem is $P_X(3)=0.7^{2}(0.3)=0.147$: two failures, then a success.'},
  [ {t:'eq', label:'Geometric $(p)$, $0<p<1$', tex:'P_X(x)=p(1-p)^{x-1},\\quad x=1,2,\\dots'},
    {t:'note', kind:'def', head:'The model', html:'Independent trials each succeed with probability $p$. $X$ is the number of the trial on which the first success occurs.'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'err', head:'Common error', html:'Counting the failures before the first success, not the trials. That variable is $X-1$, and its range starts at $0$.'}]},
    {t:'reveal', at:2, items:[
      given('m3-geometric', 'Geometric $(0.3)$.<div class="nsep"></div>What is $P(X>3)$?',
        ['$0.147$','$0.343$','$0.657$'], 1, '$X>3$ means the first three trials fail: $0.7^{3}=0.343$.')]} ]),

slide('m3-binomial', 'The binomial random variable', E33,
  'Use the binomial PMF for the number of successes in n independent trials.',
  'binomial family number of successes n trials pmf bernoulli',
  {t:'fig', frame:true, grow:true, svg:figBin,
    caption:'Binomial $(8,0.25)$, the number of successes in $8$ trials. The green stem is $P_X(2)\\approx0.3115$.'},
  [ {t:'eq', label:'Binomial $(n,p)$, $n\\ge1$, $0<p<1$', tex:'P_X(x)=\\binom nx p^{x}(1-p)^{n-x},\\quad x=0,1,\\dots,n'},
    {t:'note', kind:'def', head:'From Module 2', html:'This is the binomial probability of $x$ successes in $n$ independent trials, now read as the PMF of the count $X$.'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'warn', head:'Two special cases', html:'Binomial $(1,p)$ is Bernoulli $(p)$. A binomial count is a sum of $n$ Bernoulli variables, one for each trial.'}]},
    {t:'reveal', at:2, items:[
      given('m3-binomial', 'Binomial $(8,0.25)$.<div class="nsep"></div>What is $P_X(0)$?',
        ['$0.1001$','$0.25$','$0.75$'], 0, 'Eight failures: $0.75^{8}\\approx0.1001$.')]} ]),

slide('m3-pascal', 'The Pascal random variable', E33,
  'Find the PMF of the trial on which the k-th success occurs.',
  'pascal family k-th success trial number pmf negative binomial',
  {t:'fig', frame:true, grow:true, svg:figPas,
    caption:'Pascal $(3,0.5)$, the trial of the third success. The green stem is $P_X(5)=6/32=0.1875$.'},
  [ {t:'eq', label:'Pascal $(k,p)$, $k=1,2,\\dots$, $0<p<1$', tex:'P_X(x)=\\binom{x-1}{k-1}p^{k}(1-p)^{x-k},\\quad x=k,k+1,\\dots'},
    {t:'note', kind:'def', head:'The model', html:'Independent trials each succeed with probability $p$. $X$ is the number of the trial on which the $k$-th success occurs.'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'warn', head:'One success', html:'Pascal $(1,p)$ is geometric $(p)$. The range starts at $k$, since $k$ successes need at least $k$ trials.'}]},
    {t:'reveal', at:2, items:[
      given('m3-pascal', 'Pascal $(3,0.5)$.<div class="nsep"></div>What is $P_X(3)$?',
        ['$1/8$','$3/8$','$1/2$'], 0, 'Three successes in a row: $\\binom22(0.5)^{3}=1/8$.')]} ]),

slide('m3-pascal-b', 'The geometric and Pascal PMFs (derivation)', E33,
  'Derive the geometric and the Pascal PMFs from independent trials.',
  'derivation geometric pascal pmf independent trials first success k-th success binomial',
  {t:'fig', frame:true, grow:true, svg:figPas,
    caption:'Pascal $(3,0.5)$. The stem at $x=5$ counts the sequences with $2$ successes in the first $4$ trials and a success at trial $5$.'},
  [ {t:'eq', label:'Step 1 · The geometric event', tex:'\\{X=x\\}=\\{\\underbrace{F\\,F\\cdots F}_{x-1}\\,S\\}',
      note:'The first success comes at trial $x$ exactly when the first $x-1$ trials fail and trial $x$ succeeds.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · Multiply the independent trials', tex:'P_X(x)=(1-p)^{x-1}\\,p,\\qquad x=1,2,\\dots',
        note:'There are $x-1$ factors $1-p$ and one factor $p$.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 3 · The Pascal event', tex:'\\{X=x\\}=\\{k-1\\text{ successes in trials }1,\\dots,x-1\\}\\cap\\{S\\text{ at trial }x\\}',
        note:'The $k$-th success is at trial $x$ when trial $x$ succeeds and exactly $k-1$ of the earlier trials succeed.'}]},
    {t:'reveal', at:3, items:[
      {t:'eq', label:'Step 4 · Binomial times $p$', tex:'P_X(x)=\\binom{x-1}{k-1}p^{k-1}(1-p)^{x-k}\\cdot p=\\binom{x-1}{k-1}p^{k}(1-p)^{x-k}',
        note:'The two events depend on different trials, so they are independent. The first is binomial with $x-1$ trials.'}]} ], {steps:3}),

slide('m3-poisson', 'The Poisson random variable', E33,
  'Use the Poisson PMF for the number of arrivals in an interval.',
  'poisson family arrivals rate interval alpha lambda T pmf',
  {t:'fig', frame:true, grow:true, svg:()=>figPoi(2.5, x=> x===0 ? 'out' : null),
    caption:'Poisson $(2.5)$. The green stem is $P_X(0)=e^{-2.5}\\approx0.08208$.'},
  [ {t:'eq', label:'Poisson $(\\alpha)$, $\\alpha>0$', tex:'P_X(x)=\\frac{\\alpha^{x}e^{-\\alpha}}{x!},\\quad x=0,1,2,\\dots'},
    {t:'note', kind:'def', head:'Arrivals', html:'Let arrivals come one at a time, independently of one another, at a constant average rate $\\lambda$. Their count in an interval of length $T$ is Poisson with $\\alpha=\\lambda T$. The units of $\\lambda$ and $T$ must match.'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'err', head:'Common error', html:'Mixing units. A rate of $2$ a second over $3$ minutes gives $\\alpha=2\\times180=360$, not $6$.'}]},
    {t:'reveal', at:2, items:[
      given('m3-poisson', 'Poisson $(2.5)$.<div class="nsep"></div>What is $P_X(1)$?',
        ['$0.08208$','$0.2052$','$0.25$'], 1, '$2.5\\,e^{-2.5}\\approx0.2052$.')]} ]),

slide('m3-ex-arrivals', 'Worked example: requests at a server (1/2)', EW,
  'Find Poisson probabilities for arrivals in an interval.',
  'worked example poisson requests server rate interval at most at least',
  {t:'fig', frame:true, grow:true, svg:()=>figPoi(1.5, x=> x<=2 ? 'out' : null, 7),
    caption:'Poisson $(1.5)$, the requests in half a second. The green stems make up $\\{X\\le2\\}$.'},
  [ given('m3-ex-arrivals', 'Requests reach a server as Poisson arrivals at an average rate of $3$ a second.<div class="nsep"></div>For a half-second interval, find $P(X=0)$, $P(X\\le2)$ and $P(X\\ge2)$.',
      ['$1.5$','$3$','$6$'], 0, '$\\alpha=\\lambda T=3\\times0.5=1.5$.', 'Predict $\\alpha$ first.'),
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 1 · The parameter', tex:'\\alpha=\\lambda T=3\\ \\text{per second}\\times0.5\\ \\text{s}=1.5',
        note:'The rate and the length of the interval must use the same unit of time.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 2 · The first three terms', tex:'\\begin{aligned}P_X(0)&=\\tfrac{1.5^{0}}{0!}e^{-1.5}=e^{-1.5}\\approx0.2231\\\\P_X(1)&=\\tfrac{1.5^{1}}{1!}e^{-1.5}=1.5\\,e^{-1.5}\\approx0.3347\\\\P_X(2)&=\\tfrac{1.5^{2}}{2!}e^{-1.5}=1.125\\,e^{-1.5}\\approx0.2510\\end{aligned}',
        note:'Put $x=0,1,2$ into $\\alpha^{x}e^{-\\alpha}/x!$, with $0!=1$.'}]} ]),

slide('m3-ex-arrivals-b', 'Worked example: requests at a server (2/2)', EW,
  'Find an at-most and an at-least probability from the Poisson terms.',
  'worked example poisson at most at least complement check units',
  {t:'fig', frame:true, grow:true, svg:()=>figPoi(1.5, x=> x<=2 ? 'out' : null, 7),
    caption:'The same PMF. The green stems make up $\\{X\\le2\\}$.'},
  [ {t:'eq', label:'Step 3 · At most two', tex:'\\begin{aligned}P(X\\le2)&=P_X(0)+P_X(1)+P_X(2)\\\\&=(1+1.5+1.125)\\,e^{-1.5}=3.625\\,e^{-1.5}\\approx0.8088\\end{aligned}',
      note:'Add the three stems. Each term has the factor $e^{-1.5}$, so take it out.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 4 · At least two, by the complement', tex:'\\begin{aligned}P(X\\ge2)&=1-P_X(0)-P_X(1)\\\\&=1-2.5\\,e^{-1.5}\\approx0.4422\\end{aligned}',
        note:'The range has no end, so add the two values left out instead of the infinitely many inside.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'ok', head:'Check', html:'$P(X\\ge3)=1-0.8088=0.1912$, and $P_X(2)+P(X\\ge3)=0.2510+0.1912=0.4422$.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'err', head:'Common error', html:'Using $\\alpha=3$, the rate a second, for a half-second interval. The parameter is $\\lambda T=1.5$.'}]} ], {steps:3}),

realGallery({ id:'m3-real-families', nav:'Families around us', title:'Families around us', eyebrow:E33,
  objective:'Match everyday counts to the six families of discrete random variables.',
  keywords:'examples poisson goals binomial guesses geometric first six pascal third basket',
  figs:g33,
  notes:[
    {t:'note', kind:'def', head:'Name the family', html:'A count of successes in fixed trials is binomial. The trial of the first or $k$-th success is geometric or Pascal. Arrivals in an interval are Poisson.'},
    {t:'note', kind:'warn', head:'Check the assumptions', html:'Each family rests on a model: independent trials with one $p$, or arrivals that come independently at a constant average rate. A count that breaks the model need not follow the family.'}
  ]}),

labScene('m3-lab-families', 'The six families', E33,
  'Choose a family and its parameters and read the PMF at any value.',
  'laboratory families bernoulli geometric binomial pascal uniform poisson parameters pmf',
  'Choose a family and set its parameters. Read $P_X(x)$ with the formula filled in, and watch how the stems move.', 'FA'),

codeScene('m3-code-families', 'Families', E33,
  'Compute the PMFs of the six families and check that each adds to 1.',
  'code matlab python program bernoulli geometric binomial pascal uniform poisson pmf sum'),

/* ---------------------------------------------------------------- 3.4 ---- */
slide('m3-cdf', 'The cumulative distribution function', E34,
  'Find the CDF of a discrete random variable as a running sum of its PMF.',
  'cumulative distribution function cdf F_X(x) staircase running sum',
  {t:'fig', frame:true, grow:true, svg:()=>figCdfC({}),
    caption:'The CDF of $P_X(x)=c/x$ on $\\{1,2,3,6\\}$. It is flat between the values and jumps at each one. A closed dot marks the value at a jump.'},
  [ {t:'eq', label:'CDF', tex:'F_X(x)=P(X\\le x)=\\sum_{x_i\\le x}P_X(x_i)\\quad\\text{for every real } x'},
    {t:'note', kind:'def', head:'Definition', html:'The <b>cumulative distribution function</b> (CDF) gives the probability that $X$ is at most $x$. It is defined at every real $x$, not only at the values of $X$.'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'warn', head:'A staircase', html:'Between two values of $X$ no probability is added, so the CDF is flat. It is not a line joining the points $(x_i,F_X(x_i))$.'}]},
    {t:'reveal', at:2, items:[
      given('m3-cdf', 'The CDF in the figure.<div class="nsep"></div>What is $F_X(2.5)$?',
        ['$1/2$','$3/4$','$11/12$'], 1, 'The values at most $2.5$ are $1$ and $2$: $\\tfrac12+\\tfrac14=\\tfrac34$.')]} ]),

slide('m3-cdf-props', 'Properties of a CDF', E34,
  'State the properties of a discrete CDF and read the PMF from its jumps.',
  'cdf properties limits nondecreasing jumps right continuous flat',
  {t:'fig', frame:true, grow:true, svg:figCdfProps,
    caption:'Each jump, dotted, has the height of one stem of the PMF. The open dot is the limit from the left, and the closed dot is the value taken.'},
  [ {t:'eq', label:'Limits and jumps', tex:'\\begin{aligned}F_X(-\\infty)&=0,\\qquad F_X(\\infty)=1\\\\F_X(x_i)-F_X(x_i^{-})&=P_X(x_i)\\end{aligned}'},
    {t:'note', kind:'def', head:'Properties', html:'$F_X$ never decreases. It jumps by $P_X(x_i)$ at each value $x_i$ and is flat between values. Here $F_X(x_i^{-})$ is its limit from the left.'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'warn', head:'The closed dot', html:'$F_X(x)=P(X\\le x)$ includes $x$ itself. So at a jump $F_X$ takes the upper value: it is continuous from the right.'}]},
    {t:'reveal', at:2, items:[
      given('m3-cdf-props', 'The CDF in the figure.<div class="nsep"></div>What is $P_X(3)$, read from the jump at $3$?',
        ['$1/6$','$11/12$','$3/4$'], 0, '$F_X(3)-F_X(3^{-})=\\tfrac{11}{12}-\\tfrac34=\\tfrac16$.')]} ]),

slide('m3-cdf-interval', 'Interval probabilities from the CDF', E34,
  'Find the probability of an interval as a difference of two CDF values.',
  'cdf interval probability a less than X at most b difference endpoints common error',
  {t:'fig', frame:true, grow:true, svg:figCdfInterval,
    caption:'The interval $(1,3]$ holds the values $2$ and $3$. The green steps rise from $F_X(1)=1/2$ to $F_X(3)=11/12$.'},
  [ {t:'eq', label:'Interval rule · $a<b$', tex:'\\begin{aligned}\\{X\\le b\\}&=\\{X\\le a\\}\\cup\\{a<X\\le b\\}\\\\F_X(b)&=F_X(a)+P(a<X\\le b)\\\\P(a<X\\le b)&=F_X(b)-F_X(a)\\end{aligned}',
      note:'The two events on the right of the first line are disjoint, so axiom 3 adds them. Then subtract $F_X(a)$.'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'err', head:'Common error', html:'Ignoring the endpoints. For a discrete $X$, $P(X<b)$ leaves out $P_X(b)$, so $P(1\\le X\\le3)=F_X(3)-F_X(1^{-})=\\tfrac{11}{12}$, not $\\tfrac5{12}$.'}]},
    {t:'reveal', at:2, items:[
      given('m3-cdf-interval', 'The CDF in the figure.<div class="nsep"></div>What is $P(1<X\\le3)$?',
        ['$5/12$','$11/12$','$1/6$'], 0, '$F_X(3)-F_X(1)=\\tfrac{11}{12}-\\tfrac12=\\tfrac5{12}$.')]} ]),

slide('m3-ex-cdf', 'Worked example: from a CDF to a PMF (1/2)', EW,
  'Recover a PMF from a CDF staircase and find interval probabilities.',
  'worked example cdf staircase recover pmf jumps interval probability',
  {t:'fig', frame:true, grow:true, svg:figCdfEx,
    caption:'A CDF that jumps at $0$, $1$, $2$ and $4$. The dotted jumps are the stems of the PMF.'},
  [ given('m3-ex-cdf', 'A random variable has the CDF in the figure: $F_X$ takes the values $0.2$, $0.5$, $0.9$ and $1$ from $x=0$, $1$, $2$ and $4$ on.<div class="nsep"></div>Find the PMF, $P(1<X\\le3)$, $P(X\\ge2)$ and $P(X<2)$.',
      ['$0.4$','$0.9$','$0.5$'], 0, 'The jump at $2$ is $0.9-0.5=0.4$.', 'Predict $P_X(2)$ first.'),
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 1 · The jumps are the stems', tex:'\\begin{aligned}P_X(0)&=0.2-0=0.2\\\\P_X(1)&=0.5-0.2=0.3\\\\P_X(2)&=0.9-0.5=0.4\\\\P_X(4)&=1-0.9=0.1\\end{aligned}',
        note:'At each value, $P_X(x_i)=F_X(x_i)-F_X(x_i^{-})$: the top of the jump minus the step before it.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 2 · Check the PMF', tex:'0.2+0.3+0.4+0.1=1',
        note:'The CDF is flat everywhere else, so no other value has positive probability.'}]} ]),

slide('m3-ex-cdf-b', 'Worked example: from a CDF to a PMF (2/2)', EW,
  'Find interval probabilities from the CDF, minding which endpoints are included.',
  'worked example cdf interval endpoints at least less than complement',
  {t:'fig', frame:true, grow:true, svg:figCdfEx,
    caption:'The same staircase. $F_X$ is flat on $[2,4)$, so $F_X(3)=F_X(2)=0.9$.'},
  [ {t:'eq', label:'Step 3 · The interval $(1,3]$', tex:'P(1<X\\le3)=F_X(3)-F_X(1)=0.9-0.5=0.4',
      note:'The interval rule. The only value in $(1,3]$ is $2$, and $P_X(2)=0.4$ agrees.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 4 · At least $2$, and below $2$', tex:'\\begin{aligned}P(X<2)&=P(X\\le1)=F_X(1)=0.5\\\\P(X\\ge2)&=1-P(X<2)=1-0.5=0.5\\end{aligned}',
        note:'No value lies between $1$ and $2$, so $\\{X<2\\}=\\{X\\le1\\}$.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'ok', head:'Check', html:'From the PMF, $P(X\\ge2)=P_X(2)+P_X(4)=0.4+0.1=0.5$.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'err', head:'Common error', html:'Writing $P(X<2)=F_X(2)=0.9$. $F_X(2)$ includes the stem at $2$, and $X<2$ does not.'}]} ], {steps:3}),

slide('m3-ex-geocdf', 'Worked example: the CDF of a geometric variable (1/2)', EW,
  'Find the CDF of a geometric random variable at every real x and use it for interval probabilities.',
  'worked example geometric cdf floor staircase attempts first success interval common error',
  {t:'fig', frame:true, grow:true, svg:figGeoCdf,
    caption:'The CDF of geometric $(0.2)$ is a staircase. The dashed red curve $1-0.8^{x}$ joins its corners and is not the CDF between them.'},
  [ given('m3-ex-geocdf', 'Each attempt to connect succeeds with probability $0.2$, independently. $X$ is the number of the first successful attempt.<div class="nsep"></div>Find $F_X(x)$ for every real $x$, $F_X(3.5)$ and $P(2<X\\le6)$.',
      ['$0.488$','$0.5421$','$0.2$'], 0, 'No value lies between $3$ and $3.5$, so $F_X(3.5)=F_X(3)=1-0.8^{3}$.', 'Predict $F_X(3.5)$ first.'),
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 1 · At an integer $n\\ge1$', tex:'\\begin{aligned}F_X(n)&=\\sum_{k=1}^{n}0.2(0.8)^{k-1}=0.2\\cdot\\frac{1-0.8^{n}}{1-0.8}\\\\&=0.2\\cdot\\frac{1-0.8^{n}}{0.2}=1-0.8^{n}\\end{aligned}',
        note:'A finite geometric sum: $\\sum_{k=1}^{n}r^{k-1}=(1-r^{n})/(1-r)$ with $r=0.8$.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 2 · At every real $x$', tex:'F_X(x)=\\begin{cases}0, & x<1\\\\1-0.8^{\\lfloor x\\rfloor}, & x\\ge1\\end{cases}',
        note:'Between two integers no value of $X$ is added, so $F_X$ keeps its value at the integer below. $\\lfloor x\\rfloor$ is that integer.'}]} ]),

slide('m3-ex-geocdf-b', 'Worked example: the CDF of a geometric variable (2/2)', EW,
  'Evaluate the geometric CDF between integers and find an interval probability.',
  'worked example geometric cdf floor interval probability check common error',
  {t:'fig', frame:true, grow:true, svg:figGeoCdf,
    caption:'The same staircase. The dashed curve $1-0.8^{x}$ meets it only at the integers.'},
  [ {t:'eq', label:'Step 3 · Between integers', tex:'F_X(3.5)=1-0.8^{\\lfloor3.5\\rfloor}=1-0.8^{3}=1-0.512=0.488',
      note:'No value of $X$ lies in $(3,3.5]$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 4 · The interval $(2,6]$', tex:'\\begin{aligned}P(2<X\\le6)&=F_X(6)-F_X(2)=(1-0.8^{6})-(1-0.8^{2})\\\\&=0.8^{2}-0.8^{6}=0.64-0.262144=0.377856\\approx0.3779\\end{aligned}',
        note:'The interval rule, with the formula of Step 1 at $n=6$ and $n=2$.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'ok', head:'Check', html:'Add the stems $3$ to $6$: $0.128+0.1024+0.08192+0.06554\\approx0.3779$.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'err', head:'Common error', html:'Writing $1-0.8^{x}$ at $x=3.5$ gives $0.5421$, a value the CDF never takes.'}]} ], {steps:3}),

realGallery({ id:'m3-real-cdf', nav:'CDFs around us', title:'CDFs around us', eyebrow:E34,
  objective:'Read CDFs of everyday counts and find probabilities from them.',
  keywords:'examples cdf die geometric first six poisson goals first digit staircase',
  figs:g34,
  notes:[
    {t:'note', kind:'def', head:'One curve for every question', html:'Each staircase answers every question of the form $P(a<X\\le b)$ with one subtraction.'},
    {t:'note', kind:'warn', head:'No end', html:'When the values grow without bound, the CDF climbs towards $1$ without reaching it at any finite $x$.'}
  ]}),

labScene('m3-lab-cdf', 'PMF and CDF', E34,
  'Move an interval along a PMF and its CDF, and compare the sum of stems with the difference of CDF values.',
  'laboratory cdf pmf interval a b difference staircase jumps',
  'Choose a PMF and move $a$ and $b$. Compare the stems inside $(a,b]$ with the rise of the CDF from $a$ to $b$.', 'CD'),

codeScene('m3-code-cdf', 'The CDF', E34,
  'Build a CDF as a running sum and find interval probabilities in a program.',
  'code matlab python program cdf cumulative sum interval probability jumps'),

/* ---------------------------------------------------------------- 3.5 ---- */
slide('m3-averages', 'Averages of a data set', E35,
  'Find the mean, the median and the mode of a list of observations.',
  'averages data set sample mean median mode statistic parameter',
  {t:'fig', frame:true, grow:true, svg:figData,
    caption:'Dropped calls on ten days, one dot a day. The mean is $3$, the median $2.5$, and the mode, amber, is $2$.'},
  [ {t:'note', kind:'def', head:'Three averages', html:'For data $x_1,\\dots,x_n$: the <b>mean</b> is $(x_1+\\dots+x_n)/n$, the <b>median</b> is the middle value in sorted order, and the <b>mode</b> is the most frequent value.'},
    {t:'note', kind:'def', head:'Statistic and parameter', html:'A number computed from data is a <b>statistic</b>. A number fixed by a probability model, such as $E[X]$, is a <b>parameter</b>.'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'warn', head:'An even count', html:'With $10$ values the median is the mean of the fifth and sixth sorted values: $(2+3)/2=2.5$.'}]},
    {t:'reveal', at:2, items:[
      given('m3-averages', 'The data $1,1,2,2,2,3,4,4,5,6$.<div class="nsep"></div>What is the mean?',
        ['$2$','$2.5$','$3$'], 2, 'The values add to $30$, and $30/10=3$.')]} ]),

slide('m3-mean', 'The expected value', E35,
  'Find the expected value of a discrete random variable as a weighted sum of its values.',
  'expected value mean mu_X weighted sum balance point pmf',
  {t:'fig', frame:true, grow:true, svg:figMean,
    caption:'The stems of $P_X(x)=c/x$ balance on the green wedge at $E[X]=2$.'},
  [ {t:'eq', label:'Expected value', tex:'E[X]=\\mu_X=\\sum_{x\\in S_X}x\\,P_X(x)'},
    {t:'note', kind:'def', head:'Definition', html:'Each value is weighted by its probability. If the stems were masses on a rod, $E[X]$ is the point where the rod balances.'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'err', head:'Common error', html:'Taking $E[X]$ as a value $X$ must take or as the most likely value. A fair die has $E[X]=3.5$.'}]},
    {t:'reveal', at:2, items:[
      given('m3-mean', '$P_X(x)=c/x$ on $\\{1,2,3,6\\}$ with $c=1/2$.<div class="nsep"></div>What is $E[X]$?',
        ['$2$','$3$','$1$'], 0, 'Each term is $x\\cdot\\tfrac{1}{2x}=\\tfrac12$, and four terms give $2$.')]} ]),

slide('m3-mean-freq', 'Expected value as a long-run average', E35,
  'Relate the expected value to the average of many independent observations.',
  'expected value long run average relative frequency sample mean simulation',
  {t:'fig', frame:true, grow:true, svg:figRunning,
    caption:'The average of $n$ independent draws from $P_X(x)=c/x$, with a fixed seed. It wanders at first and then stays close to $E[X]=2$.'},
  [ {t:'eq', label:'Sample average', tex:'m_n=\\frac{x_1+x_2+\\cdots+x_n}{n}=\\sum_{x}x\\,\\frac{n_x}{n}'},
    {t:'note', kind:'def', head:'Grouping by value', html:'Group the draws by value: $n_x$ of them equal $x$. As $n$ grows, $n_x/n$ approaches $P_X(x)$, so $m_n$ approaches $E[X]$.'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'warn', head:'A statistic', html:'$m_n$ changes from one run to the next. $E[X]$ is a fixed number of the model.'}]},
    {t:'reveal', at:2, items:[
      given('m3-mean-freq', 'A fair die is rolled $10\\,000$ times.<div class="nsep"></div>The average of the rolls is close to',
        ['$3$','$3.5$','$6$'], 1, '$E[X]=(1+2+\\dots+6)/6=3.5$.')]} ]),

slide('m3-mean-families', 'Expected values of the families', E35,
  'State the expected values of the six families and derive the geometric one.',
  'expected value families bernoulli geometric binomial pascal uniform poisson mean',
  {t:'fig', frame:true, grow:true, svg:figGeoMean,
    caption:'Geometric $(0.25)$: the first success comes on trial $4$ on average.'},
  [ {t:'eq', label:'Means of the families', tex:'\\begin{aligned}&\\text{Bernoulli } p,\\quad \\text{geometric } 1/p,\\quad \\text{binomial } np\\\\&\\text{Pascal } k/p,\\quad \\text{uniform } (k+l)/2,\\quad \\text{Poisson } \\alpha\\end{aligned}'},
    {t:'note', kind:'def', head:'Means as sums', html:'Each mean is the sum $\\sum_x xP_X(x)$ for the PMF of the family. The next slide works it out for the geometric family.'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'warn', head:'Read them as rates', html:'A success rate $p$ per trial gives one success every $1/p$ trials, and $k$ successes every $k/p$.'}]},
    {t:'reveal', at:2, items:[
      given('m3-mean-families', 'Binomial $(20,0.15)$.<div class="nsep"></div>What is $E[X]$?',
        ['$0.15$','$3$','$20$'], 1, '$np=20\\times0.15=3$.')]} ]),

slide('m3-mean-geo-b', 'The mean of a geometric variable (derivation)', E35,
  'Derive E[X] = 1/p for a geometric random variable from the geometric series.',
  'derivation expected value geometric series derivative sum x q to the x minus 1',
  {t:'fig', frame:true, grow:true, svg:figGeoMean,
    caption:'Geometric $(0.25)$. The weighted sum of the stems balances at $1/p=4$.'},
  [ {t:'eq', label:'Step 1 · Start from the definition', tex:'E[X]=\\sum_{x=1}^{\\infty}x\\,p\\,q^{x-1}=p\\sum_{x=1}^{\\infty}x\\,q^{x-1},\\qquad q=1-p',
      note:'Put the geometric PMF into $\\sum_x xP_X(x)$ and take the constant $p$ out of the sum.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · Differentiate the geometric series', tex:'\\begin{aligned}\\sum_{x=0}^{\\infty}q^{x}&=\\frac1{1-q}\\\\\\sum_{x=1}^{\\infty}x\\,q^{x-1}&=\\frac{d}{dq}\\,\\frac1{1-q}=\\frac1{(1-q)^{2}}\\end{aligned}',
        note:'The series converges for $0\\le q<1$. Differentiate both sides term by term with respect to $q$.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 3 · Put it back', tex:'E[X]=p\\cdot\\frac1{(1-q)^{2}}=\\frac{p}{p^{2}}=\\frac1p',
        note:'$1-q=p$.'}]},
    {t:'reveal', at:3, items:[
      {t:'eq', label:'Step 4 · $p=0.25$', tex:'E[X]=\\frac1{0.25}=4',
        note:'A success on one trial in four gives the first success on trial $4$ on average.'}]} ], {steps:3}),

slide('m3-poisson-limit', 'Poisson as a limit of binomial', E35,
  'See that a binomial count with many trials and a small success probability is close to Poisson.',
  'poisson limit binomial many trials small p alpha n large approximation',
  {t:'fig', frame:true, grow:true, svg:figLimit,
    caption:'Teal stems: Poisson $(2)$. Amber points: binomial $(10,0.2)$, which has the same mean. With more trials and a smaller $p$ the points close in on the stems.'},
  [ {t:'eq', label:'The limit · $\\alpha=np$ fixed', tex:'\\lim_{n\\to\\infty}\\binom nx\\left(\\frac\\alpha n\\right)^{x}\\left(1-\\frac\\alpha n\\right)^{n-x}=\\frac{\\alpha^{x}e^{-\\alpha}}{x!}'},
    {t:'note', kind:'def', head:'Many short pieces', html:'Split an interval into $n$ short pieces. Each piece holds at most one arrival, with probability $\\alpha/n$, independently of the others. The number of pieces with an arrival is binomial $(n,\\alpha/n)$.'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'warn', head:'The zero term', html:'$P_X(0)$ is $0.8^{10}\\approx0.1074$ for $n=10$, $0.98^{100}\\approx0.1326$ for $n=100$, and $e^{-2}\\approx0.1353$ in the limit.'}]},
    {t:'reveal', at:2, items:[
      given('m3-poisson-limit', 'A page of $1000$ characters has each character in error with probability $0.002$, independently.<div class="nsep"></div>The number of errors is close to',
        ['Poisson $(2)$','Poisson $(0.002)$','Poisson $(1000)$'], 0, '$\\alpha=np=1000\\times0.002=2$.')]} ]),

slide('m3-poisson-limit-b', 'Poisson as a limit of binomial (derivation)', E35,
  'Derive the Poisson PMF as the limit of the binomial PMF with np fixed.',
  'derivation poisson limit binomial factors e to the minus alpha n large',
  {t:'fig', frame:true, grow:true, svg:figLimit,
    caption:'Binomial $(10,0.2)$ against Poisson $(2)$. Each factor of Step 2 moves towards its limit as $n$ grows.'},
  [ {t:'eq', label:'Step 1 · Write the binomial term with $p=\\alpha/n$', tex:'\\binom nx\\Big(\\frac\\alpha n\\Big)^{x}\\Big(1-\\frac\\alpha n\\Big)^{n-x}=\\frac{n(n-1)\\cdots(n-x+1)}{n^{x}}\\cdot\\frac{\\alpha^{x}}{x!}\\cdot\\Big(1-\\frac\\alpha n\\Big)^{n}\\Big(1-\\frac\\alpha n\\Big)^{-x}',
      note:'Write $\\binom nx=n(n-1)\\cdots(n-x+1)/x!$ and split the last power into two.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · The limit of each factor', tex:'\\frac{n(n-1)\\cdots(n-x+1)}{n^{x}}\\to1,\\qquad\\Big(1-\\frac\\alpha n\\Big)^{n}\\to e^{-\\alpha},\\qquad\\Big(1-\\frac\\alpha n\\Big)^{-x}\\to1',
        note:'With $x$ fixed, the first factor is $x$ ratios $(n-i)/n$, each tending to $1$. The middle limit is the definition of $e^{-\\alpha}$.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 3 · Multiply the limits', tex:'\\lim_{n\\to\\infty}\\binom nx\\Big(\\frac\\alpha n\\Big)^{x}\\Big(1-\\frac\\alpha n\\Big)^{n-x}=\\frac{\\alpha^{x}e^{-\\alpha}}{x!}',
        note:'The factor $\\alpha^{x}/x!$ does not depend on $n$.'}]},
    {t:'reveal', at:3, items:[
      {t:'eq', label:'Step 4 · The zero term, $\\alpha=2$', tex:'0.8^{10}\\approx0.1074,\\qquad0.98^{100}\\approx0.1326,\\qquad e^{-2}\\approx0.1353',
        note:'$P_X(0)=(1-\\alpha/n)^{n}$ for $n=10$, $n=100$, and in the limit.'}]} ], {steps:3}),

slide('m3-ex-mean', 'Worked example: the mean number of tests (1/2)', EW,
  'Find the expected value from a PMF built in an earlier example.',
  'worked example expected value tests until failure pmf mean',
  {t:'fig', frame:true, grow:true, svg:figTestsMean,
    caption:'The PMF of the number of tests passed, with $E[X]=2.439$ marked. Most of the mass sits at $3$, so the mean lies close to it.'},
  [ given('m3-ex-mean', 'The part of the earlier example: at most three tests, each passed with probability $0.9$ independently, stopping at the first failure. $X$ counts the tests passed.<div class="nsep"></div>Find $E[X]$.',
      ['$2.439$','$2.7$','$3$'], 0, 'The mean lies below $3$, since some parts stop early.', 'Predict $E[X]$ first.'),
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 1 · The PMF', tex:'P_X(0)=0.1,\\quad P_X(1)=0.09,\\quad P_X(2)=0.081,\\quad P_X(3)=0.729',
        note:'This is the PMF found from the tree in the earlier example.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 2 · The weighted sum', tex:'\\begin{aligned}E[X]&=\\sum_{x}x\\,P_X(x)\\\\&=0(0.1)+1(0.09)+2(0.081)+3(0.729)\\end{aligned}',
        note:'Weight each value of $X$ by its probability.'}]} ]),

slide('m3-ex-mean-b', 'Worked example: the mean number of tests (2/2)', EW,
  'Evaluate the weighted sum and compare it with the mean when no test stops early.',
  'worked example expected value tests binomial comparison stopping rule',
  {t:'fig', frame:true, grow:true, svg:figTestsMean,
    caption:'The PMF with $E[X]=2.439$ marked. Most of the mass sits at $3$.'},
  [ {t:'eq', label:'Step 3 · Add the terms', tex:'E[X]=0+0.09+0.162+2.187=2.439',
      note:'Each term is one product of Step 2.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 4 · Without the stopping rule', tex:'E[Y]=np=3(0.9)=2.7',
        note:'If all three tests always ran, the passes $Y$ would be binomial $(3,0.9)$. Stopping early lowers the mean.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'ok', head:'Check', html:'$E[X]$ lies between the smallest value $0$ and the largest value $3$, and close to $3$, where $0.729$ of the mass sits.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'err', head:'Common error', html:'Averaging the values without weights: $(0+1+2+3)/4=1.5$. The values are not equally likely.'}]} ], {steps:3}),

realGallery({ id:'m3-real-mean', nav:'Means around us', title:'Means around us', eyebrow:E35,
  objective:'Read expected values of everyday games and counts.',
  keywords:'examples expected value die roulette geometric poisson goals mean',
  figs:g35,
  notes:[
    {t:'note', kind:'def', head:'The long run', html:'An expected value is the average over many repetitions. A single play can land far from it.'},
    {t:'note', kind:'warn', head:'A negative mean', html:'Roulette has $E[X]=-1/37$ a play. Over $3700$ plays the expected loss is $100$ units.'}
  ]}),

labScene('m3-lab-mean', 'Expected value as a long-run average', E35,
  'Simulate many observations of a random variable and watch their average settle at the expected value.',
  'laboratory expected value sample average simulation seed long run convergence',
  'Choose a PMF and a number of observations. Watch the running average of the draws approach $E[X]$.', 'AV'),

codeScene('m3-code-mean', 'Expected value', E35,
  'Compute expected values by the sum and compare them with sample averages.',
  'code matlab python program expected value sample mean simulation families'),

/* ---------------------------------------------------------------- 3.6 ---- */
slide('m3-derived', 'Derived random variables', E36,
  'Describe a function of a random variable as a new random variable.',
  'derived random variable function of random variable Y equals g of X mapping',
  {t:'fig', frame:true, grow:true, svg:()=>figMap(false),
    caption:'Hours parked $x$ (top) and the fee $y=g(x)$ (bottom): $3$ for the first hour, $2$ for each further hour, and at most $9$. Both $4$ and $5$ hours cost $9$.'},
  [ {t:'eq', label:'Derived random variable', tex:'Y=g(X):\\qquad Y(s)=g\\big(X(s)\\big)'},
    {t:'note', kind:'def', head:'Definition', html:'Applying a function $g$ to the value of $X$ gives a new random variable $Y$. It is <b>derived</b> from $X$.'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'warn', head:'The range', html:'$S_Y$ is the set of values $g(x)$ for $x\\in S_X$. Here $S_X=\\{1,\\dots,5\\}$ and $S_Y=\\{3,5,7,9\\}$.'}]},
    {t:'reveal', at:2, items:[
      given('m3-derived', 'The fee rule of the figure.<div class="nsep"></div>What is $g(3)$?',
        ['$5$','$7$','$9$'], 1, '$3+2(3-1)=7$, below the cap of $9$.')]} ]),

slide('m3-derived-pmf', 'The PMF of a derived random variable', E36,
  'Find the PMF of Y = g(X) by adding the probabilities of the values of x that give each y.',
  'pmf derived random variable many to one sum over x g(x)=y common error',
  {t:'fig', frame:true, svg:figSquare,
    caption:'Left, $X$ on $\\{-2,\\dots,2\\}$. Right, $Y=X^{2}$. The two amber stems at $x=\\pm1$ add into the green stem at $y=1$.'},
  [ {t:'eq', label:'PMF of $Y=g(X)$', tex:'\\begin{aligned}\\{Y=y\\}&=\\bigcup_{x:\\,g(x)=y}\\{X=x\\}\\\\P_Y(y)&=\\sum_{x:\\,g(x)=y}P_X(x)\\end{aligned}',
      note:'$Y=y$ happens when $X$ takes any value $x$ with $g(x)=y$. These events are disjoint, so axiom 3 adds them.'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'err', head:'Common error', html:'Copying $P_X(x)$ to $g(x)$ one by one. Then $Y=1$ gets $0.2$ twice, not $0.4$ once, and the PMF of $Y$ lists a value twice.'}]},
    {t:'reveal', at:2, items:[
      given('m3-derived-pmf', 'The PMF of $X$ in the figure, and $Y=X^{2}$.<div class="nsep"></div>What is $P_Y(4)$?',
        ['$0.1$','$0.2$','$0.4$'], 1, '$x=-2$ and $x=2$ give $4$: $0.1+0.1=0.2$.')]} ]),

slide('m3-ex-parking', 'Worked example: a parking fee (1/2)', EW,
  'Find the PMF of a capped fee from the PMF of the hours parked.',
  'worked example parking fee derived random variable cap pmf',
  {t:'fig', frame:true, grow:true, svg:figFee,
    caption:'The PMF of the fee $Y$. The green stem at $9$ collects the cars parked $4$ or $5$ hours.'},
  [ given('m3-ex-parking', 'A car stays $X$ hours, with $P_X(x)=0.3$, $0.25$, $0.2$, $0.15$, $0.1$ for $x=1,\\dots,5$. The fee is $3$ for the first hour and $2$ for each further hour, at most $9$.<div class="nsep"></div>Find the PMF of the fee $Y$.',
      ['$0.1$','$0.15$','$0.25$'], 2, 'The cap makes $g(4)=g(5)=9$: $0.15+0.1$.', 'Predict $P_Y(9)$ first.'),
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 1 · The fee rule', tex:'g(x)=\\min\\big(3+2(x-1),\\,9\\big)',
        note:'$3$ for the first hour, $2$ for each of the other $x-1$ hours, and never more than $9$.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 2 · The fee for each $x$', tex:'\\begin{aligned}g(1)&=3, & g(2)&=5, & g(3)&=7\\\\g(4)&=\\min(9,9)=9, & g(5)&=\\min(11,9)=9\\end{aligned}',
        note:'The cap acts only at $x=5$. So $S_Y=\\{3,5,7,9\\}$.'}]} ]),

slide('m3-ex-parking-b', 'Worked example: a parking fee (2/2)', EW,
  'Group the hours by fee to find the PMF of the fee, and check it.',
  'worked example parking fee pmf grouping cap check common error',
  {t:'fig', frame:true, grow:true, svg:figFee,
    caption:'The PMF of the fee $Y$. The green stem at $9$ collects the cars parked $4$ or $5$ hours.'},
  [ {t:'eq', label:'Step 3 · Fees reached by one $x$', tex:'P_Y(3)=P_X(1)=0.3,\\quad P_Y(5)=P_X(2)=0.25,\\quad P_Y(7)=P_X(3)=0.2',
      note:'Each of these fees comes from a single number of hours.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 4 · The fee reached by two values of $x$', tex:'P_Y(9)=P_X(4)+P_X(5)=0.15+0.1=0.25',
        note:'$\\{Y=9\\}=\\{X=4\\}\\cup\\{X=5\\}$, and the two events are disjoint.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'ok', head:'Check', html:'$0.3+0.25+0.2+0.25=1$, and $P_Y(y)=0$ for every other $y$.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'err', head:'Common error', html:'Listing $9$ twice, with $0.15$ and $0.1$. A PMF has one stem for each value.'}]} ], {steps:3}),

realGallery({ id:'m3-real-derived', nav:'Derived variables around us', title:'Derived variables around us', eyebrow:E36,
  objective:'Recognise everyday quantities that are functions of a random variable.',
  keywords:'examples derived random variable parity winnings truncated count square',
  figs:g36,
  notes:[
    {t:'note', kind:'def', head:'A rule applied to a value', html:'A fee, a prize or a capped count is a rule applied to the value of a random variable. Its PMF comes from grouping the values of $x$.'},
    {t:'note', kind:'warn', head:'One to one or many to one', html:'When $g$ never repeats a value, $P_Y(g(x))=P_X(x)$. When it repeats, the probabilities add.'}
  ]}),

labScene('m3-lab-derived', 'A function of a random variable', E36,
  'Apply different functions to one random variable and watch the values of x group into each y.',
  'laboratory derived random variable function square absolute value minimum pmf grouping',
  'Choose a function $g$. Watch the stems of $X$ that share a value of $g$ move together into one stem of $Y$.', 'FN'),

codeScene('m3-code-derived', 'Derived random variables', E36,
  'Find the PMF of a derived random variable by grouping values in a program.',
  'code matlab python program derived random variable pmf grouping parking fee'),

/* ---------------------------------------------------------------- 3.7 ---- */
slide('m3-eg', 'The expected value of a function', E37,
  'Find E[g(X)] directly from the PMF of X.',
  'expected value of function E g(X) sum g(x) P_X(x) derived parking fee',
  {t:'fig', frame:true, grow:true, svg:()=>pmf({xs:HX, ps:HP, labs:true, pl:['g=3','g=5','g=7','g=9','g=9'], yr:[0,0.4], yticks:[0,0.1,0.2,0.3]}),
    caption:'The PMF of the hours parked, with the fee $g(x)$ written above each stem. $E[Y]$ weights each fee by the probability of its stem.'},
  [ {t:'eq', label:'Expected value of $Y=g(X)$', tex:'E[Y]=E[g(X)]=\\sum_{x\\in S_X}g(x)\\,P_X(x)'},
    {t:'eq', label:'Derivation · group the terms by $y$', tex:'\\begin{aligned}\\sum_{x}g(x)P_X(x)&=\\sum_{y}\\ \\sum_{x:\\,g(x)=y}y\\,P_X(x)\\\\&=\\sum_{y}y\\sum_{x:\\,g(x)=y}P_X(x)=\\sum_{y}y\\,P_Y(y)\\end{aligned}',
      note:'Inside a group every term has $g(x)=y$, so take $y$ out. The inner sum is $P_Y(y)$.'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'warn', head:'Both ways', html:'$\\sum_x g(x)P_X(x)=3(0.3)+5(0.25)+7(0.2)+9(0.15)+9(0.1)=5.8$, and $\\sum_y yP_Y(y)=3(0.3)+5(0.25)+7(0.2)+9(0.25)=5.8$.'}]},
    {t:'reveal', at:2, items:[
      given('m3-eg', 'A fair die shows $X$. A game pays $Y=X^{2}$.<div class="nsep"></div>What is $E[Y]$?',
        ['$12.25$','$91/6$','$21$'], 1, '$(1+4+9+16+25+36)/6=91/6\\approx15.17$.')]} ]),

slide('m3-linear', 'A linear function of X', E37,
  'Find the expected value of aX + b from the expected value of X.',
  'expected value linear function aX plus b shift scale deviation zero mean',
  {t:'fig', frame:true, svg:figLinear,
    caption:'Left, $X$ with $\\mu_X=2$. Right, $Y=3X-1$, the same stems moved to $3x-1$, with $\\mu_Y=3(2)-1=5$.'},
  [ {t:'eq', label:'Linear rule', tex:'E[aX+b]=a\\,E[X]+b'},
    {t:'eq', label:'Derivation', tex:'\\begin{aligned}E[aX+b]&=\\sum_x(ax+b)P_X(x)\\\\&=a\\sum_x xP_X(x)+b\\sum_x P_X(x)=a\\,E[X]+b\\end{aligned}',
      note:'Use $E[g(X)]$ with $g(x)=ax+b$, split the sum, and use $\\sum_x P_X(x)=1$.'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'warn', head:'The deviation', html:'With $a=1$ and $b=-\\mu_X$: $E[X-\\mu_X]=0$. The deviations from the mean balance out.'}]},
    {t:'reveal', at:2, items:[
      given('m3-linear', 'A sensor reads $X$ with $E[X]=20$ degrees Celsius.<div class="nsep"></div>What is the expected reading in Fahrenheit, $1.8X+32$?',
        ['$36$','$52$','$68$'], 2, '$1.8(20)+32=68$.')]} ]),

slide('m3-g-of-mean', 'E[g(X)] is not g(E[X])', E37,
  'Tell when the expected value of a function differs from the function of the expected value.',
  'E g of X versus g of E X square convex common error second moment',
  {t:'fig', frame:true, grow:true, svg:figConvex,
    caption:'The points $(x,x^{2})$ for the values of the $c/x$ PMF. The weighted mean of their heights, $E[X^{2}]=6$, lies above $(E[X])^{2}=4$.'},
  [ {t:'eq', label:'In general', tex:'E[g(X)]\\ne g\\big(E[X]\\big)'},
    {t:'eq', label:'The example · $P_X(x)=\\tfrac1{2x}$ on $\\{1,2,3,6\\}$', tex:'\\begin{aligned}E[X^{2}]&=\\sum_x x^{2}\\cdot\\frac1{2x}=\\frac12(1+2+3+6)=6\\\\(E[X])^{2}&=2^{2}=4\\end{aligned}',
      note:'Each term $x^{2}/(2x)$ is $x/2$. The mean $E[X]=2$ comes from the earlier slide.'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'err', head:'Common error', html:'Writing $E[X^{2}]=(E[X])^{2}$. The two are equal only when $X$ takes a single value.'}]},
    {t:'reveal', at:2, items:[
      given('m3-g-of-mean', '$X$ is $0$ or $2$, each with probability $1/2$.<div class="nsep"></div>What is $E[X^{2}]$?',
        ['$1$','$2$','$4$'], 1, '$\\tfrac12(0)+\\tfrac12(4)=2$, while $(E[X])^{2}=1$.')]} ]),

slide('m3-ex-stock', 'Worked example: how many cakes to bake (1/2)', EW,
  'Choose a decision by comparing expected values of a function of a random demand.',
  'worked example newsvendor bakery stock demand expected profit decision',
  {t:'fig', frame:true, grow:true, svg:figStock,
    caption:'The expected profit for each number of cakes baked. It is largest, $11$, at $s=3$.'},
  [ given('m3-ex-stock', 'A bakery bakes $s$ cakes at a cost of $3$ each and sells each at $10$, up to the demand $X$. Unsold cakes are lost. $P_X(x)=0.1$, $0.2$, $0.3$, $0.25$, $0.15$ for $x=0,\\dots,4$.<div class="nsep"></div>Find the expected profit for $s=3$, and the best $s$.',
      ['$11$','$12.5$','$9.5$'], 0, '$E[g_3(X)]$ weights each profit by $P_X(x)$.', 'Predict $E[g_3(X)]$ first.'),
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 1 · The profit for each demand, $s=3$', tex:'g_3(x)=10\\min(x,3)-3(3):\\qquad g_3(0),\\dots,g_3(4)=-9,\\ 1,\\ 11,\\ 21,\\ 21',
        note:'The bakery sells $\\min(x,3)$ cakes at $10$ each and pays $3$ for each of the $3$ cakes baked.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 2 · The expected profit', tex:'\\begin{aligned}E[g_3(X)]&=-9(0.1)+1(0.2)+11(0.3)+21(0.25)+21(0.15)\\\\&=-0.9+0.2+3.3+5.25+3.15=11\\end{aligned}',
        note:'Weight each profit by the probability of its demand.'}]} ]),

slide('m3-ex-stock-b', 'Worked example: how many cakes to bake (2/2)', EW,
  'Compare the expected profit for every stock level, and compare it with the profit at the mean demand.',
  'worked example newsvendor stock expected profit compare g of mean common error',
  {t:'fig', frame:true, grow:true, svg:figStock,
    caption:'The expected profit for each number of cakes baked. It is largest, $11$, at $s=3$.'},
  [ {t:'eq', label:'Step 3 · The other stock levels', tex:'\\begin{aligned}E[g_1(X)]&=-3(0.1)+7(0.9)=6\\\\E[g_2(X)]&=-6(0.1)+4(0.2)+14(0.7)=10\\\\E[g_4(X)]&=-12(0.1)-2(0.2)+8(0.3)+18(0.25)+28(0.15)=9.5\\end{aligned}',
      note:'Use $g_s(x)=10\\min(x,s)-3s$. Demands at or above $s$ all give the same profit, so their probabilities add.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 4 · The profit at the mean demand', tex:'\\begin{aligned}E[X]&=0.2+0.6+0.75+0.6=2.15\\\\g_3(E[X])&=10(2.15)-9=12.5\\end{aligned}',
        note:'$g_3$ is not linear, so $g_3(E[X])$ need not equal $E[g_3(X)]=11$.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'ok', head:'Check', html:'The expected profits $0$, $6$, $10$, $11$, $9.5$ rise and then fall. Above $s=4$ the demand never grows, so each extra cake costs $3$. So $s=3$ is best.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'err', head:'Common error', html:'Planning with $g_3(E[X])=12.5$. It overstates the profit, because unsold cakes and lost sales are averaged away.'}]} ], {steps:3}),

realGallery({ id:'m3-real-eg', nav:'Expected functions around us', title:'Expected functions around us', eyebrow:E37,
  objective:'Find expected values of prizes, losses and profits that are functions of a random variable.',
  keywords:'examples expected value function die square insurance premium prize newsvendor',
  figs:g37,
  notes:[
    {t:'note', kind:'def', head:'Weight the rule', html:'For a prize, a loss or a profit $g(X)$, weight $g(x)$ by $P_X(x)$ and add. No PMF of $g(X)$ is needed.'},
    {t:'note', kind:'warn', head:'Not the rule of the mean', html:'Only a linear rule gives $E[g(X)]=g(E[X])$ for every PMF. A capped or squared quantity needs the full sum.'}
  ]}),

labScene('m3-lab-stock', 'How many to stock', E37,
  'Change the stock level, the price and the demand model, and find the stock with the largest expected profit.',
  'laboratory newsvendor stock level expected profit demand pmf poisson function of random variable',
  'Choose a demand model, a cost and a price. Move the stock level $s$ and compare $E[g_s(X)]$ with $g_s(E[X])$.', 'NV'),

codeScene('m3-code-eg', 'Expected values of functions', E37,
  'Compute E[g(X)] two ways and compare it with g(E[X]).',
  'code matlab python program expected value function second moment newsvendor'),

/* ---------------------------------------------------------------- 3.8 ---- */
slide('m3-var', 'Variance and standard deviation', E38,
  'Measure the spread of a random variable about its mean.',
  'variance standard deviation spread deviation mean squared error sigma',
  {t:'fig', frame:true, svg:figSpread,
    caption:'Two PMFs with mean $5$. Left, values $4,5,6$: $\\sigma\\approx0.8165$. Right, values $1,5,9$: $\\sigma\\approx3.266$. Each green bar spans $\\mu\\pm\\sigma$.'},
  [ {t:'eq', label:'Variance and standard deviation', tex:'\\operatorname{Var}[X]=E\\big[(X-\\mu_X)^{2}\\big],\\qquad \\sigma_X=\\sqrt{\\operatorname{Var}[X]}'},
    {t:'note', kind:'def', head:'Definition', html:'The variance is the expected squared distance from the mean. The standard deviation $\\sigma_X$ is in the units of $X$.'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'warn', head:'Best guess', html:'Guessing $X$ by a number $\\hat x$ gives the mean squared error $E[(X-\\hat x)^{2}]$. It is smallest for $\\hat x=E[X]$, and then it equals $\\operatorname{Var}[X]$.'}]},
    {t:'reveal', at:2, items:[
      given('m3-var', 'The left PMF: $4$, $5$, $6$, each with probability $1/3$.<div class="nsep"></div>What is $\\operatorname{Var}[X]$?',
        ['$1/3$','$2/3$','$1$'], 1, '$\\tfrac13\\big((-1)^{2}+0^{2}+1^{2}\\big)=\\tfrac23$.')]} ]),

slide('m3-var-short', 'A shortcut for the variance', E38,
  'Compute the variance as the second moment minus the square of the mean.',
  'variance shortcut second moment E X squared minus mean squared moments',
  {t:'fig', frame:true, grow:true, svg:figDev,
    caption:'The $c/x$ PMF with each squared deviation from $\\mu_X=2$ written above its stem.'},
  [ {t:'eq', label:'Shortcut', tex:'\\begin{aligned}\\operatorname{Var}[X]&=E[X^{2}-2\\mu_XX+\\mu_X^{2}]\\\\&=E[X^{2}]-2\\mu_X^{2}+\\mu_X^{2}\\\\&=E[X^{2}]-\\mu_X^{2}\\end{aligned}'},
    {t:'note', kind:'def', head:'Moments', html:'$E[X^{n}]$ is the $n$-th <b>moment</b> and $E[(X-\\mu_X)^{n}]$ the $n$-th <b>central moment</b>. The variance is the second central moment.'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'warn', head:'Both ways', html:'By definition: $\\tfrac12(1)+\\tfrac14(0)+\\tfrac16(1)+\\tfrac1{12}(16)=2$. By the shortcut: $E[X^{2}]-\\mu_X^{2}=6-4=2$.'}]},
    {t:'reveal', at:2, items:[
      given('m3-var-short', 'The $c/x$ PMF, with $\\operatorname{Var}[X]=2$.<div class="nsep"></div>What is $\\sigma_X$?',
        ['$1.414$','$2$','$4$'], 0, '$\\sqrt2\\approx1.414$.')]} ]),

slide('m3-var-lin', 'The variance of aX + b', E38,
  'Find the variance of a linear function of a random variable.',
  'variance linear function aX plus b scale shift a squared standard deviation',
  {t:'fig', frame:true, svg:figLinear,
    caption:'$Y=3X-1$ stretches the stems of $X$ by $3$ and shifts them by $-1$. The shift moves the mean and leaves the spread alone.'},
  [ {t:'eq', label:'Scale and shift', tex:'\\operatorname{Var}[aX+b]=a^{2}\\operatorname{Var}[X],\\qquad \\sigma_{aX+b}=|a|\\,\\sigma_X'},
    {t:'eq', label:'Derivation', tex:'\\begin{aligned}aX+b-E[aX+b]&=aX+b-(a\\mu_X+b)=a(X-\\mu_X)\\\\\\operatorname{Var}[aX+b]&=E\\big[a^{2}(X-\\mu_X)^{2}\\big]=a^{2}\\operatorname{Var}[X]\\end{aligned}',
      note:'Use the linear rule for the mean, square the deviation, and take $a^{2}$ out of the expected value.'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'err', head:'Common error', html:'Writing $\\operatorname{Var}[3X-1]=3\\operatorname{Var}[X]-1$. The scale enters squared and the shift drops out: $9\\times2=18$.'}]},
    {t:'reveal', at:2, items:[
      given('m3-var-lin', '$\\operatorname{Var}[X]=4$.<div class="nsep"></div>What is $\\operatorname{Var}[5-2X]$?',
        ['$-3$','$8$','$16$'], 2, '$(-2)^{2}\\times4=16$. The sign of $a$ disappears when it is squared.')]} ]),

slide('m3-var-families', 'Variances of the families', E38,
  'State the variances of the six families.',
  'variance families bernoulli geometric binomial pascal uniform poisson standard deviation',
  {t:'fig', frame:true, grow:true, svg:figPoiSigma,
    caption:'Poisson $(4)$, with mean $4$ and variance $4$. The green stems lie within $\\mu\\pm\\sigma=4\\pm2$ and hold about $0.7977$ of the mass.'},
  [ {t:'eq', label:'Variances of the families', tex:'\\begin{aligned}&\\text{Bernoulli } p(1-p),\\quad \\text{geometric } (1-p)/p^{2}\\\\&\\text{binomial } np(1-p),\\quad \\text{Pascal } k(1-p)/p^{2}\\\\&\\text{uniform } (l-k)(l-k+2)/12,\\quad \\text{Poisson } \\alpha\\end{aligned}'},
    {t:'note', kind:'def', head:'Reading the table', html:'A Poisson variable has its variance equal to its mean. A binomial variance is $n$ times the Bernoulli variance, one for each trial.'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'warn', head:'No fixed share', html:'The mass within $\\mu\\pm\\sigma$ depends on the PMF: $0.7977$ for Poisson $(4)$, but $1/3$ for the values $4,5,6$ of the earlier slide.'}]},
    {t:'reveal', at:2, items:[
      given('m3-var-families', 'Binomial $(50,0.04)$.<div class="nsep"></div>What is $\\operatorname{Var}[X]$?',
        ['$1.92$','$2$','$0.04$'], 0, '$np(1-p)=50(0.04)(0.96)=1.92$.')]} ]),

slide('m3-ex-var', 'Worked example: two investments (1/2)', EW,
  'Compare two random variables with the same mean through their variances.',
  'worked example variance investments risk same mean standard deviation',
  {t:'fig', frame:true, svg:figInvest,
    caption:'Left, the return $A$ of a safe plan. Right, the return $B$ of a risky plan, with a red loss. Both have mean $2$.'},
  [ given('m3-ex-var', 'Plan $A$ returns $1$ or $3$, each with probability $1/2$. Plan $B$ returns $-4$ with probability $0.25$ and $4$ with probability $0.75$.<div class="nsep"></div>Find the mean and the standard deviation of each return.',
      ['$A$','$B$','neither'], 1, 'Both means are $2$, but $B$ spreads much further.', 'Which plan has the larger variance?'),
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 1 · The means', tex:'\\begin{aligned}E[A]&=\\tfrac12(1)+\\tfrac12(3)=2\\\\E[B]&=0.25(-4)+0.75(4)=-1+3=2\\end{aligned}',
        note:'Weight each return by its probability.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 2 · The second moments', tex:'\\begin{aligned}E[A^{2}]&=\\tfrac12(1^{2})+\\tfrac12(3^{2})=\\tfrac12+\\tfrac92=5\\\\E[B^{2}]&=0.25(-4)^{2}+0.75(4^{2})=4+12=16\\end{aligned}',
        note:'Use $E[g(X)]$ with $g(x)=x^{2}$. The sign of $-4$ disappears when it is squared.'}]} ]),

slide('m3-ex-var-b', 'Worked example: two investments (2/2)', EW,
  'Find the two variances by the shortcut and check one by the definition.',
  'worked example variance shortcut standard deviation risk check',
  {t:'fig', frame:true, svg:figInvest,
    caption:'The same two returns. Both have mean $2$, but $B$ lies much further from it.'},
  [ {t:'eq', label:'Step 3 · Plan $A$', tex:'\\operatorname{Var}[A]=E[A^{2}]-(E[A])^{2}=5-2^{2}=1,\\qquad\\sigma_A=1',
      note:'The shortcut for the variance, then the square root.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 4 · Plan $B$', tex:'\\operatorname{Var}[B]=16-2^{2}=12,\\qquad\\sigma_B=\\sqrt{12}=2\\sqrt3\\approx3.464',
        note:'The same mean hides a much larger risk in $B$.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'ok', head:'Check', html:'By the definition, $\\operatorname{Var}[B]=0.25(-4-2)^{2}+0.75(4-2)^{2}=9+3=12$.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'err', head:'Common error', html:'Taking $E[B^{2}]=16$ as the variance. Subtract $(E[B])^{2}=4$.'}]} ], {steps:3}),

realGallery({ id:'m3-real-var', nav:'Spread around us', title:'Spread around us', eyebrow:E38,
  objective:'Read the variance and the standard deviation of everyday counts.',
  keywords:'examples variance standard deviation dice sum bernoulli poisson binomial defective',
  figs:g38,
  notes:[
    {t:'note', kind:'def', head:'Spread in units', html:'The standard deviation is in the units of the count: dice points, calls, parts. It says how far a typical value lies from the mean.'},
    {t:'note', kind:'warn', head:'Most uncertain', html:'A yes or no answer is most uncertain at $p=1/2$, where $p(1-p)$ peaks at $1/4$.'}
  ]}),

labScene('m3-lab-var', 'Spread, shift and scale', E38,
  'Shape a PMF, then scale and shift it, and compare the means and variances of X and aX + b.',
  'laboratory variance standard deviation scale shift linear function pmf weights',
  'Set the weights of a PMF and the numbers $a$ and $b$. Compare the mean and the variance of $X$ with those of $Y=aX+b$.', 'VR'),

codeScene('m3-code-var', 'Variance', E38,
  'Compute variances by definition and by the shortcut, and check the families.',
  'code matlab python program variance standard deviation shortcut linear families'),

/* ---------------------------------------------------------------- 3.9 ---- */
{ id:'m3-chain', module:'M3', nav:'From outcomes to a mean and a spread', title:'From outcomes to a mean and a spread',
  objective:'Follow one problem through the module: random variable, PMF, CDF, mean and variance.',
  keywords:'summary chain method random variable pmf cdf expected value variance',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 3 · Summary'},
  {t:'title', text:'From outcomes to a mean and a spread'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figChain,
      caption:'The tools of the module, in the order a problem uses them. Each box names the section where the tool is built.'}
  ], right:[
    {t:'note', kind:'def', head:'Method', html:'<ol class="steps"><li>Say what number $X$ gives each outcome, and list $S_X$.</li><li>Find $P_X(x)$ for each value, from a tree, a count or a family.</li><li>Cumulate to $F_X$ when intervals are asked for.</li><li>Weight the values for $E[X]$ and $E[g(X)]$, then $\\operatorname{Var}[X]=E[X^{2}]-(E[X])^{2}$.</li></ol>'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'warn', head:'Check', html:'The PMF adds to $1$, the CDF ends at $1$, the mean lies between the smallest and largest values, and the variance is not negative.'}]},
    {t:'reveal', at:2, items:[
      given('m3-chain', '$X$ is $1$ with probability $0.4$ and $0$ otherwise.<div class="nsep"></div>What is $\\operatorname{Var}[X]$?',
        ['$0.4$','$0.24$','$0.16$'], 1, '$E[X^{2}]-(E[X])^{2}=0.4-0.16=0.24=p(1-p)$.')]}
  ]}
]},

{ id:'m3-families', module:'M3', nav:'The six families at a glance', title:'The six families at a glance',
  objective:'Collect the range, PMF, mean and variance of the six families in one table.',
  keywords:'summary table families bernoulli geometric binomial pascal uniform poisson mean variance range',
  budget:'a reference table of the six families, each drawn in section 3.3',
  slide:true, steps:0, blocks:[
  {t:'eyebrow', text:'Module 3 · Summary'},
  {t:'title', text:'The six families at a glance'},
  {t:'eq', label:'Range, PMF, mean and variance', tex:'\\begin{array}{lllll}\\text{family} & S_X & P_X(x) & E[X] & \\operatorname{Var}[X]\\\\[4pt]\\hline\\\\[-8pt]'
    +'\\text{Bernoulli }(p) & \\{0,1\\} & 1-p,\\ p & p & p(1-p)\\\\[6pt]'
    +'\\text{geometric }(p) & \\{1,2,\\dots\\} & p(1-p)^{x-1} & 1/p & (1-p)/p^{2}\\\\[6pt]'
    +'\\text{binomial }(n,p) & \\{0,\\dots,n\\} & \\binom nx p^{x}(1-p)^{n-x} & np & np(1-p)\\\\[6pt]'
    +'\\text{Pascal }(k,p) & \\{k,k+1,\\dots\\} & \\binom{x-1}{k-1}p^{k}(1-p)^{x-k} & k/p & k(1-p)/p^{2}\\\\[6pt]'
    +'\\text{uniform }(k,l) & \\{k,\\dots,l\\} & 1/(l-k+1) & (k+l)/2 & (l-k)(l-k+2)/12\\\\[6pt]'
    +'\\text{Poisson }(\\alpha) & \\{0,1,\\dots\\} & \\alpha^{x}e^{-\\alpha}/x! & \\alpha & \\alpha\\end{array}'},
  {t:'note', kind:'warn', head:'Using the table', html:'Name the family from the experiment first, then read its mean and variance. Each row holds only when the model behind the family holds.'}
]},

{ id:'m3-quick', module:'M3', nav:'Quick check', title:'Quick check',
  objective:'Check the module ideas with six short predictions.',
  keywords:'quick check predict pmf family cdf expected value function variance',
  budget:'a set of six prediction cards. The questions carry no figure',
  slide:true, steps:0, blocks:[
  {t:'eyebrow', text:'Module 3 · Quick check'},
  {t:'title', text:'Quick check'},
  {t:'grid', cols:3, gap:'22px 20px', style:'flex:1;grid-auto-rows:1fr;padding-bottom:8px', items:[
    [{t:'note', kind:'def', head:'PMF', html:'$P_X(x)=cx$ for $x=1,2,3,4$. The constant $c$ is',
      ask:{key:'m3-qc0', choices:['$1/4$','$1/10$','$1/24$'], answer:1,
        why:'$c(1+2+3+4)=10c=1$.'}}],
    [{t:'note', kind:'def', head:'Family', html:'The number of rolls of a fair die up to the first six is',
      ask:{key:'m3-qc1', choices:['binomial','geometric','Poisson'], answer:1,
        why:'It is the trial of the first success, with $p=1/6$.'}}],
    [{t:'note', kind:'def', head:'CDF', html:'$F_X(3)=0.7$ and $F_X(1)=0.4$. $P(1<X\\le3)$ is',
      ask:{key:'m3-qc2', choices:['$0.3$','$0.4$','$1.1$'], answer:0,
        why:'$F_X(3)-F_X(1)=0.7-0.4=0.3$.'}}],
    [{t:'note', kind:'def', head:'Expected value', html:'$E[X]=4$. $E[2X+3]$ is',
      ask:{key:'m3-qc3', choices:['$8$','$11$','$14$'], answer:1,
        why:'$2(4)+3=11$.'}}],
    [{t:'note', kind:'def', head:'Derived PMF', html:'$X$ is $-1$, $0$, $1$, each with probability $1/3$. $P(X^{2}=1)$ is',
      ask:{key:'m3-qc4', choices:['$1/3$','$2/3$','$1$'], answer:1,
        why:'$x=-1$ and $x=1$ both give $1$: $\\tfrac13+\\tfrac13$.'}}],
    [{t:'note', kind:'def', head:'Variance', html:'$\\operatorname{Var}[X]=3$. $\\operatorname{Var}[2X+7]$ is',
      ask:{key:'m3-qc5', choices:['$6$','$12$','$13$'], answer:1,
        why:'$2^{2}\\times3=12$. The shift does not change the spread.'}}]
  ]}
]},

{ id:'m3-synth', module:'M3', nav:'Summary', title:'Module 3 summary',
  objective:'Collect the results this module contributes to the rest of the course.',
  keywords:'summary random variable pmf families cdf expected value variance recall',
  dark:true, steps:1, blocks:[
  {t:'eyebrow', text:'Module 3 · Summary'},
  {t:'title', text:'Module 3 summary'},
  {t:'raw', html:()=>RECALL.deck('m3', [
    {q:'What is a random variable?', a:'A function that gives each outcome $s$ of an experiment a real number $X(s)$. It is discrete when its range is a countable list.'},
    {q:'What is the PMF of $X$?', a:'$P_X(x)=P(X=x)$ for every real $x$. It is never negative and adds to $1$ over $S_X$.'},
    {q:'How is $P(X\\in B)$ found from the PMF?', a:'$\\sum_{x\\in B}P_X(x)$, the sum of the stems in $B$.'},
    {q:'What are the geometric and Pascal PMFs?', a:'Geometric $(p)$: $p(1-p)^{x-1}$ for $x\\ge1$. Pascal $(k,p)$: $\\binom{x-1}{k-1}p^{k}(1-p)^{x-k}$ for $x\\ge k$.'},
    {q:'What is the Poisson PMF?', a:'$\\alpha^{x}e^{-\\alpha}/x!$ for $x=0,1,\\dots$, with $\\alpha=\\lambda T$ for arrivals at rate $\\lambda$ over a time $T$.'},
    {q:'What is the CDF, and how does it give interval probabilities?', a:'$F_X(x)=P(X\\le x)$, a staircase continuous from the right. $P(a<X\\le b)=F_X(b)-F_X(a)$.'},
    {q:'What is $E[X]$?', a:'$\\sum_x xP_X(x)$, the balance point of the PMF and the long-run average of independent observations.'},
    {q:'How is $E[g(X)]$ found?', a:'$\\sum_x g(x)P_X(x)$. For a linear $g$, $E[aX+b]=aE[X]+b$; in general $E[g(X)]\\ne g(E[X])$.'},
    {q:'How is the PMF of $Y=g(X)$ found?', a:'$P_Y(y)=\\sum_{x:\\,g(x)=y}P_X(x)$: add the probabilities of the values of $x$ that give $y$.'},
    {q:'What are the variance and its shortcut?', a:'$\\operatorname{Var}[X]=E[(X-\\mu_X)^{2}]=E[X^{2}]-\\mu_X^{2}$, and $\\operatorname{Var}[aX+b]=a^{2}\\operatorname{Var}[X]$.'}
  ], {cols:2})}
]},

{ id:'m3-projects', module:'M3', nav:'Projects to try', title:'Projects to try',
  objective:'Offer three optional projects that use the module on simulated experiments.',
  keywords:'projects matlab python simulation poisson binomial doubling strategy newsvendor monte carlo',
  dark:true, steps:0, blocks:[
  {t:'eyebrow', text:'Module 3 · Projects'},
  {t:'title', text:'Projects to try'},
  {t:'raw', html:()=>PROJECTS.deck('m3', [
    {title:'The doubling strategy',
     aim:'Simulate a player who doubles the stake after every loss, with a finite bankroll, and compare the average result with the starting money.',
     learn:['A PMF built from a stopping rule.','The expected value as a long-run average.','Why a large chance of a small gain can hide a small chance of a large loss.'],
     steps:['Start with $15$ units and a fair coin. Bet $1$, and double the bet after each loss. Stop at the first win or when the next bet cannot be paid.',
            'Write the PMF of the final money by hand and find its expected value.',
            'Simulate $10^{5}$ players with a fixed seed and compare the histogram and the average with the PMF and $E[X]$.',
            'Repeat with a coin that wins with probability $0.48$.'],
     look:'With a fair coin the average final money equals the starting $15$: most players gain $1$, a few lose everything. With $0.48$ the average falls below $15$.'},
    {title:'Poisson from many small chances',
     aim:'Compare binomial $(n,\\alpha/n)$ with Poisson $(\\alpha)$ as $n$ grows, by formula and by simulation.',
     learn:['The binomial and Poisson PMFs.','The limit behind the Poisson model.','How to measure the distance between two PMFs.'],
     steps:['Fix $\\alpha=2$ and compute both PMFs for $x=0,\\dots,10$ and $n=10,50,500$.',
            'Plot them together and print the largest difference $\\max_x|P_{\\text{bin}}(x)-P_{\\text{Poi}}(x)|$ for each $n$.',
            'Simulate $10^{5}$ binomial counts with $n=500$ and compare their frequencies with the Poisson PMF.',
            'Repeat with $\\alpha=8$.'],
     look:'The largest difference shrinks roughly in proportion to $1/n$. The simulated frequencies of the $n=500$ counts sit on the Poisson stems.'},
    {title:'Stock levels by simulation',
     aim:'Simulate a shop that stocks $s$ items each day against a random demand, and find the best $s$.',
     learn:['The expected value of a function of a random variable.','Why $g(E[X])$ is not $E[g(X)]$.','How a decision is made from expected values.'],
     steps:['Draw $10^{4}$ daily demands from Poisson $(5)$ with a fixed seed.',
            'For $s=0,\\dots,12$, average the profit $10\\min(X,s)-4s$ over the days.',
            'Compute the exact $E[g_s(X)]$ from the Poisson PMF and plot both against $s$.',
            'Compare the best $s$ with the $s$ that $g_s(E[X])$ would suggest.'],
     look:'The simulated and exact curves agree and peak at the same $s$. The value $g_s(E[X])$ overstates the profit for every $s$ above the demand mean.'}
  ])}
]}

];

window.SCENES_M3 = SC;
})();
