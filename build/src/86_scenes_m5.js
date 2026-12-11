/* ==========================================================================
   Module 5 — Multiple random variables.

   Textbook Chapter 5, Sections 5.1 to 5.8: the joint CDF, the joint and
   marginal PMF, the joint and marginal PDF, independence, expected values of
   functions of two variables, covariance and correlation. The order of ideas
   follows the lecture notes, weeks 7 to 9; every story and every number is
   new. Sections 5.9 and 5.10 are not taught.

   Colour roles: the support of a pair takes no event colour; an event region
   or a counted point is C.out; a slice or a first region is C.h; the marginal
   of X is C.in and of Y is C.mid; an error is C.err.
   ========================================================================== */
(function(){
const P = PLOT, C = P.COL;
const TX = (s, o) => P.texName(s, o);
const { tint, widen, pmf, pdf, treeG, region, joint, ptable, scatter, urng } = PFIG;
const SVG = (W, H, g) => `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" role="img" font-family="Inter,-apple-system,sans-serif">${g.join('')}</svg>`;
const f2 = v => (+v).toFixed(2);
/* two panels side by side, each its own plot */
const pair = (a, b) => `<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;align-items:end">${a}${b}</div>`;
/* the frame a figure played in frames is at, as an integer and as a number */
const FR = v => v && v.frame!=null ? Math.round(v.frame) : 0;
const FRC = v => v && v.frame!=null ? v.frame : 0;
/* a straight line between two values at the fraction u */
const mix = (a, b, u) => a + (b-a)*u;

/* A gallery of four everyday cases closing a section. */
function realGallery(cfg){
  return { id:cfg.id, module:'M5', nav:cfg.nav, title:cfg.title,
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
  return { id, module:'M5', nav:`Laboratory {lab} · ${name}`, title:`Laboratory {lab} · ${name}`,
    objective, keywords, slide:true, steps:0, blocks:[
    {t:'eyebrow', text:eyebrow},
    {t:'title', text:`Laboratory {lab} · ${name}`},
    {t:'lede', text:lede},
    {t:'lab', id:key}
  ]};
}
/* A code page: the bank of programs for one section. */
function codeScene(id, name, eyebrow, objective, keywords){
  return { id, module:'M5', nav:`Code · ${name}`, title:`${name} in code`,
    objective, keywords, slide:true, steps:0, budget:'a code page: the program draws its own figure', blocks:[
    {t:'eyebrow', text:eyebrow},
    {t:'title', text:`${name} in code`},
    {t:'raw', html:()=>CODEBANK.page(id)}
  ]};
}

/* ---- shared models of the module -------------------------------------- */
/* two waiting times: F = (1 - e^{-x/2})(1 - e^{-y/3}) on the quadrant */
/* a general small joint PMF, used where the rule is stated */
const GEN = [{x:1,y:1,p:0.2},{x:1,y:2,p:0.3},{x:2,y:1,p:0.1},{x:2,y:2,p:0.15},{x:3,y:2,p:0.25}];
/* the two picks of a robot arm, success probability 0.8 */
const PICKS = [{x:0,y:0,p:0.04},{x:1,y:0,p:0.16},{x:1,y:1,p:0.16},{x:2,y:2,p:0.64}];
/* the slot model: 1/2 on 0 <= y <= x <= 2 */
const SLOT = {x:[0,2], lo:0, hi:x=>x};

/* ---- 5.0 figure ------------------------------------------------------- */
/* Delivery distance and speed as six points, the disc area following the
   probability, drawn for the dark opening page. */
function figOpen(){
  const W = 640, H = 400, L = 80, R = 600, T = 40, B = 330;
  const sx = x => L + x*(R-L)/15, sy = y => B - y*(B-T)/80;
  const ink = '#E6E2D9', mut = '#B9B3A8', g = [];
  g.push(`<line x1="${L}" y1="${B}" x2="${R}" y2="${B}" stroke="${mut}" stroke-width="1.4"/>`);
  g.push(`<line x1="${L}" y1="${B}" x2="${L}" y2="${T-10}" stroke="${mut}" stroke-width="1.4"/>`);
  [3,6,12].forEach(x => g.push(TX(String(x), {xMid:sx(x), baseline:B+26, size:15, color:mut, figW:W})));
  [30,60].forEach(y => g.push(TX(String(y), {xRight:L-10, baseline:sy(y)+6, size:15, color:mut, figW:W})));
  const PD = {3:0.5, 6:0.3, 12:0.2}, PV = {30:0.25, 60:0.75};
  [3,6,12].forEach(d => [30,60].forEach(v => {
    const p = PD[d]*PV[v], r = 5 + 34*Math.sqrt(p);
    g.push(`<circle cx="${f2(sx(d))}" cy="${f2(sy(v))}" r="${f2(r)}" ${tint(C.h, 0.34)} stroke="${C.h}" stroke-width="2"/>`);
    g.push(TX(String(+p.toFixed(3)), {xMid:sx(d), baseline:sy(v)-r-9, size:16, color:ink, figW:W}));
  }));
  g.push(TX('d\\ (\\text{km})', {xMid:(L+R)/2, baseline:B+58, size:16, color:ink, figW:W}));
  g.push(TX('v\\ (\\text{km/h})', {xLeft:L+10, baseline:T-8, size:16, color:ink, figW:W}));
  return SVG(W, H, g);
}

/* ---- 5.1 figures ------------------------------------------------------ */
/* The quadrant below and left of the point (3, 2). */
function figQuad(){
  return region({ xr:[-1.4,5.2], yr:[-1.2,3.6], xticks:[], yticks:[],
    parts:[{x:[-1.4,3], lo:-1.2, hi:2, key:'out', outline:false}],
    lines:[{pts:[[-1.4,2],[3,2]], key:'out'}, {pts:[[3,-1.2],[3,2]], key:'out'}],
    dots:[{x:3, y:2, key:'out', r:6}],
    notes:[[3.15,2.25,'(x,\\,y)',null,'start',18], [1.35,0.8,'\\{X\\le x,\\;Y\\le y\\}',null,'middle',18],
           [3.2,-0.42,'x',null,'start',17], [-0.22,2.2,'y',null,'end',17]] });
}
/* The quadrant grows upward until it fills the half plane X <= 3. */
function figMarg(v){
  const f = FRC(v), tops = [1,2,3,4.2], i = Math.min(2, Math.floor(f)), top = mix(tops[i], tops[i+1], f-i);
  const full = top > 4.15;
  return region({ xr:[-1.4,5.2], yr:[-1.2,4.2], xticks:[], yticks:[],
    parts:[{x:[-1.4,3], lo:-1.2, hi:top, key:'out', outline:false}],
    lines:[{pts:[[3,-1.2],[3,top]], key:'out'}].concat(full ? [] : [{pts:[[-1.4,top],[3,top]], key:'out'}]),
    notes:[[3.2,-0.42,'x',null,'start',17],
           full ? [1.4,1.7,'\\{X\\le x\\}',null,'middle',19] : [3.2,top,'y',null,'start',17]] });
}
/* The rectangle rule counted piece by piece: the quadrant of (x2, y2) is cut
   into four pieces, and each frame shows how often each piece is counted. */
const RECT_N = [[1,1,1,1],[1,1,0,0],[1,0,0,-1],[1,0,0,0]];   /* R, S, T, K */
function figRect(v){
  const f = FRC(v), i = Math.min(2, Math.floor(f)), u = f-i, r = FR(v);
  const x1 = 1.6, x2 = 4.6, y1 = 1.4, y2 = 3.4, x0 = -1, y0 = -1;
  const box = [[x1,x2,y1,y2],[x0,x1,y1,y2],[x1,x2,y0,y1],[x0,x1,y0,y1]];
  const at = [[3.1,2.4],[0.8,2.4],[3.1,0.65],[0.8,0.65]];
  return region({ xr:[x0,5.8], yr:[y0,4.3], xticks:[], yticks:[], extra:a=>{
      box.forEach(([p,q,s,t], k)=>{
        const n = mix(RECT_N[i][k], RECT_N[i+1][k], u);
        const op = 0.32*Math.abs(n);
        if(op > 0.005) a.under(`<rect x="${f2(a.sx(p))}" y="${f2(a.sy(t))}" width="${f2(a.sx(q)-a.sx(p))}" height="${f2(a.sy(s)-a.sy(t))}" ${tint(n>0 ? C.out : C.err, op)} stroke="none"/>`);
      });
    },
    lines:[{pts:[[x1,0],[x1,y2]], dash:'6 5'}, {pts:[[x2,0],[x2,y2]], dash:'6 5'},
           {pts:[[0,y1],[x2,y1]], dash:'6 5'}, {pts:[[0,y2],[x2,y2]], dash:'6 5'}],
    notes:at.map(([x,y],k)=>[x, y, String(RECT_N[r][k]), RECT_N[r][k]>0 ? 'out' : RECT_N[r][k]<0 ? 'err' : 'muted', 'middle', 22])
      .concat([[x1,-0.45,'x_1'], [x2,-0.45,'x_2'], [-0.2,y1-0.08,'y_1',null,'end'], [-0.2,y2-0.08,'y_2',null,'end']]) });
}
/* Two waiting times: the quadrant of (4, 3) and the rectangle (2,4] x (3,6]. */
function figWait(){
  return region({ xr:[-0.9,8], yr:[-0.9,8], xticks:[2,4,6], yticks:[3,6],
    xlabel:'x\\ (\\text{min})', ylabel:'y\\ (\\text{min})', h:420,
    parts:[{x:[0,8], lo:0, hi:8, outline:false},
           {x:[0,4], lo:0, hi:3, key:'h'}, {x:[2,4], lo:3, hi:6, key:'out'}],
    notes:[[2,1.4,'X\\le4,\\ Y\\le3',null,'middle',16], [4.3,4.4,'(2,4]\\times(3,6]','out','start',16]] });
}

/* ---- 5.2 figures ------------------------------------------------------ */
const figJoint = () => joint({ pts:GEN, xr:[-0.4,3.9], yr:[-0.4,3], h:380 });
const figPicksTree = () => widen(treeG({ w:640, h:420, leafW:190, labW:44, pfs:17, root:{kids:[
  {lab:'\\text{s}', p:'0.8', kids:[{lab:'\\text{s}', p:'0.8', leaf:'(2,2):\\ 0.64'}, {lab:'\\text{f}', p:'0.2', leaf:'(1,1):\\ 0.16'}]},
  {lab:'\\text{f}', p:'0.2', kids:[{lab:'\\text{s}', p:'0.8', leaf:'(1,0):\\ 0.16'}, {lab:'\\text{f}', p:'0.2', leaf:'(0,0):\\ 0.04'}]}
]}}), 1.4);
/* the picks as points, labels placed clear of the line y = x */
const PICK_POS = { '0,0':{dx:-26,dy:-14}, '1,0':{dx:32,dy:-12}, '1,1':{dx:-26,dy:-16}, '2,2':{dx:-26,dy:-16} };
const picksPts = () => PICKS.map(p => Object.assign({}, p, PICK_POS[p.x+','+p.y]));
function figPickEvent(v){
  const f = FR(v);
  return joint({ pts:picksPts(), xr:[-0.7,3.2], yr:[-0.7,3], h:380,
    key:p => (f===0 ? p.x===p.y : p.y<p.x) ? 'out' : null,
    lines:[{pts:[[-0.5,-0.5],[2.7,2.7]]}], notes:[[2.75,2.45,'y=x','muted','start',15]] });
}
const CONSTPTS = [[0,1,1],[0,2,2],[1,1,2],[1,2,3],[2,1,3],[2,2,4]].map(([x,y,n]) =>
  ({ x, y, p:n/15, lab:`\\tfrac{${n}}{15}`, dx:y>=x ? -18 : 26, dy:y>=x ? -30 : -14 }));
const figConst = () => joint({ pts:CONSTPTS, xr:[-0.8,3.5], yr:[-0.4,3], h:380,
  lines:[{pts:[[-0.2,-0.2],[2.6,2.6]]}], notes:[[2.65,2.4,'y=x','muted','start',15]] });

/* ---- 5.3 figures ------------------------------------------------------ */
const figGenTable = () => ptable({ xs:[1,2,3], ys:[1,2], cells:[['0.2','0.3'],['0.1','0.15'],['0','0.25']],
  mx:['0.5','0.25','0.25'], my:['0.3','0.7'], total:'1', key:i => i===0 ? 'h' : null, cw:104, ch:62, hw:130 });
/* The marginals of the picks as two sets of stems on one axis; the reader
   draws them first. */
function figMargSketch(){
  const a = P.Axes({ w:560, h:360, xr:[-0.6,2.7], yr:[0,0.82], xlabel:'k', ylabel:'P(X=k),\\ P(Y=k)',
    xticksOverride:[0,1,2], yticksOverride:[0,0.2,0.4,0.6,0.8], zeroAxes:false, pad:{l:56, r:20, t:30, b:46} });
  a.raw(`<rect class="sk-area" x="${f2(a.x0)}" y="${f2(a.y1)}" width="${f2(a.x1-a.x0)}" height="${f2(a.y0-a.y1)}" fill="none"/>`);
  /* the axes skip the number at the origin, which here is a value of k */
  a.note(0, 0, '0', {tex:true, anchor:'middle', color:C.muted, fs:14, dy:20});
  a.raw('<g class="sk-key">');
  const stem = (x, p, col) => { a.raw(`<line x1="${f2(a.sx(x))}" y1="${f2(a.sy(0))}" x2="${f2(a.sx(x))}" y2="${f2(a.sy(p))}" stroke="${col}" stroke-width="2.6"/>`);
    a.raw(`<circle cx="${f2(a.sx(x))}" cy="${f2(a.sy(p))}" r="5.6" fill="${col}"/>`); };
  [0.04,0.32,0.64].forEach((p,k)=>{ stem(k-0.1, p, C.in); a.note(k-0.14, p, String(p), {tex:true, anchor:'end', color:C.in, fs:15, dy:-8}); });
  [0.2,0.16,0.64].forEach((p,k)=>{ stem(k+0.1, p, C.mid); a.note(k+0.14, p, String(p), {tex:true, color:C.mid, fs:15, dy:-8}); });
  a.note(0.45, 0.72, 'P_X', {tex:true, anchor:'middle', color:C.in, fs:18});
  a.note(0.9, 0.72, 'P_Y', {tex:true, anchor:'middle', color:C.mid, fs:18});
  a.raw('</g>');
  return a.svg();
}
const figSameMargins = () => pair(
  ptable({ xs:[0,1], ys:[0,1], cells:[['\\tfrac14','\\tfrac14'],['\\tfrac14','\\tfrac14']], corner:'\\text{A}',
    mx:['\\tfrac12','\\tfrac12'], my:['\\tfrac12','\\tfrac12'], cw:70, ch:62, hw:80, mxn:'P_X', myn:'P_Y' }),
  ptable({ xs:[0,1], ys:[0,1], cells:[['\\tfrac12','0'],['0','\\tfrac12']], corner:'\\text{B}',
    mx:['\\tfrac12','\\tfrac12'], my:['\\tfrac12','\\tfrac12'], cw:70, ch:62, hw:80, mxn:'P_X', myn:'P_Y' }));

/* ---- 5.4 figures ------------------------------------------------------ */
const figCell = () => region({ xr:[-0.4,3.6], yr:[-0.35,2.5], xticks:[], yticks:[], h:380,
  parts:[{x:[0,3], lo:0, hi:2}, {x:[1.4,1.9], lo:0.8, hi:1.25, key:'out'}],
  lines:[{pts:[[1.4,0],[1.4,0.8]], dash:'5 4'}, {pts:[[1.9,0],[1.9,0.8]], dash:'5 4'},
         {pts:[[0,0.8],[1.4,0.8]], dash:'5 4'}, {pts:[[0,1.25],[1.4,1.25]], dash:'5 4'}],
  notes:[[1.4,-0.2,'x',null,'middle',16], [2.05,-0.2,'x+dx',null,'middle',16], [-0.1,0.74,'y',null,'end',16],
         [-0.1,1.22,'y+dy',null,'end',16], [2.05,1.45,'f_{X,Y}(x,y)\\,dx\\,dy','out','start',17], [2.5,0.35,'S_{X,Y}',null,'middle',17]] });
const plateParts = f => [{x:[0,4], lo:0, hi:2},
  f===0 ? {x:[1,2], lo:0.5, hi:2, key:'out'} : {x:[0,2], lo:x=>x, hi:2, key:'out'}];
const figPlate = v => { const f = FR(v);
  return region({ xr:[-0.5,4.7], yr:[-0.45,2.7], xticks:[1,2,3,4], yticks:[1,2], h:340,
    xlabel:'x\\ (\\text{cm})', ylabel:'y\\ (\\text{cm})', parts:plateParts(f),
    lines:f ? [{pts:[[0,0],[2.35,2.35]], dash:'6 5'}] : [],
    notes:[[3.1,0.9,'f_{X,Y}=\\tfrac18',null,'middle',18]].concat(f ? [[2.45,2.3,'y=x','muted','start',15]] : []) }); };
/* The event X + Y <= 2 inside the slot triangle, cut two ways, and the
   event X - Y <= 1/2. */
function figLimits(v){
  const f = FR(v), parts = [Object.assign({}, SLOT)], arrows = [], notes = [];
  if(f<2) parts.push({x:[0,2], lo:0, hi:x=>Math.min(x, 2-x), brk:[1], key:'out'});
  else parts.push({x:[0,2], lo:x=>Math.max(0, x-0.5), hi:x=>x, brk:[0.5], key:'out'});
  const lines = [{pts:[[-0.1,-0.1],[2.25,2.25]], dash:'6 5'}];
  if(f<2) lines.push({pts:[[0,2],[2,0]], dash:'6 5'});
  else lines.push({pts:[[0.5,0],[2,1.5]], dash:'6 5'});
  if(f===0){ arrows.push({from:[0.62,0], to:[0.62,0.62]}, {from:[1.38,0], to:[1.38,0.62]});
    lines.push({pts:[[1,0],[1,1]], key:'h', dash:'3 4'}); }
  if(f===1) arrows.push({from:[0.45,0.45], to:[1.55,0.45]});
  if(f===2) arrows.push({from:[0.8,0.8], to:[1.3,0.8]});
  notes.push([2.3,2.2,'y=x','muted','start',15]);
  notes.push(f<2 ? [0.4,1.78,'x+y=2','muted','start',15] : [2.06,1.5,'x-y=\\tfrac12','muted','start',15]);
  return region({ xr:[-0.35,2.75], yr:[-0.3,2.4], xticks:[1,2], yticks:[1,2], h:400, parts, lines, arrows, notes });
}
/* The five cases of the joint CDF of the slot model: the point (x, y) and the
   part of the support below and left of it. */
const TRI_PT = [[-0.45,1.1],[1.55,0.85],[0.95,1.7],[2.6,1.2],[2.6,2.5]];
function figTriCdf(v){
  const f = FRC(v), i = Math.min(3, Math.floor(f)), u = f-i;
  const x = mix(TRI_PT[i][0], TRI_PT[i+1][0], u), y = mix(TRI_PT[i][1], TRI_PT[i+1][1], u);
  const parts = [Object.assign({}, SLOT)], xe = Math.min(x, 2);
  if(xe > 0 && y > 0) parts.push({x:[0,xe], lo:0, hi:t=>Math.min(t, y), brk:[y], key:'out'});
  return region({ xr:[-0.8,3.2], yr:[-0.45,3], xticks:[1,2], yticks:[1,2], h:400, parts,
    lines:[{pts:[[-0.8,y],[x,y]], key:'h', dash:'6 5'}, {pts:[[x,-0.45],[x,y]], key:'h', dash:'6 5'}],
    dots:[{x, y, key:'h', r:6}], notes:[[x+0.1,y+0.18,'(x,\\,y)','h','start',16]] });
}
function figJpdf(v){
  const f = FR(v);
  return region({ xr:[-0.4,2.7], yr:[-0.3,1.55], xticks:[1,2], yticks:[1], h:340,
    parts:[{x:[0,2], lo:0, hi:1}, f===0 ? {x:[0,1], lo:x=>x, hi:1, key:'out'} : {x:[0,1], lo:0, hi:1, key:'out'}],
    lines:f===0 ? [{pts:[[0,0],[1.35,1.35]], dash:'6 5'}] : [],
    arrows:f===0 ? [{from:[0.4,0.4], to:[0.4,1]}] : [],
    notes:f===0 ? [[1.4,1.32,'y=x','muted','start',15]] : [[0.5,0.45,'\\max(x,y)\\le1',null,'middle',15]] });
}
const figDisc = () => region({ equal:true, xr:[-0.4,2.7], yr:[-0.35,2.45], xticks:[1,2], yticks:[1,2], h:400,
  parts:[{x:[0,2], lo:0, hi:2}, {x:[0,2], lo:0, hi:x=>Math.sqrt(Math.max(0, 4-x*x)), key:'out'}],
  arrows:[{from:[0,0], to:[1.38,1.38]}],
  notes:[[0.7,0.95,'r',null,'end',18], [0.62,0.2,'\\theta=0\\ \\text{to}\\ \\tfrac\\pi2',null,'start',15], [1.75,1.7,'f_{X,Y}=\\tfrac{xy}{4}',null,'middle',17]] });

/* ---- 5.5 figures ------------------------------------------------------ */
/* Left: a vertical slice of a support. Right: a horizontal slice that crosses
   the V-shaped support in two pieces. */
const figSlice = () => pair(
  region({ w:340, h:320, xr:[-0.35,3.4], yr:[-0.3,3], xticks:[], yticks:[],
    parts:[{x:[0.4,3], lo:x=>0.35+0.12*(x-1.7)*(x-1.7), hi:x=>2.45-0.28*(x-1.7)*(x-1.7)}],
    lines:[{pts:[[1.7,0],[1.7,0.35]], dash:'5 4'}, {pts:[[1.7,0.35],[1.7,2.45]], key:'h', width:4}],
    notes:[[1.7,-0.22,'x',null,'middle',16], [2.55,1.2,'S_{X,Y}',null,'middle',16], [1.8,2.72,'\\int f_{X,Y}\\,dy','h','middle',16]] }),
  region({ w:340, h:320, xr:[-2.5,2.7], yr:[-0.35,2.6], xticks:[-2,2], yticks:[2],
    parts:[{x:[-2,0], lo:0, hi:x=>-x}, {x:[0,2], lo:0, hi:x=>x}],
    lines:[{pts:[[-2,0.8],[-0.8,0.8]], key:'h', width:4}, {pts:[[0.8,0.8],[2,0.8]], key:'h', width:4}],
    notes:[[2.25,0.75,'y','h','start',16], [-1.05,2.1,'y\\le\\lvert x\\rvert',null,'middle',16]] }));
function figTriMarg(){
  const a = P.Axes({ w:560, h:360, xr:[-0.2,2.5], yr:[0,1.25], xlabel:'t', ylabel:'f_X(t),\\ f_Y(t)',
    xticksOverride:[0,1,2], yticksOverride:[0,0.5,1], zeroAxes:false, pad:{l:56, r:20, t:30, b:46} });
  a.raw(`<rect class="sk-area" x="${f2(a.x0)}" y="${f2(a.y1)}" width="${f2(a.x1-a.x0)}" height="${f2(a.y0-a.y1)}" fill="none"/>`);
  a.raw('<g class="sk-key">');
  a.poly([[-0.2,0],[0,0],[2,1],[2,0],[2.5,0]], {color:C.in});
  a.poly([[-0.2,0],[0,0],[0,1],[2,0],[2.5,0]], {color:C.mid, dash:'8 5'});
  a.note(1.45, 0.92, 'f_X', {tex:true, anchor:'middle', color:C.in, fs:18});
  a.note(0.5, 0.95, 'f_Y', {tex:true, anchor:'middle', color:C.mid, fs:18});
  a.raw('</g>');
  return a.svg();
}
const figRectMarg = () => pair(
  pdf({w:300, h:320, f:x=> x>=0&&x<=2 ? (x+1)/4 : 0, brk:[0,2], xr:[-0.4,2.5], yr:[0,1.75], xticks:[0,1,2], yticks:[0,0.5,1,1.5]}),
  pdf({w:300, h:320, f:y=> y>=0&&y<=1 ? y+0.5 : 0, brk:[0,1], xr:[-0.3,1.4], yr:[0,1.75], xticks:[0,1], yticks:[0,0.5,1,1.5], key:'mid', xlabel:'y', ylabel:'f_Y(y)'}));
const curveParts = [{x:[0,1], lo:x=>x*x, hi:x=>x}];
const figCurve = () => region({ xr:[-0.18,1.35], yr:[-0.14,1.18], xticks:[1], yticks:[1], h:400, parts:curveParts,
  lines:[{pts:[[0.5,0.25],[0.5,0.5]], key:'in', width:5}, {pts:[[0.64,0.64],[0.8,0.64]], key:'mid', width:5},
         {pts:[[0.5,0],[0.5,0.25]], dash:'5 4'}, {pts:[[0,0.64],[0.64,0.64]], dash:'5 4'}],
  notes:[[0.5,-0.1,'x',null,'middle',16], [-0.06,0.62,'y',null,'end',16], [0.3,0.43,'y=x',null,'end',16], [0.86,0.45,'y=x^{2}',null,'start',16]] });

/* ---- 5.6 figures ------------------------------------------------------ */
const figIndepTable = () => ptable({ xs:[0,1], ys:[0,1], cells:[['0.12','0.28'],['0.18','0.42']],
  mx:['0.4','0.6'], my:['0.3','0.7'], total:'1', cw:110, ch:70, hw:130 });
const figPicksTable = o => ptable(Object.assign({ xs:[0,1,2], ys:[0,1,2],
  cells:[['0.04','0','0'],['0.16','0.16','0'],['0','0','0.64']],
  mx:['0.04','0.32','0.64'], my:['0.2','0.16','0.64'], total:'1', cw:92, ch:62, hw:130 }, o||{}));
const figPicksDep = () => figPicksTable({ key:(i,j) => i===2 && j===0 ? 'err' : null });
const figIndepPdf = () => pair(
  pdf({w:300, h:320, f:x=> x>=0&&x<=1 ? 3*x*x : 0, brk:[0,1], xr:[-0.3,1.4], yr:[0,3.4], xticks:[0,1], yticks:[0,1,2,3]}),
  pdf({w:300, h:320, f:y=> y>=0&&y<=2 ? 0.5 : 0, brk:[0,2], xr:[-0.4,2.6], yr:[0,3.4], xticks:[0,2], yticks:[0,0.5,1,2,3], key:'mid', xlabel:'y', ylabel:'f_Y(y)'}));
const figSupport = () => region({ xr:[-0.35,2.75], yr:[-0.3,2.4], xticks:[1,2], yticks:[1,2], h:400,
  parts:[Object.assign({}, SLOT)],
  lines:[{pts:[[0,2],[2,2],[2,0]], dash:'6 5'}],
  dots:[{x:0.5, y:1.5, key:'err', r:7}],
  notes:[[0.62,1.52,'(0.5,\\,1.5)','err','start',16], [1.4,0.5,'f_{X,Y}=\\tfrac12',null,'middle',17], [0.62,1.22,'f_{X,Y}=0',null,'start',16]] });
function figLife(v){
  const f = FR(v);
  const parts = [{x:[0,8], lo:0, hi:8, outline:false},
    f===0 ? {x:[0,8], lo:0, hi:x=>x, key:'out'} : {x:[2,8], lo:2, hi:8, key:'out'}];
  return region({ xr:[-0.9,8], yr:[-0.9,8], xticks:[2,4,6], yticks:[2,4,6], h:420,
    xlabel:'x\\ (\\text{years})', ylabel:'y\\ (\\text{years})', parts,
    notes:f===0 ? [[5.6,2.2,'x>y',null,'middle',18]] : [[5,5,'\\min(x,y)>2',null,'middle',18]] });
}

/* ---- 5.7 figures ------------------------------------------------------ */
const figG = () => joint({ pts:[
    {x:0,y:0,p:0.04,lab:'g=0:\\ 0.04',dx:30,dy:-20}, {x:1,y:0,p:0.16,lab:'g=1:\\ 0.16',dx:52,dy:-16},
    {x:1,y:1,p:0.16,lab:'g=2:\\ 0.16',dx:-50,dy:-18}, {x:2,y:2,p:0.64,lab:'g=4:\\ 0.64',dx:-50,dy:-18}],
  xr:[-0.9,3.4], yr:[-0.7,3], h:380 });
const figLinTable = () => figPicksTable();
/* Var[X+Y] of the picks as a stack: the two variances and twice the cross term. */
function figStack(){
  const a = P.Axes({ w:560, h:380, xr:[0,3], yr:[0,2.1], xlabel:'', ylabel:'', xticksOverride:[], grid:false,
    yticksOverride:[0,0.5,1,1.5,2], zeroAxes:false, pad:{l:52, r:20, t:16, b:44} });
  const bar = (x, lo, hi, key) => a.raw(`<rect x="${f2(a.sx(x))}" y="${f2(a.sy(hi))}" width="${f2(a.sx(0.8)-a.sx(0))}" height="${f2(a.sy(lo)-a.sy(hi))}" ${tint(C[key], 0.34)} stroke="${C[key]}" stroke-width="1.8"/>`);
  bar(0.35, 0, 0.32, 'in'); bar(0.35, 0.32, 0.9664, 'mid');
  bar(1.85, 0, 0.32, 'in'); bar(1.85, 0.32, 0.9664, 'mid'); bar(1.85, 0.9664, 1.7984, 'h');
  a.note(0.75, 0.16, '0.32', {tex:true, anchor:'middle', color:C.ink, fs:16});
  a.note(0.75, 0.64, '0.6464', {tex:true, anchor:'middle', color:C.ink, fs:16});
  a.note(2.25, 1.38, '2(0.416)', {tex:true, anchor:'middle', color:C.ink, fs:16});
  a.note(0.75, 1.07, '0.9664', {tex:true, anchor:'middle', color:C.err, fs:17});
  a.note(2.25, 1.9, '\\operatorname{Var}[X+Y]=1.7984', {tex:true, anchor:'middle', color:C.ink, fs:17});
  a.note(0.75, -0.17, '\\text{variances only}', {tex:true, anchor:'middle', color:C.ink, fs:15});
  a.note(2.25, -0.17, '\\text{with the cross term}', {tex:true, anchor:'middle', color:C.ink, fs:15});
  return a.svg();
}
const figTrip = () => pair(
  pmf({w:300, h:320, xs:[3,6,12], ps:[0.5,0.3,0.2], labs:true, xr:[0,15], yr:[0,0.95], xticks:[3,6,12], yticks:[0,0.25,0.5,0.75], xlabel:'d\\ (\\text{km})', ylabel:'P_D(d)'}),
  pmf({w:300, h:320, xs:[30,60], ps:[0.25,0.75], labs:true, key:()=>'mid', xr:[0,80], yr:[0,0.95], xticks:[30,60], yticks:[0,0.25,0.5,0.75], xlabel:'v\\ (\\text{km/h})', ylabel:'P_V(v)'}));
const figMean = () => region({ xr:[-0.4,2.7], yr:[-0.3,1.55], xticks:[1,2], yticks:[1], h:340,
  parts:[{x:[0,2], lo:0, hi:1}], dots:[{x:7/6, y:7/12, key:'out', r:7}],
  lines:[{pts:[[7/6,0],[7/6,7/12]], key:'in', dash:'5 4'}, {pts:[[0,7/12],[7/6,7/12]], key:'mid', dash:'5 4'}],
  notes:[[7/6,0.74,'(E[X],\\,E[Y])','out','middle',17]] });

/* ---- 5.8 figures ------------------------------------------------------ */
/* a standard Gaussian pair from two uniform numbers (Box and Muller) */
const gauss2 = u => { const r = Math.sqrt(-2*Math.log(1-u())), t = 2*Math.PI*u(); return [r*Math.cos(t), r*Math.sin(t)]; };
const cloud = (rho, o) => scatter(Object.assign({ n:260, seed:11, ratio:1.2, xr:[-3.4,3.4], yr:[-3.4,3.4], xticks:[-2,2], yticks:[-2,2],
  gen:u => { const [a, b] = gauss2(u); return [a, rho*a + Math.sqrt(Math.max(0, 1-rho*rho))*b]; } }, o||{}));
const figQuadrants = () => cloud(0.7, { w:440, seed:5, n:220, xticks:[], yticks:[], xlabel:'x-\\mu_X', ylabel:'y-\\mu_Y',
  notes:[[2.7,2.7,'+','out','middle',30], [-2.7,-2.9,'+','out','middle',30], [-2.7,2.7,'-','err','middle',30], [2.7,-2.9,'-','err','middle',30]] });
function figQuadPicks(){
  return joint({ pts:[{x:0,y:0,p:0.04,dx:28,dy:-14},{x:1,y:0,p:0.16,dx:30,dy:-14},{x:1,y:1,p:0.16,dx:-26,dy:-16},{x:2,y:2,p:0.64,dx:-26,dy:-16}],
    xr:[-0.7,3.2], yr:[-0.7,3], h:380,
    lines:[{pts:[[1.6,-0.7],[1.6,2.8]], key:'in'}, {pts:[[-0.7,1.44],[3,1.44]], key:'mid'}],
    notes:[[1.68,2.75,'\\mu_X=1.6','in','start',15], [2.4,1.2,'\\mu_Y=1.44','mid','start',15]] });
}
const RHO = [-1,-0.8,0,0.8,1];
const figRho = v => { const f = FRC(v), i = Math.min(3, Math.floor(f)), r = mix(RHO[i], RHO[i+1], f-i);
  return cloud(r, { w:440, seed:23, ratio:1.35 }); };
function figRhoEx(v){
  if(FR(v)===0) return figQuadPicks();
  return region({ xr:[-0.35,2.75], yr:[-0.3,2.4], xticks:[1,2], yticks:[1,2], h:380, parts:[Object.assign({}, SLOT)],
    dots:[{x:4/3, y:2/3, key:'out', r:7}],
    lines:[{pts:[[4/3,0],[4/3,4/3]], key:'in', dash:'5 4'}, {pts:[[0.667,0.667],[2,0.667]], key:'mid', dash:'5 4'}],
    notes:[[1.38,1.55,'\\mu_X=\\tfrac43','in','start',16], [2.08,0.62,'\\mu_Y=\\tfrac23','mid','start',16]] });
}
const figIndepCloud = () => scatter({ n:320, seed:7, w:440, ratio:1.2, xr:[-0.6,4.6], yr:[-0.6,4.6], xticks:[2,4], yticks:[3],
  gen:u => [4*u(), 1+4*u()*0.75], lines:[{pts:[[2,-0.3],[2,4.4]], key:'in'}, {pts:[[-0.3,2.5],[4.4,2.5]], key:'mid'}],
  notes:[[2.1,4.35,'\\mu_X','in','start',16], [4.25,2.8,'\\mu_Y','mid','middle',16]] });
function figUncorr(v){
  const f = FR(v);
  if(f===2) return scatter({ n:260, seed:3, w:440, ratio:1.2, xr:[-1.6,1.6], yr:[-1.6,1.6], xticks:[-1,1], yticks:[-1,1],
    gen:u => { const t = 2*Math.PI*u(); return [Math.cos(t), Math.sin(t)]; } });
  const pts = f===0 ? [{x:1,y:0,p:0.25,lab:'\\tfrac14'},{x:-1,y:0,p:0.25,lab:'\\tfrac14'},{x:0,y:1,p:0.25,lab:'\\tfrac14',dx:20},{x:0,y:-1,p:0.25,lab:'\\tfrac14',dx:20}]
    : [{x:1,y:0,p:0.5,lab:'\\tfrac12'},{x:0,y:1,p:0.5,lab:'\\tfrac12',dx:20}];
  return widen(joint({ pts, xr:[-1.8,1.9], yr:[-1.7,1.9], xticks:[-1,1], yticks:[-1,1], w:440, h:420 }), 1.2);
}
const figSignal = () => scatter({ n:300, seed:19, w:440, ratio:1.2, xr:[-13,13], yr:[-13,13], xticks:[-10,-5,5,10], yticks:[-10,-5,5,10],
  xlabel:'x\\ (\\text{V})', ylabel:'y\\ (\\text{V})',
  gen:u => { const [a, b] = gauss2(u); return [3*a, 3*a+4*b]; } });

/* ---- galleries ------------------------------------------------------------ */
/* the canvas of a gallery figure */
const GX = o => Object.assign({w:520, h:270}, o);
const quadrant = (xm, ym) => ({x:[0,xm], lo:0, hi:ym, outline:false});
const g51 = [
  [()=>region(GX({ xr:[-1.5,13], yr:[-3,21], xticks:[4,8], yticks:[8,16], xlabel:'x\\ (\\text{min})', ylabel:'y\\ (\\text{min})',
     parts:[quadrant(13,21), {x:[0,4], lo:0, hi:8, key:'out'}], notes:[[2,3.5,'0.3996',null,'middle',16]] })),
   'Waits for two buses, in minutes: $F_{X,Y}=(1-e^{-x/4})(1-e^{-y/8})$ for $x,y\\ge0$, so $F_{X,Y}(4,8)\\approx0.3996$.'],
  [()=>region(GX({ xr:[-0.15,0.15], yr:[-0.28,0.28], xticks:[-0.1,0.1], yticks:[-0.2,0.2], xlabel:'x\\ (\\text{mm})', ylabel:'y\\ (\\text{mm})',
     parts:[{x:[-0.1,0.1], lo:-0.2, hi:0.2}, {x:[-0.05,0.05], lo:-0.1, hi:0.1, key:'out'}], notes:[[0.025,0.03,'\\tfrac14',null,'middle',17]] })),
   'Two dimension errors of a part: $F_{X,Y}=\\tfrac{(x+0.1)(y+0.2)}{0.08}$ on the box. The inner rectangle has probability $\\tfrac14$.'],
  [()=>region(GX({ xr:[-1,10], yr:[-1.5,10], xticks:[3,6], yticks:[3,6], xlabel:'x\\ (\\text{years})', ylabel:'y\\ (\\text{years})',
     parts:[quadrant(10,10), {x:[0,3], lo:0, hi:3, key:'out'}], notes:[[1.5,1.3,'0.2487',null,'middle',15]] })),
   'Lives of two parts, in years: $F_{X,Y}=(1-e^{-x/3})(1-e^{-y/6})$ for $x,y\\ge0$. Both end by year $3$ with probability $\\approx0.2487$.'],
  [()=>region(GX({ xr:[-0.6,5], yr:[-0.8,6], xticks:[1,3,4], yticks:[2,4,5], xlabel:'x\\ (\\text{s})', ylabel:'y\\ (\\text{s})',
     parts:[{x:[0,4], lo:0, hi:5}, {x:[1,3], lo:2, hi:4, key:'out'}], notes:[[2,2.8,'0.2',null,'middle',17]] })),
   'Two download times: $F_{X,Y}=\\tfrac{x^{2}}{16}\\cdot\\tfrac y5$ on $[0,4]\\times[0,5]$ s. The rectangle $(1,3]\\times(2,4]$ has probability $0.2$.']
];
const g52 = [
  [()=>ptable({ xs:['1','2'], ys:['0','1','2'], cells:[['0.45','0.05','0'],['0.40','0.08','0.02']], xn:'x', yn:'y', cw:80, ch:52, hw:118 }),
   'Packets sent $X$ and packets lost $Y$ in one time slot. $P(Y=0)=0.85$ and $P(Y\\ge1)=0.15$.'],
  [()=>ptable({ xs:[0,1,2], ys:[0,1,2], cells:[['0.10','0.08','0.07'],['0.12','0.20','0.13'],['0.05','0.10','0.15']], cw:80, ch:48, hw:118, key:(i,j)=> i>0 && j>0 ? 'out' : null }),
   'Free fast chargers $X$ and free slow chargers $Y$ at a station: $P(X\\ge1,\\,Y\\ge1)=0.58$.'],
  [()=>ptable({ xs:[0,1,2], ys:[0,1,2], cells:[['0.04','0.05','0.01'],['0.06','0.24','0.10'],['0.02','0.12','0.36']], cw:80, ch:48, hw:118, key:(i,j)=> i===j ? 'out' : null }),
   'Correct answers on two short quizzes: $P(X=Y)=0.04+0.24+0.36=0.64$.'],
  [()=>widen(PFIG.dice({ kind:(i,j)=> i+j===7 ? 'out' : null, cell:44 }), 1.9),
   'Two fair dice: $P_{X,Y}(i,j)=\\tfrac1{36}$ at each of $36$ points. The sum is $7$ with probability $\\tfrac16$.']
];
const marg = (xs, ys, cells, mx, my, xn, yn) => ptable({ xs, ys, cells, mx, my, total:'1', xn, yn, cw:72, ch:48, hw:96, mxn:'P_X', myn:'P_Y', corner:'P_{X,Y}' });
const g53 = [
  [()=>marg([0,1],[0,1],[['0.63','0.07'],['0.18','0.12']],['0.70','0.30'],['0.81','0.19']),
   'Rain $X$ ($1$ for rain) and a late bus $Y$ ($1$ for late). The row sums give $P_X(1)=0.30$.'],
  [()=>marg([0,1],[0,1],[['0.90','0.04'],['0.05','0.01']],['0.94','0.06'],['0.95','0.05']),
   'Screen fault $X$ and battery fault $Y$ of a returned phone: $P_X(1)=0.06$, $P_Y(1)=0.05$.'],
  [()=>marg([1,2],[1,2,3],[['0.30','0.35','0.15'],['0.05','0.05','0.10']],['0.80','0.20'],['0.35','0.40','0.25']),
   'Vehicle type $X$ ($1$ car, $2$ van) and hours parked $Y$: $P_Y(2)=0.40$.'],
  [()=>marg([1,2],[0,1,2],[['0.42','0.06','0.02'],['0.38','0.08','0.04']],['0.50','0.50'],['0.80','0.14','0.06']),
   'Radio mode $X$ and number of errors $Y$ in a frame: $P_Y(0)=0.80$.']
];
const discHalf = (r, sign) => x => sign*Math.sqrt(Math.max(0, r*r-x*x));
const g54 = [
  [()=>region(GX({ xr:[-1.6,13], yr:[-2.4,12.5], xticks:[10], yticks:[10], xlabel:'x\\ (\\text{min})', ylabel:'y\\ (\\text{min})',
     parts:[{x:[0,10], lo:0, hi:10}, {x:[0,10], lo:x=>Math.max(0,x-2), hi:x=>Math.min(10,x+2), brk:[2,8], key:'out'}], notes:[[2.4,8,'f=\\tfrac1{100}',null,'middle',15]] })),
   'Two arrival times, uniform on a $10$ min square. They differ by at most $2$ min with probability $0.36$.'],
  [()=>region(GX({ equal:true, xr:[-22,23], yr:[-12.5,12.5], xticks:[-10,10], yticks:[-10,10], xlabel:'x\\ (\\text{cm})', ylabel:'y\\ (\\text{cm})',
     parts:[{x:[-10,10], lo:discHalf(10,-1), hi:discHalf(10,1)}, {x:[-5,5], lo:discHalf(5,-1), hi:discHalf(5,1), key:'out'}], notes:[[15,6,'f=\\tfrac1{100\\pi}',null,'middle',15]] })),
   'A landing point uniform on a disc of radius $10$ cm. It lands within $5$ cm of the centre with probability $\\tfrac14$.'],
  [()=>region(GX({ xr:[-50,420], yr:[-90,620], xticks:[100,300], yticks:[200,400], xlabel:'x\\ (\\text{h})', ylabel:'y\\ (\\text{h})',
     parts:[quadrant(420,620), {x:[0,100], lo:0, hi:200, key:'out'}], notes:[[50,80,'0.3996',null,'middle',14]] })),
   'Two lifetimes: $f=\\tfrac1{20000}e^{-x/100-y/200}$ for $x,y\\ge0$. Both fail by $(100,200)$ h with probability $\\approx0.3996$.'],
  [()=>region(GX({ xr:[-1.4,11], yr:[-1.8,10], xticks:[4,8], yticks:[4,8], xlabel:'x\\ (\\text{h})', ylabel:'y\\ (\\text{h})',
     parts:[{x:[0,8], lo:x=>x, hi:8}, {x:[0,8], lo:x=>x, hi:x=>Math.min(8,x+4), brk:[4], key:'out'}], notes:[[2.2,7,'\\tfrac1{32}',null,'middle',16]] })),
   'Start $X$ and end $Y$ of a job, uniform on $0\\le x\\le y\\le8$ h. It lasts at most $4$ h with probability $\\tfrac34$.']
];
const gpdf = (o) => pdf(GX(o));
const g55 = [
  [()=>gpdf({ f:x=> x>=0&&x<=10 ? 0.1 : 0, brk:[0,10], xr:[-2,13], yr:[0,0.14], xticks:[0,10], yticks:[0,0.1], xlabel:'x\\ (\\text{min})' }),
   'Arrival times on the square: $f_X(x)=\\int_0^{10}\\tfrac1{100}\\,dy=\\tfrac1{10}$ on $[0,10]$.'],
  [()=>gpdf({ f:x=> Math.abs(x)<=10 ? 2*Math.sqrt(100-x*x)/(100*Math.PI) : 0, brk:[-10,10], xr:[-13,13], yr:[0,0.085], xticks:[-10,0,10], yticks:[0,0.03,0.06], xlabel:'x\\ (\\text{cm})' }),
   'Landing point on the disc: $f_X(x)=\\tfrac{2\\sqrt{100-x^{2}}}{100\\pi}$ on $[-10,10]$, largest at the centre.'],
  [()=>gpdf({ f:x=> x>=0 ? Math.exp(-x/100)/100 : 0, brk:[0], xr:[-30,420], yr:[0,0.013], xticks:[0,100,300], yticks:[0,0.005,0.01], xlabel:'x\\ (\\text{h})' }),
   'The first lifetime: $f_X(x)=\\tfrac1{100}e^{-x/100}$ for $x\\ge0$, an exponential density.'],
  [()=>{ const a = P.Axes(GX({ xr:[-1,10], yr:[0,0.34], xticksOverride:[0,4,8], yticksOverride:[0,0.125,0.25], xlabel:'t\\ (\\text{h})', ylabel:'f_X(t),\\ f_Y(t)', zeroAxes:false, pad:{l:62, r:20, t:26, b:44} }));
     a.poly([[-1,0],[0,0],[0,0.25],[8,0],[10,0]], {color:C.in}); a.poly([[-1,0],[0,0],[8,0.25],[8,0],[10,0]], {color:C.mid, dash:'8 5'});
     a.note(1.2, 0.27, 'f_X', {tex:true, color:C.in, fs:16}); a.note(7, 0.28, 'f_Y', {tex:true, anchor:'middle', color:C.mid, fs:16}); return a.svg(); },
   'The job: $f_X(x)=\\tfrac{8-x}{32}$ and $f_Y(y)=\\tfrac y{32}$ on $[0,8]$ h.']
];
const sc = o => scatter(Object.assign({ w:330, n:220, ratio:1.9 }, o));
const g56 = [
  [()=>sc({ seed:31, xr:[-7,7], yr:[-7,7], xticks:[-4,4], yticks:[-4,4], xlabel:'x\\ (\\text{mV})', ylabel:'y\\ (\\text{mV})', gen:u=>{ const [a,b]=gauss2(u); return [2*a,2*b]; } }),
   'Noise in two receivers, each Gaussian $(0,2)$ mV, independent: the joint density is the product.'],
  [()=>sc({ seed:41, xr:[-1,5], yr:[-1,5], xticks:[4], yticks:[3], xlabel:'x\\ (\\text{cm})', ylabel:'y\\ (\\text{cm})', gen:u=>[4*u(),3*u()] }),
   'A point uniform on a $4$ by $3$ cm rectangle: $f_{X,Y}=\\tfrac1{12}=\\tfrac14\\cdot\\tfrac13$, independent.'],
  [()=>sc({ seed:43, xr:[-1.5,1.5], yr:[-1.5,1.5], xticks:[-1,1], yticks:[-1,1], gen:u=>{ const r=Math.sqrt(u()), t=2*Math.PI*u(); return [r*Math.cos(t), r*Math.sin(t)]; } }),
   'A point uniform on a unit disc: dependent, since a large $\\lvert X\\rvert$ leaves little room for $Y$.'],
  [()=>sc({ seed:47, xr:[-1.4,9.6], yr:[-1.4,9.6], xticks:[4,8], yticks:[4,8], xlabel:'x\\ (\\text{h})', ylabel:'y\\ (\\text{h})', gen:u=>{ const a=8*u(), b=8*u(); return [Math.min(a,b), Math.max(a,b)]; } }),
   'Start and end of a job, uniform on a triangle: dependent, since the end cannot come before the start.']
];
const g57 = [
  [()=>region(GX({ xr:[97.8,102], yr:[48,52], xticks:[99,100,101], yticks:[49,51], xlabel:'x\\ (\\text{mm})', ylabel:'y\\ (\\text{mm})',
     parts:[{x:[99,101], lo:49, hi:51}], dots:[{x:100,y:50,key:'out'}], notes:[[100,50.35,'E[XY]=5000',null,'middle',15]] })),
   'Sides of a plate, independent, uniform $(99,101)$ and $(49,51)$ mm: the expected area is $E[XY]=5000\\ \\text{mm}^{2}$.'],
  [()=>ptable({ xs:[4,6], ys:[1,2], cells:[['0.3','0.1'],['0.2','0.4']], xn:'v', yn:'i', corner:'P_{V,I}', cw:100, ch:60, hw:130 }),
   'Voltage $V$ (volts) and current $I$ (amperes) of a charger: the expected power is $E[VI]=8$ W.'],
  [()=>joint(GX({ pts:[{x:15,y:30,p:0.4},{x:15,y:40,p:0.1},{x:25,y:30,p:0.1},{x:25,y:40,p:0.4}], xr:[6,32], yr:[24,47], xticks:[15,25], yticks:[30,40], xlabel:'x\\ (\\text{min})', ylabel:'y\\ (\\text{min})' })),
   'Two legs of a trip: $E[X+Y]=E[X]+E[Y]=20+35=55$ min, though the two times are dependent.'],
  [()=>sc({ seed:53, xr:[-12,12], yr:[-12,12], xticks:[-10,10], yticks:[-10,10], xlabel:'x\\ (\\text{cm})', ylabel:'y\\ (\\text{cm})', gen:u=>{ const r=10*Math.sqrt(u()), t=2*Math.PI*u(); return [r*Math.cos(t), r*Math.sin(t)]; } }),
   'A landing point uniform on a disc of radius $10$ cm: $E[X^{2}+Y^{2}]=50\\ \\text{cm}^{2}$.']
];
const g58 = [
  [()=>sc({ seed:59, n:60, xr:[-2,22], yr:[-2,22], xticks:[10,20], yticks:[8], xlabel:'x\\ (\\text{cm})', ylabel:'y\\ (\\text{in})', gen:u=>{ const x=2+18*u(); return [x, x/2.54]; } }),
   'A length in centimetres $X$ and the same length in inches $Y=X/2.54$: $\\rho_{X,Y}=1$.'],
  [()=>sc({ seed:61, n:60, xr:[-8,68], yr:[-8,68], xticks:[30,60], yticks:[30,60], xlabel:'x\\ (\\text{kWh})', ylabel:'y\\ (\\text{kWh})', gen:u=>{ const x=5+50*u(); return [x, 60-x]; } }),
   'Energy used $X$ and energy left $Y=60-X$ of a $60$ kWh battery: $\\rho_{X,Y}=-1$.'],
  [()=>sc({ seed:19, xr:[-13,13], yr:[-13,13], xticks:[-10,10], yticks:[-10,10], xlabel:'x\\ (\\text{V})', ylabel:'y\\ (\\text{V})', gen:u=>{ const [a,b]=gauss2(u); return [3*a,3*a+4*b]; } }),
   'A signal $X$ and the signal plus noise $Y$, with $\\sigma_X=3$ V and noise $4$ V: $\\rho_{X,Y}=0.6$.'],
  [()=>sc({ seed:67, xr:[-1.5,1.5], yr:[-1.5,1.5], xticks:[-1,1], yticks:[-1,1], gen:u=>{ const t=2*Math.PI*u(); return [Math.cos(t), Math.sin(t)]; } }),
   'Cosine and sine of a random phase: $\\rho_{X,Y}=0$, yet $X^{2}+Y^{2}=1$ always.']
];

/* ---- 5.9 figure ----------------------------------------------------------- */
function figChain(){
  const it = [], bw = 300, bh = 46, x = 30, gap = 58, y0 = 14;
  const steps = [['Joint model: F, PMF or PDF','5.1, 5.2, 5.4'],['Marginals of X and of Y','5.3, 5.5'],['Independent or not','5.6'],
                 ['Probability: sum or double integral','5.2, 5.4'],['E[g(X,Y)], E[X+Y], Var[X+Y]','5.7'],['Cov, r and the coefficient rho','5.8']];
  steps.forEach(([nm,sec],i)=>{
    const y = y0 + i*gap;
    it.push({t:'box',x,y,w:bw,h:bh,label:'',color:i===0?C.out:null});
    it.push({t:'text',x:x+bw/2,y:y+bh/2+6,label:nm,fs:16,color:C.ink});
    it.push({t:'text',x:x+bw+22,y:y+bh/2+6,label:'Section '+sec,fs:14,anchor:'start'});
    if(i<steps.length-1) it.push({t:'arrow',x1:x+bw/2,y1:y+bh,x2:x+bw/2,y2:y+gap});
  });
  return widen(P.blocks({w:520,h:y0+(steps.length-1)*gap+bh+12,items:it}), 1.35);
}

const E51 = 'Module 5 · Joint cumulative distribution function', E52 = 'Module 5 · Joint probability mass function',
      E53 = 'Module 5 · Marginal PMF', E54 = 'Module 5 · Joint probability density function',
      E55 = 'Module 5 · Marginal PDF', E56 = 'Module 5 · Independent random variables',
      E57 = 'Module 5 · Expected value of a function of two', E58 = 'Module 5 · Covariance and correlation',
      EW = 'Module 5 · Worked example';

/* A teaching slide: the figure on the left, the cards on the right. */
const slide = (id, nav, eyebrow, objective, keywords, fig, cards, extra) => Object.assign({ id, module:'M5', nav, title:nav,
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
/* ---------------------------------------------------------------- 5.0 ---- */
{ id:'m5-open', module:'M5', nav:'Module 5 opening', title:'Multiple Random Variables',
  objective:'State what a joint model of two random variables gives, and the two results the module ends with.',
  keywords:'module 5 overview multiple random variables joint pmf pdf cdf covariance correlation',
  dark:true, steps:0, blocks:[
  {t:'eyebrow', text:'Module 5 · Multiple random variables'},
  {t:'title', level:1, text:'Multiple Random Variables'},
  {t:'lede', text:'A delivery has a distance, and the ride has a speed. One experiment gives two numbers. How do we describe them together?'},
  {t:'cols', ratio:'c-6-6', vcenter:true, left:[
    {t:'stack', style:'--ts:1.6;gap:34px', items:[
      {t:'note', kind:'warn', head:'Result 1', html:'<span style="color:var(--graphite)">A joint model gives the probability of every event in the plane: $P(A)=\\sum_{A}P_{X,Y}(x,y)$ or $\\iint_A f_{X,Y}(x,y)\\,dx\\,dy$.</span>'},
      {t:'note', kind:'warn', head:'Result 2', html:'<span style="color:var(--graphite)">The covariance $\\operatorname{Cov}[X,Y]$ and the correlation coefficient $\\rho_{X,Y}$ say how the two numbers move together.</span>'}
    ]}
  ], right:[
    {t:'fig', svg:figOpen}
  ]}
]},

/* ---------------------------------------------------------------- 5.1 ---- */
slide('m5-jcdf', 'The joint CDF', E51,
  'Define the joint CDF of two random variables and read it as the probability of a quadrant.',
  'joint cumulative distribution function cdf two random variables quadrant plane',
  FIG(figQuad, 'An outcome is a point of the plane. $F_{X,Y}(x,y)$ is the probability that it falls in the shaded quadrant, which extends without end to the left and downward.'),
  [ eq('Joint CDF', 'F_{X,Y}(x,y)=P(X\\le x,\\;Y\\le y)'),
    note('def', 'Two numbers', 'One experiment gives two numbers, $X$ and $Y$. The comma means <b>and</b>: both $X\\le x$ and $Y\\le y$ happen.'),
    later(1, note('warn', 'A complete model', 'The joint CDF fixes the probability of every event about the pair. Here $x$ and $y$ are any real numbers.')),
    later(2, given('m5-jcdf', 'A part has length $X$ and width $Y$, in mm.<div class="nsep"></div>$F_{X,Y}(10,5)$ is',
      ['$P(X\\le10,\\,Y\\le5)$','$P(X\\le10)+P(Y\\le5)$','$P(X+Y\\le15)$'], 0, 'Both conditions must hold at once.')) ]),

slide('m5-jcdf-props', 'Properties of the joint CDF', E51,
  'State the limits and monotonicity of a joint CDF and obtain the two marginal CDFs from it.',
  'joint cdf properties limits marginal cdf nondecreasing infinity',
  FIG(figMarg, 'Step through the frames. As $y$ grows, the quadrant fills the half plane $X\\le x$, so $F_{X,Y}(x,y)$ tends to $F_X(x)$.',
    {frames:{labels:['small $y$','larger $y$','larger still','$y\\to\\infty$']}}),
  [ eq('Properties', '\\begin{aligned}&0\\le F_{X,Y}(x,y)\\le1,\\quad F_{X,Y}(\\infty,\\infty)=1\\\\&F_{X,Y}(-\\infty,y)=0,\\quad F_{X,Y}(x,-\\infty)=0\\\\&F_{X,Y}\\text{ is nondecreasing in }x\\text{ and in }y\\end{aligned}'),
    later(1, eq('Marginal CDFs', 'F_X(x)=F_{X,Y}(x,\\infty),\\qquad F_Y(y)=F_{X,Y}(\\infty,y)'),
      note('def', 'Reason', '$Y\\le\\infty$ always happens. So $\\{X\\le x,\\,Y\\le\\infty\\}$ is the event $\\{X\\le x\\}$.')),
    later(2, given('m5-jcdf-props', 'Any pair $X$, $Y$.<div class="nsep"></div>$F_{X,Y}(2,-\\infty)$ is',
      ['$0$','$F_X(2)$','$1$'], 0, '$Y\\le-\\infty$ never happens.')) ]),

slide('m5-rect', 'The probability of a rectangle', E51,
  'Find the probability that the pair falls in a rectangle from four values of the joint CDF.',
  'joint cdf rectangle four corners inclusion exclusion interval probability',
  FIG(figRect, 'Each number counts how often a piece is included. Take the quadrant of $(x_2,y_2)$, remove two quadrants, and add the corner back.',
    {frames:{labels:['$+F(x_2,y_2)$','$-F(x_2,y_1)$','$-F(x_1,y_2)$','$+F(x_1,y_1)$']}}),
  [ eq('Rectangle, $x_1<x_2$, $y_1<y_2$', '\\begin{aligned}&P(x_1<X\\le x_2,\\;y_1<Y\\le y_2)\\\\&\\quad=F_{X,Y}(x_2,y_2)-F_{X,Y}(x_2,y_1)\\\\&\\qquad-F_{X,Y}(x_1,y_2)+F_{X,Y}(x_1,y_1)\\end{aligned}'),
    note('def', 'Four corners', 'The two removed quadrants overlap in the corner of $(x_1,y_1)$. That corner is removed twice, so it is added once.'),
    later(1, note('err', 'Common error', 'Writing $x_1\\le X$ and $y_1\\le Y$. The formula leaves the lower edges out, which matters when they carry probability.')),
    later(2, given('m5-rect', 'The rectangle rule.<div class="nsep"></div>Which corner value is added back?',
      ['$F_{X,Y}(x_1,y_1)$','$F_{X,Y}(x_2,y_1)$','$F_{X,Y}(x_1,y_2)$'], 0, 'That corner was removed twice.')) ]),

slide('m5-ex-jcdf', 'Worked example: two waiting times (1/2)', EW,
  'Find marginal CDFs, a quadrant probability and a rectangle probability from a joint CDF.',
  'worked example joint cdf waiting times marginal rectangle exponential',
  FIG(figWait, 'The amber region is $\\{X\\le4,\\,Y\\le3\\}$. The green rectangle is $(2,4]\\times(3,6]$.'),
  [ given('m5-ex-jcdf', 'Two waiting times in minutes have $F_{X,Y}(x,y)=(1-e^{-x/2})(1-e^{-y/3})$ for $x,y\\ge0$, and $0$ otherwise.<div class="nsep"></div>Find $F_X$, $F_Y$, $P(X\\le4,\\,Y\\le3)$ and $P(2<X\\le4,\\,3<Y\\le6)$.',
      ['$1-e^{-x/2}$','$1-e^{-y/3}$','$e^{-x/2}$'], 0, 'As $y\\to\\infty$, the second factor tends to $1$.', 'Predict $F_X(x)$ for $x\\ge0$.'),
    later(1, eqn('Step 1 · The marginal CDFs', '\\begin{aligned}F_X(x)&=F_{X,Y}(x,\\infty)=1-e^{-x/2},\\quad x\\ge0\\\\F_Y(y)&=F_{X,Y}(\\infty,y)=1-e^{-y/3},\\quad y\\ge0\\end{aligned}',
      'Let the other variable tend to $\\infty$. Its factor then tends to $1$. Both CDFs are $0$ below $0$.')),
    later(2, eqn('Step 2 · The quadrant', '\\begin{aligned}P(X\\le4,\\,Y\\le3)&=F_{X,Y}(4,3)=(1-e^{-2})(1-e^{-1})\\\\&\\approx0.8647\\times0.6321\\approx0.5466\\end{aligned}',
      'A quadrant probability is one value of the joint CDF.')) ]),

slide('m5-ex-jcdf-b', 'Worked example: two waiting times (2/2)', EW,
  'Find a rectangle probability from four values of the joint CDF.',
  'worked example joint cdf rectangle four corners factor exponential',
  FIG(figWait, 'The green rectangle is $(2,4]\\times(3,6]$. Its probability needs the four corners.'),
  [ eqn('Step 3 · The four corners', '\\begin{aligned}P(\\text{rect})&=a(4)b(6)-a(4)b(3)-a(2)b(6)+a(2)b(3)\\\\&=\\big(a(4)-a(2)\\big)\\big(b(6)-b(3)\\big)\\end{aligned}',
      'Write $F_{X,Y}(x,y)=a(x)\\,b(y)$, with $a(x)=1-e^{-x/2}$ and $b(y)=1-e^{-y/3}$. Then factor.'),
    later(1, eqn('Step 4 · Evaluate', '\\begin{aligned}a(4)-a(2)&=e^{-1}-e^{-2},\\qquad b(6)-b(3)=e^{-1}-e^{-2}\\\\P(\\text{rect})&=(e^{-1}-e^{-2})^{2}\\approx0.2325^{2}\\approx0.05408\\end{aligned}',
      'The constant $1$ cancels in each difference.')),
    later(2, note('ok', 'Check', 'Both answers lie below $F_{X,Y}(4,6)=(1-e^{-2})^{2}\\approx0.7476$. Each event lies inside the quadrant of $(4,6)$.')),
    later(3, note('err', 'Common error', 'Computing $F(4,6)-F(2,3)$ for the rectangle. Two strips are then still counted.')) ], {steps:3}),

realGallery({ id:'m5-real-jcdf', nav:'Joint CDFs around us', title:'Joint CDFs around us', eyebrow:E51,
  objective:'Read probabilities of quadrants and rectangles from the joint CDFs of everyday pairs.',
  keywords:'examples joint cdf bus waiting times dimension errors lifetimes download times',
  figs:g51,
  notes:[
    {t:'note', kind:'def', head:'Two conditions', html:'Each green region asks for both numbers at once. Its probability comes from corner values of $F_{X,Y}$.'},
    {t:'note', kind:'warn', head:'Units on each axis', html:'The two numbers have their own units. A value of $F_{X,Y}$ is a probability and has none.'}
  ]}),

labScene('m5-lab-jcdf', 'Rectangles and the joint CDF', E51,
  'Move the corners of a rectangle and read its probability from four values of a joint CDF.',
  'laboratory joint cdf rectangle corners four values not a cdf counterexample',
  'Choose a function and move the corners. Watch the four corner values and their combination, and find a rectangle that a false CDF makes negative.', 'JC'),

codeScene('m5-code-jcdf', 'The joint CDF', E51,
  'Compute a rectangle probability from four CDF values and check it by simulation in a program.',
  'code matlab python program joint cdf rectangle simulation counterexample'),

/* ---------------------------------------------------------------- 5.2 ---- */
slide('m5-jpmf', 'The joint PMF', E52,
  'Define the joint PMF and the range of a pair of discrete random variables.',
  'joint probability mass function pmf range pair discrete',
  FIG(figJoint, 'A joint PMF drawn as points of the plane, each with its probability. The five probabilities add to $1$.'),
  [ eq('Joint PMF and range', '\\begin{aligned}P_{X,Y}(x,y)&=P(X=x,\\;Y=y)\\\\S_{X,Y}&=\\{(x,y):P_{X,Y}(x,y)>0\\}\\end{aligned}'),
    note('def', 'One point, one pair', 'For discrete $X$ and $Y$, the pair takes values in a countable set of points. $P_{X,Y}$ gives each point its probability.'),
    later(1, eq('Properties', 'P_{X,Y}(x,y)\\ge0,\\qquad\\sum_{x}\\sum_{y}P_{X,Y}(x,y)=1')),
    later(2, given('m5-jpmf', 'The joint PMF of the figure.<div class="nsep"></div>What is $P_{X,Y}(3,1)$?',
      ['$0$','$0.25$','not defined'], 0, 'No point lies at $(3,1)$: the pair never takes that value.')) ]),

slide('m5-ex-picks', 'Worked example: two picks of a robot arm (1/2)', EW,
  'Build a joint PMF from a tree of two trials.',
  'worked example joint pmf tree robot arm successes before first failure',
  FIG(figPicksTree, 'A tree for the two tries, s for success and f for failure. Each leaf gives the pair $(x,y)$ and its probability.', {grow:false}),
  [ given('m5-ex-picks', 'A robot arm tries two picks. Each succeeds with probability $0.8$, and one try does not affect the other. $X$ counts the successes. $Y$ counts the successes before the first failure.<div class="nsep"></div>Find $P_{X,Y}$.',
      ['$(1,0)$','$(1,1)$','$(0,1)$'], 0, 'One success, but none before the failure.', 'Predict $(X,Y)$ for a failure, then a success.'),
    later(1, eqn('Step 1 · The pair on each path', '\\text{ss}\\to(2,2),\\quad\\text{sf}\\to(1,1),\\quad\\text{fs}\\to(1,0),\\quad\\text{ff}\\to(0,0)',
      '$X$ counts every s. $Y$ counts the s before the first f.')),
    later(2, eqn('Step 2 · Path products', '\\begin{aligned}P(\\text{ss})&=0.8\\times0.8=0.64,\\quad P(\\text{sf})=0.8\\times0.2=0.16\\\\P(\\text{fs})&=0.2\\times0.8=0.16,\\quad P(\\text{ff})=0.2\\times0.2=0.04\\end{aligned}',
      'The tries are independent, so multiply along each path.')) ]),

slide('m5-ex-picks-b', 'Worked example: two picks of a robot arm (2/2)', EW,
  'Write the joint PMF and its range from the four path probabilities.',
  'worked example joint pmf range tree paths robot arm',
  FIG(figPicksTree, 'The same tree. Each leaf is one point of the range.', {grow:false}),
  [ eqn('Step 3 · The joint PMF', 'P_{X,Y}(x,y)=\\begin{cases}0.64 & (x,y)=(2,2)\\\\0.16 & (x,y)=(1,1)\\text{ or }(1,0)\\\\0.04 & (x,y)=(0,0)\\\\0 & \\text{otherwise}\\end{cases}',
      'Each path gives a different pair, so each pair takes one path probability.'),
    later(1, eqn('Step 4 · The range', 'S_{X,Y}=\\{(0,0),\\,(1,0),\\,(1,1),\\,(2,2)\\}',
      'The points with positive probability.')),
    later(2, note('ok', 'Check', '$0.64+0.16+0.16+0.04=1$.')),
    later(3, note('err', 'Common error', 'Joining the two paths with $X=1$ into one entry. They differ in $Y$, so they are two points.')) ], {steps:3}),

slide('m5-jpmf-events', 'Probability of an event', E52,
  'Find the probability of an event about two discrete variables by adding the joint PMF over it.',
  'joint pmf event probability sum over points line region',
  FIG(figPickEvent, 'The joint PMF of the two picks. Step through the frames: the green points lie in the event.',
    {frames:{labels:['$X=Y$','$Y<X$']}}),
  [ eq('Event $A$ of the plane', 'P(A)=\\sum_{(x,y)\\in A}P_{X,Y}(x,y)'),
    note('def', 'Add the points', 'An event about the pair is a set $A$ of the plane. Add the probabilities of the points that lie in $A$.'),
    later(1, eq('The two picks', '\\begin{aligned}P(X=Y)&=0.04+0.16+0.64=0.84\\\\P(Y<X)&=P_{X,Y}(1,0)=0.16\\end{aligned}')),
    later(2, given('m5-jpmf-events', 'The two picks.<div class="nsep"></div>What is $P(X\\ge1)$?',
      ['$0.96$','$0.64$','$0.32$'], 0, 'Three points have $x\\ge1$: $0.16+0.16+0.64$.')) ]),

slide('m5-ex-const', 'Worked example: a joint PMF up to a constant (1/2)', EW,
  'Find the constant of a joint PMF and the probabilities of three events.',
  'worked example joint pmf constant normalise events greater equal less',
  FIG(figConst, '$P_{X,Y}(x,y)=\\tfrac{x+y}{15}$ at six points. The line $y=x$ separates the events $X>Y$ and $Y>X$.'),
  [ given('m5-ex-const', '$P_{X,Y}(x,y)=c(x+y)$ for $x\\in\\{0,1,2\\}$ and $y\\in\\{1,2\\}$, and $0$ otherwise.<div class="nsep"></div>Find $c$, $P(X>Y)$, $P(X=Y)$ and $P(Y>X)$.',
      ['$1/15$','$1/6$','$1/9$'], 0, 'The six values of $x+y$ add to $15$.', 'Predict $c$ first.'),
    later(1, eqn('Step 1 · The six values of $x+y$', '\\begin{aligned}y=1:&\\quad x+y=1,\\;2,\\;3\\\\y=2:&\\quad x+y=2,\\;3,\\;4\\end{aligned}',
      'Take $x=0,1,2$ in each row.')),
    later(2, eqn('Step 2 · The sum is $1$', 'c\\,(1+2+3+2+3+4)=15c=1,\\qquad c=\\tfrac1{15}',
      'A PMF adds to $1$ over its range.')) ]),

slide('m5-ex-const-b', 'Worked example: a joint PMF up to a constant (2/2)', EW,
  'Find the probabilities of three events by listing their points.',
  'worked example joint pmf events greater equal less list points',
  FIG(figConst, 'The six points of $\\tfrac{x+y}{15}$. The line $y=x$ separates $X>Y$ from $Y>X$.'),
  [ eqn('Step 3 · $X>Y$ and $X=Y$', '\\begin{aligned}P(X>Y)&=P_{X,Y}(2,1)=\\tfrac3{15}=\\tfrac15\\\\P(X=Y)&=P_{X,Y}(1,1)+P_{X,Y}(2,2)=\\tfrac{2+4}{15}=\\tfrac25\\end{aligned}',
      'List the points of each event. Only $(2,1)$ has $x>y$.'),
    later(1, eqn('Step 4 · $Y>X$', 'P(Y>X)=P_{X,Y}(0,1)+P_{X,Y}(0,2)+P_{X,Y}(1,2)=\\tfrac{1+2+3}{15}=\\tfrac25',
      'The points above the line $y=x$.')),
    later(2, note('ok', 'Check', '$\\tfrac15+\\tfrac25+\\tfrac25=1$. The three events split the range.')),
    later(3, note('err', 'Common error', 'Taking $c=1/6$ because there are six points. The points are not equally likely.')) ], {steps:3}),

realGallery({ id:'m5-real-jpmf', nav:'Joint PMFs around us', title:'Joint PMFs around us', eyebrow:E52,
  objective:'Read event probabilities from the joint PMFs of everyday pairs of counts.',
  keywords:'examples joint pmf packets chargers quizzes dice table',
  figs:g52,
  notes:[
    {t:'note', kind:'def', head:'Rows and columns', html:'In each table $x$ names the row and $y$ the column, as in the textbook.'},
    {t:'note', kind:'warn', head:'Every cell counts once', html:'An event picks some cells. Its probability is their sum, and the whole table sums to $1$.'}
  ]}),

labScene('m5-lab-jpmf', 'Events on a joint PMF', E52,
  'Choose a joint PMF and an event, and add the probabilities of the points in it.',
  'laboratory joint pmf events points sum line picks constant',
  'Choose a model and an event. Watch which points light up and how their probabilities add.', 'JP'),

codeScene('m5-code-jpmf', 'The joint PMF', E52,
  'Build a joint PMF from a tree, sum it over events and check it by simulation in a program.',
  'code matlab python program joint pmf table events mask simulation'),

/* ---------------------------------------------------------------- 5.3 ---- */
slide('m5-margin', 'Marginal PMFs', E53,
  'Obtain the PMF of each variable from the joint PMF by summing over the other.',
  'marginal pmf row sum column sum table disjoint events',
  FIG(figGenTable, 'A joint PMF as a table. The amber row is $\\{X=1\\}$. Row sums give $P_X$, column sums give $P_Y$.'),
  [ eq('A row of the table', '\\{X=x\\}=\\bigcup_{y\\in S_Y}\\{X=x,\\;Y=y\\}'),
    eq('Marginal PMFs', 'P_X(x)=\\sum_{y\\in S_Y}P_{X,Y}(x,y),\\qquad P_Y(y)=\\sum_{x\\in S_X}P_{X,Y}(x,y)'),
    later(1, note('def', 'Reason', 'The events $\\{X=x,\\,Y=y\\}$ are mutually exclusive for different $y$. So their probabilities add. $P_X$ is the PMF of Module 3.')),
    later(2, given('m5-margin', 'The table of the figure.<div class="nsep"></div>What is $P_Y(2)$?',
      ['$0.7$','$0.25$','$0.3$'], 0, 'The column sum $0.3+0.15+0.25$.')) ]),

slide('m5-ex-margin', 'Worked example: two sets of marginals (1/2)', EW,
  'Compute and draw the marginal PMFs of two joint PMFs.',
  'worked example marginal pmf picks constant stems sketch',
  FIG(figMargSketch, 'Marginals of the two picks. Sketch $P_X$ and $P_Y$ at $k=0,1,2$ before you show the answer.',
    {sketch:{label:'Sketch both marginals.'}}),
  [ given('m5-ex-margin', 'The two picks: $0.04$ at $(0,0)$, $0.16$ at $(1,0)$ and $(1,1)$, $0.64$ at $(2,2)$.<div class="nsep"></div>Find $P_X$ and $P_Y$. Then do the same for $\\tfrac{x+y}{15}$.',
      ['$0.2$','$0.04$','$0.16$'], 0, 'Both points with $y=0$: $0.04+0.16$.', 'Predict $P_Y(0)$ of the picks.'),
    later(1, eqn('Step 1 · $P_X$ of the picks', 'P_X(0)=0.04,\\quad P_X(1)=0.16+0.16=0.32,\\quad P_X(2)=0.64',
      'Add the points with the same $x$.')),
    later(2, eqn('Step 2 · $P_Y$ of the picks', 'P_Y(0)=0.04+0.16=0.2,\\quad P_Y(1)=0.16,\\quad P_Y(2)=0.64',
      'Add the points with the same $y$.')) ]),

slide('m5-ex-margin-b', 'Worked example: two sets of marginals (2/2)', EW,
  'Compute the marginal PMFs of a joint PMF given by a formula.',
  'worked example marginal pmf formula constant sum over other index',
  FIG(figConst, 'The six points of $\\tfrac{x+y}{15}$. Add along a vertical line for $P_X$ and along a horizontal line for $P_Y$.'),
  [ eqn('Step 3 · $P_X$ of $\\tfrac{x+y}{15}$', '\\begin{aligned}P_X(x)&=\\tfrac{(x+1)+(x+2)}{15}=\\tfrac{2x+3}{15}\\\\P_X(0,1,2)&=\\left(\\tfrac15,\\;\\tfrac13,\\;\\tfrac7{15}\\right)\\end{aligned}',
      'Sum over $y=1,2$, for $x\\in\\{0,1,2\\}$. $P_X$ is $0$ elsewhere.'),
    later(1, eqn('Step 4 · $P_Y$ of $\\tfrac{x+y}{15}$', '\\begin{aligned}P_Y(y)&=\\tfrac{y+(1+y)+(2+y)}{15}=\\tfrac{3+3y}{15}\\\\P_Y(1,2)&=\\left(\\tfrac25,\\;\\tfrac35\\right)\\end{aligned}',
      'Sum over $x=0,1,2$, for $y\\in\\{1,2\\}$. $P_Y$ is $0$ elsewhere.')),
    later(2, note('ok', 'Check', 'Each marginal adds to $1$: $0.04+0.32+0.64$, $0.2+0.16+0.64$, $\\tfrac{3+5+7}{15}$ and $\\tfrac{6+9}{15}$.')),
    later(3, note('err', 'Common error', 'Summing over the wrong index. A sum over $y$ gives a function of $x$, which is $P_X$.')) ], {steps:3}),

slide('m5-same-margins', 'Marginals do not fix the joint PMF', E53,
  'Show two different joint PMFs with the same pair of marginals.',
  'marginals do not determine joint pmf counterexample two tables',
  FIG(figSameMargins, 'Two joint PMFs on $\\{0,1\\}^{2}$. Their marginals agree, and their cells do not.'),
  [ eq('The same marginals', 'P_X(0)=P_X(1)=\\tfrac12,\\qquad P_Y(0)=P_Y(1)=\\tfrac12'),
    note('def', 'Two tables', 'Table A gives each of the four points $\\tfrac14$. Table B gives $\\tfrac12$ to $(0,0)$ and to $(1,1)$.'),
    later(1, note('err', 'Common error', 'Rebuilding the joint PMF from the marginals. The marginals lose how $X$ and $Y$ go together.')),
    later(2, given('m5-same-margins', 'The tables A and B.<div class="nsep"></div>$P(X=Y)$ is',
      ['$\\tfrac12$ in A, $1$ in B','$\\tfrac12$ in both','$1$ in both'], 0, 'A has two of four points on $y=x$. B has all its probability there.')) ]),

realGallery({ id:'m5-real-margin', nav:'Marginals around us', title:'Marginals around us', eyebrow:E53,
  objective:'Read marginal PMFs from the margins of everyday joint tables.',
  keywords:'examples marginal pmf weather bus fault phone parking radio table margins',
  figs:g53,
  notes:[
    {t:'note', kind:'def', head:'In the margins', html:'The blue column is $P_X$ and the violet row is $P_Y$. Both sit in the margins of the table.'},
    {t:'note', kind:'warn', head:'One variable at a time', html:'A marginal answers a question about one number and ignores the other.'}
  ]}),

labScene('m5-lab-margin', 'Margins of a joint table', E53,
  'Change a joint table and watch its row sums and column sums.',
  'laboratory marginal pmf table row column sums same marginals family',
  'Change the cells of the table and watch the margins. Then move $t$ and see the cells change while both margins stay fixed.', 'ML'),

codeScene('m5-code-margin', 'Marginal PMFs', E53,
  'Sum a joint PMF along its rows and columns and compare two tables with equal marginals.',
  'code matlab python program marginal pmf row column sums normalise'),

/* ---------------------------------------------------------------- 5.4 ---- */
slide('m5-jpdf', 'The joint PDF', E54,
  'Define the joint PDF of two continuous random variables and read it as probability per unit area.',
  'joint probability density function pdf double integral derivative per unit area',
  FIG(figCell, 'A small rectangle of sides $dx$ and $dy$ at $(x,y)$ has probability close to $f_{X,Y}(x,y)\\,dx\\,dy$.'),
  [ eq('Joint PDF', '\\begin{aligned}F_{X,Y}(x,y)&=\\int_{-\\infty}^{x}\\int_{-\\infty}^{y}f_{X,Y}(u,v)\\,dv\\,du\\\\f_{X,Y}(x,y)&=\\frac{\\partial^{2}F_{X,Y}(x,y)}{\\partial x\\,\\partial y}\\end{aligned}'),
    note('def', 'Probability per unit area', 'The second line holds where the derivative exists. A value of $f_{X,Y}$ is not a probability; it can exceed $1$.'),
    later(1, eq('Properties', 'f_{X,Y}(x,y)\\ge0,\\qquad\\int_{-\\infty}^{\\infty}\\int_{-\\infty}^{\\infty}f_{X,Y}(x,y)\\,dx\\,dy=1')),
    later(2, given('m5-jpdf', '$X$, $Y$ are spread evenly over a square of side $0.5$.<div class="nsep"></div>The joint PDF on the square is',
      ['$0.25$','$1$','$4$'], 2, 'Area $0.25$ times the height must give $1$.')) ]),

slide('m5-prob-region', 'Probability of a region', E54,
  'Compute the probability of a region as a double integral of the joint PDF.',
  'joint pdf region probability double integral limits uniform plate',
  FIG(figPlate, 'A part lands uniformly on a $4$ by $2$ cm plate, so $f_{X,Y}=\\tfrac18$. Step through the two events.',
    {frames:{labels:['$1<X\\le2,\\ 0.5<Y\\le2$','$Y>X$']}}),
  [ eq('Region $A$', 'P(A)=\\iint_{A}f_{X,Y}(x,y)\\,dx\\,dy'),
    eq('The rectangle', '\\int_{x=1}^{2}\\int_{y=0.5}^{2}\\tfrac18\\,dy\\,dx=\\int_{1}^{2}\\tfrac{1.5}{8}\\,dx=\\tfrac3{16}'),
    later(1, eq('Above the line', '\\begin{aligned}P(Y>X)&=\\int_{x=0}^{2}\\int_{y=x}^{2}\\tfrac18\\,dy\\,dx\\\\&=\\int_{0}^{2}\\tfrac{2-x}{8}\\,dx=\\left[\\tfrac{2x}{8}-\\tfrac{x^{2}}{16}\\right]_0^2=\\tfrac14\\end{aligned}')),
    later(2, given('m5-prob-region', 'The plate: the triangle $Y>X$ has area $2$ of $8$.<div class="nsep"></div>Area share equals the probability of every region when the density is',
      ['constant on the support','symmetric','positive on the support'], 0, 'Then probability is proportional to area.')) ]),

slide('m5-limits', 'Choosing the limits of a double integral', E54,
  'Set up the limits of a double integral over a region with slanted edges, in either order.',
  'double integral limits order of integration triangle slot region',
  FIG(figLimits, 'Arrivals $Y\\le X$ in a $2$ h slot, $f_{X,Y}=\\tfrac12$ on $0\\le y\\le x\\le2$. Step through: $dy$ first needs two pieces, $dx$ first needs one.',
    {frames:{labels:['$X+Y\\le2$, $y$ inside','$X+Y\\le2$, $x$ inside','$X-Y\\le\\tfrac12$']}}),
  [ eq('$x$ inside: from $x=y$ to $x=2-y$', '\\begin{aligned}P(X+Y\\le2)&=\\int_{y=0}^{1}\\int_{x=y}^{2-y}\\tfrac12\\,dx\\,dy\\\\&=\\int_0^1(1-y)\\,dy=\\left[y-\\tfrac{y^{2}}2\\right]_0^1=\\tfrac12\\end{aligned}'),
    later(1, eq('Two ends at the upper limit', '\\begin{aligned}P(X-Y\\le\\tfrac12)&=\\int_{0}^{3/2}\\int_{y}^{y+1/2}\\tfrac12\\,dx\\,dy+\\int_{3/2}^{2}\\int_{y}^{2}\\tfrac12\\,dx\\,dy\\\\&=\\tfrac38+\\tfrac1{16}=\\tfrac7{16}\\end{aligned}'),
      note('def', 'Method', 'Draw the support and the event. Fix the outer variable, then read where the inner one starts and stops.')),
    later(2, given('m5-limits', 'The triangle $0\\le y\\le x\\le2$, with $x$ fixed.<div class="nsep"></div>$y$ runs from',
      ['$0$ to $x$','$0$ to $2$','$x$ to $2$'], 0, 'The upper edge is the line $y=x$.')) ]),

slide('m5-ex-jcdf-tri', 'Worked example: a joint CDF by cases (1/2)', EW,
  'Find the joint CDF of a constant density on a triangle for every point of the plane.',
  'worked example joint cdf cases triangle double integral continuity',
  FIG(figTriCdf, '$F_{X,Y}(x,y)$ is the probability of the green part, the support below and left of $(x,y)$. Step through the five cases.',
    {frames:{labels:['$x<0$ or $y<0$','$0\\le y\\le x\\le2$','$0\\le x\\le y$, $x\\le2$','$x>2$, $0\\le y\\le2$','$x,y>2$']}}),
  [ given('m5-ex-jcdf-tri', '$f_{X,Y}=\\tfrac12$ on $0\\le y\\le x\\le2$.<div class="nsep"></div>Find $F_{X,Y}(x,y)$ for every $(x,y)$.',
      ['$1/2$','$1$','$0$'], 1, 'The whole support lies below and left of $(3,3)$.', 'Predict $F_{X,Y}(3,3)$.'),
    later(1, eqn('Step 1 · Outside and past the support', 'F_{X,Y}(x,y)=0\\ \\ (x<0\\text{ or }y<0),\\qquad F_{X,Y}(x,y)=1\\ \\ (x>2,\\,y>2)',
      'No support lies below and left of a point with a negative coordinate. Past $(2,2)$, all of it does.')),
    later(2, eqn('Step 2 · Inside the triangle', '\\begin{aligned}F_{X,Y}(x,y)&=\\int_{v=0}^{y}\\int_{u=v}^{x}\\tfrac12\\,du\\,dv=\\int_0^y\\tfrac{x-v}2\\,dv\\\\&=\\tfrac12\\left[xv-\\tfrac{v^{2}}2\\right]_0^y=\\tfrac{2xy-y^{2}}4\\end{aligned}',
      'For $0\\le y\\le x\\le2$. At height $v$, $u$ runs from $v$ to $x$.')) ]),

slide('m5-ex-jcdf-tri-b', 'Worked example: a joint CDF by cases (2/2)', EW,
  'Finish the joint CDF on the two remaining parts of the plane and check that the cases join.',
  'worked example joint cdf cases triangle continuity check',
  FIG(figTriCdf, 'Step through the five cases. Each value is the probability of the green part of the support.', {frames:{labels:['$x<0$ or $y<0$','$0\\le y\\le x\\le2$','$0\\le x\\le y$, $x\\le2$','$x>2$, $0\\le y\\le2$','$x,y>2$']}}),
  [ eqn('Step 3 · Above the line $y=x$', 'F_{X,Y}(x,y)=F_{X,Y}(x,x)=\\tfrac{2x^{2}-x^{2}}4=\\tfrac{x^{2}}4,\\qquad0\\le x\\le y,\\;x\\le2',
      'Raising $y$ above $x$ adds no support, since the support has $v\\le u\\le x$.'),
    later(1, eqn('Step 4 · Right of the triangle', 'F_{X,Y}(x,y)=F_{X,Y}(2,y)=\\tfrac{4y-y^{2}}4,\\qquad x>2,\\;0\\le y\\le2',
      'Moving $x$ past $2$ adds no support.')),
    later(2, note('ok', 'Check', 'At $y=x$ the cases meet: $(2x^{2}-x^{2})/4=x^{2}/4$. At $(2,2)$ the value is $(8-4)/4=1$.')),
    later(3, note('err', 'Common error', 'Using $(2xy-y^{2})/4$ everywhere. At $(3,2)$ it gives $2$, which is not a probability.')) ], {steps:3}),

slide('m5-ex-jpdf', 'Worked example: a density on a rectangle (1/2)', EW,
  'Find the constant of a joint PDF and the probabilities of two regions.',
  'worked example joint pdf constant region greater maximum double integral',
  FIG(figJpdf, '$f_{X,Y}=\\tfrac{x+2y}4$ on $0\\le x\\le2$, $0\\le y\\le1$. Step through the events $Y>X$ and $\\max(X,Y)\\le1$.',
    {frames:{labels:['$Y>X$','$\\max(X,Y)\\le1$']}}),
  [ given('m5-ex-jpdf', '$f_{X,Y}(x,y)=c(x+2y)$ for $0\\le x\\le2$, $0\\le y\\le1$, and $0$ otherwise.<div class="nsep"></div>Find $c$, $P(Y>X)$ and $P(\\max(X,Y)>1)$.',
      ['$1/4$','$1/2$','$1/6$'], 0, '$\\int_0^2\\int_0^1(x+2y)\\,dy\\,dx=\\int_0^2(x+1)\\,dx=4$.', 'Predict $c$ first.'),
    later(1, eqn('Step 1 · The constant', '\\begin{aligned}c\\int_0^2\\int_0^1(x+2y)\\,dy\\,dx&=c\\int_0^2\\big[xy+y^{2}\\big]_0^1dx=c\\int_0^2(x+1)\\,dx\\\\&=c\\left[\\tfrac{x^{2}}2+x\\right]_0^2=4c=1,\\qquad c=\\tfrac14\\end{aligned}',
      'The density must have volume $1$.')),
    later(2, eqn('Step 2 · Set up $Y>X$', 'P(Y>X)=\\int_{x=0}^{1}\\int_{y=x}^{1}\\tfrac{x+2y}4\\,dy\\,dx',
      'For fixed $x$, $y$ runs from the line $y=x$ to the top edge $y=1$. Only $x\\le1$ leaves room.')) ]),

slide('m5-ex-jpdf-b', 'Worked example: a density on a rectangle (2/2)', EW,
  'Evaluate the triangle integral and find the probability that the larger value exceeds one.',
  'worked example double integral triangle maximum complement',
  FIG(figJpdf, 'Step through the events $Y>X$ and $\\max(X,Y)\\le1$.', {frames:{labels:['$Y>X$','$\\max(X,Y)\\le1$']}}),
  [ eqn('Step 3 · Evaluate', '\\begin{aligned}P(Y>X)&=\\int_0^1\\tfrac14\\big[xy+y^{2}\\big]_{y=x}^{1}dx=\\int_0^1\\tfrac{x+1-2x^{2}}4\\,dx\\\\&=\\tfrac14\\left(\\tfrac12+1-\\tfrac23\\right)=\\tfrac5{24}\\end{aligned}',
      'At $y=1$, $xy+y^{2}=x+1$. At $y=x$, it is $2x^{2}$.'),
    later(1, eqn('Step 4 · The larger value', '\\begin{aligned}P(\\max\\le1)&=\\int_0^1\\int_0^1\\tfrac{x+2y}4\\,dy\\,dx=\\int_0^1\\tfrac{x+1}4\\,dx=\\tfrac38\\\\P(\\max(X,Y)>1)&=1-\\tfrac38=\\tfrac58\\end{aligned}',
      '$\\max(X,Y)\\le1$ means both are at most $1$: the unit square. Then take the complement.')),
    later(2, note('ok', 'Check', '$\\tfrac5{24}<\\tfrac38$, as it must be: the triangle $Y>X$ lies inside the unit square.')),
    later(3, note('err', 'Common error', 'Constant limits for $Y>X$. They integrate over the square and give $\\tfrac38$, not $\\tfrac5{24}$.')) ], {steps:3}),

slide('m5-ex-disc', 'Worked example: a quarter disc (1/2)', EW,
  'Integrate a joint PDF over a quarter disc in polar coordinates.',
  'worked example polar coordinates quarter disc double integral area share',
  FIG(figDisc, '$f_{X,Y}=\\tfrac{xy}4$ on $[0,2]^{2}$ and the event $X^{2}+Y^{2}\\le4$ in green.'),
  [ given('m5-ex-disc', '$f_{X,Y}=xy/4$ on $0\\le x,y\\le2$. The quarter disc covers the share $\\pi/4\\approx0.7854$ of the square.<div class="nsep"></div>Find $P(X^{2}+Y^{2}\\le4)$.',
      ['smaller','equal','larger'], 0, 'The density is large near the far corner, outside the disc.', 'Compared with $0.7854$, it is'),
    later(1, eqn('Step 1 · Polar coordinates', 'x=r\\cos\\theta,\\quad y=r\\sin\\theta,\\quad dx\\,dy=r\\,dr\\,d\\theta,\\quad0\\le r\\le2,\\;0\\le\\theta\\le\\tfrac\\pi2',
      'The quarter disc becomes a rectangle in $(r,\\theta)$. The Jacobian is $\\cos\\theta\\cdot r\\cos\\theta+r\\sin\\theta\\cdot\\sin\\theta=r$.')),
    later(2, eqn('Step 2 · Split the integral', '\\begin{aligned}P&=\\int_{0}^{\\pi/2}\\int_{0}^{2}\\tfrac{r^{2}\\cos\\theta\\sin\\theta}4\\,r\\,dr\\,d\\theta\\\\&=\\tfrac14\\left(\\int_0^2r^{3}\\,dr\\right)\\left(\\int_0^{\\pi/2}\\cos\\theta\\sin\\theta\\,d\\theta\\right)\\end{aligned}',
      '$xy/4=r^{2}\\cos\\theta\\sin\\theta/4$. The integrand is a function of $r$ times a function of $\\theta$.')) ]),

slide('m5-ex-disc-b', 'Worked example: a quarter disc (2/2)', EW,
  'Evaluate the two single integrals and compare the answer with the area share.',
  'worked example polar integral substitution area share comparison',
  FIG(figDisc, 'The event $X^{2}+Y^{2}\\le4$ in green. The density $xy/4$ is largest at the corner $(2,2)$.'),
  [ eqn('Step 3 · The two integrals', '\\int_0^2r^{3}\\,dr=\\left[\\tfrac{r^{4}}4\\right]_0^2=4,\\qquad\\int_0^{\\pi/2}\\cos\\theta\\sin\\theta\\,d\\theta=\\left[\\tfrac{\\sin^{2}\\theta}2\\right]_0^{\\pi/2}=\\tfrac12',
      'For the second, take $u=\\sin\\theta$, $du=\\cos\\theta\\,d\\theta$, with new limits $0$ and $1$.'),
    later(1, eqn('Step 4 · Multiply', 'P(X^{2}+Y^{2}\\le4)=\\tfrac14\\cdot4\\cdot\\tfrac12=\\tfrac12',
      'Here $r$ is the distance from the origin.')),
    later(2, note('ok', 'Check', '$\\tfrac12$ is below the area share $0.7854$, as predicted. The disc leaves out the corner where the density is largest.')),
    later(3, note('err', 'Common error', 'Taking the area share $0.7854$ as the probability. Area share is safe only for a constant density.')) ], {steps:3}),

realGallery({ id:'m5-real-jpdf', nav:'Joint densities around us', title:'Joint densities around us', eyebrow:E54,
  objective:'Recognise the supports of everyday joint densities and the probabilities of regions in them.',
  keywords:'examples joint pdf arrival times landing point disc lifetimes start end times',
  figs:g54,
  notes:[
    {t:'note', kind:'def', head:'The support first', html:'Each grey region holds all the probability: a square, a disc, a quadrant and a triangle.'},
    {t:'note', kind:'warn', head:'Volume, not area', html:'A probability is the double integral of the density over the green region. Area alone is enough when the density is constant.'}
  ]}),

labScene('m5-lab-jpdf', 'Regions and double integrals', E54,
  'Choose a joint density and an event, and compare its probability with its area share.',
  'laboratory joint pdf region double integral area share event',
  'Choose a density and an event, then move its parameter. Compare the probability with the share of the support area.', 'JD'),

codeScene('m5-code-jpdf', 'The joint PDF', E54,
  'Normalise a joint density and compute region probabilities numerically and by simulation.',
  'code matlab python program joint pdf trapz region limits simulation'),

/* ---------------------------------------------------------------- 5.5 ---- */
slide('m5-margin-pdf', 'Marginal PDFs', E55,
  'Obtain the PDF of each variable from the joint PDF by integrating over the other.',
  'marginal pdf integrate slice two pieces support',
  FIG(figSlice, 'Left: $f_X(x)$ integrates the joint PDF along the vertical slice at $x$. Right: on $0\\le y\\le\\lvert x\\rvert\\le2$ a horizontal slice has two pieces.'),
  [ eq('Marginal PDFs', 'f_X(x)=\\int_{-\\infty}^{\\infty}f_{X,Y}(x,y)\\,dy,\\qquad f_Y(y)=\\int_{-\\infty}^{\\infty}f_{X,Y}(x,y)\\,dx'),
    eq('Proof', '\\begin{aligned}F_X(x)&=\\int_{-\\infty}^{x}\\left(\\int_{-\\infty}^{\\infty}f_{X,Y}(u,y)\\,dy\\right)du\\\\f_X(x)&=\\tfrac{d}{dx}F_X(x)=\\int_{-\\infty}^{\\infty}f_{X,Y}(x,y)\\,dy\\end{aligned}'),
    later(1, note('warn', 'Two pieces', 'A slice can cross the support more than once. Integrate over every piece and add them.')),
    later(2, given('m5-margin-pdf', '$f_{X,Y}=\\tfrac14$ on $0\\le y\\le\\lvert x\\rvert\\le2$.<div class="nsep"></div>What is $f_Y(1)$?',
      ['$1/4$','$1/2$','$1$'], 1, 'The slice has two pieces of length $1$ each: $2\\times\\tfrac14$.')) ]),

slide('m5-ex-margin-tri', 'Worked example: marginals on a triangle (1/2)', EW,
  'Find both marginal PDFs of a constant density on a triangle.',
  'worked example marginal pdf triangle limits depend on other variable sketch',
  FIG(figTriMarg, 'Sketch $f_X$ and $f_Y$ on $[0,2]$ for the slot model before you show the answer.',
    {sketch:{label:'Sketch both marginals.'}}),
  [ given('m5-ex-margin-tri', '$f_{X,Y}=\\tfrac12$ on $0\\le y\\le x\\le2$.<div class="nsep"></div>Find $f_X$ and $f_Y$.',
      ['$1/2$','$1$','$2$'], 1, 'The slice at $x=2$ has length $2$, times $\\tfrac12$.', 'Predict $f_X(2)$.'),
    later(1, eqn('Step 1 · $f_X$, a vertical slice', 'f_X(x)=\\int_{y=0}^{x}\\tfrac12\\,dy=\\tfrac x2,\\qquad0\\le x\\le2',
      'At fixed $x$, $y$ runs from $0$ up to the line $y=x$.')),
    later(2, eqn('Step 2 · $f_Y$, a horizontal slice', 'f_Y(y)=\\int_{x=y}^{2}\\tfrac12\\,dx=\\tfrac{2-y}2,\\qquad0\\le y\\le2',
      'At fixed $y$, $x$ runs from the line $x=y$ to the edge $x=2$.')) ]),

slide('m5-ex-margin-tri-b', 'Worked example: marginals on a triangle (2/2)', EW,
  'State the marginals outside their ranges and check that each has area one.',
  'worked example marginal pdf triangle area check range',
  FIG(figTriMarg, 'The two marginals of the slot model: $f_X$ rises, $f_Y$ falls.'),
  [ eqn('Step 3 · Outside the range', 'f_X(x)=0\\ \\ (x\\notin[0,2]),\\qquad f_Y(y)=0\\ \\ (y\\notin[0,2])',
      'Outside $[0,2]$ the slice misses the support.'),
    later(1, eqn('Step 4 · Areas', '\\int_0^2\\tfrac x2\\,dx=\\left[\\tfrac{x^{2}}4\\right]_0^2=1,\\qquad\\int_0^2\\tfrac{2-y}2\\,dy=\\left[y-\\tfrac{y^{2}}4\\right]_0^2=1',
      'Each marginal is a density, so each has area $1$.')),
    later(2, note('ok', 'Check', 'The slice at $x=2$ is the longest, so $f_X(2)=1$ is the largest value of $f_X$, as predicted.')),
    later(3, note('err', 'Common error', 'Writing $f_X(x)=x/2$ for $y\\le x\\le2$. The range of a marginal has numbers as its limits.')) ], {steps:3}),

slide('m5-ex-margin-rect', 'Worked example: marginals on a rectangle (1/2)', EW,
  'Integrate a joint PDF on a rectangle to both marginals.',
  'worked example marginal pdf rectangle integrate other variable',
  FIG(figRectMarg, 'The marginals of $f_{X,Y}=\\tfrac{x+2y}4$: left $f_X$ on $[0,2]$, right $f_Y$ on $[0,1]$.'),
  [ given('m5-ex-margin-rect', '$f_{X,Y}(x,y)=\\tfrac{x+2y}4$ for $0\\le x\\le2$, $0\\le y\\le1$.<div class="nsep"></div>Find $f_X$ and $f_Y$.',
      ['$0$','$1/4$','$1/2$'], 1, '$\\int_0^1 2y/4\\,dy=1/4$.', 'Predict $f_X(0)$.'),
    later(1, eqn('Step 1 · $f_X$', 'f_X(x)=\\int_0^1\\tfrac{x+2y}4\\,dy=\\tfrac14\\big[xy+y^{2}\\big]_0^1=\\tfrac{x+1}4,\\qquad0\\le x\\le2',
      'Integrate out $y$ over $[0,1]$.')),
    later(2, eqn('Step 2 · $f_Y$', 'f_Y(y)=\\int_0^2\\tfrac{x+2y}4\\,dx=\\tfrac14\\left[\\tfrac{x^{2}}2+2xy\\right]_0^2=\\tfrac{2+4y}4=y+\\tfrac12,\\qquad0\\le y\\le1',
      'Integrate out $x$ over $[0,2]$.')) ]),

slide('m5-ex-margin-rect-b', 'Worked example: marginals on a rectangle (2/2)', EW,
  'Check that both marginals of the rectangle density have area one.',
  'worked example marginal pdf area check rectangle',
  FIG(figRectMarg, 'Left $f_X=(x+1)/4$ on $[0,2]$, right $f_Y=y+\\tfrac12$ on $[0,1]$.'),
  [ eqn('Step 3 · Area of $f_X$', '\\int_0^2\\tfrac{x+1}4\\,dx=\\tfrac14\\left[\\tfrac{x^{2}}2+x\\right]_0^2=\\tfrac14\\cdot4=1',
      'Both marginals are $0$ outside their ranges.'),
    later(1, eqn('Step 4 · Area of $f_Y$', '\\int_0^1\\left(y+\\tfrac12\\right)dy=\\left[\\tfrac{y^{2}}2+\\tfrac y2\\right]_0^1=\\tfrac12+\\tfrac12=1',
      'A marginal is a density, so its area is $1$.')),
    later(2, note('ok', 'Check', '$f_X(0)=\\tfrac14$, as predicted, and both areas are $1$.')),
    later(3, note('err', 'Common error', 'Integrating over $x$ for $f_X$. The result is then a function of $y$, which is $f_Y$.')) ], {steps:3}),

slide('m5-ex-margin-curve', 'Worked example: a region between curves (1/2)', EW,
  'Find both marginals of a constant density on the region between a parabola and a line.',
  'worked example marginal pdf parabola line region square root limits',
  FIG(figCurve, '$f_{X,Y}=6$ between $y=x^{2}$ and $y=x$. A vertical slice (blue) gives $f_X$, a horizontal slice (violet) gives $f_Y$.'),
  [ given('m5-ex-margin-curve', '$f_{X,Y}=6$ for $x^{2}\\le y\\le x$, and $0$ otherwise.<div class="nsep"></div>Find $f_X$ and $f_Y$.',
      ['$y$ to $\\sqrt y$','$\\sqrt y$ to $y$','$y^{2}$ to $y$'], 0, 'On the left edge $x=y$. On the right edge $x=\\sqrt y$.', 'At a fixed $y$, $x$ runs from'),
    later(1, eqn('Step 1 · The region, both ways', '\\begin{aligned}\\text{fixed }x:&\\quad x^{2}\\le y\\le x,\\quad0\\le x\\le1\\\\\\text{fixed }y:&\\quad y\\le x\\le\\sqrt y,\\quad0\\le y\\le1\\end{aligned}',
      'The parabola lies below the line for $0\\le x\\le1$. Solve $y=x^{2}$ for $x=\\sqrt y$.')),
    later(2, eqn('Step 2 · $f_X$', 'f_X(x)=\\int_{y=x^{2}}^{x}6\\,dy=6(x-x^{2}),\\qquad0\\le x\\le1',
      'A vertical slice runs from the parabola up to the line.')) ]),

slide('m5-ex-margin-curve-b', 'Worked example: a region between curves (2/2)', EW,
  'Find the second marginal and check that both have area one.',
  'worked example marginal pdf square root limits area check',
  FIG(figCurve, 'A horizontal slice (violet) runs from the line $x=y$ to the parabola $x=\\sqrt y$.'),
  [ eqn('Step 3 · $f_Y$', 'f_Y(y)=\\int_{x=y}^{\\sqrt y}6\\,dx=6(\\sqrt y-y),\\qquad0\\le y\\le1',
      'Both marginals are $0$ outside $[0,1]$.'),
    later(1, eqn('Step 4 · Areas', '\\begin{aligned}\\int_0^1 6(x-x^{2})\\,dx&=6\\left[\\tfrac{x^{2}}2-\\tfrac{x^{3}}3\\right]_0^1=6\\left(\\tfrac12-\\tfrac13\\right)=1\\\\\\int_0^1 6(\\sqrt y-y)\\,dy&=6\\left[\\tfrac23y^{3/2}-\\tfrac{y^{2}}2\\right]_0^1=6\\left(\\tfrac23-\\tfrac12\\right)=1\\end{aligned}',
      'Both marginals are $0$ outside $[0,1]$.')),
    later(2, note('ok', 'Check', 'The region has area $\\tfrac12-\\tfrac13=\\tfrac16$, so the constant density $6$ gives volume $1$.')),
    later(3, note('err', 'Common error', 'Using $x$ from $x^{2}$ to $x$ for $f_Y$. At fixed $y$ the limits are values of $x$ written in $y$.')) ], {steps:3}),

realGallery({ id:'m5-real-margin-pdf', nav:'Marginal densities around us', title:'Marginal densities around us', eyebrow:E55,
  objective:'See the marginal densities of four everyday pairs.',
  keywords:'examples marginal pdf arrival disc lifetime start end times',
  figs:g55,
  notes:[
    {t:'note', kind:'def', head:'One variable at a time', html:'Each curve is the density of one number of the pair, after the other has been integrated out.'},
    {t:'note', kind:'warn', head:'The shape changes', html:'A constant joint density need not give constant marginals, as the disc and the job show.'}
  ]}),

labScene('m5-lab-mpdf', 'Slicing a joint density', E55,
  'Move a vertical and a horizontal slice over a support and read both marginal densities.',
  'laboratory marginal pdf slice support limits two pieces',
  'Choose a density, then move $x_0$ and $y_0$. Watch the limits of each slice and the value of each marginal there.', 'MD'),

codeScene('m5-code-mpdf', 'Marginal PDFs', E55,
  'Integrate a joint density along slices numerically and check that each marginal has area one.',
  'code matlab python program marginal pdf trapz slice area one'),

/* ---------------------------------------------------------------- 5.6 ---- */
slide('m5-indep', 'Independent random variables', E56,
  'Define independence of two random variables by the product rule for every pair of values.',
  'independent random variables product rule joint pmf pdf marginals',
  FIG(figIndepTable, 'An independent joint PMF: every cell is its row sum times its column sum.'),
  [ eq('Independent: for all $x$ and $y$', '\\begin{aligned}P_{X,Y}(x,y)&=P_X(x)\\,P_Y(y)\\quad\\text{(discrete)}\\\\f_{X,Y}(x,y)&=f_X(x)\\,f_Y(y)\\quad\\text{(continuous)}\\end{aligned}'),
    note('def', 'The Module 1 rule', 'For a discrete pair, the events $\\{X=x\\}$ and $\\{Y=y\\}$ are independent in the sense of Module 1, for every pair of values.'),
    later(1, note('warn', 'From marginals to a joint model', 'For independent variables, and only then, the marginals fix the joint model: multiply them.')),
    later(2, given('m5-indep', 'The table of the figure.<div class="nsep"></div>What is $P_X(0)\\,P_Y(1)$?',
      ['$0.28$','$0.7$','$1.1$'], 0, '$0.4\\times0.7$, the cell $(0,1)$ itself.')) ]),

slide('m5-ex-indep-pmf', 'Worked example: are the picks independent? (1/2)', EW,
  'Test independence of a discrete pair, and see what proves and what disproves it.',
  'worked example independence joint pmf one cell disproves picks',
  FIG(figPicksDep, 'The two picks with their margins. The red cell $(2,0)$ is empty, though its row and column are not.'),
  [ given('m5-ex-indep-pmf', 'The two picks, with $P_X$ and $P_Y$ in the margins.<div class="nsep"></div>Are $X$ and $Y$ independent?',
      ['independent','dependent'], 1, 'Two successes cannot give none before the first failure.', 'Predict first.'),
    later(1, eqn('Step 1 · The marginals', 'P_X(0,1,2)=(0.04,\\;0.32,\\;0.64),\\qquad P_Y(0,1,2)=(0.2,\\;0.16,\\;0.64)',
      'Row and column sums of the joint PMF.')),
    later(2, eqn('Step 2 · Test the cell $(2,0)$', 'P_{X,Y}(2,0)=0\\ne P_X(2)\\,P_Y(0)=0.64\\times0.2=0.128',
      'Choose a cell that is empty while its row and column are not.')) ]),

slide('m5-ex-indep-pmf-b', 'Worked example: are the picks independent? (2/2)', EW,
  'Conclude from the failed cell and read the dependence from a conditional probability.',
  'worked example independence conclusion conditional dependence',
  FIG(figPicksDep, 'The red cell $(2,0)$ is empty, though its row and column are not.'),
  [ eqn('Step 3 · Conclusion', '\\text{one cell fails}\\ \\Rightarrow\\ X,\\,Y\\text{ dependent}',
      'Independence needs the product rule at every cell. One failure is enough to disprove it.'),
    later(1, eqn('Step 4 · The cell $(2,2)$', 'P_{X,Y}(2,2)=0.64\\ne P_X(2)\\,P_Y(2)=0.64\\times0.64=0.4096',
      'Other cells fail too. To prove independence, every cell must match.')),
    later(2, note('ok', 'Check', 'Given $X=2$, $Y=2$ for sure. Without that knowledge $P_Y(2)=0.64$. Knowing $X$ changes $Y$, so the two are dependent.')),
    later(3, note('err', 'Common error', 'Checking one cell that matches and concluding independence. One match proves nothing.')) ], {steps:3}),

slide('m5-ex-indep-pdf', 'Worked example: an independent density (1/2)', EW,
  'Test independence of a continuous pair from its marginals.',
  'worked example independence joint pdf product marginals rectangle',
  FIG(figIndepPdf, 'The marginals of $f_{X,Y}=\\tfrac32x^{2}$ on $[0,1]\\times[0,2]$: left $f_X=3x^{2}$, right $f_Y=\\tfrac12$.'),
  [ given('m5-ex-indep-pdf', '$f_{X,Y}=\\tfrac32x^{2}$ for $0\\le x\\le1$, $0\\le y\\le2$, and $0$ otherwise.<div class="nsep"></div>Are $X$ and $Y$ independent?',
      ['$1/2$','$1$','$3y^{2}/2$'], 0, '$\\int_0^1\\tfrac32x^{2}\\,dx=\\tfrac12$.', 'Predict $f_Y(y)$ on $[0,2]$.'),
    later(1, eqn('Step 1 · $f_X$', 'f_X(x)=\\int_0^2\\tfrac32x^{2}\\,dy=\\tfrac32x^{2}\\cdot2=3x^{2},\\qquad0\\le x\\le1',
      'Integrate out $y$ over $[0,2]$.')),
    later(2, eqn('Step 2 · $f_Y$', 'f_Y(y)=\\int_0^1\\tfrac32x^{2}\\,dx=\\tfrac32\\left[\\tfrac{x^{3}}3\\right]_0^1=\\tfrac12,\\qquad0\\le y\\le2',
      'Integrate out $x$ over $[0,1]$.')) ]),

slide('m5-ex-indep-pdf-b', 'Worked example: an independent density (2/2)', EW,
  'Compare the product of the marginals with the joint density at every point of the plane.',
  'worked example independence product of marginals every point',
  FIG(figIndepPdf, 'Left $f_X=3x^{2}$, right $f_Y=\\tfrac12$. Their product is the joint density.'),
  [ eqn('Step 3 · On the rectangle', 'f_X(x)\\,f_Y(y)=3x^{2}\\cdot\\tfrac12=\\tfrac32x^{2}=f_{X,Y}(x,y)',
      'For $0\\le x\\le1$ and $0\\le y\\le2$.'),
    later(1, eqn('Step 4 · Outside the rectangle', '(x,y)\\notin[0,1]\\times[0,2]:\\quad f_X(x)\\,f_Y(y)=0=f_{X,Y}(x,y)',
      'Outside the rectangle one of the two factors is $0$.')),
    later(2, note('ok', 'Check', 'The product rule holds at every $(x,y)$, so $X$ and $Y$ are independent. Also $\\int_0^13x^{2}dx=1$ and $\\int_0^2\\tfrac12dy=1$.')),
    later(3, note('err', 'Common error', 'Checking the formulas on the rectangle only. The product rule must hold at every $(x,y)$.')) ], {steps:3}),

slide('m5-support', 'Independence and the shape of the support', E56,
  'See that a density on a triangle is dependent even when its formula factorises.',
  'independence support rectangle triangle product formula dependent',
  FIG(figSupport, 'The slot model. At the red point both marginals are positive, so $f_Xf_Y>0$, yet $f_{X,Y}=0$.'),
  [ eq('Product of the marginals', 'f_X(x)\\,f_Y(y)=\\tfrac x2\\cdot\\tfrac{2-y}2=\\tfrac{x(2-y)}4\\quad\\text{on }[0,2]^{2}'),
    note('def', 'One point', 'At $(0.5,1.5)$ the product is $\\tfrac1{16}$, and $f_{X,Y}=0$. So $X$ and $Y$ are dependent.'),
    later(1, note('err', 'Common error', 'Calling a density independent because its formula factorises. The support must also pair every possible $x$ with every possible $y$. Here that means a rectangle with sides parallel to the axes.')),
    later(2, given('m5-support', '$f_{X,Y}=8xy$ on $0\\le y\\le x\\le1$.<div class="nsep"></div>$X$ and $Y$ are',
      ['independent','dependent'], 1, 'The support is a triangle: $y\\le x$ ties the two.')) ]),

slide('m5-ex-lifetimes', 'Worked example: two independent lifetimes (1/2)', EW,
  'Build a joint density from two independent exponential lifetimes and compare them.',
  'worked example independent exponential lifetimes joint density minimum which fails first',
  FIG(figLife, 'Two lifetimes in years. Step through the events $X>Y$ and $\\min(X,Y)>2$.',
    {frames:{labels:['$X>Y$','$\\min(X,Y)>2$']}}),
  [ given('m5-ex-lifetimes', 'Two lifetimes $X$ and $Y$ are independent exponentials with means $2$ and $4$ years.<div class="nsep"></div>Find $f_{X,Y}$, $P(X>Y)$ and $P(\\min(X,Y)>2)$.',
      ['$1/3$','$1/2$','$2/3$'], 0, 'The first part has the shorter mean life.', 'Predict $P(X>Y)$.'),
    later(1, eqn('Step 1 · The joint density', 'f_{X,Y}(x,y)=\\tfrac12e^{-x/2}\\cdot\\tfrac14e^{-y/4}=\\tfrac18e^{-x/2-y/4},\\qquad x,y\\ge0',
      'The rate is $1/\\text{mean}$. Independence lets us multiply the marginals.')),
    later(2, eqn('Step 2 · Set up $X>Y$', '\\begin{aligned}P(X>Y)&=\\int_0^\\infty\\tfrac12e^{-x/2}\\int_{y=0}^{x}\\tfrac14e^{-y/4}\\,dy\\,dx\\\\&=\\int_0^\\infty\\tfrac12e^{-x/2}\\big(1-e^{-x/4}\\big)\\,dx\\end{aligned}',
      'For fixed $x$, $y$ runs from $0$ to $x$. The inner integral is the CDF of $Y$ at $x$.')) ]),

slide('m5-ex-lifetimes-b', 'Worked example: two independent lifetimes (2/2)', EW,
  'Finish the integral for X > Y and find the probability that both parts last two years.',
  'worked example exponential integral minimum independence tail',
  FIG(figLife, 'Step through the events $X>Y$ and $\\min(X,Y)>2$.', {frames:{labels:['$X>Y$','$\\min(X,Y)>2$']}}),
  [ eqn('Step 3 · The outer integral', '\\int_0^\\infty\\tfrac12\\big(e^{-x/2}-e^{-3x/4}\\big)\\,dx=\\tfrac12\\left(2-\\tfrac43\\right)=\\tfrac13',
      'Use $\\int_0^\\infty e^{-ax}dx=1/a$ for $a>0$.'),
    later(1, eqn('Step 4 · Both last past $2$ years', '\\begin{aligned}P(\\min(X,Y)>2)&=P(X>2)\\,P(Y>2)\\\\&=e^{-1}e^{-1/2}=e^{-3/2}\\approx0.2231\\end{aligned}',
      '$\\min(X,Y)>2$ means both exceed $2$. Then use independence and the exponential tail.')),
    later(2, note('ok', 'Check', 'The first part has the shorter mean life, so $P(X>Y)=\\tfrac13<\\tfrac12$, as predicted.')),
    later(3, note('err', 'Common error', 'Using the means as rates. The rate is $1/\\text{mean}$: $\\tfrac12$ and $\\tfrac14$.')) ], {steps:3}),

realGallery({ id:'m5-real-indep', nav:'Independence around us', title:'Independence around us', eyebrow:E56,
  objective:'Tell independent from dependent pairs in everyday sample clouds.',
  keywords:'examples independent dependent noise rectangle disc start end times',
  figs:g56,
  notes:[
    {t:'note', kind:'def', head:'Samples', html:'Each dot is one outcome of the pair. In an independent pair, the spread of $Y$ looks the same at every $x$.'},
    {t:'note', kind:'warn', head:'Shape of the cloud', html:'A disc or a triangle limits $Y$ by $X$, so these pairs are dependent.'}
  ]}),

labScene('m5-lab-indep', 'Independent or not', E56,
  'Compare a joint density with the product of its marginals at a point and over the whole support.',
  'laboratory independence joint density product marginals triangle square',
  'Choose a density and move the point. Compare $f_{X,Y}$ with $f_Xf_Y$, and read the verdict for the whole model.', 'ID'),

codeScene('m5-code-indep', 'Independence', E56,
  'Test the product rule on a grid and compute a probability for two independent lifetimes.',
  'code matlab python program independence grid product support lifetimes'),

/* ---------------------------------------------------------------- 5.7 ---- */
slide('m5-eg', 'Expected value of a function of two', E57,
  'Compute E[g(X,Y)] as a double sum or a double integral.',
  'expected value function two random variables double sum integral',
  FIG(figG, 'The two picks with the values of $g(X,Y)=X+Y$ at each point and their probabilities.'),
  [ eq('Expected value of $g(X,Y)$', '\\begin{aligned}E[g(X,Y)]&=\\sum_{x}\\sum_{y}g(x,y)\\,P_{X,Y}(x,y)\\\\E[g(X,Y)]&=\\int_{-\\infty}^{\\infty}\\int_{-\\infty}^{\\infty}g(x,y)\\,f_{X,Y}(x,y)\\,dx\\,dy\\end{aligned}'),
    note('def', 'No new model needed', 'Weight each value $g(x,y)$ by the joint PMF or PDF. The model of $g(X,Y)$ itself is not needed. The sum or integral is taken to be finite.'),
    later(1, eq('$g=x+y$ for the picks', 'E[X+Y]=0(0.04)+1(0.16)+2(0.16)+4(0.64)=3.04')),
    later(2, given('m5-eg', 'The two picks.<div class="nsep"></div>What is $E[XY]$?',
      ['$2.72$','$3.04$','$2.304$'], 0, '$XY$ is $0,0,1,4$ at the four points: $1(0.16)+4(0.64)$.')) ]),

slide('m5-linear', 'Linearity of the expected value', E57,
  'Apply linearity to sums of functions of two variables.',
  'linearity expected value sum of functions E X plus Y dependent',
  FIG(figLinTable, 'The two picks. Their margins give $E[X]=1.6$ and $E[Y]=1.44$.'),
  [ eq('Linearity', 'E\\left[\\sum_{i=1}^{n}a_ig_i(X,Y)\\right]=\\sum_{i=1}^{n}a_i\\,E[g_i(X,Y)]'),
    eq('A sum', 'E[X+Y]=E[X]+E[Y]\\quad\\text{for any pair with finite means}'),
    later(1, note('def', 'No condition', 'The picks are dependent, and still $E[X]+E[Y]=1.6+1.44=3.04=E[X+Y]$.')),
    later(2, given('m5-linear', 'The two picks.<div class="nsep"></div>What is $E[3X-Y]$?',
      ['$3.36$','$6.24$','$0.16$'], 0, '$3(1.6)-1.44$.')) ]),

slide('m5-linear-b', 'Linearity of the expected value (derivation)', E57,
  'Derive E[X+Y] = E[X] + E[Y] from the double integral and the marginal densities.',
  'derivation linearity expected value double integral marginal no independence',
  FIG(figLinTable, 'The two picks. Their margins give $E[X]=1.6$ and $E[Y]=1.44$, and $E[X+Y]=3.04$.'),
  [ eqn('Step 1 · Write the definition', 'E[X+Y]=\\int_{-\\infty}^{\\infty}\\int_{-\\infty}^{\\infty}(x+y)\\,f_{X,Y}(x,y)\\,dy\\,dx',
      'Use $E[g(X,Y)]$ with $g(x,y)=x+y$. All integrals are taken to be finite.'),
    later(1, eqn('Step 2 · Split the integrand', 'E[X+Y]=\\iint x\\,f_{X,Y}(x,y)\\,dy\\,dx+\\iint y\\,f_{X,Y}(x,y)\\,dy\\,dx',
      'An integral of a sum is the sum of the integrals.')),
    later(2, eqn('Step 3 · Integrate out the other variable', '\\begin{aligned}\\iint x\\,f_{X,Y}\\,dy\\,dx&=\\int x\\left(\\int f_{X,Y}(x,y)\\,dy\\right)dx=\\int x\\,f_X(x)\\,dx=E[X]\\\\\\iint y\\,f_{X,Y}\\,dy\\,dx&=\\int y\\left(\\int f_{X,Y}(x,y)\\,dx\\right)dy=\\int y\\,f_Y(y)\\,dy=E[Y]\\end{aligned}',
      'Each inner integral is a marginal. In the second line, integrate over $x$ first. Finite means allow the change of order.')),
    later(3, eqn('Step 4 · The result', 'E[X+Y]=E[X]+E[Y]',
      'No step used independence. For the picks: $1.6+1.44=3.04$.')) ], {steps:3}),

slide('m5-var-sum', 'Variance of a sum', E57,
  'Derive the variance of X+Y, with the cross term, and apply it to a dependent pair.',
  'variance of a sum cross term dependent picks',
  FIG(figStack, 'For the picks, the two variances give only $0.9664$. The cross term brings the total to $1.7984$.'),
  [ eq('Variance of a sum', '\\begin{aligned}\\operatorname{Var}[X+Y]&=\\operatorname{Var}[X]+\\operatorname{Var}[Y]\\\\&\\quad+2E[(X-\\mu_X)(Y-\\mu_Y)]\\end{aligned}'),
    eq('Derivation', '\\begin{aligned}\\operatorname{Var}[X+Y]&=E\\left[\\left((X-\\mu_X)+(Y-\\mu_Y)\\right)^{2}\\right]\\\\&=E[(X-\\mu_X)^{2}]+E[(Y-\\mu_Y)^{2}]\\\\&\\quad+2E[(X-\\mu_X)(Y-\\mu_Y)]\\end{aligned}'),
    later(1, note('err', 'Common error', 'Adding the variances alone. For the picks that gives $0.32+0.6464=0.9664$ instead of $1.7984$.')),
    later(2, given('m5-var-sum', 'The last term, the <b>cross term</b>, is negative for a pair. Section 5.8 names it.<div class="nsep"></div>Then $\\operatorname{Var}[X+Y]$ is',
      ['smaller than the sum of variances','larger than that sum','equal to it'], 0, 'A negative term is added.')) ]),

slide('m5-ex-trip', 'Worked example: delivery time (1/2)', EW,
  'Compute the expected value of a ratio of two independent discrete variables.',
  'worked example expected value function independent delivery distance speed time',
  FIG(figTrip, 'The distance $D$ of a delivery and the speed $V$ on the way, chosen independently of each other.'),
  [ given('m5-ex-trip', '$D\\in\\{3,6,12\\}$ km with $0.5,0.3,0.2$. $V\\in\\{30,60\\}$ km/h with $0.25,0.75$. $D$ and $V$ are independent, and $T=60D/V$ min.<div class="nsep"></div>Find $E[T]$ and compare it with $60E[D]/E[V]$.',
      ['equal','$E[T]$ larger','$E[T]$ smaller'], 1, '$1/V$ weighs the slow speed more heavily.', 'Predict the comparison.'),
    later(1, eqn('Step 1 · The double sum factors', '\\begin{aligned}E[T]&=\\sum_d\\sum_v\\tfrac{60d}{v}P_D(d)P_V(v)\\\\&=60\\left(\\sum_d dP_D(d)\\right)\\left(\\sum_v\\tfrac{P_V(v)}{v}\\right)\\end{aligned}',
      'By independence the joint PMF is $P_D(d)P_V(v)$. The double sum then splits into two single sums.')),
    later(2, eqn('Step 2 · The two sums', '\\begin{aligned}E[D]&=3(0.5)+6(0.3)+12(0.2)=5.7\\\\E[1/V]&=\\tfrac{0.25}{30}+\\tfrac{0.75}{60}=\\tfrac1{120}+\\tfrac1{80}=\\tfrac1{48}\\end{aligned}',
      'Each sum is a single expected value.')) ]),

slide('m5-ex-trip-b', 'Worked example: delivery time (2/2)', EW,
  'Finish the mean delivery time and compare it with the value from the means.',
  'worked example expected value ratio compare g of means',
  FIG(figTrip, 'The distance $D$ and the speed $V$, chosen independently of each other.'),
  [ eqn('Step 3 · The mean time', 'E[T]=60\\times5.7\\times\\tfrac1{48}=\\tfrac{342}{48}=7.125\\ \\text{min}',
      'The factor $60$ turns hours into minutes.'),
    later(1, eqn('Step 4 · The value from the means', 'E[V]=30(0.25)+60(0.75)=52.5,\\qquad\\tfrac{60\\,E[D]}{E[V]}=\\tfrac{342}{52.5}\\approx6.514\\ \\text{min}',
      '$E[V]$ uses the PMF of $V$.')),
    later(2, note('ok', 'Check', '$7.125>6.514$, as predicted. The sums give $E[1/V]=\\tfrac1{48}>1/E[V]=\\tfrac1{52.5}$. So the mean time exceeds the value from the means.')),
    later(3, note('err', 'Common error', 'Taking $E[g(X,Y)]$ as $g(E[X],E[Y])$. The two differ in general.')) ], {steps:3}),

slide('m5-ex-eg-pdf', 'Worked example: means and a product (1/2)', EW,
  'Compute E[X], E[Y] and E[XY] from a joint PDF.',
  'worked example expected value joint pdf double integral product',
  FIG(figMean, 'The support of $f_{X,Y}=\\tfrac{x+2y}4$ and the point $(E[X],E[Y])$.'),
  [ given('m5-ex-eg-pdf', '$f_{X,Y}=\\tfrac{x+2y}4$ for $0\\le x\\le2$, $0\\le y\\le1$.<div class="nsep"></div>Find $E[X]$, $E[Y]$ and $E[XY]$.',
      ['$1$','$7/6$','$4/3$'], 1, 'The density grows with $x$, so the mean lies right of $1$.', 'Predict $E[X]$.'),
    later(1, eqn('Step 1 · $E[X]$', '\\begin{aligned}E[X]&=\\int_0^2\\int_0^1x\\tfrac{x+2y}4\\,dy\\,dx=\\int_0^2\\tfrac x4\\big[xy+y^{2}\\big]_0^1dx\\\\&=\\int_0^2\\tfrac{x^{2}+x}4\\,dx=\\tfrac14\\left(\\tfrac83+2\\right)=\\tfrac76\\end{aligned}',
      'Integrate over $y$ first, with $x$ held fixed.')),
    later(2, eqn('Step 2 · $E[Y]$', '\\begin{aligned}E[Y]&=\\int_0^2\\tfrac14\\left[\\tfrac{xy^{2}}2+\\tfrac{2y^{3}}3\\right]_0^1dx=\\int_0^2\\tfrac{x/2+2/3}4\\,dx\\\\&=\\tfrac14\\left(1+\\tfrac43\\right)=\\tfrac7{12}\\end{aligned}',
      'The same order: $y$ first, for the integrand $y\\,\\tfrac{x+2y}4$.')) ]),

slide('m5-ex-eg-pdf-b', 'Worked example: means and a product (2/2)', EW,
  'Compute E[XY] from the joint density and compare it with the product of the means.',
  'worked example expected value product compare means',
  FIG(figMean, 'The support and the point $(E[X],E[Y])=(\\tfrac76,\\tfrac7{12})$.'),
  [ eqn('Step 3 · $E[XY]$', '\\begin{aligned}E[XY]&=\\int_0^2x\\,\\tfrac{x/2+2/3}4\\,dx=\\tfrac14\\left[\\tfrac{x^{3}}6+\\tfrac{x^{2}}3\\right]_0^2\\\\&=\\tfrac14\\left(\\tfrac43+\\tfrac43\\right)=\\tfrac23\\end{aligned}',
      'The inner integral over $y$ is the one of Step 2, times $x$.'),
    later(1, eqn('Step 4 · The product of the means', 'E[X]\\,E[Y]=\\tfrac76\\cdot\\tfrac7{12}=\\tfrac{49}{72}\\approx0.6806\\ne\\tfrac23\\approx0.6667',
      'The joint density does not factor, so the two need not agree.')),
    later(2, note('ok', 'Check', '$\\tfrac76$ lies in $[0,2]$ and $\\tfrac7{12}$ in $[0,1]$, the ranges of $X$ and $Y$.')),
    later(3, note('err', 'Common error', 'Writing $E[XY]=E[X]E[Y]=\\tfrac{49}{72}$. The integral gives $\\tfrac23$.')) ], {steps:3}),

realGallery({ id:'m5-real-eg', nav:'Expected values of pairs around us', title:'Expected values of pairs around us', eyebrow:E57,
  objective:'Recognise expected values of functions of two variables in everyday quantities.',
  keywords:'examples expected value area power travel time squared distance',
  figs:g57,
  notes:[
    {t:'note', kind:'def', head:'One number from two', html:'Area, power, total time and squared distance are each a function $g(X,Y)$.'},
    {t:'note', kind:'warn', head:'Sums are special', html:'$E[X+Y]=E[X]+E[Y]$ always. A product or a ratio needs the joint model.'}
  ]}),

labScene('m5-lab-eg', 'Expected value of a function of two', E57,
  'Change a joint PMF and a function g and compare E[g(X,Y)] with g(E[X],E[Y]).',
  'laboratory expected value function two variables cross term variance of sum',
  'Move $t$ and choose $g$. Watch $E[X+Y]$ stay fixed while the cross term and $\\operatorname{Var}[X+Y]$ change.', 'TW'),

codeScene('m5-code-eg', 'Expected values of two', E57,
  'Compute expected values of functions of two variables and the variance of a sum in a program.',
  'code matlab python program expected value ratio linearity variance of sum'),

/* ---------------------------------------------------------------- 5.8 ---- */
slide('m5-cov', 'Covariance', E58,
  'Define the covariance and read its sign from the quadrants about the means.',
  'covariance definition sign quadrants units',
  FIG(figQuadrants, 'Samples about the means. The product $(x-\\mu_X)(y-\\mu_Y)$ is positive in the quadrants marked $+$ and negative in those marked $-$.', {grow:false}),
  [ eq('Covariance', '\\operatorname{Cov}[X,Y]=E\\big[(X-\\mu_X)(Y-\\mu_Y)\\big]'),
    note('def', 'The sign', 'A positive covariance: $X$ above its mean tends to come with $Y$ above its mean. A negative one: above with below.'),
    later(1, note('warn', 'Units', 'The covariance has the unit of $X$ times the unit of $Y$. Its size alone does not say how strong the tie is.')),
    later(2, given('m5-cov', 'A part has length $X$ in mm and mass $Y$ in g.<div class="nsep"></div>$\\operatorname{Cov}[X,Y]$ has the unit',
      ['mm','g','mm·g'], 2, 'It averages a length times a mass.')) ]),

slide('m5-cov-short', 'Correlation and a shortcut', E58,
  'Derive Cov = r − μXμY, define the correlation r, and write the variance of a sum with the covariance.',
  'correlation r covariance shortcut variance of sum average power',
  FIG(figQuadPicks, 'The two picks with their means $\\mu_X=1.6$ and $\\mu_Y=1.44$ marked by lines.'),
  [ eq('Shortcut', '\\begin{aligned}\\operatorname{Cov}[X,Y]&=E[XY-\\mu_YX-\\mu_XY+\\mu_X\\mu_Y]\\\\&=r_{X,Y}-\\mu_X\\mu_Y,\\qquad r_{X,Y}=E[XY]\\end{aligned}'),
    note('def', 'Correlation', '$r_{X,Y}$ is the <b>correlation</b> of $X$ and $Y$. When $X=Y$, $\\operatorname{Cov}$ is $\\operatorname{Var}[X]$ and $r$ is $E[X^{2}]$, the average power.'),
    later(1, eq('Variance of a sum', '\\operatorname{Var}[X+Y]=\\operatorname{Var}[X]+\\operatorname{Var}[Y]+2\\operatorname{Cov}[X,Y]')),
    later(2, given('m5-cov-short', '$r_{X,Y}=6$, $\\mu_X=2$ and $\\mu_Y=3$.<div class="nsep"></div>$\\operatorname{Cov}[X,Y]$ is',
      ['$0$','$6$','$12$'], 0, '$6-2\\times3=0$.')) ]),

slide('m5-rho', 'The correlation coefficient', E58,
  'Define the correlation coefficient, state its bounds and its behaviour under linear changes.',
  'correlation coefficient rho bounds linear change scale scatter',
  FIG(figRho, 'Samples with $\\rho=-1,-0.8,0,0.8,1$. Step through: the cloud tightens onto a line as $\\lvert\\rho\\rvert$ grows.',
    {grow:false, frames:{labels:['$\\rho=-1$','$\\rho=-0.8$','$\\rho=0$','$\\rho=0.8$','$\\rho=1$']}}),
  [ eq('Correlation coefficient, both variances positive and finite', '\\rho_{X,Y}=\\frac{\\operatorname{Cov}[X,Y]}{\\sqrt{\\operatorname{Var}[X]\\operatorname{Var}[Y]}},\\qquad-1\\le\\rho_{X,Y}\\le1'),
    eq('Linear change, $ac\\ne0$', '\\begin{aligned}\\operatorname{Cov}[aX+b,cY+d]&=ac\\,\\operatorname{Cov}[X,Y]\\\\\\rho_{aX+b,cY+d}&=\\operatorname{sign}(ac)\\,\\rho_{X,Y}\\end{aligned}'),
    later(1, note('warn', 'A line', 'If $Y=aX+b$ with $a\\ne0$, then $\\rho=\\pm1$ with the sign of $a$. If $a=0$, $Y$ is constant and $\\rho$ is undefined. $\\rho$ has no units.')),
    later(2, given('m5-rho', '$\\rho_{X,Y}=0.5$, $U=-2X$ and $V=3Y+1$.<div class="nsep"></div>$\\rho_{U,V}$ is',
      ['$-0.5$','$0.5$','$-3$'], 0, '$ac=-6<0$ flips the sign and keeps the size.')) ]),

slide('m5-rho-b', 'The correlation coefficient (derivation)', E58,
  'Derive the bounds of the correlation coefficient from the variance of a sum and a difference.',
  'derivation correlation coefficient bounds standardise variance nonnegative line',
  FIG(figRho, 'At $\\rho=\\pm1$ the cloud lies on a line. Step through the five clouds.',
    {grow:false, frames:{labels:['$\\rho=-1$','$\\rho=-0.8$','$\\rho=0$','$\\rho=0.8$','$\\rho=1$']}}),
  [ eqn('Step 1 · Standardise', '\\begin{aligned}U&=\\frac{X-\\mu_X}{\\sigma_X},\\quad V=\\frac{Y-\\mu_Y}{\\sigma_Y},\\quad\\operatorname{Var}[U]=\\frac{\\sigma_X^{2}}{\\sigma_X^{2}}=1\\\\\\operatorname{Cov}[U,V]&=\\frac{\\operatorname{Cov}[X,Y]}{\\sigma_X\\sigma_Y}=\\rho_{X,Y}\\end{aligned}',
      'Take $\\sigma_X>0$ and $\\sigma_Y>0$. Use the linear-change rules. In the same way $\\operatorname{Var}[V]=1$.'),
    later(1, eqn('Step 2 · The sum', '0\\le\\operatorname{Var}[U+V]=1+1+2\\rho_{X,Y}\\quad\\Rightarrow\\quad\\rho_{X,Y}\\ge-1',
      'A variance is never negative. Use the variance-of-a-sum rule.')),
    later(2, eqn('Step 3 · The difference', '0\\le\\operatorname{Var}[U-V]=1+1-2\\rho_{X,Y}\\quad\\Rightarrow\\quad\\rho_{X,Y}\\le1',
      'The same rule with $-V$, since $\\operatorname{Cov}[U,-V]=-\\rho_{X,Y}$.')),
    later(3, eqn('Step 4 · The ends', '\\rho_{X,Y}=\\pm1\\iff\\operatorname{Var}[U\\mp V]=0\\iff Y=\\mu_Y\\pm\\frac{\\sigma_Y}{\\sigma_X}(X-\\mu_X)',
      'Zero variance makes $U\\mp V$ equal its mean $0$, with probability $1$. So $V=\\pm U$: $Y$ lies on a line in $X$.')) ], {steps:3}),

slide('m5-ex-rho', 'Worked example: two correlation coefficients (1/2)', EW,
  'Compute r, the covariance and the correlation coefficient of a discrete and a continuous pair.',
  'worked example correlation coefficient picks slot model covariance',
  FIG(figRhoEx, 'Step through: the two picks, then the slot model $f_{X,Y}=\\tfrac12$ on $0\\le y\\le x\\le2$, each with its means.',
    {frames:{labels:['the picks','the slot model']}}),
  [ given('m5-ex-rho', 'The two picks and the slot model.<div class="nsep"></div>Find $r_{X,Y}$, $\\operatorname{Cov}[X,Y]$ and $\\rho_{X,Y}$ for each.',
      ['positive','negative','zero'], 0, 'A large $X$ allows, and favours, a large $Y$.', 'Predict the sign of $\\rho$ in the slot model.'),
    later(1, eqn('Step 1 · The picks: $r$ and the covariance', '\\begin{aligned}r_{X,Y}&=1(0.16)+4(0.64)=2.72\\\\\\operatorname{Cov}[X,Y]&=2.72-(1.6)(1.44)=0.416\\end{aligned}',
      '$xy$ is $0,0,1,4$ at $(0,0),(1,0),(1,1),(2,2)$.')),
    later(2, eqn('Step 2 · The picks: variances and $\\rho$', '\\begin{aligned}\\operatorname{Var}[X]&=2.88-1.6^{2}=0.32,\\quad\\operatorname{Var}[Y]=2.72-1.44^{2}=0.6464\\\\\\rho_{X,Y}&=\\tfrac{0.416}{\\sqrt{0.32\\times0.6464}}\\approx0.9147\\end{aligned}',
      '$E[X^{2}]=0.32+4(0.64)$ and $E[Y^{2}]=0.16+4(0.64)$.')) ]),

slide('m5-ex-rho-b', 'Worked example: two correlation coefficients (2/2)', EW,
  'Compute r, the covariance and the correlation coefficient of the slot model by integrals.',
  'worked example correlation coefficient slot model double integral marginals',
  FIG(figRhoEx, 'The slot model $f_{X,Y}=\\tfrac12$ on $0\\le y\\le x\\le2$, with its means.', {frames:{labels:['the picks','the slot model']}}),
  [ eqn('Step 3 · The slot model: means and $r$', '\\begin{aligned}E[X]&=\\int_0^2\\tfrac{x^{2}}2\\,dx=\\left[\\tfrac{x^{3}}6\\right]_0^2=\\tfrac43,\\qquad E[Y]=\\int_0^2\\tfrac{2y-y^{2}}2\\,dy=\\left[\\tfrac{y^{2}}2-\\tfrac{y^{3}}6\\right]_0^2=\\tfrac23\\\\r_{X,Y}&=\\int_0^2\\int_0^x\\tfrac{xy}2\\,dy\\,dx=\\int_0^2\\tfrac{x^{3}}4\\,dx=\\left[\\tfrac{x^{4}}{16}\\right]_0^2=1\\end{aligned}',
      'Use the marginals $x/2$ and $(2-y)/2$. In $r$, the inner integral is $x\\cdot x^{2}/4$.'),
    later(1, eqn('Step 4 · The slot model: covariance and $\\rho$', '\\begin{aligned}E[X^{2}]&=\\left[\\tfrac{x^{4}}8\\right]_0^2=2,\\quad E[Y^{2}]=\\left[\\tfrac{y^{3}}3-\\tfrac{y^{4}}8\\right]_0^2=\\tfrac23\\\\\\operatorname{Var}[X]&=2-\\tfrac{16}9=\\tfrac29,\\quad\\operatorname{Var}[Y]=\\tfrac23-\\tfrac49=\\tfrac29\\\\\\operatorname{Cov}&=1-\\tfrac43\\cdot\\tfrac23=\\tfrac19,\\quad\\rho_{X,Y}=\\tfrac{1/9}{\\sqrt{(2/9)(2/9)}}=\\tfrac12\\end{aligned}',
      'Integrate $x^{2}\\cdot x/2$ and $y^{2}(2-y)/2$ for the second moments. Then use the shortcuts.')),
    later(2, note('ok', 'Check', 'Both coefficients lie in $[-1,1]$, and both are positive, as predicted.')),
    later(3, note('err', 'Common error', 'Using $r$ as the covariance. In the slot model $r=1$ but $\\operatorname{Cov}=\\tfrac19$.')) ], {steps:3}),

slide('m5-indep-uncorr', 'Independent implies uncorrelated', E58,
  'Prove that independent variables have zero covariance and additive variances.',
  'independent uncorrelated proof product expectation variance adds orthogonal',
  FIG(figIndepCloud, 'Samples of an independent pair with the two means marked. The cloud leans neither way.', {grow:false}),
  [ eq('Independent $X$, $Y$', '\\begin{aligned}E[g(X)h(Y)]&=\\iint g(x)h(y)f_X(x)f_Y(y)\\,dx\\,dy\\\\&=E[g(X)]\\,E[h(Y)]\\end{aligned}'),
    eq('So', 'r_{X,Y}=\\mu_X\\mu_Y,\\quad\\operatorname{Cov}[X,Y]=0,\\quad\\operatorname{Var}[X+Y]=\\operatorname{Var}[X]+\\operatorname{Var}[Y]'),
    later(1, note('def', 'Two words', '<b>Uncorrelated</b>: $\\operatorname{Cov}[X,Y]=0$. <b>Orthogonal</b>: $r_{X,Y}=0$. Independent is not orthogonal unless a mean is $0$.')),
    later(2, given('m5-indep-uncorr', '$X$, $Y$ independent with means $2$ and $3$.<div class="nsep"></div>$r_{X,Y}$ is',
      ['$0$','$5$','$6$'], 2, '$r=\\mu_X\\mu_Y=6$, while the covariance is $0$.')) ]),

slide('m5-uncorr', 'Uncorrelated does not imply independent', E58,
  'Give pairs that are uncorrelated but dependent, and orthogonal but correlated.',
  'uncorrelated not independent orthogonal counterexample sine cosine',
  FIG(figUncorr, 'Step through three pairs: four points, two points, and the cosine and sine of a random phase.',
    {grow:false, frames:{labels:['four points','two points','cosine and sine']}}),
  [ note('def', 'Four points, $\\tfrac14$ each', '$r_{X,Y}=0$ and $\\operatorname{Cov}=0$. Yet $P_{X,Y}(1,0)=\\tfrac14$ and $P_X(1)P_Y(0)=\\tfrac14\\cdot\\tfrac12=\\tfrac18$: dependent.'),
    later(1, note('warn', 'Two points, $\\tfrac12$ each', '$(1,0)$ and $(0,1)$: $r=0$, so orthogonal. But $\\operatorname{Cov}=0-\\tfrac14=-\\tfrac14$ and $\\rho=-1$.')),
    later(2, note('err', 'A random phase', '$\\Theta$ uniform $(0,1)$, $X=\\cos2\\pi\\Theta$, $Y=\\sin2\\pi\\Theta$. Then $r=0$ and $\\operatorname{Cov}=0$, but $X^{2}+Y^{2}=1$ ties them. This $r$ averages over outcomes, not over time.'),
      given('m5-uncorr', 'The four points of the first frame.<div class="nsep"></div>Knowing $X=1$, $Y$ is',
        ['$0$ for sure','still any of $-1,0,1$','never $0$'], 0, 'The only point with $x=1$ has $y=0$.')) ]),

slide('m5-ex-signal', 'Worked example: a signal in noise (1/2)', EW,
  'Compute the covariance and correlation coefficient of a signal and its noisy observation.',
  'worked example signal plus noise correlation coefficient signal to noise ratio',
  FIG(figSignal, 'Samples of the signal $X$ and the observation $Y=X+Z$, with $\\sigma_X=3$ V and $\\sigma_Z=4$ V.', {grow:false}),
  [ given('m5-ex-signal', '$Y=X+Z$: a signal $X$ and noise $Z$, independent, both of mean $0$, with $\\sigma_X=3$ V and $\\sigma_Z=4$ V.<div class="nsep"></div>Find $\\operatorname{Cov}[X,Y]$, $\\rho_{X,Y}$ and $\\Gamma=E[X^{2}]/E[Z^{2}]$.',
      ['$7$','$5$','$25$'], 1, 'Variances add: $\\sqrt{9+16}=5$.', 'Predict $\\sigma_Y$ in volts.'),
    later(1, eqn('Step 1 · The covariance', '\\operatorname{Cov}[X,Y]=E[X(X+Z)]=E[X^{2}]+E[X]\\,E[Z]=9+0=9',
      'Both means are $0$, so $\\operatorname{Cov}=E[XY]$. Independence gives $E[XZ]=E[X]E[Z]$.')),
    later(2, eqn('Step 2 · The variance of $Y$', '\\operatorname{Var}[Y]=\\operatorname{Var}[X]+\\operatorname{Var}[Z]+2\\operatorname{Cov}[X,Z]=9+16+0=25,\\qquad\\sigma_Y=5',
      '$X$ and $Z$ are independent, so their covariance is $0$.')) ]),

slide('m5-ex-signal-b', 'Worked example: a signal in noise (2/2)', EW,
  'Find the correlation coefficient and the signal-to-noise ratio of the observation.',
  'worked example correlation coefficient signal to noise ratio',
  FIG(figSignal, 'Samples of $X$ and $Y=X+Z$. The cloud leans upward with $\\rho=0.6$.', {grow:false}),
  [ eqn('Step 3 · The coefficient', '\\rho_{X,Y}=\\frac{\\operatorname{Cov}[X,Y]}{\\sigma_X\\sigma_Y}=\\frac{9}{3\\times5}=0.6',
      'Divide by both standard deviations.'),
    later(1, eqn('Step 4 · The signal-to-noise ratio', '\\begin{aligned}\\rho^{2}&=\\frac{\\sigma_X^{2}}{\\sigma_X^{2}+\\sigma_Z^{2}}=\\frac9{25},\\qquad1-\\rho^{2}=\\frac{\\sigma_Z^{2}}{\\sigma_X^{2}+\\sigma_Z^{2}}=\\frac{16}{25}\\\\\\Gamma&=\\frac{\\sigma_X^{2}}{\\sigma_Z^{2}}=\\frac{\\rho^{2}}{1-\\rho^{2}}=\\frac{9/25}{16/25}=\\frac9{16}\\end{aligned}',
      'With zero means, $E[X^{2}]=\\sigma_X^{2}$ and $E[Z^{2}]=\\sigma_Z^{2}$.')),
    later(2, note('ok', 'Check', '$\\rho^{2}=0.36$ and $\\Gamma=0.5625$. A larger noise $\\sigma_Z$ lowers both.')),
    later(3, note('err', 'Common error', 'Adding standard deviations, $\\sigma_Y=7$. Variances add, not standard deviations.')) ], {steps:3}),

realGallery({ id:'m5-real-cov', nav:'Correlation around us', title:'Correlation around us', eyebrow:E58,
  objective:'Match the correlation coefficient of everyday pairs with the shape of their samples.',
  keywords:'examples correlation units battery signal noise sine cosine',
  figs:g58,
  notes:[
    {t:'note', kind:'def', head:'A straight line', html:'$\\rho=\\pm1$ puts every sample on one line. The sign is the sign of the slope.'},
    {t:'note', kind:'warn', head:'Zero is not independence', html:'$\\rho$ measures a straight-line tie only. The circle has $\\rho=0$ and a strong tie.'}
  ]}),

labScene('m5-lab-cov', 'Correlation and scatter', E58,
  'Change the correlation, the scale and the noise, and watch the cloud and the coefficient.',
  'laboratory correlation coefficient scatter linear change signal noise parabola',
  'Choose a mode and move its sliders. Compare the exact $\\rho$ with the value from the samples.', 'CR'),

codeScene('m5-code-cov', 'Covariance and correlation', E58,
  'Compute covariance and correlation from a table and from simulated samples in a program.',
  'code matlab python program covariance correlation signal noise sine cosine'),

/* ---------------------------------------------------------------- 5.9 ---- */
{ id:'m5-chain', module:'M5', nav:'From a joint model to correlation', title:'From a joint model to correlation',
  objective:'Follow one problem through the module: joint model, marginals, independence, expected values, correlation.',
  keywords:'summary chain method joint marginal independence expected value covariance',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 5 · Summary'},
  {t:'title', text:'From a joint model to correlation'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figChain,
      caption:'The tools of the module, in the order a problem uses them. Each box names its sections.'}
  ], right:[
    {t:'note', kind:'def', head:'Method', html:'<ol class="steps"><li>Draw the support and write the joint model, with its constant from total probability $1$.</li><li>Sum or integrate for events and for marginals.</li><li>Test the product rule and the shape of the support.</li><li>Find means, $E[XY]$, then $\\operatorname{Cov}$ and $\\rho$.</li></ol>'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'warn', head:'Check', html:'The model is not negative and totals $1$. Each marginal totals $1$. $\\lvert\\rho\\rvert\\le1$.'}]},
    {t:'reveal', at:2, items:[
      given('m5-chain', '$f_{X,Y}=1$ on the unit square.<div class="nsep"></div>$\\operatorname{Cov}[X,Y]$ is',
        ['$0$','$1/4$','$1/12$'], 0, 'The pair is independent, so the covariance is $0$.')]}
  ]}
]},

{ id:'m5-formulas', module:'M5', nav:'Discrete and continuous side by side', title:'Discrete and continuous side by side',
  objective:'Collect the discrete and continuous forms of the module results.',
  keywords:'summary table formulas joint marginal independence expected value',
  budget:'a reference table of the results of sections 5.1 to 5.8',
  slide:true, steps:0, blocks:[
  {t:'eyebrow', text:'Module 5 · Summary'},
  {t:'title', text:'Discrete and continuous side by side'},
  {t:'eq', label:'Joint model and what follows from it', tex:'\\begin{array}{lll}&\\text{discrete}&\\text{continuous}\\\\[4pt]\\hline\\\\[-8pt]'
    +'\\text{joint model}&P_{X,Y}(x,y)=P(X=x,Y=y)&F_{X,Y}(x,y)=\\int_{-\\infty}^{x}\\!\\int_{-\\infty}^{y}f_{X,Y}\\,dv\\,du\\\\[8pt]'
    +'\\text{event }A&\\sum_{A}P_{X,Y}(x,y)&\\iint_{A}f_{X,Y}(x,y)\\,dx\\,dy\\\\[8pt]'
    +'\\text{marginal of }X&P_X(x)=\\sum_{y}P_{X,Y}(x,y)&f_X(x)=\\int f_{X,Y}(x,y)\\,dy\\\\[8pt]'
    +'\\text{independent}&P_{X,Y}=P_XP_Y&f_{X,Y}=f_Xf_Y\\\\[8pt]'
    +'E[g(X,Y)]&\\sum_{x}\\sum_{y}g\\,P_{X,Y}&\\iint g\\,f_{X,Y}\\,dx\\,dy\\end{array}'},
  {t:'eq', label:'For both kinds', tex:'\\begin{aligned}&\\operatorname{Cov}[X,Y]=E[XY]-\\mu_X\\mu_Y,\\quad\\rho_{X,Y}=\\operatorname{Cov}[X,Y]/(\\sigma_X\\sigma_Y)\\\\&\\operatorname{Var}[X+Y]=\\operatorname{Var}[X]+\\operatorname{Var}[Y]+2\\operatorname{Cov}[X,Y]\\end{aligned}'},
  {t:'note', kind:'warn', head:'Conditions', html:'$\\rho$ needs both variances positive. The independence rows must hold for all $x$ and $y$.'}
]},

{ id:'m5-quick', module:'M5', nav:'Quick check', title:'Quick check',
  objective:'Check the module ideas with six short predictions.',
  keywords:'quick check predict joint cdf marginal independence expected value covariance',
  budget:'a set of six prediction cards. The questions carry no figure',
  slide:true, steps:0, blocks:[
  {t:'eyebrow', text:'Module 5 · Quick check'},
  {t:'title', text:'Quick check'},
  {t:'grid', cols:3, gap:'22px 20px', style:'flex:1;grid-auto-rows:1fr;padding-bottom:8px', items:[
    [{t:'note', kind:'def', head:'Joint CDF', html:'For any pair, $F_{X,Y}(\\infty,\\infty)$ is',
      ask:{key:'m5-qc0', choices:['$0$','$1$','unknown'], answer:1,
        why:'Both conditions always hold.'}}],
    [{t:'note', kind:'def', head:'A table', html:'With $x$ in rows, the sum of a row of a joint PMF table is',
      ask:{key:'m5-qc1', choices:['$P_X(x)$','$P_Y(y)$','$1$'], answer:0,
        why:'It adds over every $y$ at one $x$.'}}],
    [{t:'note', kind:'def', head:'Marginals', html:'Do the two marginal PMFs fix the joint PMF?',
      ask:{key:'m5-qc2', choices:['always','not in general'], answer:1,
        why:'Different tables can share their margins.'}}],
    [{t:'note', kind:'def', head:'A triangle', html:'$f_{X,Y}=cx$ on $0\\le y\\le x\\le1$. The pair is',
      ask:{key:'m5-qc3', choices:['independent','dependent'], answer:1,
        why:'The support is not a rectangle.'}}],
    [{t:'note', kind:'def', head:'A sum', html:'For a dependent pair, $E[X+Y]$ is',
      ask:{key:'m5-qc4', choices:['$E[X]+E[Y]$','$E[X]E[Y]$','not defined'], answer:0,
        why:'Linearity needs no independence.'}}],
    [{t:'note', kind:'def', head:'Zero covariance', html:'$\\operatorname{Cov}[X,Y]=0$. Are $X$ and $Y$ independent?',
      ask:{key:'m5-qc5', choices:['yes','not necessarily'], answer:1,
        why:'Four points on a diamond give a counterexample.'}}]
  ]}
]},

{ id:'m5-synth', module:'M5', nav:'Summary', title:'Module 5 summary',
  objective:'Collect the results this module contributes to the rest of the course.',
  keywords:'summary joint cdf pmf pdf marginal independence expected value covariance correlation recall',
  dark:true, steps:1, blocks:[
  {t:'eyebrow', text:'Module 5 · Summary'},
  {t:'title', text:'Module 5 summary'},
  {t:'raw', html:()=>RECALL.deck('m5', [
    {q:'What is the joint CDF, and how does it give a rectangle?', a:'$F_{X,Y}(x,y)=P(X\\le x,Y\\le y)$, and a rectangle $(x_1,x_2]\\times(y_1,y_2]$ is $F(x_2,y_2)-F(x_2,y_1)-F(x_1,y_2)+F(x_1,y_1)$.'},
    {q:'What is the joint PMF?', a:'$P_{X,Y}(x,y)=P(X=x,Y=y)$, not negative, summing to $1$. An event is the sum over its points.'},
    {q:'How is a marginal PMF found?', a:'$P_X(x)=\\sum_yP_{X,Y}(x,y)$. The marginals do not fix the joint PMF.'},
    {q:'What is the joint PDF?', a:'A density with $P(A)=\\iint_Af_{X,Y}\\,dx\\,dy$. It is not negative and integrates to $1$.'},
    {q:'How is a marginal PDF found?', a:'$f_X(x)=\\int f_{X,Y}(x,y)\\,dy$ over every piece of the slice at $x$.'},
    {q:'When are $X$ and $Y$ independent?', a:'When $P_{X,Y}=P_XP_Y$ or $f_{X,Y}=f_Xf_Y$ for all $x$ and $y$.'},
    {q:'What are $E[g(X,Y)]$ and $E[X+Y]$?', a:'$E[g]$ is the double sum or integral of $g$ times the joint model, and $E[X+Y]=E[X]+E[Y]$ for any pair.'},
    {q:'What is $\\operatorname{Var}[X+Y]$?', a:'$\\operatorname{Var}[X]+\\operatorname{Var}[Y]+2\\operatorname{Cov}[X,Y]$.'},
    {q:'What are the covariance and the correlation?', a:'$\\operatorname{Cov}[X,Y]=E[(X-\\mu_X)(Y-\\mu_Y)]=r_{X,Y}-\\mu_X\\mu_Y$, with $r_{X,Y}=E[XY]$.'},
    {q:'What do $\\rho$, uncorrelated and orthogonal mean?', a:'$\\rho=\\operatorname{Cov}/(\\sigma_X\\sigma_Y)$ in $[-1,1]$. Uncorrelated means $\\operatorname{Cov}=0$, and orthogonal means $r=0$. Independent implies uncorrelated, not the reverse.'}
  ], {cols:2})}
]},

{ id:'m5-projects', module:'M5', nav:'Projects to try', title:'Projects to try',
  objective:'Offer three optional projects that use the module on simulated experiments.',
  keywords:'projects matlab python simulation joint pmf scatter correlation signal noise',
  dark:true, steps:0, blocks:[
  {t:'eyebrow', text:'Module 5 · Projects'},
  {t:'title', text:'Projects to try'},
  {t:'raw', html:()=>PROJECTS.deck('m5', [
    {title:'A joint PMF from many trials',
     aim:'Simulate two dice many times and estimate the joint PMF of the smaller and the larger face.',
     learn:['The joint PMF as a table of relative frequencies.','Marginals as row and column sums.','Why the two faces are dependent.'],
     steps:['Draw $10^{5}$ pairs of dice with a fixed seed and keep the smaller $X$ and the larger $Y$.',
            'Count each of the $36$ cells and divide by the number of pairs.',
            'Sum rows and columns, and compare $P_{X,Y}$ with $P_XP_Y$ cell by cell.',
            'Compute $E[X+Y]$ and compare it with $7$.'],
     look:'Cells with $x>y$ stay empty although $P_XP_Y$ is positive there. $E[X+Y]$ is close to $7$.'},
    {title:'Area of a random plate',
     aim:'Simulate the two sides of a plate and compare $E[XY]$ with $E[X]E[Y]$, with and without a tie between the sides.',
     learn:['$E[g(X,Y)]$ from samples.','Independence and the product of means.','The covariance as the gap between the two.'],
     steps:['Draw $10^{5}$ sides uniform on $(99,101)$ and $(49,51)$ mm, independently.',
            'Print the mean of the product and the product of the means.',
            'Now set the second side to half the first side plus a small uniform error.',
            'Print both again, and the sample covariance.'],
     look:'For independent sides the two numbers agree. For tied sides they differ by the covariance.'},
    {title:'Measuring a signal in noise',
     aim:'Add noise of several strengths to a signal and measure the correlation coefficient.',
     learn:['The correlation coefficient of $Y=X+Z$.','The signal-to-noise ratio.','How scatter plots show the strength of a tie.'],
     steps:['Draw $10^{5}$ signal values with $\\sigma_X=1$ and noise with $\\sigma_Z=0.5,1,2,4$.',
            'For each $\\sigma_Z$ estimate $\\rho_{X,Y}$ from the samples.',
            'Plot the estimates over $1/\\sqrt{1+\\sigma_Z^{2}}$.',
            'Draw one scatter plot for the weakest and one for the strongest noise.'],
     look:'The estimates lie on the curve. The cloud turns from a thin line into a round blob as the noise grows.'}
  ])}
]}
];

window.SCENES_M5 = SC;
})();
