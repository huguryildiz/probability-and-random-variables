/* Course notes — Chapter 6.

   Chapter 6 carries the teaching slides of Module 6 in their order, one h3 to a
   slide, with the step each slide leaves out written back in. A worked example
   takes an h3 of its own. The laboratories and the code pages have no
   counterpart here. Every figure below is drawn from the same data as the
   slide figure it stands for, with the shared PFIG.pullback, PFIG.overlap,
   PFIG.region, PFIG.ptable, PFIG.pmf, PFIG.pdf and PFIG.cdfc; a figure played
   in frames is shown at the frames its caption names. Book Section 6.3 is not
   taught, so the sections are 6.1, 6.2, 6.4 and 6.5, and the summary takes
   the number 6.6. */
(function(){
const P = PLOT, C = P.COL;
const TX = (s, o) => P.texName(s, o);
const { tint, widen, pmf, pdf, cdfc, region, ptable, pullback, overlap } = PFIG;
const SVG = (W, H, g) => `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" role="img" font-family="Inter,-apple-system,sans-serif">${g.join('')}</svg>`;
const f2 = v => (+v).toFixed(2);
/* the frame a figure is drawn at, as an integer and as a number */
const FR = v => v && v.frame!=null ? Math.round(v.frame) : 0;
const FRC = v => v && v.frame!=null ? v.frame : 0;
/* a straight line between two values at the fraction u */
const mix = (a, b, u) => a + (b-a)*u;
/* a value among frame stops, read at a fractional frame */
const stop = (list, f) => { const i = Math.min(list.length-2, Math.max(0, Math.floor(f)));
  return mix(list[i], list[i+1], Math.min(1, Math.max(0, f-i))); };
/* the axes skip the number at the origin, which here is a value of the variable */
const Z = a => a.note(0, 0, '0', {tex:true, anchor:'middle', color:C.muted, fs:14, dy:20});

/* ---- the page and the shared shapes of the chapter ---------------------- */
/* a slide figure set narrower than the text, so its labels keep a readable size */
const narrow = (s, pct) => `<div style="max-width:${pct}%;margin:0 auto">${s}</div>`;
/* the canvas of a gallery figure, as on the slides */
const GX = o => Object.assign({w:520, h:270}, o);
/* a gallery's four figures as two rows of two, each with its caption */
const gallery = figs => [0,2].map(i=>({t:'figrow', n:2, items:figs.slice(i,i+2).map(([svg,cap])=>({svg, cap}))}));

/* ---- shared models of the chapter ---------------------------------------- */
/* a small joint PMF, x in the rows and y in the columns, for the rule */
const T2 = [['0.10','0.05','0.15'],['0.10','0.20','0.10'],['0.05','0.15','0.10']];
/* the bakery: boxes sold X in the rows, price Y in {5, 10} in the columns */
const BAKE = [['0.08','0.12'],['0.15','0.10'],['0.20','0.15'],['0.12','0.08']];
const BAKE_X = [0,1,2,3], BAKE_Y = [5,10];
/* the two picks of a robot arm, success probability 0.8 */
const PICKS = [{x:0,y:0,p:0.04},{x:1,y:0,p:0.16},{x:1,y:1,p:0.16},{x:2,y:2,p:0.64}];
/* labels of the picks placed clear of the line y = x */
const PICK_POS = { '0,0':{dx:-26,dy:-14}, '1,0':{dx:32,dy:-12}, '1,1':{dx:-26,dy:-16}, '2,2':{dx:-26,dy:-16} };
/* the slot model: 1/2 on 0 <= y <= x <= 2 */
const SLOT = {x:[0,2], lo:0, hi:x=>x};

/* ---- opening figure ------------------------------------------------------ */
/* The power w = v^2 of a voltage, the level w and the set of v below it; the
   slide draws it for a dark page, here it is drawn in ink. */
function figOpen(){
  const W = 640, H = 400, L = 70, R = 610, T = 40, B = 320;
  const sx = v => L + (v+2)*(R-L)/4, sy = w => B - w*(B-T)/4.3;
  const g = [], w0 = 2.25, r0 = Math.sqrt(w0);
  /* the axes: v across, w up at the left edge */
  g.push(`<line x1="${L}" y1="${B}" x2="${R}" y2="${B}" stroke="${C.axis}" stroke-width="1.4"/>`);
  g.push(`<line x1="${L}" y1="${B}" x2="${L}" y2="${T-10}" stroke="${C.axis}" stroke-width="1.4"/>`);
  /* the parabola w = v^2 on [-2, 2], cut at the top of the frame */
  const pts = [];
  for(let i=0;i<=120;i++){ const v = -2 + 4*i/120; if(v*v <= 4.25) pts.push(`${f2(sx(v))},${f2(sy(v*v))}`); }
  g.push(`<path d="M${pts.join('L')}" fill="none" stroke="${C.in}" stroke-width="3"/>`);
  /* the level W = w and the drops to the axis */
  g.push(`<line x1="${L}" y1="${f2(sy(w0))}" x2="${R}" y2="${f2(sy(w0))}" stroke="${C.h}" stroke-width="2" stroke-dasharray="7 6"/>`);
  [-r0, r0].forEach(v => g.push(`<line x1="${f2(sx(v))}" y1="${f2(sy(w0))}" x2="${f2(sx(v))}" y2="${B}" stroke="${C.h}" stroke-width="1.6" stroke-dasharray="4 4"/>`));
  /* the set {v^2 <= w} on the v axis */
  g.push(`<line x1="${f2(sx(-r0))}" y1="${B}" x2="${f2(sx(r0))}" y2="${B}" stroke="${C.h}" stroke-width="7" stroke-linecap="round"/>`);
  g.push(TX('W=V^{2}', {xMid:sx(0), baseline:sy(3.7), size:20, color:C.ink, figW:W}));
  g.push(TX('w', {xRight:L-10, baseline:sy(w0)+6, size:18, color:C.ink, figW:W}));
  g.push(TX('\\{V^{2}\\le w\\}', {xMid:sx(0), baseline:B+34, size:18, color:C.ink, figW:W}));
  g.push(TX('v', {xLeft:R-14, baseline:B+30, size:18, color:C.ink, figW:W}));
  return SVG(W, H, g);
}

/* ---- 6.1 figures ---------------------------------------------------------- */
/* The joint table with the three cells of x + y = 2 in green. */
const figTable2 = () => ptable({ xs:[0,1,2], ys:[0,1,2], cells:T2, cw:100, ch:62, hw:130,
  key:(i,j) => i+j===2 ? 'out' : null });
/* The bakery table coloured by the value of W = XY, then the PMF of W. */
function figMerge(v){
  if(FR(v)===0) return widen(ptable({ xs:BAKE_X, ys:BAKE_Y, cells:BAKE, cw:110, ch:62, hw:130,
    key:(i,j) => i===0 ? 'h' : BAKE_X[i]*BAKE_Y[j]===10 ? 'out' : null }), 1.5);
  return pmf({ w:560, h:380, xs:[0,5,10,15,20,30], ps:[0.20,0.15,0.30,0.12,0.15,0.08],
    pl:['0.20','0.15','0.30','0.12','0.15','0.08'], labs:true,
    key:x => x===10 ? 'out' : x===0 ? 'h' : null,
    xr:[-3,33], yr:[0,0.4], yticks:[0,0.1,0.2,0.3], xlabel:'w\\ (\\text{euros})', ylabel:'P_W(w)', extra:Z });
}
/* The PMF of X + Y for the picks, then the picks in the plane with the line y = x. */
function figPicksW(v){
  if(FR(v)===0) return pmf({ w:560, h:380, xs:[0,1,2,4], ps:[0.04,0.16,0.16,0.64], labs:true,
    xr:[-0.7,4.7], yr:[0,0.8], xticks:[0,1,2,3,4], yticks:[0,0.2,0.4,0.6], xlabel:'w', ylabel:'P_W(w)', extra:Z });
  return PFIG.joint({ pts:PICKS.map(p => Object.assign({}, p, PICK_POS[p.x+','+p.y])), xr:[-0.7,3.2], yr:[-0.7,3], h:380,
    key:p => p.x===p.y ? 'out' : 'h',
    lines:[{pts:[[-0.5,-0.5],[2.7,2.7]]}], notes:[[2.75,2.45,'y=x','muted','start',15]] });
}
/* The 16 pairs of two draws on {1,...,4}, each labelled with max(x, y), then
   with min(x, y); the band of the most likely value is green. */
function figMinMax(v){
  const isMax = FR(v)===0, c = 72, L = 84, T = 22, W = L + 4*c + 26, H = T + 4*c + 84, g = [];
  for(let i=1;i<=4;i++) for(let j=1;j<=4;j++){
    const val = isMax ? Math.max(i,j) : Math.min(i,j), band = isMax ? val===4 : val===1;
    const x = L + (i-1)*c, y = T + (4-j)*c;
    g.push(`<rect x="${x+3}" y="${y+3}" width="${c-6}" height="${c-6}" rx="3" ${band ? tint(C.out, 0.32) : `fill="${C.plate}"`} stroke="${band ? C.out : C.rule}" stroke-width="${band ? 2 : 1.2}"/>`);
    g.push(TX(String(val), {xMid:x+c/2, baseline:y+c/2+8, size:22, color:C.ink, figW:W}));
  }
  /* the values of each draw below and to the left of the grid */
  for(let i=1;i<=4;i++){
    g.push(TX(String(i), {xMid:L+(i-0.5)*c, baseline:T+4*c+26, size:17, color:C.muted, figW:W}));
    g.push(TX(String(i), {xRight:L-12, baseline:T+(4.5-i)*c+6, size:17, color:C.muted, figW:W}));
  }
  g.push(TX('x', {xMid:L+2*c, baseline:T+4*c+64, size:18, color:C.ink, figW:W}));
  g.push(TX('y', {xRight:L-40, baseline:T+2*c+6, size:18, color:C.ink, figW:W}));
  return widen(SVG(W, H, g), 1.3);
}

/* ---- 6.2 figures ---------------------------------------------------------- */
/* The waiting time W = 60X: the graph, the level W = 45 and the set x <= 0.75. */
const figCdfMethod = () => pullback({ g:x => 60*x, w:45, sets:[{a:0, b:0.75, key:'out'}],
  xr:[-0.15,2.3], yr:[0,135], xticks:[0.75,2], yticks:[60,120], w2:560, h:380,
  xlabel:'x\\ (\\text{h})', ylabel:'g(x)=60x\\ (\\text{min})',
  extra:a => a.note(1.75, 45, 'w=45', {tex:true, anchor:'middle', color:C.h, fs:17, dy:-12}) });
/* An exponential of rate 1 and twice it: wider and lower, area one each. */
const figScale = () => pdf({ w:560, h:380, f:x => x>=0 ? Math.exp(-x) : 0, brk:[0],
  xr:[-0.4,6.4], yr:[0,1.15], xticks:[0,2,4,6], yticks:[0,0.5,1], xlabel:'x,\\ w', ylabel:'f_X(x),\\ f_W(w)',
  extra:a => {
    /* the density of W = 2X, dashed in green */
    const ps = []; for(let i=0;i<=200;i++){ const w = 6.4*i/200; ps.push([w, 0.5*Math.exp(-w/2)]); }
    a.poly([[-0.4,0],[0,0],[0,0.5]], {color:C.out, dash:'7 5'});
    a.poly(ps, {color:C.out, dash:'7 5'});
    Z(a);
    a.note(0.3, 0.9, 'f_X', {tex:true, color:C.in, fs:18});
    a.note(2.6, 0.32, 'f_W', {tex:true, color:C.out, fs:18});
  } });
/* The bead: densities of W = aX for a = 1, 2, 4, and P(W > 3) for a = 4. */
const bead = a => w => w>=0 && w<=a ? 3*w*w/(a*a*a) : 0;
const figExScale = () => pdf({ w:560, h:380, f:bead(4), brk:[0,4], key:'out', shade:[{a:3, b:4, key:'out'}],
  xr:[-0.3,4.7], yr:[0,3.4], xticks:[0,1,2,3,4], yticks:[0,0.75,1.5,3], xlabel:'w\\ (\\text{m})', ylabel:'f_W(w)',
  extra:ax => {
    /* the rails of length 1 and 2, each with its vertical drop at w = a */
    [[1,'in',null],[2,'mid','7 5']].forEach(([s, k, dash]) => {
      const ps = [[-0.3,0],[0,0]]; for(let i=0;i<=120;i++){ const w = s*i/120; ps.push([w, bead(s)(w)]); }
      ps.push([s,0],[4.7,0]); ax.poly(ps, {color:C[k], dash});
    });
    Z(ax);
    ax.note(1.1, 2.75, 'a=1', {tex:true, color:C.in, fs:17});
    ax.note(2.1, 1.35, 'a=2', {tex:true, color:C.mid, fs:17});
    ax.note(3.3, 1.0, 'a=4', {tex:true, anchor:'middle', color:C.out, fs:17});
  } });
/* The slack W = 10 - X: a mirrored exponential with its late tail shaded. */
const slack = w => w<=10 ? 0.25*Math.exp(-(10-w)/4) : 0;
const figMirror = () => pdf({ w:560, h:380, f:slack, brk:[10], shade:[{a:-9, b:0, key:'out'}],
  xr:[-9,12.5], yr:[0,0.3], xticks:[-5,0,5,10], yticks:[0,0.1,0.25], xlabel:'w\\ (\\text{h})', ylabel:'f_W(w)',
  extra:a => { Z(a); a.note(-3.6, 0.05, 'P(W<0)', {tex:true, anchor:'middle', color:C.out, fs:16}); } });
/* The power W = X^2: the set {x^2 <= w} inside the support (-1, 4), for
   w = 4 and then w = 0.5. */
function figSquare(v){
  const w = mix(4, 0.5, Math.min(1, Math.max(0, FRC(v)))), r = Math.sqrt(w);
  return pullback({ g:x => x*x, w, sets:[{a:Math.max(-1, -r), b:r, key:'out'}],
    xr:[-1.25,4.3], yr:[0,17.5], xticks:[-1,1,2,4], yticks:[8,16], w2:560, h:380,
    xlabel:'x\\ (\\text{mV})', ylabel:'g(x)=x^{2}',
    extra:a => a.note(3.3, w, FR(v)===0 ? 'w=4' : 'w=0.5', {tex:true, anchor:'middle', color:C.h, fs:17, dy:-12}) });
}
/* The current I = 12/R: the graph of 12/r and the level i = 0.5. */
const figRecip = () => pullback({ g:r => 12/r, w:0.5, sets:[{a:24, b:50, key:'out'}],
  xr:[17,53], yr:[0,0.75], xticks:[20,24,50], yticks:[0.24,0.6], w2:560, h:380,
  xlabel:'r\\ (\\Omega)', ylabel:'i=12/r\\ (\\text{A})',
  extra:a => a.note(40, 0.5, 'i=0.5', {tex:true, anchor:'middle', color:C.h, fs:17, dy:-12}) });

/* ---- 6.4 figures ---------------------------------------------------------- */
/* a short upward arrow drawn where a density is cut off at the top of its plot */
const cutArrow = (a, x, y0, y1, key) => {
  const X = a.sx(x), Y0 = a.sy(y0), Y1 = a.sy(y1), c = C[key || 'in'];
  a.raw(`<line x1="${f2(X)}" y1="${f2(Y0)}" x2="${f2(X)}" y2="${f2(Y1+8)}" stroke="${c}" stroke-width="2.2"/>`);
  a.raw(`<path d="M${f2(X)},${f2(Y1)} L${f2(X-5)},${f2(Y1+10)} L${f2(X+5)},${f2(Y1+10)} Z" fill="${c}"/>`);
};
/* The slot triangle and the band {X - Y <= w} for three values of w. */
function figCdf2(v){
  const wv = stop([0.5, 1, 1.5], FRC(v));
  return region({ xr:[-0.35,2.9], yr:[-0.3,2.4], xticks:[1,2], yticks:[1,2], h:400,
    parts:[Object.assign({}, SLOT), {x:[0,2], lo:t=>Math.max(0, t-wv), hi:t=>t, brk:[wv], key:'out'}],
    lines:[{pts:[[-0.1,-0.1],[2.25,2.25]], dash:'6 5'}, {pts:[[wv,0],[2,2-wv]], key:'h', width:2.6}],
    notes:[[2.3,2.2,'y=x','muted','start',15], [2.08,2-wv-0.04,'y=x-w','h','start',15]] });
}
/* A pair in the plane: the quadrant {max <= w}, then the quadrant {min > w}. */
function figMaxMin(v){
  const f = FR(v), wv = 1.8, k = f ? 'h' : 'out';
  const parts = f===0 ? [{x:[-0.6,wv], lo:-0.6, hi:wv, key:'out', outline:false}]
                      : [{x:[wv,4], lo:wv, hi:3.6, key:'h', outline:false}];
  const lines = f===0 ? [{pts:[[wv,-0.6],[wv,wv]], key:k}, {pts:[[-0.6,wv],[wv,wv]], key:k}]
                      : [{pts:[[wv,wv],[wv,3.6]], key:k}, {pts:[[wv,wv],[4,wv]], key:k}];
  return region({ xr:[-0.6,4], yr:[-0.6,3.6], xticks:[], yticks:[], h:380, parts, lines,
    dots:[{x:wv, y:wv, key:k, r:6}],
    notes:[f===0 ? [wv+0.14, wv+0.16, '(w,\\,w)', k, 'start', 16] : [wv-0.14, wv-0.42, '(w,\\,w)', k, 'end', 16],
           f===0 ? [0.55,0.55,'\\{\\max(X,Y)\\le w\\}',null,'middle',17] : [2.9,2.75,'\\{\\min(X,Y)>w\\}',null,'middle',17],
           f===0 ? [wv+0.1,-0.42,'w',null,'start',16] : [wv,-0.42,'w',null,'middle',16],
           f===0 ? [-0.3,wv+0.12,'w',null,'middle',16] : [-0.16,wv-0.07,'w',null,'end',16]] });
}
/* The 4 by 2 plate and the square below and left of (w, w): Case I, then Case II. */
function figExMax(v){
  const wv = mix(1.5, 3, Math.min(1, Math.max(0, FRC(v)))), top = Math.min(wv, 2);
  return region({ xr:[-0.5,4.7], yr:[-0.45,3.5], xticks:[1,2,3,4], yticks:[1,2,3], h:400,
    xlabel:'x\\ (\\text{cm})', ylabel:'y\\ (\\text{cm})',
    parts:[{x:[0,4], lo:0, hi:2}, {x:[0,wv], lo:0, hi:top, key:'out'}],
    lines:[{pts:[[wv,0],[wv,wv]], key:'h', dash:'6 5'}, {pts:[[0,wv],[wv,wv]], key:'h', dash:'6 5'}],
    dots:[{x:wv, y:wv, key:'h', r:6}],
    notes:[[wv+0.1, wv-0.3, '(w,\\,w)', 'h', 'start', 16], [3.55, 0.85, '\\tfrac18', null, 'middle', 17]] });
}
/* Two lifetimes: {W > 2} is the quadrant beyond (2, 2); the rest is {W <= 2}. */
const figExMin = () => region({ xr:[-0.9,8], yr:[-0.9,8], xticks:[2,4,6], yticks:[2,4,6], h:420,
  xlabel:'x\\ (\\text{years})', ylabel:'y\\ (\\text{years})',
  parts:[{x:[0,8], lo:0, hi:8, outline:false}, {x:[2,8], lo:2, hi:8, key:'h'},
         {x:[0,2], lo:0, hi:8, key:'out', outline:false}, {x:[2,8], lo:0, hi:2, key:'out', outline:false}],
  notes:[[5,5,'\\{W>2\\}',null,'middle',18], [5,0.9,'\\{W\\le2\\}',null,'middle',17]] });
/* The wedge {Y <= wX} for w = 1, then w = 4; the arrow shows y running from 0 to wx. */
function figRatio(v){
  const u = Math.min(1, Math.max(0, FRC(v))), wv = mix(1, 4, u), xa = mix(1.7, 0.5, u);
  const top = 2.6, xe = Math.min(top/wv, top);
  return region({ xr:[-0.3,2.8], yr:[-0.3,2.8], xticks:[1,2], yticks:[1,2], h:400,
    xlabel:'x\\ (\\text{h})', ylabel:'y\\ (\\text{h})',
    parts:[{x:[0,2.6], lo:0, hi:2.6, outline:false}, {x:[0,2.6], lo:0, hi:t=>Math.min(top, wv*t), brk:[top/wv], key:'out'}],
    lines:[{pts:[[0,0],[xe, wv*xe]], key:'h', width:2.4}],
    arrows:[{from:[xa,0], to:[xa,wv*xa]}],
    notes:[[xe-0.12, top-0.02, 'y=wx', 'h', 'end', 16], [mix(2.1,1.75,u), mix(0.55,0.5,u), '\\{Y\\le wX\\}', null, 'middle', 17]] });
}
/* The plate area: {xy <= w} in green and the complement {xy > w} in amber for
   w = 2 and w = 6, then the density of W, cut off near w = 0 where it grows
   without bound. */
function figProd(v){
  const f = FR(v);
  if(f===2) return pdf({ h:380, f:t=> t>0 && t<=8 ? Math.min(0.62, Math.log(8/t)/8) : 0, brk:[0,8],
    xr:[-0.6,9], yr:[0,0.74], xticks:[0,2,4,6,8], yticks:[0,0.2,0.4,0.6],
    xlabel:'w\\ (\\text{mm}^{2})', ylabel:'f_W(w)', shade:[{a:6, b:8}],
    extra:a=>cutArrow(a, 0.05, 0.62, 0.72) });
  const wv = f ? 6 : 2, xb = wv/2, hyp = [];
  for(let i=0;i<=60;i++){ const t = wv/2.6 + (4.6-wv/2.6)*i/60; hyp.push([t, wv/t]); }
  return region({ xr:[-0.5,4.8], yr:[-0.45,2.7], xticks:[1,2,3,4], yticks:[1,2], h:360,
    xlabel:'x\\ (\\text{mm})', ylabel:'y\\ (\\text{mm})',
    parts:[{x:[0,4], lo:0, hi:2}, {x:[0,4], lo:0, hi:t=>Math.min(2, wv/Math.max(t,1e-9)), brk:[xb], key:'out'},
           {x:[xb,4], lo:t=>wv/t, hi:2, key:'h'}],
    lines:[{pts:hyp, key:'h', dash:'6 5'}],
    arrows:[{from:[3.6, wv/3.6], to:[3.6, 2]}],
    notes:[[4.45, wv/4.45+0.12, 'xy=w', 'h', 'start', 15], f ? [1.5, 0.75, '\\{xy\\le w\\}', null, 'middle', 16] : [0.8, 0.5, '\\{xy\\le w\\}', null, 'middle', 16]] });
}

/* ---- 6.5 figures ---------------------------------------------------------- */
/* The unit square, the region {x + y <= w} and the part of the line x + y = w
   inside the square, for a given w. */
function sqLine(wv, o){
  const a0 = Math.max(0, wv-1), a1 = Math.min(1, wv);
  return region(Object.assign({ xr:[-0.3,1.75], yr:[-0.3,1.55], xticks:[1], yticks:[1], h:400,
    parts:[{x:[0,1], lo:0, hi:1}, {x:[0,a1], lo:0, hi:t=>Math.min(1, wv-t), brk:[a0], key:'out'}],
    /* the line x + y = w in the first quadrant, dashed outside the square */
    lines:[{pts:[[Math.max(0, wv-1.55), Math.min(1.55, wv)], [Math.min(1.75, wv), Math.max(0, wv-1.75)]], key:'h', dash:'5 5', width:1.4},
           {pts:[[a0, wv-a0], [a1, wv-a1]], key:'h', width:4}],
    notes:[[a0+0.07, wv-a0+0.07, 'x+y=w', 'h', 'start', 16]] }, o||{}));
}
const figSum = v => sqLine(stop([0.5, 1, 1.5], FRC(v)));
/* The dependent pair: the line at w = 0.6 and at w = 1.5, then the density of W. */
const fDep = t => t<0 || t>2 ? 0 : t<=1 ? (3*t*t+2*t*t*t)/5 : (3*t*t-2*t*t*t+4)/5;
function figSumDep(v){
  const f = FR(v);
  if(f===2) return pdf({ h:380, f:fDep, brk:[0,1,2], xr:[-0.3,2.4], yr:[0,1.35], xticks:[0,1,1.5,2], yticks:[0,0.5,1],
    xlabel:'w', ylabel:'f_W(w)', shade:[{a:1.5, b:2}] });
  return sqLine(f ? 1.5 : 0.6, { notes:[[f ? 0.57 : 0.4, f ? 1.07 : 0.72, 'x+y=w', 'h', 'start', 16],
    [1.1, 1.3, '\\tfrac65(x+y^{2})', null, 'start', 15]] });
}
/* The convolution integrand: f_Y(y) in blue, the flipped and slid f_X(w - y)
   dashed in green, and their product in amber with the area under it shaded. */
const convFig = (fy, fx, wv, o) => overlap(Object.assign({ fx:fy, fy:fx, w:wv, xlabel:'y', ylabel:'\\text{density}',
  axes:{zeroAxes:false}, h:380 }, o));
const unifY = t => t>=0 && t<=1 ? 1 : 0;
const expX = t => t>=0 ? Math.exp(-t) : 0;
const figConv = v => { const wv = stop([0.5, 1.5, 2.5], FRC(v));
  return convFig(unifY, expX, wv, { brkx:[0,1], brky:[0], ov:[0, Math.min(1, wv)],
    xr:[-0.02,3.6], yr:[0,1.8], xticks:[0,1,2,3], yticks:[0,0.5,1] }); };
/* X uniform (0,2) flipped and slid over Y uniform (0,1): the product is 1/2 on
   the overlap. The last frame is the density of W. */
const unifX2 = t => t>=0 && t<=2 ? 0.5 : 0;
const fTrap = t => t<0 || t>3 ? 0 : t<=1 ? t/2 : t<=2 ? 0.5 : (3-t)/2;
function figConvUnif(v){
  const f = FRC(v);
  if(f > 2.5) return pdf({ h:380, f:fTrap, brk:[0,1,2,3], xr:[-0.4,3.6], yr:[0,0.8], xticks:[0,1,2,2.5,3], yticks:[0,0.25,0.5],
    xlabel:'w', ylabel:'f_W(w)', shade:[{a:2.5, b:3}] });
  const wv = stop([0.5, 1.5, 2.5], Math.min(2, f));
  return convFig(unifY, unifX2, wv, { brkx:[0,1], brky:[0,2], ov:[Math.max(0, wv-2), Math.min(1, wv)],
    xr:[-0.02,3.4], yr:[0,1.7], xticks:[0,1,2,3], yticks:[0,0.5,1] });
}
/* The joint table of the independent pair, the cells of one w lit in green. */
function figConvPmf(v){
  const wv = FR(v);
  return ptable({ xs:[0,1,2], ys:[0,1], cells:[['0.30','0.20'],['0.18','0.12'],['0.12','0.08']],
    mx:['0.5','0.3','0.2'], my:['0.6','0.4'], total:'1', key:(i,j)=> i+j===wv ? 'out' : null, cw:110, ch:64, hw:130 });
}
/* Two stages: the triangle {x + y <= w} at w = 1.25, the convolution integrand
   at the same w, and the density of W. */
const fExpSum = t => t>0 ? 4/3*(Math.exp(-t)-Math.exp(-4*t)) : 0;
function figExpSum(v){
  const f = FR(v), wv = 1.25;
  if(f===0) return region({ xr:[-0.3,2.6], yr:[-0.3,2.1], xticks:[1,2], yticks:[1,2], h:380,
    xlabel:'x\\ (\\text{h})', ylabel:'y\\ (\\text{h})',
    parts:[{x:[0,2.6], lo:0, hi:2.1, outline:false}, {x:[0,wv], lo:0, hi:t=>wv-t, key:'out'}],
    lines:[{pts:[[0,wv],[wv,0]], key:'h', width:2.4}],
    arrows:[{from:[0.4,0], to:[0.4,wv-0.4]}],
    notes:[[0.62,0.95,'x+y=w','h','start',16]] });
  if(f===1) return convFig(t=> t>=0 ? 4*Math.exp(-4*t) : 0, expX, wv, { brkx:[0], brky:[0], ov:[0, wv],
    xr:[-0.02,2.6], yr:[0,4.6], xticks:[0,1,1.25,2], yticks:[0,1,2,3,4] });
  return pdf({ h:380, f:fExpSum, brk:[0], xr:[-0.3,5.2], yr:[0,0.74], xticks:[0,1,2,3,4,5], yticks:[0,0.2,0.4,0.6],
    xlabel:'w\\ (\\text{h})', ylabel:'f_W(w)', shade:[{a:2, b:5.2}] });
}

/* ---- galleries, the same figures and captions as the slides ------------- */
const g61 = [
  [()=>pmf(GX({ xs:[2,3,4,5,6,7,8,9,10,11,12], ps:[1,2,3,4,5,6,5,4,3,2,1].map(n=>n/36),
     key:x => x===7 ? 'out' : null, xr:[1,13], yr:[0,0.2], xticks:[2,7,12], yticks:[0,0.1],
     xlabel:'w\\ (\\text{pips})', ylabel:'P_W(w)' })),
   'Total of two fair dice, $W=X+Y$: $P_W(w)=\\tfrac{6-\\lvert w-7\\rvert}{36}$, so $P_W(7)=\\tfrac16$.'],
  [()=>pmf(GX({ xs:[2,4,5,6,10,15], ps:[0.3,0.18,0.2,0.12,0.12,0.08],
     key:x => x<=5 ? 'out' : null, xr:[0,17], yr:[0,0.36], xticks:[2,5,10,15], yticks:[0,0.2],
     xlabel:'w\\ (\\text{euros})', ylabel:'P_W(w)' })),
   'Cost $W=XY$ of $X\\in\\{1,2,3\\}$ items ($0.5,0.3,0.2$) at a price $Y\\in\\{2,5\\}$ euros ($0.6,0.4$), independent: $P(W\\le5)=0.68$.'],
  [()=>pmf(GX({ xs:[0,1,2,3], ps:[0.16,0.33,0.32,0.19],
     key:x => x===3 ? 'out' : null, xr:[-0.7,3.7], yr:[0,0.4], xticks:[0,1,2,3], yticks:[0,0.2],
     xlabel:'w\\ (\\text{counts})', ylabel:'P_W(w)', extra:Z })),
   'Larger $W=\\max(X,Y)$ of two independent sensor counts, each $0,1,2,3$ with $0.4,0.3,0.2,0.1$: $P_W(0)=0.16$, $P_W(3)=0.19$.'],
  [()=>pmf(GX({ xs:[0,1,2,3,4], ps:[0.06,0.23,0.35,0.27,0.09],
     key:x => x===2 ? 'out' : null, xr:[-0.7,4.7], yr:[0,0.42], xticks:[0,1,2,3,4], yticks:[0,0.2],
     xlabel:'w\\ (\\text{items})', ylabel:'P_W(w)', extra:Z })),
   'Items sold in a day by two shops, $W=X+Y$, with $0.2,0.5,0.3$ and $0.3,0.4,0.3$ on $0,1,2$, independent: $P_W(2)=0.35$.']
];
const g62 = [
  [()=>cdfc(GX({ F:w => w<=0 ? 0 : w>=9 ? 1 : Math.sqrt(w)/3, brk:[0,9], marks:[{x:1, key:'out'}],
     xr:[-0.8,10.5], xticks:[0,1,9], yticks:[0,0.5,1], xlabel:'w\\ (\\text{mW})', ylabel:'F_W(w)', extra:Z })),
   'Power $W=V^{2}/r_0$ in $r_0=1\\ \\text{k}\\Omega$, with $V$ uniform on $(0,3)$ V: $F_W(w)=\\sqrt w/3$ on $[0,9]$ mW, so $P(W\\le1)=\\tfrac13$.'],
  [()=>pdf(GX({ f:s => s>=30 && s<=60 ? 60/(s*s) : 0, brk:[30,60], shade:[{a:40, b:60, key:'out'}],
     xr:[24,66], yr:[0,0.08], xticks:[30,40,60], yticks:[0,0.03,0.06], xlabel:'s\\ (\\text{km/h})', ylabel:'f_S(s)' })),
   'Speed $S=30/T$ over $30$ km, with the time $T$ uniform on $(0.5,1)$ h: $f_S(s)=60/s^{2}$ on $[30,60]$ km/h, and $P(S>40)=\\tfrac12$.'],
  [()=>pdf(GX({ f:w => w>=0 && w<=2 ? 0.4 : w>2 && w<=3 ? 0.2 : 0, brk:[0,2,3], shade:[{a:0, b:1, key:'out'}],
     xr:[-0.6,3.7], yr:[0,0.5], xticks:[0,1,2,3], yticks:[0,0.2,0.4], xlabel:'w\\ (\\text{V})', ylabel:'f_W(w)', extra:Z })),
   'Full-wave rectified voltage $W=\\lvert V\\rvert$, with $V$ uniform on $(-2,3)$ V: $f_W=\\tfrac25$ on $[0,2]$ and $\\tfrac15$ on $[2,3]$, so $P(W\\le1)=\\tfrac25$.'],
  [()=>pdf(GX({ f:w => w>=120 && w<=150 ? 1/30 : 0, brk:[120,150],
     xr:[108,162], yr:[0,0.045], xticks:[120,150], yticks:[0,0.02,0.04], xlabel:'w\\ (\\text{cm})', ylabel:'f_W(w)' })),
   'A length $X$ uniform on $(1.2,1.5)$ m, written in centimetres: $W=100X$ and $f_W(w)=\\tfrac1{100}f_X\\left(\\tfrac w{100}\\right)=\\tfrac1{30}$ on $[120,150]$.']
];
const g64 = [
  [()=>cdfc(GX({ F:t=> t>0 ? (1-Math.exp(-t))*(1-Math.exp(-t/2)) : 0, brk:[0], xr:[-0.6,9.5], xticks:[0,3,6,9],
     xlabel:'w\\ (\\text{h})', ylabel:'F_W(w)', marks:[{x:3, key:'out'}] })),
   'Two machines finish independent jobs with exponential times of means $1$ h and $2$ h: $F_{W}(w)=(1-e^{-w})(1-e^{-w/2})$ for the later one. Both are done by $3$ h with probability $\\approx0.7382$.'],
  [()=>pdf(GX({ f:t=> t>=0 ? Math.exp(-t/6)/6 : 0, brk:[0], xr:[-2,31], yr:[0,0.2], xticks:[0,5,10,20,30], yticks:[0,0.1],
     xlabel:'w\\ (\\text{min})', ylabel:'f_W(w)', shade:[{a:0, b:5}] })),
   'Two independent alarms with exponential times of means $10$ and $15$ min. The first rings at $W$ with $f_W=\\tfrac16e^{-w/6}$, and within $5$ min with probability $\\approx0.5654$.'],
  [()=>region(GX({ xr:[-3,35], yr:[-1.6,13], xticks:[10,20,30], yticks:[10], xlabel:'x\\ (\\text{mm})', ylabel:'y\\ (\\text{mm})',
     parts:[{x:[0,30], lo:0, hi:10}, {x:[0,30], lo:0, hi:t=>Math.min(10, 100/Math.max(t,1e-9)), brk:[10], key:'out'}],
     notes:[[22,6.4,'xy>100',null,'middle',15]] })),
   'A plate with sides uniform on $(0,30)$ and $(0,10)$ mm, independent. The area is at most $100\\ \\text{mm}^{2}$ with probability $\\tfrac13(1+\\ln3)\\approx0.6995$.'],
  [()=>region(GX({ xr:[-7,68], yr:[-9,68], xticks:[20,40], yticks:[20,40], xlabel:'x\\ (\\text{min})', ylabel:'y\\ (\\text{min})',
     parts:[{x:[0,60], lo:0, hi:60, outline:false}, {x:[0,60], lo:0, hi:t=>Math.min(60, 2*t), brk:[30], key:'out'}],
     notes:[[46,18,'y\\le2x',null,'middle',15]] })),
   'Times $X$ and $Y$ of two routes, independent exponentials of equal mean. The ratio $W=Y/X$ has $F_W(w)=\\tfrac w{1+w}$, so $P(Y\\le2X)=\\tfrac23$.']
];
const g65 = [
  [()=>pdf(GX({ f:t=> t>=0 ? (Math.exp(-t/6)-Math.exp(-t/4))/2 : 0, brk:[0], xr:[-2,42], yr:[0,0.09], xticks:[0,10,20,30,40], yticks:[0,0.04,0.08],
     xlabel:'w\\ (\\text{min})', ylabel:'f_W(w)', shade:[{a:10, b:42}] })),
   'Waiting in two queues, independent exponentials of means $4$ and $6$ min: $f_W=\\tfrac12(e^{-w/6}-e^{-w/4})$, and $P(W>10)\\approx0.4025$.'],
  [()=>pdf(GX({ f:t=> t<2 || t>6 ? 0 : t<=4 ? (t-2)/4 : (6-t)/4, brk:[2,4,6], xr:[0,7.2], yr:[0,0.64], xticks:[2,4,6], yticks:[0,0.25,0.5],
     xlabel:'w\\ (\\text{ms})', ylabel:'f_W(w)', shade:[{a:5, b:6}] })),
   'Two pipeline stages, each uniform on $(1,3)$ ms, independent: $f_W=\\tfrac{w-2}4$ up to $4$ ms and $\\tfrac{6-w}4$ after, and $P(W>5)=\\tfrac18$.'],
  [()=>pdf(GX({ f:t=> t<78 || t>81 ? 0 : t<=79 ? (t-78)/2 : t<=80 ? 0.5 : (81-t)/2, brk:[78,79,80,81], xr:[77,82], yr:[0,0.66], xticks:[78,79,80,81], yticks:[0,0.25,0.5],
     xlabel:'w\\ (\\text{cm})', ylabel:'f_W(w)', shade:[{a:78, b:79}] })),
   'Two rods of lengths uniform on $(49,51)$ and $(29,30)$ cm, independent. The total has $f_W=\\tfrac{w-78}2$, then $\\tfrac12$, then $\\tfrac{81-w}2$, and $P(W\\le79)=\\tfrac14$.'],
  [()=>pdf(GX({ f:t=> t>=0.8 ? 2.5*Math.exp(-2.5*(t-0.8)) : 0, brk:[0.8], xr:[-0.2,4.2], yr:[0,2.9], xticks:[0,0.8,1.6,3,4], yticks:[0,1,2],
     xlabel:'w\\ (\\text{s})', ylabel:'f_W(w)', shade:[{a:1.6, b:4.2}] })),
   'A fixed delay of $0.8$ s plus an exponential delay $Y$ of mean $0.4$ s. Adding a constant shifts the density: $f_W(w)=f_Y(w-0.8)=2.5e^{-2.5(w-0.8)}$ for $w\\ge0.8$, and $P(W>1.6)=e^{-2}\\approx0.1353$.']
];

/* ---- 6.6 summary ---------------------------------------------------------- */
/* The chapter as a chain of steps, top to bottom. */
function figChain(){
  const it = [], bw = 320, bh = 46, x = 30, gap = 58, y0 = 14;
  const steps = [['\\text{An event about }W\\text{: }\\{W\\le w\\}','6.1, 6.2'],
                 ['\\text{The same event about }X\\text{ or }(X,Y)','6.2, 6.4'],
                 ['F_W\\text{ piece by piece in }w','6.2, 6.4'],
                 ['f_W=F_W\'\\text{, or the convolution}','6.5'],
                 ['\\text{Checks: no jump, area one}','6.2, 6.4, 6.5']];
  steps.forEach(([nm,sec],i)=>{
    const y = y0 + i*gap;
    it.push({t:'box',x,y,w:bw,h:bh,label:'',color:i===0?C.out:null});
    it.push({t:'text',x:x+bw/2,y:y+bh/2+3,label:nm,fs:16,color:C.ink,tex:true});
    it.push({t:'text',x:x+bw+22,y:y+bh/2+3,label:'\\text{Section '+sec+'}',fs:14,anchor:'start',tex:true});
    if(i<steps.length-1) it.push({t:'arrow',x1:x+bw/2,y1:y+bh,x2:x+bw/2,y2:y+gap});
  });
  return widen(P.blocks({w:560,h:y0+(steps.length-1)*gap+bh+12,items:it}), 1.35);
}

/* A project card: aim, what it practises, the steps and what to look for. */
const project = (hd, aim, learn, steps, look) => ({t:'box', kind:'def', hd,
  html: aim + '<br><b>Practises:</b> ' + learn.join(' ') + '<ol>' + steps.map(s=>`<li>${s}</li>`).join('') + '</ol><b>Look for:</b> ' + look});

window.C6 = [

/* ================= CHAPTER 6 ================= */
{t:'h1', num:'CHAPTER 6', text:'Probability models of derived random variables'},
{t:'p', lead:true, text:'A voltage $V$ is measured, but the power $V^{2}/r_0$ heats the resistor. Two jobs run, and we wait for the later one. How do we find the model of the new number?'},
{t:'p', text:'A derived random variable is a number computed from random variables that already have a model. Chapter 3 found the PMF of $g(X)$ for a discrete $X$. This chapter finds the model of $W=g(X)$ for a continuous $X$, and of $W=g(X,Y)$ for a pair.'},
{t:'p', text:'The new variable is called $W$, because $Y$ already names the second variable of a pair. Its model is written $S_W$, $P_W$, $F_W$ and $f_W$, as in Chapters 3 and 4.'},
{t:'fig', svg:()=>narrow(figOpen(),62), cap:'The power $W=V^{2}$ of a voltage, with $r_0=1$, the level $w$ and the set $\\{V^{2}\\le w\\}$ on the $v$-axis. The event about $W$ is an event about $V$.', short:'The power of a voltage and the set below a level.'},
{t:'p', text:'Two results carry through the chapter. First, write $F_W(w)=P(W\\le w)$ as an event about the old variables, then differentiate. Second, the maximum, the minimum and the sum of two random variables are the functions met most often.'},

/* ---------------------------------------------------------------- 6.1 */
{t:'h2', num:'6.1', text:'PMF of a function of two discrete random variables'},

{t:'h3', text:'The PMF of a function of two variables'},
{t:'p', text:'Two discrete random variables $X$ and $Y$ give a third one, $W=g(X,Y)$. Examples are a total $X+Y$, a revenue $XY$ and the larger value $\\max(X,Y)$.'},
{t:'p', text:'Each cell $(x,y)$ of the joint PMF gives one value $g(x,y)$. The range $S_W$ is the set of these values over the cells with positive probability.'},
{t:'p', text:'The event $\\{W=w\\}$ happens exactly when the pair lands in a cell with $g(x,y)=w$. So it is the union of the events $\\{X=x,Y=y\\}$ over those cells.'},
{t:'eq', tex:'\\{W=w\\}=\\bigcup_{(x,y):\\,g(x,y)=w}\\{X=x,\\;Y=y\\}'},
{t:'p', text:'These events are mutually exclusive, so Axiom 3 adds their probabilities. This is the rule of Chapter 3 for $g(X)$, now with two arguments.'},
{t:'eqbox', cap:'PMF of $W=g(X,Y)$', tex:'P_W(w)=\\sum_{(x,y):\\,g(x,y)=w}P_{X,Y}(x,y)'},
{t:'box', kind:'def', hd:'Derived random variable', html:'A <b>derived random variable</b> $W=g(X,Y)$ is a function of random variables that already have a model. Its PMF adds the joint PMF over every cell that gives the value $w$.'},
{t:'fig', svg:()=>narrow(figTable2(),56), cap:'A joint PMF with $x$ in the rows and $y$ in the columns. The three green cells have $x+y=2$ and make up the event $\\{X+Y=2\\}$.', short:'The cells of one value of a sum.'},
{t:'p', text:'For $W=X+Y$ in the figure, three cells lie on the line $x+y=2$: $(0,2)$, $(1,1)$ and $(2,0)$.'},
{t:'eq', tex:'P_W(2)=P_{X,Y}(0,2)+P_{X,Y}(1,1)+P_{X,Y}(2,0)=0.15+0.20+0.05=0.40'},
{t:'p', text:'For example, only the cell $(0,0)$ gives $W=0$, so $P_W(0)=0.10$. The full PMF of $W$ on $0,1,2,3,4$ is $0.10$, $0.15$, $0.40$, $0.25$ and $0.10$, which adds to $1$.'},
{t:'box', kind:'err', hd:'Common error', html:'Read $P_W(2)$ from the single cell $(1,1)$, which gives $0.20$. Every cell with $x+y=2$ counts, so $P_W(2)=0.40$.'},

{t:'h3', text:'Boxes sold and revenue'},
{t:'p', text:'This example finds the PMF of a product of two dependent variables. Several cells give the same revenue, so their probabilities merge.'},
{t:'figrow', n:2, items:[
 {svg:()=>figMerge({frame:0}), cap:'Frame 1: boxes sold $X$ in the rows and price $Y$ in the columns. Amber: the row $X=0$, which gives $W=0$. Green: the two cells with $W=10$.', short:'The bakery table coloured by revenue.'},
 {svg:()=>figMerge({frame:1}), cap:'Frame 2: the PMF of the revenue $W=XY$, with $P_W(10)=0.30$ in green and $P_W(0)=0.20$ in amber.', short:'The PMF of the revenue.'}
]},
{t:'ex', hd:'Example 6.1 — boxes sold and revenue', rows:[
 ['Given','A bakery sells $X\\in\\{0,1,2,3\\}$ boxes in an hour. A box costs $Y=5$ or $Y=10$ euros, by the offer of the hour. The joint PMF has the rows $(0.08,0.12)$, $(0.15,0.10)$, $(0.20,0.15)$ and $(0.12,0.08)$ for $x=0,1,2,3$. The revenue is $W=XY$ euros.'],
 ['Find','$S_W$, $P_W$ and $E[W]$.'],
 ['Method','Write $g(x,y)=xy$ in every cell. Then add the cells that share a value, as the rule for $P_W$ says.'],
 ['Solution','The eight products are $0,0$ in the row $x=0$, then $5,10$, then $10,20$, then $15,30$. So $S_W=\\{0,5,10,15,20,30\\}$. Two values come from more than one cell. $$\\begin{aligned}P_W(0)&=P_{X,Y}(0,5)+P_{X,Y}(0,10)=0.08+0.12=0.20\\\\P_W(10)&=P_{X,Y}(1,10)+P_{X,Y}(2,5)=0.10+0.20=0.30\\end{aligned}$$ Each other value comes from one cell: $P_W(5)=0.15$, $P_W(15)=0.12$, $P_W(20)=0.15$ and $P_W(30)=0.08$. The expected value sums over $S_W$. $$\\begin{aligned}E[W]&=0(0.20)+5(0.15)+10(0.30)+15(0.12)+20(0.15)+30(0.08)\\\\&=0+0.75+3+1.8+3+2.4=10.95\\end{aligned}$$ So $E[W]=10.95$ euros.'],
 ['Check','The six probabilities add to $0.20+0.15+0.30+0.12+0.15+0.08=1$. The rule for $E[g(X,Y)]$ of Chapter 5 sums over the eight cells instead. It gives $5(0.15)+10(0.10)+10(0.20)+20(0.15)+15(0.12)+30(0.08)=10.95$ as well.']
]},
{t:'box', kind:'err', hd:'Common error', html:'List $W=10$ with one cell, $0.10$ or $0.20$. The two cells merge into $0.30$, as the whole row $X=0$ merges into $W=0$.'},

{t:'h3', text:'The sum and difference of two picks'},
{t:'p', text:'This example takes the two picks of Chapter 5 and finds the PMF of their sum and of their difference. Chapter 5 found $E[X+Y]$ and $\\operatorname{Var}[X+Y]$ without that PMF.'},
{t:'figrow', n:2, items:[
 {svg:()=>figPicksW({frame:0}), cap:'Frame 1: the PMF of $W=X+Y$ for the two picks.', short:'The PMF of the sum of two picks.'},
 {svg:()=>figPicksW({frame:1}), cap:'Frame 2: the picks in the plane. The three green points on $y=x$ give $X-Y=0$, and the amber point gives $X-Y=1$.', short:'The difference of two picks in the plane.'}
]},
{t:'ex', hd:'Example 6.2 — the sum and difference of two picks', rows:[
 ['Given','A robot arm tries two picks, as in Chapter 5. $X$ counts the successes and $Y$ the successes before the first failure. $P_{X,Y}$ is $0.04$ at $(0,0)$, $0.16$ at $(1,0)$ and at $(1,1)$, and $0.64$ at $(2,2)$.'],
 ['Find','$P_W$, $E[W]$ and $\\operatorname{Var}[W]$ for $W=X+Y$. Then $P_W$ for $W=X-Y$.'],
 ['Method','Compute $x+y$ and $x-y$ at each of the four points. Each point gives a different sum, so no cells merge for $X+Y$.'],
 ['Solution','The sums at the four points are $0$, $1$, $2$ and $4$. $$P_W(0)=0.04,\\quad{P_W(1)}=0.16,\\quad{P_W(2)}=0.16,\\quad{P_W(4)}=0.64$$ The moments come from this PMF. $$\\begin{aligned}E[W]&=1(0.16)+2(0.16)+4(0.64)=3.04\\\\E[W^{2}]&=1(0.16)+4(0.16)+16(0.64)=11.04\\\\\\operatorname{Var}[W]&=E[W^{2}]-(E[W])^{2}=11.04-9.2416=1.7984\\end{aligned}$$ For $W=X-Y$, the four points give $0$, $1$, $0$ and $0$. Three points merge into $P_W(0)=0.04+0.16+0.64=0.84$, and $P_W(1)=0.16$.'],
 ['Check','Both PMFs add to $1$. These are the values $E[X+Y]=3.04$ and $\\operatorname{Var}[X+Y]=1.7984$ of Chapter 5. No negative difference occurs, because $Y\\le X$ at every point.']
]},
{t:'box', kind:'err', hd:'Common error', html:'Use $\\sum_kP_X(k)P_Y(k)$ for $P(X=Y)$. That product form needs independence. The marginals $(0.04,0.32,0.64)$ and $(0.2,0.16,0.64)$ give $0.4688$, not $0.84$.'},

{t:'h3', text:'The larger and the smaller of two draws'},
{t:'p', text:'This example finds the PMF of the maximum and of the minimum of two independent draws. Each pair is equally likely, so each PMF value is a count of cells.'},
{t:'figrow', n:2, items:[
 {svg:()=>figMinMax({frame:0}), cap:'Frame 1: the $16$ pairs, each labelled with $\\max(x,y)$. The green L-shaped band holds the seven pairs with maximum $4$.', short:'The maximum of two draws.'},
 {svg:()=>figMinMax({frame:1}), cap:'Frame 2: the same pairs labelled with $\\min(x,y)$. The green band holds the seven pairs with minimum $1$.', short:'The minimum of two draws.'}
]},
{t:'ex', hd:'Example 6.3 — the larger and the smaller of two draws', rows:[
 ['Given','Two independent draws $X$ and $Y$, each uniform on $\\{1,2,3,4\\}$. Each of the $16$ pairs has probability $\\tfrac1{16}$.'],
 ['Find','The PMFs of $\\max(X,Y)$ and $\\min(X,Y)$, and their expected values.'],
 ['Method','The pairs with maximum $m$ form an L-shaped band in the grid. Count its cells, then divide by $16$. Do the same for the minimum.'],
 ['Solution','The maximum is $m$ when one draw is $m$ and the other is at most $m$. The band has $m$ cells in its row and $m$ in its column, with the corner $(m,m)$ in both. $$P(\\max(X,Y)=m)=\\frac{m+m-1}{16}=\\frac{2m-1}{16},\\quad{m}=1,2,3,4$$ The minimum is $m$ when one draw is $m$ and the other is at least $m$. Each arm of that band has $5-m$ cells. $$P(\\min(X,Y)=m)=\\frac{2(5-m)-1}{16}=\\frac{9-2m}{16},\\quad{m}=1,2,3,4$$ So $P_{\\max}$ is $\\tfrac1{16},\\tfrac3{16},\\tfrac5{16},\\tfrac7{16}$ and $P_{\\min}$ is $\\tfrac7{16},\\tfrac5{16},\\tfrac3{16},\\tfrac1{16}$. $$\\begin{aligned}E[\\max(X,Y)]&=\\frac{1(1)+2(3)+3(5)+4(7)}{16}=\\frac{50}{16}=3.125\\\\E[\\min(X,Y)]&=\\frac{1(7)+2(5)+3(3)+4(1)}{16}=\\frac{30}{16}=1.875\\end{aligned}$$'],
 ['Check','Each PMF adds to $\\tfrac{16}{16}=1$. For every pair $\\max(x,y)+\\min(x,y)=x+y$, so $E[\\max]+E[\\min]=E[X]+E[Y]=2.5+2.5=5$. Indeed $3.125+1.875=5$.']
]},
{t:'box', kind:'err', hd:'Common error', html:'Write $P(\\max(X,Y)=m)=P(X=m)P(Y=m)=\\tfrac1{16}$. That is the corner cell $(m,m)$ only. These four values add to $\\tfrac14$, not $1$.'},

{t:'h3', text:'Functions of two counts around us'},
{t:'box', kind:'def', hd:'Add the cells', html:'Each stem collects every pair $(x,y)$ with $g(x,y)=w$. Its height is the sum of their probabilities.'},
...gallery(g61),
{t:'box', kind:'warn', hd:'Units on the axis', html:'$W$ carries the unit of what it measures: pips, euros, counts or items. A value of $P_W$ has none.'},

/* ---------------------------------------------------------------- 6.2 */
{t:'h2', num:'6.2', text:'Functions yielding continuous random variables'},

{t:'h3', text:'The CDF method'},
{t:'p', text:'Now $X$ is continuous and $W=g(X)$. This section takes functions $g$ for which $W$ is continuous too. Then a single value of $W$ has probability $0$, so the rule of Section 6.1 gives nothing. The CDF of $W$ still has a meaning.'},
{t:'p', text:'The event $\\{W\\le w\\}$ is the event $\\{g(X)\\le w\\}$. That is a set of values of $X$, and its probability comes from the model of $X$.'},
{t:'eqbox', cap:'The CDF method', tex:'\\begin{aligned}&\\text{Step 1:}\\quad F_W(w)=P(W\\le w)=P\\big(g(X)\\le w\\big)\\\\&\\text{Step 2:}\\quad f_W(w)=\\frac{dF_W(w)}{dw}\\quad\\text{where the derivative exists}\\end{aligned}'},
{t:'p', text:'Step 1 is done one case of $w$ at a time, because the set $\\{x:g(x)\\le w\\}$ can change shape as $w$ moves. The result is $F_W$ written in pieces of $w$.'},
{t:'box', kind:'warn', hd:'Two checks', html:'Where two pieces of $F_W$ meet, both give the same value, so $F_W$ has no jump. The density found in step 2 has area $1$.'},
{t:'p', text:'A waiting time $X$ is uniform on $(0,2)$ hours, and $W=60X$ is the same time in minutes. The range of $W$ is $[0,120]$.'},
{t:'fig', svg:()=>narrow(figCdfMethod(),58), cap:'The graph of $g(x)=60x$ and the level $W=45$. The level meets the graph at $x=0.75$, so $\\{W\\le45\\}$ is the green set $0\\le X\\le0.75$.', short:'The CDF method for a waiting time.'},
{t:'p', text:'For $0\\le w\\le120$, the event $\\{60X\\le w\\}$ is $\\{X\\le w/60\\}$. The density of $X$ is $\\tfrac12$ on $(0,2)$.'},
{t:'eq', tex:'\\begin{aligned}F_W(w)&=P(60X\\le w)\\\\&=P\\left(X\\le\\tfrac w{60}\\right)\\\\&=\\int_0^{w/60}\\tfrac12\\,dx=\\frac w{120},\\quad0\\le w\\le120\\end{aligned}'},
{t:'eq', tex:'f_W(w)=\\frac{d}{dw}\\,\\frac w{120}=\\frac1{120},\\quad0<w<120'},
{t:'p', text:'Below $0$ the CDF is $0$, and above $120$ it is $1$. The middle piece meets both without a jump, since $F_W(0)=0$ and $F_W(120)=1$. The area under $f_W$ is $120\\times\\tfrac1{120}=1$.'},
{t:'p', text:'For example, $P(W>45)=1-F_W(45)=1-\\tfrac{45}{120}=\\tfrac58$.'},
{t:'box', kind:'err', hd:'Common error', html:'Translate $\\{W\\le w\\}$ into $\\{X\\le w\\}$. The set of $x$ comes from $g(x)\\le w$, here $x\\le w/60$. The wrong set gives $P(W>45)=P(X>45)=0$.'},

{t:'h3', text:'Scaling and shifting'},
{t:'p', text:'A change of unit multiplies a random variable by a constant, and a change of origin adds one. The CDF method gives both rules.'},
{t:'p', text:'Take $W=aX$ with $a>0$. Dividing by a positive $a$ keeps the inequality, so the event about $W$ becomes an event about $X$.'},
{t:'eq', tex:'F_W(w)=P(aX\\le w)=P\\left(X\\le\\tfrac wa\\right)=F_X\\left(\\tfrac wa\\right)'},
{t:'p', text:'The chain rule gives the derivative. The inner function $w/a$ has the derivative $1/a$.'},
{t:'eq', tex:'f_W(w)=\\frac{d}{dw}F_X\\left(\\tfrac wa\\right)=\\frac1a\\,f_X\\left(\\tfrac wa\\right)'},
{t:'p', text:'For $a<0$, dividing by $a$ turns the inequality round. $X$ is continuous, so $P(X=w/a)=0$, and the events $X\\ge w/a$ and $X>w/a$ have the same probability.'},
{t:'eq', tex:'\\begin{aligned}F_W(w)&=P(aX\\le w)=P\\left(X\\ge\\tfrac wa\\right)=1-F_X\\left(\\tfrac wa\\right)\\\\f_W(w)&=-\\frac1a\\,f_X\\left(\\tfrac wa\\right)=\\frac1{\\lvert a\\rvert}\\,f_X\\left(\\tfrac wa\\right)\\end{aligned}'},
{t:'p', text:'A shift $W=X+b$ moves every value by $b$. The event $\\{X+b\\le w\\}$ is $\\{X\\le w-b\\}$, so $F_W(w)=F_X(w-b)$.'},
{t:'eqbox', cap:'Scale and shift', tex:'\\begin{aligned}W=aX,\\ a\\ne0:&\\quad f_W(w)=\\frac1{\\lvert a\\rvert}\\,f_X\\left(\\frac wa\\right)\\\\W=X+b:&\\quad F_W(w)=F_X(w-b),\\quad f_W(w)=f_X(w-b)\\end{aligned}'},
{t:'fig', svg:()=>narrow(figScale(),58), cap:'$X$ exponential of rate $1$ in blue, and $W=2X$ dashed in green. The density of $W$ is twice as wide and half as high. Both areas are $1$.', short:'An exponential density and twice it.'},
{t:'p', text:'Take $X$ exponential of rate $\\lambda$ and $a>0$. The rule gives $f_W(w)=\\tfrac1a\\lambda e^{-\\lambda w/a}=\\tfrac\\lambda ae^{-(\\lambda/a)w}$ for $w\\ge0$. So $aX$ is exponential of rate $\\lambda/a$.'},
{t:'p', text:'For example, $W=2X$ with $\\lambda=1$ is exponential of rate $\\tfrac12$. Its density starts at $f_W(0)=\\tfrac12f_X(0)=\\tfrac12$, half the height of $f_X$.'},
{t:'p', text:'Take $X$ Gaussian $(\\mu,\\sigma)$ and $a\\ne0$. The rule gives the density below, after $(w/a-\\mu)^{2}$ is written as $(w-a\\mu)^{2}/a^{2}$.'},
{t:'eq', tex:'f_W(w)=\\frac1{\\lvert a\\rvert}\\cdot\\frac1{\\sigma\\sqrt{2\\pi}}e^{-(w/a-\\mu)^{2}/(2\\sigma^{2})}=\\frac1{\\lvert a\\rvert\\sigma\\sqrt{2\\pi}}e^{-(w-a\\mu)^{2}/(2a^{2}\\sigma^{2})}'},
{t:'p', text:'This is the Gaussian $(a\\mu,\\lvert a\\rvert\\sigma)$ density. A shift by $b$ then gives the Gaussian $(a\\mu+b,\\lvert a\\rvert\\sigma)$, the rule that Chapter 4 stated for $aX+b$.'},
{t:'box', kind:'err', hd:'Common error', html:'Leave out the factor $\\tfrac1{\\lvert a\\rvert}$ and write $f_W(w)=f_X(w/a)$. The area under that curve is $\\lvert a\\rvert$, not $1$.'},

{t:'h3', text:'A bead on a longer rail'},
{t:'p', text:'This example scales a density that is not uniform, then reads a probability from the CDF.'},
{t:'fig', svg:()=>narrow(figExScale(),58), cap:'The density of $W=aX$ for $a=1$ in blue, $a=2$ in violet and $a=4$ in green. Each peak $3/a$ sits at $w=a$. The green area is $P(W>3)$ for $a=4$.', short:'A bead on rails of three lengths.'},
{t:'ex', hd:'Example 6.4 — a bead on a longer rail', rows:[
 ['Given','A bead stops at $X$ m along a one-metre rail, with $f_X(x)=3x^{2}$ on $[0,1]$. On a rail of length $a$ m it stops at $W=aX$.'],
 ['Find','$f_W$ for any $a>0$. Then $F_W$, $P(W>3)$ and $E[W]$ for $a=4$.'],
 ['Method','The range of $W$ is $[0,a]$. Write $\\{aX\\le w\\}$ as $\\{X\\le w/a\\}$ and integrate $f_X$, then differentiate.'],
 ['Solution','For $0\\le w\\le a$, the event is $X\\le w/a$. $$F_W(w)=\\int_0^{w/a}3x^{2}\\,dx=\\Big[x^{3}\\Big]_0^{w/a}=\\frac{w^{3}}{a^{3}}$$ Below $0$ the CDF is $0$, and above $a$ it is $1$. The derivative gives the density. $$f_W(w)=\\frac{d}{dw}\\,\\frac{w^{3}}{a^{3}}=\\frac{3w^{2}}{a^{3}},\\quad0<w<a$$ This is $\\tfrac1af_X(w/a)=\\tfrac1a\\cdot3(w/a)^{2}$, as the scaling rule says. For $a=4$, $F_W(w)=w^{3}/64$ on $[0,4]$. $$P(W>3)=1-F_W(3)=1-\\frac{27}{64}=\\frac{37}{64}\\approx0.5781$$ The mean is a polynomial integral. $$E[W]=\\int_0^4w\\cdot\\frac{3w^{2}}{64}\\,dw=\\Big[\\frac{3w^{4}}{256}\\Big]_0^4=3$$ So $E[W]=3$ m.'],
 ['Check','The CDF is $0$ at $w=0$ and $1$ at $w=4$, with no jump. Linearity gives the mean a second way: $E[W]=4E[X]=4\\int_0^13x^{3}\\,dx=4\\cdot\\tfrac34=3$. The peaks $3/a$ are $3$, $1.5$ and $0.75$ for $a=1,2,4$.']
]},
{t:'box', kind:'err', hd:'Common error', html:'Forget $\\tfrac1a$ and write $f_W(w)=f_X(w/a)=3w^{2}/a^{2}$. For $a=4$ its area is $4$, not $1$.'},

{t:'h3', text:'The slack before a deadline'},
{t:'p', text:'This example uses a negative scale and a shift. The inequality turns round, and the range of $W$ runs downward without end.'},
{t:'fig', svg:()=>narrow(figMirror(),58), cap:'The density of the slack $W=10-X$. It rises to $\\tfrac14$ at $w=10$ and is $0$ beyond. The green area is $P(W<0)$, the chance that the task is late.', short:'The slack before a deadline.'},
{t:'ex', hd:'Example 6.5 — the slack before a deadline', rows:[
 ['Given','A task is due at hour $10$. Its processing time $X$ is exponential with mean $4$ h, so $F_X(x)=1-e^{-x/4}$ for $x\\ge0$. The slack is $W=10-X$ h, and $W<0$ means the task is late.'],
 ['Find','The range of $W$, $F_W$, $f_W$, $P(W<0)$, $F_W(6)$ and $E[W]$.'],
 ['Method','$X$ takes every value $x\\ge0$, so $W$ takes every value $w\\le10$. Write $\\{10-X\\le w\\}$ as an event about $X$, with the inequality turned round.'],
 ['Solution','Moving $X$ to the right side gives $X\\ge10-w$. For $w\\le10$ this is an exponential tail. $$\\begin{aligned}F_W(w)&=P(10-X\\le{w})=P(X\\ge10-w)\\\\&=1-F_X(10-w)=e^{-(10-w)/4},\\quad{w}\\le10\\end{aligned}$$ For $w>10$, the event holds for every $X\\ge0$, so $F_W(w)=1$. The derivative gives the density. $$f_W(w)=\\frac{d}{dw}e^{-(10-w)/4}=\\tfrac14e^{-(10-w)/4},\\quad{w}<10$$ It is $0$ for $w>10$. It jumps at $w=10$. There the CDF has no derivative, and one point changes no probability. $X$ is continuous, so $P(W<0)=F_W(0)$. $$P(W<0)=F_W(0)=e^{-10/4}=e^{-5/2}\\approx0.08208$$ Also $F_W(6)=e^{-4/4}=e^{-1}\\approx0.3679$. Linearity gives $E[W]=10-E[X]=10-4=6$ h.'],
 ['Check','At $w=10$, $F_W(10)=e^{0}=1$, which meets the piece $F_W=1$ with no jump. The area is $\\int_{-\\infty}^{10}\\tfrac14e^{-(10-w)/4}\\,dw=\\big[e^{-(10-w)/4}\\big]_{-\\infty}^{10}=1-0=1$.']
]},
{t:'box', kind:'err', hd:'Common error', html:'Write $F_W(w)=F_X(10-w)$. With a negative scale the event is $X\\ge10-w$, so $F_W(w)=1-F_X(10-w)$. The wrong form gives $F_W(10)=F_X(0)=0$ at the top of the range.'},

{t:'h3', text:'The power of a signal sample'},
{t:'p', text:'This example squares a variable whose range spans $0$. Two values of $x$ give the same $w$, so the set $\\{x^{2}\\le w\\}$ needs care.'},
{t:'figrow', n:2, items:[
 {svg:()=>figSquare({frame:0}), cap:'Frame 1: $w=4$. The set $\\{x^{2}\\le4\\}$ inside the support is $[-1,2]$, cut off at $x=-1$.', short:'The set below the level 4.'},
 {svg:()=>figSquare({frame:1}), cap:'Frame 2: $w=0.5$. The set is $[-\\sqrt w,\\sqrt w]$, with both ends inside the support.', short:'The set below the level 0.5.'}
]},
{t:'ex', hd:'Example 6.6 — the power of a signal sample', rows:[
 ['Given','A signal sample $X$ is uniform on $(-1,4)$ mV across $1\\ \\Omega$, so $f_X=\\tfrac15$ on $(-1,4)$. Its power is $W=X^{2}$ in $\\mu$W.'],
 ['Find','The range of $W$, $F_W$, $f_W$, $P(W\\le4)$ and $E[W]$.'],
 ['Method','$x^{2}\\le w$ means $-\\sqrt w\\le x\\le\\sqrt w$. Cut this interval to the support $(-1,4)$. The cut changes when $\\sqrt w$ passes $1$, so there are two cases.'],
 ['Solution','$x^{2}$ is $0$ at $x=0$ and $16$ at $x=4$, so $S_W=[0,16]$. For $0\\le w\\le1$, both ends $\\pm\\sqrt w$ lie inside the support. $$F_W(w)=P(-\\sqrt{w}\\le{X}\\le\\sqrt{w})=\\frac{2\\sqrt{w}}5$$ For $1\\le w\\le16$, the left end $-\\sqrt w$ lies below $-1$, so the interval starts at $-1$. $$F_W(w)=P(-1\\le{X}\\le\\sqrt{w})=\\frac{\\sqrt{w}+1}5$$ Below $0$ the CDF is $0$, and above $16$ it is $1$. The derivative of $\\sqrt w$ is $1/(2\\sqrt w)$. $$f_W(w)=\\begin{cases}\\dfrac1{5\\sqrt{w}},&0<w<1\\\\[6pt]\\dfrac1{10\\sqrt{w}},&1<w<16\\end{cases}$$ So $P(W\\le4)=F_W(4)=\\tfrac{2+1}5=\\tfrac35$. The mean from $f_W$ uses only powers of $w$. $$E[W]=\\int_0^1\\frac{w}{5\\sqrt{w}}\\,dw+\\int_1^{16}\\frac{w}{10\\sqrt{w}}\\,dw=\\frac2{15}+\\frac{63}{15}=\\frac{13}3$$'],
 ['Check','Both pieces give $\\tfrac25$ at $w=1$, so there is no jump. $F_W(0)=0$ and $F_W(16)=1$. At $w=1$ the CDF has no derivative. $f_W$ grows without bound near $w=0$. The rule for $E[g(X)]$ gives the mean a second way: $E[X^{2}]=\\int_{-1}^{4}\\tfrac{x^{2}}5\\,dx=\\tfrac{64+1}{15}=\\tfrac{13}3$.']
]},
{t:'box', kind:'err', hd:'Common error', html:'Write $F_W(w)=F_X(\\sqrt w)$. For $0<w<1$ that also counts $X<-\\sqrt w$, outside the set $\\{x^{2}\\le w\\}$. At $w=\\tfrac14$ it gives $F_X(\\tfrac12)=\\tfrac3{10}$ instead of $F_W(\\tfrac14)=\\tfrac15$.'},

{t:'h3', text:'The current through a random resistor'},
{t:'p', text:'This example takes the reciprocal of a positive variable. A reciprocal turns an inequality round, so the set of $r$ lies above a value, not below it.'},
{t:'fig', svg:()=>narrow(figRecip(),58), cap:'The graph of $i=12/r$ and the level $i=0.5$. The curve lies below the level for $r\\ge24$, so $\\{I\\le0.5\\}$ is the green set $24\\le R\\le50$.', short:'The current through a random resistor.'},
{t:'ex', hd:'Example 6.7 — the current through a random resistor', rows:[
 ['Given','A resistor $R$ is uniform on $(20,50)\\ \\Omega$, so $f_R=\\tfrac1{30}$ there. It sits across a $12$ V source, so the current is $I=12/R$ A.'],
 ['Find','The range of $I$, $F_I$, $f_I$, $P(I>0.5)$ and $E[I]$. Compare $E[I]$ with $12/E[R]$.'],
 ['Method','Write $\\{12/R\\le i\\}$ as an event about $R$. Both $R$ and $i$ are positive, so multiplying both sides by $R/i$ keeps the direction and gives $R\\ge12/i$.'],
 ['Solution','The current is largest at $R=20$ and smallest at $R=50$, so $S_I=[0.24,0.6]$. For $0.24\\le i\\le0.6$, the value $12/i$ lies in $[20,50]$. $$F_I(i)=P\\left(R\\ge\\frac{12}{i}\\right)=\\int_{12/i}^{50}\\frac1{30}\\,dr=\\frac{50-12/i}{30}$$ Below $0.24$ the CDF is $0$, and above $0.6$ it is $1$. The derivative of $-12/i$ is $12/i^{2}$. $$f_I(i)=\\frac{12}{30i^{2}}=\\frac2{5i^{2}},\\quad0.24<i<0.6$$ So $P(I>0.5)=1-F_I(0.5)=1-\\tfrac{50-24}{30}=\\tfrac4{30}=\\tfrac2{15}\\approx0.1333$. The mean needs $\\int dx/x=\\ln x$. $$E[I]=\\int_{0.24}^{0.6}i\\cdot\\frac2{5i^{2}}\\,di=0.4\\Big[\\ln{i}\\Big]_{0.24}^{0.6}=0.4\\ln2.5\\approx0.3665$$ The mean resistance is $E[R]=35\\ \\Omega$, so $12/E[R]=\\tfrac{12}{35}\\approx0.3429$.'],
 ['Check','At the ends, $F_I(0.24)=\\tfrac{50-50}{30}=0$ and $F_I(0.6)=\\tfrac{50-20}{30}=1$. The rule for $E[g(R)]$ gives the mean a second way: $E[12/R]=\\int_{20}^{50}\\tfrac{12}{30r}\\,dr=0.4\\ln\\tfrac{50}{20}$, the same value. $E[I]$ is larger than $12/E[R]$, because $1/r$ bends upward and the small resistances weigh more.']
]},
{t:'box', kind:'err', hd:'Common error', html:'Keep the direction and write $P(12/R\\le i)=P(R\\le12/i)$. For positive $R$ and $i$, $12/R\\le i$ means $R\\ge12/i$. The wrong form gives $F_I(0.5)=P(R\\le24)=\\tfrac2{15}$, which is the answer to $P(I>0.5)$.'},

{t:'h3', text:'Functions of one variable around us'},
{t:'box', kind:'def', hd:'One event, one model', html:'Each curve is the model of $W=g(X)$, found from the event $\\{g(X)\\le w\\}$ about $X$.'},
...gallery(g62),
{t:'box', kind:'warn', hd:'The density changes', html:'A change of unit divides the density by the scale factor. A square, a reciprocal or an absolute value also changes its shape.'},

/* ---------------------------------------------------------------- 6.4 */
{t:'h2', num:'6.4', text:'Continuous functions of two continuous random variables'},

{t:'h3', text:'The CDF of a function of two'},
{t:'p', text:'Now $W=g(X,Y)$, and the pair has a joint PDF. The event $\\{W\\le w\\}$ is the region $\\{(x,y):g(x,y)\\le w\\}$ of the plane. Chapter 5 gave the probability of a region as a double integral.'},
{t:'eqbox', cap:'CDF of $W=g(X,Y)$', tex:'F_W(w)=P\\big(g(X,Y)\\le w\\big)=\\iint_{g(x,y)\\le w}f_{X,Y}(x,y)\\,dx\\,dy'},
{t:'p', text:'The region changes shape as $w$ moves, so the integral is set up one case of $w$ at a time. Every worked example below uses the same four moves.'},
{t:'ol', items:[
 'Find the range $S_W$.',
 'Draw the region $\\{g(x,y)\\le w\\}$ inside the support.',
 'Find $F_W(w)$ for each case of $w$, with the limits read from the figure.',
 'Differentiate, then check: no jump where two pieces meet, and area $1$ under $f_W$.'
]},
{t:'p', text:'Take the slot model of Chapter 5, with $f_{X,Y}=\\tfrac12$ on $0\\le y\\le x\\le2$. The time $W=X-Y$ between the two arrivals has the range $[0,2]$, since $0\\le Y\\le X\\le2$ on the support.'},
{t:'figrow', n:2, items:[
 {svg:()=>figCdf2({frame:0}), cap:'Frame 1: $w=\\tfrac12$. The green band $\\{X-Y\\le w\\}$ lies between the lines $y=x$ and $y=x-w$.', short:'The band X - Y <= 1/2.'},
 {svg:()=>figCdf2({frame:2}), cap:'Frame 3: $w=\\tfrac32$. The band is wider. The part of the support below the line $y=x-w$, left unshaded, is the triangle $\\{X-Y>w\\}$.', short:'The band X - Y <= 3/2.'}
]},
{t:'p', text:'The complement $\\{X-Y>w\\}$ is the triangle below the line $y=x-w$. Fix $x$ in $[w,2]$, and then $y$ runs from $0$ to $x-w$.'},
{t:'eq', tex:'\\begin{aligned}P(X-Y>w)&=\\int_{x=w}^{2}\\int_{y=0}^{x-w}\\tfrac12\\,dy\\,dx=\\int_w^2\\frac{x-w}2\\,dx\\\\&=\\left[\\frac{(x-w)^{2}}4\\right]_w^2=\\frac{(2-w)^{2}}4\\end{aligned}'},
{t:'p', text:'The CDF is the complement, and its derivative is the density.'},
{t:'eq', tex:'\\begin{aligned}F_W(w)&=1-\\frac{(2-w)^{2}}4=\\frac{w(4-w)}4,\\quad0\\le w\\le2\\\\f_W(w)&=\\frac{4-2w}4=1-\\frac w2,\\quad0<w<2\\end{aligned}'},
{t:'p', text:'The value $P(X-Y\\le\\tfrac12)=\\tfrac7{16}$ of Chapter 5 is one point of this curve: $F_W(\\tfrac12)=\\tfrac{(1/2)(7/2)}4=\\tfrac7{16}$. Also $F_W(1)=\\tfrac34$. For $w<0$, $F_W(w)=0$, and for $w>2$, $F_W(w)=1$. The ends $F_W(0)=0$ and $F_W(2)=1$ meet these outer pieces with no jump.'},
{t:'p', text:'The mean is a polynomial integral of the density.'},
{t:'eq', tex:'E[W]=\\int_0^2w\\left(1-\\frac w2\\right)dw=\\left[\\frac{w^{2}}2-\\frac{w^{3}}6\\right]_0^2=2-\\frac43=\\frac23'},
{t:'p', text:'Linearity agrees. With the means of Chapter 5, $E[X]-E[Y]=\\tfrac43-\\tfrac23=\\tfrac23$.'},
{t:'box', kind:'err', hd:'Common error', html:'Use constant limits on a region with a slanted edge. Here the inner limit $y=x-w$ moves with $x$, so it cannot be a number.'},

{t:'h3', text:'The maximum and the minimum'},
{t:'p', text:'The larger and the smaller of two random variables come up often. Examples are the time until both of two jobs end and the time until the first of two parts fails. Their CDFs come from events about $X$ and $Y$.'},
{t:'p', text:'The larger of two numbers is at most $w$ exactly when both are at most $w$. The smaller is above $w$ exactly when both are above $w$.'},
{t:'eq', tex:'\\begin{aligned}\\{\\max(X,Y)\\le w\\}&=\\{X\\le w\\}\\cap\\{Y\\le w\\}\\\\\\{\\min(X,Y)>w\\}&=\\{X>w\\}\\cap\\{Y>w\\}\\end{aligned}'},
{t:'figrow', n:2, items:[
 {svg:()=>figMaxMin({frame:0}), cap:'Frame 1: the event $\\{\\max(X,Y)\\le w\\}$, the quadrant below and to the left of $(w,w)$.', short:'The event that the maximum is at most w.'},
 {svg:()=>figMaxMin({frame:1}), cap:'Frame 2: the event $\\{\\min(X,Y)>w\\}$, the quadrant above and to the right of $(w,w)$.', short:'The event that the minimum is above w.'}
]},
{t:'p', text:'The first event is a quadrant, so its probability is a value of the joint CDF. The second gives the CDF of the minimum through the complement.'},
{t:'eqbox', cap:'Any pair $X$, $Y$', tex:'\\begin{aligned}F_{\\max}(w)&=F_{X,Y}(w,w)\\\\F_{\\min}(w)&=1-P(X>w,\\;Y>w)\\end{aligned}'},
{t:'p', text:'These two identities hold for any pair, discrete or continuous. When $X$ and $Y$ are independent, the probability of each intersection is a product.'},
{t:'eqbox', cap:'Independent $X$ and $Y$', tex:'\\begin{aligned}F_{\\max}(w)&=F_X(w)\\,F_Y(w)\\\\F_{\\min}(w)&=1-\\big(1-F_X(w)\\big)\\big(1-F_Y(w)\\big)\\end{aligned}'},
{t:'p', text:'For example, take independent $X$ and $Y$ with $F_X(3)=0.9$ and $F_Y(3)=0.8$. Then $P(\\max(X,Y)\\le3)=0.9\\times0.8=0.72$ and $P(\\min(X,Y)\\le3)=1-0.1\\times0.2=0.98$.'},
{t:'box', kind:'err', hd:'Common error', html:'Write $F_{\\max}=F_X+F_Y$ or $F_{\\min}=F_XF_Y$. The maximum needs both variables below $w$. The minimum needs only one. In the example, $F_X(3)+F_Y(3)=1.7$ is not even a probability.'},

{t:'h3', text:'The larger coordinate'},
{t:'p', text:'This example finds the CDF of a maximum by a double integral. The region changes shape when its corner leaves the support.'},
{t:'figrow', n:2, items:[
 {svg:()=>figExMax({frame:0}), cap:'Frame 1: Case I, $0\\le w\\le2$. The green square $[0,w]^{2}$ lies inside the plate.', short:'The larger coordinate, Case I.'},
 {svg:()=>figExMax({frame:1}), cap:'Frame 2: Case II, $2\\le w\\le4$. The corner $(w,w)$ has left the plate, and the region is the rectangle $[0,w]\\times[0,2]$.', short:'The larger coordinate, Case II.'}
]},
{t:'ex', hd:'Example 6.8 — the larger coordinate', rows:[
 ['Given','A part lands uniformly on a $4$ by $2$ cm plate, as in Chapter 5, so $f_{X,Y}=\\tfrac18$ on $[0,4]\\times[0,2]$. $W=\\max(X,Y)$.'],
 ['Find','The range of $W$, $F_W$, $f_W$, $P(W>3)$ and $E[W]$.'],
 ['Method','$\\{W\\le w\\}$ is the quadrant below and to the left of $(w,w)$, cut to the plate. The cut changes when $w$ passes the top edge $y=2$.'],
 ['Solution','Both coordinates are at least $0$, and $X\\le4$, so $S_W=[0,4]$. For $0\\le w\\le2$, the quadrant cuts out the square $[0,w]^{2}$. $$F_W(w)=\\int_{x=0}^{w}\\int_{y=0}^{w}\\tfrac18\\,dy\\,dx=\\frac{w^{2}}8$$ For $2\\le w\\le4$, the condition $Y\\le w$ always holds on the plate. $$F_W(w)=\\int_{x=0}^{w}\\int_{y=0}^{2}\\tfrac18\\,dy\\,dx=\\frac{2w}8=\\frac{w}4$$ Below $0$ the CDF is $0$, and above $4$ it is $1$. The derivative of each piece gives the density. $$f_W(w)=\\begin{cases}w/4,&0<w<2\\\\1/4,&2<w<4\\end{cases}$$ So $P(W>3)=1-F_W(3)=1-\\tfrac34=\\tfrac14$. The mean takes one integral on each piece. $$E[W]=\\int_0^2\\frac{w^{2}}4\\,dw+\\int_2^4\\frac{w}4\\,dw=\\frac8{12}+\\frac{16-4}8=\\frac23+\\frac32=\\frac{13}6$$'],
 ['Check','Both pieces give $\\tfrac12$ at $w=2$, so there is no jump. The area is $\\int_0^2\\tfrac w4\\,dw+\\int_2^4\\tfrac14\\,dw=\\tfrac12+\\tfrac12=1$. $f_W$ jumps from $\\tfrac12$ to $\\tfrac14$ at $w=2$, where the CDF has no derivative. The rule for $E[g(X,Y)]$ gives the mean a second way. On the square $[0,2]^{2}$, $\\iint\\max(x,y)\\,dx\\,dy=\\tfrac{16}3$. On $[2,4]\\times[0,2]$, $\\max(x,y)=x$ and the integral is $12$. So $E[W]=\\tfrac18\\big(\\tfrac{16}3+12\\big)=\\tfrac{13}6$.']
]},
{t:'box', kind:'err', hd:'Common error', html:'Use one formula for all $w$. The corner $(w,w)$ leaves the plate at $w=2$, so $\\tfrac{w^{2}}8$ stops there. At $w=4$ it would give $2$, not $1$.'},

{t:'h3', text:'The first of two failures'},
{t:'p', text:'This example finds the minimum of two independent exponential lifetimes. The answer is again exponential.'},
{t:'fig', svg:()=>narrow(figExMin(),56), cap:'Two lifetimes in years. The amber quadrant is $\\{W>2\\}$: both parts still work at year $2$. The green L-shape is $\\{W\\le2\\}$.', short:'The first of two failures.'},
{t:'ex', hd:'Example 6.9 — the first of two failures', rows:[
 ['Given','Two lifetimes $X$ and $Y$ are independent exponentials with means $2$ and $4$ years, as in Chapter 5. So $P(X>t)=e^{-t/2}$ and $P(Y>t)=e^{-t/4}$ for $t\\ge0$. $W=\\min(X,Y)$ is the time to the first failure.'],
 ['Find','$F_W$, $f_W$, $E[W]$ and $P(W>2)$.'],
 ['Method','Use $\\{W>w\\}=\\{X>w\\}\\cap\\{Y>w\\}$. Independence turns the probability of the intersection into a product.'],
 ['Solution','For $w\\ge0$, both parts must last past $w$. $$P(W>w)=P(X>w)\\,P(Y>w)=e^{-w/2}e^{-w/4}=e^{-3w/4}$$ The CDF is the complement, and the density is its derivative. $$F_W(w)=1-e^{-3w/4},\\qquad{f_W(w)}=\\tfrac34e^{-3w/4},\\qquad{w}\\ge0$$ For $w<0$, $F_W(w)=0$. This is the exponential of rate $\\tfrac34$, the sum of the two rates $\\tfrac12$ and $\\tfrac14$. Its mean is the reciprocal of the rate, so $E[W]=\\tfrac43$ years. Finally $P(W>2)=e^{-3/2}\\approx0.2231$.'],
 ['Check','$F_W(0)=0$ and $F_W\\to1$ as $w$ grows. Chapter 5 found $P(\\min(X,Y)>2)\\approx0.2231$ by a double integral, at this one value of $w$. $E[W]=\\tfrac43$ lies below both means, $2$ and $4$.']
]},
{t:'box', kind:'err', hd:'Common error', html:'Take $E[W]$ as the smaller mean, $2$. Either failure ends the wait, so the first failure comes sooner than either part fails alone.'},

{t:'h3', text:'A ratio of two times'},
{t:'p', text:'This example finds the CDF of a ratio. The density is not constant, so the area of the region is not its probability, and the limits must follow the slanted edge.'},
{t:'figrow', n:2, items:[
 {svg:()=>figRatio({frame:0}), cap:'Frame 1: $w=1$. The wedge $\\{Y\\le wX\\}$ lies below the line $y=wx$. The arrow shows $y$ running from $0$ to $wx$.', short:'The wedge for w = 1.'},
 {svg:()=>figRatio({frame:1}), cap:'Frame 2: $w=4$. The wedge is steeper, and the arrow is taller at each $x$.', short:'The wedge for w = 4.'}
]},
{t:'ex', hd:'Example 6.10 — a ratio of two times', rows:[
 ['Given','A charge time $X$ is exponential of rate $4$ per hour, with mean $15$ min. A discharge time $Y$ is exponential of rate $\\tfrac32$ per hour, independent of $X$. So $f_{X,Y}=4e^{-4x}\\cdot\\tfrac32e^{-3y/2}=6e^{-4x-3y/2}$ for $x,y\\ge0$. $W=Y/X$.'],
 ['Find','The range of $W$, $F_W$, $f_W$, $P(W\\le1)$ and $P(W>4)$.'],
 ['Method','Both times are positive, so $Y/X\\le w$ means $Y\\le wX$. Fix $x$, and let $y$ run from $0$ up to the line $y=wx$.'],
 ['Solution','The ratio of two positive times takes every value $w\\ge0$. For $w\\ge0$, the inner integral is an exponential integral. $$\\int_{y=0}^{wx}\\tfrac32e^{-3y/2}\\,dy=\\Big[-e^{-3y/2}\\Big]_0^{wx}=1-e^{-3wx/2}$$ Then $x$ runs over $[0,\\infty)$. $$\\begin{aligned}F_W(w)&=\\int_{x=0}^{\\infty}4e^{-4x}\\big(1-e^{-3wx/2}\\big)\\,dx=1-\\int_0^\\infty4e^{-(4+3w/2)x}\\,dx\\\\&=1-\\frac4{4+3w/2}=1-\\frac8{8+3w}=\\frac{3w}{3w+8}\\end{aligned}$$ For $w<0$, $F_W(w)=0$. The quotient rule gives the density. $$f_W(w)=\\frac{3(3w+8)-3w\\cdot3}{(3w+8)^{2}}=\\frac{24}{(3w+8)^{2}},\\quad{w}\\ge0$$ So $P(W\\le1)=\\tfrac3{11}\\approx0.2727$ and $P(W>4)=1-\\tfrac{12}{20}=\\tfrac25$.'],
 ['Check','$F_W(0)=0$ and $F_W\\to1$ as $w$ grows. $P(W\\le1)=P(Y\\le X)$ is below $\\tfrac12$, because $Y$ has the longer mean. $E[W]$ does not exist. For large $w$, $w\\,f_W(w)$ is close to $\\tfrac8{3w}$. With $\\int dx/x=\\ln x$, the integral of $\\tfrac8{3w}$ from $1$ to $t$ is $\\tfrac83\\ln t$, which grows without bound.']
]},
{t:'box', kind:'err', hd:'Common error', html:'Use the limits $0$ to $w$ for $x$. The edge of the wedge is the line $y=wx$, so the inner limit is $wx$, and it moves with $x$.'},

{t:'h3', text:'The area of a plate'},
{t:'p', text:'This example finds the CDF of a product. The region $\\{xy\\le w\\}$ needs two pieces, so its complement is integrated instead.'},
{t:'figrow', n:2, items:[
 {svg:()=>figProd({frame:0}), cap:'Frame 1: $w=2$. Green: $\\{xy\\le w\\}$. Amber: $\\{xy>w\\}$, above the curve $y=w/x$.', short:'The plate area for w = 2.'},
 {svg:()=>figProd({frame:1}), cap:'Frame 2: $w=6$. The amber part shrinks to a small corner.', short:'The plate area for w = 6.'}
]},
{t:'fig', svg:()=>narrow(figProd({frame:2}),52), cap:'Frame 3: the density $f_W(w)=\\tfrac18\\ln\\tfrac8w$ on $(0,8]$. It grows without bound near $w=0$, so the curve is cut off with an arrow. The shaded area is $P(W>6)$.', short:'The density of the plate area.'},
{t:'ex', hd:'Example 6.11 — the area of a plate', rows:[
 ['Given','A plate has length $X$ uniform on $(0,4)$ mm and width $Y$ uniform on $(0,2)$ mm, independent. So $f_{X,Y}=\\tfrac14\\cdot\\tfrac12=\\tfrac18$ on the rectangle. $W=XY$ is the area in $\\text{mm}^{2}$.'],
 ['Find','The range of $W$, $F_W$, $f_W$, $P(W>6)$ and $E[W]$.'],
 ['Method','The curve $y=w/x$ meets the top edge $y=2$ at $x=w/2$. The complement $\\{xy>w\\}$ lies above the curve for $x$ from $w/2$ to $4$, so it needs one piece only.'],
 ['Solution','The area runs from $0$ to $4\\times2$, so $S_W=[0,8]$. For $0<w\\le8$, fix $x$ in $[w/2,4]$, and let $y$ run from $w/x$ to $2$. The one antiderivative needed is $\\int dx/x=\\ln x$. $$\\begin{aligned}P(W>w)&=\\int_{x=w/2}^{4}\\int_{y=w/x}^{2}\\tfrac18\\,dy\\,dx=\\tfrac18\\int_{w/2}^{4}\\Big(2-\\frac{w}{x}\\Big)dx\\\\&=\\tfrac18\\Big[2x-w\\ln{x}\\Big]_{w/2}^{4}=\\tfrac18\\Big(8-w-w\\ln\\frac8w\\Big)\\end{aligned}$$ So $F_W(w)=\\tfrac w8+\\tfrac w8\\ln\\tfrac8w=\\tfrac w8\\big(1-\\ln\\tfrac w8\\big)$ on $(0,8]$. For $w\\le0$, $F_W(w)=0$, and for $w>8$, $F_W(w)=1$. The product rule differentiates $\\tfrac w8\\ln\\tfrac8w=\\tfrac w8(\\ln8-\\ln w)$. $$f_W(w)=\\frac18+\\frac18\\ln\\frac8w-\\frac{w}8\\cdot\\frac1w=\\frac18\\ln\\frac8w,\\quad0<w<8$$ At $w=6$, $P(W>6)=\\tfrac18\\big(2-6\\ln\\tfrac43\\big)\\approx0.03424$. The sides are independent, so $E[W]=E[X]E[Y]=2\\times1=2\\ \\text{mm}^{2}$.'],
 ['Check','$F_W(8)=1\\cdot(1-\\ln1)=1$, and $F_W(w)\\to0$ as $w\\to0$, since $w\\ln w\\to0$. The density grows without bound near $w=0$ and is not defined there. The mean is taken from independence only, because the route through $f_W$ needs integration by parts.']
]},
{t:'box', kind:'err', hd:'Common error', html:'Integrate $\\{xy\\le w\\}$ with $y$ from $0$ to $w/x$ for every $x$. For $x<w/2$ that limit exceeds $2$, so it counts points above the plate.'},

{t:'h3', text:'Functions of two variables around us'},
{t:'box', kind:'def', hd:'One number from two', html:'The later finish, the first alarm, an area and a ratio are each $W=g(X,Y)$. Each starts from the event $\\{W\\le w\\}$.'},
...gallery(g64),
{t:'box', kind:'warn', hd:'The region first', html:'Draw $\\{g(x,y)\\le w\\}$ inside the support, then integrate the joint density over it.'},

/* ---------------------------------------------------------------- 6.5 */
{t:'h2', num:'6.5', text:'PDF of the sum of two random variables'},

{t:'h3', text:'The PDF of a sum'},
{t:'p', text:'The sum $W=X+Y$ is the function of two variables met most often: a total time, a total length, or a signal plus noise. Section 6.4 gives its CDF, and this section turns that CDF into a formula for the density.'},
{t:'p', text:'The region $\\{x+y\\le w\\}$ lies below the line $x+y=w$. Fix $x$, and then $y$ runs up to $w-x$.'},
{t:'eq', tex:'F_W(w)=\\iint_{x+y\\le w}f_{X,Y}(x,y)\\,dx\\,dy=\\int_{-\\infty}^{\\infty}\\left(\\int_{-\\infty}^{w-x}f_{X,Y}(x,y)\\,dy\\right)dx'},
{t:'p', text:'Only the inner upper limit $w-x$ depends on $w$. The derivative of an integral with respect to its upper limit is the integrand at that limit. For the densities of this course, the derivative may be taken inside the outer integral.'},
{t:'eqbox', cap:'PDF of $W=X+Y$', tex:'f_W(w)=\\frac{dF_W(w)}{dw}=\\int_{-\\infty}^{\\infty}f_{X,Y}(x,w-x)\\,dx'},
{t:'p', text:'So $f_W(w)$ adds up the joint density along the line $x+y=w$. In practice the integral runs only over the part of the line inside the support.'},
{t:'figrow', n:2, items:[
 {svg:()=>figSum({frame:0}), cap:'Frame 1: $w=\\tfrac12$. Green: $\\{X+Y\\le w\\}$ in the unit square. Amber: the part of the line $x+y=w$ inside the square.', short:'The line x + y = 1/2 on the square.'},
 {svg:()=>figSum({frame:2}), cap:'Frame 3: $w=\\tfrac32$. The line now crosses the square from its top edge to its right edge.', short:'The line x + y = 3/2 on the square.'}
]},
{t:'p', text:'For example, take $f_{X,Y}=1$ on the unit square. For $0\\le w\\le1$ the line meets the square for $x$ from $0$ to $w$, so $f_W(w)=\\int_0^w1\\,dx=w$. For $1\\le w\\le2$ it meets the square for $x$ from $w-1$ to $1$, so $f_W(w)=2-w$.'},
{t:'box', kind:'err', hd:'Common error', html:'Write $f_W=f_X+f_Y$. That function has area $2$, so it is not a density. The density of the sum comes from the joint density along the line.'},

{t:'h3', text:'The sum of a dependent pair'},
{t:'p', text:'This example uses the formula for $f_W$ on a dependent pair. The part of the line inside the square changes at $w=1$.'},
{t:'figrow', n:2, items:[
 {svg:()=>figSumDep({frame:0}), cap:'Frame 1: $w=0.6$. The amber segment runs from $(0,0.6)$ to $(0.6,0)$.', short:'The line at w = 0.6.'},
 {svg:()=>figSumDep({frame:1}), cap:'Frame 2: $w=1.5$. The segment runs from $(0.5,1)$ to $(1,0.5)$.', short:'The line at w = 1.5.'}
]},
{t:'fig', svg:()=>narrow(figSumDep({frame:2}),52), cap:'Frame 3: the density $f_W$ of the sum, in two pieces that meet at $w=1$. The shaded area is $P(W>1.5)$.', short:'The density of the sum of a dependent pair.'},
{t:'ex', hd:'Example 6.12 — the sum of a dependent pair', rows:[
 ['Given','$f_{X,Y}(x,y)=\\tfrac65(x+y^{2})$ on the unit square $0\\le x,y\\le1$, and $0$ elsewhere. $W=X+Y$.'],
 ['Find','$f_W$, $P(W\\le1)$, $P(W>1.5)$ and $E[W]$.'],
 ['Method','Use $f_W(w)=\\int f_{X,Y}(x,w-x)\\,dx$. The point $(x,w-x)$ lies in the square when $0\\le x\\le1$ and $0\\le w-x\\le1$. These limits change at $w=1$.'],
 ['Solution','For $0\\le w\\le1$, $x$ runs from $0$ to $w$. The substitution $u=w-x$ turns $\\int_0^w(w-x)^{2}\\,dx$ into $\\int_0^wu^{2}\\,du$. $$f_W(w)=\\tfrac65\\int_0^w\\big(x+(w-x)^{2}\\big)dx=\\tfrac65\\Big(\\frac{w^{2}}2+\\frac{w^{3}}3\\Big)=\\frac{3w^{2}+2w^{3}}5$$ For $1\\le w\\le2$, $x$ runs from $w-1$ to $1$, and $u=w-x$ runs over the same interval. $$\\begin{aligned}f_W(w)&=\\tfrac65\\Big(\\frac{1-(w-1)^{2}}2+\\frac{1-(w-1)^{3}}3\\Big)\\\\&=\\frac{3w^{2}-2w^{3}+4}5\\end{aligned}$$ Outside $[0,2]$ the density is $0$. The probabilities are polynomial integrals of $f_W$. $$P(W\\le1)=\\int_0^1\\frac{3w^{2}+2w^{3}}5\\,dw=\\frac15\\Big(1+\\frac12\\Big)=\\frac3{10}$$ $$P(W>1.5)=\\frac15\\Big[w^{3}-\\frac{w^{4}}2+4w\\Big]_{1.5}^{2}=\\frac{8-6.84375}5=\\frac{37}{160}$$ Linearity gives the mean from the marginals. On $[0,1]$, $f_X(x)=\\tfrac65(x+\\tfrac13)$ and $f_Y(y)=\\tfrac65(\\tfrac12+y^{2})$. So $E[X]=E[Y]=\\tfrac35$ and $E[W]=\\tfrac65$.'],
 ['Check','Both pieces give $\\tfrac{3+2}5=1$ at $w=1$, so there is no jump. The second piece has area $\\tfrac15\\big[w^{3}-\\tfrac{w^{4}}2+4w\\big]_1^2=\\tfrac{8-4.5}5=\\tfrac7{10}$, and $\\tfrac3{10}+\\tfrac7{10}=1$. The integral $\\int_0^2w\\,f_W(w)\\,dw$ also gives $\\tfrac65$.']
]},
{t:'box', kind:'err', hd:'Common error', html:'Use $f_Xf_Y$ for a dependent pair. Here $f_X(x)f_Y(y)\\ne f_{X,Y}(x,y)$: at $(0,0)$ the product is $0.24$, while $f_{X,Y}(0,0)=0$. The joint density itself goes under the integral.'},

{t:'h3', text:'Independent variables: convolution'},
{t:'p', text:'When $X$ and $Y$ are independent, $f_{X,Y}(x,y)=f_X(x)f_Y(y)$. The formula for the sum then needs only the two marginal densities.'},
{t:'eq', tex:'f_W(w)=\\int_{-\\infty}^{\\infty}f_X(x)\\,f_Y(w-x)\\,dx'},
{t:'p', text:'The substitution $y=w-x$ gives the same integral with the roles of $X$ and $Y$ exchanged. It has $dx=-dy$, and it swaps the two infinite limits, so the two signs cancel.'},
{t:'eqbox', cap:'Convolution integral, independent $X$ and $Y$', tex:'f_W(w)=(f_X*f_Y)(w)=\\int_{-\\infty}^{\\infty}f_X(w-y)\\,f_Y(y)\\,dy'},
{t:'box', kind:'def', hd:'Convolution', html:'The <b>convolution</b> $(f_X*f_Y)(w)$ is the integral above, a function of $w$. Flip $f_X$, slide it by $w$, multiply it point by point with $f_Y$, and take the area under the product.'},
{t:'figrow', n:2, items:[
 {svg:()=>figConv({frame:0}), cap:'Frame 1: $w=0.5$. Blue: $f_Y(y)$, uniform on $(0,1)$. Green, dashed: $f_X(w-y)$, an exponential of rate $1$ flipped and slid. Amber: their product and the area under it.', short:'The convolution integrand at w = 0.5.'},
 {svg:()=>figConv({frame:2}), cap:'Frame 3: $w=2.5$. The flipped curve has moved to the right, and the product is lower.', short:'The convolution integrand at w = 2.5.'}
]},
{t:'p', text:'The area under the product curve is $f_W(w)$. It is not the area of the overlap of the two curves.'},
{t:'p', text:'For independent integer-valued variables the same steps run with sums. The cells $(k,w-k)$ are the cells with $x+y=w$, and the product rule gives each one the probability $P_X(k)P_Y(w-k)$.'},
{t:'eqbox', cap:'Convolution sum, independent integer-valued $X$ and $Y$', tex:'P_W(w)=\\sum_{k}P_X(k)\\,P_Y(w-k)'},
{t:'p', text:'This is the rule of Section 6.1 for $g(x,y)=x+y$, with the product rule of independence in each cell.'},
{t:'p', text:'For example, two fair dice give $P_W(4)=\\sum_{k=1}^{3}\\tfrac16\\cdot\\tfrac16=\\tfrac3{36}=\\tfrac1{12}$, from the terms $k=1,2,3$.'},
{t:'box', kind:'err', hd:'Common error', html:'Give positive probability to a term outside the support. For the dice and $w=4$, the term $k=4$ needs $P_Y(0)$, which is $0$, so it adds nothing. Only the $k$ with both factors positive contribute.'},

{t:'h3', text:'Two uniform delays'},
{t:'p', text:'This example convolves two uniform densities. The product is constant on the overlap, so each area is a length times a height.'},
{t:'figrow', n:2, items:[
 {svg:()=>figConvUnif({frame:0}), cap:'Frame 1: $w=0.5$. Blue: $f_Y(y)$, uniform on $(0,1)$. Green, dashed: $f_X(w-y)$ for $X$ uniform on $(0,2)$. Amber: their product, $\\tfrac12$ on an overlap of length $0.5$.', short:'Two uniform delays at w = 0.5.'},
 {svg:()=>figConvUnif({frame:1}), cap:'Frame 2: $w=1.5$. The overlap is the whole interval $(0,1)$.', short:'Two uniform delays at w = 1.5.'}
]},
{t:'fig', svg:()=>narrow(figConvUnif({frame:3}),52), cap:'Frame 4: the density $f_W$, a ramp, a plateau and a ramp. The shaded area is $P(W>2.5)$.', short:'The density of the sum of two uniform delays.'},
{t:'ex', hd:'Example 6.13 — two uniform delays', rows:[
 ['Given','$X$ is uniform on $(0,2)$ and $Y$ is uniform on $(0,1)$, independent. So $f_X=\\tfrac12$ on $(0,2)$ and $f_Y=1$ on $(0,1)$. $W=X+Y$.'],
 ['Find','The range of $W$, $f_W$, $E[W]$ and $P(W>2.5)$.'],
 ['Method','Use $f_W(w)=\\int f_X(w-y)f_Y(y)\\,dy$. The product is $\\tfrac12$ where $0<y<1$ and $0<w-y<2$, and $0$ elsewhere. So $f_W(w)$ is $\\tfrac12$ times the length of that overlap.'],
 ['Solution','The sum runs from $0$ to $3$, so $S_W=[0,3]$. The overlap is $\\max(0,w-2)<y<\\min(1,w)$, which changes at $w=1$ and at $w=2$. $$\\begin{aligned}0\\le{w}\\le1:&\\quad{f_W(w)}=\\int_0^w\\tfrac12\\,dy=\\tfrac{w}2\\\\1\\le{w}\\le2:&\\quad{f_W(w)}=\\int_0^1\\tfrac12\\,dy=\\tfrac12\\\\2\\le{w}\\le3:&\\quad{f_W(w)}=\\int_{w-2}^1\\tfrac12\\,dy=\\tfrac{3-w}2\\end{aligned}$$ Outside $[0,3]$ the density is $0$. The tail probability is the area of a small triangle. $$P(W>2.5)=\\int_{2.5}^{3}\\frac{3-w}2\\,dw=\\Big[-\\frac{(3-w)^{2}}4\\Big]_{2.5}^{3}=\\frac{0.25}4=\\frac1{16}$$ Linearity gives $E[W]=E[X]+E[Y]=1+\\tfrac12=\\tfrac32$.'],
 ['Check','The pieces meet with no jump: $\\tfrac12$ at $w=1$ and at $w=2$. The area is $\\tfrac14+\\tfrac12+\\tfrac14=1$. The density is symmetric about $w=\\tfrac32$, which agrees with $E[W]=\\tfrac32$.']
]},
{t:'box', kind:'err', hd:'Common error', html:'Use one overlap length for all $w$. The overlap grows, stays at $1$, then shrinks. Taking $\\tfrac w2$ for every $w$ in $[0,3]$ gives an area of $\\tfrac94$.'},

{t:'h3', text:'A convolution sum'},
{t:'p', text:'This example finds the PMF of a sum of two independent integer variables by the convolution sum.'},
{t:'figrow', n:2, items:[
 {svg:()=>figConvPmf({frame:1}), cap:'Frame 2: each cell is $P_X(x)P_Y(y)$. The green cells $(0,1)$ and $(1,0)$ have $x+y=1$ and add to $P_W(1)$.', short:'The cells of w = 1.'},
 {svg:()=>figConvPmf({frame:2}), cap:'Frame 3: the green cells $(1,1)$ and $(2,0)$ have $x+y=2$ and add to $P_W(2)$.', short:'The cells of w = 2.'}
]},
{t:'ex', hd:'Example 6.14 — a convolution sum', rows:[
 ['Given','$X\\in\\{0,1,2\\}$ with $P_X=(0.5,0.3,0.2)$ and $Y\\in\\{0,1\\}$ with $P_Y=(0.6,0.4)$, independent. $W=X+Y$.'],
 ['Find','$P_W$, $E[W]$ and $\\operatorname{Var}[W]$.'],
 ['Method','For each $w$, keep only the $k$ with $P_X(k)>0$ and $P_Y(w-k)>0$. Then add the products.'],
 ['Solution','The sum runs from $0$ to $3$. $$\\begin{aligned}P_W(0)&=P_X(0)P_Y(0)=0.5(0.6)=0.30\\\\P_W(1)&=P_X(0)P_Y(1)+P_X(1)P_Y(0)=0.20+0.18=0.38\\\\P_W(2)&=P_X(1)P_Y(1)+P_X(2)P_Y(0)=0.12+0.12=0.24\\\\P_W(3)&=P_X(2)P_Y(1)=0.2(0.4)=0.08\\end{aligned}$$ The moments come from this PMF. $$\\begin{aligned}E[W]&=1(0.38)+2(0.24)+3(0.08)=1.1\\\\E[W^{2}]&=1(0.38)+4(0.24)+9(0.08)=2.06\\\\\\operatorname{Var}[W]&=2.06-1.1^{2}=0.85\\end{aligned}$$'],
 ['Check','The PMF adds to $1$. $E[X]=0.7$ and $E[Y]=0.4$, so $E[W]=1.1$. $\\operatorname{Var}[X]=1.1-0.49=0.61$ and $\\operatorname{Var}[Y]=0.4-0.16=0.24$. Their sum is $0.85$, as it must be for independent $X$ and $Y$.']
]},
{t:'box', kind:'err', hd:'Common error', html:'Give positive probability to a term $P_Y(w-k)$ with $w-k$ outside $\\{0,1\\}$. For $w=2$ the term $k=0$ needs $P_Y(2)$, which is $0$, so only $k=1,2$ contribute.'},

{t:'h3', text:'Two stages in series'},
{t:'p', text:'This example finds the density of a sum of two independent exponentials in two ways: by the CDF and by the convolution integral.'},
{t:'figrow', n:2, items:[
 {svg:()=>figExpSum({frame:0}), cap:'Frame 1: the triangle $\\{x+y\\le w\\}$ at $w=1.25$. The arrow shows $y$ running from $0$ to $w-x$.', short:'The event for two stages in series.'},
 {svg:()=>figExpSum({frame:1}), cap:'Frame 2: the convolution integrand at $w=1.25$. Blue: $f_Y(y)=4e^{-4y}$. Green, dashed: $f_X(w-y)=e^{-(w-y)}$. Amber: their product and its area.', short:'The convolution integrand for two stages.'}
]},
{t:'fig', svg:()=>narrow(figExpSum({frame:2}),52), cap:'Frame 3: the density $f_W(w)=\\tfrac43(e^{-w}-e^{-4w})$. The shaded area is $P(W>2)$.', short:'The density of two stages in series.'},
{t:'ex', hd:'Example 6.15 — two stages in series', rows:[
 ['Given','Two independent stages run in series. A login $X$ has mean $1$ h, so rate $1$, and a lookup $Y$ has rate $4$ per hour. So $f_{X,Y}=e^{-x}\\cdot4e^{-4y}=4e^{-x-4y}$ for $x,y\\ge0$. $W=X+Y$.'],
 ['Find','$F_W$, $f_W$, $E[W]$, $P(W\\le E[W])$ and $P(W>2)$.'],
 ['Method','By the CDF, integrate over the triangle $\\{x+y\\le w\\}$, then differentiate. By convolution, integrate $f_X(w-y)f_Y(y)$ over $0\\le y\\le w$, where both factors are positive.'],
 ['Solution','For $w\\ge0$, fix $x$ in $[0,w]$, and let $y$ run from $0$ to $w-x$. $$\\int_{y=0}^{w-x}4e^{-4y}\\,dy=1-e^{-4(w-x)}$$ $$\\begin{aligned}F_W(w)&=\\int_0^we^{-x}\\big(1-e^{-4w+4x}\\big)dx=\\big(1-e^{-w}\\big)-e^{-4w}\\int_0^we^{3x}\\,dx\\\\&=1-e^{-w}-\\frac{e^{-w}-e^{-4w}}3=1-\\frac{4e^{-w}-e^{-4w}}3\\end{aligned}$$ For $w<0$, $F_W(w)=0$. By convolution, $f_X(w-y)=e^{-(w-y)}$ for $y\\le w$ and $f_Y(y)=4e^{-4y}$ for $y\\ge0$. $$\\begin{aligned}f_W(w)&=\\int_0^we^{-(w-y)}\\,4e^{-4y}\\,dy=4e^{-w}\\int_0^we^{-3y}\\,dy\\\\&=4e^{-w}\\cdot\\frac{1-e^{-3w}}3=\\frac43\\big(e^{-w}-e^{-4w}\\big),\\quad{w}\\ge0\\end{aligned}$$ The means add: $E[W]=1+\\tfrac14=\\tfrac54$ h. Then $P(W\\le\\tfrac54)=F_W(\\tfrac54)=1-\\tfrac{4e^{-1.25}-e^{-5}}3\\approx0.6202$. Also $P(W>2)=\\tfrac{4e^{-2}-e^{-8}}3\\approx0.1803$.'],
 ['Check','The derivative of $F_W$ is $-\\tfrac{-4e^{-w}+4e^{-4w}}3=\\tfrac43(e^{-w}-e^{-4w})$, the convolution result. $F_W(0)=1-\\tfrac{4-1}3=0$, and $F_W\\to1$ as $w$ grows.']
]},
{t:'box', kind:'warn', hd:'Equal rates', html:'With two equal rates $\\lambda$, the factor $e^{-3y}$ above becomes $e^{0}=1$. The convolution integral is then $\\int_0^w\\lambda e^{-\\lambda(w-y)}\\lambda e^{-\\lambda y}\\,dy=\\lambda^{2}e^{-\\lambda w}\\int_0^wdy=\\lambda^{2}we^{-\\lambda w}$ for $w\\ge0$.'},
{t:'box', kind:'err', hd:'Common error', html:'Call $W$ exponential of rate $1+4=5$. Rates add for the minimum, not for the sum. That model gives $P(W>2)=e^{-10}\\approx4.540\\times10^{-5}$ instead of $0.1803$.'},

{t:'h3', text:'Sums around us'},
{t:'box', kind:'def', hd:'A total of two parts', html:'Each total is $W=X+Y$ with independent parts. When both parts have densities, $f_W$ is the convolution $(f_X*f_Y)(w)$. A fixed part only shifts the density.'},
...gallery(g65),
{t:'box', kind:'warn', hd:'The shape changes', html:'Two uniform parts give a ramp shape, not a uniform total. Two exponential parts give a total that is not exponential.'},

/* ---------------------------------------------------------------- 6.6 */
{t:'h2', num:'6.6', text:'Summary'},

{t:'h3', text:'From an event to a density'},
{t:'p', text:'A problem in this chapter uses its tools in a fixed order. The figure lists them, and the method below states the order.'},
{t:'fig', svg:()=>narrow(figChain(),60), cap:'The steps of the chapter, in the order a problem uses them. Each box names its sections.', short:'From an event to a density.'},
{t:'ol', items:[
 'Find the range of $W$.',
 'Write $\\{W\\le w\\}$ as a set of $x$ or of $(x,y)$, and draw it.',
 'Sum or integrate over it, one case of $w$ at a time.',
 'Differentiate where $F_W$ is smooth.'
]},
{t:'box', kind:'warn', hd:'Check', html:'The pieces of $F_W$ meet with no jump, and $f_W$ has area $1$. At a break point the CDF has no derivative, and the value of $f_W$ there changes no probability.'},
{t:'p', text:'For example, take $X$ uniform on $(0,1)$ and $W=2X$. The event $\\{W\\le1\\}$ is $\\{X\\le\\tfrac12\\}$, so $F_W(1)=\\tfrac12$.'},

{t:'h3', text:'Discrete and continuous side by side'},
{t:'p', text:'Each result of the chapter has a discrete form with sums and a continuous form with integrals. The table sets them side by side.'},
{t:'table', cap:'The discrete and continuous forms of the results of Sections 6.1 to 6.5. The last row needs independent $X$ and $Y$, and its discrete form needs integer values.', short:'Discrete and continuous side by side.', head:['Result','Discrete','Continuous'], rows:[
 ['$W=g(X)$','$P_W(w)=\\sum_{g(x)=w}P_X(x)$','$F_W(w)=P\\big(g(X)\\le w\\big)$ and $f_W=dF_W/dw$'],
 ['$W=g(X,Y)$','$P_W(w)=\\sum_{g(x,y)=w}P_{X,Y}(x,y)$','$F_W(w)=\\iint_{g(x,y)\\le w}f_{X,Y}\\,dx\\,dy$'],
 ['$W=X+Y$','The row above with $g(x,y)=x+y$','$f_W(w)=\\int f_{X,Y}(x,w-x)\\,dx$'],
 ['$W=X+Y$, independent','$P_W(w)=\\sum_kP_X(k)P_Y(w-k)$','$f_W(w)=\\int f_X(w-y)f_Y(y)\\,dy$']
]},
{t:'p', text:'The maximum and the minimum have one form for both kinds: $F_{\\max}(w)=F_{X,Y}(w,w)$ and $F_{\\min}(w)=1-P(X>w,\\,Y>w)$. For a continuous $X$, $W=aX$ with $a\\ne0$ has $f_W(w)=\\tfrac1{\\lvert a\\rvert}f_X(w/a)$, and $W=X+b$ has $F_W(w)=F_X(w-b)$.'},
{t:'box', kind:'warn', hd:'Conditions', html:'The convolution needs independence, and the convolution sum also needs integer values. When $F_W$ is continuous and differentiable except at finitely many points, $f_W$ is its derivative.'},

{t:'h3', text:'Quick check'},
{t:'p', text:'Each question needs no calculation on paper. The answer and its reason follow the question.'},
{t:'q', n:'1', text:'Scaling. $X$ is uniform on $(0,1)$ and $W=3X$. What is $f_W(0.6)$?', ans:'$\\tfrac13$. $W$ is uniform on $(0,3)$, since $f_W(w)=\\tfrac13f_X(w/3)$.'},
{t:'q', n:'2', text:'A negative scale. $X$ is uniform on $(0,2)$ and $W=-X$. What is the range of $W$?', ans:'$[-2,0]$. Each value of $X$ changes sign.'},
{t:'q', n:'3', text:'Maximum. $X$ and $Y$ are independent, each uniform on $(0,1)$. What is $P(\\max(X,Y)\\le0.5)$?', ans:'$\\tfrac14$. Both must be at most $0.5$, so the answer is $0.5\\times0.5$.'},
{t:'q', n:'4', text:'Minimum. $X$ and $Y$ are independent exponentials of rates $1$ and $4$. What is $P(\\min(X,Y)>0.2)$?', ans:'$e^{-1}$. The rates add, so the answer is $e^{-(1+4)(0.2)}$.'},
{t:'q', n:'5', text:'Many-to-one. $X$ is uniform on $(-1,1)$ and $W=X^{2}$. What is $F_W(\\tfrac14)$?', ans:'$\\tfrac12$. The event $\\{W\\le\\tfrac14\\}$ is $\\{-\\tfrac12\\le X\\le\\tfrac12\\}$.'},
{t:'q', n:'6', text:'A sum. Is $f_X+f_Y$ the density of $X+Y$?', ans:'No. It has area $2$. The density of the sum comes from the joint density along the line $x+y=w$.'},

{t:'h3', text:'Summary of results'},
{t:'table', cap:'Summary of Chapter 6: probability models of derived random variables.', short:'Summary of Chapter 6.', head:['Question','Result','Anchor'], rows:[
 ['What is the PMF of $W=g(X,Y)$?','$P_W(w)=\\sum_{g(x,y)=w}P_{X,Y}(x,y)$: add every cell that gives the value $w$.','YG 6.1'],
 ['What are the two steps for a continuous $W=g(X)$?','Find $F_W(w)=P(g(X)\\le w)$ as an event about $X$. Then $f_W=dF_W/dw$ where the derivative exists.','YG 6.2'],
 ['What does a scale or a shift do?','$W=aX$ with $a\\ne0$: $f_W(w)=\\tfrac1{\\lvert a\\rvert}f_X(w/a)$. $W=X+b$: $F_W(w)=F_X(w-b)$.','YG 6.2'],
 ['What changes when $g$ is many-to-one?','$\\{g(X)\\le w\\}$ can hold more than one piece of the $x$-axis, as $\\{X^{2}\\le w\\}=\\{-\\sqrt w\\le X\\le\\sqrt w\\}$. Every piece counts.','YG 6.2'],
 ['What is the CDF of $W=g(X,Y)$?','$F_W(w)=\\iint_{g(x,y)\\le w}f_{X,Y}\\,dx\\,dy$, worked out for each case of $w$.','YG 6.4'],
 ['What are the CDFs of the maximum and the minimum?','$F_{\\max}(w)=F_{X,Y}(w,w)$ and $F_{\\min}(w)=1-P(X>w,Y>w)$. For independent $X$ and $Y$ they are $F_XF_Y$ and $1-(1-F_X)(1-F_Y)$.','YG 6.4'],
 ['What is the PDF of $X+Y$?','$f_W(w)=\\int f_{X,Y}(x,w-x)\\,dx$, the joint density along the line $x+y=w$.','YG 6.5'],
 ['What are the convolution integral and sum?','Independent: $(f_X*f_Y)(w)=\\int f_X(w-y)f_Y(y)\\,dy$. Independent and integer-valued: $P_W(w)=\\sum_kP_X(k)P_Y(w-k)$.','YG 6.5'],
 ['How is a derived CDF checked?','The pieces meet with no jump, and the density has area $1$. At a break point the CDF has no derivative, and the value of the density there changes no probability.','YG 6.2']
]},
{t:'box', kind:'ok', hd:'Method', html:'Draw the set $\\{W\\le w\\}$ before any integral, and split $w$ into cases where the set changes shape. Check that the pieces meet and that the density has area $1$.'},

{t:'h3', text:'Projects to try'},
{t:'p', text:'Three optional projects use the chapter on simulated experiments. Each gives an aim, what it practises, a few steps and what to look for.'},
project('Minimum and maximum of two lifetimes',
  'Simulate two independent lifetimes and compare the minimum and the maximum with their exact CDFs.',
  ['The CDF of the minimum and of the maximum.','Why the rates add for the minimum.','A CDF from samples.'],
  ['Draw $10^{5}$ pairs of exponential lifetimes of means $2$ and $4$, each as $-\\ln(1-U)/\\lambda$ with a fixed seed.',
   'Keep the smaller and the larger value of each pair.',
   'Plot the fraction of minima at most $w$ against $1-e^{-3w/4}$.',
   'Plot the fraction of maxima at most $w$ against $(1-e^{-w/2})(1-e^{-w/4})$.'],
  'Both sample curves lie on the exact ones. The mean of the minima is close to $\\tfrac43$.'),
project('Area of a random plate',
  'Simulate the two sides of a plate and compare the CDF of the area with the formula.',
  ['The CDF of a product.','A density that grows without bound at one end.','$E[XY]=E[X]E[Y]$ for independent sides.'],
  ['Draw $10^{5}$ lengths uniform on $(0,4)$ and widths uniform on $(0,2)$, independently.',
   'Compute each area and its sample CDF.',
   'Plot it against $\\tfrac w8(1-\\ln\\tfrac w8)$ on $(0,8]$.',
   'Draw a histogram of the areas with fine bins near $0$.'],
  'The sample CDF lies on the formula. The histogram climbs steeply near $w=0$, and the mean area is close to $2$.'),
project('A density by convolution',
  'Convolve two densities on a grid and compare the result with simulated sums.',
  ['The convolution integral as a sum on a grid.','The shape of a sum of two parts.','Means and variances of independent parts add.'],
  ['Sample an exponential density of rate $2$ and a uniform density on $(0,1)$ on a grid of step $0.01$.',
   'Convolve the two arrays and multiply by the step.',
   'Draw $10^{5}$ simulated sums and plot their histogram over the result.',
   'Check that the result has area $1$ and mean $1$.'],
  'The histogram follows the computed curve. The curve rises with a corner at $w=1$, then decays.')

];
})();
