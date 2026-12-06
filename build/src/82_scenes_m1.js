/* ==========================================================================
   Module 1 — Experiments, models and probabilities.

   Textbook Chapter 1: experiments, outcomes and events; the probability
   axioms; conditional probability; partitions, total probability and Bayes'
   rule; independence. The order of ideas and the worked examples follow the
   lecture notes, weeks 1 and 2; every number in an example is new.

   Colour roles for probability (DESIGN.md, Colors): event A takes C.in,
   event B C.mid, an intersection or the conditioning event C.h, a result or
   a posterior C.out, an error C.err. The sample space outline is the axis
   tone.
   ========================================================================== */
(function(){
const P = PLOT, C = P.COL;
const TX = (s, o) => P.texName(s, o);
const f2 = v => (+v).toFixed(2);
const { tint, widen, venn, chips, dice, tree, square, urng } = PFIG;
let UID = 1000;

/* A gallery of four everyday cases closing a section: the figures in a 2×2
   grid, and the cards beside them revealed one at a time. */
function realGallery(cfg){
  return { id:cfg.id, module:'M1', nav:cfg.nav, title:cfg.title,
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
  return { id, module:'M1', nav:`Laboratory {lab} · ${name}`, title:`Laboratory {lab} · ${name}`,
    objective, keywords, slide:true, steps:0, blocks:[
    {t:'eyebrow', text:eyebrow},
    {t:'title', text:`Laboratory {lab} · ${name}`},
    {t:'lede', text:lede},
    {t:'lab', id:key}
  ]};
}
/* A code page: the bank of programs for one section. */
function codeScene(id, name, eyebrow, objective, keywords){
  return { id, module:'M1', nav:`Code · ${name}`, title:`${name} in code`,
    objective, keywords, slide:true, steps:0, budget:'a code page: the program draws its own figure', blocks:[
    {t:'eyebrow', text:eyebrow},
    {t:'title', text:`${name} in code`},
    {t:'raw', html:()=>CODEBANK.page(id)}
  ]};
}

/* ---- figures of the opening ------------------------------------------ */
/* Two dice, with the event "sum is 7" and the event "first die is 2" and the
   one outcome they share. */
const figOpenDice = () => widen(dice({cell:42, dark:true,
  kind:(i,j)=> i+j===7 && i===2 ? 'h' : i+j===7 ? 'in' : i===2 ? 'mid' : null}), 1.25);

/* ---- 1.1 figures ------------------------------------------------------ */
/* A coin toss followed by a die roll: twelve outcomes, one of them circled. */
const figCoinDie = () => chips({w:640, perRow:6, r:27, gap:16, top:60,
  items:['H1','H2','H3','H4','H5','H6','T1','T2','T3','T4','T5','T6'],
  ring:s=> s==='T1' ? 'h' : null, label:s=>`\\text{${s}}`});

/* Three sample spaces of three sizes: a die, the tosses up to the first
   head, and a real number between 1 and 2. */
function figSpaces(){
  const W = 640, H = 400, g = [], x0 = 40;
  const row = (y, title, sub) => {
    g.push(`<text x="${x0}" y="${y}" font-size="18" fill="${C.ink}" font-weight="600">${title}</text>`);
    g.push(`<text x="${W-30}" y="${y}" font-size="15" fill="${C.muted}" text-anchor="end">${sub}</text>`);
  };
  row(42, 'Finite', '|S| = 6');
  for(let k=1;k<=6;k++){ const x = x0+30+(k-1)*62;
    g.push(`<circle cx="${x}" cy="84" r="22" fill="${C.plate}" stroke="${C.ruleStrong}" stroke-width="1.4"/>`);
    g.push(TX(String(k), {xMid:x, baseline:91, size:18, color:C.ink, figW:W})); }
  row(160, 'Countably infinite', 'one outcome for each 1, 2, 3, …');
  ['\\text{H}','\\text{TH}','\\text{TTH}','\\text{TTTH}','\\dots'].forEach((t,k)=>{
    const x = x0+42+k*104;
    if(k<4) g.push(`<rect x="${x-44}" y="180" width="88" height="40" rx="20" fill="${C.plate}" stroke="${C.ruleStrong}" stroke-width="1.4"/>`);
    g.push(TX(t, {xMid:x, baseline:207, size:18, color:C.ink, figW:W}));
  });
  row(286, 'Uncountably infinite', 'every real number in [1, 2]');
  const a = x0+20, b = W-60;
  g.push(`<line x1="${a}" y1="336" x2="${b}" y2="336" stroke="${C.in}" stroke-width="4" stroke-linecap="round"/>`);
  g.push(`<circle cx="${a}" cy="336" r="6" fill="${C.in}"/><circle cx="${b}" cy="336" r="6" fill="${C.in}"/>`);
  g.push(TX('1', {xMid:a, baseline:372, size:17, color:C.muted, figW:W}));
  g.push(TX('2', {xMid:b, baseline:372, size:17, color:C.muted, figW:W}));
  g.push(TX('s=1.3721\\dots', {xMid:a+0.37*(b-a), baseline:318, size:16, color:C.coral, figW:W}));
  g.push(`<circle cx="${f2(a+0.3721*(b-a))}" cy="336" r="6" fill="${C.coral}"/>`);
  return `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" role="img" font-family="Inter,-apple-system,sans-serif">${g.join('')}</svg>`;
}

/* One die: the event E1 = {2} and the event E2 = "even" on the six outcomes. */
const figEvents = () => chips({w:600, perRow:6, r:27, gap:18, top:60, items:[1,2,3,4,5,6],
  kind:s=> s===2 ? 'h' : s%2===0 ? 'mid' : null, ring:s=> s%2===0 ? 'mid' : null});

/* The four set operations on one Venn diagram, played in frames. */
function figSetOps(v){
  const f = v && v.frame!=null ? Math.round(v.frame) : 0;
  const sh = [{a:'in',ab:'h',b:'mid'}, {ab:'h'}, {a:'in'}, {out:'out',b:'out'}][Math.min(Math.max(f,0),3)];
  return venn({shade:sh, w:560, h:360});
}

/* Disjoint events. */
const figDisjoint = () => venn({layout:'disjoint', shade:{a:'in', b:'mid'}, w:560, h:340,
  marks:[['a','\\{1,3,5\\}','in'],['b','\\{2,4,6\\}','mid']], A:'A', B:'B'});

/* De Morgan's law in two frames: the complement of the union, then the
   intersection of the complements, which shade the same region. */
function figDeMorgan(v){
  const f = v && v.frame!=null ? Math.round(v.frame) : 0;
  return venn({shade:{out:'out'}, w:560, h:360,
    marks:[['out', f ? 'A^{c}\\cap B^{c}' : '(A\\cup B)^{c}', 'out']]});
}

/* The 3-bit words, with A = "first bit is 1" and B = "at least two 1s". */
const WORDS = ['000','001','010','011','100','101','110','111'];
const ones = w => w.split('').filter(c=>c==='1').length;
const figWords = (mode) => chips({w:640, perRow:4, r:32, gap:26, top:60, items:WORDS,
  label:w=>`\\texttt{${w}}`,
  kind:w=>{ const a = w[0]==='1', b = ones(w)>=2;
    if(mode==='union') return a||b ? (a&&b ? 'h' : a ? 'in' : 'mid') : null;
    if(mode==='inter') return a&&b ? 'h' : null;
    if(mode==='diff')  return a&&!b ? 'in' : null;
    return a&&b ? 'h' : a ? 'in' : b ? 'mid' : null; },
  ring:w=> (w[0]==='1') ? 'in' : ones(w)>=2 ? 'mid' : null});

/* ---- 1.2 figures ------------------------------------------------------ */
/* Three mutually exclusive events and the probability of their union. */
function figAxioms(){
  const W = 600, H = 340, m = 22, g = [];
  g.push(`<rect x="${m}" y="${m}" width="${W-2*m}" height="${H-2*m}" fill="none" stroke="${C.axis}" stroke-width="1.6" rx="3"/>`);
  g.push(TX('S', {xLeft:m+12, baseline:m+30, size:20, color:C.ink, figW:W}));
  [[150,'A_1','0.2','in'],[300,'A_2','0.15','mid'],[450,'A_3','0.1','h']].forEach(([x,n,p,k])=>{
    g.push(`<circle cx="${x}" cy="190" r="62" ${tint(C[k],0.30)}/>`);
    g.push(`<circle cx="${x}" cy="190" r="62" fill="none" stroke="${C[k]}" stroke-width="2.4"/>`);
    g.push(TX(n, {xMid:x, baseline:184, size:20, color:C.ink, figW:W}));
    g.push(TX(p, {xMid:x, baseline:214, size:17, color:C.muted, figW:W}));
  });
  g.push(TX('P(A_1\\cup A_2\\cup A_3)=0.2+0.15+0.1=0.45', {xMid:W/2, baseline:H-38, size:17, color:C.out, figW:W}));
  return `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" role="img" font-family="Inter,-apple-system,sans-serif">${g.join('')}</svg>`;
}

/* Inclusion–exclusion, in frames: P(A), P(B), then the lens counted twice. */
function figUnion(v){
  const f = v && v.frame!=null ? Math.round(v.frame) : 2;
  const sh = [{a:'in', ab:'in'}, {a:'in', ab:'h', b:'mid'}, {a:'in', ab:'err', b:'mid'}][Math.min(Math.max(f,0),2)];
  const mk = f===2 ? [['ab','\\times 2','err']] : [];
  return venn({shade:sh, w:560, h:360, marks:mk});
}

/* One die, the event "prime" = {2, 3, 5}. */
const figEqually = () => chips({w:600, perRow:6, r:27, gap:18, top:60, items:[1,2,3,4,5,6],
  kind:s=> [2,3,5].includes(s) ? 'in' : null, ring:s=> [2,3,5].includes(s) ? 'in' : null});

/* The urn of fifteen balls with A = odd and B = multiple of 3. */
const figUrn = () => chips({w:640, perRow:8, r:25, gap:14, top:58, items:Array.from({length:15},(_,i)=>i+1),
  kind:s=> s%2 && s%3===0 ? 'h' : s%2 ? 'in' : s%3===0 ? 'mid' : null});

/* Relative frequencies of the six faces after n seeded rolls of a fair die. */
function figFaces(v){
  const n = v && v.n ? Math.round(v.n) : 600, u = urng(3), cnt = [0,0,0,0,0,0];
  for(let k=0;k<n;k++) cnt[Math.min(5, Math.floor(6*u()))]++;
  const a = P.Axes({w:600, h:360, xr:[0.4,6.6], yr:[0,0.3], xlabel:'\\text{face}', ylabel:'n_A/n',
    pad:{l:64,r:22,t:20,b:44}, xticksOverride:[1,2,3,4,5,6], xtickfmt:v=>String(v), yticksOverride:[0,0.1,0.2,0.3]});
  cnt.forEach((c,k)=> a.rect(k+1-0.3, 0, k+1+0.3, c/n, {fill:C.dec.in, stroke:C.in, width:1.6}));
  a.hline(1/6, {color:C.coral, dash:'6 5', opacity:1});
  a.note(6.55, 1/6, '\\tfrac16', {tex:true, anchor:'end', dy:-10, color:C.coral, fs:16});
  return a.svg();
}


/* ---- 1.3 figures ------------------------------------------------------ */
/* Conditioning in two frames: A against S, then A ∩ B against B. */
function figCond(v){
  const f = v && v.frame!=null ? Math.round(v.frame) : 1;
  return f ? venn({shade:{b:'h', ab:'out'}, w:560, h:360, marks:[['ab','A\\cap B','out']]})
           : venn({shade:{a:'in', ab:'in'}, w:560, h:360});
}

/* Five balls: red 1, 2, 3 and blue 4, 5; the even ones ringed. */
const figUrnRB = () => chips({w:600, perRow:5, r:30, gap:24, top:60, items:[1,2,3,4,5],
  label:s=> `\\text{${s<=3?'R':'B'}${s}}`, kind:s=> s<=3 ? 'in' : null, ring:s=> s%2===0 ? 'h' : null});

/* Two draws without replacement from 3 good and 2 defective chips. */
const figMult = () => tree({w:640, h:400, hi:[3],
  b1:[['\\text{G}','\\tfrac35'],['\\text{D}','\\tfrac25']],
  b2:[[['\\text{G}','\\tfrac24'],['\\text{D}','\\tfrac24']],[['\\text{G}','\\tfrac34'],['\\text{D}','\\tfrac14']]],
  leaf:['\\tfrac{3}{10}','\\tfrac{3}{10}','\\tfrac{3}{10}','\\tfrac{1}{10}']});

/* ---- 1.4 figures ------------------------------------------------------ */
/* S cut into four strips, with an ellipse A crossing all of them. */
function figPartition(){
  const W = 600, H = 360, m = 22, id = 'pt'+(++UID), g = [], xs = [m, 170, 300, 440, W-m];
  const el = `cx="${W/2}" cy="${H/2+14}" rx="210" ry="88"`;
  g.push(`<defs><clipPath id="${id}"><ellipse ${el}/></clipPath></defs>`);
  const keys = ['in','mid','h','out'];
  for(let k=0;k<4;k++){
    g.push(`<rect x="${xs[k]}" y="${m}" width="${xs[k+1]-xs[k]}" height="${H-2*m}" ${tint(C[keys[k]],0.36)} clip-path="url(#${id})"/>`);
    if(k) g.push(`<line x1="${xs[k]}" y1="${m}" x2="${xs[k]}" y2="${H-m}" stroke="${C.ruleStrong}" stroke-width="1.6"/>`);
    g.push(TX(`B_${k+1}`, {xMid:(xs[k]+xs[k+1])/2, baseline:m+34, size:19, color:C.ink, figW:W}));
    g.push(TX(`A\\cap B_${k+1}`, {xMid:(xs[k]+xs[k+1])/2, baseline:H/2+20, size:15, color:C.ink, figW:W}));
  }
  g.push(`<rect x="${m}" y="${m}" width="${W-2*m}" height="${H-2*m}" fill="none" stroke="${C.axis}" stroke-width="1.6" rx="3"/>`);
  g.push(`<ellipse ${el} fill="none" stroke="${C.in}" stroke-width="2.4"/>`);
  g.push(TX('A', {xLeft:W/2+150, baseline:H/2+14+102, size:20, color:C.in, figW:W}));
  return `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" role="img" font-family="Inter,-apple-system,sans-serif">${g.join('')}</svg>`;
}

/* The three suppliers as columns of the unit square; the amber cells are the
   resistors out of tolerance. With `post`, the third supplier's cell is green. */
const figSuppliers = post => square({p:[0.5,0.3,0.2], q:[0.1,0.2,0.3],
  hi: post ? {'00':'h','10':'h','20':'out'} : {'00':'h','10':'h','20':'h'},
  colTex:['B_1','B_2','B_3'], cols:['ink','ink','ink'],
  rowTex:[['D',0.15,'h'],['D^{c}',0.65,'ink']], top: post ? 'P(B_3\\mid D)=\\tfrac{0.06}{0.17}' : 'P(D)=0.05+0.06+0.06'});

/* The binary channel: two inputs, two outputs, four labelled arrows. */
function figChannel(){
  const W = 600, H = 380, xl = 150, xr = 450, y0 = 90, y1 = 290, g = [];
  const arr = (x1,y1,x2,y2,c) => { const L=Math.hypot(x2-x1,y2-y1), ux=(x2-x1)/L, uy=(y2-y1)/L, e=22;
    const a=[x1+e*ux,y1+e*uy], b=[x2-e*ux,y2-e*uy];
    g.push(`<line x1="${f2(a[0])}" y1="${f2(a[1])}" x2="${f2(b[0]-8*ux)}" y2="${f2(b[1]-8*uy)}" stroke="${c}" stroke-width="2.2"/>`);
    g.push(`<path d="M${f2(b[0])},${f2(b[1])} L${f2(b[0]-11*ux-5*uy)},${f2(b[1]-11*uy+5*ux)} L${f2(b[0]-11*ux+5*uy)},${f2(b[1]-11*uy-5*ux)} Z" fill="${c}"/>`); };
  arr(xl,y0,xr,y0,C.out); arr(xl,y1,xr,y1,C.out); arr(xl,y0,xr,y1,C.err); arr(xl,y1,xr,y0,C.err);
  [[xl,y0,'0'],[xl,y1,'1'],[xr,y0,'0'],[xr,y1,'1']].forEach(([x,y,t])=>{
    g.push(`<circle cx="${x}" cy="${y}" r="20" fill="${C.plate}" stroke="${C.ink}" stroke-width="1.6"/>`);
    g.push(TX(t, {xMid:x, baseline:y+7, size:19, color:C.ink, figW:W})); });
  g.push(TX('X', {xMid:xl, baseline:40, size:20, color:C.in, figW:W}));
  g.push(TX('Y', {xMid:xr, baseline:40, size:20, color:C.mid, figW:W}));
  g.push(TX('0.6', {xRight:xl-30, baseline:y0+7, size:17, color:C.muted, figW:W}));
  g.push(TX('0.4', {xRight:xl-30, baseline:y1+7, size:17, color:C.muted, figW:W}));
  g.push(TX('0.9', {xMid:(xl+xr)/2, baseline:y0-14, size:17, color:C.out, figW:W}));
  g.push(TX('0.8', {xMid:(xl+xr)/2, baseline:y1+32, size:17, color:C.out, figW:W}));
  g.push(TX('0.1', {xLeft:410, baseline:236, size:17, color:C.err, figW:W}));
  g.push(TX('0.2', {xRight:330, baseline:150, size:17, color:C.err, figW:W}));
  g.push(TX('P(X)', {xRight:xl-30, baseline:40, size:16, color:C.muted, figW:W}));
  return `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" role="img" font-family="Inter,-apple-system,sans-serif">${g.join('')}</svg>`;
}

/* The radar tree: present or not, then alarm or not; the error paths red. */
const figRadar = () => tree({w:660, h:400, hi:[1,2], hiCol:'err',
  b1:[['A','0.04'],['A^{c}','0.96']],
  b2:[[['B','0.95'],['B^{c}','0.05']],[['B','0.03'],['B^{c}','0.97']]],
  leaf:['0.038','0.002','0.0288','0.9312']});

/* Natural frequencies for a screening test on 100 000 people: true positives
   and false positives as two bars, for a prevalence of `prev` per 1000. */
function figBaseRate(v){
  const prev = (v && v.prev!=null ? v.prev : 1)/1000, N = 1e5;
  const tp = N*prev*0.98, fp = N*(1-prev)*0.02, post = tp/(tp+fp), top = Math.max(2500, 1.2*Math.max(tp,fp));
  const a = P.Axes({w:600, h:380, xr:[0.3,2.7], yr:[0,top], xlabel:'', ylabel:'\\text{people testing positive}',
    pad:{l:78,r:22,t:20,b:44}, xticksOverride:[1,2], xtickfmt:v=>v===1?'have H':'do not have H', ytarget:4});
  a.rect(0.65,0,1.35,tp,{fill:C.dec.out, stroke:C.out, width:1.8});
  a.rect(1.65,0,2.35,fp,{fill:C.dec.err, stroke:C.err, width:1.8});
  a.note(1, tp+top*0.04, String(Math.round(tp)), {anchor:'middle', color:C.out, fs:16});
  a.note(2, fp+top*0.04, String(Math.round(fp)), {anchor:'middle', color:C.err, fs:16});
  a.note(2.65, top*0.93, `P(H\\mid +)=${post.toPrecision(4)}`, {tex:true, anchor:'end', color:C.ink, fs:16});
  return a.svg();
}

/* Prior (grey) and posterior (green) side by side for each hypothesis. With
   `seq`, a single series of posteriors after successive observations. */
function figPriorPost(labels, prior, post, seq){
  const n = labels.length, a = P.Axes(EXO({xr:[0.4,n+0.6], yr:[0,1], xlabel:'', ylabel:'P',
    xticksOverride:labels.map((_,k)=>k+1), xtickfmt:()=>'', yticksOverride:[0,0.5,1]}));
  labels.forEach((L,k)=>{
    if(seq){ a.rect(k+1-0.25, 0, k+1+0.25, prior[k], {fill:C.dec.out, stroke:C.out, width:1.6}); }
    else {
      a.rect(k+1-0.32, 0, k+1-0.02, prior[k], {fill:C.noiseSoft, stroke:C.muted, width:1.4});
      a.rect(k+1+0.02, 0, k+1+0.32, post[k], {fill:C.dec.out, stroke:C.out, width:1.6});
    }
    a.note(k+1, -0.13, L, {tex:true, anchor:'middle', color:C.ink, fs:15});
  });
  return a.svg();
}

/* ---- 1.5 figures ------------------------------------------------------ */
/* Two dice with A = sum 8, B = sum 7, and C = first die 2 ringed. */
const figDiceIndep = () => widen(dice({cell:46,
  kind:(i,j)=> i+j===8 ? 'in' : i+j===7 ? 'mid' : null, ring:(i,j)=> i===2 ? 'h' : null}), 1.3);

/* Two coins: the four outcomes and the three events as a membership table. */
function figMutual(){
  const W = 600, H = 330, g = [], rows = ['HH','HT','TH','TT'], cols = [['A','in'],['B','mid'],['C','h']];
  const x0 = 150, dx = 130, y0 = 70, dy = 60;
  cols.forEach(([n,k],j)=> g.push(TX(n, {xMid:x0+(j+1)*dx, baseline:44, size:20, color:C[k], figW:W})));
  rows.forEach((r,i)=>{
    const y = y0 + i*dy;
    g.push(`<line x1="40" y1="${y+dy-4}" x2="${W-40}" y2="${y+dy-4}" stroke="${C.rule}" stroke-width="1"/>`);
    g.push(TX(`\\text{${r}}`, {xMid:x0-40, baseline:y+34, size:19, color:C.ink, figW:W}));
    const inA = r[0]==='H', inB = r[1]==='H', inC = r[0]===r[1];
    [inA,inB,inC].forEach((on,j)=>{
      const x = x0+(j+1)*dx, k = cols[j][1];
      g.push(`<circle cx="${x}" cy="${y+27}" r="15" ${on ? tint(C[k],0.55) : `fill="none"`} stroke="${on ? C[k] : C.ruleStrong}" stroke-width="1.8"/>`);
    });
  });
  return `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" role="img" font-family="Inter,-apple-system,sans-serif">${g.join('')}</svg>`;
}

/* ---- 1.6 figure -------------------------------------------------------- */
/* The module as a chain of tools, top to bottom. */
function figChain(){
  const it = [], bw = 250, bh = 48, x = 30, gap = 64, y0 = 14;
  const steps = [['Sample space and events','1.1'],['Axioms and the union rule','1.2'],['Conditional probability','1.3'],
                 ['Total probability','1.4'],['Bayes’ rule','1.4'],['Independence','1.5']];
  steps.forEach(([nm,sec],i)=>{
    const y = y0 + i*gap;
    it.push({t:'box',x,y,w:bw,h:bh,label:'',color:i===4?C.out:null});
    it.push({t:'text',x:x+bw/2,y:y+bh/2+6,label:nm,fs:16,color:C.ink});
    it.push({t:'text',x:x+bw+24,y:y+bh/2+6,label:'Section '+sec,fs:14,anchor:'start'});
    if(i<steps.length-1) it.push({t:'arrow',x1:x+bw/2,y1:y+bh,x2:x+bw/2,y2:y+gap});
  });
  return widen(P.blocks({w:440,h:y0+5*gap+bh+12,items:it}), 1.35);
}

const SC = [

/* ---------------------------------------------------------------- 1.0 ---- */
{ id:'m1-open', module:'M1', nav:'Module 1 opening', title:'Experiments, Models and Probabilities',
  objective:'State what a probability model is made of and the two results the module ends with.',
  keywords:'module 1 overview experiment sample space event axioms conditional probability bayes independence',
  dark:true, steps:0, blocks:[
  {t:'eyebrow', text:'Module 1 · Experiments, models and probabilities'},
  {t:'title', level:1, text:'Experiments, Models and Probabilities'},
  {t:'lede', text:'Two dice are rolled. What is the chance the sum is $7$, and does that chance change once we learn the first die shows $2$?'},
  {t:'cols', ratio:'c-6-6', vcenter:true, left:[
    {t:'stack', style:'--ts:1.6;gap:34px', items:[
      {t:'note', kind:'warn', head:'Result 1', html:'<span style="color:var(--graphite)">Information changes probabilities. Conditioning on $B$ keeps only the outcomes in $B$ and rescales them.</span>'},
      {t:'note', kind:'warn', head:'Result 2', html:'<span style="color:var(--graphite)">Bayes’ rule turns $P(B\\mid A)$, which a model gives, into $P(A\\mid B)$, which a decision needs.</span>'}
    ]}
  ], right:[
    {t:'fig', svg:figOpenDice}
  ]}
]},

/* ---------------------------------------------------------------- 1.1 ---- */
{ id:'m1-experiment', module:'M1', nav:'Experiments and outcomes', title:'Experiments and outcomes',
  objective:'Define an experiment, an outcome and the sample space.',
  keywords:'random experiment procedure observation outcome sample space coin die sequential',
  src:'LN p.2', slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 1 · Experiments, outcomes and events'},
  {t:'title', text:'Experiments and outcomes'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figCoinDie,
      caption:'Toss a coin, then roll a die. Each outcome records both results, so $S$ has $2\\times6=12$ outcomes. The circled outcome is T1.'}
  ], right:[
    {t:'note', kind:'def', head:'Definition', html:'An <b>experiment</b> is a procedure together with what is observed. An <b>outcome</b> is one possible observation.'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'def', head:'Sample space', html:'The <b>sample space</b> $S$ is the set of all outcomes. Two outcomes cannot occur together, and some outcome always occurs.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Given', html:'A coin is tossed twice and the two faces are recorded in order.<div class="nsep"></div>How many outcomes does $S$ have?',
        ask:{key:'m1-experiment', choices:['$3$','$4$','$6$'], answer:1,
          why:'$S=\\{\\text{HH},\\text{HT},\\text{TH},\\text{TT}\\}$. HT and TH are different outcomes because the order is recorded.'}}]}
  ]}
]},

{ id:'m1-spaces', module:'M1', nav:'Three kinds of sample space', title:'Three kinds of sample space',
  objective:'Tell a finite, a countably infinite and an uncountably infinite sample space apart.',
  keywords:'sample space finite countably infinite uncountable cardinality tosses until first head real number interval',
  src:'LN p.2', slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 1 · Experiments, outcomes and events'},
  {t:'title', text:'Three kinds of sample space'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figSpaces,
      caption:'A die roll, the tosses of a coin up to the first head, and a real number picked between $1$ and $2$.'}
  ], right:[
    {t:'note', kind:'def', head:'Finite and countable', html:'A <b>finite</b> $S$ can be listed completely. A <b>countably infinite</b> $S$ can be listed one outcome after another without end.'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'warn', head:'Uncountable', html:'An interval of real numbers cannot be listed at all. Modules 1 to 3 work mostly with finite and countable spaces. Module 4 handles intervals.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Given', html:'A packet is sent again and again until it arrives without error. The number of sendings is recorded.<div class="nsep"></div>What kind of sample space is this?',
        ask:{key:'m1-spaces', choices:['finite','countably infinite','uncountably infinite'], answer:1,
          why:'$S=\\{1,2,3,\\dots\\}$: every whole number can occur, and the outcomes can be listed in order.'}}]}
  ]}
]},

{ id:'m1-events', module:'M1', nav:'Events', title:'Events',
  objective:'Define an event as a set of outcomes, with the certain and the null event.',
  keywords:'event subset outcomes occurs certain event sure null event empty set die even',
  src:'LN p.2', slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 1 · Experiments, outcomes and events'},
  {t:'title', text:'Events'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figEvents,
      caption:'One die. $E_1=\\{2\\}$ is filled amber, and $E_2=\\{2,4,6\\}$, "the roll is even", is ringed violet. A roll of $2$ makes both events occur.'}
  ], right:[
    {t:'note', kind:'def', head:'Definition', html:'An <b>event</b> is a set of outcomes, a subset of $S$. The event <b>occurs</b> when the outcome of the experiment is in it.'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'def', head:'Two extreme events', html:'$S$ itself always occurs: the <b>certain event</b>. The empty set $\\varnothing$ never occurs: the <b>null event</b>.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Given', html:'One die is rolled. $E=\\{\\text{the roll is less than }7\\}$.<div class="nsep"></div>Which event is $E$?',
        ask:{key:'m1-events', choices:['$\\varnothing$','$\\{6\\}$','$S$'], answer:2,
          why:'Every face is less than $7$, so $E=\\{1,\\dots,6\\}=S$, the certain event.'}}]}
  ]}
]},

{ id:'m1-setops', module:'M1', nav:'Set operations on events', title:'Set operations on events',
  objective:'Read union, intersection, difference and complement as statements about the outcome.',
  keywords:'union intersection difference complement or and not venn diagram set operations',
  src:'LN p.3', slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 1 · Experiments, outcomes and events'},
  {t:'title', text:'Set operations on events'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figSetOps,
      frames:{labels:['$A\\cup B$','$A\\cap B$','$A-B$','$A^{c}$']},
      caption:'Step through the four operations. The shaded region is the event named in the frame.'}
  ], right:[
    {t:'note', kind:'def', head:'Union and intersection', html:'$A\\cup B$ occurs when $A$ <b>or</b> $B$ or both occur. $A\\cap B$, also written $AB$, occurs when both occur.'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'def', head:'Difference and complement', html:'$A-B$ holds the outcomes in $A$ but not in $B$. The complement $A^{c}$ holds every outcome <b>not</b> in $A$, so $A-B=A\\cap B^{c}$.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Given', html:'One die. $A=\\{1,2,3\\}$ and $B=\\{2,4,6\\}$.<div class="nsep"></div>What is $A-B$?',
        ask:{key:'m1-setops', choices:['$\\{1,3\\}$','$\\{2\\}$','$\\{4,6\\}$'], answer:0,
          why:'Keep the outcomes of $A$ that are not in $B$: $1$ and $3$.'}}]}
  ]}
]},

{ id:'m1-disjoint', module:'M1', nav:'Mutually exclusive events', title:'Mutually exclusive events',
  objective:'Define mutually exclusive events and collectively exhaustive events.',
  keywords:'mutually exclusive disjoint empty intersection collectively exhaustive even odd',
  src:'LN p.3', slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 1 · Experiments, outcomes and events'},
  {t:'title', text:'Mutually exclusive events'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figDisjoint,
      caption:'One die. "Odd" and "even" share no outcome, and together they hold every outcome.'}
  ], right:[
    {t:'note', kind:'def', head:'Mutually exclusive', html:'$A$ and $B$ are <b>mutually exclusive</b>, or disjoint, when $A\\cap B=\\varnothing$: they cannot occur together.'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'def', head:'Collectively exhaustive', html:'Events are <b>collectively exhaustive</b> when their union is $S$: one of them always occurs. Disjoint and exhaustive together make a <b>partition</b>, used in Section 1.4.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Given', html:'One die. $A=\\{1,2\\}$ and $B=\\{2,3,4,5,6\\}$.<div class="nsep"></div>Which is true?',
        ask:{key:'m1-disjoint', choices:['disjoint, not exhaustive','exhaustive, not disjoint','both'], answer:1,
          why:'$A\\cup B=S$, so they are exhaustive, but both hold $2$, so $A\\cap B=\\{2\\}\\ne\\varnothing$.'}}]}
  ]}
]},

{ id:'m1-demorgan', module:'M1', nav:'De Morgan’s laws', title:'De Morgan’s laws',
  objective:'State De Morgan’s laws and check them on a diagram.',
  keywords:'de morgan law complement of union intersection of complements properties commutative associative distributive',
  src:'LN p.3', slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 1 · Experiments, outcomes and events'},
  {t:'title', text:'De Morgan’s laws'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figDeMorgan,
      frames:{labels:['$(A\\cup B)^{c}$','$A^{c}\\cap B^{c}$']},
      caption:'Step between the two frames. Both shade the same region: the outcomes in neither event.'}
  ], right:[
    {t:'eq', label:'De Morgan', tex:'(A\\cup B)^{c}=A^{c}\\cap B^{c},\\qquad (A\\cap B)^{c}=A^{c}\\cup B^{c}'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'warn', head:'In words', html:'"Not ($A$ or $B$)" is "not $A$ and not $B$". The complement turns a union into an intersection, and back.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Given', html:'A link fails if its cable fails ($A$) or its router fails ($B$).<div class="nsep"></div>Which event is "the link works"?',
        ask:{key:'m1-demorgan', choices:['$A^{c}\\cup B^{c}$','$A^{c}\\cap B^{c}$','$(A\\cap B)^{c}$'], answer:1,
          why:'The link works when the failure $A\\cup B$ does not occur: $(A\\cup B)^{c}=A^{c}\\cap B^{c}$, cable and router both working.'}}]}
  ]}
]},

{ id:'m1-ex-sets', module:'M1', nav:'Worked example · events on bit words', title:'Worked example: events on 3-bit words',
  objective:'Write a sample space and two events, and build their union, intersection and difference.',
  keywords:'worked example bit words sample space events union intersection difference complement',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 1 · Worked example'},
  {t:'title', text:'Worked example: events on 3-bit words'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figWords(),
      caption:'The eight 3-bit words. $A$ (teal ring) has first bit $1$. $B$ (violet) has at least two $1$s. Words in both are filled amber.'}
  ], right:[
    {t:'note', kind:'def', head:'Given', html:'A source sends one 3-bit word. $A=\\{\\text{first bit is }1\\}$, $B=\\{\\text{at least two 1s}\\}$.<div class="nsep"></div>Find $A\\cup B$, $A\\cap B$, $A-B$ and $(A\\cup B)^{c}$.',
      ask:{key:'m1-ex-sets', q:'Predict the size of $A\\cap B$ first.', choices:['$2$','$3$','$4$'], answer:1,
        why:'Words that start with $1$ and have another $1$: $101$, $110$, $111$.'}},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 1 · list the events', tex:'\\begin{aligned}A&=\\{100,101,110,111\\}\\\\B&=\\{011,101,110,111\\}\\end{aligned}'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'ok', head:'Solution', html:'$A\\cup B=\\{011,100,101,110,111\\}$, $A\\cap B=\\{101,110,111\\}$, $A-B=\\{100\\}$, and $(A\\cup B)^{c}=\\{000,001,010\\}$. Check: $5+3=8$ words, so the union and its complement fill $S$.'}]}
  ]}
]},

realGallery({ id:'m1-real-sets', nav:'Sample spaces around us', title:'Sample spaces around us',
  eyebrow:'Module 1 · Experiments, outcomes and events',
  objective:'Attach sample spaces and events to engineering situations.',
  keywords:'examples sample space events bits packet arrival dice network link',
  figs:[
    [()=>figWords('union'), 'A 3-bit word: "first bit $1$, or at least two $1$s" holds five of the eight words.'],
    [()=>{ const a = P.Axes(EXO({xr:[0,10], yr:[0,1], xlabel:'t\\ (\\text{ms})', ylabel:'', yticksOverride:[], xtarget:5}));
        a.rect(2,0.25,5,0.75,{fill:C.dec.in, stroke:C.in, width:2});
        a.note(3.5, 0.82, 'A=[2,5]', {tex:true, anchor:'middle', color:C.in, fs:16});
        return a.svg(); }, 'A packet arrival time in $[0,10]$ ms: an uncountable $S$, with an interval as the event.'],
    [()=>widen(dice({cell:36, kind:(i,j)=> i+j===7 ? 'in' : null}), 1.73), 'Two dice: $36$ outcomes. "The sum is $7$" is six cells on a diagonal.'],
    [()=>chips({w:520, perRow:4, r:30, gap:22, top:60, items:['UU','UD','DU','DD'], label:s=>`\\text{${s}}`,
        kind:s=> s!=='DD' ? 'out' : 'err'}), 'Two links, each up (U) or down (D). "At least one up" is every outcome but DD.']
  ],
  notes:[
    {t:'note', kind:'def', head:'Write $S$ first', html:'Every model starts by listing what can be observed. The events are then sets drawn from that list.'},
    {t:'note', kind:'warn', head:'Choose what to record', html:'The same experiment has many sample spaces: the sum of two dice has $11$ outcomes, the ordered pair has $36$.'}
  ]
}),

labScene('m1-lab-events', 'Events on a sample space', 'Module 1 · Experiments, outcomes and events',
  'Build two events on a sample space and read their union, intersection, difference and complements.',
  'laboratory events sample space union intersection complement difference de morgan venn die urn',
  'Choose the outcomes of $A$ and $B$. Watch which outcomes fall in each combination, and check De Morgan’s laws on the result.', 'EV'),

codeScene('m1-code-sets', 'Events', 'Module 1 · Experiments, outcomes and events',
  'List a sample space and build events as sets in a program.',
  'code matlab python program sample space events sets union intersection complement de morgan'),

/* ---------------------------------------------------------------- 1.2 ---- */
{ id:'m1-axioms', module:'M1', nav:'The axioms of probability', title:'The axioms of probability',
  objective:'State the three axioms, with additivity for mutually exclusive events.',
  keywords:'axioms probability nonnegative normalization countable additivity mutually exclusive',
  src:'LN p.3–4', slide:true, steps:3, blocks:[
  {t:'eyebrow', text:'Module 1 · Probability axioms'},
  {t:'title', text:'The axioms of probability'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figAxioms,
      caption:'Three mutually exclusive events. Because they share no outcome, the probability of their union is the sum of their probabilities.'}
  ], right:[
    {t:'eq', label:'Axioms', tex:'\\begin{aligned}&1.\\;\\;P(A)\\ge 0\\\\&2.\\;\\;P(S)=1\\\\&3.\\;\\;P(A_1\\cup A_2\\cup\\cdots)=P(A_1)+P(A_2)+\\cdots\\end{aligned}'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'def', head:'The third axiom', html:'It holds when $A_1,A_2,\\dots$ are <b>mutually exclusive</b>: $A_i\\cap A_j=\\varnothing$ for $i\\ne j$. A finite list is the special case.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'err', head:'Common error', html:'$P(A\\cup B)=P(A)+P(B)$ is the axiom only for disjoint events. For overlapping events it counts $A\\cap B$ twice.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'$P(A)=0.3$, $P(B)=0.5$, and $A\\cap B=\\varnothing$.<div class="nsep"></div>What is $P(A\\cup B)$?',
        ask:{key:'m1-axioms', choices:['$0.15$','$0.5$','$0.8$'], answer:2,
          why:'Disjoint events: axiom 3 gives $0.3+0.5=0.8$.'}}]}
  ]}
]},

{ id:'m1-consequences', module:'M1', nav:'Consequences of the axioms', title:'Consequences of the axioms',
  objective:'Derive the complement rule and the bounds that follow from the axioms.',
  keywords:'complement rule theorem null event probability at most one subset monotone',
  src:'LN p.4', slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 1 · Probability axioms'},
  {t:'title', text:'Consequences of the axioms'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>venn({layout:'subset', shade:{a:'in', b:'mid'}, w:560, h:360}),
      caption:'$A$ inside $B$. Every outcome of $A$ is in $B$, so $B$ cannot be less likely than $A$.'}
  ], right:[
    {t:'eq', label:'Step 1 · complement', tex:'S=A\\cup A^{c}\\ \\text{(disjoint)}\\ \\Rightarrow\\ 1=P(A)+P(A^{c})'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'ok', head:'Results', html:'$P(A^{c})=1-P(A)$, so $P(A)\\le1$ and $P(\\varnothing)=1-P(S)=0$. If $A\\subset B$, then $P(A)\\le P(B)$.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Given', html:'A word is received with no bit error with probability $0.93$.<div class="nsep"></div>What is the probability of at least one bit error?',
        ask:{key:'m1-consequences', choices:['$0.07$','$0.93$','$1.93$'], answer:0,
          why:'"At least one error" is the complement of "no error": $1-0.93=0.07$.'}}]}
  ]}
]},

{ id:'m1-union', module:'M1', nav:'The probability of a union', title:'The probability of a union',
  objective:'Derive the union rule for two events and the union bound.',
  keywords:'inclusion exclusion union of two events intersection counted twice union bound theorem',
  src:'LN p.4', slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 1 · Probability axioms'},
  {t:'title', text:'The probability of a union'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figUnion,
      frames:{labels:['$P(A)$','$P(A)+P(B)$','the lens twice']},
      caption:'Adding $P(A)$ and $P(B)$ covers the lens $A\\cap B$ twice. Subtracting it once leaves $P(A\\cup B)$.'}
  ], right:[
    {t:'eq', result:true, label:'Key result · union', tex:'P(A\\cup B)=P(A)+P(B)-P(A\\cap B)'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'def', head:'Derivation', html:'Split $A\\cup B$ into the disjoint pieces $A$ and $B\\cap A^{c}$, and $B$ into $B\\cap A$ and $B\\cap A^{c}$. Axiom 3 on each split gives the rule. Since $P(A\\cap B)\\ge0$, also $P(A\\cup B)\\le P(A)+P(B)$.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Given', html:'$P(A)=0.5$, $P(B)=0.4$, $P(A\\cap B)=0.2$.<div class="nsep"></div>What is $P(A\\cup B)$?',
        ask:{key:'m1-union', choices:['$0.7$','$0.9$','$1.1$'], answer:0,
          why:'$0.5+0.4-0.2=0.7$. The sum $0.9$ counts the lens twice.'}}]}
  ]}
]},

{ id:'m1-equally', module:'M1', nav:'Equally likely outcomes', title:'Equally likely outcomes',
  objective:'Compute a probability by counting when the outcomes are equally likely, and state when that model holds.',
  keywords:'equally likely outcomes fair classical probability counting cardinality model assumption loaded die',
  src:'LN p.4', slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 1 · Probability axioms'},
  {t:'title', text:'Equally likely outcomes'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figEqually,
      caption:'A fair die. "The roll is prime" holds $3$ of the $6$ outcomes, so its probability is $3/6=1/2$. $|A|$ counts the outcomes in $A$.'}
  ], right:[
    {t:'eq', label:'Counting rule · $S=\\{s_1,\\dots,s_n\\}$', tex:'P(s_i)=\\frac1n\\quad\\Rightarrow\\quad P(A)=\\frac{|A|}{n}'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'warn', head:'A model, not a fact', html:'"Equally likely" is an assumption about the experiment. It fits a fair die. It fails for a loaded die or for the sum of two dice.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Given', html:'Two fair dice are rolled and only the sum is recorded, so $S=\\{2,\\dots,12\\}$.<div class="nsep"></div>Is $P(\\text{sum}=7)=1/11$?',
        ask:{key:'m1-equally', choices:['yes','no, it is $1/6$','no, it is $1/36$'], answer:1,
          why:'The $11$ sums are not equally likely. Count on the $36$ equally likely pairs: six give $7$, so $6/36=1/6$.'}}]}
  ]}
]},

{ id:'m1-ex-urn', module:'M1', nav:'Worked example · an urn', title:'Worked example: drawing from an urn',
  objective:'Find probabilities by counting, and check the union rule against direct counting.',
  keywords:'worked example urn balls numbered equally likely odd multiple of three union intersection counting',
  src:'LN p.5', slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 1 · Worked example'},
  {t:'title', text:'Worked example: drawing from an urn'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figUrn,
      caption:'Fifteen balls. Odd numbers are teal, multiples of $3$ violet, and the three that are both amber.'}
  ], right:[
    {t:'note', kind:'def', head:'Given', html:'One ball is drawn at random from balls numbered $1$ to $15$. $A=\\{\\text{odd}\\}$, $B=\\{\\text{multiple of }3\\}$, $C=\\{\\text{less than }6\\}$.<div class="nsep"></div>Find $P(A)$, $P(B)$, $P(A\\cup B)$ and $P(A\\cap B\\cap C)$.',
      ask:{key:'m1-ex-urn', q:'Predict $P(A\\cup B)$ first.', choices:['$13/15$','$2/3$','$1/5$'], answer:1,
        why:'$8+5-3=10$ balls, so $10/15=2/3$. Adding $8$ and $5$ counts $3$, $9$ and $15$ twice.'}},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 1 · count', tex:'P(A)=\\tfrac{8}{15},\\quad P(B)=\\tfrac{5}{15}=\\tfrac13,\\quad P(A\\cap B)=\\tfrac{|\\{3,9,15\\}|}{15}=\\tfrac15'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'ok', head:'Solution', html:'$P(A\\cup B)=\\tfrac8{15}+\\tfrac5{15}-\\tfrac3{15}=\\tfrac23$. $A\\cap B\\cap C=\\{3\\}$, so its probability is $\\tfrac1{15}$. Check: $A\\cup B=\\{1,3,5,6,7,9,11,12,13,15\\}$ has $10$ balls.'}]}
  ]}
]},

{ id:'m1-frequency', module:'M1', nav:'Probability and relative frequency', title:'Probability and relative frequency',
  objective:'Link the axioms to the relative frequency of an event in many trials.',
  keywords:'relative frequency long run trials axioms satisfied fair die faces simulation',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 1 · Probability axioms'},
  {t:'title', text:'Probability and relative frequency'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figFaces,
      live:{controls:[{k:'n', label:'rolls $n$', min:30, max:6000, step:30, v:600}]},
      caption:'The share of each face after $n$ rolls of a fair die. Move the slider: the bars close in on $1/6$ as $n$ grows.'}
  ], right:[
    {t:'note', kind:'def', head:'Relative frequency', html:'In $n$ independent repetitions of the same experiment, $n_A$ counts the trials in which $A$ occurs. The share $n_A/n$ settles near $P(A)$ for large $n$.'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'warn', head:'The axioms fit', html:'$n_A/n\\ge0$, $n_S/n=1$, and for disjoint $A$ and $B$, $n_{A\\cup B}=n_A+n_B$. The frequency obeys the same three rules.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Given', html:'A fair die is rolled $600$ times.<div class="nsep"></div>About how many sixes are expected?',
        ask:{key:'m1-frequency', choices:['about $60$','about $100$','exactly $100$'], answer:1,
          why:'$600\\times\\tfrac16=100$. A real run gives a number near $100$, rarely exactly $100$.'}}]}
  ]}
]},

realGallery({ id:'m1-real-axioms', nav:'Probability models around us', title:'Probability models around us',
  eyebrow:'Module 1 · Probability axioms',
  objective:'Show where an equally likely model fits and where the frequency reading is used.',
  keywords:'examples roulette fair die loaded die defective chips relative frequency equally likely',
  figs:[
    [()=>{ const a = P.Axes(EXO({xr:[0.4,6.6], yr:[0,0.3], xlabel:'\\text{face}', ylabel:'P', xticksOverride:[1,2,3,4,5,6], xtickfmt:v=>String(v), yticksOverride:[0,0.1,0.2,0.3]}));
        [1,2,3,4,5,6].forEach(k=> a.rect(k-0.3,0,k+0.3,1/6,{fill:C.dec.in, stroke:C.in, width:1.6}));
        return a.svg(); }, 'A fair die: six equally likely faces, each $1/6$.'],
    [()=>{ const p = [0.1,0.1,0.1,0.1,0.1,0.5];
        const a = P.Axes(EXO({xr:[0.4,6.6], yr:[0,0.6], xlabel:'\\text{face}', ylabel:'P', xticksOverride:[1,2,3,4,5,6], xtickfmt:v=>String(v), yticksOverride:[0,0.2,0.4,0.6]}));
        p.forEach((q,k)=> a.rect(k+1-0.3,0,k+1+0.3,q,{fill:C.dec.err, stroke:C.err, width:1.6}));
        return a.svg(); }, 'A loaded die with $P(6)=0.5$. The sum is still $1$, but counting outcomes fails.'],
    [()=>{ const a = P.Axes(EXO({xr:[0,37], yr:[0,1], xlabel:'\\text{pocket}', ylabel:'', yticksOverride:[], xticksOverride:[0,9,18,27,36]}));
        for(let k=0;k<37;k++) a.rect(k+0.1, 0.2, k+0.9, 0.8, {fill: k===0 ? C.dec.out : (k%2 ? C.dec.err : C.dec.mid), stroke:'none'});
        a.note(18.5, 0.9, 'P(\\text{red})=\\tfrac{18}{37}', {tex:true, anchor:'middle', color:C.ink, fs:16});
        return a.svg(); }, '$37$ equally likely pockets, $18$ red: $P(\\text{red})=18/37\\approx0.4865$.'],
    [()=>{ const u = urng(9), days = 60, pts = []; let bad = 0, tot = 0;
        for(let d=1; d<=days; d++){ for(let k=0;k<500;k++){ tot++; if(u()<0.02) bad++; } pts.push([d, bad/tot]); }
        const a = P.Axes(EXO({xr:[0,days], yr:[0,0.04], xlabel:'\\text{day}', ylabel:'\\text{share defective}', yticksOverride:[0,0.02,0.04], xtarget:4}));
        a.hline(0.02, {color:C.coral, dash:'6 5', opacity:1});
        a.poly(pts, {color:C.in, width:2});
        return a.svg(); }, '$500$ chips a day, each defective with probability $0.02$: the running share settles near $0.02$.']
  ],
  notes:[
    {t:'note', kind:'def', head:'Counting needs symmetry', html:'$P(A)=|A|/|S|$ holds only when the outcomes are equally likely, as on a fair die or a balanced wheel.'},
    {t:'note', kind:'warn', head:'Frequency estimates', html:'Where no symmetry exists, a probability is estimated from a long record, such as the defect rate of a production line.'}
  ]
}),

labScene('m1-lab-freq', 'Relative frequency', 'Module 1 · Probability axioms',
  'Compare the share of trials in which an event occurs with its probability, as the number of trials grows.',
  'laboratory relative frequency trials probability long run simulation seeded convergence',
  'Set the probability $p$ of the event and the number of trials $N$. Compare the share $n_A/N$ with $p$, and look at how far it wanders on the way.', 'RF'),

codeScene('m1-code-axioms', 'Probabilities', 'Module 1 · Probability axioms',
  'Estimate a probability by simulation and compute one by counting.',
  'code matlab python program relative frequency simulation counting equally likely union rule urn'),


/* ---------------------------------------------------------------- 1.3 ---- */
{ id:'m1-cond', module:'M1', nav:'Conditional probability', title:'Conditional probability',
  objective:'Define P(A|B) as the share of B that A takes up.',
  keywords:'conditional probability given reduced sample space definition ratio intersection',
  src:'LN p.7', slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 1 · Conditional probability'},
  {t:'title', text:'Conditional probability'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figCond,
      frames:{labels:['before: $S$','given $B$']},
      caption:'Before anything is known, $A$ is measured against all of $S$. Once $B$ is known to occur, only the outcomes in $B$ remain, and $A$ keeps only its part $A\\cap B$.'}
  ], right:[
    {t:'eq', result:true, label:'Key result · definition', tex:'P(A\\mid B)=\\frac{P(A\\cap B)}{P(B)},\\qquad P(B)>0'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'warn', head:'A smaller sample space', html:'Conditioning on $B$ makes $B$ the new sample space. Dividing by $P(B)$ rescales it so that $P(B\\mid B)=1$.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Given', html:'One fair die. $A=\\{\\text{roll}\\ge4\\}$ and $B=\\{\\text{roll is even}\\}$.<div class="nsep"></div>What is $P(A\\mid B)$?',
        ask:{key:'m1-cond', choices:['$1/3$','$1/2$','$2/3$'], answer:2,
          why:'$B=\\{2,4,6\\}$ and $A\\cap B=\\{4,6\\}$, so $P(A\\mid B)=2/3$, against $P(A)=1/2$.'}}]}
  ]}
]},

{ id:'m1-ex-cond', module:'M1', nav:'Worked example · conditioning on an urn', title:'Worked example: conditioning on an urn',
  objective:'Compute conditional probabilities by counting inside the conditioning event.',
  keywords:'worked example urn red blue balls conditional probability counting reduced sample space zero',
  src:'LN p.7', slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 1 · Worked example'},
  {t:'title', text:'Worked example: conditioning on an urn'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figUrnRB,
      caption:'Five balls: red $1,2,3$ (filled teal, event $A$) and blue $4,5$. The even balls, event $B$, are ringed amber.'}
  ], right:[
    {t:'note', kind:'def', head:'Given', html:'One ball is drawn at random. $A=\\{\\text{red}\\}$, $B=\\{\\text{even number}\\}$, $C=\\{\\text{number}>3\\}$.<div class="nsep"></div>Find $P(A\\mid B)$ and $P(A\\mid C)$.',
      ask:{key:'m1-ex-cond', q:'Predict $P(A\\mid B)$ first.', choices:['$1/2$','$3/5$','$1/5$'], answer:0,
        why:'$B=\\{2,4\\}$ holds one red ball out of two.'}},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 1 · $P(A\\mid B)$', tex:'P(A\\mid B)=\\frac{P(\\{2\\})}{P(\\{2,4\\})}=\\frac{1/5}{2/5}=\\frac12'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'ok', head:'Solution', html:'$C=\\{4,5\\}$ holds no red ball, so $P(A\\mid C)=0/(2/5)=0$. Knowing $C$ rules $A$ out, although $P(A)=3/5$.'}]}
  ]}
]},

{ id:'m1-mult', module:'M1', nav:'The multiplication rule', title:'The multiplication rule',
  objective:'Turn the definition around to find the probability of two events occurring together.',
  keywords:'multiplication rule chain rule joint probability tree without replacement chips',
  src:'LN p.7', slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 1 · Conditional probability'},
  {t:'title', text:'The multiplication rule'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figMult,
      caption:'Two chips drawn without replacement from $3$ good (G) and $2$ defective (D). Each path multiplies its branches. The amber path is "both defective".'}
  ], right:[
    {t:'eq', label:'Multiplication rule · $P(A),P(B)>0$', tex:'P(A\\cap B)=P(A\\mid B)\\,P(B)=P(B\\mid A)\\,P(A)'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'warn', head:'Reading a tree', html:'The first branch gives $P(A)$, the second $P(B\\mid A)$, and the path gives their product. Module 2 develops trees in full.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Given', html:'Two chips are drawn without replacement from $3$ good and $2$ defective.<div class="nsep"></div>What is $P(\\text{both defective})$?',
        ask:{key:'m1-mult', choices:['$4/25$','$1/10$','$1/5$'], answer:1,
          why:'$\\tfrac25\\cdot\\tfrac14=\\tfrac1{10}$. The second factor is $1/4$ because one defective chip is already gone.'}}]}
  ]}
]},

{ id:'m1-cond-prob', module:'M1', nav:'Conditional probability is a probability', title:'Conditional probability is a probability',
  objective:'Use the axioms given B, and keep P(A|B) apart from P(B|A).',
  keywords:'conditional probability axioms complement given b inverse fallacy p(a|b) p(b|a)',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 1 · Conditional probability'},
  {t:'title', text:'Conditional probability is a probability'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>venn({layout:'subset', shade:{a:'in', b:'mid'}, w:560, h:360}),
      caption:'$A$ lies inside $B$. Given $A$, the event $B$ is certain. Given $B$, the event $A$ is only the small part of $B$ that $A$ fills.'}
  ], right:[
    {t:'note', kind:'def', head:'The axioms given $B$', html:'For a fixed $B$ with $P(B)>0$, $P(\\cdot\\mid B)$ obeys all three axioms. So every rule carries over, for example $P(A^{c}\\mid B)=1-P(A\\mid B)$.'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'err', head:'Common error', html:'$P(A\\mid B)$ and $P(B\\mid A)$ need not be equal. Multiplied by $P(B)$ and by $P(A)$, both give $P(A\\cap B)$. So they differ whenever $P(A)\\ne P(B)$ and $P(A\\cap B)>0$.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Given', html:'$A\\subset B$, $P(A)=0.1$ and $P(B)=0.4$.<div class="nsep"></div>What are $P(A\\mid B)$ and $P(B\\mid A)$?',
        ask:{key:'m1-cond-prob', choices:['$0.25$ and $1$','$0.1$ and $0.4$','$1$ and $0.25$'], answer:0,
          why:'$A\\cap B=A$, so $P(A\\mid B)=0.1/0.4=0.25$ and $P(B\\mid A)=0.1/0.1=1$.'}}]}
  ]}
]},

realGallery({ id:'m1-real-cond', nav:'Conditional probabilities around us', title:'Conditional probabilities around us',
  eyebrow:'Module 1 · Conditional probability',
  objective:'Show conditional probabilities that engineers and everyday models use.',
  keywords:'examples conditional dice cards packet loss congestion weather rain',
  figs:[
    [()=>widen(dice({cell:36, kind:(i,j)=> i===6 && i+j>=10 ? 'h' : i===6 ? 'mid' : i+j>=10 ? 'in' : null}), 1.73),
      'Given a first die of $6$ (violet), a sum of at least $10$ has probability $3/6$, against $6/36$ before.'],
    [()=>{ const a = P.Axes(EXO({xr:[0.3,2.7], yr:[0,0.2], xlabel:'', ylabel:'P(\\text{loss}\\mid\\cdot)', xticksOverride:[1,2], xtickfmt:v=>v===1?'congested':'not congested', yticksOverride:[0,0.1,0.2]}));
        a.rect(0.7,0,1.3,0.15,{fill:C.dec.err, stroke:C.err, width:1.6});
        a.rect(1.7,0,2.3,0.005,{fill:C.dec.in, stroke:C.in, width:1.6});
        a.note(1, 0.165, '0.15', {anchor:'middle', color:C.err, fs:15}); a.note(2, 0.02, '0.005', {anchor:'middle', color:C.in, fs:15});
        return a.svg(); }, 'A network model: packet loss $0.15$ under congestion, $0.005$ without it.'],
    [()=>chips({w:520, perRow:4, r:30, gap:22, top:60, items:['\\heartsuit','\\diamondsuit','\\clubsuit','\\spadesuit'],
        label:s=>s, kind:s=> s==='\\heartsuit' ? 'h' : null, ring:s=> (s==='\\heartsuit'||s==='\\diamondsuit') ? 'h' : null}),
      'One card. Given it is red (ringed), it is a heart with probability $1/2$, against $1/4$.'],
    [()=>{ const a = P.Axes(EXO({xr:[0.3,2.7], yr:[0,0.8], xlabel:'', ylabel:'P(\\text{rain tomorrow}\\mid\\cdot)', xticksOverride:[1,2], xtickfmt:v=>v===1?'rain today':'dry today', yticksOverride:[0,0.4,0.8]}));
        a.rect(0.7,0,1.3,0.6,{fill:C.dec.mid, stroke:C.mid, width:1.6});
        a.rect(1.7,0,2.3,0.2,{fill:C.dec.h, stroke:C.h, width:1.6});
        return a.svg(); }, 'A weather model: rain tomorrow $0.6$ after a rainy day, $0.2$ after a dry one.']
  ],
  notes:[
    {t:'note', kind:'def', head:'Models are conditional', html:'Engineers often know $P(\\text{effect}\\mid\\text{cause})$: the loss rate under congestion, the alarm rate when a target is present.'},
    {t:'note', kind:'warn', head:'The condition matters', html:'The same event can be likely under one condition and rare under another. Always say what is given.'}
  ]
}),

labScene('m1-lab-cond', 'Conditioning on two dice', 'Module 1 · Conditional probability',
  'Choose two events on the 36 outcomes of two dice and read P(A|B) as a share of B.',
  'laboratory conditional probability two dice reduced sample space share given',
  'Choose $A$ and $B$ on the $36$ outcomes of two dice. $P(A\\mid B)$ counts the outcomes of $A$ inside $B$, out of the outcomes of $B$.', 'CP'),

codeScene('m1-code-cond', 'Conditional probability', 'Module 1 · Conditional probability',
  'Compute a conditional probability by enumeration and estimate it by simulation.',
  'code matlab python program conditional probability two dice enumeration simulation'),

/* ---------------------------------------------------------------- 1.4 ---- */
{ id:'m1-partition', module:'M1', nav:'Partitions', title:'Partitions',
  objective:'Define a partition and split an event along it.',
  keywords:'partition mutually exclusive collectively exhaustive split event pieces',
  src:'LN p.7', slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 1 · Partitions, total probability and Bayes\u2019 rule'},
  {t:'title', text:'Partitions'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figPartition,
      caption:'$S$ cut into four strips $B_1,\\dots,B_4$. The event $A$ (teal outline) is split into the pieces $A\\cap B_i$, which share no outcome.'}
  ], right:[
    {t:'note', kind:'def', head:'Definition', html:'Events $B_1,\\dots,B_m$ form a <b>partition</b> of $S$ when they are mutually exclusive and their union is $S$. Exactly one of them occurs.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Splitting $A$', tex:'A=(A\\cap B_1)\\cup(A\\cap B_2)\\cup\\cdots\\cup(A\\cap B_m)'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Given', html:'One die. Which of these is a partition of $S$?',
        ask:{key:'m1-partition', choices:['$\\{1,2,3\\},\\{3,4,5,6\\}$','$\\{1\\},\\{2,3\\},\\{4,5,6\\}$','$\\{1,2\\},\\{4,5,6\\}$'], answer:1,
          why:'The first pair share $3$. The third pair miss $3$. Only the middle list is disjoint and covers $S$.'}}]}
  ]}
]},

{ id:'m1-total', module:'M1', nav:'The law of total probability', title:'The law of total probability',
  objective:'Find P(A) by adding its probability under each event of a partition.',
  keywords:'law of total probability partition weighted average suppliers tolerance resistors',
  src:'LN p.7–8', slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 1 · Partitions, total probability and Bayes\u2019 rule'},
  {t:'title', text:'The law of total probability'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figSuppliers(false),
      caption:'Three suppliers as columns, widths $0.5$, $0.3$ and $0.2$. The amber part of each column is the share of its resistors out of tolerance. $P(D)$ is the total amber area.'}
  ], right:[
    {t:'eq', result:true, label:'Key result · total probability', tex:'P(A)=\\sum_{i=1}^{m}P(A\\mid B_i)\\,P(B_i)'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'def', head:'Derivation', html:'The $B_i$ form a partition with every $P(B_i)>0$. Apply axiom 3 to the disjoint pieces $A\\cap B_i$, then write each piece by the multiplication rule.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Given', html:'Suppliers $B_1,B_2,B_3$ provide $50\\%$, $30\\%$ and $20\\%$ of the resistors. Of these, $10\\%$, $20\\%$ and $30\\%$ are out of tolerance ($D$).<div class="nsep"></div>What is $P(D)$?',
        ask:{key:'m1-total', choices:['$0.17$','$0.20$','$0.60$'], answer:0,
          why:'$0.1(0.5)+0.2(0.3)+0.3(0.2)=0.05+0.06+0.06=0.17$.'}}]}
  ]}
]},

{ id:'m1-bayes', module:'M1', nav:'Bayes\u2019 rule', title:'Bayes\u2019 rule',
  objective:'Turn a conditional probability around with Bayes\u2019 rule.',
  keywords:'bayes rule theorem prior posterior inverse conditional probability partition',
  src:'LN p.8', slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 1 · Partitions, total probability and Bayes\u2019 rule'},
  {t:'title', text:'Bayes\u2019 rule'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figSuppliers(true),
      caption:'Given a resistor out of tolerance, only the amber parts remain. Supplier $B_3$ owns the green part, $0.06$ of the total $0.17$.'}
  ], right:[
    {t:'eq', result:true, label:'Key result · Bayes\u2019 rule', tex:'P(B_i\\mid A)=\\frac{P(A\\mid B_i)\\,P(B_i)}{\\sum_{j}P(A\\mid B_j)\\,P(B_j)}'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'def', head:'Prior and posterior', html:'$P(B_i)$ is the <b>prior</b>, held before $A$ is seen. $P(B_i\\mid A)$ is the <b>posterior</b>. The denominator is $P(A)$ by total probability, and it must be positive.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Given', html:'In the supplier example, a resistor is found out of tolerance.<div class="nsep"></div>What is the probability it came from $B_3$?',
        ask:{key:'m1-bayes', choices:['$1/5$','$3/10$','$6/17$'], answer:2,
          why:'$0.06/0.17=6/17\\approx0.3529$: higher than the prior $0.2$, because $B_3$ has the worst rate.'}}]}
  ]}
]},

{ id:'m1-ex-channel', module:'M1', nav:'Worked example · a binary channel', title:'Worked example: a binary channel',
  objective:'Find the output probabilities and the input posteriors of a binary channel.',
  keywords:'worked example binary channel crossover probability total probability bayes posterior received bit',
  src:'LN p.8', slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 1 · Worked example'},
  {t:'title', text:'Worked example: a binary channel'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figChannel,
      caption:'The bit $X$ is sent and $Y$ is received. Straight arrows keep the bit. Crossed arrows flip it.'}
  ], right:[
    {t:'note', kind:'def', head:'Given', html:'$P(X=0)=0.6$, $P(Y=1\\mid X=0)=0.1$, $P(Y=0\\mid X=1)=0.2$.<div class="nsep"></div>Find $P(Y=0)$, $P(X=0\\mid Y=0)$ and $P(X=1\\mid Y=1)$.',
      ask:{key:'m1-ex-channel', q:'Predict $P(Y=0)$ first.', choices:['$0.54$','$0.62$','$0.60$'], answer:1,
        why:'A $0$ arrives two ways: sent and kept, $0.9(0.6)=0.54$, or sent as $1$ and flipped, $0.2(0.4)=0.08$.'}},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 1 · total probability', tex:'P(Y=0)=0.9(0.6)+0.2(0.4)=0.62,\\quad P(Y=1)=0.38'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'ok', head:'Solution', html:'$P(X=0\\mid Y=0)=0.54/0.62\\approx0.8710$ and $P(X=1\\mid Y=1)=0.8(0.4)/0.38\\approx0.8421$. A received $1$ is less trustworthy than a received $0$, because $1$s are sent less often.'}]}
  ]}
]},

{ id:'m1-ex-radar', module:'M1', nav:'Worked example · radar detection', title:'Worked example: radar detection',
  objective:'Find the posterior of a target after an alarm, and the probability of a wrong alarm decision.',
  keywords:'worked example radar alarm aircraft present false alarm miss bayes total probability error',
  src:'LN p.9', slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 1 · Worked example'},
  {t:'title', text:'Worked example: radar detection'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figRadar,
      caption:'First branch: an aircraft is present ($A$) or not. Second branch: an alarm ($B$) or none. The red paths are the two errors, a miss and a false alarm.'}
  ], right:[
    {t:'note', kind:'def', head:'Given', html:'$P(A)=0.04$, $P(B\\mid A)=0.95$, $P(B\\mid A^{c})=0.03$.<div class="nsep"></div>Find $P(A\\mid B)$ and the probability of an error.',
      ask:{key:'m1-ex-radar', q:'An alarm sounds. Is an aircraft more likely present than not?', choices:['yes, about $0.95$','yes, a little over one half','no'], answer:1,
        why:'$P(A\\mid B)\\approx0.5689$: false alarms from the many empty skies almost match the true alarms.'}},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 1 · posterior', tex:'P(B)=0.038+0.0288=0.0668,\\quad P(A\\mid B)=\\frac{0.038}{0.0668}\\approx0.5689'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'ok', head:'Solution', html:'An error is a miss or a false alarm: $P(A\\cap B^{c})+P(A^{c}\\cap B)=0.002+0.0288=0.0308$. Most errors are false alarms.'}]}
  ]}
]},

{ id:'m1-baserate', module:'M1', nav:'Rare events and the base rate', title:'Rare events and the base rate',
  objective:'Show why an accurate test for a rare condition still gives mostly false positives.',
  keywords:'base rate prevalence screening test sensitivity false positive natural frequencies bayes',
  src:'LN p.10', slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 1 · Partitions, total probability and Bayes\u2019 rule'},
  {t:'title', text:'Rare events and the base rate'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figBaseRate,
      live:{controls:[{k:'prev', label:'cases per $1000$', min:0.2, max:100, step:0.2, v:1}]},
      caption:'$100\\,000$ people tested. Green bars are true positives, red bars false positives. Move the prevalence: when the condition is rare, the red bar dwarfs the green one.'}
  ], right:[
    {t:'note', kind:'def', head:'The test', html:'A condition $H$ is present in $1$ person in $1000$. The test is positive for $98\\%$ of those with $H$, and for $2\\%$ of those without it.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Posterior', tex:'P(H\\mid +)=\\frac{0.98(0.001)}{0.98(0.001)+0.02(0.999)}\\approx0.04676'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'err', head:'Common error', html:'Reading $P(+\\mid H)=0.98$ as $P(H\\mid +)$. The $2\\%$ false positives come from $999$ in $1000$ people, so they outnumber the true positives about $20$ to $1$.'}]}
  ]}
]},

realGallery({ id:'m1-real-bayes', nav:'Bayes\u2019 rule around us', title:'Bayes\u2019 rule around us',
  eyebrow:'Module 1 · Partitions, total probability and Bayes\u2019 rule',
  objective:'Show Bayes\u2019 rule updating a prior in four engineering settings.',
  keywords:'examples bayes prior posterior spam filter fault diagnosis receiver decision repeated test',
  figs:[
    [()=>figPriorPost(['\\text{spam}','\\text{not spam}'], [0.4,0.6], [0.8929,0.1071]),
      'Spam filter: prior $0.4$. "Free" appears in $25\\%$ of spam and $2\\%$ of other mail. Posterior $0.8929$.'],
    [()=>figPriorPost(['B_1','B_2','B_3'], [0.5,0.3,0.2], [0.2941,0.3529,0.3529]),
      'The three suppliers: a resistor out of tolerance shifts weight to the worst suppliers.'],
    [()=>figPriorPost(['X=0','X=1'], [0.6,0.4], [0.8710,0.1290]),
      'The binary channel: after $Y=0$, $P(X=0\\mid Y=0)=0.8710$, so the receiver decides $0$.'],
    [()=>figPriorPost(['\\text{one }+','\\text{two }+'], [0.04676,0.7062], null, true),
      'Screening repeated: two tests, conditionally independent given $H$ and given $H^{c}$, lift $0.04676$ to $0.7062$.']
  ],
  notes:[
    {t:'note', kind:'def', head:'Prior to posterior', html:'Each figure shows the probabilities before (grey) and after (green) one observation. Bayes\u2019 rule is the arrow between them.'},
    {t:'note', kind:'warn', head:'Evidence adds up', html:'Today\u2019s posterior is tomorrow\u2019s prior. Repeated independent evidence can turn a weak prior into near certainty.'}
  ]
}),

labScene('m1-lab-bayes', 'Total probability and Bayes\u2019 rule', 'Module 1 · Partitions, total probability and Bayes\u2019 rule',
  'Move a prior and two conditional probabilities and watch the total probability and the posterior follow.',
  'laboratory bayes rule total probability prior posterior binary channel screening test false positive tree',
  'Pick a context, then move the prior and the two conditional probabilities. The tree gives the total probability, and Bayes\u2019 rule turns it around.', 'BY'),

codeScene('m1-code-bayes', 'Bayes\u2019 rule', 'Module 1 · Partitions, total probability and Bayes\u2019 rule',
  'Compute total probabilities and posteriors for a channel and a screening test.',
  'code matlab python program bayes rule total probability binary channel screening test posterior'),

/* ---------------------------------------------------------------- 1.5 ---- */
{ id:'m1-indep', module:'M1', nav:'Independent events', title:'Independent events',
  objective:'Define independence by the product rule, and read it as "B tells nothing about A".',
  keywords:'independence independent events product rule p(a|b)=p(a) definition',
  src:'LN p.11', slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 1 · Independence'},
  {t:'title', text:'Independent events'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>square({p:[0.4,0.6], q:[0.5,0.5], hi:{'00':'h','01':'in','10':'mid'},
        colTex:['A','A^{c}'], cols:['in','ink'], rowTex:[['B',0.25,'mid'],['B^{c}',0.75,'ink']], top:'\\text{area}=\\text{probability}'}),
      caption:'$A$ is the left column, width $0.4$. $B$ is the lower band, height $0.5$ in both columns. The amber cell has area $0.4\\times0.5=0.2$.'}
  ], right:[
    {t:'eq', result:true, label:'Key result · independence', tex:'P(A\\cap B)=P(A)\\,P(B)'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'def', head:'In words', html:'When $P(B)>0$, independence means $P(A\\mid B)=P(A)$: learning that $B$ occurred does not change the chance of $A$. In the square, $B$ takes the same share of each column.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Given', html:'$A$ and $B$ are independent with $P(A)=0.4$ and $P(B)=0.5$.<div class="nsep"></div>What is $P(A\\cup B)$?',
        ask:{key:'m1-indep', choices:['$0.7$','$0.9$','$0.2$'], answer:0,
          why:'$P(A\\cap B)=0.2$, so $P(A\\cup B)=0.4+0.5-0.2=0.7$.'}}]}
  ]}
]},

{ id:'m1-indep-disjoint', module:'M1', nav:'Independent is not disjoint', title:'Independent is not disjoint',
  objective:'Show that disjoint events with positive probabilities are never independent.',
  keywords:'independent versus mutually exclusive disjoint common error dependent',
  src:'LN p.11', slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 1 · Independence'},
  {t:'title', text:'Independent is not disjoint'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>venn({layout:'disjoint', shade:{a:'in', b:'mid'}, w:560, h:340,
        marks:[['a','0.3','in'],['b','0.2','mid']]}),
      caption:'Two disjoint events with $P(A)=0.3$ and $P(B)=0.2$. If $B$ occurs, $A$ cannot: knowing $B$ tells a great deal about $A$.'}
  ], right:[
    {t:'note', kind:'err', head:'Common error', html:'"Disjoint" is often read as "independent". They are close to opposite: disjoint events exclude each other.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Why', tex:'P(A\\cap B)=0\\ne P(A)P(B)\\quad\\text{when }P(A)>0,\\ P(B)>0'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Given', html:'$P(A)=0.3$, $P(B)=0.2$, $A\\cap B=\\varnothing$.<div class="nsep"></div>What is $P(A\\mid B)$?',
        ask:{key:'m1-indep-disjoint', choices:['$0$','$0.3$','$0.06$'], answer:0,
          why:'$P(A\\cap B)=0$, so $P(A\\mid B)=0\\ne P(A)=0.3$. The events are dependent.'}}]}
  ]}
]},

{ id:'m1-ex-dice', module:'M1', nav:'Worked example · two dice', title:'Worked example: independence on two dice',
  objective:'Test two pairs of events on two dice for independence with the product rule.',
  keywords:'worked example two dice independence sum first die product rule dependent independent',
  src:'LN p.11–12', slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 1 · Worked example'},
  {t:'title', text:'Worked example: independence on two dice'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figDiceIndep,
      caption:'$A$: sum $8$ (teal). $B$: sum $7$ (violet). $C$: first die $2$ (amber ring). $C$ meets each of $A$ and $B$ in exactly one cell.'}
  ], right:[
    {t:'note', kind:'def', head:'Given', html:'Two fair dice. $A=\\{\\text{sum}=8\\}$, $B=\\{\\text{sum}=7\\}$, $C=\\{\\text{first die}=2\\}$.<div class="nsep"></div>Are $A$ and $C$ independent? Are $B$ and $C$?',
      ask:{key:'m1-ex-dice', q:'Predict: which pair is independent?', choices:['$A$ and $C$','$B$ and $C$','neither'], answer:1,
        why:'Every first die leaves exactly one way to make $7$, so the first die says nothing about a sum of $7$.'}},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 1 · $A$ and $C$', tex:'P(A\\cap C)=\\tfrac1{36}\\ne P(A)P(C)=\\tfrac5{36}\\cdot\\tfrac16=\\tfrac5{216}'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'ok', head:'Solution', html:'$A$ and $C$ are dependent: a first die of $1$ would rule out a sum of $8$. $P(B\\cap C)=\\tfrac1{36}=\\tfrac16\\cdot\\tfrac16=P(B)P(C)$, so $B$ and $C$ are independent.'}]}
  ]}
]},

{ id:'m1-indep-comp', module:'M1', nav:'Independence and complements', title:'Independence and complements',
  objective:'Show that independence of A and B carries over to their complements.',
  keywords:'independence complements a and b complement neither at least one product',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 1 · Independence'},
  {t:'title', text:'Independence and complements'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>square({p:[0.3,0.7], q:[0.4,0.4], hi:{'00':'h','01':'in','10':'mid','11':'out'},
        colTex:['A','A^{c}'], cols:['in','ink'], rowTex:[['B',0.2,'mid'],['B^{c}',0.7,'out']], top:'P(A)=0.3,\\ P(B)=0.4'}),
      caption:'Each of the four cells has the product of its column width and its row height. The green cell is "neither", with area $0.7\\times0.6=0.42$.'}
  ], right:[
    {t:'eq', label:'Derivation', tex:'P(A\\cap B^{c})=P(A)-P(A)P(B)=P(A)\\,P(B^{c})'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'ok', head:'Result', html:'If $A$ and $B$ are independent, so are $A$ and $B^{c}$, $A^{c}$ and $B$, and $A^{c}$ and $B^{c}$. Then $P(\\text{at least one})=1-P(A^{c})P(B^{c})$.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Given', html:'Two links fail independently, with probabilities $0.3$ and $0.4$.<div class="nsep"></div>What is the probability that at least one fails?',
        ask:{key:'m1-indep-comp', choices:['$0.12$','$0.58$','$0.70$'], answer:1,
          why:'Neither fails with probability $0.7\\times0.6=0.42$, so at least one fails with $1-0.42=0.58$.'}}]}
  ]}
]},

{ id:'m1-mutual', module:'M1', nav:'Independence of several events', title:'Independence of several events',
  objective:'Define mutual independence and show that pairwise independence is not enough.',
  keywords:'mutual independence several events pairwise independent counterexample two coins',
  src:'LN p.11', slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 1 · Independence'},
  {t:'title', text:'Independence of several events'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figMutual,
      caption:'Two fair coins. $A$: first is heads. $B$: second is heads. $C$: both faces agree. Each event holds two outcomes, and any two of them share only HH.'}
  ], right:[
    {t:'note', kind:'def', head:'Mutual independence', html:'$A_1,\\dots,A_n$ are <b>mutually independent</b> when the product rule holds for every subcollection: every pair, every triple, and so on.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Pairwise, not mutual', tex:'P(A\\cap B)=\\tfrac14=P(A)P(B),\\quad P(A\\cap B\\cap C)=\\tfrac14\\ne\\tfrac18'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Given', html:'In the two-coin example, $A$ and $B$ have occurred.<div class="nsep"></div>What is $P(C\\mid A\\cap B)$?',
        ask:{key:'m1-mutual', choices:['$1/2$','$1/4$','$1$'], answer:2,
          why:'$A\\cap B=\\{\\text{HH}\\}$, and the faces agree, so $C$ is certain. Each pair is independent, but $A$ and $B$ together decide $C$.'}}]}
  ]}
]},

realGallery({ id:'m1-real-indep', nav:'Independence around us', title:'Independence around us',
  eyebrow:'Module 1 · Independence',
  objective:'Show how independence is used to build reliable systems and noise models.',
  keywords:'examples independence series parallel links redundancy backups noise samples',
  figs:[
    [()=>widen(square({s:220, p:[0.9,0.1], q:[0.95,0.95], hi:{'00':'out'}, colTex:['U_1','D_1'], cols:['out','err'], rowTex:[['U_2',0.47,'out'],['D_2',0.975,'err']]}), 1.73),
      'Links in series, up with $0.9$ and $0.95$ independently: both up with $0.855$.'],
    [()=>widen(square({s:220, p:[0.9,0.1], q:[0.95,0.95], hi:{'00':'out','01':'out','10':'out','11':'err'}, colTex:['U_1','D_1'], cols:['out','err'], rowTex:[['U_2',0.47,'out'],['D_2',0.975,'err']]}), 1.73),
      'The same links in parallel: the path works unless both are down, $1-0.1\\times0.05=0.995$.'],
    [()=>{ const a = P.Axes(EXO({xr:[0.4,6.6], yr:[0.75,1.0], xlabel:'\\text{backups } n', ylabel:'P(\\text{at least one works})', xticksOverride:[1,2,3,4,5,6], xtickfmt:v=>String(v), yticksOverride:[0.8,0.9,1]}));
        const pts = [1,2,3,4,5,6].map(n=>[n, 1-Math.pow(0.2,n)]);
        pts.forEach(([n,v])=> a.rect(n-0.3, 0.75, n+0.3, v, {fill:C.dec.out, stroke:C.out, width:1.6}));
        return a.svg(); }, 'Independent backups, each working with $0.8$: $1-0.2^{n}$ reaches $0.9999$ at $n=6$.'],
    [()=>{ const u = urng(21), g = () => Math.sqrt(-2*Math.log(u()+1e-12))*Math.cos(2*Math.PI*u());
        const a = P.Axes(EXO({xr:[-3.2,3.2], yr:[-3.2,3.2], xlabel:'w_k', ylabel:'w_{k+1}', xticksOverride:[-3,0,3], yticksOverride:[-3,0,3]}));
        for(let k=0;k<220;k++) a.point(g(), g(), {color:C.in, r:2.6, ringw:0});
        return a.svg(); }, 'Successive noise samples modelled as independent: one says nothing about the next.']
  ],
  notes:[
    {t:'note', kind:'def', head:'Products', html:'Independence turns "all of them" into a product of probabilities, and "at least one" into one minus a product.'},
    {t:'note', kind:'warn', head:'An assumption to check', html:'Links that share a power supply do not fail independently. A product rule is only as good as the independence behind it.'}
  ]
}),

labScene('m1-lab-indep', 'Testing independence', 'Module 1 · Independence',
  'Fix P(A) and P(B), move P(A∩B) inside its valid range, and see when the two events are independent.',
  'laboratory independence product rule intersection bounds dependent positive negative',
  'Fix $P(A)$ and $P(B)$, then move $P(A\\cap B)$ inside the range the axioms allow. The events are independent only where $P(A\\cap B)=P(A)P(B)$.', 'IN'),

codeScene('m1-code-indep', 'Independence', 'Module 1 · Independence',
  'Test independence by enumeration, and find events that are pairwise but not mutually independent.',
  'code matlab python program independence two dice product rule pairwise mutual coins'),

/* ---------------------------------------------------------------- 1.6 ---- */
{ id:'m1-chain', module:'M1', nav:'From a model to a decision', title:'From a model to a decision',
  objective:'Follow one problem through the whole module: model, axioms, conditioning, total probability and Bayes.',
  keywords:'summary chain model sample space events axioms conditional total probability bayes independence method',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 1 · Summary'},
  {t:'title', text:'From a model to a decision'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figChain,
      caption:'The steps of the module, in the order a problem uses them. Each box names the tool and the scene where it is built.'}
  ], right:[
    {t:'note', kind:'def', head:'Method', html:'<ol class="steps"><li>Write $S$ and the events.</li><li>Give the probabilities the problem states, often conditional ones.</li><li>Use total probability for an unconditional answer.</li><li>Use Bayes\u2019 rule to turn a condition around.</li></ol>'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'warn', head:'Check', html:'Every answer lies in $[0,1]$, complements add to $1$, and posteriors over a partition add to $1$.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Given', html:'$P(B)=0.25$, $P(A\\mid B)=0.4$, $P(A\\mid B^{c})=0.2$.<div class="nsep"></div>What is $P(B\\mid A)$?',
        ask:{key:'m1-chain', choices:['$0.25$','$0.4$','$0.1$'], answer:1,
          why:'$P(A)=0.4(0.25)+0.2(0.75)=0.25$, so $P(B\\mid A)=0.1/0.25=0.4$.'}}]}
  ]}
]},

{ id:'m1-quick', module:'M1', nav:'Quick check', title:'Quick check',
  objective:'Check the module ideas with six short predictions.',
  keywords:'quick check predict sample space complement union conditional bayes independence',
  budget:'a set of six prediction cards. The questions carry no figure',
  slide:true, steps:0, blocks:[
  {t:'eyebrow', text:'Module 1 · Quick check'},
  {t:'title', text:'Quick check'},
  {t:'grid', cols:3, gap:'22px 20px', style:'flex:1;grid-auto-rows:1fr;padding-bottom:8px', items:[
    [{t:'note', kind:'def', head:'Sample space', html:'A die is rolled twice and the ordered pair recorded. $|S|$ is',
      ask:{key:'m1-qc0', choices:['$12$','$21$','$36$'], answer:2,
        why:'Six first faces, each with six second faces: $36$ ordered pairs.'}}],
    [{t:'note', kind:'def', head:'Complement', html:'$P(A)=0.35$. Then $P(A^{c})$ is',
      ask:{key:'m1-qc1', choices:['$0.35$','$0.65$','$1.35$'], answer:1,
        why:'$1-0.35=0.65$.'}}],
    [{t:'note', kind:'def', head:'Union', html:'$P(A)=0.6$, $P(B)=0.5$. Then $P(A\\cap B)$ is at least',
      ask:{key:'m1-qc2', choices:['$0$','$0.1$','$0.3$'], answer:1,
        why:'$P(A\\cup B)\\le1$, so $P(A\\cap B)=P(A)+P(B)-P(A\\cup B)\\ge0.1$.'}}],
    [{t:'note', kind:'def', head:'Conditioning', html:'If $B\\subset A$ and $P(B)>0$, then $P(A\\mid B)$ is',
      ask:{key:'m1-qc3', choices:['$P(A)$','$1$','$P(B)$'], answer:1,
        why:'$A\\cap B=B$, so the ratio is $P(B)/P(B)=1$.'}}],
    [{t:'note', kind:'def', head:'Bayes', html:'A rarer condition, with the same test, makes $P(H\\mid +)$',
      ask:{key:'m1-qc4', choices:['larger','smaller','unchanged'], answer:1,
        why:'The true positives shrink with the prior, while the false positives barely change.'}}],
    [{t:'note', kind:'def', head:'Independence', html:'Disjoint events with $P(A)=P(B)=0.5$ are',
      ask:{key:'m1-qc5', choices:['independent','dependent','both'], answer:1,
        why:'$P(A\\cap B)=0\\ne P(A)P(B)=0.25$.'}}]
  ]}
]},

{ id:'m1-synth', module:'M1', nav:'Summary', title:'Module 1 summary',
  objective:'Collect the results this module contributes to the rest of the course.',
  keywords:'summary sample space events axioms union conditional total probability bayes independence recall',
  dark:true, steps:1, blocks:[
  {t:'eyebrow', text:'Module 1 · Summary'},
  {t:'title', text:'Module 1 summary'},
  /* Ten results as prompts, in the order of the module: the student answers
     each one aloud, then opens the card. */
  {t:'raw', html:()=>RECALL.deck('m1', [
    {q:'What is a sample space?', a:'The set $S$ of all outcomes of an experiment. Outcomes exclude each other, and one always occurs.'},
    {q:'What is an event?', a:'A subset of $S$. It occurs when the outcome lies in it.'},
    {q:'What does De Morgan\u2019s law say?', a:'$(A\\cup B)^{c}=A^{c}\\cap B^{c}$ and $(A\\cap B)^{c}=A^{c}\\cup B^{c}$.'},
    {q:'What are the three axioms?', a:'$P(A)\\ge0$, $P(S)=1$, and additivity over mutually exclusive events.'},
    {q:'What is $P(A\\cup B)$?', a:'$P(A)+P(B)-P(A\\cap B)$. The sum alone counts the overlap twice.'},
    {q:'When is $P(A)=|A|/|S|$?', a:'Only in a finite $S$ whose outcomes are equally likely. It is a model assumption.'},
    {q:'What is $P(A\\mid B)$?', a:'$P(A\\cap B)/P(B)$ for $P(B)>0$: the share of $B$ that $A$ fills.'},
    {q:'What is the law of total probability?', a:'$P(A)=\\sum_iP(A\\mid B_i)P(B_i)$ over a partition $B_1,\\dots,B_m$ with every $P(B_i)>0$.'},
    {q:'What is Bayes\u2019 rule?', a:'$P(B_i\\mid A)=P(A\\mid B_i)P(B_i)/P(A)$ for $P(A)>0$: from the prior $P(B_i)$ to the posterior.'},
    {q:'When are $A$ and $B$ independent?', a:'When $P(A\\cap B)=P(A)P(B)$. Disjoint events with positive probabilities never are.'}
  ], {cols:2})}
]},

{ id:'m1-projects', module:'M1', nav:'Projects to try', title:'Projects to try',
  objective:'Offer three optional projects that use the module on simulated experiments.',
  keywords:'projects matlab python simulation bayes screening independence monty hall relative frequency',
  dark:true, steps:0, blocks:[
  {t:'eyebrow', text:'Module 1 · Projects'},
  {t:'title', text:'Projects to try'},
  {t:'raw', html:()=>PROJECTS.deck('m1', [
    {title:'Watch a frequency settle',
     aim:'Simulate an event many times and see how its relative frequency approaches its probability.',
     learn:['The relative frequency $n_A/n$.','Why the share wanders less as $n$ grows.','How a seeded generator makes a run repeatable.'],
     steps:['Simulate $10\\,000$ rolls of a fair die with a fixed seed.',
            'Plot the running share of sixes against $n$, with a line at $1/6$.',
            'Repeat with five different seeds on the same axes.',
            'Measure how far each run is from $1/6$ at $n=100$, $1000$ and $10\\,000$.'],
     look:'Early on the runs disagree widely. Later they bunch around $1/6$, and the spread shrinks roughly ten-fold for every hundred-fold increase in $n$.'},
    {title:'A screening programme',
     aim:'Simulate a population, a rare condition and an imperfect test, and compare the share of true positives with Bayes\u2019 rule.',
     learn:['The law of total probability.','Bayes\u2019 rule and the base rate.','The effect of a second test, conditionally independent given the condition.'],
     steps:['Create $10^{6}$ people, each with the condition with probability $0.001$.',
            'Test each person: positive with probability $0.98$ if ill and $0.02$ if not.',
            'Among the positives, find the share who are ill, and compare it with $0.04676$.',
            'Retest the positives, drawing each second result independently given the person\u2019s condition, and repeat the count.'],
     look:'About one positive in twenty is ill after one test. After two positives the share rises to about seven in ten.'},
    {title:'Three doors',
     aim:'Settle a famous argument by simulation: a prize is behind one of three doors, you pick one, and the host opens another, empty door.',
     learn:['Conditioning on what the host does.','How a simulation checks a conditional probability.','Why "two doors left, so one half" fails.'],
     steps:['Simulate $10\\,000$ games: place the prize at random and pick door $1$.',
            'The host opens an empty door you did not pick, at random if two are empty.',
            'Record whether staying or switching wins.',
            'Then work out $P(\\text{switch wins})$ by hand with total probability.'],
     look:'Switching wins about two games in three. The host\u2019s choice depends on where the prize is, so the two closed doors are not equally likely.'}
  ])}
]}

];

window.SCENES_M1 = SC;
})();
