/* Course notes — Chapter 4.

   Chapter 4 carries the teaching slides of Module 4 in their order, one h3 to a
   slide, with the step each slide leaves out written back in. A worked example
   takes an h3 of its own. The laboratories and the code pages have no
   counterpart here. Every figure below is drawn from the same data as the
   slide figure it stands for, with the shared PFIG.pdf, PFIG.cdfc and
   PFIG.pmf; a figure played in frames is shown at the frames its caption
   names. Book Section 4.7 is not taught, so the summary takes the number 4.7. */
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

/* ---- the page and the shared shapes of the chapter ---------------------- */
/* a slide figure set narrower than the text, so its labels keep a readable size */
const narrow = (s, pct) => `<div style="max-width:${pct}%;margin:0 auto">${s}</div>`;
/* the canvas of a gallery figure, as on the slides */
const GX = o => Object.assign({w:520, h:270}, o);
/* a gallery's four figures as two rows of two, each with its caption */
const gallery = figs => [0,2].map(i=>({t:'figrow', n:2, items:figs.slice(i,i+2).map(([svg,cap])=>({svg, cap}))}));

/* ---- shared models of the chapter ---------------------------------------- */
/* F(x) = x^2/9 on [0, 3]: the CDF example of 4.2; its density 2x/9 in 4.3. */
const FQ = x => x < 0 ? 0 : x > 3 ? 1 : x*x/9;
const fQ = x => on(x, 0, 3) ? 2*x/9 : 0;
/* The ramp c(3 - x) on [0, 3] with c = 2/9: the worked example of 4.3 and 4.4. */
const fR = x => on(x, 0, 3) ? 2*(3-x)/9 : 0;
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
/* tick labels for a density of order 1/1000, which the default rounding merges */
const LAMPY = {ytickfmt:v=> v===0 ? '0' : v===0.0005 ? '0.0005' : '0.001'};

/* ---- opening figure ------------------------------------------------------ */
/* A lamp life as an exponential density with mean 1000 h; the window from
   900 h to 1100 h is shaded. */
const figOpen = () => pdf({f:fE(0.001), brk:[0], xr:[-100,3000], yr:[0,0.0011], xticks:[0,1000,2000,3000], yticks:[0,0.0005,0.001], axes:LAMPY,
  xlabel:'t\\ (\\text{hours})', ylabel:'f_T(t)', shade:[{a:900, b:1100, key:'h'}], extra:a=>{
    a.note(1250, 0.00055, 'P(900<T\\le1100)\\approx0.0737', {tex:true, color:C.h, fs:16}); }});

/* ---- 4.1 figures ---------------------------------------------------------- */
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
function figSectors(frame){
  const n = SECT[frame];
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
  g.push(TX(`n=${n}`, {xLeft:430, baseline:150, size:24, color:C.ink, figW:W}));
  g.push(TX(`P(\\text{sector})=\\tfrac1{${n}}`, {xLeft:430, baseline:202, size:22, color:C.h, figW:W}));
  g.push(TX(`P(X=x)\\le\\tfrac1{${n}}`, {xLeft:430, baseline:252, size:22, color:C.out, figW:W}));
  return SVG(W, H, g);
}
/* Ten minutes from 7:55 to 8:05 as a bar, with the windows of half width
   1 and 0.5 minutes around 8:00 nested inside. */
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

/* ---- 4.2 figures ---------------------------------------------------------- */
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

/* ---- 4.3 figures ---------------------------------------------------------- */
/* The CDF x^2/9 with its slope at x = 1.5, beside its density 2x/9. */
function figSlope(){
  const top = figCdfQ({w:300, h:300, marks:[{x:1.5, key:'h'}], extra:a=>{
    a.poly([[0.5,0.25-1/3],[2.5,0.25+1/3]], {color:C.h, dash:'6 4', width:1.6}); }});
  const bot = pdf({w:300, h:300, f:fQ, brk:[0,3], xr:[-1,4], yr:[0,0.8], xticks:[0,1,1.5,2,3], yticks:[0,1/3,2/3],
    axes:{ytickfmt:v=> v===0 ? '0' : Math.abs(v-1/3)<1e-9 ? '1/3' : '2/3'}, shade:[{a:1.5, b:1.6, key:'h'}]});
  return pair(top, bot);
}
/* The three areas for f = 2x/9: P(1 < X <= 2), F(2), F(1), one panel each. */
function figAreas(frame){
  const sh = [[{a:1, b:2, key:'out'}], [{a:0, b:2, key:'h'}], [{a:0, b:1, key:'mid'}]][frame];
  return pdf({w:340, h:300, f:fQ, brk:[0,3], xr:[-0.5,3.5], yr:[0,0.8], xticks:[0,1,2,3], yticks:[0,1/3,2/3],
    axes:{ytickfmt:v=> v===0 ? '0' : Math.abs(v-1/3)<1e-9 ? '1/3' : '2/3'}, shade:sh});
}
const figRamp = o => pdf(Object.assign({f:fR, brk:[0,3], xr:[-1,4], yr:[0,0.85], xticks:[0,1,2,3], yticks:[0,2/9,4/9,2/3],
  axes:{ytickfmt:v=> v===0 ? '0' : Math.abs(v-2/9)<1e-9 ? '2/9' : Math.abs(v-4/9)<1e-9 ? '4/9' : '2/3'}}, o||{}));
const figMaxPdf = () => pdf({f:fM, brk:[0,1], xr:[-0.3,1.3], yr:[0,2.4], xticks:[0,0.5,1], yticks:[0,1,2],
  xlabel:'y', ylabel:'f_Y(y)', shade:[{a:0.5, b:1, key:'out'}], extra:a=>{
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

/* ---- 4.4 figures ---------------------------------------------------------- */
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

/* ---- 4.5 figures ---------------------------------------------------------- */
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

/* ---- 4.6 figures ---------------------------------------------------------- */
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
const figPhi = frame => {
  const z = 1.25, sh = frame===0 ? [{a:-4, b:z, key:'in'}] : [{a:-4, b:-z, key:'h'}, {a:z, b:4, key:'out'}];
  return pdf({f:gauss(0,1), xr:[-4,4], yr:[0,0.48], xticks:[-1.25,0,1.25], yticks:[0,0.2,0.4], xlabel:'z', ylabel:'f_Z(z)', shade:sh,
    extra:a=>{ if(frame===0) a.note(-2.7, 0.3, '\\Phi(1.25)\\approx0.8944', {tex:true, anchor:'middle', color:C.ink, fs:15});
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

/* ---- galleries, the same figures and captions as the slides ------------- */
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
  [()=>cdfc(GX({F:FM, brk:[0,1], xr:[-0.2,1.2], xticks:[0,0.5,0.8,1], xlabel:'y', ylabel:'F_Y(y)', marks:[{x:0.8, key:'out'}]})),
   'The larger of two spins of a dart: $F_Y(y)=y^{2}$, so $P(Y\\le0.8)=0.64$.'],
  [()=>cdfc(GX({F:r=> r<0 ? 0 : r>20 ? 1 : r*r/400, brk:[0,20], xr:[-2,24], xticks:[0,10,20], xlabel:'r\\ (\\text{cm})', ylabel:'F_R(r)', marks:[{x:10, key:'out'}]})),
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
  [()=>pdf(GX({f:fE(0.001), brk:[0], xr:[-100,4000], yr:[0,0.0012], xticks:[0,1000,2000,3000], yticks:[0,0.0005,0.001], axes:LAMPY, xlabel:'t\\ (\\text{h})', ylabel:'f_T(t)', key:'h'})),
   'A lamp life with density $0.001e^{-0.001t}$ per hour. The density is never above $0.001$, yet the area is $1$.']
];
const g44 = [
  [()=>pdf(GX({f:r=> on(r,0,20) ? r/200 : 0, brk:[0,20], xr:[-2,24], yr:[0,0.13], xticks:[0,10,13.33,20], yticks:[0,0.05,0.1], xlabel:'r\\ (\\text{cm})', ylabel:'f_R(r)',
     extra:a=>{ a.vline(40/3, {color:C.out, dash:'6 4', width:1.6}); }})),
   'The dart distance balances at $E[R]=\\int_0^{20}r^{2}/200\\,dr=40/3\\approx13.33$ cm.'],
  [()=>pdf(GX({f:tri, brk:[20,30,40], xr:[15,45], yr:[0,0.13], xticks:[20,30,40], yticks:[0,0.05,0.1], xlabel:'t\\ (\\text{min})', ylabel:'f_T(t)',
     extra:a=>{ a.vline(30, {color:C.out, dash:'6 4', width:1.6}); }})),
   'A symmetric commute density balances at its centre: $E[T]=30$ min.'],
  [()=>pdf(GX({f:fE(0.001), brk:[0], xr:[-100,4000], yr:[0,0.0012], xticks:[0,1000,2000,3000], yticks:[0,0.0005,0.001], axes:LAMPY, xlabel:'t\\ (\\text{h})', ylabel:'f_T(t)', key:'h',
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
  [()=>pdf(GX({f:fE(0.001), brk:[0], xr:[-100,4000], yr:[0,0.0012], xticks:[0,1000,2000,3000], yticks:[0,0.0005,0.001], axes:LAMPY, xlabel:'t\\ (\\text{h})', ylabel:'f_T(t)', shade:[{a:2000, b:4000}]})),
   'A lamp life, exponential with mean $1000$ h: it outlasts $2000$ h with probability $e^{-2}\\approx0.1353$.']
];
const g46 = [
  [()=>pdf(GX({f:gauss(0,2), xr:[-8,8], yr:[0,0.24], xticks:[-4,0,4], yticks:[0,0.1,0.2], xlabel:'n\\ (\\text{mV})', ylabel:'f_N(n)', shade:[{a:-8, b:-4, key:'err'}, {a:4, b:8, key:'err'}]})),
   'Thermal noise, Gaussian with mean $0$ and $\\sigma=2$ mV: $P(|N|>4)=2Q(2)\\approx0.0455$, with $Q(z)=P(Z>z)$.'],
  [()=>pdf(GX({f:gauss(1000,10), xr:[960,1040], yr:[0,0.048], xticks:[980,1000,1020], yticks:[0,0.02,0.04], xlabel:'r\\ (\\Omega)', ylabel:'f_R(r)', shade:[{a:980, b:1020}]})),
   'Resistors of $1000\\,\\Omega$ with $\\sigma=10\\,\\Omega$: within $\\pm20\\,\\Omega$ with probability $2\\Phi(2)-1\\approx0.9545$.'],
  [()=>pdf(GX({f:gauss(65,10), xr:[25,105], yr:[0,0.048], xticks:[45,65,80,95], yticks:[0,0.02,0.04], xlabel:'\\text{score}', ylabel:'f_X(x)', key:'mid', shade:[{a:80, b:105, key:'h'}]})),
   'Test scores, Gaussian with mean $65$ and $\\sigma=10$: a score above $80$ has probability $Q(1.5)\\approx0.0668$, with $Q(z)=P(Z>z)$.'],
  [()=>pdf(GX({f:gauss(0,0.3), xr:[-1.2,1.2], yr:[0,1.6], xticks:[-0.6,0,0.6], yticks:[0,0.5,1,1.5], xlabel:'e\\ (^{\\circ}\\text{C})', ylabel:'f_E(e)', key:'h'})),
   'A sensor offset, Gaussian with $\\sigma=0.3\\,{}^{\\circ}$C. The peak density $1/(0.3\\sqrt{2\\pi})\\approx1.330$ exceeds $1$.']
];

/* ---- 4.7 summary ---------------------------------------------------------- */
/* The chapter as a chain of tools, top to bottom. */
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

/* A project card: aim, what it practises, the steps and what to look for. */
const project = (hd, aim, learn, steps, look) => ({t:'box', kind:'def', hd,
  html: aim + '<br><b>Practises:</b> ' + learn.join(' ') + '<ol>' + steps.map(s=>`<li>${s}</li>`).join('') + '</ol><b>Look for:</b> ' + look});

window.C4 = [

/* ================= CHAPTER 4 ================= */
{t:'h1', num:'CHAPTER 4', text:'Continuous random variables'},
{t:'p', lead:true, text:'A lamp can fail after any number of hours. What is the chance that it fails at exactly $1000$ hours? What is the chance that it fails between $900$ and $1100$ hours?'},
{t:'p', text:'The life $T$ of the lamp can be any positive number. A list of values with their probabilities cannot describe it, as Chapter 3 did for a count. This chapter describes such numbers by a density instead.'},
{t:'fig', svg:()=>narrow(figOpen(),62), cap:'A lamp life $T$ in hours, modelled by the exponential density of Section 4.5 with mean $1000$ h. The amber area is $P(900<T\\le1100)\\approx0.0737$.', short:'The life of a lamp.'},
{t:'p', text:'The chance of a failure at exactly $1000$ hours is $0$. The chance of a failure in the window is the amber area, about $0.0737$. Section 4.1 explains the zero, and Section 4.3 the area.'},
{t:'p', text:'Two results carry through the chapter. Probability is an area under a density, $P(a<X\\le b)=\\int_a^b f_X(x)\\,dx$. The expected value and the variance are integrals, $E[X]=\\int x f_X(x)\\,dx$ and $\\operatorname{Var}[X]=E[X^{2}]-(E[X])^{2}$.'},

/* ---------------------------------------------------------------- 4.1 */
{t:'h2', num:'4.1', text:'Continuous sample space'},

{t:'h3', text:'Values that fill an interval'},
{t:'p', text:'A count, such as the number of tests a part passes, takes values that can be listed. Many quantities are measured rather than counted: a waiting time, a voltage, an angle.'},
{t:'p', text:'Such a quantity can take every value in an interval of real numbers. A waiting time $T$ can be any number from $0$ up. A voltage $V$ can be any real number. A phase angle $\\Theta$ can be any angle in $[0,2\\pi)$.'},
{t:'fig', svg:()=>narrow(figIntervals(),66), cap:'Three ranges that fill intervals. A waiting time is any number from $0$ up, a voltage any real number, a phase any angle in $[0,2\\pi)$.', short:'Three ranges that fill intervals.'},
{t:'box', kind:'def', hd:'No list of values', html:'The values in an interval cannot be listed one by one. So a PMF, which gives a probability to each value, no longer describes the variable.'},
{t:'p', text:'Section 4.2 gives the definition of a continuous random variable. It uses the CDF, which Chapter 3 defined for every random variable.'},
{t:'p', text:'For example, a sensor records the temperature of a room to any precision. Every temperature between two limits is possible, so its range is an interval, not a list.'},
{t:'box', kind:'err', hd:'Common error', html:'Call a measured quantity discrete because a meter shows it to two decimals. The display rounds the value. The quantity itself can take any value in an interval.'},

{t:'h3', text:'A single value has probability zero'},
{t:'p', text:'A dart is thrown at a round board, and no direction is preferred. Let $X$ be the angle at which it lands. What is the chance that $X$ equals one given angle $x$?'},
{t:'p', text:'Cut the board into $n$ equal sectors. No direction is preferred, so the sectors are equally likely. Together they have probability $1$.'},
{t:'eqbox', cap:'One sector', tex:'P(\\text{the dart lands in a given sector})=\\frac1n'},
{t:'p', text:'The angle $x$ lies in one of the sectors. The event $X=x$ lies inside the event that the dart lands in that sector. An event inside another has a probability no larger.'},
{t:'eq', tex:'P(X=x)\\le P(\\text{the sector that holds } x)=\\frac1n'},
{t:'p', text:'This holds for every $n$, and a probability is never negative. Letting $n$ grow, the upper bound $1/n$ tends to $0$.'},
{t:'eq', tex:'0\\le P(X=x)\\le\\frac1n\\ \\text{ for every } n\\quad\\Longrightarrow\\quad P(X=x)=0'},
{t:'figrow', n:2, items:[
 {svg:()=>figSectors(0), cap:'Frame 1: the board cut into $4$ sectors. The amber sector holds the dart and has probability $1/4$.', short:'A board cut into 4 sectors.'},
 {svg:()=>figSectors(3), cap:'Frame 4: the board cut into $32$ sectors. The sector that holds the dart now has probability $1/32$.', short:'A board cut into 32 sectors.'}
]},
{t:'box', kind:'warn', hd:'Intervals keep their probability', html:'Half the board has probability $1/2$ for every $n$. Only the single angle loses its probability as the sectors shrink.'},
{t:'p', text:'For example, with $50$ equal sectors the sector that holds the dart has probability $1/50$. So $P(X=x)\\le1/50=0.02$.'},
{t:'box', kind:'err', hd:'Common error', html:'Read probability zero as impossible. The dart does land at some angle. Each single angle has probability $0$, yet one of them occurs.'},

{t:'h3', text:'A shrinking time window'},
{t:'p', text:'This example computes the probability of shorter and shorter windows around one time.'},
{t:'fig', svg:()=>narrow(figWindow(),66), cap:'A bus comes at some moment between 7:55 and 8:05, no moment preferred. The windows of half width $1$ and $0.5$ minutes around 8:00 are shaded.', short:'Windows around 8:00.'},
{t:'ex', hd:'Example 4.1 — a shrinking time window', rows:[
 ['Given','A bus arrives at a time spread evenly over the ten minutes from 7:55 to 8:05. Let $T$ be the arrival time in minutes from 8:00, so $-5\\le T\\le5$.'],
 ['Find','The chance that the bus arrives within $\\pm1$, $\\pm0.5$ and $\\pm0.01$ min of 8:00, and exactly at 8:00.'],
 ['Method','No moment is preferred. So the probability of a window is its length over the length $10$ of the whole range. Then let the window shrink.'],
 ['Solution','The window $|T|\\le h$ has length $2h$. $$P(|T|\\le{h})=\\frac{2h}{10}$$ Put in the three half widths. $$\\begin{aligned}P(|T|\\le1)&=\\tfrac{2}{10}=0.2\\\\P(|T|\\le0.5)&=\\tfrac{1}{10}=0.1\\\\P(|T|\\le0.01)&=\\tfrac{0.02}{10}=0.002\\end{aligned}$$ The event $T=0$ lies inside every window. So $P(T=0)\\le2h/10$ for every $h>0$, and $P(T=0)=0$.'],
 ['Check','Each window lies inside the one before it, and the probabilities fall in the same order. The whole range, $h=5$, gives $10/10=1$.']
]},
{t:'box', kind:'err', hd:'Common error', html:'Give $P(T=0)$ a small positive value, such as $0.002$. That number belongs to a window of width $0.02$ min. A single instant has probability $0$.'},

{t:'h3', text:'Continuous quantities around us'},
{t:'box', kind:'def', hd:'Measured, not counted', html:'Each example measures a quantity on a scale with units. Any value in its range is possible.'},
...gallery(g41),
{t:'box', kind:'warn', hd:'Intervals carry the probability', html:'Each single value has probability $0$. Only intervals, such as a rainfall between $5$ and $10$ mm, have positive probability.'},

/* ---------------------------------------------------------------- 4.2 */
{t:'h2', num:'4.2', text:'Cumulative distribution function'},

{t:'h3', text:'The CDF of a continuous random variable'},
{t:'p', text:'A PMF cannot describe a variable whose single values all have probability $0$. The CDF can, because it asks about intervals.'},
{t:'eqbox', cap:'CDF', tex:'F_X(x)=P(X\\le x)\\quad\\text{for every real } x'},
{t:'p', text:'Chapter 3 defined the CDF for every random variable. A discrete CDF is a staircase. The height of each jump is the probability of the value where it occurs.'},
{t:'box', kind:'def', hd:'Continuous random variable', html:'$X$ is a <b>continuous random variable</b> when its CDF $F_X$ is a continuous function, with no jumps.'},
{t:'p', text:'Take the dart again, and measure its angle $X$ as a fraction of a full turn, so $0\\le X<1$. No direction is preferred, so an arc of length $x$ has probability $x$.'},
{t:'eq', tex:'F_X(x)=P(X\\le x)=\\begin{cases}0, & x<0\\\\ x, & 0\\le x\\le1\\\\ 1, & x>1\\end{cases}'},
{t:'fig', svg:()=>narrow(figCdfDart({marks:[{x:0.4, key:'h'}]}),62), cap:'The CDF of the dart angle $X$, a fraction of a full turn. It rises in a straight line from $0$ to $1$ with no jump. The amber point is $F_X(0.4)=0.4$.', short:'The CDF of the dart angle.'},
{t:'box', kind:'warn', hd:'No jumps, no single values', html:'A jump of $F_X$ at $x$ has height $P(X=x)$, as in Chapter 3. A continuous $F_X$ has no jumps, so $P(X=x)=0$ for every $x$.'},
{t:'p', text:'For example, $P(X\\le0.65)=F_X(0.65)=0.65$. The dart stops within the first $0.65$ of a turn with probability $0.65$.'},
{t:'box', kind:'err', hd:'Common error', html:'Read $F_X(0.4)=0.4$ as $P(X=0.4)$. The CDF adds up all the probability at or below $0.4$. The single value $0.4$ has probability $0$.'},

{t:'h3', text:'Properties of the CDF'},
{t:'p', text:'Every CDF has the properties of Chapter 3. Each follows from $F_X(x)=P(X\\le x)$.'},
{t:'eqbox', cap:'For any random variable', tex:'\\begin{aligned}&F_X(-\\infty)=0,\\qquad F_X(\\infty)=1\\\\&F_X(x_1)\\le F_X(x_2)\\ \\text{ for } x_1<x_2\\\\&P(x_1<X\\le x_2)=F_X(x_2)-F_X(x_1)\\end{aligned}'},
{t:'p', text:'The interval rule comes from splitting one event into two mutually exclusive events, as in Chapter 3.'},
{t:'eq', tex:'\\{X\\le x_2\\}=\\{X\\le x_1\\}\\cup\\{x_1<X\\le x_2\\}'},
{t:'p', text:'Axiom 3 adds their probabilities. Then subtract $F_X(x_1)$ from both sides.'},
{t:'eq', tex:'F_X(x_2)=F_X(x_1)+P(x_1<X\\le x_2)'},
{t:'p', text:'For a continuous $X$ the endpoints do not matter. Keeping the left end adds the event $X=x_1$, which has probability $0$.'},
{t:'eq', tex:'P(x_1\\le X\\le x_2)=P(X=x_1)+P(x_1<X\\le x_2)=0+F_X(x_2)-F_X(x_1)'},
{t:'p', text:'The same step at the right end gives the other two forms. So the intervals $(x_1,x_2)$, $[x_1,x_2]$, $[x_1,x_2)$ and $(x_1,x_2]$ all have probability $F_X(x_2)-F_X(x_1)$.'},
{t:'fig', svg:()=>narrow(figCdfDart({marks:[{x:0.2, key:'h'},{x:0.7, key:'out'}]}),62), cap:'The rise of the dart CDF from $x=0.2$ to $x=0.7$ is $P(0.2<X\\le0.7)=0.7-0.2=0.5$.', short:'An interval read from the dart CDF.'},
{t:'p', text:'For example, $P(0.2\\le X<0.7)$ keeps the left end and drops the right end. Neither end carries probability, so it is again $0.7-0.2=0.5$.'},
{t:'box', kind:'err', hd:'Common error', html:'Drop an endpoint for a discrete $X$. There $P(x_1\\le X\\le x_2)$ exceeds $P(x_1<X\\le x_2)$ by $P_X(x_1)$. Only a continuous $X$ lets the endpoints go.'},

{t:'h3', text:'The larger of two spins'},
{t:'p', text:'This example finds a CDF from the event it describes. The probability is an area in the unit square.'},
{t:'fig', svg:()=>narrow(figMaxSquare(),58), cap:'Two independent spins of the dart, each a fraction of a turn. Both are at most $y$ in the square $[0,y]^{2}$, of area $y^{2}$. Amber: $y=1/2$. Green: $y=3/4$.', short:'The larger of two spins.'},
{t:'ex', hd:'Example 4.2 — the larger of two spins', rows:[
 ['Given','The dart is spun twice, independently. Each spin, $X_1$ and $X_2$, is a fraction of a turn with CDF $x$ on $[0,1]$. $Y$ is the larger of the two.'],
 ['Find','The CDF $F_Y(y)$, $P(Y\\le1/2)$ and $P(1/2<Y\\le3/4)$.'],
 ['Method','The larger value is at most $y$ exactly when both values are at most $y$. The spins are independent, so that probability is a product.'],
 ['Solution','For $0\\le y\\le1$, write the event and use independence. $$\\begin{aligned}F_Y(y)&=P(X_1\\le{y},\\,X_2\\le{y})\\\\&=P(X_1\\le{y})\\,P(X_2\\le{y})\\\\&=y\\cdot{y}=y^{2}\\end{aligned}$$ Below $0$ the event is empty, and above $1$ it is certain. $$F_Y(y)=\\begin{cases}0,&y<0\\\\y^{2},&0\\le{y}\\le1\\\\1,&y>1\\end{cases}$$ Read the first probability from the CDF. $$P(Y\\le\\tfrac12)=F_Y(\\tfrac12)=\\tfrac14$$ The interval rule gives the second. $$P(\\tfrac12<Y\\le\\tfrac34)=F_Y(\\tfrac34)-F_Y(\\tfrac12)=\\tfrac9{16}-\\tfrac4{16}=\\tfrac5{16}$$'],
 ['Check','In the square, the amber square $[0,1/2]^{2}$ has area $1/4$. The green band between the two squares has area $9/16-4/16=5/16$. $F_Y$ rises from $0$ to $1$ with no jump.']
]},
{t:'box', kind:'err', hd:'Common error', html:'Give $P(Y\\le\\tfrac12)=\\tfrac12$, the value for one spin. The larger of two spins is at most $\\tfrac12$ only when both spins are.'},

{t:'h3', text:'A CDF by cases'},
{t:'p', text:'This example reads probabilities and the median from a CDF given by cases.'},
{t:'box', kind:'def', hd:'Quantile and median', html:'The <b>$q$-quantile</b> of $X$ is a value $a$ with $F_X(a)=q$. The <b>median</b> is the $1/2$-quantile. Half the probability lies at or below it.'},
{t:'fig', svg:()=>narrow(figCdfQ({marks:[{x:1, key:'h'},{x:3/Math.SQRT2, key:'out'}]}),62), cap:'$F_X(x)=x^{2}/9$ on $[0,3]$, $0$ below and $1$ above. Amber: $F_X(1)=1/9$. Green: the median, where $F_X$ reaches $1/2$.', short:'A CDF given by cases.'},
{t:'ex', hd:'Example 4.3 — a CDF by cases', rows:[
 ['Given','$F_X(x)=0$ for $x<0$, $F_X(x)=x^{2}/9$ for $0\\le x\\le3$, and $F_X(x)=1$ for $x>3$.'],
 ['Find','$P(X\\le1)$, $P(-1<X\\le2)$, $P(X>2.5)$ and the median.'],
 ['Method','Each probability is one CDF value or a difference of two. A value of $x$ outside $[0,3]$ uses the piece of the CDF that holds there. The median solves $F_X(a)=1/2$.'],
 ['Solution','The first is one value of the CDF. $$P(X\\le1)=F_X(1)=\\tfrac19$$ The left end $-1$ lies below the support, where $F_X=0$. $$P(-1<X\\le2)=F_X(2)-F_X(-1)=\\tfrac49-0=\\tfrac49$$ The event $X>2.5$ is the complement of $X\\le2.5$. $$P(X>2.5)=1-F_X(2.5)=1-\\tfrac{6.25}{9}=\\tfrac{2.75}{9}=\\tfrac{11}{36}\\approx0.3056$$ The median $a$ lies in $[0,3]$, where $F_X(a)=a^{2}/9$. $$\\begin{aligned}\\tfrac{a^{2}}{9}&=\\tfrac12\\\\a^{2}&=4.5\\\\a&=\\tfrac{3}{\\sqrt2}\\approx2.121\\end{aligned}$$ The root $-3/\\sqrt2$ lies outside $[0,3]$, so it is not the median.'],
 ['Check','Each answer lies between $0$ and $1$, and $F_X(3/\\sqrt2)=4.5/9=1/2$. The median lies above the midpoint $1.5$, because the CDF rises slowly at first.']
]},
{t:'box', kind:'err', hd:'Common error', html:'Use $F_X(-1)=(-1)^{2}/9=1/9$, which gives $P(-1<X\\le2)=1/3$. The formula $x^{2}/9$ holds only on $[0,3]$. Below $0$ the CDF is $0$.'},

{t:'h3', text:'CDFs around us'},
{t:'box', kind:'def', hd:'Read the height', html:'The height of each curve at $x$ is $P(X\\le x)$. A rise between two points is the probability of the interval between them.'},
...gallery(g42),
{t:'box', kind:'warn', hd:'No jumps', html:'Each curve is continuous. So each single value has probability $0$, and endpoints do not matter.'},

/* ---------------------------------------------------------------- 4.3 */
{t:'h2', num:'4.3', text:'Probability density function'},

{t:'h3', text:'The probability density function'},
{t:'p', text:'The CDF answers every question about intervals. Its slope shows where the probability is concentrated. A steep CDF gains probability fast, and a flat one gains none.'},
{t:'eqbox', cap:'PDF', tex:'f_X(x)=\\frac{dF_X(x)}{dx}'},
{t:'box', kind:'def', hd:'Probability density function', html:'The <b>probability density function</b> (PDF) of a continuous $X$ is the slope of its CDF. It is probability per unit length of $x$.'},
{t:'p', text:'For a short width $\\Delta$, the interval rule and the slope give the meaning of the density.'},
{t:'eq', tex:'P(x<X\\le x+\\Delta)=F_X(x+\\Delta)-F_X(x)\\approx\\frac{dF_X(x)}{dx}\\,\\Delta=f_X(x)\\,\\Delta'},
{t:'p', text:'Take $F_X(x)=x^{2}/9$ on $[0,3]$ from Example 4.3. Differentiate it piece by piece. The flat pieces outside $[0,3]$ have slope $0$.'},
{t:'eq', tex:'f_X(x)=\\frac{d}{dx}\\,\\frac{x^{2}}{9}=\\frac{2x}{9},\\quad 0<x<3,\\qquad f_X(x)=0\\ \\text{ for } x<0 \\text{ or } x>3'},
{t:'p', text:'At $x=0$ and $x=3$ the CDF has a corner and no derivative. The value given to the density at a single point does not change any area, so any value there will do.'},
{t:'fig', svg:()=>narrow(figSlope(),82), cap:'Left: $F_X(x)=x^{2}/9$ with its slope $1/3$ at $x=1.5$, dashed. Right: the density $f_X(x)=2x/9$. The amber strip from $1.5$ to $1.6$ has area close to $f_X(1.5)\\times0.1$.', short:'A CDF and its slope.'},
{t:'p', text:'At $x=1.5$ the density is $f_X(1.5)=3/9=1/3$. So the strip from $1.5$ to $1.6$ has probability about $\\tfrac13\\times0.1\\approx0.03333$.'},
{t:'eq', tex:'P(1.5<X\\le1.6)=F_X(1.6)-F_X(1.5)=\\frac{2.56-2.25}{9}\\approx0.03444'},
{t:'box', kind:'warn', hd:'A density can exceed 1', html:'A density is not a probability. A uniform $X$ on $[0,0.5]$ has density $2$, because its area must be $1$ over a width of $0.5$.'},
{t:'p', text:'For example, that uniform $X$ gives $P(X\\le0.1)=2\\times0.1=0.2$. Density times width is exact here, because the density is flat.'},
{t:'box', kind:'err', hd:'Common error', html:'Read $f_X(x)$ as $P(X=x)$. Every single value has probability $0$. The density must be multiplied by a width to give a probability.'},

{t:'h3', text:'Properties of the PDF'},
{t:'p', text:'Four properties follow from the definition $f_X=dF_X/dx$ and the properties of the CDF.'},
{t:'eqbox', cap:'Properties', tex:'\\begin{aligned}&f_X(x)\\ge0\\\\&F_X(x)=\\int_{-\\infty}^{x}f_X(u)\\,du\\\\&\\int_{-\\infty}^{\\infty}f_X(x)\\,dx=1\\\\&P(x_1<X\\le x_2)=\\int_{x_1}^{x_2}f_X(x)\\,dx\\end{aligned}'},
{t:'p', text:'The CDF never decreases, so its slope is never negative. That is the first property.'},
{t:'p', text:'Integrating a slope gives back the function, up to its starting value. The CDF starts at $F_X(-\\infty)=0$, which gives the second property.'},
{t:'p', text:'Let $x\\to\\infty$ in the second property. Since $F_X(\\infty)=1$, the total area under the density is $1$.'},
{t:'p', text:'The fourth property is the interval rule written with the second. The area left of $x_2$ minus the area left of $x_1$ is the area between them.'},
{t:'eq', tex:'P(x_1<X\\le x_2)=\\int_{-\\infty}^{x_2}f_X(u)\\,du-\\int_{-\\infty}^{x_1}f_X(u)\\,du=\\int_{x_1}^{x_2}f_X(x)\\,dx'},
{t:'figrow', n:3, items:[
 {svg:()=>figAreas(0), cap:'Frame 1: the green area is $P(1<X\\le2)$.', short:'The area from 1 to 2.'},
 {svg:()=>figAreas(1), cap:'Frame 2: the amber area is $F_X(2)$.', short:'The area left of 2.'},
 {svg:()=>figAreas(2), cap:'Frame 3: the violet area is $F_X(1)$.', short:'The area left of 1.'}
]},
{t:'p', text:'For example, take $f_X(x)=2x/9$ on $[0,3]$. Integrate it from $1$ to $2$.'},
{t:'eq', tex:'P(1<X\\le2)=\\int_1^2\\frac{2x}{9}\\,dx=\\left[\\frac{x^{2}}{9}\\right]_1^2=\\frac{4-1}{9}=\\frac13'},
{t:'box', kind:'warn', hd:'Area, not height', html:'A probability is always an area under $f_X$, never a value of $f_X$ read off the curve.'},
{t:'box', kind:'err', hd:'Common error', html:'Give $P(1<X\\le2)$ as the height $f_X(2)=4/9$. A height is a density. The probability is the area under the curve from $1$ to $2$.'},

{t:'h3', text:'A PDF up to a constant'},
{t:'p', text:'This example finds the constant that makes a function a density, then a probability and the CDF.'},
{t:'fig', svg:()=>narrow(figRamp({shade:[{a:0, b:1, key:'out'}]}),62), cap:'$f_X(x)=\\tfrac29(3-x)$ on $[0,3]$. The green area is $P(X\\le1)$.', short:'A ramp density.'},
{t:'ex', hd:'Example 4.4 — a PDF up to a constant', rows:[
 ['Given','$X$ has PDF $f_X(x)=c(3-x)$ for $0\\le x\\le3$ and $f_X(x)=0$ otherwise.'],
 ['Find','$c$, $P(X\\le1)$ and the CDF $F_X(x)$ for every real $x$.'],
 ['Method','The total area under a PDF is $1$, and that one equation fixes $c$. Integrate the PDF from $0$ to $x$ for the CDF. Then read $P(X\\le1)=F_X(1)$.'],
 ['Solution','Set the total area to $1$. $$\\begin{aligned}\\int_0^3c(3-x)\\,dx&=c\\left[3x-\\tfrac{x^{2}}{2}\\right]_0^3\\\\&=c\\left(9-\\tfrac92\\right)=\\tfrac{9c}{2}=1\\end{aligned}$$ So $c=2/9$. For $0\\le x\\le3$, integrate from $0$ to $x$. $$\\begin{aligned}F_X(x)&=\\int_0^x\\tfrac29(3-u)\\,du\\\\&=\\tfrac29\\left[3u-\\tfrac{u^{2}}{2}\\right]_0^x\\\\&=\\tfrac29\\left(3x-\\tfrac{x^{2}}{2}\\right)=\\tfrac{6x-x^{2}}{9}\\end{aligned}$$ Below $0$ no area has built up, and above $3$ all of it has. $$F_X(x)=\\begin{cases}0,&x<0\\\\\\tfrac{6x-x^{2}}{9},&0\\le{x}\\le3\\\\1,&x>3\\end{cases}$$ Then $P(X\\le1)=F_X(1)=(6-1)/9=5/9$.'],
 ['Check','The pieces of the CDF meet with no jump: $F_X(0)=0$ and $F_X(3)=(18-9)/9=1$. The derivative gives back the PDF: $\\tfrac{d}{dx}\\tfrac{6x-x^{2}}{9}=\\tfrac{6-2x}{9}=\\tfrac29(3-x)$.']
]},
{t:'box', kind:'err', hd:'Common error', html:'Choose $c=1/3$ so that the peak $f_X(0)=3c$ equals $1$. The condition is on the area, $9c/2=1$, not on the height.'},

{t:'h3', text:'The density of the larger spin'},
{t:'p', text:'This example differentiates a CDF to get a PDF, then finds one probability two ways.'},
{t:'fig', svg:()=>narrow(figMaxPdf(),62), cap:'The density $f_Y(y)=2y$ of the larger of two spins, with the area $P(Y>1/2)$ in green. The dashed line is the density $1$ of a single spin.', short:'The density of the larger spin.'},
{t:'ex', hd:'Example 4.5 — the density of the larger spin', rows:[
 ['Given','$Y$ is the larger of two independent spins, with $F_Y(y)=y^{2}$ on $[0,1]$ from Example 4.2.'],
 ['Find','The PDF $f_Y(y)$, and $P(Y>1/2)$ from the PDF and from the CDF.'],
 ['Method','Differentiate the CDF on each piece. Then integrate the PDF over $(1/2,1]$, and compare with $1-F_Y(1/2)$.'],
 ['Solution','On $[0,1]$ the CDF is $y^{2}$. Outside it the CDF is constant, so its slope is $0$. $$f_Y(y)=\\tfrac{d}{dy}y^{2}=2y,\\quad0<y<1$$ At $y=1$ the CDF has a corner, and the density value at one point changes no area. Integrate from $1/2$ to $1$. $$P(Y>\\tfrac12)=\\int_{1/2}^{1}2y\\,dy=\\left[y^{2}\\right]_{1/2}^{1}=1-\\tfrac14=\\tfrac34$$ The CDF gives the same number. $$P(Y>\\tfrac12)=1-F_Y(\\tfrac12)=1-\\tfrac14=\\tfrac34$$'],
 ['Check','The density has area $\\int_0^1 2y\\,dy=1$. One spin gives $P(X>1/2)=1/2$. The larger of two spins tends to be large, so $3/4>1/2$.']
]},
{t:'box', kind:'err', hd:'Common error', html:'Read $f_Y(1)=2$ as a probability above $1$. It is a density. Every probability from it is an area, and the total area is $1$.'},

{t:'h3', text:'Endpoints: continuous against discrete'},
{t:'p', text:'For a continuous $X$, an endpoint has probability $0$. For a discrete $X$, an endpoint can carry a mass. This section puts the two cases side by side.'},
{t:'eqbox', cap:'Four events', tex:'\\{\\tfrac14<X<\\tfrac34\\},\\quad\\{\\tfrac14\\le X\\le\\tfrac34\\},\\quad\\{\\tfrac14\\le X<\\tfrac34\\},\\quad\\{\\tfrac14<X\\le\\tfrac34\\}'},
{t:'fig', svg:()=>narrow(figEnds(),76), cap:'Left: a uniform density on $[0,1]$, the area from $1/4$ to $3/4$ in green. Right: a PMF with masses $0.2$, $0.5$, $0.3$ at $1/4$, $1/2$, $3/4$.', short:'Endpoints for a density and for a PMF.'},
{t:'p', text:'For $X$ uniform on $[0,1]$ the density is $1$ there. Each of the four events has the same area.'},
{t:'eq', tex:'P(\\tfrac14<X\\le\\tfrac34)=\\int_{1/4}^{3/4}1\\,dx=\\tfrac34-\\tfrac14=\\tfrac12'},
{t:'p', text:'For the PMF, add the masses each event holds. The open interval holds only the mass at $1/2$.'},
{t:'eq', tex:'\\begin{aligned}P(\\tfrac14<X<\\tfrac34)&=0.5\\\\P(\\tfrac14\\le X\\le\\tfrac34)&=0.2+0.5+0.3=1\\\\P(\\tfrac14\\le X<\\tfrac34)&=0.2+0.5=0.7\\\\P(\\tfrac14<X\\le\\tfrac34)&=0.5+0.3=0.8\\end{aligned}'},
{t:'box', kind:'warn', hd:'Unequal end masses', html:'The end masses $0.2$ and $0.3$ differ. So the two half-open intervals differ too, $0.7$ against $0.8$.'},
{t:'box', kind:'err', hd:'Common error', html:'Use $F_X(3/4)-F_X(1/4)=0.8$ for every interval of a discrete $X$. That value belongs to $(\\tfrac14,\\tfrac34]$ only. The other three intervals add or remove an end mass.'},

{t:'h3', text:'Densities around us'},
{t:'box', kind:'def', hd:'Area is probability', html:'Each shaded area is a probability. Each density has total area $1$, whatever its height.'},
...gallery(g43),
{t:'box', kind:'warn', hd:'Units of a density', html:'A density is probability per unit of $x$: per centimetre, per minute, per volt or per hour.'},

/* ---------------------------------------------------------------- 4.4 */
{t:'h2', num:'4.4', text:'Expected values'},

{t:'h3', text:'Expected value of a continuous random variable'},
{t:'p', text:'For a discrete $X$, $E[X]=\\sum_x xP_X(x)$ weights each value by its probability. A continuous $X$ gives each value probability $0$, so the sum needs a new form.'},
{t:'p', text:'Round $X$ down to a multiple of a small width $\\Delta$. The rounded variable takes the value $k\\Delta$ with probability close to $f_X(k\\Delta)\\Delta$.'},
{t:'eq', tex:'E[X]\\approx\\sum_{k}k\\Delta\\,f_X(k\\Delta)\\,\\Delta'},
{t:'p', text:'As $\\Delta\\to0$ the sum becomes an integral. That integral defines the expected value.'},
{t:'eqbox', cap:'Expected value', tex:'E[X]=\\mu_X=\\int_{-\\infty}^{\\infty}x\\,f_X(x)\\,dx'},
{t:'box', kind:'def', hd:'A balance point', html:'Cut the density out of a thin plate. $E[X]$ is the point on the $x$ axis where the plate balances.'},
{t:'p', text:'Take the ramp $f_X(x)=\\tfrac29(3-x)$ on $[0,3]$ from Example 4.4. Multiply out, integrate and evaluate at the limits.'},
{t:'eq', tex:'\\begin{aligned}E[X]&=\\int_0^3x\\cdot\\tfrac29(3-x)\\,dx=\\tfrac29\\int_0^3(3x-x^{2})\\,dx\\\\&=\\tfrac29\\left[\\tfrac{3x^{2}}{2}-\\tfrac{x^{3}}{3}\\right]_0^3=\\tfrac29\\left(\\tfrac{27}{2}-9\\right)=\\tfrac29\\cdot\\tfrac92=1\\end{aligned}'},
{t:'fig', svg:()=>narrow(figBalance(),62), cap:'The ramp $f_X(x)=\\tfrac29(3-x)$ balances at $E[X]=1$. The violet bars of width $0.5$ form the staircase that the sum uses.', short:'The ramp and its balance point.'},
{t:'p', text:'With $\\Delta=0.5$ the staircase sum is $0.9722$. As $\\Delta$ shrinks, the sum approaches the integral $E[X]=1$.'},
{t:'box', kind:'err', hd:'Common error', html:'Take $E[X]$ as the place where the density is highest. The ramp peaks at $x=0$, yet $E[X]=1$. The mean weights every value, not only the most likely ones.'},

{t:'h3', text:'Expected value of a function'},
{t:'p', text:'A quantity computed from $X$, such as a power or a cost, is a function $g(X)$. Its expected value weights each $g(x)$ by the density of $X$.'},
{t:'eqbox', cap:'Expected value of $g(X)$', tex:'E[g(X)]=\\int_{-\\infty}^{\\infty}g(x)\\,f_X(x)\\,dx'},
{t:'p', text:'This is the integral form of $E[g(X)]=\\sum_x g(x)P_X(x)$ from Chapter 3. No density of $g(X)$ is needed.'},
{t:'p', text:'A function of a continuous $X$ need not be continuous. For the ramp, let $W=1$ when $X>2$ and $W=0$ otherwise. Then $W$ takes only the values $0$ and $1$.'},
{t:'eq', tex:'E[W]=\\int_{-\\infty}^{\\infty}g(x)f_X(x)\\,dx=\\int_2^3 1\\cdot\\tfrac29(3-x)\\,dx'},
{t:'p', text:'The function $g$ is $0$ below $2$, so only $[2,3]$ counts. Integrate and evaluate at the limits $2$ and $3$.'},
{t:'eq', tex:'\\tfrac29\\left[3x-\\tfrac{x^{2}}{2}\\right]_2^3=\\tfrac29\\left(\\tfrac92-4\\right)=\\tfrac29\\cdot\\tfrac12=\\tfrac19'},
{t:'fig', svg:()=>narrow(figTail(),62), cap:'The ramp density with its tail beyond $x=2$ in amber. The variable $W$ is $1$ when $X>2$ and $0$ otherwise.', short:'The tail of the ramp.'},
{t:'box', kind:'warn', hd:'An indicator is Bernoulli', html:'$W$ equals $1$ with probability $P(X>2)=1/9$. So $W$ is Bernoulli $(1/9)$, a discrete random variable, and $E[W]=P(X>2)$.'},
{t:'box', kind:'err', hd:'Common error', html:'Write $E[W]=g(E[X])=g(1)=0$. The indicator is not linear, so $E[g(X)]\\ne g(E[X])$. The right value is $1/9$.'},

{t:'h3', text:'Rules for expected value and variance'},
{t:'p', text:'Chapter 3 proved rules for $E[aX+b]$ and the variance with sums. The same steps with integrals prove them for a continuous $X$.'},
{t:'eqbox', cap:'The same rules as Chapter 3', tex:'\\begin{aligned}&E[X-\\mu_X]=0,\\qquad E[aX+b]=aE[X]+b\\\\&\\operatorname{Var}[X]=E[(X-\\mu_X)^{2}]=E[X^{2}]-\\mu_X^{2}\\\\&\\operatorname{Var}[aX+b]=a^{2}\\operatorname{Var}[X]\\end{aligned}'},
{t:'p', text:'For the linear rule, split the integral into two integrals. The second uses the total area $1$.'},
{t:'eq', tex:'\\begin{aligned}E[aX+b]&=\\int_{-\\infty}^{\\infty}(ax+b)f_X(x)\\,dx\\\\&=a\\int_{-\\infty}^{\\infty}xf_X(x)\\,dx+b\\int_{-\\infty}^{\\infty}f_X(x)\\,dx=aE[X]+b\\end{aligned}'},
{t:'p', text:'With $a=1$ and $b=-\\mu_X$ this gives $E[X-\\mu_X]=0$. For the shortcut, expand the square and split the integral the same way.'},
{t:'eq', tex:'\\begin{aligned}\\operatorname{Var}[X]&=E[X^{2}-2\\mu_XX+\\mu_X^{2}]\\\\&=E[X^{2}]-2\\mu_XE[X]+\\mu_X^{2}=E[X^{2}]-\\mu_X^{2}\\end{aligned}'},
{t:'p', text:'The variance of $aX+b$ follows as in Chapter 3. The deviation $(aX+b)-(a\\mu_X+b)=a(X-\\mu_X)$ is squared, so $a^{2}$ comes out.'},
{t:'box', kind:'def', hd:'Moments', html:'The <b>$n$-th moment</b> of $X$ is $E[X^{n}]=\\int x^{n}f_X(x)\\,dx$. For a voltage $X$ across a $1\\,\\Omega$ resistor the power is $X^{2}$, so $E[X^{2}]$ is the average power.'},
{t:'fig', svg:()=>narrow(figSecond(),62), cap:'The integrand $x^{2}f_X(x)$ for the ramp. Its green area is the second moment $E[X^{2}]=3/2$.', short:'The second-moment integrand of the ramp.'},
{t:'p', text:'For example, a voltage $V$ is spread evenly over $[-1,1]$ V, with density $1/2$. Its average power in a $1\\,\\Omega$ resistor is the second moment.'},
{t:'eq', tex:'E[V^{2}]=\\int_{-1}^{1}v^{2}\\cdot\\tfrac12\\,dv=\\tfrac12\\left[\\tfrac{v^{3}}{3}\\right]_{-1}^{1}=\\tfrac12\\cdot\\tfrac23=\\tfrac13'},
{t:'p', text:'The mean voltage is $0$ by symmetry, so $\\operatorname{Var}[V]=E[V^{2}]-0^{2}=1/3$. The average power is $1/3$ W.'},
{t:'box', kind:'err', hd:'Common error', html:'Write $\\operatorname{Var}[2V+1]=2\\operatorname{Var}[V]+1=5/3$. The shift drops out and the scale enters squared: $4\\cdot\\tfrac13=\\tfrac43$.'},

{t:'h3', text:'The variance of the ramp'},
{t:'p', text:'This example finds the second moment, the variance and the standard deviation of the ramp.'},
{t:'fig', svg:()=>narrow(figSecond(),62), cap:'The green area under $x^{2}f_X(x)$ is $E[X^{2}]$, the first step to the variance.', short:'The second moment of the ramp.'},
{t:'ex', hd:'Example 4.6 — the variance of the ramp', rows:[
 ['Given','The ramp $f_X(x)=\\tfrac29(3-x)$ on $[0,3]$, with $E[X]=1$.'],
 ['Find','$E[X^{2}]$, $\\operatorname{Var}[X]$ and $\\sigma_X$.'],
 ['Method','Find the second moment as $E[g(X)]$ with $g(x)=x^{2}$. Then use the shortcut $\\operatorname{Var}[X]=E[X^{2}]-(E[X])^{2}$ and take the square root.'],
 ['Solution','Multiply out and integrate term by term. $$\\begin{aligned}E[X^{2}]&=\\int_0^3x^{2}\\cdot\\tfrac29(3-x)\\,dx=\\tfrac29\\int_0^3(3x^{2}-x^{3})\\,dx\\\\&=\\tfrac29\\left[x^{3}-\\tfrac{x^{4}}{4}\\right]_0^3=\\tfrac29\\left(27-\\tfrac{81}{4}\\right)=\\tfrac29\\cdot\\tfrac{27}{4}=\\tfrac32\\end{aligned}$$ The shortcut gives the variance. $$\\operatorname{Var}[X]=E[X^{2}]-(E[X])^{2}=\\tfrac32-1^{2}=\\tfrac12$$ The standard deviation is its square root. $$\\sigma_X=\\sqrt{1/2}\\approx0.7071$$'],
 ['Check','The second moment exceeds $(E[X])^{2}=1$, as it must, since a variance is not negative. Also $\\sigma_X\\approx0.7071$ is smaller than the width $3$ of the range.']
]},
{t:'box', kind:'err', hd:'Common error', html:'Square the mean in place of the second moment: $E[X^{2}]=(E[X])^{2}=1$. That gives a variance of $0$, which only a constant has.'},

{t:'h3', text:'A symmetric density'},
{t:'p', text:'This example uses symmetry for the mean, then finds the second moment and the standard deviation.'},
{t:'fig', svg:()=>narrow(figSym(),62), cap:'$f_Y(y)=\\tfrac52y^{4}$ on $[-1,1]$. It is symmetric about $0$, so $E[Y]=0$. The amber bar spans $\\pm\\sigma_Y$.', short:'A symmetric density.'},
{t:'ex', hd:'Example 4.7 — a symmetric density', rows:[
 ['Given','$Y$ has PDF $f_Y(y)=\\tfrac52y^{4}$ for $-1\\le y\\le1$ and $f_Y(y)=0$ otherwise.'],
 ['Find','$E[Y]$, $E[Y^{2}]$, $\\operatorname{Var}[Y]$ and $\\sigma_Y$.'],
 ['Method','The density is symmetric about $0$, so the mean is $0$. Find the second moment as $E[g(Y)]$, then the variance by the shortcut.'],
 ['Solution','The integrand $y\\cdot\\tfrac52y^{4}$ is odd, so its integral over $[-1,1]$ is $0$. $$E[Y]=\\int_{-1}^{1}\\tfrac52y^{5}\\,dy=\\tfrac52\\left[\\tfrac{y^{6}}{6}\\right]_{-1}^{1}=\\tfrac52\\cdot\\tfrac{1-1}{6}=0$$ The second moment: $$E[Y^{2}]=\\int_{-1}^{1}\\tfrac52y^{6}\\,dy=\\tfrac52\\left[\\tfrac{y^{7}}{7}\\right]_{-1}^{1}=\\tfrac52\\cdot\\tfrac27=\\tfrac57$$ The mean is $0$, so the variance equals the second moment. $$\\operatorname{Var}[Y]=\\tfrac57-0^{2}=\\tfrac57,\\qquad\\sigma_Y=\\sqrt{5/7}\\approx0.8452$$'],
 ['Check','The density has area $\\tfrac52\\left[\\tfrac{y^{5}}{5}\\right]_{-1}^{1}=\\tfrac52\\cdot\\tfrac25=1$. Most of the area sits near $\\pm1$, so $\\sigma_Y$ is close to $1$.']
]},
{t:'box', kind:'err', hd:'Common error', html:'Take $E[Y^{2}]$ as $(E[Y])^{2}=0$. In general $E[g(Y)]\\ne g(E[Y])$. Here $E[Y^{2}]=5/7$.'},

{t:'h3', text:'Expected values around us'},
{t:'box', kind:'def', hd:'Balance point', html:'Each dashed line is $E[X]$, the point where the density would balance as a thin plate.'},
...gallery(g44),
{t:'box', kind:'warn', hd:'Not the peak', html:'The mean need not sit at the peak of the density. A long tail to the right pulls it right.'},

/* ---------------------------------------------------------------- 4.5 */
{t:'h2', num:'4.5', text:'Families of continuous random variables'},

{t:'h3', text:'Uniform random variables'},
{t:'p', text:'A uniform random variable has every value in an interval equally likely. Its density is flat on the interval and $0$ outside it.'},
{t:'eqbox', cap:'Uniform $(a,b)$, $b>a$', tex:'f_X(x)=\\begin{cases}\\dfrac1{b-a}, & a\\le x<b\\\\[4pt] 0, & \\text{otherwise}\\end{cases}'},
{t:'p', text:'The height $1/(b-a)$ gives the rectangle of width $b-a$ an area of $1$. Integrate it from $a$ to $x$ for the CDF.'},
{t:'eq', tex:'F_X(x)=\\int_a^x\\frac{du}{b-a}=\\frac{x-a}{b-a},\\quad a\\le x\\le b'},
{t:'p', text:'Below $a$ the CDF is $0$, and above $b$ it is $1$. The mean comes from the definition.'},
{t:'eq', tex:'E[X]=\\int_a^b\\frac{x}{b-a}\\,dx=\\frac{1}{b-a}\\left[\\frac{x^{2}}{2}\\right]_a^b=\\frac{b^{2}-a^{2}}{2(b-a)}=\\frac{a+b}{2}'},
{t:'p', text:'The second moment uses the factorisation $b^{3}-a^{3}=(b-a)(a^{2}+ab+b^{2})$.'},
{t:'eq', tex:'E[X^{2}]=\\int_a^b\\frac{x^{2}}{b-a}\\,dx=\\frac{b^{3}-a^{3}}{3(b-a)}=\\frac{a^{2}+ab+b^{2}}{3}'},
{t:'p', text:'The shortcut gives the variance. Put both terms over $12$.'},
{t:'eq', tex:'\\begin{aligned}\\operatorname{Var}[X]&=\\frac{a^{2}+ab+b^{2}}{3}-\\frac{(a+b)^{2}}{4}=\\frac{4a^{2}+4ab+4b^{2}-3a^{2}-6ab-3b^{2}}{12}\\\\&=\\frac{a^{2}-2ab+b^{2}}{12}=\\frac{(b-a)^{2}}{12}\\end{aligned}'},
{t:'fig', svg:()=>narrow(figUnif(),62), cap:'A delay uniform on $[-2,6]$ minutes has density $1/8$. The mean is the midpoint $2$. The green area is $P(X>4)=1/4$.', short:'A uniform delay.'},
{t:'p', text:'For example, a delay $X$ is uniform on $[-2,6]$ minutes. A negative delay means an early arrival.'},
{t:'eq', tex:'\\begin{aligned}E[X]&=\\tfrac{-2+6}{2}=2\\ \\text{min}\\\\\\operatorname{Var}[X]&=\\tfrac{(6-(-2))^{2}}{12}=\\tfrac{64}{12}=\\tfrac{16}{3}\\ \\text{min}^{2},\\qquad\\sigma_X\\approx2.309\\ \\text{min}\\\\P(X>4)&=\\tfrac{6-4}{8}=\\tfrac14\\end{aligned}'},
{t:'box', kind:'err', hd:'Common error', html:'Give the variance as $(b-a)/12=8/12$. The width enters squared: $(b-a)^{2}/12=64/12=16/3$.'},

{t:'h3', text:'Exponential random variables'},
{t:'p', text:'An exponential random variable models a waiting time or a life. Its density starts high at $0$ and decays.'},
{t:'eqbox', cap:'Exponential $(\\lambda)$, $\\lambda>0$', tex:'f_X(x)=\\begin{cases}\\lambda e^{-\\lambda x}, & x\\ge0\\\\ 0, & x<0\\end{cases}'},
{t:'p', text:'Integrate from $0$ to $x$ for the CDF. The antiderivative of $\\lambda e^{-\\lambda u}$ is $-e^{-\\lambda u}$.'},
{t:'eq', tex:'F_X(x)=\\int_0^x\\lambda e^{-\\lambda u}\\,du=\\left[-e^{-\\lambda u}\\right]_0^x=1-e^{-\\lambda x},\\quad x\\ge0'},
{t:'p', text:'The CDF is $0$ at $x=0$ and tends to $1$ as $x\\to\\infty$. Its complement is the tail.'},
{t:'eq', tex:'P(X>x)=1-F_X(x)=e^{-\\lambda x},\\quad x\\ge0'},
{t:'p', text:'The mean needs integration by parts, with $u=x$ and $dv=\\lambda e^{-\\lambda x}\\,dx$, so $v=-e^{-\\lambda x}$.'},
{t:'eq', tex:'\\begin{aligned}E[X]&=\\int_0^{\\infty}x\\lambda e^{-\\lambda x}\\,dx=\\left[-xe^{-\\lambda x}\\right]_0^{\\infty}+\\int_0^{\\infty}e^{-\\lambda x}\\,dx\\\\&=0+\\left[-\\tfrac1\\lambda e^{-\\lambda x}\\right]_0^{\\infty}=\\frac1\\lambda\\end{aligned}'},
{t:'p', text:'The boundary term is $0$ at both ends, since $xe^{-\\lambda x}\\to0$ as $x\\to\\infty$. The same step with $u=x^{2}$ gives the second moment.'},
{t:'eq', tex:'E[X^{2}]=\\left[-x^{2}e^{-\\lambda x}\\right]_0^{\\infty}+\\int_0^{\\infty}2xe^{-\\lambda x}\\,dx=0+\\frac2\\lambda E[X]=\\frac{2}{\\lambda^{2}}'},
{t:'eq', tex:'\\operatorname{Var}[X]=E[X^{2}]-(E[X])^{2}=\\frac{2}{\\lambda^{2}}-\\frac{1}{\\lambda^{2}}=\\frac{1}{\\lambda^{2}}'},
{t:'box', kind:'def', hd:'Rate and mean', html:'The parameter $\\lambda$ is a rate, in events per unit time. The mean of $X$ is $1/\\lambda$, in units of time.'},
{t:'fig', svg:()=>narrow(figExp(),62), cap:'Exponential densities $\\lambda e^{-\\lambda x}$ for $\\lambda=0.5$, $1$, $2$. A larger $\\lambda$ starts higher and decays faster. The shape recalls the geometric PMF of Chapter 3.', short:'Exponential densities.'},
{t:'p', text:'For example, $X$ is exponential with $\\lambda=0.5$. Then $E[X]=2$, and the tail at $2$ is $P(X>2)=e^{-0.5\\times2}=e^{-1}\\approx0.3679$.'},
{t:'box', kind:'err', hd:'Common error', html:'Give $E[X]=\\lambda$. The rate and the mean are inverses: $\\lambda=0.5$ per unit time gives a mean of $2$ time units.'},

{t:'h3', text:'Gaps between requests'},
{t:'p', text:'This example computes an exponential probability. The rate and the time must be in one unit.'},
{t:'fig', svg:()=>narrow(figGaps(),62), cap:'The gap $T$ between two requests, exponential with $\\lambda=0.2$ per minute. The green area is $P(T<3)$.', short:'The gap between two requests.'},
{t:'ex', hd:'Example 4.8 — gaps between requests', rows:[
 ['Given','Requests reach a server at an average rate of $12$ an hour. The gap $T$ between two requests is assumed exponential with that rate.'],
 ['Find','The chance that a gap is shorter than $3$ minutes, worked in minutes and again in hours.'],
 ['Method','Write the rate in the unit of the time asked about, then use the CDF $1-e^{-\\lambda t}$. The event $T<3$ has the same probability as $T\\le3$, since $T$ is continuous.'],
 ['Solution','In minutes, the rate is $12$ per $60$ minutes. $$\\lambda=\\tfrac{12}{60}=0.2\\ \\text{per\\ minute}$$ Use the CDF at $t=3$ minutes. $$P(T<3)=1-e^{-0.2\\times3}=1-e^{-0.6}\\approx0.4512$$ In hours, the rate is $\\lambda=12$ per hour and the time is $3/60=0.05$ h. $$P(T<0.05)=1-e^{-12\\times0.05}=1-e^{-0.6}\\approx0.4512$$'],
 ['Check','Both units give the same exponent, $\\lambda t=0.6$, because $\\lambda t$ has no unit. The mean gap is $1/\\lambda=5$ min, so a gap under $3$ min is common but not certain.']
]},
{t:'box', kind:'err', hd:'Common error', html:'Use $\\lambda=12$ with $t=3$. That reads $3$ hours and gives $1-e^{-36}$, almost $1$. The rate and the time must share one unit.'},

{t:'h3', text:'The memoryless property'},
{t:'p', text:'An exponential life does not age. Given that it has lasted a time $t$, the chance that it lasts $h$ more is the same as for a new one.'},
{t:'eqbox', cap:'Memoryless, $t,h\\ge0$', tex:'P(X>t+h\\mid X>t)=P(X>h)'},
{t:'p', text:'Start from the definition of conditional probability in Chapter 1. It needs $P(X>t)>0$, which holds because $P(X>t)=e^{-\\lambda t}>0$.'},
{t:'eq', tex:'P(X>t+h\\mid X>t)=\\frac{P(\\{X>t+h\\}\\cap\\{X>t\\})}{P(X>t)}'},
{t:'p', text:'The event $X>t+h$ lies inside the event $X>t$, since $h\\ge0$. So their intersection is $\\{X>t+h\\}$. Then use the tail $e^{-\\lambda x}$.'},
{t:'eq', tex:'\\frac{P(X>t+h)}{P(X>t)}=\\frac{e^{-\\lambda(t+h)}}{e^{-\\lambda t}}=e^{-\\lambda h}=P(X>h)'},
{t:'fig', svg:()=>narrow(figMemory(),62), cap:'A battery life $T$, exponential with mean $4$ years. Given $T>3$ (amber), the chance of $T>5$ (green) equals the chance that a new battery lasts $2$ years.', short:'The memoryless property.'},
{t:'p', text:'For example, a battery has an exponential life with mean $4$ years, so $\\lambda=1/4$ per year. It has already lasted $3$ years.'},
{t:'eq', tex:'P(T>5\\mid T>3)=P(T>2)=e^{-2/4}=e^{-0.5}\\approx0.6065'},
{t:'box', kind:'warn', hd:'Not every variable', html:'A wait uniform on $[0,10]$ min has memory. $P(T>8\\mid T>5)=\\tfrac{2/10}{5/10}=0.4$, while $P(T>3)=0.7$.'},
{t:'box', kind:'err', hd:'Common error', html:'Add the past to the future: $P(T>5)=e^{-5/4}\\approx0.2865$. That is the chance that a new battery lasts $5$ years. Given $T>3$, only the next $2$ years count.'},

{t:'h3', text:'Uniform and exponential around us'},
{t:'box', kind:'def', hd:'Uniform', html:'A uniform model says every value in an interval is equally likely, as for a phase or a rounding error.'},
...gallery(g45),
{t:'box', kind:'warn', hd:'Exponential', html:'An exponential model fits a waiting time or a life with no ageing. What is left does not depend on what has passed.'},

/* ---------------------------------------------------------------- 4.6 */
{t:'h2', num:'4.6', text:'Gaussian random variables'},

{t:'h3', text:'Gaussian random variables'},
{t:'p', text:'Noise on a wire, the spread of manufactured parts and measurement errors are often modelled as Gaussian. The model is checked against data before it is used.'},
{t:'eqbox', cap:'Gaussian $(\\mu,\\sigma)$, $\\sigma>0$', tex:'f_X(x)=\\frac{1}{\\sqrt{2\\pi\\sigma^{2}}}\\,e^{-(x-\\mu)^{2}/2\\sigma^{2}},\\quad -\\infty<x<\\infty'},
{t:'box', kind:'def', hd:'Two parameters', html:'$E[X]=\\mu$ and $\\operatorname{Var}[X]=\\sigma^{2}$, so the second parameter $\\sigma$ is the standard deviation. Many books write $N(\\mu,\\sigma^{2})$ for Gaussian $(\\mu,\\sigma)$.'},
{t:'p', text:'The density depends on $x$ only through $(x-\\mu)^{2}$, so it is symmetric about $\\mu$. So its balance point is $E[X]=\\mu$.'},
{t:'p', text:'Its total area is $1$. This rests on the integral $\\int_{-\\infty}^{\\infty}e^{-z^{2}/2}\\,dz=\\sqrt{2\\pi}$, which is taken here as known.'},
{t:'p', text:'For the variance, take the case $\\mu=0$, $\\sigma=1$, with density $\\phi(z)=e^{-z^{2}/2}/\\sqrt{2\\pi}$. Its derivative is $\\phi^{\\prime}(z)=-z\\phi(z)$. Integrate $z\\cdot z\\phi(z)$ by parts.'},
{t:'eq', tex:'E[Z^{2}]=\\int_{-\\infty}^{\\infty}z\\cdot z\\phi(z)\\,dz=\\left[-z\\phi(z)\\right]_{-\\infty}^{\\infty}+\\int_{-\\infty}^{\\infty}\\phi(z)\\,dz=0+1=1'},
{t:'p', text:'The linear rule that follows shows that $X=\\sigma Z+\\mu$ is Gaussian $(\\mu,\\sigma)$ when $Z$ is Gaussian $(0,1)$. Since $E[Z]=0$, $\\operatorname{Var}[X]=\\sigma^{2}E[Z^{2}]=\\sigma^{2}$.'},
{t:'fig', svg:()=>narrow(figBells(),62), cap:'Gaussian densities with $\\mu=0$ and $\\sigma=0.5$, $1$, $2$, and one with $\\mu=3$, $\\sigma=1$. The mean moves the bell, and $\\sigma$ sets its width.', short:'Gaussian densities.'},
{t:'p', text:'The peak of the density is $1/\\sqrt{2\\pi\\sigma^{2}}$, at $x=\\mu$. A small $\\sigma$ gives a tall, narrow bell. For $\\sigma=0.5$ the peak is about $0.7979$.'},
{t:'p', text:'For example, $X$ is Gaussian with mean $5$ and variance $9$. Its standard deviation is $\\sigma=\\sqrt9=3$, so $X$ is Gaussian $(5,3)$.'},
{t:'box', kind:'err', hd:'Common error', html:'Read the second parameter as the variance. Gaussian $(3,4)$ has $\\sigma=4$ and variance $16$, not variance $4$.'},

{t:'h3', text:'A linear function of a Gaussian'},
{t:'p', text:'Scaling and shifting a Gaussian variable gives another Gaussian variable. So every Gaussian is a scaled and shifted copy of one standard shape.'},
{t:'eqbox', cap:'Linear function, $a\\ne0$', tex:'Y=aX+b\\ \\text{ is Gaussian } (a\\mu+b,\\ |a|\\sigma)'},
{t:'p', text:'The mean and the variance follow from the rules of Section 4.4, as for any random variable.'},
{t:'eq', tex:'E[Y]=aE[X]+b=a\\mu+b,\\qquad\\operatorname{Var}[Y]=a^{2}\\operatorname{Var}[X]=a^{2}\\sigma^{2}'},
{t:'p', text:'The standard deviation is the positive root, $\\sqrt{a^{2}\\sigma^{2}}=|a|\\sigma$. The new fact is that $Y$ is again Gaussian. Its proof needs the density of a function of $X$, which a later chapter treats.'},
{t:'p', text:'With $a=\\sigma$ and $b=\\mu$, a standard normal $Z$ gives $X=\\sigma Z+\\mu$, Gaussian $(\\mu,\\sigma)$. So every Gaussian is a scaled and shifted standard normal.'},
{t:'fig', svg:()=>narrow(figLin(),76), cap:'Left: $X$ Gaussian $(10,2)$. Right: $Y=3X-4$, Gaussian $(26,6)$. The bell keeps its shape, while its centre and width change.', short:'A Gaussian and a linear function of it.'},
{t:'p', text:'For example, $X$ is Gaussian $(10,2)$ and $Y=0.5X+1$. Then $E[Y]=0.5(10)+1=6$ and $\\sigma_Y=0.5\\times2=1$, so $Y$ is Gaussian $(6,1)$.'},
{t:'box', kind:'warn', hd:'A negative scale', html:'$Y=-X$ is Gaussian $(-10,2)$. The standard deviation is $|a|\\sigma$, never negative. For $a=0$, $Y=b$ is a constant, not a Gaussian variable.'},
{t:'box', kind:'err', hd:'Common error', html:'Give $Y=-X$ the standard deviation $a\\sigma=-2$. A standard deviation is never negative. It is $|a|\\sigma=2$.'},

{t:'h3', text:'The standard normal CDF'},
{t:'p', text:'The Gaussian $(0,1)$ variable is called the standard normal and is written $Z$. Its CDF has its own name.'},
{t:'eqbox', cap:'Standard normal CDF', tex:'\\Phi(z)=P(Z\\le z)=\\frac1{\\sqrt{2\\pi}}\\int_{-\\infty}^{z}e^{-u^{2}/2}\\,du'},
{t:'box', kind:'def', hd:'A table', html:'The integral has no closed form. So $\\Phi(z)$ is read from a table, given for $z\\ge0$ in Appendix A.4.'},
{t:'p', text:'The probability beyond $z$ is the complement of $\\Phi(z)$. It has a name too.'},
{t:'eqbox', cap:'Tail function', tex:'Q(z)=P(Z>z)=1-\\Phi(z)'},
{t:'p', text:'The density of $Z$ is symmetric about $0$. So the area left of $-z$ equals the area right of $z$.'},
{t:'eq', tex:'\\Phi(-z)=P(Z\\le-z)=P(Z\\ge z)=1-\\Phi(z)=Q(z)'},
{t:'figrow', n:2, items:[
 {svg:()=>figPhi(0), cap:'Frame 1: the area left of $1.25$ is $\\Phi(1.25)\\approx0.8944$.', short:'The area Phi(1.25).'},
 {svg:()=>figPhi(1), cap:'Frame 2: the two tails beyond $\\pm1.25$ have equal areas, $\\Phi(-1.25)=Q(1.25)$, with $Q(z)=P(Z>z)$.', short:'The two equal tails.'}
]},
{t:'p', text:'For example, the table gives $\\Phi(1.25)\\approx0.8944$, in row $1.2$ and column $0.05$. Symmetry gives the value at $-1.25$.'},
{t:'eq', tex:'\\Phi(-1.25)=1-\\Phi(1.25)\\approx1-0.8944=0.1056=Q(1.25)'},
{t:'box', kind:'err', hd:'Common error', html:'Write $\\Phi(-1.25)=-\\Phi(1.25)$. A CDF value is a probability and is never negative. Use $\\Phi(-z)=1-\\Phi(z)$.'},

{t:'h3', text:'Probabilities of any Gaussian'},
{t:'p', text:'A table for every pair $(\\mu,\\sigma)$ is not needed. The linear rule turns any Gaussian into the standard normal.'},
{t:'p', text:'Let $X$ be Gaussian $(\\mu,\\sigma)$. Then $Z=(X-\\mu)/\\sigma$ is $aX+b$ with $a=1/\\sigma$ and $b=-\\mu/\\sigma$.'},
{t:'eq', tex:'Z=\\frac{X-\\mu}{\\sigma}\\ \\text{ is Gaussian }\\Big(\\frac{\\mu-\\mu}{\\sigma},\\ \\frac{\\sigma}{\\sigma}\\Big)=(0,1)'},
{t:'p', text:'Since $\\sigma>0$, the event $X\\le x$ is the same as $Z\\le(x-\\mu)/\\sigma$. The interval rule then needs two table values.'},
{t:'eqbox', cap:'Standardise', tex:'\\begin{aligned}F_X(x)&=\\Phi\\!\\left(\\frac{x-\\mu}{\\sigma}\\right)\\\\P(a<X\\le b)&=\\Phi\\!\\left(\\frac{b-\\mu}{\\sigma}\\right)-\\Phi\\!\\left(\\frac{a-\\mu}{\\sigma}\\right)\\end{aligned}'},
{t:'fig', svg:()=>narrow(figResistor(),62), cap:'A resistance $R$, Gaussian with mean $100\\,\\Omega$ and $\\sigma=2\\,\\Omega$. The green area is $P(97<R\\le103)$.', short:'A Gaussian resistance.'},
{t:'p', text:'For example, a resistance $R$ is Gaussian with mean $100\\,\\Omega$ and $\\sigma=2\\,\\Omega$. Standardise both ends: $(103-100)/2=1.5$ and $(97-100)/2=-1.5$.'},
{t:'eq', tex:'\\begin{aligned}P(97<R\\le103)&=\\Phi(1.5)-\\Phi(-1.5)=\\Phi(1.5)-\\big(1-\\Phi(1.5)\\big)\\\\&=2\\Phi(1.5)-1\\approx2(0.9332)-1=0.8664\\end{aligned}'},
{t:'p', text:'A value above $104\\,\\Omega$ is a tail event, with $Q(z)=P(Z>z)$. Here $z=(104-100)/2=2$.'},
{t:'eq', tex:'P(R>104)=Q(2)=1-\\Phi(2)\\approx1-0.97725=0.02275'},
{t:'box', kind:'err', hd:'Common error', html:'Standardise with the variance: $(103-100)/4=0.75$. The divisor is the standard deviation $\\sigma=2$, so $z=1.5$.'},

{t:'h3', text:'One, two and three standard deviations'},
{t:'p', text:'The share of a Gaussian within $k$ standard deviations of its mean does not depend on $\\mu$ or $\\sigma$. Standardising turns the event into one about $Z$.'},
{t:'eq', tex:'P(|X-\\mu|\\le k\\sigma)=P(-k\\le Z\\le k)=\\Phi(k)-\\Phi(-k)=2\\Phi(k)-1'},
{t:'eqbox', cap:'Three shares', tex:'2\\Phi(1)-1\\approx0.6827,\\qquad 2\\Phi(2)-1\\approx0.9545,\\qquad 2\\Phi(3)-1\\approx0.9973'},
{t:'fig', svg:()=>narrow(figSigma(),62), cap:'The standard normal with the bands $\\pm1$, $\\pm2$, $\\pm3$. Each band holds $2\\Phi(k)-1$ of the probability.', short:'One, two and three standard deviations.'},
{t:'box', kind:'warn', hd:'From the table', html:'The table gives $2(0.8413)-1=0.6826$ for $k=1$, against the exact $0.6827$. The table rounds $\\Phi(1)$ to four decimals.'},
{t:'p', text:'A three-sigma event is a value more than $3\\sigma$ above the mean. With $Q(z)=P(Z>z)$, its probability is $Q(3)\\approx0.00135$.'},
{t:'box', kind:'def', hd:'A Gaussian property', html:'These shares hold for every Gaussian. For other distributions they need not hold. Chapter 3 showed that the share within $\\mu\\pm\\sigma$ changes from one PMF to another.'},
{t:'p', text:'For example, $X$ is Gaussian with mean $50$ and $\\sigma=5$. The ends $40$ and $60$ are two standard deviations from the mean, so $P(40<X\\le60)\\approx0.9545$.'},
{t:'box', kind:'err', hd:'Common error', html:'Use $0.6827$ for any random variable. For the uniform delay of Section 4.5, the share within $\\mu\\pm\\sigma$ is $2\\sigma_X/8=1/\\sqrt3\\approx0.5774$.'},

{t:'h3', text:'Noise and a wrong decision'},
{t:'p', text:'This example finds the chance that Gaussian noise flips a received symbol. The answer is a value of $Q(z)=P(Z>z)$.'},
{t:'fig', svg:()=>narrow(figNoise(),62), cap:'The symbol $+1$ V plus Gaussian noise with $\\sigma=0.5$ V. The receiver decides $-1$ when the value falls below $0$: the red area.', short:'Noise and a wrong decision.'},
{t:'ex', hd:'Example 4.9 — noise and a wrong decision', rows:[
 ['Given','A symbol $+1$ V is sent, and noise $N$, Gaussian $(0,\\sigma)$, is added. The receiver sees $Y=1+N$ and decides $-1$ when $Y<0$.'],
 ['Find','The error probability $P(Y<0)$ for $\\sigma=0.5$ V and for $\\sigma=0.25$ V, with $Q(z)=P(Z>z)$.'],
 ['Method','The error event is $N<-1$. Standardise $N$, then use symmetry to write the answer as a tail $Q$.'],
 ['Solution','Write the error event in terms of $N$. $$P(Y<0)=P(1+N<0)=P(N<-1)$$ Standardise with mean $0$. The event $N<-1$ has the same probability as $N\\le-1$. $$P(N<-1)=\\Phi\\left(\\tfrac{-1-0}{\\sigma}\\right)=\\Phi\\left(-\\tfrac1\\sigma\\right)=Q\\left(\\tfrac1\\sigma\\right)$$ For $\\sigma=0.5$, $1/\\sigma=2$, and the table gives $\\Phi(2)\\approx0.97725$. $$P(Y<0)=Q(2)=1-\\Phi(2)\\approx0.02275$$ For $\\sigma=0.25$, $1/\\sigma=4$ lies beyond the $\\Phi$ table. The $Q$ table gives the tail. $$P(Y<0)=Q(4)\\approx3.17\\times10^{-5}$$'],
 ['Check','Halving the noise cuts the errors by a factor of $0.02275/(3.17\\times10^{-5})\\approx718$. Both answers lie below $1/2$, since the symbol sits above the threshold.']
]},
{t:'box', kind:'err', hd:'Common error', html:'Give the answer as $\\Phi(2)\\approx0.97725$. That is the chance of a correct decision. The error is the tail beyond two standard deviations, $Q(2)$.'},

{t:'h3', text:'Gaussians around us'},
{t:'box', kind:'def', hd:'A common model', html:'Noise, manufacturing spread and measurement error are often modelled as Gaussian. The model is checked against data.'},
...gallery(g46),
{t:'box', kind:'warn', hd:'Standardise first', html:'Every probability above comes from $z=(x-\\mu)/\\sigma$ and the table of $\\Phi$ or of $Q(z)=P(Z>z)$.'},

/* ---------------------------------------------------------------- 4.7 */
{t:'h2', num:'4.7', text:'Summary'},

{t:'h3', text:'From a CDF to a mean and a spread'},
{t:'p', text:'A problem in this chapter uses its tools in a fixed order. The figure lists them, and the method below states the order.'},
{t:'fig', svg:()=>narrow(figChain(),52), cap:'The tools of the chapter, in the order a problem uses them. Each box names the section where the tool is built.', short:'From a CDF to a mean and a spread.'},
{t:'ol', items:[
 'Say what $X$ measures and over which interval.',
 'Get $F_X$, or get $f_X$ with its constant from the total area $1$.',
 'Find probabilities as areas, or as differences of $F_X$.',
 'Integrate for $E[X]$ and $E[X^{2}]$, then $\\operatorname{Var}[X]=E[X^{2}]-(E[X])^{2}$.'
]},
{t:'box', kind:'warn', hd:'Check', html:'The density is not negative and has area $1$. The CDF is continuous and ends at $1$. The mean lies inside the range.'},
{t:'p', text:'For example, $X$ is uniform on $[0,6]$. Its density is $1/6$, its mean is $3$, and its variance is $(6-0)^{2}/12=3$.'},

{t:'h3', text:'The three families at a glance'},
{t:'p', text:'The table collects the three families of Sections 4.5 and 4.6. Each row holds only when the model behind the family holds.'},
{t:'table', cap:'The uniform, exponential and Gaussian families. The CDF column holds on the range, with $F_X=0$ below it and $F_X=1$ above it.', short:'The three families at a glance.', head:['Family','Range $S_X$','PDF $f_X(x)$','CDF $F_X(x)$','$E[X]$','$\\operatorname{Var}[X]$'], rows:[
 ['Uniform $(a,b)$','$[a,b)$','$\\frac{1}{b-a}$','$\\frac{x-a}{b-a}$','$\\frac{a+b}{2}$','$\\frac{(b-a)^{2}}{12}$'],
 ['Exponential $(\\lambda)$','$[0,\\infty)$','$\\lambda e^{-\\lambda x}$','$1-e^{-\\lambda x}$','$\\frac{1}{\\lambda}$','$\\frac{1}{\\lambda^{2}}$'],
 ['Gaussian $(\\mu,\\sigma)$','$(-\\infty,\\infty)$','$\\frac{e^{-(x-\\mu)^{2}/2\\sigma^{2}}}{\\sqrt{2\\pi\\sigma^{2}}}$','$\\Phi\\big(\\frac{x-\\mu}{\\sigma}\\big)$','$\\mu$','$\\sigma^{2}$']
]},

{t:'h3', text:'Quick check'},
{t:'p', text:'Each question needs no calculation on paper. The answer and its reason follow the question.'},
{t:'q', n:'1', text:'Single value. $X$ is continuous. What is $P(X=2)$?', ans:'$0$. A continuous CDF has no jumps.'},
{t:'q', n:'2', text:'Density. $X$ is uniform on $[0,0.25]$. What is its density there?', ans:'$4$. Area $1$ over a width of $0.25$ needs a height of $4$.'},
{t:'q', n:'3', text:'Endpoints. $X$ is continuous and $P(1\\le X\\le2)=0.3$. What is $P(1<X<2)$?', ans:'$0.3$. The two endpoints have probability $0$.'},
{t:'q', n:'4', text:'Expected value. $X$ is uniform on $[0,2]$, so $E[X]=1$. What is $E[X^{2}]$?', ans:'$4/3$, since $\\int_0^2 x^{2}/2\\,dx=4/3$. It is not $(E[X])^{2}=1$.'},
{t:'q', n:'5', text:'Memoryless. A wait is exponential with mean $5$ min, and you have waited $10$ min. What is the chance of $5$ more?', ans:'$e^{-1}\\approx0.3679$. The past does not count: $P(T>5)=e^{-5/5}$.'},
{t:'q', n:'6', text:'Gaussian. What share of a Gaussian lies within $2\\sigma$ of its mean?', ans:'About $0.9545$, since $2\\Phi(2)-1\\approx0.9545$.'},

{t:'h3', text:'Summary of results'},
{t:'table', cap:'Summary of Chapter 4: continuous random variables.', short:'Summary of Chapter 4.', head:['Question','Result','Anchor'], rows:[
 ['When is $X$ a continuous random variable?','When its CDF $F_X(x)=P(X\\le x)$ is a continuous function. Then $P(X=x)=0$ for every $x$.','YG 4.2'],
 ['How does the CDF give interval probabilities?','$P(x_1<X\\le x_2)=F_X(x_2)-F_X(x_1)$. For a continuous $X$ the endpoints do not matter.','YG 4.2'],
 ['What are the quantile and the median?','The $q$-quantile is a value $a$ with $F_X(a)=q$. The median is the $1/2$-quantile.','YG 4.2'],
 ['What is the PDF, and what are its properties?','$f_X(x)=dF_X(x)/dx$. It is not negative, $F_X(x)=\\int_{-\\infty}^{x}f_X(u)\\,du$, and its total area is $1$.','YG 4.3'],
 ['How is a probability found from the PDF?','As an area: $P(x_1<X\\le x_2)=\\int_{x_1}^{x_2}f_X(x)\\,dx$. A value of $f_X$ is a density, not a probability.','YG 4.3'],
 ['What are $E[X]$ and $E[g(X)]$?','$E[X]=\\int x f_X(x)\\,dx$ and $E[g(X)]=\\int g(x)f_X(x)\\,dx$. In general $E[g(X)]\\ne g(E[X])$.','YG 4.4'],
 ['What are the variance shortcut and the linear rule?','$\\operatorname{Var}[X]=E[X^{2}]-\\mu_X^{2}$ and $\\operatorname{Var}[aX+b]=a^{2}\\operatorname{Var}[X]$.','YG 4.4'],
 ['What are the uniform $(a,b)$ mean and variance?','$E[X]=(a+b)/2$ and $\\operatorname{Var}[X]=(b-a)^{2}/12$, with density $1/(b-a)$ on the interval.','YG 4.5'],
 ['What does the exponential $(\\lambda)$ model give?','$F_X(x)=1-e^{-\\lambda x}$ for $x\\ge0$, mean $1/\\lambda$ and variance $1/\\lambda^{2}$.','YG 4.5'],
 ['What is the memoryless property?','For an exponential $X$, $P(X>t+h\\mid X>t)=P(X>h)$ for $t,h\\ge0$.','&mdash;'],
 ['How is a Gaussian probability found?','Standardise: $P(a<X\\le b)=\\Phi((b-\\mu)/\\sigma)-\\Phi((a-\\mu)/\\sigma)$, with $Q(z)=P(Z>z)=1-\\Phi(z)$.','YG 4.6']
]},
{t:'box', kind:'ok', hd:'Method', html:'Say what $X$ measures and over which interval before any number. Check that the density has area $1$ and that the variance is not negative.'},

{t:'h3', text:'Projects to try'},
{t:'p', text:'Three optional projects use the chapter on simulated experiments. Each gives an aim, what it practises, a few steps and what to look for.'},
project('A histogram becomes a density',
  'Simulate the larger of two spins many times and compare a scaled histogram with the density $2y$.',
  ['The PDF as probability per unit length.','Why a histogram must be scaled by the bin width.','How the fit improves with more samples.'],
  ['Draw $10^{4}$ pairs of uniform $(0,1)$ numbers with a fixed seed and keep the larger of each pair.',
   'Make a histogram with $20$ bins and divide each count by $n$ times the bin width.',
   'Plot it over $f_Y(y)=2y$ and print the largest gap between the two.',
   'Repeat with $10^{3}$ and $10^{5}$ pairs.'],
  'The scaled bars sit on the line $2y$. The largest gap shrinks as the number of pairs grows.'),
project('Waiting with no memory',
  'Simulate exponential waiting times and test the memoryless property against a uniform wait.',
  ['The exponential CDF and tail.','Conditional probability from simulated data.','Why the uniform wait has memory.'],
  ['Draw $10^{5}$ exponential waits with mean $5$ min, using $-5\\ln U$ for uniform $U$.',
   'Among waits longer than $t=4$, count the share longer than $t+h=7$. Compare it with the share of all waits longer than $3$.',
   'Repeat with waits uniform on $[0,10]$.',
   'Plot both shares against $t$ for a fixed $h=3$.'],
  'For the exponential the two shares agree for every $t$. For the uniform the conditional share falls as $t$ grows.'),
project('Noise and bit errors',
  'Send random $\\pm1$ symbols through Gaussian noise and compare the error rate with $Q(1/\\sigma)$, where $Q(z)=P(Z>z)$.',
  ['Standardising a Gaussian.','The function $Q(z)=P(Z>z)$.','How fast the error rate falls as the noise shrinks.'],
  ['Draw $10^{6}$ symbols, each $+1$ or $-1$ with probability $1/2$, and add Gaussian noise $(0,\\sigma)$.',
   'Decide $+1$ when the received value is positive and count the errors.',
   'Do this for $\\sigma=0.3,0.4,\\dots,1$ and plot the error rate on a log scale.',
   'Plot $Q(1/\\sigma)$ from $\\operatorname{erfc}$ on the same axes.'],
  'The simulated error rates lie on the curve $Q(1/\\sigma)$. At small $\\sigma$ few errors occur, so more symbols are needed.')

];
})();
