/* ==========================================================================
   Module 6, part B — functions of two continuous variables, the sum, and
   the module summary.

   Textbook Sections 6.4 and 6.5: the CDF of W = g(X, Y) as a double integral
   over the region g(x, y) <= w, the maximum and the minimum, a ratio and a
   product, the PDF of a sum and the convolution. Section 6.6 here is the
   module summary. The order of ideas follows the lecture notes, week 11.

   Colour roles: the support takes no event colour; the set {W <= w} and the
   computed probability are C.out; the line g = w, the integration strip or
   the complement integrated instead are C.h; X is C.in and Y is C.mid; an
   error is C.err.
   ========================================================================== */
(function(){
const P = PLOT, C = P.COL;
const { widen, pdf, cdfc, region, ptable, overlap } = PFIG;
const f2 = v => (+v).toFixed(2);
/* the frame a figure played in frames is at, as an integer and as a number */
const FR = v => v && v.frame!=null ? Math.round(v.frame) : 0;
const FRC = v => v && v.frame!=null ? v.frame : 0;
/* a straight line between two values at the fraction u */
const mix = (a, b, u) => a + (b-a)*u;
/* a value among frame stops, read at a fractional frame */
const stop = (list, f) => { const i = Math.min(list.length-2, Math.max(0, Math.floor(f)));
  return mix(list[i], list[i+1], Math.min(1, Math.max(0, f-i))); };

/* A gallery of four everyday cases closing a section. */
function realGallery(cfg){
  return { id:cfg.id, module:'M6', nav:cfg.nav, title:cfg.title,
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
  return { id, module:'M6', nav:`Laboratory {lab} · ${name}`, title:`Laboratory {lab} · ${name}`,
    objective, keywords, slide:true, steps:0, blocks:[
    {t:'eyebrow', text:eyebrow},
    {t:'title', text:`Laboratory {lab} · ${name}`},
    {t:'lede', text:lede},
    {t:'lab', id:key}
  ]};
}
/* A code page: the bank of programs for one section. */
function codeScene(id, name, eyebrow, objective, keywords){
  return { id, module:'M6', nav:`Code · ${name}`, title:`${name} in code`,
    objective, keywords, slide:true, steps:0, budget:'a code page: the program draws its own figure', blocks:[
    {t:'eyebrow', text:eyebrow},
    {t:'title', text:`${name} in code`},
    {t:'raw', html:()=>CODEBANK.page(id)}
  ]};
}

/* ---- shared models ------------------------------------------------------ */
/* the slot model of Module 5: 1/2 on 0 <= y <= x <= 2 */
const SLOT = {x:[0,2], lo:0, hi:x=>x};
/* a short upward arrow drawn where a density is cut off at the top of its plot */
const cutArrow = (a, x, y0, y1, key) => {
  const X = a.sx(x), Y0 = a.sy(y0), Y1 = a.sy(y1), c = C[key || 'in'];
  a.raw(`<line x1="${f2(X)}" y1="${f2(Y0)}" x2="${f2(X)}" y2="${f2(Y1+8)}" stroke="${c}" stroke-width="2.2"/>`);
  a.raw(`<path d="M${f2(X)},${f2(Y1)} L${f2(X-5)},${f2(Y1+10)} L${f2(X+5)},${f2(Y1+10)} Z" fill="${c}"/>`);
};

/* ---- 6.4 figures ------------------------------------------------------ */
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

/* ---- 6.4 gallery ------------------------------------------------------ */
/* the canvas of a gallery figure */
const GX = o => Object.assign({w:520, h:270}, o);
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

/* ---- 6.5 figures ------------------------------------------------------ */
/* The unit square, the region {x + y <= w} and the part of the line x + y = w
   inside the square, for a slide w. */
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
/* The convolution integrand: f_Y(y), the flipped and slid f_X(w - y) and their
   product, with the area under the product shaded. */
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

/* ---- 6.5 gallery ------------------------------------------------------ */
const g65 = [
  [()=>pdf(GX({ f:t=> t>=0 ? (Math.exp(-t/6)-Math.exp(-t/4))/2 : 0, brk:[0], xr:[-2,42], yr:[0,0.09], xticks:[0,10,20,30,40], yticks:[0,0.04,0.08],
     xlabel:'w\\ (\\text{min})', ylabel:'f_W(w)', shade:[{a:10, b:42}] })),
   'Waiting in two queues, independent exponentials of means $4$ and $6$ min: $f_W=\\tfrac12(e^{-w/6}-e^{-w/4})$, and $P(W>10)\\approx0.4025$.'],
  [()=>pdf(GX({ f:t=> t<2 || t>6 ? 0 : t<=4 ? (t-2)/4 : (6-t)/4, brk:[2,4,6], xr:[0,7.2], yr:[0,0.64], xticks:[2,4,6], yticks:[0,0.25,0.5],
     xlabel:'w\\ (\\text{ms})', ylabel:'f_W(w)', shade:[{a:5, b:6}] })),
   'Two pipeline stages, each uniform on $(1,3)$ ms, independent: $f_W=\\tfrac{w-2}4$ up to $4$ ms and $\\tfrac{6-w}4$ after, and $P(W>5)=\\tfrac18$.'],
  [()=>pdf(GX({ f:t=> t<78 || t>81 ? 0 : t<=79 ? (t-78)/2 : t<=80 ? 0.5 : (81-t)/2, brk:[78,79,80,81], xr:[77,82], yr:[0,0.66], xticks:[78,79,80,81], yticks:[0,0.25,0.5],
     xlabel:'w\\ (\\text{cm})', ylabel:'f_W(w)', shade:[{a:78, b:79}] })),
   'Two independent rods, uniform on $(49,51)$ and $(29,30)$ cm: $f_W=\\tfrac{w-78}2$, then $\\tfrac12$, then $\\tfrac{81-w}2$. $P(W\\le79)=\\tfrac14$.'],
  [()=>pdf(GX({ f:t=> t>=0.8 ? 2.5*Math.exp(-2.5*(t-0.8)) : 0, brk:[0.8], xr:[-0.2,4.2], yr:[0,2.9], xticks:[0,0.8,1.6,3,4], yticks:[0,1,2],
     xlabel:'w\\ (\\text{s})', ylabel:'f_W(w)', shade:[{a:1.6, b:4.2}] })),
   'A fixed $0.8$ s plus an exponential delay of mean $0.4$ s shifts the density: $f_W=2.5e^{-2.5(w-0.8)}$ for $w\\ge0.8$. $P(W>1.6)=e^{-2}\\approx0.1353$.']
];

/* ---- 6.6 figure ------------------------------------------------------- */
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

const E64 = 'Module 6 · Functions of two continuous variables', E65 = 'Module 6 · PDF of a sum',
      EW = 'Module 6 · Worked example';

/* A teaching slide: the figure on the left, the cards on the right. */
const slide = (id, nav, eyebrow, objective, keywords, fig, cards, extra) => Object.assign({ id, module:'M6', nav, title:nav,
  objective, keywords, slide:true, steps:2, blocks:[
  {t:'eyebrow', text:eyebrow},
  {t:'title', text:nav},
  {t:'cols', ratio:'c-5-7', fill:true, left:Array.isArray(fig) ? fig : [fig], right:cards}
]}, extra||{});
const given = (key, html, choices, answer, why, q) => ({t:'note', kind:'def', head:'Given', html,
  ask:Object.assign({key, choices, answer, why}, q ? {q} : {})});
const later = (at, ...items) => ({t:'reveal', at, items});
const eq = (label, tex) => ({t:'eq', label, tex});
const eqn = (label, tex, note) => ({t:'eq', label, tex, note});
const note = (kind, head, html) => ({t:'note', kind, head, html});
const FIG = (svg, caption, o) => Object.assign({t:'fig', frame:true, grow:true, svg, caption}, o||{});
/* the legend of a convolution figure, inside the plot; from and until are the
   first and last frame it shows at, when the figure has other frames */
const convLegend = (fy, fx, from, until) => ({t:'legend', at:'tr', items:[['in', fy, null, from, until],
  ['out', fx, 'dash', from, until], ['h', 'product', null, from, until]]});

const SC = [
/* ---------------------------------------------------------------- 6.4 ---- */
slide('m6-cdf2', 'The CDF of a function of two', E64,
  'Find the CDF of W = g(X, Y) as a double integral of the joint PDF over the region g(x, y) <= w.',
  'cdf function of two continuous random variables double integral region cases slot model difference',
  FIG(figCdf2, 'The slot model, $f_{X,Y}=\\tfrac12$ on $0\\le y\\le x\\le2$. The green band is $\\{X-Y\\le w\\}$. Step through three values of $w$.',
    {frames:{labels:['$w=\\tfrac12$','$w=1$','$w=\\tfrac32$']}}),
  [ note('def', 'Four moves', '$F_W(w)=\\iint_{g(x,y)\\le w}f_{X,Y}\\,dx\\,dy$. Find $S_W$, draw $\\{g\\le w\\}$, integrate case by case, differentiate. Check: no jump, area one.'),
    later(1, eq('The slot model, $W=X-Y$', '\\begin{aligned}F_W(w)&=1-\\int_{x=w}^{2}\\int_{y=0}^{x-w}\\tfrac12\\,dy\\,dx=\\tfrac{w(4-w)}4\\\\f_W(w)&=1-\\tfrac w2,\\quad0\\le w\\le2\\\\F_W(\\tfrac12)&=\\tfrac7{16},\\quad F_W(1)=\\tfrac34,\\quad E[W]=\\tfrac23\\end{aligned}')),
    later(2, note('err', 'Common error', 'Constant limits on a slanted region. The inner limit $y=x-w$ moves with $x$.'),
      given('m6-cdf2', '$W=X-Y$ on the slot model.<div class="nsep"></div>$S_W$ is',
        ['$[0,2]$','$[-2,2]$','$[0,4]$'], 0, '$0\\le Y\\le X\\le2$.')) ]),

slide('m6-maxmin', 'The maximum and the minimum', E64,
  'Write the CDF of the larger and of the smaller of two random variables from events about X and Y.',
  'maximum minimum two random variables cdf intersection quadrant independent product',
  FIG(figMaxMin, 'The point $(w,w)$ of the plane. Step through: $\\{\\max(X,Y)\\le w\\}$ is the quadrant below and left of it, and $\\{\\min(X,Y)>w\\}$ the quadrant above and right.',
    {frames:{labels:['maximum','minimum']}}),
  [ eq('Any pair', '\\begin{aligned}\\{\\max(X,Y)\\le w\\}&=\\{X\\le w\\}\\cap\\{Y\\le w\\},\\quad F_{\\max}(w)=F_{X,Y}(w,w)\\\\\\{\\min(X,Y)>w\\}&=\\{X>w\\}\\cap\\{Y>w\\},\\quad F_{\\min}(w)=1-P(X>w,\\,Y>w)\\end{aligned}'),
    later(1, note('def', 'Independent $X$ and $Y$', '<div class="cmp"><div><span class="cmp-h">Maximum</span>$F_{\\max}(w)=F_X(w)\\,F_Y(w)$</div><div><span class="cmp-h">Minimum</span>$F_{\\min}(w)=1-\\big(1-F_X(w)\\big)\\big(1-F_Y(w)\\big)$</div></div>')),
    later(2, note('err', 'Common error', '$F_{\\max}=F_X+F_Y$ or $F_{\\min}=F_XF_Y$. The maximum needs both variables below $w$. The minimum needs only one.'),
      given('m6-maxmin', 'Independent $X$ and $Y$ with $F_X(3)=0.9$ and $F_Y(3)=0.8$.<div class="nsep"></div>$P(\\max(X,Y)\\le3)$ is',
        ['$0.72$','$1.7$','$0.98$'], 0, 'Both must be at most $3$: $0.9\\times0.8$. The value $0.98$ is $F_{\\min}(3)$.')) ]),

slide('m6-ex-max', 'Worked example: the larger coordinate (1/2)', EW,
  'Find the CDF, the PDF and the mean of the larger coordinate of a point uniform on a rectangle.',
  'worked example maximum uniform rectangle plate cases cdf pdf area',
  FIG(figExMax, 'A part lands uniformly on a $4$ by $2$ cm plate. $\\{W\\le w\\}$ is the green part. Step through: the corner $(w,w)$ leaves the plate at $w=2$.',
    {frames:{labels:['Case I, $0\\le w\\le2$','Case II, $2\\le w\\le4$']}}),
  [ given('m6-ex-max', 'The $4$ by $2$ cm plate of Module 5, $f_{X,Y}=\\tfrac18$. $W=\\max(X,Y)$.<div class="nsep"></div>Find $F_W$, $f_W$, $P(W>3)$, $E[W]$.',
      ['$\\tfrac12$','$\\tfrac14$','$1$'], 0, 'The square $[0,2]^{2}$ is half of the plate.', 'Predict $F_W(2)$.'),
    later(1, eqn('Step 1 · Case I, $0\\le w\\le2$', 'F_W(w)=\\int_{x=0}^{w}\\int_{y=0}^{w}\\tfrac18\\,dy\\,dx=\\tfrac{w^{2}}8',
      'The square $[0,w]^{2}$ lies inside the plate.')),
    later(2, eqn('Step 2 · Case II, $2\\le w\\le4$', 'F_W(w)=\\int_{x=0}^{w}\\int_{y=0}^{2}\\tfrac18\\,dy\\,dx=\\tfrac{2w}8=\\tfrac w4',
      'Now $y$ stops at the top edge $2$ of the plate.')) ]),

slide('m6-ex-max-b', 'Worked example: the larger coordinate (2/2)', EW,
  'Differentiate the CDF of the larger coordinate and find a tail probability and the mean.',
  'worked example maximum pdf tail mean pieces',
  FIG(figExMax, 'The green part is $\\{W\\le w\\}$. The corner $(w,w)$ leaves the plate at $w=2$.', {frames:{labels:['Case I, $0\\le w\\le2$','Case II, $2\\le w\\le4$']}}),
  [ eqn('Step 3 · The PDF', 'f_W(w)=\\tfrac w4\\ \\text{on }(0,2),\\qquad f_W(w)=\\tfrac14\\ \\text{on }(2,4)',
      'Differentiate each piece. $f_W=0$ outside $(0,4)$. At $w=2$ the CDF has no derivative, which changes no probability.'),
    later(1, eqn('Step 4 · Tail and mean', 'P(W>3)=1-\\tfrac34=\\tfrac14,\\qquad E[W]=\\left[\\tfrac{w^{3}}{12}\\right]_0^2+\\left[\\tfrac{w^{2}}8\\right]_2^4=\\tfrac23+\\tfrac32=\\tfrac{13}6',
      'Take the complement of $\\{W\\le3\\}$. Then integrate $w\\,f_W(w)$ piece by piece.')),
    later(2, note('ok', 'Check', 'Both pieces give $\\tfrac12$ at $w=2$, as predicted. The area is $\\tfrac12+\\tfrac12=1$.')),
    later(3, note('err', 'Common error', 'One formula for all $w$. $\\tfrac{w^{2}}8$ stops at $w=2$.')) ], {steps:3}),

slide('m6-ex-min', 'Worked example: the first of two failures (1/2)', EW,
  'Find the CDF and the mean of the minimum of two independent exponential lifetimes.',
  'worked example minimum independent exponential lifetimes rates add first failure',
  FIG(figExMin, 'Two lifetimes in years. The amber quadrant is $\\{W>2\\}$: both parts still work at year $2$.'),
  [ given('m6-ex-min', 'Two lifetimes $X$ and $Y$ are independent exponentials with means $2$ and $4$ years, as in Module 5. $W=\\min(X,Y)$ is the time to the first failure.<div class="nsep"></div>Find $F_W$, $E[W]$ and $P(W>2)$.',
      ['$\\tfrac43$','$2$','$3$'], 0, 'The first of two failures comes sooner than either one alone.', 'Predict $E[W]$ in years.'),
    later(1, eqn('Step 1 · The event $\\{W>w\\}$', '\\{\\min(X,Y)>w\\}=\\{X>w\\}\\cap\\{Y>w\\}',
      'The first failure comes after $w$ exactly when both parts last past $w$.')),
    later(2, eqn('Step 2 · Use independence', 'P(W>w)=P(X>w)\\,P(Y>w)=e^{-w/2}e^{-w/4}=e^{-3w/4},\\qquad w\\ge0',
      'The rates are $\\tfrac12$ and $\\tfrac14$ per year.')) ]),

slide('m6-ex-min-b', 'Worked example: the first of two failures (2/2)', EW,
  'Read the CDF, the mean and a tail probability of the first failure from its survival function.',
  'worked example minimum exponential rate mean tail',
  FIG(figExMin, 'The amber quadrant is $\\{W>2\\}$: both parts still work at year $2$.'),
  [ eqn('Step 3 · CDF and PDF', 'F_W(w)=1-e^{-3w/4},\\qquad f_W(w)=\\tfrac34e^{-3w/4},\\qquad w\\ge0',
      '$W$ is exponential of rate $\\tfrac12+\\tfrac14=\\tfrac34$.'),
    later(1, eqn('Step 4 · Mean and tail', 'E[W]=\\frac1{3/4}=\\tfrac43\\ \\text{years},\\qquad P(W>2)=e^{-3/2}\\approx0.2231',
      'An exponential of rate $\\lambda$ has mean $1/\\lambda$.')),
    later(2, note('ok', 'Check', '$\\tfrac43$ is below both means, $2$ and $4$, as predicted. Module 5 found the same $P(W>2)$.')),
    later(3, note('err', 'Common error', '$E[W]$ taken as the smaller mean, $2$. Either failure ends the wait, so it comes sooner than either part alone.')) ], {steps:3}),

slide('m6-ex-ratio', 'Worked example: a ratio of two times (1/2)', EW,
  'Find the CDF and PDF of the ratio of two independent exponential times by a double integral over a wedge.',
  'worked example ratio independent exponential wedge double integral limits no mean',
  FIG(figRatio, 'The wedge $\\{Y\\le wX\\}$ in the quadrant. Step through $w=1$ and $w=4$. The arrow shows $y$ running from $0$ to $wx$.',
    {frames:{labels:['$w=1$','$w=4$']}}),
  [ given('m6-ex-ratio', 'A charge time $X$ is exponential of rate $4$ per hour (mean $15$ min). A discharge time $Y$ is exponential of rate $\\tfrac32$ per hour, independent of $X$. $W=Y/X$.<div class="nsep"></div>Find $F_W$, $f_W$, $P(W\\le1)$ and $P(W>4)$.',
      ['below $\\tfrac12$','$\\tfrac12$','above $\\tfrac12$'], 0, '$Y$ has the longer mean, so $Y\\le X$ is the less likely order.', 'Predict $P(W\\le1)=P(Y\\le X)$.'),
    later(1, eqn('Step 1 · The joint density and the wedge', 'f_{X,Y}=4e^{-4x}\\cdot\\tfrac32e^{-3y/2}=6e^{-4x-3y/2},\\qquad\\{W\\le w\\}=\\{Y\\le wX\\}',
      'Independence lets us multiply. Since $X>0$, $Y/X\\le w$ means $Y\\le wX$.')),
    later(2, eqn('Step 2 · The inner integral', 'F_W(w)=\\int_0^\\infty4e^{-4x}\\int_0^{wx}\\tfrac32e^{-3y/2}\\,dy\\,dx=\\int_0^\\infty4e^{-4x}\\big(1-e^{-3wx/2}\\big)\\,dx,\\quad w\\ge0',
      'For fixed $x$, $y$ runs from $0$ to $wx$. The inner integral is the CDF of $Y$ at $wx$.')) ]),

slide('m6-ex-ratio-b', 'Worked example: a ratio of two times (2/2)', EW,
  'Finish the outer integral of the ratio, then find its density and two probabilities.',
  'worked example ratio outer integral pdf probabilities no mean',
  FIG(figRatio, 'The wedge $\\{Y\\le wX\\}$ for $w=1$ and $w=4$.', {frames:{labels:['$w=1$','$w=4$']}}),
  [ eqn('Step 3 · The outer integral', 'F_W(w)=1-\\int_0^\\infty4e^{-(4+3w/2)x}\\,dx=1-\\frac4{4+3w/2}=1-\\frac8{8+3w}=\\frac{3w}{3w+8}\\ \\ (w\\ge0)',
      'Use $\\int_0^\\infty e^{-ax}dx=1/a$ for $a>0$.'),
    later(1, eqn('Step 4 · PDF and two probabilities', 'f_W(w)=\\frac{24}{(3w+8)^{2}}\\ (w\\ge0),\\qquad P(W\\le1)=\\tfrac3{11}\\approx0.2727,\\qquad P(W>4)=1-\\tfrac{12}{20}=\\tfrac25',
      'Differentiate $-8/(8+3w)$. Then put $w=1$ and $w=4$ into $F_W$.')),
    later(2, note('ok', 'Check', '$\\tfrac3{11}<\\tfrac12$, as predicted. $E[W]$ does not exist: $w\\,f_W(w)$ falls only like $1/w$.')),
    later(3, note('err', 'Common error', 'Limits $0$ to $w$ for $x$. The edge of the wedge is the line $y=wx$, so the inner limit is $wx$.')) ], {steps:3}),

slide('m6-ex-prod', 'Worked example: the area of a plate (1/2)', EW,
  'Find the CDF and PDF of the product of two independent uniform sides by integrating over the complement.',
  'worked example product area independent uniform complement logarithm hyperbola',
  FIG(figProd, 'Green: $\\{xy\\le w\\}$. Amber: $\\{xy>w\\}$, which is integrated instead. Step through $w=2$, $w=6$ and the density, which grows without bound near $w=0$.',
    {frames:{labels:['$w=2$','$w=6$','$f_W$']}}),
  [ given('m6-ex-prod', 'A plate has length $X$ uniform on $(0,4)$ mm and width $Y$ uniform on $(0,2)$ mm, independent, so $f_{X,Y}=\\tfrac18$. $W=XY$ is its area.<div class="nsep"></div>Find $F_W$, $f_W$, $P(W>6)$ and $E[W]$.',
      ['$2$','$4$','$8$'], 0, 'Independent: $E[XY]=E[X]E[Y]=2\\times1$.', 'Predict $E[W]$ in $\\text{mm}^{2}$.'),
    later(1, eqn('Step 1 · The complement region', 'P(W>w)=\\int_{x=w/2}^{4}\\int_{y=w/x}^{2}\\tfrac18\\,dy\\,dx=\\int_{w/2}^{4}\\tfrac18\\left(2-\\tfrac wx\\right)dx,\\qquad0<w\\le8',
      'Where $xy>w$, $y$ runs from $w/x$ to $2$. That needs $w/x\\le2$, so $x\\ge w/2$.')),
    later(2, eqn('Step 2 · Integrate', '\\begin{aligned}P(W>w)&=\\tfrac18\\Big[2x-w\\ln x\\Big]_{w/2}^{4}=\\tfrac18\\left(8-w-w\\ln4+w\\ln\\tfrac w2\\right)\\\\&=1-\\tfrac w8+\\tfrac w8\\ln\\tfrac w8\\end{aligned}',
      'Use $\\int dx/x=\\ln x$. Then $\\ln\\tfrac w2-\\ln4=\\ln\\tfrac w8$.')) ]),

slide('m6-ex-prod-b', 'Worked example: the area of a plate (2/2)', EW,
  'Write the CDF and the density of the area, then a tail probability and the mean.',
  'worked example product cdf pdf logarithm tail mean',
  FIG(figProd, 'Green: $\\{xy\\le w\\}$. Amber: $\\{xy>w\\}$. The last frame is $f_W$.', {frames:{labels:['$w=2$','$w=6$','$f_W$']}}),
  [ eqn('Step 3 · CDF and PDF', 'F_W(w)=\\tfrac w8\\left(1-\\ln\\tfrac w8\\right),\\qquad f_W(w)=\\tfrac18\\left(1-\\ln\\tfrac w8\\right)-\\tfrac w8\\cdot\\tfrac1w=\\tfrac18\\ln\\tfrac8w',
      'For $0<w\\le8$. Use the product rule. The two $\\tfrac18$ terms cancel.'),
    later(1, eqn('Step 4 · Tail and mean', 'P(W>6)=1-\\tfrac68+\\tfrac68\\ln\\tfrac68\\approx0.03424,\\qquad E[W]=E[X]\\,E[Y]=2\\times1=2',
      'Use Step 2 at $w=6$. Independence gives $E[XY]=E[X]E[Y]$.')),
    later(2, note('ok', 'Check', '$F_W(8)=1$, and $F_W\\to0$ as $w\\to0$. The mean $2\\ \\text{mm}^{2}$ is as predicted.')),
    later(3, note('err', 'Common error', 'Integrating $\\{xy\\le w\\}$ with $y$ up to $w/x$. For $x<w/2$ that limit exceeds $2$, outside the plate.')) ], {steps:3}),

realGallery({ id:'m6-real-two', nav:'Functions of two variables around us', title:'Functions of two variables around us', eyebrow:E64,
  objective:'Recognise the maximum, the minimum, a product and a ratio of two everyday random quantities.',
  keywords:'examples maximum minimum machines alarms plate area ratio routes',
  figs:g64,
  notes:[
    {t:'note', kind:'def', head:'One number from two', html:'The later finish, the first alarm, an area and a ratio are each $W=g(X,Y)$. Each starts from the event $\\{W\\le w\\}$.'},
    {t:'note', kind:'warn', head:'The region first', html:'Draw $\\{g(x,y)\\le w\\}$ inside the support, then integrate the joint density over it.'}
  ]}),

labScene('m6-lab-maxmin', 'Maximum and minimum', E64,
  'Move w for independent and dependent pairs and compare the CDFs of the maximum and the minimum with the product formulas.',
  'laboratory maximum minimum cdf product formula independent dependent slot model',
  'Choose a pair and move $w$. Compare $F_{\\max}$ and $F_{\\min}$ with the product formulas, and see where they fail for a dependent pair.', 'MM'),

codeScene('m6-code-two', 'Functions of two variables', E64,
  'Simulate a minimum, a ratio and a product of two random variables and compare with their exact probabilities.',
  'code matlab python program minimum ratio product simulation exponential uniform'),

/* ---------------------------------------------------------------- 6.5 ---- */
slide('m6-sum', 'The PDF of a sum', E65,
  'Derive the PDF of W = X + Y as the joint density integrated along the line x + y = w.',
  'pdf of a sum two random variables line derivative under the integral',
  FIG(figSum, 'The line $x+y=w$ slides across a support as $w$ grows. Green: $\\{X+Y\\le w\\}$. Amber: the part of the line inside the support.',
    {frames:{labels:['$w=\\tfrac12$','$w=1$','$w=\\tfrac32$']}}),
  [ eq('Two steps', '\\begin{aligned}F_W(w)&=\\iint_{x+y\\le w}f_{X,Y}=\\int_{-\\infty}^{\\infty}\\int_{-\\infty}^{w-x}f_{X,Y}(x,y)\\,dy\\,dx\\\\f_W(w)&=\\tfrac{d}{dw}F_W(w)=\\int_{-\\infty}^{\\infty}f_{X,Y}(x,w-x)\\,dx\\end{aligned}'),
    note('def', 'Along the line', 'Only the inner upper limit $w-x$ depends on $w$. The derivative may be taken inside the outer integral here. $f_W(w)$ adds the joint density along the line $x+y=w$.'),
    later(1, note('err', 'Common error', '$f_W=f_X+f_Y$. That function has area $2$, so it is not a density.')),
    later(2, given('m6-sum', 'Any pair with a joint PDF, and $W=X+Y$.<div class="nsep"></div>$f_W(w)$ integrates $f_{X,Y}$ over',
      ['the line $x+y=w$','the region $x+y\\le w$','the square $[0,w]^{2}$'], 0, 'The region gives $F_W$. Its derivative leaves the line.')) ]),

slide('m6-ex-sum-dep', 'Worked example: the sum of a dependent pair (1/2)', EW,
  'Find the PDF of the sum of a dependent pair from the joint density along the line x + y = w.',
  'worked example sum dependent pair unit square line two pieces',
  FIG(figSumDep, '$f_{X,Y}=\\tfrac65(x+y^{2})$ on the unit square. Step through: the amber segment, where the line meets the square, changes shape at $w=1$. The last frame is $f_W$.',
    {frames:{labels:['$w=0.6$','$w=1.5$','$f_W$']}}),
  [ given('m6-ex-sum-dep', '$f_{X,Y}=\\tfrac65(x+y^{2})$ on the unit square, a dependent pair. $W=X+Y$.<div class="nsep"></div>Find $f_W$, $P(W\\le1)$, $P(W>1.5)$ and $E[W]$.',
      ['$w=1$','$w=\\tfrac12$','$w=2$'], 0, 'There the line passes through two corners and starts to leave by the top edge.', 'Predict where the formula for $f_W$ changes.'),
    later(1, eqn('Step 1 · Small $w$, $0\\le w\\le1$', 'f_W(w)=\\tfrac65\\left[\\tfrac{x^{2}}2-\\tfrac{(w-x)^{3}}3\\right]_{0}^{w}=\\tfrac65\\left(\\tfrac{w^{2}}2+\\tfrac{w^{3}}3\\right)=\\tfrac{3w^{2}+2w^{3}}5',
      'Integrate $\\tfrac65\\big(x+(w-x)^{2}\\big)$ over $0\\le x\\le w$, where the line $y=w-x$ stays in the square.')),
    later(2, eqn('Step 2 · Large $w$, $1\\le w\\le2$', 'f_W(w)=\\tfrac65\\left[\\tfrac{x^{2}}2-\\tfrac{(w-x)^{3}}3\\right]_{w-1}^{1}=\\tfrac65\\left(\\tfrac{1-(w-1)^{2}}2+\\tfrac{1-(w-1)^{3}}3\\right)=\\tfrac{3w^{2}-2w^{3}+4}5',
      'Now the line enters at $x=w-1$ and leaves at $x=1$.')) ]),

slide('m6-ex-sum-dep-b', 'Worked example: the sum of a dependent pair (2/2)', EW,
  'Use the two pieces of the density of the sum for two probabilities and the mean.',
  'worked example sum dependent probabilities mean linearity',
  FIG(figSumDep, 'Step through: the segment of the line inside the square changes shape at $w=1$. The last frame is $f_W$.', {frames:{labels:['$w=0.6$','$w=1.5$','$f_W$']}}),
  [ eqn('Step 3 · Two probabilities', '\\begin{aligned}P(W\\le1)&=\\tfrac15\\Big[w^{3}+\\tfrac{w^{4}}2\\Big]_0^1=\\tfrac3{10}\\\\P(W>1.5)&=\\tfrac15\\Big[w^{3}-\\tfrac{w^{4}}2+4w\\Big]_{1.5}^{2}=\\tfrac{37}{160}\\end{aligned}',
      'Integrate each piece over its own range.'),
    later(1, eqn('Step 4 · The mean', '\\begin{aligned}E[X]&=\\int_0^1\\int_0^1x\\,\\tfrac65(x+y^{2})\\,dy\\,dx=\\tfrac65\\left(\\tfrac13+\\tfrac16\\right)=\\tfrac35\\\\E[Y]&=\\int_0^1\\int_0^1y\\,\\tfrac65(x+y^{2})\\,dy\\,dx=\\tfrac65\\left(\\tfrac14+\\tfrac14\\right)=\\tfrac35,\\quad E[W]=\\tfrac65\\end{aligned}',
      'Split each integrand into two products of single integrals. Linearity holds for a dependent pair too.')),
    later(2, note('ok', 'Check', 'Both pieces give $1$ at $w=1$, as predicted. The area is $\\tfrac3{10}+\\tfrac7{10}=1$.')),
    later(3, note('err', 'Common error', 'Using $f_Xf_Y$ for a dependent pair. Here $f_{X,Y}\\ne f_Xf_Y$, so the joint density itself goes under the integral.')) ], {steps:3}),

slide('m6-conv', 'Independent variables: convolution', E65,
  'Write the PDF of a sum of independent variables as a convolution integral, and the PMF of integer variables as a convolution sum.',
  'convolution integral sum independent flip slide multiply area product integer valued',
  [FIG(figConv, 'An exponential $f_X$ of rate $1$, flipped and slid by $w$, over a uniform $f_Y$ on $(0,1)$. The amber area under their product is $f_W(w)$. Step through three values of $w$.',
    {frames:{labels:['$w=0.5$','$w=1.5$','$w=2.5$']}}), convLegend('$f_Y(y)$', '$f_X(w-y)$')],
  [ eq('Independent $X$, $Y$', '\\begin{aligned}f_W(w)&=\\int_{-\\infty}^{\\infty}f_X(x)\\,f_Y(w-x)\\,dx\\\\&=\\int_{-\\infty}^{\\infty}f_X(w-y)\\,f_Y(y)\\,dy=(f_X*f_Y)(w)\\end{aligned}'),
    note('def', 'Flip, slide, multiply', 'Put $f_{X,Y}=f_Xf_Y$, with $y=w-x$. Flip $f_X$, slide it by $w$, multiply. The area under the product, not the overlap, is $f_W(w)$.'),
    later(1, {t:'eq', tex:'P_W(w)=\\sum_{k}P_X(k)\\,P_Y(w-k)\\qquad\\text{(independent, integer-valued)}'},
      note('err', 'Common error', 'Giving positive probability to a term with $w-k$ outside $S_Y$. Such a term adds nothing. The sum is the rule of Section 6.1 for $g=x+y$.')),
    later(2, given('m6-conv', 'Independent $X$, $Y$.<div class="nsep"></div>$f_W(w)$ is the area under',
      ['the product $f_X(w-y)f_Y(y)$','the overlap of the two curves','$f_X+f_Y$'], 0, 'Each $y$ adds $f_X(w-y)f_Y(y)\\,dy$.')) ]),

slide('m6-conv-b', 'Independent variables: convolution (derivation)', E65,
  'Derive the convolution integral and the convolution sum from the PDF of a sum and independence.',
  'derivation convolution independent change of variable sum pmf',
  [FIG(figConv, 'An exponential $f_X$, flipped and slid by $w$, over a uniform $f_Y$. The amber area is $f_W(w)$.',
    {frames:{labels:['$w=0.5$','$w=1.5$','$w=2.5$']}}), convLegend('$f_Y(y)$', '$f_X(w-y)$')],
  [ eqn('Step 1 · The PDF of any sum', 'f_W(w)=\\int_{-\\infty}^{\\infty}f_{X,Y}(x,\\,w-x)\\,dx',
      'The rule for any pair with a joint PDF, from the slide on the PDF of a sum.'),
    later(1, eqn('Step 2 · Use independence', 'f_{X,Y}(x,w-x)=f_X(x)\\,f_Y(w-x),\\qquad f_W(w)=\\int_{-\\infty}^{\\infty}f_X(x)\\,f_Y(w-x)\\,dx',
      'Independent variables have $f_{X,Y}=f_Xf_Y$ at every point.')),
    later(2, eqn('Step 3 · Change the variable', 'y=w-x,\\quad dx=-dy:\\qquad f_W(w)=\\int_{-\\infty}^{\\infty}f_X(w-y)\\,f_Y(y)\\,dy',
      'As $x$ runs from $-\\infty$ to $\\infty$, $y$ runs from $\\infty$ to $-\\infty$. The sign of $dx=-dy$ turns the limits back.')),
    later(3, eqn('Step 4 · The discrete case', 'P_W(w)=\\sum_kP(X=k,\\,Y=w-k)=\\sum_kP_X(k)\\,P_Y(w-k)',
      'The events $\\{X=k,\\,Y=w-k\\}$ are mutually exclusive. Each splits into a product by independence.')) ], {steps:3}),

slide('m6-ex-conv-unif', 'Worked example: two uniform delays (1/2)', EW,
  'Convolve two uniform densities and find the PDF, the mean and a tail probability of the sum.',
  'worked example convolution two uniform densities trapezoid overlap length',
  [FIG(figConvUnif, '$f_X$ of $X$ uniform on $(0,2)$, flipped and slid, over $f_Y$ of $Y$ uniform on $(0,1)$. The product is $\\tfrac12$ on the overlap. The last frame is $f_W$.',
    {frames:{labels:['$w=0.5$','$w=1.5$','$w=2.5$','$f_W$']}}), convLegend('$f_Y(y)$', '$f_X(w-y)$', 0, 2)],
  [ given('m6-ex-conv-unif', '$X$ uniform on $(0,2)$ and $Y$ uniform on $(0,1)$, independent. $W=X+Y$.<div class="nsep"></div>Find $f_W$, $E[W]$ and $P(W>2.5)$.',
      ['$\\tfrac12$','$1$','$\\tfrac32$'], 0, 'The product is $\\tfrac12$ on an overlap of length $1$.', 'Predict $f_W(1.5)$.'),
    later(1, eqn('Step 1 · The product is $\\tfrac12$ on the overlap', 'f_X(w-y)\\,f_Y(y)=\\tfrac12\\quad\\text{for }\\max(0,w-2)<y<\\min(1,w),\\ \\text{else }0',
      '$f_X=\\tfrac12$ on $(0,2)$ and $f_Y=1$ on $(0,1)$. Both factors are positive only on the overlap.')),
    later(2, eqn('Step 2 · Rising edge, $0\\le w\\le1$', 'f_W(w)=\\int_{0}^{w}\\tfrac12\\,dy=\\tfrac w2',
      'The overlap is $(0,w)$.')) ]),

slide('m6-ex-conv-unif-b', 'Worked example: two uniform delays (2/2)', EW,
  'Finish the density of the sum of two uniform delays, then its mean and a tail probability.',
  'worked example convolution plateau falling edge mean tail',
  [FIG(figConvUnif, '$f_X$ flipped and slid over $f_Y$. The last frame is $f_W$.', {frames:{labels:['$w=0.5$','$w=1.5$','$w=2.5$','$f_W$']}}), convLegend('$f_Y(y)$', '$f_X(w-y)$', 0, 2)],
  [ eqn('Step 3 · Plateau and falling edge', 'f_W(w)=\\int_{0}^{1}\\tfrac12\\,dy=\\tfrac12\\ \\ (1\\le w\\le2),\\qquad f_W(w)=\\int_{w-2}^{1}\\tfrac12\\,dy=\\tfrac{3-w}2\\ \\ (2\\le w\\le3)',
      'The overlap is $(0,1)$, then $(w-2,1)$.'),
    later(1, eqn('Step 4 · Mean and tail', 'E[W]=1+\\tfrac12=\\tfrac32,\\qquad P(W>2.5)=\\int_{2.5}^{3}\\tfrac{3-w}2\\,dw=\\tfrac12\\cdot\\tfrac12\\cdot\\tfrac14=\\tfrac1{16}',
      'Means add. The tail is a triangle of base $\\tfrac12$ and height $\\tfrac14$.')),
    later(2, note('ok', 'Check', 'No jump at $w=1$ or $w=2$. The area is $\\tfrac14+\\tfrac12+\\tfrac14=1$, and $f_W(1.5)=\\tfrac12$, as predicted.')),
    later(3, note('err', 'Common error', 'One overlap length for all $w$. The overlap grows, stays at $1$, then shrinks.')) ], {steps:3}),

slide('m6-ex-conv-pmf', 'Worked example: a convolution sum (1/2)', EW,
  'Find the PMF, the mean and the variance of the sum of two independent integer variables.',
  'worked example convolution sum pmf independent integer mean variance',
  FIG(figConvPmf, 'The joint PMF of the independent pair: each cell is $P_X(x)P_Y(y)$. Step through: the green cells have $x+y=w$, and they add to $P_W(w)$.',
    {frames:{labels:['$w=0$','$w=1$','$w=2$','$w=3$']}}),
  [ given('m6-ex-conv-pmf', '$X\\in\\{0,1,2\\}$ with $P_X=(0.5,0.3,0.2)$ and $Y\\in\\{0,1\\}$ with $P_Y=(0.6,0.4)$, independent. $W=X+Y$.<div class="nsep"></div>Find $P_W$, $E[W]$ and $\\operatorname{Var}[W]$.',
      ['$0.08$','$0.2$','$0.4$'], 0, 'Only $(2,1)$ gives $3$: $0.2\\times0.4$.', 'Predict $P_W(3)$.'),
    later(1, eqn('Step 1 · $w=0$ and $w=1$', 'P_W(0)=0.5(0.6)=0.30,\\qquad P_W(1)=0.5(0.4)+0.3(0.6)=0.20+0.18=0.38',
      'Use $P_W(w)=\\sum_kP_X(k)P_Y(w-k)$. Keep only the terms with $w-k\\in\\{0,1\\}$.')),
    later(2, eqn('Step 2 · $w=2$ and $w=3$', 'P_W(2)=0.3(0.4)+0.2(0.6)=0.24,\\qquad P_W(3)=0.2(0.4)=0.08',
      'For $w=2$ the term $k=0$ needs $P_Y(2)=0$.')) ]),

slide('m6-ex-conv-pmf-b', 'Worked example: a convolution sum (2/2)', EW,
  'Find the mean and the variance of the sum and compare them with those of X and Y.',
  'worked example convolution mean variance add independent',
  FIG(figConvPmf, 'The green cells have $x+y=w$, and they add to $P_W(w)$.', {frames:{labels:['$w=0$','$w=1$','$w=2$','$w=3$']}}),
  [ eqn('Step 3 · The mean', 'E[W]=1(0.38)+2(0.24)+3(0.08)=1.1=E[X]+E[Y]=0.7+0.4',
      '$E[X]=0.3+2(0.2)$ and $E[Y]=0.4$.'),
    later(1, eqn('Step 4 · The variance', '\\operatorname{Var}[W]=E[W^{2}]-1.1^{2}=2.06-1.21=0.85=0.61+0.24',
      '$E[W^{2}]=0.38+4(0.24)+9(0.08)$. $\\operatorname{Var}[X]=0.3+4(0.2)-0.7^{2}$ and $\\operatorname{Var}[Y]=0.4-0.4^{2}$. They add by independence.')),
    later(2, note('ok', 'Check', '$0.30+0.38+0.24+0.08=1$, and $P_W(3)=0.08$, as predicted.')),
    later(3, note('err', 'Common error', 'Giving positive probability to $P_Y(w-k)$ with $w-k$ outside $\\{0,1\\}$. For $w=2$ the term $k=0$ has $P_Y(2)=0$ and adds nothing.')) ], {steps:3}),

slide('m6-ex-exp-sum', 'Worked example: two stages in series (1/2)', EW,
  'Find the CDF and PDF of the sum of two independent exponentials of different rates, by the CDF and by convolution.',
  'worked example sum two independent exponentials different rates series stages convolution cdf',
  [FIG(figExpSum, 'A login $X$ of rate $1$ and a lookup $Y$ of rate $4$ per hour. Step through: the triangle $\\{x+y\\le w\\}$, the convolution integrand at $w=1.25$, and $f_W$ with $P(W>2)$ shaded.',
    {frames:{labels:['the event','the integrand','$f_W$']}}), convLegend('$f_Y(y)$', '$f_X(w-y)$', 1, 1)],
  [ given('m6-ex-exp-sum', 'Two independent stages in series: a login $X$ of mean $1$ h (rate $1$), then a lookup $Y$ of rate $4$ per hour. $W=X+Y$.<div class="nsep"></div>Find $F_W$, $f_W$, $E[W]$, $P(W\\le E[W])$ and $P(W>2)$.',
      ['$\\tfrac54$','$\\tfrac15$','$4$'], 0, 'Means add: $1+\\tfrac14$.', 'Predict $E[W]$ in hours.'),
    later(1, eqn('Step 1 · The convolution integral', 'f_W(w)=\\int_0^wf_X(w-y)\\,f_Y(y)\\,dy=\\int_0^we^{-(w-y)}\\,4e^{-4y}\\,dy=4e^{-w}\\int_0^we^{-3y}\\,dy',
      'Both densities are $0$ below $0$, so $0\\le y\\le w$. Then $e^{-(w-y)}e^{-4y}=e^{-w}e^{-3y}$.')),
    later(2, eqn('Step 2 · Evaluate', 'f_W(w)=4e^{-w}\\left[-\\tfrac13e^{-3y}\\right]_0^w=\\tfrac43e^{-w}\\big(1-e^{-3w}\\big)=\\tfrac43\\big(e^{-w}-e^{-4w}\\big),\\quad w\\ge0',
      'The antiderivative of $e^{-3y}$ is $-\\tfrac13e^{-3y}$.')) ]),

slide('m6-ex-exp-sum-b', 'Worked example: two stages in series (2/2)', EW,
  'Integrate the density of the two stages to its CDF, then find the mean and two probabilities.',
  'worked example exponential sum cdf mean probabilities',
  [FIG(figExpSum, 'Step through: the triangle $\\{x+y\\le w\\}$, the integrand at $w=1.25$, and $f_W$ with $P(W>2)$ shaded.', {frames:{labels:['the event','the integrand','$f_W$']}}), convLegend('$f_Y(y)$', '$f_X(w-y)$', 1, 1)],
  [ eqn('Step 3 · The CDF', 'F_W(w)=\\int_0^w\\tfrac43\\big(e^{-t}-e^{-4t}\\big)dt=\\tfrac43\\big(1-e^{-w}\\big)-\\tfrac13\\big(1-e^{-4w}\\big)=1-\\tfrac{4e^{-w}-e^{-4w}}3',
      'Integrate the PDF from $0$ to $w$.'),
    later(1, eqn('Step 4 · Mean and two probabilities', 'E[W]=1+\\tfrac14=\\tfrac54,\\qquad F_W\\left(\\tfrac54\\right)\\approx0.6202,\\qquad P(W>2)=\\tfrac{4e^{-2}-e^{-8}}3\\approx0.1803',
      'Means add. Then put $w=\\tfrac54$ and $w=2$ into $F_W$.')),
    later(2, note('ok', 'Check', '$F_W(0)=1-\\tfrac{4-1}3=0$ and $F_W\\to1$. The derivative of $F_W$ is $f_W$.')),
    later(3, note('err', 'Common error', 'Calling $W$ exponential of rate $5$. Rates add for the minimum, not the sum. For equal rates $\\lambda$, the integrand is $\\lambda^{2}e^{-\\lambda w}$ and the integral is $\\lambda^{2}we^{-\\lambda w}$.')) ], {steps:3}),

realGallery({ id:'m6-real-sum', nav:'Sums around us', title:'Sums around us', eyebrow:E65,
  objective:'Recognise the density of a sum of two independent everyday delays and lengths.',
  keywords:'examples sum convolution queues pipeline rods fixed delay exponential uniform',
  figs:g65,
  notes:[
    {t:'note', kind:'def', head:'A total of two parts', html:'Two independent parts with densities: $f_W=(f_X*f_Y)(w)$. A fixed part only shifts the density.'},
    {t:'note', kind:'warn', head:'The shape changes', html:'Two uniform parts give a ramp shape, not a uniform total. Two exponential parts give a total that is not exponential.'}
  ]}),

labScene('m6-lab-sum', 'Sum and convolution', E65,
  'Slide one density over another, read the area under their product, and compare it with the density of the sum.',
  'laboratory sum convolution flip slide product area uniform exponential pmf',
  'Move $w$ and watch the area under $f_X(x)f_Y(w-x)$ trace out $f_W$.', 'SM'),

codeScene('m6-code-sum', 'The sum of two variables', E65,
  'Compute a convolution sum and a convolution integral, and check the sum of two exponentials by simulation.',
  'code matlab python program convolution sum integral trapz simulation exponential'),

/* ---------------------------------------------------------------- 6.6 ---- */
{ id:'m6-chain', module:'M6', nav:'From an event to a density', title:'From an event to a density',
  objective:'Follow one problem through the module: the event about W, the same event about the inputs, the CDF, its derivative and the checks.',
  keywords:'summary chain method cdf derivative checks derived random variable',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 6 · Summary'},
  {t:'title', text:'From an event to a density'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figChain,
      caption:'The steps of the module, in the order a problem uses them. Each box names its sections.'}
  ], right:[
    {t:'note', kind:'def', head:'Method', html:'<ol class="steps"><li>Find the range of $W$.</li><li>Write $\\{W\\le w\\}$ as a set of $x$ or of $(x,y)$, and draw it.</li><li>Sum or integrate over it, one case of $w$ at a time.</li><li>Differentiate where $F_W$ is smooth.</li></ol>'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'warn', head:'Check', html:'The pieces of $F_W$ meet with no jump, and $f_W$ has area $1$. At a break point $f_W$ is not defined.'}]},
    {t:'reveal', at:2, items:[
      given('m6-chain', '$X$ uniform on $(0,1)$ and $W=2X$.<div class="nsep"></div>$F_W(1)$ is',
        ['$\\tfrac12$','$1$','$2$'], 0, '$\\{W\\le1\\}$ is the event $\\{X\\le\\tfrac12\\}$.')]}
  ]}
]},

{ id:'m6-formulas', module:'M6', nav:'Discrete and continuous side by side', title:'Discrete and continuous side by side',
  objective:'Collect the discrete and continuous forms of the module results.',
  keywords:'summary table formulas derived pmf cdf maximum minimum sum convolution',
  budget:'a reference table of the results of sections 6.1 to 6.5',
  slide:true, steps:0, blocks:[
  {t:'eyebrow', text:'Module 6 · Summary'},
  {t:'title', text:'Discrete and continuous side by side'},
  {t:'eq', label:'The model of $W$', tex:'\\begin{array}{lll}&\\text{discrete}&\\text{continuous}\\\\[4pt]\\hline\\\\[-8pt]'
    +'W=g(X)&P_W(w)=\\sum_{g(x)=w}P_X(x)&F_W(w)=P\\big(g(X)\\le w\\big),\\ f_W=\\tfrac{dF_W}{dw}\\\\[8pt]'
    +'W=g(X,Y)&P_W(w)=\\sum_{g(x,y)=w}P_{X,Y}(x,y)&F_W(w)=\\iint_{g(x,y)\\le w}f_{X,Y}\\,dx\\,dy\\\\[8pt]'
    +'W=X+Y,\\ \\text{independent}&P_W(w)=\\sum_kP_X(k)P_Y(w-k)&f_W(w)=\\int f_X(w-y)f_Y(y)\\,dy\\end{array}'},
  {t:'eq', label:'Maximum and minimum, any pair', tex:'F_{\\max}(w)=F_{X,Y}(w,w),\\qquad F_{\\min}(w)=1-P(X>w,\\,Y>w)'},
  {t:'eq', label:'Continuous only', tex:'\\begin{aligned}&W=aX,\\ a>0:\\ f_W(w)=\\tfrac1af_X(w/a);\\qquad W=X+b:\\ F_W(w)=F_X(w-b)\\\\&W=X+Y:\\ f_W(w)=\\int f_{X,Y}(x,w-x)\\,dx\\end{aligned}'},
  {t:'note', kind:'warn', head:'Conditions', html:'The convolution needs independence, and the convolution sum integer values. If $F_W$ is continuous and differentiable except at finitely many points, $f_W$ is its derivative.'}
]},

{ id:'m6-quick', module:'M6', nav:'Quick check', title:'Quick check',
  objective:'Check the module ideas with six short predictions.',
  keywords:'quick check predict scaling range maximum minimum square sum density',
  budget:'a set of six prediction cards. The questions carry no figure',
  slide:true, steps:0, blocks:[
  {t:'eyebrow', text:'Module 6 · Quick check'},
  {t:'title', text:'Quick check'},
  {t:'grid', cols:3, gap:'22px 20px', style:'flex:1;grid-auto-rows:1fr;padding-bottom:8px', items:[
    [{t:'note', kind:'def', head:'Scaling', html:'$X$ is uniform on $(0,1)$ and $W=3X$. $f_W(0.6)$ is',
      ask:{key:'m6-qc0', choices:['$\\tfrac13$','$1$','$3$'], answer:0,
        why:'$W$ is uniform on $(0,3)$: $f_W=\\tfrac13f_X(w/3)$.'}}],
    [{t:'note', kind:'def', head:'A negative scale', html:'$X$ is uniform on $(0,2)$ and $W=-X$. The range of $W$ is',
      ask:{key:'m6-qc1', choices:['$[-2,0]$','$[0,2]$','$[-2,2]$'], answer:0,
        why:'Each value of $X$ changes sign.'}}],
    [{t:'note', kind:'def', head:'Maximum', html:'$X$, $Y$ independent, each uniform on $(0,1)$. $P(\\max(X,Y)\\le0.5)$ is',
      ask:{key:'m6-qc2', choices:['$\\tfrac14$','$\\tfrac12$','$1$'], answer:0,
        why:'Both must be at most $0.5$: $0.5\\times0.5$.'}}],
    [{t:'note', kind:'def', head:'Minimum', html:'Independent exponentials of rates $1$ and $4$. $P(\\min(X,Y)>0.2)$ is',
      ask:{key:'m6-qc3', choices:['$e^{-1}$','$e^{-0.2}$','$e^{-0.8}$'], answer:0,
        why:'The rates add: $e^{-(1+4)(0.2)}$.'}}],
    [{t:'note', kind:'def', head:'Many-to-one', html:'$X$ is uniform on $(-1,1)$ and $W=X^{2}$. $F_W(\\tfrac14)$ is',
      ask:{key:'m6-qc4', choices:['$\\tfrac12$','$\\tfrac14$','$\\tfrac58$'], answer:0,
        why:'$\\{W\\le\\tfrac14\\}$ is $\\{-\\tfrac12\\le X\\le\\tfrac12\\}$.'}}],
    [{t:'note', kind:'def', head:'A sum', html:'Is $f_X+f_Y$ the density of $X+Y$?',
      ask:{key:'m6-qc5', choices:['no','yes'], answer:0,
        why:'It has area $2$. For independent $X$, $Y$ the density of the sum is the convolution. Otherwise integrate the joint density.'}}]
  ]}
]},

{ id:'m6-synth', module:'M6', nav:'Summary', title:'Module 6 summary',
  objective:'Collect the results this module contributes to the rest of the course.',
  keywords:'summary derived random variable pmf cdf method scaling maximum minimum sum convolution recall',
  dark:true, steps:1, blocks:[
  {t:'eyebrow', text:'Module 6 · Summary'},
  {t:'title', text:'Module 6 summary'},
  {t:'raw', html:()=>RECALL.deck('m6', [
    {q:'What is the PMF of $W=g(X,Y)$?', a:'$P_W(w)=\\sum_{g(x,y)=w}P_{X,Y}(x,y)$: add every pair that gives the value $w$.'},
    {q:'What are the two steps for a continuous $W=g(X)$?', a:'Find $F_W(w)=P(g(X)\\le w)$ as an event about $X$, then $f_W=dF_W/dw$ where the derivative exists.'},
    {q:'What does a scale or a shift do?', a:'$W=aX$, $a>0$: $f_W(w)=\\tfrac1af_X(w/a)$. For $a<0$ the factor is $\\tfrac1{\\lvert a\\rvert}$. $W=X+b$: $F_W(w)=F_X(w-b)$.'},
    {q:'What changes when $g$ is many-to-one?', a:'$\\{g(X)\\le w\\}$ can hold more than one interval of $x$, as $\\{X^{2}\\le w\\}=\\{-\\sqrt w\\le X\\le\\sqrt w\\}$. Every interval counts.'},
    {q:'What is the CDF of $W=g(X,Y)$?', a:'$F_W(w)=\\iint_{g(x,y)\\le w}f_{X,Y}\\,dx\\,dy$, worked out for each case of $w$.'},
    {q:'What is the CDF of the maximum?', a:'$F_{\\max}(w)=F_{X,Y}(w,w)$ for any pair, and $F_X(w)F_Y(w)$ when $X$ and $Y$ are independent.'},
    {q:'What is the CDF of the minimum?', a:'$F_{\\min}(w)=1-P(X>w,Y>w)$, and $1-(1-F_X(w))(1-F_Y(w))$ when $X$ and $Y$ are independent.'},
    {q:'What is the PDF of $X+Y$?', a:'$f_W(w)=\\int f_{X,Y}(x,w-x)\\,dx$, the joint density along the line $x+y=w$.'},
    {q:'What are the convolution integral and sum?', a:'Independent: $(f_X*f_Y)(w)=\\int f_X(w-y)f_Y(y)\\,dy$. Independent and integer-valued: $P_W(w)=\\sum_kP_X(k)P_Y(w-k)$.'},
    {q:'How is a derived CDF checked?', a:'The pieces meet with no jump, and the density has area $1$. At a break point the density is not defined.'}
  ], {cols:2})}
]},

{ id:'m6-projects', module:'M6', nav:'Projects to try', title:'Projects to try',
  objective:'Offer three optional projects that use the module on simulated experiments.',
  keywords:'projects matlab python simulation minimum maximum product convolution histogram',
  dark:true, steps:0, blocks:[
  {t:'eyebrow', text:'Module 6 · Projects'},
  {t:'title', text:'Projects to try'},
  {t:'raw', html:()=>PROJECTS.deck('m6', [
    {title:'Minimum and maximum of two lifetimes',
     aim:'Simulate two independent lifetimes and compare the minimum and the maximum with their exact CDFs.',
     learn:['The CDF of the minimum and of the maximum.','Why the rates add for the minimum.','A CDF from samples.'],
     steps:['Draw $10^{5}$ pairs of exponential lifetimes of means $2$ and $4$, each as $-\\ln(1-U)/\\lambda$ with a fixed seed.',
            'Keep the smaller and the larger value of each pair.',
            'Plot the fraction of minima at most $w$ against $1-e^{-3w/4}$.',
            'Plot the fraction of maxima at most $w$ against $(1-e^{-w/2})(1-e^{-w/4})$.'],
     look:'Both sample curves lie on the exact ones. The mean of the minima is close to $\\tfrac43$.'},
    {title:'Area of a random plate',
     aim:'Simulate the two sides of a plate and compare the CDF of the area with the formula.',
     learn:['The CDF of a product.','A density that grows without bound at one end.','$E[XY]=E[X]E[Y]$ for independent sides.'],
     steps:['Draw $10^{5}$ lengths uniform on $(0,4)$ and widths uniform on $(0,2)$, independently.',
            'Compute each area and its sample CDF.',
            'Plot it against $\\tfrac w8(1-\\ln\\tfrac w8)$ on $(0,8]$.',
            'Draw a histogram of the areas with fine bins near $0$.'],
     look:'The sample CDF lies on the formula. The histogram climbs steeply near $w=0$, and the mean area is close to $2$.'},
    {title:'A density by convolution',
     aim:'Convolve two densities on a grid and compare the result with simulated sums.',
     learn:['The convolution integral as a sum on a grid.','The shape of a sum of two parts.','Means and variances of independent parts add.'],
     steps:['Sample an exponential density of rate $2$ and a uniform density on $(0,1)$ on a grid of step $0.01$.',
            'Convolve the two arrays and multiply by the step.',
            'Draw $10^{5}$ simulated sums and plot their histogram over the result.',
            'Check that the result has area $1$ and mean $1$.'],
     look:'The histogram follows the computed curve. The curve rises with a corner at $w=1$, then decays.'}
  ])}
]}
];

window.SCENES_M6 = (window.SCENES_M6||[]).concat(SC);
})();
