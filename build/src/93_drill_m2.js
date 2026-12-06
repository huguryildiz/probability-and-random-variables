/* ==========================================================================
   Practice questions — Module 2.

   Thirty questions in the form of midterm and final examination questions
   on tree diagrams, counting methods and independent trials. Each one is
   a statement and three or four lettered parts, and each worked solution
   carries a figure that shows the answer. The worked solution is hidden
   until the reader asks for it.

   Ten questions on trees, ten on counting and ten on independent trials,
   in the order of the module. Every number a solution states is
   re-derived by an independent route in verify/drills_m2.py.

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

/* A probability tree of any shape, drawn by the shared PFIG.treeG.
   o.root.kids lists the first-stage branches {lab, p, kids, leaf, hi}; a
   leaf marked `hi` colours its whole path. Leaf values are set at display
   size; the height grows with the number of leaves. */
const nLeaves = n => (n.kids && n.kids.length) ? n.kids.reduce((s,k)=>s+nLeaves(k), 0) : 1;
const bigLeaf = n => { if(n.leaf!=null) n.leaf = String(n.leaf).replace(/\\tfrac/g, '\\dfrac');
  (n.kids||[]).forEach(bigLeaf); return n; };
function figTree(o){
  const L = nLeaves(o.root);
  bigLeaf(o.root);
  return PFIG.treeG(Object.assign({ w:900, h:Math.max(240, (o.dy||60)*(L-1) + 96), top:50, bot:46, labW:62, leafW:170, pfs:17, lfs:18 }, o));
}

/* Rows of slots for a count by the fundamental principle: each row is
   {name, cells:[[value, under]], res, c}. A cell holds the number of
   choices for one position, its job is written under it, and the row ends
   in the product. c is the colour key of the row's slots and result. */
function figSlots(o){
  const W = 900, bw = o.bw || 62, bh = 46, gap = o.gap || 30, nameW = o.nameW || 210;
  const rh = o.rh || 96, top = 24, H = top + o.rows.length*rh;
  const g = [], t = [];
  o.rows.forEach((r, i)=>{
    const y = top + i*rh, col = r.c ? C[r.c] : C.ruleStrong;
    t.push(lab(r.name, { xRight:nameW-18, baseline:y + bh/2 + 6 }, W, 17, C.ink));
    let x = nameW;
    r.cells.forEach(([v, u], j)=>{
      g.push(`<rect x="${x}" y="${y}" width="${bw}" height="${bh}" rx="4" fill="${r.c ? C.dec[r.c] : C.plate}" stroke="${col}" stroke-width="1.8"/>`);
      t.push(lab(v, { xMid:x + bw/2, baseline:y + bh/2 + 7 }, W, 18, C.ink));
      if(u) t.push(lab(u, { xMid:x + bw/2, baseline:y + bh + 22 }, W, 13, C.muted));
      if(j < r.cells.length-1) t.push(lab('\\cdot', { xMid:x + bw + gap/2, baseline:y + bh/2 + 7 }, W, 18, C.muted));
      x += bw + gap;
    });
    t.push(lab(r.res, { xLeft:x - gap + 16, baseline:y + bh/2 + 7 }, W, 18, r.c ? C[r.c] : C.ink));
  });
  return svgOpen(W, H) + g.join('') + t.join('') + '</svg>';
}

/* Bars of a probability mass function or of a count, one bar a value.
   o.ks      the values on the horizontal axis
   o.ps      the bar heights
   o.key(k)  colour key of bar k, or null for a neutral bar
   o.lab(k)  TeX written above bar k, or null
   o.names   TeX names under the bars, in place of numeric ticks
   o.dots    a second series drawn as points in o.dotKey */
function figBars(o){
  /* bar i sits at x = i+1, so x = 0 stays left of the data and the vertical
     axis is the frame's left edge; the ticks name the values themselves */
  const n = o.ks.length, xs = o.ks.map((_, i)=>i+1);
  const a = P.Axes({ w:900, h:o.h||320, xr:[0.3, n+0.7], yr:[0, o.ymax], xlabel:o.xname, ylabel:o.yname||'P',
    pad:{l:64,r:26,t:26,b:o.names?60:46}, xticksOverride:o.names ? [] : xs, xtickfmt:v=>String(o.ks[Math.round(v)-1]),
    yticksOverride:o.yticks||null, ytickfmt:o.ytickfmt||(v=>P.fmt(v,3)), ytarget:4 });
  o.ks.forEach((k, i)=>{
    const key = o.key ? o.key(k, i) : null, p = o.ps[i], x = xs[i];
    a.rect(x-0.32, 0, x+0.32, p, key ? { fill:C.dec[key], stroke:C[key], width:2 } : { fill:C.noiseSoft, stroke:C.noise, width:1.6 });
    if(key) a.rect(x-0.32, 0, x+0.32, p, { fill:C.dec[key] });
    const l = o.lab && o.lab(k, i);
    /* a label above its bar, or above the dot of the second series when that is higher */
    if(l) a.note(x, Math.max(p, o.dots ? o.dots[i] : 0), String(l).replace(/\\tfrac/g, '\\dfrac'),
      { tex:true, anchor:'middle', dy:-12, color:key ? C[key] : C.muted, fs:o.lfs||15 });
    if(o.names) a.note(x, 0, o.names[i], { tex:true, anchor:'middle', dy:28, color:C.ink, fs:15 });
  });
  (o.dots||[]).forEach((v, i)=>a.point(xs[i], v, { r:5, fill:C[o.dotKey||'mid'], color:C[o.dotKey||'mid'] }));
  return panel(a.svg(), o.legend ? legend(o.legend, o.at) : '');
}

/* ======================================================================
   The taxonomy: the three question types of this module, one a section.
   ====================================================================== */
CONTENT.DRILLTYPES.M2 = [
  { k:'tree', name:'Tree diagrams of sequential experiments',
    asks:'An experiment runs in stages, and the probabilities of a later stage depend on what happened before. Draw the tree and find the probability of an outcome or an event. Then read the tree backwards to find the probability of an earlier stage given a later observation.',
    method:['Draw one level per stage. Each branch carries the conditional probability of its event given the path that leads to it, and the branches leaving a node add to $1$.',
            'The probability of a leaf is the product of the branch probabilities on its path. The probability of an event is the sum of its leaves.',
            'A posterior is the sum of the leaves in the intersection over the sum of the leaves in the observed event.'],
    go:'m2-tree' },

  { k:'comb', name:'Counting methods',
    asks:'A selection, an arrangement or a sample is described in words. Count the outcomes, and with equally likely outcomes turn two counts into a probability.',
    method:['Decide first whether the order counts and whether an item can be used again. Ordered without repetition is $(n)_k$, unordered is $\\binom{n}{k}$, ordered with repetition is $n^{k}$.',
            'Split a count into cases that cannot happen together, count each case by the fundamental principle, and add.',
            '$P(A)=|A|/|S|$ needs equally likely outcomes, with $A$ and $S$ counted the same way: ordered over ordered, or unordered over unordered.'],
    go:'m2-comb' },

  { k:'binomial', name:'Independent trials and the binomial formula',
    asks:'A trial is repeated, each time with the same probability of success and independently of the others. Find the probability of a given sequence, of a number of successes or of at least one success. Also find the number of trials needed to reach a target.',
    method:['One sequence with $k$ successes in $n$ trials has probability $p^{k}(1-p)^{n-k}$, and $\\binom{n}{k}$ sequences have $k$ successes.',
            'The binomial formula needs a fixed $n$, mutually independent trials and one common $p$. Check all three before using it.',
            'At least one success in $n$ trials has probability $1-(1-p)^{n}$. With more than two outcomes a trial, use the multinomial coefficient.'],
    go:'m2-binomial' }
];

/* ======================================================================
   The questions.
   ====================================================================== */
CONTENT.DRILL = CONTENT.DRILL.concat([

/* ---- 2.1 Tree diagrams ---------------------------------------------- */

{ id:'D2-01', module:'M2', type:'tree', src:'MT1 Q1 (sequential)',
  stem:'Answer the four short parts. Every die is fair, and every roll and every ping is independent of every other.',
  parts:['Two ten-sided dice, with faces $1$ to $10$, are rolled. Find the probability that the larger of the two numbers is at least $8$.',
         'A six-sided die is rolled. If it shows $1$, $2$ or $3$, it is rolled once more and the experiment stops. Otherwise the experiment stops at once. Find the probability that the sum of the rolls is at least $6$.',
         'In the experiment of (b), the sum is at least $6$. Find the probability that the die was rolled twice.',
         'A sonar ping detects a target with probability $0.15$. Find the smallest number of pings for which the probability of at least one detection is at least $0.99$.'],
  sol:'<b>Given.</b> (a) Two rolls, each with $10$ equally likely faces. (b), (c) A second roll only after a $1$, $2$ or $3$. (d) Independent pings, each detecting with probability $0.15$, and the target $0.99$.<br>'
     +'<b>Find.</b> $P(\\max\\ge 8)$, $P(\\text{sum}\\ge 6)$, $P(\\text{two rolls}\\mid\\text{sum}\\ge 6)$, and the smallest number of pings $n$.<br>'
     +'<b>Method.</b> (a) Use the complement: the larger number is at most $7$ only when both are. (b) Draw a tree whose second stage grows only from the low first rolls, and add the leaves of the event. (c) Read the tree backwards. (d) “At least one” is the complement of “none”, and independent pings multiply.<br>'
     +'<b>Solution — (a).</b> Both dice show at most $7$ with probability $\\left(\\tfrac{7}{10}\\right)^{2}=\\tfrac{49}{100}$. So'
     +'$$P(\\max\\ge 8)=1-\\frac{49}{100}=\\frac{51}{100}$$<br>'
     +'<b>Solution — (b).</b> A first roll of $6$ already gives sum $6$. A $4$ or a $5$ stops below $6$. After a $1$ the second roll must be at least $5$ (probability $\\tfrac26$). After a $2$ it must be at least $4$ ($\\tfrac36$), and after a $3$ at least $3$ ($\\tfrac46$). Add the four leaves:'
     +'$$P(\\text{sum}\\ge 6)=\\frac16+\\frac16\\cdot\\frac26+\\frac16\\cdot\\frac36+\\frac16\\cdot\\frac46=\\frac{6}{36}+\\frac{9}{36}=\\frac{15}{36}=\\frac{5}{12}$$<br>'
     +'<b>Solution — (c).</b> The leaves with two rolls inside the event add to $9/36$. Divide by the whole event:'
     +'$$P(\\text{two rolls}\\mid\\text{sum}\\ge 6)=\\frac{9/36}{15/36}=\\frac35$$<br>'
     +'<b>Solution — (d).</b> No detection in $n$ pings has probability $0.85^{n}$. The target needs $1-0.85^{n}\\ge 0.99$, that is $0.85^{n}\\le 0.01$. The logarithm of $0.85$ is negative, so dividing by it turns the inequality round:'
     +'$$n\\ge\\frac{\\ln 0.01}{\\ln 0.85}=28.34,\\qquad n=29$$<br>'
     +'<b>Check.</b> $0.85^{28}=0.01056$ is above $0.01$ and $0.85^{29}=0.008977$ is below it, so $28$ pings are too few and $29$ are enough. In (a), $100-49=51$ of the $100$ pairs have a number of $8$ or more.',
  err:'In (d), dividing by $\\ln 0.85$ without turning the inequality round, which gives $n\\le 28.34$. The logarithm of a number below $1$ is negative.',
  figSol:()=>figTree({ dy:56, labW:84, leafW:120, root:{ kids:[
    { lab:'1\\text{ to }3', p:'\\tfrac12', kids:[
      { lab:'1', p:'\\tfrac13', kids:[{ lab:'\\ge5', p:'\\tfrac26', leaf:'\\tfrac{2}{36}', hi:'out' }, { lab:'\\le4', p:'\\tfrac46', leaf:'\\tfrac{4}{36}' }] },
      { lab:'2', p:'\\tfrac13', kids:[{ lab:'\\ge4', p:'\\tfrac36', leaf:'\\tfrac{3}{36}', hi:'out' }, { lab:'\\le3', p:'\\tfrac36', leaf:'\\tfrac{3}{36}' }] },
      { lab:'3', p:'\\tfrac13', kids:[{ lab:'\\ge3', p:'\\tfrac46', leaf:'\\tfrac{4}{36}', hi:'out' }, { lab:'\\le2', p:'\\tfrac26', leaf:'\\tfrac{2}{36}' }] }] },
    { lab:'4\\text{ to }6', p:'\\tfrac12', kids:[
      { lab:'4,5', p:'\\tfrac23', leaf:'\\tfrac{12}{36}' },
      { lab:'6', p:'\\tfrac13', leaf:'\\tfrac{6}{36}', hi:'h' }] }] }, labW:70 }) },

{ id:'D2-02', module:'M2', type:'tree', src:'YG P2.1.3',
  stem:'A delivery drone gets two attempts at landing on a narrow pad. The mission is flagged for review when exactly one of the two landings succeeds. The first landing succeeds with probability $\\tfrac35$. After a successful first landing, the second succeeds with probability $\\tfrac56$. After a failed first landing the operator is under more pressure, and the second succeeds with probability $\\tfrac13$. Let $S_i$ and $F_i$ be the events that landing $i$ succeeds or fails.',
  parts:['Draw the tree of the experiment and write the probability of each of its four outcomes.',
         'Find the probability that the mission is flagged for review.',
         'Find $P(S_2)$. Are $S_1$ and $S_2$ independent? Name the test you use.',
         'The mission is flagged for review. Find the probability that the successful landing was the first one.'],
  sol:'<b>Given.</b> $P(S_1)=\\tfrac35$, $P(S_2\\mid S_1)=\\tfrac56$ and $P(S_2\\mid F_1)=\\tfrac13$.<br>'
     +'<b>Find.</b> The four outcome probabilities, $P(\\text{exactly one})$, $P(S_2)$ with an independence test, and $P(S_1\\mid\\text{exactly one})$.<br>'
     +'<b>Method.</b> The second landing depends on the first, so it is a sequential experiment: a tree with conditional probabilities on the second-stage branches. Multiply along a path, add over leaves, and divide leaves to read the tree backwards.<br>'
     +'<b>Solution — (a).</b> Multiply along each path:'
     +'$$\\begin{aligned}P(S_1S_2)&=\\tfrac35\\cdot\\tfrac56=\\tfrac{15}{30}, & P(S_1F_2)&=\\tfrac35\\cdot\\tfrac16=\\tfrac{3}{30}\\\\P(F_1S_2)&=\\tfrac25\\cdot\\tfrac13=\\tfrac{4}{30}, & P(F_1F_2)&=\\tfrac25\\cdot\\tfrac23=\\tfrac{8}{30}\\end{aligned}$$<br>'
     +'<b>Solution — (b).</b> Exactly one success is the two middle leaves:'
     +'$$P(\\text{flagged})=\\frac{3}{30}+\\frac{4}{30}=\\frac{7}{30}$$<br>'
     +'<b>Solution — (c).</b> $S_2$ collects the leaves $S_1S_2$ and $F_1S_2$:'
     +'$$P(S_2)=\\frac{15}{30}+\\frac{4}{30}=\\frac{19}{30}$$'
     +'Test the product rule: $P(S_1)P(S_2)=\\tfrac35\\cdot\\tfrac{19}{30}=\\tfrac{19}{50}$, but $P(S_1\\cap S_2)=\\tfrac{15}{30}=\\tfrac12$. The rule fails, so the landings are not independent.<br>'
     +'<b>Solution — (d).</b> The leaf $S_1F_2$ over the two flagged leaves:'
     +'$$P(S_1\\mid\\text{flagged})=\\frac{3/30}{7/30}=\\frac37$$<br>'
     +'<b>Check.</b> The four leaves add to $\\tfrac{15+3+4+8}{30}=1$. Also $P(F_2)=\\tfrac{3}{30}+\\tfrac{8}{30}=\\tfrac{11}{30}=1-\\tfrac{19}{30}$.',
  err:'Writing $P(S_1F_2)=\\tfrac35\\cdot\\tfrac{11}{30}$ with the unconditional $P(F_2)$. The branch after $S_1$ carries $P(F_2\\mid S_1)=\\tfrac16$, because the second landing depends on the first.',
  figSol:()=>figTree({ root:{ kids:[
    { lab:'S_1', p:'\\tfrac35', kids:[{ lab:'S_2', p:'\\tfrac56', leaf:'\\tfrac{15}{30}' }, { lab:'F_2', p:'\\tfrac16', leaf:'\\tfrac{3}{30}', hi:'out' }] },
    { lab:'F_1', p:'\\tfrac25', kids:[{ lab:'S_2', p:'\\tfrac13', leaf:'\\tfrac{4}{30}', hi:'out' }, { lab:'F_2', p:'\\tfrac23', leaf:'\\tfrac{8}{30}' }] }] } }) },

{ id:'D2-03', module:'M2', type:'tree', src:'YG P2.1.5',
  stem:'A lab keeps three random-bit generators in a drawer. Two of them are fair and output $1$ with probability $\\tfrac12$. The third is biased and outputs $1$ with probability $\\tfrac45$. A technician picks one generator at random, each equally likely, and reads one bit from it. Let $G_b$ be the event that the biased generator is picked.',
  parts:['Find the probability that the bit is $1$, and name the rule you use.',
         'The bit is $1$. Find $P(G_b\\mid 1)$.',
         'The bit is $0$ instead. Find $P(G_b\\mid 0)$, and explain why it is below the prior $\\tfrac13$.',
         'A second bit is read from the same generator, and both bits are $1$. Given the generator, its bits are independent. Find $P(G_b\\mid 11)$.'],
  sol:'<b>Given.</b> $P(G_b)=\\tfrac13$, $P(1\\mid G_b)=\\tfrac45$, and $P(1\\mid\\text{fair})=\\tfrac12$ with $P(\\text{fair})=\\tfrac23$.<br>'
     +'<b>Find.</b> $P(1)$, $P(G_b\\mid 1)$, $P(G_b\\mid 0)$ and $P(G_b\\mid 11)$.<br>'
     +'<b>Method.</b> A two-stage tree: the generator, then the bit. A posterior is the sum of the leaves in the intersection over the sum of the leaves in the observed event.<br>'
     +'<b>Solution — (a).</b> The leaves are $P(G_b\\cap 1)=\\tfrac13\\cdot\\tfrac45=\\tfrac{4}{15}$, $P(G_b\\cap 0)=\\tfrac{1}{15}$, $P(\\text{fair}\\cap 1)=\\tfrac23\\cdot\\tfrac12=\\tfrac{5}{15}$ and $P(\\text{fair}\\cap 0)=\\tfrac{5}{15}$. So'
     +'$$P(1)=\\frac{4}{15}+\\frac{5}{15}=\\frac{9}{15}=\\frac35$$'
     +'This is the law of total probability over the partition $\\{G_b,\\text{fair}\\}$.<br>'
     +'<b>Solution — (b).</b> One leaf over the two leaves with a $1$:'
     +'$$P(G_b\\mid 1)=\\frac{4/15}{9/15}=\\frac49$$<br>'
     +'<b>Solution — (c).</b> $P(0)=\\tfrac{6}{15}$, and'
     +'$$P(G_b\\mid 0)=\\frac{1/15}{6/15}=\\frac16$$'
     +'The biased generator rarely outputs a $0$, so a $0$ points towards a fair generator and lowers the probability of $G_b$.<br>'
     +'<b>Solution — (d).</b> Grow a third stage. Given $G_b$, two $1$s have probability $\\tfrac{16}{25}$. Given a fair generator, they have probability $\\tfrac14$. The two leaves are $\\tfrac13\\cdot\\tfrac{16}{25}=\\tfrac{16}{75}$ and $\\tfrac23\\cdot\\tfrac14=\\tfrac16$:'
     +'$$P(G_b\\mid 11)=\\frac{16/75}{16/75+1/6}=\\frac{32}{57}$$<br>'
     +'<b>Check.</b> Update one bit at a time. After the first $1$ the prior is $\\tfrac49$. A second $1$ gives $\\dfrac{\\tfrac49\\cdot\\tfrac45}{\\tfrac49\\cdot\\tfrac45+\\tfrac59\\cdot\\tfrac12}=\\dfrac{32/90}{57/90}=\\tfrac{32}{57}$, as in (d).',
  err:'Answering (b) with $\\tfrac45$. That is $P(1\\mid G_b)$, a branch of the tree. The question asks for $P(G_b\\mid 1)$, one leaf over the sum of the leaves with a $1$.',
  figSol:()=>figTree({ root:{ kids:[
    { lab:'G_b', p:'\\tfrac13', kids:[{ lab:'1', p:'\\tfrac45', leaf:'\\tfrac{4}{15}', hi:'out' }, { lab:'0', p:'\\tfrac15', leaf:'\\tfrac{1}{15}' }] },
    { lab:'\\text{fair}', p:'\\tfrac23', kids:[{ lab:'1', p:'\\tfrac12', leaf:'\\tfrac{5}{15}', hi:'h' }, { lab:'0', p:'\\tfrac12', leaf:'\\tfrac{5}{15}' }] }] }, labW:70 }) },

{ id:'D2-04', module:'M2', type:'tree', src:'YG P2.1.6',
  stem:'One chip in $2000$ from a production line carries a hidden defect. A test gives a positive ($+$) or a negative ($-$) result. It gives the correct result $98\\%$ of the time, both for defective chips and for good ones. Let $D$ be the event that a chip is defective.',
  parts:['Find $P(-\\mid D)$, the probability that a defective chip tests negative.',
         'Find the probability that a chip chosen at random tests positive. Name the rule you use and the partition it rests on.',
         'A chip tests positive. Find $P(D\\mid +)$, and explain in one sentence why it is so small.',
         'A chip that tested positive is tested again and is positive again. Given the state of the chip, the two results are independent. Find the probability that the chip is defective.'],
  sol:'<b>Given.</b> $P(D)=\\tfrac{1}{2000}=0.0005$, $P(+\\mid D)=0.98$ and $P(-\\mid D^{c})=0.98$.<br>'
     +'<b>Find.</b> $P(-\\mid D)$, $P(+)$, $P(D\\mid +)$ and $P(D\\mid ++)$.<br>'
     +'<b>Method.</b> A two-stage tree: the state of the chip, then the result. Total probability adds the leaves with a $+$. The posterior divides the defective leaf by that sum.<br>'
     +'<b>Solution — (a).</b> The branches leaving $D$ add to $1$:'
     +'$$P(-\\mid D)=1-0.98=0.02$$<br>'
     +'<b>Solution — (b).</b> The law of total probability over the partition $\\{D,D^{c}\\}$ adds the two leaves with a positive result:'
     +'$$P(+)=0.0005\\cdot0.98+0.9995\\cdot0.02=0.00049+0.01999=0.02048$$<br>'
     +'<b>Solution — (c).</b> The defective leaf over the sum:'
     +'$$P(D\\mid +)=\\frac{0.00049}{0.02048}=0.02393$$'
     +'Good chips are so much more common that their $2\\%$ false positives outnumber the true positives about $41$ to $1$.<br>'
     +'<b>Solution — (d).</b> Two positives in a row: the defective leaf is $0.0005\\cdot0.98^{2}=0.0004802$ and the good leaf is $0.9995\\cdot0.02^{2}=0.0003998$. So'
     +'$$P(D\\mid ++)=\\frac{0.0004802}{0.0004802+0.0003998}=\\frac{0.0004802}{0.00088}=0.5457$$<br>'
     +'<b>Check.</b> Count $100000$ chips. $50$ are defective and $49$ of them test positive. Of the $99950$ good chips, $1999$ test positive. That is $2048$ positives, and $49/2048=0.02393$, as in (c).',
  err:'Answering (c) with $0.98$, which is $P(+\\mid D)$. The posterior also weighs the prior $P(D)=0.0005$, and that is what makes it small.',
  figSol:()=>figTree({ root:{ kids:[
    { lab:'D', p:'0.0005', kids:[{ lab:'+', p:'0.98', leaf:'0.00049', hi:'out' }, { lab:'-', p:'0.02', leaf:'0.00001' }] },
    { lab:'D^{c}', p:'0.9995', kids:[{ lab:'+', p:'0.02', leaf:'0.01999', hi:'h' }, { lab:'-', p:'0.98', leaf:'0.97951' }] }] } }) },

{ id:'D2-05', module:'M2', type:'tree', src:'YG P2.1.7',
  stem:'A machine bonds wires in pairs. The first bond of a pair is good with probability $\\tfrac58$. If the first bond is good, the second is good with probability $\\tfrac78$. If the first bond is bad, the second is good with probability $\\tfrac12$. Let $G_1$ and $G_2$ be the events that the first and the second bond are good.',
  parts:['Find the probability that exactly one bond of a pair is good.',
         'Find the probability that both bonds of a pair are bad.',
         'Find $P(G_2)$.',
         'Are $G_1$ and $G_2$ independent? State the test you use and why the story alone does not decide it.'],
  sol:'<b>Given.</b> $P(G_1)=\\tfrac58$, $P(G_2\\mid G_1)=\\tfrac78$ and $P(G_2\\mid G_1^{c})=\\tfrac12$.<br>'
     +'<b>Find.</b> $P(\\text{exactly one good})$, $P(\\text{both bad})$, $P(G_2)$, and an independence test.<br>'
     +'<b>Method.</b> A two-stage tree with the conditional probabilities on the second stage. Each event is a sum of leaves. Independence is decided by the product rule, never by the description.<br>'
     +'<b>Solution — (a).</b> The four leaves are $P(G_1G_2)=\\tfrac58\\cdot\\tfrac78=\\tfrac{35}{64}$, $P(G_1G_2^{c})=\\tfrac58\\cdot\\tfrac18=\\tfrac{5}{64}$, $P(G_1^{c}G_2)=\\tfrac38\\cdot\\tfrac12=\\tfrac{12}{64}$ and $P(G_1^{c}G_2^{c})=\\tfrac{12}{64}$. Exactly one good bond is the two middle leaves:'
     +'$$P(\\text{exactly one})=\\frac{5}{64}+\\frac{12}{64}=\\frac{17}{64}$$<br>'
     +'<b>Solution — (b).</b> The last leaf:'
     +'$$P(G_1^{c}\\cap G_2^{c})=\\frac38\\cdot\\frac12=\\frac{3}{16}$$<br>'
     +'<b>Solution — (c).</b> Add the leaves with a good second bond:'
     +'$$P(G_2)=\\frac{35}{64}+\\frac{12}{64}=\\frac{47}{64}$$<br>'
     +'<b>Solution — (d).</b> The product rule compares $P(G_1\\cap G_2)=\\tfrac{35}{64}=\\tfrac{280}{512}$ with'
     +'$$P(G_1)P(G_2)=\\frac58\\cdot\\frac{47}{64}=\\frac{235}{512}$$'
     +'They differ, so $G_1$ and $G_2$ are not independent. A story can suggest dependence, but only the numbers decide it.<br>'
     +'<b>Check.</b> The leaves add to $\\tfrac{35+5+12+12}{64}=1$. Equivalently, $P(G_2\\mid G_1)=\\tfrac78$ differs from $P(G_2)=\\tfrac{47}{64}$.',
  err:'Computing (b) as $\\tfrac38\\cdot\\tfrac38=\\tfrac{9}{64}$, as if the bonds were independent. After a bad first bond the second is bad with probability $\\tfrac12$.',
  figSol:()=>figTree({ root:{ kids:[
    { lab:'G_1', p:'\\tfrac58', kids:[{ lab:'G_2', p:'\\tfrac78', leaf:'\\tfrac{35}{64}' }, { lab:'G_2^{c}', p:'\\tfrac18', leaf:'\\tfrac{5}{64}', hi:'out' }] },
    { lab:'G_1^{c}', p:'\\tfrac38', kids:[{ lab:'G_2', p:'\\tfrac12', leaf:'\\tfrac{12}{64}', hi:'out' }, { lab:'G_2^{c}', p:'\\tfrac12', leaf:'\\tfrac{12}{64}', hi:'h' }] }] }, labW:70 }) },

{ id:'D2-06', module:'M2', type:'tree', src:'YG P2.1.12',
  stem:'A remote weather station needs a battery swap while its owner is away for a month. If nobody swaps the battery, the station fails with probability $0.75$. If the battery is swapped, it still fails with probability $0.1$. The owner asks a colleague, who forgets the swap with probability $0.25$. Let $F$ be the event that the station has failed when the owner returns.',
  parts:['Find the probability that the station is still working when the owner returns.',
         'The station has failed. Find the probability that the colleague forgot the swap.',
         'The colleague forgot the swap. Find the probability that the station has failed.',
         'Explain why the answers to (b) and (c) differ, naming the event each one conditions on.'],
  sol:'<b>Given.</b> $P(\\text{forgot})=0.25$, $P(F\\mid\\text{forgot})=0.75$ and $P(F\\mid\\text{swapped})=0.1$.<br>'
     +'<b>Find.</b> $P(F^{c})$, $P(\\text{forgot}\\mid F)$ and $P(F\\mid\\text{forgot})$.<br>'
     +'<b>Method.</b> A two-stage tree: the colleague, then the station. A forward question reads a branch. A backward question divides leaves.<br>'
     +'<b>Solution — (a).</b> The four leaves are $0.25\\cdot0.75=0.1875$ (forgot, failed), $0.25\\cdot0.25=0.0625$ (forgot, working), $0.75\\cdot0.1=0.075$ (swapped, failed) and $0.75\\cdot0.9=0.675$ (swapped, working). Add the working leaves:'
     +'$$P(F^{c})=0.675+0.0625=0.7375$$<br>'
     +'<b>Solution — (b).</b> $P(F)=0.1875+0.075=0.2625$. The forgot leaf over the failed leaves:'
     +'$$P(\\text{forgot}\\mid F)=\\frac{0.1875}{0.2625}=\\frac57=0.7143$$<br>'
     +'<b>Solution — (c).</b> This is a branch of the tree, read forwards:'
     +'$$P(F\\mid\\text{forgot})=0.75$$<br>'
     +'<b>Solution — (d).</b> Part (c) conditions on the first stage, the colleague forgetting, and reads the branch that leaves it. Part (b) conditions on the last stage, the failure, which also happens after a swap. The swapped-and-failed leaf enters the denominator of (b), so (b) is smaller.<br>'
     +'<b>Check.</b> Count $80$ months. The colleague forgets in $20$, and the station fails in $15$ of them. A swap happens in $60$, with $6$ failures. Of the $21$ failures, $15$ follow a forgotten swap: $15/21=5/7$.',
  err:'Taking (b) and (c) to be the same number. $P(F\\mid\\text{forgot})$ is a branch. The other, $P(\\text{forgot}\\mid F)$, divides one leaf by the sum of the failure leaves.',
  figSol:()=>figTree({ root:{ kids:[
    { lab:'\\text{forgot}', p:'0.25', kids:[{ lab:'F', p:'0.75', leaf:'0.1875', hi:'out' }, { lab:'F^{c}', p:'0.25', leaf:'0.0625' }] },
    { lab:'\\text{swapped}', p:'0.75', kids:[{ lab:'F', p:'0.1', leaf:'0.075', hi:'h' }, { lab:'F^{c}', p:'0.9', leaf:'0.675' }] }] }, labW:120 }) },

{ id:'D2-07', module:'M2', type:'tree', src:'YG P2.1.10',
  stem:'A component is accepted at once if it passes its first test. If it fails the first test, it is retested, and it is accepted if it passes two of the next three tests. Testing stops as soon as the decision is known. Each test is passed with probability $\\tfrac23$, independently of every other test. Let $G_i$ be the event that test $i$ is carried out and passed, and $B_i$ the event that it is carried out and failed.',
  parts:['Draw the tree of the experiment and write the probability of every leaf.',
         'Find $P(G_3)$ and $P(B_3)$, and explain why they do not add to $1$.',
         'Let $A$ be the event that the component is accepted. Find $P(A)$ and $P(G_1\\mid A)$.',
         'Are $G_2$ and $G_3$ independent? Explain why the independence of the tests does not settle the question.'],
  sol:'<b>Given.</b> Tests pass with probability $\\tfrac23$, independently. Acceptance after $G_1$, or after $B_1$ and two passes among tests $2$, $3$, $4$, with testing stopped once the result is known.<br>'
     +'<b>Find.</b> The leaf probabilities, $P(G_3)$, $P(B_3)$, $P(A)$, $P(G_1\\mid A)$, and an independence test.<br>'
     +'<b>Method.</b> Draw the tree and stop each path where the decision is known. Multiply along paths. An event about test $3$ also needs test $3$ to happen, which only some paths allow.<br>'
     +'<b>Solution — (a).</b> In units of $\\tfrac{1}{81}$ the leaves are: $G_1$: $54$, $B_1G_2G_3$: $12$, $B_1G_2B_3G_4$: $4$, $B_1G_2B_3B_4$: $2$, $B_1B_2G_3G_4$: $4$, $B_1B_2G_3B_4$: $2$ and $B_1B_2B_3$: $3$. For example $P(B_1G_2B_3G_4)=\\tfrac13\\cdot\\tfrac23\\cdot\\tfrac13\\cdot\\tfrac23=\\tfrac{4}{81}$.<br>'
     +'<b>Solution — (b).</b> Test $3$ happens after every failed first test, whatever test $2$ shows, because one retest cannot yet decide two of three. So'
     +'$$P(G_3)=\\frac13\\cdot\\frac23=\\frac29,\\qquad P(B_3)=\\frac13\\cdot\\frac13=\\frac19$$'
     +'They add to $\\tfrac13=P(B_1)$, the probability that test $3$ is carried out at all. The missing $\\tfrac23$ is the path $G_1$, where test $3$ never happens.<br>'
     +'<b>Solution — (c).</b> Add the accepting leaves, then divide:'
     +'$$P(A)=\\frac{54+12+4+4}{81}=\\frac{74}{81},\\qquad P(G_1\\mid A)=\\frac{54/81}{74/81}=\\frac{27}{37}$$<br>'
     +'<b>Solution — (d).</b> $P(G_2)=\\tfrac13\\cdot\\tfrac23=\\tfrac29$, like $P(G_3)$. Both need $B_1$:'
     +'$$P(G_2\\cap G_3)=\\frac13\\cdot\\frac23\\cdot\\frac23=\\frac{4}{27}\\ne P(G_2)P(G_3)=\\frac{4}{81}$$'
     +'So $G_2$ and $G_3$ are not independent. The test results are independent, but $G_2$ and $G_3$ also say that the tests were carried out, and both happen only after $B_1$.<br>'
     +'<b>Check.</b> The leaves add to $\\tfrac{54+12+4+2+4+2+3}{81}=1$. The rejecting leaves give $\\tfrac{2+2+3}{81}=\\tfrac{7}{81}=1-\\tfrac{74}{81}$.',
  err:'Writing $P(G_3)=\\tfrac23$. Test $3$ is carried out only after a failed first test, so $P(G_3)=P(B_1)\\cdot\\tfrac23=\\tfrac29$.',
  figSol:()=>figTree({ dy:58, labW:46, leafW:110, lfs:17, root:{ kids:[
    { lab:'G_1', p:'\\tfrac23', leaf:'\\tfrac{54}{81}', hi:'out' },
    { lab:'B_1', p:'\\tfrac13', kids:[
      { lab:'G_2', p:'\\tfrac23', kids:[
        { lab:'G_3', p:'\\tfrac23', leaf:'\\tfrac{12}{81}', hi:'out' },
        { lab:'B_3', p:'\\tfrac13', kids:[{ lab:'G_4', p:'\\tfrac23', leaf:'\\tfrac{4}{81}', hi:'out' }, { lab:'B_4', p:'\\tfrac13', leaf:'\\tfrac{2}{81}' }] }] },
      { lab:'B_2', p:'\\tfrac13', kids:[
        { lab:'G_3', p:'\\tfrac23', kids:[{ lab:'G_4', p:'\\tfrac23', leaf:'\\tfrac{4}{81}', hi:'out' }, { lab:'B_4', p:'\\tfrac13', leaf:'\\tfrac{2}{81}' }] },
        { lab:'B_3', p:'\\tfrac13', leaf:'\\tfrac{3}{81}' }] }] }] } }) },

{ id:'D2-08', module:'M2', type:'tree', src:'YG P2.1.8',
  stem:'A technician has two sensors. Sensor $A$ flags a test object with probability $\\tfrac13$, and sensor $B$ with probability $\\tfrac56$. She tests the object once with each sensor, and a fair coin decides which sensor goes first. Given the order, the two readings are independent. Let $A_1$ be the event that sensor $A$ goes first, and $H_i$ the event that reading $i$ is a flag.',
  parts:['Draw the tree with the order as its first stage, and find $P(H_1)$ and $P(H_2)$.',
         'Find $P(H_1\\cap H_2)$.',
         'Are $H_1$ and $H_2$ independent? State the test.',
         'The first reading is a flag. Find $P(A_1\\mid H_1)$.'],
  sol:'<b>Given.</b> $P(A_1)=\\tfrac12$. Sensor $A$ flags with probability $\\tfrac13$, sensor $B$ with $\\tfrac56$. The readings are independent given the order.<br>'
     +'<b>Find.</b> $P(H_1)$, $P(H_2)$, $P(H_1\\cap H_2)$, an independence test, and $P(A_1\\mid H_1)$.<br>'
     +'<b>Method.</b> A three-stage tree: the order, the first reading, the second reading. The branch probabilities of a reading depend on which sensor takes it. Then the product rule decides independence.<br>'
     +'<b>Solution — (a).</b> The first reading comes from $A$ or $B$ with probability $\\tfrac12$ each:'
     +'$$P(H_1)=\\frac12\\cdot\\frac13+\\frac12\\cdot\\frac56=\\frac16+\\frac{5}{12}=\\frac{7}{12}$$'
     +'The second reading comes from the other sensor, again $A$ or $B$ with probability $\\tfrac12$ each, so $P(H_2)=\\tfrac{7}{12}$ too.<br>'
     +'<b>Solution — (b).</b> Both readings are flags only when both sensors flag, in either order:'
     +'$$P(H_1\\cap H_2)=\\frac12\\cdot\\frac13\\cdot\\frac56+\\frac12\\cdot\\frac56\\cdot\\frac13=\\frac{5}{18}$$<br>'
     +'<b>Solution — (c).</b> Compare with the product: $P(H_1)P(H_2)=\\tfrac{49}{144}$, while $\\tfrac{5}{18}=\\tfrac{40}{144}$. The product rule fails, so $H_1$ and $H_2$ are not independent. A first flag makes it more likely that $B$ went first, and then the second reading comes from the weaker sensor $A$.<br>'
     +'<b>Solution — (d).</b> The $A_1$ part of $H_1$ over all of $H_1$:'
     +'$$P(A_1\\mid H_1)=\\frac{1/6}{7/12}=\\frac27$$<br>'
     +'<b>Check.</b> Each sensor reads once whatever the order, so $H_1\\cap H_2$ is “both sensors flag”, with probability $\\tfrac13\\cdot\\tfrac56=\\tfrac{5}{18}$, as in (b).',
  err:'Concluding that $H_1$ and $H_2$ are independent because the readings are independent given the order. The random order links them: the first reading carries information about which sensor reads second.',
  figSol:()=>figTree({ dy:52, labW:46, leafW:110, lfs:17, root:{ kids:[
    { lab:'A_1', p:'\\tfrac12', kids:[
      { lab:'H_1', p:'\\tfrac13', kids:[{ lab:'H_2', p:'\\tfrac56', leaf:'\\tfrac{5}{36}', hi:'out' }, { lab:'H_2^{c}', p:'\\tfrac16', leaf:'\\tfrac{1}{36}' }] },
      { lab:'H_1^{c}', p:'\\tfrac23', kids:[{ lab:'H_2', p:'\\tfrac56', leaf:'\\tfrac{10}{36}' }, { lab:'H_2^{c}', p:'\\tfrac16', leaf:'\\tfrac{2}{36}' }] }] },
    { lab:'A_1^{c}', p:'\\tfrac12', kids:[
      { lab:'H_1', p:'\\tfrac56', kids:[{ lab:'H_2', p:'\\tfrac13', leaf:'\\tfrac{5}{36}', hi:'out' }, { lab:'H_2^{c}', p:'\\tfrac23', leaf:'\\tfrac{10}{36}' }] },
      { lab:'H_1^{c}', p:'\\tfrac16', kids:[{ lab:'H_2', p:'\\tfrac13', leaf:'\\tfrac{1}{36}' }, { lab:'H_2^{c}', p:'\\tfrac23', leaf:'\\tfrac{2}{36}' }] }] }] } }) },

{ id:'D2-09', module:'M2', type:'tree', src:'YG P2.1.9',
  stem:'A wind-turbine gearbox has a hidden crack with probability $0.002$. An acoustic monitor raises an alarm with probability $0.95$ when the gearbox is cracked and with probability $0.04$ when it is sound. Only after an alarm does a technician run an ultrasound test. Given the state of the gearbox, the test is independent of the alarm. It is positive ($+$) with probability $0.98$ for a cracked gearbox and negative ($-$) with probability $0.97$ for a sound one. A positive test leads to the gearbox being replaced. Let $D$ be the event that the gearbox is cracked, $A$ the event of an alarm and $R$ the event of a replacement.',
  parts:['An alarm is raised. Find $P(D\\mid A)$.',
         'Find $P(R\\mid D)$ and $P(R\\mid D^{c})$.',
         'Find $P(R)$, and name the rule you use.',
         'The gearbox is replaced. Find $P(D^{c}\\mid R)$, the probability that the replacement was not needed.'],
  sol:'<b>Given.</b> $P(D)=0.002$, $P(A\\mid D)=0.95$, $P(A\\mid D^{c})=0.04$, $P(+\\mid D)=0.98$ and $P(-\\mid D^{c})=0.97$. The test runs only after an alarm, and $R$ is a positive test.<br>'
     +'<b>Find.</b> $P(D\\mid A)$, $P(R\\mid D)$, $P(R\\mid D^{c})$, $P(R)$ and $P(D^{c}\\mid R)$.<br>'
     +'<b>Method.</b> A three-stage tree: the state, the alarm, then the test. A path with no alarm stops after two stages. A leaf is the product along its path, and a posterior divides leaves.<br>'
     +'<b>Solution — (a).</b> Two leaves carry an alarm: $P(D\\cap A)=0.002\\cdot0.95=0.0019$ and $P(D^{c}\\cap A)=0.998\\cdot0.04=0.03992$. So $P(A)=0.04182$ and'
     +'$$P(D\\mid A)=\\frac{0.0019}{0.04182}=0.04543$$<br>'
     +'<b>Solution — (b).</b> A replacement needs an alarm and then a positive test. Given the state, multiply along the branches:'
     +'$$P(R\\mid D)=0.95\\cdot0.98=0.931,\\qquad P(R\\mid D^{c})=0.04\\cdot0.03=0.0012$$<br>'
     +'<b>Solution — (c).</b> The law of total probability over the partition $\\{D,D^{c}\\}$:'
     +'$$P(R)=0.002\\cdot0.931+0.998\\cdot0.0012=0.001862+0.0011976=0.0030596$$<br>'
     +'<b>Solution — (d).</b> The sound replaced leaf over both replaced leaves:'
     +'$$P(D^{c}\\mid R)=\\frac{0.0011976}{0.0030596}=0.3914$$'
     +'Two screens in a row still leave about two replacements in five unneeded, because sound gearboxes outnumber cracked ones $499$ to $1$.<br>'
     +'<b>Check.</b> Count ten million gearboxes. $20000$ are cracked, and $18620$ of them are replaced. $9980000$ are sound, and $11976$ of them are replaced. Of the $30596$ replacements, $11976/30596=0.3914$ were not needed, as in (d).',
  err:'Writing $P(R\\mid D^{c})=0.03$, the false-positive rate of the test. A sound gearbox is tested only after a false alarm, so $P(R\\mid D^{c})=0.04\\cdot0.03=0.0012$.',
  figSol:()=>figTree({ dy:54, labW:52, leafW:150, root:{ kids:[
    { lab:'D', p:'0.002', kids:[
      { lab:'A', p:'0.95', kids:[{ lab:'+', p:'0.98', leaf:'0.001862', hi:'h' }, { lab:'-', p:'0.02', leaf:'0.000038' }] },
      { lab:'A^{c}', p:'0.05', leaf:'0.0001' }] },
    { lab:'D^{c}', p:'0.998', kids:[
      { lab:'A', p:'0.04', kids:[{ lab:'+', p:'0.03', leaf:'0.0011976', hi:'out' }, { lab:'-', p:'0.97', leaf:'0.0387224' }] },
      { lab:'A^{c}', p:'0.96', leaf:'0.95808' }] }] } }) },

{ id:'D2-10', module:'M2', type:'tree', src:'YG P2.1.4',
  stem:'A technician has two unlabelled spools of optical fibre. A length cut from spool $A$ passes a loss test with probability $\\tfrac15$, and a length cut from spool $B$ passes with probability $\\tfrac23$. She picks one spool at random, each equally likely, cuts one length and tests it. Her rule: a length that passes makes her declare spool $B$, and a length that fails makes her declare spool $A$. Let $A$ and $B$ be the events that she picks spool $A$ or spool $B$. Let $T$ be the event that the length passes and $C$ the event that her declaration is correct.',
  parts:['Draw the tree with the spool as its first stage, and find $P(T)$.',
         'Find $P(C)$.',
         'Find $P(C\\mid T)$ and $P(C\\mid T^{c})$.',
         'She changes the rule: she tests two lengths from the same spool and declares $B$ if at least one passes. Given the spool, the two results are independent. Find $P(C)$ under the new rule, and say which rule is better.'],
  sol:'<b>Given.</b> $P(A)=P(B)=\\tfrac12$, $P(T\\mid A)=\\tfrac15$ and $P(T\\mid B)=\\tfrac23$. The rule declares $B$ after a pass and $A$ after a failure.<br>'
     +'<b>Find.</b> $P(T)$, $P(C)$, $P(C\\mid T)$, $P(C\\mid T^{c})$, and $P(C)$ under the two-length rule.<br>'
     +'<b>Method.</b> A two-stage tree: the spool, then the test. The declaration is fixed by the test result. So $C$ is a set of leaves: spool $B$ with a pass, and spool $A$ with a failure.<br>'
     +'<b>Solution — (a).</b> In units of $\\tfrac{1}{30}$ the leaves are $A\\cap T$: $3$, $A\\cap T^{c}$: $12$, $B\\cap T$: $10$ and $B\\cap T^{c}$: $5$. For example $P(A\\cap T^{c})=\\tfrac12\\cdot\\tfrac45=\\tfrac{12}{30}$. So'
     +'$$P(T)=\\frac{3}{30}+\\frac{10}{30}=\\frac{13}{30}$$<br>'
     +'<b>Solution — (b).</b> The correct leaves are $B\\cap T$ and $A\\cap T^{c}$:'
     +'$$P(C)=\\frac{10}{30}+\\frac{12}{30}=\\frac{22}{30}=\\frac{11}{15}$$<br>'
     +'<b>Solution — (c).</b> After a pass she declares $B$, so $C\\cap T=B\\cap T$. After a failure she declares $A$, so $C\\cap T^{c}=A\\cap T^{c}$:'
     +'$$P(C\\mid T)=\\frac{10/30}{13/30}=\\frac{10}{13},\\qquad P(C\\mid T^{c})=\\frac{12/30}{17/30}=\\frac{12}{17}$$<br>'
     +'<b>Solution — (d).</b> Under the new rule she is correct in two cases. The spool is $B$ and at least one length passes, or the spool is $A$ and both lengths fail:'
     +'$$P(C)=\\frac12\\left(1-\\left(\\tfrac13\\right)^{2}\\right)+\\frac12\\left(\\tfrac45\\right)^{2}=\\frac49+\\frac{8}{25}=\\frac{172}{225}=0.7644$$'
     +'This beats $\\tfrac{11}{15}=\\tfrac{165}{225}=0.7333$, so the two-length rule is better.<br>'
     +'<b>Check.</b> The wrong leaves of (b) are $A\\cap T$ and $B\\cap T^{c}$, with probability $\\tfrac{3+5}{30}=\\tfrac{8}{30}$, and $1-\\tfrac{8}{30}=\\tfrac{11}{15}$. Weighting (c) by the test result gives (b) again: $\\tfrac{13}{30}\\cdot\\tfrac{10}{13}+\\tfrac{17}{30}\\cdot\\tfrac{12}{17}=\\tfrac{22}{30}$.',
  err:'Answering (b) with $\\tfrac23$, which is $P(T\\mid B)$, a branch of the tree. The declaration is also correct when spool $A$ is picked and the length fails, so $C$ takes two leaves.',
  figSol:()=>figTree({ root:{ kids:[
    { lab:'A', p:'\\tfrac12', kids:[{ lab:'T', p:'\\tfrac15', leaf:'\\tfrac{3}{30}' }, { lab:'T^{c}', p:'\\tfrac45', leaf:'\\tfrac{12}{30}', hi:'out' }] },
    { lab:'B', p:'\\tfrac12', kids:[{ lab:'T', p:'\\tfrac23', leaf:'\\tfrac{10}{30}', hi:'out' }, { lab:'T^{c}', p:'\\tfrac13', leaf:'\\tfrac{5}{30}' }] }] } }) },

/* ---- 2.2 Counting methods ------------------------------------------- */

{ id:'D2-11', module:'M2', type:'comb', src:'MT1 Q1 (PIN)',
  stem:'A door keypad has $12$ keys: the digits $0$ to $9$, a star key $*$ and a hash key $\\#$. An access code is a sequence of $5$ key presses, and a key may be used more than once. When a code is generated at random, every sequence is equally likely.',
  parts:['Find the probability that a random code uses five different keys.',
         'Find the probability that a random code contains at least one $\\#$.',
         'A user remembers that her code has exactly two $0$s, and that the other three keys differ from each other and from $0$. She remembers neither those three keys nor where any key goes. She tries one code that fits what she remembers, chosen at random. Find the probability that it opens the door.',
         'She then recalls that the three other keys are $*$, $\\#$ and $5$. She tries codes that fit, at random and never repeating one. Find the probability that the door opens within her first three tries.'],
  sol:'<b>Given.</b> $12$ keys, codes of length $5$ with repetition allowed, all $12^{5}$ sequences equally likely.<br>'
     +'<b>Find.</b> $P(\\text{five different keys})$, $P(\\text{at least one }\\#)$, the chance of one guess in (c), and the chance of three guesses in (d).<br>'
     +'<b>Method.</b> The order of the presses counts, so count sequences. With repetition the count is $12^{5}$. Without repetition it is $(12)_5$. “At least one” is the complement of “none”. In (c) and (d), count the codes that fit the memory and use one over that count per guess.<br>'
     +'<b>Solution — (a).</b> $|S|=12^{5}=248832$. A code with five different keys has $12$ choices for the first press, $11$ for the second, and so on:'
     +'$$P=\\frac{(12)_5}{12^{5}}=\\frac{12\\cdot11\\cdot10\\cdot9\\cdot8}{248832}=\\frac{95040}{248832}=\\frac{55}{144}=0.3819$$<br>'
     +'<b>Solution — (b).</b> A code with no $\\#$ uses $11$ keys in each position, $11^{5}=161051$ codes:'
     +'$$P(\\text{at least one }\\#)=1-\\frac{161051}{248832}=\\frac{87781}{248832}=0.3528$$<br>'
     +'<b>Solution — (c).</b> Choose the positions of the two $0$s: $\\binom52=10$ ways. Read the three remaining positions left to right. They take a key from the $11$ others, then one of the $10$ left, then one of the $9$ left. That gives $10\\cdot11\\cdot10\\cdot9=9900$ codes that fit, so one guess opens the door with probability $\\tfrac{1}{9900}$.<br>'
     +'<b>Solution — (d).</b> Now the code is an arrangement of $0,0,*,\\#,5$: $\\dfrac{5!}{2!}=60$ codes. Three different guesses cover three of the $60$ equally likely codes:'
     +'$$P(\\text{open within three tries})=\\frac{3}{60}=\\frac{1}{20}$$<br>'
     +'<b>Check.</b> In (d), the door stays shut after three tries with probability $\\tfrac{59}{60}\\cdot\\tfrac{58}{59}\\cdot\\tfrac{57}{58}=\\tfrac{57}{60}$, and $1-\\tfrac{57}{60}=\\tfrac{1}{20}$. In (a), a tree gives $1\\cdot\\tfrac{11}{12}\\cdot\\tfrac{10}{12}\\cdot\\tfrac{9}{12}\\cdot\\tfrac{8}{12}=\\tfrac{55}{144}$.',
  err:'Answering (b) with $5\\cdot\\tfrac{1}{12}=\\tfrac{5}{12}$. That adds the events “$\\#$ in position $i$” as if they were mutually exclusive. Codes with two or more $\\#$ keys are then counted more than once.',
  figSol:()=>figSlots({ rows:[
    { name:'\\text{all codes}', cells:[['12'],['12'],['12'],['12'],['12']], res:'=12^{5}=248832' },
    { name:'\\text{five different keys}', cells:[['12'],['11'],['10'],['9'],['8']], res:'=(12)_5=95040', c:'out' },
    { name:'\\text{no }\\#', cells:[['11'],['11'],['11'],['11'],['11']], res:'=11^{5}=161051', c:'h' }], rh:70, nameW:250 }) },

{ id:'D2-12', module:'M2', type:'comb', src:'MT1 Q2 (playlist)',
  stem:'A faculty forms a review panel of $6$ different people from $10$ mechanical, $8$ electrical, $5$ civil and $4$ chemical engineers. A panel is a set of people: the order does not count, because the members have no separate roles. The rule is that the panel holds exactly two mechanical engineers and no electrical engineer, or exactly two electrical engineers and no mechanical engineer. Every panel that keeps the rule is equally likely to be chosen.',
  parts:['How many panels keep the rule?',
         'Find the probability that the panel has exactly two mechanical engineers.',
         'Find the probability that the panel has exactly one civil engineer.',
         'Suppose the six seats were different roles instead, so that the order counts. How many panels would keep the rule, and would the answer to (b) change?'],
  sol:'<b>Given.</b> $10$ mechanical, $8$ electrical, $5$ civil and $4$ chemical engineers. Panels are unordered sets of $6$. The rule is (two mechanical, no electrical) or (two electrical, no mechanical). Every allowed panel is equally likely.<br>'
     +'<b>Find.</b> The number of allowed panels, $P(\\text{two mechanical})$, $P(\\text{one civil})$, and the ordered count.<br>'
     +'<b>Method.</b> Split by the case of the rule. The two cases cannot happen together, so their counts add. In each case the other four members come from the $5+4=9$ civil and chemical engineers.<br>'
     +'<b>Solution — (a).</b> Two mechanical and no electrical: $\\binom{10}{2}=45$ pairs and $\\binom94=126$ choices of the other four, so $45\\cdot126=5670$. Two electrical and no mechanical: $\\binom82=28$ and again $126$, so $28\\cdot126=3528$. In all,'
     +'$$5670+3528=9198$$<br>'
     +'<b>Solution — (b).</b> With equally likely panels, divide the counts:'
     +'$$P(\\text{two mechanical})=\\frac{5670}{9198}=\\frac{45}{73}$$<br>'
     +'<b>Solution — (c).</b> One civil and three chemical among the other four: $\\binom51\\binom43=20$ ways. This gives $45\\cdot20=900$ panels in the mechanical case and $28\\cdot20=560$ in the electrical case:'
     +'$$P(\\text{one civil})=\\frac{900+560}{9198}=\\frac{1460}{9198}=\\frac{10}{63}$$<br>'
     +'<b>Solution — (d).</b> Each set of $6$ people fills the six roles in $6!=720$ ways, so there are $9198\\cdot720=6622560$ ordered panels. The answer to (b) does not change: numerator and denominator both gain the factor $720$.<br>'
     +'<b>Check.</b> In both cases the other four members are any $4$ of the $9$ civil and chemical engineers. Of those $126$ choices, $20$ hold one civil engineer: $\\tfrac{20}{126}=\\tfrac{10}{63}$, as in (c).',
  err:'Choosing the other four members of the mechanical case as $\\binom{17}{4}$, from every engineer who is not mechanical. That lets electrical engineers in, which the rule forbids when two mechanical engineers are chosen.',
  figSol:()=>figTree({ labW:150, leafW:220, root:{ kids:[
    { lab:'\\text{2 mech.}', p:'5670', kids:[{ lab:'\\text{1 civil}', p:'45\\cdot 20', leaf:'900', hi:'out' }, { lab:'\\text{other}', p:null, leaf:'4770' }] },
    { lab:'\\text{2 elec.}', p:'3528', kids:[{ lab:'\\text{1 civil}', p:'28\\cdot 20', leaf:'560', hi:'out' }, { lab:'\\text{other}', p:null, leaf:'2968' }] }] } }) },

{ id:'D2-13', module:'M2', type:'comb', src:'MT1 Q2d (hand)',
  stem:'A card game uses a $36$-card deck: nine ranks ($6$, $7$, $8$, $9$, $10$, jack, queen, king, ace) in each of four suits. A hand is $5$ cards dealt from a well-shuffled deck, so every set of $5$ cards is equally likely. A four of a kind is a hand with all four cards of one rank and one card of another rank.',
  parts:['How many different hands are there?',
         'Find the probability of a four of a kind.',
         'A full house is three cards of one rank and two of another. Find its probability, and how many times as likely it is as a four of a kind.',
         'A student counts the four-of-a-kind deals in the order the cards arrive, gets $288\\cdot5!$, and divides by the answer to (a). Find the student’s value, name the error, and correct it with an ordered denominator.'],
  sol:'<b>Given.</b> $36$ cards, $9$ ranks of $4$ suits, hands of $5$ unordered cards, all equally likely.<br>'
     +'<b>Find.</b> $|S|$, $P(\\text{four of a kind})$, $P(\\text{full house})$ and the ratio, and the error in an ordered count.<br>'
     +'<b>Method.</b> A hand is a set, so count with combinations. Build a hand of a given type by the fundamental principle: choose the ranks, then the cards of each rank.<br>'
     +'<b>Solution — (a).</b> $|S|=\\binom{36}{5}=376992$.<br>'
     +'<b>Solution — (b).</b> Choose the rank of the four ($9$ ways) and take all four of its cards ($\\binom44=1$). The fifth card is any of the $32$ cards of the other ranks. That is $9\\cdot32=288$ hands:'
     +'$$P(\\text{four of a kind})=\\frac{288}{376992}=\\frac{1}{1309}$$<br>'
     +'<b>Solution — (c).</b> The rank of the three: $9$ ways, then $\\binom43=4$ cards. The rank of the two: $8$ ways, then $\\binom42=6$ cards. That is $9\\cdot4\\cdot8\\cdot6=1728$ hands:'
     +'$$P(\\text{full house})=\\frac{1728}{376992}=\\frac{6}{1309}$$'
     +'A full house is $6$ times as likely as a four of a kind.<br>'
     +'<b>Solution — (d).</b> The student’s value is $\\tfrac{288\\cdot120}{376992}=\\tfrac{34560}{376992}=\\tfrac{120}{1309}=0.09167$. The numerator counts ordered deals and the denominator unordered hands, so every hand is counted $5!$ times on top and once below. With ordered deals on both sides, $(36)_5=36\\cdot35\\cdot34\\cdot33\\cdot32=45239040$ and'
     +'$$\\frac{34560}{45239040}=\\frac{1}{1309}$$<br>'
     +'<b>Check.</b> The corrected ordered count in (d) gives the same $\\tfrac{1}{1309}$ as the unordered count in (b). It must, because both sides of the ratio are counted the same way.',
  err:'Choosing the fifth card as one of the $8$ other ranks, which gives $72$ hands. The fifth card also has a suit, so it is one of $8\\cdot4=32$ cards.',
  figSol:()=>figSlots({ rows:[
    { name:'\\text{four of a kind}', cells:[['9','\\text{rank}'],['1','\\binom44'],['32','\\text{fifth card}']], res:'=288', c:'out' },
    { name:'\\text{full house}', cells:[['9','\\text{rank}'],['4','\\binom43'],['8','\\text{rank}'],['6','\\binom42']], res:'=1728', c:'h' },
    { name:'\\text{all hands}', cells:[['\\binom{36}{5}','']], res:'=376992' }], bw:78, nameW:230 }) },

{ id:'D2-14', module:'M2', type:'comb', src:'YG P2.2.1',
  stem:'A machine fills a pack with $8$ candies. Each candy is one of six colours (red, orange, yellow, green, blue, purple), each colour equally likely, independently of every other candy. A pack is recorded as the sequence of its colours in filling order.',
  parts:['How many sequences are there, and why are they equally likely?',
         'Find the probability that a pack holds only red and blue candies.',
         'Find the probability that a pack has no red candy.',
         'Find the probability that all eight candies have the same colour, and the probability that the first three candies have three different colours.'],
  sol:'<b>Given.</b> $8$ candies, $6$ equally likely colours each, independent candies.<br>'
     +'<b>Find.</b> The number of sequences, and the probabilities of four events.<br>'
     +'<b>Method.</b> Ordered sampling with replacement gives $6^{8}$ sequences. Each has probability $(\\tfrac16)^{8}$ by independence, so they are equally likely and $P(A)=|A|/6^{8}$.<br>'
     +'<b>Solution — (a).</b> Each of the $8$ positions takes one of $6$ colours: $6^{8}=1679616$ sequences, each with probability $(\\tfrac16)^{8}$.<br>'
     +'<b>Solution — (b).</b> Each position takes one of $2$ colours:'
     +'$$P=\\frac{2^{8}}{6^{8}}=\\left(\\frac13\\right)^{8}=\\frac{1}{6561}$$<br>'
     +'<b>Solution — (c).</b> Each position takes one of the $5$ other colours:'
     +'$$P(\\text{no red})=\\frac{5^{8}}{6^{8}}=\\frac{390625}{1679616}=0.2326$$<br>'
     +'<b>Solution — (d).</b> One sequence per colour has all eight the same: $\\tfrac{6}{6^{8}}=\\tfrac{1}{279936}$. For the first three, only those positions matter: $\\tfrac{6\\cdot5\\cdot4}{6^{3}}=\\tfrac{120}{216}=\\tfrac59$.<br>'
     +'<b>Check.</b> A tree for the first three candies: any colour, then a new one with probability $\\tfrac56$, then another new one with $\\tfrac46$. The product $\\tfrac56\\cdot\\tfrac46=\\tfrac{20}{36}=\\tfrac59$ agrees with (d).',
  err:'Counting packs as unordered colour mixtures and dividing. Mixtures are not equally likely: all eight red has one sequence, four red and four blue has $\\binom84=70$.',
  figSol:()=>figSlots({ rows:[
    { name:'\\text{all packs}', cells:[['6','\\text{candy 1}'],['6','\\text{candy 2}'],['\\cdots',''],['6','\\text{candy 8}']], res:'=6^{8}=1679616' },
    { name:'\\text{red or blue only}', cells:[['2'],['2'],['\\cdots'],['2']], res:'=2^{8}=256', c:'in' },
    { name:'\\text{no red}', cells:[['5'],['5'],['\\cdots'],['5']], res:'=5^{8}=390625', c:'out' }], rh:84, nameW:240 }) },

{ id:'D2-15', module:'M2', type:'comb', src:'YG P2.2.3',
  stem:'A tray holds $16$ capacitors: four of each of four ratings, in random order. A technician takes the first four from the tray, so every set of $4$ capacitors is equally likely.',
  parts:['Find the probability that the four capacitors all have the same rating.',
         'Find the probability that they have four different ratings.',
         'Find the probability that they are two of one rating and two of another.',
         'Find the answer to (b) a second way, as a without-replacement tree in the order the capacitors are taken. Say why the two routes must agree.'],
  sol:'<b>Given.</b> $16$ capacitors, $4$ ratings of $4$ each, a random set of $4$.<br>'
     +'<b>Find.</b> The probabilities of three patterns of ratings, and a second route to (b).<br>'
     +'<b>Method.</b> All $\\binom{16}{4}=1820$ sets are equally likely. Count the sets of each pattern: choose the ratings, then the capacitors of each rating.<br>'
     +'<b>Solution — (a).</b> Choose the rating ($4$ ways) and all its capacitors ($\\binom44=1$):'
     +'$$P=\\frac{4}{1820}=\\frac{1}{455}$$<br>'
     +'<b>Solution — (b).</b> One capacitor of each rating, $4$ choices each:'
     +'$$P=\\frac{4^{4}}{1820}=\\frac{256}{1820}=\\frac{64}{455}$$<br>'
     +'<b>Solution — (c).</b> Choose the two ratings ($\\binom42=6$) and two capacitors of each ($\\binom42^{2}=36$):'
     +'$$P=\\frac{6\\cdot36}{1820}=\\frac{216}{1820}=\\frac{54}{455}$$<br>'
     +'<b>Solution — (d).</b> The first capacitor can be anything. The second must avoid its rating, $12$ of the $15$ left. The third has $8$ of $14$ and the fourth $4$ of $13$:'
     +'$$\\frac{16}{16}\\cdot\\frac{12}{15}\\cdot\\frac{8}{14}\\cdot\\frac{4}{13}=\\frac{384}{2730}=\\frac{64}{455}$$'
     +'Both routes describe the same random draw: the ordered tree counts each set $4!$ times on top and on the bottom.<br>'
     +'<b>Check.</b> The five patterns account for every set. Four alike give $4$, three and one $192$, two and two $216$, two, one and one $1152$, and all different $256$. They add to $1820$.',
  err:'Writing $\\tfrac{4}{16}\\cdot\\tfrac{3}{15}\\cdot\\tfrac{2}{14}\\cdot\\tfrac{1}{13}$ $=\\tfrac{1}{1820}$ for (a). That is the probability of four of one named rating. Any of the four ratings will do, so multiply by $4$.',
  figSol:()=>figBars({ ks:[1,2,3,4,5], ps:[4,192,216,1152,256], ymax:1300, yticks:[0,400,800], ytickfmt:v=>String(v), yname:'\\text{sets}', xname:'',
    names:['4','3+1','2+2','2+1+1','1+1+1+1'], key:k=>({1:'in',3:'h',5:'out'})[k]||null,
    lab:k=>['4','192','216','1152','256'][k-1], legend:[['in','(a) all alike'],['h','(c) two and two'],['out','(b) all different']] }) },

{ id:'D2-16', module:'M2', type:'comb', src:'YG P2.2.4',
  stem:'Six cards are dealt from a standard well-shuffled $52$-card deck, so every set of $6$ cards is equally likely. The deck has $26$ red cards and $12$ face cards (jack, queen and king of each suit), and $6$ of the face cards are red. Let $R$ be the event that the hand has only red cards and $F$ the event that it has only face cards.',
  parts:['Find $P(R)$.',
         'Find $P(F)$.',
         'Find $P(R\\mid F)$, the probability that a hand of only face cards has only red cards.',
         'Are $R$ and $F$ independent? Give the test.'],
  sol:'<b>Given.</b> Hands of $6$ from $52$, all $\\binom{52}{6}=20358520$ equally likely. The deck has $26$ red cards, $12$ face cards and $6$ red face cards.<br>'
     +'<b>Find.</b> $P(R)$, $P(F)$, $P(R\\mid F)$ and an independence test.<br>'
     +'<b>Method.</b> Count the hands of each event with combinations and divide by $\\binom{52}{6}$. A conditional probability counts inside the condition.<br>'
     +'<b>Solution — (a).</b> All six cards from the $26$ red ones:'
     +'$$P(R)=\\frac{\\binom{26}{6}}{\\binom{52}{6}}=\\frac{230230}{20358520}=\\frac{253}{22372}=0.01131$$<br>'
     +'<b>Solution — (b).</b> All six from the $12$ face cards:'
     +'$$P(F)=\\frac{\\binom{12}{6}}{\\binom{52}{6}}=\\frac{924}{20358520}=\\frac{33}{727090}$$<br>'
     +'<b>Solution — (c).</b> $R\\cap F$ asks for six red face cards, and there are exactly $6$: one hand. Inside $F$ there are $924$ hands:'
     +'$$P(R\\mid F)=\\frac{1}{924}=0.001082$$<br>'
     +'<b>Solution — (d).</b> Independence would need $P(R\\mid F)=P(R)$. Here $0.001082\\ne0.01131$, so $R$ and $F$ are not independent. Knowing that every card is a face card leaves only the $6$ red face cards for an all-red hand.<br>'
     +'<b>Check.</b> A without-replacement tree for (a): $\\tfrac{26}{52}\\cdot\\tfrac{25}{51}\\cdot\\tfrac{24}{50}\\cdot\\tfrac{23}{49}\\cdot\\tfrac{22}{48}\\cdot\\tfrac{21}{47}=\\tfrac{253}{22372}$.',
  err:'Answering (c) with $\\binom66/\\binom{52}{6}$, which is $P(R\\cap F)$. Given $F$, the hand is one of the $924$ face-card hands, so $924$ is the denominator.',
  figSol:()=>figSlots({ rows:[
    { name:'S', cells:[['\\binom{52}{6}','']], res:'=20358520' },
    { name:'R', cells:[['\\binom{26}{6}','']], res:'=230230', c:'in' },
    { name:'F', cells:[['\\binom{12}{6}','']], res:'=924', c:'mid' },
    { name:'R\\cap F', cells:[['\\binom{6}{6}','']], res:'=1\\qquad P(R\\mid F)=\\tfrac{1}{924}', c:'out' }], bw:84, rh:66, nameW:300 }) },

{ id:'D2-17', module:'M2', type:'comb', src:'YG P2.2.6',
  stem:'A sensor tag stores a word of $7$ bits, each $0$ or $1$.',
  parts:['How many different tags are there?',
         'How many tags have exactly three $1$s? Explain why the count is a combination and not a permutation.',
         'A tag with exactly three $1$s is chosen at random, all such tags equally likely. Find the probability that its first bit is $1$.',
         'A newer tag stores $7$ symbols, each $0$, $1$ or $2$. How many such tags have exactly three $0$s, two $1$s and two $2$s?'],
  sol:'<b>Given.</b> Words of length $7$, binary in (a)–(c) and ternary in (d).<br>'
     +'<b>Find.</b> Four counts and one probability.<br>'
     +'<b>Method.</b> A word is fixed by the positions of its symbols. Choosing the positions of identical symbols is a combination. With three kinds of symbol it is the multinomial coefficient.<br>'
     +'<b>Solution — (a).</b> Each bit has $2$ values: $2^{7}=128$ tags.<br>'
     +'<b>Solution — (b).</b> Choose the $3$ positions that hold a $1$:'
     +'$$\\binom73=35$$'
     +'The $1$s are identical, so the order in which their positions are chosen does not matter. The ordered count $(7)_3=210$ lists each tag $3!=6$ times.<br>'
     +'<b>Solution — (c).</b> With a $1$ in the first position, the other two $1$s take $2$ of the remaining $6$ positions, $\\binom62=15$ ways:'
     +'$$P(\\text{first bit is }1)=\\frac{15}{35}=\\frac37$$<br>'
     +'<b>Solution — (d).</b> The multinomial coefficient:'
     +'$$\\frac{7!}{3!\\,2!\\,2!}=\\frac{5040}{24}=210$$<br>'
     +'<b>Check.</b> In (d), place the $0$s ($\\binom73=35$ ways), then the $1$s among the $4$ positions left ($\\binom42=6$): $35\\cdot6=210$. In (c), the three $1$s spread evenly over the $7$ positions by symmetry, so each position holds a $1$ with probability $\\tfrac37$.',
  err:'Answering (b) with $(7)_3=210$. That counts ordered choices of three positions. The three $1$s are identical, so each tag is counted $3!=6$ times.',
  figSol:()=>figBars({ ks:[0,1,2,3,4,5,6,7], ps:[1,7,21,35,35,21,7,1], ymax:42, yticks:[0,10,20,30,40], ytickfmt:v=>String(v),
    yname:'\\text{tags}', xname:'\\text{number of 1s}', key:k=>k===3 ? 'out' : null, lab:k=>k===3 ? '\\binom73=35' : null,
    legend:[['out','tags with three ones']] }) },

{ id:'D2-18', module:'M2', type:'comb', src:'YG P2.2.8',
  stem:'A test lab has $10$ engineers and $6$ technicians. A shift crew assigns four engineers to four different stations (power, thermal, vibration and control), one technician as supervisor, and one standby person.',
  parts:['The standby must be one of the engineers not assigned to a station. How many crews are possible? Say which choice needs an ordered count, and why.',
         'The rule changes: the standby may be anyone not already in the crew. How many crews are possible now?',
         'Under the rule of (a), a crew is chosen at random, every crew equally likely. Find the probability that engineer $E_1$ is assigned to a station.',
         'Under the same rule, find the probability that $E_1$ is in the crew at all.'],
  sol:'<b>Given.</b> $10$ engineers, $6$ technicians, four distinct stations, one supervisor, one standby.<br>'
     +'<b>Find.</b> Two counts and two probabilities.<br>'
     +'<b>Method.</b> The stations are different jobs, so filling them is an ordered selection, $(10)_4$. The supervisor and the standby are single choices. Multiply by the fundamental principle.<br>'
     +'<b>Solution — (a).</b> The stations are different jobs, so the order of the four engineers counts: $(10)_4=5040$. Then the supervisor, $6$ ways, and the standby, one of the $6$ engineers left:'
     +'$$5040\\cdot6\\cdot6=181440$$<br>'
     +'<b>Solution — (b).</b> The standby is any of the $16-5=11$ people not yet chosen:'
     +'$$5040\\cdot6\\cdot11=332640$$<br>'
     +'<b>Solution — (c).</b> The station assignments without $E_1$ number $(9)_4=3024$:'
     +'$$P(E_1\\text{ at a station})=1-\\frac{3024}{5040}=\\frac25$$<br>'
     +'<b>Solution — (d).</b> $E_1$ is the standby when he is not at a station and is picked from the $6$ engineers left: $\\tfrac35\\cdot\\tfrac16=\\tfrac{1}{10}$. So'
     +'$$P(E_1\\text{ in the crew})=\\frac25+\\frac{1}{10}=\\frac12$$<br>'
     +'<b>Check.</b> The five engineers of a crew, four at stations and the standby, are a random set of $5$ of the $10$. So $E_1$ is among them with probability $\\tfrac{5}{10}=\\tfrac12$, as in (d).',
  err:'Counting the stations with $\\binom{10}{4}=210$. The four stations are different jobs, so the same four engineers in another assignment is another crew.',
  figSol:()=>figSlots({ rows:[
    { name:'\\text{rule (a)}', cells:[['10','\\text{power}'],['9','\\text{thermal}'],['8','\\text{vibr.}'],['7','\\text{control}'],['6','\\text{superv.}'],['6','\\text{standby}']], res:'=181440', c:'out' },
    { name:'\\text{rule (b)}', cells:[['10'],['9'],['8'],['7'],['6'],['11','\\text{standby}']], res:'=332640', c:'h' }], bw:58, gap:26, nameW:170 }) },

{ id:'D2-19', module:'M2', type:'comb', src:'YG P2.2.11',
  stem:'A flight crew needs one pilot, two navigators and two mechanics. The pool has $2$ pilots, $5$ navigators, $4$ mechanics and one cross-trained member $X$. Member $X$ can serve as a navigator or as a mechanic, but not as both. Two navigators do the same job, and so do two mechanics, so their order does not count.',
  parts:['How many crews leave $X$ out?',
         'How many crews are possible in all? Split the count by the job $X$ does.',
         'A student treats $X$ as a sixth navigator and a fifth mechanic, and gets $2\\binom62\\binom52=300$. How many of those $300$ selections are not real crews, and why?',
         'A crew is chosen at random from all possible crews. Find the probability that $X$ is in it.'],
  sol:'<b>Given.</b> $2$ pilots, $5$ navigators, $4$ mechanics, and $X$ who can fill one navigator or one mechanic seat.<br>'
     +'<b>Find.</b> Crews without $X$, all crews, the error in the count $300$, and $P(X\\text{ in the crew})$.<br>'
     +'<b>Method.</b> Split by the job of $X$: out, navigator, mechanic. The cases cannot happen together, so the counts add. Inside each case, choose each job with a combination.<br>'
     +'<b>Solution — (a).</b> $2\\binom52\\binom42=2\\cdot10\\cdot6=120$.<br>'
     +'<b>Solution — (b).</b> $X$ as a navigator: $2\\binom51\\binom42=60$. $X$ as a mechanic: $2\\binom52\\binom41=80$. In all,'
     +'$$120+60+80=260$$<br>'
     +'<b>Solution — (c).</b> The student’s count lets $X$ be picked in both pools at once: $2\\binom51\\binom41=40$ selections that name $X$ twice and hold only four people. These are not crews, and $300-40=260$.<br>'
     +'<b>Solution — (d).</b> $X$ is in $60+80=140$ of the $260$ equally likely crews:'
     +'$$P(X\\text{ in the crew})=\\frac{140}{260}=\\frac{7}{13}$$<br>'
     +'<b>Check.</b> Removing the $40$ impossible selections from the student’s $300$ leaves $260$, the total of (b) found by the case split.',
  err:'Adding the cases without checking that they cannot overlap, or, as in (c), putting $X$ in two pools at once. A case split by the job $X$ does counts every crew exactly once.',
  figSol:()=>figTree({ labW:150, leafW:220, root:{ kids:[
    { lab:'X\\text{ out}', p:null, leaf:'2\\binom52\\binom42=120' },
    { lab:'X\\text{ navigator}', p:null, leaf:'2\\binom51\\binom42=60', hi:'out' },
    { lab:'X\\text{ mechanic}', p:null, leaf:'2\\binom52\\binom41=80', hi:'out' }] } }) },

{ id:'D2-20', module:'M2', type:'comb', src:'YG P2.2.12',
  stem:'A scratch card has a row of $10$ covered boxes, and $3$ of them hide a star. The stars are placed at random, so whatever boxes a player picks, every set of $3$ star positions is equally likely. The player scratches a set of boxes of her choice.',
  parts:['On the basic game she scratches $3$ boxes and wins if all three show a star. Find the probability that she wins, and say why the count is unordered.',
         'The designer wants the basic game, still with $3$ stars and $3$ scratched boxes, to pay with probability at most $0.005$. Find the smallest number of boxes that does it.',
         'On the bonus game she scratches $4$ of the $10$ boxes and wins if all three stars are among them. Find the probability that she wins.',
         'The bonus game also pays a small prize when exactly two of the four scratched boxes show a star. Find its probability.'],
  sol:'<b>Given.</b> $10$ boxes and $3$ stars at random positions. She scratches $3$ boxes in (a) and (b), and $4$ in (c) and (d).<br>'
     +'<b>Find.</b> $P(\\text{win})$ in the basic game, the smallest number of boxes for $0.005$, and two probabilities in the bonus game.<br>'
     +'<b>Method.</b> Fix the scratched boxes. The random object is the set of star positions, and all $\\binom{n}{3}$ of them are equally likely. Count the star sets that give each result and divide.<br>'
     +'<b>Solution — (a).</b> One star set of the $\\binom{10}{3}=120$ matches the three scratched boxes:'
     +'$$P(\\text{win})=\\frac{1}{120}$$'
     +'The order of scratching does not change which boxes are open, so both the star positions and the scratched boxes are sets.<br>'
     +'<b>Solution — (b).</b> With $n$ boxes the basic game pays with probability $1/\\binom{n}{3}$, so it needs $\\binom{n}{3}\\ge200$. The count grows with $n$: $\\binom{11}{3}=165$ is too small and $\\binom{12}{3}=220$ is enough. So'
     +'$$n=12,\\qquad P(\\text{win})=\\frac{1}{220}=0.004545$$<br>'
     +'<b>Solution — (c).</b> All three stars must lie among the four scratched boxes, which leaves $\\binom43=4$ star sets:'
     +'$$P(\\text{win})=\\frac{4}{120}=\\frac{1}{30}$$<br>'
     +'<b>Solution — (d).</b> Two stars among the four scratched boxes ($\\binom42=6$ ways) and the third among the $6$ boxes left closed ($6$ ways):'
     +'$$P(\\text{two stars})=\\frac{6\\cdot6}{120}=\\frac{36}{120}=\\frac{3}{10}$$<br>'
     +'<b>Check.</b> Count the other way: fix the stars and let the $4$ scratched boxes be the random set, one of $\\binom{10}{4}=210$. All three stars are scratched in $\\binom33\\binom71=7$ sets and exactly two in $\\binom32\\binom72=63$ sets: $\\tfrac{7}{210}=\\tfrac{1}{30}$ and $\\tfrac{63}{210}=\\tfrac{3}{10}$. In (a), a without-replacement tree gives $\\tfrac{3}{10}\\cdot\\tfrac29\\cdot\\tfrac18=\\tfrac{1}{120}$.',
  err:'Writing (a) as $\\left(\\tfrac{3}{10}\\right)^{3}=0.027$, as if every scratch were made on the full row again. The boxes are scratched without replacement: $\\tfrac{3}{10}\\cdot\\tfrac29\\cdot\\tfrac18=\\tfrac{1}{120}$.',
  figSol:()=>figBars({ ks:[0,1,2,3], ps:[20,60,36,4], ymax:72, yticks:[0,20,40,60], ytickfmt:v=>String(v),
    yname:'\\text{star sets}', xname:'\\text{stars among the 4 scratched boxes}', key:k=>({2:'h',3:'out'})[k]||null,
    lab:k=>['20','60','36','4'][k], legend:[['out','(c) all three stars'],['h','(d) exactly two']] }) },

/* ---- 2.3 Independent trials ----------------------------------------- */

{ id:'D2-21', module:'M2', type:'binomial', src:'YG P2.3.1',
  stem:'A transmitter sends a code word of $6$ bits. Each bit is $1$ with probability $\\tfrac13$ and $0$ with probability $\\tfrac23$, independently of every other bit.',
  parts:['Find the probability of the code word $001010$.',
         'Find the probability that a code word has exactly three $1$s. State the three conditions the binomial formula needs, and why they hold here.',
         'Find the probability that a code word has at least one $1$.',
         'Find the most likely number of $1$s and its probability, and compare it with $np$.'],
  sol:'<b>Given.</b> $n=6$ independent bits, each $1$ with probability $p=\\tfrac13$.<br>'
     +'<b>Find.</b> $P(001010)$, $P(K=3)$, $P(K\\ge1)$ and the most likely value of $K$, the number of $1$s.<br>'
     +'<b>Method.</b> One sequence with $k$ ones has probability $p^{k}(1-p)^{n-k}$, and $\\binom nk$ sequences have $k$ ones. “At least one” is the complement of “none”.<br>'
     +'<b>Solution — (a).</b> The word has two $1$s and four $0$s:'
     +'$$P(001010)=\\left(\\tfrac13\\right)^{2}\\left(\\tfrac23\\right)^{4}=\\frac{16}{729}$$<br>'
     +'<b>Solution — (b).</b> The binomial formula needs a fixed number of trials ($6$ bits), mutually independent trials (given), and one common $p$ (every bit has $\\tfrac13$). All three hold:'
     +'$$P(K=3)=\\binom63\\left(\\tfrac13\\right)^{3}\\left(\\tfrac23\\right)^{3}=20\\cdot\\frac{8}{729}=\\frac{160}{729}$$<br>'
     +'<b>Solution — (c).</b> No $1$ at all has probability $(\\tfrac23)^{6}=\\tfrac{64}{729}$:'
     +'$$P(K\\ge1)=1-\\frac{64}{729}=\\frac{665}{729}$$<br>'
     +'<b>Solution — (d).</b> In units of $\\tfrac{1}{729}$ the PMF is $64,192,240,160,60,12,1$ for $k=0,\\dots,6$. The largest is $k=2$:'
     +'$$P(K=2)=\\frac{240}{729}=\\frac{80}{243}$$'
     +'This is $np=6\\cdot\\tfrac13=2$.<br>'
     +'<b>Check.</b> The seven PMF values add to $\\tfrac{64+192+240+160+60+12+1}{729}=1$.',
  err:'Answering (b) with $(\\tfrac13)^{3}(\\tfrac23)^{3}=\\tfrac{8}{729}$, the probability of one word such as $111000$. There are $\\binom63=20$ words with three $1$s.',
  figSol:()=>figBars({ ks:[0,1,2,3,4,5,6], ps:[64,192,240,160,60,12,1].map(v=>v/729), ymax:0.46, yticks:[0,0.1,0.2,0.3,0.4],
    xname:'k\\text{ (number of 1s)}', yname:'P(K=k)', key:k=>k===2 ? 'out' : k===3 ? 'in' : null,
    lab:k=>k===2 ? '\\tfrac{240}{729}' : k===3 ? '\\tfrac{160}{729}' : null,
    legend:[['out','most likely, $k=2$'],['in','(b) $k=3$']] }) },

{ id:'D2-22', module:'M2', type:'binomial', src:'YG P2.3.2',
  stem:'A club has won its league $9$ times in the last $36$ seasons. Model each season as an independent trial in which the club wins the title with probability $p=\\tfrac14$.',
  parts:['Under the model, find the probability that the club wins the title in each of five given seasons.',
         'Find the probability that it wins at least $7$ of $8$ given seasons.',
         'Find the probability that it wins no title in $8$ seasons.',
         'The club in fact won $7$ of its last $8$ seasons. Which assumptions of the binomial model does this cast doubt on, and why?'],
  sol:'<b>Given.</b> Independent seasons, each won with probability $p=\\tfrac{9}{36}=\\tfrac14$.<br>'
     +'<b>Find.</b> $P(5\\text{ in a row})$, $P(K\\ge 7)$ and $P(K=0)$ for $n=8$, and a judgement of the model.<br>'
     +'<b>Method.</b> A run of given seasons is one sequence, a product. A number of wins in $8$ seasons is binomial with $n=8$ and $p=\\tfrac14$.<br>'
     +'<b>Solution — (a).</b> $$\\left(\\tfrac14\\right)^{5}=\\frac{1}{1024}$$<br>'
     +'<b>Solution — (b).</b> Add the terms for $7$ and $8$ wins:'
     +'$$P(K\\ge7)=\\binom87\\left(\\tfrac14\\right)^{7}\\tfrac34+\\left(\\tfrac14\\right)^{8}=\\frac{24}{65536}+\\frac{1}{65536}=\\frac{25}{65536}=0.0003815$$<br>'
     +'<b>Solution — (c).</b> $$P(K=0)=\\left(\\tfrac34\\right)^{8}=\\frac{6561}{65536}=0.1001$$<br>'
     +'<b>Solution — (d).</b> Under the model, $7$ or more titles in $8$ seasons has probability $0.0003815$. That casts doubt on one common $p$, since a club’s strength changes with its squad. It also casts doubt on independence, since a strong squad stays strong for several seasons. The data do not prove the model wrong, but they make it hard to believe.<br>'
     +'<b>Check.</b> The rest of the distribution: $P(K\\le 6)=1-\\tfrac{25}{65536}=\\tfrac{65511}{65536}$.',
  err:'Answering (b) with $(\\tfrac14)^{7}\\tfrac34=\\tfrac{3}{65536}$, a single sequence. There are $\\binom87=8$ sequences with seven wins, and eight wins must be added.',
  figSol:()=>{ const b = [6561,17496,20412,13608,5670,1512,252,24,1];
    return figBars({ ks:[0,1,2,3,4,5,6,7,8], ps:b.map(v=>v/65536), ymax:0.4, yticks:[0,0.1,0.2,0.3,0.4],
      xname:'k\\text{ (titles in 8 seasons)}', yname:'P(K=k)', key:k=>k===0 ? 'in' : k>=7 ? 'out' : null,
      lab:k=>k===0 ? '0.1001' : k===7 ? '\\tfrac{25}{65536}\\quad(k\\ge 7)' : null,
      legend:[['in','(c) no title'],['out','(b) $k\\ge 7$']] }); } },

{ id:'D2-23', module:'M2', type:'binomial', src:'YG P2.3.3',
  stem:'Each morning a commuter’s bus is early ($E$) with probability $\\tfrac14$, on time ($O$) with probability $\\tfrac58$, or late ($L$) with probability $\\tfrac18$. Mornings are independent of each other. She records $6$ mornings.',
  parts:['Find the probability of the record $E\\,O\\,O\\,L\\,O\\,E$, in that order.',
         'Find the probability of $2$ early, $3$ on-time and $1$ late morning in any order. Name the coefficient you use.',
         'Find the probability of exactly one late morning, and explain why the number of late mornings is binomial.',
         'Find the probability that the number of early mornings equals the number of late mornings.'],
  sol:'<b>Given.</b> $6$ independent mornings with $P(E)=\\tfrac14$, $P(O)=\\tfrac58$, $P(L)=\\tfrac18$.<br>'
     +'<b>Find.</b> One sequence, one multinomial probability, one binomial probability, and $P(N_E=N_L)$.<br>'
     +'<b>Method.</b> A sequence is a product. A count of each outcome takes the multinomial coefficient $\\tfrac{n!}{n_E!\\,n_O!\\,n_L!}$ times one sequence. Merging outcomes into “late” and “not late” gives a binomial.<br>'
     +'<b>Solution — (a).</b> $$\\left(\\tfrac14\\right)^{2}\\left(\\tfrac58\\right)^{3}\\tfrac18=\\frac{125}{65536}$$<br>'
     +'<b>Solution — (b).</b> The multinomial coefficient counts the sequences: $\\tfrac{6!}{2!\\,3!\\,1!}=60$. So'
     +'$$P=60\\cdot\\frac{125}{65536}=\\frac{7500}{65536}=\\frac{1875}{16384}=0.1144$$<br>'
     +'<b>Solution — (c).</b> Each morning is late with probability $\\tfrac18$ or not with $\\tfrac78$. With $6$ independent mornings and one common $p$, the number of late mornings is binomial:'
     +'$$P(N_L=1)=6\\cdot\\tfrac18\\left(\\tfrac78\\right)^{5}=\\frac{50421}{131072}=0.3847$$<br>'
     +'<b>Solution — (d).</b> Add over $k=N_E=N_L=0,1,2,3$, with the rest on time. In units of $\\tfrac{1}{262144}$ the four terms are $15625$, $37500$, $9000$ and $160$. For example $k=1$ gives $\\tfrac{6!}{1!\\,1!\\,4!}\\cdot\\tfrac14\\cdot\\tfrac18\\left(\\tfrac58\\right)^{4}=30\\cdot\\tfrac{625}{131072}$. So'
     +'$$P(N_E=N_L)=\\frac{62285}{262144}=0.2376$$<br>'
     +'<b>Check.</b> In (b), place the late morning ($6$ ways) and then the two early ones among the $5$ left ($\\binom52=10$): $6\\cdot10=60$.',
  err:'Using $\\binom62$ alone in (b), which places the early mornings but leaves the late one unplaced. The late morning then has $4$ places: $15\\cdot4=60$.',
  figSol:()=>figBars({ ks:[0,1,2,3], ps:[15625,37500,9000,160].map(v=>v/262144), ymax:0.2, yticks:[0,0.05,0.1,0.15,0.2],
    xname:'k=N_E=N_L', yname:'P(N_E=N_L=k)', key:()=> 'out',
    lab:k=>['\\tfrac{15625}{262144}','\\tfrac{37500}{262144}','\\tfrac{9000}{262144}','\\tfrac{160}{262144}'][k],
    legend:[['out','sum $=0.2376$']] }) },

{ id:'D2-24', module:'M2', type:'binomial', src:'YG P2.3.4',
  stem:'Two equally strong teams meet in a best-of-three series. In each game the host wins with probability $p>\\tfrac12$, independently of the other games. Team $H$ hosts games $1$ and $3$, and team $V$ hosts game $2$. The series stops as soon as one team has won two games.',
  parts:['Draw the tree of the series for $p=\\tfrac23$, and find the probability $P(H)$ that team $H$ wins it.',
         'For $p=\\tfrac23$, find the probability that the series needs all three games.',
         'Show that $P(H)=2p-3p^{2}+2p^{3}$, and that $P(H)<p$ for $\\tfrac12<p<1$. What happens at $p=1$?',
         'Explain why the binomial formula does not give $P(H)$, even though the games are independent.'],
  sol:'<b>Given.</b> Games are independent, and the host wins with probability $p$. Team $H$ hosts games $1$ and $3$.<br>'
     +'<b>Find.</b> $P(H)$ at $p=\\tfrac23$, $P(\\text{three games})$, $P(H)$ for a general $p$ and its endpoint $p=1$, and why the binomial fails.<br>'
     +'<b>Method.</b> A tree of games that stops when a team has two wins. In game $2$ team $H$ is the visitor, so it wins that game with probability $1-p$.<br>'
     +'<b>Solution — (a).</b> $H$ wins game $1$ with probability $\\tfrac23$, game $2$ with $\\tfrac13$ and game $3$ with $\\tfrac23$. Its winning paths are $WW$, $WLW$ and $LWW$:'
     +'$$P(H)=\\frac23\\cdot\\frac13+\\frac23\\cdot\\frac23\\cdot\\frac23+\\frac13\\cdot\\frac13\\cdot\\frac23=\\frac{6}{27}+\\frac{8}{27}+\\frac{2}{27}=\\frac{16}{27}$$<br>'
     +'<b>Solution — (b).</b> A third game is needed when the first two are split:'
     +'$$P(\\text{three games})=\\frac23\\cdot\\frac23+\\frac13\\cdot\\frac13=\\frac59$$<br>'
     +'<b>Solution — (c).</b> The same three paths with a general $p$:'
     +'$$P(H)=p(1-p)+p\\cdot p\\cdot p+(1-p)(1-p)p=2p-3p^{2}+2p^{3}$$'
     +'Then $P(H)-p=p-3p^{2}+2p^{3}=p(1-p)(1-2p)$. For $\\tfrac12<p<1$ the factors $p$ and $1-p$ are positive and $1-2p$ is negative, so $P(H)<p$. The series gives $H$ less of an edge than one home game. At $p=1$ the factor $1-p$ is zero and $P(H)=p=1$: the host always wins, so $H$ takes games $1$ and $3$.<br>'
     +'<b>Solution — (d).</b> The binomial formula needs one common $p$. Here $H$ wins a game with probability $p$, then $1-p$, then $p$. The number of games is not fixed either, because the series can stop after two.<br>'
     +'<b>Check.</b> Put $p=\\tfrac23$ in the formula of (c): $\\tfrac43-\\tfrac43+\\tfrac{16}{27}=\\tfrac{16}{27}$, as in (a).',
  err:'Writing $P(H)=p^{2}+2p^{2}(1-p)$, the binomial answer with one common $p$, which gives $\\tfrac{20}{27}$ at $p=\\tfrac23$. In game $2$ team $H$ is the visitor and wins with probability $1-p$.',
  figSol:()=>figTree({ dy:60, labW:50, leafW:110, root:{ kids:[
    { lab:'W', p:'\\tfrac23', kids:[
      { lab:'W', p:'\\tfrac13', leaf:'\\tfrac{6}{27}', hi:'out' },
      { lab:'L', p:'\\tfrac23', kids:[{ lab:'W', p:'\\tfrac23', leaf:'\\tfrac{8}{27}', hi:'out' }, { lab:'L', p:'\\tfrac13', leaf:'\\tfrac{4}{27}' }] }] },
    { lab:'L', p:'\\tfrac13', kids:[
      { lab:'W', p:'\\tfrac13', kids:[{ lab:'W', p:'\\tfrac23', leaf:'\\tfrac{2}{27}', hi:'out' }, { lab:'L', p:'\\tfrac13', leaf:'\\tfrac{1}{27}' }] },
      { lab:'L', p:'\\tfrac23', leaf:'\\tfrac{6}{27}' }] }] } }) },

{ id:'D2-25', module:'M2', type:'binomial', src:'YG P2.3.5',
  stem:'A lab has $10$ sensors from two batches. Each of the $4$ sensors of batch $1$ gives a correct reading with probability $\\tfrac12$. Each of the $6$ sensors of batch $2$ gives one with probability $\\tfrac34$. Given the sensor, its readings are independent of each other and of other sensors’ readings.',
  parts:['A sensor is picked at random from the $10$ and read once. Find the probability $P(K)$ that the reading is correct.',
         'Two different sensors are picked at random and each is read once. Let $K_1$ and $K_2$ be the events that the readings are correct. Find $P(K_1\\cap K_2)$, and decide whether $K_1$ and $K_2$ are independent.',
         'A sensor is picked at random and read $8$ times. Let $M$ be the number of incorrect readings. Find $P(M=2)$.',
         'Is $M$ binomial? Say which condition of the binomial formula fails, and what holds instead.'],
  sol:'<b>Given.</b> $P(\\text{batch }1)=\\tfrac{4}{10}$ with $p_1=\\tfrac12$, $P(\\text{batch }2)=\\tfrac{6}{10}$ with $p_2=\\tfrac34$. Readings are independent given the sensor.<br>'
     +'<b>Find.</b> $P(K)$, $P(K_1\\cap K_2)$ with an independence test, $P(M=2)$, and whether $M$ is binomial.<br>'
     +'<b>Method.</b> Condition on the batch first, use independence inside a batch, then add over the batches by total probability.<br>'
     +'<b>Solution — (a).</b> $$P(K)=\\frac{4}{10}\\cdot\\frac12+\\frac{6}{10}\\cdot\\frac34=\\frac{13}{20}$$<br>'
     +'<b>Solution — (b).</b> The pair comes from batches $(1,1)$ with probability $\\tfrac{4}{10}\\cdot\\tfrac39=\\tfrac{2}{15}$, mixed with $2\\cdot\\tfrac{4}{10}\\cdot\\tfrac69=\\tfrac{8}{15}$, and $(2,2)$ with $\\tfrac{6}{10}\\cdot\\tfrac59=\\tfrac13$. Given the batches the readings are independent:'
     +'$$P(K_1\\cap K_2)=\\frac{2}{15}\\cdot\\frac14+\\frac{8}{15}\\cdot\\frac38+\\frac13\\cdot\\frac{9}{16}=\\frac{101}{240}=0.4208$$'
     +'By symmetry $P(K_1)=P(K_2)=\\tfrac{13}{20}$, and $P(K_1)P(K_2)=\\tfrac{169}{400}=0.4225$. The product rule fails, so $K_1$ and $K_2$ are not independent.<br>'
     +'<b>Solution — (c).</b> Given the batch, $M$ is binomial with $n=8$ and failure probability $\\tfrac12$ or $\\tfrac14$:'
     +'$$P(M=2)=\\frac{4}{10}\\binom82\\left(\\tfrac12\\right)^{8}+\\frac{6}{10}\\binom82\\left(\\tfrac14\\right)^{2}\\left(\\tfrac34\\right)^{6}=\\frac{18893}{81920}=0.2306$$<br>'
     +'<b>Solution — (d).</b> No, but not for lack of a common $p$. Each reading on its own is incorrect with probability $1-\\tfrac{13}{20}=0.35$, as in (a). What fails is independence. The eight readings share the unknown batch. An incorrect reading therefore makes batch $1$ more likely and raises the chance that the next reading is incorrect too:'
     +'$$P(\\text{2nd incorrect}\\mid\\text{1st incorrect})=\\frac{\\tfrac{4}{10}\\cdot\\tfrac14+\\tfrac{6}{10}\\cdot\\tfrac{1}{16}}{\\tfrac{7}{20}}=\\frac{11}{28}=0.3929\\ne0.35$$'
     +'What holds is that $M$ is binomial given the batch, and its PMF is a mixture of two binomial PMFs with weights $\\tfrac{4}{10}$ and $\\tfrac{6}{10}$.<br>'
     +'<b>Check.</b> The two conditional values are $\\tfrac{28}{256}=0.109375$ and $28\\cdot\\tfrac{729}{65536}=0.311462$, and $0.4\\cdot0.109375+0.6\\cdot0.311462=0.2306$.',
  err:'Taking (b) to be $(\\tfrac{13}{20})^{2}$. The readings are independent only given the batches, and two sensors picked from one pool are linked through the batches they come from.',
  figSol:()=>{ const c = [1,8,28,56,70,56,28,8,1];
    const mix = c.map((v,m)=>0.4*v/256 + 0.6*v*Math.pow(0.25,m)*Math.pow(0.75,8-m));
    const bin = c.map((v,m)=>v*Math.pow(0.35,m)*Math.pow(0.65,8-m));
    return figBars({ ks:[0,1,2,3,4,5,6,7,8], ps:mix, dots:bin, dotKey:'mid', ymax:0.3, yticks:[0,0.1,0.2,0.3],
      xname:'m\\text{ (incorrect readings)}', yname:'P(M=m)', key:m=>m===2 ? 'out' : null, lab:m=>m===2 ? '0.2306' : null,
      legend:[['out','mixture, $P(M=2)$'],['mid','binomial, $p=0.35$','dot']] }); } },

{ id:'D2-26', module:'M2', type:'binomial', src:'YG P2.1.11',
  stem:'A machine makes lenses in pairs. The first lens of a pair is good with probability $\\tfrac23$. If it is good, the second is good with probability $\\tfrac34$. If it is bad, the second is good with probability $\\tfrac14$. Different pairs are independent of each other.',
  parts:['Find the probability that both lenses of one pair are bad.',
         'Find the probability that $3$ pairs contain no good lens.',
         'Find the smallest number of pairs $n$ for which the probability of at least one good lens is at least $0.999$.',
         'Explain why (b) may multiply probabilities across pairs, while (a) may not multiply $P(\\text{first bad})$ by $P(\\text{second bad})$.'],
  sol:'<b>Given.</b> Within a pair: $P(G_1)=\\tfrac23$, $P(G_2\\mid G_1)=\\tfrac34$, $P(G_2\\mid G_1^{c})=\\tfrac14$. Pairs are independent.<br>'
     +'<b>Find.</b> $P(\\text{pair all bad})$, $P(\\text{no good lens in }3\\text{ pairs})$, the smallest $n$, and the reason for the two treatments.<br>'
     +'<b>Method.</b> Inside a pair use the tree. Across pairs, each pair is a trial whose “failure” is “both bad”, and independent trials multiply.<br>'
     +'<b>Solution — (a).</b> $$P(G_1^{c}\\cap G_2^{c})=\\frac13\\cdot\\frac34=\\frac14$$<br>'
     +'<b>Solution — (b).</b> Three independent pairs, each all bad with probability $\\tfrac14$:'
     +'$$\\left(\\tfrac14\\right)^{3}=\\frac{1}{64}$$<br>'
     +'<b>Solution — (c).</b> At least one good lens in $n$ pairs has probability $1-(\\tfrac14)^{n}$. The target needs $4^{n}\\ge1000$:'
     +'$$n\\ge\\frac{\\ln 1000}{\\ln 4}=4.983,\\qquad n=5$$<br>'
     +'<b>Solution — (d).</b> The statement makes different pairs independent, so their probabilities multiply. Inside a pair the second lens depends on the first. Its unconditional probability of being bad is $\\tfrac23\\cdot\\tfrac14+\\tfrac13\\cdot\\tfrac34=\\tfrac{5}{12}$, and $\\tfrac13\\cdot\\tfrac{5}{12}=\\tfrac{5}{36}$ is not $\\tfrac14$.<br>'
     +'<b>Check.</b> Four pairs leave $(\\tfrac14)^{4}=\\tfrac{1}{256}=0.003906$, above $0.001$. Five pairs leave $\\tfrac{1}{1024}=0.0009766$, below it.',
  err:'Rounding $n\\ge4.983$ to $n=4$. With $4$ pairs the probability of no good lens is $0.003906$, still above $0.001$.',
  figSol:()=>figTree({ root:{ kids:[
    { lab:'G_1', p:'\\tfrac23', kids:[{ lab:'G_2', p:'\\tfrac34', leaf:'\\tfrac{6}{12}' }, { lab:'G_2^{c}', p:'\\tfrac14', leaf:'\\tfrac{2}{12}' }] },
    { lab:'G_1^{c}', p:'\\tfrac13', kids:[{ lab:'G_2', p:'\\tfrac14', leaf:'\\tfrac{1}{12}' }, { lab:'G_2^{c}', p:'\\tfrac34', leaf:'\\tfrac{3}{12}=\\tfrac14', hi:'out' }] }] }, labW:70 }) },

{ id:'D2-27', module:'M2', type:'binomial', src:'YG P2.2.10',
  stem:'A game wheel has $20$ equal sectors: $9$ red, $9$ green and $2$ black. Each spin lands on each sector with equal probability, independently of every other spin. The wheel is spun $8$ times.',
  parts:['Find the probability of exactly $4$ red, $3$ green and $1$ black.',
         'Find the probability of exactly $4$ greens.',
         'A player bets on red or on green only, choosing her colour before each spin by tossing a fair coin. Find the probability $p$ that one bet wins, and explain why the coin does not matter.',
         'She makes $8$ such bets. Find the probability that she wins at least $5$ of them.'],
  sol:'<b>Given.</b> $P(\\text{red})=P(\\text{green})=\\tfrac{9}{20}$, $P(\\text{black})=\\tfrac{2}{20}$, $8$ independent spins.<br>'
     +'<b>Find.</b> A multinomial probability, a binomial probability, the win probability of one bet, and a binomial tail.<br>'
     +'<b>Method.</b> Three outcomes a spin call for the multinomial formula. One outcome against the rest is binomial. A bet that wins with the same $p$ on every spin, independently, makes the wins binomial too.<br>'
     +'<b>Solution — (a).</b> $\\tfrac{8!}{4!\\,3!\\,1!}=280$ sequences, each with probability $(\\tfrac{9}{20})^{4}(\\tfrac{9}{20})^{3}\\tfrac{1}{10}$:'
     +'$$P=280\\left(\\tfrac{9}{20}\\right)^{7}\\tfrac{1}{10}=0.1046$$<br>'
     +'<b>Solution — (b).</b> Green against not green, $p=\\tfrac{9}{20}$:'
     +'$$P(G=4)=\\binom84\\left(\\tfrac{9}{20}\\right)^{4}\\left(\\tfrac{11}{20}\\right)^{4}=0.2627$$<br>'
     +'<b>Solution — (c).</b> By total probability over the coin:'
     +'$$p=\\frac12\\cdot\\frac{9}{20}+\\frac12\\cdot\\frac{9}{20}=\\frac{9}{20}$$'
     +'Red and green each win with probability $\\tfrac{9}{20}$, so whichever colour the coin picks, the bet wins with $\\tfrac{9}{20}$.<br>'
     +'<b>Solution — (d).</b> The $8$ bets are independent trials with $p=\\tfrac{9}{20}$:'
     +'$$P(W\\ge5)=\\sum_{k=5}^{8}\\binom8k\\left(\\tfrac{9}{20}\\right)^{k}\\left(\\tfrac{11}{20}\\right)^{8-k}=0.2604$$<br>'
     +'<b>Check.</b> In (a), place the $4$ reds ($\\binom84=70$), then the $3$ greens among the $4$ places left ($\\binom43=4$): $70\\cdot4=280$.',
  err:'Writing the coefficient of (a) as $\\binom84\\binom83\\binom81$. After the $4$ red spins are placed only $4$ places remain, so it is $\\binom84\\binom43\\binom11=280$.',
  figSol:()=>{ const pm = [0,1,2,3,4,5,6,7,8].map(k=>{ let c = 1; for(let j=0;j<k;j++) c = c*(8-j)/(j+1);
      return c*Math.pow(0.45,k)*Math.pow(0.55,8-k); });
    return figBars({ ks:[0,1,2,3,4,5,6,7,8], ps:pm, ymax:0.3, yticks:[0,0.1,0.2,0.3], xname:'k\\text{ (greens, or wins)}', yname:'P(K=k)',
      key:k=>k===4 ? 'in' : k>=5 ? 'out' : null, lab:k=>k===4 ? '0.2627' : null,
      legend:[['in','(b) $k=4$'],['out','(d) $k\\ge 5$, sum $0.2604$']] }); } },

{ id:'D2-28', module:'M2', type:'binomial', src:'YG P2.1.13',
  stem:'A drone tries once a second to lock onto a satellite signal. Each try succeeds with probability $\\tfrac16$, independently of every other try, and the drone stops at the first success. Let $C_n$ be the event that the first success happens on try $n$.',
  parts:['Find $P(C_1)$ and $P(C_2)$.',
         'Find $P(C_n)$ for a general $n$, say why the probabilities of the separate tries may be multiplied, and show that the $P(C_n)$ add to $1$.',
         'Find the probability that the lock takes an even number of tries.',
         'Find the probability that the drone needs more than $4$ tries.'],
  sol:'<b>Given.</b> Independent tries, each succeeding with probability $\\tfrac16$, stopped at the first success.<br>'
     +'<b>Find.</b> $P(C_1)$, $P(C_2)$, $P(C_n)$, $P(\\text{even})$ and $P(\\text{more than }4)$.<br>'
     +'<b>Method.</b> $C_n$ is one sequence: $n-1$ failures, then a success. Independent tries multiply. A sum over infinitely many $n$ is a geometric series.<br>'
     +'<b>Solution — (a).</b> $P(C_1)=\\tfrac16$, and $C_2$ needs a failure first:'
     +'$$P(C_2)=\\frac56\\cdot\\frac16=\\frac{5}{36}$$<br>'
     +'<b>Solution — (b).</b> $C_n$ is the sequence of $n-1$ failures and then a success. The tries are independent, so its probability is the product of the probabilities of the separate tries:'
     +'$$P(C_n)=\\left(\\tfrac56\\right)^{n-1}\\tfrac16,\\qquad \\sum_{n=1}^{\\infty}P(C_n)=\\frac16\\cdot\\frac{1}{1-5/6}=1$$<br>'
     +'<b>Solution — (c).</b> Add the even $n=2k$. The terms form a geometric series with first term $\\tfrac{5}{36}$ and ratio $\\tfrac{25}{36}$:'
     +'$$P(\\text{even})=\\frac{5/36}{1-25/36}=\\frac{5/36}{11/36}=\\frac{5}{11}$$<br>'
     +'<b>Solution — (d).</b> More than $4$ tries means the first $4$ tries fail:'
     +'$$\\left(\\tfrac56\\right)^{4}=\\frac{625}{1296}=0.4823$$<br>'
     +'<b>Check.</b> Subtract the first four terms: $1-\\tfrac16\\left(1+\\tfrac56+\\tfrac{25}{36}+\\tfrac{125}{216}\\right)=1-\\tfrac{671}{1296}=\\tfrac{625}{1296}$, as in (d).',
  err:'Writing $P(C_2)=\\tfrac16$ because every try succeeds with probability $\\tfrac16$. $C_2$ also needs the first try to fail.',
  figSol:()=>{ const ks = [1,2,3,4,5,6,7,8,9,10];
    return figBars({ ks, ps:ks.map(n=>Math.pow(5/6,n-1)/6), ymax:0.25, yticks:[0,0.05,0.1,0.15,0.2], xname:'n\\text{ (try of the first success)}', yname:'P(C_n)',
      key:n=>n%2===0 ? 'out' : null, lab:n=>n===1 ? '\\tfrac16' : n===2 ? '\\tfrac{5}{36}' : null,
      legend:[['out','even $n$, total $\\tfrac{5}{11}$']] }); } },

{ id:'D2-29', module:'M2', type:'binomial', src:'YG P2.1.1',
  stem:'A satellite sends a burst of $8$ frames. Each frame is lost with probability $0.1$, independently of every other frame. Let $L_i$ be the event that frame $i$ is lost, and $K$ the number of lost frames.',
  parts:['Find $P(L_1\\mid L_2)$ and $P(L_1\\cap L_2^{c})$.',
         'Find $P(K=2)$, and state why the binomial formula applies.',
         'Exactly two frames are lost. Find $P(L_1\\mid K=2)$.',
         'Find $P(L_1\\mid L_2\\cap\\{K=2\\})$. Compare it with (a) and (c), and explain why knowing $K$ changes the answer.'],
  sol:'<b>Given.</b> $n=8$ independent frames, each lost with probability $p=0.1$.<br>'
     +'<b>Find.</b> $P(L_1\\mid L_2)$, $P(L_1\\cap L_2^{c})$, $P(K=2)$, $P(L_1\\mid K=2)$ and $P(L_1\\mid L_2\\cap\\{K=2\\})$.<br>'
     +'<b>Method.</b> Independent frames multiply. A count of losses is binomial. A conditional probability given the count is a ratio of two such products, and the factors they share cancel.<br>'
     +'<b>Solution — (a).</b> The frames are independent, so knowing $L_2$ does not change the probability of $L_1$:'
     +'$$P(L_1\\mid L_2)=P(L_1)=0.1,\\qquad P(L_1\\cap L_2^{c})=0.1\\cdot0.9=0.09$$<br>'
     +'<b>Solution — (b).</b> The burst is a fixed number of trials ($8$), mutually independent, with one common $p=0.1$. So'
     +'$$P(K=2)=\\binom82\\,0.1^{2}\\,0.9^{6}=28\\cdot0.01\\cdot0.531441=0.1488$$<br>'
     +'<b>Solution — (c).</b> $L_1\\cap\\{K=2\\}$ asks for frame $1$ lost and exactly one of the other $7$ lost:'
     +'$$P(L_1\\mid K=2)=\\frac{0.1\\cdot\\binom71\\,0.1\\cdot0.9^{6}}{\\binom82\\,0.1^{2}\\,0.9^{6}}=\\frac{7}{28}=\\frac14$$<br>'
     +'<b>Solution — (d).</b> Given $L_2$ and $K=2$, exactly one of the other $7$ frames is lost, and $L_1$ asks that it be frame $1$:'
     +'$$P(L_1\\mid L_2\\cap\\{K=2\\})=\\frac{0.1^{2}\\,0.9^{6}}{0.1\\cdot\\binom71\\,0.1\\cdot0.9^{6}}=\\frac17$$'
     +'Without the count, $L_2$ leaves $L_1$ at $0.1$, as in (a). Given $K=2$, the loss of frame $2$ uses up one of the two losses. The probability of $L_1$ then drops from $\\tfrac14$ in (c) to $\\tfrac17$. So $L_1$ and $L_2$ are independent, but not once $K$ is known.<br>'
     +'<b>Check.</b> Given $K=2$, the $\\binom82=28$ pairs of lost frames are equally likely, since every sequence with two losses has probability $0.1^{2}\\,0.9^{6}$. Frame $1$ is in $7$ of the pairs, so (c) is $\\tfrac{7}{28}$. Of the $7$ pairs that hold frame $2$, one also holds frame $1$, so (d) is $\\tfrac17$.',
  err:'Answering (c) with $0.1$, as if the frames stayed independent once $K$ is known. Given $K=2$, the $28$ pairs of lost frames are equally likely, and frame $1$ is in $7$ of them.',
  figSol:()=>{ const pm = [0,1,2,3,4,5,6,7,8].map(k=>{ let c = 1; for(let j=0;j<k;j++) c = c*(8-j)/(j+1);
      return c*Math.pow(0.1,k)*Math.pow(0.9,8-k); });
    return figBars({ ks:[0,1,2,3,4,5,6,7,8], ps:pm, ymax:0.5, yticks:[0,0.1,0.2,0.3,0.4], xname:'k\\text{ (lost frames)}', yname:'P(K=k)',
      key:k=>k===2 ? 'out' : null, lab:k=>k===2 ? '0.1488' : null,
      legend:[['out','(b) $k=2$']] }); } },

{ id:'D2-30', module:'M2', type:'binomial', src:'own',
  stem:'A survey ship drops ocean-bottom sensors one at a time. Each sensor lands upright and works with probability $0.6$, independently of every other sensor. The survey needs at least $2$ working sensors. Let $K_n$ be the number of working sensors among the first $n$ dropped.',
  parts:['Four sensors are dropped. Find $P(K_4=2)$ and $P(K_4\\ge2)$.',
         'Find the smallest number of drops $n$ for which $P(K_n\\ge2)\\ge0.99$.',
         'The crew instead drops sensors until the second working one. Find the probability that exactly $4$ drops are needed.',
         'Find the probability that more than $4$ drops are needed, and explain why it equals $P(K_4\\le1)$.'],
  sol:'<b>Given.</b> Independent drops, each working with probability $p=0.6$. The survey needs $2$ working sensors.<br>'
     +'<b>Find.</b> $P(K_4=2)$, $P(K_4\\ge2)$, the smallest $n$, $P(\\text{exactly 4 drops})$ and $P(\\text{more than 4 drops})$.<br>'
     +'<b>Method.</b> $K_n$ is binomial with $n$ trials and $p=0.6$. “At least two” is the complement of “none or one”. The second working sensor on drop $4$ is one working sensor in the first $3$ drops, then a working fourth.<br>'
     +'<b>Solution — (a).</b> Two working sensors in four drops, and then the complement of none or one:'
     +'$$P(K_4=2)=\\binom42\\,0.6^{2}\\,0.4^{2}=6\\cdot0.36\\cdot0.16=0.3456$$'
     +'$$P(K_4\\ge2)=1-0.4^{4}-4\\cdot0.6\\cdot0.4^{3}=1-0.0256-0.1536=0.8208$$<br>'
     +'<b>Solution — (b).</b> The target needs $P(K_n\\le1)=0.4^{n}+n\\cdot0.6\\cdot0.4^{n-1}\\le0.01$. The factor $n$ in the second term stops one logarithm from solving this, so tabulate: $P(K_6\\le1)=0.04096$, $P(K_7\\le1)=0.01884$ and $P(K_8\\le1)=0.008520$. The first value at or below $0.01$ is at'
     +'$$n=8,\\qquad P(K_8\\ge2)=0.9915$$<br>'
     +'<b>Solution — (c).</b> Exactly one working sensor in the first $3$ drops, then a working fourth:'
     +'$$P(\\text{exactly 4 drops})=\\binom31\\,0.6\\cdot0.4^{2}\\cdot0.6=0.1728$$<br>'
     +'<b>Solution — (d).</b> More than $4$ drops are needed exactly when the first $4$ drops hold fewer than $2$ working sensors. So the two events are the same event, and by (a)'
     +'$$P(\\text{more than 4 drops})=P(K_4\\le1)=0.0256+0.1536=0.1792$$<br>'
     +'<b>Check.</b> The second working sensor arrives on drop $2$ with probability $0.36$, on drop $3$ with $2\\cdot0.6\\cdot0.4\\cdot0.6=0.288$, and on drop $4$ with $0.1728$. These add to $0.8208=P(K_4\\ge2)$, and $1-0.8208=0.1792$, as in (d). In (b), $P(K_7\\ge2)=0.9812$ is still below $0.99$.',
  err:'Answering (b) with the rule for at least one, $1-0.4^{n}\\ge0.99$, which gives $n\\ge\\ln0.01/\\ln0.4=5.026$ and $n=6$. Six drops give only $P(K_6\\ge2)=0.9590$.',
  figSol:()=>{ const ns = [4,5,6,7,8,9];
    return figBars({ ks:ns, ps:ns.map(n=>Math.pow(0.4,n) + n*0.6*Math.pow(0.4,n-1)), ymax:0.2, yticks:[0,0.05,0.1,0.15],
      xname:'n\\text{ (drops)}', yname:'P(K_n\\le 1)', key:n=>n===8 ? 'out' : null,
      lab:n=>n===7 ? '0.01884' : n===8 ? '0.008520' : null,
      legend:[['out','first $n$ with $P(K_n\\le 1)\\le 0.01$']] }); } }

]);

/* ======================================================================
   The scene that carries them.
   ====================================================================== */
window.DRILL_M2 = [

{ id:'m2-drill', module:'M2', nav:'Module 2 · practice questions',
  title:'Module 2 — practice questions',
  objective:'Thirty open-ended questions with worked solutions on tree diagrams, counting methods and independent trials.',
  keywords:'practice questions module 2 sequential experiment tree diagram posterior counting permutation combination sampling with replacement multinomial coefficient card hand independent trials binomial at least one multinomial probability',
  steps:0, blocks:[
  {t:'eyebrow', text:'Module 2 · Practice D2-01 … D2-30'},
  {t:'title', text:'Practice questions'},
  {t:'small', html:'Work each question before opening its solution. Decide first which tool fits. Use a tree for stages that depend on each other and a count for equally likely outcomes. Use the binomial formula for independent trials with one common probability.'},
  {t:'rule', short:true},
  {t:'drill', module:'M2'}
]}

];
})();
