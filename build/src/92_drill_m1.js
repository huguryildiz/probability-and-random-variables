/* ==========================================================================
   Practice questions — Module 1.

   Thirty questions in the form of midterm and final examination questions
   on experiments, events, the probability axioms, conditional probability,
   total probability with Bayes' rule, and independence. Each one is a
   statement and three or four lettered parts with point weights that sum to
   25, and each worked solution ends in a figure that shows the answer. The
   worked solution is hidden until the reader asks for it.

   Six questions a section, in the order of the module. No question needs a
   counting formula: every sample space is small enough to list. Every number
   a solution states is re-derived by an independent route in
   verify/drills_m1.py.

   Colour roles: event A takes C.in, event B C.mid, an intersection or the
   conditioning event C.h, a result or a posterior C.out, an error C.err.
   ========================================================================== */
(function(){
const P = PLOT, C = P.COL;

/* ---- figure helpers ---------------------------------------------------
   Every figure below is a function called when its solution is drawn, so
   it takes the palette in force. A legend is a card inside the plot it keys
   (DESIGN.md, Figures), in a corner the drawing leaves free. */
/* The printed editions load this file without the app, so RENDER is absent
   there and the notes renderer's renderInline() typesets the legend instead. */
const mdL = l => (typeof RENDER !== 'undefined' ? RENDER.md : window.renderInline)(l);
const legend = (items, at) => `<div class="legend in-plot lg-at-${at||'tr'}">${items.map(([c,l,d])=>
  `<i class="lg-${c}${d==='dot'?' lg-dot':d?' lg-dash':''}">${mdL(l)}</i>`).join('')}</div>`;
const panel = (svg, lg) => `<div style="position:relative">${svg}${lg||''}</div>`;
const NS = 'http://www.w3.org/2000/svg';
const svgOpen = (W, H) => `<svg viewBox="0 0 ${W} ${H}" xmlns="${NS}" role="img" font-family="Inter,-apple-system,sans-serif">`;
/* one typeset label; `at` is {xMid|xLeft|xRight, baseline} */
/* fractions in a figure are set at display size, so they stay readable */
const lab = (src, at, W, size, color) => P.texName(String(src).replace(/\\tfrac/g, '\\dfrac'),
  Object.assign({ size:size||16, color:color||C.ink, figW:W }, at));
/* a fill is a wash with no stroke, so the collision sweep reads it as a plate */
const wash = key => `fill="${C.dec[key]}" stroke="none"`;
/* one wash alone is too faint to tell apart on a cell, so a region takes two */
const wash2 = (el) => el + el;
/* clip paths need ids unique in the page; a figure drawn twice takes new ones */
let UID = 0;
/* a rough width of a typeset label, to keep it inside its region */
const estW = (s, size) => {
  const t = String(s).replace(/\\(text|mathrm)\{([^}]*)\}/g, '$2').replace(/\\[a-zA-Z]+/g, 'x').replace(/[{}^_\s]/g, '');
  return t.length * 8.6 * (size||16) / 16 + 6;
};

/* A Venn diagram of two or three events inside the box S.
   o.labels  {atom: TeX}  text written inside an atom
   o.fill    {atom: key}  a wash of colour key on an atom
   An atom is a string with one digit per event, 1 inside and 0 outside:
   '10' is A only, '11' the intersection, '00' the outside. Each label is
   placed at the point of its atom farthest from every outline, so it never
   touches a circle. */
function figVenn(o){
  const n = o.n || 2, W = o.w || 900, H = o.h || (n === 3 ? 360 : 300);
  const r = o.r || (n === 3 ? 95 : 110);
  const cs = n === 3 ? [[W/2-60, 140], [W/2+60, 140], [W/2, 240]]
           : o.disjoint ? [[W/2-r-40, H/2], [W/2+r+40, H/2]]
           : [[W/2-(o.d||75), H/2], [W/2+(o.d||75), H/2]];
  const box = { x:16, y:16, w:W-32, h:H-32 };
  const col = [C.in, C.mid, C.h];
  const names = o.names || ['A','B','C'];
  const ang = n === 3 ? [150, 30, -20] : [140, 40];
  const id = 'vn' + (++UID);
  const defs = [], g = [], t = [];
  /* inside and outside of each circle, as clip paths */
  cs.forEach(([x,y],i)=>{
    const ring = `M${x-r},${y}a${r},${r} 0 1,0 ${2*r},0a${r},${r} 0 1,0 ${-2*r},0Z`;
    defs.push(`<clipPath id="${id}i${i}"><path d="${ring}"/></clipPath>`);
    defs.push(`<clipPath id="${id}o${i}"><path clip-rule="evenodd" d="M0,0H${W}V${H}H0Z${ring}"/></clipPath>`);
  });
  /* a shaded atom: the box clipped inside or outside each circle in turn */
  Object.entries(o.fill||{}).forEach(([atom,key])=>{
    let el = wash2(`<rect x="${box.x}" y="${box.y}" width="${box.w}" height="${box.h}" ${wash(key)}/>`);
    atom.split('').forEach((b,i)=>{ el = `<g clip-path="url(#${id}${b==='1'?'i':'o'}${i})">${el}</g>`; });
    g.push(el);
  });
  g.push(`<rect x="${box.x}" y="${box.y}" width="${box.w}" height="${box.h}" fill="none" stroke="${C.ruleStrong}" stroke-width="1.6"/>`);
  cs.forEach(([x,y],i)=>g.push(`<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${col[i]}" stroke-width="2.4"/>`));
  /* names outside their circles, and S in the corner */
  const keep = [];
  cs.forEach(([x,y],i)=>{
    const R = r + 26, a = ang[i]*Math.PI/180, px = x + R*Math.cos(a), py = y - R*Math.sin(a);
    t.push(lab(names[i], { xMid:px, baseline:py+7 }, W, 19, col[i]));
    keep.push([px-22, py-18, px+22, py+12]);
  });
  t.push(lab(o.S||'S', { xLeft:box.x+12, baseline:box.y+28 }, W, 18, C.muted));
  keep.push([box.x, box.y, box.x+44, box.y+40]);
  keep.push([W-(o.legendW||230), 0, W, o.legendH||96]);          // the legend card
  /* the label of each atom at the point farthest from every outline */
  const key = (x,y) => cs.map(([cx,cy])=>((x-cx)**2+(y-cy)**2 < r*r) ? '1' : '0').join('');
  const dist = (x,y) => Math.min(x-box.x, box.x+box.w-x, y-box.y, box.y+box.h-y,
    ...cs.map(([cx,cy])=>Math.abs(Math.hypot(x-cx,y-cy)-r)));
  Object.entries(o.labels||{}).forEach(([atom,txt])=>{
    const size = o.fs || 17, hw = estW(txt, size)/2, hh = 12;
    let best = null;
    for(let x=box.x+hw+6; x<box.x+box.w-hw-6; x+=4) for(let y=box.y+hh+6; y<box.y+box.h-hh-6; y+=4){
      const pts = [[x,y],[x-hw,y-hh],[x+hw,y-hh],[x-hw,y+hh],[x+hw,y+hh],[x,y-hh],[x,y+hh],[x-hw,y],[x+hw,y]];
      if(pts.some(([a,b])=>key(a,b)!==atom)) continue;
      if(keep.some(([a,b,c,d])=>x+hw>a && x-hw<c && y+hh>b && y-hh<d)) continue;
      const s = Math.min(...pts.map(([a,b])=>dist(a,b)));
      if(!best || s > best.s) best = { x, y, s };
    }
    if(best) t.push(lab(txt, { xMid:best.x, baseline:best.y+7 }, W, size, C.ink));
  });
  return panel(svgOpen(W,H) + `<defs>${defs.join('')}</defs>` + g.join('') + t.join('') + '</svg>',
    o.legend ? legend(o.legend) : '');
}

/* A grid of outcomes: two dice, a deck, a table of probabilities.
   o.rows, o.cols  TeX labels of the rows and columns
   o.fill(i,j)     colour key of a wash on the cell, or null
   o.text(i,j)     TeX written in the cell, or null
   o.ring(i,j)     colour key of a ring round the cell centre, or null
   o.dot(i,j)      colour key of a dot at the cell centre, or null
   o.mark(i)       colour key of a dot after the end of row i, or null
   The grid is centred, so the legend card sits in the free top-right corner. */
function figCells(o){
  const R = o.rows.length, K = o.cols.length, s = o.s || 40, sw = o.sw || s;
  const L = o.left || 90, top = o.top || (o.xname ? 72 : 46), mw = o.mark ? 90 : 0;
  const gw = L + K*sw + mw, W = o.w || 900, H = o.h || (top + R*s + 18);
  const X0 = o.x0 != null ? o.x0 : Math.max(0, (W - gw)/2 - (o.shift||0)), gx = X0 + L;
  const g = [], t = [];
  for(let i=0;i<R;i++) for(let j=0;j<K;j++){
    const x = gx + j*sw, y = top + i*s, k = o.fill && o.fill(i,j);
    if(k) g.push(wash2(`<rect x="${x}" y="${y}" width="${sw}" height="${s}" ${wash(k)}/>`));
    g.push(`<rect x="${x}" y="${y}" width="${sw}" height="${s}" fill="none" stroke="${C.ruleStrong}" stroke-width="1"/>`);
    const cx = x + sw/2, cy = y + s/2;
    const rg = o.ring && o.ring(i,j);
    if(rg) g.push(`<circle cx="${cx}" cy="${cy}" r="${Math.min(s,sw)*0.36}" fill="none" stroke="${C[rg]}" stroke-width="2.2"/>`);
    const dt = o.dot && o.dot(i,j);
    if(dt) g.push(`<circle cx="${cx}" cy="${cy}" r="${Math.min(s,sw)*0.13}" fill="${C[dt]}" stroke="none"/>`);
    const tx = o.text && o.text(i,j);
    /* a fraction stands taller than a letter, so its foot sits lower to stay centred */
    if(tx != null) t.push(lab(tx, { xMid:cx, baseline:cy + (/frac/.test(tx) ? 21 : 6) }, W, o.fs||16, C.ink));
  }
  o.cols.forEach((c,j)=>t.push(lab(c, { xMid:gx + j*sw + sw/2, baseline:top-12 }, W, 16, C.ink)));
  o.rows.forEach((c,i)=>t.push(lab(c, { xRight:gx-12, baseline:top + i*s + s/2 + 6 }, W, 16, C.ink)));
  if(o.xname) t.push(lab(o.xname, { xMid:gx + K*sw/2, baseline:top-40 }, W, 16, C.muted));
  if(o.yname) t.push(lab(o.yname, { xRight:gx-12, baseline:top-12 }, W, 16, C.muted));
  if(o.mark){
    if(o.markName) t.push(lab(o.markName, { xMid:gx + K*sw + mw/2, baseline:top-12 }, W, 16, C.out));
    for(let i=0;i<R;i++){ const m = o.mark(i);
      if(m) g.push(`<circle cx="${gx + K*sw + mw/2}" cy="${top + i*s + s/2}" r="6" fill="${C[m]}" stroke="none"/>`); }
  }
  return panel(svgOpen(W,H) + g.join('') + t.join('') + '</svg>', o.legend ? legend(o.legend, o.at) : '');
}

/* A probability tree of two stages, each branch labelled with its
   probability and each leaf with its path product.
   o.b = [{ e, p, k:[{ e, p, n, v, c }] }]: e names the branch event, p is
   its probability, n names the leaf, v is the product, c colours a leaf
   the question asks for (out for a result, err for an error). */
function figTree(o){
  const leaves = o.b.reduce((m,b)=>m + b.k.length, 0), dy = o.dy || 62, top = 58;
  const W = 900, H = top*2 + (leaves-1)*dy;
  const x0 = 30, x1 = 280, x2 = 560, nw = o.nw || 118;
  const g = [], t = [];
  const branch = (xa, ya, xb, yb, col, p) => {
    g.push(`<path d="M${xa},${ya} L${xa+30},${yb} H${xb}" fill="none" stroke="${col}" stroke-width="2.2"/>`);
    t.push(lab(p, { xMid:(xa+30+xb)/2, baseline:yb-9 }, W, 16, col));
  };
  let row = 0;
  /* the second stage starts after the widest first-stage name */
  const xs = x1 + 30 + 1.4*Math.max(...o.b.map(b=>estW(b.e, 17)));
  const yRoot = top + (leaves-1)*dy/2;
  g.push(`<circle cx="${x0}" cy="${yRoot}" r="5" fill="${C.ink}" stroke="none"/>`);
  o.b.forEach(b=>{
    const ys = b.k.map((_,j)=>top + (row + j)*dy), y1 = ys.reduce((a,v)=>a+v,0)/ys.length;
    row += b.k.length;
    branch(x0, yRoot, x1, y1, C.h, b.p);
    t.push(lab(b.e, { xLeft:x1+8, baseline:y1+7 }, W, 17, C.h));
    b.k.forEach((k,j)=>{
      const col = k.c ? C[k.c] : C.in;
      branch(xs, y1, x2, ys[j], col, k.p);
      t.push(lab(k.e, { xLeft:x2+8, baseline:ys[j]+7 }, W, 17, col));
      t.push(lab((k.n ? k.n + '=' : '') + (o.prod ? b.p + '\\cdot ' + k.p + '=' : '') + k.v,
        { xLeft:x2+8+nw, baseline:ys[j]+7 }, W, 16, k.c ? C[k.c] : C.muted));
    });
  });
  return svgOpen(W,H) + g.join('') + t.join('') + '</svg>';
}

/* Two probabilities a category, side by side: the prior and the
   posterior of each event of a partition. */
function figBars(o){
  const n = o.cats.length, ymax = o.ymax || 1;
  const a = P.Axes({ w:900, h:320, xr:[0, n+0.7], yr:[0, ymax], xlabel:o.xname, ylabel:'\\text{probability}',
    pad:{l:58,r:26,t:26,b:56}, xticksOverride:[], yticksOverride:o.yticks||null, ytarget:5 });
  o.cats.forEach((c,i)=>{
    const x = i + 0.8;
    a.rect(x-0.31, 0, x-0.03, o.a[i], { fill:C.dec.mid, stroke:C.mid, width:2 });
    a.rect(x+0.03, 0, x+0.31, o.b[i], { fill:C.dec.out, stroke:C.out, width:2 });
    a.note(x-0.17, o.a[i], o.la[i], { tex:true, anchor:'middle', dy:-10, color:C.mid, fs:15 });
    a.note(x+0.17, o.b[i], o.lb[i], { tex:true, anchor:'middle', dy:-10, color:C.out, fs:15 });
    a.note(x, 0, c, { tex:true, anchor:'middle', dy:26, color:C.ink, fs:16 });
  });
  return panel(a.svg(), legend([['mid', o.na], ['out', o.nb]]));
}

/* The unit square cut into rectangles whose areas are probabilities.
   o.cells = [[x0, y0, x1, y1, key, line1, line2]] in unit coordinates. */
function figSquare(o){
  const a = P.Axes({ w:900, h:o.h||320, xr:[0, 1.62], yr:[0, 1], xlabel:o.xname, ylabel:o.yname,
    pad:{l:58,r:26,t:26,b:44}, grid:false, xticksOverride:o.xt||[1], yticksOverride:o.yt||[1],
    xtickfmt:v=>P.fmt(v,3), ytickfmt:v=>P.fmt(v,3) });
  o.cells.forEach(([x0,y0,x1,y1,key,l1,l2])=>{
    if(key){ a.rect(x0, y0, x1, y1, { fill:C.dec[key] }); a.rect(x0, y0, x1, y1, { fill:C.dec[key] }); }
    a.rect(x0, y0, x1, y1, { fill:'none', stroke:C.ruleStrong, width:1.4 });
    const xc = (x0+x1)/2, yc = (y0+y1)/2;
    if(l2){
      a.note(xc, yc, l1, { tex:true, anchor:'middle', dy:-6, color:C.ink, fs:16 });
      a.note(xc, yc, l2, { tex:true, anchor:'middle', dy:16, color:key==='out' ? C.out : C.ink, fs:16 });
    } else a.note(xc, yc, l1, { tex:true, anchor:'middle', dy:5, color:key==='out' ? C.out : C.ink, fs:15 });
  });
  return panel(a.svg(), o.legend ? legend(o.legend) : '');
}

/* ======================================================================
   The taxonomy: the five question types of this module, one a section.
   ====================================================================== */
CONTENT.DRILLTYPES.M1 = [
  { k:'setops', name:'Sample spaces, events and set operations',
    asks:'An experiment is described in words. Write its sample space, list the outcomes of given events, and combine them with union, intersection and complement. Decide whether a collection of events is mutually exclusive, collectively exhaustive, or a partition.',
    method:['List the outcomes systematically: one position of the observation at a time, in a fixed order, so that none is missed or written twice.',
            'An event is the set of outcomes that satisfy its description. Read “or” as a union, “and” as an intersection, and “not” as a complement.',
            'Mutually exclusive means every pairwise intersection is empty. Collectively exhaustive means the union is $S$. A partition needs both.'],
    go:'m1-setops' },

  { k:'union', name:'Axioms, equally likely outcomes and the union rule',
    asks:'Probabilities of some events are given, or the outcomes are equally likely. Find the probability of a union, a complement or a difference, or decide whether a general statement holds.',
    method:['With equally likely outcomes, $P(A)$ is the number of outcomes in $A$ divided by the number in $S$.',
            'For a union use $P(A\\cup B)=P(A)+P(B)-P(A\\cap B)$. The last term is zero only when the events are mutually exclusive.',
            'Use $P(A^{c})=1-P(A)$ when the complement is shorter to count. A Venn diagram with the probability of each region keeps the bookkeeping straight.'],
    go:'m1-union' },

  { k:'cond', name:'Conditional probability and the multiplication rule',
    asks:'An event is known to have occurred. Find the probability of another event given it, or the probability that two events occur in sequence.',
    method:['$P(A\\mid B)=P(A\\cap B)/P(B)$, defined when $P(B)>0$. With equally likely outcomes, count the outcomes of $A$ inside $B$ and divide by the outcomes of $B$.',
            'The multiplication rule $P(A\\cap B)=P(A\\mid B)P(B)$ chains the stages of a sequential experiment. Multiply along a path of the tree.',
            'Keep the order: $P(A\\mid B)$ and $P(B\\mid A)$ have the same numerator but different denominators.'],
    go:'m1-cond' },

  { k:'bayes', name:'Total probability and Bayes’ rule',
    asks:'An experiment has a hidden first stage, a partition such as a source, a weather state or a transmitted bit. The conditional probabilities of an observation are given. Find the probability of the observation and the posterior of each first-stage event.',
    method:['Name the partition $B_1,\\dots,B_m$ and the observed event $A$. Write the prior $P(B_i)$ and the conditional $P(A\\mid B_i)$ of each branch.',
            'Total probability: $P(A)=\\sum_i P(A\\mid B_i)P(B_i)$, the sum of the path products of a tree.',
            'Bayes’ rule: $P(B_i\\mid A)=P(A\\mid B_i)P(B_i)/P(A)$. One path product over the total.'],
    go:'m1-bayes' },

  { k:'indep', name:'Independence',
    asks:'Probabilities of two or three events are given or can be counted. Decide whether the events are independent, use independence to find other probabilities, or find the error in an argument about independence.',
    method:['Test the definition: $A$ and $B$ are independent when $P(A\\cap B)=P(A)P(B)$. Never decide from the story alone.',
            'If $A$ and $B$ are independent, so are $A$ and $B^{c}$, $A^{c}$ and $B$, and $A^{c}$ and $B^{c}$.',
            'Three events are mutually independent only if every pair and the triple satisfy the product rule. Pairwise independence is not enough.'],
    go:'m1-indep' }
];

/* ======================================================================
   The questions.
   ====================================================================== */
CONTENT.DRILL = CONTENT.DRILL.concat([

/* ---- 1.1 Experiments, outcomes, events and set operations ----------- */

{ id:'D1-01', module:'M1', type:'setops', src:'YG P1.1.2',
  stem:'A survey drone flies at one of three altitudes: low ($l$), medium ($m$) or high ($h$). At each stop it records either a photo ($p$) or a video ($v$). One observation is a two-letter word, for example $mv$ for a video taken at medium altitude. The experiment is to observe one stop.',
  parts:['Write the sample space $S$. How many outcomes does it have?',
         'Let $A_1$ be the event “low altitude”, $A_2$ the event “video”, and $A_3$ the event “high altitude or photo”. List the outcomes in $A_1$, $A_2$ and $A_3$.',
         'Are $A_1$, $A_2$, $A_3$ mutually exclusive? Are they collectively exhaustive?',
         'List the outcomes in $A_1\\cap A_3$ and in $A_2^{c}\\cap A_3^{c}$.'],
  sol:'<b>Given.</b> Three altitudes $l,m,h$ and two media $p,v$. One observation is an altitude letter followed by a medium letter. The events $A_1$, $A_2$, $A_3$ are described in words.<br>'
     +'<b>Find.</b> $S$ and its size, the three events, whether they are mutually exclusive or collectively exhaustive, and two combined events.<br>'
     +'<b>Method.</b> The sample space pairs every altitude with every medium. An event is the set of outcomes that fit its description, so each event comes from one pass through the list of $S$.<br>'
     +'<b>Solution — (a).</b> Pair each altitude with each medium, one altitude at a time:'
     +'$$S=\\{lp,\\;lv,\\;mp,\\;mv,\\;hp,\\;hv\\}$$'
     +'Three altitudes times two media gives $6$ outcomes.<br>'
     +'<b>Solution — (b).</b> $A_1$ keeps the words that start with $l$. $A_2$ keeps the words that end in $v$. $A_3$ keeps every word that starts with $h$ or ends in $p$.'
     +'$$\\begin{aligned}A_1&=\\{lp,\\;lv\\}\\\\A_2&=\\{lv,\\;mv,\\;hv\\}\\\\A_3&=\\{lp,\\;mp,\\;hp,\\;hv\\}\\end{aligned}$$<br>'
     +'<b>Solution — (c).</b> Mutually exclusive means that no two events share an outcome. The outcome $lv$ is in $A_1$ and in $A_2$, so the events are not mutually exclusive.'
     +' Collectively exhaustive means that the union is $S$. Collect the outcomes of the three lists:'
     +'$$A_1\\cup A_2\\cup A_3=\\{lp,\\;lv,\\;mv,\\;hv,\\;mp,\\;hp\\}=S$$'
     +'All six outcomes appear, so the events are collectively exhaustive.<br>'
     +'<b>Solution — (d).</b> An outcome of $A_1\\cap A_3$ is in both lists:'
     +'$$A_1\\cap A_3=\\{lp\\}$$'
     +'$A_2^{c}$ holds the photos, $\\{lp,mp,hp\\}$. $A_3^{c}$ holds the outcomes with neither $h$ nor $p$, which is $\\{lv,mv\\}$. These two sets share no outcome:'
     +'$$A_2^{c}\\cap A_3^{c}=\\varnothing$$<br>'
     +'<b>Check.</b> De Morgan’s law gives $A_2^{c}\\cap A_3^{c}=(A_2\\cup A_3)^{c}$. The union $A_2\\cup A_3$ lists $lv,mv,hv,lp,mp,hp$, which is all of $S$. Its complement is empty, as found in (d).',
  err:'Reading “high altitude or photo” as high altitude and photo, which gives $A_3=\\{hp\\}$. The word “or” is a union, so $A_3$ has four outcomes.',
  figSol:()=>figVenn({ n:3, names:['A_1','A_2','A_3'],
    labels:{ '010':'mv', '001':'mp,\\;hp', '110':'lv', '101':'lp', '011':'hv' },
    fill:{ '101':'out' }, legend:[['out','$A_1\\cap A_3$']] }) },

{ id:'D1-02', module:'M1', type:'setops', src:'YG P1.1.3',
  stem:'A test rig checks three valves, $X$, $Y$ and $Z$, in that order. Each valve either opens ($o$) or sticks ($s$). One observation is a three-letter word. For example, $oos$ means that $X$ and $Y$ open and $Z$ sticks.',
  parts:['List the outcomes of the sample space $S$.',
         'Let $Y_S$ be the event “valve $Y$ sticks” and $Z_O$ the event “valve $Z$ opens”. List both events. Are they mutually exclusive? Are they collectively exhaustive?',
         'Let $C$ be the event “exactly one valve opens” and $D$ the event “at most one valve sticks”. List both events. Are they mutually exclusive? Are they collectively exhaustive?',
         'List the outcomes in $Y_S\\cap D$ and in $(Z_O\\cup C)^{c}$.'],
  sol:'<b>Given.</b> Three valves tested in the order $X,Y,Z$, each with the result $o$ or $s$. The events $Y_S$, $Z_O$, $C$ and $D$ are described in words.<br>'
     +'<b>Find.</b> $S$, the four events, the two tests on each pair, and two combined events.<br>'
     +'<b>Method.</b> List $S$ by fixing the first letter, then the second, then the third. Two events are mutually exclusive when their intersection is empty. They are collectively exhaustive when their union is $S$.<br>'
     +'<b>Solution — (a).</b> Each letter has two values, so there are $2\\times2\\times2=8$ words:'
     +'$$S=\\{ooo,\\;oos,\\;oso,\\;oss,\\;soo,\\;sos,\\;sso,\\;sss\\}$$<br>'
     +'<b>Solution — (b).</b> $Y_S$ keeps the words whose second letter is $s$. $Z_O$ keeps the words whose third letter is $o$.'
     +'$$\\begin{aligned}Y_S&=\\{oso,\\;oss,\\;sso,\\;sss\\}\\\\Z_O&=\\{ooo,\\;oso,\\;soo,\\;sso\\}\\end{aligned}$$'
     +'They share $oso$ and $sso$, so they are not mutually exclusive. Their union has $6$ outcomes and misses $oos$ and $sos$, so they are not collectively exhaustive.<br>'
     +'<b>Solution — (c).</b> $C$ keeps the words with one $o$. $D$ keeps the words with no more than one $s$.'
     +'$$\\begin{aligned}C&=\\{oss,\\;sos,\\;sso\\}\\\\D&=\\{ooo,\\;oos,\\;oso,\\;soo\\}\\end{aligned}$$'
     +'Every word in $C$ has two letters $s$, and every word in $D$ has at most one. So $C\\cap D=\\varnothing$, and the events are mutually exclusive.'
     +' Their union has $3+4=7$ outcomes. The word $sss$ is in neither, so they are not collectively exhaustive.<br>'
     +'<b>Solution — (d).</b> The words of $Y_S$ that are also in $D$:'
     +'$$Y_S\\cap D=\\{oso\\}$$'
     +'The union $Z_O\\cup C$ is $\\{ooo,oso,soo,sso,oss,sos\\}$. Its complement holds the two words left over:'
     +'$$(Z_O\\cup C)^{c}=\\{oos,\\;sss\\}$$<br>'
     +'<b>Check.</b> Count the union by the union rule for counts. $Z_O\\cap C=\\{sso\\}$ has $1$ outcome, so $|Z_O\\cup C|=4+3-1=6$. The complement then has $8-6=2$ outcomes, as listed in (d).',
  err:'Calling $C$ and $D$ a partition because they share no outcome. A partition also needs the union to be $S$, and $sss$ is in neither event.',
  figSol:()=>{ const W = [['ooo','oos','oso','oss'],['soo','sos','sso','sss']];
    const inC = w => (w.match(/o/g)||[]).length === 1, inD = w => (w.match(/s/g)||[]).length <= 1;
    return figCells({ rows:['X\\;\\text{opens}','X\\;\\text{sticks}'], cols:['','','',''], s:62, sw:96, left:130,
      text:(i,j)=>W[i][j], fill:(i,j)=>inC(W[i][j]) ? 'in' : inD(W[i][j]) ? 'mid' : null, shift:120,
      legend:[['in','$C$ (exactly one valve opens)'],['mid','$D$ (at most one valve sticks)']] }); } },

{ id:'D1-03', module:'M1', type:'setops', src:'YG P1.1.1',
  stem:'Every sensor package in a catalogue has a battery. Each package carries exactly one of two sensors: temperature ($T$) or humidity ($H$). Every package with a humidity sensor also has a display ($D$). A temperature package may have a display or not. A GPS receiver ($G$) is offered only on packages with a display, with either sensor. The experiment is to pick one package from the catalogue.',
  parts:['Draw a Venn diagram that shows the relations between the events $T$, $H$, $D$ and $G$ in the sample space $S$.',
         'Are $T$ and $H$ mutually exclusive? Are they collectively exhaustive?',
         'Simplify $H\\cap D$, $H\\cup D$ and $H\\cap D^{c}$.',
         'Simplify $T\\cup D$ and $G\\cap D^{c}$.'],
  sol:'<b>Given.</b> Each package has exactly one of $T$ and $H$. Every $H$ package has a display, so $H\\subset D$. Only packages with a display offer GPS, so $G\\subset D$.<br>'
     +'<b>Find.</b> A diagram of the four events, the two tests on $T$ and $H$, and five simplified events.<br>'
     +'<b>Method.</b> Turn each sentence into a set relation first. “Every $H$ has $D$” means $H\\subset D$. Then each simplification follows from one relation.<br>'
     +'<b>Solution — (a).</b> “Exactly one of two sensors” means $T=H^{c}$. So the diagram draws $H$, and $T$ is everything outside it. $H$ sits inside $D$, and $G$ sits inside $D$ and may cross $H$. Part of $D$ lies outside $H$, because a temperature package may have a display.<br>'
     +'<b>Solution — (b).</b> No package has both sensors, so $T\\cap H=\\varnothing$ and the events are mutually exclusive. Every package has one of them, so $T\\cup H=S$ and they are collectively exhaustive. Together, $\\{T,H\\}$ is a partition of $S$.<br>'
     +'<b>Solution — (c).</b> Use $H\\subset D$. Intersecting with a larger set keeps the smaller one, and a union with a larger set gives the larger one:'
     +'$$\\begin{aligned}H\\cap D&=H\\\\H\\cup D&=D\\\\H\\cap D^{c}&=\\varnothing\\end{aligned}$$'
     +'The last line says that no humidity package lacks a display.<br>'
     +'<b>Solution — (d).</b> $T\\cup H=S$ and $H\\subset D$, so $T\\cup D$ contains $T\\cup H$:'
     +'$$T\\cup D\\supset T\\cup H=S,\\qquad T\\cup D=S$$'
     +'From $G\\subset D$, no GPS package lies outside $D$:'
     +'$$G\\cap D^{c}=\\varnothing$$<br>'
     +'<b>Check.</b> Take complements in $H\\subset D$. A package without a display is not a humidity package, so $D^{c}\\subset H^{c}=T$. Then $T\\cup D\\supset D^{c}\\cup D=S$, the same result as (d).',
  err:'Drawing $T$ and $H$ as two overlapping circles. “Exactly one of two sensors” forbids any overlap and leaves nothing outside both, so $T=H^{c}$.',
  figSol:()=>{ const W = 900, H = 320, g = [], t = [];
    /* the region outside D, shaded: S with a hole cut out where D is */
    g.push(wash2(`<path d="M16,16H884V304H16Z M330,46V286H860V46Z" fill-rule="evenodd" ${wash('out')}/>`));
    g.push(`<rect x="16" y="16" width="868" height="288" fill="none" stroke="${C.ruleStrong}" stroke-width="1.6"/>`);
    g.push(`<rect x="330" y="46" width="530" height="240" rx="10" fill="none" stroke="${C.h}" stroke-width="2.4"/>`);
    g.push(`<rect x="560" y="76" width="280" height="190" rx="8" fill="none" stroke="${C.mid}" stroke-width="2.4"/>`);
    g.push(`<rect x="430" y="150" width="270" height="100" rx="8" fill="none" stroke="${C.in}" stroke-width="2.4"/>`);
    t.push(lab('S', { xLeft:28, baseline:44 }, W, 18, C.muted));
    t.push(lab('D', { xLeft:344, baseline:78 }, W, 19, C.h));
    t.push(lab('H', { xRight:826, baseline:106 }, W, 19, C.mid));
    t.push(lab('G', { xLeft:444, baseline:182 }, W, 19, C.in));
    t.push(lab('T=H^{c}\\;\\text{(outside }H)', { xLeft:40, baseline:120 }, W, 17, C.ink));
    t.push(lab('D^{c}\\subset T', { xLeft:40, baseline:236 }, W, 17, C.out));
    return panel(svgOpen(W,H) + g.join('') + t.join('') + '</svg>'); } },

{ id:'D1-04', module:'M1', type:'setops', src:'LN p.3',
  stem:'A fair twelve-sided die, with faces $1$ to $12$, is rolled once. Let $A$ be the event “the roll is even” and $B$ the event “the roll is a multiple of $3$”. A student writes $(A\\cap B)^{c}=A^{c}\\cap B^{c}$.',
  parts:['List the outcomes in $A$, in $B$ and in $A\\cap B$.',
         'List the outcomes in $(A\\cap B)^{c}$.',
         'List the outcomes in $A^{c}\\cap B^{c}$. Show that the student’s identity is false, and name one outcome that breaks it.',
         'State the correct form of De Morgan’s law for $(A\\cap B)^{c}$ and verify it by listing. What does $A^{c}\\cap B^{c}$ equal instead?'],
  sol:'<b>Given.</b> $S=\\{1,2,\\dots,12\\}$, $A$ the even rolls, $B$ the multiples of $3$, and the student’s identity.<br>'
     +'<b>Find.</b> $A$, $B$, $A\\cap B$, $(A\\cap B)^{c}$, $A^{c}\\cap B^{c}$, the error, and the correct law.<br>'
     +'<b>Method.</b> List every set outcome by outcome and compare the lists. Two sets are equal only when they have the same outcomes, so one outcome in one list and not the other disproves an identity.<br>'
     +'<b>Solution — (a).</b> Read the faces once for each description:'
     +'$$\\begin{aligned}A&=\\{2,4,6,8,10,12\\}\\\\B&=\\{3,6,9,12\\}\\\\A\\cap B&=\\{6,12\\}\\end{aligned}$$<br>'
     +'<b>Solution — (b).</b> The complement keeps every face that is not in $A\\cap B$:'
     +'$$(A\\cap B)^{c}=\\{1,2,3,4,5,7,8,9,10,11\\}$$'
     +'It has $12-2=10$ outcomes.<br>'
     +'<b>Solution — (c).</b> $A^{c}$ is the odd faces and $B^{c}$ the faces that are not multiples of $3$. Their intersection keeps the odd faces that are not multiples of $3$:'
     +'$$A^{c}\\cap B^{c}=\\{1,5,7,11\\}$$'
     +'This has $4$ outcomes, not $10$, so the identity is false. The face $2$ is in $(A\\cap B)^{c}$ but not in $A^{c}\\cap B^{c}$, because $2$ is even.<br>'
     +'<b>Solution — (d).</b> The complement of an intersection is the union of the complements:'
     +'$$(A\\cap B)^{c}=A^{c}\\cup B^{c}$$'
     +'List both complements and join them:'
     +'$$\\begin{aligned}A^{c}&=\\{1,3,5,7,9,11\\}\\\\B^{c}&=\\{1,2,4,5,7,8,10,11\\}\\\\A^{c}\\cup B^{c}&=\\{1,2,3,4,5,7,8,9,10,11\\}\\end{aligned}$$'
     +'This is the list of (b). The student’s right side is the other law, $A^{c}\\cap B^{c}=(A\\cup B)^{c}$.<br>'
     +'<b>Check.</b> $A\\cup B=\\{2,3,4,6,8,9,10,12\\}$ has $8$ outcomes. Its complement has $12-8=4$ outcomes, $\\{1,5,7,11\\}$, which is the list of (c).',
  err:'Complementing each set but keeping the intersection sign. A complement turns $\\cap$ into $\\cup$, so $(A\\cap B)^{c}=A^{c}\\cup B^{c}$.',
  figSol:()=>figVenn({ labels:{ '10':'2,\\,4,\\,8,\\,10', '11':'6,\\,12', '01':'3,\\,9', '00':'1,\\,5,\\,7,\\,11' },
    fill:{ '10':'out', '01':'out', '00':'out' }, legend:[['out','$(A\\cap B)^{c}=A^{c}\\cup B^{c}$']], legendW:300 }) },

{ id:'D1-05', module:'M1', type:'setops', src:'YG P1.1.5',
  stem:'A fair four-sided die, with faces $1$ to $4$, is rolled twice. One outcome is the pair $(i,j)$, where $i$ is the first roll and $j$ the second.',
  parts:['Write the sample space $S$. How many outcomes does it have?',
         'Let $E$ be the event “the sum is $5$” and $F$ the event “the first roll is larger than the second”. List both events.',
         'List the outcomes in $E\\cap F$, and find the number of outcomes in $E\\cup F$.',
         'Let $G$ be “the two rolls are equal” and $H$ “the second roll is larger”. Do $F$, $G$, $H$ form a partition of $S$? List $F^{c}$.'],
  sol:'<b>Given.</b> Two rolls of a four-sided die, recorded in order as $(i,j)$. The events $E$, $F$, $G$, $H$ are described in words.<br>'
     +'<b>Find.</b> $S$ and its size, $E$ and $F$, $E\\cap F$ and the size of $E\\cup F$, the partition test, and $F^{c}$.<br>'
     +'<b>Method.</b> Write $S$ as a $4\\times4$ grid of pairs. Each event is a pattern on the grid: a diagonal, a triangle. The union rule for counts gives the size of a union.<br>'
     +'<b>Solution — (a).</b> Each roll has $4$ values, so there are $4\\times4=16$ ordered pairs:'
     +'$$S=\\{(i,j):\\;i,j\\in\\{1,2,3,4\\}\\}$$<br>'
     +'<b>Solution — (b).</b> For the sum $5$, take $i=1,2,3,4$ and $j=5-i$. For $F$, list the pairs below the diagonal $i=j$.'
     +'$$\\begin{aligned}E&=\\{(1,4),(2,3),(3,2),(4,1)\\}\\\\F&=\\{(2,1),(3,1),(3,2),(4,1),(4,2),(4,3)\\}\\end{aligned}$$<br>'
     +'<b>Solution — (c).</b> The pairs of $E$ with $i>j$ are:'
     +'$$E\\cap F=\\{(3,2),(4,1)\\}$$'
     +'Then count the union with the union rule for counts:'
     +'$$|E\\cup F|=|E|+|F|-|E\\cap F|=4+6-2=8$$<br>'
     +'<b>Solution — (d).</b> Every pair has exactly one of $i>j$, $i=j$, $i<j$. So $F$, $G$, $H$ are mutually exclusive and their union is $S$, which makes them a partition. The sizes agree: $|G|=4$, $|H|=6$, and $6+4+6=16$.'
     +' The complement of $F$ is $G\\cup H$, the $10$ pairs with $i\\le j$:'
     +'$$F^{c}=\\{(1,1),(1,2),(1,3),(1,4),(2,2),(2,3),(2,4),(3,3),(3,4),(4,4)\\}$$<br>'
     +'<b>Check.</b> List $E\\cup F$ directly: $(1,4),(2,3)$ from $E$ alone, $(3,2),(4,1)$ in both, and $(2,1),(3,1),(4,2),(4,3)$ from $F$ alone. That is $2+2+4=8$ pairs, as in (c).',
  err:'Writing $F^{c}$ as “the second roll is larger”. That leaves out the four equal pairs, so it has $6$ outcomes instead of $10$.',
  figSol:()=>figCells({ rows:['1','2','3','4'], cols:['1','2','3','4'], s:50, xname:'\\text{second roll }j', yname:'i',
    fill:(i,j)=>i>j ? 'in' : i===j ? 'h' : 'mid', dot:(i,j)=>(i+j+2===5) ? 'out' : null, shift:110,
    legend:[['in','$F$ (first larger)'],['h','$G$ (equal)'],['mid','$H$ (second larger)'],['out','$E$ (sum is five)','dot']] }) },

{ id:'D1-06', module:'M1', type:'setops', src:'YG P1.1.7',
  stem:'A sensor reports a temperature $T$ in degrees Celsius, and every reading lies in $S=\\{-20\\le T\\le 50\\}$. A collection of events is proposed in each of parts (a) to (c).',
  parts:['Is $\\{T<0\\}$, $\\{0\\le T<20\\}$, $\\{T\\ge 20\\}$ a partition of $S$? Give the reason.',
         'Is $\\{T\\le 10\\}$, $\\{T\\ge 10\\}$ a partition of $S$? Give the reason.',
         'Is $\\{T<-5\\}$, $\\{-5<T<30\\}$, $\\{T>30\\}$ a partition of $S$? Give the reason.',
         'Let $A=\\{T\\ge 15\\}$ and $B=\\{T<35\\}$. Write $A^{c}$, $A\\cap B$ and $B^{c}$ as intervals, and show that these three events form a partition.'],
  sol:'<b>Given.</b> The sample space is the interval $[-20,50]$. Each part proposes a collection of intervals.<br>'
     +'<b>Find.</b> A yes or no for each collection with its reason, and three intervals built from $A$ and $B$.<br>'
     +'<b>Method.</b> A partition needs two things: no reading lies in two events, and every reading lies in one event. Only the endpoints can fail, so test each endpoint once.<br>'
     +'<b>Solution — (a).</b> The events are $[-20,0)$, $[0,20)$ and $[20,50]$. The endpoint $0$ is in the second event only, and $20$ is in the third only. Every reading lies in exactly one event, so this is a partition.<br>'
     +'<b>Solution — (b).</b> The reading $T=10$ satisfies $T\\le 10$ and $T\\ge 10$. The two events share an outcome, so they are not mutually exclusive. This is not a partition.<br>'
     +'<b>Solution — (c).</b> The reading $T=-5$ is in no event, because each inequality at $-5$ is strict. The same holds at $T=30$. The union misses these two readings, so the collection is not collectively exhaustive. This is not a partition.<br>'
     +'<b>Solution — (d).</b> Take each complement inside $S$, then intersect:'
     +'$$\\begin{aligned}A^{c}&=\\{-20\\le T<15\\}\\\\A\\cap B&=\\{15\\le T<35\\}\\\\B^{c}&=\\{35\\le T\\le 50\\}\\end{aligned}$$'
     +'Each interval starts where the one before it stops, and each endpoint belongs to exactly one interval. Their union is $[-20,50]=S$, so they form a partition.<br>'
     +'<b>Check.</b> Test one reading from each piece and each joint. $T=15$ is in $A\\cap B$ only, $T=35$ in $B^{c}$ only, and $T=0$ in $A^{c}$ only. No reading lands in two pieces or in none.',
  err:'Treating $\\{T\\le 10\\}$ and $\\{T\\ge 10\\}$ as disjoint because they meet at one reading. One shared outcome is enough to break mutual exclusivity.',
  figSol:()=>{ const a = P.Axes({ w:900, h:320, xr:[-34,55], yr:[0.1,4.5], zeroAxes:false, grid:false,
      xlabel:'T\\;(^{\\circ}\\mathrm{C})', pad:{l:58,r:26,t:26,b:44},
      xticksOverride:[-20,-5,0,10,15,20,30,35,50], yticksOverride:[], xtickfmt:v=>P.fmt(v,0) });
    const ks = ['in','mid','h'];
    const rows = [[3.75,'\\text{(a)}',[[-20,0,1,0],[0,20,1,0],[20,50,1,1]]],
                  [2.75,'\\text{(b)}',[[-20,10,1,1],[10,50,1,1]]],
                  [1.75,'\\text{(c)}',[[-20,-5,1,0],[-5,30,0,0],[30,50,0,1]]],
                  [0.75,'\\text{(d)}',[[-20,15,1,0],[15,35,1,0],[35,50,1,1]]]];
    rows.forEach(([y,name,evs])=>{
      a.note(-33, y, name, { tex:true, anchor:'start', dy:2, color:C.ink, fs:16 });
      evs.forEach(([lo,hi,cl,ch],k)=>{ const yy = y - 0.3*(k%2), col = C[ks[k]];
        a.poly([[lo,yy],[hi,yy]], { color:col, width:4 });
        a.point(lo, yy, { color:cl ? col : C.plate, ring:cl ? C.plate : col, ringw:2.2, r:5.5 });
        a.point(hi, yy, { color:ch ? col : C.plate, ring:ch ? C.plate : col, ringw:2.2, r:5.5 }); });
    });
    [[10,2.75],[-5,1.75],[30,1.75]].forEach(([x,y])=>a.poly([[x,y+0.32],[x,y-0.62]], { color:C.err, width:1.6, dash:'4 3' }));
    return panel(a.svg()); } },

/* ---- 1.2 Probability axioms, equally likely outcomes, inclusion–exclusion */

{ id:'D1-07', module:'M1', type:'union', src:'MT1 Q2 (cards)',
  stem:'A card game uses a deck of $40$ cards in four colours: red, yellow, green and blue. Red and yellow cards are called warm, and green and blue cards are called cool. Each colour has ten cards, numbered $1$ to $10$. One card is drawn at random, so every card is equally likely.',
  parts:['Find the probability that the card is warm and its number is greater than $3$ and less than $8$.',
         'Find the probability that the card is neither blue nor a $10$.',
         'Find the probability that the card is warm or a $5$.'],
  sol:'<b>Given.</b> $40$ equally likely cards: four colours, two of them warm, and the numbers $1$ to $10$ in each colour.<br>'
     +'<b>Find.</b> The probabilities of three events described in words.<br>'
     +'<b>Method.</b> Every card is equally likely, so $P(E)=|E|/40$. A union is counted with $|A\\cup B|=|A|+|B|-|A\\cap B|$, so the cards in both events are not counted twice.<br>'
     +'<b>Solution — (a).</b> The numbers greater than $3$ and less than $8$ are $4,5,6,7$, four in each colour. Two colours are warm, so the event has $2\\times4=8$ cards:'
     +'$$P=\\frac{8}{40}=\\frac{1}{5}$$<br>'
     +'<b>Solution — (b).</b> Let $U$ be “blue” and $N$ be “a $10$”. The event asked for is $U^{c}\\cap N^{c}=(U\\cup N)^{c}$ by De Morgan’s law. Count the union first:'
     +'$$\\begin{aligned}P(U\\cup N)&=P(U)+P(N)-P(U\\cap N)\\\\&=\\frac{10}{40}+\\frac{4}{40}-\\frac{1}{40}=\\frac{13}{40}\\end{aligned}$$'
     +'Then take the complement:'
     +'$$P(U^{c}\\cap N^{c})=1-\\frac{13}{40}=\\frac{27}{40}$$<br>'
     +'<b>Solution — (c).</b> Let $M$ be “warm” and $V$ be “a $5$”. There are $20$ warm cards, four cards numbered $5$, and two warm cards numbered $5$:'
     +'$$\\begin{aligned}P(M\\cup V)&=\\frac{20}{40}+\\frac{4}{40}-\\frac{2}{40}\\\\&=\\frac{22}{40}=\\frac{11}{20}\\end{aligned}$$<br>'
     +'<b>Check.</b> Count (b) directly. There are $30$ cards that are not blue. Three of them are a $10$, one in each of red, yellow and green. So $30-3=27$ cards remain, and $27/40$ agrees with (b).',
  err:'Adding $P(M)+P(V)=24/40$ in (c). The red $5$ and the yellow $5$ are counted twice, so subtract $P(M\\cap V)=2/40$.',
  figSol:()=>figCells({ rows:['\\text{red}','\\text{yellow}','\\text{green}','\\text{blue}'],
    cols:['1','2','3','4','5','6','7','8','9','10'], s:40, left:100, xname:'\\text{number}', yname:'',
    fill:(i,j)=>i<2 ? 'in' : j===4 ? 'mid' : null, dot:(i,j)=>(i<2 || j===4) ? 'out' : null, shift:130,
    legend:[['in','warm'],['mid','cool five'],['out','warm or a five (22 cards)','dot']] }) },

{ id:'D1-08', module:'M1', type:'union', src:'YG P1.2.5',
  stem:'Messages that reach a mail server are classified by length and by content. A message is brief ($B$) or long ($L$), and it has an attachment ($A$) or no attachment ($N$). An observation is a two-letter word such as $LA$. The model gives $P(BN)=0.45$, $P(LN)=0.25$ and $P(LA)=0.15$.',
  parts:['Write the sample space, and find $P(BA)$.',
         'Find the probability $P(A)$ that a message has an attachment.',
         'Find the probability $P(L)$ that a message is long.',
         'Find $P(A\\cup L)$.'],
  sol:'<b>Given.</b> Two classifications with two values each, and the probabilities of three of the four outcomes.<br>'
     +'<b>Find.</b> $S$, $P(BA)$, $P(A)$, $P(L)$ and $P(A\\cup L)$.<br>'
     +'<b>Method.</b> The four outcomes are mutually exclusive and their union is $S$. So their probabilities sum to $1$, and the probability of any event is the sum over its outcomes.<br>'
     +'<b>Solution — (a).</b> Pair each length with each content:'
     +'$$S=\\{BN,\\;BA,\\;LN,\\;LA\\}$$'
     +'The four probabilities sum to $P(S)=1$:'
     +'$$P(BA)=1-0.45-0.25-0.15=0.15$$<br>'
     +'<b>Solution — (b).</b> $A=\\{BA,LA\\}$, so add its two outcomes:'
     +'$$P(A)=P(BA)+P(LA)=0.15+0.15=0.30$$<br>'
     +'<b>Solution — (c).</b> $L=\\{LN,LA\\}$:'
     +'$$P(L)=P(LN)+P(LA)=0.25+0.15=0.40$$<br>'
     +'<b>Solution — (d).</b> The intersection $A\\cap L=\\{LA\\}$ is counted in both. The union rule removes it once:'
     +'$$\\begin{aligned}P(A\\cup L)&=P(A)+P(L)-P(A\\cap L)\\\\&=0.30+0.40-0.15=0.55\\end{aligned}$$<br>'
     +'<b>Check.</b> The only outcome outside $A\\cup L$ is $BN$, a brief message with no attachment. So $P(A\\cup L)=1-P(BN)=1-0.45=0.55$.',
  err:'Adding $P(A)+P(L)=0.70$ for the union. The outcome $LA$ is in both events and is then counted twice.',
  figSol:()=>figCells({ rows:['B','L'], cols:['N','A'], s:66, sw:150, left:80,
    text:(i,j)=>[['0.45','0.15'],['0.25','0.15']][i][j], fill:(i,j)=>(i===1 || j===1) ? 'out' : null, shift:120,
    legend:[['out','$P(A\\cup L)=0.55$']] }) },

{ id:'D1-09', module:'M1', type:'union', src:'YG P1.2.2',
  stem:'Two fair six-sided dice are rolled, one red and one green. Let $R_i$ be the event that the red die shows $i$ and $G_j$ the event that the green die shows $j$. The $36$ ordered pairs $(i,j)$ are equally likely.',
  parts:['Find $P(R_2\\cap G_5)$.',
         'Find the probability that the sum of the two dice is $8$.',
         'Find the probability that the two dice differ by exactly $2$.',
         'Find the probability that the sum is $8$ or the dice differ by exactly $2$.'],
  sol:'<b>Given.</b> $36$ equally likely pairs $(i,j)$, red first.<br>'
     +'<b>Find.</b> $P(R_2\\cap G_5)$, $P(\\text{sum }8)$, $P(|i-j|=2)$, and the probability of their union.<br>'
     +'<b>Method.</b> List the pairs of each event on the $6\\times6$ grid and divide by $36$. For the union, use the union rule so that the shared pairs count once.<br>'
     +'<b>Solution — (a).</b> $R_2\\cap G_5$ is the single pair $(2,5)$:'
     +'$$P(R_2\\cap G_5)=\\frac{1}{36}$$<br>'
     +'<b>Solution — (b).</b> Let $E$ be “the sum is $8$”. The pairs are $(2,6),(3,5),(4,4),(5,3),(6,2)$:'
     +'$$P(E)=\\frac{5}{36}$$<br>'
     +'<b>Solution — (c).</b> Let $F$ be “the dice differ by $2$”. The pairs with $i-j=2$ are $(3,1),(4,2),(5,3),(6,4)$, and their reverses have $j-i=2$:'
     +'$$P(F)=\\frac{8}{36}=\\frac{2}{9}$$<br>'
     +'<b>Solution — (d).</b> The pairs in both events have sum $8$ and difference $2$. They are $(5,3)$ and $(3,5)$, so $P(E\\cap F)=2/36$.'
     +'$$\\begin{aligned}P(E\\cup F)&=P(E)+P(F)-P(E\\cap F)\\\\&=\\frac{5}{36}+\\frac{8}{36}-\\frac{2}{36}=\\frac{11}{36}\\end{aligned}$$<br>'
     +'<b>Check.</b> Solve the two conditions together. From $i+j=8$ and $i-j=\\pm2$, the red die shows $5$ or $3$. These are the two shared pairs, and $5+8-2=11$ distinct pairs remain, as the grid shows.',
  err:'Counting only $i-j=2$ in (c), which gives $4/36$. “Differ by $2$” includes both orders, so there are $8$ pairs.',
  figSol:()=>figCells({ rows:['1','2','3','4','5','6'], cols:['1','2','3','4','5','6'], s:40,
    xname:'\\text{green }j', yname:'\\text{red }i',
    fill:(i,j)=>{ const E = i+j+2===8, F = Math.abs(i-j)===2; return E && F ? 'h' : E ? 'in' : F ? 'mid' : null; },
    dot:(i,j)=>(i+j+2===8 || Math.abs(i-j)===2) ? 'out' : null, shift:120,
    legend:[['in','sum is eight only'],['mid','differ by two only'],['h','both'],['out','union (11 pairs)','dot']] }) },

{ id:'D1-10', module:'M1', type:'union', src:'YG P1.2.1',
  stem:'$A$ and $B$ are events of one experiment. Answer part (a) on its own. Parts (b) to (d) use $P(A)=0.5$, $P(B)=0.4$ and $P(A\\cup B)=0.75$.',
  parts:['$A$ and $B$ form a partition of $S$, and $P(A)=4P(B)$. Find $P(B)$.',
         'Find $P(A\\cap B)$.',
         'Find $P(A\\cap B^{c})$ and $P(A^{c}\\cap B)$.',
         'Find $P(A^{c}\\cap B^{c})$. Are $A$ and $B$ mutually exclusive?'],
  sol:'<b>Given.</b> (a): a partition with $P(A)=4P(B)$. (b)–(d): $P(A)=0.5$, $P(B)=0.4$, $P(A\\cup B)=0.75$.<br>'
     +'<b>Find.</b> $P(B)$ in (a), then the probability of each of the four regions of the Venn diagram.<br>'
     +'<b>Method.</b> A partition has $P(A)+P(B)=1$. In (b)–(d), solve the union rule for the intersection first. Each other region is then a difference.<br>'
     +'<b>Solution — (a).</b> The events are mutually exclusive and cover $S$, so the third axiom gives $P(A)+P(B)=P(S)=1$. Substitute $P(A)=4P(B)$:'
     +'$$\\begin{aligned}4P(B)+P(B)&=1\\\\P(B)&=\\frac{1}{5}\\end{aligned}$$<br>'
     +'<b>Solution — (b).</b> Solve $P(A\\cup B)=P(A)+P(B)-P(A\\cap B)$ for the last term:'
     +'$$\\begin{aligned}P(A\\cap B)&=P(A)+P(B)-P(A\\cup B)\\\\&=0.5+0.4-0.75=0.15\\end{aligned}$$<br>'
     +'<b>Solution — (c).</b> $A$ is the union of the disjoint pieces $A\\cap B$ and $A\\cap B^{c}$. So:'
     +'$$\\begin{aligned}P(A\\cap B^{c})&=P(A)-P(A\\cap B)=0.5-0.15=0.35\\\\P(A^{c}\\cap B)&=P(B)-P(A\\cap B)=0.4-0.15=0.25\\end{aligned}$$<br>'
     +'<b>Solution — (d).</b> $A^{c}\\cap B^{c}=(A\\cup B)^{c}$ by De Morgan’s law:'
     +'$$P(A^{c}\\cap B^{c})=1-P(A\\cup B)=1-0.75=0.25$$'
     +'$P(A\\cap B)=0.15>0$, so $A$ and $B$ share outcomes. They are not mutually exclusive.<br>'
     +'<b>Check.</b> The four regions are disjoint and cover $S$. Their probabilities sum to $0.35+0.15+0.25+0.25=1$, as the axioms require.',
  err:'Taking $P(A\\cap B)=P(A)P(B)=0.2$ in (b). That assumes independence, which is not given. The union rule gives $0.15$.',
  figSol:()=>figVenn({ labels:{ '10':'0.35', '11':'0.15', '01':'0.25', '00':'0.25' },
    fill:{ '11':'h', '00':'out' }, legend:[['h','$A\\cap B$'],['out','$A^{c}\\cap B^{c}$']] }) },

{ id:'D1-11', module:'M1', type:'union', src:'YG P1.2.4',
  stem:'Decide whether each statement holds for all events $A$ and $B$ of every experiment. Prove a true statement from the axioms and their consequences. Disprove a false one by algebra or by a counterexample. Take any counterexample on one roll of a fair six-sided die.',
  parts:['If $P(A)=3P(A^{c})$, then $P(A)=\\tfrac14$.',
         '$P(A\\cup B)\\ge P(A)+P(B)$.',
         'If $P(A)<P(B)$, then $P(B^{c})<P(A^{c})$.',
         'If $P(A\\cap B^{c})=0$, then $P(A)\\ge P(B)$.'],
  sol:'<b>Given.</b> Four statements about the probabilities of two events.<br>'
     +'<b>Find.</b> True or false for each, with a proof or a counterexample.<br>'
     +'<b>Method.</b> A proof uses only the axioms and the rules that follow from them. A counterexample needs one experiment and one pair of events where the statement fails, so a single die roll is enough.<br>'
     +'<b>Solution — (a).</b> False. $A$ and $A^{c}$ partition $S$, so $P(A)+P(A^{c})=1$. Substitute $P(A^{c})=P(A)/3$:'
     +'$$\\begin{aligned}P(A)+\\tfrac13P(A)&=1\\\\P(A)&=\\tfrac34\\end{aligned}$$'
     +'The value is $\\tfrac34$, not $\\tfrac14$. The value $\\tfrac14$ belongs to $A^{c}$.<br>'
     +'<b>Solution — (b).</b> False. Take $A=\\{1,2\\}$ and $B=\\{2,3\\}$. Then $A\\cup B=\\{1,2,3\\}$:'
     +'$$P(A\\cup B)=\\tfrac12<\\tfrac13+\\tfrac13=\\tfrac23$$'
     +'The union rule gives $P(A\\cup B)=P(A)+P(B)-P(A\\cap B)\\le P(A)+P(B)$, the reverse inequality.<br>'
     +'<b>Solution — (c).</b> True. Multiply $P(A)<P(B)$ by $-1$, which reverses it, and add $1$:'
     +'$$1-P(B)<1-P(A)$$'
     +'The complement rule turns both sides into $P(B^{c})<P(A^{c})$.<br>'
     +'<b>Solution — (d).</b> False. Take $A=\\{1\\}$ and $B=\\{1,2\\}$. Then $A\\cap B^{c}=\\varnothing$, so $P(A\\cap B^{c})=0$. But $P(A)=\\tfrac16<\\tfrac13=P(B)$.'
     +' The true statement is the reverse. $P(A)=P(A\\cap B)+P(A\\cap B^{c})=P(A\\cap B)\\le P(B)$.<br>'
     +'<b>Check.</b> Test (c) on the die: $A=\\{1\\}$, $B=\\{1,2\\}$ give $P(A)=\\tfrac16<\\tfrac13$. The complements give $P(B^{c})=\\tfrac23<\\tfrac56=P(A^{c})$, as (c) states.',
  err:'Proving a general statement with one example. An example can only disprove a statement, so (c) needs the algebra, not a die roll.',
  figSol:()=>figVenn({ labels:{ '10':'1', '11':'2', '01':'3', '00':'4,\\,5,\\,6' },
    fill:{ '10':'out', '11':'out', '01':'out' }, legend:[['out','$P(A\\cup B)=\\tfrac12$']], legendW:300 }) },

{ id:'D1-12', module:'M1', type:'union', src:'YG P1.2.9',
  stem:'A student’s score on a $20$-point quiz is equally likely to be any integer from $0$ to $20$. A score of $17$ or more earns the top grade (event $H$). A score below $8$ fails (event $F$).',
  parts:['Find $P(H)$.',
         'Find $P(F)$.',
         'Find the probability that the student earns the top grade or fails, and the probability of neither.',
         'Let $E$ be the event that the score is even. Find $P(E\\cup H)$.'],
  sol:'<b>Given.</b> $S=\\{0,1,\\dots,20\\}$ with $21$ equally likely scores. $H=\\{17,\\dots,20\\}$ and $F=\\{0,\\dots,7\\}$.<br>'
     +'<b>Find.</b> $P(H)$, $P(F)$, $P(H\\cup F)$, $P(H^{c}\\cap F^{c})$ and $P(E\\cup H)$.<br>'
     +'<b>Method.</b> Every score has probability $\\tfrac{1}{21}$, so count scores. Use the union rule, which reduces to a sum when the events are mutually exclusive.<br>'
     +'<b>Solution — (a).</b> $H$ holds $17,18,19,20$:'
     +'$$P(H)=\\frac{4}{21}$$<br>'
     +'<b>Solution — (b).</b> $F$ holds $0,1,\\dots,7$, which is $8$ scores:'
     +'$$P(F)=\\frac{8}{21}$$<br>'
     +'<b>Solution — (c).</b> No score is both $17$ or more and below $8$, so $H\\cap F=\\varnothing$:'
     +'$$P(H\\cup F)=\\frac{4}{21}+\\frac{8}{21}=\\frac{12}{21}=\\frac{4}{7}$$'
     +'“Neither” is the complement of the union:'
     +'$$P(H^{c}\\cap F^{c})=1-\\frac{4}{7}=\\frac{3}{7}$$<br>'
     +'<b>Solution — (d).</b> The even scores $0,2,\\dots,20$ number $11$. Two of them, $18$ and $20$, are also in $H$:'
     +'$$\\begin{aligned}P(E\\cup H)&=\\frac{11}{21}+\\frac{4}{21}-\\frac{2}{21}\\\\&=\\frac{13}{21}\\end{aligned}$$<br>'
     +'<b>Check.</b> Count the complement of $E\\cup H$: the odd scores below $17$. They are $1,3,\\dots,15$, which is $8$ scores. So $P(E\\cup H)=1-\\tfrac{8}{21}=\\tfrac{13}{21}$.',
  err:'Counting $20$ outcomes because the quiz has $20$ points. The scores run from $0$ to $20$, so there are $21$ outcomes.',
  figSol:()=>{ const a = P.Axes({ w:900, h:300, xr:[-1,21.8], yr:[0,0.1], xlabel:'k\\;(\\text{score})', ylabel:'P(\\{k\\})',
      pad:{l:58,r:26,t:26,b:44}, xticksOverride:[0,5,8,10,15,17,20], xtickfmt:v=>P.fmt(v,0), ytarget:4 });
    for(let k=0;k<=20;k++){
      const col = k>=17 ? C.in : k<8 ? C.mid : C.muted;
      a.poly([[k,0],[k,1/21]], { color:col, width:2.4 });
      a.point(k, 1/21, { color:col, r:4.5 });
      if(k%2===0 || k>=17) a.point(k, 0.066, { color:C.out, r:4.5 });
    }
    return panel(a.svg(), legend([['in','$H$ (17 or more)'],['mid','$F$ (below 8)'],['out','$E\\cup H$ (13 scores)','dot']])); } },

/* ---- 1.3 Conditional probability and the multiplication rule -------- */

{ id:'D1-13', module:'M1', type:'cond', src:'YG P1.3.2',
  stem:'A fair eight-sided die, with faces $1$ to $8$, is rolled once. Let $R_i$ be the event that the roll is $i$, and $G_j$ the event that the roll is greater than $j$. Let $M$ be the event that the roll is a multiple of $3$.',
  parts:['Find $P(R_5\\mid G_2)$.',
         'Find $P(R_8\\mid G_5)$.',
         'Find $P(G_5\\mid M)$.',
         'Find $P(M\\mid G_5)$, and compare it with $P(M)$.'],
  sol:'<b>Given.</b> Eight equally likely faces. $R_i=\\{i\\}$, $G_j=\\{j+1,\\dots,8\\}$, $M=\\{3,6\\}$.<br>'
     +'<b>Find.</b> Four conditional probabilities and a comparison.<br>'
     +'<b>Method.</b> With equally likely outcomes and $P(B)>0$, $P(A\\mid B)=P(A\\cap B)/P(B)=|A\\cap B|/|B|$. The conditioning event becomes the new sample space, and its outcomes stay equally likely.<br>'
     +'<b>Solution — (a).</b> $G_2=\\{3,4,5,6,7,8\\}$ has $6$ faces, and $R_5\\cap G_2=\\{5\\}$:'
     +'$$P(R_5\\mid G_2)=\\frac{|\\{5\\}|}{|G_2|}=\\frac{1}{6}$$<br>'
     +'<b>Solution — (b).</b> $G_5=\\{6,7,8\\}$ has $3$ faces, and $R_8\\cap G_5=\\{8\\}$:'
     +'$$P(R_8\\mid G_5)=\\frac{1}{3}$$<br>'
     +'<b>Solution — (c).</b> Now $M$ is the conditioning event. $G_5\\cap M=\\{6\\}$ and $|M|=2$:'
     +'$$P(G_5\\mid M)=\\frac{1}{2}$$<br>'
     +'<b>Solution — (d).</b> The intersection is the same set $\\{6\\}$, but the denominator is now $|G_5|=3$:'
     +'$$P(M\\mid G_5)=\\frac{1}{3}$$'
     +'This is larger than $P(M)=\\tfrac28=\\tfrac14$. Knowing the roll is above $5$ makes a multiple of $3$ more likely, because one of the three faces left is a multiple of $3$.<br>'
     +'<b>Check.</b> Use the definition with probabilities instead of counts. $P(M\\cap G_5)=\\tfrac18$ and $P(G_5)=\\tfrac38$, so $P(M\\mid G_5)=\\tfrac{1/8}{3/8}=\\tfrac13$.',
  err:'Giving the same answer to (c) and (d). $P(G_5\\mid M)$ divides by $|M|=2$ and $P(M\\mid G_5)$ divides by $|G_5|=3$.',
  figSol:()=>figCells({ rows:[''], cols:['','','','','','','',''], s:64, sw:64, left:30, top:30, h:120,
    text:(i,j)=>String(j+1), fill:(i,j)=>j>=5 ? 'h' : null, ring:(i,j)=>(j>=5 && (j+1)%3===0) ? 'out' : null, shift:150,
    legend:[['h','$G_5$ (the new sample space)'],['out','$M\\cap G_5$ (ringed)']] }) },

{ id:'D1-14', module:'M1', type:'cond', src:'YG P1.3.7',
  stem:'Three cards, numbered $1$, $2$ and $5$, are shuffled and dealt one at a time. Every order is equally likely. Let $O_i$ be the event that the $i$th card dealt is odd, and $E_i$ the event that it is even.',
  parts:['List the sample space, and find $P(E_1)$.',
         'Find $P(O_2\\mid O_1)$, the probability that the second card is odd given that the first is odd.',
         'Find the probability that the first two cards are odd given that the third card is odd.',
         'Find $P(O_2\\mid E_1)$ and $P(E_3\\mid O_1)$.'],
  sol:'<b>Given.</b> The cards $1,2,5$ dealt in a random order, so two cards are odd and one is even.<br>'
     +'<b>Find.</b> $S$, $P(E_1)$, and four conditional probabilities.<br>'
     +'<b>Method.</b> List the six orders. Each conditional probability counts the orders of the event inside the orders of the condition.<br>'
     +'<b>Solution — (a).</b> Fix the first card, then the second. The third is the card left:'
     +'$$S=\\{125,\\;152,\\;215,\\;251,\\;512,\\;521\\}$$'
     +'$E_1$ holds the two orders that start with $2$:'
     +'$$P(E_1)=\\frac{2}{6}=\\frac{1}{3}$$<br>'
     +'<b>Solution — (b).</b> $O_1$ holds the orders that start with $1$ or $5$: $125,152,512,521$. Of these, $152$ and $512$ have an odd second card:'
     +'$$P(O_2\\mid O_1)=\\frac{2}{4}=\\frac{1}{2}$$<br>'
     +'<b>Solution — (c).</b> $O_3$ holds $125,215,251,521$. For the first two cards to be odd, the even card $2$ must come last. No order in $O_3$ ends in $2$:'
     +'$$P(O_1\\cap O_2\\mid O_3)=\\frac{0}{4}=0$$<br>'
     +'<b>Solution — (d).</b> $E_1$ holds $215$ and $251$. In both, the second card is odd:'
     +'$$P(O_2\\mid E_1)=\\frac{2}{2}=1$$'
     +'Inside $O_1$, the orders $152$ and $512$ end in the even card:'
     +'$$P(E_3\\mid O_1)=\\frac{2}{4}=\\frac{1}{2}$$<br>'
     +'<b>Check.</b> Reason without the list for (b). Once an odd card is dealt first, the two cards left are one odd and one even. Each is equally likely to come second, so $P(O_2\\mid O_1)=\\tfrac12$.',
  err:'Using $P(O_2)=\\tfrac23$ for (b). The first card dealt changes what is left in the deck, so the condition must reduce the sample space.',
  figSol:()=>{ const D = ['125','152','215','251','512','521'];
    return figCells({ rows:['','','','','',''], cols:['\\text{1st}','\\text{2nd}','\\text{3rd}'], s:40, sw:70, left:30,
      text:(i,j)=>D[i][j], fill:i=>(D[i][0]!=='2') ? 'h' : null, mark:i=>(D[i][0]!=='2' && D[i][1]!=='2') ? 'out' : null,
      markName:'O_1\\cap O_2', shift:140, legend:[['h','$O_1$ (first card odd)'],['out','$O_1\\cap O_2$','dot']] }); } },

{ id:'D1-15', module:'M1', type:'cond', src:'YG P1.3.4',
  stem:'A viewer watches two episodes from a streaming service, one after the other. The first is a drama with probability $\\tfrac35$ and a comedy otherwise. After a drama, the next episode is three times as likely to be a drama as a comedy. After a comedy, the next is four times as likely to be a comedy as a drama. Let $D_i$ and $K_i$ be the events that episode $i$ is a drama or a comedy.',
  parts:['Find $P(D_2\\mid D_1)$ and $P(K_2\\mid K_1)$.',
         'Find the probability that both episodes are dramas.',
         'Find the probability that the two episodes are of the same kind.',
         'Find $P(D_2)$. Is the second episode more likely to be a drama or a comedy?'],
  sol:'<b>Given.</b> $P(D_1)=\\tfrac35$ and $P(K_1)=\\tfrac25$. After a drama, drama is three times as likely as comedy. After a comedy, comedy is four times as likely as drama.<br>'
     +'<b>Find.</b> Two conditional probabilities, $P(D_1\\cap D_2)$, $P(\\text{same kind})$ and $P(D_2)$.<br>'
     +'<b>Method.</b> Turn each “times as likely” into a conditional probability, using that the two choices sum to $1$. Then the multiplication rule gives each path of the tree.<br>'
     +'<b>Solution — (a).</b> Given $D_1$, write $P(K_2\\mid D_1)=q$ and $P(D_2\\mid D_1)=3q$. They sum to $1$:'
     +'$$4q=1,\\qquad P(D_2\\mid D_1)=3q=\\frac34$$'
     +'Given $K_1$, write $P(D_2\\mid K_1)=u$ and $P(K_2\\mid K_1)=4u$. Then $5u=1$ and $P(K_2\\mid K_1)=\\tfrac45$.<br>'
     +'<b>Solution — (b).</b> The multiplication rule:'
     +'$$P(D_1\\cap D_2)=P(D_2\\mid D_1)P(D_1)=\\frac34\\cdot\\frac35=\\frac{9}{20}$$<br>'
     +'<b>Solution — (c).</b> “Same kind” is the union of the disjoint paths $D_1\\cap D_2$ and $K_1\\cap K_2$:'
     +'$$\\begin{aligned}P(\\text{same})&=\\frac{9}{20}+P(K_2\\mid K_1)P(K_1)\\\\&=\\frac{9}{20}+\\frac45\\cdot\\frac25=\\frac{45}{100}+\\frac{32}{100}=\\frac{77}{100}\\end{aligned}$$<br>'
     +'<b>Solution — (d).</b> A drama second comes after a drama or after a comedy. Add those two paths:'
     +'$$\\begin{aligned}P(D_2)&=P(D_2\\mid D_1)P(D_1)+P(D_2\\mid K_1)P(K_1)\\\\&=\\frac{9}{20}+\\frac15\\cdot\\frac25=\\frac{45}{100}+\\frac{8}{100}=\\frac{53}{100}\\end{aligned}$$'
     +'Since $\\tfrac{53}{100}>\\tfrac12$, the second episode is more likely to be a drama.<br>'
     +'<b>Check.</b> The four path products are $\\tfrac{45}{100}$, $\\tfrac{15}{100}$, $\\tfrac{8}{100}$ and $\\tfrac{32}{100}$, and they sum to $1$. The two paths ending in a comedy give $P(K_2)=\\tfrac{47}{100}=1-\\tfrac{53}{100}$.',
  err:'Reading “three times as likely” as a probability of $3$ or $\\tfrac13$. The two choices must sum to $1$, so “three to one” means $\\tfrac34$ and $\\tfrac14$.',
  figSol:()=>figTree({ prod:true, b:[
    { e:'D_1', p:'\\tfrac35', k:[{ e:'D_2', p:'\\tfrac34', n:'', v:'\\tfrac{9}{20}', c:'out' }, { e:'K_2', p:'\\tfrac14', n:'', v:'\\tfrac{3}{20}' }] },
    { e:'K_1', p:'\\tfrac25', k:[{ e:'D_2', p:'\\tfrac15', n:'', v:'\\tfrac{2}{25}' }, { e:'K_2', p:'\\tfrac45', n:'', v:'\\tfrac{8}{25}', c:'out' }] }] }) },

{ id:'D1-16', module:'M1', type:'cond', src:'YG P1.3.8',
  stem:'A study of a data network finds that $22\\%$ of the packets were delayed (event $D$). Also, $15\\%$ were corrupted (event $K$), and $30\\%$ were delayed or corrupted.',
  parts:['Find the probability $P(D\\cap K)$ that a packet is both delayed and corrupted.',
         'Find $P(K\\mid D)$, the probability that a delayed packet is corrupted.',
         'Find $P(D\\mid K)$.',
         'Find the probability that a packet that was not delayed is corrupted.'],
  sol:'<b>Given.</b> $P(D)=0.22$, $P(K)=0.15$, $P(D\\cup K)=0.30$.<br>'
     +'<b>Find.</b> $P(D\\cap K)$, $P(K\\mid D)$, $P(D\\mid K)$ and $P(K\\mid D^{c})$.<br>'
     +'<b>Method.</b> The union rule gives the intersection. Each conditional probability is then the intersection over the probability of the condition.<br>'
     +'<b>Solution — (a).</b> Solve the union rule for the intersection:'
     +'$$\\begin{aligned}P(D\\cap K)&=P(D)+P(K)-P(D\\cup K)\\\\&=0.22+0.15-0.30=0.07\\end{aligned}$$<br>'
     +'<b>Solution — (b).</b> The condition is $D$:'
     +'$$P(K\\mid D)=\\frac{P(D\\cap K)}{P(D)}=\\frac{0.07}{0.22}=\\frac{7}{22}=0.3182$$<br>'
     +'<b>Solution — (c).</b> The same intersection, divided by $P(K)$:'
     +'$$P(D\\mid K)=\\frac{0.07}{0.15}=\\frac{7}{15}=0.4667$$<br>'
     +'<b>Solution — (d).</b> The corrupted packets that were not delayed form $K\\cap D^{c}$, with probability $P(K)-P(D\\cap K)=0.08$. The condition has $P(D^{c})=1-0.22=0.78$:'
     +'$$P(K\\mid D^{c})=\\frac{0.08}{0.78}=\\frac{4}{39}=0.1026$$<br>'
     +'<b>Check.</b> Rebuild $P(K)$ from the two conditional probabilities. $P(K\\mid D)P(D)+P(K\\mid D^{c})P(D^{c})=0.07+0.08=0.15$, the given value.',
  err:'Writing $P(K\\mid D^{c})=1-P(K\\mid D)$. The complement rule works on the event before the bar, $P(K^{c}\\mid D)=1-P(K\\mid D)$, never on the condition.',
  figSol:()=>figVenn({ names:['D','K'], labels:{ '10':'0.15', '11':'0.07', '01':'0.08', '00':'0.70' },
    fill:{ '00':'h', '01':'out' }, legend:[['h','$D^{c}$ (the condition)'],['out','$K\\cap D^{c}$']], legendW:260 }) },

{ id:'D1-17', module:'M1', type:'cond', src:'LN p.7',
  stem:'A box holds five fuses. Three are good and two are faulty. Two fuses are drawn one after the other, without replacement, and every fuse in the box is equally likely to be drawn. Let $F_i$ be the event that the $i$th fuse drawn is faulty.',
  parts:['Find $P(F_1)$ and $P(F_2\\mid F_1)$.',
         'Find the probability that both fuses are faulty.',
         'Find $P(F_2)$.',
         'Find the probability that exactly one of the two fuses is faulty.'],
  sol:'<b>Given.</b> $3$ good and $2$ faulty fuses, two draws without replacement.<br>'
     +'<b>Find.</b> $P(F_1)$, $P(F_2\\mid F_1)$, $P(F_1\\cap F_2)$, $P(F_2)$ and $P(\\text{exactly one faulty})$.<br>'
     +'<b>Method.</b> The second draw depends on the first, so model the experiment as a tree. A conditional probability on the second level counts the fuses left in the box. The multiplication rule gives each path.<br>'
     +'<b>Solution — (a).</b> Two of the five fuses are faulty, so $P(F_1)=\\tfrac25$. After a faulty fuse is drawn, one faulty fuse is left among four:'
     +'$$P(F_2\\mid F_1)=\\frac14$$<br>'
     +'<b>Solution — (b).</b> The multiplication rule:'
     +'$$P(F_1\\cap F_2)=P(F_2\\mid F_1)P(F_1)=\\frac14\\cdot\\frac25=\\frac{1}{10}$$<br>'
     +'<b>Solution — (c).</b> The second fuse is faulty after a faulty first draw or after a good one. After a good draw, two faulty fuses are left among four:'
     +'$$\\begin{aligned}P(F_2)&=P(F_2\\mid F_1)P(F_1)+P(F_2\\mid F_1^{c})P(F_1^{c})\\\\&=\\frac{1}{10}+\\frac24\\cdot\\frac35=\\frac{1}{10}+\\frac{3}{10}=\\frac25\\end{aligned}$$<br>'
     +'<b>Solution — (d).</b> Exactly one faulty fuse means faulty then good, or good then faulty:'
     +'$$\\begin{aligned}P&=P(F_1\\cap F_2^{c})+P(F_1^{c}\\cap F_2)\\\\&=\\frac25\\cdot\\frac34+\\frac35\\cdot\\frac24=\\frac{3}{10}+\\frac{3}{10}=\\frac35\\end{aligned}$$<br>'
     +'<b>Check.</b> Label the fuses $g_1,g_2,g_3,f_1,f_2$ and list the $20$ ordered draws. Two draws have both faulty, giving $\\tfrac{2}{20}=\\tfrac{1}{10}$. Twelve draws have one faulty, giving $\\tfrac{12}{20}=\\tfrac35$.',
  err:'Using $\\tfrac25$ for the second draw in every branch, as if the first fuse went back in the box. Without replacement the second level has four fuses.',
  figSol:()=>figTree({ prod:true, b:[
    { e:'F_1', p:'\\tfrac25', k:[{ e:'F_2', p:'\\tfrac14', n:'', v:'\\tfrac{1}{10}' }, { e:'F_2^{c}', p:'\\tfrac34', n:'', v:'\\tfrac{3}{10}', c:'out' }] },
    { e:'F_1^{c}', p:'\\tfrac35', k:[{ e:'F_2', p:'\\tfrac24', n:'', v:'\\tfrac{3}{10}', c:'out' }, { e:'F_2^{c}', p:'\\tfrac24', n:'', v:'\\tfrac{3}{10}' }] }] }) },

{ id:'D1-18', module:'M1', type:'cond', src:'YG P1.3.2',
  stem:'Two fair six-sided dice, one red and one white, are rolled. The $36$ ordered pairs (red, white) are equally likely. Let $A$ be the event “the sum is $10$” and $B$ the event “at least one die shows $6$”. Asked for $P(A\\mid B)$, a student writes $P(A\\cap B)/P(A)$.',
  parts:['Find $P(A)$ and $P(B)$.',
         'Find $P(A\\cap B)$.',
         'Find $P(A\\mid B)$ correctly. What did the student compute instead, and what is its value?',
         'Verify that $P(A\\mid B)P(B)=P(B\\mid A)P(A)$ for these events.'],
  sol:'<b>Given.</b> $36$ equally likely pairs (red, white). $A$: sum $10$. $B$: at least one $6$.<br>'
     +'<b>Find.</b> $P(A)$, $P(B)$, $P(A\\cap B)$, $P(A\\mid B)$, the student’s quantity, and a check of the multiplication rule.<br>'
     +'<b>Method.</b> The definition $P(A\\mid B)=P(A\\cap B)/P(B)$ holds when $P(B)>0$. It divides by the probability of the condition. Count each event on the grid of $36$ pairs.<br>'
     +'<b>Solution — (a).</b> $A=\\{(4,6),(5,5),(6,4)\\}$, so $P(A)=\\tfrac{3}{36}=\\tfrac{1}{12}$. For $B$, the red die shows $6$ in $6$ pairs and the white die in $6$, with $(6,6)$ in both:'
     +'$$P(B)=\\frac{6+6-1}{36}=\\frac{11}{36}$$<br>'
     +'<b>Solution — (b).</b> The pairs of $A$ that contain a $6$ are $(4,6)$ and $(6,4)$:'
     +'$$P(A\\cap B)=\\frac{2}{36}=\\frac{1}{18}$$<br>'
     +'<b>Solution — (c).</b> The condition is $B$, so divide by $P(B)$:'
     +'$$P(A\\mid B)=\\frac{2/36}{11/36}=\\frac{2}{11}$$'
     +'The student divided by $P(A)$. That is the definition of $P(B\\mid A)$:'
     +'$$P(B\\mid A)=\\frac{2/36}{3/36}=\\frac23$$'
     +'The student answered the reverse question: how likely a $6$ is, given a sum of $10$.<br>'
     +'<b>Solution — (d).</b> Both products equal the intersection:'
     +'$$\\begin{aligned}P(A\\mid B)P(B)&=\\frac{2}{11}\\cdot\\frac{11}{36}=\\frac{1}{18}\\\\P(B\\mid A)P(A)&=\\frac23\\cdot\\frac{1}{12}=\\frac{1}{18}\\end{aligned}$$<br>'
     +'<b>Check.</b> Count inside $B$ directly. $B$ has $11$ pairs, and $2$ of them have sum $10$, so $P(A\\mid B)=\\tfrac{2}{11}$.',
  err:'Dividing by the probability of the wrong event: $P(A\\cap B)/P(A)$ is $P(B\\mid A)$. The event after the bar goes in the denominator.',
  figSol:()=>figCells({ rows:['1','2','3','4','5','6'], cols:['1','2','3','4','5','6'], s:40,
    xname:'\\text{white}', yname:'\\text{red}',
    fill:(i,j)=>(i===5 || j===5) ? 'h' : null, ring:(i,j)=>(i+j+2===10) ? 'in' : null,
    dot:(i,j)=>(i+j+2===10 && (i===5 || j===5)) ? 'out' : null, shift:120,
    legend:[['h','$B$ (at least one six)'],['in','$A$ (sum ten, ringed)'],['out','$A\\cap B$ (two pairs)','dot']] }) },

/* ---- 1.4 Partitions, total probability and Bayes' rule -------------- */

{ id:'D1-19', module:'M1', type:'bayes', src:'MT1 Q1',
  stem:'On a November morning, Deniz leaves home for an early lecture. When it rains, Deniz takes a raincoat with probability $0.7$. When it does not rain, Deniz leaves the raincoat at home with probability $0.75$. It rains on a November morning with probability $0.4$. According to the information given above,',
  parts:['Find the probability that Deniz takes a raincoat.',
         'Given that Deniz takes a raincoat, find the probability that it is raining.',
         'Find the probability that Deniz carries the raincoat on a dry morning or leaves it at home on a rainy morning.'],
  sol:'<b>Given.</b> Let $R$ be “it rains” and $C$ “Deniz takes the raincoat”. $P(R)=0.4$, $P(C\\mid R)=0.7$, $P(C^{c}\\mid R^{c})=0.75$.<br>'
     +'<b>Find.</b> $P(C)$, $P(R\\mid C)$, and $P\\big((C\\cap R^{c})\\cup(C^{c}\\cap R)\\big)$.<br>'
     +'<b>Method.</b> The weather is the hidden first stage, and $R$, $R^{c}$ partition $S$. Total probability gives $P(C)$, Bayes’ rule turns the conditioning around, and part (c) adds two disjoint paths of the tree.<br>'
     +'<b>Solution — (a).</b> First, $P(C\\mid R^{c})=1-0.75=0.25$. Total probability over $R$ and $R^{c}$:'
     +'$$\\begin{aligned}P(C)&=P(C\\mid R)P(R)+P(C\\mid R^{c})P(R^{c})\\\\&=0.7(0.4)+0.25(0.6)\\\\&=0.28+0.15=0.43\\end{aligned}$$<br>'
     +'<b>Solution — (b).</b> Bayes’ rule. The numerator is the rain path of (a):'
     +'$$P(R\\mid C)=\\frac{P(C\\mid R)P(R)}{P(C)}=\\frac{0.28}{0.43}=\\frac{28}{43}=0.6512$$<br>'
     +'<b>Solution — (c).</b> The raincoat is carried on a dry morning on the path $C\\cap R^{c}$, with probability $0.15$ from (a). Deniz leaves the raincoat at home on a rainy morning on the path $C^{c}\\cap R$:'
     +'$$P(C^{c}\\cap R)=P(C^{c}\\mid R)P(R)=0.3(0.4)=0.12$$'
     +'The two paths are disjoint, so add them:'
     +'$$P=0.15+0.12=0.27$$<br>'
     +'<b>Check.</b> The four path products are $0.28$, $0.12$, $0.15$ and $0.45$, and they sum to $1$. The other two paths are $R\\cap C$ and $R^{c}\\cap C^{c}$. They give $0.28+0.45=0.73=1-0.27$.',
  err:'Using $0.75$ as $P(C\\mid R^{c})$. The statement gives the probability of leaving the raincoat at home on a dry morning, so $P(C\\mid R^{c})=0.25$.',
  figSol:()=>figTree({ prod:true, b:[
    { e:'R', p:'0.4', k:[{ e:'C', p:'0.7', n:'', v:'0.28', c:'out' }, { e:'C^{c}', p:'0.3', n:'', v:'0.12', c:'err' }] },
    { e:'R^{c}', p:'0.6', k:[{ e:'C', p:'0.25', n:'', v:'0.15', c:'err' }, { e:'C^{c}', p:'0.75', n:'', v:'0.45' }] }] }) },

{ id:'D1-20', module:'M1', type:'bayes', src:'MT1 Q2 (suppliers)',
  stem:'A shop sells phone chargers from three makers. Maker $1$ supplies $35\\%$ of the chargers, maker $2$ supplies $25\\%$, and maker $3$ supplies the rest. Of the chargers in the shop, $4\\%$ from maker $1$, $6\\%$ from maker $2$ and $3\\%$ from maker $3$ are faulty.',
  parts:['If you buy a charger in this shop, what is the probability that it is faulty?',
         'If you buy a faulty charger, what is the probability that maker $1$ made it?',
         'If you buy a charger that is not faulty, what is the probability that maker $2$ or maker $3$ made it?'],
  sol:'<b>Given.</b> Let $M_i$ be “maker $i$ made it” and $F$ “faulty”. $P(M_1)=0.35$, $P(M_2)=0.25$, $P(M_3)=0.40$. $P(F\\mid M_1)=0.04$, $P(F\\mid M_2)=0.06$, $P(F\\mid M_3)=0.03$.<br>'
     +'<b>Find.</b> $P(F)$, $P(M_1\\mid F)$ and $P(M_2\\cup M_3\\mid F^{c})$.<br>'
     +'<b>Method.</b> The makers $M_1,M_2,M_3$ partition the chargers. Total probability gives $P(F)$, and Bayes’ rule gives each posterior. Part (c) conditions on $F^{c}$, so it needs $P(F^{c}\\mid M_i)=1-P(F\\mid M_i)$.<br>'
     +'<b>Solution — (a).</b> Total probability over the three makers:'
     +'$$\\begin{aligned}P(F)&=\\sum_{i=1}^{3}P(F\\mid M_i)P(M_i)\\\\&=0.04(0.35)+0.06(0.25)+0.03(0.40)\\\\&=0.014+0.015+0.012=0.041\\end{aligned}$$<br>'
     +'<b>Solution — (b).</b> Bayes’ rule, with the maker-$1$ path over the total:'
     +'$$P(M_1\\mid F)=\\frac{0.014}{0.041}=\\frac{14}{41}=0.3415$$<br>'
     +'<b>Solution — (c).</b> First, $P(F^{c})=1-0.041=0.959$. The good chargers from makers $2$ and $3$ have probability:'
     +'$$\\begin{aligned}P\\big((M_2\\cup M_3)\\cap F^{c}\\big)&=0.94(0.25)+0.97(0.40)\\\\&=0.235+0.388=0.623\\end{aligned}$$'
     +'Divide by the probability of the condition:'
     +'$$P(M_2\\cup M_3\\mid F^{c})=\\frac{0.623}{0.959}=\\frac{89}{137}=0.6496$$<br>'
     +'<b>Check.</b> Use the complement inside the condition. $P(M_1\\mid F^{c})=0.96(0.35)/0.959=0.336/0.959=0.3504$. Then $1-0.3504=0.6496$, as in (c).',
  err:'Dividing by $P(F)$ in (c). The condition there is “not faulty”, so the denominator is $P(F^{c})=0.959$.',
  figSol:()=>figBars({ cats:['M_1','M_2','M_3'], xname:'\\text{maker}', ymax:0.62,
    a:[0.35,0.25,0.40], b:[14/41,15/41,12/41], la:['0.35','0.25','0.40'], lb:['0.3415','0.3659','0.2927'],
    na:'prior $P(M_i)$', nb:'posterior $P(M_i\\mid F)$' }) },

{ id:'D1-21', module:'M1', type:'bayes', src:'LN p.8',
  stem:'A binary channel sends a bit $X\\in\\{0,1\\}$ and delivers a bit $Y\\in\\{0,1\\}$. The source sends $0$ with probability $0.55$. A sent $0$ is received as $1$ with probability $0.15$, and a sent $1$ is received as $0$ with probability $0.1$.',
  parts:['Find $P(Y=0)$.',
         'Find $P(Y=1)$ by two routes.',
         'Find $P(X=0\\mid Y=0)$.',
         'Find $P(X=1\\mid Y=1)$ and the probability that a bit is received in error.'],
  sol:'<b>Given.</b> $P(X=0)=0.55$, $P(X=1)=0.45$. $P(Y=1\\mid X=0)=0.15$, so $P(Y=0\\mid X=0)=0.85$. $P(Y=0\\mid X=1)=0.1$, so $P(Y=1\\mid X=1)=0.9$.<br>'
     +'<b>Find.</b> $P(Y=0)$, $P(Y=1)$, two posteriors and the error probability.<br>'
     +'<b>Method.</b> The sent bit is the hidden first stage, a partition into $X=0$ and $X=1$. Total probability gives the received-bit probabilities, and Bayes’ rule gives the posteriors.<br>'
     +'<b>Solution — (a).</b> Total probability over the sent bit:'
     +'$$\\begin{aligned}P(Y=0)&=P(Y=0\\mid X=0)P(X=0)+P(Y=0\\mid X=1)P(X=1)\\\\&=0.85(0.55)+0.1(0.45)\\\\&=0.4675+0.045=0.5125\\end{aligned}$$<br>'
     +'<b>Solution — (b).</b> By the complement, $P(Y=1)=1-0.5125=0.4875$. By total probability:'
     +'$$P(Y=1)=0.15(0.55)+0.9(0.45)=0.0825+0.405=0.4875$$<br>'
     +'<b>Solution — (c).</b> Bayes’ rule, with the $X=0$ path of (a) over the total:'
     +'$$P(X=0\\mid Y=0)=\\frac{0.4675}{0.5125}=\\frac{187}{205}=0.9122$$<br>'
     +'<b>Solution — (d).</b> Bayes’ rule with the $X=1$ path of (b):'
     +'$$P(X=1\\mid Y=1)=\\frac{0.405}{0.4875}=0.8308$$'
     +'An error is a sent $0$ received as $1$, or a sent $1$ received as $0$. The two paths are disjoint:'
     +'$$P(\\text{error})=0.0825+0.045=0.1275$$<br>'
     +'<b>Check.</b> The four path products are $0.4675$, $0.0825$, $0.045$ and $0.405$, and they sum to $1$. The correct paths give $0.4675+0.405=0.8725=1-0.1275$.',
  err:'Answering (c) with $P(Y=0\\mid X=0)=0.85$. That is the channel’s forward probability. The question gives the received bit and asks about the sent one, which needs Bayes’ rule.',
  figSol:()=>figTree({ prod:true, b:[
    { e:'X=0', p:'0.55', k:[{ e:'Y=0', p:'0.85', n:'', v:'0.4675', c:'out' }, { e:'Y=1', p:'0.15', n:'', v:'0.0825', c:'err' }] },
    { e:'X=1', p:'0.45', k:[{ e:'Y=0', p:'0.1', n:'', v:'0.045', c:'err' }, { e:'Y=1', p:'0.9', n:'', v:'0.405' }] }] }) },

{ id:'D1-22', module:'M1', type:'bayes', src:'YG P1.4.1',
  stem:'A courier sends each parcel from one of three depots, $D_1$, $D_2$ or $D_3$. Each parcel arrives late ($L$) or on time ($T$). The probability of each depot and outcome together is:<br>$P(L\\cap D_1)=0.07$, $P(L\\cap D_2)=0.05$, $P(L\\cap D_3)=0.09$,<br>$P(T\\cap D_1)=0.33$, $P(T\\cap D_2)=0.25$, $P(T\\cap D_3)=0.21$.',
  parts:['Find $P(D_1)$ and $P(L)$.',
         'Find $P(L\\mid D_3)$, the probability that a parcel from depot $3$ is late.',
         'Given that a parcel is late, find the probability that it came from depot $3$.',
         'Given that a parcel is on time, find the probability that it came from depot $2$ or depot $3$.'],
  sol:'<b>Given.</b> The six probabilities $P(L\\cap D_i)$ and $P(T\\cap D_i)$. They sum to $1$.<br>'
     +'<b>Find.</b> $P(D_1)$, $P(L)$, $P(L\\mid D_3)$, $P(D_3\\mid L)$ and $P(D_2\\cup D_3\\mid T)$.<br>'
     +'<b>Method.</b> $\\{D_1,D_2,D_3\\}$ is a partition and so is $\\{L,T\\}$. So the probability of one event is the sum of the given numbers that contain it. A conditional probability is one given number over the sum for the condition.<br>'
     +'<b>Solution — (a).</b> $D_1$ is the union of the disjoint events $L\\cap D_1$ and $T\\cap D_1$. $L$ is the union of its three pieces:'
     +'$$\\begin{aligned}P(D_1)&=0.07+0.33=0.40\\\\P(L)&=0.07+0.05+0.09=0.21\\end{aligned}$$<br>'
     +'<b>Solution — (b).</b> First, $P(D_3)=0.09+0.21=0.30$:'
     +'$$P(L\\mid D_3)=\\frac{P(L\\cap D_3)}{P(D_3)}=\\frac{0.09}{0.30}=0.3$$<br>'
     +'<b>Solution — (c).</b> The same piece, over $P(L)$ from (a):'
     +'$$P(D_3\\mid L)=\\frac{0.09}{0.21}=\\frac37=0.4286$$<br>'
     +'<b>Solution — (d).</b> $P(T)=1-P(L)=0.79$. The on-time parcels from depots $2$ and $3$ have probability $0.25+0.21=0.46$:'
     +'$$P(D_2\\cup D_3\\mid T)=\\frac{0.46}{0.79}=0.5823$$<br>'
     +'<b>Check.</b> Use the complement inside the condition. $P(D_1\\mid T)=0.33/0.79=0.4177$, and $1-0.4177=0.5823$, as in (d).',
  err:'Reading $0.09$ as $P(L\\mid D_3)$. The given numbers are joint probabilities, so divide by $P(D_3)=0.30$ to condition on depot $3$.',
  figSol:()=>figSquare({ xname:'\\text{width}=P(D_i)', yname:'\\text{height}=P(L\\mid D_i)', xt:[0.4,0.7,1], yt:[1],
    cells:[[0,0,0.4,0.175,'in','0.07'], [0,0.175,0.4,1,null,'T\\cap D_1','0.33'],
           [0.4,0,0.7,0.05/0.3,'in','0.05'], [0.4,0.05/0.3,0.7,1,null,'T\\cap D_2','0.25'],
           [0.7,0,1,0.3,'out','0.09'], [0.7,0.3,1,1,null,'T\\cap D_3','0.21']],
    legend:[['in','$L\\cap D_i$ (late)'],['out','$L\\cap D_3$']] }) },

{ id:'D1-23', module:'M1', type:'bayes', src:'LN p.9',
  stem:'A pipeline section carries a leak detector. If a leak is present, the detector raises an alarm with probability $0.96$. If no leak is present, it raises a false alarm with probability $0.06$. A leak is present with probability $0.03$.',
  parts:['Find the probability that the detector raises an alarm.',
         'If the detector raises an alarm, what is the probability that a leak is present?',
         'If the detector stays silent, what is the probability that no leak is present?',
         'Find the probability that the detector gives a wrong answer.'],
  sol:'<b>Given.</b> Let $K$ be “a leak is present” and $A$ “an alarm”. $P(K)=0.03$, $P(A\\mid K)=0.96$, $P(A\\mid K^{c})=0.06$.<br>'
     +'<b>Find.</b> $P(A)$, $P(K\\mid A)$, $P(K^{c}\\mid A^{c})$ and $P(\\text{wrong answer})$.<br>'
     +'<b>Method.</b> $K$ and $K^{c}$ partition $S$. Total probability gives $P(A)$, and Bayes’ rule reverses each conditioning. A wrong answer is a missed leak or a false alarm.<br>'
     +'<b>Solution — (a).</b> Total probability:'
     +'$$\\begin{aligned}P(A)&=P(A\\mid K)P(K)+P(A\\mid K^{c})P(K^{c})\\\\&=0.96(0.03)+0.06(0.97)\\\\&=0.0288+0.0582=0.087\\end{aligned}$$<br>'
     +'<b>Solution — (b).</b> Bayes’ rule:'
     +'$$P(K\\mid A)=\\frac{0.0288}{0.087}=0.3310$$'
     +'Two alarms in three are false, because leaks are rare.<br>'
     +'<b>Solution — (c).</b> $P(A^{c})=1-0.087=0.913$ and $P(A^{c}\\mid K^{c})=0.94$:'
     +'$$P(K^{c}\\mid A^{c})=\\frac{0.94(0.97)}{0.913}=\\frac{0.9118}{0.913}=0.9987$$<br>'
     +'<b>Solution — (d).</b> A missed leak has probability $0.04(0.03)=0.0012$, and a false alarm has $0.0582$. They are disjoint:'
     +'$$P(\\text{wrong})=0.0012+0.0582=0.0594$$<br>'
     +'<b>Check.</b> Take the complement in (c). $P(K\\mid A^{c})=0.0012/0.913=0.001314$, and $1-0.001314=0.9987$, as in (c).',
  err:'Taking $P(K\\mid A)=0.96$, the probability the detector is right about a leak. The posterior also counts the many false alarms from the $97\\%$ of sections without a leak.',
  figSol:()=>figBars({ cats:['K\\;(\\text{leak})','K^{c}\\;(\\text{no leak})'], xname:'\\text{state}', ymax:1.32,
    yticks:[0,0.25,0.5,0.75,1], a:[0.03,0.97], b:[0.3310,0.6690], la:['0.03','0.97'], lb:['0.3310','0.6690'],
    na:'prior', nb:'posterior given an alarm' }) },

{ id:'D1-24', module:'M1', type:'bayes', src:'YG P1.4.3',
  stem:'A machine makes parts of grade $Q_1$, $Q_2$ or $Q_3$, with probabilities $0.5$, $0.3$ and $0.2$. A part is made on the day shift ($Y$) with probability $0.6$, or on the night shift ($N$). In addition, $P(Q_1\\cap Y)=0.35$ and $P(Q_2\\cap N)=0.1$.',
  parts:['Find $P(Q_1\\cap N)$ and $P(Q_2\\cap Y)$.',
         'Complete the table of the six probabilities $P(Q_i\\cap Y)$ and $P(Q_i\\cap N)$.',
         'Find $P(Q_1\\mid N)$ and $P(Q_1\\mid Y)$.',
         'Find $P(N\\mid Q_3)$. Then verify $P(Q_3)$ by the law of total probability.'],
  sol:'<b>Given.</b> $P(Q_1)=0.5$, $P(Q_2)=0.3$, $P(Q_3)=0.2$, $P(Y)=0.6$, $P(N)=0.4$, $P(Q_1\\cap Y)=0.35$, $P(Q_2\\cap N)=0.1$.<br>'
     +'<b>Find.</b> The six joint probabilities, $P(Q_1\\mid N)$, $P(Q_1\\mid Y)$, $P(N\\mid Q_3)$ and a check of $P(Q_3)$.<br>'
     +'<b>Method.</b> $Y$ and $N$ partition $S$, so each grade splits as $P(Q_i)=P(Q_i\\cap Y)+P(Q_i\\cap N)$. Each shift splits over the three grades in the same way. Fill one unknown at a time.<br>'
     +'<b>Solution — (a).</b> Split $Q_1$ and $Q_2$ over the two shifts:'
     +'$$\\begin{aligned}P(Q_1\\cap N)&=0.5-0.35=0.15\\\\P(Q_2\\cap Y)&=0.3-0.1=0.2\\end{aligned}$$<br>'
     +'<b>Solution — (b).</b> The night row must sum to $0.4$:'
     +'$$P(Q_3\\cap N)=0.4-0.15-0.1=0.15$$'
     +'Then $P(Q_3\\cap Y)=0.2-0.15=0.05$. The day row is $0.35,0.2,0.05$, and it sums to $0.6$ as it must.<br>'
     +'<b>Solution — (c).</b> Divide each entry by its shift probability:'
     +'$$\\begin{aligned}P(Q_1\\mid N)&=\\frac{0.15}{0.4}=0.375\\\\P(Q_1\\mid Y)&=\\frac{0.35}{0.6}=\\frac{7}{12}=0.5833\\end{aligned}$$<br>'
     +'<b>Solution — (d).</b> The condition is now the grade:'
     +'$$P(N\\mid Q_3)=\\frac{0.15}{0.2}=0.75$$'
     +'For total probability, $P(Q_3\\mid Y)=\\tfrac{0.05}{0.6}=\\tfrac{1}{12}$ and $P(Q_3\\mid N)=\\tfrac{0.15}{0.4}=0.375$:'
     +'$$P(Q_3)=\\tfrac{1}{12}(0.6)+0.375(0.4)=0.05+0.15=0.2$$<br>'
     +'<b>Check.</b> The six entries sum to $0.35+0.2+0.05+0.15+0.1+0.15=1$. Each column sums to its grade probability, $0.5$, $0.3$ and $0.2$.',
  err:'Taking $P(Q_1\\mid N)=P(Q_1\\cap N)=0.15$. A joint probability is not conditional until it is divided by $P(N)$.',
  figSol:()=>{ const T = [['0.35','0.2','0.05','0.6'],['0.15','0.1','0.15','0.4'],['0.5','0.3','0.2','1']];
    const given = (i,j)=>(i===0&&j===0)||(i===1&&j===1)||i===2||j===3;
    return figCells({ rows:['Y','N','\\text{sum}'], cols:['Q_1','Q_2','Q_3','\\text{sum}'], s:58, sw:96, left:110, fs:18,
      text:(i,j)=>T[i][j], fill:(i,j)=>given(i,j) ? 'h' : 'out', shift:110,
      legend:[['h','given'],['out','found']] }); } },

/* ---- 1.5 Independence ------------------------------------------------ */

{ id:'D1-25', module:'M1', type:'indep', src:'YG P1.5.5',
  stem:'Events $A$ and $B$ are mutually exclusive, with $P(A)=\\tfrac15$ and $P(B)=\\tfrac13$. A student argues: “$A$ and $B$ have nothing in common, so one cannot affect the other. Hence they are independent.”',
  parts:['Find $P(A\\cap B)$ and $P(A\\cup B)$.',
         'Find $P(A\\cap B^{c})$ and $P(A\\cup B^{c})$.',
         'Test whether $A$ and $B$ are independent.',
         'Find the error in the student’s argument. When can two mutually exclusive events be independent?'],
  sol:'<b>Given.</b> $A\\cap B=\\varnothing$, $P(A)=\\tfrac15$, $P(B)=\\tfrac13$, and the student’s claim.<br>'
     +'<b>Find.</b> Four probabilities, the independence test, the error, and the condition under which the claim holds.<br>'
     +'<b>Method.</b> Mutual exclusion fixes $P(A\\cap B)=0$. Independence is the product rule $P(A\\cap B)=P(A)P(B)$, so it is decided by numbers, never by the story.<br>'
     +'<b>Solution — (a).</b> No outcome is in both events, so $P(A\\cap B)=P(\\varnothing)=0$. The third axiom then gives:'
     +'$$P(A\\cup B)=\\frac15+\\frac13=\\frac{8}{15}$$<br>'
     +'<b>Solution — (b).</b> Every outcome of $A$ is outside $B$, so $A\\subset B^{c}$ and $A\\cap B^{c}=A$. The union with the larger set is that set:'
     +'$$\\begin{aligned}P(A\\cap B^{c})&=P(A)=\\frac15\\\\P(A\\cup B^{c})&=P(B^{c})=1-\\frac13=\\frac23\\end{aligned}$$<br>'
     +'<b>Solution — (c).</b> Compare the two sides of the product rule:'
     +'$$P(A\\cap B)=0\\ne\\frac15\\cdot\\frac13=\\frac{1}{15}$$'
     +'The events are not independent. In words, $P(A\\mid B)=0$ while $P(A)=\\tfrac15$, so learning $B$ changes the probability of $A$.<br>'
     +'<b>Solution — (d).</b> The student confuses “no outcome in common” with “no information about each other”. If $B$ occurs, $A$ cannot occur, which is the strongest information there is.'
     +' Mutually exclusive events have $P(A\\cap B)=0$, so independence needs $P(A)P(B)=0$. That happens only when $P(A)=0$ or $P(B)=0$.<br>'
     +'<b>Check.</b> Build a model with $15$ equally likely outcomes. Let $A$ hold $3$ of them and $B$ another $5$. Then $A\\cup B^{c}$ holds the $3$ outcomes of $A$ and the $7$ outside both, so $P=\\tfrac{10}{15}=\\tfrac23$.',
  err:'Treating mutually exclusive as independent. Two events with positive probability that cannot occur together are always dependent.',
  figSol:()=>figVenn({ disjoint:true, r:96, labels:{ '10':'\\tfrac15', '01':'\\tfrac13', '00':'\\tfrac{7}{15}' },
    fill:{ '10':'out', '00':'out' }, legend:[['out','$P(A\\cup B^{c})=\\tfrac23$']] }) },

{ id:'D1-26', module:'M1', type:'indep', src:'YG P1.5.6',
  stem:'In an experiment, $C$ and $D$ are independent events with $P(C)=0.6$ and $P(D)=0.3$.',
  parts:['Find $P(C\\cap D)$.',
         'Find $P(C\\cap D^{c})$.',
         'Find $P(C^{c}\\cap D^{c})$.',
         'Find $P(C\\cup D)$ by two routes. Are $C^{c}$ and $D^{c}$ independent?'],
  sol:'<b>Given.</b> $C$ and $D$ independent, $P(C)=0.6$, $P(D)=0.3$.<br>'
     +'<b>Find.</b> $P(C\\cap D)$, $P(C\\cap D^{c})$, $P(C^{c}\\cap D^{c})$, $P(C\\cup D)$, and a test of $C^{c}$ with $D^{c}$.<br>'
     +'<b>Method.</b> Independence gives the intersection as a product. Each other region is a difference of known probabilities. Then test the product rule for the complements.<br>'
     +'<b>Solution — (a).</b> The product rule:'
     +'$$P(C\\cap D)=P(C)P(D)=0.6(0.3)=0.18$$<br>'
     +'<b>Solution — (b).</b> $C$ splits into $C\\cap D$ and $C\\cap D^{c}$:'
     +'$$P(C\\cap D^{c})=P(C)-P(C\\cap D)=0.6-0.18=0.42$$<br>'
     +'<b>Solution — (c).</b> By De Morgan’s law, $C^{c}\\cap D^{c}=(C\\cup D)^{c}$. The union rule gives $P(C\\cup D)=0.6+0.3-0.18=0.72$:'
     +'$$P(C^{c}\\cap D^{c})=1-0.72=0.28$$<br>'
     +'<b>Solution — (d).</b> The first route is the union rule of (c), $P(C\\cup D)=0.72$. The second adds the three disjoint regions of the union:'
     +'$$\\begin{aligned}P(C\\cup D)&=P(C\\cap D^{c})+P(C\\cap D)+P(C^{c}\\cap D)\\\\&=0.42+0.18+0.12=0.72\\end{aligned}$$'
     +'Here $P(C^{c}\\cap D)=0.3-0.18=0.12$. For the complements, $P(C^{c})P(D^{c})=0.4(0.7)=0.28=P(C^{c}\\cap D^{c})$, so they are independent.<br>'
     +'<b>Check.</b> In the unit square, $C$ is a band of width $0.6$ and $D$ a band of height $0.3$. Independence makes every region a rectangle, so the top-right region has area $0.4\\times0.7=0.28$.',
  err:'Writing $P(C\\cup D)=P(C)+P(D)=0.9$ for independent events. Adding without the intersection term is the rule for mutually exclusive events, not independent ones.',
  figSol:()=>figSquare({ xname:'\\text{probability of }C', yname:'\\text{probability of }D', xt:[0.6,1], yt:[0.3,1],
    cells:[[0,0,0.6,0.3,'h','C\\cap D','0.18'], [0,0.3,0.6,1,'in','C\\cap D^{c}','0.42'],
           [0.6,0,1,0.3,'mid','C^{c}\\cap D','0.12'], [0.6,0.3,1,1,'out','C^{c}\\cap D^{c}','0.28']] }) },

{ id:'D1-27', module:'M1', type:'indep', src:'YG P1.5.7',
  stem:'In an experiment, $A$ and $B$ are independent events with $P(A\\cup B)=0.76$ and $P(A)=0.4$.',
  parts:['Find $P(B)$.',
         'Find $P(A\\cap B)$ and $P(A\\cap B^{c})$.',
         'Find $P(A\\cup B^{c})$.',
         'Find $P(A^{c}\\cap B^{c})$ by two routes.'],
  sol:'<b>Given.</b> $A$ and $B$ independent, $P(A)=0.4$, $P(A\\cup B)=0.76$.<br>'
     +'<b>Find.</b> $P(B)$, $P(A\\cap B)$, $P(A\\cap B^{c})$, $P(A\\cup B^{c})$ and $P(A^{c}\\cap B^{c})$.<br>'
     +'<b>Method.</b> Put the product rule into the union rule. That leaves one equation in the unknown $P(B)$. Every other region then follows.<br>'
     +'<b>Solution — (a).</b> Write $p=P(B)$. Independence gives $P(A\\cap B)=0.4p$:'
     +'$$\\begin{aligned}P(A\\cup B)&=P(A)+P(B)-P(A)P(B)\\\\0.76&=0.4+p-0.4p\\\\0.36&=0.6p\\\\p&=0.6\\end{aligned}$$<br>'
     +'<b>Solution — (b).</b> The product rule, then a difference:'
     +'$$\\begin{aligned}P(A\\cap B)&=0.4(0.6)=0.24\\\\P(A\\cap B^{c})&=0.4-0.24=0.16\\end{aligned}$$<br>'
     +'<b>Solution — (c).</b> The union rule with $B^{c}$, using $P(B^{c})=0.4$:'
     +'$$\\begin{aligned}P(A\\cup B^{c})&=P(A)+P(B^{c})-P(A\\cap B^{c})\\\\&=0.4+0.4-0.16=0.64\\end{aligned}$$<br>'
     +'<b>Solution — (d).</b> First route, by De Morgan’s law:'
     +'$$P(A^{c}\\cap B^{c})=1-P(A\\cup B)=1-0.76=0.24$$'
     +'Second route: $A^{c}$ and $B^{c}$ are independent because $A$ and $B$ are. So $P(A^{c}\\cap B^{c})=0.6(0.4)=0.24$.<br>'
     +'<b>Check.</b> The four regions are $0.16$, $0.24$, $0.36$ and $0.24$, and they sum to $1$. The region outside $A\\cup B^{c}$ is $A^{c}\\cap B$, with $0.6(0.6)=0.36=1-0.64$.',
  err:'Writing $P(A\\cup B)=P(A)+P(B)$ in (a), which gives $P(B)=0.36$. Independent events can occur together, so the intersection term stays.',
  figSol:()=>figVenn({ labels:{ '10':'0.16', '11':'0.24', '01':'0.36', '00':'0.24' },
    fill:{ '11':'h', '00':'out' }, legend:[['h','$P(A\\cap B)=P(A)P(B)$'],['out','$A^{c}\\cap B^{c}$']], legendW:280 }) },

{ id:'D1-28', module:'M1', type:'indep', src:'YG P1.5.9',
  stem:'Two fair coins are tossed. Let $A$ be the event “the first coin shows heads”, $B$ “the second coin shows heads”, and $C$ “the two coins show the same face”. A student shows that each pair of these events is independent and concludes that $A$, $B$, $C$ are mutually independent.',
  parts:['List the sample space and the events $A$, $B$, $C$, with their probabilities.',
         'Show that each pair of $A$, $B$, $C$ is independent.',
         'Test the product rule for all three events. Are $A$, $B$, $C$ mutually independent?',
         'Find $P(C\\mid A\\cap B)$, and explain the error in the student’s conclusion.'],
  sol:'<b>Given.</b> Four equally likely outcomes $HH,HT,TH,TT$ and three events described in words.<br>'
     +'<b>Find.</b> The events and their probabilities, three pairwise tests, the triple test, $P(C\\mid A\\cap B)$, and the error.<br>'
     +'<b>Method.</b> Three events are mutually independent only if the product rule holds for every pair and for the triple. Test each condition by counting.<br>'
     +'<b>Solution — (a).</b> $S=\\{HH,HT,TH,TT\\}$. Each event holds two outcomes:'
     +'$$A=\\{HH,HT\\},\\quad B=\\{HH,TH\\},\\quad C=\\{HH,TT\\}$$'
     +'So $P(A)=P(B)=P(C)=\\tfrac24=\\tfrac12$.<br>'
     +'<b>Solution — (b).</b> Every pair shares exactly the outcome $HH$:'
     +'$$P(A\\cap B)=P(A\\cap C)=P(B\\cap C)=\\tfrac14=\\tfrac12\\cdot\\tfrac12$$'
     +'The product rule holds for each pair, so the events are pairwise independent.<br>'
     +'<b>Solution — (c).</b> The triple intersection is also $\\{HH\\}$:'
     +'$$P(A\\cap B\\cap C)=\\tfrac14\\ne P(A)P(B)P(C)=\\tfrac18$$'
     +'The triple fails the product rule, so the events are not mutually independent.<br>'
     +'<b>Solution — (d).</b> Given both coins show heads, the faces match for certain:'
     +'$$P(C\\mid A\\cap B)=\\frac{1/4}{1/4}=1\\ne P(C)=\\tfrac12$$'
     +'Each event alone says nothing about another. But $A$ and $B$ together decide $C$. Pairwise independence does not cover what two events tell about a third.<br>'
     +'<b>Check.</b> Mutual independence would give $P(C\\mid A\\cap B)=P(C)=\\tfrac12$. The value $1$ found in (d) contradicts this, which agrees with (c).',
  err:'Concluding mutual independence from the three pairwise tests. The definition also needs $P(A\\cap B\\cap C)=P(A)P(B)P(C)$.',
  figSol:()=>figCells({ rows:['H','T'], cols:['H','T'], s:70, sw:120, left:80, xname:'\\text{second coin}', yname:'',
    text:(i,j)=>['H','T'][i] + ['H','T'][j], fill:(i,j)=>i===j ? 'h' : null, ring:(i,j)=>(i===0 && j===0) ? 'out' : null, shift:120,
    legend:[['h','$C$ (same face)'],['out','$A\\cap B\\cap C$ (ringed)']] }) },

{ id:'D1-29', module:'M1', type:'indep', src:'YG P1.5.3',
  stem:'Each order at a kiosk is tea ($T$) or coffee ($K$). Tea is three times as likely as coffee, and different orders are independent.',
  parts:['Find the probability that one order is tea and the probability that it is coffee.',
         'Two orders are placed. List the sample space with the probability of each outcome.',
         'Find the probability that the two orders are the same drink.',
         'Three orders are placed. Find the probability that at least one of them is coffee.'],
  sol:'<b>Given.</b> $P(T)=3P(K)$ for one order, and independent orders.<br>'
     +'<b>Find.</b> $P(T)$, $P(K)$, the two-order sample space, $P(\\text{same})$ and $P(\\text{at least one }K\\text{ in three})$.<br>'
     +'<b>Method.</b> The two drinks of one order sum to probability $1$. Independence makes the probability of a sequence the product of the single-order probabilities. “At least one” is the complement of “none”.<br>'
     +'<b>Solution — (a).</b> Put $P(K)=q$ and $P(T)=3q$. Then $4q=1$:'
     +'$$P(K)=\\frac14,\\qquad P(T)=\\frac34$$<br>'
     +'<b>Solution — (b).</b> $S=\\{TT,TK,KT,KK\\}$. Multiply the single-order probabilities:'
     +'$$\\begin{aligned}P(TT)&=\\tfrac34\\cdot\\tfrac34=\\tfrac{9}{16}, & P(TK)&=\\tfrac34\\cdot\\tfrac14=\\tfrac{3}{16}\\\\P(KT)&=\\tfrac14\\cdot\\tfrac34=\\tfrac{3}{16}, & P(KK)&=\\tfrac14\\cdot\\tfrac14=\\tfrac{1}{16}\\end{aligned}$$<br>'
     +'<b>Solution — (c).</b> “The same drink” is $\\{TT,KK\\}$:'
     +'$$P(\\text{same})=\\frac{9}{16}+\\frac{1}{16}=\\frac{10}{16}=\\frac58$$<br>'
     +'<b>Solution — (d).</b> No coffee in three orders means three teas. By independence:'
     +'$$P(TTT)=\\left(\\tfrac34\\right)^{3}=\\tfrac{27}{64}$$'
     +'The complement gives $P(\\text{at least one }K)=1-\\tfrac{27}{64}=\\tfrac{37}{64}$.<br>'
     +'<b>Check.</b> The four probabilities of (b) sum to $\\tfrac{9+3+3+1}{16}=1$. The different-drink outcomes give $\\tfrac{6}{16}=1-\\tfrac58$, as (c) requires.',
  err:'Counting $\\{TT,KK\\}$ as $2$ of $4$ equally likely outcomes and answering $\\tfrac12$. The four outcomes are not equally likely when tea is three times as likely as coffee.',
  figSol:()=>figTree({ prod:true, b:[
    { e:'T', p:'\\tfrac34', k:[{ e:'T', p:'\\tfrac34', n:'', v:'\\tfrac{9}{16}', c:'out' }, { e:'K', p:'\\tfrac14', n:'', v:'\\tfrac{3}{16}' }] },
    { e:'K', p:'\\tfrac14', k:[{ e:'T', p:'\\tfrac34', n:'', v:'\\tfrac{3}{16}' }, { e:'K', p:'\\tfrac14', n:'', v:'\\tfrac{1}{16}', c:'out' }] }] }) },

{ id:'D1-30', module:'M1', type:'indep', src:'LN p.11',
  stem:'Two fair six-sided dice, one red and one white, are rolled. The $36$ ordered pairs (red, white) are equally likely. Let $A$ be the event “the sum is $9$”, $B$ the event “the sum is $7$”, and $C$ the event “the red die shows $5$”.',
  parts:['Find $P(A)$, $P(B)$ and $P(C)$.',
         'Are $A$ and $C$ independent?',
         'Are $B$ and $C$ independent?',
         'Find $P(C\\mid A)$ and $P(C\\mid B)$, and explain the difference between them.'],
  sol:'<b>Given.</b> $36$ equally likely pairs (red, white). $A$: sum $9$. $B$: sum $7$. $C$: red die $5$.<br>'
     +'<b>Find.</b> Three probabilities, two independence tests, and two conditional probabilities.<br>'
     +'<b>Method.</b> Count each event and each intersection on the grid. Then test the product rule $P(E\\cap C)=P(E)P(C)$.<br>'
     +'<b>Solution — (a).</b> $A=\\{(3,6),(4,5),(5,4),(6,3)\\}$, $B$ holds the $6$ pairs $(i,7-i)$, and $C$ holds the $6$ pairs $(5,j)$:'
     +'$$P(A)=\\frac{4}{36}=\\frac19,\\qquad P(B)=\\frac{6}{36}=\\frac16,\\qquad P(C)=\\frac16$$<br>'
     +'<b>Solution — (b).</b> $A\\cap C=\\{(5,4)\\}$:'
     +'$$P(A\\cap C)=\\frac{1}{36}\\ne P(A)P(C)=\\frac19\\cdot\\frac16=\\frac{1}{54}$$'
     +'The product rule fails, so $A$ and $C$ are not independent.<br>'
     +'<b>Solution — (c).</b> $B\\cap C=\\{(5,2)\\}$:'
     +'$$P(B\\cap C)=\\frac{1}{36}=P(B)P(C)=\\frac16\\cdot\\frac16$$'
     +'The product rule holds, so $B$ and $C$ are independent.<br>'
     +'<b>Solution — (d).</b> Count inside each condition:'
     +'$$P(C\\mid A)=\\frac{1}{4},\\qquad P(C\\mid B)=\\frac{1}{6}$$'
     +'A sum of $9$ rules out a red $1$ or $2$, so the red die is limited to four values. A sum of $7$ allows every red value, each with one white value. So $B$ tells nothing about the red die, and $A$ does.<br>'
     +'<b>Check.</b> Independence of $B$ and $C$ also means $P(B\\mid C)=P(B)$. Given a red $5$, only white $2$ gives sum $7$, so $P(B\\mid C)=\\tfrac16=P(B)$.',
  err:'Deciding independence from the story, for example “the sum depends on the red die, so no sum is independent of it”. Only the product rule decides, and $B$ passes it.',
  figSol:()=>figCells({ rows:['1','2','3','4','5','6'], cols:['1','2','3','4','5','6'], s:40,
    xname:'\\text{white}', yname:'\\text{red}',
    fill:(i)=>i===4 ? 'h' : null, ring:(i,j)=>(i+j+2===9) ? 'in' : (i+j+2===7) ? 'mid' : null,
    dot:(i,j)=>(i===4 && (i+j+2===9 || i+j+2===7)) ? 'out' : null, shift:120,
    legend:[['h','$C$ (red die shows five)'],['in','$A$ (sum nine, ringed)'],['mid','$B$ (sum seven, ringed)'],['out','intersections with $C$','dot']] }) }

]);

/* ======================================================================
   The scene that carries them.
   ====================================================================== */
window.DRILL_M1 = [

{ id:'m1-drill', module:'M1', nav:'Module 1 · practice questions',
  title:'Module 1 — practice questions',
  objective:'Thirty open-ended questions with worked solutions on sample spaces, events, the probability axioms, conditional probability, Bayes’ rule and independence.',
  keywords:'practice questions module 1 sample space events set operations de morgan partition axioms union rule inclusion exclusion equally likely conditional probability multiplication rule tree total probability bayes posterior independence pairwise mutual',
  steps:0, blocks:[
  {t:'eyebrow', text:'Module 1 · Practice D1-01 … D1-30'},
  {t:'title', text:'Practice questions'},
  {t:'small', html:'Work each question before opening its solution. Write the sample space and name the events first. Then decide which rule fits: the union rule, the definition of conditional probability, total probability with Bayes’ rule, or the product rule for independence.'},
  {t:'rule', short:true},
  {t:'drill', module:'M1'}
]}

];
})();
