/* ==========================================================================
   Module 6 — Derived random variables, part A.

   Textbook Chapter 6, Sections 6.1 and 6.2: the PMF of a function of two
   discrete random variables, and the CDF method for a function of one
   continuous random variable. The order of ideas follows the lecture notes,
   weeks 10 and 11; every story and every number is new or reused from
   Module 5. A derived random variable is called W.

   Colour roles: the support takes no event colour; the set {W <= w} and a
   computed probability are C.out; the level W = w and a merging row are C.h;
   X is C.in and Y is C.mid; an error is C.err.

   The second part of the module (Sections 6.4 to 6.6) is in its own file,
   which appends its scenes to window.SCENES_M6.
   ========================================================================== */
(function(){
const P = PLOT, C = P.COL;
const TX = (s, o) => P.texName(s, o);
const { tint, widen, pmf, pdf, cdfc, joint, ptable, pullback } = PFIG;
const SVG = (W, H, g) => `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" role="img" font-family="Inter,-apple-system,sans-serif">${g.join('')}</svg>`;
const f2 = v => (+v).toFixed(2);
/* the frame a figure played in frames is at, as an integer and as a number */
const FR = v => v && v.frame!=null ? Math.round(v.frame) : 0;
const FRC = v => v && v.frame!=null ? v.frame : 0;
/* a straight line between two values at the fraction u */
const mix = (a, b, u) => a + (b-a)*u;
/* the axes skip the number at the origin, which here is a value of the variable */
const Z = a => a.note(0, 0, '0', {tex:true, anchor:'middle', color:C.muted, fs:14, dy:20});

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

/* ---- shared models of this part ---------------------------------------- */
/* a small joint PMF, x in the rows and y in the columns, for the rule */
const T2 = [['0.10','0.05','0.15'],['0.10','0.20','0.10'],['0.05','0.15','0.10']];
/* the bakery: boxes sold X in the rows, price Y in {5, 10} in the columns */
const BAKE = [['0.08','0.12'],['0.15','0.10'],['0.20','0.15'],['0.12','0.08']];
const BAKE_X = [0,1,2,3], BAKE_Y = [5,10];
/* the two picks of a robot arm, success probability 0.8 (Module 5) */
const PICKS = [{x:0,y:0,p:0.04},{x:1,y:0,p:0.16},{x:1,y:1,p:0.16},{x:2,y:2,p:0.64}];
/* labels of the picks placed clear of the line y = x */
const PICK_POS = { '0,0':{dx:-26,dy:-14}, '1,0':{dx:32,dy:-12}, '1,1':{dx:-26,dy:-16}, '2,2':{dx:-26,dy:-16} };

/* ---- 6.0 figure ----------------------------------------------------------- */
/* The power w = v^2 of a voltage, the level w and the set of v below it,
   drawn for the dark opening page. */
function figOpen(){
  const W = 640, H = 400, L = 70, R = 610, T = 40, B = 320;
  const sx = v => L + (v+2)*(R-L)/4, sy = w => B - w*(B-T)/4.3;
  const ink = '#E6E2D9', mut = '#B9B3A8', g = [], w0 = 2.25, r0 = Math.sqrt(w0);
  /* the axes: v across, w up at the left edge */
  g.push(`<line x1="${L}" y1="${B}" x2="${R}" y2="${B}" stroke="${mut}" stroke-width="1.4"/>`);
  g.push(`<line x1="${L}" y1="${B}" x2="${L}" y2="${T-10}" stroke="${mut}" stroke-width="1.4"/>`);
  /* the parabola w = v^2 on [-2, 2], cut at the top of the frame */
  const pts = [];
  for(let i=0;i<=120;i++){ const v = -2 + 4*i/120; if(v*v <= 4.25) pts.push(`${f2(sx(v))},${f2(sy(v*v))}`); }
  g.push(`<path d="M${pts.join('L')}" fill="none" stroke="${C.in}" stroke-width="3"/>`);
  /* the level W = w and the drops to the axis */
  g.push(`<line x1="${L}" y1="${f2(sy(w0))}" x2="${R}" y2="${f2(sy(w0))}" stroke="${C.h}" stroke-width="2" stroke-dasharray="7 6"/>`);
  [-r0, r0].forEach(v => g.push(`<line x1="${f2(sx(v))}" y1="${f2(sy(w0))}" x2="${f2(sx(v))}" y2="${B}" stroke="${C.h}" stroke-width="1.6" stroke-dasharray="4 4"/>`));
  /* the set {v^2 <= w} on the v axis */
  g.push(`<line x1="${f2(sx(-r0))}" y1="${B}" x2="${f2(sx(r0))}" y2="${B}" stroke="${C.h}" stroke-width="7" stroke-linecap="round"/>`);
  g.push(TX('W=V^{2}', {xMid:sx(0), baseline:sy(3.7), size:20, color:ink, figW:W}));
  g.push(TX('w', {xRight:L-10, baseline:sy(w0)+6, size:18, color:ink, figW:W}));
  g.push(TX('\\{V^{2}\\le w\\}', {xMid:sx(0), baseline:B+34, size:18, color:ink, figW:W}));
  g.push(TX('v', {xLeft:R-14, baseline:B+30, size:18, color:ink, figW:W}));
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
  return joint({ pts:PICKS.map(p => Object.assign({}, p, PICK_POS[p.x+','+p.y])), xr:[-0.7,3.2], yr:[-0.7,3], h:380,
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

/* ---- galleries ------------------------------------------------------------ */
/* the canvas of a gallery figure */
const GX = o => Object.assign({w:520, h:270}, o);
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

const E61 = 'Module 6 · Functions of two discrete variables', E62 = 'Module 6 · Functions of one continuous variable',
      EW = 'Module 6 · Worked example';

/* A teaching slide: the figure on the left, the cards on the right. */
const slide = (id, nav, eyebrow, objective, keywords, fig, cards, extra) => Object.assign({ id, module:'M6', nav, title:nav,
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
/* ---------------------------------------------------------------- 6.0 ---- */
{ id:'m6-open', module:'M6', nav:'Module 6 opening', title:'Derived Random Variables',
  objective:'State what a derived random variable is, and the two results the module ends with.',
  keywords:'module 6 overview derived random variable function cdf method maximum minimum sum',
  dark:true, steps:0, blocks:[
  {t:'eyebrow', text:'Module 6 · Derived random variables'},
  {t:'title', level:1, text:'Derived Random Variables'},
  {t:'lede', text:'A voltage $V$ is measured, but the power $V^{2}/r_0$ heats the resistor. Two jobs run, and we wait for the later one. Each new number is built from old ones. How do we find its model?'},
  {t:'cols', ratio:'c-6-6', vcenter:true, left:[
    {t:'stack', style:'--ts:1.6;gap:34px', items:[
      {t:'note', kind:'warn', head:'Result 1', html:'<span style="color:var(--graphite)">Ask for the CDF of the new variable, $F_W(w)=P(W\\le w)$, as an event about the old ones. Then differentiate.</span>'},
      {t:'note', kind:'warn', head:'Result 2', html:'<span style="color:var(--graphite)">The maximum, the minimum and the sum of two random variables are the three functions that come back most.</span>'}
    ]}
  ], right:[
    {t:'fig', svg:figOpen}
  ]}
]},

/* ---------------------------------------------------------------- 6.1 ---- */
slide('m6-pmf2', 'The PMF of a function of two variables', E61,
  'Find the PMF of W = g(X,Y) by adding the joint PMF over the cells with g(x,y) = w.',
  'pmf derived random variable function of two discrete random variables sum over cells range',
  FIG(figTable2, 'A joint PMF with $x$ in the rows. The three green cells have $x+y=2$. Together they make the event $\\{W=2\\}$ for $W=X+Y$.'),
  [ eq('PMF of $W=g(X,Y)$', 'P_W(w)=\\sum_{(x,y):\\,g(x,y)=w}P_{X,Y}(x,y)'),
    note('def', 'Derivation', 'The event $\\{W=w\\}$ is the union of the mutually exclusive events $\\{X=x,\\,Y=y\\}$ with $g(x,y)=w$. Their probabilities add, as in the Module 3 rule. The derived variable is called $W$, because $Y$ now names the second variable. Its range $S_W$ holds the values $g(x,y)$ of the cells with positive probability.'),
    later(1, note('err', 'Common error', 'Reading $P_W(w)$ from one cell. Several cells can give the same $w$, and every one of them counts.')),
    later(2, given('m6-pmf2', 'The table of the figure and $W=X+Y$.<div class="nsep"></div>$P_W(2)$ is',
      ['$0.40$','$0.20$','$0.15$'], 0, 'Three cells lie on $x+y=2$: $0.15+0.20+0.05$.')) ]),

slide('m6-ex-merge', 'Worked example: boxes sold and revenue (1/2)', EW,
  'Find the PMF and the expected value of a product of two dependent discrete variables.',
  'worked example pmf of product xy joint table cells merge revenue bakery expected value',
  FIG(figMerge, 'Boxes sold $X$ and price $Y$. Amber: the row $X=0$, which gives $W=0$ throughout. Green: the two cells with $W=10$. Step to the PMF of $W$.',
    {frames:{labels:['the table','$P_W$']}}),
  [ given('m6-ex-merge', 'A bakery sells $X\\in\\{0,1,2,3\\}$ boxes in an hour. A box costs $Y=5$ or $Y=10$ euros, by the hour\'s offer. The table gives $P_{X,Y}$, and the revenue is $W=XY$.<div class="nsep"></div>Find $P_W$ and $E[W]$.',
      ['$0.30$','$0.20$','$0.10$'], 0, 'Two cells give $10$: $(1,10)$ and $(2,5)$.', 'Predict $P_W(10)$.'),
    later(1, eqn('Step 1 · The value of $w=xy$ in each cell', '\\begin{aligned}x=0:&\\quad w=0,\\;0\\qquad x=1:\\quad w=5,\\;10\\\\x=2:&\\quad w=10,\\;20\\qquad x=3:\\quad w=15,\\;30\\end{aligned}',
      'Multiply the number of boxes by the price, for $y=5$ and $y=10$.')),
    later(2, eqn('Step 2 · Merge the cells', '\\begin{aligned}P_W(0)&=0.08+0.12=0.20,\\quad P_W(5)=0.15,\\quad P_W(10)=0.10+0.20=0.30\\\\P_W(15)&=0.12,\\quad P_W(20)=0.15,\\quad P_W(30)=0.08\\end{aligned}',
      'Add the cells with the same $w$.')) ]),

slide('m6-ex-merge-b', 'Worked example: boxes sold and revenue (2/2)', EW,
  'Compute the mean revenue from the PMF of W and again from the cells of the table.',
  'worked example expected value pmf of product cells two routes bakery',
  FIG(figMerge, 'Step to the PMF of $W$. Its stems collect the cells of the table.', {frames:{labels:['the table','$P_W$']}}),
  [ eqn('Step 3 · The mean from $P_W$', 'E[W]=5(0.15)+10(0.30)+15(0.12)+20(0.15)+30(0.08)=10.95',
      'The term $w=0$ adds nothing.'),
    later(1, eqn('Step 4 · The mean from the cells', '\\sum_{x,y}xy\\,P_{X,Y}(x,y)=5(0.15)+10(0.10)+10(0.20)+20(0.15)+15(0.12)+30(0.08)=10.95',
      'The same sum, before the cells merge.')),
    later(2, note('ok', 'Check', '$0.20+0.15+0.30+0.12+0.15+0.08=1$, and both routes give $10.95$ euros.')),
    later(3, note('err', 'Common error', 'Listing $W=10$ with one cell, $0.10$ or $0.20$. The two cells merge into $0.30$, as the row $X=0$ merges into $W=0$.')) ], {steps:3}),

slide('m6-ex-picks', 'Worked example: the sum and difference of two picks (1/2)', EW,
  'Find the PMF of the sum and of the difference of a dependent pair and read the mean and variance from it.',
  'worked example pmf of sum difference picks robot arm variance dependent product rule',
  FIG(figPicksW, 'The PMF of $W=X+Y$ for the two picks. Step to the plane: the three green points on $y=x$ give $X-Y=0$, and the amber point gives $X-Y=1$.',
    {frames:{labels:['$W=X+Y$','$W=X-Y$']}}),
  [ given('m6-ex-picks', 'The two picks of Module 5: $0.04$ at $(0,0)$, $0.16$ at $(1,0)$ and $(1,1)$, $0.64$ at $(2,2)$.<div class="nsep"></div>Find $P_W$, $E[W]$, $\\operatorname{Var}[W]$ for $W=X+Y$, and $P_W$ for $W=X-Y$.',
      ['$0.84$','$0.4688$','$0.04$'], 0, 'Three points lie on $y=x$: $0.04+0.16+0.64$.', 'Predict $P(X=Y)$.'),
    later(1, eqn('Step 1 · $W=X+Y$ point by point', '(0,0)\\to0,\\;(1,0)\\to1,\\;(1,1)\\to2,\\;(2,2)\\to4,\\qquad P_W(0,1,2,4)=(0.04,\\;0.16,\\;0.16,\\;0.64)',
      'Each point gives a different $w$, so no cells merge.')),
    later(2, eqn('Step 2 · Mean and second moment', '\\begin{aligned}E[W]&=1(0.16)+2(0.16)+4(0.64)=3.04\\\\E[W^{2}]&=1(0.16)+4(0.16)+16(0.64)=11.04\\end{aligned}',
      'Weight each value of $W$ by its probability.')) ]),

slide('m6-ex-picks-b', 'Worked example: the sum and difference of two picks (2/2)', EW,
  'Find the variance of the sum and the PMF of the difference of the two picks.',
  'worked example variance pmf of difference picks',
  FIG(figPicksW, 'Step to the plane: the three green points on $y=x$ give $X-Y=0$, and the amber point gives $X-Y=1$.', {frames:{labels:['$W=X+Y$','$W=X-Y$']}}),
  [ eqn('Step 3 · The variance', '\\operatorname{Var}[W]=E[W^{2}]-(E[W])^{2}=11.04-3.04^{2}=11.04-9.2416=1.7984',
      'The shortcut. Module 5 found the same value without a PMF.'),
    later(1, eqn('Step 4 · $W=X-Y$', 'P_W(0)=0.04+0.16+0.64=0.84,\\qquad P_W(1)=0.16',
      '$(0,0)$, $(1,1)$ and $(2,2)$ give $0$, and $(1,0)$ gives $1$. No value is negative, since $Y\\le X$.')),
    later(2, note('ok', 'Check', '$0.84+0.16=1$, and $P(X=Y)=0.84$, as predicted.')),
    later(3, note('err', 'Common error', 'Using $\\sum_kP_X(k)P_Y(k)=0.4688$ for $P(X=Y)$. That needs independence.')) ], {steps:3}),

slide('m6-ex-minmax-pmf', 'Worked example: the larger and the smaller of two draws (1/2)', EW,
  'Find the PMFs of the maximum and the minimum of two independent discrete draws by counting cells.',
  'worked example pmf maximum minimum two independent uniform draws grid band expected value',
  FIG(figMinMax, 'The $16$ pairs, each labelled with $\\max(x,y)$. The green L-shaped band holds the seven pairs with maximum $4$. Step to $\\min(x,y)$.',
    {frames:{labels:['$\\max(X,Y)$','$\\min(X,Y)$']}}),
  [ given('m6-ex-minmax-pmf', 'Two independent draws $X$ and $Y$, each uniform on $\\{1,2,3,4\\}$. Each of the $16$ pairs has probability $\\tfrac1{16}$.<div class="nsep"></div>Find the PMFs of $\\max(X,Y)$ and $\\min(X,Y)$, and their means.',
      ['$\\tfrac7{16}$','$\\tfrac1{16}$','$\\tfrac14$'], 0, 'Seven of the $16$ cells contain a $4$.', 'Predict $P(\\max(X,Y)=4)$.'),
    later(1, eqn('Step 1 · The band of the maximum', '\\#\\{\\max=m\\}=m+m-1=2m-1,\\qquad P(\\max=m)=\\tfrac{2m-1}{16},\\quad m=1,\\dots,4',
      'Count $m$ cells in row $m$ and $m$ in column $m$. Subtract one, since both counts include $(m,m)$.')),
    later(2, eqn('Step 2 · The band of the minimum', '\\#\\{\\min=m\\}=2(5-m)-1=9-2m,\\qquad P(\\min=m)=\\tfrac{9-2m}{16},\\quad m=1,\\dots,4',
      'Now the other draw runs from $m$ to $4$: $5-m$ values.')) ]),

slide('m6-ex-minmax-pmf-b', 'Worked example: the larger and the smaller of two draws (2/2)', EW,
  'Find the means of the maximum and the minimum and check them with the sum.',
  'worked example expected value maximum minimum check sum',
  FIG(figMinMax, 'The $16$ pairs, labelled with $\\max(x,y)$. Step to $\\min(x,y)$.', {frames:{labels:['$\\max(X,Y)$','$\\min(X,Y)$']}}),
  [ eqn('Step 3 · The two means', '\\begin{aligned}E[\\max]&=\\tfrac{1(1)+2(3)+3(5)+4(7)}{16}=\\tfrac{50}{16}=3.125\\\\E[\\min]&=\\tfrac{1(7)+2(5)+3(3)+4(1)}{16}=\\tfrac{30}{16}=1.875\\end{aligned}',
      'Weight each $m$ by the size of its band.'),
    later(1, eqn('Step 4 · A check by the sum', '\\max(X,Y)+\\min(X,Y)=X+Y,\\qquad3.125+1.875=5=2.5+2.5',
      'For every pair, the larger plus the smaller is the sum. Each draw has mean $2.5$.')),
    later(2, note('ok', 'Check', 'Each PMF adds to $\\tfrac{1+3+5+7}{16}=1$, and $P(\\max=4)=\\tfrac7{16}$, as predicted.')),
    later(3, note('err', 'Common error', 'Writing $P(\\max=m)=P(X=m)P(Y=m)=\\tfrac1{16}$. That is the corner cell $(m,m)$ only. The band also holds the cells where one draw is below $m$.')) ], {steps:3}),

realGallery({ id:'m6-real-pmf2', nav:'Functions of two counts around us', title:'Functions of two counts around us', eyebrow:E61,
  objective:'Read the PMFs of sums, products and maxima of everyday pairs of counts.',
  keywords:'examples pmf of a function of two variables dice total cost items price sensor maximum shops sum',
  figs:g61,
  notes:[
    {t:'note', kind:'def', head:'Add the cells', html:'Each stem collects every pair $(x,y)$ with $g(x,y)=w$. Its height is the sum of their probabilities.'},
    {t:'note', kind:'warn', head:'Units on the axis', html:'$W$ carries the unit of what it measures: pips, euros, counts or items. A value of $P_W$ has none.'}
  ]}),

labScene('m6-lab-pmf2', 'Derived PMF', E61,
  'Choose a joint PMF and a function g, and add the cells of each value of W = g(X,Y).',
  'laboratory derived pmf function of two discrete variables cells table dependence sum product maximum minimum',
  'Choose $m$ and a function $g$, then move $t$. Watch which cells add into each value of $W$, and compare $E[W]$ from $P_W$ with the sum over the cells.', 'DP'),

codeScene('m6-code-pmf2', 'The PMF of a function of two', E61,
  'Accumulate the cells of a joint PMF into the PMF of a function of two variables in a program.',
  'code matlab python program pmf of a function of two variables accumulate cells simulation maximum minimum'),

/* ---------------------------------------------------------------- 6.2 ---- */
slide('m6-cdf-method', 'The CDF method', E62,
  'Find the CDF of W = g(X) as the probability of an event about X, then the PDF as its derivative.',
  'cdf method derived random variable continuous event about x derivative two checks',
  FIG(figCdfMethod, 'A waiting time $X$ in hours and $W=60X$ in minutes. The level $W=45$ meets the graph at $x=0.75$. So $\\{W\\le45\\}$ is the green set $\\{0\\le X\\le0.75\\}$ on the $x$-axis.'),
  [ note('def', 'Method', '<ol class="steps"><li>Write $\\{W\\le w\\}=\\{g(X)\\le w\\}$ as an event about $X$.</li><li>Its probability is $F_W(w)$, piece by piece in $w$.</li><li>$f_W(w)=dF_W(w)/dw$ where the derivative exists.</li><li>Check: no jump where two pieces meet, and area $1$ under $f_W$.</li></ol>'),
    eq('$X$ uniform $(0,2)$ h, $W=60X$ min', '\\begin{aligned}F_W(w)&=P(60X\\le w)=P\\left(X\\le\\tfrac w{60}\\right)=\\tfrac w{120},\\quad0\\le w\\le120\\\\f_W(w)&=\\tfrac1{120},\\quad0<w<120\\end{aligned}'),
    later(1, note('err', 'Common error', 'Translating $\\{W\\le w\\}$ into $\\{X\\le w\\}$. The set of $x$ comes from $g(x)\\le w$, here $x\\le w/60$.')),
    later(2, given('m6-cdf-method', 'The waiting time of the figure.<div class="nsep"></div>$P(W>45)$ is',
      ['$\\tfrac58$','$\\tfrac38$','$0$'], 0, '$1-F_W(45)=1-\\tfrac{45}{120}$. Reading $\\{X\\le45\\}$ instead gives $0$.')) ]),

slide('m6-scale', 'Scaling and shifting', E62,
  'Derive the CDF and the PDF of aX and of X + b from those of X.',
  'scale shift linear function ax plus b cdf pdf factor one over a exponential gaussian',
  FIG(figScale, '$X$ exponential of rate $1$ (blue) and $W=2X$ (green). The density spreads to twice the width at half the height. Both areas are $1$.'),
  [ {t:'eq', tex:'\\begin{aligned}W=aX,\\ a>0:\\quad F_W(w)&=P\\left(X\\le\\tfrac wa\\right)=F_X\\left(\\tfrac wa\\right)\\\\W=aX,\\ a<0:\\quad F_W(w)&=P\\left(X\\ge\\tfrac wa\\right)=1-F_X\\left(\\tfrac wa\\right)\\\\\\text{both}:\\quad f_W(w)&=\\tfrac1{\\lvert a\\rvert}\\,f_X\\left(\\tfrac wa\\right)\\\\W=X+b:\\quad F_W(w)&=F_X(w-b)\\end{aligned}'},
    note('def', 'Exponential', '$X$ of rate $\\lambda$, $a>0$: $f_W=\\tfrac\\lambda ae^{-\\lambda w/a}$, rate $\\lambda/a$.'),
    later(1, note('warn', 'Gaussian', 'For $X$ Gaussian $(\\mu,\\sigma)$, $aX+b$ is Gaussian $(a\\mu+b,\\lvert a\\rvert\\sigma)$. This proves the Module 4 rule.'),
      note('err', 'Common error', 'Leaving out $\\tfrac1{\\lvert a\\rvert}$: the area becomes $\\lvert a\\rvert$. The $a<0$ rule needs a continuous $X$.')),
    later(2, given('m6-scale', '$X$ is exponential of rate $1$, so $f_X(0)=1$, and $W=2X$.<div class="nsep"></div>$f_W(0)$ is',
      ['$\\tfrac12$','$1$','$2$'], 0, '$f_W(0)=\\tfrac12f_X(0)$: the density spreads, so its height halves.')) ]),

slide('m6-scale-b', 'Scaling and shifting (derivation)', E62,
  'Derive the CDF and the PDF of aX and of X + b by the CDF method.',
  'derivation scale shift cdf method chain rule absolute value',
  FIG(figScale, '$X$ exponential of rate $1$ (blue) and $W=2X$ (green). Twice the width, half the height.'),
  [ eqn('Step 1 · $W=aX$ with $a>0$', 'F_W(w)=P(aX\\le w)=P\\left(X\\le\\tfrac wa\\right)=F_X\\left(\\tfrac wa\\right)',
      'Divide by $a>0$. The inequality keeps its direction.'),
    later(1, eqn('Step 2 · $W=aX$ with $a<0$', 'F_W(w)=P\\left(X\\ge\\tfrac wa\\right)=1-F_X\\left(\\tfrac wa\\right)',
      'Divide by $a<0$. The inequality turns round. $P(X=w/a)=0$ for a continuous $X$.')),
    later(2, eqn('Step 3 · Differentiate', 'f_W(w)=\\tfrac1af_X\\left(\\tfrac wa\\right)\\ (a>0),\\quad-\\tfrac1af_X\\left(\\tfrac wa\\right)\\ (a<0),\\quad\\text{both}=\\tfrac1{\\lvert a\\rvert}f_X\\left(\\tfrac wa\\right)',
      'The chain rule gives the factor $\\tfrac{d}{dw}\\tfrac wa=\\tfrac1a$.')),
    later(3, eqn('Step 4 · $W=X+b$', 'F_W(w)=P(X\\le w-b)=F_X(w-b),\\qquad f_W(w)=f_X(w-b)',
      'A shift moves the density along the axis and keeps its shape.')) ], {steps:3}),

slide('m6-ex-scale', 'Worked example: a bead on a longer rail (1/2)', EW,
  'Find the density of a scaled random variable and a probability from its CDF.',
  'worked example scale factor ax density spreads bead rail cdf method factor one over a',
  FIG(figExScale, 'The density of $W=aX$ for $a=1$ (blue), $2$ (violet) and $4$ (green). Each peak $3/a$ sits at $w=a$. The green area is $P(W>3)$ for $a=4$.'),
  [ given('m6-ex-scale', 'A bead stops at $X$ m along a one-metre rail, with $f_X(x)=3x^{2}$ on $[0,1]$. On a rail of length $a$ m it stops at $W=aX$.<div class="nsep"></div>Find $f_W$ for any $a>0$, then $F_W$ and $P(W>3)$ for $a=4$.',
      ['$0.75$','$3$','$12$'], 0, 'The peak $3$ is spread over four times the width.', 'Predict the largest value of $f_W$ for $a=4$.'),
    later(1, eqn('Step 1 · The range and the event', 'S_W=[0,a],\\qquad F_W(w)=P(aX\\le w)=P\\left(X\\le\\tfrac wa\\right)',
      'Divide by $a>0$. The inequality keeps its direction.')),
    later(2, eqn('Step 2 · The CDF', 'F_W(w)=\\int_0^{w/a}3x^{2}\\,dx=\\big[x^{3}\\big]_0^{w/a}=\\left(\\tfrac wa\\right)^{3},\\qquad0\\le w\\le a',
      'Integrate the PDF of $X$ up to $w/a$.')) ]),

slide('m6-ex-scale-b', 'Worked example: a bead on a longer rail (2/2)', EW,
  'Differentiate the CDF of the scaled bead and find a tail probability on the four-metre rail.',
  'worked example scale pdf derivative tail probability',
  FIG(figExScale, 'The density of $W=aX$ for $a=1$, $2$ and $4$. The green area is $P(W>3)$ for $a=4$.'),
  [ eqn('Step 3 · The PDF', 'f_W(w)=\\tfrac{d}{dw}\\,\\tfrac{w^{3}}{a^{3}}=\\tfrac{3w^{2}}{a^{3}},\\qquad0<w<a',
      'The peak $3/a$ sits at $w=a$: $3$, $1.5$ and $0.75$ for $a=1,2,4$.'),
    later(1, eqn('Step 4 · The rail of length $4$', 'F_W(w)=\\tfrac{w^{3}}{64},\\qquad P(W>3)=1-\\tfrac{27}{64}=\\tfrac{37}{64}\\approx0.5781',
      'The complement of $\\{W\\le3\\}$.')),
    later(2, note('ok', 'Check', '$F_W(4)=1$. Also $E[W]=\\int_0^4\\tfrac{3w^{3}}{64}dw=\\left[\\tfrac{3w^{4}}{256}\\right]_0^4=3=4E[X]$ m.')),
    later(3, note('err', 'Common error', 'Forgetting $\\tfrac1a$ and writing $f_W(w)=f_X(w/a)$. Its area is $a$, not $1$.')) ], {steps:3}),

slide('m6-ex-mirror', 'Worked example: the slack before a deadline (1/2)', EW,
  'Find the CDF and PDF of a negatively scaled and shifted exponential.',
  'worked example negative scale mirror exponential slack deadline inequality turns round late',
  FIG(figMirror, 'The density of the slack $W=10-X$. It rises to $\\tfrac14$ at $w=10$ and is $0$ beyond. The green area is $P(W<0)$, the chance that the task is late.'),
  [ given('m6-ex-mirror', 'A task is due at hour $10$. Its processing time $X$ is exponential with mean $4$ h. The slack is $W=10-X$ h, and $W<0$ means the task is late.<div class="nsep"></div>Find $F_W$, $f_W$, $P(W<0)$ and $F_W(6)$.',
      ['$w\\le10$','$w\\ge0$','$0\\le w\\le10$'], 0, '$X$ takes every value $x\\ge0$, so $10-x$ takes every value up to $10$.', 'Predict the range of $W$.'),
    later(1, eqn('Step 1 · The inequality turns round', 'F_W(w)=P(10-X\\le w)=P(X\\ge10-w)',
      'Subtract $10$, then multiply by $-1$, which reverses the inequality.')),
    later(2, eqn('Step 2 · Use the exponential tail', 'F_W(w)=e^{-(10-w)/4}\\ \\ (w\\le10),\\qquad F_W(w)=1\\ \\ (w>10)',
      'For $t\\ge0$, $P(X\\ge t)=e^{-t/4}$. For $w>10$, $10-w<0$ and $X\\ge0$ always.')) ]),

slide('m6-ex-mirror-b', 'Worked example: the slack before a deadline (2/2)', EW,
  'Differentiate the CDF of the slack and find the chance that the task is late.',
  'worked example pdf negative scale late probability',
  FIG(figMirror, 'The density of the slack $W=10-X$. The green area is $P(W<0)$, the chance that the task is late.'),
  [ eqn('Step 3 · The PDF', 'f_W(w)=\\tfrac{d}{dw}e^{-(10-w)/4}=\\tfrac14e^{-(10-w)/4}\\ \\ (w<10),\\qquad f_W(w)=0\\ \\ (w>10)',
      'For $w>10$ the CDF is flat. At $w=10$ it has no derivative, and one point does not change any probability.'),
    later(1, eqn('Step 4 · Two values', 'P(W<0)=F_W(0)=e^{-5/2}\\approx0.08208,\\qquad F_W(6)=e^{-1}\\approx0.3679',
      'Put $w=0$ and $w=6$ into Step 2.')),
    later(2, note('ok', 'Check', '$F_W(10)=1$ with no jump, and $E[W]=10-E[X]=6$ h.')),
    later(3, note('err', 'Common error', 'Writing $F_W(w)=F_X(10-w)$. With a negative scale the event is $X\\ge10-w$, so $F_W(w)=1-F_X(10-w)$.')) ], {steps:3}),

slide('m6-ex-square', 'Worked example: the power of a signal sample (1/2)', EW,
  'Find the CDF and PDF of the square of a uniform variable whose range spans zero.',
  'worked example square x squared many to one two cases cdf pdf power uniform unbounded density',
  FIG(figSquare, 'The graph of $x^{2}$ for $X$ uniform on $(-1,4)$, and the level $W=w$. For $w=4$ the green set $\\{x^{2}\\le w\\}$ is $[-1,\\sqrt w]$. Step to $w=0.5$, where it is $[-\\sqrt w,\\sqrt w]$.',
    {frames:{labels:['$w=4$','$w=0.5$']}}),
  [ given('m6-ex-square', 'A signal sample $X$ is uniform on $(-1,4)$ mV across $1\\ \\Omega$, so its power is $W=X^{2}$ in $\\mu$W.<div class="nsep"></div>Find $F_W$, $f_W$, $P(W\\le4)$ and $E[W]$.',
      ['$[0,16]$','$[1,16]$','$[-1,16]$'], 0, '$x^{2}$ is $0$ at $x=0$ and $16$ at $x=4$.', 'Predict the range of $W$.'),
    later(1, eqn('Step 1 · Small $w$, $0\\le w\\le1$', 'F_W(w)=P(X^{2}\\le w)=P(-\\sqrt w\\le X\\le\\sqrt w)=\\tfrac{2\\sqrt w}5',
      'Here $\\sqrt w\\le1$, so both ends lie inside $(-1,4)$. The density of $X$ is $\\tfrac15$.')),
    later(2, eqn('Step 2 · Large $w$, $1\\le w\\le16$', 'F_W(w)=P(-1\\le X\\le\\sqrt w)=\\tfrac{\\sqrt w+1}5',
      'Now $-\\sqrt w\\le-1$, so the left end stops at $-1$.')) ]),

slide('m6-ex-square-b', 'Worked example: the power of a signal sample (2/2)', EW,
  'Differentiate both pieces of the CDF of the power, and find a probability and the mean.',
  'worked example pdf square two pieces mean check',
  FIG(figSquare, 'The graph of $x^{2}$ and the level $W=w$. Step between $w=4$ and $w=0.5$.', {frames:{labels:['$w=4$','$w=0.5$']}}),
  [ eqn('Step 3 · The PDF', 'f_W(w)=\\tfrac1{5\\sqrt w}\\ \\text{on }(0,1),\\qquad f_W(w)=\\tfrac1{10\\sqrt w}\\ \\text{on }(1,16)',
      'Use $\\tfrac{d}{dw}\\sqrt w=\\tfrac1{2\\sqrt w}$. $f_W=0$ outside $(0,16)$. It is unbounded near $0$.'),
    later(1, eqn('Step 4 · A probability and the mean', '\\begin{aligned}P(W\\le4)&=F_W(4)=\\tfrac{2+1}5=\\tfrac35\\\\E[W]&=\\int_0^1\\tfrac{\\sqrt w}5\\,dw+\\int_1^{16}\\tfrac{\\sqrt w}{10}\\,dw=\\left[\\tfrac{2w^{3/2}}{15}\\right]_0^1+\\left[\\tfrac{w^{3/2}}{15}\\right]_1^{16}=\\tfrac2{15}+\\tfrac{63}{15}=\\tfrac{13}3\\end{aligned}',
      '$w\\,f_W(w)$ is a multiple of $\\sqrt w$, with antiderivative $\\tfrac23w^{3/2}$.')),
    later(2, note('ok', 'Check', 'Both pieces give $\\tfrac25$ at $w=1$, and $F_W(16)=1$. Also $E[X^{2}]=\\int_{-1}^{4}\\tfrac{x^{2}}5dx=\\tfrac{64+1}{15}=\\tfrac{13}3$.')),
    later(3, note('err', 'Common error', 'Writing $F_W(w)=F_X(\\sqrt w)$. That also counts $X<-\\sqrt w$. For $0<w<1$, subtract $F_X(-\\sqrt w)$.')) ], {steps:3}),

slide('m6-ex-recip', 'Worked example: the current through a random resistor (1/2)', EW,
  'Find the CDF, PDF and expected value of a reciprocal of a uniform variable.',
  'worked example reciprocal one over r current resistor ohm law inequality turns round expected value',
  FIG(figRecip, 'The graph of $i=12/r$ and the level $i=0.5$. The curve lies below the level for $r\\ge24$. So $\\{I\\le0.5\\}$ is the green set $24\\le R\\le50$.'),
  [ given('m6-ex-recip', 'A resistor $R$ is uniform on $(20,50)\\ \\Omega$ and sits across a $12$ V source, so the current is $I=12/R$ A.<div class="nsep"></div>Find $F_I$, $f_I$, $P(I>0.5)$ and $E[I]$, and compare $E[I]$ with $12/E[R]$.',
      ['$E[I]$ larger','equal','$E[I]$ smaller'], 0, '$1/r$ bends upward, so the small resistances weigh more.', 'Predict the comparison.'),
    later(1, eqn('Step 1 · The range and the event', 'S_I=\\left[\\tfrac{12}{50},\\tfrac{12}{20}\\right]=[0.24,\\,0.6],\\qquad F_I(i)=P\\left(\\tfrac{12}R\\le i\\right)=P\\left(R\\ge\\tfrac{12}i\\right)',
      'Multiply by $R>0$, then divide by $i>0$: $12\\le iR$, so $R\\ge12/i$.')),
    later(2, eqn('Step 2 · The CDF', 'F_I(i)=\\tfrac{50-12/i}{30},\\qquad0.24\\le i\\le0.6',
      '$R$ is uniform on $(20,50)$, so $P(R\\ge r)=(50-r)/30$.')) ]),

slide('m6-ex-recip-b', 'Worked example: the current through a random resistor (2/2)', EW,
  'Differentiate the CDF of the current, find a tail probability, and compute the mean.',
  'worked example pdf reciprocal tail mean logarithm compare',
  FIG(figRecip, 'The graph of $i=12/r$. The set $\\{I\\le0.5\\}$ is the green part $24\\le R\\le50$.'),
  [ eqn('Step 3 · The PDF and a tail', 'f_I(i)=\\tfrac{d}{di}\\,\\tfrac{50-12/i}{30}=\\tfrac{12}{30i^{2}}=\\tfrac2{5i^{2}},\\qquad P(I>0.5)=1-\\tfrac{50-24}{30}=\\tfrac2{15}\\approx0.1333',
      'The derivative of $-12/i$ is $12/i^{2}$. $f_I=0$ outside $(0.24,0.6)$.'),
    later(1, eqn('Step 4 · The mean', 'E[I]=\\int_{0.24}^{0.6}i\\cdot\\tfrac2{5i^{2}}\\,di=\\tfrac25\\big[\\ln i\\big]_{0.24}^{0.6}=0.4\\ln2.5\\approx0.3665',
      '$\\int di/i=\\ln i$, and $0.6/0.24=2.5$.')),
    later(2, note('ok', 'Check', '$F_I(0.24)=0$ and $F_I(0.6)=1$. $E[12/R]=\\int_{20}^{50}\\tfrac{12}{30r}dr=\\tfrac25[\\ln r]_{20}^{50}=0.4\\ln2.5$ as well, while $12/E[R]=\\tfrac{12}{35}\\approx0.3429$.')),
    later(3, note('err', 'Common error', 'Keeping the inequality: $P(12/R\\le i)=P(R\\le12/i)$. For positive $R$ and $i$, $12/R\\le i$ means $R\\ge12/i$.')) ], {steps:3}),

realGallery({ id:'m6-real-cdf1', nav:'Functions of one variable around us', title:'Functions of one variable around us', eyebrow:E62,
  objective:'See the models of everyday quantities that are functions of one continuous random variable.',
  keywords:'examples cdf method power voltage squared speed distance time rectified voltage absolute value unit change',
  figs:g62,
  notes:[
    {t:'note', kind:'def', head:'One event, one model', html:'Each curve is the model of $W=g(X)$, found from the event $\\{g(X)\\le w\\}$ about $X$.'},
    {t:'note', kind:'warn', head:'The density changes', html:'A change of unit divides the density by the scale factor. A square, a reciprocal or an absolute value also changes its shape.'}
  ]}),

labScene('m6-lab-cdfm', 'The CDF method', E62,
  'Choose a function g of a uniform variable and a level w, and read F_W(w) from the set {g(x) <= w}.',
  'laboratory cdf method function of a uniform variable set pulled back level linear square absolute value reciprocal',
  'Choose $[a,b]$ and $g$, then move $w$. $F_W(w)$ is the length of $\\{g(x)\\le w\\}$ over $b-a$.', 'CM'),

codeScene('m6-code-cdf1', 'The CDF method', E62,
  'Check the CDF method for a scaled, a squared and a reciprocal variable by simulation in a program.',
  'code matlab python program cdf method simulation scale square reciprocal empirical cdf')
];

window.SCENES_M6 = (window.SCENES_M6||[]).concat(SC);
})();
