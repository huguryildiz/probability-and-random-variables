/* ==========================================================================
   Module 2 — Sequential experiments.

   Textbook Chapter 2: tree diagrams, counting methods and independent
   trials. The counting rules follow the lecture notes, week 2; every
   number in an example is new.

   Colour roles as in Module 1: an observed event or a chosen path takes
   C.h, a result C.out, a failure C.err, a generic count or quantity C.in.
   ========================================================================== */
(function(){
const P = PLOT, C = P.COL;
const TX = (s, o) => P.texName(s, o);
const { tint, widen, chips, treeG } = PFIG;
const SVG = (W, H, g) => `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" role="img" font-family="Inter,-apple-system,sans-serif">${g.join('')}</svg>`;
/* n choose k as a float, exact for the sizes used here */
const comb = (n, k) => { if(k<0 || k>n) return 0; let r = 1; for(let i=1;i<=k;i++) r = r*(n-k+i)/i; return Math.round(r); };
const binom = (n, p, k) => comb(n,k) * Math.pow(p,k) * Math.pow(1-p,n-k);

/* A gallery of four everyday cases closing a section: the figures in a 2×2
   grid, and the cards beside them revealed one at a time. */
function realGallery(cfg){
  return { id:cfg.id, module:'M2', nav:cfg.nav, title:cfg.title,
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
const EXO = o => Object.assign({w:520, h:270, pad:{l:62,r:20,t:20,b:44}}, o);

/* A laboratory scene: the lede says what to move and what to watch. */
function labScene(id, name, eyebrow, objective, keywords, lede, key){
  return { id, module:'M2', nav:`Laboratory {lab} · ${name}`, title:`Laboratory {lab} · ${name}`,
    objective, keywords, slide:true, steps:0, blocks:[
    {t:'eyebrow', text:eyebrow},
    {t:'title', text:`Laboratory {lab} · ${name}`},
    {t:'lede', text:lede},
    {t:'lab', id:key}
  ]};
}
/* A code page: the bank of programs for one section. */
function codeScene(id, name, eyebrow, objective, keywords){
  return { id, module:'M2', nav:`Code · ${name}`, title:`${name} in code`,
    objective, keywords, slide:true, steps:0, budget:'a code page: the program draws its own figure', blocks:[
    {t:'eyebrow', text:eyebrow},
    {t:'title', text:`${name} in code`},
    {t:'raw', html:()=>CODEBANK.page(id)}
  ]};
}

/* ---- 2.1 figures ------------------------------------------------------ */
/* Up to three sendings, each arriving with probability 0.7; sending stops
   at the first arrival. With `hi`, arrivals are green and the all-fail
   leaf red. */
const RETRY = hi => ({kids:[
  {lab:'S_1', p:'0.7', leaf:'0.7', hi:hi && 'out'},
  {lab:'F_1', p:'0.3', kids:[
    {lab:'S_2', p:'0.7', leaf:'0.21', hi:hi && 'out'},
    {lab:'F_2', p:'0.3', kids:[
      {lab:'S_3', p:'0.7', leaf:'0.063', hi:hi && 'out'},
      {lab:'F_3', p:'0.3', leaf:'0.027', hi:hi && 'err'}]}]}]});
const figRetry = (dark, hi) => treeG({w:640, h:400, dark, root:RETRY(hi)});

/* Three machines with shares 0.5, 0.3, 0.2, then a test: pass (P) or fail
   (F). Mode 'm2p' marks one path; mode 'fail' marks the failures, with the
   one from M3 green. */
function figMachines(mode){
  const sh = ['0.5','0.3','0.2'], ok = ['0.95','0.90','0.80'], bad = ['0.05','0.10','0.20'],
        lp = ['0.475','0.27','0.16'], lf = ['0.025','0.03','0.04'];
  return treeG({w:640, h:420, labW:52, leafW:96, root:{kids:sh.map((s,i)=>({lab:`M_${i+1}`, p:s, kids:[
    {lab:'P', p:ok[i], leaf:lp[i], hi: mode==='m2p' && i===1 ? 'h' : null},
    {lab:'F', p:bad[i], leaf:lf[i], hi: mode==='fail' ? (i===2 ? 'out' : 'h') : null}]}))}});
}

/* Two coordinated traffic lights, played in frames: the tree, the event G2,
   the event W (wait at least once), and G1 within R2. */
function figLights(v){
  const f = v && v.frame!=null ? Math.round(v.frame) : 0;
  const L = (lab, p, leaf, hi) => ({lab, p, leaf, hi:hi || null});
  return treeG({w:640, h:400, root:{kids:[
    {lab:'G_1', p:'0.6', kids:[L('G_2','0.8','0.48', f===1 && 'h'), L('R_2','0.2','0.12', f===2 ? 'h' : f===3 ? 'out' : null)]},
    {lab:'R_1', p:'0.4', kids:[L('G_2','0.2','0.08', (f===1 || f===2) && 'h'), L('R_2','0.8','0.32', (f===2 || f===3) && 'h')]}]}});
}

/* Gallery trees. */
const figWeather = () => treeG({w:520, h:250, labW:46, leafW:70, top:26, bot:26, root:{kids:[
  {lab:'R', p:'0.3', kids:[{lab:'R', p:'0.6', leaf:'0.18', hi:'h'}, {lab:'D', p:'0.4', leaf:'0.12'}]},
  {lab:'D', p:'0.7', kids:[{lab:'R', p:'0.2', leaf:'0.14', hi:'h'}, {lab:'D', p:'0.8', leaf:'0.56'}]}]}});
const figBestOf3 = () => treeG({w:520, h:290, labW:36, leafW:70, top:20, bot:20, pfs:14, lfs:16, root:{kids:[
  {lab:'A', p:'0.6', kids:[{lab:'A', p:'0.6', leaf:'0.36', hi:'out'},
    {lab:'B', p:'0.4', kids:[{lab:'A', p:'0.6', leaf:'0.144', hi:'out'}, {lab:'B', p:'0.4', leaf:'0.096'}]}]},
  {lab:'B', p:'0.4', kids:[{lab:'A', p:'0.6', kids:[{lab:'A', p:'0.6', leaf:'0.144', hi:'out'}, {lab:'B', p:'0.4', leaf:'0.096'}]},
    {lab:'B', p:'0.4', leaf:'0.16'}]}]}});
const figDraw2 = () => treeG({w:520, h:250, labW:46, leafW:70, top:26, bot:26, root:{kids:[
  {lab:'R', p:'2/5', kids:[{lab:'R', p:'1/4', leaf:'1/10'}, {lab:'B', p:'3/4', leaf:'3/10', hi:'h'}]},
  {lab:'B', p:'3/5', kids:[{lab:'R', p:'2/4', leaf:'3/10', hi:'h'}, {lab:'B', p:'2/4', leaf:'3/10'}]}]}});
const figInspect = () => treeG({w:520, h:250, labW:46, leafW:76, top:40, bot:40, root:{kids:[
  {lab:'D', p:'0.05', kids:[{lab:'C', p:'0.9', leaf:'0.045'}, {lab:'M', p:'0.1', leaf:'0.005', hi:'err'}]},
  {lab:'G', p:'0.95', leaf:'0.95'}]}});

/* ---- 2.2 figures ------------------------------------------------------ */
/* Three bands times four power levels: twelve settings, one marked. */
const figProduct = () => chips({w:600, perRow:4, r:32, gap:26, top:62,
  items:[...Array(12).keys()], label:i=>`b_${Math.floor(i/4)+1}p_${i%4+1}`, kind:i=> i===6 ? 'h' : null, ring:i=> i===6 ? 'h' : null});

/* Rows of slots, each holding the number of choices at that stage. */
function figSlots(rows){
  const W = 640, bw = 72, bh = 58, gap = 36, g = [], H = 34 + rows.length*124;
  rows.forEach(([title, nums, res, key], r)=>{
    const y = 40 + r*124, k = key || 'in';
    g.push(`<text x="40" y="${y}" font-size="17" fill="${C.muted}">${title}</text>`);
    nums.forEach((n,i)=>{
      const x = 40 + i*(bw+gap);
      g.push(`<rect x="${x}" y="${y+16}" width="${bw}" height="${bh}" rx="6" ${tint(C[k],0.22)} stroke="${C[k]}" stroke-width="1.8"/>`);
      g.push(TX(String(n), {xMid:x+bw/2, baseline:y+16+bh/2+8, size:22, color:C.ink, figW:W}));
      if(i<nums.length-1) g.push(TX('\\times', {xMid:x+bw+gap/2, baseline:y+16+bh/2+7, size:20, color:C.muted, figW:W}));
    });
    g.push(TX('='+res, {xLeft:40+nums.length*(bw+gap)-gap+16, baseline:y+16+bh/2+8, size:22, color:C.out, figW:W}));
  });
  return SVG(W, H, g);
}

/* Two of A, B, C, D: each set on top, its two orders below. */
function figCombPerm(){
  const W = 640, H = 330, g = [], sub = ['AB','AC','AD','BC','BD','CD'], dx = 96, x0 = 80;
  sub.forEach((s,i)=>{
    const x = x0 + i*dx;
    g.push(`<rect x="${x-40}" y="30" width="80" height="50" rx="8" ${tint(C.h,0.30)} stroke="${C.h}" stroke-width="1.8"/>`);
    g.push(TX(`\\{${s[0]},${s[1]}\\}`, {xMid:x, baseline:62, size:18, color:C.ink, figW:W}));
    g.push(`<line x1="${x}" y1="80" x2="${x}" y2="210" stroke="${C.ruleStrong}" stroke-width="1.4"/>`);
    [s, s[1]+s[0]].forEach((w,j)=>{
      const y = 140 + j*70;
      g.push(`<rect x="${x-32}" y="${y}" width="64" height="44" rx="6" fill="${C.plate}" stroke="${C.in}" stroke-width="1.6"/>`);
      g.push(TX(`\\text{${w}}`, {xMid:x, baseline:y+29, size:18, color:C.ink, figW:W}));
    });
  });
  g.push(TX('6\\text{ sets}\\times2!\\text{ orders}=12\\text{ ordered samples}', {xMid:W/2, baseline:H-22, size:18, color:C.out, figW:W}));
  return SVG(W, H, g);
}

/* Two draws from a, b, c, d in a 4×4 grid, played in frames: all sixteen
   ordered pairs, the twelve with no repeat, the six sets above the diagonal. */
function figGrid4(v){
  const f = v && v.frame!=null ? Math.round(v.frame) : 0, L = 'abcd', c = 64, X0 = 116, Y0 = 26, W = 600, H = Y0 + 4*c + 70, g = [];
  for(let i=0;i<4;i++) for(let j=0;j<4;j++){
    const on = f===0 || (f===1 && i!==j) || (f===2 && i<j), k = f===2 ? 'out' : 'in';
    const x = X0 + i*c, y = Y0 + j*c;
    g.push(`<rect x="${x+3}" y="${y+3}" width="${c-6}" height="${c-6}" rx="4" ${on ? tint(C[k],0.32) : `fill="${C.plate}"`} stroke="${on ? C[k] : C.rule}" stroke-width="${on ? 1.8 : 1.2}"/>`);
    g.push(TX(`\\text{${L[i]}${L[j]}}`, {xMid:x+c/2, baseline:y+c/2+7, size:18, color:on ? C.ink : C.muted, figW:W}));
  }
  for(let i=0;i<4;i++){
    g.push(TX(`\\text{${L[i]}}`, {xMid:X0+(i+0.5)*c, baseline:Y0+4*c+26, size:16, color:C.muted, figW:W}));
    g.push(TX(`\\text{${L[i]}}`, {xRight:X0-12, baseline:Y0+(i+0.5)*c+6, size:16, color:C.muted, figW:W}));
  }
  g.push(TX('\\text{first draw}', {xMid:X0+2*c, baseline:Y0+4*c+56, size:16, color:C.ink, figW:W}));
  g.push(`<g transform="translate(40 ${Y0+2*c}) rotate(-90)">${TX('\\text{second draw}', {xMid:0, baseline:6, size:16, color:C.ink, figW:W})}</g>`);
  g.push(TX(['4^2=16','(4)_2=12','\\binom42=6'][f], {xLeft:X0+4*c+28, baseline:Y0+2*c+8, size:24, color:C[f===2 ? 'out' : 'in'], figW:W}));
  return SVG(W, H, g);
}

/* Length-5 binary words with `m` ones, in increasing order; `ring` marks one. */
const WORDS5 = m => [...Array(32).keys()].map(x=>x.toString(2).padStart(5,'0')).filter(s=>s.split('1').length-1===m);
const figWords5 = (m, ring) => chips({w:640, perRow:5, r:40, gap:22, top:62, S:' ', items:WORDS5(m),
  label:w=>`\\texttt{${w}}`, kind:()=> 'in', ring:w=> w===ring ? 'h' : null});

/* Five good and three defective parts. */
const figBad = () => chips({w:640, perRow:8, r:28, gap:14, top:62, S:' ',
  items:['G1','G2','G3','G4','G5','D1','D2','D3'], label:s=>`\\text{${s[0]}}_{${s[1]}}`,
  kind:s=> s[0]==='D' ? 'err' : null, ring:s=> s[0]==='D' ? 'err' : null});

/* Four cards in turn: heart (H) or not (N); one path has no heart. */
const figHand = () => treeG({w:660, h:400, labW:44, leafW:96, pfs:15, root:{kids:[
  {lab:'H', p:'13/52'}, {lab:'N', p:'39/52', kids:[
    {lab:'H', p:'13/51'}, {lab:'N', p:'38/51', kids:[
      {lab:'H', p:'13/50'}, {lab:'N', p:'37/50', kids:[
        {lab:'H', p:'13/49'}, {lab:'N', p:'36/49', leaf:'\\approx0.3038', hi:'out'}]}]}]}]}});

/* Gallery: the birthday probability against the size of the group. */
function figBirthday(){
  const a = P.Axes(EXO({xr:[0,60], yr:[0,1], xlabel:'n', ylabel:'', yticksOverride:[0,0.5,1], xtarget:6}));
  const pts = []; let q = 1;
  for(let n=1;n<=60;n++){ q *= (365-n+1)/365; pts.push([n, 1-q]); }
  a.poly(pts, {color:C.in});
  a.poly([[23,0],[23,0.5073]], {color:C.h, dash:'5 4', width:1.6});
  a.note(25, 0.40, 'n=23', {tex:true, anchor:'start', color:C.h, fs:15});
  return a.svg();
}
/* Gallery: Pascal's triangle, rows 0 to 6, with one entry marked. */
function figPascal(){
  const W = 520, H = 270, g = [];
  for(let r=0;r<=6;r++) for(let k=0;k<=r;k++){
    const x = W/2 + (k - r/2)*58, y = 30 + r*36, on = r===6 && k===2;
    if(on) g.push(`<circle cx="${x}" cy="${y-6}" r="17" ${tint(C.h,0.34)} stroke="${C.h}" stroke-width="1.8"/>`);
    g.push(TX(String(comb(r,k)), {xMid:x, baseline:y, size:16, color:on ? C.ink : C.muted, figW:W}));
  }
  return SVG(W, H, g);
}
/* Gallery: the size of four code spaces on a log scale. */
function figCodeSpace(){
  const v = [4, 6, 8*Math.log10(26), 8*Math.log10(62)], nm = ['4 digits','6 digits','8 lower','8 mixed'];
  const a = P.Axes(EXO({xr:[0.4,4.6], yr:[0,16], xlabel:'', ylabel:'\\log_{10}N', xticksOverride:[1,2,3,4],
    xtickfmt:x=>nm[x-1], yticksOverride:[0,5,10,15]}));
  v.forEach((y,i)=>{ a.rect(i+1-0.3, 0, i+1+0.3, y, {fill:C.dec.in, stroke:C.in, width:1.6});
    a.note(i+1, y+0.8, y.toFixed(1), {anchor:'middle', color:C.ink, fs:14}); });
  return a.svg();
}
/* Gallery: the symmetry of n choose k for n = 12. */
function figSymmetry(){
  const a = P.Axes(EXO({xr:[-0.7,12.7], yr:[0,1050], xlabel:'k', ylabel:'', xticksOverride:[0,2,4,6,8,10,12], yticksOverride:[0,495,924], zeroAxes:false}));
  for(let k=0;k<=12;k++){ const on = k===4 || k===8;
    a.rect(k-0.35, 0, k+0.35, comb(12,k), {fill:on ? C.dec.h : C.dec.in, stroke:on ? C.h : C.in, width:1.5}); }
  return a.svg();
}

/* ---- 2.3 figures ------------------------------------------------------ */
/* Bars of the binomial probabilities for k = kmin…kmax; `key(k)` colours a
   bar ('out', 'err', 'h'), or the default teal. */
function figBinom(o){
  const n = o.n, p = o.p, k0 = o.kmin||0, k1 = o.kmax!=null ? o.kmax : n;
  const ys = []; for(let k=k0;k<=k1;k++) ys.push(binom(n,p,k));
  /* a tick under every bar for a short range, every 5 or 10 for a long one */
  const st = k1-k0 <= 12 ? 1 : k1-k0 <= 30 ? 5 : 10, ticks = [];
  for(let k=Math.ceil(k0/st)*st;k<=k1;k+=st) ticks.push(k);
  const a = P.Axes(EXO({w:o.w||560, h:o.h||330, xr:[k0-0.7, k1+0.7], yr:[0, Math.max(...ys)*1.18],
    xlabel:'k', ylabel:o.ylabel!=null ? o.ylabel : 'P(K=k)', xtarget:o.xtarget||Math.min(k1-k0+1, 11), ytarget:4, zeroAxes:false, xticksOverride:ticks}));
  for(let k=k0;k<=k1;k++){ const c = o.key ? o.key(k) : null;
    a.rect(k-0.36, 0, k+0.36, binom(n,p,k), {fill:c ? C.dec[c] : C.dec.in, stroke:c ? C[c] : C.in, width:1.5}); }
  if(o.label) a.note(o.label[0], o.label[1], o.label[2], {tex:true, anchor:'middle', color:C.out, fs:16});
  return a.svg();
}
/* At least one detection in n scans with p = 0.2, against the target 0.95. */
function figAtLeast(){
  const a = P.Axes(EXO({w:560, h:330, xr:[0,21], yr:[0,1.14], xlabel:'n', ylabel:'P(K\\ge1)', xtarget:8, yticksOverride:[0,0.5,0.95]}));
  const pts = []; for(let n=1;n<=20;n++) pts.push([n, 1-Math.pow(0.8,n)]);
  a.stem(pts.filter(q=>q[0]!==14), {color:C.in});
  a.stem([[14, 1-Math.pow(0.8,14)]], {color:C.out});
  a.poly([[0,0.95],[21,0.95]], {color:C.h, dash:'6 5', width:1.6});
  a.note(14, 1.07, 'n=14', {tex:true, anchor:'middle', color:C.out, fs:16});
  return a.svg();
}
/* One sequence of ten packets: five audio, three video, two text. */
const figMultiSeq = () => chips({w:600, perRow:5, r:38, gap:26, top:66, S:' ', items:'AAVTAVAATV'.split(''),
  kind:s=> ({A:'in', V:'mid', T:'h'})[s]});
/* Gallery curves. */
function figRepetition(){
  const a = P.Axes(EXO({xr:[0,0.5], yr:[0,0.5], xlabel:'p', ylabel:'', xtarget:6, ytarget:6}));
  a.curve(p=>p, {color:C.muted, dash:'6 5'});
  a.curve(p=>3*p*p-2*p*p*p, {color:C.out});
  a.note(0.40, 0.17, '3p^{2}-2p^{3}', {tex:true, anchor:'middle', color:C.out, fs:15});
  return a.svg();
}
function figOC(){
  const a = P.Axes(EXO({xr:[0,0.5], yr:[0,1], xlabel:'q', ylabel:'', xtarget:6, yticksOverride:[0,0.5,1]}));
  a.curve(q=>Math.pow(1-q,10)+10*q*Math.pow(1-q,9), {color:C.in});
  return a.svg();
}
function figManyTries(){
  const a = P.Axes(EXO({xr:[0,30], yr:[0,1], xlabel:'n', ylabel:'', xtarget:7, yticksOverride:[0,0.5,1]}));
  [[0.05,'in'],[0.1,'mid'],[0.3,'h']].forEach(([p,k])=> a.curve(n=>1-Math.pow(1-p,n), {color:C[k]}));
  return a.svg();
}

/* ---- 2.4 figure -------------------------------------------------------- */
/* The module as a chain of tools, top to bottom. */
function figChain(){
  const it = [], bw = 270, bh = 48, x = 30, gap = 64, y0 = 14;
  const steps = [['Draw the tree','2.1'],['Multiply paths, add leaves','2.1'],['Count equally likely outcomes','2.2'],
                 ['The binomial probability','2.3'],['At least one: one minus none','2.3']];
  steps.forEach(([nm,sec],i)=>{
    const y = y0 + i*gap;
    it.push({t:'box',x,y,w:bw,h:bh,label:'',color:i===3?C.out:null});
    it.push({t:'text',x:x+bw/2,y:y+bh/2+6,label:nm,fs:16,color:C.ink});
    it.push({t:'text',x:x+bw+24,y:y+bh/2+6,label:'Section '+sec,fs:14,anchor:'start'});
    if(i<steps.length-1) it.push({t:'arrow',x1:x+bw/2,y1:y+bh,x2:x+bw/2,y2:y+gap});
  });
  return widen(P.blocks({w:460,h:y0+(steps.length-1)*gap+bh+12,items:it}), 1.35);
}

const E21 = 'Module 2 · Tree diagrams', E22 = 'Module 2 · Counting methods',
      E23 = 'Module 2 · Independent trials';

const SC = [

/* ---------------------------------------------------------------- 2.0 ---- */
{ id:'m2-open', module:'M2', nav:'Module 2 opening', title:'Sequential Experiments',
  objective:'State what a sequential experiment is and the two results the module ends with.',
  keywords:'module 2 overview sequential experiment tree diagram counting independent trials binomial',
  dark:true, steps:0, blocks:[
  {t:'eyebrow', text:'Module 2 · Sequential experiments'},
  {t:'title', level:1, text:'Sequential Experiments'},
  {t:'lede', text:'A packet is sent up to three times, and each sending arrives with probability $0.7$. What is the chance it gets through, and how many sendings does it use?'},
  {t:'cols', ratio:'c-6-6', vcenter:true, left:[
    {t:'stack', style:'--ts:1.6;gap:34px', items:[
      {t:'note', kind:'warn', head:'Result 1', html:'<span style="color:var(--graphite)">A tree multiplies the probabilities along a path and adds the paths that make up an event.</span>'},
      {t:'note', kind:'warn', head:'Result 2', html:'<span style="color:var(--graphite)">In $n$ independent trials with success probability $p$, the chance of $k$ successes is $\\binom nk p^{k}(1-p)^{n-k}$.</span>'}
    ]}
  ], right:[
    {t:'fig', svg:()=>figRetry(true, true)}
  ]}
]},

/* ---------------------------------------------------------------- 2.1 ---- */
{ id:'m2-sequential', module:'M2', nav:'Sequential experiments', title:'Sequential experiments',
  objective:'Describe an experiment as a sequence of subexperiments and draw it as a tree.',
  keywords:'sequential experiment subexperiment stage tree diagram node branch leaf machines test',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:E21},
  {t:'title', text:'Sequential experiments'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figMachines(),
      caption:'A part is made on one of three machines, then tested: pass (P) or fail (F). The first stage has three branches, and each is followed by two.'}
  ], right:[
    {t:'note', kind:'def', head:'Definition', html:'A <b>sequential experiment</b> is a sequence of subexperiments performed in order. The model of a later subexperiment may depend on the outcomes before it.'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'def', head:'Tree diagram', html:'Each subexperiment is drawn as branches leaving a node. A path from the root to a leaf is one outcome of the whole experiment.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Given', html:'The machine and test experiment in the figure.<div class="nsep"></div>How many outcomes does the whole experiment have?',
        ask:{key:'m2-sequential', choices:['$5$','$6$','$8$'], answer:1,
          why:'Three machines, each followed by two test results: $3\\times2=6$ leaves.'}}]}
  ]}
]},

{ id:'m2-tree', module:'M2', nav:'The rules of a tree', title:'The rules of a tree',
  objective:'Label a tree with conditional probabilities and find an outcome as a product along its path.',
  keywords:'tree diagram branch probability conditional leaf product path total probability check sum',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:E21},
  {t:'title', text:'The rules of a tree'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figMachines('m2p'),
      caption:'The amber path is "made on $M_2$ and passes". Its probability is $0.3\\times0.90=0.27$.'}
  ], right:[
    {t:'eq', label:'Leaf probability', tex:'P(M_i\\cap P)=P(M_i)\\,P(P\\mid M_i)'},
    {t:'note', kind:'def', head:'Branches', html:'A first-stage branch carries $P(M_i)$. A later branch carries a probability conditional on the path that leads to it.'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'warn', head:'Two checks', html:'The branches leaving one node add to $1$. The leaves of the whole tree add to $1$.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Given', html:'The machine tree in the figure.<div class="nsep"></div>What is $P(P)$, the probability that a part passes?',
        ask:{key:'m2-tree', choices:['$0.905$','$0.95$','$0.27$'], answer:0,
          why:'$0.475+0.27+0.16=0.905$, the three leaves that end in P. This is total probability read off the tree.'}}]}
  ]}
]},

{ id:'m2-ex-lights', module:'M2', nav:'Worked example: two traffic lights (1/2)', title:'Worked example: two traffic lights (1/2)',
  objective:'Label a two-stage tree and find the probabilities of its leaves.',
  keywords:'worked example traffic lights tree branch probabilities leaves product',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 2 · Worked example'},
  {t:'title', text:'Worked example: two traffic lights (1/2)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figLights,
      frames:{labels:['the tree','$G_2$','$W$','$G_1\\mid R_2$']},
      caption:'Step through the frames. Each one marks the leaves of the event asked about. In the last frame the green leaf is the part of $R_2$ that is also $G_1$.'}
  ], right:[
    {t:'note', kind:'def', head:'Given', html:'Two traffic lights are timed together. The first is green with probability $0.6$. The second shows the same colour as the first with probability $0.8$ whatever the first shows: $P(G_2\\mid G_1)=P(R_2\\mid R_1)=0.8$.<div class="nsep"></div>Find $P(G_2)$, the probability $P(W)$ of waiting at one light or more, and $P(G_1\\mid R_2)$.',
      ask:{key:'m2-ex-lights', q:'Predict $P(G_2)$ first.', choices:['$0.56$','$0.6$','$0.48$'], answer:0,
        why:'$0.48+0.08=0.56$: green then green, and red then green, both end with a green second light.'}},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 1 · The branch probabilities', tex:'\\begin{aligned}P(G_1)&=0.6, & P(R_1)&=1-0.6=0.4\\\\P(R_2\\mid G_1)&=1-0.8=0.2, & P(G_2\\mid R_1)&=1-0.8=0.2\\end{aligned}',
        note:'The branches leaving one node add to $1$, so each missing branch is $1$ minus the given one.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 2 · Multiply along each path', tex:'\\begin{aligned}P(G_1G_2)&=0.6(0.8)=0.48, & P(G_1R_2)&=0.6(0.2)=0.12\\\\P(R_1G_2)&=0.4(0.2)=0.08, & P(R_1R_2)&=0.4(0.8)=0.32\\end{aligned}',
        note:'A leaf is a first-stage branch times the conditional branch after it.'}]}
  ]}
]},

{ id:'m2-ex-lights-b', module:'M2', nav:'Worked example: two traffic lights (2/2)', title:'Worked example: two traffic lights (2/2)',
  objective:'Find unconditional and conditional probabilities by adding leaves of a tree.',
  keywords:'worked example traffic lights tree complement wait conditional probability leaves check',
  slide:true, steps:3, blocks:[
  {t:'eyebrow', text:'Module 2 · Worked example'},
  {t:'title', text:'Worked example: two traffic lights (2/2)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figLights,
      frames:{labels:['the tree','$G_2$','$W$','$G_1\\mid R_2$']},
      caption:'Step through the frames. Each one marks the leaves of the event asked about.'}
  ], right:[
    {t:'eq', label:'Step 3 · Add the leaves of each event', tex:'\\begin{aligned}P(G_2)&=P(G_1G_2)+P(R_1G_2)=0.48+0.08=0.56\\\\P(W)&=1-P(G_1G_2)=1-0.48=0.52\\end{aligned}',
      note:'$W$, waiting at one light or more, is every path except green then green.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 4 · Condition on $R_2$', tex:'\\begin{aligned}P(R_2)&=0.12+0.32=0.44\\\\P(G_1\\mid R_2)&=\\frac{P(G_1R_2)}{P(R_2)}=\\frac{0.12}{0.44}=\\frac{3}{11}\\approx0.2727\\end{aligned}',
        note:'The denominator adds the leaves that end in $R_2$. The numerator keeps the one of them that starts with $G_1$.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'ok', head:'Check', html:'The four leaves add to $0.48+0.12+0.08+0.32=1$, and $P(G_2)+P(R_2)=0.56+0.44=1$.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'err', head:'Common error', html:'Reading $P(G_1\\mid R_2)$ off the tree as $P(R_2\\mid G_1)=0.2$. The tree gives the second light given the first, not the reverse.'}]}
  ]}
]},

{ id:'m2-backwards', module:'M2', nav:'Reading a tree backwards', title:'Reading a tree backwards',
  objective:'Find the probability of an earlier stage given a later observation from the leaves of the tree.',
  keywords:'tree backwards posterior bayes leaves observed event machines failure conditional',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:E21},
  {t:'title', text:'Reading a tree backwards'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figMachines('fail'),
      caption:'A part fails. The amber and green leaves make up $F$. The green leaf is the part of $F$ that came from $M_3$.'}
  ], right:[
    {t:'eq', label:'Posterior from the leaves · $P(F)>0$', tex:'\\begin{aligned}P(M_3\\mid F)&=\\frac{P(M_3\\cap F)}{P(F)}=\\frac{0.04}{0.025+0.03+0.04}\\\\&=\\frac{0.04}{0.095}=\\frac{8}{19}\\approx0.4211\\end{aligned}'},
    {t:'note', kind:'def', head:'Bayes’ rule on a tree', html:'The denominator adds the leaves in the observed event. The numerator adds those leaves that also lie in the event asked about. This is Bayes’ rule from Module 1, read off the tree.'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'warn', head:'Undefined case', html:'If the leaves of the observed event add to $0$, the conditional probability is not defined.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Given', html:'A part from the machine tree fails.<div class="nsep"></div>What is $P(M_3\\mid F)$?',
        ask:{key:'m2-backwards', choices:['$0.2$','$8/19$','$0.04$'], answer:1,
          why:'$0.04/0.095=8/19\\approx0.4211$. Machine $M_3$ makes only $20\\%$ of the parts but $42\\%$ of the failures.'}}]}
  ]}
]},

{ id:'m2-ex-retry', module:'M2', nav:'Worked example: attempts until success (1/2)', title:'Worked example: attempts until success (1/2)',
  objective:'Draw a tree that stops at the first success and find the probability of each outcome.',
  keywords:'worked example retransmission attempts first success tree stops early packet leaves',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 2 · Worked example'},
  {t:'title', text:'Worked example: attempts until success (1/2)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figRetry(false, true),
      caption:'The tree stops on a path as soon as a sending arrives (S). Arrival leaves are green, and the leaf with three failures (F) is red.'}
  ], right:[
    {t:'note', kind:'def', head:'Given', html:'A packet is sent up to three times. Each sending arrives with probability $0.7$, independently of the others, and sending stops at the first arrival.<div class="nsep"></div>Find the probability of each outcome, $P(\\text{arrives})$, and the probability that a third sending is used.',
      ask:{key:'m2-ex-retry', q:'Predict $P(\\text{arrives})$ first.', choices:['$0.7$','$0.973$','$0.91$'], answer:1,
        why:'The packet is lost only if all three sendings fail: $1-0.3^{3}=0.973$.'}},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 1 · The four leaves', tex:'\\begin{aligned}P(S_1)&=0.7\\\\P(F_1S_2)&=0.3(0.7)=0.21\\\\P(F_1F_2S_3)&=0.3^{2}(0.7)=0.09(0.7)=0.063\\\\P(F_1F_2F_3)&=0.3^{3}=0.027\\end{aligned}',
        note:'A sending fails with probability $1-0.7=0.3$. The sendings are independent, so each path is a product.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 2 · The packet arrives', tex:'\\begin{aligned}P(\\text{arrives})&=P(S_1)+P(F_1S_2)+P(F_1F_2S_3)\\\\&=0.7+0.21+0.063=0.973\\end{aligned}',
        note:'The three arrival leaves are disjoint paths, so their probabilities add.'}]}
  ]}
]},

{ id:'m2-ex-retry-b', module:'M2', nav:'Worked example: attempts until success (2/2)', title:'Worked example: attempts until success (2/2)',
  objective:'Find the probability that a third sending is used, and check the tree by its complement.',
  keywords:'worked example retransmission third sending complement check packet lost',
  slide:true, steps:3, blocks:[
  {t:'eyebrow', text:'Module 2 · Worked example'},
  {t:'title', text:'Worked example: attempts until success (2/2)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figRetry(false, true),
      caption:'The same tree. A third sending is used on both paths that start with two failures.'}
  ], right:[
    {t:'eq', label:'Step 3 · A third sending is used', tex:'\\begin{aligned}P(F_1F_2)&=P(F_1F_2S_3)+P(F_1F_2F_3)\\\\&=0.063+0.027=0.09=0.3^{2}\\end{aligned}',
      note:'The third sending happens exactly when the first two fail, whatever the third one does.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 4 · The arrival by its complement', tex:'P(\\text{arrives})=1-P(F_1F_2F_3)=1-0.027=0.973',
        note:'The packet is lost only on the path with three failures.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'ok', head:'Check', html:'The four leaves add to $0.7+0.21+0.063+0.027=1$, and Step 4 agrees with Step 2.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'err', head:'Common error', html:'Writing $P(\\text{arrives})=0.7^{3}=0.343$. The packet needs one arrival, not three.'}]}
  ]}
]},

realGallery({ id:'m2-real-trees', nav:'Trees around us', title:'Trees around us',
  eyebrow:E21,
  objective:'Recognise sequential experiments in everyday situations and read them as trees.',
  keywords:'examples tree weather best of three draws without replacement inspection',
  figs:[
    [figWeather, 'Rain (R) or dry (D) today, then tomorrow. Rain tomorrow is $0.18+0.14=0.32$.'],
    [figBestOf3, 'A best-of-three match, with $A$ winning a game with probability $0.6$. $A$ wins the match with probability $0.648$.'],
    [figDraw2, 'Two draws without replacement from $2$ red and $3$ blue. Two different colours: $3/5$.'],
    [figInspect, 'A part is defective (D) with probability $0.05$, and $90\\%$ of defects are caught (C). A missed defect (M) has probability $0.005$.']
  ],
  notes:[
    {t:'note', kind:'def', head:'Follow the order', html:'Draw the stages in the order they happen. The branch probabilities then come straight from the problem statement.'},
    {t:'note', kind:'warn', head:'Trees that stop', html:'A path ends when the experiment ends on it. A tree need not have the same depth on every path.'}
  ]
}),

labScene('m2-lab-tree', 'Attempts until the first success', E21,
  'Change the number of attempts and their success probabilities, and watch the leaves of the tree.',
  'laboratory tree attempts first success retransmission leaves sum stop',
  'Set the number of attempts and the success probability of each. Watch every leaf change, and check that the leaves still add to $1$.', 'TR'),

codeScene('m2-code-tree', 'Tree diagrams', E21,
  'Enumerate the leaves of a tree in a program and check them by simulation.',
  'code matlab python program tree diagram leaves traffic lights attempts machines posterior simulation'),

/* ---------------------------------------------------------------- 2.2 ---- */
{ id:'m2-fundamental', module:'M2', nav:'The fundamental principle of counting', title:'The fundamental principle of counting',
  objective:'Count the outcomes of a sequential experiment as a product of the counts of its stages.',
  keywords:'fundamental principle counting product rule multiplication stages settings outcomes',
  src:'LN p.5', slide:true, steps:2, blocks:[
  {t:'eyebrow', text:E22},
  {t:'title', text:'The fundamental principle of counting'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figProduct,
      caption:'Three frequency bands ($b$) and four power levels ($p$) give $3\\times4=12$ settings. The setting $b_2p_3$ is marked.'}
  ], right:[
    {t:'eq', label:'Fundamental principle', tex:'n_1\\times n_2\\times\\cdots\\times n_k\\ \\text{outcomes}'},
    {t:'note', kind:'def', head:'Statement', html:'An experiment has $k$ subexperiments. If subexperiment $i$ has $n_i$ outcomes whatever happened before it, the experiment has $n_1n_2\\cdots n_k$ outcomes.'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'warn', head:'The tree behind it', html:'Every node at stage $i$ has $n_i$ branches, so the number of leaves is the product.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Given', html:'Each setting also chooses one of $2$ antennas.<div class="nsep"></div>How many settings are there?',
        ask:{key:'m2-fundamental', choices:['$9$','$14$','$24$'], answer:2,
          why:'$3\\times4\\times2=24$.'}}]}
  ]}
]},

{ id:'m2-perm', module:'M2', nav:'Permutations', title:'Permutations',
  objective:'Count ordered samples drawn without replacement.',
  keywords:'permutation k-permutation factorial ordered sample without replacement runners queue',
  src:'LN p.5', slide:true, steps:2, blocks:[
  {t:'eyebrow', text:E22},
  {t:'title', text:'Permutations'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figSlots([['first, second and third place', [8,7,6], '336']]),
      caption:'Three of $8$ runners take first, second and third place. There are $8$ choices for first, then $7$, then $6$.'}
  ], right:[
    {t:'eq', label:'$k$-permutations of $n$ objects', tex:'(n)_k=n(n-1)\\cdots(n-k+1)=\\frac{n!}{(n-k)!}'},
    {t:'note', kind:'def', head:'Sampling without replacement', html:'An ordered sample of $k$ distinct objects from $n$ is a <b>$k$-permutation</b>. A chosen object cannot be chosen again.'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'def', head:'All the objects', html:'With $k=n$ there are $n!$ orderings of the $n$ objects. By definition $0!=1$.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Given', html:'Five distinct files wait to be printed.<div class="nsep"></div>In how many orders can they be queued?',
        ask:{key:'m2-perm', choices:['$25$','$120$','$3125$'], answer:1,
          why:'$5!=120$: five choices for the first file, four for the second, and so on.'}}]}
  ]}
]},

{ id:'m2-perm-b', module:'M2', nav:'Permutations (derivation)', title:'Permutations (derivation)',
  objective:'Derive the number of k-permutations from the fundamental principle of counting.',
  keywords:'derivation permutation k-permutation fundamental principle factorial runners without replacement',
  slide:true, steps:3, blocks:[
  {t:'eyebrow', text:E22},
  {t:'title', text:'Permutations (derivation)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figSlots([['first, second and third place', [8,7,6], '336']]),
      caption:'Each slot holds the number of objects still free when it is filled. One object leaves the pool with every slot.'}
  ], right:[
    {t:'eq', label:'Step 1 · Count the choices slot by slot', tex:'n,\\quad n-1,\\quad n-2,\\quad\\dots,\\quad n-(k-1)',
      note:'The first slot has $n$ choices. Each later slot has one fewer, because a chosen object cannot be chosen again.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · Apply the fundamental principle', tex:'(n)_k=n(n-1)(n-2)\\cdots(n-k+1)',
        note:'Each slot has the same number of choices whatever was chosen before, so the counts multiply.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 3 · Write it with factorials', tex:'(n)_k=\\frac{n(n-1)\\cdots(n-k+1)\\,(n-k)!}{(n-k)!}=\\frac{n!}{(n-k)!}',
        note:'Multiply and divide by $(n-k)!$. The top is then $n!$. With $k=n$ this gives $n!/0!=n!$, since $0!=1$.'}]},
    {t:'reveal', at:3, items:[
      {t:'eq', label:'Step 4 · The runners', tex:'(8)_3=8\\cdot7\\cdot6=336=\\frac{8!}{5!}',
        note:'Three places from $8$ runners: $k=3$ slots, so the product stops at $n-k+1=6$.'}]}
  ]}
]},

{ id:'m2-comb', module:'M2', nav:'Combinations', title:'Combinations',
  objective:'Count unordered samples drawn without replacement, and relate them to permutations.',
  keywords:'combination n choose k binomial coefficient unordered subset symmetry permutation',
  src:'LN p.5', slide:true, steps:2, blocks:[
  {t:'eyebrow', text:E22},
  {t:'title', text:'Combinations'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figCombPerm,
      caption:'Choosing $2$ of $A,B,C,D$. Each of the six sets appears in $2!$ orders, which gives the $12$ ordered samples.'}
  ], right:[
    {t:'eq', label:'$n$ choose $k$', tex:'\\binom nk=\\frac{(n)_k}{k!}=\\frac{n!}{k!\\,(n-k)!}'},
    {t:'note', kind:'def', head:'Order does not count', html:'A <b>combination</b> is a set of $k$ objects. The samples $\\{A,B\\}$ and $\\{B,A\\}$ are the same combination.'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'def', head:'Symmetry and range', html:'Choosing $k$ objects to keep is choosing $n-k$ to leave out, so $\\binom nk=\\binom n{n-k}$. For $k<0$ or $k>n$, $\\binom nk=0$.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Given', html:'A test bench holds $3$ of $9$ boards, and the order does not count.<div class="nsep"></div>How many sets of boards are possible?',
        ask:{key:'m2-comb', choices:['$27$','$84$','$504$'], answer:1,
          why:'$\\binom93=504/3!=84$. The number $504=(9)_3$ counts ordered samples.'}}]}
  ]}
]},

{ id:'m2-comb-b', module:'M2', nav:'Combinations (derivation)', title:'Combinations (derivation)',
  objective:'Derive the number of combinations by counting ordered samples in two ways.',
  keywords:'derivation combination n choose k ordered samples two ways k factorial symmetry boards',
  slide:true, steps:3, blocks:[
  {t:'eyebrow', text:E22},
  {t:'title', text:'Combinations (derivation)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figCombPerm,
      caption:'The $12$ ordered samples of $2$ from $A,B,C,D$, grouped by set. Each of the $6$ sets appears $2!=2$ times.'}
  ], right:[
    {t:'eq', label:'Step 1 · Count ordered samples in two stages', tex:'(n)_k=\\binom nk\\cdot k!',
      note:'An ordered sample is a set of $k$ objects, then an order of those $k$. The set has $\\binom nk$ choices and the order has $k!$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · Solve for the combinations', tex:'\\binom nk=\\frac{(n)_k}{k!}=\\frac{n!}{k!\\,(n-k)!}',
        note:'Divide both sides by $k!$, then use $(n)_k=n!/(n-k)!$.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 3 · Symmetry', tex:'\\binom n{n-k}=\\frac{n!}{(n-k)!\\,\\big(n-(n-k)\\big)!}=\\frac{n!}{(n-k)!\\,k!}=\\binom nk',
        note:'Put $n-k$ in place of $k$ in Step 2. The two factorials below swap places.'}]},
    {t:'reveal', at:3, items:[
      {t:'eq', label:'Step 4 · The boards', tex:'\\binom93=\\frac{(9)_3}{3!}=\\frac{9\\cdot8\\cdot7}{3\\cdot2\\cdot1}=\\frac{504}{6}=84',
        note:'Each set of $3$ boards appears in $3!=6$ orders among the $504$ ordered samples.'}]}
  ]}
]},

{ id:'m2-replace', module:'M2', nav:'Sampling with replacement', title:'Sampling with replacement',
  objective:'Count ordered samples drawn with replacement, and compare the three ways of sampling.',
  keywords:'sampling with replacement ordered samples m to the n words alphabet comparison',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:E22},
  {t:'title', text:'Sampling with replacement'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figGrid4,
      frames:{labels:['ordered, with replacement','ordered, without','unordered, without']},
      caption:'Two draws from $a,b,c,d$, the first across and the second down. Step through the frames: $16$ pairs, then $12$ without the diagonal, then the $6$ sets below it.'}
  ], right:[
    {t:'eq', label:'With replacement', tex:'m^{n}\\ \\text{ordered samples of size } n \\text{ from } m \\text{ objects}'},
    {t:'note', kind:'def', head:'Statement', html:'When each chosen object is returned before the next draw, every draw has $m$ outcomes. The draws are identical subexperiments, so the product gives $m^{n}$.'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'warn', head:'Three counts', html:'For $k$ draws from $n$ objects: ordered with replacement $n^{k}$, ordered without replacement $(n)_k$, unordered without replacement $\\binom nk$.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Given', html:'A DNA string of length $5$ uses the letters $A$, $C$, $G$ and $T$.<div class="nsep"></div>How many strings are there?',
        ask:{key:'m2-replace', choices:['$20$','$120$','$1024$'], answer:2,
          why:'$4^{5}=1024$. A letter may repeat, so this is sampling with replacement.'}}]}
  ]}
]},

{ id:'m2-multinom', module:'M2', nav:'Words with fixed counts', title:'Words with fixed counts',
  objective:'Count sequences with a fixed number of each symbol with the binomial and multinomial coefficients.',
  keywords:'binary words fixed number of ones binomial coefficient multinomial coefficient arrangements',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:E22},
  {t:'title', text:'Words with fixed counts'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figWords5(2),
      caption:'The $\\binom52=10$ binary words of length $5$ with exactly two $1$s. The two positions of its $1$s fix each word.'}
  ], right:[
    {t:'eq', label:'Multinomial coefficient · $n_0+\\dots+n_{m-1}=n$', tex:'\\binom{n}{n_0,\\dots,n_{m-1}}=\\frac{n!}{n_0!\\,n_1!\\cdots n_{m-1}!}'},
    {t:'note', kind:'def', head:'Binary words', html:'A length-$n$ word with $n_1$ ones is a choice of $n_1$ positions. So there are $\\binom n{n_1}$ such words.'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'def', head:'More symbols', html:'With $m$ symbols, choose the places of one symbol at a time. Each choice is a binomial coefficient.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Given', html:'A sequence of length $6$ holds three $a$, two $b$ and one $c$.<div class="nsep"></div>How many such sequences are there?',
        ask:{key:'m2-multinom', choices:['$60$','$120$','$720$'], answer:0,
          why:'$6!/(3!\\,2!\\,1!)=720/12=60$.'}}]}
  ]}
]},

{ id:'m2-multinom-b', module:'M2', nav:'Words with fixed counts (derivation)', title:'Words with fixed counts (derivation)',
  objective:'Derive the multinomial coefficient by placing one symbol at a time.',
  keywords:'derivation multinomial coefficient binomial coefficients product cancel places symbols',
  slide:true, steps:3, blocks:[
  {t:'eyebrow', text:E22},
  {t:'title', text:'Words with fixed counts (derivation)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figWords5(2),
      caption:'Two symbols, $n=5$: placing the two $1$s fixes the word, since the $0$s fill the rest. With more symbols the same step repeats.'}
  ], right:[
    {t:'eq', label:'Step 1 · Place one symbol at a time', tex:'\\binom{n}{n_0}\\binom{n-n_0}{n_1}\\binom{n-n_0-n_1}{n_2}\\cdots',
      note:'Choose $n_0$ of the $n$ places for the first symbol. Then choose $n_1$ of the $n-n_0$ places left, and so on.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · Write each factor with factorials', tex:'\\begin{aligned}&\\frac{n!}{n_0!\\,(n-n_0)!}\\cdot\\frac{(n-n_0)!}{n_1!\\,(n-n_0-n_1)!}\\\\&\\quad\\cdot\\frac{(n-n_0-n_1)!}{n_2!\\,(n-n_0-n_1-n_2)!}\\cdots\\end{aligned}',
        note:'Use $\\binom ab=a!/\\big(b!\\,(a-b)!\\big)$ for every factor.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 3 · Cancel', tex:'\\binom{n}{n_0,\\dots,n_{m-1}}=\\frac{n!}{n_0!\\,n_1!\\cdots n_{m-1}!}',
        note:'Each bottom factor $(n-n_0-\\cdots)!$ cancels the top of the next factor. The last one is $0!=1$, because the counts add to $n$.'}]},
    {t:'reveal', at:3, items:[
      {t:'eq', label:'Step 4 · Three $a$, two $b$, one $c$', tex:'\\binom63\\binom32\\binom11=20\\cdot3\\cdot1=60=\\frac{6!}{3!\\,2!\\,1!}',
        note:'$3$ places of $6$ for the $a$s, then $2$ of the $3$ left for the $b$s. The $c$ takes the last place.'}]}
  ]}
]},

{ id:'m2-count-prob', module:'M2', nav:'Probability by counting', title:'Probability by counting',
  objective:'Find a probability as a ratio of two counts, made the same way.',
  keywords:'probability counting equally likely ordered unordered ratio defective parts common error',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:E22},
  {t:'title', text:'Probability by counting'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figBad,
      caption:'Two parts are drawn without replacement from $5$ good (G) and $3$ defective (D) parts. Every pair of parts is equally likely.'}
  ], right:[
    {t:'eq', label:'Equally likely outcomes', tex:'P(\\text{both D})=\\frac{\\binom32}{\\binom82}=\\frac{3\\cdot2}{8\\cdot7}=\\frac3{28}'},
    {t:'note', kind:'def', head:'One way of counting', html:'The ratio needs equally likely outcomes. Count the event and $S$ the same way, both ordered or both unordered. An ordered count is $k!$ times the unordered one, so the ratio does not change.'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'err', head:'Common error', html:'Dividing an ordered count by an unordered one. Here $6/28$ is wrong: the $6$ ordered pairs of defective parts belong over the $56$ ordered pairs.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Given', html:'Two parts are drawn from the same eight.<div class="nsep"></div>What is the probability that exactly one is defective?',
        ask:{key:'m2-count-prob', choices:['$15/28$','$15/56$','$3/8$'], answer:0,
          why:'$\\binom51\\binom31/\\binom82=15/28$. Check: $3/28+15/28+10/28=1$, with $\\binom52=10$ good pairs.'}}]}
  ]}
]},

{ id:'m2-ex-pin', module:'M2', nav:'Worked example: a lock code (1/2)', title:'Worked example: a lock code (1/2)',
  objective:'Count the codes with and without repetition, and find the probability that all digits differ.',
  keywords:'worked example pin code lock digits repetition distinct permutation',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 2 · Worked example'},
  {t:'title', text:'Worked example: a lock code (1/2)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figSlots([['every code', [8,8,8,8], '4096', 'in'], ['four different digits', [8,7,6,5], '1680', 'out']]),
      caption:'All codes against the codes with four different digits. Each slot holds the number of choices for that symbol.'}
  ], right:[
    {t:'note', kind:'def', head:'Given', html:'A lock code has $4$ symbols, each one of the digits $1$ to $8$, and digits may repeat. A code is chosen at random.<div class="nsep"></div>Find the probability that all four digits differ and the probability of at least one $8$. Then find the chance of opening, in one try, a code known to hold the digits $5,5,3,3$ in some order.',
      ask:{key:'m2-ex-pin', q:'Predict $P(\\text{all differ})$ first.', choices:['$105/256$','$1/2$','$1/24$'], answer:0,
        why:'$(8)_4/8^{4}=1680/4096=105/256\\approx0.4102$.'}},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 1 · All codes', tex:'|S|=8\\cdot8\\cdot8\\cdot8=8^{4}=4096',
        note:'Each of the $4$ symbols has $8$ choices, and digits may repeat. Every code is equally likely.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 2 · Four different digits', tex:'\\begin{aligned}(8)_4&=8\\cdot7\\cdot6\\cdot5=1680\\\\P(\\text{all differ})&=\\frac{1680}{4096}=\\frac{105}{256}\\approx0.4102\\end{aligned}',
        note:'Each new symbol must avoid the digits already used, so the choices fall by one each time.'}]}
  ]}
]},

{ id:'m2-ex-pin-b', module:'M2', nav:'Worked example: a lock code (2/2)', title:'Worked example: a lock code (2/2)',
  objective:'Find the probability of at least one 8 by the complement, and count the arrangements of a code with repeated digits.',
  keywords:'worked example pin code at least one complement arrangements repeated digits multinomial',
  slide:true, steps:3, blocks:[
  {t:'eyebrow', text:'Module 2 · Worked example'},
  {t:'title', text:'Worked example: a lock code (2/2)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figSlots([['every code', [8,8,8,8], '4096', 'in'], ['codes with no digit 8', [7,7,7,7], '2401', 'out']]),
      caption:'All codes against the codes with no $8$. A code with no $8$ has $7$ choices in every slot.'}
  ], right:[
    {t:'eq', label:'Step 3 · At least one $8$, by the complement', tex:'\\begin{aligned}P(\\text{no }8)&=\\frac{7^{4}}{8^{4}}=\\frac{2401}{4096}\\\\P(\\text{at least one }8)&=1-\\frac{2401}{4096}=\\frac{1695}{4096}\\approx0.4138\\end{aligned}',
      note:'"At least one $8$" is the complement of "no $8$", which is simpler to count.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 4 · The digits $5,5,3,3$ in some order', tex:'\\binom42=\\frac{4!}{2!\\,2!}=6,\\qquad P(\\text{open in one try})=\\frac16',
        note:'Choose the $2$ places of the $5$s. The $3$s fill the rest. The $6$ codes are equally likely.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'ok', head:'Check', html:'List them: $5533$, $5353$, $5335$, $3553$, $3535$, $3355$. That is $6$ codes.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'err', head:'Common error', html:'Counting $4!=24$ orders of $5,5,3,3$. Swapping the two $5$s gives the same code, so divide by $2!\\,2!$.'}]}
  ]}
]},

{ id:'m2-ex-hand', module:'M2', nav:'Worked example: a card hand two ways (1/2)', title:'Worked example: a card hand two ways (1/2)',
  objective:'Find the probability of a hand with no hearts by counting hands.',
  keywords:'worked example cards hand no hearts combinations counting',
  src:'LN p.6', slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 2 · Worked example'},
  {t:'title', text:'Worked example: a card hand two ways (1/2)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figHand,
      caption:'Each stage is the next card: a heart (H) or not (N). Only the path N, N, N, N has no heart.'}
  ], right:[
    {t:'note', kind:'def', head:'Given', html:'Four cards are dealt from a well-shuffled deck of $52$, which holds $13$ hearts.<div class="nsep"></div>Find the probability of no hearts, first by counting hands and then with a tree.',
      ask:{key:'m2-ex-hand', q:'Which expression is right?', choices:['$(3/4)^{4}$','$\\binom{39}4/\\binom{52}4$','$39/52$'], answer:1,
        why:'The four cards are distinct, so count unordered hands. $(3/4)^{4}$ would hold with replacement.'}},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 1 · Count the hands', tex:'\\begin{aligned}\\binom{52}{4}&=\\frac{52\\cdot51\\cdot50\\cdot49}{4!}=270\\,725\\\\\\binom{39}{4}&=\\frac{39\\cdot38\\cdot37\\cdot36}{4!}=82\\,251\\end{aligned}',
        note:'A hand is an unordered set of $4$ cards. A hand with no hearts takes all $4$ cards from the $52-13=39$ others.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 2 · Way 1, the ratio', tex:'P(\\text{no hearts})=\\frac{82\\,251}{270\\,725}=\\frac{6327}{20\\,825}\\approx0.3038',
        note:'All hands are equally likely. Both counts are unordered, and the fraction cancels by $13$.'}]}
  ]}
]},

{ id:'m2-ex-hand-b', module:'M2', nav:'Worked example: a card hand two ways (2/2)', title:'Worked example: a card hand two ways (2/2)',
  objective:'Find the same probability by multiplying along a tree, and check that the two ways agree.',
  keywords:'worked example cards hand no hearts tree without replacement conditional product check',
  slide:true, steps:3, blocks:[
  {t:'eyebrow', text:'Module 2 · Worked example'},
  {t:'title', text:'Worked example: a card hand two ways (2/2)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figHand,
      caption:'The same deal as a tree. The path N, N, N, N is the only one with no heart.'}
  ], right:[
    {t:'eq', label:'Step 3 · Way 2, the branches of the path', tex:'\\begin{aligned}P(N_1)&=\\tfrac{39}{52}, & P(N_2\\mid N_1)&=\\tfrac{38}{51}\\\\P(N_3\\mid N_1N_2)&=\\tfrac{37}{50}, & P(N_4\\mid N_1N_2N_3)&=\\tfrac{36}{49}\\end{aligned}',
      note:'After each card that is not a heart, one fewer such card and one fewer card are left.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 4 · Multiply along the path', tex:'\\frac{39\\cdot38\\cdot37\\cdot36}{52\\cdot51\\cdot50\\cdot49}=\\frac{1\\,974\\,024}{6\\,497\\,400}\\approx0.3038',
        note:'This is the multiplication rule, applied once for each card.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'ok', head:'Check', html:'Both ways give $0.3038$. Each hand is $4!$ ordered deals, and this factor cancels between the top and the bottom.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'err', head:'Common error', html:'Writing $(39/52)^{4}=(3/4)^{4}\\approx0.3164$. That holds only if each card is put back before the next one.'}]}
  ]}
]},

realGallery({ id:'m2-real-count', nav:'Counting around us', title:'Counting around us',
  eyebrow:E22,
  objective:'See where counting rules give probabilities and sizes in practice.',
  keywords:'examples counting birthday problem pascal triangle code space passwords symmetry',
  figs:[
    [figBirthday, 'The chance that two of $n$ people share a birthday, with $365$ equally likely days and independent birthdays. It passes $1/2$ at $n=23$.'],
    [figPascal, 'Pascal’s triangle lists $\\binom nk$ row by row. Row $6$ holds $\\binom62=15$.'],
    [figCodeSpace, 'Code spaces: $10^{4}$ and $10^{6}$ digit codes, and $8$ letters from $26$ or from $62$ symbols.'],
    [figSymmetry, '$\\binom{12}k$ for each $k$. Keeping $4$ of $12$ and leaving out $4$ both give $495$.']
  ],
  notes:[
    {t:'note', kind:'def', head:'Count first', html:'Many probabilities are a ratio of two counts. The counting rules give each count without a list of the outcomes.'},
    {t:'note', kind:'warn', head:'Many pairs', html:'With $365$ equally likely days and independent birthdays, a group of $23$ people has a shared birthday with probability $0.5073$. The group holds $\\binom{23}2=253$ pairs, and each pair can match.'}
  ]
}),

labScene('m2-lab-count', 'Counting samples', E22,
  'Compare the number of samples under the three ways of sampling as n and k change.',
  'laboratory counting permutations combinations with replacement without replacement ordered unordered',
  'Choose $n$, $k$ and a way of sampling. Compare the counts, and watch the ordered count become $k!$ times the unordered one.', 'CN'),

codeScene('m2-code-count', 'Counting', E22,
  'Check the counting formulas by brute-force enumeration and find probabilities by counting.',
  'code matlab python program counting permutations combinations enumeration cards birthday'),

/* ---------------------------------------------------------------- 2.3 ---- */
{ id:'m2-trials', module:'M2', nav:'Independent trials', title:'Independent trials',
  objective:'Find the probability of one sequence of independent trials.',
  keywords:'independent trials success failure sequence probability product bernoulli repeated',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:E23},
  {t:'title', text:'Independent trials'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figWords5(3, '10110'),
      caption:'The $10$ sequences of $5$ trials with exactly $3$ successes ($1$). Each has probability $p^{3}(1-p)^{2}$. The ringed one is $10110$.'}
  ], right:[
    {t:'note', kind:'def', head:'Definition', html:'<b>Independent trials</b> repeat one subexperiment. Each trial succeeds with the same probability $p$, and the trials are mutually independent.'},
    {t:'eq', label:'One sequence', tex:'P(\\text{a given sequence with } n_1 \\text{ successes and } n_0 \\text{ failures})=p^{n_1}(1-p)^{n_0}'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'warn', head:'Product of trial probabilities', html:'Mutual independence turns the probability of the whole sequence into a product, one factor for each trial.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Given', html:'Each trial succeeds with probability $p=0.6$.<div class="nsep"></div>What is the probability of the sequence $10110$?',
        ask:{key:'m2-trials', choices:['$0.03456$','$0.6$','$0.3456$'], answer:0,
          why:'$0.6^{3}(0.4)^{2}=0.216\\times0.16=0.03456$.'}}]}
  ]}
]},

{ id:'m2-binomial', module:'M2', nav:'The binomial probability', title:'The binomial probability',
  objective:'Find the probability of k successes in n independent trials.',
  keywords:'binomial probability k successes n trials formula most likely count np',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:E23},
  {t:'title', text:'The binomial probability'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figBinom({n:10, p:0.3, key:k=> k===3 ? 'out' : null}),
      caption:'The probability of $k$ successes in $n=10$ trials with $p=0.3$. The green bar is $P(K=3)\\approx0.2668$.'}
  ], right:[
    {t:'eq', label:'Binomial probability · fixed $n$, independent trials, one $p$', tex:'P(K=k)=\\binom nk p^{k}(1-p)^{n-k},\\quad k=0,1,\\dots,n'},
    {t:'note', kind:'def', head:'The count $K$', html:'$K$ is the number of successes in the $n$ trials. It takes the values $0,1,\\dots,n$.'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'warn', head:'Most likely is not likely', html:'The most likely count is near $np$. Its own probability can still be small: with $n=100$ and $p=0.5$, $P(K=50)\\approx0.07959$.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Given', html:'$n=10$ trials with $p=0.3$.<div class="nsep"></div>Which count $k$ is most likely?',
        ask:{key:'m2-binomial', choices:['$2$','$3$','$5$'], answer:1,
          why:'The bars peak at $k=3=np$: $P(K=3)\\approx0.2668$ is above $P(K=2)\\approx0.2335$.'}}]}
  ]}
]},

{ id:'m2-binomial-b', module:'M2', nav:'The binomial probability (derivation)', title:'The binomial probability (derivation)',
  objective:'Derive the binomial probability from independent trials, counting and axiom 3.',
  keywords:'derivation binomial probability sequences k successes independence count axiom 3 sum',
  slide:true, steps:3, blocks:[
  {t:'eyebrow', text:E23},
  {t:'title', text:'The binomial probability (derivation)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figWords5(3, '10110'),
      caption:'The $10$ sequences of $5$ trials with exactly $3$ successes. The event $\\{K=3\\}$ is the union of these $10$ sequences.'}
  ], right:[
    {t:'eq', label:'Step 1 · One sequence with $k$ successes', tex:'P(\\text{one such sequence})=p^{k}(1-p)^{n-k}',
      note:'The trials are mutually independent, so the probability is a product. It has $k$ factors $p$ and $n-k$ factors $1-p$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · Count the sequences', tex:'\\#\\{\\text{sequences with }k\\text{ successes}\\}=\\binom nk',
        note:'A sequence is fixed by the $k$ places of its successes, chosen from $n$ places.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 3 · Add the disjoint sequences', tex:'P(K=k)=\\binom nk\\,p^{k}(1-p)^{n-k}',
        note:'Two different sequences cannot both occur, so axiom 3 adds their equal probabilities.'}]},
    {t:'reveal', at:3, items:[
      {t:'eq', label:'Step 4 · $n=10$, $p=0.3$, $k=3$', tex:'\\begin{aligned}P(K=3)&=\\binom{10}3(0.3)^{3}(0.7)^{7}\\\\&\\approx120(0.027)(0.08235)\\approx0.2668\\end{aligned}',
        note:'$\\binom{10}3=\\tfrac{10\\cdot9\\cdot8}{3!}=120$ and $0.7^{7}\\approx0.08235$.'}]}
  ]}
]},

{ id:'m2-atleast', module:'M2', nav:'At least one success', title:'At least one success',
  objective:'Find the probability of at least one success, and the number of trials needed to reach a target.',
  keywords:'at least one success complement one minus none number of trials target logarithm detection',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:E23},
  {t:'title', text:'At least one success'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figAtLeast,
      caption:'Each scan detects a target with probability $0.2$, independently. The chance of at least one detection in $n$ scans first reaches $0.95$ at $n=14$.'}
  ], right:[
    {t:'eq', label:'At least one', tex:'P(K\\ge1)=1-P(K=0)=1-(1-p)^{n}'},
    {t:'eq', label:'The smallest $n$ · $0<p<1$, $0<q<1$', tex:'\\begin{aligned}1-(1-p)^{n}&\\ge q\\\\(1-p)^{n}&\\le1-q\\\\n\\ln(1-p)&\\le\\ln(1-q)\\\\n&\\ge\\frac{\\ln(1-q)}{\\ln(1-p)}\\end{aligned}',
      note:'Subtract $1$ and multiply by $-1$, which turns the inequality. Take $\\ln$, which keeps the order, with $\\ln(a^{n})=n\\ln a$. Divide by $\\ln(1-p)<0$, which turns it again. Round $n$ up.'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'warn', head:'Check both sides', html:'With $p=0.2$ and $q=0.95$ the bound is $13.43$. Then $1-0.8^{13}\\approx0.9450$ falls short, and $1-0.8^{14}\\approx0.9560$ reaches the target.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Given', html:'Each trial succeeds with probability $0.5$.<div class="nsep"></div>How many trials make $P(K\\ge1)\\ge0.99$?',
        ask:{key:'m2-atleast', choices:['$6$','$7$','$10$'], answer:1,
          why:'$1-0.5^{6}\\approx0.9844$ falls short and $1-0.5^{7}\\approx0.9922$ reaches it, so $n=7$.'}}]}
  ]}
]},

{ id:'m2-multi-prob', module:'M2', nav:'More than two outcomes a trial', title:'More than two outcomes a trial',
  objective:'Find the probability of given counts of each outcome in independent trials with several outcomes.',
  keywords:'multinomial probability several outcomes trials packets audio video text counts',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:E23},
  {t:'title', text:'More than two outcomes a trial'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figMultiSeq,
      caption:'One sequence of $10$ packets: $5$ audio (A), $3$ video (V) and $2$ text (T). It is one of $2520$ orders with the same counts.'}
  ], right:[
    {t:'eq', label:'Multinomial probability · $n_0+\\dots+n_{m-1}=n$', tex:'P(n_0,\\dots,n_{m-1})=\\binom{n}{n_0,\\dots,n_{m-1}}p_0^{n_0}\\cdots p_{m-1}^{n_{m-1}}'},
    {t:'note', kind:'def', head:'The symbols', html:'Each trial has $m$ outcomes. Outcome $i$ has probability $p_i$, and $n_i$ counts the trials that give it.'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'warn', head:'Two outcomes', html:'With $m=2$ outcomes a trial the formula is the binomial probability.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Given', html:'A packet is audio, video or text with probabilities $0.5$, $0.3$ and $0.2$, independently of other packets.<div class="nsep"></div>What is the probability of the counts $5$, $3$, $2$ in $10$ packets?',
        ask:{key:'m2-multi-prob', choices:['$0.08505$','$0.00003375$','$0.2520$'], answer:0,
          why:'$2520\\,(0.5)^{5}(0.3)^{3}(0.2)^{2}=2520\\times0.00003375=0.08505$.'}}]}
  ]}
]},

{ id:'m2-multi-prob-b', module:'M2', nav:'More than two outcomes a trial (derivation)', title:'More than two outcomes a trial (derivation)',
  objective:'Derive the multinomial probability the same way as the binomial one, and apply it to packets.',
  keywords:'derivation multinomial probability sequences count multinomial coefficient packets audio video text',
  slide:true, steps:3, blocks:[
  {t:'eyebrow', text:E23},
  {t:'title', text:'More than two outcomes a trial (derivation)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figMultiSeq,
      caption:'One sequence of $10$ packets with counts $5$, $3$, $2$. Every reordering of it has the same probability.'}
  ], right:[
    {t:'eq', label:'Step 1 · One sequence with the given counts', tex:'P(\\text{one such sequence})=p_0^{n_0}\\,p_1^{n_1}\\cdots p_{m-1}^{n_{m-1}}',
      note:'The trials are independent, so the probability is a product with one factor for each trial.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · Count and add the sequences', tex:'P(n_0,\\dots,n_{m-1})=\\binom{n}{n_0,\\dots,n_{m-1}}p_0^{n_0}\\cdots p_{m-1}^{n_{m-1}}',
        note:'The multinomial coefficient counts the sequences. They are disjoint, so axiom 3 adds their equal probabilities.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 3 · The packets, the count', tex:'\\binom{10}{5,3,2}=\\frac{10!}{5!\\,3!\\,2!}=\\frac{3\\,628\\,800}{120\\cdot6\\cdot2}=2520',
        note:'$5$ audio, $3$ video and $2$ text packets in $10$ places.'}]},
    {t:'reveal', at:3, items:[
      {t:'eq', label:'Step 4 · The packets, the probability', tex:'\\begin{aligned}(0.5)^{5}(0.3)^{3}(0.2)^{2}&=0.03125(0.027)(0.04)=0.00003375\\\\P(5,3,2)&=2520(0.00003375)=0.08505\\end{aligned}',
        note:'One sequence is very unlikely. The $2520$ orders together make the count fairly likely.'}]}
  ]}
]},

{ id:'m2-ex-packet', module:'M2', nav:'Worked example: an error-correcting code (1/2)', title:'Worked example: an error-correcting code (1/2)',
  objective:'Write the event of correct decoding as a sum of binomial terms, and find its first term.',
  keywords:'worked example packet bits error correcting code binomial sum at most t errors',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 2 · Worked example'},
  {t:'title', text:'Worked example: an error-correcting code (1/2)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figBinom({n:20, p:0.02, kmax:6, ylabel:'P(K=k)', key:k=> k<=2 ? 'out' : 'err'}),
      caption:'The probability of $k$ bit errors in $20$ bits. The code corrects the green cases and fails on the red ones, which are too small to see.'}
  ], right:[
    {t:'note', kind:'def', head:'Given', html:'A packet of $20$ bits is sent. Each bit is in error with probability $0.02$, independently. Decoding succeeds exactly when at most $2$ bits are in error.<div class="nsep"></div>Find the probability that the packet is decoded correctly, and compare it with no code.',
      ask:{key:'m2-ex-packet', q:'Predict the answer first.', choices:['$0.6676$','$0.9929$','$0.9400$'], answer:1,
        why:'Almost every packet has $0$, $1$ or $2$ errors.'}},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 1 · The event and its sum', tex:'\\begin{aligned}C&=\\{K\\le2\\}=\\{K=0\\}\\cup\\{K=1\\}\\cup\\{K=2\\}\\\\P(C)&=\\sum_{k=0}^{2}\\binom{20}{k}(0.02)^{k}(0.98)^{20-k}\\end{aligned}',
        note:'$K$, the number of bit errors, is binomial with $n=20$ and $p=0.02$. The three counts are disjoint, so their probabilities add.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 2 · No error', tex:'P(K=0)=\\binom{20}0(0.02)^{0}(0.98)^{20}=0.98^{20}\\approx0.6676',
        note:'$\\binom{20}0=1$ and $(0.02)^{0}=1$. Every bit is right.'}]}
  ]}
]},

{ id:'m2-ex-packet-b', module:'M2', nav:'Worked example: an error-correcting code (2/2)', title:'Worked example: an error-correcting code (2/2)',
  objective:'Find the remaining binomial terms, add them, and compare the code with no code.',
  keywords:'worked example packet binomial terms one two errors sum decoded correctly compare no code',
  slide:true, steps:3, blocks:[
  {t:'eyebrow', text:'Module 2 · Worked example'},
  {t:'title', text:'Worked example: an error-correcting code (2/2)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figBinom({n:20, p:0.02, kmax:6, ylabel:'P(K=k)', key:k=> k<=2 ? 'out' : 'err'}),
      caption:'The three green bars are the terms of the sum. The red bars, $k\\ge3$, are where the code fails.'}
  ], right:[
    {t:'eq', label:'Step 3 · One and two errors', tex:'\\begin{aligned}P(K=1)&=20(0.02)(0.98)^{19}\\approx0.4(0.6812)\\approx0.2725\\\\P(K=2)&=190(0.02)^{2}(0.98)^{18}\\approx0.076(0.6951)\\approx0.05283\\end{aligned}',
      note:'$\\binom{20}1=20$ and $\\binom{20}2=\\tfrac{20\\cdot19}{2}=190$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 4 · Add the three terms', tex:'P(C)\\approx0.6676+0.2725+0.05283\\approx0.9929',
        note:'Without the code a packet needs $K=0$, which has probability $0.6676$ only.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'ok', head:'Check', html:'The code fails with probability $1-0.9929\\approx0.0071$, the red bars. They are too small to see, as the figure shows.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'err', head:'Common error', html:'Leaving out $\\binom{20}{k}$: $0.02(0.98)^{19}\\approx0.01362$ is one sequence with one error, not all $20$ of them.'}]}
  ]}
]},

realGallery({ id:'m2-real-trials', nav:'Independent trials around us', title:'Independent trials around us',
  eyebrow:E23,
  objective:'Recognise independent trials in coding, inspection and repeated attempts.',
  keywords:'examples repetition code majority acceptance sampling binomial at least one attempts',
  figs:[
    [figRepetition, 'Each bit sent three times, decoded by majority. The error rate drops from $p$ (dashed) to $3p^{2}-2p^{3}$.'],
    [figOC, 'A lot is accepted if a sample of $10$ parts holds at most one defective. The curve is $P(\\text{accept})$ against the defect rate $q$.'],
    [()=>figBinom({n:100, p:0.5, kmin:30, kmax:70, w:520, h:270, xtarget:5, ylabel:'', key:k=> k===50 ? 'out' : null}), '$100$ fair coin tosses. The most likely count, $50$, has probability only $0.07959$.'],
    [figManyTries, 'At least one success in $n$ tries, for $p=0.05$ (teal), $0.1$ (violet) and $0.3$ (amber). Rare successes need many tries.']
  ],
  notes:[
    {t:'note', kind:'def', head:'Repeat and count', html:'Independent trials model repeated bits, inspected parts and repeated attempts. Each use needs a fixed $n$, independence and one $p$.'},
    {t:'note', kind:'warn', head:'Check independence', html:'Burst errors on a radio link hit neighbouring bits together. The bits are then dependent, and the binomial formula can misstate the chance of many errors, most often by understating it.'}
  ]
}),

labScene('m2-lab-binom', 'Binomial trials', E23,
  'Change n, p and k, and find the fewest trials that make at least one success likely enough.',
  'laboratory binomial trials n p k at least one target number of trials pmf bars',
  'Move $n$, $p$ and $k$, and read $P(K=k)$. In the second mode, find the fewest trials that make at least one success likely enough.', 'BI'),

codeScene('m2-code-trials', 'Independent trials', E23,
  'Compute binomial probabilities by formula and by simulation, and size a number of trials.',
  'code matlab python program binomial pmf simulation at least one error correcting code multinomial'),

/* ---------------------------------------------------------------- 2.4 ---- */
{ id:'m2-chain', module:'M2', nav:'From a sequence to a number', title:'From a sequence to a number',
  objective:'Follow one problem through the module: tree, counting and independent trials.',
  keywords:'summary chain method tree counting binomial at least one',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 2 · Summary'},
  {t:'title', text:'From a sequence to a number'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figChain,
      caption:'The tools of the module, in the order a problem uses them. Each box names the section where the tool is built.'}
  ], right:[
    {t:'note', kind:'def', head:'Method', html:'<ol class="steps"><li>Draw the stages in order, with conditional branch probabilities.</li><li>Multiply along paths and add the leaves of the event.</li><li>For equally likely outcomes, count the event and $S$ the same way.</li><li>For independent trials, use the binomial formula or one minus none.</li></ol>'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'warn', head:'Check', html:'The leaves add to $1$, every count is a whole number, and every probability lies in $[0,1]$.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Given', html:'Each of $4$ independent trials succeeds with probability $0.5$.<div class="nsep"></div>What is $P(K=2)$?',
        ask:{key:'m2-chain', choices:['$1/2$','$3/8$','$1/4$'], answer:1,
          why:'$\\binom42/2^{4}=6/16=3/8$.'}}]}
  ]}
]},

{ id:'m2-quick', module:'M2', nav:'Quick check', title:'Quick check',
  objective:'Check the module ideas with six short predictions.',
  keywords:'quick check predict tree counting combinations binomial at least one multinomial',
  budget:'a set of six prediction cards. The questions carry no figure',
  slide:true, steps:0, blocks:[
  {t:'eyebrow', text:'Module 2 · Quick check'},
  {t:'title', text:'Quick check'},
  {t:'grid', cols:3, gap:'22px 20px', style:'flex:1;grid-auto-rows:1fr;padding-bottom:8px', items:[
    [{t:'note', kind:'def', head:'Tree', html:'A node has two branches. One carries $0.35$. The other carries',
      ask:{key:'m2-qc0', choices:['$0.35$','$0.65$','$1$'], answer:1,
        why:'The branches leaving a node add to $1$.'}}],
    [{t:'note', kind:'def', head:'Permutations', html:'The number of $3$-letter codes from $5$ letters, no letter repeated, is',
      ask:{key:'m2-qc1', choices:['$10$','$60$','$125$'], answer:1,
        why:'$(5)_3=5\\cdot4\\cdot3=60$.'}}],
    [{t:'note', kind:'def', head:'Combinations', html:'$\\binom{10}{7}$ equals',
      ask:{key:'m2-qc2', choices:['$\\binom{10}{3}$','$\\binom{7}{3}$','$10\\cdot7$'], answer:0,
        why:'Choosing $7$ to keep is choosing $3$ to leave out. Both are $120$.'}}],
    [{t:'note', kind:'def', head:'Binomial', html:'With $n=3$ and $p=0.5$, $P(K=1)$ is',
      ask:{key:'m2-qc3', choices:['$1/8$','$3/8$','$1/2$'], answer:1,
        why:'$\\binom31(0.5)^{3}=3/8$.'}}],
    [{t:'note', kind:'def', head:'At least one', html:'Two independent tries each succeed with probability $0.5$. $P(\\text{at least one})$ is',
      ask:{key:'m2-qc4', choices:['$0.5$','$0.75$','$1$'], answer:1,
        why:'$1-0.5^{2}=0.75$.'}}],
    [{t:'note', kind:'def', head:'Fixed counts', html:'The number of $4$-letter words with two $a$, one $b$ and one $c$ is',
      ask:{key:'m2-qc5', choices:['$6$','$12$','$24$'], answer:1,
        why:'$4!/(2!\\,1!\\,1!)=24/2=12$: swapping the two $a$ gives the same word.'}}]
  ]}
]},

{ id:'m2-synth', module:'M2', nav:'Summary', title:'Module 2 summary',
  objective:'Collect the results this module contributes to the rest of the course.',
  keywords:'summary tree counting permutation combination binomial at least one multinomial recall',
  dark:true, steps:1, blocks:[
  {t:'eyebrow', text:'Module 2 · Summary'},
  {t:'title', text:'Module 2 summary'},
  /* Ten results as prompts, in the order of the module: the student answers
     each one aloud, then opens the card. */
  {t:'raw', html:()=>RECALL.deck('m2', [
    {q:'What does a branch of a tree carry?', a:'A probability conditional on the path that leads to it. The branches leaving a node add to $1$.'},
    {q:'How is the probability of an event read off a tree?', a:'Multiply along each path to get its leaf, then add the leaves that make up the event.'},
    {q:'What is the fundamental principle of counting?', a:'Stages with $n_1,\\dots,n_k$ outcomes give $n_1n_2\\cdots n_k$ outcomes in all.'},
    {q:'What is $(n)_k$?', a:'$n!/(n-k)!$, the number of ordered samples of $k$ drawn without replacement from $n$.'},
    {q:'What is $\\binom nk$?', a:'$n!/(k!\\,(n-k)!)=(n)_k/k!$, the number of unordered samples of $k$ from $n$.'},
    {q:'How many ordered samples with replacement are there?', a:'$m^{n}$ for $n$ draws from $m$ objects.'},
    {q:'When is $P(A)=|A|/|S|$ by counting valid?', a:'When the outcomes are equally likely and both counts are made the same way.'},
    {q:'What is the binomial probability?', a:'$\\binom nk p^{k}(1-p)^{n-k}$, for a fixed $n$, independent trials and one common $p$.'},
    {q:'How is $P(\\text{at least one success})$ found?', a:'As $1-(1-p)^{n}$: one minus the probability of no success.'},
    {q:'What is the multinomial probability?', a:'$\\frac{n!}{n_0!\\cdots n_{m-1}!}\\,p_0^{n_0}\\cdots p_{m-1}^{n_{m-1}}$ for $n$ independent trials, each with $m$ outcomes of fixed probabilities.'}
  ], {cols:2})}
]},

{ id:'m2-projects', module:'M2', nav:'Projects to try', title:'Projects to try',
  objective:'Offer three optional projects that use the module on simulated experiments.',
  keywords:'projects matlab python simulation birthday problem retransmission error correcting code monte carlo',
  dark:true, steps:0, blocks:[
  {t:'eyebrow', text:'Module 2 · Projects'},
  {t:'title', text:'Projects to try'},
  {t:'raw', html:()=>PROJECTS.deck('m2', [
    {title:'Shared birthdays',
     aim:'Simulate groups of people and compare the share with a shared birthday against the exact formula.',
     learn:['Counting ordered samples with and without replacement.','The complement "no two share".','How a simulation checks a counting result.'],
     steps:['Write the exact probability that $n$ people all have different birthdays as $(365)_n/365^{n}$.',
            'Simulate $10\\,000$ groups of $23$ people with a fixed seed and count the groups with a match.',
            'Repeat for $n=10,20,\\dots,60$ and plot the simulated share over the exact curve.',
            'Find the smallest $n$ for which a match is more likely than not.'],
     look:'The simulated points lie on the exact curve, which passes $1/2$ at $n=23$. The large number of pairs, $\\binom n2$, explains why the answer is so small.'},
    {title:'A retransmission protocol',
     aim:'Simulate a link that sends each packet up to $N$ times, and compare the delivery rate with $1-(1-p)^{N}$.',
     learn:['A tree that stops at the first success.','The "at least one" rule.','Why independence matters for the result.'],
     steps:['Simulate $10^{5}$ packets with success probability $p=0.7$ for each sending and $N=3$.',
            'Record the delivery rate and the share of packets that need each number of sendings.',
            'Compare them with the leaves $0.7$, $0.21$, $0.063$ and with $0.973$.',
            'Now let a failed sending make the next one fail with probability $0.6$, and repeat.'],
     look:'With independent sendings the shares match the tree. When failures come in bursts, the delivery rate falls below $1-(1-p)^{N}$.'},
    {title:'An error-correcting code by simulation',
     aim:'Simulate packets of bits sent over a noisy link and check the binomial sum that gives the chance a code corrects them.',
     learn:['The binomial probability of $k$ errors in $n$ bits.','A sum of binomial terms, $P(K\\le t)$.','What independence of bit errors buys.'],
     steps:['Simulate $10^{5}$ packets of $20$ bits, each bit in error with probability $0.02$ independently, with a fixed seed.',
            'Count the errors in each packet and the share of packets with at most $2$.',
            'Compare the share with $P(K\\le2)\\approx0.9929$ and the counts of $0$, $1$ and $2$ errors with the three binomial terms.',
            'Now let an error make the next bit err with probability $0.5$, and repeat.'],
     look:'With independent errors the share matches $0.9929$. When errors come in bursts, the share no longer matches the binomial value, because the bits are no longer independent.'}
  ])}
]}

];

window.SCENES_M2 = SC;
})();
