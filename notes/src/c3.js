/* Course notes — Chapter 3.

   Chapter 3 carries the teaching slides of Module 3 in their order, one h3 to a
   slide, with the step each slide leaves out written back in. A worked example
   takes an h3 of its own. The laboratories and the code pages have no
   counterpart here. Every figure below is drawn from the same data as the
   slide figure it stands for, with the shared PFIG.pmf, PFIG.cdf and
   PFIG.treeG; a figure played in frames is shown at the frames its caption
   names. */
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

/* ---- the page and the shared shapes of the chapter ---------------------- */
/* a slide figure set narrower than the text, so its labels keep a readable size */
const narrow = (s, pct) => `<div style="max-width:${pct}%;margin:0 auto">${s}</div>`;
/* the canvas of a gallery figure, as on the slides */
const GX = o => Object.assign({w:520, h:270}, o);
/* a gallery's four figures as two rows of two, each with its caption */
const gallery = figs => [0,2].map(i=>({t:'figrow', n:2, items:figs.slice(i,i+2).map(([svg,cap])=>({svg, cap}))}));

/* ---- shared models of the chapter ---------------------------------------- */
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

/* ---- 3.1 figures ---------------------------------------------------------- */
/* Two four-sided dice in a 4x4 grid, each cell holding the sum. `mark(i,j)`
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
/* the two frames of the event figure: {X = 5} and {X <= 3} */
const figEvents = f => f===0 ? figDice4((i,j)=> i+j===5 ? 'h' : null, '\\{X=5\\}')
                             : figDice4((i,j)=> i+j<=3 ? 'out' : null, '\\{X\\le3\\}');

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

/* ---- 3.2 figures ---------------------------------------------------------- */
const figSum = key => pmf({xs:SUMX, ps:SUMP, labs:true, pl:SUML, key, yr:[0,0.33], yticks:[0,0.125,0.25],
  axes:{ytickfmt:v=>v===0?'0':v===0.125?'1/8':'1/4'}});
const figConst = key => pmf({xs:CX, ps:CP, labs:true, pl:CL, key, xr:[0,7], xticks:[0,1,2,3,4,5,6,7], yr:[0,0.74], yticks:[0,0.25,0.5]});
/* The tests tree: a pass (P) carries 0.9, a failure (F) 0.1; testing stops
   at the first failure or after three tests. */
const TESTS = () => treeG({w:640, h:400, root:{kids:[
  {lab:'F', p:'0.1', leaf:'0.1', hi:'err'},
  {lab:'P', p:'0.9', kids:[
    {lab:'F', p:'0.1', leaf:'0.09', hi:'err'},
    {lab:'P', p:'0.9', kids:[
      {lab:'F', p:'0.1', leaf:'0.081', hi:'err'},
      {lab:'P', p:'0.9', leaf:'0.729', hi:'out'}]}]}]}});
const figTestsPmf = o => pmf(Object.assign({xs:TX_, ps:TP, labs:true, pl:TL, xr:[-0.8,3.8], yr:[0,0.92], yticks:[0,0.25,0.5,0.75]}, o));

/* ---- 3.3 figures ---------------------------------------------------------- */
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

/* ---- 3.4 figures ---------------------------------------------------------- */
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
const figCdfEx = () => cdf({xs:EXCX, ps:EXCP, xr:[-1,5], xticks:[-1,0,1,2,3,4,5], yticks:[0,0.2,0.5,0.9,1], jumps:true});
/* Geometric (0.2) CDF on 1..12 with the wrong curve 1-0.8^x dashed over it. */
const figGeoCdf = () => { const xs = range(1,12);
  return cdf({xs, ps:xs.map(x=>geoP(0.2,x)), xr:[0,12.8], xticks:[0,2,4,6,8,10,12], yticks:[0,0.5,1], extra:a=>{
    a.curve(x=> x < 1 ? NaN : 1-Math.pow(0.8,x), {color:C.err, dash:'6 5', width:1.6});
    a.point(3.5, 1-Math.pow(0.8,3), {color:C.out, r:6});
    a.note(3.7, 0.33, 'F_X(3.5)=0.488', {tex:true, anchor:'start', color:C.out, fs:16}); }}); };

/* ---- 3.5 figures ---------------------------------------------------------- */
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

/* ---- 3.6 figures ---------------------------------------------------------- */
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

/* ---- 3.7 figures ---------------------------------------------------------- */
/* the PMF of the hours parked with the fee written above each stem */
const figHoursFee = () => pmf({xs:HX, ps:HP, labs:true, pl:['g=3','g=5','g=7','g=9','g=9'], yr:[0,0.4], yticks:[0,0.1,0.2,0.3]});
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

/* ---- 3.8 figures ---------------------------------------------------------- */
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

/* ---- galleries, the same figures and captions as the slides ------------- */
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

/* ---- 3.9 summary ---------------------------------------------------------- */
/* The chapter as a chain of tools, top to bottom. */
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

/* A project card: aim, what it practises, the steps and what to look for. */
const project = (hd, aim, learn, steps, look) => ({t:'box', kind:'def', hd,
  html: aim + '<br><b>Practises:</b> ' + learn.join(' ') + '<ol>' + steps.map(s=>`<li>${s}</li>`).join('') + '</ol><b>Look for:</b> ' + look});

window.C3 = [

/* ================= CHAPTER 3 ================= */
{t:'h1', num:'CHAPTER 3', text:'Discrete random variables'},
{t:'p', lead:true, text:'A part is tested at most three times, and testing stops at the first failure. How many tests does it pass, what is that number on average, and how far does it stray from the average?'},
{t:'p', text:'Each part gives one number, the count of tests it passes. A number that depends on the outcome of an experiment is a random variable. This chapter describes such numbers by their probabilities, their average and their spread.'},
{t:'fig', svg:()=>narrow(TESTS(),66), cap:'A part is tested at most three times, and each test is passed (P) with probability $0.9$. Testing stops at the first failure (F), red, or after three passes, green.', short:'Tests until a failure.'},
{t:'p', text:'The part passes all three tests with probability $0.9^{3}=0.729$. Section 3.2 finds the probability of every count, Section 3.5 its mean $2.439$, and Section 3.9 its standard deviation, about $1.013$.'},
{t:'p', text:'Two results carry through the chapter. The PMF $P_X(x)$ lists the probability of every value, and the probabilities add to $1$. The expected value $E[X]=\\sum_x xP_X(x)$ locates the values, and the variance $E[X^{2}]-(E[X])^{2}$ measures their spread.'},

/* ---------------------------------------------------------------- 3.1 */
{t:'h2', num:'3.1', text:'Definitions'},

{t:'h3', text:'Random variables'},
{t:'p', text:'Many experiments end in an outcome that is not a number, such as a pair of faces or a sequence of tests. Most questions still ask about a number, such as a sum or a count.'},
{t:'box', kind:'def', hd:'Random variable', html:'A <b>random variable</b> $X$ is a function that gives each outcome $s$ of an experiment a real number $X(s)$. The capital $X$ names the variable, and a small $x$ is one of its values.'},
{t:'p', text:'Two fair four-sided dice are rolled. An outcome is the ordered pair of faces $(i,j)$, so there are $4\\times4=16$ outcomes. Let $X$ be the sum of the faces, $X(i,j)=i+j$.'},
{t:'fig', svg:()=>narrow(figDice4(null),58), cap:'Two fair four-sided dice give $16$ outcomes. Each cell holds the value of $X$, the sum of the two faces, at that outcome.', short:'The sum of two four-sided dice.'},
{t:'p', text:'Several cells hold the same number. A random variable may give many outcomes one value, but it gives each outcome exactly one value.'},
{t:'box', kind:'warn', hd:'Three sources', html:'$X$ can be the observation itself, a function of the observation, or a function of another random variable. A revenue computed from a count of sales is the third kind.'},
{t:'p', text:'For example, the outcomes with $X(s)=4$ are the cells $(1,3)$, $(2,2)$ and $(3,1)$. So three outcomes give the value $4$.'},
{t:'box', kind:'err', hd:'Common error', html:'Count $(1,3)$ and $(3,1)$ as one outcome, which gives $2$. The two dice are told apart, so these are different ordered pairs.'},

{t:'h3', text:'Discrete and finite random variables'},
{t:'p', text:'The set of values that a random variable can take is its range. The range decides which tools of this chapter apply.'},
{t:'eqbox', cap:'The range', tex:'S_X=\\{x : X(s)=x \\text{ for some outcome } s\\}'},
{t:'box', kind:'def', hd:'Discrete and finite', html:'$X$ is <b>discrete</b> when its range is a countable list $x_1,x_2,\\dots$. It is <b>finite</b> when that list ends.'},
{t:'fig', svg:()=>narrow(figRanges(),66), cap:'Three ranges. The dice sum has seven values. The number of tests until a failure has a value for every positive integer. A waiting time fills an interval.', short:'Three kinds of range.'},
{t:'p', text:'The dice sum has the range $S_X=\\{2,3,\\dots,8\\}$, a list of seven values, so it is finite. The number of tests until a failure can be any positive integer.'},
{t:'p', text:'Those integers can be listed one by one, so that variable is discrete. The list has no end, so it is not finite. A waiting time can be any number in $[0,\\infty)$, and such numbers cannot be listed. Chapter 4 treats variables of that kind.'},
{t:'box', kind:'warn', hd:'Countable, not finite', html:'The tests until a failure have no largest value, yet they can be listed one by one. That variable is discrete and not finite.'},
{t:'p', text:'For example, a fair coin is tossed until the first head. The number of tosses $N$ has the range $\\{1,2,3,\\dots\\}$, so $N$ is discrete and not finite.'},
{t:'box', kind:'err', hd:'Common error', html:'Call $N$ not discrete because it has no largest value. Discrete asks only that the values can be listed, not that the list ends.'},

{t:'h3', text:'Events defined by a random variable'},
{t:'p', text:'A statement about the value of $X$, such as $X=5$, picks out some outcomes. Those outcomes form an event, so the statement has a probability.'},
{t:'eqbox', cap:'An event from $X$', tex:'\\{X=x\\}=\\{s\\in S : X(s)=x\\}'},
{t:'box', kind:'def', hd:'Events', html:'For a number $x$, the outcomes with $X(s)=x$ form an event. So do the outcomes with $X(s)\\le x$, and those with $X(s)$ in any set $B$.'},
{t:'figrow', n:2, items:[
 {svg:()=>figEvents(0), cap:'Frame 1: the event $\\{X=5\\}$, four amber cells.', short:'The event X = 5.'},
 {svg:()=>figEvents(1), cap:'Frame 2: the event $\\{X\\le3\\}$, three green cells.', short:'The event X at most 3.'}
]},
{t:'p', text:'Assume the dice are fair and rolled independently. Then each of the $16$ outcomes has probability $1/16$, and an event has probability equal to its number of cells over $16$.'},
{t:'eqbox', cap:'Two events', tex:'\\begin{aligned}P(X=5)&=P\\big(\\{(1,4),(2,3),(3,2),(4,1)\\}\\big)=\\tfrac4{16}=\\tfrac14\\\\P(X\\le3)&=P\\big(\\{(1,1),(1,2),(2,1)\\}\\big)=\\tfrac3{16}\\end{aligned}'},
{t:'box', kind:'err', hd:'Common error', html:'Treat $X$ as one number. $X$ is a function, and $\\{X=5\\}$ is the set of four outcomes $(1,4)$, $(2,3)$, $(3,2)$ and $(4,1)$.'},

{t:'h3', text:'Random variables around us'},
{t:'box', kind:'def', hd:'A number for each outcome', html:'Each example counts or measures something about an outcome. The same sample space can carry many random variables.'},
...gallery(g31),
{t:'box', kind:'warn', hd:'Many to one', html:'Several outcomes can share one value. Four of the $16$ coin sequences have exactly one head.'},

/* ---------------------------------------------------------------- 3.2 */
{t:'h2', num:'3.2', text:'Probability mass function'},

{t:'h3', text:'The probability mass function'},
{t:'p', text:'A random variable takes each of its values with some probability. The list of these probabilities is the main description of a discrete random variable.'},
{t:'box', kind:'def', hd:'Probability mass function', html:'The <b>probability mass function</b> (PMF) of $X$ gives the probability of each value. It is $0$ at every $x$ outside $S_X$.'},
{t:'eqbox', cap:'PMF', tex:'P_X(x)=P(X=x)\\quad\\text{for every real } x'},
{t:'p', text:'Find the PMF of the dice sum from the grid. Count the cells that hold each value, then divide by the $16$ equally likely outcomes.'},
{t:'eqbox', cap:'The dice sum', tex:'\\begin{aligned}x&:\\quad 2,\\ \\ 3,\\ \\ 4,\\ \\ 5,\\ \\ 6,\\ \\ 7,\\ \\ 8\\\\\\text{cells}&:\\quad 1,\\ \\ 2,\\ \\ 3,\\ \\ 4,\\ \\ 3,\\ \\ 2,\\ \\ 1\\end{aligned}',
 after:'The counts rise by one up to $x=5$ and fall by one after it. So $P_X(x)=(4-|x-5|)/16$ for $x=2,\\dots,8$, and $P_X(x)=0$ otherwise.'},
{t:'fig', svg:()=>narrow(figSum(x=> x===5 ? 'h' : null),62), cap:'The PMF of the sum of two fair four-sided dice. Each stem stands at a value $x$, and its height is $P(X=x)$. The amber stem is $P_X(5)=4/16$.', short:'The PMF of the dice sum.'},
{t:'p', text:'For example, two cells, $(3,4)$ and $(4,3)$, hold $7$. So $P_X(7)=2/16=1/8$.'},
{t:'box', kind:'err', hd:'Common error', html:'Give $P_X(7)=1/7$, one over the number of values. The seven values are not equally likely: the value $5$ has four cells and the value $8$ only one.'},

{t:'h3', text:'Properties of a PMF'},
{t:'p', text:'Not every list of numbers is a PMF. Three properties follow from the axioms, and every PMF has them.'},
{t:'eqbox', cap:'Three properties', tex:'\\begin{aligned}&P_X(x)\\ge0\\\\&\\textstyle\\sum_{x\\in S_X}P_X(x)=1\\\\&P(X\\in B)=\\textstyle\\sum_{x\\in B}P_X(x)\\end{aligned}'},
{t:'p', text:'The events $\\{X=x\\}$ for different values $x$ are mutually exclusive, since an outcome gives $X$ only one value. Together they make up $S$, since every outcome gives $X$ some value.'},
{t:'p', text:'Axiom 1 gives the first property, because each $P_X(x)$ is the probability of an event.'},
{t:'eq', tex:'P_X(x)=P(X=x)\\ge0'},
{t:'p', text:'Axiom 3 adds the probabilities of the events $\\{X=x\\}$. Their union is $S$, and axiom 2 gives $P(S)=1$.'},
{t:'eq', tex:'\\sum_{x\\in S_X}P_X(x)=P\\Big(\\bigcup_{x\\in S_X}\\{X=x\\}\\Big)=P(S)=1'},
{t:'p', text:'The same step with only the values in a set $B$ gives the third property.'},
{t:'eq', tex:'P(X\\in B)=P\\Big(\\bigcup_{x\\in B}\\{X=x\\}\\Big)=\\sum_{x\\in B}P_X(x)'},
{t:'fig', svg:()=>narrow(figSum(x=> x>=6 ? 'out' : null),62), cap:'The event $B=\\{X\\ge6\\}$ in green. Its probability is the sum of the three green stems.', short:'The event X at least 6.'},
{t:'box', kind:'warn', hd:'A check', html:'A list of numbers is a PMF only if none is negative and they add to $1$. Check both before using it.'},
{t:'p', text:'For example, the event $B=\\{X\\ge6\\}$ holds the values $6$, $7$ and $8$. Add their stems.'},
{t:'eqbox', cap:'The event $X\\ge6$', tex:'P(X\\ge6)=P_X(6)+P_X(7)+P_X(8)=\\frac{3+2+1}{16}=\\frac6{16}=\\frac38'},
{t:'box', kind:'err', hd:'Common error', html:'Give $3/16$, the number of values in $B$ over $16$. The event $B$ holds six cells of the grid, not three.'},

{t:'h3', text:'A PMF up to a constant'},
{t:'p', text:'This example finds the constant that makes a list of numbers a PMF, then the probability of two events.'},
{t:'fig', svg:()=>narrow(figConst(x=> x<=2 ? 'h' : null),62), cap:'The PMF $P_X(x)=c/x$ on $\\{1,2,3,6\\}$ with $c=1/2$. The amber stems make up $\\{X\\le2\\}$.', short:'A PMF up to a constant.'},
{t:'ex', hd:'Example 3.1 — a PMF up to a constant', rows:[
 ['Given','A random variable has $P_X(x)=c/x$ for $x\\in\\{1,2,3,6\\}$ and $P_X(x)=0$ otherwise, for some constant $c$.'],
 ['Find','$c$, $P(X\\le2)$ and $P(X \\text{ even})$.'],
 ['Method','A PMF adds to $1$ over its range. That one equation fixes $c$. Then add the stems that make up each event.'],
 ['Solution','Set the sum of the four terms to $1$ and put the fractions over $6$. $$\\begin{aligned}c\\left(1+\\tfrac12+\\tfrac13+\\tfrac16\\right)&=1\\\\c\\cdot\\tfrac{6+3+2+1}{6}&=1\\\\2c&=1\\\\c&=\\tfrac12\\end{aligned}$$ So $P_X(x)=1/(2x)$, and the stems are $\\tfrac12$, $\\tfrac14$, $\\tfrac16$ and $\\tfrac1{12}$. The event $X\\le2$ holds the values $1$ and $2$. $$P(X\\le2)=\\tfrac12+\\tfrac14=\\tfrac34$$ The even values are $2$ and $6$. $$P(X \\text{ even})=\\tfrac14+\\tfrac1{12}=\\tfrac{3+1}{12}=\\tfrac13$$'],
 ['Check','The stems add to one: $\\tfrac12+\\tfrac14+\\tfrac16+\\tfrac1{12}=\\tfrac{6+3+2+1}{12}=1$. Every stem is positive.']
]},
{t:'box', kind:'err', hd:'Common error', html:'Add the values in place of the terms: $c(1+2+3+6)=1$ gives $c=1/12$. The condition is on the probabilities $c/x$, not on the values $x$.'},

{t:'h3', text:'Tests until a failure'},
{t:'p', text:'This example builds a PMF from a tree that stops on a path as soon as the experiment ends there.'},
{t:'fig', svg:()=>narrow(TESTS(),66), cap:'Each test is passed (P) or failed (F). A path stops at the first failure, red, or after three passes, green. Each leaf gives one value of $X$.', short:'The tree of the tests.'},
{t:'ex', hd:'Example 3.2 — tests until a failure', rows:[
 ['Given','A part is tested at most three times. Each test is passed with probability $0.9$, independently, and testing stops at the first failure. $X$ is the number of tests passed.'],
 ['Find','The PMF of $X$.'],
 ['Method','Draw one stage for each test. A path ends at the first failure, so the tree has four leaves, and each leaf gives one value of $X$. By independence every pass branch is $0.9$ and every failure branch $0.1$.'],
 ['Solution','For $x=0$, $1$ or $2$, the value $X=x$ means $x$ passes and then a failure. The value $X=3$ means three passes, after which testing stops. $$\\begin{aligned}P_X(0)&=0.1\\\\P_X(1)&=0.9(0.1)=0.09\\\\P_X(2)&=0.9^{2}(0.1)=0.081\\\\P_X(3)&=0.9^{3}=0.729\\end{aligned}$$ So $P_X(x)=0.9^{x}(0.1)$ for $x=0,1,2$, $P_X(3)=0.729$, and $P_X(x)=0$ for every other $x$.'],
 ['Check','The leaves add to one: $0.1+0.09+0.081+0.729=1$. The value $3$ is the most likely, because each test is likely to be passed.']
]},
{t:'box', kind:'err', hd:'Common error', html:'Give $P_X(3)=0.9^{3}(0.1)=0.0729$. Testing stops after the third test, so $X=3$ needs no failure at the end.'},

{t:'h3', text:'PMFs around us'},
{t:'box', kind:'def', hd:'Stems that add to 1', html:'Each figure is a list of values and probabilities. In each one the stems add to $1$.'},
...gallery(g32),
{t:'box', kind:'warn', hd:'Infinite ranges', html:'Tosses up to the first head can take any positive value. The stems still add to $1$: $\\tfrac12+\\tfrac14+\\tfrac18+\\dots=1$.'},

/* ---------------------------------------------------------------- 3.3 */
{t:'h2', num:'3.3', text:'Families of discrete random variables'},

{t:'h3', text:'Bernoulli and discrete uniform'},
{t:'p', text:'Some PMFs appear so often that they have names. Each named PMF is a family, and its parameters pick one member of the family.'},
{t:'p', text:'The simplest family has two values. A trial succeeds or fails, and $X$ records which.'},
{t:'eqbox', cap:'Bernoulli $(p)$, $0\\le p\\le1$', tex:'P_X(0)=1-p,\\qquad P_X(1)=p'},
{t:'box', kind:'def', hd:'Uses', html:'A Bernoulli variable is $1$ when a trial succeeds and $0$ when it fails. A discrete uniform variable has $l-k+1$ equally likely integer values.'},
{t:'p', text:'The integers from $k$ to $l$ number $l-k+1$, since both ends count. They share the probability $1$ equally, so each gets $1/(l-k+1)$.'},
{t:'eqbox', cap:'Discrete uniform $(k,l)$, integers $k<l$', tex:'P_X(x)=\\frac{1}{l-k+1},\\quad x=k,k+1,\\dots,l'},
{t:'fig', svg:()=>narrow(figBernUnif(),76), cap:'Left, Bernoulli $(p)$ with $p=0.3$. Right, discrete uniform $(3,8)$: six values, each with probability $1/6$.', short:'Bernoulli and discrete uniform PMFs.'},
{t:'p', text:'For example, a fair die shows one of the six equally likely numbers $1$ to $6$. The number shown is discrete uniform $(1,6)$, with $P_X(x)=1/(6-1+1)=1/6$.'},
{t:'box', kind:'err', hd:'Common error', html:'Count the values of $(1,6)$ as $l-k=5$, which gives $1/5$. Both ends are values, so there are $l-k+1=6$.'},

{t:'h3', text:'The geometric random variable'},
{t:'p', text:'Independent trials each succeed with probability $p$. The geometric random variable is the number of the trial on which the first success occurs.'},
{t:'p', text:'The event $X=x$ means that the first $x-1$ trials fail and trial $x$ succeeds. By independence its probability is a product of $x$ factors.'},
{t:'eq', tex:'P(X=x)=\\underbrace{(1-p)\\cdots(1-p)}_{x-1\\text{ failures}}\\cdot p'},
{t:'eqbox', cap:'Geometric $(p)$, $0<p<1$', tex:'P_X(x)=p(1-p)^{x-1},\\quad x=1,2,\\dots'},
{t:'p', text:'The stems add to $1$. With $q=1-p$, the sum is a geometric series with ratio $q<1$.'},
{t:'eq', tex:'\\sum_{x=1}^{\\infty}pq^{x-1}=p\\left(1+q+q^{2}+\\cdots\\right)=\\frac{p}{1-q}=\\frac pp=1'},
{t:'fig', svg:()=>narrow(figGeo(),62), cap:'Geometric $(0.3)$. The green stem is $P_X(3)=0.7^{2}(0.3)=0.147$: two failures, then a success.', short:'The geometric (0.3) PMF.'},
{t:'p', text:'For example, take $p=0.3$. The event $X>3$ needs the first three trials to fail, whatever comes after them.'},
{t:'eq', tex:'P(X>3)=(1-p)^{3}=0.7^{3}=0.343'},
{t:'box', kind:'err', hd:'Common error', html:'Count the failures before the first success, not the trials. That variable is $X-1$, and its range starts at $0$.'},

{t:'h3', text:'The binomial random variable'},
{t:'p', text:'Chapter 2 found the probability of $k$ successes in $n$ independent trials. The number of successes is a random variable, and that probability is its PMF.'},
{t:'eqbox', cap:'Binomial $(n,p)$, $n\\ge1$', tex:'P_X(x)=\\binom nx p^{x}(1-p)^{n-x},\\quad x=0,1,\\dots,n'},
{t:'p', text:'Recall the reason. Each sequence with $x$ successes has probability $p^{x}(1-p)^{n-x}$, and $\\binom nx$ sequences have $x$ successes.'},
{t:'fig', svg:()=>narrow(figBin(),62), cap:'Binomial $(8,0.25)$, the number of successes in $8$ trials. The green stem is $P_X(2)\\approx0.3115$.', short:'The binomial (8, 0.25) PMF.'},
{t:'p', text:'For example, take $n=8$ and $p=0.25$. Evaluate the green stem and the stem at $0$.'},
{t:'eqbox', cap:'Two stems', tex:'\\begin{aligned}P_X(2)&=\\binom82(0.25)^{2}(0.75)^{6}=28\\times0.0625\\times0.1780\\approx0.3115\\\\P_X(0)&=(0.75)^{8}\\approx0.1001\\end{aligned}'},
{t:'box', kind:'warn', hd:'Two special cases', html:'Binomial $(1,p)$ is Bernoulli $(p)$. A binomial count is a sum of $n$ Bernoulli variables, one for each trial.'},
{t:'box', kind:'err', hd:'Common error', html:'Leave out $\\binom82$. The product $(0.25)^{2}(0.75)^{6}\\approx0.01112$ is the probability of one sequence with two successes.'},

{t:'h3', text:'The Pascal random variable'},
{t:'p', text:'The Pascal random variable waits for more than one success. It is the number of the trial on which the $k$-th success occurs.'},
{t:'p', text:'The event $X=x$ needs two things. The first $x-1$ trials hold exactly $k-1$ successes, and trial $x$ is a success.'},
{t:'p', text:'The two parts concern different trials, so they are independent. Multiply the binomial probability of the first part by $p$.'},
{t:'eq', tex:'P(X=x)=\\binom{x-1}{k-1}p^{k-1}(1-p)^{x-k}\\cdot p'},
{t:'eqbox', cap:'Pascal $(k,p)$, $k\\ge1$', tex:'P_X(x)=\\binom{x-1}{k-1}p^{k}(1-p)^{x-k},\\quad x=k,k+1,\\dots'},
{t:'fig', svg:()=>narrow(figPas(),62), cap:'Pascal $(3,0.5)$, the trial of the third success. The green stem is $P_X(5)=6/32=0.1875$.', short:'The Pascal (3, 0.5) PMF.'},
{t:'p', text:'For example, take $k=3$ and $p=0.5$. The third success on trial $5$ needs two successes among the first four trials.'},
{t:'eq', tex:'P_X(5)=\\binom42(0.5)^{3}(0.5)^{2}=6\\times\\frac1{32}=\\frac6{32}=0.1875'},
{t:'box', kind:'warn', hd:'One success', html:'Pascal $(1,p)$ is geometric $(p)$. The range starts at $k$, since $k$ successes need at least $k$ trials.'},
{t:'box', kind:'err', hd:'Common error', html:'Use $\\binom xk$ in place of $\\binom{x-1}{k-1}$, which gives $10/32$ here. Trial $x$ must be the $k$-th success, so only the first $x-1$ trials are free.'},

{t:'h3', text:'The Poisson random variable'},
{t:'p', text:'Some counts have no fixed number of trials, such as calls to a desk in an hour. The Poisson PMF models such arrivals.'},
{t:'eqbox', cap:'Poisson $(\\alpha)$, $\\alpha>0$', tex:'P_X(x)=\\frac{\\alpha^{x}e^{-\\alpha}}{x!},\\quad x=0,1,2,\\dots'},
{t:'box', kind:'def', hd:'Arrivals', html:'Let arrivals come one at a time, independently of one another, at a constant average rate $\\lambda$. Their count in an interval of length $T$ is Poisson with $\\alpha=\\lambda T$. The units of $\\lambda$ and $T$ must match.'},
{t:'p', text:'The stems add to $1$. The sum is the power series of $e^{\\alpha}$, multiplied by $e^{-\\alpha}$.'},
{t:'eq', tex:'\\sum_{x=0}^{\\infty}\\frac{\\alpha^{x}e^{-\\alpha}}{x!}=e^{-\\alpha}\\sum_{x=0}^{\\infty}\\frac{\\alpha^{x}}{x!}=e^{-\\alpha}e^{\\alpha}=1'},
{t:'fig', svg:()=>narrow(figPoi(2.5, x=> x===0 ? 'out' : null),62), cap:'Poisson $(2.5)$. The green stem is $P_X(0)=e^{-2.5}\\approx0.08208$.', short:'The Poisson (2.5) PMF.'},
{t:'p', text:'For example, take $\\alpha=2.5$. Recall that $0!=1$ and $\\alpha^{0}=1$.'},
{t:'eqbox', cap:'Two stems', tex:'\\begin{aligned}P_X(0)&=\\frac{2.5^{0}e^{-2.5}}{0!}=e^{-2.5}\\approx0.08208\\\\P_X(1)&=\\frac{2.5^{1}e^{-2.5}}{1!}=2.5\\,e^{-2.5}\\approx0.2052\\end{aligned}'},
{t:'box', kind:'err', hd:'Common error', html:'Mix the units. A rate of $2$ a second over $3$ minutes gives $\\alpha=2\\times180=360$, not $6$.'},

{t:'h3', text:'Requests at a server'},
{t:'p', text:'This example finds Poisson probabilities for the arrivals in a short interval.'},
{t:'fig', svg:()=>narrow(figPoi(1.5, x=> x<=2 ? 'out' : null, 7),62), cap:'Poisson $(1.5)$, the requests in half a second. The green stems make up $\\{X\\le2\\}$.', short:'Requests in half a second.'},
{t:'ex', hd:'Example 3.3 — requests at a server', rows:[
 ['Given','Requests reach a server as Poisson arrivals at an average rate of $3$ a second. $X$ is the number of requests in a half-second interval.'],
 ['Find','$P(X=0)$, $P(X\\le2)$ and $P(X\\ge2)$.'],
 ['Method','The count is Poisson $(\\alpha)$ with $\\alpha=\\lambda T$. Find the first three stems and add them for $X\\le2$. The event $X\\ge2$ has no last value, so use its complement.'],
 ['Solution','The rate and the interval are both in seconds. $$\\alpha=\\lambda T=3\\times0.5=1.5$$ The first three stems share the factor $e^{-1.5}\\approx0.2231$. $$\\begin{aligned}P_X(0)&=e^{-1.5}\\approx0.2231\\\\P_X(1)&=1.5\\,e^{-1.5}\\approx0.3347\\\\P_X(2)&=\\tfrac{1.5^{2}}{2}e^{-1.5}=1.125\\,e^{-1.5}\\approx0.2510\\end{aligned}$$ Add the three stems. $$P(X\\le2)=(1+1.5+1.125)\\,e^{-1.5}=3.625\\,e^{-1.5}\\approx0.8088$$ The event $X\\ge2$ is the complement of $X\\le1$. $$P(X\\ge2)=1-P_X(0)-P_X(1)=1-2.5\\,e^{-1.5}\\approx0.4422$$'],
 ['Check','The two events overlap only at $X=2$, so their probabilities add to $1+P_X(2)$. Indeed $0.8088+0.4422=1.2510$.']
]},
{t:'box', kind:'err', hd:'Common error', html:'Give $P(X\\ge2)=1-P(X\\le2)\\approx0.1912$. That complement is $X\\ge3$. The event $X\\ge2$ leaves out only the values $0$ and $1$.'},

{t:'h3', text:'Families around us'},
{t:'box', kind:'def', hd:'Name the family', html:'A count of successes in fixed trials is binomial. The trial of the first or $k$-th success is geometric or Pascal. Arrivals in an interval are Poisson.'},
...gallery(g33),
{t:'box', kind:'warn', hd:'Check the assumptions', html:'Each family rests on a model: independent trials with one $p$, or arrivals that come independently at a constant average rate. A count that breaks the model need not follow the family.'},

/* ---------------------------------------------------------------- 3.4 */
{t:'h2', num:'3.4', text:'Cumulative distribution function'},

{t:'h3', text:'The cumulative distribution function'},
{t:'p', text:'Many questions ask for the chance that $X$ is at most some number. One function answers all of them at once.'},
{t:'box', kind:'def', hd:'Cumulative distribution function', html:'The <b>cumulative distribution function</b> (CDF) gives the probability that $X$ is at most $x$. It is defined at every real $x$, not only at the values of $X$.'},
{t:'eqbox', cap:'CDF', tex:'F_X(x)=P(X\\le x)=\\sum_{x_i\\le x}P_X(x_i)\\quad\\text{for every real } x'},
{t:'p', text:'The event $X\\le x$ is the union of the events $X=x_i$ over the values $x_i\\le x$. They are mutually exclusive, so their probabilities add.'},
{t:'p', text:'Take the PMF $P_X(x)=1/(2x)$ on $\\{1,2,3,6\\}$ from Example 3.1. Add the stems one value at a time.'},
{t:'eq', tex:'F_X(x)=\\begin{cases}0, & x<1\\\\[2pt] \\tfrac12, & 1\\le x<2\\\\[2pt] \\tfrac12+\\tfrac14=\\tfrac34, & 2\\le x<3\\\\[2pt] \\tfrac34+\\tfrac16=\\tfrac{11}{12}, & 3\\le x<6\\\\[2pt] \\tfrac{11}{12}+\\tfrac1{12}=1, & x\\ge6\\end{cases}'},
{t:'fig', svg:()=>narrow(figCdfC({}),62), cap:'The CDF of $P_X(x)=c/x$ on $\\{1,2,3,6\\}$. It is flat between the values and jumps at each one. A closed dot marks the value at a jump.', short:'The CDF of the c/x PMF.'},
{t:'box', kind:'warn', hd:'A staircase', html:'Between two values of $X$ no probability is added, so the CDF is flat. It is not a line joining the points $(x_i,F_X(x_i))$.'},
{t:'p', text:'For example, $F_X(2.5)$ adds the stems at the values up to $2.5$. Those values are $1$ and $2$, so $F_X(2.5)=\\tfrac12+\\tfrac14=\\tfrac34$.'},
{t:'box', kind:'err', hd:'Common error', html:'Give $F_X(2.5)=0$ because $2.5$ is not a value of $X$. The CDF counts every value at or below $x$, whether or not $x$ is a value.'},

{t:'h3', text:'Properties of a CDF'},
{t:'p', text:'Every CDF shares a few properties. Each one follows from the definition $F_X(x)=P(X\\le x)$.'},
{t:'eqbox', cap:'Limits and jumps', tex:'\\begin{aligned}F_X(-\\infty)&=0,\\qquad F_X(\\infty)=1\\\\F_X(x_i)-F_X(x_i^{-})&=P_X(x_i)\\end{aligned}'},
{t:'box', kind:'def', hd:'Properties', html:'$F_X$ never decreases. It jumps by $P_X(x_i)$ at each value $x_i$ and is flat between values. Here $F_X(x_i^{-})$ is its limit from the left.'},
{t:'p', text:'Far to the left, no value of $X$ lies at or below $x$. Far to the right, every value does. So $F_X(x)$ tends to $0$ as $x\\to-\\infty$ and to $1$ as $x\\to\\infty$.'},
{t:'p', text:'For $a<b$ the event $X\\le a$ lies inside the event $X\\le b$. So $F_X(a)\\le F_X(b)$, and the CDF never decreases.'},
{t:'p', text:'Just to the left of a value $x_i$, the CDF counts every value below $x_i$. At $x_i$ it also counts $x_i$ itself. The difference is one stem.'},
{t:'eq', tex:'F_X(x_i)-F_X(x_i^{-})=P(X\\le x_i)-P(X<x_i)=P(X=x_i)=P_X(x_i)'},
{t:'fig', svg:()=>narrow(figCdfProps(),62), cap:'Each jump, dotted, has the height of one stem of the PMF. The open dot is the limit from the left, and the closed dot is the value taken.', short:'The jumps of a CDF.'},
{t:'box', kind:'warn', hd:'The closed dot', html:'$F_X(x)=P(X\\le x)$ includes $x$ itself. So at a jump $F_X$ takes the upper value: it is continuous from the right.'},
{t:'p', text:'For example, read $P_X(3)$ from the jump at $3$.'},
{t:'eq', tex:'P_X(3)=F_X(3)-F_X(3^{-})=\\frac{11}{12}-\\frac34=\\frac{11-9}{12}=\\frac16'},
{t:'box', kind:'err', hd:'Common error', html:'Read $P_X(3)$ as the height $F_X(3)=11/12$. The height adds every stem up to $3$. One stem is the size of the jump.'},

{t:'h3', text:'Interval probabilities from the CDF'},
{t:'p', text:'The CDF gives the probability of any interval with one subtraction.'},
{t:'p', text:'For $a<b$, the event $\\{X\\le b\\}$ splits into two mutually exclusive events.'},
{t:'eq', tex:'\\{X\\le b\\}=\\{X\\le a\\}\\cup\\{a<X\\le b\\}'},
{t:'p', text:'Axiom 3 adds their probabilities. Then subtract $F_X(a)$ from both sides.'},
{t:'eq', tex:'F_X(b)=F_X(a)+P(a<X\\le b)'},
{t:'eqbox', cap:'Interval rule, $a<b$', tex:'P(a<X\\le b)=F_X(b)-F_X(a)'},
{t:'fig', svg:()=>narrow(figCdfInterval(),62), cap:'The interval $(1,3]$ holds the values $2$ and $3$. The green steps rise from $F_X(1)=1/2$ to $F_X(3)=11/12$.', short:'An interval read from the CDF.'},
{t:'p', text:'For example, the interval $(1,3]$ holds the values $2$ and $3$.'},
{t:'eq', tex:'P(1<X\\le3)=F_X(3)-F_X(1)=\\frac{11}{12}-\\frac12=\\frac5{12}'},
{t:'p', text:'The rule leaves out the left end and keeps the right end. For a discrete $X$ an end can carry a stem, so the ends matter. To keep the left end, subtract the left limit $F_X(a^{-})$.'},
{t:'eq', tex:'P(1\\le X\\le3)=F_X(3)-F_X(1^{-})=\\frac{11}{12}-0=\\frac{11}{12}'},
{t:'box', kind:'err', hd:'Common error', html:'Ignore the endpoints. For a discrete $X$, $P(X<b)$ leaves out $P_X(b)$, so $P(1\\le X\\le3)=11/12$, not $5/12$.'},

{t:'h3', text:'From a CDF to a PMF'},
{t:'p', text:'This example reads a PMF off the jumps of a CDF and finds three probabilities.'},
{t:'fig', svg:()=>narrow(figCdfEx(),62), cap:'A CDF that jumps at $0$, $1$, $2$ and $4$. The dotted jumps are the stems of the PMF.', short:'A CDF staircase.'},
{t:'ex', hd:'Example 3.4 — from a CDF to a PMF', rows:[
 ['Given','A random variable has the CDF in the figure. $F_X$ is $0$ for $x<0$ and takes the values $0.2$, $0.5$, $0.9$ and $1$ from $x=0$, $1$, $2$ and $4$ on.'],
 ['Find','The PMF, $P(1<X\\le3)$, $P(X\\ge2)$ and $P(X<2)$.'],
 ['Method','Each jump of the staircase is one stem of the PMF. An interval probability is a difference of two CDF values. A strict inequality uses the height just before the jump.'],
 ['Solution','Subtract the height before each jump from the height after it. $$\\begin{aligned}P_X(0)&=0.2-0=0.2\\\\P_X(1)&=0.5-0.2=0.3\\\\P_X(2)&=0.9-0.5=0.4\\\\P_X(4)&=1-0.9=0.1\\end{aligned}$$ The interval rule gives the first probability. $$P(1<X\\le3)=F_X(3)-F_X(1)=0.9-0.5=0.4$$ The event $X\\ge2$ is the complement of $X\\le1$. $$P(X\\ge2)=1-F_X(1)=1-0.5=0.5$$ No value lies strictly between $1$ and $2$, so the height just before $2$ is $F_X(1)$. $$P(X<2)=F_X(2^{-})=F_X(1)=0.5$$'],
 ['Check','The stems add to one: $0.2+0.3+0.4+0.1=1$. Also $P(X\\ge2)+P(X<2)=1$. The interval $(1,3]$ holds only the value $2$, and $P_X(2)=0.4$.']
]},
{t:'box', kind:'err', hd:'Common error', html:'Give $P(X<2)=F_X(2)=0.9$. That height counts the stem at $2$. A strict inequality stops just before the jump.'},

{t:'h3', text:'The CDF of a geometric variable'},
{t:'p', text:'This example finds a CDF with infinitely many jumps. A geometric sum gives every step in one formula.'},
{t:'fig', svg:()=>narrow(figGeoCdf(),70), cap:'The CDF of a geometric $(0.2)$ variable. The dashed curve $1-0.8^{x}$ meets the staircase only at the integers.', short:'A geometric CDF.'},
{t:'ex', hd:'Example 3.5 — the CDF of a geometric variable', rows:[
 ['Given','Each attempt succeeds with probability $0.2$, independently of the others. $X$ is the number of the first successful attempt, so $X$ is geometric $(0.2)$.'],
 ['Find','$F_X(x)$ for every real $x$, $F_X(3.5)$ and $P(2<X\\le6)$.'],
 ['Method','Add the PMF up to an integer $n$ with the geometric sum. Between two integers the CDF stays flat, so a real $x$ uses the integer part $\\lfloor x\\rfloor$.'],
 ['Solution','The PMF is $P_X(k)=0.2\\,(0.8)^{k-1}$ for $k=1,2,\\dots$. Add it up to $n$. $$\\begin{aligned}F_X(n)&=\\sum_{k=1}^{n}0.2\\,(0.8)^{k-1}\\\\&=0.2\\cdot\\frac{1-0.8^{n}}{1-0.8}\\\\&=1-0.8^{n}\\end{aligned}$$ No value lies below $1$, and the CDF is flat between integers. $$F_X(x)=\\begin{cases}0,&x<1\\\\1-0.8^{\\lfloor x\\rfloor},&x\\ge1\\end{cases}$$ At $x=3.5$ the integer part is $3$. $$F_X(3.5)=F_X(3)=1-0.8^{3}=1-0.512=0.488$$ The interval rule gives the last probability. $$P(2<X\\le6)=F_X(6)-F_X(2)=0.8^{2}-0.8^{6}=0.64-0.2621=0.3779$$'],
 ['Check','The stems at $3$, $4$, $5$ and $6$ add to the same value: $0.2\\,(0.8^{2}+0.8^{3}+0.8^{4}+0.8^{5})=0.3779$. Also $F_X(n)\\to1$ as $n$ grows.']
]},
{t:'box', kind:'err', hd:'Common error', html:'Write $1-0.8^{x}$ for every real $x$. At $x=3.5$ it gives $0.5421$, a value the CDF never takes.'},

{t:'h3', text:'CDFs around us'},
{t:'box', kind:'def', hd:'One curve for every question', html:'Each staircase answers every question of the form $P(a<X\\le b)$ with one subtraction.'},
...gallery(g34),
{t:'box', kind:'warn', hd:'No end', html:'When the values grow without bound, the CDF climbs towards $1$ without reaching it at any finite $x$.'},

/* ---------------------------------------------------------------- 3.5 */
{t:'h2', num:'3.5', text:'Averages and expected value'},

{t:'h3', text:'Averages of a data set'},
{t:'p', text:'An average sums up many numbers in one. A list of data has three common averages.'},
{t:'box', kind:'def', hd:'Three averages', html:'For data $x_1,\\dots,x_n$: the <b>mean</b> is $(x_1+\\dots+x_n)/n$, the <b>median</b> is the middle value in sorted order, and the <b>mode</b> is the most frequent value.'},
{t:'fig', svg:()=>narrow(figData(),62), cap:'Dropped calls on ten days, one dot a day. The mean is $3$, the median $2.5$, and the mode, amber, is $2$.', short:'Dropped calls on ten days.'},
{t:'p', text:'The ten days gave the counts $3,1,4,1,5,2,6,2,2,4$. Sort them first.'},
{t:'eq', tex:'1,\\ 1,\\ 2,\\ 2,\\ 2,\\ 3,\\ 4,\\ 4,\\ 5,\\ 6'},
{t:'p', text:'The mean adds the values and divides by $10$.'},
{t:'eq', tex:'\\bar x=\\frac{1+1+2+2+2+3+4+4+5+6}{10}=\\frac{30}{10}=3'},
{t:'p', text:'With an even count there is no single middle value. The median is the mean of the fifth and sixth sorted values.'},
{t:'eq', tex:'\\text{median}=\\frac{2+3}{2}=2.5'},
{t:'p', text:'The value $2$ appears three times, more often than any other value. So the mode is $2$.'},
{t:'box', kind:'def', hd:'Statistic and parameter', html:'A number computed from data is a <b>statistic</b>. A number fixed by a probability model, such as $E[X]$, is a <b>parameter</b>.'},
{t:'box', kind:'err', hd:'Common error', html:'Take the fifth sorted value, $2$, as the median of ten values. With an even count the median is the mean of the two middle values.'},

{t:'h3', text:'The expected value'},
{t:'p', text:'A random variable needs an average too. No observations have been made, so nothing can be added up. The average weights each value by its probability instead.'},
{t:'eqbox', cap:'Expected value', tex:'E[X]=\\mu_X=\\sum_{x\\in S_X}x\\,P_X(x)'},
{t:'box', kind:'def', hd:'A balance point', html:'Each value is weighted by its probability. If the stems were masses on a rod, $E[X]$ is the point where the rod balances.'},
{t:'p', text:'Take the PMF $P_X(x)=1/(2x)$ on $\\{1,2,3,6\\}$. Each term $x\\,P_X(x)$ equals $x/(2x)=1/2$.'},
{t:'eq', tex:'E[X]=1\\cdot\\tfrac12+2\\cdot\\tfrac14+3\\cdot\\tfrac16+6\\cdot\\tfrac1{12}=\\tfrac12+\\tfrac12+\\tfrac12+\\tfrac12=2'},
{t:'fig', svg:()=>narrow(figMean(),62), cap:'The stems of $P_X(x)=c/x$ balance on the green wedge at $E[X]=2$.', short:'The c/x PMF and its balance point.'},
{t:'p', text:'The balance point need not sit on the tallest stem. The stem at $6$ is short, but it lies far out, so it pulls the mean to the right.'},
{t:'box', kind:'err', hd:'Common error', html:'Take $E[X]$ as a value that $X$ must take, or as the most likely value. Here the most likely value is $1$ while $E[X]=2$, and a fair die has $E[X]=3.5$.'},

{t:'h3', text:'Expected value as a long-run average'},
{t:'p', text:'The expected value has a second meaning. It is the average of many independent observations of $X$.'},
{t:'p', text:'Let $x_1,\\dots,x_n$ be $n$ observations, and group them by value. If $n_x$ of them equal $x$, that group adds $x\\,n_x$ to the total.'},
{t:'eqbox', cap:'Sample average', tex:'m_n=\\frac{x_1+x_2+\\cdots+x_n}{n}=\\sum_{x}x\\,\\frac{n_x}{n}'},
{t:'p', text:'As $n$ grows, the relative frequency $n_x/n$ approaches $P_X(x)$. So each term approaches $x\\,P_X(x)$, and the sample average approaches $E[X]$.'},
{t:'eq', tex:'m_n=\\sum_x x\\,\\frac{n_x}{n}\\ \\longrightarrow\\ \\sum_x x\\,P_X(x)=E[X]'},
{t:'fig', svg:()=>narrow(figRunning(),62), cap:'The average of $n$ independent draws from $P_X(x)=c/x$, with a fixed seed. It wanders at first and then stays close to $E[X]=2$.', short:'A running average of draws.'},
{t:'box', kind:'warn', hd:'A statistic', html:'$m_n$ changes from one run to the next. $E[X]$ is a fixed number of the model.'},
{t:'p', text:'For example, a fair die is rolled $10\\,000$ times. The average of the rolls is close to the expected value of one roll.'},
{t:'eq', tex:'E[X]=\\frac{1+2+3+4+5+6}{6}=\\frac{21}{6}=3.5'},
{t:'box', kind:'err', hd:'Common error', html:'Expect the average of many draws to equal $E[X]$ exactly. It only comes close, and a new run gives a slightly different average.'},

{t:'h3', text:'Expected values of the families'},
{t:'p', text:'Each family has its expected value in closed form. The table lists them, and the geometric case shows how one is derived.'},
{t:'eqbox', cap:'Means of the families', tex:'\\begin{aligned}&\\text{Bernoulli } p,\\quad \\text{geometric } 1/p,\\quad \\text{binomial } np\\\\&\\text{Pascal } k/p,\\quad \\text{uniform } (k+l)/2,\\quad \\text{Poisson } \\alpha\\end{aligned}'},
{t:'p', text:'For geometric $(p)$, write $q=1-p$. The definition gives a series, and the factor $p$ comes out of it.'},
{t:'eq', tex:'E[X]=\\sum_{x=1}^{\\infty}x\\,pq^{x-1}=p\\sum_{x=1}^{\\infty}xq^{x-1}'},
{t:'p', text:'Differentiate the geometric series term by term with respect to $q$, for $0<q<1$.'},
{t:'eq', tex:'\\sum_{x=0}^{\\infty}q^{x}=\\frac1{1-q}\\quad\\Longrightarrow\\quad\\sum_{x=1}^{\\infty}xq^{x-1}=\\frac{1}{(1-q)^{2}}'},
{t:'p', text:'Substitute this sum, and use $1-q=p$.'},
{t:'eq', tex:'E[X]=p\\cdot\\frac{1}{(1-q)^{2}}=\\frac{p}{p^{2}}=\\frac1p'},
{t:'fig', svg:()=>narrow(figGeoMean(),62), cap:'Geometric $(0.25)$: the first success comes on trial $4$ on average.', short:'The geometric (0.25) PMF and its mean.'},
{t:'box', kind:'warn', hd:'Read them as rates', html:'A success rate $p$ per trial gives one success every $1/p$ trials, and $k$ successes every $k/p$.'},
{t:'p', text:'Two more follow at once. Bernoulli: $E[X]=0(1-p)+1\\cdot p=p$. Discrete uniform $(k,l)$: the values are symmetric about their midpoint, so $E[X]=(k+l)/2$.'},
{t:'p', text:'For example, binomial $(20,0.15)$ has $E[X]=np=20\\times0.15=3$.'},
{t:'box', kind:'err', hd:'Common error', html:'Give $E[X]=p$ for a binomial count. That is the mean of one trial. The count adds $n$ trials, so its mean is $np$.'},

{t:'h3', text:'Poisson as a limit of binomial'},
{t:'p', text:'Split an interval into $n$ short pieces. Let each piece hold an arrival with probability $\\alpha/n$, independently of the others. The number of arrivals is then binomial $(n,\\alpha/n)$, with mean $\\alpha$.'},
{t:'eqbox', cap:'The limit, $\\alpha=np$ fixed', tex:'\\lim_{n\\to\\infty}\\binom nx\\left(\\frac\\alpha n\\right)^{x}\\left(1-\\frac\\alpha n\\right)^{n-x}=\\frac{\\alpha^{x}e^{-\\alpha}}{x!}'},
{t:'p', text:'Write the binomial PMF as a product of three factors.'},
{t:'eq', tex:'\\binom nx\\left(\\frac\\alpha n\\right)^{x}\\left(1-\\frac\\alpha n\\right)^{n-x}=\\frac{n(n-1)\\cdots(n-x+1)}{n^{x}}\\cdot\\frac{\\alpha^{x}}{x!}\\cdot\\left(1-\\frac\\alpha n\\right)^{n-x}'},
{t:'p', text:'Let $n\\to\\infty$ with $x$ fixed. The first factor is a product of $x$ ratios such as $(n-1)/n$, and each tends to $1$. The last factor tends to $e^{-\\alpha}$, since $(1-\\alpha/n)^{n}\\to e^{-\\alpha}$ and $(1-\\alpha/n)^{-x}\\to1$.'},
{t:'eq', tex:'\\frac{n(n-1)\\cdots(n-x+1)}{n^{x}}\\to1,\\qquad\\left(1-\\frac\\alpha n\\right)^{n-x}\\to e^{-\\alpha}'},
{t:'fig', svg:()=>narrow(figLimit(),62), cap:'Teal stems: Poisson $(2)$. Amber points: binomial $(10,0.2)$, which has the same mean. With more trials and a smaller $p$ the points close in on the stems.', short:'Binomial points over Poisson stems.'},
{t:'box', kind:'warn', hd:'The zero term', html:'$P_X(0)$ is $0.8^{10}\\approx0.1074$ for $n=10$, $0.98^{100}\\approx0.1326$ for $n=100$, and $e^{-2}\\approx0.1353$ in the limit.'},
{t:'p', text:'For example, a page of $1000$ characters has each character in error with probability $0.002$, independently. The number of errors is close to Poisson with $\\alpha=np=1000\\times0.002=2$.'},
{t:'eq', tex:'P(\\text{no error})=0.998^{1000}\\approx0.1351,\\qquad e^{-2}\\approx0.1353'},
{t:'box', kind:'err', hd:'Common error', html:'Take $\\alpha=p=0.002$. The Poisson parameter is the mean count $np$, not the chance for one character.'},

{t:'h3', text:'The mean number of tests'},
{t:'p', text:'This example finds the expected value of the PMF built in Example 3.2.'},
{t:'fig', svg:()=>narrow(figTestsMean(),62), cap:'The PMF of the number of tests passed, with $E[X]=2.439$ marked. Most of the mass sits at $3$, so the mean lies close to it.', short:'The PMF of the tests and its mean.'},
{t:'ex', hd:'Example 3.6 — the mean number of tests', rows:[
 ['Given','The part of Example 3.2: at most three tests, each passed with probability $0.9$ independently, stopping at the first failure. $X$ counts the tests passed.'],
 ['Find','$E[X]$, and a comparison with testing that never stops early.'],
 ['Method','Weight each value of $X$ by its stem from Example 3.2 and add. If all three tests always ran, the passes would be binomial $(3,0.9)$.'],
 ['Solution','Write out the weighted sum. $$\\begin{aligned}E[X]&=0(0.1)+1(0.09)+2(0.081)+3(0.729)\\\\&=0+0.09+0.162+2.187\\\\&=2.439\\end{aligned}$$ With all three tests run, the mean of a binomial count applies. $$E[X]=np=3\\times0.9=2.7$$'],
 ['Check','The mean lies between the smallest value $0$ and the largest value $3$. Stopping early can only lower the count, so $2.439<2.7$.']
]},
{t:'box', kind:'err', hd:'Common error', html:'Average the four values: $(0+1+2+3)/4=1.5$. The values are not equally likely, so each must be weighted by its stem.'},

{t:'h3', text:'Means around us'},
{t:'box', kind:'def', hd:'The long run', html:'An expected value is the average over many repetitions. A single play can land far from it.'},
...gallery(g35),
{t:'box', kind:'warn', hd:'A negative mean', html:'Roulette has $E[X]=-1/37$ a play. Over $3700$ plays the expected loss is $100$ units.'},

/* ---------------------------------------------------------------- 3.6 */
{t:'h2', num:'3.6', text:'Functions of a random variable'},

{t:'h3', text:'Derived random variables'},
{t:'p', text:'A quantity of interest is often computed from a random variable. A fee is computed from the hours parked, and a profit from the demand.'},
{t:'eqbox', cap:'Derived random variable', tex:'Y=g(X):\\qquad Y(s)=g\\big(X(s)\\big)'},
{t:'box', kind:'def', hd:'Definition', html:'Applying a function $g$ to the value of $X$ gives a new random variable $Y$. It is <b>derived</b> from $X$.'},
{t:'fig', svg:()=>narrow(figMap(false),66), cap:'Hours parked $x$ (top) and the fee $y=g(x)$ (bottom): $3$ for the first hour, $2$ for each further hour, and at most $9$. Both $4$ and $5$ hours cost $9$.', short:'Hours parked and the fee.'},
{t:'p', text:'The fee rule is $3$ for the first hour and $2$ for each further hour, with a cap of $9$. Write it as one formula.'},
{t:'eq', tex:'g(x)=\\min\\big(3+2(x-1),\\,9\\big)'},
{t:'p', text:'Evaluate it at each value of $X$. The cap acts only at $4$ and $5$ hours.'},
{t:'eq', tex:'\\begin{aligned}g(1)&=3, & g(2)&=5, & g(3)&=7\\\\g(4)&=\\min(9,9)=9, & g(5)&=\\min(11,9)=9\\end{aligned}'},
{t:'box', kind:'warn', hd:'The range', html:'$S_Y$ is the set of values $g(x)$ for $x\\in S_X$. Here $S_X=\\{1,\\dots,5\\}$ and $S_Y=\\{3,5,7,9\\}$.'},
{t:'box', kind:'err', hd:'Common error', html:'Forget the cap and give $g(5)=11$. The rule charges at most $9$, so $g(5)=9$.'},

{t:'h3', text:'The PMF of a derived random variable'},
{t:'p', text:'The PMF of $Y=g(X)$ comes from the PMF of $X$. Each value $y$ collects the probability of every $x$ that $g$ sends to $y$.'},
{t:'p', text:'The event $\\{Y=y\\}$ is the union of the events $\\{X=x\\}$ over every $x$ with $g(x)=y$. Those events are mutually exclusive, so their probabilities add.'},
{t:'eqbox', cap:'PMF of $Y=g(X)$', tex:'P_Y(y)=\\sum_{x:\\,g(x)=y}P_X(x)'},
{t:'fig', svg:()=>narrow(figSquare(),76), cap:'Left, $X$ on $\\{-2,\\dots,2\\}$. Right, $Y=X^{2}$. The two amber stems at $x=\\pm1$ add into the green stem at $y=1$.', short:'X and its square.'},
{t:'p', text:'For example, $X$ takes the values $-2,-1,0,1,2$ with probabilities $0.1,0.2,0.4,0.2,0.1$, and $Y=X^{2}$. Group the values of $x$ by their square.'},
{t:'eq', tex:'\\begin{aligned}P_Y(0)&=P_X(0)=0.4\\\\P_Y(1)&=P_X(-1)+P_X(1)=0.2+0.2=0.4\\\\P_Y(4)&=P_X(-2)+P_X(2)=0.1+0.1=0.2\\end{aligned}'},
{t:'p', text:'The three stems add to one: $0.4+0.4+0.2=1$.'},
{t:'box', kind:'err', hd:'Common error', html:'Copy $P_X(x)$ to $g(x)$ one by one. Then $Y=1$ gets $0.2$ twice, not $0.4$ once, and the PMF of $Y$ lists a value twice.'},

{t:'h3', text:'A parking fee'},
{t:'p', text:'This example finds the PMF of a capped fee from the PMF of the hours parked.'},
{t:'fig', svg:()=>narrow(figFee(),62), cap:'The PMF of the fee $Y$. The green stem at $9$ collects the cars parked $4$ or $5$ hours.', short:'The PMF of the parking fee.'},
{t:'ex', hd:'Example 3.7 — a parking fee', rows:[
 ['Given','A car stays $X$ hours, with $P_X(x)=0.3$, $0.25$, $0.2$, $0.15$, $0.1$ for $x=1,\\dots,5$. The fee is $3$ for the first hour and $2$ for each further hour, at most $9$.'],
 ['Find','The PMF of the fee $Y$.'],
 ['Method','The fee is $Y=g(X)$ with $g(x)=\\min(3+2(x-1),9)$. Evaluate $g$ at each value of $X$. Then add the probabilities of the values of $x$ that give the same fee.'],
 ['Solution','The fee for each number of hours: $$x=1,2,3,4,5\\quad\\longmapsto\\quad g(x)=3,\\ 5,\\ 7,\\ 9,\\ 9$$ The first three fees each come from one value of $x$. The fee $9$ comes from $x=4$ and from $x=5$. $$\\begin{aligned}P_Y(3)&=P_X(1)=0.3\\\\P_Y(5)&=P_X(2)=0.25\\\\P_Y(7)&=P_X(3)=0.2\\\\P_Y(9)&=P_X(4)+P_X(5)=0.15+0.1=0.25\\end{aligned}$$ For every other $y$, $P_Y(y)=0$.'],
 ['Check','The stems add to one: $0.3+0.25+0.2+0.25=1$. The fee has four values, one fewer than the hours, because the cap joins two of them.']
]},
{t:'box', kind:'err', hd:'Common error', html:'Forget the cap and give $P_Y(11)=0.1$. The fee never passes $9$, so five hours join four hours at $y=9$.'},

{t:'h3', text:'Derived variables around us'},
{t:'box', kind:'def', hd:'A rule applied to a value', html:'A fee, a prize or a capped count is a rule applied to the value of a random variable. Its PMF comes from grouping the values of $x$.'},
...gallery(g36),
{t:'box', kind:'warn', hd:'One to one or many to one', html:'When $g$ never repeats a value, $P_Y(g(x))=P_X(x)$. When it repeats, the probabilities add.'},

/* ---------------------------------------------------------------- 3.7 */
{t:'h2', num:'3.7', text:'Expected value of a derived random variable'},

{t:'h3', text:'The expected value of a function'},
{t:'p', text:'The expected fee could be found from the PMF of $Y$. A shorter route uses the PMF of $X$ directly.'},
{t:'eqbox', cap:'Expected value of $Y=g(X)$', tex:'E[Y]=E[g(X)]=\\sum_{x\\in S_X}g(x)\\,P_X(x)'},
{t:'p', text:'Start from $\\sum_x g(x)P_X(x)$ and group the terms by the value of $g(x)$. In the group where $g(x)=y$, every term has the factor $y$.'},
{t:'eq', tex:'\\sum_{x\\in S_X}g(x)P_X(x)=\\sum_{y\\in S_Y}\\ \\sum_{x:\\,g(x)=y}y\\,P_X(x)=\\sum_{y\\in S_Y}y\\sum_{x:\\,g(x)=y}P_X(x)'},
{t:'p', text:'The inner sum is $P_Y(y)$, by the rule for the PMF of a derived random variable. What remains is the definition of $E[Y]$.'},
{t:'eq', tex:'\\sum_{y\\in S_Y}y\\,P_Y(y)=E[Y]'},
{t:'fig', svg:()=>narrow(figHoursFee(),62), cap:'The PMF of the hours parked, with the fee $g(x)$ written above each stem. $E[Y]$ weights each fee by the probability of its stem.', short:'The hours parked with their fees.'},
{t:'p', text:'For example, take the parking fee. Weight each fee by the stem of its hours.'},
{t:'eq', tex:'\\begin{aligned}E[Y]&=3(0.3)+5(0.25)+7(0.2)+9(0.15)+9(0.1)\\\\&=0.9+1.25+1.4+1.35+0.9\\\\&=5.8\\end{aligned}'},
{t:'p', text:'The PMF of $Y$ from Example 3.7 gives the same number.'},
{t:'eq', tex:'E[Y]=\\sum_y y\\,P_Y(y)=3(0.3)+5(0.25)+7(0.2)+9(0.25)=5.8'},
{t:'p', text:'A fair die with $Y=X^{2}$ gives $E[Y]=(1+4+9+16+25+36)/6=91/6\\approx15.17$.'},
{t:'box', kind:'err', hd:'Common error', html:'Weight $g(x)$ by $P_Y(g(x))$ in place of $P_X(x)$. Then the fee $9$ gets $0.25$ twice, and the sum gives $8.05$.'},

{t:'h3', text:'A linear function of $X$'},
{t:'p', text:'Scaling and shifting are the most common functions, as in a change of units. Their expected value needs only $E[X]$.'},
{t:'eqbox', cap:'Linear rule', tex:'E[aX+b]=a\\,E[X]+b'},
{t:'p', text:'Use the expected value of a function with $g(x)=ax+b$. Then split the sum into two sums.'},
{t:'eq', tex:'\\begin{aligned}E[aX+b]&=\\sum_x(ax+b)P_X(x)\\\\&=a\\sum_x xP_X(x)+b\\sum_x P_X(x)\\\\&=aE[X]+b\\end{aligned}'},
{t:'p', text:'The last step uses $\\sum_x P_X(x)=1$.'},
{t:'fig', svg:()=>narrow(figLinear(),76), cap:'Left, $X$ with $\\mu_X=2$. Right, $Y=3X-1$, the same stems moved to $3x-1$, with $\\mu_Y=3(2)-1=5$.', short:'X and 3X - 1.'},
{t:'box', kind:'warn', hd:'The deviation', html:'With $a=1$ and $b=-\\mu_X$: $E[X-\\mu_X]=0$. The deviations from the mean balance out.'},
{t:'p', text:'For example, a sensor reads $X$ with $E[X]=20$ degrees Celsius. The expected reading in Fahrenheit is $E[1.8X+32]=1.8(20)+32=68$.'},
{t:'box', kind:'err', hd:'Common error', html:'Drop the shift and give $E[3X-1]=3E[X]=6$. The constant $b$ is added to every value, so it is added to the mean.'},

{t:'h3', text:'$E[g(X)]$ is not $g(E[X])$'},
{t:'p', text:'The linear rule tempts a shortcut for every function: put $E[X]$ into $g$. For most functions the shortcut is wrong.'},
{t:'eqbox', cap:'In general', tex:'E[g(X)]\\ne g\\big(E[X]\\big)'},
{t:'p', text:'Take the PMF $P_X(x)=1/(2x)$ on $\\{1,2,3,6\\}$ and $g(x)=x^{2}$. Each term $x^{2}P_X(x)$ equals $x/2$.'},
{t:'eq', tex:'E[X^{2}]=\\sum_x x^{2}\\cdot\\frac1{2x}=\\frac12(1+2+3+6)=6'},
{t:'p', text:'The shortcut gives a different number.'},
{t:'eq', tex:'\\big(E[X]\\big)^{2}=2^{2}=4\\ne6'},
{t:'fig', svg:()=>narrow(figConvex(),62), cap:'The points $(x,x^{2})$ for the values of the $c/x$ PMF. The weighted mean of their heights, $E[X^{2}]=6$, lies above $(E[X])^{2}=4$.', short:'The square and its mean.'},
{t:'p', text:'The figure shows why. The points lie on a curve that bends upward, so their weighted mean height lies above the curve at the mean.'},
{t:'p', text:'For example, $X$ is $0$ or $2$, each with probability $1/2$. Then $E[X^{2}]=\\tfrac12(0)+\\tfrac12(4)=2$, while $(E[X])^{2}=1$.'},
{t:'box', kind:'err', hd:'Common error', html:'Write $E[X^{2}]=(E[X])^{2}$. For $g(x)=x^{2}$ the two agree only when $X$ takes a single value. A linear $g$ is the one case where $E[g(X)]=g(E[X])$ for every $X$.'},

{t:'h3', text:'How many cakes to bake'},
{t:'p', text:'This example chooses a decision by comparing expected values of a function of a random demand.'},
{t:'fig', svg:()=>narrow(figStock(),62), cap:'The expected profit for each number of cakes baked. It is largest, $11$, at $s=3$.', short:'Expected profit against cakes baked.'},
{t:'ex', hd:'Example 3.8 — how many cakes to bake', rows:[
 ['Given','A bakery bakes $s$ cakes at a cost of $3$ each and sells each at $10$, up to the demand $X$. Unsold cakes are lost. $P_X(x)=0.1$, $0.2$, $0.3$, $0.25$, $0.15$ for $x=0,\\dots,4$.'],
 ['Find','The expected profit for $s=3$, and the $s$ with the largest expected profit.'],
 ['Method','With $s$ cakes baked, $\\min(X,s)$ of them are sold. So the profit is a function $g_s(X)$ of the demand. Find $E[g_s(X)]=\\sum_x g_s(x)P_X(x)$ for each $s$ and compare.'],
 ['Solution','The bakery earns $10$ for each cake sold and pays $3$ for each cake baked. $$g_s(x)=10\\min(x,s)-3s$$ For $s=3$ the profits at the demands $x=0,\\dots,4$ are as follows. $$g_3(x)=10\\min(x,3)-9:\\quad -9,\\ 1,\\ 11,\\ 21,\\ 21$$ Weight each profit by its demand probability. $$\\begin{aligned}E[g_3(X)]&=-9(0.1)+1(0.2)+11(0.3)+21(0.25)+21(0.15)\\\\&=-0.9+0.2+3.3+5.25+3.15=11\\end{aligned}$$ The same sum for the other stock levels uses the profits of each $s$. $$\\begin{aligned}E[g_1(X)]&=-3(0.1)+7(0.9)=6\\\\E[g_2(X)]&=-6(0.1)+4(0.2)+14(0.7)=10\\\\E[g_4(X)]&=-12(0.1)-2(0.2)+8(0.3)+18(0.25)+28(0.15)=9.5\\end{aligned}$$ With $s=0$ nothing is baked or sold, so the profit is $0$. The largest expected profit is $11$, at $s=3$.'],
 ['Check','The mean demand is $E[X]=0(0.1)+1(0.2)+2(0.3)+3(0.25)+4(0.15)=2.15$. Each expected profit lies between the smallest and largest profit for its $s$: at $s=3$, $-9\\le11\\le21$.']
]},
{t:'box', kind:'err', hd:'Common error', html:'Put the mean demand into the profit: $g_3(2.15)=10(2.15)-9=12.5$. The profit is not linear in $x$, because of $\\min(x,3)$, so $g_3(E[X])$ overstates $E[g_3(X)]=11$.'},

{t:'h3', text:'Expected functions around us'},
{t:'box', kind:'def', hd:'Weight the rule', html:'For a prize, a loss or a profit $g(X)$, weight $g(x)$ by $P_X(x)$ and add. No PMF of $g(X)$ is needed.'},
...gallery(g37),
{t:'box', kind:'warn', hd:'Not the rule of the mean', html:'Only a linear rule gives $E[g(X)]=g(E[X])$ for every PMF. A capped or squared quantity needs the full sum.'},

/* ---------------------------------------------------------------- 3.8 */
{t:'h2', num:'3.8', text:'Variance and standard deviation'},

{t:'h3', text:'Variance and standard deviation'},
{t:'p', text:'Two random variables can share a mean and still differ. One stays close to its mean, and the other strays far. The variance measures how far.'},
{t:'eqbox', cap:'Variance and standard deviation', tex:'\\operatorname{Var}[X]=E\\big[(X-\\mu_X)^{2}\\big],\\qquad \\sigma_X=\\sqrt{\\operatorname{Var}[X]}'},
{t:'box', kind:'def', hd:'Definition', html:'The variance is the expected squared distance from the mean. The standard deviation $\\sigma_X$ is in the units of $X$.'},
{t:'fig', svg:()=>narrow(figSpread(),76), cap:'Two PMFs with mean $5$. Left, values $4,5,6$: $\\sigma\\approx0.8165$. Right, values $1,5,9$: $\\sigma\\approx3.266$. Each green bar spans $\\mu\\pm\\sigma$.', short:'Two PMFs with mean 5.'},
{t:'p', text:'Compute the left PMF by the definition. Its values $4,5,6$ each have probability $1/3$, and their mean is $5$.'},
{t:'eq', tex:'\\operatorname{Var}[X]=\\tfrac13(4-5)^{2}+\\tfrac13(5-5)^{2}+\\tfrac13(6-5)^{2}=\\tfrac13(1+0+1)=\\tfrac23'},
{t:'p', text:'So $\\sigma_X=\\sqrt{2/3}\\approx0.8165$. The right PMF has the values $1,5,9$, with deviations $-4$, $0$ and $4$ from the mean.'},
{t:'eq', tex:'\\operatorname{Var}[X]=\\tfrac13(16+0+16)=\\tfrac{32}3,\\qquad\\sigma_X=\\sqrt{32/3}\\approx3.266'},
{t:'box', kind:'warn', hd:'Best guess', html:'Guessing $X$ by a number $\\hat x$ gives the mean squared error $E[(X-\\hat x)^{2}]$. It is smallest for $\\hat x=E[X]$, and then it equals $\\operatorname{Var}[X]$.'},
{t:'p', text:'To see why, add and subtract $\\mu_X$ inside the square. The cross term has the factor $E[X-\\mu_X]=0$.'},
{t:'eq', tex:'\\begin{aligned}E\\big[(X-\\hat x)^{2}\\big]&=E\\big[\\big((X-\\mu_X)+(\\mu_X-\\hat x)\\big)^{2}\\big]\\\\&=E\\big[(X-\\mu_X)^{2}\\big]+2(\\mu_X-\\hat x)E[X-\\mu_X]+(\\mu_X-\\hat x)^{2}\\\\&=\\operatorname{Var}[X]+(\\mu_X-\\hat x)^{2}\\end{aligned}'},
{t:'p', text:'The last term is never negative, and it is $0$ only at $\\hat x=\\mu_X$.'},
{t:'box', kind:'err', hd:'Common error', html:'Use $E[X-\\mu_X]$ as the spread. It is $0$ for every $X$, because the deviations balance. Squaring them first stops the cancelling.'},

{t:'h3', text:'A shortcut for the variance'},
{t:'p', text:'The definition needs every deviation from the mean. Expanding the square gives a formula that needs only two expected values.'},
{t:'p', text:'Expand $(X-\\mu_X)^{2}$ and split the sum into three sums. Here $\\mu_X$ is a constant, and $E[X]=\\mu_X$.'},
{t:'eqbox', cap:'Shortcut', tex:'\\begin{aligned}\\operatorname{Var}[X]&=E[X^{2}-2\\mu_XX+\\mu_X^{2}]\\\\&=E[X^{2}]-2\\mu_X^{2}+\\mu_X^{2}\\\\&=E[X^{2}]-\\mu_X^{2}\\end{aligned}',
 after:'The middle step uses $E[X^{2}-2\\mu_XX+\\mu_X^{2}]=E[X^{2}]-2\\mu_XE[X]+\\mu_X^{2}$ and $E[X]=\\mu_X$.'},
{t:'box', kind:'def', hd:'Moments', html:'$E[X^{n}]$ is the $n$-th <b>moment</b> and $E[(X-\\mu_X)^{n}]$ the $n$-th <b>central moment</b>. The variance is the second central moment.'},
{t:'fig', svg:()=>narrow(figDev(),62), cap:'The $c/x$ PMF with each squared deviation from $\\mu_X=2$ written above its stem.', short:'Squared deviations of the c/x PMF.'},
{t:'p', text:'For the $c/x$ PMF, check both ways. The squared deviations from $\\mu_X=2$ are $1$, $0$, $1$ and $16$.'},
{t:'eq', tex:'\\operatorname{Var}[X]=\\tfrac12(1)+\\tfrac14(0)+\\tfrac16(1)+\\tfrac1{12}(16)=\\tfrac{6+0+2+16}{12}=2'},
{t:'p', text:'The shortcut uses $E[X^{2}]=6$ from Section 3.7.'},
{t:'eq', tex:'\\operatorname{Var}[X]=E[X^{2}]-\\mu_X^{2}=6-2^{2}=2'},
{t:'p', text:'So $\\sigma_X=\\sqrt2\\approx1.414$.'},
{t:'box', kind:'err', hd:'Common error', html:'Write $\\operatorname{Var}[X]=E[X^{2}]-E[X]=6-2=4$. The mean enters squared: $E[X^{2}]-(E[X])^{2}$.'},

{t:'h3', text:'The variance of $aX+b$'},
{t:'p', text:'A change of units scales and shifts a random variable. The shift moves every value equally and leaves the spread alone. The scale stretches every deviation.'},
{t:'p', text:'Find the deviation of $aX+b$ from its own mean, using $E[aX+b]=a\\mu_X+b$.'},
{t:'eq', tex:'(aX+b)-E[aX+b]=aX+b-a\\mu_X-b=a(X-\\mu_X)'},
{t:'p', text:'Square it and take the expected value. The constant $a^{2}$ comes out of the expected value by the linear rule.'},
{t:'eq', tex:'\\operatorname{Var}[aX+b]=E\\big[a^{2}(X-\\mu_X)^{2}\\big]=a^{2}E\\big[(X-\\mu_X)^{2}\\big]=a^{2}\\operatorname{Var}[X]'},
{t:'eqbox', cap:'Scale and shift', tex:'\\operatorname{Var}[aX+b]=a^{2}\\operatorname{Var}[X],\\qquad \\sigma_{aX+b}=|a|\\,\\sigma_X'},
{t:'fig', svg:()=>narrow(figLinear(),76), cap:'$Y=3X-1$ stretches the stems of $X$ by $3$ and shifts them by $-1$. The shift moves the mean and leaves the spread alone.', short:'The spread of X and 3X - 1.'},
{t:'p', text:'For example, $Y=3X-1$ with $\\operatorname{Var}[X]=2$ has $\\operatorname{Var}[Y]=9\\times2=18$ and $\\sigma_Y=3\\sqrt2\\approx4.243$.'},
{t:'p', text:'With $\\operatorname{Var}[X]=4$, $\\operatorname{Var}[5-2X]=(-2)^{2}\\times4=16$. The sign of $a$ disappears when it is squared.'},
{t:'p', text:'Two special cases follow. With $a=1$, $\\operatorname{Var}[X+b]=\\operatorname{Var}[X]$, so a shift leaves the spread alone. With $a=0$, $\\operatorname{Var}[b]=0$, so a constant has no spread.'},
{t:'box', kind:'err', hd:'Common error', html:'Write $\\operatorname{Var}[3X-1]=3\\operatorname{Var}[X]-1=5$. The scale enters squared and the shift drops out: $9\\times2=18$.'},

{t:'h3', text:'Variances of the families'},
{t:'p', text:'Each family has its variance in closed form. Two cases show where the formulas come from.'},
{t:'eqbox', cap:'Variances of the families', tex:'\\begin{aligned}&\\text{Bernoulli } p(1-p),\\quad \\text{geometric } (1-p)/p^{2}\\\\&\\text{binomial } np(1-p),\\quad \\text{Pascal } k(1-p)/p^{2}\\\\&\\text{uniform } (l-k)(l-k+2)/12,\\quad \\text{Poisson } \\alpha\\end{aligned}'},
{t:'p', text:'For Bernoulli $(p)$, $X^{2}=X$, since $X$ is $0$ or $1$. So $E[X^{2}]=E[X]=p$.'},
{t:'eq', tex:'\\operatorname{Var}[X]=E[X^{2}]-(E[X])^{2}=p-p^{2}=p(1-p)'},
{t:'p', text:'For Poisson $(\\alpha)$, the sum for $E[X(X-1)]$ is the easier one. Its terms with $x=0$ and $x=1$ are $0$, and $x(x-1)/x!=1/(x-2)!$ for $x\\ge2$.'},
{t:'eq', tex:'\\begin{aligned}E[X(X-1)]&=\\sum_{x=2}^{\\infty}x(x-1)\\frac{\\alpha^{x}e^{-\\alpha}}{x!}\\\\&=\\alpha^{2}\\sum_{x=2}^{\\infty}\\frac{\\alpha^{x-2}e^{-\\alpha}}{(x-2)!}=\\alpha^{2}\\end{aligned}'},
{t:'p', text:'The last sum is the Poisson PMF added over all its values, so it is $1$. Then $E[X^{2}]=E[X(X-1)]+E[X]=\\alpha^{2}+\\alpha$.'},
{t:'eq', tex:'\\operatorname{Var}[X]=E[X^{2}]-(E[X])^{2}=\\alpha^{2}+\\alpha-\\alpha^{2}=\\alpha'},
{t:'box', kind:'def', hd:'Reading the table', html:'A Poisson variable has its variance equal to its mean. A binomial variance is $n$ times the Bernoulli variance, one for each trial.'},
{t:'fig', svg:()=>narrow(figPoiSigma(),62), cap:'Poisson $(4)$, with mean $4$ and variance $4$. The green stems lie within $\\mu\\pm\\sigma=4\\pm2$ and hold about $0.7977$ of the mass.', short:'The Poisson (4) PMF within one standard deviation.'},
{t:'box', kind:'warn', hd:'No fixed share', html:'The mass within $\\mu\\pm\\sigma$ depends on the PMF: $0.7977$ for Poisson $(4)$, but $1/3$ for the three values $4,5,6$ at the start of this section.'},
{t:'p', text:'For example, binomial $(50,0.04)$ has $\\operatorname{Var}[X]=np(1-p)=50(0.04)(0.96)=1.92$.'},
{t:'box', kind:'err', hd:'Common error', html:'Give the binomial variance as $np=2$, the mean. A Poisson variable has its variance equal to its mean for every $\\alpha$. The binomial variance carries the extra factor $1-p$.'},

{t:'h3', text:'Two investments'},
{t:'p', text:'This example compares two random variables with the same mean through their variances.'},
{t:'fig', svg:()=>narrow(figInvest(),76), cap:'Left, the return $A$ of a safe plan. Right, the return $B$ of a risky plan, with a red loss. Both have mean $2$.', short:'The returns of two plans.'},
{t:'ex', hd:'Example 3.9 — two investments', rows:[
 ['Given','Plan $A$ returns $1$ or $3$, each with probability $1/2$. Plan $B$ returns $-4$ with probability $0.25$ and $4$ with probability $0.75$.'],
 ['Find','The mean and the standard deviation of each return.'],
 ['Method','Find each mean from the definition and each second moment from $E[g(X)]$. Then use the shortcut $\\operatorname{Var}=E[X^{2}]-\\mu^{2}$ and take the square root.'],
 ['Solution','The means: $$\\begin{aligned}E[A]&=\\tfrac12(1)+\\tfrac12(3)=2\\\\E[B]&=0.25(-4)+0.75(4)=-1+3=2\\end{aligned}$$ The second moments: $$\\begin{aligned}E[A^{2}]&=\\tfrac12(1)+\\tfrac12(9)=5\\\\E[B^{2}]&=0.25(16)+0.75(16)=16\\end{aligned}$$ The shortcut: $$\\begin{aligned}\\operatorname{Var}[A]&=5-2^{2}=1, & \\sigma_A&=1\\\\\\operatorname{Var}[B]&=16-2^{2}=12, & \\sigma_B&=\\sqrt{12}\\approx3.464\\end{aligned}$$'],
 ['Check','By the definition, $\\operatorname{Var}[B]=0.25(-4-2)^{2}+0.75(4-2)^{2}=9+3=12$. The same mean hides a much larger risk in $B$.']
]},
{t:'box', kind:'err', hd:'Common error', html:'Rank the plans by their means alone. Both means are $2$, yet $B$ loses $4$ with probability $0.25$ and $A$ never loses.'},

{t:'h3', text:'Spread around us'},
{t:'box', kind:'def', hd:'Spread in units', html:'The standard deviation is in the units of the count: dice points, calls, parts. It says how far a typical value lies from the mean.'},
...gallery(g38),
{t:'box', kind:'warn', hd:'Most uncertain', html:'A yes or no answer is most uncertain at $p=1/2$, where $p(1-p)$ peaks at $1/4$.'},

/* ---------------------------------------------------------------- 3.9 */
{t:'h2', num:'3.9', text:'Summary'},

{t:'h3', text:'From outcomes to a mean and a spread'},
{t:'p', text:'A problem in this chapter uses its tools in a fixed order. The figure lists them, and the method below states the order.'},
{t:'fig', svg:()=>narrow(figChain(),52), cap:'The tools of the chapter, in the order a problem uses them. Each box names the section where the tool is built.', short:'From outcomes to a mean and a spread.'},
{t:'ol', items:[
 'Say what number $X$ gives each outcome, and list $S_X$.',
 'Find $P_X(x)$ for each value, from a tree, a count or a family.',
 'Cumulate to $F_X$ when intervals are asked for.',
 'Weight the values for $E[X]$ and $E[g(X)]$, then $\\operatorname{Var}[X]=E[X^{2}]-(E[X])^{2}$.'
]},
{t:'box', kind:'warn', hd:'Check', html:'The PMF adds to $1$, the CDF ends at $1$, the mean lies between the smallest and largest values, and the variance is not negative.'},
{t:'p', text:'For example, take the tests of Example 3.2, with $E[X]=2.439$ from Example 3.6. The second moment weights each $x^{2}$ by its stem.'},
{t:'eqbox', cap:'The spread of the tests', tex:'\\begin{aligned}E[X^{2}]&=0(0.1)+1(0.09)+4(0.081)+9(0.729)\\\\&=0.09+0.324+6.561=6.975\\\\\\operatorname{Var}[X]&=6.975-2.439^{2}=6.975-5.948721=1.026279\\end{aligned}',
 after:'So $\\sigma_X=\\sqrt{1.026279}\\approx1.013$ tests.'},

{t:'h3', text:'Quick check'},
{t:'p', text:'Each question needs no calculation on paper. The answer and its reason follow the question.'},
{t:'q', n:'1', text:'PMF. $P_X(x)=cx$ for $x=1,2,3,4$. What is the constant $c$?', ans:'$1/10$, since $c(1+2+3+4)=10c=1$.'},
{t:'q', n:'2', text:'Family. Which family is the number of rolls of a fair die up to the first six?', ans:'Geometric $(1/6)$. It is the trial of the first success.'},
{t:'q', n:'3', text:'CDF. $F_X(3)=0.7$ and $F_X(1)=0.4$. What is $P(1<X\\le3)$?', ans:'$F_X(3)-F_X(1)=0.7-0.4=0.3$.'},
{t:'q', n:'4', text:'Expected value. $E[X]=4$. What is $E[2X+3]$?', ans:'$2(4)+3=11$.'},
{t:'q', n:'5', text:'Derived PMF. $X$ is $-1$, $0$, $1$, each with probability $1/3$. What is $P(X^{2}=1)$?', ans:'$2/3$. Both $x=-1$ and $x=1$ give $1$: $\\tfrac13+\\tfrac13$.'},
{t:'q', n:'6', text:'Variance. $\\operatorname{Var}[X]=3$. What is $\\operatorname{Var}[2X+7]$?', ans:'$2^{2}\\times3=12$. The shift does not change the spread.'},

{t:'h3', text:'Summary of results'},
{t:'table', cap:'Summary of Chapter 3: discrete random variables.', short:'Summary of Chapter 3.', head:['Question','Result','Anchor'], rows:[
 ['What is a random variable?','A function that gives each outcome $s$ of an experiment a real number $X(s)$. It is discrete when its range is a countable list.','YG 3.1'],
 ['What is the PMF of $X$?','$P_X(x)=P(X=x)$ for every real $x$. It is never negative and adds to $1$ over $S_X$.','YG 3.2'],
 ['How is $P(X\\in B)$ found from the PMF?','$\\sum_{x\\in B}P_X(x)$, the sum of the stems in $B$.','YG 3.2'],
 ['What are the geometric and Pascal PMFs?','Geometric $(p)$: $p(1-p)^{x-1}$ for $x\\ge1$. Pascal $(k,p)$: $\\binom{x-1}{k-1}p^{k}(1-p)^{x-k}$ for $x\\ge k$.','YG 3.3'],
 ['What is the Poisson PMF?','$\\alpha^{x}e^{-\\alpha}/x!$ for $x=0,1,\\dots$, with $\\alpha=\\lambda T$ for arrivals at rate $\\lambda$ over a time $T$.','YG 3.3'],
 ['What is the CDF, and how does it give interval probabilities?','$F_X(x)=P(X\\le x)$, a staircase continuous from the right. $P(a<X\\le b)=F_X(b)-F_X(a)$.','YG 3.4'],
 ['What is $E[X]$?','$\\sum_x xP_X(x)$, the balance point of the PMF and the long-run average of independent observations.','YG 3.5'],
 ['How is the PMF of $Y=g(X)$ found?','$P_Y(y)=\\sum_{x:\\,g(x)=y}P_X(x)$: add the probabilities of the values of $x$ that give $y$.','YG 3.6'],
 ['How is $E[g(X)]$ found?','$\\sum_x g(x)P_X(x)$. For a linear $g$, $E[aX+b]=aE[X]+b$. In general $E[g(X)]\\ne g(E[X])$.','YG 3.7'],
 ['What are the variance and its shortcut?','$\\operatorname{Var}[X]=E[(X-\\mu_X)^{2}]=E[X^{2}]-\\mu_X^{2}$, and $\\operatorname{Var}[aX+b]=a^{2}\\operatorname{Var}[X]$.','YG 3.8']
]},
{t:'box', kind:'ok', hd:'Method', html:'Say what $X$ is and list $S_X$ before any number. Check that the PMF adds to $1$ and that the variance is not negative. Chapter 4 treats random variables whose range is an interval.'},

{t:'h3', text:'Projects to try'},
{t:'p', text:'Three optional projects use the chapter on simulated experiments. Each gives an aim, what it practises, a few steps and what to look for.'},
project('The doubling strategy',
  'Simulate a player who doubles the stake after every loss, with a finite bankroll, and compare the average result with the starting money.',
  ['A PMF built from a stopping rule.','The expected value as a long-run average.','Why a large chance of a small gain can hide a small chance of a large loss.'],
  ['Start with $15$ units and a fair coin. Bet $1$, and double the bet after each loss. Stop at the first win or when the next bet cannot be paid.',
   'Write the PMF of the final money by hand and find its expected value.',
   'Simulate $10^{5}$ players with a fixed seed and compare the histogram and the average with the PMF and $E[X]$.',
   'Repeat with a coin that wins with probability $0.48$.'],
  'With a fair coin the average final money equals the starting $15$: most players gain $1$, a few lose everything. With $0.48$ the average falls below $15$.'),
project('Poisson from many small chances',
  'Compare binomial $(n,\\alpha/n)$ with Poisson $(\\alpha)$ as $n$ grows, by formula and by simulation.',
  ['The binomial and Poisson PMFs.','The limit behind the Poisson model.','How to measure the distance between two PMFs.'],
  ['Fix $\\alpha=2$ and compute both PMFs for $x=0,\\dots,10$ and $n=10,50,500$.',
   'Plot them together and print the largest difference $\\max_x|P_{\\text{bin}}(x)-P_{\\text{Poi}}(x)|$ for each $n$.',
   'Simulate $10^{5}$ binomial counts with $n=500$ and compare their frequencies with the Poisson PMF.',
   'Repeat with $\\alpha=8$.'],
  'The largest difference shrinks roughly in proportion to $1/n$. The simulated frequencies of the $n=500$ counts sit on the Poisson stems.'),
project('Stock levels by simulation',
  'Simulate a shop that stocks $s$ items each day against a random demand, and find the best $s$.',
  ['The expected value of a function of a random variable.','Why $g(E[X])$ is not $E[g(X)]$.','How a decision is made from expected values.'],
  ['Draw $10^{4}$ daily demands from Poisson $(5)$ with a fixed seed.',
   'For $s=0,\\dots,12$, average the profit $10\\min(X,s)-4s$ over the days.',
   'Compute the exact $E[g_s(X)]$ from the Poisson PMF and plot both against $s$.',
   'Compare the best $s$ with the $s$ that $g_s(E[X])$ would suggest.'],
  'The simulated and exact curves agree and peak at the same $s$. The value $g_s(E[X])$ overstates the profit for every $s$ above the demand mean.')

];
})();
