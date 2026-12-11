/* ==========================================================================
   Module 7, part B — two variables given an event, conditioning by a random
   variable, and the conditional mean given a random variable.

   Textbook Sections 7.3, 7.4 and 7.5. The order of ideas follows the lecture
   notes, weeks 12 and 13. Three models recur in all three sections and are
   defined once below: the table of two linked counts (in fiftieths), the two
   machines and the signal read through noise.

   Colour roles: the support takes no event colour; the event or the slab is
   C.h; the conditional model and a computed probability are C.out; X is C.in
   and Y (or the reading W) is C.mid; an error is C.err.

   The first part of the module is in its own file, which creates
   window.SCENES_M7; this file appends to it.
   ========================================================================== */
(function(){
const P = PLOT, C = P.COL;
const { pmf, pdf, region, ptable, joint } = PFIG;
const f2 = v => (+v).toFixed(2);
/* the frame a figure played in frames is at */
const FR = v => v && v.frame!=null ? Math.round(v.frame) : 0;
const SVG = (W, H, g) => `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" role="img" font-family="Inter,-apple-system,sans-serif">${g}</svg>`;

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

/* ---- the three shared models ------------------------------------------- */
/* the table of two linked counts in fiftieths: x in the rows, y in the columns */
const TAB = [[10,4,1],[3,12,5],[1,4,10]];
const fifty = n => `\\tfrac{${n}}{50}`;
/* its conditional PMFs of X given each y, as TeX, column by column */
const TAB_COND = [['\\tfrac57','\\tfrac3{14}','\\tfrac1{14}'], ['\\tfrac15','\\tfrac35','\\tfrac15'], ['\\tfrac1{16}','\\tfrac5{16}','\\tfrac58']];
/* the same values as numbers, and the marginals */
const TAB_CV = [[5/7,3/14,1/14],[1/5,3/5,1/5],[1/16,5/16,5/8]];
const PX = [0.3, 0.4, 0.3], PY = [0.28, 0.4, 0.32];
/* the two machines: mean lifetime 6 h; X is the first failure, Y the second */
const MM = 6;
const fM = (x, y) => 0 < x && x < y ? 2*Math.exp(-(x+y)/MM)/(MM*MM) : 0;
/* the signal model: X uniform on (0,4), noise uniform on (0,2), W = X + N */
const sigLo = w => Math.max(0, w-2), sigHi = w => Math.min(4, w);
const fW = w => w<=0 || w>=6 ? 0 : w<2 ? w/8 : w<=4 ? 0.25 : (6-w)/8;
const EXW = w => (sigLo(w)+sigHi(w))/2;

/* ---- local figure helpers ------------------------------------------------ */
/* A panel placed at height y inside a larger figure, as a nested svg, so its
   labels and lines keep one coordinate frame. The inline size outweighs the
   rule that stretches every svg of a scene to the full width. */
const place = (s, y, w, h) => s.replace('<svg ', `<svg x="0" y="${y}" width="${w}" height="${h}" overflow="visible" style="width:${w}px;height:${h}px;overflow:visible" `);
/* Two panels of width 560, one above the other, in one svg. The height a
   growing figure asks for is read once and split: `share` goes to the top. */
function stack2(top, bot, share, H0){
  const H = Math.round(P.hOverride || H0); P.hOverride = null;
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

/* The support with a thin slab at the conditioning value (top), and under it
   the slice of the joint density along the slab (dashed, amber) and the slice
   divided by its area: the conditional density (green).
   o.sup   region options of the top panel (the support and the slab)
   o.cut   {f0, f1, xr, yr, xticks, yticks, xlabel, ylabel, brk, shade, extra} */
/* the name of the horizontal axis drawn close under it, so a short panel keeps its plot area */
const NEAR = () => ({ xnameDrop:48*P.labelScale() });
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
   variable it is given (bottom, in that variable's colour), on one axis.
   o.top    curve() options, or {stems:{xs, ps, labs}} for a discrete variable
   o.bot    pdf() options, or {stems:{xs, ps, labs}}; o.bot.key the colour */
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

/* ---- 7.3 figures --------------------------------------------------------- */
/* the table in fiftieths; `key(i, j)` colours a cell */
const tabFig = o => ptable(Object.assign({ xs:['1','2','3'], ys:['1','2','3'], cells:TAB.map(r => r.map(fifty)) }, o));
/* the square [0,2]^2 of the Module 5 model with an event drawn on it */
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
/* The event above the diagonal on the Module 5 square. */
const figXy4 = () => sq2([B_DIAG], L_DIAG,
  [[1.5, 1.5, '\\tfrac{3xy}{10}', null, 'middle', 18], [0.5, 0.45, '0', null, 'middle', 16], [2.08, 0.18, 'x+y=2', 'h', 'start', 15]]);
/* Two events on the independent model: a slanted edge, then a vertical one. */
const figDep = v => FR(v)===0
  ? sq2([B_DIAG], L_DIAG, [[1.45, 1.45, '\\{X+Y>2\\}', null, 'middle', 17]])
  : sq2([{x:[1,2], lo:0, hi:2, key:'h'}], [{pts:[[1,0],[1,2]], key:'h', dash:'6 5'}], [[1.5, 1.05, '\\{X>1\\}', null, 'middle', 17]]);

/* ---- 7.3 gallery ------------------------------------------------------------ */
const GX = o => Object.assign({w:520, h:270}, o);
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

/* ---- 7.4 figures --------------------------------------------------------- */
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
/* P_X beside P_{X|Y}(.|y) for the table, one frame for each y. */
function figIndep(v){
  const k = FR(v), cv = TAB_COND[k], xs = [], ps = [];
  [0,1,2].forEach(i => { xs.push(i+0.86, i+1.14); ps.push(PX[i], TAB_CV[k][i]); });
  const isCond = x => x - Math.floor(x) < 0.5;
  return pmf({ xs, ps, key:x => isCond(x) ? 'out' : null, lab:x => isCond(x) ? cv[Math.round(x)-1] : null,
    xr:[0.4,3.6], yr:[0,1.15], xticks:[1,2,3], yticks:[0,0.5,1], xlabel:'x', ylabel:'\\text{probability}', h:400 });
}

/* ---- 7.4 gallery ------------------------------------------------------------ */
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

/* ---- 7.5 figures --------------------------------------------------------- */
/* the table: E[X|Y=y] above, P_Y below */
/* with `extra` (a guide line at 2) the first label moves left of its stem, clear of the line */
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

/* ---- 7.5 gallery ------------------------------------------------------------ */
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

const E73 = 'Module 7 · Two variables given an event', E74 = 'Module 7 · Conditioning by a random variable',
      E75 = 'Module 7 · Conditional mean given a random variable', EW = 'Module 7 · Worked example';

/* A teaching slide: the figure on the left, the cards on the right. */
const slide = (id, nav, eyebrow, objective, keywords, fig, cards, extra) => Object.assign({ id, module:'M7', nav, title:nav,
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

const SC = [
/* ---------------------------------------------------------------- 7.3 ---- */
slide('m7-joint-event', 'Two variables given an event', E73,
  'Cut a joint PMF or a joint PDF to an event B, divide by P(B), and find a conditional mean of g(X, Y).',
  'conditional joint pmf pdf given an event two random variables cut divide expected value g(X,Y)',
  FIG(figJointEvent, 'Amber: an event $B$ inside the support. Given $B$, the part outside $B$ has probability $0$, and the part inside is divided by $P(B)$. Step from a table to a density.',
    {frames:{labels:['a table','a density']}}),
  [ eq('Cut and divide', '\\begin{aligned}P_{X,Y|B}(x,y)&=\\frac{P_{X,Y}(x,y)}{P(B)}\\ \\text{ on }B,\\qquad0\\ \\text{ elsewhere}\\\\f_{X,Y|B}(x,y)&=\\frac{f_{X,Y}(x,y)}{P(B)}\\ \\text{ on }B,\\qquad P(B)>0\\end{aligned}'),
    note('def', 'Conditional mean', '$E[g(X,Y)\\mid B]$ adds $g(x,y)\\,P_{X,Y|B}(x,y)$ over the cells of $B$, or integrates $g\\,f_{X,Y|B}$ over $B$. $P(B)$ is the total of the kept cells, or the integral of $f_{X,Y}$ over $B$.'),
    later(1, note('err', 'Common error', 'Keeping the cells or the part of the plane outside $B$. Given $B$ they have probability $0$.')),
    later(2, given('m7-joint-event', 'An event $B$ with $P(B)=0.4$, and a cell of $B$ with $P_{X,Y}(x,y)=0.1$.<div class="nsep"></div>$P_{X,Y|B}(x,y)$ is',
      ['$0.25$','$0.1$','$0.04$'], 0, 'Divide by $P(B)$: $0.1/0.4=0.25$.')) ]),

slide('m7-ex-table', 'Worked example: two linked counts (1/2)', EW,
  'Cut a joint PMF table to an event, divide by its probability, and find the conditional mean and variance of a product.',
  'worked example joint pmf table event conditional pmf product mean variance fiftieths',
  FIG(figExTable, 'The joint PMF in fiftieths, $x$ down and $y$ across. Amber: the cells of $B=\\{Y>X\\}$. Step to the conditional table: each kept cell divided by $P(B)=\\tfrac15$.',
    {frames:{labels:['the table','given $B$']}}),
  [ given('m7-ex-table', 'Two linked counts $X,Y\\in\\{1,2,3\\}$ with the joint PMF of the table. $B=\\{Y>X\\}$ and $W=XY$.<div class="nsep"></div>Find $P(B)$, $P_{X,Y|B}$, $E[W\\mid B]$ and $\\operatorname{Var}[W\\mid B]$.',
      ['$\\tfrac15$','$\\tfrac12$','$\\tfrac1{10}$'], 0, 'Three cells lie above the diagonal: $\\tfrac{4+1+5}{50}$.', 'Predict $P(B)$.'),
    later(1, eqn('Step 1 · $P(B)$', 'P(B)=P_{X,Y}(1,2)+P_{X,Y}(1,3)+P_{X,Y}(2,3)=\\tfrac{4+1+5}{50}=\\tfrac15',
      'The cells with $y>x$ lie above the diagonal.')),
    later(2, eqn('Step 2 · Divide the kept cells', 'P_{X,Y|B}(1,2)=\\frac{4/50}{1/5}=\\tfrac25,\\quad P_{X,Y|B}(1,3)=\\tfrac1{10},\\quad P_{X,Y|B}(2,3)=\\tfrac12',
      'Divide each kept cell by $P(B)$. The other cells get $0$.')) ]),

slide('m7-ex-table-b', 'Worked example: two linked counts (2/2)', EW,
  'Find the conditional mean and variance of the product from the conditional table.',
  'worked example conditional mean variance product table',
  FIG(figExTable, 'Step to the conditional table: each kept cell divided by $P(B)=\\tfrac15$.', {frames:{labels:['the table','given $B$']}}),
  [ eqn('Step 3 · $E[W\\mid B]$ with $W=XY$', 'E[W\\mid B]=2\\cdot\\tfrac25+3\\cdot\\tfrac1{10}+6\\cdot\\tfrac12=0.8+0.3+3=4.1',
      '$xy$ is $2$, $3$ and $6$ at the three kept cells.'),
    later(1, eqn('Step 4 · $\\operatorname{Var}[W\\mid B]$', 'E[W^{2}\\mid B]=4\\cdot\\tfrac25+9\\cdot\\tfrac1{10}+36\\cdot\\tfrac12=20.5,\\qquad\\operatorname{Var}[W\\mid B]=20.5-4.1^{2}=3.69',
      'The shortcut, inside the conditional model.')),
    later(2, note('ok', 'Check', '$\\tfrac25+\\tfrac1{10}+\\tfrac12=1$. Without the event, $E[XY]=4.44$.')),
    later(3, note('err', 'Common error', 'Dividing $\\tfrac4{50}$ by $10$, the kept total counted in fiftieths. Divide by $P(B)=\\tfrac15$.')) ], {steps:3}),

slide('m7-ex-xy4', 'Worked example: an event above the diagonal (1/2)', EW,
  'Find the conditional joint PDF of an independent pair given a region and the conditional means it gives.',
  'worked example joint pdf event region diagonal conditional density mean xy/4 independent',
  FIG(figXy4, 'The Module 5 model on $[0,2]^{2}$. Amber: $B=\\{X+Y>2\\}$, above the line $x+y=2$. Given $B$, the density there is $\\tfrac{3xy}{10}$, and $0$ below the line.'),
  [ given('m7-ex-xy4', 'The Module 5 model $f_{X,Y}=\\tfrac{xy}4$ on $[0,2]^{2}$ and $B=\\{X+Y>2\\}$.<div class="nsep"></div>Find $P(B)$, $f_{X,Y|B}$, $E[X\\mid B]$ and $E[XY\\mid B]$.',
      ['above $\\tfrac43$','equal to $\\tfrac43$','below $\\tfrac43$'], 0, 'The event drops the corner near the origin, where $x$ is small.', 'Predict $E[X\\mid B]$ against $E[X]=\\tfrac43$.'),
    later(1, eqn('Step 1 · The inner integral', '\\int_{y=2-x}^{2}\\tfrac{xy}4\\,dy=\\tfrac x8\\Big[y^{2}\\Big]_{2-x}^{2}=\\tfrac x8\\big(4-(2-x)^{2}\\big)=\\tfrac x8\\big(4x-x^{2}\\big)',
      'For fixed $x$, $y$ runs from the line $y=2-x$ up to $2$.')),
    later(2, eqn('Step 2 · $P(B)$ and the conditional density', 'P(B)=\\tfrac18\\Big[\\tfrac{4x^{3}}3-\\tfrac{x^{4}}4\\Big]_0^2=\\tfrac18\\Big(\\tfrac{32}3-4\\Big)=\\tfrac56,\\qquad f_{X,Y|B}=\\frac{xy/4}{5/6}=\\tfrac{3xy}{10}\\ \\text{on }B',
      'Integrate Step 1 over $0<x<2$. Then cut and divide.')) ]),

slide('m7-ex-xy4-b', 'Worked example: an event above the diagonal (2/2)', EW,
  'Find two conditional means by integrating against the conditional density over the region.',
  'worked example conditional mean double integral region',
  FIG(figXy4, 'Amber: $B=\\{X+Y>2\\}$. Given $B$, the density there is $\\tfrac{3xy}{10}$.'),
  [ eqn('Step 3 · $E[X\\mid B]$', '\\begin{aligned}E[X\\mid B]&=\\int_0^2\\int_{2-x}^{2}x\\,\\tfrac{3xy}{10}\\,dy\\,dx=\\int_0^2\\tfrac{3x^{2}}{20}\\big(4x-x^{2}\\big)dx\\\\&=\\tfrac3{20}\\Big[x^{4}-\\tfrac{x^{5}}5\\Big]_0^2=\\tfrac3{20}\\cdot\\tfrac{48}5=\\tfrac{36}{25}\\end{aligned}',
      'The inner integral over $y$ is as in Step 1, with $\\tfrac{3x^{2}}{10}$ in place of $\\tfrac x4$.'),
    later(1, eqn('Step 4 · $E[XY\\mid B]$', '\\begin{aligned}E[XY\\mid B]&=\\int_0^2\\int_{2-x}^{2}\\tfrac{3x^{2}y^{2}}{10}\\,dy\\,dx=\\int_0^2\\tfrac{x^{2}}{10}\\big(12x-6x^{2}+x^{3}\\big)dx\\\\&=\\tfrac1{10}\\Big[3x^{4}-\\tfrac{6x^{5}}5+\\tfrac{x^{6}}6\\Big]_0^2=\\tfrac{152}{75}\\end{aligned}',
      '$\\int y^{2}dy=\\tfrac{y^{3}}3$, and $8-(2-x)^{3}=12x-6x^{2}+x^{3}$.')),
    later(2, note('ok', 'Check', '$\\tfrac{36}{25}=1.44>\\tfrac43$, as predicted. By symmetry $E[Y\\mid B]=1.44$. The area of $\\tfrac{3xy}{10}$ over $B$ is $\\tfrac65\\cdot\\tfrac56=1$.')),
    later(3, note('err', 'Common error', 'Keeping $\\tfrac{xy}4$ on $B$: its area is $\\tfrac56$.')) ], {steps:3}),

slide('m7-dep-by-event', 'Dependence created by an event', E73,
  'See that an event in two variables can make independent variables dependent, while an event in one variable keeps them independent.',
  'independence conditional on an event dependence covariance given B xy/4 slanted region',
  FIG(figDep, 'The independent model $\\tfrac{xy}4$ on $[0,2]^{2}$. Step through two events. The slanted edge of $\\{X+Y>2\\}$ ties $y$ to $x$. The edge of $\\{X>1\\}$ does not.',
    {frames:{labels:['$B=\\{X+Y>2\\}$','$B=\\{X>1\\}$']}}),
  [ eq('Given $B=\\{X+Y>2\\}$', '\\begin{aligned}E[X\\mid B]\\,E[Y\\mid B]&=\\big(\\tfrac{36}{25}\\big)^{2}=\\tfrac{1296}{625}\\approx2.074\\\\E[XY\\mid B]&=\\tfrac{152}{75}\\approx2.027\\\\\\operatorname{Cov}(X,Y\\mid B)&=E[XY\\mid B]-E[X\\mid B]\\,E[Y\\mid B]=-\\tfrac{88}{1875}\\end{aligned}'),
    note('def', 'An event in one variable', '$B=\\{X>1\\}$ has $P(B)=\\tfrac34$. On $B$, $f_{X,Y|B}=\\tfrac{x/2}{3/4}\\cdot\\tfrac y2$ is still a product. So $E[XY\\mid B]=E[X\\mid B]\\,E[Y]=\\tfrac{14}9\\cdot\\tfrac43=\\tfrac{56}{27}$.'),
    later(1, note('err', 'Common error', '"Independent stays independent." Given $X+Y>2$, a small $x$ forces a large $y$, so the covariance is negative.')),
    later(2, given('m7-dep-by-event', '$X$ and $Y$ are independent, and $B=\\{Y<1\\}$ is written through $Y$ alone.<div class="nsep"></div>Given $B$, $X$ and $Y$ are',
      ['independent','dependent','without a joint model'], 0, 'The cut leaves $f_{X,Y|B}$ a function of $x$ times a function of $y$.')) ]),

realGallery({ id:'m7-real-joint', nav:'Joint models given an event around us', title:'Joint models given an event around us', eyebrow:E73,
  objective:'Recognise a joint model cut to an event in everyday pairs of measurements.',
  keywords:'examples joint model given event sensors stock demand shortage visit time bmi height weight',
  figs:g73,
  notes:[
    {t:'note', kind:'def', head:'Cut and divide in the plane', html:'Each case keeps the part of the support inside an event $B$ and divides by $P(B)$. The conditional means follow from $f_{X,Y|B}$.'},
    {t:'note', kind:'warn', head:'A new dependence', html:'In each case the two variables start independent. An event that ties them together makes them dependent given $B$.'}
  ]}),

labScene('m7-lab-joint', 'Joint model given an event', E73,
  'Choose a joint model and an event, and compare the conditional mean of XY with the product of the conditional means.',
  'laboratory joint model event conditional mean product dependence table xy/4 uniform square',
  'Choose a model and an event $B$. Read $P(B)$ and the conditional means, and see when $X$ and $Y$ become dependent given $B$.', 'JB'),

codeScene('m7-code-joint', 'Two variables given an event', E73,
  'Compute a conditional table and simulate a pair kept by an event, and compare the kept means with the exact values.',
  'code matlab python program conditional table event kept draws simulation covariance'),

/* ---------------------------------------------------------------- 7.4 ---- */
slide('m7-by-rv', 'Conditioning on a value of a random variable', E74,
  'Define the conditional PMF and PDF of X given Y = y as the slice of the joint model at y divided by its total.',
  'conditional pmf pdf given a random variable slice column marginal product rule thin slab',
  FIG(figByRv, 'The table of Section 7.3, with $P_Y$ at the foot. Step through $y$: the green column is $P_{X|Y}(x\\mid y)$, the column of $y$ divided by $P_Y(y)$.',
    {frames:{labels:['the table','$y=1$','$y=2$','$y=3$']}}),
  [ eq('Divide the slice by its total', '\\begin{aligned}P_{X|Y}(x\\mid y)&=\\frac{P_{X,Y}(x,y)}{P_Y(y)},\\qquad P_Y(y)>0\\\\f_{X|Y}(x\\mid y)&=\\frac{f_{X,Y}(x,y)}{f_Y(y)},\\qquad f_Y(y)>0\\\\f_{X,Y}(x,y)&=f_{X|Y}(x\\mid y)\\,f_Y(y)=f_{Y|X}(y\\mid x)\\,f_X(x)\\end{aligned}'),
    note('warn', 'A value of probability zero', 'For a continuous $Y$, $P(Y=y)=0$, so $P(A\\mid B)$ does not apply. The ratio is the definition. A thin slab $y\\le Y\\le y+\\delta$ gives the same answer as $\\delta\\to0$.'),
    later(1, note('err', 'Common error', 'Reading a column as a conditional PMF without dividing. Its total is $P_Y(y)$, not $1$: the column $y=1$ adds to $0.28$.')),
    later(2, given('m7-by-rv', 'The table, column $y=2$: $\\tfrac4{50},\\tfrac{12}{50},\\tfrac4{50}$, with $P_Y(2)=\\tfrac25$.<div class="nsep"></div>$P_{X|Y}(2\\mid2)$ is',
      ['$\\tfrac35$','$\\tfrac{12}{50}$','$\\tfrac25$'], 0, '$\\tfrac{12/50}{2/5}=\\tfrac35$.')) ]),

slide('m7-ex-slice', 'Worked example: a slice of a density (1/2)', EW,
  'Find a marginal density and divide a slice of the joint density by it to get a conditional density.',
  'worked example conditional density slice marginal unit square divide area',
  FIG(figSlice, 'Top: the unit square and the amber slab at $y=\\tfrac14$. Bottom: the slice $f_{X,Y}(x,\\tfrac14)$, dashed, and the slice divided by its area $0.9$, in green.'),
  [ given('m7-ex-slice', '$f_{X,Y}(x,y)=\\tfrac45(1+xy)$ on the unit square.<div class="nsep"></div>Find $f_Y$, $f_{X|Y}(x\\mid\\tfrac14)$ and $f_{X|Y}(\\tfrac12\\mid\\tfrac14)$.',
      ['$0.9$','$1$','$0.8$'], 0, 'The area of the slice is $f_Y(\\tfrac14)=\\tfrac45(1+\\tfrac18)$.', 'Predict the area of the slice at $y=\\tfrac14$.'),
    later(1, eqn('Step 1 · The marginal', 'f_Y(y)=\\int_0^1\\tfrac45(1+xy)\\,dx=\\tfrac45\\Big[x+\\tfrac{x^{2}y}2\\Big]_0^1=\\tfrac45\\left(1+\\tfrac y2\\right)=\\tfrac25(2+y),\\quad0<y<1',
      'Integrate out $x$ over $(0,1)$.')),
    later(2, eqn('Step 2 · At $y=\\tfrac14$', 'f_Y\\left(\\tfrac14\\right)=\\tfrac25\\cdot\\tfrac94=\\tfrac9{10}',
      'This is the area of the slice at $y=\\tfrac14$.')) ]),

slide('m7-ex-slice-b', 'Worked example: a slice of a density (2/2)', EW,
  'Divide the slice by its area to get the conditional density, and read one value.',
  'worked example conditional density slice divide value',
  FIG(figSlice, 'The slice $f_{X,Y}(x,\\tfrac14)$, dashed, and the slice divided by its area $0.9$, in green.'),
  [ eqn('Step 3 · Divide the slice', 'f_{X|Y}\\left(x\\mid\\tfrac14\\right)=\\frac{\\tfrac45\\left(1+\\tfrac x4\\right)}{9/10}=\\tfrac89\\left(1+\\tfrac x4\\right)=\\frac{2x+8}9,\\qquad0<x<1',
      'Put $y=\\tfrac14$ in $f_{X,Y}$, then divide by $f_Y(\\tfrac14)$.'),
    later(1, eqn('Step 4 · One value', 'f_{X|Y}\\left(\\tfrac12\\mid\\tfrac14\\right)=\\frac{2\\cdot\\tfrac12+8}9=1',
      'Put $x=\\tfrac12$ in Step 3.')),
    later(2, note('ok', 'Check', '$\\int_0^1\\tfrac{2x+8}9dx=\\tfrac{1+8}9=1$, and the slice area $0.9$ is as predicted.')),
    later(3, note('err', 'Common error', 'Using the slice $\\tfrac45(1+\\tfrac x4)$ as the density. Its area is $0.9$, not $1$.')) ], {steps:3}),

slide('m7-ex-machines', 'Worked example: the second of two failures (1/2)', EW,
  'Find both conditional densities of the first and second failure times of two machines and read the memoryless restart from them.',
  'worked example first second failure exponential machines conditional density memoryless product rule minimum',
  FIG(figMachines, 'Top: the support $0<x<y$ with a slab. Bottom: the slice, dashed, and the conditional density, green. Step from the slab $X=3$ to the slab $Y=12$.',
    {frames:{labels:['$Y$ given $X=3$','$X$ given $Y=12$']}}),
  [ given('m7-ex-machines', 'Two machines with independent exponential lifetimes of mean $6$ h. The first failure $X$ and the second $Y$ have $f_{X,Y}=\\tfrac1{18}e^{-(x+y)/6}$ on $0<x<y$.<div class="nsep"></div>Find $f_{Y|X}$, $f_{X|Y}$, $P(Y>x+6\\mid X=x)$ and $P(X<6\\mid Y=12)$.',
      ['$e^{-1}$','$e^{-2}$','$\\tfrac12$'], 0, 'The surviving machine starts again: its extra life is exponential with mean $6$ h.', 'Predict $P(Y>x+6\\mid X=x)$.'),
    later(1, eqn('Step 1 · $f_X$, the first failure', 'f_X(x)=\\int_x^{\\infty}\\tfrac1{18}e^{-(x+y)/6}\\,dy=\\tfrac1{18}e^{-x/6}\\cdot6e^{-x/6}=\\tfrac13e^{-x/3},\\quad x>0',
      'Integrate out $y$ over $y>x$. This is the minimum, of rate $\\tfrac16+\\tfrac16$.')),
    later(2, eqn('Step 2 · $f_{Y|X}$', 'f_{Y|X}(y\\mid x)=\\frac{\\tfrac1{18}e^{-(x+y)/6}}{\\tfrac13e^{-x/3}}=\\tfrac16e^{-(y-x)/6},\\qquad y>x',
      'Use $e^{-(x+y)/6}/e^{-x/3}=e^{-(y-x)/6}$.')) ]),

slide('m7-ex-machines-b', 'Worked example: the second of two failures (2/2)', EW,
  'Find the other conditional density and two conditional probabilities of the machines.',
  'worked example conditional density second failure probabilities memoryless',
  FIG(figMachines, 'Step from the slab $X=3$ to the slab $Y=12$. Green: the conditional density.', {frames:{labels:['$Y$ given $X=3$','$X$ given $Y=12$']}}),
  [ eqn('Step 3 · $f_Y$ and $f_{X|Y}$', '\\begin{aligned}f_Y(y)&=\\tfrac1{18}e^{-y/6}\\Big[-6e^{-x/6}\\Big]_0^y=\\tfrac13e^{-y/6}\\big(1-e^{-y/6}\\big)\\\\f_{X|Y}(x\\mid y)&=\\frac{e^{-x/6}}{6\\big(1-e^{-y/6}\\big)},\\qquad0<x<y\\end{aligned}',
      'Integrate out $x$ over $0<x<y$, then divide.'),
    later(1, eqn('Step 4 · Two probabilities', '\\begin{aligned}P(Y>x+6\\mid X=x)&=\\int_{x+6}^{\\infty}\\tfrac16e^{-(y-x)/6}\\,dy=e^{-1}\\approx0.3679\\\\P(X<6\\mid Y=12)&=\\int_0^6\\frac{e^{-x/6}\\,dx}{6(1-e^{-2})}=\\frac{1-e^{-1}}{1-e^{-2}}=\\frac1{1+e^{-1}}\\approx0.7311\\end{aligned}',
      'For the second, use $1-e^{-2}=(1-e^{-1})(1+e^{-1})$.')),
    later(2, note('ok', 'Check', 'The first is $e^{-1}$ for every $x>0$, as predicted. The remaining life of the other machine is again exponential with mean $6$.')),
    later(3, note('err', 'Common error', 'Writing $f_{Y|X}$ with the factor $\\tfrac1{18}$, or on $y>0$. Only $y>x$ is possible.')) ], {steps:3}),

slide('m7-ex-noise', 'Worked example: a signal read through noise (1/2)', EW,
  'Build the joint density of a signal and a noisy reading by the product rule and find the signal given the reading.',
  'worked example signal noise uniform reading product rule conditional density three cases band',
  FIG(figNoise, 'Top: the band where the pair $(X,W)$ lives, with an amber slab. Bottom: the slice, dashed, and the conditional density, green. Step from $W$ given $X=1$ to $X$ given three readings.',
    {frames:{labels:['$W$ given $X=1$','$X$ given $W=1$','$X$ given $W=3$','$X$ given $W=5$']}}),
  [ given('m7-ex-noise', 'A signal $X$ uniform on $(0,4)$ and an independent noise $N$ uniform on $(0,2)$. The reading is $W=X+N$.<div class="nsep"></div>Find $f_{W|X}$, $f_{X,W}$, $f_W$ and $f_{X|W}$.',
      ['$\\tfrac12$ on $(1,3)$','$\\tfrac14$ on $(0,4)$','$\\tfrac12$ on $(3,5)$'], 0, 'The signal is at most $2$ below the reading: $w-2<x<w$.', 'Predict $f_{X|W}(x\\mid3)$.'),
    later(1, eqn('Step 1 · The product rule', 'f_{W|X}(w\\mid x)=\\tfrac12\\ \\ (x<w<x+2),\\qquad f_{X,W}=f_{W|X}\\,f_X=\\tfrac12\\cdot\\tfrac14=\\tfrac18\\ \\text{on the band}',
      'Given $X=x$, $W=x+N$ is uniform on $(x,x+2)$. The band is $0<x<4$, $x<w<x+2$.')),
    later(2, eqn('Step 2 · The marginal of $W$', 'f_W(w)=\\int_{\\max(0,w-2)}^{\\min(4,w)}\\tfrac18\\,dx=\\tfrac w8\\ \\text{on }(0,2),\\quad\\tfrac14\\ \\text{on }(2,4),\\quad\\tfrac{6-w}8\\ \\text{on }(4,6)',
      'At fixed $w$, $x$ runs over $(w-2,w)$, cut to $(0,4)$.')) ]),

slide('m7-ex-noise-b', 'Worked example: a signal read through noise (2/2)', EW,
  'Divide the joint density by the marginal of the reading to find the signal given each reading.',
  'worked example conditional density signal given reading uniform three cases',
  FIG(figNoise, 'Step from $W$ given $X=1$ to $X$ given three readings.', {frames:{labels:['$W$ given $X=1$','$X$ given $W=1$','$X$ given $W=3$','$X$ given $W=5$']}}),
  [ eqn('Step 3 · The ratio', 'f_{X|W}(x\\mid w)=\\frac{1/8}{f_W(w)}=\\tfrac1w\\ \\text{on }(0,w),\\quad\\tfrac12\\ \\text{on }(w-2,w),\\quad\\tfrac1{6-w}\\ \\text{on }(w-2,4)',
      'For $w$ in $(0,2)$, $(2,4)$ and $(4,6)$. A constant on the slice: $X$ given $W=w$ is uniform on it.'),
    later(1, eqn('Step 4 · Three readings', 'W=1:\\ X\\sim\\text{uniform}(0,1),\\qquad W=3:\\ \\text{uniform}(1,3),\\qquad W=5:\\ \\text{uniform}(3,4)',
      'Put $w=1,3,5$ in Step 3.')),
    later(2, note('ok', 'Check', 'The area of $f_W$ is $\\tfrac14+\\tfrac12+\\tfrac14=1$. Also $f_{X|W}(x\\mid3)=\\tfrac12$ on $(1,3)$, as predicted.')),
    later(3, note('err', 'Common error', 'Using $f_{W|X}$ as $f_{X|W}$. Given $W=1$, $X$ has density $1$ on $(0,1)$, not $\\tfrac12$.')) ], {steps:3}),

slide('m7-indep-cond', 'Independence and conditional models', E74,
  'Test independence by comparing the conditional model of X given every value of Y with the marginal of X.',
  'independence conditional pmf pdf equals marginal every y dependent table signal',
  [FIG(figIndep, 'The table of Section 7.3: $P_X$ beside $P_{X|Y}(x\\mid y)$. Step through $y$. The conditional PMF moves with $y$, so $X$ and $Y$ are dependent.',
    {frames:{labels:['$y=1$','$y=2$','$y=3$']}}),
   {t:'legend', at:'tr', items:[['in','$P_X(x)$'], ['out','$P_{X|Y}(x\\mid y)$']]}],
  [ eq('Independence', '\\begin{aligned}X,Y\\ \\text{independent}&\\iff f_{X|Y}(x\\mid y)=f_X(x)\\ \\text{ for every }y\\text{ with }f_Y(y)>0\\\\&\\iff P_{X|Y}(x\\mid y)=P_X(x)\\ \\text{ for every }y\\text{ with }P_Y(y)>0\\end{aligned}'),
    note('def', 'Two dependent pairs', 'The table has $P_X=(\\tfrac3{10},\\tfrac25,\\tfrac3{10})$, but $P_{X|Y}(\\cdot\\mid1)=(\\tfrac57,\\tfrac3{14},\\tfrac1{14})$. In the signal model, $X$ given $W=1$ is uniform on $(0,1)$, and given $W=3$ on $(1,3)$.'),
    later(1, note('err', 'Common error', 'Testing one value of $y$. The equality must hold for every $y$ with $f_Y(y)>0$.')),
    later(2, given('m7-indep-cond', 'The Module 5 model $f_{X,Y}=\\tfrac{xy}4$ on $[0,2]^{2}$.<div class="nsep"></div>$f_{X|Y}(x\\mid y)$ is',
      ['$\\tfrac x2$ for every $y$','$\\tfrac{xy}4$','$\\tfrac xy$'], 0, '$f_Y(y)=\\tfrac y2$, and $\\tfrac{xy/4}{y/2}=\\tfrac x2=f_X(x)$.')) ]),

realGallery({ id:'m7-real-rv', nav:'Conditional models given a value around us', title:'Conditional models given a value around us', eyebrow:E74,
  objective:'Recognise a conditional density given the value of another quantity in everyday measurements.',
  keywords:'examples conditional density given value failure time pump position reading noise delay link load rainfall humidity',
  figs:g74,
  notes:[
    {t:'note', kind:'def', head:'A model for each value', html:'Each case fixes one quantity and gives the density of the other. The joint density is that conditional density times the density of the fixed quantity.'},
    {t:'note', kind:'warn', head:'Read the right direction', html:'The position given the reading is not the reading given the position. Each direction divides by a different marginal.'}
  ]}),

labScene('m7-lab-rv', 'Slice and conditional density', E74,
  'Move a slice across a joint density and watch the slice before and after the division by its area.',
  'laboratory slice conditional density marginal unit square machines signal noise',
  'Choose a model and the given variable, then move the slice. Watch the slice before and after the division by its area.', 'RV'),

codeScene('m7-code-rv', 'Conditioning by a value', E74,
  'Integrate a slice to one and estimate conditional probabilities from the draws that fall in a thin window.',
  'code matlab python program slice trapz conditional probability thin window machines signal'),

/* ---------------------------------------------------------------- 7.5 ---- */
slide('m7-ev-given-rv', 'Conditional mean given a value', E75,
  'Compute the conditional mean of X given Y = y from the conditional model and read E[X|Y] as a function of Y.',
  'conditional expected value given a random variable function of Y random variable table',
  FIG(figEvGiven, 'Top: $E[X\\mid Y=y]$ for the table of Section 7.3, one value for each $y$. Bottom: $P_Y(y)$, the probability of each value.'),
  [ eq('Against the conditional model', '\\begin{aligned}E[X\\mid Y=y]&=\\sum_xx\\,P_{X|Y}(x\\mid y)\\quad\\text{or}\\quad\\int x\\,f_{X|Y}(x\\mid y)\\,dx\\\\E[g(X,Y)\\mid Y=y]&=\\int g(x,y)\\,f_{X|Y}(x\\mid y)\\,dx\\end{aligned}'),
    note('def', 'A function of $Y$', 'Write $g(y)=E[X\\mid Y=y]$. Then $E[X\\mid Y]=g(Y)$ is a random variable: it takes the value $g(y)$ when $Y=y$. For independent $X$ and $Y$, $E[X\\mid Y=y]=E[X]$.'),
    later(1, note('err', 'Common error', 'Reading $E[X\\mid Y=y]$ as one number. It changes with $y$: here $\\tfrac{19}{14}$, $2$ and $\\tfrac{41}{16}$.')),
    later(2, given('m7-ev-given-rv', 'The table, with $P_{X|Y}(\\cdot\\mid2)=(\\tfrac15,\\tfrac35,\\tfrac15)$ on $x=1,2,3$.<div class="nsep"></div>$E[X\\mid Y=2]$ is',
      ['$2$','$\\tfrac{19}{14}$','$\\tfrac{41}{16}$'], 0, 'The conditional PMF is symmetric about $2$.')) ]),

slide('m7-ex-curve', 'Worked example: two conditional-mean curves (1/2)', EW,
  'Find the conditional mean and variance as functions of the given value for the machines and for the signal model.',
  'worked example conditional mean curve conditional variance machines signal noise uniform exponential',
  FIG(figCurve, 'Top: the conditional mean, green. Bottom: the density of the given variable. Step from the machines to the signal model, where the dashed lines bound the conditional support.',
    {frames:{labels:['machines','signal']}}),
  [ given('m7-ex-curve', 'The machines of Section 7.4 and the signal model $W=X+N$.<div class="nsep"></div>Find the conditional mean and variance of $Y$ given $X=x$, and of $X$ given $W=w$.',
      ['changes with $w$','$\\tfrac13$ for every $w$','$\\tfrac43$ for every $w$'], 0, 'The conditional support is short near $w=0$ and $w=6$.', 'Predict $\\operatorname{Var}[X\\mid W=w]$.'),
    later(1, eqn('Step 1 · Machines: the conditional mean', 'E[Y\\mid X=x]=\\int_x^{\\infty}y\\,\\tfrac16e^{-(y-x)/6}\\,dy=\\int_0^{\\infty}(x+u)\\,\\tfrac16e^{-u/6}\\,du=x+6',
      'Put $u=y-x$. $U$ is exponential with mean $6$.')),
    later(2, eqn('Step 2 · Machines: the conditional variance', '\\operatorname{Var}[Y\\mid X=x]=\\operatorname{Var}[x+U]=\\operatorname{Var}[U]=6^{2}=36',
      'Adding the constant $x$ does not change the spread. An exponential of mean $6$ has variance $36$.')) ]),

slide('m7-ex-curve-b', 'Worked example: two conditional-mean curves (2/2)', EW,
  'Find the conditional mean and variance of the signal given the reading, piece by piece.',
  'worked example conditional mean variance signal uniform pieces',
  FIG(figCurve, 'Step to the signal model. The dashed lines bound the conditional support.', {frames:{labels:['machines','signal']}}),
  [ eqn('Step 3 · Signal: the conditional mean', 'E[X\\mid W=w]=\\tfrac w2\\ \\ (0<w<2),\\qquad w-1\\ \\ (2<w<4),\\qquad\\tfrac{w+2}2\\ \\ (4<w<6)',
      'Given $W=w$, $X$ is uniform on $(a,b)$, with mean $\\tfrac{a+b}2$.'),
    later(1, eqn('Step 4 · Signal: the conditional variance', '\\operatorname{Var}[X\\mid W=w]=\\tfrac{w^{2}}{12},\\qquad\\tfrac{2^{2}}{12}=\\tfrac13,\\qquad\\tfrac{(6-w)^{2}}{12}',
      'A uniform on $(a,b)$ has variance $(b-a)^{2}/12$. The same three ranges of $w$.')),
    later(2, note('ok', 'Check', 'At $w=2$ the pieces meet: mean $1$ and variance $\\tfrac13$. The variance changes with $w$, as predicted.')),
    later(3, note('err', 'Common error', 'A constant variance in the signal model. Near $w=0$, $X$ is pinned to $(0,w)$.')) ], {steps:3}),

slide('m7-iterated', 'Iterated expectation', E75,
  'Average the conditional means with the weights of the given variable to recover the unconditional mean.',
  'iterated expectation law of total expectation weighted average conditional means proof',
  FIG(figIter, 'Top: the conditional means, with $E[X]$ dashed. Bottom: the weights $P_Y(y)$. Step to two cases with very unequal weights.',
    {frames:{labels:['the table','two cases']}}),
  [ eqn('Weighted back to the whole', '\\begin{aligned}E\\big[E[X\\mid Y]\\big]&=\\sum_yE[X\\mid Y=y]\\,P_Y(y)=\\sum_y\\sum_xx\\,P_{X|Y}(x\\mid y)\\,P_Y(y)\\\\&=\\sum_xx\\sum_yP_{X,Y}(x,y)=\\sum_xx\\,P_X(x)=E[X]\\\\\\int E[X\\mid Y=y]\\,f_Y(y)\\,dy&=\\iint x\\,f_{X,Y}(x,y)\\,dx\\,dy=E[X]\\end{aligned}',
      'The integrals may swap when $E[\\lvert X\\rvert]$ is finite.'),
    later(1, note('ok', 'The table', '$\\tfrac{19}{14}\\cdot\\tfrac7{25}+2\\cdot\\tfrac25+\\tfrac{41}{16}\\cdot\\tfrac8{25}=\\tfrac{19}{50}+\\tfrac{40}{50}+\\tfrac{41}{50}=2=E[X]$. The unweighted average of the three means is $1.973$.')),
    later(2, note('err', 'Common error', 'The unweighted average of the conditional means. For the two cases it gives $6$, not $2.0$.'),
      given('m7-iterated', 'Two cases: $Y\\in\\{1,2\\}$ with $P_Y=(0.9,0.1)$, $E[X\\mid Y=1]=1$ and $E[X\\mid Y=2]=11$.<div class="nsep"></div>$E[X]$ is',
        ['$2.0$','$6$','$11$'], 0, '$0.9(1)+0.1(11)=2.0$.')) ]),

slide('m7-ex-iter-cont', 'Worked example: iterated expectation with densities (1/2)', EW,
  'Find an unconditional mean by weighting a conditional-mean curve with a density, and check it against a marginal.',
  'worked example iterated expectation density machines signal weighted integral marginal check',
  FIG(figIterCont, 'Top: the conditional mean and the mean it averages to, dashed. Bottom: the density that gives the weights. Step from the machines to the signal model.',
    {frames:{labels:['machines','signal']}}),
  [ given('m7-ex-iter-cont', 'The machines, with $E[Y\\mid X=x]=x+6$ and $f_X=\\tfrac13e^{-x/3}$. The signal model, with $E[X\\mid W=w]$ in three pieces.<div class="nsep"></div>Find $E[Y]$ and $E\\big[E[X\\mid W]\\big]$, and check each against a marginal density.',
      ['$9$','$12$','$6$'], 0, '$E[Y]=E[X]+6$, and the first failure has mean $3$ h.', 'Predict $E[Y]$ in hours.'),
    later(1, eqn('Step 1 · Machines: weight with $f_X$', 'E[Y]=\\int_0^{\\infty}(x+6)\\,\\tfrac13e^{-x/3}\\,dx=E[X]+6=3+6=9',
      '$X$ is exponential with mean $3$, and its density has area $1$.')),
    later(2, eqn('Step 2 · Machines: check with $f_Y$', 'f_Y(y)=2\\cdot\\tfrac16e^{-y/6}-\\tfrac13e^{-y/3},\\qquad E[Y]=2(6)-3=9',
      'Expand $f_Y$ into two exponential densities and use their means.')) ]),

slide('m7-ex-iter-cont-b', 'Worked example: iterated expectation with densities (2/2)', EW,
  'Average the conditional mean of the signal with the density of the reading.',
  'worked example iterated expectation signal three pieces integral',
  FIG(figIterCont, 'Step to the signal model. The dashed line is the mean the curve averages to.', {frames:{labels:['machines','signal']}}),
  [ eqn('Step 3 · Signal: weight with $f_W$', '\\begin{aligned}\\int_0^2\\tfrac w2\\cdot\\tfrac w8\\,dw&=\\Big[\\tfrac{w^{3}}{48}\\Big]_0^2=\\tfrac16,\\qquad\\int_2^4\\tfrac{w-1}4\\,dw=\\tfrac14\\Big[\\tfrac{w^{2}}2-w\\Big]_2^4=1\\\\\\int_4^6\\tfrac{(w+2)(6-w)}{16}\\,dw&=\\tfrac1{16}\\Big[-\\tfrac{w^{3}}3+2w^{2}+12w\\Big]_4^6=\\tfrac56\\end{aligned}',
      'Each piece of the mean curve is weighted by the same piece of $f_W$.'),
    later(1, eqn('Step 4 · Signal: add', 'E\\big[E[X\\mid W]\\big]=\\tfrac16+1+\\tfrac56=2=E[X]',
      '$X$ is uniform on $(0,4)$, so $E[X]=2$.')),
    later(2, note('ok', 'Check', 'Both routes agree: $9$ for the machines, as predicted, and $2$ for the signal.')),
    later(3, note('err', 'Common error', 'Weighting with the density of the wrong variable. $\\int(x+6)\\,f_Y(x)\\,dx=15$, not $9$.')) ], {steps:3}),

slide('m7-ex-random-rate', 'Worked example: a random rate (1/2)', EW,
  'Find the mean and variance of an exponential time whose rate is itself random, by iterated expectation.',
  'worked example random rate exponential uniform iterated expectation logarithm variance',
  FIG(figRate, 'Top: $E[X\\mid Y=y]=\\tfrac1y$, green, with $E[X]$ dashed and the wrong value $1/E[Y]$ dotted. Bottom: the uniform density of the rate $Y$.'),
  [ given('m7-ex-random-rate', 'A rate $Y$ is uniform on $(1,3)$ per second. Given $Y=y$, a waiting time $X$ is exponential with rate $y$.<div class="nsep"></div>Find $E[X]$, $E[X^{2}]$ and $\\operatorname{Var}[X]$, and compare $E[X]$ with $1/E[Y]$.',
      ['above $0.5$','equal to $0.5$','below $0.5$'], 0, 'The curve $\\tfrac1y$ bends upward, so small rates add more than large rates take away.', 'Predict $E[X]$ against $1/E[Y]=0.5$ s.'),
    later(1, eqn('Step 1 · Given the rate', 'E[X\\mid Y=y]=\\tfrac1y,\\qquad E[X^{2}\\mid Y=y]=\\tfrac1{y^{2}}+\\tfrac1{y^{2}}=\\tfrac2{y^{2}}',
      'An exponential of rate $y$ has mean $1/y$ and variance $1/y^{2}$.')),
    later(2, eqn('Step 2 · Weight with $f_Y=\\tfrac12$', 'E[X]=\\int_1^3\\tfrac1y\\cdot\\tfrac12\\,dy=\\tfrac12\\Big[\\ln y\\Big]_1^3=\\tfrac12\\ln3\\approx0.5493',
      'Use $\\int dy/y=\\ln y$.')) ]),

slide('m7-ex-random-rate-b', 'Worked example: a random rate (2/2)', EW,
  'Find the second moment and the variance of the waiting time with a random rate.',
  'worked example iterated expectation second moment variance random rate',
  FIG(figRate, 'Top: $E[X\\mid Y=y]=\\tfrac1y$, with $E[X]$ dashed. Bottom: the uniform density of the rate.'),
  [ eqn('Step 3 · The second moment', 'E[X^{2}]=\\int_1^3\\tfrac2{y^{2}}\\cdot\\tfrac12\\,dy=\\Big[-\\tfrac1y\\Big]_1^3=1-\\tfrac13=\\tfrac23',
      'Iterated expectation, applied to $X^{2}$. The antiderivative of $1/y^{2}$ is $-1/y$.'),
    later(1, eqn('Step 4 · The variance', '\\operatorname{Var}[X]=E[X^{2}]-(E[X])^{2}=\\tfrac23-\\left(\\tfrac12\\ln3\\right)^{2}\\approx0.3649\\ \\text{s}^{2}',
      'The shortcut, with the moments of Steps 2 and 3.')),
    later(2, note('ok', 'Check', '$E[X]\\approx0.5493$ s is above $1/E[Y]=0.5$ s, as predicted. It lies between $\\tfrac13$ and $1$, the range of $\\tfrac1y$.')),
    later(3, note('err', 'Common error', '$E[X]=1/E[Y]=0.5$. The mean of $\\tfrac1Y$ is not $1$ over the mean of $Y$.')) ], {steps:3}),

realGallery({ id:'m7-real-iter', nav:'Weighted conditional means around us', title:'Weighted conditional means around us', eyebrow:E75,
  objective:'Recognise an overall mean as conditional means weighted by the probabilities of the cases.',
  keywords:'examples iterated expectation weighted mean delay load revenue weather battery supplier score question type',
  figs:g75,
  notes:[
    {t:'note', kind:'def', head:'Weighted back to the whole', html:'Each overall mean is $E[X]=\\sum_yE[X\\mid Y=y]\\,P_Y(y)$: the mean in each case, weighted by how often the case occurs.'},
    {t:'note', kind:'warn', head:'Not an equal-weight average', html:'A rare case with a large mean moves the total only by its weight.'}
  ]}),

labScene('m7-lab-iter', 'The curve and its weights', E75,
  'Move a window over the given variable and compare the weighted mean, the unweighted average of the curve and the weighted average over the window.',
  'laboratory conditional mean curve weights window iterated expectation table machines signal',
  'Choose a model and move the window. Compare the full weighted mean, the unweighted average of the curve and the weighted average over the window.', 'IE'),

codeScene('m7-code-iter', 'Iterated expectation', E75,
  'Weight conditional means by a PMF, simulate a random rate, and read a conditional mean from a thin window of draws.',
  'code matlab python program iterated expectation weighted mean random rate trapz thin window')
];

window.SCENES_M7 = (window.SCENES_M7||[]).concat(SC);
})();
