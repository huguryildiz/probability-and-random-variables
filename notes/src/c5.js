/* Course notes — Chapter 5.

   Chapter 5 carries the teaching slides of Module 5 in their order, one h3 to a
   slide, with the step each slide leaves out written back in. A worked example
   takes an h3 of its own. The laboratories and the code pages have no
   counterpart here. Every figure below is drawn from the same data as the
   slide figure it stands for, with the shared PFIG.region, PFIG.joint,
   PFIG.ptable and PFIG.scatter; a figure played in frames is shown at the
   frames its caption names. Book Sections 5.9 and 5.10 are not taught, so the
   summary takes the number 5.9. */
(function(){
const P = PLOT, C = P.COL;
const TX = (s, o) => P.texName(s, o);
const { tint, widen, pmf, pdf, treeG, region, joint, ptable, scatter } = PFIG;
const SVG = (W, H, g) => `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" role="img" font-family="Inter,-apple-system,sans-serif">${g.join('')}</svg>`;
const f2 = v => (+v).toFixed(2);
/* two panels side by side, each its own plot */
const pair = (a, b) => `<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;align-items:end">${a}${b}</div>`;
/* the frame a figure is drawn at, as an integer and as a number */
const FR = v => v && v.frame!=null ? Math.round(v.frame) : 0;
const FRC = v => v && v.frame!=null ? v.frame : 0;
/* a straight line between two values at the fraction u */
const mix = (a, b, u) => a + (b-a)*u;

/* ---- the page and the shared shapes of the chapter ---------------------- */
/* a slide figure set narrower than the text, so its labels keep a readable size */
const narrow = (s, pct) => `<div style="max-width:${pct}%;margin:0 auto">${s}</div>`;
/* the canvas of a gallery figure, as on the slides */
const GX = o => Object.assign({w:520, h:270}, o);
/* a gallery's four figures as two rows of two, each with its caption */
const gallery = figs => [0,2].map(i=>({t:'figrow', n:2, items:figs.slice(i,i+2).map(([svg,cap])=>({svg, cap}))}));

/* ---- shared models of the chapter ---------------------------------------- */
/* a small joint PMF on five points, used where the rules are stated */
const GEN = [{x:1,y:1,p:0.2},{x:1,y:2,p:0.3},{x:2,y:1,p:0.1},{x:2,y:2,p:0.15},{x:3,y:2,p:0.25}];
/* the two picks of a robot arm, success probability 0.8 */
const PICKS = [{x:0,y:0,p:0.04},{x:1,y:0,p:0.16},{x:1,y:1,p:0.16},{x:2,y:2,p:0.64}];
/* the slot model: 1/2 on 0 <= y <= x <= 2 */
const SLOT = {x:[0,2], lo:0, hi:x=>x};

/* ---- opening figure ------------------------------------------------------ */
/* Delivery distance and speed as six points, the disc area following the
   probability; the slide draws it for a dark page, here it is drawn in ink. */
function figOpen(){
  const W = 640, H = 400, L = 80, R = 600, T = 40, B = 330;
  const sx = x => L + x*(R-L)/15, sy = y => B - y*(B-T)/80, g = [];
  g.push(`<line x1="${L}" y1="${B}" x2="${R}" y2="${B}" stroke="${C.axis}" stroke-width="1.4"/>`);
  g.push(`<line x1="${L}" y1="${B}" x2="${L}" y2="${T-10}" stroke="${C.axis}" stroke-width="1.4"/>`);
  [3,6,12].forEach(x => g.push(TX(String(x), {xMid:sx(x), baseline:B+26, size:15, color:C.muted, figW:W})));
  [30,60].forEach(y => g.push(TX(String(y), {xRight:L-10, baseline:sy(y)+6, size:15, color:C.muted, figW:W})));
  const PD = {3:0.5, 6:0.3, 12:0.2}, PV = {30:0.25, 60:0.75};
  [3,6,12].forEach(d => [30,60].forEach(v => {
    const p = PD[d]*PV[v], r = 5 + 34*Math.sqrt(p);
    g.push(`<circle cx="${f2(sx(d))}" cy="${f2(sy(v))}" r="${f2(r)}" ${tint(C.h, 0.34)} stroke="${C.h}" stroke-width="2"/>`);
    g.push(TX(String(+p.toFixed(3)), {xMid:sx(d), baseline:sy(v)-r-9, size:16, color:C.ink, figW:W}));
  }));
  g.push(TX('d\\ (\\text{km})', {xMid:(L+R)/2, baseline:B+58, size:16, color:C.ink, figW:W}));
  g.push(TX('v\\ (\\text{km/h})', {xLeft:L+10, baseline:T-8, size:16, color:C.ink, figW:W}));
  return SVG(W, H, g);
}

/* ---- 5.1 figures ---------------------------------------------------------- */
/* The quadrant below and left of the point (3, 2). */
function figQuad(){
  return region({ xr:[-1.4,5.2], yr:[-1.2,3.6], xticks:[], yticks:[],
    parts:[{x:[-1.4,3], lo:-1.2, hi:2, key:'out', outline:false}],
    lines:[{pts:[[-1.4,2],[3,2]], key:'out'}, {pts:[[3,-1.2],[3,2]], key:'out'}],
    dots:[{x:3, y:2, key:'out', r:6}],
    notes:[[3.15,2.25,'(x,\\,y)',null,'start',18], [1.35,0.8,'\\{X\\le x,\\;Y\\le y\\}',null,'middle',18],
           [3.2,-0.42,'x',null,'start',17], [-0.22,2.2,'y',null,'end',17]] });
}
/* The quadrant grows upward until it fills the half plane X <= x. */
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

/* ---- 5.2 figures ---------------------------------------------------------- */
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
/* the picks as points with no event marked */
const figPicksPts = () => joint({ pts:picksPts(), xr:[-0.7,3.2], yr:[-0.7,3], h:380 });
/* the picks as a table without margins: margins wait for Section 5.3 */
const figPicksBare = () => ptable({ xs:[0,1,2], ys:[0,1,2],
  cells:[['0.04','0','0'],['0.16','0.16','0'],['0','0','0.64']], cw:92, ch:62, hw:130 });
const CONSTPTS = [[0,1,1],[0,2,2],[1,1,2],[1,2,3],[2,1,3],[2,2,4]].map(([x,y,n]) =>
  ({ x, y, p:n/15, lab:`\\tfrac{${n}}{15}`, dx:y>=x ? -18 : 26, dy:y>=x ? -30 : -14 }));
const figConst = () => joint({ pts:CONSTPTS, xr:[-0.8,3.5], yr:[-0.4,3], h:380,
  lines:[{pts:[[-0.2,-0.2],[2.6,2.6]]}], notes:[[2.65,2.4,'y=x','muted','start',15]] });

/* ---- 5.3 figures ---------------------------------------------------------- */
const figGenTable = () => ptable({ xs:[1,2,3], ys:[1,2], cells:[['0.2','0.3'],['0.1','0.15'],['0','0.25']],
  mx:['0.5','0.25','0.25'], my:['0.3','0.7'], total:'1', key:i => i===0 ? 'h' : null, cw:104, ch:62, hw:130 });
/* The marginals of the picks as two sets of stems on one axis: the answer the
   slide asks the reader to draw first. */
function figMargAns(){
  const a = P.Axes({ w:560, h:360, xr:[-0.6,2.7], yr:[0,0.82], xlabel:'k', ylabel:'P(X=k),\\ P(Y=k)',
    xticksOverride:[0,1,2], yticksOverride:[0,0.2,0.4,0.6,0.8], zeroAxes:false, pad:{l:56, r:20, t:30, b:46} });
  /* the axes skip the number at the origin, which here is a value of k */
  a.note(0, 0, '0', {tex:true, anchor:'middle', color:C.muted, fs:14, dy:20});
  const stem = (x, p, col) => { a.raw(`<line x1="${f2(a.sx(x))}" y1="${f2(a.sy(0))}" x2="${f2(a.sx(x))}" y2="${f2(a.sy(p))}" stroke="${col}" stroke-width="2.6"/>`);
    a.raw(`<circle cx="${f2(a.sx(x))}" cy="${f2(a.sy(p))}" r="5.6" fill="${col}"/>`); };
  [0.04,0.32,0.64].forEach((p,k)=>{ stem(k-0.1, p, C.in); a.note(k-0.14, p, String(p), {tex:true, anchor:'end', color:C.in, fs:15, dy:-8}); });
  [0.2,0.16,0.64].forEach((p,k)=>{ stem(k+0.1, p, C.mid); a.note(k+0.14, p, String(p), {tex:true, color:C.mid, fs:15, dy:-8}); });
  a.note(0.45, 0.72, 'P_X', {tex:true, anchor:'middle', color:C.in, fs:18});
  a.note(0.9, 0.72, 'P_Y', {tex:true, anchor:'middle', color:C.mid, fs:18});
  return a.svg();
}
const figSameMargins = () => pair(
  ptable({ xs:[0,1], ys:[0,1], cells:[['\\tfrac14','\\tfrac14'],['\\tfrac14','\\tfrac14']], corner:'\\text{A}',
    mx:['\\tfrac12','\\tfrac12'], my:['\\tfrac12','\\tfrac12'], cw:70, ch:62, hw:80, mxn:'P_X', myn:'P_Y' }),
  ptable({ xs:[0,1], ys:[0,1], cells:[['\\tfrac12','0'],['0','\\tfrac12']], corner:'\\text{B}',
    mx:['\\tfrac12','\\tfrac12'], my:['\\tfrac12','\\tfrac12'], cw:70, ch:62, hw:80, mxn:'P_X', myn:'P_Y' }));

/* ---- 5.4 figures ---------------------------------------------------------- */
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

/* ---- 5.5 figures ---------------------------------------------------------- */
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
/* both marginals of the slot model: the answer the slide asks to sketch */
function figTriMargAns(){
  const a = P.Axes({ w:560, h:360, xr:[-0.2,2.5], yr:[0,1.25], xlabel:'t', ylabel:'f_X(t),\\ f_Y(t)',
    xticksOverride:[0,1,2], yticksOverride:[0,0.5,1], zeroAxes:false, pad:{l:56, r:20, t:30, b:46} });
  a.poly([[-0.2,0],[0,0],[2,1],[2,0],[2.5,0]], {color:C.in});
  a.poly([[-0.2,0],[0,0],[0,1],[2,0],[2.5,0]], {color:C.mid, dash:'8 5'});
  a.note(1.45, 0.92, 'f_X', {tex:true, anchor:'middle', color:C.in, fs:18});
  a.note(0.5, 0.95, 'f_Y', {tex:true, anchor:'middle', color:C.mid, fs:18});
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

/* ---- 5.6 figures ---------------------------------------------------------- */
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

/* ---- 5.7 figures ---------------------------------------------------------- */
const figG = () => joint({ pts:[
    {x:0,y:0,p:0.04,lab:'g=0:\\ 0.04',dx:30,dy:-20}, {x:1,y:0,p:0.16,lab:'g=1:\\ 0.16',dx:52,dy:-16},
    {x:1,y:1,p:0.16,lab:'g=2:\\ 0.16',dx:-50,dy:-18}, {x:2,y:2,p:0.64,lab:'g=4:\\ 0.64',dx:-50,dy:-18}],
  xr:[-0.9,3.4], yr:[-0.7,3], h:380 });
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

/* ---- 5.8 figures ---------------------------------------------------------- */
/* a standard pair of independent samples from two uniform numbers */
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

/* ---- galleries, the same figures and captions as the slides ------------- */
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
  [()=>widen(PFIG.dice({ kind:(i,j)=> i+j===7 ? 'out' : null, cell:44 }), 1.25),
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
const sc = o => scatter(Object.assign({ w:330, n:220, ratio:1.25 }, o));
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

/* ---- 5.9 summary ---------------------------------------------------------- */
/* The chapter as a chain of tools, top to bottom. */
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

/* A project card: aim, what it practises, the steps and what to look for. */
const project = (hd, aim, learn, steps, look) => ({t:'box', kind:'def', hd,
  html: aim + '<br><b>Practises:</b> ' + learn.join(' ') + '<ol>' + steps.map(s=>`<li>${s}</li>`).join('') + '</ol><b>Look for:</b> ' + look});

window.C5 = [

/* ================= CHAPTER 5 ================= */
{t:'h1', num:'CHAPTER 5', text:'Multiple random variables'},
{t:'p', lead:true, text:'A delivery has a distance, and the ride has a speed. What is the chance that a trip is both long and slow? Do the two numbers tend to move together?'},
{t:'p', text:'One experiment often gives two numbers. Chapters 3 and 4 described one number at a time, by a PMF, a CDF or a PDF. This chapter describes two numbers together, by a joint model.'},
{t:'fig', svg:()=>narrow(figOpen(),62), cap:'The six pairs of a delivery distance $d$ in km and a speed $v$ in km/h, each with its probability. The area of each disc grows with the probability.', short:'Distance and speed of a delivery.'},
{t:'p', text:'Each disc is one pair of values, and the six probabilities add to $1$. A long and slow trip, $12$ km at $30$ km/h, has probability $0.05$.'},
{t:'p', text:'Two results carry through the chapter. A joint model gives the probability of every event in the plane: $P(A)=\\sum_{A}P_{X,Y}(x,y)$ or $P(A)=\\iint_A f_{X,Y}(x,y)\\,dx\\,dy$. The covariance $\\operatorname{Cov}[X,Y]$ and the correlation coefficient $\\rho_{X,Y}$ say how the two numbers move together.'},

/* ---------------------------------------------------------------- 5.1 */
{t:'h2', num:'5.1', text:'Joint cumulative distribution function'},

{t:'h3', text:'The joint CDF'},
{t:'p', text:'One experiment can give two numbers: the length and the width of a part, or two waiting times. Call them $X$ and $Y$. Each is a random variable as in Chapter 3.'},
{t:'p', text:'An outcome gives a point $(X,Y)$ of the plane. So an event about the pair is a region of the plane. The joint CDF gives the probability of one kind of region, a quadrant.'},
{t:'eqbox', cap:'Joint CDF', tex:'F_{X,Y}(x,y)=P(X\\le x,\\;Y\\le y)\\quad\\text{for all real } x,\\,y'},
{t:'p', text:'The comma means <b>and</b>. The event is the intersection $\\{X\\le x\\}\\cap\\{Y\\le y\\}$, so both conditions hold at once.'},
{t:'fig', svg:()=>narrow(figQuad(),58), cap:'An outcome is a point of the plane. $F_{X,Y}(x,y)$ is the probability that it falls in the shaded quadrant, which extends without end to the left and downward.', short:'The quadrant of a joint CDF.'},
{t:'box', kind:'def', hd:'Joint cumulative distribution function', html:'The <b>joint CDF</b> $F_{X,Y}(x,y)$ is the probability that the point $(X,Y)$ lies in the quadrant below and to the left of $(x,y)$, edges included.'},
{t:'p', text:'The joint CDF fixes the probability of every event about the pair. The rest of this section shows how it gives the CDF of each number and the probability of a rectangle.'},
{t:'p', text:'For example, a part has length $X$ and width $Y$ in mm. Then $F_{X,Y}(10,5)$ is the probability that the length is at most $10$ mm and the width at most $5$ mm.'},
{t:'box', kind:'err', hd:'Common error', html:'Read $F_{X,Y}(10,5)$ as $P(X\\le10)+P(Y\\le5)$. The two conditions hold together, so the event is an intersection. A sum of two probabilities can even exceed $1$.'},

{t:'h3', text:'Properties of the joint CDF'},
{t:'p', text:'Each property follows from $F_{X,Y}(x,y)=P(X\\le x,Y\\le y)$ and the axioms of Chapter 1.'},
{t:'eqbox', cap:'For any pair $X$, $Y$', tex:'\\begin{aligned}&0\\le F_{X,Y}(x,y)\\le1,\\qquad F_{X,Y}(\\infty,\\infty)=1\\\\&F_{X,Y}(-\\infty,y)=0,\\qquad F_{X,Y}(x,-\\infty)=0\\\\&F_{X,Y}\\ \\text{is nondecreasing in } x \\text{ and in } y\\end{aligned}'},
{t:'p', text:'A value of $F_{X,Y}$ is a probability, so it lies between $0$ and $1$. As $x$ and $y$ grow without end, the quadrant fills the plane, and the event becomes certain.'},
{t:'p', text:'As $y$ falls without end, the quadrant shrinks to nothing. No real number $Y$ lies below every $y$, so $F_{X,Y}(x,y)\\to0$. The same holds as $x$ falls.'},
{t:'p', text:'Moving $x$ or $y$ up adds points to the quadrant. An event that grows cannot lose probability, so $F_{X,Y}$ never decreases in either argument.'},
{t:'p', text:'The CDF of one number comes from the joint CDF. The condition $Y\\le\\infty$ always holds, so it drops out of the event.'},
{t:'eqbox', cap:'Marginal CDFs', tex:'F_X(x)=P(X\\le x,\\;Y\\le\\infty)=F_{X,Y}(x,\\infty),\\qquad F_Y(y)=F_{X,Y}(\\infty,y)'},
{t:'figrow', n:2, items:[
 {svg:()=>figMarg({frame:0}), cap:'Frame 1: a small $y$. The green quadrant holds the points with $X\\le x$ and $Y\\le y$.', short:'The quadrant for a small y.'},
 {svg:()=>figMarg({frame:3}), cap:'Frame 4: $y\\to\\infty$. The quadrant fills the half plane $X\\le x$, so $F_{X,Y}(x,y)$ tends to $F_X(x)$.', short:'The quadrant as y grows without end.'}
]},
{t:'p', text:'For example, take $F_{X,Y}(x,y)=\\tfrac x4\\cdot\\tfrac y2$ for $0\\le x\\le4$, $0\\le y\\le2$. Each factor is $0$ below its range and $1$ above it. Letting $y\\to\\infty$ sets the second factor to $1$, so $F_X(x)=x/4$ on $[0,4]$ and $P(X\\le1)=1/4$.'},
{t:'box', kind:'err', hd:'Common error', html:'Write $F_X(x)=F_{X,Y}(x,0)$. Setting $y=0$ keeps the condition $Y\\le0$. Only $y\\to\\infty$ removes the condition on $Y$.'},

{t:'h3', text:'The probability of a rectangle'},
{t:'p', text:'The joint CDF gives quadrants. A rectangle is a quadrant with two quadrants removed and one added back.'},
{t:'eqbox', cap:'Rectangle, $x_1<x_2$, $y_1<y_2$', tex:'\\begin{aligned}&P(x_1<X\\le x_2,\\;y_1<Y\\le y_2)\\\\&\\quad=F_{X,Y}(x_2,y_2)-F_{X,Y}(x_2,y_1)-F_{X,Y}(x_1,y_2)+F_{X,Y}(x_1,y_1)\\end{aligned}'},
{t:'p', text:'Cut the quadrant of $(x_2,y_2)$ into four mutually exclusive pieces. $R$ is the rectangle $(x_1,x_2]\\times(y_1,y_2]$. $S$ lies to its left, $T$ below it, and $K$ is the corner below and to the left.'},
{t:'p', text:'Each corner value of $F_{X,Y}$ is the probability of a union of some of the pieces. Axiom 3 adds their probabilities.'},
{t:'eq', tex:'\\begin{aligned}F_{X,Y}(x_2,y_2)&=P(R)+P(S)+P(T)+P(K)\\\\F_{X,Y}(x_2,y_1)&=P(T)+P(K)\\\\F_{X,Y}(x_1,y_2)&=P(S)+P(K)\\\\F_{X,Y}(x_1,y_1)&=P(K)\\end{aligned}'},
{t:'p', text:'Subtract the second and third lines from the first, then add the fourth. $S$ and $T$ cancel. $K$ is removed twice and added twice, so only $P(R)$ is left.'},
{t:'figrow', n:2, items:[
 {svg:()=>figRect({frame:0}), cap:'Frame 1: $+F_{X,Y}(x_2,y_2)$ counts each of the four pieces once.', short:'The rectangle rule, first term.'},
 {svg:()=>figRect({frame:1}), cap:'Frame 2: $-F_{X,Y}(x_2,y_1)$ removes the two lower pieces.', short:'The rectangle rule, second term.'}
]},
{t:'figrow', n:2, items:[
 {svg:()=>figRect({frame:2}), cap:'Frame 3: $-F_{X,Y}(x_1,y_2)$ removes the left pieces. The corner is now counted $-1$ times.', short:'The rectangle rule, third term.'},
 {svg:()=>figRect({frame:3}), cap:'Frame 4: $+F_{X,Y}(x_1,y_1)$ adds the corner back. Only the rectangle is counted.', short:'The rectangle rule, fourth term.'}
]},
{t:'box', kind:'warn', hd:'Lower edges left out', html:'The rule gives $x_1<X$ and $y_1<Y$. A pair that puts probability on the line $X=x_1$ or $Y=y_1$ gives a larger value when those edges are kept.'},
{t:'p', text:'For example, take $F_{X,Y}(x,y)=xy$ for $0\\le x,y\\le1$. The rectangle $(0.2,0.6]\\times(0.5,1]$ has probability $0.6-0.3-0.2+0.1=0.2$.'},
{t:'box', kind:'err', hd:'Common error', html:'Write $P(x_1\\le X\\le x_2,\\,y_1\\le Y\\le y_2)$ for the four-corner sum. The sum leaves out the lower edges, which matters when they carry probability.'},

{t:'h3', text:'Two waiting times'},
{t:'p', text:'This example reads both marginal CDFs, a quadrant and a rectangle from one joint CDF.'},
{t:'fig', svg:()=>narrow(figWait(),58), cap:'Two waiting times in minutes. The amber region is $\\{X\\le4,\\,Y\\le3\\}$. The green rectangle is $(2,4]\\times(3,6]$.', short:'Two waiting times.'},
{t:'ex', hd:'Example 5.1 — two waiting times', rows:[
 ['Given','Two waiting times in minutes have $F_{X,Y}(x,y)=(1-e^{-x/2})(1-e^{-y/3})$ for $x,y\\ge0$, and $F_{X,Y}=0$ otherwise.'],
 ['Find','$F_X$, $F_Y$, $P(X\\le4,\\,Y\\le3)$ and $P(2<X\\le4,\\,3<Y\\le6)$.'],
 ['Method','A marginal CDF is a limit of the joint CDF. A quadrant is one value of $F_{X,Y}$. A rectangle is the four-corner sum.'],
 ['Solution','As $y\\to\\infty$, $e^{-y/3}\\to0$, so the second factor tends to $1$. $$F_X(x)=(1-e^{-x/2})\\cdot1=1-e^{-x/2},\\quad{x}\\ge0$$ In the same way $F_Y(y)=1-e^{-y/3}$ for $y\\ge0$. The quadrant is one value. $$\\begin{aligned}P(X\\le4,Y\\le3)&=F_{X,Y}(4,3)\\\\&=(1-e^{-2})(1-e^{-1})\\\\&\\approx0.8647\\times0.6321\\approx0.5466\\end{aligned}$$ The four corners are $F_{X,Y}(4,6)\\approx0.7476$, $F_{X,Y}(4,3)\\approx0.5466$, $F_{X,Y}(2,6)\\approx0.5466$ and $F_{X,Y}(2,3)\\approx0.3996$. Each corner is a product, so the sum factors. $$\\begin{aligned}P(\\text{rectangle})&=\\big[(1-e^{-2})-(1-e^{-1})\\big]\\big[(1-e^{-2})-(1-e^{-1})\\big]\\\\&=(e^{-1}-e^{-2})^{2}\\approx0.2325^{2}\\approx0.05408\\end{aligned}$$'],
 ['Check','The rounded corners give $0.7476-0.5466-0.5466+0.3996=0.0540$, which is $0.05408$ up to the rounding of the corners. The rectangle lies inside the quadrant of $(4,6)$, so its probability is below $0.7476$.']
]},
{t:'box', kind:'err', hd:'Common error', html:'Compute $F_{X,Y}(4,6)-F_{X,Y}(2,3)\\approx0.3481$ for the rectangle. That difference still counts the two strips beside the rectangle.'},

{t:'h3', text:'Joint CDFs around us'},
{t:'box', kind:'def', hd:'Two conditions', html:'Each green region asks for both numbers at once. Its probability comes from corner values of $F_{X,Y}$.'},
...gallery(g51),
{t:'box', kind:'warn', hd:'Units on each axis', html:'The two numbers have their own units. A value of $F_{X,Y}$ is a probability and has none.'},

/* ---------------------------------------------------------------- 5.2 */
{t:'h2', num:'5.2', text:'Joint probability mass function'},

{t:'h3', text:'The joint PMF'},
{t:'p', text:'When $X$ and $Y$ are both discrete, each takes values from a list. The pair then takes values at a countable set of points of the plane. The joint PMF gives each point its probability.'},
{t:'eqbox', cap:'Joint PMF and range', tex:'\\begin{aligned}P_{X,Y}(x,y)&=P(X=x,\\;Y=y)\\\\S_{X,Y}&=\\{(x,y):P_{X,Y}(x,y)>0\\}\\end{aligned}'},
{t:'box', kind:'def', hd:'Joint probability mass function', html:'The <b>joint PMF</b> $P_{X,Y}(x,y)$ is the probability that $X=x$ and $Y=y$ at once. The <b>range</b> $S_{X,Y}$ is the set of points with positive probability.'},
{t:'p', text:'Two properties follow from the axioms. The events $\\{X=x,Y=y\\}$ for different points are mutually exclusive, and one of them always occurs.'},
{t:'eqbox', cap:'Properties', tex:'P_{X,Y}(x,y)\\ge0,\\qquad\\sum_{x\\in S_X}\\sum_{y\\in S_Y}P_{X,Y}(x,y)=1'},
{t:'fig', svg:()=>narrow(figJoint(),56), cap:'A joint PMF drawn as points of the plane, each with its probability. The five probabilities add to $1$.', short:'A joint PMF as points.'},
{t:'p', text:'For example, the figure gives $P_{X,Y}(2,2)=0.15$. No point lies at $(3,1)$, so $P_{X,Y}(3,1)=0$. The sum is $0.2+0.3+0.1+0.15+0.25=1$.'},
{t:'box', kind:'err', hd:'Common error', html:'Take the range as every pair of an $x$ value and a $y$ value. Here that gives six points, but $(3,1)$ has probability $0$ and is not in $S_{X,Y}$.'},

{t:'h3', text:'Two picks of a robot arm'},
{t:'p', text:'This example builds a joint PMF from a tree. Each leaf is one outcome, and it gives one pair $(x,y)$.'},
{t:'fig', svg:()=>narrow(figPicksTree(),70), cap:'A tree for the two tries, s for success and f for failure. Each leaf gives the pair $(x,y)$ and its probability.', short:'A tree for two picks.'},
{t:'ex', hd:'Example 5.2 — two picks of a robot arm', rows:[
 ['Given','A robot arm tries two picks. Each succeeds with probability $0.8$, and one try does not affect the other. $X$ counts the successes. $Y$ counts the successes before the first failure.'],
 ['Find','The joint PMF $P_{X,Y}$, as a list and as a table.'],
 ['Method','Draw the tree of the two tries. Multiply along each path, as in Chapter 2. Then read $X$ and $Y$ at each leaf.'],
 ['Solution','The two tries do not affect each other, so a path probability is a product. $$\\begin{aligned}\\text{ss}:&~(2,2),~0.8\\times0.8=0.64\\\\\\text{sf}:&~(1,1),~0.8\\times0.2=0.16\\\\\\text{fs}:&~(1,0),~0.2\\times0.8=0.16\\\\\\text{ff}:&~(0,0),~0.2\\times0.2=0.04\\end{aligned}$$ On the path sf the first try succeeds before the failure, so $Y=1$. On fs the failure comes first, so $Y=0$ though $X=1$. So $P_{X,Y}$ is $0.64$ at $(2,2)$, $0.16$ at $(1,1)$ and at $(1,0)$, $0.04$ at $(0,0)$, and $0$ elsewhere.'],
 ['Check','The four leaves add to $0.64+0.16+0.16+0.04=1$. Each leaf gives a different pair, so no two entries are merged.']
]},
{t:'figrow', n:2, items:[
 {svg:figPicksPts, cap:'The joint PMF of the two picks as points of the plane.', short:'The two picks as points.'},
 {svg:figPicksBare, cap:'The same joint PMF as a table, with $x$ in the rows and $y$ in the columns.', short:'The two picks as a table.'}
]},
{t:'box', kind:'err', hd:'Common error', html:'Join the two paths with $X=1$ into one entry of $0.32$. They differ in $Y$, so they are two points of the joint PMF.'},

{t:'h3', text:'Probability of an event'},
{t:'p', text:'An event about the pair is a set $A$ of the plane. It is the union of the mutually exclusive events $\\{X=x,Y=y\\}$ for the points in $A$. Axiom 3 adds their probabilities.'},
{t:'eqbox', cap:'Event $A$ of the plane', tex:'P(A)=\\sum_{(x,y)\\in A}P_{X,Y}(x,y)'},
{t:'figrow', n:2, items:[
 {svg:()=>figPickEvent({frame:0}), cap:'Frame 1: the event $X=Y$. The green points lie on the line $y=x$.', short:'The event X = Y.'},
 {svg:()=>figPickEvent({frame:1}), cap:'Frame 2: the event $Y<X$. Only the point $(1,0)$ lies below the line.', short:'The event Y < X.'}
]},
{t:'p', text:'For the two picks, add the points in each event.'},
{t:'eq', tex:'\\begin{aligned}P(X=Y)&=P_{X,Y}(0,0)+P_{X,Y}(1,1)+P_{X,Y}(2,2)=0.04+0.16+0.64=0.84\\\\P(Y<X)&=P_{X,Y}(1,0)=0.16\\end{aligned}'},
{t:'p', text:'For example, three points have $x\\ge1$, so $P(X\\ge1)=0.16+0.16+0.64=0.96$. Two points have $x+y\\le1$, so $P(X+Y\\le1)=0.04+0.16=0.2$.'},
{t:'box', kind:'err', hd:'Common error', html:'Count the point $(1,1)$ in $Y<X$, which gives $0.32$. A point on the line $y=x$ has $Y=X$, so it is not in the event.'},

{t:'h3', text:'A joint PMF up to a constant'},
{t:'p', text:'This example finds the constant that makes a function a joint PMF, then the probabilities of three events.'},
{t:'fig', svg:()=>narrow(figConst(),56), cap:'$P_{X,Y}(x,y)=\\tfrac{x+y}{15}$ at six points. The line $y=x$ separates the events $X>Y$ and $Y>X$.', short:'A joint PMF with a constant.'},
{t:'ex', hd:'Example 5.3 — a joint PMF up to a constant', rows:[
 ['Given','$P_{X,Y}(x,y)=c(x+y)$ for $x\\in\\{0,1,2\\}$ and $y\\in\\{1,2\\}$, and $0$ otherwise.'],
 ['Find','$c$, $P(X>Y)$, $P(X=Y)$ and $P(Y>X)$.'],
 ['Method','The sum over all points is $1$, which fixes $c$. Then add the points in each event.'],
 ['Solution','The six values of $x+y$ are $1,2$ at $x=0$, then $2,3$ at $x=1$, then $3,4$ at $x=2$. $$c\\big[(1+2)+(2+3)+(3+4)\\big]=15c=1,\\qquad{c}=\\tfrac1{15}$$ Only $(2,1)$ has $x>y$. $$P(X>Y)=\\tfrac{3}{15}=\\tfrac15$$ The points $(1,1)$ and $(2,2)$ have $x=y$. $$P(X=Y)=\\tfrac{2+4}{15}=\\tfrac25$$ The points $(0,1)$, $(0,2)$ and $(1,2)$ have $y>x$. $$P(Y>X)=\\tfrac{1+2+3}{15}=\\tfrac25$$'],
 ['Check','The three events cover all six points without overlap. Their probabilities add to $\\tfrac{3+6+6}{15}=1$.']
]},
{t:'box', kind:'err', hd:'Common error', html:'Take $c=1/6$ because there are six points. The points are not equally likely: the probability grows with $x+y$.'},

{t:'h3', text:'Joint PMFs around us'},
{t:'box', kind:'def', hd:'Rows and columns', html:'In each table $x$ names the row and $y$ the column, as in the textbook.'},
...gallery(g52),
{t:'box', kind:'warn', hd:'Every cell counts once', html:'An event picks some cells. Its probability is their sum, and the whole table sums to $1$.'},

/* ---------------------------------------------------------------- 5.3 */
{t:'h2', num:'5.3', text:'Marginal PMF'},

{t:'h3', text:'Marginal PMFs'},
{t:'p', text:'A joint PMF answers questions about the pair. A question about $X$ alone needs the PMF of $X$, as in Chapter 3. It comes from the joint PMF by a sum.'},
{t:'p', text:'The event $\\{X=x\\}$ happens together with exactly one value of $Y$. So it is the union of the events $\\{X=x,Y=y\\}$ over $y$.'},
{t:'eq', tex:'\\{X=x\\}=\\bigcup_{y\\in S_Y}\\{X=x,\\;Y=y\\}'},
{t:'p', text:'These events are mutually exclusive for different $y$. Axiom 3 adds their probabilities, and the same step works for $Y$.'},
{t:'eqbox', cap:'Marginal PMFs', tex:'P_X(x)=\\sum_{y\\in S_Y}P_{X,Y}(x,y),\\qquad P_Y(y)=\\sum_{x\\in S_X}P_{X,Y}(x,y)'},
{t:'box', kind:'def', hd:'Marginal PMF', html:'$P_X$ and $P_Y$ are the <b>marginal PMFs</b> of the pair. In a table with $x$ in the rows, $P_X$ is the row sums and $P_Y$ the column sums, written in the margins.'},
{t:'fig', svg:()=>narrow(figGenTable(),56), cap:'A joint PMF as a table. The amber row is $\\{X=1\\}$. Row sums give $P_X$ at the right, column sums give $P_Y$ at the foot.', short:'A joint PMF table with margins.'},
{t:'eq', tex:'\\begin{aligned}P_X(1)&=0.2+0.3=0.5,\\quad P_X(2)=0.1+0.15=0.25,\\quad P_X(3)=0+0.25=0.25\\\\P_Y(1)&=0.2+0.1+0=0.3,\\quad P_Y(2)=0.3+0.15+0.25=0.7\\end{aligned}'},
{t:'p', text:'For example, $P(Y=2)$ is the column sum $0.7$. Each marginal adds to $1$, as every PMF does: $0.5+0.25+0.25=1$ and $0.3+0.7=1$.'},
{t:'box', kind:'err', hd:'Common error', html:'Add down a column for $P_X$. A column sum fixes $y$ and runs over $x$, so it gives $P_Y$.'},

{t:'h3', text:'Two sets of marginals'},
{t:'p', text:'This example computes the marginals of the two joint PMFs of Section 5.2 and draws those of the picks.'},
{t:'fig', svg:()=>narrow(figMargAns(),62), cap:'The marginals of the two picks: $P_X$ in blue and $P_Y$ in violet at $k=0,1,2$.', short:'Marginals of the two picks.'},
{t:'ex', hd:'Example 5.4 — two sets of marginals', rows:[
 ['Given','The two picks: $0.04$ at $(0,0)$, $0.16$ at $(1,0)$ and at $(1,1)$, $0.64$ at $(2,2)$. Also $P_{X,Y}(x,y)=\\tfrac{x+y}{15}$ for $x\\in\\{0,1,2\\}$, $y\\in\\{1,2\\}$.'],
 ['Find','$P_X$ and $P_Y$ for each joint PMF.'],
 ['Method','For $P_X(x)$, add the points with that $x$. For $P_Y(y)$, add the points with that $y$.'],
 ['Solution','For the picks, add along each value. $$\\begin{aligned}P_X(0)&=0.04,\\quad{P_X(1)}=0.16+0.16=0.32,\\quad{P_X(2)}=0.64\\\\P_Y(0)&=0.04+0.16=0.2,\\quad{P_Y(1)}=0.16,\\quad{P_Y(2)}=0.64\\end{aligned}$$ For $\\tfrac{x+y}{15}$, each $P_X(x)$ adds two points and each $P_Y(y)$ adds three. $$\\begin{aligned}P_X(0)&=\\tfrac{1+2}{15}=\\tfrac15,\\quad{P_X(1)}=\\tfrac{2+3}{15}=\\tfrac13,\\quad{P_X(2)}=\\tfrac{3+4}{15}=\\tfrac7{15}\\\\P_Y(1)&=\\tfrac{1+2+3}{15}=\\tfrac25,\\quad{P_Y(2)}=\\tfrac{2+3+4}{15}=\\tfrac35\\end{aligned}$$'],
 ['Check','Each of the four marginals adds to $1$: $0.04+0.32+0.64=1$, $0.2+0.16+0.64=1$, $\\tfrac{3+5+7}{15}=1$ and $\\tfrac{6+9}{15}=1$.']
]},
{t:'box', kind:'err', hd:'Common error', html:'Sum over the wrong index, which swaps $P_X$ and $P_Y$. For the picks that gives $P_X(1)=0.16$, the value of $P_Y(1)$.'},

{t:'h3', text:'Marginals do not fix the joint PMF'},
{t:'p', text:'The marginals come from the joint PMF. The reverse step fails: two different joint PMFs can have the same marginals.'},
{t:'fig', svg:()=>narrow(figSameMargins(),72), cap:'Two joint PMFs on $\\{0,1\\}^{2}$. Table A gives each point $\\tfrac14$. Table B gives $\\tfrac12$ to $(0,0)$ and to $(1,1)$. Their marginals agree.', short:'Two tables with the same marginals.'},
{t:'eq', tex:'P_X(0)=P_X(1)=\\tfrac12,\\qquad P_Y(0)=P_Y(1)=\\tfrac12\\quad\\text{in both tables}'},
{t:'p', text:'The two tables answer the same event differently. In table A two of the four points lie on $y=x$, so $P(X=Y)=\\tfrac14+\\tfrac14=\\tfrac12$. In table B both points lie there, so $P(X=Y)=1$.'},
{t:'p', text:'Many more tables share these margins. Put $\\tfrac14+t$ at $(0,0)$ and $(1,1)$ and $\\tfrac14-t$ at the other two, with $-\\tfrac14\\le t\\le\\tfrac14$. Every row and column still sums to $\\tfrac12$.'},
{t:'p', text:'For example, $t=\\tfrac18$ gives $P(X=Y)=\\tfrac38+\\tfrac38=\\tfrac34$, with the same marginals as A and B.'},
{t:'box', kind:'err', hd:'Common error', html:'Rebuild the joint PMF from the marginals. The marginals lose how $X$ and $Y$ go together. Section 5.6 shows the one case where they suffice.'},

{t:'h3', text:'Marginals around us'},
{t:'box', kind:'def', hd:'In the margins', html:'The blue column is $P_X$ and the violet row is $P_Y$. Both sit in the margins of the table.'},
...gallery(g53),
{t:'box', kind:'warn', hd:'One variable at a time', html:'A marginal answers a question about one number and ignores the other.'},

/* ---------------------------------------------------------------- 5.4 */
{t:'h2', num:'5.4', text:'Joint probability density function'},

{t:'h3', text:'The joint PDF'},
{t:'p', text:'Two measured quantities, such as two times, take values that fill a region. Each single point then has probability $0$, as a single value did in Chapter 4. A density describes such a pair.'},
{t:'eqbox', cap:'Joint PDF', tex:'\\begin{aligned}F_{X,Y}(x,y)&=\\int_{-\\infty}^{x}\\int_{-\\infty}^{y}f_{X,Y}(u,v)\\,dv\\,du\\\\f_{X,Y}(x,y)&=\\frac{\\partial^{2}F_{X,Y}(x,y)}{\\partial x\\,\\partial y}\\end{aligned}'},
{t:'box', kind:'def', hd:'Joint probability density function', html:'$X$ and $Y$ have a <b>joint PDF</b> $f_{X,Y}$ when the joint CDF is the double integral above. The derivative form holds wherever that derivative exists.'},
{t:'p', text:'The rectangle rule of Section 5.1 gives the meaning of the density. A small rectangle of sides $dx$ and $dy$ has probability close to $f_{X,Y}$ times its area.'},
{t:'eq', tex:'P(x<X\\le x+dx,\\;y<Y\\le y+dy)\\approx f_{X,Y}(x,y)\\,dx\\,dy'},
{t:'fig', svg:()=>narrow(figCell(),58), cap:'A small rectangle of sides $dx$ and $dy$ at $(x,y)$ has probability close to $f_{X,Y}(x,y)\\,dx\\,dy$.', short:'Probability per unit area.'},
{t:'p', text:'So $f_{X,Y}$ is probability per unit area. A small rectangle has a probability that is never negative, so $f_{X,Y}\\ge0$. Letting $x,y\\to\\infty$ and using $F_{X,Y}(\\infty,\\infty)=1$ gives the total.'},
{t:'eqbox', cap:'Properties', tex:'f_{X,Y}(x,y)\\ge0,\\qquad\\int_{-\\infty}^{\\infty}\\int_{-\\infty}^{\\infty}f_{X,Y}(x,y)\\,dx\\,dy=1'},
{t:'p', text:'For example, a pair spread evenly over a square of side $0.5$ has density $4$ there, since $4\\times0.25=1$. The quarter square $[0,0.25]^{2}$ then has probability $4\\times0.0625=0.25$.'},
{t:'box', kind:'err', hd:'Common error', html:'Expect $f_{X,Y}\\le1$. A density is not a probability. The square of side $0.5$ needs the height $4$ for its volume to be $1$.'},

{t:'h3', text:'Probability of a region'},
{t:'p', text:'The probability of any region $A$ adds up many small rectangles. In the limit the sum becomes a double integral.'},
{t:'eqbox', cap:'Region $A$', tex:'P(A)=\\iint_{A}f_{X,Y}(x,y)\\,dx\\,dy'},
{t:'p', text:'Set the integral up in two steps. Fix the outer variable, say $x$. Then read from the figure where the inner variable $y$ starts and stops inside $A$.'},
{t:'figrow', n:2, items:[
 {svg:()=>figPlate({frame:0}), cap:'Frame 1: the rectangle $1<X\\le2$, $0.5<Y\\le2$ on the plate.', short:'A rectangle on the plate.'},
 {svg:()=>figPlate({frame:1}), cap:'Frame 2: the triangle $Y>X$ on the plate.', short:'The event Y > X on the plate.'}
]},
{t:'p', text:'A part lands uniformly on a $4$ by $2$ cm plate, so $f_{X,Y}=c$ there. The total volume is $c\\times8=1$, so $c=\\tfrac18$. The rectangle has constant limits.'},
{t:'eq', tex:'\\int_{x=1}^{2}\\int_{y=0.5}^{2}\\tfrac18\\,dy\\,dx=\\int_{1}^{2}\\tfrac{1.5}{8}\\,dx=\\tfrac{1.5}{8}\\times1=\\tfrac3{16}'},
{t:'p', text:'For $Y>X$, fix $x$. Then $y$ starts on the line $y=x$ and stops at the top edge $y=2$. This needs $x<2$, so $x$ runs from $0$ to $2$.'},
{t:'eq', tex:'\\begin{aligned}P(Y>X)&=\\int_{x=0}^{2}\\int_{y=x}^{2}\\tfrac18\\,dy\\,dx=\\int_{0}^{2}\\tfrac{2-x}{8}\\,dx\\\\&=\\left[\\tfrac{2x}{8}-\\tfrac{x^{2}}{16}\\right]_0^2=\\tfrac48-\\tfrac4{16}=\\tfrac14\\end{aligned}'},
{t:'box', kind:'warn', hd:'Area share as a check', html:'The triangle has area $2$ of the plate\'s $8$, and $2\\times\\tfrac18=\\tfrac14$. For a constant density, area share equals probability for every region. For another density the two can differ.'},
{t:'p', text:'For example, $P(X>3)=\\int_{x=3}^{4}\\int_{y=0}^{2}\\tfrac18\\,dy\\,dx=\\int_3^4\\tfrac28\\,dx=\\tfrac14$.'},
{t:'box', kind:'err', hd:'Common error', html:'Use the constant limits $0$ to $2$ for $y$ in $P(Y>X)$. That integrates over the square $[0,2]^{2}$ and gives $\\tfrac12$, not $\\tfrac14$.'},

{t:'h3', text:'Choosing the limits of a double integral'},
{t:'p', text:'A region with slanted edges needs care with the limits. The order of integration changes how many pieces the integral needs.'},
{t:'p', text:'Two arrivals fall in a $2$ h slot, the earlier at time $Y$ and the later at $X$. The density is $f_{X,Y}=\\tfrac12$ on the triangle $0\\le y\\le x\\le2$, called the slot model below.'},
{t:'eq', tex:'\\int_{x=0}^{2}\\int_{y=0}^{x}\\tfrac12\\,dy\\,dx=\\int_0^2\\tfrac x2\\,dx=\\left[\\tfrac{x^{2}}{4}\\right]_0^2=1'},
{t:'figrow', n:2, items:[
 {svg:()=>figLimits({frame:0}), cap:'Frame 1: $X+Y\\le2$ with $y$ inside. The upper limit of $y$ changes at $x=1$.', short:'X + Y <= 2, y inside.'},
 {svg:()=>figLimits({frame:1}), cap:'Frame 2: $X+Y\\le2$ with $x$ inside. One piece is enough.', short:'X + Y <= 2, x inside.'}
]},
{t:'fig', svg:()=>narrow(figLimits({frame:2}),48), cap:'Frame 3: $X-Y\\le\\tfrac12$ with $x$ inside. The edge $x=2$ cuts the strip at $y=\\tfrac32$.', short:'X - Y <= 1/2.'},
{t:'p', text:'With $y$ inside, fix $x$. For $x\\le1$, $y$ runs from $0$ to the line $y=x$. For $x\\ge1$, it runs from $0$ to the line $y=2-x$. So the integral splits at $x=1$.'},
{t:'eq', tex:'P(X+Y\\le2)=\\int_{x=0}^{1}\\int_{y=0}^{x}\\tfrac12\\,dy\\,dx+\\int_{x=1}^{2}\\int_{y=0}^{2-x}\\tfrac12\\,dy\\,dx=\\tfrac14+\\tfrac14=\\tfrac12'},
{t:'p', text:'With $x$ inside, fix $y$. Then $x$ runs from the line $x=y$ to the line $x=2-y$, and this needs $y\\le1$. One piece is enough.'},
{t:'eq', tex:'\\begin{aligned}P(X+Y\\le2)&=\\int_{y=0}^{1}\\int_{x=y}^{2-y}\\tfrac12\\,dx\\,dy\\\\&=\\int_0^1(1-y)\\,dy=\\left[y-\\tfrac{y^{2}}2\\right]_0^1=\\tfrac12\\end{aligned}'},
{t:'p', text:'For $X-Y\\le\\tfrac12$, fix $y$ again. Then $x$ runs from $y$ to $y+\\tfrac12$, but it cannot pass the edge $x=2$. That edge cuts in at $y=\\tfrac32$, so the integral splits there.'},
{t:'eq', tex:'\\begin{aligned}P(X-Y\\le\\tfrac12)&=\\int_{0}^{3/2}\\int_{y}^{y+1/2}\\tfrac12\\,dx\\,dy+\\int_{3/2}^{2}\\int_{y}^{2}\\tfrac12\\,dx\\,dy\\\\&=\\int_0^{3/2}\\tfrac14\\,dy+\\int_{3/2}^{2}\\tfrac{2-y}{2}\\,dy=\\tfrac38+\\tfrac1{16}=\\tfrac7{16}\\end{aligned}'},
{t:'box', kind:'ok', hd:'Method', html:'Draw the support and the event. Fix the outer variable, then read where the inner one starts and stops. Split the outer range wherever a limit changes its formula.'},
{t:'box', kind:'err', hd:'Common error', html:'Keep the upper limit $y+\\tfrac12$ for every $y$ up to $2$. That counts points beyond the edge $x=2$ and gives $\\tfrac12$ instead of $\\tfrac7{16}$.'},

{t:'h3', text:'A joint CDF by cases'},
{t:'p', text:'This example finds the joint CDF of the slot model at every point of the plane. The value at $(x,y)$ is the probability of the part of the support below and to the left of it.'},
{t:'figrow', n:2, items:[
 {svg:()=>figTriCdf({frame:0}), cap:'Frame 1: $x<0$ or $y<0$. No part of the support is counted.', short:'Joint CDF, first case.'},
 {svg:()=>figTriCdf({frame:1}), cap:'Frame 2: $0\\le y\\le x\\le2$. A trapezium is counted.', short:'Joint CDF, second case.'}
]},
{t:'figrow', n:2, items:[
 {svg:()=>figTriCdf({frame:2}), cap:'Frame 3: $0\\le x\\le y$, $x\\le2$. A triangle is counted.', short:'Joint CDF, third case.'},
 {svg:()=>figTriCdf({frame:3}), cap:'Frame 4: $x>2$, $0\\le y\\le2$. A band at the bottom is counted.', short:'Joint CDF, fourth case.'}
]},
{t:'fig', svg:()=>narrow(figTriCdf({frame:4}),48), cap:'Frame 5: $x>2$, $y>2$. The whole support is counted.', short:'Joint CDF, fifth case.'},
{t:'ex', hd:'Example 5.5 — a joint CDF by cases', rows:[
 ['Given','$f_{X,Y}=\\tfrac12$ on $0\\le y\\le x\\le2$, and $0$ elsewhere.'],
 ['Find','$F_{X,Y}(x,y)$ for every point $(x,y)$ of the plane.'],
 ['Method','$F_{X,Y}(x,y)$ integrates the density over the support below and to the left of $(x,y)$. That part changes shape as the point moves, so each shape is its own case.'],
 ['Solution','If $x<0$ or $y<0$, no part of the support is counted, so $F_{X,Y}=0$. For $0\\le y\\le x\\le2$, fix $v$ and let $u$ run from the line $u=v$ to $x$. $$\\begin{aligned}F_{X,Y}(x,y)&=\\int_{v=0}^{y}\\int_{u=v}^{x}\\tfrac12\\,du\\,dv=\\int_0^y\\tfrac{x-v}2\\,dv\\\\&=\\tfrac12\\left[xv-\\tfrac{v^{2}}2\\right]_0^y=\\tfrac{2xy-y^{2}}4\\end{aligned}$$ For $0\\le x\\le y$ with $x\\le2$, the cap $y$ cuts nothing off, and the whole triangle left of $x$ counts. $$F_{X,Y}(x,y)=\\int_{u=0}^{x}\\int_{v=0}^{u}\\tfrac12\\,dv\\,du=\\int_0^x\\tfrac u2\\,du=\\tfrac{x^{2}}4$$ For $x>2$ and $0\\le y\\le2$, the right limit is the edge $u=2$. $$F_{X,Y}(x,y)=\\int_{v=0}^{y}\\int_{u=v}^{2}\\tfrac12\\,du\\,dv=\\int_0^y\\tfrac{2-v}2\\,dv=\\tfrac{4y-y^{2}}4$$ For $x>2$ and $y>2$ the whole support counts, so $F_{X,Y}=1$. $$F_{X,Y}(x,y)=\\begin{cases}0,&x<0~\\text{or}~y<0\\\\(2xy-y^{2})/4,&0\\le{y}\\le{x}\\le2\\\\x^{2}/4,&0\\le{x}\\le{y},~x\\le2\\\\(4y-y^{2})/4,&x>2,~0\\le{y}\\le2\\\\1,&x>2,~y>2\\end{cases}$$'],
 ['Check','Every point of the plane lies in one case. The pieces meet with one argument held fixed: at $y=x$, $(2x^{2}-x^{2})/4=x^{2}/4$. At $x=2$, $(4y-y^{2})/4$ appears on both sides. At $y=2$ with $x>2$, $(8-4)/4=1$. Inside the triangle $\\partial^{2}F_{X,Y}/\\partial x\\,\\partial y=\\tfrac24=\\tfrac12$, the density.']
]},
{t:'p', text:'For example, $F_{X,Y}(1,0.5)=\\tfrac{1-0.25}{4}=\\tfrac3{16}$, $F_{X,Y}(1.5,1.8)=\\tfrac{2.25}{4}=\\tfrac9{16}$ and $F_{X,Y}(3,1)=\\tfrac{4-1}{4}=\\tfrac34$.'},
{t:'box', kind:'err', hd:'Common error', html:'Use one formula everywhere. The inside formula at $(3,3)$ gives $(18-9)/4=\\tfrac94$, which is not a probability.'},

{t:'h3', text:'A density on a rectangle'},
{t:'p', text:'This example finds the constant of a joint PDF, then the probabilities of two regions. One region has a slanted edge.'},
{t:'figrow', n:2, items:[
 {svg:()=>figJpdf({frame:0}), cap:'Frame 1: the event $Y>X$, a triangle under the top edge $y=1$.', short:'The event Y > X on the rectangle.'},
 {svg:()=>figJpdf({frame:1}), cap:'Frame 2: the event $\\max(X,Y)\\le1$, the square $[0,1]^{2}$.', short:'The event max(X,Y) <= 1.'}
]},
{t:'ex', hd:'Example 5.6 — a density on a rectangle', rows:[
 ['Given','$f_{X,Y}(x,y)=c(x+2y)$ for $0\\le x\\le2$, $0\\le y\\le1$, and $0$ otherwise.'],
 ['Find','$c$, $P(Y>X)$ and $P(\\max(X,Y)>1)$.'],
 ['Method','The total volume is $1$, which fixes $c$. Each region is a double integral with limits read from the figure. The event $\\max(X,Y)>1$ is the complement of $\\max(X,Y)\\le1$.'],
 ['Solution','Integrate over $y$ first, then over $x$. $$\\begin{aligned}\\int_0^2\\int_0^1(x+2y)\\,dy\\,dx&=\\int_0^2\\left[xy+y^{2}\\right]_0^1dx\\\\&=\\int_0^2(x+1)\\,dx=2+2=4\\end{aligned}$$ So $4c=1$ and $c=\\tfrac14$. For $Y>X$, fix $x$. Then $y$ runs from the line $y=x$ to the top edge $1$, which needs $x<1$. $$\\begin{aligned}P(Y>X)&=\\int_{x=0}^{1}\\int_{y=x}^{1}\\tfrac{x+2y}4\\,dy\\,dx=\\int_0^1\\tfrac{(x+1)-(x^{2}+x^{2})}{4}\\,dx\\\\&=\\tfrac14\\left[\\tfrac{x^{2}}2+x-\\tfrac{2x^{3}}3\\right]_0^1=\\tfrac14\\cdot\\tfrac56=\\tfrac5{24}\\end{aligned}$$ Both $X\\le1$ and $Y\\le1$ hold exactly when $\\max(X,Y)\\le1$. That is the square $[0,1]^{2}$. $$P(\\max(X,Y)\\le1)=\\int_0^1\\int_0^1\\tfrac{x+2y}4\\,dy\\,dx=\\int_0^1\\tfrac{x+1}4\\,dx=\\tfrac14\\cdot\\tfrac32=\\tfrac38$$ So $P(\\max(X,Y)>1)=1-\\tfrac38=\\tfrac58$.'],
 ['Check','The triangle $Y>X$ lies inside the square $[0,1]^{2}$, and $\\tfrac5{24}<\\tfrac9{24}=\\tfrac38$. Each answer lies between $0$ and $1$.']
]},
{t:'box', kind:'err', hd:'Common error', html:'Use the constant limits $0$ to $1$ for both variables in $P(Y>X)$. They integrate over the whole square and give $\\tfrac38$, not $\\tfrac5{24}$.'},

{t:'h3', text:'A quarter disc'},
{t:'p', text:'This example integrates a joint PDF over a quarter disc. Polar coordinates turn the curved edge into a constant limit.'},
{t:'fig', svg:()=>narrow(figDisc(),52), cap:'$f_{X,Y}=\\tfrac{xy}4$ on $[0,2]^{2}$ and the event $X^{2}+Y^{2}\\le4$ in green. The arrow is the radius $r$.', short:'A quarter disc in the square.'},
{t:'ex', hd:'Example 5.7 — a quarter disc', rows:[
 ['Given','$f_{X,Y}(x,y)=xy/4$ for $0\\le x,y\\le2$, and $0$ otherwise. The quarter disc $x^{2}+y^{2}\\le4$ covers the share $\\pi/4\\approx0.7854$ of the square.'],
 ['Find','$P(X^{2}+Y^{2}\\le4)$.'],
 ['Method','Write the point as $x=r\\cos\\theta$, $y=r\\sin\\theta$, with $r$ the distance from the origin. The quarter disc is $0\\le r\\le2$, $0\\le\\theta\\le\\pi/2$. A small area there is $r\\,dr\\,d\\theta$.'],
 ['Solution','First check the total volume. $$\\int_0^2\\int_0^2\\tfrac{xy}4\\,dy\\,dx=\\tfrac14\\left(\\int_0^2x\\,dx\\right)\\left(\\int_0^2y\\,dy\\right)=\\tfrac14\\cdot2\\cdot2=1$$ In polar form $xy=r^{2}\\cos\\theta\\sin\\theta$, and the limits are constants. $$\\begin{aligned}P&=\\int_{0}^{\\pi/2}\\int_{0}^{2}\\tfrac{r^{2}\\cos\\theta\\sin\\theta}4\\,r\\,dr\\,d\\theta\\\\&=\\tfrac14\\left(\\int_0^2r^{3}\\,dr\\right)\\left(\\int_0^{\\pi/2}\\cos\\theta\\sin\\theta\\,d\\theta\\right)\\end{aligned}$$ The first integral is $[r^{4}/4]_0^2=4$. The second is $[\\sin^{2}\\theta/2]_0^{\\pi/2}=\\tfrac12$. So $P(X^{2}+Y^{2}\\le4)=\\tfrac14\\cdot4\\cdot\\tfrac12=\\tfrac12$.'],
 ['Check','The density is largest near $(2,2)$, outside the disc. So the disc holds less probability than its area share: $\\tfrac12<0.7854$. The corner outside has area share $1-\\pi/4\\approx0.2146$ and probability $\\tfrac12$.']
]},
{t:'box', kind:'warn', hd:'Two meanings of r', html:'Here $r$ is a distance and carries no subscript. Section 5.8 uses $r_{X,Y}$ for a different quantity.'},
{t:'box', kind:'err', hd:'Common error', html:'Take the area share $0.7854$ as the probability. Area share is safe only for a constant density.'},

{t:'h3', text:'Joint densities around us'},
{t:'box', kind:'def', hd:'The support first', html:'Each grey region holds all the probability: a square, a disc, a quadrant and a triangle.'},
...gallery(g54),
{t:'box', kind:'warn', hd:'Volume, not area', html:'A probability is the double integral of the density over the green region. Area alone is enough when the density is constant.'},

/* ---------------------------------------------------------------- 5.5 */
{t:'h2', num:'5.5', text:'Marginal PDF'},

{t:'h3', text:'Marginal PDFs'},
{t:'p', text:'A question about $X$ alone needs its own density $f_X$, as in Chapter 4. It comes from the joint PDF by integrating out $y$, as a marginal PMF came by summing.'},
{t:'eqbox', cap:'Marginal PDFs', tex:'f_X(x)=\\int_{-\\infty}^{\\infty}f_{X,Y}(x,y)\\,dy,\\qquad f_Y(y)=\\int_{-\\infty}^{\\infty}f_{X,Y}(x,y)\\,dx'},
{t:'p', text:'The proof starts from the marginal CDF of Section 5.1. Write $F_X(x)=F_{X,Y}(x,\\infty)$ as a double integral, with the inner integral over every $y$.'},
{t:'eq', tex:'F_X(x)=F_{X,Y}(x,\\infty)=\\int_{-\\infty}^{x}\\left(\\int_{-\\infty}^{\\infty}f_{X,Y}(u,y)\\,dy\\right)du'},
{t:'p', text:'The derivative of an integral with respect to its upper limit is the integrand at that limit. So differentiating in $x$ gives $f_X$.'},
{t:'eq', tex:'f_X(x)=\\frac{dF_X(x)}{dx}=\\int_{-\\infty}^{\\infty}f_{X,Y}(x,y)\\,dy'},
{t:'fig', svg:()=>narrow(figSlice(),80), cap:'Left: $f_X(x)$ integrates the joint PDF along the vertical slice at $x$. Right: on $0\\le y\\le\\lvert x\\rvert\\le2$ a horizontal slice has two pieces.', short:'Slices of a support.'},
{t:'p', text:'In practice the integral runs only over the slice: the part of the vertical line at $x$ that lies in the support. Outside it the density is $0$.'},
{t:'box', kind:'warn', hd:'Two pieces', html:'A slice can cross the support more than once. Integrate over every piece and add the results.'},
{t:'p', text:'For example, take $f_{X,Y}=\\tfrac14$ on $0\\le y\\le\\lvert x\\rvert\\le2$. At height $y$ the slice runs over $-2\\le x\\le-y$ and over $y\\le x\\le2$, each of length $2-y$.'},
{t:'eq', tex:'f_Y(y)=\\int_{-2}^{-y}\\tfrac14\\,dx+\\int_{y}^{2}\\tfrac14\\,dx=\\tfrac{2-y}4+\\tfrac{2-y}4=\\tfrac{2-y}{2},\\quad0\\le y\\le2'},
{t:'p', text:'So $f_Y(1)=\\tfrac12$, and the total area is $\\int_0^2\\tfrac{2-y}2\\,dy=1$.'},
{t:'box', kind:'err', hd:'Common error', html:'Integrate over one piece of the slice only. That gives $f_Y(1)=\\tfrac14$, and a marginal whose area is $\\tfrac12$.'},

{t:'h3', text:'Marginals on a triangle'},
{t:'p', text:'This example finds both marginals of the slot model. The limits of each slice depend on where it is cut.'},
{t:'fig', svg:()=>narrow(figTriMargAns(),62), cap:'The marginals of the slot model on $[0,2]$: $f_X$ rises in blue, $f_Y$ falls in violet, dashed.', short:'Marginals of the slot model.'},
{t:'ex', hd:'Example 5.8 — marginals on a triangle', rows:[
 ['Given','$f_{X,Y}=\\tfrac12$ on $0\\le y\\le x\\le2$, and $0$ elsewhere.'],
 ['Find','$f_X$ and $f_Y$, with the range of each.'],
 ['Method','For $f_X(x)$, fix $x$ and integrate over the vertical slice. For $f_Y(y)$, fix $y$ and integrate over the horizontal slice.'],
 ['Solution','At a fixed $x$ in $[0,2]$, $y$ runs from $0$ up to the line $y=x$. $$f_X(x)=\\int_{y=0}^{x}\\tfrac12\\,dy=\\tfrac{x}2,\\quad0\\le{x}\\le2$$ At a fixed $y$ in $[0,2]$, $x$ runs from the line $x=y$ to the edge $x=2$. $$f_Y(y)=\\int_{x=y}^{2}\\tfrac12\\,dx=\\tfrac{2-y}2,\\quad0\\le{y}\\le2$$ Both are $0$ outside $[0,2]$.'],
 ['Check','Each has area $1$: $\\int_0^2\\tfrac x2\\,dx=\\left[\\tfrac{x^{2}}4\\right]_0^2=1$ and $\\int_0^2\\tfrac{2-y}2\\,dy=\\left[y-\\tfrac{y^{2}}4\\right]_0^2=1$.']
]},
{t:'box', kind:'err', hd:'Common error', html:'Write $f_X(x)=x/2$ for $y\\le x\\le2$. The range of a marginal has numbers as its limits, because $y$ has been integrated out.'},

{t:'h3', text:'Marginals on a rectangle'},
{t:'p', text:'This example integrates a joint PDF on a rectangle to both marginals. On a rectangle every slice has constant limits.'},
{t:'fig', svg:()=>narrow(figRectMarg(),76), cap:'The marginals of $f_{X,Y}=\\tfrac{x+2y}4$: left $f_X$ on $[0,2]$, right $f_Y$ on $[0,1]$.', short:'Marginals on a rectangle.'},
{t:'ex', hd:'Example 5.9 — marginals on a rectangle', rows:[
 ['Given','$f_{X,Y}(x,y)=\\tfrac{x+2y}4$ for $0\\le x\\le2$, $0\\le y\\le1$, and $0$ otherwise.'],
 ['Find','$f_X$ and $f_Y$.'],
 ['Method','Integrate out the other variable over its full range on the rectangle.'],
 ['Solution','For $f_X$, integrate over $y$ from $0$ to $1$. $$f_X(x)=\\int_0^1\\tfrac{x+2y}4\\,dy=\\tfrac14\\left[xy+y^{2}\\right]_0^1=\\tfrac{x+1}4,\\quad0\\le{x}\\le2$$ For $f_Y$, integrate over $x$ from $0$ to $2$. $$f_Y(y)=\\int_0^2\\tfrac{x+2y}4\\,dx=\\tfrac14\\left[\\tfrac{x^{2}}2+2xy\\right]_0^2=\\tfrac{2+4y}4=y+\\tfrac12,\\quad0\\le{y}\\le1$$ Both are $0$ elsewhere.'],
 ['Check','$\\int_0^2\\tfrac{x+1}4\\,dx=\\tfrac{2+2}4=1$ and $\\int_0^1(y+\\tfrac12)\\,dy=\\tfrac12+\\tfrac12=1$.']
]},
{t:'p', text:'For example, $f_X(0)=\\tfrac14$ and $f_X(2)=\\tfrac34$. The density of $X$ triples across its range, because the joint density grows with $x$.'},
{t:'box', kind:'err', hd:'Common error', html:'Integrate over $x$ for $f_X$. The result is then a function of $y$, which is $f_Y$.'},

{t:'h3', text:'A region between curves'},
{t:'p', text:'This example finds both marginals on a region bounded by a parabola and a line. The horizontal slice has limits that are values of $x$ written in terms of $y$.'},
{t:'fig', svg:()=>narrow(figCurve(),56), cap:'$f_{X,Y}=6$ between $y=x^{2}$ and $y=x$. A vertical slice (blue) gives $f_X$, a horizontal slice (violet) gives $f_Y$.', short:'A region between a parabola and a line.'},
{t:'ex', hd:'Example 5.10 — a region between curves', rows:[
 ['Given','$f_{X,Y}=6$ for $x^{2}\\le y\\le x$, and $0$ otherwise. The two curves meet at $x=0$ and $x=1$.'],
 ['Find','$f_X$ and $f_Y$.'],
 ['Method','For the vertical slice at $x$, read $y$ between the two curves. For the horizontal slice at $y$, solve each curve for $x$.'],
 ['Solution','At a fixed $x$ in $[0,1]$, $y$ runs from the parabola to the line. $$f_X(x)=\\int_{y=x^{2}}^{x}6\\,dy=6(x-x^{2}),\\quad0\\le{x}\\le1$$ At a fixed $y$ in $[0,1]$, the line $y=x$ gives the left edge $x=y$. The parabola $y=x^{2}$ gives the right edge $x=\\sqrt{y}$. $$f_Y(y)=\\int_{x=y}^{\\sqrt{y}}6\\,dx=6(\\sqrt{y}-y),\\quad0\\le{y}\\le1$$ Both marginals are $0$ outside $[0,1]$.'],
 ['Check','$\\int_0^16(x-x^{2})\\,dx=6\\left(\\tfrac12-\\tfrac13\\right)=1$ and $\\int_0^16(\\sqrt{y}-y)\\,dy=6\\left(\\tfrac23-\\tfrac12\\right)=1$.']
]},
{t:'p', text:'For example, $f_X(\\tfrac12)=6\\cdot\\tfrac14=\\tfrac32$ and $f_Y(\\tfrac14)=6\\left(\\tfrac12-\\tfrac14\\right)=\\tfrac32$.'},
{t:'box', kind:'err', hd:'Common error', html:'Use $x$ from $x^{2}$ to $x$ for $f_Y$. At a fixed $y$ the limits are values of $x$, written in terms of $y$.'},

{t:'h3', text:'Marginal densities around us'},
{t:'box', kind:'def', hd:'One variable at a time', html:'Each curve is the density of one number of the pair, after the other has been integrated out.'},
...gallery(g55),
{t:'box', kind:'warn', hd:'The shape changes', html:'A constant joint density need not give constant marginals, as the disc and the job show.'},

/* ---------------------------------------------------------------- 5.6 */
{t:'h2', num:'5.6', text:'Independent random variables'},

{t:'h3', text:'Independent random variables'},
{t:'p', text:'Chapter 1 called two events independent when $P(A\\cap B)=P(A)P(B)$. Two random variables are independent when every event about $X$ and every event about $Y$ multiply in this way.'},
{t:'eqbox', cap:'Independent: for all $x$ and $y$', tex:'\\begin{aligned}P_{X,Y}(x,y)&=P_X(x)\\,P_Y(y)\\quad\\text{(discrete)}\\\\f_{X,Y}(x,y)&=f_X(x)\\,f_Y(y)\\quad\\text{(continuous)}\\end{aligned}'},
{t:'p', text:'For a discrete pair the events are $\\{X=x\\}$ and $\\{Y=y\\}$, and their intersection has probability $P_{X,Y}(x,y)$. For a continuous pair the same rule is written with the densities.'},
{t:'box', kind:'def', hd:'Independent random variables', html:'$X$ and $Y$ are <b>independent</b> when the product rule holds for <b>all</b> $x$ and $y$, including the points outside the support.'},
{t:'fig', svg:()=>narrow(figIndepTable(),56), cap:'An independent joint PMF: every cell is its row sum times its column sum.', short:'An independent joint PMF.'},
{t:'eq', tex:'0.4\\times0.3=0.12,\\quad0.4\\times0.7=0.28,\\quad0.6\\times0.3=0.18,\\quad0.6\\times0.7=0.42'},
{t:'box', kind:'warn', hd:'From marginals to a joint model', html:'For independent variables, and only then, the marginals fix the joint model: multiply them.'},
{t:'p', text:'For example, the cell $(0,1)$ of the table is $P_X(0)P_Y(1)=0.4\\times0.7=0.28$. All four cells match, so this $X$ and $Y$ are independent.'},
{t:'box', kind:'err', hd:'Common error', html:'Check the product rule at a few points and conclude independence. The rule must hold at every pair $(x,y)$.'},

{t:'h3', text:'Are the picks independent?'},
{t:'p', text:'This example tests the product rule on the two picks. One failing cell settles the question.'},
{t:'fig', svg:()=>narrow(figPicksDep(),60), cap:'The two picks with their margins. The red cell $(2,0)$ is empty, though its row and column are not.', short:'The two picks with margins.'},
{t:'ex', hd:'Example 5.11 — are the picks independent?', rows:[
 ['Given','The two picks of Example 5.2, with $P_X=(0.04,0.32,0.64)$ and $P_Y=(0.2,0.16,0.64)$ at $0,1,2$.'],
 ['Find','Whether $X$ and $Y$ are independent.'],
 ['Method','Look for a cell where $P_{X,Y}(x,y)\\ne P_X(x)P_Y(y)$. A cell that is $0$ in a row and a column that are not $0$ fails at once.'],
 ['Solution','Two successes leave no failure, so $(2,0)$ cannot occur. $$P_{X,Y}(2,0)=0\\ne{P_X(2)}\\,P_Y(0)=0.64\\times0.2=0.128$$ So $X$ and $Y$ are dependent.'],
 ['Check','Other cells fail too: $P_X(0)P_Y(0)=0.04\\times0.2=0.008\\ne0.04$, and $P_X(2)P_Y(2)=0.64^{2}=0.4096\\ne0.64$.']
]},
{t:'box', kind:'warn', hd:'Prove or disprove', html:'One cell is enough to disprove independence. To prove it, every cell must match, as in the independent table above.'},
{t:'box', kind:'err', hd:'Common error', html:'Check one cell that matches and conclude independence. One match proves nothing.'},

{t:'h3', text:'An independent density'},
{t:'p', text:'This example tests independence of a continuous pair. Find both marginals, then compare their product with the joint PDF.'},
{t:'fig', svg:()=>narrow(figIndepPdf(),76), cap:'The marginals of $f_{X,Y}=\\tfrac32x^{2}$ on $[0,1]\\times[0,2]$: left $f_X=3x^{2}$, right $f_Y=\\tfrac12$.', short:'Marginals of an independent density.'},
{t:'ex', hd:'Example 5.12 — an independent density', rows:[
 ['Given','$f_{X,Y}(x,y)=\\tfrac32x^{2}$ for $0\\le x\\le1$, $0\\le y\\le2$, and $0$ otherwise.'],
 ['Find','Whether $X$ and $Y$ are independent.'],
 ['Method','Integrate out each variable for the marginals. Then compare $f_X(x)f_Y(y)$ with $f_{X,Y}(x,y)$ at every point, inside and outside the rectangle.'],
 ['Solution','For $f_X$, integrate over $y$ from $0$ to $2$. For $f_Y$, integrate over $x$ from $0$ to $1$. $$\\begin{aligned}f_X(x)&=\\int_0^2\\tfrac32x^{2}\\,dy=3x^{2},\\quad0\\le{x}\\le1\\\\f_Y(y)&=\\int_0^1\\tfrac32x^{2}\\,dx=\\left[\\tfrac{x^{3}}2\\right]_0^1=\\tfrac12,\\quad0\\le{y}\\le2\\end{aligned}$$ On the rectangle $f_Xf_Y=3x^{2}\\cdot\\tfrac12=\\tfrac32x^{2}=f_{X,Y}$. Outside it one marginal is $0$, and so is $f_{X,Y}$. So $X$ and $Y$ are independent.'],
 ['Check','The joint PDF has volume $\\int_0^1\\int_0^2\\tfrac32x^{2}\\,dy\\,dx=\\int_0^13x^{2}\\,dx=1$. Each marginal has area $1$.']
]},
{t:'p', text:'For example, independence gives $P(X\\le\\tfrac12,\\,Y\\le1)=P(X\\le\\tfrac12)P(Y\\le1)=\\tfrac18\\cdot\\tfrac12=\\tfrac1{16}$. Here $P(X\\le\\tfrac12)=\\int_0^{1/2}3x^{2}\\,dx=\\tfrac18$.'},
{t:'box', kind:'err', hd:'Common error', html:'Check the formulas on the rectangle only. The product rule must hold at every $(x,y)$, including the points outside the support.'},

{t:'h3', text:'Independence and the shape of the support'},
{t:'p', text:'A density whose formula is a product of a function of $x$ and a function of $y$ can still be dependent. The support decides it.'},
{t:'fig', svg:()=>narrow(figSupport(),56), cap:'The slot model. At the red point both marginals are positive, so $f_Xf_Y>0$, yet $f_{X,Y}=0$.', short:'A product formula on a triangle.'},
{t:'p', text:'Take the slot model, constant on the triangle $0\\le y\\le x\\le2$. Its marginals from Example 5.8 multiply to a function that is positive on the whole square.'},
{t:'eq', tex:'f_X(x)\\,f_Y(y)=\\tfrac x2\\cdot\\tfrac{2-y}2=\\tfrac{x(2-y)}4\\quad\\text{on }[0,2]^{2}'},
{t:'p', text:'At $(0.5,1.5)$ the product is $\\tfrac{0.5\\times0.5}{4}=\\tfrac1{16}$. The point lies above the line $y=x$, so $f_{X,Y}(0.5,1.5)=0$. So $X$ and $Y$ are dependent.'},
{t:'box', kind:'warn', hd:'Every pair of possible values', html:'The product $f_Xf_Y$ is positive at every pair of a possible $x$ and a possible $y$. A support that misses some of these pairs shows dependence. When both ranges are intervals, the pairs form a rectangle with sides parallel to the axes.'},
{t:'p', text:'For example, $f_{X,Y}=8xy$ on $0\\le y\\le x\\le1$ looks like a product. Its support is a triangle, since $y\\le x$ ties the two, so $X$ and $Y$ are dependent.'},
{t:'box', kind:'err', hd:'Common error', html:'Call a density independent because its formula factorises. The support must also pair every possible $x$ with every possible $y$. Here that means a rectangle with sides parallel to the axes.'},

{t:'h3', text:'Two independent lifetimes'},
{t:'p', text:'This example builds a joint model from two marginals. Independence makes the joint density their product.'},
{t:'figrow', n:2, items:[
 {svg:()=>figLife({frame:0}), cap:'Frame 1: the event $X>Y$, below the line $y=x$.', short:'The event X > Y.'},
 {svg:()=>figLife({frame:1}), cap:'Frame 2: the event $\\min(X,Y)>2$, both lifetimes beyond $2$ years.', short:'The event min(X,Y) > 2.'}
]},
{t:'ex', hd:'Example 5.13 — two independent lifetimes', rows:[
 ['Given','Two lifetimes $X$ and $Y$ in years are independent. Each is exponential, with means $2$ and $4$ years.'],
 ['Find','$f_{X,Y}$, $P(X>Y)$ and $P(\\min(X,Y)>2)$.'],
 ['Method','An exponential with mean $m$ has rate $\\lambda=1/m$. Multiply the two densities. Integrate over the region $X>Y$. The event $\\min(X,Y)>2$ means both lifetimes exceed $2$.'],
 ['Solution','The rates are $\\tfrac12$ and $\\tfrac14$. $$f_{X,Y}(x,y)=\\tfrac12e^{-x/2}\\cdot\\tfrac14e^{-y/4}=\\tfrac18e^{-x/2-y/4},\\quad{x},y\\ge0$$ For $X>Y$, fix $x$ and let $y$ run from $0$ to $x$. $$\\begin{aligned}\\int_{y=0}^{x}\\tfrac18e^{-x/2}e^{-y/4}\\,dy&=\\tfrac18e^{-x/2}\\cdot4\\left(1-e^{-x/4}\\right)\\\\&=\\tfrac12\\left(e^{-x/2}-e^{-3x/4}\\right)\\end{aligned}$$ Then integrate over $x$. $$P(X>Y)=\\int_0^\\infty\\tfrac12\\left(e^{-x/2}-e^{-3x/4}\\right)dx=\\tfrac12\\left(2-\\tfrac43\\right)=\\tfrac13$$ For the minimum, independence splits the event. $$P(\\min(X,Y)>2)=P(X>2)\\,P(Y>2)=e^{-1}e^{-1/2}=e^{-3/2}\\approx0.2231$$'],
 ['Check','The first part has the shorter mean life, so it tends to fail first: $P(X>Y)=\\tfrac13<\\tfrac12$. Then $P(Y>X)=\\tfrac23$.']
]},
{t:'box', kind:'err', hd:'Common error', html:'Use the means as rates. The rate is $1/\\text{mean}$: $\\tfrac12$ and $\\tfrac14$ per year.'},

{t:'h3', text:'Independence around us'},
{t:'box', kind:'def', hd:'Samples', html:'Each dot is one outcome of the pair. In an independent pair, the spread of $Y$ looks the same at every $x$.'},
...gallery(g56),
{t:'box', kind:'warn', hd:'Shape of the cloud', html:'A disc or a triangle limits $Y$ by $X$, so these pairs are dependent.'},

/* ---------------------------------------------------------------- 5.7 */
{t:'h2', num:'5.7', text:'Expected value of a function of two random variables'},

{t:'h3', text:'Expected value of a function of two'},
{t:'p', text:'A quantity computed from both numbers, such as an area $XY$ or a total $X+Y$, is a function $W=g(X,Y)$. Its expected value weights each value $g(x,y)$ by the joint model.'},
{t:'eqbox', cap:'Expected value of $g(X,Y)$', tex:'\\begin{aligned}E[g(X,Y)]&=\\sum_{x\\in S_X}\\sum_{y\\in S_Y}g(x,y)\\,P_{X,Y}(x,y)\\\\E[g(X,Y)]&=\\int_{-\\infty}^{\\infty}\\int_{-\\infty}^{\\infty}g(x,y)\\,f_{X,Y}(x,y)\\,dx\\,dy\\end{aligned}'},
{t:'p', text:'This is the two-variable form of $E[g(X)]=\\sum_x g(x)P_X(x)$ from Chapter 3. The PMF or PDF of $W$ itself is not needed.'},
{t:'fig', svg:()=>narrow(figG(),56), cap:'The two picks with the values of $g(X,Y)=X+Y$ at each point and their probabilities.', short:'The values of X + Y on the picks.'},
{t:'p', text:'For the picks with $g=x+y$, multiply each value by its probability and add.'},
{t:'eq', tex:'E[X+Y]=0(0.04)+1(0.16)+2(0.16)+4(0.64)=0+0.16+0.32+2.56=3.04'},
{t:'p', text:'For example, $XY$ is $0$, $0$, $1$ and $4$ at the four points. So $E[XY]=1(0.16)+4(0.64)=2.72$.'},
{t:'box', kind:'err', hd:'Common error', html:'Weight $xy$ by $P_X(x)P_Y(y)$ for a dependent pair. That gives $1.6\\times1.44=2.304$ for the picks, not $E[XY]=2.72$.'},

{t:'h3', text:'Linearity of the expected value'},
{t:'p', text:'A sum inside the expected value splits into a sum of expected values. The proof splits the double sum, or the double integral, term by term.'},
{t:'eqbox', cap:'Linearity', tex:'E\\left[\\sum_{i=1}^{n}a_ig_i(X,Y)\\right]=\\sum_{i=1}^{n}a_i\\,E[g_i(X,Y)]'},
{t:'p', text:'With $g_1=x$ and $g_2=y$, linearity gives the rule for a sum. The step $\\sum_x\\sum_y xP_{X,Y}(x,y)=\\sum_x xP_X(x)$ uses the marginal sum of Section 5.3.'},
{t:'eqbox', cap:'A sum', tex:'E[X+Y]=E[X]+E[Y]\\quad\\text{for any pair with finite means}'},
{t:'fig', svg:()=>narrow(figPicksTable(),60), cap:'The two picks. Their margins give $E[X]=1.6$ and $E[Y]=1.44$.', short:'The picks with their margins.'},
{t:'eq', tex:'\\begin{aligned}E[X]&=0(0.04)+1(0.32)+2(0.64)=1.6\\\\E[Y]&=0(0.2)+1(0.16)+2(0.64)=1.44\\end{aligned}'},
{t:'p', text:'The picks are dependent, and still $E[X]+E[Y]=1.6+1.44=3.04=E[X+Y]$. Linearity needs no condition on the pair.'},
{t:'p', text:'For example, $E[3X-Y]=3E[X]-E[Y]=3(1.6)-1.44=3.36$.'},
{t:'box', kind:'err', hd:'Common error', html:'Think that $E[X+Y]=E[X]+E[Y]$ needs independence. It holds for every pair.'},

{t:'h3', text:'Variance of a sum'},
{t:'p', text:'The variance of a sum is not always the sum of the variances. A third term measures how the two numbers move together.'},
{t:'p', text:'The mean of $X+Y$ is $\\mu_X+\\mu_Y$, by linearity. So the deviation of $X+Y$ from its mean is the sum of the two deviations.'},
{t:'eq', tex:'(X+Y)-(\\mu_X+\\mu_Y)=(X-\\mu_X)+(Y-\\mu_Y)'},
{t:'p', text:'Square the deviation, expand the square, then take the expected value of each term by linearity.'},
{t:'eq', tex:'\\begin{aligned}\\operatorname{Var}[X+Y]&=E\\left[\\left((X-\\mu_X)+(Y-\\mu_Y)\\right)^{2}\\right]\\\\&=E[(X-\\mu_X)^{2}]+E[(Y-\\mu_Y)^{2}]+2E[(X-\\mu_X)(Y-\\mu_Y)]\\end{aligned}'},
{t:'eqbox', cap:'Variance of a sum', tex:'\\operatorname{Var}[X+Y]=\\operatorname{Var}[X]+\\operatorname{Var}[Y]+2E[(X-\\mu_X)(Y-\\mu_Y)]'},
{t:'box', kind:'def', hd:'Cross term', html:'The last expected value, $E[(X-\\mu_X)(Y-\\mu_Y)]$, is the <b>cross term</b>. It can be positive, negative or zero. Section 5.8 gives it a name.'},
{t:'p', text:'For the picks, find each second moment from the table, then use the shortcut $\\operatorname{Var}[X]=E[X^{2}]-\\mu_X^{2}$.'},
{t:'eq', tex:'\\begin{aligned}E[X^{2}]&=1(0.32)+4(0.64)=2.88,\\quad\\operatorname{Var}[X]=2.88-1.6^{2}=0.32\\\\E[Y^{2}]&=1(0.16)+4(0.64)=2.72,\\quad\\operatorname{Var}[Y]=2.72-1.44^{2}=0.6464\\\\E[(X+Y)^{2}]&=1(0.16)+4(0.16)+16(0.64)=11.04,\\quad\\operatorname{Var}[X+Y]=11.04-3.04^{2}=1.7984\\end{aligned}'},
{t:'fig', svg:()=>narrow(figStack(),62), cap:'For the picks, the two variances give only $0.9664$. The cross term brings the total to $1.7984$.', short:'The variance of a sum as a stack.'},
{t:'p', text:'The difference is twice the cross term: $1.7984-0.9664=0.832$, so the cross term is $0.416$. It is positive, because the two counts tend to be large together.'},
{t:'box', kind:'err', hd:'Common error', html:'Add the variances alone. For the picks that gives $0.32+0.6464=0.9664$ instead of $1.7984$.'},

{t:'h3', text:'Delivery time'},
{t:'p', text:'This example finds the expected value of a ratio of two independent discrete variables. It compares the answer with the ratio of the means.'},
{t:'fig', svg:()=>narrow(figTrip(),76), cap:'The distance $D$ of a delivery and the speed $V$ on the way, chosen independently of each other.', short:'Distance and speed of a delivery.'},
{t:'ex', hd:'Example 5.14 — delivery time', rows:[
 ['Given','$D\\in\\{3,6,12\\}$ km with probabilities $0.5,0.3,0.2$. $V\\in\\{30,60\\}$ km/h with probabilities $0.25,0.75$. $D$ and $V$ are independent, and the time is $T=60D/V$ min.'],
 ['Find','$E[T]$, and compare it with $60E[D]/E[V]$.'],
 ['Method','Independence gives $P_{D,V}(d,v)=P_D(d)P_V(v)$. The function $60d/v$ is a product of a function of $d$ and a function of $v$, so the double sum factors.'],
 ['Solution','Write the double sum and split it. $$\\begin{aligned}E[T]&=\\sum_d\\sum_v\\tfrac{60d}{v}P_D(d)P_V(v)\\\\&=60\\left(\\sum_ddP_D(d)\\right)\\left(\\sum_v\\tfrac{P_V(v)}{v}\\right)\\end{aligned}$$ The two factors are single sums. $$\\begin{aligned}E[D]&=3(0.5)+6(0.3)+12(0.2)=5.7\\\\E[1/V]&=\\tfrac{0.25}{30}+\\tfrac{0.75}{60}=\\tfrac1{120}+\\tfrac1{80}=\\tfrac1{48}\\end{aligned}$$ So $E[T]=60(5.7)/48=7.125$ min. For the comparison, $E[V]=30(0.25)+60(0.75)=52.5$ km/h. $$60E[D]/E[V]=60(5.7)/52.5\\approx6.514~\\text{min}$$ The factor $60$ turns hours into minutes.'],
 ['Check','List the six times $60d/v$: $6,3,12,6,24,12$ min, with probabilities $0.125,0.375,0.075,0.225,0.05,0.15$. Their weighted sum is $0.75+1.125+0.9+1.35+1.2+1.8=7.125$.']
]},
{t:'box', kind:'warn', hd:'The slow trips', html:'$1/V$ is larger at the slow speed. So $E[1/V]=\\tfrac1{48}$ exceeds $1/E[V]=\\tfrac1{52.5}$, and the slow trips pull $E[T]$ up.'},
{t:'box', kind:'err', hd:'Common error', html:'Take $E[g(X,Y)]$ as $g(E[X],E[Y])$. The two agree for a linear $g$ and differ in general.'},

{t:'h3', text:'Means and a product'},
{t:'p', text:'This example finds $E[X]$, $E[Y]$ and $E[XY]$ from a joint PDF by double integrals.'},
{t:'fig', svg:()=>narrow(figMean(),56), cap:'The support of $f_{X,Y}=\\tfrac{x+2y}4$ and the point $(E[X],E[Y])$.', short:'The mean point of a density.'},
{t:'ex', hd:'Example 5.15 — means and a product', rows:[
 ['Given','$f_{X,Y}(x,y)=\\tfrac{x+2y}4$ for $0\\le x\\le2$, $0\\le y\\le1$, and $0$ otherwise.'],
 ['Find','$E[X]$, $E[Y]$ and $E[XY]$.'],
 ['Method','Each is $E[g(X,Y)]$ with $g=x$, $y$ or $xy$. Integrate over $y$ first, then over $x$.'],
 ['Solution','For $E[X]$ the inner integral is $x$ times $f_X(x)=\\tfrac{x+1}4$. $$E[X]=\\int_0^2\\int_0^1x\\tfrac{x+2y}4\\,dy\\,dx=\\int_0^2\\tfrac{x^{2}+x}4\\,dx=\\tfrac14\\left(\\tfrac83+2\\right)=\\tfrac76$$ For $E[Y]$, the inner integral is $\\int_0^1y\\tfrac{x+2y}4\\,dy=\\tfrac14\\left(\\tfrac x2+\\tfrac23\\right)$. $$E[Y]=\\int_0^2\\tfrac14\\left(\\tfrac{x}2+\\tfrac23\\right)dx=\\tfrac14\\left(1+\\tfrac43\\right)=\\tfrac7{12}$$ For $E[XY]$, the same inner integral is multiplied by $x$. $$E[XY]=\\int_0^2\\tfrac{x}4\\left(\\tfrac{x}2+\\tfrac23\\right)dx=\\tfrac14\\left(\\tfrac43+\\tfrac43\\right)=\\tfrac23$$'],
 ['Check','$E[X]=\\tfrac76$ lies in $[0,2]$, and $E[Y]=\\tfrac7{12}$ lies in $[0,1]$. The density grows with $x$, so $E[X]$ lies right of the midpoint $1$.']
]},
{t:'box', kind:'err', hd:'Common error', html:'Write $E[XY]=E[X]E[Y]=\\tfrac{49}{72}$. The integral gives $\\tfrac23=\\tfrac{48}{72}$, so the two differ here.'},

{t:'h3', text:'Expected values of pairs around us'},
{t:'box', kind:'def', hd:'One number from two', html:'Area, power, total time and squared distance are each a function $g(X,Y)$.'},
...gallery(g57),
{t:'box', kind:'warn', hd:'Sums are special', html:'$E[X+Y]=E[X]+E[Y]$ always. A product or a ratio needs the joint model.'},

/* ---------------------------------------------------------------- 5.8 */
{t:'h2', num:'5.8', text:'Covariance, correlation and independence'},

{t:'h3', text:'Covariance'},
{t:'p', text:'The cross term of Section 5.7 measures how $X$ and $Y$ move together. It gets a name of its own.'},
{t:'eqbox', cap:'Covariance', tex:'\\operatorname{Cov}[X,Y]=E\\big[(X-\\mu_X)(Y-\\mu_Y)\\big]'},
{t:'box', kind:'def', hd:'Covariance', html:'The <b>covariance</b> of $X$ and $Y$ is the expected product of their deviations from their means.'},
{t:'p', text:'The sign of the product $(x-\\mu_X)(y-\\mu_Y)$ depends on the quadrant about the point $(\\mu_X,\\mu_Y)$. Above both means, or below both, it is positive. Above one and below the other, it is negative.'},
{t:'fig', svg:()=>narrow(figQuadrants(),52), cap:'Samples about the means. The product $(x-\\mu_X)(y-\\mu_Y)$ is positive in the quadrants marked $+$ and negative in those marked $-$.', short:'The sign of the covariance by quadrants.'},
{t:'p', text:'So a positive covariance says that $X$ above its mean tends to come with $Y$ above its mean. A negative covariance says that above tends to come with below.'},
{t:'p', text:'For example, the picks have $\\mu_X=1.6$ and $\\mu_Y=1.44$. Each of the four points gives a positive product.'},
{t:'eq', tex:'\\begin{aligned}\\operatorname{Cov}[X,Y]&=(-1.6)(-1.44)(0.04)+(-0.6)(-1.44)(0.16)+(-0.6)(-0.44)(0.16)+(0.4)(0.56)(0.64)\\\\&=0.09216+0.13824+0.04224+0.14336=0.416\\end{aligned}'},
{t:'box', kind:'warn', hd:'Units', html:'The covariance has the unit of $X$ times the unit of $Y$, such as mm·g for a length and a mass. Its size alone does not say how strong the tie is.'},
{t:'box', kind:'err', hd:'Common error', html:'Read a large covariance as a strong tie. Measuring the length in m instead of mm divides the covariance by $1000$, and the tie is unchanged.'},

{t:'h3', text:'Correlation and a shortcut'},
{t:'p', text:'Expanding the product gives a shorter way to compute the covariance. Use linearity and $E[X]=\\mu_X$, $E[Y]=\\mu_Y$.'},
{t:'eq', tex:'\\begin{aligned}\\operatorname{Cov}[X,Y]&=E[XY-\\mu_YX-\\mu_XY+\\mu_X\\mu_Y]\\\\&=E[XY]-\\mu_Y\\mu_X-\\mu_X\\mu_Y+\\mu_X\\mu_Y=E[XY]-\\mu_X\\mu_Y\\end{aligned}'},
{t:'eqbox', cap:'Correlation and the shortcut', tex:'r_{X,Y}=E[XY],\\qquad\\operatorname{Cov}[X,Y]=r_{X,Y}-\\mu_X\\mu_Y'},
{t:'box', kind:'def', hd:'Correlation', html:'$r_{X,Y}=E[XY]$ is the <b>correlation</b> of $X$ and $Y$. It is not the covariance, and it is not the correlation coefficient defined next.'},
{t:'fig', svg:()=>narrow(figQuadPicks(),56), cap:'The two picks with their means $\\mu_X=1.6$ and $\\mu_Y=1.44$ marked by lines.', short:'The picks with their means.'},
{t:'p', text:'For the picks, $r_{X,Y}=E[XY]=2.72$ from Section 5.7. Then $\\operatorname{Cov}[X,Y]=2.72-1.6\\times1.44=2.72-2.304=0.416$, as computed above.'},
{t:'p', text:'The variance of a sum of Section 5.7 now reads with the covariance in place of the cross term.'},
{t:'eqbox', cap:'Variance of a sum', tex:'\\operatorname{Var}[X+Y]=\\operatorname{Var}[X]+\\operatorname{Var}[Y]+2\\operatorname{Cov}[X,Y]'},
{t:'p', text:'When $X=Y$, the covariance is $E[(X-\\mu_X)^{2}]=\\operatorname{Var}[X]$, and the correlation is $E[X^{2}]$. For a voltage $X$ across a $1\\,\\Omega$ resistor, $E[X^{2}]$ is the average power.'},
{t:'p', text:'For example, $r_{X,Y}=6$, $\\mu_X=2$ and $\\mu_Y=3$ give $\\operatorname{Cov}[X,Y]=6-2\\times3=0$.'},
{t:'box', kind:'err', hd:'Common error', html:'Swap the names. The correlation is $r_{X,Y}=E[XY]$, and the covariance subtracts $\\mu_X\\mu_Y$ from it.'},

{t:'h3', text:'The correlation coefficient'},
{t:'p', text:'The covariance depends on the units. Dividing by both standard deviations gives a number with no units, which measures the strength of a straight-line tie.'},
{t:'eqbox', cap:'Correlation coefficient, both variances positive and finite', tex:'\\rho_{X,Y}=\\frac{\\operatorname{Cov}[X,Y]}{\\sqrt{\\operatorname{Var}[X]\\operatorname{Var}[Y]}}=\\frac{\\operatorname{Cov}[X,Y]}{\\sigma_X\\sigma_Y},\\qquad-1\\le\\rho_{X,Y}\\le1'},
{t:'p', text:'The bounds come from standardised variables. Let $U=(X-\\mu_X)/\\sigma_X$ and $V=(Y-\\mu_Y)/\\sigma_Y$. Then $E[U^{2}]=E[V^{2}]=1$ and $E[UV]=\\rho_{X,Y}$.'},
{t:'p', text:'The expected value of a square is never negative. Expand $(U-V)^{2}$ and $(U+V)^{2}$ with linearity.'},
{t:'eq', tex:'\\begin{aligned}0\\le E[(U-V)^{2}]&=1-2\\rho_{X,Y}+1=2-2\\rho_{X,Y}\\quad\\Rightarrow\\quad\\rho_{X,Y}\\le1\\\\0\\le E[(U+V)^{2}]&=1+2\\rho_{X,Y}+1=2+2\\rho_{X,Y}\\quad\\Rightarrow\\quad\\rho_{X,Y}\\ge-1\\end{aligned}'},
{t:'p', text:'Equality $\\rho_{X,Y}=1$ needs $E[(U-V)^{2}]=0$, so $U=V$ with probability $1$. Then $Y$ is a linear function of $X$ with a positive slope. $\\rho_{X,Y}=-1$ gives a negative slope.'},
{t:'p', text:'A linear change of each variable scales the covariance. The shifts $b$ and $d$ drop out of the deviations.'},
{t:'eq', tex:'\\operatorname{Cov}[aX+b,cY+d]=E[a(X-\\mu_X)\\,c(Y-\\mu_Y)]=ac\\,\\operatorname{Cov}[X,Y]'},
{t:'p', text:'The standard deviations become $\\lvert a\\rvert\\sigma_X$ and $\\lvert c\\rvert\\sigma_Y$. For $ac\\ne0$, divide.'},
{t:'eqbox', cap:'Linear change, $ac\\ne0$', tex:'\\rho_{aX+b,\\,cY+d}=\\frac{ac\\,\\operatorname{Cov}[X,Y]}{\\lvert a\\rvert\\lvert c\\rvert\\sigma_X\\sigma_Y}=\\operatorname{sign}(ac)\\,\\rho_{X,Y}'},
{t:'p', text:'So a change of units keeps $\\rho$, and a change of sign in one variable flips it. If $ac=0$, one variable is a constant, its variance is $0$, and $\\rho$ is undefined.'},
{t:'p', text:'If $Y=aX+b$ with $a\\ne0$, then $\\operatorname{Cov}[X,Y]=a\\operatorname{Var}[X]$ and $\\sigma_Y=\\lvert a\\rvert\\sigma_X$. So $\\rho_{X,Y}=a/\\lvert a\\rvert=\\pm1$, with the sign of $a$. If $a=0$, $Y$ is constant and $\\rho$ is undefined.'},
{t:'figrow', n:2, items:[
 {svg:()=>figRho({frame:0}), cap:'Frame 1: $\\rho=-1$. Every sample lies on a falling line.', short:'Samples with rho = -1.'},
 {svg:()=>figRho({frame:1}), cap:'Frame 2: $\\rho=-0.8$. The cloud leans down.', short:'Samples with rho = -0.8.'}
]},
{t:'figrow', n:2, items:[
 {svg:()=>figRho({frame:2}), cap:'Frame 3: $\\rho=0$. The cloud leans neither way.', short:'Samples with rho = 0.'},
 {svg:()=>figRho({frame:3}), cap:'Frame 4: $\\rho=0.8$. The cloud leans up.', short:'Samples with rho = 0.8.'}
]},
{t:'fig', svg:()=>narrow(figRho({frame:4}),40), cap:'Frame 5: $\\rho=1$. Every sample lies on a rising line.', short:'Samples with rho = 1.'},
{t:'p', text:'For example, $\\rho_{X,Y}=0.5$, $U=-2X$ and $V=3Y+1$ give $ac=-6<0$. So $\\rho_{U,V}=-0.5$: the size stays and the sign flips.'},
{t:'box', kind:'err', hd:'Common error', html:'Expect $\\rho$ to change with the units, as the covariance does. Scaling by a positive factor leaves $\\rho$ unchanged.'},

{t:'h3', text:'Two correlation coefficients'},
{t:'p', text:'This example computes $r_{X,Y}$, the covariance and $\\rho_{X,Y}$ for a discrete pair and for a continuous pair.'},
{t:'figrow', n:2, items:[
 {svg:()=>figRhoEx({frame:0}), cap:'Frame 1: the two picks, with their means marked.', short:'The picks with their means.'},
 {svg:()=>figRhoEx({frame:1}), cap:'Frame 2: the slot model $f_{X,Y}=\\tfrac12$ on $0\\le y\\le x\\le2$, with its means.', short:'The slot model with its means.'}
]},
{t:'ex', hd:'Example 5.16 — two correlation coefficients', rows:[
 ['Given','The two picks of Example 5.2. The slot model $f_{X,Y}=\\tfrac12$ on $0\\le y\\le x\\le2$, with $f_X=x/2$ and $f_Y=(2-y)/2$ on $[0,2]$.'],
 ['Find','$r_{X,Y}$, $\\operatorname{Cov}[X,Y]$ and $\\rho_{X,Y}$ for each.'],
 ['Method','Find the means and second moments from the marginals, and $r_{X,Y}=E[XY]$ from the joint model. Then use $\\operatorname{Cov}=r-\\mu_X\\mu_Y$ and divide by both standard deviations.'],
 ['Solution','For the picks, Section 5.7 gave $r_{X,Y}=2.72$, $\\operatorname{Var}[X]=0.32$ and $\\operatorname{Var}[Y]=0.6464$. $$\\begin{aligned}\\operatorname{Cov}[X,Y]&=2.72-(1.6)(1.44)=0.416\\\\\\rho_{X,Y}&=\\tfrac{0.416}{\\sqrt{0.32\\times0.6464}}\\approx\\tfrac{0.416}{0.4548}\\approx0.9147\\end{aligned}$$ For the slot model, use the marginals for the moments. $$\\begin{aligned}E[X]&=\\int_0^2x\\cdot\\tfrac{x}2\\,dx=\\tfrac43,\\quad{E[X^{2}]}=\\int_0^2x^{2}\\cdot\\tfrac{x}2\\,dx=2\\\\E[Y]&=\\int_0^2y\\cdot\\tfrac{2-y}2\\,dy=\\tfrac23,\\quad{E[Y^{2}]}=\\int_0^2y^{2}\\cdot\\tfrac{2-y}2\\,dy=\\tfrac23\\end{aligned}$$ So $\\operatorname{Var}[X]=2-\\tfrac{16}9=\\tfrac29$ and $\\operatorname{Var}[Y]=\\tfrac23-\\tfrac49=\\tfrac29$. The correlation needs the joint PDF. $$r_{X,Y}=\\int_0^2\\int_0^x\\tfrac{xy}2\\,dy\\,dx=\\int_0^2\\tfrac{x^{3}}4\\,dx=1$$ Then $\\operatorname{Cov}[X,Y]=1-\\tfrac43\\cdot\\tfrac23=\\tfrac19$ and $\\rho_{X,Y}=\\tfrac{1/9}{2/9}=\\tfrac12$.'],
 ['Check','Both coefficients lie in $[-1,1]$, and both are positive. In each pair a large $X$ allows, and favours, a large $Y$.']
]},
{t:'box', kind:'err', hd:'Common error', html:'Use $r$ as the covariance. In the slot model $r_{X,Y}=1$ but $\\operatorname{Cov}[X,Y]=\\tfrac19$.'},

{t:'h3', text:'Independent implies uncorrelated'},
{t:'p', text:'Independence makes the expected value of a product split into a product of expected values. The proof uses the product rule inside the double integral.'},
{t:'eq', tex:'\\begin{aligned}E[g(X)h(Y)]&=\\int\\!\\!\\int g(x)h(y)f_X(x)f_Y(y)\\,dx\\,dy\\\\&=\\left(\\int g(x)f_X(x)\\,dx\\right)\\left(\\int h(y)f_Y(y)\\,dy\\right)=E[g(X)]\\,E[h(Y)]\\end{aligned}'},
{t:'p', text:'The same steps work with sums for a discrete pair. With $g(x)=x$ and $h(y)=y$, three results follow.'},
{t:'eqbox', cap:'Independent $X$, $Y$', tex:'r_{X,Y}=\\mu_X\\mu_Y,\\qquad\\operatorname{Cov}[X,Y]=0,\\qquad\\operatorname{Var}[X+Y]=\\operatorname{Var}[X]+\\operatorname{Var}[Y]'},
{t:'box', kind:'def', hd:'Uncorrelated and orthogonal', html:'$X$ and $Y$ are <b>uncorrelated</b> when $\\operatorname{Cov}[X,Y]=0$. They are <b>orthogonal</b> when $r_{X,Y}=0$.'},
{t:'fig', svg:()=>narrow(figIndepCloud(),52), cap:'Samples of an independent pair with the two means marked. The cloud leans neither way.', short:'Samples of an independent pair.'},
{t:'p', text:'Independent variables are uncorrelated. They are orthogonal only when $\\mu_X\\mu_Y=0$, that is, when a mean is $0$.'},
{t:'p', text:'For example, independent $X$ and $Y$ with means $2$ and $3$ have $r_{X,Y}=2\\times3=6$ and $\\operatorname{Cov}[X,Y]=0$.'},
{t:'box', kind:'err', hd:'Common error', html:'Call independent variables orthogonal. Orthogonal means $r_{X,Y}=0$, and here $r_{X,Y}=\\mu_X\\mu_Y$, which is $0$ only when a mean is $0$.'},

{t:'h3', text:'Uncorrelated does not imply independent'},
{t:'p', text:'Independence gives zero covariance. The reverse step fails, and orthogonal pairs need not be uncorrelated. Three pairs show this.'},
{t:'figrow', n:2, items:[
 {svg:()=>figUncorr({frame:0}), cap:'Frame 1: four points, $\\tfrac14$ each.', short:'Four points.'},
 {svg:()=>figUncorr({frame:1}), cap:'Frame 2: two points, $\\tfrac12$ each.', short:'Two points.'}
]},
{t:'fig', svg:()=>narrow(figUncorr({frame:2}),40), cap:'Frame 3: the cosine and sine of a random phase. Every sample lies on the unit circle.', short:'Cosine and sine of a random phase.'},
{t:'p', text:'Take the four points $(\\pm1,0)$ and $(0,\\pm1)$, each with probability $\\tfrac14$. The means are $0$ by symmetry. At every point one coordinate is $0$, so $XY=0$.'},
{t:'eq', tex:'r_{X,Y}=E[XY]=0,\\qquad\\operatorname{Cov}[X,Y]=0-0\\cdot0=0'},
{t:'p', text:'Yet the product rule fails. $P_X(1)=\\tfrac14$ from the point $(1,0)$, and $P_Y(0)=\\tfrac12$ from $(1,0)$ and $(-1,0)$.'},
{t:'eq', tex:'P_{X,Y}(1,0)=\\tfrac14\\ne P_X(1)\\,P_Y(0)=\\tfrac14\\cdot\\tfrac12=\\tfrac18'},
{t:'p', text:'So the pair is uncorrelated and dependent. When $X=1$, $Y$ must be $0$.'},
{t:'p', text:'Now take $(1,0)$ and $(0,1)$, each with probability $\\tfrac12$. Again $XY=0$ at both points, so $r_{X,Y}=0$ and the pair is orthogonal. But $\\mu_X=\\mu_Y=\\tfrac12$.'},
{t:'eq', tex:'\\operatorname{Cov}[X,Y]=0-\\tfrac12\\cdot\\tfrac12=-\\tfrac14,\\qquad\\operatorname{Var}[X]=\\operatorname{Var}[Y]=\\tfrac14,\\qquad\\rho_{X,Y}=\\frac{-1/4}{1/4}=-1'},
{t:'p', text:'Here $Y=1-X$, a line with slope $-1$, so $\\rho_{X,Y}=-1$ as the rule for a line above predicts.'},
{t:'p', text:'Last, let $\\Theta$ be uniform on $(0,1)$, with $X=\\cos2\\pi\\Theta$ and $Y=\\sin2\\pi\\Theta$. Each mean is an integral of a cosine or a sine over a full period, so $\\mu_X=\\mu_Y=0$.'},
{t:'eq', tex:'r_{X,Y}=\\int_0^1\\cos2\\pi\\theta\\,\\sin2\\pi\\theta\\,d\\theta=\\int_0^1\\tfrac12\\sin4\\pi\\theta\\,d\\theta=0,\\qquad\\operatorname{Cov}[X,Y]=0'},
{t:'p', text:'Yet $X^{2}+Y^{2}=1$ for every outcome. Both $X>0.9$ and $Y>0.9$ cannot happen, since $0.81+0.81>1$. Each alone has probability about $0.1436$, so the product of the two is about $0.02061\\ne0$.'},
{t:'box', kind:'warn', hd:'Two kinds of orthogonal', html:'Two signals are called orthogonal when the time integral of their product is $0$. Here $r_{X,Y}$ is an expected value: it averages over outcomes of the experiment, not over time.'},
{t:'box', kind:'err', hd:'Common error', html:'Conclude independence from $\\operatorname{Cov}[X,Y]=0$. The covariance sees only a straight-line tie. The four points and the circle are uncorrelated and dependent.'},

{t:'h3', text:'A signal in noise'},
{t:'p', text:'This example finds how closely a noisy observation follows a signal. The answer is a correlation coefficient, and it fixes the signal-to-noise ratio.'},
{t:'fig', svg:()=>narrow(figSignal(),52), cap:'Samples of the signal $X$ and the observation $Y=X+Z$, with $\\sigma_X=3$ V and $\\sigma_Z=4$ V.', short:'A signal and its noisy observation.'},
{t:'ex', hd:'Example 5.17 — a signal in noise', rows:[
 ['Given','$Y=X+Z$. The signal $X$ and the noise $Z$ are independent, both have mean $0$, $\\sigma_X=3$ V and $\\sigma_Z=4$ V.'],
 ['Find','$\\operatorname{Cov}[X,Y]$, $\\rho_{X,Y}$ and the signal-to-noise ratio $\\Gamma=E[X^{2}]/E[Z^{2}]$, the last from $\\rho_{X,Y}$.'],
 ['Method','Use the shortcut $\\operatorname{Cov}=E[XY]-\\mu_X\\mu_Y$ with zero means. Independence gives $E[XZ]=E[X]E[Z]=0$ and makes the variances add.'],
 ['Solution','The means are $0$, and $\\mu_Y=0+0=0$. So the covariance is $E[XY]$. $$\\begin{aligned}\\operatorname{Cov}[X,Y]&=E[X(X+Z)]=E[X^{2}]+E[X]E[Z]\\\\&=\\sigma_X^{2}+0=9~\\text{V}^{2}\\end{aligned}$$ The variances add because $\\operatorname{Cov}[X,Z]=0$. $$\\operatorname{Var}[Y]=\\sigma_X^{2}+\\sigma_Z^{2}=9+16=25,\\qquad\\sigma_Y=5~\\text{V}$$ $$\\rho_{X,Y}=\\tfrac{\\operatorname{Cov}[X,Y]}{\\sigma_X\\sigma_Y}=\\tfrac{9}{3\\times5}=0.6$$ With zero means, $E[X^{2}]=\\sigma_X^{2}$ and $E[Z^{2}]=\\sigma_Z^{2}$. Square $\\rho$ and take its complement. $$\\rho^{2}=\\tfrac{\\sigma_X^{2}}{\\sigma_X^{2}+\\sigma_Z^{2}},\\qquad1-\\rho^{2}=\\tfrac{\\sigma_Z^{2}}{\\sigma_X^{2}+\\sigma_Z^{2}}$$ Their ratio is the signal-to-noise ratio. $$\\Gamma=\\tfrac{\\sigma_X^{2}}{\\sigma_Z^{2}}=\\tfrac{\\rho^{2}}{1-\\rho^{2}}=\\tfrac{0.36}{0.64}=\\tfrac9{16}$$'],
 ['Check','Directly, $\\Gamma=9/16$ from the two variances. No model of the noise beyond its mean and variance was used.']
]},
{t:'box', kind:'err', hd:'Common error', html:'Add standard deviations, $\\sigma_Y=3+4=7$ V. Variances add for independent terms, not standard deviations. The wrong value gives $\\rho=9/21\\approx0.4286$.'},

{t:'h3', text:'Correlation around us'},
{t:'box', kind:'def', hd:'A straight line', html:'$\\rho=\\pm1$ puts every sample on one line. The sign is the sign of the slope.'},
...gallery(g58),
{t:'box', kind:'warn', hd:'Zero is not independence', html:'$\\rho$ measures a straight-line tie only. The circle has $\\rho=0$ and a strong tie.'},

/* ---------------------------------------------------------------- 5.9 */
{t:'h2', num:'5.9', text:'Summary'},

{t:'h3', text:'From a joint model to correlation'},
{t:'p', text:'A problem in this chapter uses its tools in a fixed order. The figure lists them, and the method below states the order.'},
{t:'fig', svg:()=>narrow(figChain(),56), cap:'The tools of the chapter, in the order a problem uses them. Each box names its sections.', short:'From a joint model to correlation.'},
{t:'ol', items:[
 'Draw the support and write the joint model, with its constant from total probability $1$.',
 'Sum or integrate for events and for marginals, with limits read from the figure.',
 'Test the product rule at every point, and look at the shape of the support.',
 'Find the means and $E[XY]$, then $\\operatorname{Cov}[X,Y]$ and $\\rho_{X,Y}$.'
]},
{t:'box', kind:'warn', hd:'Check', html:'The model is not negative and totals $1$. Each marginal totals $1$. $\\lvert\\rho_{X,Y}\\rvert\\le1$.'},
{t:'p', text:'For example, take $f_{X,Y}=1$ on the unit square. Both marginals are $1$ on $[0,1]$ and their product is the joint PDF, so the pair is independent. Then $r_{X,Y}=\\tfrac12\\cdot\\tfrac12=\\tfrac14$ and $\\operatorname{Cov}[X,Y]=0$.'},

{t:'h3', text:'Discrete and continuous side by side'},
{t:'p', text:'Each result of the chapter has a discrete form with sums and a continuous form with integrals. The table sets them side by side.'},
{t:'table', cap:'The discrete and continuous forms of the results of Sections 5.1 to 5.8. The independence row must hold for all $x$ and $y$.', short:'Discrete and continuous side by side.', head:['Result','Discrete','Continuous'], rows:[
 ['Joint model','$P_{X,Y}(x,y)=P(X=x,Y=y)$','$F_{X,Y}(x,y)=\\int_{-\\infty}^{x}\\int_{-\\infty}^{y}f_{X,Y}(u,v)\\,dv\\,du$'],
 ['Event $A$','$\\sum_{(x,y)\\in A}P_{X,Y}(x,y)$','$\\iint_{A}f_{X,Y}(x,y)\\,dx\\,dy$'],
 ['Marginal of $X$','$P_X(x)=\\sum_{y}P_{X,Y}(x,y)$','$f_X(x)=\\int f_{X,Y}(x,y)\\,dy$'],
 ['Independent','$P_{X,Y}=P_XP_Y$','$f_{X,Y}=f_Xf_Y$'],
 ['$E[g(X,Y)]$','$\\sum_{x}\\sum_{y}g(x,y)P_{X,Y}(x,y)$','$\\iint g(x,y)f_{X,Y}(x,y)\\,dx\\,dy$']
]},
{t:'p', text:'Two results hold for both kinds in the same form: $\\operatorname{Cov}[X,Y]=E[XY]-\\mu_X\\mu_Y$ and $\\operatorname{Var}[X+Y]=\\operatorname{Var}[X]+\\operatorname{Var}[Y]+2\\operatorname{Cov}[X,Y]$. The coefficient $\\rho_{X,Y}=\\operatorname{Cov}[X,Y]/(\\sigma_X\\sigma_Y)$ needs both variances positive.'},

{t:'h3', text:'Quick check'},
{t:'p', text:'Each question needs no calculation on paper. The answer and its reason follow the question.'},
{t:'q', n:'1', text:'Joint CDF. For any pair, what is $F_{X,Y}(\\infty,\\infty)$?', ans:'$1$. Both conditions always hold.'},
{t:'q', n:'2', text:'A table. With $x$ in the rows, what is the sum of a row of a joint PMF table?', ans:'$P_X(x)$. It adds over every $y$ at one $x$.'},
{t:'q', n:'3', text:'Marginals. Do the two marginal PMFs fix the joint PMF?', ans:'Not in general. Different tables can share their margins.'},
{t:'q', n:'4', text:'A triangle. $f_{X,Y}=cx$ on $0\\le y\\le x\\le1$. Is the pair independent?', ans:'No. The support is not a rectangle.'},
{t:'q', n:'5', text:'A sum. For a dependent pair, what is $E[X+Y]$?', ans:'$E[X]+E[Y]$. Linearity needs no independence.'},
{t:'q', n:'6', text:'Zero covariance. $\\operatorname{Cov}[X,Y]=0$. Are $X$ and $Y$ independent?', ans:'Not necessarily. Four points on a diamond give a counterexample.'},

{t:'h3', text:'Summary of results'},
{t:'table', cap:'Summary of Chapter 5: multiple random variables.', short:'Summary of Chapter 5.', head:['Question','Result','Anchor'], rows:[
 ['What is the joint CDF, and how does it give a rectangle?','$F_{X,Y}(x,y)=P(X\\le x,Y\\le y)$. A rectangle $(x_1,x_2]\\times(y_1,y_2]$ has probability $F(x_2,y_2)-F(x_2,y_1)-F(x_1,y_2)+F(x_1,y_1)$.','YG 5.1'],
 ['What is the joint PMF?','$P_{X,Y}(x,y)=P(X=x,Y=y)$, not negative, summing to $1$. An event is the sum over its points.','YG 5.2'],
 ['How is a marginal PMF found?','$P_X(x)=\\sum_yP_{X,Y}(x,y)$. The marginals do not fix the joint PMF.','YG 5.3'],
 ['What is the joint PDF?','A density with $P(A)=\\iint_Af_{X,Y}\\,dx\\,dy$. It is not negative and integrates to $1$.','YG 5.4'],
 ['How is a marginal PDF found?','$f_X(x)=\\int f_{X,Y}(x,y)\\,dy$ over every piece of the slice at $x$.','YG 5.5'],
 ['When are $X$ and $Y$ independent?','When $P_{X,Y}=P_XP_Y$ or $f_{X,Y}=f_Xf_Y$ for all $x$ and $y$.','YG 5.6'],
 ['What are $E[g(X,Y)]$ and $E[X+Y]$?','$E[g]$ is the double sum or integral of $g$ times the joint model. $E[X+Y]=E[X]+E[Y]$ for any pair.','YG 5.7'],
 ['What is $\\operatorname{Var}[X+Y]$?','$\\operatorname{Var}[X]+\\operatorname{Var}[Y]+2\\operatorname{Cov}[X,Y]$.','YG 5.7'],
 ['What are the covariance and the correlation?','$\\operatorname{Cov}[X,Y]=E[(X-\\mu_X)(Y-\\mu_Y)]=r_{X,Y}-\\mu_X\\mu_Y$, with $r_{X,Y}=E[XY]$.','YG 5.8'],
 ['What do $\\rho$, uncorrelated and orthogonal mean?','$\\rho=\\operatorname{Cov}/(\\sigma_X\\sigma_Y)$ in $[-1,1]$. Uncorrelated means $\\operatorname{Cov}=0$, and orthogonal means $r=0$. Independent implies uncorrelated, not the reverse.','YG 5.8']
]},
{t:'box', kind:'ok', hd:'Method', html:'Draw the support before any integral, and read each limit from the figure. Check that every model and every marginal totals $1$.'},

{t:'h3', text:'Projects to try'},
{t:'p', text:'Three optional projects use the chapter on simulated experiments. Each gives an aim, what it practises, a few steps and what to look for.'},
project('A joint PMF from many trials',
  'Simulate two dice many times and estimate the joint PMF of the smaller and the larger face.',
  ['The joint PMF as a table of relative frequencies.','Marginals as row and column sums.','Why the two faces are dependent.'],
  ['Draw $10^{5}$ pairs of dice with a fixed seed and keep the smaller $X$ and the larger $Y$.',
   'Count each of the $36$ cells and divide by the number of pairs.',
   'Sum rows and columns, and compare $P_{X,Y}$ with $P_XP_Y$ cell by cell.',
   'Compute $E[X+Y]$ and compare it with $7$.'],
  'Cells with $x>y$ stay empty although $P_XP_Y$ is positive there. $E[X+Y]$ is close to $7$.'),
project('Area of a random plate',
  'Simulate the two sides of a plate and compare $E[XY]$ with $E[X]E[Y]$, with and without a tie between the sides.',
  ['$E[g(X,Y)]$ from samples.','Independence and the product of means.','The covariance as the gap between the two.'],
  ['Draw $10^{5}$ sides uniform on $(99,101)$ and $(49,51)$ mm, independently.',
   'Print the mean of the product and the product of the means.',
   'Now set the second side to half the first side plus a small uniform error.',
   'Print both again, and the sample covariance.'],
  'For independent sides the two numbers agree. For tied sides they differ by the covariance.'),
project('Measuring a signal in noise',
  'Add noise of several strengths to a signal and measure the correlation coefficient.',
  ['The correlation coefficient of $Y=X+Z$.','The signal-to-noise ratio.','How scatter plots show the strength of a tie.'],
  ['Draw $10^{5}$ signal values with $\\sigma_X=1$ and noise with $\\sigma_Z=0.5,1,2,4$.',
   'For each $\\sigma_Z$ estimate $\\rho_{X,Y}$ from the samples.',
   'Plot the estimates over $1/\\sqrt{1+\\sigma_Z^{2}}$.',
   'Draw one scatter plot for the weakest and one for the strongest noise.'],
  'The estimates lie on the curve. The cloud turns from a thin line into a round blob as the noise grows.')

];
})();
