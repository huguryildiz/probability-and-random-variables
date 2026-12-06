/* Course notes — front matter and Chapter 1.

   The front matter lives here because chapter 1 is the first chapter file the
   builder finds. It moves to `c0.js` when the course opening is written.
   The contents lists the chapters that exist; it grows as they are added.

   Chapter 1 carries the teaching slides of Module 1 in their order, one h3 to a
   slide, with the step each slide leaves out written back in. A worked example
   takes an h3 of its own. The laboratories and the code pages have no
   counterpart here. Every figure below is drawn from the same data as the
   slide figure it stands for; a figure played in frames is shown at the frames
   its caption names, and a slider figure at one named setting. */
(function(){
const P = PLOT, C = P.COL;
const TX = (s, o) => P.texName(s, o);
const f2 = v => (+v).toFixed(2);
const { tint, widen, venn, chips, dice, tree, square, urng } = PFIG;
let UID = 2000;

/* ---- the page and the shared shapes of the chapter ---------------------- */
/* A slide figure is drawn for a column of the stage; on the page it is set
   narrower than the text so that its labels keep a readable size. */
const narrow = (s, pct) => `<div style="max-width:${pct}%;margin:0 auto">${s}</div>`;
/* the canvas of a gallery figure, as on the slides */
const EXO = o => Object.assign({w:520, h:270, pad:{l:62,r:20,t:20,b:44}}, o);
/* A gallery's four figures as two rows of two, each with its caption. */
const gallery = figs => [0,2].map(i=>({t:'figrow', n:2, items:figs.slice(i,i+2).map(([svg,cap])=>({svg, cap}))}));
/* the opening of an svg drawn by hand on a W x H canvas */
const svgOpen = (W, H) => `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" role="img" font-family="Inter,-apple-system,sans-serif">`;

/* ---- opening ------------------------------------------------------------ */
/* Two dice: the event "sum is 7" (teal), "first die is 2" (violet) and the one
   outcome they share (amber). */
const figOpenDice = () => widen(dice({cell:42,
  kind:(i,j)=> i+j===7 && i===2 ? 'h' : i+j===7 ? 'in' : i===2 ? 'mid' : null}), 1.25);

/* ---- 1.1 experiments, outcomes and events ------------------------------- */
/* A coin toss followed by a die roll: twelve outcomes, one of them ringed. */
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
  return svgOpen(W, H) + g.join('') + '</svg>';
}

/* One die: the event E1 = {2} and the event E2 = "even" on the six outcomes. */
const figEvents = () => chips({w:600, perRow:6, r:27, gap:18, top:60, items:[1,2,3,4,5,6],
  kind:s=> s===2 ? 'h' : s%2===0 ? 'mid' : null, ring:s=> s%2===0 ? 'mid' : null});

/* The four set operations on one Venn diagram, one per frame. */
function figSetOps(f){
  const sh = [{a:'in',ab:'h',b:'mid'}, {ab:'h'}, {a:'in'}, {out:'out',b:'out'}][f];
  return venn({shade:sh, w:560, h:360});
}

/* Disjoint events. */
const figDisjoint = () => venn({layout:'disjoint', shade:{a:'in', b:'mid'}, w:560, h:340,
  marks:[['a','\\{1,3,5\\}','in'],['b','\\{2,4,6\\}','mid']], A:'A', B:'B'});

/* De Morgan's law in its two frames: the complement of the union, then the
   intersection of the complements, which shade the same region. */
const figDeMorgan = f => venn({shade:{out:'out'}, w:560, h:360,
  marks:[['out', f ? 'A^{c}\\cap B^{c}' : '(A\\cup B)^{c}', 'out']]});

/* The 3-bit words, with A = "first bit is 1" and B = "at least two 1s". */
const WORDS = ['000','001','010','011','100','101','110','111'];
const ones = w => w.split('').filter(c=>c==='1').length;
const figWords = mode => chips({w:640, perRow:4, r:32, gap:26, top:60, items:WORDS,
  label:w=>`\\texttt{${w}}`,
  kind:w=>{ const a = w[0]==='1', b = ones(w)>=2;
    if(mode==='union') return a||b ? (a&&b ? 'h' : a ? 'in' : 'mid') : null;
    return a&&b ? 'h' : a ? 'in' : b ? 'mid' : null; },
  ring:w=> (w[0]==='1') ? 'in' : ones(w)>=2 ? 'mid' : null});

const GAL_SETS = [
  [()=>figWords('union'), 'A 3-bit word: "first bit $1$, or at least two $1$s" holds five of the eight words.'],
  [()=>{ const a = P.Axes(EXO({xr:[0,10], yr:[0,1], xlabel:'t\\ (\\text{ms})', ylabel:'', yticksOverride:[], xtarget:5}));
      a.rect(2,0.25,5,0.75,{fill:C.dec.in, stroke:C.in, width:2});
      a.note(3.5, 0.82, 'A=[2,5]', {tex:true, anchor:'middle', color:C.in, fs:16});
      return a.svg(); }, 'A packet arrival time in $[0,10]$ ms: an uncountable $S$, with an interval as the event.'],
  [()=>widen(dice({cell:36, kind:(i,j)=> i+j===7 ? 'in' : null}), 1.73), 'Two dice: $36$ outcomes. "The sum is $7$" is six cells on a diagonal.'],
  [()=>chips({w:520, perRow:4, r:30, gap:22, top:60, items:['UU','UD','DU','DD'], label:s=>`\\text{${s}}`,
      kind:s=> s!=='DD' ? 'out' : 'err'}), 'Two links, each up (U) or down (D). "At least one up" is every outcome but DD.']
];

/* ---- 1.2 probability axioms --------------------------------------------- */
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
  return svgOpen(W, H) + g.join('') + '</svg>';
}

/* Inclusion and exclusion at its last frame: the lens counted twice. */
const figUnion = () => venn({shade:{a:'in', ab:'err', b:'mid'}, w:560, h:360, marks:[['ab','\\times 2','err']]});

/* One die, the event "prime" = {2, 3, 5}. */
const figEqually = () => chips({w:600, perRow:6, r:27, gap:18, top:60, items:[1,2,3,4,5,6],
  kind:s=> [2,3,5].includes(s) ? 'in' : null, ring:s=> [2,3,5].includes(s) ? 'in' : null});

/* The urn of fifteen balls with A = odd and B = multiple of 3. */
const figUrn = () => chips({w:640, perRow:8, r:25, gap:14, top:58, items:Array.from({length:15},(_,i)=>i+1),
  kind:s=> s%2 && s%3===0 ? 'h' : s%2 ? 'in' : s%3===0 ? 'mid' : null});

/* Relative frequencies of the six faces after n seeded rolls of a fair die. */
function figFaces(n){
  const u = urng(3), cnt = [0,0,0,0,0,0];
  for(let k=0;k<n;k++) cnt[Math.min(5, Math.floor(6*u()))]++;
  const a = P.Axes({w:600, h:360, xr:[0.4,6.6], yr:[0,0.3], xlabel:'\\text{face}', ylabel:'n_A/n',
    pad:{l:64,r:22,t:20,b:44}, xticksOverride:[1,2,3,4,5,6], xtickfmt:v=>String(v), yticksOverride:[0,0.1,0.2,0.3]});
  cnt.forEach((c,k)=> a.rect(k+1-0.3, 0, k+1+0.3, c/n, {fill:C.dec.in, stroke:C.in, width:1.6}));
  a.hline(1/6, {color:C.coral, dash:'6 5', opacity:1});
  a.note(6.55, 1/6, '\\tfrac16', {tex:true, anchor:'end', dy:-10, color:C.coral, fs:16});
  return a.svg();
}

const GAL_AXIOMS = [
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
      return a.svg(); }, 'A roulette wheel has $37$ equally likely pockets, $18$ of them red: $P(\\text{red})=18/37\\approx0.4865$.'],
  [()=>{ const u = urng(9), days = 60, pts = []; let bad = 0, tot = 0;
      for(let d=1; d<=days; d++){ for(let k=0;k<500;k++){ tot++; if(u()<0.02) bad++; } pts.push([d, bad/tot]); }
      const a = P.Axes(EXO({xr:[0,days], yr:[0,0.04], xlabel:'\\text{day}', ylabel:'\\text{share defective}', yticksOverride:[0,0.02,0.04], xtarget:4}));
      a.hline(0.02, {color:C.coral, dash:'6 5', opacity:1});
      a.poly(pts, {color:C.in, width:2});
      return a.svg(); }, 'A line makes $500$ chips a day, each defective with probability $0.02$. The running share settles near $0.02$.']
];

/* ---- 1.3 conditional probability ---------------------------------------- */
/* Conditioning in its two frames: A against S, then A ∩ B against B. */
const figCond = f => f ? venn({shade:{b:'h', ab:'out'}, w:560, h:360, marks:[['ab','A\\cap B','out']]})
                       : venn({shade:{a:'in', ab:'in'}, w:560, h:360});

/* Five balls: red 1, 2, 3 and blue 4, 5; the even ones ringed. */
const figUrnRB = () => chips({w:600, perRow:5, r:30, gap:24, top:60, items:[1,2,3,4,5],
  label:s=> `\\text{${s<=3?'R':'B'}${s}}`, kind:s=> s<=3 ? 'in' : null, ring:s=> s%2===0 ? 'h' : null});

/* Two draws without replacement from 3 good and 2 defective chips. */
const figMult = () => tree({w:640, h:400, hi:[3],
  b1:[['\\text{G}','\\tfrac35'],['\\text{D}','\\tfrac25']],
  b2:[[['\\text{G}','\\tfrac24'],['\\text{D}','\\tfrac24']],[['\\text{G}','\\tfrac34'],['\\text{D}','\\tfrac14']]],
  leaf:['\\tfrac{3}{10}','\\tfrac{3}{10}','\\tfrac{3}{10}','\\tfrac{1}{10}']});

const GAL_COND = [
  [()=>widen(dice({cell:36, kind:(i,j)=> i===6 && i+j>=10 ? 'h' : i===6 ? 'mid' : i+j>=10 ? 'in' : null}), 1.73),
    'Given a first die of $6$ (violet), a sum of at least $10$ has probability $3/6$, against $6/36$ before.'],
  [()=>{ const a = P.Axes(EXO({xr:[0.3,2.7], yr:[0,0.2], xlabel:'', ylabel:'P(\\text{loss}\\mid\\cdot)', xticksOverride:[1,2], xtickfmt:v=>v===1?'congested':'not congested', yticksOverride:[0,0.1,0.2]}));
      a.rect(0.7,0,1.3,0.15,{fill:C.dec.err, stroke:C.err, width:1.6});
      a.rect(1.7,0,2.3,0.005,{fill:C.dec.in, stroke:C.in, width:1.6});
      a.note(1, 0.165, '0.15', {anchor:'middle', color:C.err, fs:15}); a.note(2, 0.02, '0.005', {anchor:'middle', color:C.in, fs:15});
      return a.svg(); }, 'A network model: packet loss $0.15$ under congestion, $0.005$ without it.'],
  [()=>chips({w:520, perRow:4, r:30, gap:22, top:60, items:['\\heartsuit','\\diamondsuit','\\clubsuit','\\spadesuit'],
      label:s=>s, kind:s=> s==='\\heartsuit' ? 'h' : null, ring:s=> (s==='\\heartsuit'||s==='\\diamondsuit') ? 'h' : null}),
    'One card, drawn by its suit. Given it is red (ringed), it is a heart with probability $1/2$, against $1/4$.'],
  [()=>{ const a = P.Axes(EXO({xr:[0.3,2.7], yr:[0,0.8], xlabel:'', ylabel:'P(\\text{rain tomorrow}\\mid\\cdot)', xticksOverride:[1,2], xtickfmt:v=>v===1?'rain today':'dry today', yticksOverride:[0,0.4,0.8]}));
      a.rect(0.7,0,1.3,0.6,{fill:C.dec.mid, stroke:C.mid, width:1.6});
      a.rect(1.7,0,2.3,0.2,{fill:C.dec.h, stroke:C.h, width:1.6});
      return a.svg(); }, 'A weather model: rain tomorrow $0.6$ after a rainy day, $0.2$ after a dry one.']
];

/* ---- 1.4 partitions, total probability and Bayes' rule ------------------ */
/* S cut into four strips, with an ellipse A crossing all of them. */
function figPartition(){
  const W = 600, H = 360, m = 22, id = 'npt'+(++UID), g = [], xs = [m, 170, 300, 440, W-m];
  const el = `cx="${W/2}" cy="${H/2+14}" rx="210" ry="88"`;
  g.push(`<defs><clipPath id="${id}"><ellipse ${el}/></clipPath></defs>`);
  const keys = ['in','mid','h','out'];
  for(let k=0;k<4;k++){
    g.push(`<rect x="${xs[k]}" y="${m}" width="${xs[k+1]-xs[k]}" height="${H-2*m}" ${tint(C[keys[k]],0.36)} clip-path="url(#${id})"/>`);
    if(k) g.push(`<line x1="${xs[k]}" y1="${m}" x2="${xs[k]}" y2="${H-m}" stroke="${C.ruleStrong}" stroke-width="1.6"/>`);
    g.push(TX(`B_${k+1}`, {xMid:(xs[k]+xs[k+1])/2, baseline:m+34, size:19, color:C.ink, figW:W}));
    /* the end strips put their label between the strip edge and the ellipse, clear of the outline */
    const lx = k===0 ? (W/2-210+xs[1])/2 : k===3 ? (xs[3]+W/2+210)/2 : (xs[k]+xs[k+1])/2;
    g.push(TX(`A\\cap B_${k+1}`, {xMid:lx, baseline:H/2+20, size:15, color:C.ink, figW:W}));
  }
  g.push(`<rect x="${m}" y="${m}" width="${W-2*m}" height="${H-2*m}" fill="none" stroke="${C.axis}" stroke-width="1.6" rx="3"/>`);
  g.push(`<ellipse ${el} fill="none" stroke="${C.in}" stroke-width="2.4"/>`);
  g.push(TX('A', {xLeft:W/2+150, baseline:H/2+14+102, size:20, color:C.in, figW:W}));
  return svgOpen(W, H) + g.join('') + '</svg>';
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
  return svgOpen(W, H) + g.join('') + '</svg>';
}

/* The radar tree: present or not, then alarm or not; the error paths red. */
const figRadar = () => tree({w:660, h:400, hi:[1,2], hiCol:'err',
  b1:[['A','0.04'],['A^{c}','0.96']],
  b2:[[['B','0.95'],['B^{c}','0.05']],[['B','0.03'],['B^{c}','0.97']]],
  leaf:['0.038','0.002','0.0288','0.9312']});

/* Natural frequencies for a screening test on 100 000 people: true positives
   and false positives as two bars, for a prevalence of `prev` per 1000. */
function figBaseRate(prevPer1000){
  const prev = prevPer1000/1000, N = 1e5;
  const tp = N*prev*0.98, fp = N*(1-prev)*0.02, post = tp/(tp+fp), top = Math.max(2500, 1.2*Math.max(tp,fp));
  const a = P.Axes({w:600, h:380, xr:[0.3,2.7], yr:[0,top], xlabel:'', ylabel:'\\text{people testing positive}',
    pad:{l:78,r:22,t:20,b:44}, xticksOverride:[1,2], xtickfmt:v=>v===1?'have H':'do not have H', ytarget:4});
  a.rect(0.65,0,1.35,tp,{fill:C.dec.out, stroke:C.out, width:1.8});
  a.rect(1.65,0,2.35,fp,{fill:C.dec.err, stroke:C.err, width:1.8});
  a.note(1, tp+top*0.04, String(Math.round(tp)), {anchor:'middle', color:C.out, fs:16});
  a.note(2, fp+top*0.04, String(Math.round(fp)), {anchor:'middle', color:C.err, fs:16});
  /* four significant figures, as the text beside the figure gives it */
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

const GAL_BAYES = [
  [()=>figPriorPost(['\\text{spam}','\\text{not spam}'], [0.4,0.6], [0.8929,0.1071]),
    'A spam filter with prior $0.4$. "Free" appears in $25\\%$ of spam and $2\\%$ of other mail, so the posterior is $0.8929$.'],
  [()=>figPriorPost(['B_1','B_2','B_3'], [0.5,0.3,0.2], [0.2941,0.3529,0.3529]),
    'The three suppliers: a resistor out of tolerance shifts weight to the worst suppliers.'],
  [()=>figPriorPost(['X=0','X=1'], [0.6,0.4], [0.8710,0.1290]),
    'The binary channel: after $Y=0$, $P(X=0\\mid Y=0)=0.8710$, so the receiver decides $0$.'],
  [()=>figPriorPost(['\\text{one }+','\\text{two }+'], [0.04676,0.7062], null, true),
    'Screening repeated: two tests, conditionally independent given $H$ and given $H^{c}$, lift $0.04676$ to $0.7062$.']
];

/* ---- 1.5 independence --------------------------------------------------- */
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
  return svgOpen(W, H) + g.join('') + '</svg>';
}

const GAL_INDEP = [
  [()=>widen(square({s:220, p:[0.9,0.1], q:[0.95,0.95], hi:{'00':'out'}, colTex:['U_1','D_1'], cols:['out','err'], rowTex:[['U_2',0.47,'out'],['D_2',0.975,'err']]}), 1.73),
    'Two links in series, up with probabilities $0.9$ and $0.95$ independently. Both are up with probability $0.855$.'],
  [()=>widen(square({s:220, p:[0.9,0.1], q:[0.95,0.95], hi:{'00':'out','01':'out','10':'out','11':'err'}, colTex:['U_1','D_1'], cols:['out','err'], rowTex:[['U_2',0.47,'out'],['D_2',0.975,'err']]}), 1.73),
    'The same links in parallel. The path works unless both are down: $1-0.1\\times0.05=0.995$.'],
  [()=>{ const a = P.Axes(EXO({xr:[0.4,6.6], yr:[0.75,1.0], xlabel:'\\text{backups } n', ylabel:'P(\\text{at least one works})', xticksOverride:[1,2,3,4,5,6], xtickfmt:v=>String(v), yticksOverride:[0.8,0.9,1]}));
      const pts = [1,2,3,4,5,6].map(n=>[n, 1-Math.pow(0.2,n)]);
      pts.forEach(([n,v])=> a.rect(n-0.3, 0.75, n+0.3, v, {fill:C.dec.out, stroke:C.out, width:1.6}));
      return a.svg(); }, 'Independent backups, each working with probability $0.8$. At least one works with probability $1-0.2^{n}$, which reaches $0.9999$ at $n=6$.'],
  [()=>{ const u = urng(21), gs = () => Math.sqrt(-2*Math.log(u()+1e-12))*Math.cos(2*Math.PI*u());
      const a = P.Axes(EXO({xr:[-3.2,3.2], yr:[-3.2,3.2], xlabel:'w_k', ylabel:'w_{k+1}', xticksOverride:[-3,0,3], yticksOverride:[-3,0,3]}));
      for(let k=0;k<220;k++) a.point(gs(), gs(), {color:C.in, r:2.6, ringw:0});
      return a.svg(); }, 'Successive noise samples modelled as independent: one says nothing about the next.']
];

/* ---- 1.6 summary -------------------------------------------------------- */
/* The chapter as a chain of tools, top to bottom. */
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

/* A project card: aim, what it practises, the steps and what to look for. */
const project = (hd, aim, learn, steps, look) => ({t:'box', kind:'def', hd,
  html: aim + '<br><b>Practises:</b> ' + learn.join(' ') + '<ol>' + steps.map(s=>`<li>${s}</li>`).join('') + '</ol><b>Look for:</b> ' + look});

window.C1 = [

/* ---------------- cover and contents ---------------- */
{t:'cover', kicker:'Events &middot; Axioms &middot; Conditioning &middot; Random variables', text:'Probability and Random Variables',
 sub:'Lecture Notes', foot:'Chapters 1&ndash;7 &middot; Appendix A'},
{t:'page'},

{t:'h1', text:'Contents', rule:false},
{t:'toc', items:[
 ['1','Experiments, models and probabilities','Experiments, outcomes and the three kinds of sample space. Events, set operations, mutually exclusive events and De Morgan\u2019s laws. The three axioms, the complement and union rules, equally likely outcomes and relative frequency. Conditional probability and the multiplication rule. Partitions, the law of total probability, Bayes\u2019 rule and the base rate. Independence of two and of several events.','YG 1.1&ndash;1.5'],
 ['2','Sequential experiments','Sequential experiments and tree diagrams, read forwards and backwards. The fundamental principle of counting, permutations, combinations, sampling with replacement and the multinomial coefficient. Probability by counting. Independent trials, the binomial and multinomial probabilities, and at least one success.','YG 2.1&ndash;2.3'],
 ['3','Discrete random variables','Random variables, their range and the events they define. The probability mass function and its properties. The Bernoulli, geometric, binomial, Pascal, discrete uniform and Poisson families. The cumulative distribution function and interval probabilities. Averages, the expected value and the Poisson limit of the binomial. Derived random variables, their PMFs and expected values, and the linear rule. Variance, standard deviation and moments.','YG 3.1&ndash;3.8'],
 ['4','Continuous random variables','Random variables whose values fill an interval, and why a single value has probability zero. The cumulative distribution function, interval probabilities, quantiles and the median. The probability density function and probability as area. Expected values, functions of a random variable, variance and moments. The uniform and exponential families and the memoryless property. Gaussian random variables, the standard normal CDF and its table, and the tail function $Q(z)=P(Z>z)$.','YG 4.1&ndash;4.6'],
 ['5','Multiple random variables','The joint CDF of two random variables, its properties, the marginal CDFs and the probability of a rectangle. The joint PMF, events as sums over points, and marginal PMFs. The joint PDF, region probabilities as double integrals and the choice of limits. Marginal PDFs. Independent random variables and the shape of the support. Expected values of functions of two random variables, linearity and the variance of a sum. Covariance, correlation, the correlation coefficient, and uncorrelated, orthogonal and independent pairs.','YG 5.1&ndash;5.8'],
 ['6','Probability models of derived random variables','The PMF of a function of two discrete random variables, found by adding the cells that give each value. The CDF method for a function of one continuous random variable, with its CDF in pieces, the derivative and the two checks. Scaling and shifting, many-to-one functions and reciprocals. The CDF of a function of two continuous random variables as a double integral, the maximum and the minimum, a ratio and a product. The PDF of a sum, the convolution integral and the convolution sum.','YG 6.1, 6.2, 6.4, 6.5'],
 ['7','Conditional probability models','The conditional PMF, CDF and PDF given an event, found by cutting the model to the event and dividing by its probability. The partition theorem and mixtures. The conditional expected value and variance given an event, the mean over a partition, and why conditioning can widen a model. Two random variables given an event, and the dependence an event can create. The conditional PMF and PDF given the value of another random variable, the product rule and independence. The conditional expected value given a random variable, and iterated expectation. A summary of the chapter.','YG 7.1&ndash;7.5'],
 ['A','Summary of formulas','The results each chapter carries forward, as question and answer, one table a topic, in course order and without derivations.','&mdash;']
]},

{t:'page'},

{t:'h3', text:'Course conventions'},
{t:'p', text:'These notes are written for undergraduates. They assume school algebra and the idea of a set. Read the plain explanation before the mathematics. Worked examples use five headings: Given, Find, Method, Solution, and Check.'},
{t:'p', text:'Probability is written $P(\\cdot)$ with round brackets. The textbook writes the same thing $P[\\cdot]$. Events are capital letters: $P(A)$, $P(A\\cup B)$.'},
{t:'p', text:'$A\\cup B$ is the union, $A\\cap B$ the intersection, $A^{c}$ the complement and $A-B$ the difference. $\\varnothing$ is the null event and $S$ the sample space.'},
{t:'eqbox', cap:'Conditional probability', tex:'P(A\\mid B)=\\frac{P(A\\cap B)}{P(B)}\\quad\\text{defined only when }P(B)>0'},
{t:'p', text:'An exact answer is given as a fraction. A decimal answer is given to four significant figures.'},
{t:'p', text:'A <b>YG</b> marker points to the related section of Yates and Goodman, <i>Probability and Stochastic Processes</i>, third edition. In this course the chapter numbers and the textbook chapter numbers agree.'},

{t:'page'},

/* ================= CHAPTER 1 ================= */
{t:'h1', num:'CHAPTER 1', text:'Experiments, models and probabilities'},
{t:'p', lead:true, text:'Two dice are rolled. What is the chance that the sum is $7$? Does that chance change once the first die is known to show $2$?'},
{t:'p', text:'A probability model answers such questions in three parts. The sample space lists what can happen. Events are sets of outcomes. A probability gives each event a number, and the numbers obey three axioms.'},
{t:'fig', svg:()=>narrow(figOpenDice(),56), cap:'The $36$ outcomes of two dice. The six cells with sum $7$ are teal, and the cells with first die $2$ are violet. The amber cell $(2,5)$ is in both events.', short:'Two events on two dice.'},
{t:'p', text:'Before the first die is seen, six of the $36$ equally likely cells give $7$, so the chance is $6/36=1/6$. Given a first die of $2$, one of its six cells gives $7$, so the chance is again $1/6$. Section 1.5 calls this property independence.'},
{t:'p', text:'Two results carry through the chapter. Information changes probabilities: conditioning on $B$ keeps only the outcomes in $B$ and rescales them. Bayes\u2019 rule turns $P(B\\mid A)$, which a model gives, into $P(A\\mid B)$, which a decision needs.'},

/* ---------------------------------------------------------------- 1.1 */
{t:'h2', num:'1.1', text:'Experiments, outcomes and events'},

{t:'h3', text:'Experiments and outcomes'},
{t:'p', text:'Probability starts from an experiment whose result is not known in advance.'},
{t:'box', kind:'def', hd:'Experiment and outcome', html:'An <b>experiment</b> is a procedure together with what is observed. An <b>outcome</b> is one possible observation.'},
{t:'box', kind:'def', hd:'Sample space', html:'The <b>sample space</b> $S$ is the set of all outcomes. One outcome is written $s$.'},
{t:'p', text:'Two rules make a list of outcomes a sample space. No two outcomes can occur together. Some outcome always occurs.'},
{t:'p', text:'A sequential experiment records each stage. Toss a coin, then roll a die. An outcome is a pair such as T1, so the counts of the two stages multiply.'},
{t:'eqbox', cap:'Counting the outcomes', tex:'\\text{outcomes}=\\underbrace{2}_{\\text{coin}}\\times\\underbrace{6}_{\\text{die}}=12'},
{t:'fig', svg:()=>narrow(figCoinDie(),70), cap:'Toss a coin, then roll a die. Each outcome records both results, so $S$ has $2\\times6=12$ outcomes. The ringed outcome is T1.', short:'The outcomes of a coin toss followed by a die roll.'},
{t:'p', text:'For example, toss a coin twice and record the two faces in order. Then $S=\\{\\text{HH},\\text{HT},\\text{TH},\\text{TT}\\}$ has $4$ outcomes.'},
{t:'box', kind:'err', hd:'Common error', html:'Count HT and TH as one outcome when the order is recorded. They are two outcomes, so $S$ has $4$ outcomes, not $3$.'},

{t:'h3', text:'Three kinds of sample space'},
{t:'p', text:'Sample spaces differ in size. The size decides how probabilities are assigned later in the course.'},
{t:'ol', items:[
 '<b>Finite</b>: the outcomes can be listed completely. A die roll gives $S=\\{1,2,3,4,5,6\\}$.',
 '<b>Countably infinite</b>: the outcomes can be listed one after another without end. Tossing a coin up to the first head gives $S=\\{\\text{H},\\text{TH},\\text{TTH},\\dots\\}$.',
 '<b>Uncountably infinite</b>: the outcomes cannot be listed at all. A real number picked between $1$ and $2$ gives $S=[1,2]$.'
]},
{t:'fig', svg:()=>narrow(figSpaces(),70), cap:'A die roll, the tosses of a coin up to the first head, and a real number picked between $1$ and $2$. The marked point $s=1.3721\\dots$ is one outcome of the third experiment.', short:'Three kinds of sample space.'},
{t:'box', kind:'warn', hd:'Uncountable spaces', html:'An interval of real numbers cannot be listed. Chapters 1 to 3 work mostly with finite and countable spaces. Chapter 4 handles intervals.'},
{t:'p', text:'For example, a packet is sent again and again until it arrives without error, and the number of sendings is recorded. Then $S=\\{1,2,3,\\dots\\}$. Every whole number can occur, and the outcomes can be listed in order. So $S$ is countably infinite.'},

{t:'h3', text:'Events'},
{t:'p', text:'A question about an experiment is usually about a group of outcomes, not about one outcome.'},
{t:'box', kind:'def', hd:'Event', html:'An <b>event</b> is a set of outcomes, a subset of $S$. The event <b>occurs</b> when the outcome of the experiment is in it.'},
{t:'p', text:'Roll one die. The event $E_1=\\{2\\}$ holds one outcome. The event $E_2=\\{2,4,6\\}$ is "the roll is even". A roll of $2$ makes both events occur.'},
{t:'fig', svg:()=>narrow(figEvents(),66), cap:'One die. $E_1=\\{2\\}$ is filled amber. $E_2=\\{2,4,6\\}$, the even rolls, is ringed violet.', short:'Two events on one die.'},
{t:'box', kind:'def', hd:'Two extreme events', html:'$S$ itself always occurs. It is the <b>certain event</b>. The empty set $\\varnothing$ never occurs. It is the <b>null event</b>.'},
{t:'p', text:'For example, roll one die and let $E$ be "the roll is less than $7$". Every face is less than $7$, so $E=\\{1,\\dots,6\\}=S$. $E$ is the certain event.'},

{t:'h3', text:'Set operations on events'},
{t:'p', text:'Events are sets, so the operations on sets build new events from old ones. Each operation is a statement about the outcome.'},
{t:'box', kind:'def', hd:'Union and intersection', html:'$A\\cup B$ occurs when $A$ or $B$ or both occur. $A\\cap B$, also written $AB$, occurs when both occur.'},
{t:'box', kind:'def', hd:'Complement and difference', html:'The <b>complement</b> $A^{c}$ holds every outcome not in $A$. The <b>difference</b> $A-B$ holds the outcomes in $A$ but not in $B$.'},
{t:'p', text:'The difference needs no new operation. An outcome in $A-B$ is in $A$ and not in $B$. That is, it is in $A$ and in $B^{c}$.'},
{t:'eqbox', cap:'Difference', tex:'A-B=A\\cap B^{c}'},
{t:'figrow', n:2, items:[
 {svg:()=>figSetOps(0), cap:'$A\\cup B$: all three shaded regions.'},
 {svg:()=>figSetOps(1), cap:'$A\\cap B$: the lens shared by $A$ and $B$.'}
]},
{t:'figrow', n:2, items:[
 {svg:()=>figSetOps(2), cap:'$A-B$: the part of $A$ outside $B$.'},
 {svg:()=>figSetOps(3), cap:'$A^{c}$: every outcome outside $A$.'}
]},
{t:'p', text:'For example, roll one die with $A=\\{1,2,3\\}$ and $B=\\{2,4,6\\}$. Keep the outcomes of $A$ that are not in $B$. Then $A-B=\\{1,3\\}$.'},

{t:'h3', text:'Mutually exclusive events'},
{t:'box', kind:'def', hd:'Mutually exclusive', html:'$A$ and $B$ are <b>mutually exclusive</b>, or <b>disjoint</b>, when $A\\cap B=\\varnothing$. They cannot occur together.'},
{t:'box', kind:'def', hd:'Collectively exhaustive', html:'Events are <b>collectively exhaustive</b> when their union is $S$. One of them always occurs.'},
{t:'p', text:'Odd and even on a die have both properties. They share no outcome, and together they hold every outcome.'},
{t:'fig', svg:()=>narrow(figDisjoint(),62), cap:'One die. The odd rolls $\\{1,3,5\\}$ and the even rolls $\\{2,4,6\\}$ share no outcome, and together they hold every outcome.', short:'Two disjoint, exhaustive events.'},
{t:'p', text:'Disjoint and exhaustive together make a <b>partition</b> of $S$. Section 1.4 uses partitions to split a hard probability into easy pieces.'},
{t:'p', text:'For example, take $A=\\{1,2\\}$ and $B=\\{2,3,4,5,6\\}$ on one die. Then $A\\cup B=S$, so the events are exhaustive. Both hold $2$, so $A\\cap B=\\{2\\}\\ne\\varnothing$, and they are not disjoint.'},
{t:'box', kind:'err', hd:'Common error', html:'Check only one of the two properties. A partition needs no overlap and no gap.'},

{t:'h3', text:'De Morgan\u2019s laws'},
{t:'p', text:'The complement of a union or of an intersection can be written with the complements of the single events. De Morgan\u2019s laws give the rule.'},
{t:'eqbox', cap:'De Morgan\u2019s laws', tex:['(A\\cup B)^{c}=A^{c}\\cap B^{c}','(A\\cap B)^{c}=A^{c}\\cup B^{c}']},
{t:'p', text:'The first law follows from what the outcome does. An outcome is in $(A\\cup B)^{c}$ when it is in neither event. So it is not in $A$ and not in $B$.'},
{t:'eqbox', cap:'First law, outcome by outcome', tex:'\\begin{aligned}s\\in(A\\cup B)^{c}&\\iff s\\notin A\\cup B\\\\&\\iff s\\notin A\\ \\text{and}\\ s\\notin B\\\\&\\iff s\\in A^{c}\\ \\text{and}\\ s\\in B^{c}\\\\&\\iff s\\in A^{c}\\cap B^{c}\\end{aligned}',
 after:'The second law follows in the same way, with "or" and "and" exchanged.'},
{t:'figrow', n:2, items:[
 {svg:()=>figDeMorgan(0), cap:'$(A\\cup B)^{c}$: the outcomes outside the union.'},
 {svg:()=>figDeMorgan(1), cap:'$A^{c}\\cap B^{c}$: the outcomes outside $A$ and outside $B$. It is the same region.'}
]},
{t:'box', kind:'warn', hd:'In words', html:'"Not ($A$ or $B$)" is "not $A$ and not $B$". The complement turns a union into an intersection, and an intersection into a union.'},
{t:'p', text:'For example, a link fails if its cable fails ($A$) or its router fails ($B$). The link works when $A\\cup B$ does not occur. By the first law, $(A\\cup B)^{c}=A^{c}\\cap B^{c}$: the cable and the router both work.'},
{t:'box', kind:'err', hd:'Common error', html:'Write $(A\\cup B)^{c}=A^{c}\\cup B^{c}$. The complement also turns the union into an intersection: $(A\\cup B)^{c}=A^{c}\\cap B^{c}$.'},

{t:'h3', text:'Events on 3-bit words'},
{t:'p', text:'This example builds a sample space and two events, then combines the events with each operation.'},
{t:'fig', svg:()=>narrow(figWords(),66), cap:'The eight 3-bit words. $A$, first bit $1$, is ringed teal. $B$, at least two $1$s, is violet. Words in both are filled amber.', short:'Two events on the 3-bit words.'},
{t:'ex', hd:'Example 1.1 — events on 3-bit words', rows:[
 ['Given','A source sends one 3-bit word. $A=\\{\\text{first bit is }1\\}$ and $B=\\{\\text{at least two 1s}\\}$.'],
 ['Find','$A\\cup B$, $A\\cap B$, $A-B$ and $(A\\cup B)^{c}$.'],
 ['Method','List $S$ and each event first. Each operation is then a check of every word for membership in $A$ and in $B$. The list is short, so every answer is exact.'],
 ['Solution','Three bits give $2^{3}=8$ words. List them and the two events. $$\\begin{aligned}S&=\\{000,001,010,011,100,101,110,111\\}\\\\A&=\\{100,101,110,111\\}\\\\B&=\\{011,101,110,111\\}\\end{aligned}$$ Combine the events word by word. $$\\begin{aligned}A\\cup B&=\\{011,100,101,110,111\\}\\\\A\\cap B&=\\{101,110,111\\}\\\\A-B&=\\{100\\}\\\\(A\\cup B)^{c}&=\\{000,001,010\\}\\end{aligned}$$'],
 ['Check','The union has $5$ words and its complement $3$, and $5+3=8$ fills $S$. By De Morgan\u2019s law, $(A\\cup B)^{c}=A^{c}\\cap B^{c}$. Those are the words with first bit $0$ and at most one $1$: $000$, $001$ and $010$.']
]},
{t:'box', kind:'err', hd:'Common error', html:'Put $011$ in $A\\cap B$. It has two $1$s, so it is in $B$, but its first bit is $0$, so it is not in $A$.'},

{t:'h3', text:'Sample spaces around us'},
{t:'box', kind:'def', hd:'Write $S$ first', html:'Every model starts by listing what can be observed. The events are then sets drawn from that list.'},
...gallery(GAL_SETS),
{t:'box', kind:'warn', hd:'Choose what to record', html:'The same experiment has many sample spaces. The sum of two dice has $11$ outcomes, and the ordered pair has $36$.'},

/* ---------------------------------------------------------------- 1.2 */
{t:'h2', num:'1.2', text:'Probability axioms'},

{t:'h3', text:'The axioms of probability'},
{t:'p', text:'A probability gives a number $P(A)$ to every event $A$. Three axioms are all that is assumed. Every other rule in the course is derived from them.'},
{t:'eqbox', cap:'The three axioms', tex:'\\begin{aligned}&\\text{Axiom 1:}\\quad P(A)\\ge 0\\\\&\\text{Axiom 2:}\\quad P(S)=1\\\\&\\text{Axiom 3:}\\quad P(A_1\\cup A_2\\cup\\cdots)=P(A_1)+P(A_2)+\\cdots\\end{aligned}',
 after:'Axiom 3 holds when $A_1,A_2,\\dots$ are mutually exclusive: $A_i\\cap A_j=\\varnothing$ for $i\\ne j$.'},
{t:'p', text:'Axiom 3 is stated for a countable list of events. A finite list of disjoint events is a special case.'},
{t:'fig', svg:()=>narrow(figAxioms(),62), cap:'Three mutually exclusive events with probabilities $0.2$, $0.15$ and $0.1$. They share no outcome, so the probability of their union is the sum $0.45$.', short:'Additivity for mutually exclusive events.'},
{t:'box', kind:'err', hd:'Common error', html:'Use $P(A\\cup B)=P(A)+P(B)$ for any two events. It is the axiom only for disjoint events. For overlapping events the sum counts $A\\cap B$ twice.'},
{t:'p', text:'For example, let $P(A)=0.3$, $P(B)=0.5$ and $A\\cap B=\\varnothing$. Axiom 3 gives $P(A\\cup B)=0.3+0.5=0.8$.'},

{t:'h3', text:'Consequences of the axioms'},
{t:'p', text:'Three rules follow from the axioms in a line or two. Almost every problem uses one of them.'},
{t:'p', text:'An event and its complement are disjoint, and together they make up $S$. Apply axiom 3 to the pair, then axiom 2.'},
{t:'eqbox', cap:'Complement rule', tex:'\\begin{aligned}S&=A\\cup A^{c},\\qquad A\\cap A^{c}=\\varnothing\\\\P(S)&=P(A)+P(A^{c})\\\\1&=P(A)+P(A^{c})\\\\P(A^{c})&=1-P(A)\\end{aligned}'},
{t:'p', text:'Two bounds follow. Put $A=S$: then $P(\\varnothing)=1-P(S)=0$. Since $P(A^{c})\\ge0$ by axiom 1, also $P(A)\\le1$.'},
{t:'p', text:'A larger event is at least as likely. Let $A\\subset B$, and split $B$ into the disjoint pieces $A$ and $B\\cap A^{c}$.'},
{t:'eqbox', cap:'Monotonicity', tex:'\\begin{aligned}B&=A\\cup(B\\cap A^{c})\\\\P(B)&=P(A)+P(B\\cap A^{c})\\\\&\\ge P(A)\\end{aligned}',
 after:'The last step drops a term that is not negative, by axiom 1.'},
{t:'fig', svg:()=>narrow(venn({layout:'subset', shade:{ab:'in', b:'mid'}, w:560, h:360}),60), cap:'$A$ inside $B$. Every outcome of $A$ is in $B$, so $B$ cannot be less likely than $A$.', short:'An event inside another.'},
{t:'p', text:'For example, a word arrives with no bit error with probability $0.93$. "At least one bit error" is the complement of "no error". Its probability is $1-0.93=0.07$.'},

{t:'h3', text:'The probability of a union'},
{t:'p', text:'Axiom 3 adds probabilities only for disjoint events. For two events that overlap, the overlap must be counted once.'},
{t:'p', text:'Split $A\\cup B$ into two disjoint pieces: $A$, and the part of $B$ outside $A$. Split $B$ in the same way, into $B\\cap A$ and $B\\cap A^{c}$.'},
{t:'eqbox', cap:'Two disjoint splits', tex:'\\begin{aligned}P(A\\cup B)&=P(A)+P(B\\cap A^{c})\\\\P(B)&=P(A\\cap B)+P(B\\cap A^{c})\\end{aligned}',
 after:'Each line is axiom 3 applied to two disjoint pieces.'},
{t:'p', text:'The second line gives $P(B\\cap A^{c})=P(B)-P(A\\cap B)$. Substitute it into the first line.'},
{t:'eqbox', cap:'Key result: union rule', tex:'P(A\\cup B)=P(A)+P(B)-P(A\\cap B)',
 after:'The sum $P(A)+P(B)$ covers the lens $A\\cap B$ twice. Subtracting it once leaves each outcome counted once.'},
{t:'fig', svg:()=>narrow(figUnion(),60), cap:'The last of three frames. After $P(A)$ and $P(B)$ are added, the lens $A\\cap B$ (red) is covered twice.', short:'The overlap counted twice.'},
{t:'p', text:'The term $P(A\\cap B)$ is never negative, so the rule also gives an upper bound, the <b>union bound</b>.'},
{t:'eqbox', cap:'Union bound', tex:'P(A\\cup B)\\le P(A)+P(B)'},
{t:'p', text:'For example, let $P(A)=0.5$, $P(B)=0.4$ and $P(A\\cap B)=0.2$. Then $P(A\\cup B)=0.5+0.4-0.2=0.7$.'},
{t:'box', kind:'err', hd:'Common error', html:'Give $P(A\\cup B)=0.5+0.4=0.9$. That sum counts the lens twice.'},

{t:'h3', text:'Equally likely outcomes'},
{t:'p', text:'Some experiments have a symmetry that makes every outcome equally likely. Then a probability is found by counting.'},
{t:'p', text:'Let $S$ hold $n$ outcomes, each with probability $p$. The outcomes are disjoint and fill $S$, so axioms 2 and 3 fix $p$.'},
{t:'eqbox', cap:'Counting rule', tex:'\\begin{aligned}1=P(S)&=\\underbrace{p+p+\\cdots+p}_{n\\ \\text{terms}}=np\\\\p&=\\frac1n\\\\P(A)&=\\frac{|A|}{n}=\\frac{|A|}{|S|}\\end{aligned}',
 after:'Here $|A|$ is the number of outcomes in $A$. The last line is axiom 3 applied to the $|A|$ outcomes of $A$.'},
{t:'fig', svg:()=>narrow(figEqually(),66), cap:'A fair die. "The roll is prime" holds $3$ of the $6$ outcomes, so its probability is $3/6=1/2$.', short:'Counting on a fair die.'},
{t:'box', kind:'warn', hd:'A model, not a fact', html:'"Equally likely" is an assumption about the experiment. It fits a fair die. It fails for a loaded die and for the sum of two dice.'},
{t:'p', text:'For example, roll two fair dice and record only the sum, so $S=\\{2,\\dots,12\\}$. The $11$ sums are not equally likely. Count on the $36$ equally likely ordered pairs instead. Six pairs give $7$, so $P(\\text{sum}=7)=6/36=1/6$.'},
{t:'box', kind:'err', hd:'Common error', html:'Give $P(\\text{sum}=7)=1/11$. Counting works only on outcomes that are equally likely, and the $11$ sums are not.'},

{t:'h3', text:'Drawing from an urn'},
{t:'p', text:'This example finds probabilities by counting and checks the union rule against a direct count.'},
{t:'fig', svg:()=>narrow(figUrn(),70), cap:'Fifteen balls. Odd numbers are teal, multiples of $3$ violet, and the three that are both amber.', short:'An urn of fifteen numbered balls.'},
{t:'ex', hd:'Example 1.2 — drawing from an urn', rows:[
 ['Given','One ball is drawn at random from balls numbered $1$ to $15$. $A=\\{\\text{odd}\\}$, $B=\\{\\text{multiple of }3\\}$ and $C=\\{\\text{less than }6\\}$.'],
 ['Find','$P(A)$, $P(B)$, $P(A\\cup B)$ and $P(A\\cap B\\cap C)$.'],
 ['Method','"At random" means the $15$ balls are equally likely. So $P(E)=|E|/15$ for every event $E$. Count each event, use the union rule for $A\\cup B$, then check it by listing.'],
 ['Solution','List the events and count them. $$\\begin{aligned}A&=\\{1,3,5,7,9,11,13,15\\},&|A|&=8\\\\B&=\\{3,6,9,12,15\\},&|B|&=5\\\\A\\cap B&=\\{3,9,15\\},&|A\\cap B|&=3\\end{aligned}$$ Divide each count by $15$. $$P(A)=\\frac{8}{15},\\qquad P(B)=\\frac{5}{15}=\\frac13,\\qquad P(A\\cap B)=\\frac{3}{15}=\\frac15$$ The union rule gives $P(A\\cup B)$. $$\\begin{aligned}P(A\\cup B)&=P(A)+P(B)-P(A\\cap B)\\\\&=\\frac{8}{15}+\\frac{5}{15}-\\frac{3}{15}\\\\&=\\frac{10}{15}=\\frac23\\end{aligned}$$ Of the balls in $A\\cap B$, only $3$ is less than $6$. So $A\\cap B\\cap C=\\{3\\}$ and $P(A\\cap B\\cap C)=1/15$.'],
 ['Check','List the union directly: $A\\cup B=\\{1,3,5,6,7,9,11,12,13,15\\}$ has $10$ balls, and $10/15=2/3$.']
]},
{t:'box', kind:'err', hd:'Common error', html:'Give $P(A\\cup B)=13/15$. Adding $8$ and $5$ counts the balls $3$, $9$ and $15$ twice.'},

{t:'h3', text:'Probability and relative frequency'},
{t:'p', text:'A probability can also be read from repeated trials. Repeat an experiment $n$ times, and let $n_A$ count the trials in which $A$ occurs.'},
{t:'box', kind:'def', hd:'Relative frequency', html:'The <b>relative frequency</b> of $A$ is the share $n_A/n$ in $n$ independent repetitions of the same experiment. It settles near $P(A)$ for large $n$.'},
{t:'p', text:'The relative frequency obeys the same three rules as a probability. Each line below matches one axiom.'},
{t:'eqbox', cap:'The axioms fit', tex:'\\begin{aligned}\\frac{n_A}{n}&\\ge0\\\\\\frac{n_S}{n}&=\\frac{n}{n}=1\\\\\\frac{n_{A\\cup B}}{n}&=\\frac{n_A}{n}+\\frac{n_B}{n}\\quad\\text{for disjoint }A,B\\end{aligned}',
 after:'The last line holds because no trial counts for both of two disjoint events.'},
{t:'fig', svg:()=>narrow(figFaces(600),62), cap:'The share of each face after $n=600$ seeded rolls of a fair die. The dashed line is $1/6$. The bars move closer to it as $n$ grows.', short:'Relative frequencies of the faces of a die.'},
{t:'p', text:'For example, roll a fair die $600$ times. About $600\\times\\tfrac16=100$ sixes are expected. A real run gives a number near $100$, and rarely exactly $100$.'},
{t:'box', kind:'err', hd:'Common error', html:'Read $P(A)=1/6$ as "one six in every six rolls". It is the share over many rolls, not a count in a short run.'},

{t:'h3', text:'Probability models around us'},
{t:'box', kind:'def', hd:'Counting needs symmetry', html:'$P(A)=|A|/|S|$ holds only when the outcomes are equally likely, as on a fair die or a balanced wheel.'},
...gallery(GAL_AXIOMS),
{t:'box', kind:'warn', hd:'Frequency estimates', html:'Where no symmetry exists, a probability is estimated from a long record, such as the defect rate of a production line.'},

/* ---------------------------------------------------------------- 1.3 */
{t:'h2', num:'1.3', text:'Conditional probability'},

{t:'h3', text:'Conditional probability'},
{t:'p', text:'A probability can change when something is learned about the outcome. A conditional probability measures an event after another event is known to have occurred.'},
{t:'p', text:'Suppose $B$ is known to occur. Outcomes outside $B$ are ruled out, so $B$ becomes the new sample space. Of $A$, only the part $A\\cap B$ can still occur. Its probability is rescaled so that the new sample space has probability one.'},
{t:'eqbox', cap:'Key result: conditional probability', tex:'P(A\\mid B)=\\frac{P(A\\cap B)}{P(B)},\\qquad P(B)>0',
 after:'Read $P(A\\mid B)$ as "the probability of $A$ given $B$". It has no value when $P(B)=0$.'},
{t:'p', text:'The division by $P(B)$ gives the new sample space probability one, as every sample space must have.'},
{t:'eqbox', cap:'The new sample space', tex:'P(B\\mid B)=\\frac{P(B\\cap B)}{P(B)}=\\frac{P(B)}{P(B)}=1'},
{t:'figrow', n:2, items:[
 {svg:()=>figCond(0), cap:'Before anything is known, $A$ (teal) is measured against all of $S$.'},
 {svg:()=>figCond(1), cap:'Given $B$ (amber), only $A\\cap B$ (green) remains of $A$. It is measured against $B$.'}
]},
{t:'p', text:'For example, roll one fair die with $A=\\{\\text{roll}\\ge4\\}$ and $B=\\{\\text{roll is even}\\}$. Then $B=\\{2,4,6\\}$ and $A\\cap B=\\{4,6\\}$.'},
{t:'eqbox', cap:'Given an even roll', tex:'P(A\\mid B)=\\frac{P(\\{4,6\\})}{P(\\{2,4,6\\})}=\\frac{2/6}{3/6}=\\frac23',
 after:'Before the condition, $P(A)=3/6=1/2$.'},
{t:'box', kind:'err', hd:'Common error', html:'Divide by $P(A)$ instead of $P(B)$. The denominator is the probability of the event that is given.'},

{t:'h3', text:'Conditioning on an urn'},
{t:'p', text:'This example computes conditional probabilities by counting inside the event that is given.'},
{t:'fig', svg:()=>narrow(figUrnRB(),64), cap:'Five balls: red $1$, $2$, $3$ (filled teal, event $A$) and blue $4$, $5$. The even balls, event $B$, are ringed amber.', short:'An urn of red and blue balls.'},
{t:'ex', hd:'Example 1.3 — conditioning on an urn', rows:[
 ['Given','Five balls are numbered $1$ to $5$. Balls $1$, $2$ and $3$ are red, and $4$ and $5$ are blue. One ball is drawn at random. $A=\\{\\text{red}\\}$, $B=\\{\\text{even number}\\}$ and $C=\\{\\text{number}>3\\}$.'],
 ['Find','$P(A\\mid B)$ and $P(A\\mid C)$.'],
 ['Method','The five balls are equally likely, so every probability is a count over $5$. The definition divides two such counts, and the $5$ cancels. So $P(A\\mid B)$ is the share of the balls in $B$ that are red.'],
 ['Solution','First the condition $B$. $$\\begin{aligned}B&=\\{2,4\\},\\qquad A\\cap B=\\{2\\}\\\\P(A\\mid B)&=\\frac{P(A\\cap B)}{P(B)}=\\frac{1/5}{2/5}=\\frac12\\end{aligned}$$ Then the condition $C$. $$\\begin{aligned}C&=\\{4,5\\},\\qquad A\\cap C=\\varnothing\\\\P(A\\mid C)&=\\frac{P(\\varnothing)}{P(C)}=\\frac{0}{2/5}=0\\end{aligned}$$'],
 ['Check','Count inside each condition. $B$ holds one red ball of two, and $C$ holds no red ball of two. Knowing $C$ rules $A$ out, although $P(A)=3/5$.']
]},
{t:'box', kind:'err', hd:'Common error', html:'Count over all $5$ balls after conditioning. Given $B$, only its $2$ balls remain, so $P(A\\mid B)=1/2$, not $1/5$.'},

{t:'h3', text:'The multiplication rule'},
{t:'p', text:'The definition can be turned around. Multiply both sides by $P(B)$ to get the probability that both events occur.'},
{t:'eqbox', cap:'Multiplication rule', tex:'\\begin{aligned}P(A\\cap B)&=P(A\\mid B)\\,P(B)\\\\&=P(B\\mid A)\\,P(A)\\end{aligned}',
 after:'The second line conditions on $A$ instead of $B$. It needs $P(A)>0$.'},
{t:'p', text:'The rule fits experiments in stages. The first stage gives $P(A)$. The second stage, given the first, gives $P(B\\mid A)$. A tree draws each stage as branches, and a path multiplies its branches.'},
{t:'fig', svg:()=>narrow(figMult(),70), cap:'Two chips drawn without replacement from $3$ good (G) and $2$ defective (D). Each path multiplies its branches. The amber path is "both defective".', short:'A tree for two draws without replacement.'},
{t:'p', text:'Chapter 2 develops trees in full.'},
{t:'p', text:'For example, let $D_k$ be the event that chip $k$ is defective. The first chip is defective with probability $2/5$. One defective chip is then gone, so the second is defective with probability $1/4$.'},
{t:'eqbox', cap:'Both defective', tex:'P(D_1\\cap D_2)=P(D_2\\mid D_1)\\,P(D_1)=\\frac14\\cdot\\frac25=\\frac1{10}'},
{t:'box', kind:'err', hd:'Common error', html:'Use $\\tfrac25\\cdot\\tfrac25=\\tfrac4{25}$. The second draw sees only $4$ chips, of which $1$ is defective.'},

{t:'h3', text:'Conditional probability is a probability'},
{t:'p', text:'Fix an event $B$ with $P(B)>0$. Then $P(\\cdot\\mid B)$ gives a number to every event, and it obeys the three axioms.'},
{t:'eqbox', cap:'The axioms given $B$', tex:'\\begin{aligned}&P(A\\mid B)\\ge0\\\\&P(S\\mid B)=\\frac{P(S\\cap B)}{P(B)}=1\\\\&P(A_1\\cup A_2\\mid B)=P(A_1\\mid B)+P(A_2\\mid B)\\quad\\text{for disjoint }A_1,A_2\\end{aligned}',
 after:'The third line holds because $A_1\\cap B$ and $A_2\\cap B$ are disjoint too.'},
{t:'p', text:'So every rule derived from the axioms holds given $B$. For example, $P(A^{c}\\mid B)=1-P(A\\mid B)$.'},
{t:'box', kind:'err', hd:'Common error', html:'Treat $P(A\\mid B)$ and $P(B\\mid A)$ as one number. Both have the numerator $P(A\\cap B)$, but the denominators differ.'},
{t:'eqbox', cap:'The two conditional probabilities', tex:'\\frac{P(A\\mid B)}{P(B\\mid A)}=\\frac{P(A\\cap B)/P(B)}{P(A\\cap B)/P(A)}=\\frac{P(A)}{P(B)}',
 after:'This needs $P(A\\cap B)>0$. The ratio can be far from one.'},
{t:'fig', svg:()=>narrow(venn({layout:'subset', shade:{ab:'in', b:'mid'}, w:560, h:360}),60), cap:'$A$ lies inside $B$. Given $A$, the event $B$ is certain. Given $B$, the event $A$ is only the part of $B$ that $A$ fills.', short:'Conditioning in both directions.'},
{t:'p', text:'For example, let $A\\subset B$ with $P(A)=0.1$ and $P(B)=0.4$. Then $A\\cap B=A$. So $P(A\\mid B)=0.1/0.4=0.25$ and $P(B\\mid A)=0.1/0.1=1$.'},

{t:'h3', text:'Conditional probabilities around us'},
{t:'box', kind:'def', hd:'Models are conditional', html:'Engineers often know $P(\\text{effect}\\mid\\text{cause})$: the loss rate under congestion, or the alarm rate when a target is present.'},
...gallery(GAL_COND),
{t:'box', kind:'warn', hd:'The condition matters', html:'The same event can be likely under one condition and rare under another. Always say what is given.'},

/* ---------------------------------------------------------------- 1.4 */
{t:'h2', num:'1.4', text:'Partitions, total probability and Bayes\u2019 rule'},

{t:'h3', text:'Partitions'},
{t:'p', text:'A hard probability can often be split into easy pieces. A partition is the tool that does the splitting.'},
{t:'box', kind:'def', hd:'Partition', html:'Events $B_1,\\dots,B_m$ form a <b>partition</b> of $S$ when they are mutually exclusive and their union is $S$. Exactly one of them occurs.'},
{t:'p', text:'A partition cuts any event $A$ into pieces, one inside each $B_i$. The pieces share no outcome, because the $B_i$ share none.'},
{t:'eqbox', cap:'Splitting $A$', tex:'A=(A\\cap B_1)\\cup(A\\cap B_2)\\cup\\cdots\\cup(A\\cap B_m)'},
{t:'fig', svg:()=>narrow(figPartition(),64), cap:'$S$ cut into four strips $B_1,\\dots,B_4$. The event $A$ (teal outline) is split into the pieces $A\\cap B_i$, which share no outcome.', short:'A partition and the pieces of an event.'},
{t:'p', text:'For example, on one die the sets $\\{1,2,3\\}$ and $\\{3,4,5,6\\}$ do not form a partition, since both hold $3$. The sets $\\{1,2\\}$ and $\\{4,5,6\\}$ do not either, since neither holds $3$. The sets $\\{1\\}$, $\\{2,3\\}$ and $\\{4,5,6\\}$ are disjoint and cover $S$, so they form a partition.'},

{t:'h3', text:'The law of total probability'},
{t:'p', text:'Total probability finds $P(A)$ from its probability under each event of a partition. It is used when the conditional probabilities are known and $P(A)$ is not.'},
{t:'p', text:'Start from the split of $A$. The pieces are disjoint, so axiom 3 adds them. Then write each piece with the multiplication rule.'},
{t:'eqbox', cap:'Derivation', tex:'\\begin{aligned}P(A)&=P(A\\cap B_1)+\\cdots+P(A\\cap B_m)\\\\&=P(A\\mid B_1)\\,P(B_1)+\\cdots+P(A\\mid B_m)\\,P(B_m)\\end{aligned}'},
{t:'eqbox', cap:'Key result: law of total probability', tex:'P(A)=\\sum_{i=1}^{m}P(A\\mid B_i)\\,P(B_i)',
 after:'Each $P(A\\mid B_i)$ needs $P(B_i)>0$. $P(A)$ is a weighted average of the $P(A\\mid B_i)$, with the weights $P(B_i)$.'},
{t:'p', text:'The unit square shows the law as an area. Each event $B_i$ is a column of width $P(B_i)$. The part of the column inside $A$ has height $P(A\\mid B_i)$. Its area is the product, and $P(A)$ is the total area.'},
{t:'fig', svg:()=>narrow(figSuppliers(false),52), cap:'Three suppliers as columns, widths $0.5$, $0.3$ and $0.2$. The amber part of each column is the share of its resistors out of tolerance. $P(D)$ is the total amber area.', short:'Total probability as an area.'},
{t:'p', text:'For example, suppliers $B_1$, $B_2$ and $B_3$ provide $50\\%$, $30\\%$ and $20\\%$ of the resistors. Of these, $10\\%$, $20\\%$ and $30\\%$ are out of tolerance. Call that event $D$.'},
{t:'eqbox', cap:'Total probability', tex:'\\begin{aligned}P(D)&=0.1(0.5)+0.2(0.3)+0.3(0.2)\\\\&=0.05+0.06+0.06\\\\&=0.17\\end{aligned}'},
{t:'box', kind:'err', hd:'Common error', html:'Average the three rates without weights: $(0.1+0.2+0.3)/3=0.2$. The weights $P(B_i)$ count how many resistors each supplier sends.'},

{t:'h3', text:'Bayes\u2019 rule'},
{t:'p', text:'Bayes\u2019 rule turns a conditional probability around. A model often gives $P(A\\mid B_i)$, the chance of an effect under each cause. A decision needs $P(B_i\\mid A)$, the chance of each cause once the effect is seen.'},
{t:'p', text:'Start from the definition of $P(B_i\\mid A)$. Write the numerator with the multiplication rule. Then replace $P(A)$ by total probability.'},
{t:'eqbox', cap:'Derivation', tex:'\\begin{aligned}P(B_i\\mid A)&=\\frac{P(B_i\\cap A)}{P(A)}\\\\&=\\frac{P(A\\mid B_i)\\,P(B_i)}{P(A)}\\\\&=\\frac{P(A\\mid B_i)\\,P(B_i)}{\\sum_{j}P(A\\mid B_j)\\,P(B_j)}\\end{aligned}'},
{t:'eqbox', cap:'Key result: Bayes\u2019 rule', tex:'P(B_i\\mid A)=\\frac{P(A\\mid B_i)\\,P(B_i)}{\\sum_{j=1}^{m}P(A\\mid B_j)\\,P(B_j)}',
 after:'It needs $P(A)>0$.'},
{t:'box', kind:'def', hd:'Prior and posterior', html:'$P(B_i)$ is the <b>prior</b>, held before $A$ is seen. $P(B_i\\mid A)$ is the <b>posterior</b>, held after it.'},
{t:'fig', svg:()=>narrow(figSuppliers(true),52), cap:'Given a resistor out of tolerance, only the amber parts remain. Supplier $B_3$ owns the green part, $0.06$ of the total $0.17$.', short:'Bayes\u2019 rule as a share of an area.'},
{t:'p', text:'For example, in the supplier example a resistor is found out of tolerance. The probability that it came from $B_3$ is the share of $B_3$ in the amber area.'},
{t:'eqbox', cap:'Posterior of $B_3$', tex:'P(B_3\\mid D)=\\frac{0.3(0.2)}{0.17}=\\frac{0.06}{0.17}=\\frac{6}{17}\\approx0.3529',
 after:'The posterior is higher than the prior $0.2$, because $B_3$ has the worst rate.'},
{t:'box', kind:'err', hd:'Common error', html:'Give the prior $0.2$ or the rate $0.3$ as the answer. The posterior weighs the two together against the total $0.17$.'},

{t:'h3', text:'A binary channel'},
{t:'p', text:'This example finds the output probabilities of a channel by total probability, then the input posteriors by Bayes\u2019 rule.'},
{t:'fig', svg:()=>narrow(figChannel(),62), cap:'The bit $X$ is sent and $Y$ is received. The straight arrows keep the bit, and the crossed arrows flip it.', short:'A binary channel.'},
{t:'ex', hd:'Example 1.4 — a binary channel', rows:[
 ['Given','A bit $X$ is sent with $P(X=0)=0.6$. The channel flips a $0$ with probability $P(Y=1\\mid X=0)=0.1$. It flips a $1$ with probability $P(Y=0\\mid X=1)=0.2$.'],
 ['Find','$P(Y=0)$, $P(X=0\\mid Y=0)$ and $P(X=1\\mid Y=1)$.'],
 ['Method','The inputs $\\{X=0\\}$ and $\\{X=1\\}$ form a partition. Total probability over it gives each output probability. Bayes\u2019 rule then turns $P(Y\\mid X)$, which the channel gives, into $P(X\\mid Y)$, which the receiver needs.'],
 ['Solution','First the probabilities that the complement rule gives. $$\\begin{aligned}P(X=1)&=1-0.6=0.4\\\\P(Y=0\\mid X=0)&=1-0.1=0.9\\\\P(Y=1\\mid X=1)&=1-0.2=0.8\\end{aligned}$$ Total probability gives the outputs. $$\\begin{aligned}P(Y=0)&=0.9(0.6)+0.2(0.4)\\\\&=0.54+0.08=0.62\\\\P(Y=1)&=1-0.62=0.38\\end{aligned}$$ Bayes\u2019 rule gives the posteriors. $$\\begin{aligned}P(X=0\\mid Y=0)&=\\frac{0.54}{0.62}\\approx0.8710\\\\P(X=1\\mid Y=1)&=\\frac{0.8(0.4)}{0.38}=\\frac{0.32}{0.38}\\approx0.8421\\end{aligned}$$'],
 ['Check','The posteriors given $Y=0$ add to one: $P(X=1\\mid Y=0)=0.08/0.62\\approx0.1290$, and $0.8710+0.1290=1$. A received $1$ is less trustworthy than a received $0$, because $1$s are sent less often.']
]},
{t:'box', kind:'err', hd:'Common error', html:'Give $P(Y=0)=0.54$. A $0$ also arrives when a $1$ is sent and flipped, with probability $0.2(0.4)=0.08$.'},

{t:'h3', text:'Radar detection'},
{t:'p', text:'This example finds the posterior of a target after an alarm, and the probability that the radar makes an error.'},
{t:'fig', svg:()=>narrow(figRadar(),70), cap:'First branch: an aircraft is present ($A$) or not. Second branch: an alarm ($B$) or none. The red paths are the two errors, a miss and a false alarm.', short:'The radar detection tree.'},
{t:'ex', hd:'Example 1.5 — radar detection', rows:[
 ['Given','An aircraft is present ($A$) with probability $P(A)=0.04$. The radar raises an alarm ($B$) with probability $P(B\\mid A)=0.95$ when an aircraft is present. It raises one with probability $P(B\\mid A^{c})=0.03$ when none is.'],
 ['Find','The posterior $P(A\\mid B)$ and the probability of an error.'],
 ['Method','Draw the tree: presence first, alarm second. Each leaf is a product by the multiplication rule. Total probability adds the alarm leaves, and Bayes\u2019 rule takes the share of the true alarm. An error is a miss or a false alarm, two disjoint leaves.'],
 ['Solution','The four leaves are products along the paths. $$\\begin{aligned}P(A\\cap B)&=0.95(0.04)=0.038\\\\P(A\\cap B^{c})&=0.05(0.04)=0.002\\\\P(A^{c}\\cap B)&=0.03(0.96)=0.0288\\\\P(A^{c}\\cap B^{c})&=0.97(0.96)=0.9312\\end{aligned}$$ Total probability and Bayes\u2019 rule give the posterior. $$\\begin{aligned}P(B)&=0.038+0.0288=0.0668\\\\P(A\\mid B)&=\\frac{0.038}{0.0668}\\approx0.5689\\end{aligned}$$ An error is a miss, $A\\cap B^{c}$, or a false alarm, $A^{c}\\cap B$. $$P(\\text{error})=0.002+0.0288=0.0308$$'],
 ['Check','The four leaves add to one: $0.038+0.002+0.0288+0.9312=1$. Most errors are false alarms: $0.0288$ of the $0.0308$.']
]},
{t:'box', kind:'err', hd:'Common error', html:'Read $P(B\\mid A)=0.95$ as the chance of an aircraft after an alarm. False alarms from the many empty skies almost match the true alarms, so $P(A\\mid B)\\approx0.5689$.'},

{t:'h3', text:'Rare events and the base rate'},
{t:'p', text:'An accurate test for a rare condition still gives mostly false positives. The reason is the <b>base rate</b>, the prior probability of the condition.'},
{t:'box', kind:'def', hd:'The test', html:'A condition $H$ is present in $1$ person in $1000$. The test is positive ($+$) for $98\\%$ of those with $H$, and for $2\\%$ of those without it.'},
{t:'p', text:'The events $H$ and $H^{c}$ form a partition. Bayes\u2019 rule over it gives the posterior.'},
{t:'eqbox', cap:'Posterior', tex:'\\begin{aligned}P(H\\mid +)&=\\frac{P(+\\mid H)\\,P(H)}{P(+\\mid H)\\,P(H)+P(+\\mid H^{c})\\,P(H^{c})}\\\\&=\\frac{0.98(0.001)}{0.98(0.001)+0.02(0.999)}\\\\&=\\frac{0.00098}{0.02096}\\approx0.04676\\end{aligned}'},
{t:'p', text:'Natural frequencies give the same result with whole people. Of $100\\,000$ people, $100$ have $H$, and $98$ of them test positive. Of the $99\\,900$ without $H$, $2\\%$ test positive, which is $1998$ people.'},
{t:'fig', svg:()=>narrow(figBaseRate(1),62), cap:'$100\\,000$ people tested at a prevalence of $1$ in $1000$. The green bar counts the true positives, and the red bar the false positives.', short:'True and false positives of a screening test.'},
{t:'p', text:'Only $98$ of the $98+1998=2096$ positives have $H$. That share is $98/2096\\approx0.04676$, the posterior found above.'},
{t:'box', kind:'err', hd:'Common error', html:'Read $P(+\\mid H)=0.98$ as $P(H\\mid +)$. The $2\\%$ false positives come from $999$ people in $1000$, so they outnumber the true positives about $20$ to $1$.'},

{t:'h3', text:'Bayes\u2019 rule around us'},
{t:'box', kind:'def', hd:'Prior to posterior', html:'Each figure shows the probabilities before (grey) and after (green) one observation. Bayes\u2019 rule is the step between them.'},
...gallery(GAL_BAYES),
{t:'box', kind:'warn', hd:'Evidence adds up', html:'Today\u2019s posterior is tomorrow\u2019s prior. Repeated independent evidence can turn a weak prior into near certainty.'},

/* ---------------------------------------------------------------- 1.5 */
{t:'h2', num:'1.5', text:'Independence'},

{t:'h3', text:'Independent events'},
{t:'p', text:'Two events are independent when one tells nothing about the other. The definition states this as a product rule.'},
{t:'eqbox', cap:'Key result: independence', tex:'P(A\\cap B)=P(A)\\,P(B)'},
{t:'p', text:'When $P(B)>0$, divide both sides by $P(B)$. The left side becomes the definition of $P(A\\mid B)$.'},
{t:'eqbox', cap:'Independence given $B$', tex:'\\begin{aligned}P(A\\mid B)&=\\frac{P(A\\cap B)}{P(B)}\\\\&=\\frac{P(A)\\,P(B)}{P(B)}=P(A)\\end{aligned}',
 after:'Learning that $B$ occurred does not change the chance of $A$.'},
{t:'p', text:'The product form is the definition because it also covers $P(B)=0$, where $P(A\\mid B)$ has no value.'},
{t:'fig', svg:()=>narrow(square({p:[0.4,0.6], q:[0.5,0.5], hi:{'00':'h','01':'in','10':'mid'},
   colTex:['A','A^{c}'], cols:['in','ink'], rowTex:[['B',0.25,'mid'],['B^{c}',0.75,'ink']], top:'\\text{area}=\\text{probability}'}),50),
 cap:'$A$ is the left column, width $0.4$. $B$ is the lower band, height $0.5$ in both columns. The amber cell has area $0.4\\times0.5=0.2$.', short:'Independence in the unit square.'},
{t:'p', text:'In the square, $B$ takes the same share of each column. That equal share is what independence means.'},
{t:'p', text:'For example, let $A$ and $B$ be independent with $P(A)=0.4$ and $P(B)=0.5$. Then $P(A\\cap B)=0.4(0.5)=0.2$. The union rule gives $P(A\\cup B)=0.4+0.5-0.2=0.7$.'},

{t:'h3', text:'Independent is not disjoint'},
{t:'box', kind:'err', hd:'Common error', html:'Read "disjoint" as "independent". The two are close to opposite: disjoint events exclude each other.'},
{t:'p', text:'Let $A$ and $B$ be disjoint with $P(A)>0$ and $P(B)>0$. The intersection is empty, so its probability is zero. The product of the two probabilities is not zero.'},
{t:'eqbox', cap:'Disjoint events are dependent', tex:'P(A\\cap B)=P(\\varnothing)=0\\ne P(A)\\,P(B)'},
{t:'fig', svg:()=>narrow(venn({layout:'disjoint', shade:{a:'in', b:'mid'}, w:560, h:340, marks:[['a','0.3','in'],['b','0.2','mid']]}),60),
 cap:'Two disjoint events with $P(A)=0.3$ and $P(B)=0.2$. If $B$ occurs, $A$ cannot.', short:'Disjoint events with positive probability.'},
{t:'p', text:'For example, let $P(A)=0.3$, $P(B)=0.2$ and $A\\cap B=\\varnothing$. Then $P(A\\mid B)=0/0.2=0$, while $P(A)=0.3$. Knowing $B$ changes the chance of $A$, so the events are dependent.'},

{t:'h3', text:'Independence on two dice'},
{t:'p', text:'This example tests two pairs of events on two dice with the product rule.'},
{t:'fig', svg:()=>narrow(figDiceIndep(),58), cap:'$A$: sum $8$ (teal). $B$: sum $7$ (violet). $C$: first die $2$ (amber ring). $C$ meets each of $A$ and $B$ in exactly one cell.', short:'Three events on two dice.'},
{t:'ex', hd:'Example 1.6 — independence on two dice', rows:[
 ['Given','Two fair dice are rolled. $A=\\{\\text{sum}=8\\}$, $B=\\{\\text{sum}=7\\}$ and $C=\\{\\text{first die}=2\\}$.'],
 ['Find','Whether $A$ and $C$ are independent, and whether $B$ and $C$ are.'],
 ['Method','The $36$ ordered pairs are equally likely, so every probability is a count over $36$. Compute both sides of the product rule and compare them. Equality means independence.'],
 ['Solution','Count each event on the $36$ pairs. The sum $8$ comes from $(2,6)$, $(3,5)$, $(4,4)$, $(5,3)$ and $(6,2)$. The sum $7$ comes from six pairs, one for each first die. $$P(A)=\\frac{5}{36},\\qquad P(B)=\\frac{6}{36}=\\frac16,\\qquad P(C)=\\frac{6}{36}=\\frac16$$ Each intersection is one cell: $A\\cap C=\\{(2,6)\\}$ and $B\\cap C=\\{(2,5)\\}$. Compare each with its product. $$\\begin{aligned}P(A\\cap C)&=\\frac1{36},&P(A)\\,P(C)&=\\frac5{36}\\cdot\\frac16=\\frac5{216}\\\\P(B\\cap C)&=\\frac1{36},&P(B)\\,P(C)&=\\frac16\\cdot\\frac16=\\frac1{36}\\end{aligned}$$ The first pair differ, so $A$ and $C$ are dependent. The second pair agree, so $B$ and $C$ are independent.'],
 ['Check','A first die of $1$ rules out a sum of $8$, so the first die carries information about $A$. Every first die leaves exactly one way to make $7$, so it says nothing about $B$.']
]},
{t:'box', kind:'err', hd:'Common error', html:'Decide independence from how unrelated two events look. Only the product rule decides it. $A$ and $C$ look unrelated but are dependent.'},

{t:'h3', text:'Independence and complements'},
{t:'p', text:'If $A$ and $B$ are independent, so are their complements. The proof splits $A$ along $B$.'},
{t:'eqbox', cap:'Derivation', tex:'\\begin{aligned}P(A\\cap B^{c})&=P(A)-P(A\\cap B)\\\\&=P(A)-P(A)\\,P(B)\\\\&=P(A)\\bigl(1-P(B)\\bigr)\\\\&=P(A)\\,P(B^{c})\\end{aligned}',
 after:'The first line is axiom 3 on the disjoint pieces $A\\cap B$ and $A\\cap B^{c}$ of $A$. The second line uses independence.'},
{t:'box', kind:'ok', hd:'Result', html:'If $A$ and $B$ are independent, so are $A$ and $B^{c}$, $A^{c}$ and $B$, and $A^{c}$ and $B^{c}$.'},
{t:'p', text:'"At least one occurs" is the complement of "neither occurs". With independent complements, the probability of "neither" is a product.'},
{t:'eqbox', cap:'At least one', tex:'P(A\\cup B)=1-P(A^{c}\\cap B^{c})=1-P(A^{c})\\,P(B^{c})',
 after:'The first step is De Morgan\u2019s law with the complement rule.'},
{t:'fig', svg:()=>narrow(square({p:[0.3,0.7], q:[0.4,0.4], hi:{'00':'h','01':'in','10':'mid','11':'out'},
   colTex:['A','A^{c}'], cols:['in','ink'], rowTex:[['B',0.2,'mid'],['B^{c}',0.7,'out']], top:'P(A)=0.3,\\ P(B)=0.4'}),50),
 cap:'Each of the four cells has the product of its column width and its row height. The green cell is "neither", with area $0.7\\times0.6=0.42$.', short:'Independent complements in the unit square.'},
{t:'p', text:'For example, two links fail independently with probabilities $0.3$ and $0.4$. Neither fails with probability $0.7\\times0.6=0.42$. So at least one fails with probability $1-0.42=0.58$.'},
{t:'box', kind:'err', hd:'Common error', html:'Give $0.3\\times0.4=0.12$. That is the probability that both links fail, not that at least one fails.'},

{t:'h3', text:'Independence of several events'},
{t:'box', kind:'def', hd:'Mutual independence', html:'$A_1,\\dots,A_n$ are <b>mutually independent</b> when the product rule holds for every subcollection: every pair, every triple, and so on.'},
{t:'p', text:'For three events $A$, $B$ and $C$, that is four equations.'},
{t:'eqbox', cap:'Three events', tex:'\\begin{aligned}P(A\\cap B)&=P(A)\\,P(B)\\\\P(A\\cap C)&=P(A)\\,P(C)\\\\P(B\\cap C)&=P(B)\\,P(C)\\\\P(A\\cap B\\cap C)&=P(A)\\,P(B)\\,P(C)\\end{aligned}'},
{t:'p', text:'The first three equations do not imply the fourth. Two fair coins show it. Let $A$ be "first is heads", $B$ "second is heads" and $C$ "both faces agree".'},
{t:'fig', svg:()=>narrow(figMutual(),60), cap:'Two fair coins. $A$: first is heads. $B$: second is heads. $C$: both faces agree. Each event holds two outcomes, and any two of them share only HH.', short:'Three events on two coins.'},
{t:'eqbox', cap:'Pairwise, not mutual', tex:'\\begin{aligned}P(A\\cap B)&=P(\\{\\text{HH}\\})=\\tfrac14=\\tfrac12\\cdot\\tfrac12\\\\P(A\\cap B\\cap C)&=P(\\{\\text{HH}\\})=\\tfrac14\\ne\\tfrac18\\end{aligned}',
 after:'The pairs $A,C$ and $B,C$ also meet only in HH. So the three events are pairwise independent but not mutually independent.'},
{t:'p', text:'For example, suppose $A$ and $B$ have occurred. Then the outcome is HH and the faces agree, so $P(C\\mid A\\cap B)=1$. Each pair is independent, but $A$ and $B$ together decide $C$.'},

{t:'h3', text:'Independence around us'},
{t:'box', kind:'def', hd:'Products', html:'Independence turns "all of them" into a product of probabilities, and "at least one" into one minus a product.'},
...gallery(GAL_INDEP),
{t:'box', kind:'warn', hd:'An assumption to check', html:'Links that share a power supply do not fail independently. A product rule is only as good as the independence behind it.'},

/* ---------------------------------------------------------------- 1.6 */
{t:'h2', num:'1.6', text:'Summary'},

{t:'h3', text:'From a model to a decision'},
{t:'p', text:'A problem in this chapter uses its tools in a fixed order. The figure lists them, and the method below states the order.'},
{t:'fig', svg:()=>narrow(figChain(),52), cap:'The steps of the chapter, in the order a problem uses them. Each box names the tool and the section where it is built.', short:'From a model to a decision.'},
{t:'ol', items:[
 'Write $S$ and the events.',
 'Give the probabilities the problem states, often conditional ones.',
 'Use total probability for an unconditional answer.',
 'Use Bayes\u2019 rule to turn a condition around.'
]},
{t:'box', kind:'warn', hd:'Check', html:'Every answer lies in $[0,1]$. Complements add to $1$. Posteriors over a partition add to $1$.'},
{t:'p', text:'For example, let $P(B)=0.25$, $P(A\\mid B)=0.4$ and $P(A\\mid B^{c})=0.2$. Total probability gives $P(A)$, and Bayes\u2019 rule gives $P(B\\mid A)$.'},
{t:'eqbox', cap:'Total probability, then Bayes\u2019 rule', tex:'\\begin{aligned}P(A)&=0.4(0.25)+0.2(0.75)=0.1+0.15=0.25\\\\P(B\\mid A)&=\\frac{0.4(0.25)}{0.25}=\\frac{0.1}{0.25}=0.4\\end{aligned}'},

{t:'h3', text:'Quick check'},
{t:'p', text:'Each question needs no calculation on paper. The answer and its reason follow the question.'},
{t:'q', n:'1', text:'Sample space. A die is rolled twice and the ordered pair is recorded. How many outcomes does $S$ have?', ans:'$36$. Six first faces, each with six second faces.'},
{t:'q', n:'2', text:'Complement. $P(A)=0.35$. What is $P(A^{c})$?', ans:'$1-0.35=0.65$.'},
{t:'q', n:'3', text:'Union. $P(A)=0.6$ and $P(B)=0.5$. What is the least possible value of $P(A\\cap B)$?', ans:'$0.1$. Since $P(A\\cup B)\\le1$, $P(A\\cap B)=P(A)+P(B)-P(A\\cup B)\\ge0.1$.'},
{t:'q', n:'4', text:'Conditioning. If $B\\subset A$ and $P(B)>0$, what is $P(A\\mid B)$?', ans:'$1$. Since $A\\cap B=B$, the ratio is $P(B)/P(B)=1$.'},
{t:'q', n:'5', text:'Bayes. The same test is used for a rarer condition. Does $P(H\\mid +)$ grow, shrink or stay the same?', ans:'It shrinks. The true positives fall with the prior, while the false positives barely change.'},
{t:'q', n:'6', text:'Independence. Are disjoint events with $P(A)=P(B)=0.5$ independent?', ans:'No. $P(A\\cap B)=0\\ne P(A)P(B)=0.25$.'},

{t:'h3', text:'Summary of results'},
{t:'table', cap:'Summary of Chapter 1: experiments, models and probabilities.', short:'Summary of Chapter 1.', head:['Question','Result','Anchor'], rows:[
 ['What is a sample space?','The set $S$ of all outcomes of an experiment. Outcomes exclude each other, and one always occurs.','YG 1.1'],
 ['What is an event?','A subset of $S$. It occurs when the outcome lies in it.','YG 1.1'],
 ['What does De Morgan\u2019s law say?','$(A\\cup B)^{c}=A^{c}\\cap B^{c}$ and $(A\\cap B)^{c}=A^{c}\\cup B^{c}$.','YG 1.1'],
 ['What are the three axioms?','$P(A)\\ge0$, $P(S)=1$, and additivity over mutually exclusive events.','YG 1.2'],
 ['What is $P(A\\cup B)$?','$P(A)+P(B)-P(A\\cap B)$. The sum alone counts the overlap twice.','YG 1.2'],
 ['When is $P(A)=|A|/|S|$?','Only in a finite $S$ whose outcomes are equally likely. It is a model assumption.','YG 1.2'],
 ['What is $P(A\\mid B)$?','$P(A\\cap B)/P(B)$ for $P(B)>0$: the share of $B$ that $A$ fills.','YG 1.3'],
 ['What is the law of total probability?','$P(A)=\\sum_iP(A\\mid B_i)P(B_i)$ over a partition $B_1,\\dots,B_m$ with every $P(B_i)>0$.','YG 1.4'],
 ['What is Bayes\u2019 rule?','$P(B_i\\mid A)=P(A\\mid B_i)P(B_i)/P(A)$ for $P(A)>0$: from the prior $P(B_i)$ to the posterior.','YG 1.4'],
 ['When are $A$ and $B$ independent?','When $P(A\\cap B)=P(A)P(B)$. Disjoint events with positive probabilities never are.','YG 1.5']
]},
{t:'box', kind:'ok', hd:'Method', html:'Write $S$ and the events before any number. Check every answer against $[0,1]$ and the complement rule. Chapter 2 builds sequential experiments on the multiplication rule and the tree.'},

{t:'h3', text:'Projects to try'},
{t:'p', text:'Three optional projects use the chapter on simulated experiments. Each gives an aim, what it practises, a few steps and what to look for.'},
project('Watch a frequency settle',
  'Simulate an event many times and see how its relative frequency approaches its probability.',
  ['The relative frequency $n_A/n$.','Why the share wanders less as $n$ grows.','How a seeded generator makes a run repeatable.'],
  ['Simulate $10\\,000$ rolls of a fair die with a fixed seed.',
   'Plot the running share of sixes against $n$, with a line at $1/6$.',
   'Repeat with five different seeds on the same axes.',
   'Measure how far each run is from $1/6$ at $n=100$, $1000$ and $10\\,000$.'],
  'Early on the runs disagree widely. Later they bunch around $1/6$, and the spread shrinks roughly ten-fold for every hundred-fold increase in $n$.'),
project('A screening programme',
  'Simulate a population, a rare condition and an imperfect test. Compare the share of true positives with Bayes\u2019 rule.',
  ['The law of total probability.','Bayes\u2019 rule and the base rate.','The effect of a second test, conditionally independent given the condition.'],
  ['Create $10^{6}$ people, each with the condition with probability $0.001$.',
   'Test each person: positive with probability $0.98$ if ill and $0.02$ if not.',
   'Among the positives, find the share who are ill, and compare it with $0.04676$.',
   'Retest the positives, drawing each second result independently given the person\u2019s condition, and repeat the count.'],
  'About one positive in twenty is ill after one test. After two positives the share rises to about seven in ten.'),
project('Three doors',
  'A prize is behind one of three doors. You pick one, and the host opens another, empty door. Settle by simulation whether to switch.',
  ['Conditioning on what the host does.','How a simulation checks a conditional probability.','Why "two doors left, so one half" fails.'],
  ['Simulate $10\\,000$ games: place the prize at random and pick door $1$.',
   'The host opens an empty door you did not pick, at random if two are empty.',
   'Record whether staying or switching wins.',
   'Then work out $P(\\text{switch wins})$ by hand with total probability.'],
  'Switching wins about two games in three. The host\u2019s choice depends on where the prize is, so the two closed doors are not equally likely.')

];
})();
