/* Course notes — Chapter 2.

   Chapter 2 carries the teaching slides of Module 2 in their order, one h3 to a
   slide, with the step each slide leaves out written back in. A worked example
   takes an h3 of its own. The laboratories and the code pages have no
   counterpart here. Every figure below is drawn from the same data as the
   slide figure it stands for; a figure played in frames is shown at the frames
   its caption names. */
(function(){
const P = PLOT, C = P.COL;
const TX = (s, o) => P.texName(s, o);
const { tint, widen, chips, treeG } = PFIG;
const SVG = (W, H, g) => `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" role="img" font-family="Inter,-apple-system,sans-serif">${g.join('')}</svg>`;
/* n choose k, exact for the sizes used here */
const comb = (n, k) => { if(k<0 || k>n) return 0; let r = 1; for(let i=1;i<=k;i++) r = r*(n-k+i)/i; return Math.round(r); };
/* the binomial probability of k successes in n trials */
const binom = (n, p, k) => comb(n,k) * Math.pow(p,k) * Math.pow(1-p,n-k);

/* ---- the page and the shared shapes of the chapter ---------------------- */
/* a slide figure set narrower than the text, so its labels keep a readable size */
const narrow = (s, pct) => `<div style="max-width:${pct}%;margin:0 auto">${s}</div>`;
/* the canvas of a gallery figure, as on the slides */
const EXO = o => Object.assign({w:520, h:270, pad:{l:62,r:20,t:20,b:44}}, o);
/* a gallery's four figures as two rows of two, each with its caption */
const gallery = figs => [0,2].map(i=>({t:'figrow', n:2, items:figs.slice(i,i+2).map(([svg,cap])=>({svg, cap}))}));

/* ---- 2.1 tree diagrams -------------------------------------------------- */
/* Up to three sendings, each arriving with probability 0.7; sending stops at
   the first arrival. Arrivals green, the all-fail leaf red. */
const RETRY = () => ({kids:[
  {lab:'S_1', p:'0.7', leaf:'0.7', hi:'out'},
  {lab:'F_1', p:'0.3', kids:[
    {lab:'S_2', p:'0.7', leaf:'0.21', hi:'out'},
    {lab:'F_2', p:'0.3', kids:[
      {lab:'S_3', p:'0.7', leaf:'0.063', hi:'out'},
      {lab:'F_3', p:'0.3', leaf:'0.027', hi:'err'}]}]}]});
const figRetry = () => treeG({w:640, h:400, root:RETRY()});

/* Three machines with shares 0.5, 0.3, 0.2, then a test: pass (P) or fail (F).
   Mode 'm2p' marks one path; mode 'fail' marks the failures, M3 green. */
function figMachines(mode){
  const sh = ['0.5','0.3','0.2'], ok = ['0.95','0.90','0.80'], bad = ['0.05','0.10','0.20'],
        lp = ['0.475','0.27','0.16'], lf = ['0.025','0.03','0.04'];
  return treeG({w:640, h:420, labW:52, leafW:96, root:{kids:sh.map((s,i)=>({lab:`M_${i+1}`, p:s, kids:[
    {lab:'P', p:ok[i], leaf:lp[i], hi: mode==='m2p' && i===1 ? 'h' : null},
    {lab:'F', p:bad[i], leaf:lf[i], hi: mode==='fail' ? (i===2 ? 'out' : 'h') : null}]}))}});
}

/* Two coordinated traffic lights at one frame: the tree, the event G2, the
   event W (wait at least once), and G1 within R2. */
function figLights(f){
  const L = (lab, p, leaf, hi) => ({lab, p, leaf, hi:hi || null});
  return treeG({w:640, h:400, root:{kids:[
    {lab:'G_1', p:'0.6', kids:[L('G_2','0.8','0.48', f===1 && 'h'), L('R_2','0.2','0.12', f===2 ? 'h' : f===3 ? 'out' : null)]},
    {lab:'R_1', p:'0.4', kids:[L('G_2','0.2','0.08', (f===1 || f===2) && 'h'), L('R_2','0.8','0.32', (f===2 || f===3) && 'h')]}]}});
}

/* gallery trees */
const figWeather = () => treeG({w:520, h:250, labW:46, leafW:70, top:26, bot:26, root:{kids:[
  {lab:'R', p:'0.3', kids:[{lab:'R', p:'0.6', leaf:'0.18', hi:'h'}, {lab:'D', p:'0.4', leaf:'0.12'}]},
  {lab:'D', p:'0.7', kids:[{lab:'R', p:'0.2', leaf:'0.14', hi:'h'}, {lab:'D', p:'0.8', leaf:'0.56'}]}]}});
const figBestOf3 = () => treeG({w:520, h:250, labW:36, leafW:70, top:20, bot:20, pfs:14, lfs:16, root:{kids:[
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

const GAL_TREES = [
  [figWeather, 'Rain (R) or dry (D) today, then tomorrow. Rain tomorrow is $0.18+0.14=0.32$.'],
  [figBestOf3, 'A best-of-three match, with $A$ winning a game with probability $0.6$. $A$ wins the match with probability $0.648$.'],
  [figDraw2, 'Two draws without replacement from $2$ red and $3$ blue. Two different colours: $3/5$.'],
  [figInspect, 'A part is defective (D) with probability $0.05$, and $90\\%$ of defects are caught (C). A missed defect (M) has probability $0.005$.']
];

/* ---- 2.2 counting methods ----------------------------------------------- */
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

/* Two draws from a, b, c, d in a 4x4 grid at one frame: all sixteen ordered
   pairs, the twelve with no repeat, or the six sets below the diagonal. */
function figGrid4(f){
  const L = 'abcd', c = 64, X0 = 116, Y0 = 26, W = 600, H = Y0 + 4*c + 70, g = [];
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

/* gallery: the birthday probability against the size of the group */
function figBirthday(){
  const a = P.Axes(EXO({xr:[0,60], yr:[0,1], xlabel:'n', ylabel:'', yticksOverride:[0,0.5,1], xtarget:6}));
  const pts = []; let q = 1;
  for(let n=1;n<=60;n++){ q *= (365-n+1)/365; pts.push([n, 1-q]); }
  a.poly(pts, {color:C.in});
  a.poly([[23,0],[23,0.5073]], {color:C.h, dash:'5 4', width:1.6});
  a.note(25, 0.40, 'n=23', {tex:true, anchor:'start', color:C.h, fs:15});
  return a.svg();
}
/* gallery: Pascal's triangle, rows 0 to 6, with one entry marked */
function figPascal(){
  const W = 520, H = 270, g = [];
  for(let r=0;r<=6;r++) for(let k=0;k<=r;k++){
    const x = W/2 + (k - r/2)*58, y = 30 + r*36, on = r===6 && k===2;
    if(on) g.push(`<circle cx="${x}" cy="${y-6}" r="17" ${tint(C.h,0.34)} stroke="${C.h}" stroke-width="1.8"/>`);
    g.push(TX(String(comb(r,k)), {xMid:x, baseline:y, size:16, color:on ? C.ink : C.muted, figW:W}));
  }
  return SVG(W, H, g);
}
/* gallery: the size of four code spaces on a log scale */
function figCodeSpace(){
  const v = [4, 6, 8*Math.log10(26), 8*Math.log10(62)], nm = ['4 digits','6 digits','8 lower','8 mixed'];
  const a = P.Axes(EXO({xr:[0.4,4.6], yr:[0,16], xlabel:'', ylabel:'\\log_{10}N', xticksOverride:[1,2,3,4],
    xtickfmt:x=>nm[x-1], yticksOverride:[0,5,10,15]}));
  v.forEach((y,i)=>{ a.rect(i+1-0.3, 0, i+1+0.3, y, {fill:C.dec.in, stroke:C.in, width:1.6});
    a.note(i+1, y+0.8, y.toFixed(1), {anchor:'middle', color:C.ink, fs:14}); });
  return a.svg();
}
/* gallery: the symmetry of n choose k for n = 12 */
function figSymmetry(){
  const a = P.Axes(EXO({xr:[-0.7,12.7], yr:[0,1050], xlabel:'k', ylabel:'', xticksOverride:[0,2,4,6,8,10,12], yticksOverride:[0,495,924], zeroAxes:false}));
  for(let k=0;k<=12;k++){ const on = k===4 || k===8;
    a.rect(k-0.35, 0, k+0.35, comb(12,k), {fill:on ? C.dec.h : C.dec.in, stroke:on ? C.h : C.in, width:1.5}); }
  return a.svg();
}

const GAL_COUNT = [
  [figBirthday, 'The chance that two of $n$ people share a birthday, with $365$ equally likely days and independent birthdays. It passes $1/2$ at $n=23$.'],
  [figPascal, 'Pascal’s triangle lists $\\binom nk$ row by row. Row $6$ holds $\\binom62=15$.'],
  [figCodeSpace, 'Code spaces: $10^{4}$ and $10^{6}$ digit codes, and $8$ letters from $26$ or from $62$ symbols.'],
  [figSymmetry, '$\\binom{12}k$ for each $k$. Keeping $4$ of $12$ and leaving out $4$ both give $495$.']
];

/* ---- 2.3 independent trials --------------------------------------------- */
/* Bars of the binomial probabilities for k = kmin..kmax; `key(k)` colours a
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
/* gallery curves */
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

const GAL_TRIALS = [
  [figRepetition, 'Each bit sent three times, decoded by majority. The error rate drops from $p$ (dashed) to $3p^{2}-2p^{3}$.'],
  [figOC, 'A lot is accepted if a sample of $10$ parts holds at most one defective. The curve is $P(\\text{accept})$ against the defect rate $q$.'],
  [()=>figBinom({n:100, p:0.5, kmin:30, kmax:70, w:520, h:270, xtarget:5, ylabel:'', key:k=> k===50 ? 'out' : null}), '$100$ fair coin tosses. The most likely count, $50$, has probability only $0.07959$.'],
  [figManyTries, 'At least one success in $n$ tries, for $p=0.05$ (teal), $0.1$ (violet) and $0.3$ (amber). Rare successes need many tries.']
];

/* ---- 2.4 summary -------------------------------------------------------- */
/* The chapter as a chain of tools, top to bottom. */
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

/* A project card: aim, what it practises, the steps and what to look for. */
const project = (hd, aim, learn, steps, look) => ({t:'box', kind:'def', hd,
  html: aim + '<br><b>Practises:</b> ' + learn.join(' ') + '<ol>' + steps.map(s=>`<li>${s}</li>`).join('') + '</ol><b>Look for:</b> ' + look});

window.C2 = [

/* ================= CHAPTER 2 ================= */
{t:'h1', num:'CHAPTER 2', text:'Sequential experiments'},
{t:'p', lead:true, text:'A packet is sent up to three times, and each sending arrives with probability $0.7$. What is the chance that it gets through, and how many sendings does it use?'},
{t:'p', text:'Such an experiment happens in stages. Each stage is a small experiment of its own, and its model may depend on the stages before it. Chapter 1 handled two stages with the multiplication rule. This chapter handles any number of stages.'},
{t:'fig', svg:()=>narrow(figRetry(),66), cap:'Up to three sendings, each arriving (S) with probability $0.7$. The tree stops at the first arrival. The green leaves are arrivals, and the red leaf is three failures (F).', short:'A packet sent up to three times.'},
{t:'p', text:'The packet is lost only when all three sendings fail. That has probability $0.3^{3}=0.027$, so the packet gets through with probability $0.973$. Section 2.1 reads every outcome off the tree.'},
{t:'p', text:'Two results carry through the chapter. A tree multiplies the probabilities along a path and adds the paths that make up an event. In $n$ independent trials with success probability $p$, the chance of $k$ successes is $\\binom nk p^{k}(1-p)^{n-k}$.'},

/* ---------------------------------------------------------------- 2.1 */
{t:'h2', num:'2.1', text:'Tree diagrams'},

{t:'h3', text:'Sequential experiments'},
{t:'p', text:'Many experiments are carried out one step after another. A part is made, then tested. A bit is sent, then received. The steps can be modelled one at a time.'},
{t:'box', kind:'def', hd:'Sequential experiment', html:'A <b>sequential experiment</b> is a sequence of subexperiments performed in order. The model of a later subexperiment may depend on the outcomes before it.'},
{t:'box', kind:'def', hd:'Tree diagram', html:'Each subexperiment is drawn as branches leaving a node. A path from the root to a leaf is one outcome of the whole experiment.'},
{t:'p', text:'An outcome records the result of every stage. So each leaf is one outcome, and no two leaves share an outcome.'},
{t:'fig', svg:()=>narrow(figMachines(),66), cap:'A part is made on one of three machines, then tested: pass (P) or fail (F). The first stage has three branches, and each is followed by two.', short:'A machine and test experiment.'},
{t:'p', text:'For example, the machine and test experiment has three machines, and each is followed by two test results. The tree has $3\\times2=6$ leaves, so the experiment has $6$ outcomes.'},
{t:'box', kind:'err', hd:'Common error', html:'Add the branches, $3+2=5$. Every machine is followed by both test results, so the counts multiply.'},

{t:'h3', text:'The rules of a tree'},
{t:'p', text:'The numbers on a tree are probabilities. A first-stage branch carries an unconditional probability. A later branch carries a probability conditional on the path that leads to it.'},
{t:'box', kind:'def', hd:'Branch probabilities', html:'A first-stage branch carries $P(M_i)$. A branch from $M_i$ to P carries $P(P\\mid M_i)$, the pass rate of machine $M_i$.'},
{t:'p', text:'A leaf is the intersection of the events along its path. The multiplication rule of Chapter 1 gives its probability as the product of the branches.'},
{t:'eqbox', cap:'Key result: leaf probability', tex:'P(M_i\\cap P)=P(M_i)\\,P(P\\mid M_i)',
 after:'A longer path multiplies more factors. Each factor is conditional on everything before it.'},
{t:'fig', svg:()=>narrow(figMachines('m2p'),66), cap:'The amber path is "made on $M_2$ and passes". Its probability is $0.3\\times0.90=0.27$.', short:'One path of the machine tree.'},
{t:'p', text:'An event is a set of leaves. The leaves are disjoint, so axiom 3 adds them. This is the law of total probability, read off the tree.'},
{t:'box', kind:'warn', hd:'Two checks', html:'The branches leaving one node add to $1$. The leaves of the whole tree add to $1$.'},
{t:'p', text:'For example, a part passes on three paths, one for each machine.'},
{t:'eqbox', cap:'A part passes', tex:'\\begin{aligned}P(P)&=0.5(0.95)+0.3(0.90)+0.2(0.80)\\\\&=0.475+0.27+0.16\\\\&=0.905\\end{aligned}',
 after:'The failure leaves add to $0.025+0.03+0.04=0.095$, and $0.905+0.095=1$.'},
{t:'box', kind:'err', hd:'Common error', html:'Give the pass rate of one machine, such as $0.95$, as $P(P)$. Every machine contributes a leaf, weighted by its share of the parts.'},

{t:'h3', text:'Two traffic lights'},
{t:'p', text:'This example reads unconditional and conditional probabilities off the leaves of a two-stage tree.'},
{t:'fig', svg:()=>narrow(figLights(3),66), cap:'The last of four frames, $G_1\\mid R_2$. The amber and green leaves make up $R_2$. The green leaf is the part of $R_2$ that is also $G_1$.', short:'The traffic-light tree.'},
{t:'ex', hd:'Example 2.1 — two traffic lights', rows:[
 ['Given','Two traffic lights are timed together. The first is green ($G_1$) with probability $0.6$. The second shows the same colour as the first with probability $0.8$ whatever the first shows: $P(G_2\\mid G_1)=P(R_2\\mid R_1)=0.8$.'],
 ['Find','$P(G_2)$, the probability $P(W)$ of waiting at one light or more, and $P(G_1\\mid R_2)$.'],
 ['Method','Draw the first light, then the second. A second-stage branch is $0.8$ when the colour repeats and $0.2$ when it changes. Multiply along each path, then add the leaves of each event. For the conditional probability, divide by the leaves of $R_2$.'],
 ['Solution','The four leaves are products along the paths. $$\\begin{aligned}P(G_1G_2)&=0.6(0.8)=0.48, & P(G_1R_2)&=0.6(0.2)=0.12\\\\P(R_1G_2)&=0.4(0.2)=0.08, & P(R_1R_2)&=0.4(0.8)=0.32\\end{aligned}$$ The second light is green on two leaves. $$P(G_2)=0.48+0.08=0.56$$ The driver waits unless both lights are green. $$P(W)=1-P(G_1G_2)=1-0.48=0.52$$ The second light is red on two leaves, and one of them starts with $G_1$. $$\\begin{aligned}P(R_2)&=0.12+0.32=0.44\\\\P(G_1\\mid R_2)&=\\frac{0.12}{0.44}=\\frac{3}{11}\\approx0.2727\\end{aligned}$$'],
 ['Check','The four leaves add to one: $0.48+0.12+0.08+0.32=1$. A red second light makes $G_1$ less likely than its prior $0.6$, because the colours tend to repeat.']
]},
{t:'box', kind:'err', hd:'Common error', html:'Read $P(G_1\\mid R_2)$ off the branch from $G_1$ to $R_2$. That branch is $P(R_2\\mid G_1)=0.2$, the condition the other way round.'},

{t:'h3', text:'Reading a tree backwards'},
{t:'p', text:'A tree is drawn in the order the stages happen. A question can still ask about an earlier stage, given what a later stage showed.'},
{t:'p', text:'Start from the definition of conditional probability. The numerator is one leaf. The denominator is the sum of the leaves in the observed event.'},
{t:'eqbox', cap:'Posterior from the leaves', tex:'\\begin{aligned}P(M_3\\mid F)&=\\frac{P(M_3\\cap F)}{P(F)}\\\\&=\\frac{0.04}{0.025+0.03+0.04}=\\frac{0.04}{0.095}\\end{aligned}',
 after:'It needs $P(F)>0$.'},
{t:'box', kind:'def', hd:'Bayes’ rule on a tree', html:'The denominator adds the leaves in the observed event. The numerator adds those leaves that also lie in the event asked about. This is Bayes’ rule from Chapter 1, read off the tree.'},
{t:'fig', svg:()=>narrow(figMachines('fail'),66), cap:'A part fails. The amber and green leaves make up $F$. The green leaf is the part of $F$ that came from $M_3$.', short:'The failure leaves of the machine tree.'},
{t:'box', kind:'warn', hd:'Undefined case', html:'If the leaves of the observed event add to $0$, the conditional probability is not defined.'},
{t:'p', text:'For example, a part from the machine tree fails. Then $P(M_3\\mid F)=0.04/0.095=8/19\\approx0.4211$. Machine $M_3$ makes only $20\\%$ of the parts but $42\\%$ of the failures.'},
{t:'box', kind:'err', hd:'Common error', html:'Give the prior $0.2$ or the failure rate $P(F\\mid M_3)=0.20$ as the answer. The posterior weighs the two against all the failure leaves.'},

{t:'h3', text:'Attempts until success'},
{t:'p', text:'This example draws a tree that stops on a path as soon as the experiment ends there.'},
{t:'fig', svg:()=>narrow(figRetry(),66), cap:'The tree stops on a path as soon as a sending arrives (S). Arrival leaves are green, and the leaf with three failures (F) is red.', short:'Attempts until the first arrival.'},
{t:'ex', hd:'Example 2.2 — attempts until success', rows:[
 ['Given','A packet is sent up to three times. Each sending arrives with probability $0.7$, independently of the others, and sending stops at the first arrival.'],
 ['Find','The probability of each outcome, $P(\\text{arrives})$, and the probability that a third sending is used.'],
 ['Method','Draw one stage for each sending. A path ends at the first arrival, so the tree has four leaves. By independence every branch is $0.7$ for an arrival and $0.3$ for a failure. Multiply along each path.'],
 ['Solution','The four leaves are products along the paths. $$\\begin{aligned}P(S_1)&=0.7\\\\P(F_1S_2)&=0.3(0.7)=0.21\\\\P(F_1F_2S_3)&=0.3^{2}(0.7)=0.063\\\\P(F_1F_2F_3)&=0.3^{3}=0.027\\end{aligned}$$ The packet arrives on three of the leaves. $$P(\\text{arrives})=0.7+0.21+0.063=0.973$$ A third sending is used when the first two fail, whatever the third does. $$P(F_1F_2)=0.3^{2}=0.09$$'],
 ['Check','The leaves add to one: $0.973+0.027=1$. The two leaves after $F_1F_2$ add to $0.063+0.027=0.09$.']
]},
{t:'box', kind:'err', hd:'Common error', html:'Draw three full stages with $8$ leaves. Sending stops at the first arrival, so a path that has arrived has no later stage.'},

{t:'h3', text:'Trees around us'},
{t:'box', kind:'def', hd:'Follow the order', html:'Draw the stages in the order they happen. The branch probabilities then come straight from the problem statement.'},
...gallery(GAL_TREES),
{t:'box', kind:'warn', hd:'Trees that stop', html:'A path ends when the experiment ends on it. A tree need not have the same depth on every path.'},

/* ---------------------------------------------------------------- 2.2 */
{t:'h2', num:'2.2', text:'Counting methods'},

{t:'h3', text:'The fundamental principle of counting'},
{t:'p', text:'When outcomes are equally likely, a probability is a ratio of two counts. Listing every outcome is slow. The counting rules give a count without the list.'},
{t:'box', kind:'def', hd:'Fundamental principle', html:'An experiment has $k$ subexperiments. If subexperiment $i$ has $n_i$ outcomes whatever happened before it, the experiment has $n_1n_2\\cdots n_k$ outcomes.'},
{t:'eqbox', cap:'Key result: fundamental principle', tex:'n_1\\times n_2\\times\\cdots\\times n_k\\ \\text{outcomes}'},
{t:'p', text:'The tree of the experiment shows why. The root has $n_1$ branches. Every node at stage $i$ has $n_i$ branches, so the number of leaves is the product.'},
{t:'fig', svg:()=>narrow(figProduct(),66), cap:'Three frequency bands ($b$) and four power levels ($p$) give $3\\times4=12$ settings. The setting $b_2p_3$ is marked.', short:'Twelve settings of a transmitter.'},
{t:'p', text:'For example, each setting also chooses one of $2$ antennas. The number of settings is $3\\times4\\times2=24$.'},
{t:'box', kind:'warn', hd:'Counts independent of earlier outcomes', html:'The count at a stage must not depend on earlier outcomes. The choices themselves may change, as long as their number does not.'},

{t:'h3', text:'Permutations'},
{t:'p', text:'An ordered sample takes objects one at a time and records the order. Without replacement, a chosen object cannot be chosen again.'},
{t:'box', kind:'def', hd:'$k$-permutation', html:'An ordered sample of $k$ distinct objects from $n$ is a <b>$k$-permutation</b>. Its number is written $(n)_k$.'},
{t:'p', text:'Apply the fundamental principle to the $k$ draws. The first draw has $n$ choices. Each later draw has one choice fewer than the draw before it.'},
{t:'eqbox', cap:'Derivation', tex:'\\begin{aligned}(n)_k&=n(n-1)\\cdots(n-k+1)\\\\&=\\frac{n(n-1)\\cdots(n-k+1)\\,(n-k)!}{(n-k)!}=\\frac{n!}{(n-k)!}\\end{aligned}',
 after:'The middle step multiplies and divides by $(n-k)!$. Its factors complete the product down to $1$.'},
{t:'eqbox', cap:'Key result: $k$-permutations of $n$ objects', tex:'(n)_k=n(n-1)\\cdots(n-k+1)=\\frac{n!}{(n-k)!}'},
{t:'fig', svg:()=>narrow(figSlots([['first, second and third place', [8,7,6], '336']]),62), cap:'Three of $8$ runners take first, second and third place. There are $8$ choices for first, then $7$, then $6$.', short:'Three places from eight runners.'},
{t:'box', kind:'def', hd:'All the objects', html:'With $k=n$ there are $n!$ orderings of the $n$ objects. By definition $0!=1$, so the formula also gives $(n)_n=n!/0!=n!$.'},
{t:'p', text:'For example, five distinct files wait to be printed. There are five choices for the first file, four for the second, and so on. So they can be queued in $5!=120$ orders.'},
{t:'box', kind:'err', hd:'Common error', html:'Give $5^{5}=3125$. That count lets a file be printed twice. A queue uses each file once.'},

{t:'h3', text:'Combinations'},
{t:'p', text:'Often only the set of chosen objects counts, not their order. Such an unordered sample is a combination.'},
{t:'p', text:'Build an ordered sample in two stages. First choose a set of $k$ objects. Then put those $k$ objects in order, in $k!$ ways. The fundamental principle multiplies the two counts.'},
{t:'eqbox', cap:'Derivation', tex:'(n)_k=\\binom nk\\,k!\\qquad\\Longrightarrow\\qquad\\binom nk=\\frac{(n)_k}{k!}'},
{t:'eqbox', cap:'Key result: $n$ choose $k$', tex:'\\binom nk=\\frac{(n)_k}{k!}=\\frac{n!}{k!\\,(n-k)!}'},
{t:'fig', svg:()=>narrow(figCombPerm(),70), cap:'Choosing $2$ of $A,B,C,D$. Each of the six sets appears in $2!$ orders, which gives the $12$ ordered samples.', short:'Sets and their orders.'},
{t:'box', kind:'def', hd:'Symmetry and range', html:'Choosing $k$ objects to keep is choosing $n-k$ to leave out, so $\\binom nk=\\binom n{n-k}$. For $k<0$ or $k>n$, $\\binom nk=0$.'},
{t:'p', text:'For example, a test bench holds $3$ of $9$ boards, and the order does not count. There are $(9)_3=9\\cdot8\\cdot7=504$ ordered samples. Each set appears in $3!=6$ orders, so $\\binom93=504/6=84$ sets are possible.'},
{t:'box', kind:'err', hd:'Common error', html:'Give $504$. That number counts each set of boards once for every order.'},

{t:'h3', text:'Sampling with replacement'},
{t:'p', text:'Sampling with replacement returns each chosen object before the next draw. An object can then be chosen more than once.'},
{t:'box', kind:'def', hd:'Statement', html:'When each chosen object is returned before the next draw, every draw has $m$ outcomes. The draws are identical subexperiments, so the product gives $m^{n}$.'},
{t:'eqbox', cap:'Key result: with replacement', tex:'m^{n}\\ \\text{ordered samples of size } n \\text{ from } m \\text{ objects}'},
{t:'figrow', n:2, items:[
 {svg:()=>figGrid4(0), cap:'Frame 1, ordered with replacement: all $4^{2}=16$ pairs.', short:'Two draws with replacement.'},
 {svg:()=>figGrid4(2), cap:'Frame 3, unordered without replacement: the $\\binom42=6$ sets below the diagonal.', short:'Two draws as sets.'}
]},
{t:'p', text:'Frame 2, ordered without replacement, drops the diagonal. That leaves the $(4)_2=12$ ordered pairs with no repeat. The cells below the diagonal then hold one order of each set.'},
{t:'box', kind:'warn', hd:'Three counts', html:'For $k$ draws from $n$ objects: ordered with replacement $n^{k}$, ordered without replacement $(n)_k$, unordered without replacement $\\binom nk$.'},
{t:'p', text:'For example, a DNA string of length $5$ uses the letters $A$, $C$, $G$ and $T$. A letter may repeat, so this is sampling with replacement. There are $4^{5}=1024$ strings.'},
{t:'box', kind:'err', hd:'Common error', html:'Give $5!=120$. That count orders five different letters. A letter can repeat, so every position has all four letters.'},

{t:'h3', text:'Words with fixed counts'},
{t:'p', text:'Some sequences are fixed by how many times each symbol appears. A binary word with a given number of ones is the simplest case.'},
{t:'box', kind:'def', hd:'Binary words', html:'A length-$n$ word with $n_1$ ones is a choice of $n_1$ positions. So there are $\\binom n{n_1}$ such words.'},
{t:'fig', svg:()=>narrow(figWords5(2),70), cap:'The $\\binom52=10$ binary words of length $5$ with exactly two $1$s. The two positions of its $1$s fix each word.', short:'Binary words with two ones.'},
{t:'p', text:'With $m$ symbols, place them one symbol at a time. Choose the $n_0$ places of the first symbol among all $n$. Then choose $n_1$ of the $n-n_0$ places that remain, and so on.'},
{t:'eqbox', cap:'Derivation', tex:'\\binom{n}{n_0}\\binom{n-n_0}{n_1}\\cdots=\\frac{n!}{n_0!\\,(n-n_0)!}\\cdot\\frac{(n-n_0)!}{n_1!\\,(n-n_0-n_1)!}\\cdots',
 after:'Each factor $(n-n_0)!$, $(n-n_0-n_1)!$ and so on cancels against the next. The last factor ends in $0!=1$.'},
{t:'eqbox', cap:'Key result: multinomial coefficient', tex:'\\binom{n}{n_0,\\dots,n_{m-1}}=\\frac{n!}{n_0!\\,n_1!\\cdots n_{m-1}!},\\qquad n_0+\\dots+n_{m-1}=n'},
{t:'p', text:'For example, a sequence of length $6$ holds three $a$, two $b$ and one $c$. Place the $a$s in $\\binom63=20$ ways, then the $b$s in $\\binom32=3$ ways. The $c$ takes the last place.'},
{t:'eqbox', cap:'Three symbols', tex:'\\binom63\\binom32\\binom11=20\\cdot3\\cdot1=60=\\frac{6!}{3!\\,2!\\,1!}=\\frac{720}{12}'},
{t:'box', kind:'err', hd:'Common error', html:'Give $6!=720$. Swapping two $a$s gives the same sequence, so each sequence is counted $3!\\,2!\\,1!=12$ times.'},

{t:'h3', text:'Probability by counting'},
{t:'p', text:'With equally likely outcomes, $P(A)=|A|/|S|$. The counting rules give both counts.'},
{t:'box', kind:'def', hd:'One way of counting', html:'The ratio needs equally likely outcomes. Count the event and $S$ the same way, both ordered or both unordered. An ordered count is $k!$ times the unordered one, so the ratio does not change.'},
{t:'fig', svg:()=>narrow(figBad(),70), cap:'Two parts are drawn without replacement from $5$ good (G) and $3$ defective (D) parts. Every pair of parts is equally likely.', short:'Five good and three defective parts.'},
{t:'p', text:'Count unordered pairs first. Then count ordered pairs, and the ratio is the same.'},
{t:'eqbox', cap:'Both defective, two ways', tex:'\\begin{aligned}P(\\text{both D})&=\\frac{\\binom32}{\\binom82}=\\frac{3}{28}\\\\P(\\text{both D})&=\\frac{(3)_2}{(8)_2}=\\frac{3\\cdot2}{8\\cdot7}=\\frac{6}{56}=\\frac{3}{28}\\end{aligned}'},
{t:'box', kind:'err', hd:'Common error', html:'Divide an ordered count by an unordered one. Here $6/28$ is wrong: the $6$ ordered pairs of defective parts belong over the $56$ ordered pairs.'},
{t:'p', text:'For example, exactly one part is defective when one good and one defective part are drawn. That gives $\\binom51\\binom31=15$ pairs, so the probability is $15/28$. The three cases add to one: $3/28+15/28+10/28=1$, with $\\binom52=10$ good pairs.'},

{t:'h3', text:'A lock code'},
{t:'p', text:'This example finds probabilities for a random code by counting with and without repetition.'},
{t:'fig', svg:()=>narrow(figSlots([['every code', [8,8,8,8], '4096', 'in'], ['four different digits', [8,7,6,5], '1680', 'out']]),62), cap:'All codes against the codes with four different digits. Each slot holds the number of choices for that symbol.', short:'Counting lock codes.'},
{t:'ex', hd:'Example 2.3 — a lock code', rows:[
 ['Given','A lock code has $4$ symbols, each one of the digits $1$ to $8$, and digits may repeat. A code is chosen at random.'],
 ['Find','The probability that all four digits differ, and the probability of at least one $8$. Then the chance of opening, in one try, a code known to hold the digits $5,5,3,3$ in some order.'],
 ['Method','The codes are ordered samples with replacement, all equally likely. Count $S$ with $8^{4}$ and the codes with distinct digits with $(8)_4$. For at least one $8$, count the complement, the codes with no $8$. For the last part, count the orders of $5,5,3,3$ as words with fixed counts.'],
 ['Solution','Count each set of codes. $$|S|=8^{4}=4096,\\qquad (8)_4=8\\cdot7\\cdot6\\cdot5=1680,\\qquad 7^{4}=2401$$ The last count is the codes with no $8$: each symbol has $7$ choices. Divide by $|S|$. $$\\begin{aligned}P(\\text{all differ})&=\\frac{1680}{4096}=\\frac{105}{256}\\approx0.4102\\\\P(\\text{at least one }8)&=1-\\frac{2401}{4096}=\\frac{1695}{4096}\\approx0.4138\\end{aligned}$$ The two $5$s take $2$ of the $4$ slots, and the $3$s fill the rest. So $\\binom42=6$ codes are possible, and one try succeeds with probability $1/6$.'],
 ['Check','The arrangements of $5,5,3,3$ are $4!/(2!\\,2!)=24/4=6$, the multinomial coefficient. Both probabilities lie in $[0,1]$.']
]},
{t:'box', kind:'err', hd:'Common error', html:'Give $1/24$ for the last part. Swapping the two $5$s, or the two $3$s, gives the same code, so only $6$ of the $24$ orders differ.'},

{t:'h3', text:'A card hand two ways'},
{t:'p', text:'This example finds one probability by counting hands, then again by multiplying along a tree.'},
{t:'fig', svg:()=>narrow(figHand(),72), cap:'Each stage is the next card: a heart (H) or not (N). Only the path N, N, N, N has no heart.', short:'The no-heart path of a four-card deal.'},
{t:'ex', hd:'Example 2.4 — a card hand two ways', rows:[
 ['Given','Four cards are dealt from a well-shuffled deck of $52$, which holds $13$ hearts.'],
 ['Find','The probability of no hearts, first by counting hands and then with a tree.'],
 ['Method','The cards are distinct and the hand is unordered, so every set of $4$ cards is equally likely. Count the hands drawn from the $39$ cards that are not hearts. Then follow the one path of the tree with no heart, and multiply its conditional probabilities.'],
 ['Solution','Way 1 counts hands. $$\\frac{\\binom{39}{4}}{\\binom{52}{4}}=\\frac{82\\,251}{270\\,725}=\\frac{6327}{20\\,825}\\approx0.3038$$ Way 2 deals one card at a time. After each card that is not a heart, one fewer card and one fewer non-heart remain. $$\\frac{39}{52}\\cdot\\frac{38}{51}\\cdot\\frac{37}{50}\\cdot\\frac{36}{49}\\approx0.3038$$'],
 ['Check','Both ways give $0.3038$. The tree product is $(39)_4/(52)_4$, and dividing the top and bottom by $4!$ turns it into the ratio of Way 1.']
]},
{t:'box', kind:'err', hd:'Common error', html:'Give $(3/4)^{4}\\approx0.3164$. That product holds with replacement. Without it, each card changes the deck that the next card is drawn from.'},

{t:'h3', text:'Counting around us'},
{t:'box', kind:'def', hd:'Count first', html:'Many probabilities are a ratio of two counts. The counting rules give each count without a list of the outcomes.'},
...gallery(GAL_COUNT),
{t:'box', kind:'warn', hd:'Many pairs', html:'With $365$ equally likely days and independent birthdays, a group of $23$ people has a shared birthday with probability $0.5073$. The group holds $\\binom{23}2=253$ pairs, and each pair can match.'},

/* ---------------------------------------------------------------- 2.3 */
{t:'h2', num:'2.3', text:'Independent trials'},

{t:'h3', text:'Independent trials'},
{t:'p', text:'Many experiments repeat one simple step. A bit is sent many times, or many parts are inspected. Each step either succeeds or fails.'},
{t:'box', kind:'def', hd:'Independent trials', html:'<b>Independent trials</b> repeat one subexperiment. Each trial succeeds with the same probability $p$, and the trials are mutually independent.'},
{t:'p', text:'A sequence of trials is an intersection, one event for each trial. Mutual independence turns its probability into a product, one factor for each trial. A success gives a factor $p$ and a failure a factor $1-p$.'},
{t:'eqbox', cap:'Key result: one sequence', tex:'P(\\text{one sequence with } n_1 \\text{ successes, } n_0 \\text{ failures})=p^{n_1}(1-p)^{n_0}',
 after:'The order of the successes does not change the product.'},
{t:'fig', svg:()=>narrow(figWords5(3,'10110'),70), cap:'The $10$ sequences of $5$ trials with exactly $3$ successes ($1$). Each has probability $p^{3}(1-p)^{2}$. The ringed one is $10110$.', short:'Sequences with three successes.'},
{t:'p', text:'For example, each trial succeeds with probability $p=0.6$. The sequence $10110$ has three successes and two failures.'},
{t:'eqbox', cap:'The sequence 10110', tex:'p(1-p)\\,p\\,p\\,(1-p)=0.6^{3}(0.4)^{2}=0.216\\times0.16=0.03456'},
{t:'box', kind:'err', hd:'Common error', html:'Give $0.6$ because three of five trials succeed. The probability of one whole sequence is a product of five factors.'},

{t:'h3', text:'The binomial probability'},
{t:'p', text:'Often only the number of successes counts, not which trials succeed. Let $K$ be the number of successes in $n$ independent trials.'},
{t:'p', text:'The event $K=k$ holds every sequence with $k$ successes. There are $\\binom nk$ such sequences, one for each choice of the successful trials. Each has probability $p^{k}(1-p)^{n-k}$. The sequences are mutually exclusive, so their probabilities add.'},
{t:'eqbox', cap:'Key result: binomial probability', tex:'P(K=k)=\\binom nk p^{k}(1-p)^{n-k},\\quad k=0,1,\\dots,n',
 after:'It needs a fixed $n$, independent trials and one common $p$.'},
{t:'fig', svg:()=>narrow(figBinom({n:10, p:0.3, key:k=> k===3 ? 'out' : null}),62), cap:'The probability of $k$ successes in $n=10$ trials with $p=0.3$. The green bar is $P(K=3)\\approx0.2668$.', short:'Binomial probabilities for n = 10, p = 0.3.'},
{t:'box', kind:'warn', hd:'Most likely is not likely', html:'The most likely count is near $np$. Its own probability can still be small: with $n=100$ and $p=0.5$, $P(K=50)\\approx0.07959$.'},
{t:'p', text:'For example, take $n=10$ trials with $p=0.3$. The bars peak at $k=3=np$.'},
{t:'eqbox', cap:'The two largest bars', tex:'\\begin{aligned}P(K=3)&=\\binom{10}{3}(0.3)^{3}(0.7)^{7}=120\\times0.027\\times0.08235\\approx0.2668\\\\P(K=2)&=\\binom{10}{2}(0.3)^{2}(0.7)^{8}\\approx0.2335\\end{aligned}'},
{t:'box', kind:'err', hd:'Common error', html:'Leave out $\\binom nk$. Without it the formula gives the probability of one sequence, not of every sequence with $k$ successes.'},

{t:'h3', text:'At least one success'},
{t:'p', text:'"At least one success" holds many sequences. Its complement, "no success", holds only one.'},
{t:'p', text:'The one sequence with no success has probability $(1-p)^{n}$. The complement rule gives the rest.'},
{t:'eqbox', cap:'Key result: at least one', tex:'P(K\\ge1)=1-P(K=0)=1-(1-p)^{n}'},
{t:'p', text:'A design asks for the fewest trials that reach a target $q$. Rearrange the inequality and take logarithms.'},
{t:'eqbox', cap:'The smallest $n$', tex:'\\begin{aligned}1-(1-p)^{n}&\\ge q\\\\(1-p)^{n}&\\le 1-q\\\\n\\ln(1-p)&\\le\\ln(1-q)\\\\n&\\ge\\frac{\\ln(1-q)}{\\ln(1-p)}\\end{aligned}',
 after:'This needs $0<p<1$ and $0<q<1$, so that both logarithms exist. The inequality turns in the last step because $\\ln(1-p)<0$. Round the bound up to a whole number.'},
{t:'fig', svg:()=>narrow(figAtLeast(),62), cap:'Each scan detects a target with probability $0.2$, independently. The chance of at least one detection in $n$ scans first reaches $0.95$ at $n=14$.', short:'At least one detection in n scans.'},
{t:'box', kind:'warn', hd:'Check both sides', html:'With $p=0.2$ and $q=0.95$ the bound is $13.43$. Then $1-0.8^{13}\\approx0.9450$ falls short, and $1-0.8^{14}\\approx0.9560$ reaches the target.'},
{t:'p', text:'For example, each trial succeeds with probability $0.5$, and the target is $P(K\\ge1)\\ge0.99$. The bound is $\\ln(0.01)/\\ln(0.5)\\approx6.644$, so $n=7$. Indeed $1-0.5^{6}\\approx0.9844$ falls short and $1-0.5^{7}\\approx0.9922$ reaches it.'},
{t:'box', kind:'err', hd:'Common error', html:'Add $p$ once for each trial. Ten trials with $p=0.2$ would then give $2$, which is not a probability. The sum counts sequences with several successes more than once.'},

{t:'h3', text:'More than two outcomes a trial'},
{t:'p', text:'A trial can have more than two outcomes. A packet may be audio, video or text. The binomial probability extends to this case.'},
{t:'p', text:'Let each trial give outcome $i$ with probability $p_i$, for $i=0,\\dots,m-1$. A sequence with $n_i$ outcomes of type $i$ has probability $p_0^{n_0}\\cdots p_{m-1}^{n_{m-1}}$, by independence. The multinomial coefficient counts those sequences.'},
{t:'eqbox', cap:'Key result: multinomial probability', tex:'P(n_0,\\dots,n_{m-1})=\\binom{n}{n_0,\\dots,n_{m-1}}p_0^{n_0}\\cdots p_{m-1}^{n_{m-1}}',
 after:'Here $n_0+\\dots+n_{m-1}=n$.'},
{t:'fig', svg:()=>narrow(figMultiSeq(),62), cap:'One sequence of $10$ packets: $5$ audio (A), $3$ video (V) and $2$ text (T). It is one of $2520$ orders with the same counts.', short:'One sequence of ten packets.'},
{t:'box', kind:'warn', hd:'Two outcomes', html:'With $m=2$ outcomes a trial the formula is the binomial probability. The multinomial coefficient is then $n!/(n_1!\\,n_0!)=\\binom n{n_1}$.'},
{t:'p', text:'For example, a packet is audio, video or text with probabilities $0.5$, $0.3$ and $0.2$, independently of other packets. Find the probability of the counts $5$, $3$, $2$ in $10$ packets.'},
{t:'eqbox', cap:'Ten packets', tex:'\\begin{aligned}\\frac{10!}{5!\\,3!\\,2!}&=2520\\\\(0.5)^{5}(0.3)^{3}(0.2)^{2}&=0.03125\\times0.027\\times0.04=0.00003375\\\\P(5,3,2)&=2520\\times0.00003375=0.08505\\end{aligned}'},
{t:'box', kind:'err', hd:'Common error', html:'Give $0.00003375$. That is the probability of one sequence, such as the one in the figure. All $2520$ orders have the same counts.'},

{t:'h3', text:'An error-correcting code'},
{t:'p', text:'This example finds the probability that a coded packet is decoded correctly, as a sum of binomial terms.'},
{t:'fig', svg:()=>narrow(figBinom({n:20, p:0.02, kmax:6, ylabel:'P(K=k)', key:k=> k<=2 ? 'out' : 'err'}),62), cap:'The probability of $k$ bit errors in $20$ bits. The code corrects the green cases and fails on the red ones, which are too small to see.', short:'Bit errors in a 20-bit packet.'},
{t:'ex', hd:'Example 2.5 — an error-correcting code', rows:[
 ['Given','A packet of $20$ bits is sent. Each bit is in error with probability $0.02$, independently. The code corrects up to $2$ bit errors.'],
 ['Find','The probability that the packet is decoded correctly, and a comparison with no code.'],
 ['Method','The bits are $20$ independent trials, and a bit error is a "success" with $p=0.02$. Let $K$ be the number of bit errors. The packet is decoded correctly when $K\\le2$. The values $0$, $1$ and $2$ are mutually exclusive, so their binomial terms add.'],
 ['Solution','Write the event and its sum. $$C=\\{K\\le2\\},\\qquad P(C)=\\sum_{k=0}^{2}\\binom{20}{k}(0.02)^{k}(0.98)^{20-k}$$ Evaluate the three terms. $$\\begin{aligned}P(K=0)&=0.98^{20}\\approx0.6676\\\\P(K=1)&=20(0.02)(0.98)^{19}\\approx0.2725\\\\P(K=2)&=190(0.02)^{2}(0.98)^{18}\\approx0.05283\\end{aligned}$$ So $P(C)\\approx0.9929$. Without the code a packet needs $K=0$, which has probability $0.98^{20}\\approx0.6676$.'],
 ['Check','The code fails with probability $1-P(C)\\approx0.007069$, fewer than one packet in $100$. Without the code about one packet in three fails.']
]},
{t:'box', kind:'err', hd:'Common error', html:'Leave out $\\binom{20}{k}$. The term for $k=1$ then gives $0.02(0.98)^{19}\\approx0.01362$, the probability of one error in one named bit.'},

{t:'h3', text:'Independent trials around us'},
{t:'box', kind:'def', hd:'Repeat and count', html:'Independent trials model repeated bits, inspected parts and repeated attempts. Each use needs a fixed $n$, independence and one $p$.'},
...gallery(GAL_TRIALS),
{t:'box', kind:'warn', hd:'Check independence', html:'Burst errors on a radio link hit neighbouring bits together. The bits are then dependent, and the binomial formula can misstate the chance of many errors, most often by understating it.'},

/* ---------------------------------------------------------------- 2.4 */
{t:'h2', num:'2.4', text:'Summary'},

{t:'h3', text:'From a sequence to a number'},
{t:'p', text:'A problem in this chapter uses its tools in a fixed order. The figure lists them, and the method below states the order.'},
{t:'fig', svg:()=>narrow(figChain(),52), cap:'The tools of the chapter, in the order a problem uses them. Each box names the section where the tool is built.', short:'From a sequence to a number.'},
{t:'ol', items:[
 'Draw the stages in order, with conditional branch probabilities.',
 'Multiply along paths and add the leaves of the event.',
 'For equally likely outcomes, count the event and $S$ the same way.',
 'For independent trials, use the binomial formula or one minus none.'
]},
{t:'box', kind:'warn', hd:'Check', html:'The leaves add to $1$, every count is a whole number, and every probability lies in $[0,1]$.'},
{t:'p', text:'For example, each of $4$ independent trials succeeds with probability $0.5$. Every sequence then has probability $0.5^{4}=1/16$, so the problem is a count of sequences.'},
{t:'eqbox', cap:'Two successes in four trials', tex:'P(K=2)=\\binom42(0.5)^{2}(0.5)^{2}=\\frac{6}{16}=\\frac38'},

{t:'h3', text:'Quick check'},
{t:'p', text:'Each question needs no calculation on paper. The answer and its reason follow the question.'},
{t:'q', n:'1', text:'Tree. A node has two branches. One carries $0.35$. What does the other carry?', ans:'$0.65$. The branches leaving a node add to $1$.'},
{t:'q', n:'2', text:'Permutations. How many $3$-letter codes can be made from $5$ letters, with no letter repeated?', ans:'$(5)_3=5\\cdot4\\cdot3=60$.'},
{t:'q', n:'3', text:'Combinations. Which coefficient equals $\\binom{10}{7}$?', ans:'$\\binom{10}{3}$. Choosing $7$ to keep is choosing $3$ to leave out. Both are $120$.'},
{t:'q', n:'4', text:'Binomial. With $n=3$ and $p=0.5$, what is $P(K=1)$?', ans:'$\\binom31(0.5)^{3}=3/8$.'},
{t:'q', n:'5', text:'At least one. Two independent tries each succeed with probability $0.5$. What is $P(\\text{at least one})$?', ans:'$1-0.5^{2}=0.75$.'},
{t:'q', n:'6', text:'Fixed counts. How many $4$-letter words have two $a$, one $b$ and one $c$?', ans:'$4!/(2!\\,1!\\,1!)=24/2=12$: swapping the two $a$ gives the same word.'},

{t:'h3', text:'Summary of results'},
{t:'table', cap:'Summary of Chapter 2: sequential experiments.', short:'Summary of Chapter 2.', head:['Question','Result','Anchor'], rows:[
 ['What does a branch of a tree carry?','A probability conditional on the path that leads to it. The branches leaving a node add to $1$.','YG 2.1'],
 ['How is the probability of an event read off a tree?','Multiply along each path to get its leaf, then add the leaves that make up the event.','YG 2.1'],
 ['What is the fundamental principle of counting?','Stages with $n_1,\\dots,n_k$ outcomes give $n_1n_2\\cdots n_k$ outcomes in all.','YG 2.2'],
 ['What is $(n)_k$?','$n!/(n-k)!$, the number of ordered samples of $k$ drawn without replacement from $n$.','YG 2.2'],
 ['What is $\\binom nk$?','$n!/(k!\\,(n-k)!)=(n)_k/k!$, the number of unordered samples of $k$ from $n$.','YG 2.2'],
 ['How many ordered samples with replacement are there?','$m^{n}$ for $n$ draws from $m$ objects.','YG 2.2'],
 ['When is $P(A)=|A|/|S|$ by counting valid?','When the outcomes are equally likely and both counts are made the same way.','YG 2.2'],
 ['What is the binomial probability?','$\\binom nk p^{k}(1-p)^{n-k}$, for a fixed $n$, independent trials and one common $p$.','YG 2.3'],
 ['How is $P(\\text{at least one success})$ found?','As $1-(1-p)^{n}$: one minus the probability of no success.','YG 2.3'],
 ['What is the multinomial probability?','$\\frac{n!}{n_0!\\cdots n_{m-1}!}\\,p_0^{n_0}\\cdots p_{m-1}^{n_{m-1}}$ for $n$ independent trials, each with $m$ outcomes of fixed probabilities.','YG 2.3']
]},
{t:'box', kind:'ok', hd:'Method', html:'Draw the stages in order before any number. Check that the leaves add to $1$ and that every count is a whole number. Chapter 3 treats a count such as the number of successes as a random variable.'},

{t:'h3', text:'Projects to try'},
{t:'p', text:'Three optional projects use the chapter on simulated experiments. Each gives an aim, what it practises, a few steps and what to look for.'},
project('Shared birthdays',
  'Simulate groups of people and compare the share with a shared birthday against the exact formula.',
  ['Counting ordered samples with and without replacement.','The complement "no two share".','How a simulation checks a counting result.'],
  ['Write the exact probability that $n$ people all have different birthdays as $(365)_n/365^{n}$.',
   'Simulate $10\\,000$ groups of $23$ people with a fixed seed and count the groups with a match.',
   'Repeat for $n=10,20,\\dots,60$ and plot the simulated share over the exact curve.',
   'Find the smallest $n$ for which a match is more likely than not.'],
  'The simulated points lie on the exact curve, which passes $1/2$ at $n=23$. The large number of pairs, $\\binom n2$, explains why the answer is so small.'),
project('A retransmission protocol',
  'Simulate a link that sends each packet up to $N$ times, and compare the delivery rate with $1-(1-p)^{N}$.',
  ['A tree that stops at the first success.','The "at least one" rule.','Why independence matters for the result.'],
  ['Simulate $10^{5}$ packets with success probability $p=0.7$ for each sending and $N=3$.',
   'Record the delivery rate and the share of packets that need each number of sendings.',
   'Compare them with the leaves $0.7$, $0.21$, $0.063$ and with $0.973$.',
   'Now let a failed sending make the next one fail with probability $0.6$, and repeat.'],
  'With independent sendings the shares match the tree. When failures come in bursts, the delivery rate falls below $1-(1-p)^{N}$.'),
project('An error-correcting code by simulation',
  'Simulate packets of bits sent over a noisy link and check the binomial sum that gives the chance a code corrects them.',
  ['The binomial probability of $k$ errors in $n$ bits.','A sum of binomial terms, $P(K\\le t)$.','What independence of bit errors buys.'],
  ['Simulate $10^{5}$ packets of $20$ bits, each bit in error with probability $0.02$ independently, with a fixed seed.',
   'Count the errors in each packet and the share of packets with at most $2$.',
   'Compare the share with $P(K\\le2)\\approx0.9929$ and the counts of $0$, $1$ and $2$ errors with the three binomial terms.',
   'Now let an error make the next bit err with probability $0.5$, and repeat.'],
  'With independent errors the share matches $0.9929$. When errors come in bursts, the share no longer matches the binomial value, because the bits are no longer independent.')

];
})();
