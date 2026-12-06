/* ==========================================================================
   Practice questions — Module 3.

   Thirty questions in the form of midterm and final examination questions
   on discrete random variables. Each one is a statement and three or four
   lettered parts, and each worked solution carries a figure that shows the
   answer: the PMF as stems, the CDF as a staircase, or the tree with the
   path marked. The worked solution is hidden until the reader asks for it.

   The nine examination shapes come first, then twenty-one textbook shapes.
   Every number a solution states is re-derived by an independent route in
   verify/drills_m3.py.

   Section of each question, counted by its main topic:
     3.1 random variables       D3-10 D3-11
     3.2 PMF                    D3-01 D3-04 D3-12 D3-13 D3-14
     3.3 families               D3-09 D3-15 D3-16 D3-17 D3-18
     3.4 CDF                    D3-05 D3-08 D3-19 D3-20
     3.5 expected value         D3-06 D3-21 D3-22 D3-23
     3.6 derived variables      D3-02 D3-24 D3-25
     3.7 E of a derived value   D3-26 D3-27 D3-28
     3.8 variance               D3-03 D3-07 D3-29 D3-30
   The textbook lists no problem under 3.1, so D3-10 and D3-11 recast two
   problem shapes so that the map from outcomes to values, the range and
   the events {X=x} carry the main work.

   Colour roles: an observed value or event takes C.h, a result C.out, a
   failure C.err, a generic value C.in, a second variable C.mid.
   ========================================================================== */
(function(){
const P = PLOT, C = P.COL;

/* ---- figure helpers ---------------------------------------------------
   Every figure below is a function called when its solution is drawn, so
   it takes the palette in force. PFIG is read only inside these functions:
   the numerical checks load this file with nothing but CONTENT and PLOT. */
/* The printed editions load this file without the app, so RENDER is absent
   there and the notes renderer's renderInline() typesets the legend instead. */
const mdL = l => (typeof RENDER !== 'undefined' ? RENDER.md : window.renderInline)(l);
const legend = (items, at) => `<div class="legend in-plot lg-at-${at||'tr'}">${items.map(([c,l,d])=>
  `<i class="lg-${c}${d==='dot'?' lg-dot':d?' lg-dash':''}">${mdL(l)}</i>`).join('')}</div>`;
const panel = (svg, lg) => `<div style="position:relative">${svg}${lg||''}</div>`;
/* fractions in a figure are set at display size, so they stay readable */
const big = s => String(s).replace(/\\tfrac/g, '\\dfrac');
/* two panels side by side, each its own plot */
const pair = (a, b) => `<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;align-items:end">${a}${b}</div>`;

/* A probability tree of any shape, drawn by the shared PFIG.treeG.
   o.root.kids lists the first-stage branches {lab, p, kids, leaf, hi}; a
   leaf marked `hi` colours its whole path. The height grows with the
   number of leaves. */
const nLeaves = n => (n.kids && n.kids.length) ? n.kids.reduce((s,k)=>s+nLeaves(k), 0) : 1;
const bigLeaf = n => { if(n.leaf!=null) n.leaf = big(n.leaf); (n.kids||[]).forEach(bigLeaf); return n; };
function figTree(o){
  const L = nLeaves(o.root);
  bigLeaf(o.root);
  return PFIG.treeG(Object.assign({ w:900, h:Math.max(240, (o.dy||60)*(L-1) + 96), top:50, bot:46, labW:62, leafW:170, pfs:17, lfs:18 }, o));
}

/* The PMF as stems (PFIG.pmf), with an optional legend card. `pl` holds
   the TeX written above each stem when `labs` is set. */
function figPmf(o){
  const svg = PFIG.pmf(Object.assign({ w:900, h:320 }, o, o.pl ? { pl:o.pl.map(big) } : {}));
  return panel(svg, o.legend ? legend(o.legend, o.at) : '');
}
/* The CDF as a staircase (PFIG.cdf), with an optional legend card.
   `vals[i]` is the TeX value written above the flat piece that starts at
   xs[i]; the vertical axis then names only 0 and 1, so no tick number
   sits on a step. `more(a, F)` draws on top. */
function figCdf(o){
  const ex = (a, F) => {
    (o.vals||[]).forEach((t, i)=>{ if(!t) return;
      const x0 = o.xs[i], x1 = i < o.xs.length-1 ? o.xs[i+1] : o.xr[1], k = o.key ? o.key(i) : null;
      a.note((x0+x1)/2, F[i], big(t), { tex:true, anchor:'middle', dy:-12, color:k ? C[k] : C.ink, fs:15 }); });
    if(o.more) o.more(a, F);
  };
  const ax = o.vals ? { ytickfmt:v=> v===0 || v===1 ? String(v) : '' } : {};
  const svg = PFIG.cdf(Object.assign({ w:900, h:320, jumps:true }, o, { extra:ex, axes:Object.assign(ax, o.axes||{}) }));
  return panel(svg, o.legend ? legend(o.legend, o.at) : '');
}

/* ======================================================================
   The taxonomy: the question types of this module.
   ====================================================================== */
CONTENT.DRILLTYPES.M3 = [
  { k:'pmf', name:'A random variable and its PMF',
    asks:'An experiment gives each outcome a number. List the outcomes and their values, find the probability of each value, and use the PMF for an event.',
    method:['Say what number $X$ gives each outcome, and list the range $S_X$.',
            'Add the probabilities of the outcomes with $X=x$ to get $P_X(x)$. A tree gives each path probability as a product.',
            'Check that no value is negative and that the PMF adds to $1$. A constant $c$ is fixed by that sum.'],
    go:'m3-pmf' },

  { k:'family', name:'Families of discrete random variables',
    asks:'A count or a waiting time comes from independent trials or from arrivals at a steady rate. Name the family, write its PMF with the right parameters, and find probabilities from it.',
    method:['Successes in $n$ fixed trials are binomial $(n,p)$. The trial of the first success is geometric $(p)$, of the $k$-th success Pascal $(k,p)$.',
            'Arrivals at rate $\\lambda$ over a time $T$ are Poisson $(\\alpha)$ with $\\alpha=\\lambda T$, in matching units.',
            'A long sum is often one minus a short sum. “More than $n$ trials to the first success” means $n$ failures in a row.'],
    go:'m3-bern-unif' },

  { k:'cdf', name:'The cumulative distribution function',
    asks:'Draw the CDF of a discrete random variable, read a PMF back from a CDF, or find the probability of an interval.',
    method:['$F_X(x)=P(X\\le x)$ is a staircase. It jumps by $P_X(x_i)$ at each value and is flat in between.',
            'At a jump the CDF takes the upper value: a closed dot at the value, an open dot at the limit from the left.',
            '$P(a<X\\le b)=F_X(b)-F_X(a)$. Watch each endpoint: $P(X<b)=F_X(b^{-})$ leaves out $P_X(b)$.'],
    go:'m3-cdf' },

  { k:'mean', name:'Expected value',
    asks:'Find the expected value of a random variable from its PMF or from a family formula, and use it to compare choices.',
    method:['$E[X]=\\sum_x xP_X(x)$, a sum over the range $S_X$.',
            'The families have closed forms: $p$, $1/p$, $np$, $k/p$, $(k+l)/2$ and $\\alpha$.',
            '$E[X]$ need not be a value of $X$, and $X$ need not be near it on a single trial.'],
    go:'m3-mean' },

  { k:'derived', name:'Derived random variables and their expected values',
    asks:'A fee, a prize or a profit is a function $Y=g(X)$. Find the PMF of $Y$ and its expected value.',
    method:['$P_Y(y)$ adds $P_X(x)$ over every $x$ with $g(x)=y$.',
            '$E[g(X)]=\\sum_x g(x)P_X(x)$ needs no PMF of $Y$. For a linear rule, $E[aX+b]=aE[X]+b$.',
            'In general $E[g(X)]\\ne g(E[X])$.'],
    go:'m3-derived' },

  { k:'var', name:'Variance and standard deviation',
    asks:'Find the variance and the standard deviation of a random variable, of a function of it, or of a family member.',
    method:['$\\operatorname{Var}[X]=E[(X-\\mu_X)^{2}]=E[X^{2}]-\\mu_X^{2}$.',
            '$\\operatorname{Var}[aX+b]=a^{2}\\operatorname{Var}[X]$, and $\\sigma_X=\\sqrt{\\operatorname{Var}[X]}$ is in the units of $X$.',
            'A variance is never negative. A negative result means an arithmetic slip.'],
    go:'m3-var' }
];

/* ======================================================================
   The questions.
   ====================================================================== */
CONTENT.DRILL = CONTENT.DRILL.concat([

/* ---- the examination shapes -------------------------------------------- */

{ id:'D3-01', module:'M3', type:'pmf', src:'MT1 Q3 (PMF with a constant)',
  stem:'A random variable $X$ has the PMF $P_X(x)=c\\,(4+x)$ for $x\\in\\{-2,-1,1,2\\}$, and $P_X(x)=0$ otherwise.',
  parts:['Find the constant $c$.',
         'Sketch the CDF $F_X(x)$ for every real $x$, and use it to find $P(-2<X\\le 1)$.',
         'Find $E[X]$.',
         'Find $\\operatorname{Var}[X]$ and $\\sigma_X$.'],
  sol:'<b>Given.</b> $P_X(x)=c(4+x)$ on $S_X=\\{-2,-1,1,2\\}$.<br>'
     +'<b>Find.</b> $c$, the CDF with $P(-2<X\\le1)$, $E[X]$, $\\operatorname{Var}[X]$ and $\\sigma_X$.<br>'
     +'<b>Method.</b> The PMF must add to $1$, and that fixes $c$. The CDF adds the PMF up to $x$. The mean and the variance are sums over the four values.<br>'
     +'<b>Solution — (a).</b> The four values of $4+x$ are $2$, $3$, $5$ and $6$. Their sum must give $1$:'
     +'$$c\\,(2+3+5+6)=16c=1,\\qquad c=\\frac{1}{16}$$'
     +'So $P_X(-2)=\\tfrac{2}{16}$, $P_X(-1)=\\tfrac{3}{16}$, $P_X(1)=\\tfrac{5}{16}$ and $P_X(2)=\\tfrac{6}{16}$.<br>'
     +'<b>Solution — (b).</b> Add the PMF from the left. The CDF is flat between the values:'
     +'$$F_X(x)=\\begin{cases}0, & x<-2\\\\ \\tfrac{2}{16}, & -2\\le x<-1\\\\ \\tfrac{5}{16}, & -1\\le x<1\\\\ \\tfrac{10}{16}, & 1\\le x<2\\\\ 1, & x\\ge 2\\end{cases}$$'
     +'The interval rule subtracts two values of the CDF:'
     +'$$P(-2<X\\le1)=F_X(1)-F_X(-2)=\\frac{10}{16}-\\frac{2}{16}=\\frac{8}{16}=\\frac12$$<br>'
     +'<b>Solution — (c).</b> Weight each value by its probability:'
     +'$$\\begin{aligned}E[X]&=(-2)\\tfrac{2}{16}+(-1)\\tfrac{3}{16}+(1)\\tfrac{5}{16}+(2)\\tfrac{6}{16}\\\\&=\\frac{-4-3+5+12}{16}\\\\&=\\frac{10}{16}=\\frac58\\end{aligned}$$<br>'
     +'<b>Solution — (d).</b> First the second moment, then the shortcut $\\operatorname{Var}[X]=E[X^{2}]-\\mu_X^{2}$:'
     +'$$\\begin{aligned}E[X^{2}]&=4\\cdot\\tfrac{2}{16}+1\\cdot\\tfrac{3}{16}+1\\cdot\\tfrac{5}{16}+4\\cdot\\tfrac{6}{16}\\\\&=\\frac{8+3+5+24}{16}=\\frac{40}{16}=\\frac52\\end{aligned}$$'
     +'$$\\begin{aligned}\\operatorname{Var}[X]&=\\frac52-\\left(\\frac58\\right)^{2}\\\\&=\\frac{160}{64}-\\frac{25}{64}\\\\&=\\frac{135}{64}\\end{aligned}$$'
     +'$$\\sigma_X=\\sqrt{135/64}=1.452$$<br>'
     +'<b>Check.</b> Use the definition. The squared distances from $\\tfrac58$ are $\\tfrac{441}{64}$, $\\tfrac{169}{64}$, $\\tfrac{9}{64}$ and $\\tfrac{121}{64}$. Weighted by $2$, $3$, $5$ and $6$ sixteenths they give $\\tfrac{882+507+45+726}{1024}=\\tfrac{2160}{1024}=\\tfrac{135}{64}$. In (b), $P_X(-1)+P_X(1)=\\tfrac{8}{16}$ as well.',
  err:'In (b), using $P(-2\\le X\\le1)=F_X(1)$. The interval rule $F_X(b)-F_X(a)$ leaves out $x=a$, so the mass $\\tfrac{2}{16}$ at $-2$ is subtracted.',
  figSol:()=>figCdf({ xs:[-2,-1,1,2], ps:[2/16,3/16,5/16,6/16], xr:[-3,3], xticks:[-3,-2,-1,0,1,2,3],
    yticks:[0,2/16,5/16,10/16,1], vals:['\\tfrac{2}{16}','\\tfrac{5}{16}','\\tfrac{10}{16}','1'],
    key:i=> i===1 || i===2 ? 'out' : null,
    legend:[['out','(b) the climb from $F_X(-2)$ to $F_X(1)$']], at:'tl' }) },

{ id:'D3-02', module:'M3', type:'derived', src:'MT1 Q3 (CDF to PMF)',
  stem:'A random variable $X$ has the CDF $$F_X(x)=\\begin{cases}0, & x<-2\\\\ 0.1, & -2\\le x<-1\\\\ 0.4, & -1\\le x<1\\\\ 0.75, & 1\\le x<2\\\\ 1, & x\\ge 2\\end{cases}$$ Let $Y=|X|$.',
  parts:['Find the PMF of $X$ and sketch it.',
         'Find $P(-1\\le X<2)$ from the CDF.',
         'Find the PMF of $Y$ and sketch it.',
         'Find $E[Y]$ and $\\operatorname{Var}[Y]$.'],
  sol:'<b>Given.</b> The staircase $F_X$ above and the derived variable $Y=|X|$.<br>'
     +'<b>Find.</b> $P_X$, $P(-1\\le X<2)$, $P_Y$, $E[Y]$ and $\\operatorname{Var}[Y]$.<br>'
     +'<b>Method.</b> Each jump of the CDF is the probability of the value where it happens. For $Y=g(X)$, add $P_X(x)$ over every $x$ with $g(x)=y$.<br>'
     +'<b>Solution — (a).</b> Read the height of each jump:'
     +'$$\\begin{aligned}P_X(-2)&=0.1-0=0.1\\\\P_X(-1)&=0.4-0.1=0.3\\\\P_X(1)&=0.75-0.4=0.35\\\\P_X(2)&=1-0.75=0.25\\end{aligned}$$'
     +'$P_X(x)=0$ at every other $x$.<br>'
     +'<b>Solution — (b).</b> The event includes $-1$ and leaves out $2$. So it starts from the left limit at $-1$ and stops at the left limit at $2$:'
     +'$$P(-1\\le X<2)=F_X(2^{-})-F_X(-1^{-})=0.75-0.1=0.65$$<br>'
     +'<b>Solution — (c).</b> $|x|$ sends $-1$ and $1$ to $1$, and $-2$ and $2$ to $2$. So $S_Y=\\{1,2\\}$ and'
     +'$$\\begin{aligned}P_Y(1)&=P_X(-1)+P_X(1)=0.3+0.35=0.65\\\\P_Y(2)&=P_X(-2)+P_X(2)=0.1+0.25=0.35\\end{aligned}$$<br>'
     +'<b>Solution — (d).</b> Use the PMF of $Y$, then the shortcut for the variance:'
     +'$$\\begin{aligned}E[Y]&=1(0.65)+2(0.35)=1.35\\\\E[Y^{2}]&=1(0.65)+4(0.35)=2.05\\\\\\operatorname{Var}[Y]&=2.05-1.35^{2}=2.05-1.8225=0.2275\\end{aligned}$$<br>'
     +'<b>Check.</b> Use the definition: $(1-1.35)^{2}(0.65)+(2-1.35)^{2}(0.35)=0.079625+0.147875=0.2275$. In (b), the event $\\{-1\\le X<2\\}$ is $\\{X=-1\\}\\cup\\{X=1\\}$, the same event as $\\{Y=1\\}$, so both give $0.65$.',
  err:'Copying $P_X(x)$ to $|x|$ one by one. Then $Y=1$ appears twice, with $0.3$ and $0.35$, instead of once with $0.65$.',
  figSol:()=>pair(
    figPmf({ w:520, h:360, xs:[-2,-1,1,2], ps:[0.1,0.3,0.35,0.25], labs:true, key:x=> Math.abs(x)===1 ? 'h' : null,
      xr:[-2.8,2.8], xticks:[-2,-1,0,1,2], yr:[0,0.8], yticks:[0,0.2,0.4,0.6] }),
    figPmf({ w:520, h:360, xs:[1,2], ps:[0.65,0.35], labs:true, key:y=> y===1 ? 'out' : 'mid', xlabel:'y', ylabel:'P_Y(y)',
      xr:[-0.8,2.8], xticks:[0,1,2], yr:[0,0.8], yticks:[0,0.2,0.4,0.6],
      legend:[['out','$\\{Y=1\\}=\\{X=\\pm1\\}$']] })) },

{ id:'D3-03', module:'M3', type:'var', src:'MT1 Q3 (squared deviation)',
  stem:'A random variable $X$ has the PMF $P_X(x)=\\dfrac{|x-3|+1}{k}$ for $x\\in\\{1,2,3,4,5\\}$, and $P_X(x)=0$ otherwise. Let $Y=(X-E[X])^{2}$.',
  parts:['Find the constant $k$, and then $E[X]$.',
         'Find the PMF of $Y$ and sketch it.',
         'Find $E[Y]$ from the PMF of $Y$. What property of $X$ is this number?',
         'Find $\\operatorname{Var}[Y]$ from the PMF of $Y$.'],
  sol:'<b>Given.</b> $P_X(x)=(|x-3|+1)/k$ on $S_X=\\{1,2,3,4,5\\}$, and $Y=(X-E[X])^{2}$.<br>'
     +'<b>Find.</b> $k$, $E[X]$, $P_Y$, $E[Y]$ and $\\operatorname{Var}[Y]$.<br>'
     +'<b>Method.</b> The PMF adds to $1$, which fixes $k$. $Y$ is a function of $X$, so its PMF adds $P_X(x)$ over the values of $x$ that give the same $y$.<br>'
     +'<b>Solution — (a).</b> The numerators $|x-3|+1$ are $3$, $2$, $1$, $2$, $3$. They must add to $k$:'
     +'$$k=3+2+1+2+3=11$$'
     +'Then weight each value by its probability:'
     +'$$\\begin{aligned}E[X]&=\\frac{1\\cdot3+2\\cdot2+3\\cdot1+4\\cdot2+5\\cdot3}{11}\\\\&=\\frac{3+4+3+8+15}{11}=\\frac{33}{11}=3\\end{aligned}$$<br>'
     +'<b>Solution — (b).</b> With $E[X]=3$, $Y=(X-3)^{2}$. The values $x=2$ and $x=4$ both give $y=1$, and $x=1$ and $x=5$ both give $y=4$:'
     +'$$\\begin{aligned}P_Y(0)&=P_X(3)=\\tfrac{1}{11}\\\\P_Y(1)&=P_X(2)+P_X(4)=\\tfrac{4}{11}\\\\P_Y(4)&=P_X(1)+P_X(5)=\\tfrac{6}{11}\\end{aligned}$$<br>'
     +'<b>Solution — (c).</b> Weight each value of $Y$:'
     +'$$E[Y]=0\\cdot\\tfrac{1}{11}+1\\cdot\\tfrac{4}{11}+4\\cdot\\tfrac{6}{11}=\\frac{28}{11}$$'
     +'This is $E[(X-\\mu_X)^{2}]$, the variance of $X$ by its definition.<br>'
     +'<b>Solution — (d).</b> The second moment of $Y$, then the shortcut:'
     +'$$E[Y^{2}]=0\\cdot\\tfrac{1}{11}+1\\cdot\\tfrac{4}{11}+16\\cdot\\tfrac{6}{11}=\\frac{100}{11}$$'
     +'$$\\begin{aligned}\\operatorname{Var}[Y]&=\\frac{100}{11}-\\left(\\frac{28}{11}\\right)^{2}\\\\&=\\frac{1100}{121}-\\frac{784}{121}\\\\&=\\frac{316}{121}\\end{aligned}$$<br>'
     +'<b>Check.</b> Find $\\operatorname{Var}[X]$ by the shortcut instead. $E[X^{2}]=\\tfrac{1\\cdot3+4\\cdot2+9\\cdot1+16\\cdot2+25\\cdot3}{11}=\\tfrac{127}{11}$, so $\\operatorname{Var}[X]=\\tfrac{127}{11}-9=\\tfrac{28}{11}$, as in (c). The PMF of $Y$ adds to $\\tfrac{1+4+6}{11}=1$.',
  err:'Writing $E[Y]=(E[X]-E[X])^{2}=0$. That is $g(E[X])$, and in general $E[g(X)]\\ne g(E[X])$.',
  figSol:()=>pair(
    figPmf({ w:520, h:360, xs:[1,2,3,4,5], ps:[3/11,2/11,1/11,2/11,3/11], labs:true,
      pl:['\\tfrac{3}{11}','\\tfrac{2}{11}','\\tfrac{1}{11}','\\tfrac{2}{11}','\\tfrac{3}{11}'],
      key:x=> x===3 ? null : x===2 || x===4 ? 'h' : 'mid', xr:[0.2,5.8], yr:[0,0.7], yticks:[0,0.2,0.4,0.6] }),
    figPmf({ w:520, h:360, xs:[0,1,4], ps:[1/11,4/11,6/11], labs:true, pl:['\\tfrac{1}{11}','\\tfrac{4}{11}','\\tfrac{6}{11}'],
      key:y=> y===0 ? null : y===1 ? 'h' : 'mid', xlabel:'y', ylabel:'P_Y(y)', xr:[-0.8,4.8], xticks:[0,1,2,3,4],
      yr:[0,0.7], yticks:[0,0.2,0.4,0.6], axes:{ ytickfmt:()=>'' }, legend:[['h','$x=2,4$'],['mid','$x=1,5$']], at:'tl' })) },

{ id:'D3-04', module:'M3', type:'pmf', src:'MT1 Q4 (bonus round)',
  stem:'A slot game gives a player two spins. Each spin shows a cherry with probability $0.3$, a lemon with probability $0.1$ and a blank with probability $0.6$, independently of the other spins. If the first two spins show the same fruit, two cherries or two lemons, the player earns a third spin. Each cherry pays $5$ tokens, and nothing else pays. Let $X$ be the total number of tokens won.',
  parts:['Find the PMF of $X$.',
         'The player wins at least one token. Find the probability that a third spin was earned.',
         'Find $E[X]$.',
         'Find $\\operatorname{Var}[X]$ and $\\sigma_X$.'],
  sol:'<b>Given.</b> Independent spins with $P(\\text{cherry})=0.3$, $P(\\text{lemon})=0.1$ and $P(\\text{blank})=0.6$. A third spin follows two cherries or two lemons. Each cherry pays $5$ tokens.<br>'
     +'<b>Find.</b> $P_X$, $P(\\text{third spin}\\mid X>0)$, $E[X]$, $\\operatorname{Var}[X]$ and $\\sigma_X$.<br>'
     +'<b>Method.</b> The third spin depends on the first two, so draw a tree. Multiply along each path, and add the paths with the same number of cherries.<br>'
     +'<b>Solution — (a).</b> Two cherries happen with probability $0.3^{2}=0.09$. The third spin then adds a cherry with probability $0.3$:'
     +'$$P_X(15)=0.09\\cdot0.3=0.027,\\qquad P_X(10)=0.09\\cdot0.7=0.063$$'
     +'One cherry in the first two spins without a match is cherry then lemon, cherry then blank, or the reverse:'
     +'$$2(0.3\\cdot0.1)+2(0.3\\cdot0.6)=0.06+0.36=0.42$$'
     +'Two lemons happen with probability $0.1^{2}=0.01$, and the third spin then gives a cherry with probability $0.3$. So'
     +'$$\\begin{aligned}P_X(5)&=0.42+0.01\\cdot0.3=0.423\\\\P_X(0)&=1-0.423-0.063-0.027=0.487\\end{aligned}$$<br>'
     +'<b>Solution — (b).</b> A third spin with a prize is two cherries, or two lemons followed by a cherry:'
     +'$$P(\\text{third}\\cap X>0)=0.09+0.003=0.093$$'
     +'Divide by $P(X>0)=1-0.487=0.513$:'
     +'$$P(\\text{third}\\mid X>0)=\\frac{0.093}{0.513}=\\frac{31}{171}=0.1813$$<br>'
     +'<b>Solution — (c).</b> Weight each prize by its probability:'
     +'$$\\begin{aligned}E[X]&=5(0.423)+10(0.063)+15(0.027)\\\\&=2.115+0.63+0.405=3.15\\end{aligned}$$<br>'
     +'<b>Solution — (d).</b> The second moment, then the shortcut:'
     +'$$\\begin{aligned}E[X^{2}]&=25(0.423)+100(0.063)+225(0.027)\\\\&=10.575+6.3+6.075=22.95\\end{aligned}$$'
     +'$$\\begin{aligned}\\operatorname{Var}[X]&=22.95-3.15^{2}\\\\&=22.95-9.9225=13.0275\\end{aligned}$$'
     +'$$\\sigma_X=\\sqrt{13.0275}=3.609$$<br>'
     +'<b>Check.</b> Add the leaves with no prize. A pair of lemons and blanks with no match gives $0.1\\cdot0.6+0.6\\cdot0.1+0.6^{2}=0.48$. Two lemons and then no cherry give $0.007$. That is $0.487$, as in (a). The four probabilities add to $0.487+0.423+0.063+0.027=1$.',
  err:'Forgetting the third spin after two lemons. It can still pay $5$ tokens, so $P_X(5)$ is $0.423$, not $0.42$.',
  figSol:()=>figTree({ dy:70, labW:58, leafW:180, lfs:17, root:{ kids:[
    { lab:'C', p:'0.3', kids:[
      { lab:'C', p:'0.3', kids:[{ lab:'C', p:'0.3', leaf:'x=15,\\ 0.027', hi:'out' }, { lab:'\\bar C', p:'0.7', leaf:'x=10,\\ 0.063', hi:'out' }] },
      { lab:'L', p:'0.1', leaf:'x=5,\\ 0.03' }, { lab:'B', p:'0.6', leaf:'x=5,\\ 0.18' }] },
    { lab:'L', p:'0.1', kids:[
      { lab:'C', p:'0.3', leaf:'x=5,\\ 0.03' },
      { lab:'L', p:'0.1', kids:[{ lab:'C', p:'0.3', leaf:'x=5,\\ 0.003', hi:'out' }, { lab:'\\bar C', p:'0.7', leaf:'x=0,\\ 0.007', hi:'h' }] },
      { lab:'B', p:'0.6', leaf:'x=0,\\ 0.06' }] },
    { lab:'B', p:'0.6', kids:[{ lab:'C', p:'0.3', leaf:'x=5,\\ 0.18' }, { lab:'L', p:'0.1', leaf:'x=0,\\ 0.06' }, { lab:'B', p:'0.6', leaf:'x=0,\\ 0.36' }] }] } }) },

{ id:'D3-05', module:'M3', type:'cdf', src:'MT1 Q4 (stopping rule)',
  stem:'A quiz contestant starts with $4$ points and answers up to four questions. Each answer is right with probability $\\tfrac34$, independently of the other answers. A right answer adds $2$ points and a wrong one takes away $3$. The quiz stops at the first wrong answer, or after four questions if none is wrong. Let $X$ be the number of points at the end.',
  parts:['Find the PMF of $X$ and sketch it.',
         'Sketch the CDF of $X$, and use it to find the probability that the contestant ends with more than the $4$ points of the start.',
         'Find $E[X]$.',
         'Find $\\operatorname{Var}[X]$ and $\\sigma_X$.'],
  sol:'<b>Given.</b> Start at $4$ points. Each answer is right with probability $\\tfrac34$ for $+2$ and wrong with probability $\\tfrac14$ for $-3$. The quiz stops at the first wrong answer or after four questions.<br>'
     +'<b>Find.</b> $P_X$, $F_X$ with $P(X>4)$, $E[X]$, $\\operatorname{Var}[X]$ and $\\sigma_X$.<br>'
     +'<b>Method.</b> A quiz is a run of right answers that ends in a wrong one or reaches four questions. Each run gives one value of $X$, and independent answers multiply along the run.<br>'
     +'<b>Solution — (a).</b> After $j$ right answers and then a wrong one, $X=4+2j-3=1+2j$, with probability $\\left(\\tfrac34\\right)^{j}\\tfrac14$ for $j=0,1,2,3$. Four right answers give $X=4+8=12$:'
     +'$$\\begin{aligned}P_X(1)&=\\tfrac14=\\tfrac{64}{256}\\\\P_X(3)&=\\tfrac34\\cdot\\tfrac14=\\tfrac{48}{256}\\\\P_X(5)&=\\tfrac{9}{16}\\cdot\\tfrac14=\\tfrac{36}{256}\\\\P_X(7)&=\\tfrac{27}{64}\\cdot\\tfrac14=\\tfrac{27}{256}\\\\P_X(12)&=\\left(\\tfrac34\\right)^{4}=\\tfrac{81}{256}\\end{aligned}$$<br>'
     +'<b>Solution — (b).</b> Add the PMF from the left. The CDF is flat between the values:'
     +'$$F_X(x)=\\begin{cases}0, & x<1\\\\ \\tfrac{64}{256}, & 1\\le x<3\\\\ \\tfrac{112}{256}, & 3\\le x<5\\\\ \\tfrac{148}{256}, & 5\\le x<7\\\\ \\tfrac{175}{256}, & 7\\le x<12\\\\ 1, & x\\ge 12\\end{cases}$$'
     +'Ending above $4$ is the complement of $X\\le 4$:'
     +'$$P(X>4)=1-F_X(4)=1-\\frac{112}{256}=\\frac{144}{256}=\\frac{9}{16}$$<br>'
     +'<b>Solution — (c).</b> Weight each value by its probability:'
     +'$$\\begin{aligned}E[X]&=\\frac{1\\cdot64+3\\cdot48+5\\cdot36+7\\cdot27+12\\cdot81}{256}\\\\&=\\frac{64+144+180+189+972}{256}\\\\&=\\frac{1549}{256}=6.051\\end{aligned}$$<br>'
     +'<b>Solution — (d).</b> The second moment, then the shortcut:'
     +'$$\\begin{aligned}E[X^{2}]&=\\frac{1\\cdot64+9\\cdot48+25\\cdot36+49\\cdot27+144\\cdot81}{256}\\\\&=\\frac{64+432+900+1323+11664}{256}=\\frac{14383}{256}\\end{aligned}$$'
     +'$$\\begin{aligned}\\operatorname{Var}[X]&=\\frac{14383}{256}-\\left(\\frac{1549}{256}\\right)^{2}\\\\&=\\frac{1282647}{65536}=19.57\\end{aligned}$$'
     +'$$\\sigma_X=\\sqrt{19.57}=4.424$$<br>'
     +'<b>Check.</b> A shift does not change a variance, so use $W=X-6$ with values $-5$, $-3$, $-1$, $1$, $6$. Then $E[W]=\\tfrac{1549}{256}-6=\\tfrac{13}{256}$ and $E[W^{2}]=\\tfrac{25\\cdot64+9\\cdot48+36+27+36\\cdot81}{256}=\\tfrac{5011}{256}$. So $\\operatorname{Var}[W]=\\tfrac{5011\\cdot256-169}{65536}=\\tfrac{1282647}{65536}$, as in (d).',
  err:'Writing $P(X>4)=1-F_X(5)$. The event $X>4$ includes $x=5$, so its complement is $X\\le4$, and $F_X(4)=F_X(3)=\\tfrac{112}{256}$.',
  figSol:()=>pair(
    figPmf({ w:520, h:360, xs:[1,3,5,7,12], ps:[64/256,48/256,36/256,27/256,81/256], labs:true,
      pl:['\\tfrac{64}{256}','\\tfrac{48}{256}','\\tfrac{36}{256}','\\tfrac{27}{256}','\\tfrac{81}{256}'],
      key:x=> x>4 ? 'out' : null, xr:[-0.2,13.2], xticks:[1,3,5,7,12], yr:[0,0.42], yticks:[0,0.1,0.2,0.3] }),
    figCdf({ w:520, h:360, xs:[1,3,5,7,12], ps:[64/256,48/256,36/256,27/256,81/256], xr:[-0.2,13.2], xticks:[1,3,5,7,12],
      yticks:[0,112/256,1], axes:{ ytickfmt:v=> v===0 ? '0' : v===1 ? '1' : '112/256' }, key:i=> i===1 ? 'h' : null,
      legend:[['h','$F_X(4)=\\tfrac{112}{256}$']], at:'tc' })) },

{ id:'D3-06', module:'M3', type:'mean', src:'MT1 Q4 (doubling)',
  stem:'A player has $15$ tokens. Each round, the player bets on whether one roll of a fair die is even. The bet is won with probability $\\tfrac12$, independently of the other rounds. A won bet returns the stake plus an equal amount, and a lost bet loses the stake. The player bets $1$ token, doubles the bet after every loss, and stops at the first win or when the next bet cannot be paid. Let $X$ be the number of tokens at the end.',
  parts:['Find the PMF of $X$.',
         'Find $E[X]$.',
         'Compare $E[X]$ with the $15$ tokens of the start, and explain the result in one or two sentences.',
         'The same strategy is used in a game won with probability $0.45$. Find $E[X]$ and the expected loss.'],
  sol:'<b>Given.</b> $15$ tokens, bets of $1$, $2$, $4$, $8$ doubled after each loss, and a win probability of $\\tfrac12$ each round.<br>'
     +'<b>Find.</b> $P_X$, $E[X]$, a comparison with $15$, and $E[X]$ with a win probability of $0.45$.<br>'
     +'<b>Method.</b> List the plays: a first win on round $k$, or four losses. Each play gives one value of $X$, and its probability is a product over independent rounds.<br>'
     +'<b>Solution — (a).</b> The bets $1$, $2$, $4$, $8$ use $1+2+4+8=15$ tokens, so there are at most four rounds. A first win on round $k$ follows $k-1$ losses, which cost $1+2+\\dots+2^{k-2}=2^{k-1}-1$ tokens. The win pays $2^{k-1}$, so the play ends with'
     +'$$X=15-(2^{k-1}-1)+2^{k-1}=16$$'
     +'Four losses in a row leave nothing. So $S_X=\\{0,16\\}$ and'
     +'$$\\begin{aligned}P_X(16)&=\\tfrac12+\\tfrac14+\\tfrac18+\\tfrac{1}{16}=\\tfrac{15}{16}\\\\P_X(0)&=\\left(\\tfrac12\\right)^{4}=\\tfrac{1}{16}\\end{aligned}$$<br>'
     +'<b>Solution — (b).</b> Weight the two values:'
     +'$$E[X]=0\\cdot\\frac{1}{16}+16\\cdot\\frac{15}{16}=15$$<br>'
     +'<b>Solution — (c).</b> $E[X]=15$ is the starting amount. The strategy wins $1$ token with probability $\\tfrac{15}{16}$ and loses all $15$ with probability $\\tfrac{1}{16}$, and these balance. A rule for the size of the bets cannot turn a fair game into a profitable one.<br>'
     +'<b>Solution — (d).</b> Four losses now have probability $0.55^{4}=0.09150625$, and $X=16$ otherwise:'
     +'$$\\begin{aligned}E[X]&=16\\,(1-0.09150625)\\\\&=16\\cdot0.90849375=14.5359\\end{aligned}$$'
     +'The expected loss is $15-14.5359=0.4641$ tokens.<br>'
     +'<b>Check.</b> Use the gain $X-15$, which is $+1$ or $-15$. In (b), $1\\cdot\\tfrac{15}{16}-15\\cdot\\tfrac{1}{16}=0$. In (d), $1\\cdot0.90849375-15\\cdot0.09150625=0.90849375-1.37259375$, a loss of $0.4641$.',
  err:'Concluding from $P_X(16)=\\tfrac{15}{16}$ that the strategy pays. The rare loss of $15$ tokens exactly cancels the frequent gain of $1$.',
  figSol:()=>figPmf({ xs:[0,16], ps:[1/16,15/16], labs:true, pl:['\\tfrac{1}{16}','\\tfrac{15}{16}'], key:x=> x===16 ? 'out' : 'err',
    xr:[-1.5,17.5], xticks:[0,5,10,15,16], yr:[0,1.2], yticks:[0,0.5,1],
    extra:a=>{ a.vline(15, { color:C.h, dash:'5 4', width:1.6, opacity:1 }); a.note(15, 1.08, 'E[X]=15', { tex:true, anchor:'end', dx:-8, color:C.h, fs:15 }); },
    legend:[['out','a win on some round'],['err','four losses'],['h','$E[X]$','dash']], at:'tl' }) },

{ id:'D3-07', module:'M3', type:'var', src:'FIN Q1 (absorbing loss)',
  stem:'A diver starts with $5$ coins in a bag and makes at most two dives. Each dive adds $5$ coins with probability $0.4$ or $15$ coins with probability $0.35$. With probability $0.25$ the bag tears: every coin is lost and the diving ends at once. Dives are independent. Let $X$ be the number of coins at the end.',
  parts:['Draw the tree of the dives and find the PMF of $X$.',
         'Find $E[X]$.',
         'Find $\\operatorname{Var}[X]$ and $\\sigma_X$.',
         'The diver ends with some coins. Find the probability of ending with at least $25$.'],
  sol:'<b>Given.</b> Start at $5$ coins. Each dive gives $+5$ with probability $0.4$, $+15$ with probability $0.35$, or a tear with probability $0.25$. A tear ends the diving with $X=0$.<br>'
     +'<b>Find.</b> $P_X$, $E[X]$, $\\operatorname{Var}[X]$, $\\sigma_X$ and $P(X\\ge25\\mid X>0)$.<br>'
     +'<b>Method.</b> The second dive happens only if the first does not tear the bag, so draw a tree. Multiply along each path and add the paths with the same final amount.<br>'
     +'<b>Solution — (a).</b> The tear can come on the first dive or on the second:'
     +'$$P_X(0)=0.25+0.4\\cdot0.25+0.35\\cdot0.25=0.25+0.1+0.0875=0.4375$$'
     +'Two good dives give $5+5+5=15$, $5+5+15=25$ in either order, or $5+15+15=35$:'
     +'$$\\begin{aligned}P_X(15)&=0.4^{2}=0.16\\\\P_X(25)&=2\\cdot0.4\\cdot0.35=0.28\\\\P_X(35)&=0.35^{2}=0.1225\\end{aligned}$$<br>'
     +'<b>Solution — (b).</b> Weight each amount by its probability:'
     +'$$\\begin{aligned}E[X]&=15(0.16)+25(0.28)+35(0.1225)\\\\&=2.4+7+4.2875=13.6875\\end{aligned}$$<br>'
     +'<b>Solution — (c).</b> The second moment, then the shortcut:'
     +'$$\\begin{aligned}E[X^{2}]&=225(0.16)+625(0.28)+1225(0.1225)\\\\&=36+175+150.0625=361.0625\\end{aligned}$$'
     +'$$\\begin{aligned}\\operatorname{Var}[X]&=361.0625-13.6875^{2}\\\\&=361.0625-187.34765625\\\\&=173.71484375\\end{aligned}$$'
     +'$$\\sigma_X=\\sqrt{173.71484375}=13.18$$<br>'
     +'<b>Solution — (d).</b> Divide the amounts of at least $25$ by every amount above $0$:'
     +'$$P(X\\ge25\\mid X>0)=\\frac{0.28+0.1225}{1-0.4375}=\\frac{0.4025}{0.5625}=\\frac{161}{225}=0.7156$$<br>'
     +'<b>Check.</b> Count in units of $5$ coins: $W=X/5$ takes the values $0$, $3$, $5$, $7$. Then $E[W]=3(0.16)+5(0.28)+7(0.1225)=2.7375$ and $E[W^{2}]=9(0.16)+25(0.28)+49(0.1225)=14.4425$. So $\\operatorname{Var}[W]=14.4425-7.49390625=6.94859375$, and $\\operatorname{Var}[X]=25\\operatorname{Var}[W]=173.71484375$.',
  err:'Letting the diving go on after a tear, as if every trip had two dives. A tear on the first dive ends the diving, so that path has probability $0.25$ and no second stage.',
  figSol:()=>figTree({ dy:78, labW:64, leafW:200, root:{ kids:[
    { lab:'+5', p:'0.4', kids:[{ lab:'+5', p:'0.4', leaf:'x=15,\\ 0.16' }, { lab:'+15', p:'0.35', leaf:'x=25,\\ 0.14', hi:'out' }, { lab:'\\text{T}', p:'0.25', leaf:'x=0,\\ 0.1', hi:'err' }] },
    { lab:'+15', p:'0.35', kids:[{ lab:'+5', p:'0.4', leaf:'x=25,\\ 0.14', hi:'out' }, { lab:'+15', p:'0.35', leaf:'x=35,\\ 0.1225', hi:'out' }, { lab:'\\text{T}', p:'0.25', leaf:'x=0,\\ 0.0875', hi:'err' }] },
    { lab:'\\text{T}', p:'0.25', leaf:'x=0,\\ 0.25', hi:'err' }] } }) },

{ id:'D3-08', module:'M3', type:'cdf', src:'FIN Q1 (extra shot)',
  stem:'An archer shoots two arrows at a far target. Each hits with probability $0.3$ and scores $6$ points. If both arrows hit, or both miss, the archer shoots one more arrow at a near target. It hits with probability $0.8$ and scores $2$ points. All shots are independent. Let $X$ be the total score.',
  parts:['Find the PMF of $X$.',
         'Sketch the CDF of $X$, and use it to find $P(2<X\\le12)$ and $P(X<6)$.',
         'Find $E[X]$.',
         'Find $\\operatorname{Var}[X]$ and $\\sigma_X$.'],
  sol:'<b>Given.</b> Two far arrows, each hitting with probability $0.3$ for $6$ points. A near arrow, hitting with probability $0.8$ for $2$ points, follows two hits or two misses.<br>'
     +'<b>Find.</b> $P_X$, $F_X$ with $P(2<X\\le12)$ and $P(X<6)$, $E[X]$, $\\operatorname{Var}[X]$ and $\\sigma_X$.<br>'
     +'<b>Method.</b> The third arrow depends on the first two, so split on the number of far hits. Multiply along each path, then cumulate the PMF for the CDF.<br>'
     +'<b>Solution — (a).</b> Two misses have probability $0.7^{2}=0.49$, one hit $2\\cdot0.3\\cdot0.7=0.42$, and two hits $0.3^{2}=0.09$. The near arrow follows the first and the last case:'
     +'$$\\begin{aligned}P_X(0)&=0.49\\cdot0.2=0.098\\\\P_X(2)&=0.49\\cdot0.8=0.392\\\\P_X(6)&=0.42\\\\P_X(12)&=0.09\\cdot0.2=0.018\\\\P_X(14)&=0.09\\cdot0.8=0.072\\end{aligned}$$<br>'
     +'<b>Solution — (b).</b> Add the PMF from the left. The CDF takes the values $0.098$, $0.49$, $0.91$, $0.928$ and $1$ from $x=0$, $2$, $6$, $12$ and $14$ on, and $0$ before $x=0$. The interval rule subtracts two values:'
     +'$$P(2<X\\le12)=F_X(12)-F_X(2)=0.928-0.49=0.438$$'
     +'The event $X<6$ leaves out $x=6$, so it uses the left limit at $6$:'
     +'$$P(X<6)=F_X(6^{-})=F_X(2)=0.49$$<br>'
     +'<b>Solution — (c).</b> Weight each score by its probability:'
     +'$$\\begin{aligned}E[X]&=2(0.392)+6(0.42)+12(0.018)+14(0.072)\\\\&=0.784+2.52+0.216+1.008=4.528\\end{aligned}$$<br>'
     +'<b>Solution — (d).</b> The second moment, then the shortcut:'
     +'$$\\begin{aligned}E[X^{2}]&=4(0.392)+36(0.42)+144(0.018)+196(0.072)\\\\&=1.568+15.12+2.592+14.112=33.392\\end{aligned}$$'
     +'$$\\begin{aligned}\\operatorname{Var}[X]&=33.392-4.528^{2}\\\\&=33.392-20.502784=12.889216\\end{aligned}$$'
     +'$$\\sigma_X=\\sqrt{12.889216}=3.590$$<br>'
     +'<b>Check.</b> Count in units of $2$ points: $W=X/2$ takes the values $0$, $1$, $3$, $6$, $7$. Then $E[W]=0.392+1.26+0.108+0.504=2.264$, half of $4.528$. Also $E[W^{2}]=0.392+3.78+0.648+3.528=8.348$, so $\\operatorname{Var}[W]=8.348-5.125696=3.222304$ and $4\\operatorname{Var}[W]=12.889216$.',
  err:'Reading $F_X(2)$ as $0.098$, the value just before the jump. At a jump the CDF takes the upper value, so $F_X(2)=0.49$.',
  figSol:()=>figCdf({ xs:[0,2,6,12,14], ps:[0.098,0.392,0.42,0.018,0.072], xr:[-1.5,16], xticks:[0,2,6,12,14],
    yticks:[0,0.098,0.49,0.91,0.928,1], vals:['0.098','0.49','0.91','0.928','1'], key:i=> i===2 || i===3 ? 'out' : i===1 ? 'h' : null,
    legend:[['h','$F_X(2)=0.49$'],['out','climb to $F_X(12)=0.928$']], at:'tl' }) },

{ id:'D3-09', module:'M3', type:'family', src:'FIN Q1 (connecting route)',
  stem:'A parcel travels from the sender to a hub, and then from the hub to the receiver. It goes through the North hub with probability $0.4$ and through the South hub with probability $0.6$. Through North, each of the two legs is late with probability $0.25$. Through South, each leg is late with probability $0.5$. Given the hub, the two legs are independent. Let $D$ be the number of late legs.',
  parts:['Find the probability that at least one leg is late, $P(D\\ge1)$.',
         'Find the PMF of $D$, and name the family of $D$ given the hub.',
         'Find $E[D]$ and $\\operatorname{Var}[D]$.',
         'Both legs are late. Find the probability that it went through North.'],
  sol:'<b>Given.</b> $P(\\text{North})=0.4$ and $P(\\text{South})=0.6$. A leg is late with probability $0.25$ through North and $0.5$ through South, independently given the hub.<br>'
     +'<b>Find.</b> $P(D\\ge1)$, $P_D$, $E[D]$, $\\operatorname{Var}[D]$ and $P(\\text{North}\\mid D=2)$.<br>'
     +'<b>Method.</b> Split on the hub. Given the hub, $D$ counts late legs among two independent legs with one probability, so it is binomial with $n=2$. Then add over the two hubs.<br>'
     +'<b>Solution — (a).</b> $D=0$ needs both legs on time. So'
     +'$$\\begin{aligned}P(D=0)&=0.4\\cdot0.75^{2}+0.6\\cdot0.5^{2}\\\\&=0.225+0.15=0.375\\end{aligned}$$'
     +'$$P(D\\ge1)=1-0.375=0.625$$<br>'
     +'<b>Solution — (b).</b> Given North, $D$ is binomial $(2,0.25)$. Given South, $D$ is binomial $(2,0.5)$. Weight each binomial PMF by the probability of its hub:'
     +'$$\\begin{aligned}P_D(0)&=0.375\\\\P_D(1)&=0.4\\cdot2\\cdot0.25\\cdot0.75+0.6\\cdot2\\cdot0.5\\cdot0.5=0.15+0.3=0.45\\\\P_D(2)&=0.4\\cdot0.25^{2}+0.6\\cdot0.5^{2}=0.025+0.15=0.175\\end{aligned}$$<br>'
     +'<b>Solution — (c).</b> Use the PMF of $D$, then the shortcut:'
     +'$$\\begin{aligned}E[D]&=1(0.45)+2(0.175)=0.8\\\\E[D^{2}]&=1(0.45)+4(0.175)=1.15\\\\\\operatorname{Var}[D]&=1.15-0.8^{2}=0.51\\end{aligned}$$<br>'
     +'<b>Solution — (d).</b> The North leaf with $D=2$ over both leaves with $D=2$:'
     +'$$P(\\text{North}\\mid D=2)=\\frac{0.025}{0.175}=\\frac17$$<br>'
     +'<b>Check.</b> The PMF adds to $0.375+0.45+0.175=1$. By the definition, $\\operatorname{Var}[D]=(0-0.8)^{2}(0.375)+(1-0.8)^{2}(0.45)+(2-0.8)^{2}(0.175)=0.24+0.018+0.252=0.51$.',
  err:'Using one binomial $(2,0.4)$ with the average probability of a late leg $0.4\\cdot0.25+0.6\\cdot0.5=0.4$. It gives $P_D(0)=0.36$, not $0.375$. The two legs share the hub, so they are not independent.',
  figSol:()=>figTree({ dy:78, labW:84, leafW:190, root:{ kids:[
    { lab:'\\text{N}', p:'0.4', kids:[{ lab:'D=0', p:'0.5625', leaf:'0.225' }, { lab:'D=1', p:'0.375', leaf:'0.15' }, { lab:'D=2', p:'0.0625', leaf:'0.025', hi:'out' }] },
    { lab:'\\text{S}', p:'0.6', kids:[{ lab:'D=0', p:'0.25', leaf:'0.15' }, { lab:'D=1', p:'0.5', leaf:'0.3' }, { lab:'D=2', p:'0.25', leaf:'0.15', hi:'h' }] }] } }) },

/* ---- textbook shapes --------------------------------------------------- */

{ id:'D3-10', module:'M3', type:'pmf', src:'YG P3.3.18',
  stem:'Two robots, A and B, play rounds of a game until one of them has won $3$ rounds. Robot A wins each round with probability $0.6$, independently of the other rounds. An outcome is the sequence of round winners, such as ABAA. Let $N$ be the number of rounds played, $W$ the number of rounds A wins and $L$ the number of rounds A loses.',
  parts:['For the outcome BABAA, give the values of $N$, $W$ and $L$. State the ranges $S_N$, $S_W$ and $S_L$, and write $L$ as a function of $N$ and $W$.',
         'List the outcomes in the event $\\{N=3\\}$, and count the outcomes in $\\{N=4\\}$ and in $\\{N=5\\}$.',
         'Find the PMF of $N$.',
         'Describe the event $\\{W=3\\}$ in words and find its probability. Find also $P(\\{W=3\\}\\cap\\{N=5\\})$.'],
  sol:'<b>Given.</b> Rounds until one robot has $3$ wins. A wins a round with probability $0.6$ and B with probability $0.4$, independently.<br>'
     +'<b>Find.</b> $N$, $W$, $L$ at BABAA, the three ranges, the sizes of $\\{N=n\\}$, $P_N$, $P(W=3)$ and $P(\\{W=3\\}\\cap\\{N=5\\})$.<br>'
     +'<b>Method.</b> $N$, $W$ and $L$ are three functions on the same sample space of sequences. A sequence with $a$ wins for A and $b$ for B has probability $0.6^{a}\\,0.4^{b}$, because the rounds are independent.<br>'
     +'<b>Solution — (a).</b> BABAA has five rounds, three won by A and two lost. So $N=5$, $W=3$, $L=2$. A series needs at least $3$ rounds and ends by round $5$, since five rounds give one robot $3$ wins. A can win from $0$ to $3$ rounds, and lose from $0$ to $3$:'
     +'$$S_N=\\{3,4,5\\},\\qquad S_W=S_L=\\{0,1,2,3\\},\\qquad L=N-W$$<br>'
     +'<b>Solution — (b).</b> Three rounds end the series only if one robot wins all three:'
     +'$$\\{N=3\\}=\\{\\text{AAA},\\text{BBB}\\}$$'
     +'For $N=4$, the winner takes round $4$ and two of the first three rounds. For $N=5$, the winner takes round $5$ and two of the first four. Either robot can be the winner:'
     +'$$|\\{N=4\\}|=2\\binom32=6,\\qquad |\\{N=5\\}|=2\\binom42=12$$<br>'
     +'<b>Solution — (c).</b> Add the probabilities of the sequences in each event:'
     +'$$\\begin{aligned}P_N(3)&=0.6^{3}+0.4^{3}=0.216+0.064=0.28\\\\P_N(4)&=3(0.6^{3})(0.4)+3(0.4^{3})(0.6)=0.2592+0.1152=0.3744\\\\P_N(5)&=6(0.6^{2})(0.4^{2})(0.6+0.4)=0.3456\\end{aligned}$$<br>'
     +'<b>Solution — (d).</b> $\\{W=3\\}$ is the event that A wins the series. A takes the last round and two earlier ones, in $3$, $4$ or $5$ rounds:'
     +'$$\\begin{aligned}P(W=3)&=0.216+0.2592+6(0.6^{3})(0.4^{2})\\\\&=0.216+0.2592+0.20736=0.68256\\end{aligned}$$'
     +'The last term is the series that A wins in five rounds, so $P(\\{W=3\\}\\cap\\{N=5\\})=0.20736$.<br>'
     +'<b>Check.</b> $P_N$ adds to $0.28+0.3744+0.3456=1$. B wins the series with probability $0.064+0.1152+6(0.4^{3})(0.6^{2})=0.064+0.1152+0.13824=0.31744$, and $1-0.68256=0.31744$. The counts give $2+6+12=20$ outcomes.',
  err:'Counting $\\binom43=4$ orders for $N=4$ and one winner. The fourth round must be the winner’s third win, so only the first three rounds are free: $\\binom32=3$ orders.',
  figSol:()=>figPmf({ xs:[3,4,5], ps:[0.28,0.3744,0.3456], labs:true, key:n=> n===5 ? 'out' : 'in', xlabel:'n', ylabel:'P_N(n)',
    xr:[2.2,5.8], xticks:[3,4,5], yr:[0,0.5], yticks:[0,0.1,0.2,0.3,0.4],
    extra:a=>{ a.point(5, 0.20736, { r:6, color:C.h }); a.note(5, 0.20736, '0.20736', { tex:true, anchor:'start', dx:12, color:C.h, fs:15 }); },
    legend:[['out','$P_N(5)$'],['h','A wins in five rounds','dot']], at:'tl' }) },

{ id:'D3-11', module:'M3', type:'pmf', src:'YG P3.2.6',
  stem:'A software update is first tested on a phone. If that test passes, it gets one second test on a tablet, and testing then stops. If the first test fails, testing stops at once. Each test passes with probability $0.7$, independently. Let $Y$ be the number of tests passed and $K$ the number of tests run. The developer earns a bonus of $B=20+30Y$ points.',
  parts:['List the sample space with the probability of each outcome, and give $Y$ and $K$ for each outcome. State $S_Y$ and $S_K$.',
         'Write the events $\\{Y=1\\}$, $\\{K=2\\}$ and $\\{Y\\ge1\\}$ as sets of outcomes. Which two are the same event? Find the PMF of $Y$.',
         'Find the PMF of $K$.',
         'Find the range $S_B$, the PMF of $B$ and $P(B>40)$.'],
  sol:'<b>Given.</b> A second test only after a pass. Each test passes with probability $0.7$, independently. $B=20+30Y$.<br>'
     +'<b>Find.</b> The outcomes with $Y$ and $K$, the events, $P_Y$, $P_K$, $S_B$, $P_B$ and $P(B>40)$.<br>'
     +'<b>Method.</b> Write each outcome as the sequence of test results, with p for a pass and f for a fail. A random variable gives each outcome a number, and an event $\\{Y=y\\}$ collects the outcomes with that number.<br>'
     +'<b>Solution — (a).</b> A fail on the first test ends the testing, so there are three outcomes:'
     +'$$\\begin{aligned}P(\\text{f})&=0.3, & Y&=0, & K&=1\\\\P(\\text{pf})&=0.7\\cdot0.3=0.21, & Y&=1, & K&=2\\\\P(\\text{pp})&=0.7^{2}=0.49, & Y&=2, & K&=2\\end{aligned}$$'
     +'So $S_Y=\\{0,1,2\\}$ and $S_K=\\{1,2\\}$.<br>'
     +'<b>Solution — (b).</b> Collect the outcomes:'
     +'$$\\{Y=1\\}=\\{\\text{pf}\\},\\qquad \\{K=2\\}=\\{\\text{pf},\\text{pp}\\},\\qquad \\{Y\\ge1\\}=\\{\\text{pf},\\text{pp}\\}$$'
     +'So $\\{K=2\\}=\\{Y\\ge1\\}$: a second test runs exactly when the first one passes. The PMF of $Y$ reads off (a): $P_Y(0)=0.3$, $P_Y(1)=0.21$, $P_Y(2)=0.49$, and $0$ otherwise.<br>'
     +'<b>Solution — (c).</b> One test is the outcome f, and two tests are the other two:'
     +'$$P_K(1)=0.3,\\qquad P_K(2)=0.21+0.49=0.7$$<br>'
     +'<b>Solution — (d).</b> $B=20+30Y$ sends $0$, $1$, $2$ to $20$, $50$, $80$. The map is one to one, so each value keeps its probability:'
     +'$$P_B(20)=0.3,\\qquad P_B(50)=0.21,\\qquad P_B(80)=0.49$$'
     +'$B>40$ is the event $Y\\ge1$, so $P(B>40)=0.21+0.49=0.7$.<br>'
     +'<b>Check.</b> $P_Y$ adds to $0.3+0.21+0.49=1$. By (b), $P_K(2)$ must equal $P(Y\\ge1)=1-P_Y(0)=0.7$, and it does.',
  err:'Listing four outcomes pp, pf, fp, ff. After a fail there is no second test, so fp and ff are not outcomes, and $P(\\text{f})=0.3$ is one outcome.',
  figSol:()=>figTree({ dy:70, labW:46, leafW:300, root:{ kids:[
    { lab:'\\text{p}', p:'0.7', kids:[{ lab:'\\text{p}', p:'0.7', leaf:'Y=2,\\ K=2,\\ 0.49', hi:'out' }, { lab:'\\text{f}', p:'0.3', leaf:'Y=1,\\ K=2,\\ 0.21', hi:'out' }] },
    { lab:'\\text{f}', p:'0.3', leaf:'Y=0,\\ K=1,\\ 0.3' }] } }) },

{ id:'D3-12', module:'M3', type:'pmf', src:'YG P3.2.2',
  stem:'A random variable $V$ has the PMF $P_V(v)=c\\,2^{v}$ for $v\\in\\{0,1,2,3,4\\}$, and $P_V(v)=0$ otherwise.',
  parts:['Find the constant $c$.',
         'Find the probability that $V$ is even, and the probability that $V$ is a perfect square.',
         'Find $P(V>2)$.',
         'Find $P(V\\ge2\\mid V\\le3)$.'],
  sol:'<b>Given.</b> $P_V(v)=c\\,2^{v}$ on $S_V=\\{0,1,2,3,4\\}$.<br>'
     +'<b>Find.</b> $c$, $P(V\\text{ even})$, $P(V\\text{ a perfect square})$, $P(V>2)$ and $P(V\\ge2\\mid V\\le3)$.<br>'
     +'<b>Method.</b> The PMF adds to $1$, which fixes $c$. The probability of an event is the sum of the PMF over the values in it. A conditional probability divides two such sums.<br>'
     +'<b>Solution — (a).</b> The values of $2^{v}$ are $1$, $2$, $4$, $8$, $16$:'
     +'$$c\\,(1+2+4+8+16)=31c=1,\\qquad c=\\frac{1}{31}$$<br>'
     +'<b>Solution — (b).</b> The even values are $0$, $2$, $4$. The perfect squares in the range are $0$, $1$, $4$:'
     +'$$\\begin{aligned}P(V\\text{ even})&=\\frac{1+4+16}{31}=\\frac{21}{31}\\\\P(V\\text{ a perfect square})&=\\frac{1+2+16}{31}=\\frac{19}{31}\\end{aligned}$$<br>'
     +'<b>Solution — (c).</b> The values above $2$ are $3$ and $4$:'
     +'$$P(V>2)=\\frac{8+16}{31}=\\frac{24}{31}$$<br>'
     +'<b>Solution — (d).</b> $P(V\\le3)=\\tfrac{15}{31}>0$, so the conditional probability is defined. The intersection is $\\{2,3\\}$:'
     +'$$P(V\\ge2\\mid V\\le3)=\\frac{(4+8)/31}{15/31}=\\frac{12}{15}=\\frac45$$<br>'
     +'<b>Check.</b> In (c), use the complement: $1-\\tfrac{1+2+4}{31}=\\tfrac{24}{31}$. In (b), the odd values give $\\tfrac{2+8}{31}=\\tfrac{10}{31}$, and $\\tfrac{21}{31}+\\tfrac{10}{31}=1$.',
  err:'Leaving out $v=0$ and finding $c=\\tfrac{1}{30}$. The range starts at $0$, and $2^{0}=1$.',
  figSol:()=>figPmf({ xs:[0,1,2,3,4], ps:[1/31,2/31,4/31,8/31,16/31], labs:true,
    pl:['\\tfrac{1}{31}','\\tfrac{2}{31}','\\tfrac{4}{31}','\\tfrac{8}{31}','\\tfrac{16}{31}'],
    key:v=> v>2 ? 'out' : null, xlabel:'v', ylabel:'P_V(v)', xr:[-0.8,4.8], yr:[0,0.68], yticks:[0,0.2,0.4,0.6], axes:{ ytickfmt:()=>'' },
    legend:[['out','(c) $V>2$']], at:'tl' }) },

{ id:'D3-13', module:'M3', type:'pmf', src:'YG P3.2.11',
  stem:'A learner takes a driving test until she passes. Each attempt passes with probability $0.6$, independently of the others. The rules allow at most $4$ attempts. Let $K$ be the number of attempts she makes.',
  parts:['Draw the tree of the attempts and find the PMF of $K$.',
         'Find the probability that she never passes.',
         'Find $P(K\\ge3)$, and the probability that she passes given $K=4$.',
         'The limit of $4$ attempts is raised to $n$. Find the smallest $n$ for which the probability of never passing is below $0.001$.'],
  sol:'<b>Given.</b> Independent attempts, each succeeding with probability $0.6$. Stop at the first success, and after $4$ attempts at most.<br>'
     +'<b>Find.</b> $P_K$, $P(\\text{never})$, $P(K\\ge3)$, $P(\\text{passes}\\mid K=4)$ and the smallest $n$.<br>'
     +'<b>Method.</b> The tree has one branch to a leaf at each success and one branch onwards at each failure. Multiply along a path, and add the leaves with the same $K$.<br>'
     +'<b>Solution — (a).</b> For $k\\le3$, $K=k$ means $k-1$ failures and then a success. $K=4$ means three failures, whatever the fourth attempt does:'
     +'$$\\begin{aligned}P_K(1)&=0.6\\\\P_K(2)&=0.4\\cdot0.6=0.24\\\\P_K(3)&=0.4^{2}\\cdot0.6=0.096\\\\P_K(4)&=0.4^{3}=0.064\\end{aligned}$$<br>'
     +'<b>Solution — (b).</b> Never passing is four failures in a row:'
     +'$$P(\\text{never})=0.4^{4}=0.0256$$<br>'
     +'<b>Solution — (c).</b> Add the last two values, then divide one leaf of $K=4$ by both:'
     +'$$P(K\\ge3)=0.096+0.064=0.16$$'
     +'$$P(\\text{passes}\\mid K=4)=\\frac{0.4^{3}\\cdot0.6}{0.4^{3}}=\\frac{0.0384}{0.064}=0.6$$<br>'
     +'<b>Solution — (d).</b> With $n$ attempts she never passes with probability $0.4^{n}$. The target is $0.4^{n}<0.001$. Take logarithms. $\\ln0.4$ is negative, so dividing by it turns the inequality round:'
     +'$$n>\\frac{\\ln0.001}{\\ln0.4}=7.539,\\qquad n=8$$<br>'
     +'<b>Check.</b> The PMF adds to $0.6+0.24+0.096+0.064=1$. In (c), $K\\ge3$ means the first two attempts fail, and $0.4^{2}=0.16$. In (d), $0.4^{7}=0.0016384$ is above $0.001$ and $0.4^{8}=0.00065536$ is below it.',
  err:'Writing $P_K(4)=0.4^{3}\\cdot0.6=0.0384$. She also stops after a fourth failure, so $P_K(4)=0.4^{3}=0.064$.',
  figSol:()=>figTree({ dy:58, labW:46, leafW:230, root:{ kids:[
    { lab:'\\text{s}', p:'0.6', leaf:'K=1,\\ 0.6' },
    { lab:'\\text{f}', p:'0.4', kids:[
      { lab:'\\text{s}', p:'0.6', leaf:'K=2,\\ 0.24' },
      { lab:'\\text{f}', p:'0.4', kids:[
        { lab:'\\text{s}', p:'0.6', leaf:'K=3,\\ 0.096' },
        { lab:'\\text{f}', p:'0.4', kids:[
          { lab:'\\text{s}', p:'0.6', leaf:'K=4,\\ 0.0384', hi:'out' },
          { lab:'\\text{f}', p:'0.4', leaf:'K=4,\\ 0.0256', hi:'err' }] }] }] }] } }) },

{ id:'D3-14', module:'M3', type:'pmf', src:'YG P3.2.10',
  stem:'A scratch card wins with probability $0.24$. A winning card shows a prize of $1$, $2$, $5$ or $20$ euros. Among winning cards these four prizes appear in the ratio $6:3:2:1$. Let $B$ be the prize of one card in euros, with $B=0$ for a losing card.',
  parts:['Find the PMF of $B$.',
         'Find $P(B\\ge5)$.',
         'The card wins. Find the probability that its prize is at least $2$ euros.',
         'Find $P(1<B\\le5)$ and $P(B<5)$.'],
  sol:'<b>Given.</b> $P(\\text{win})=0.24$. Among winners the prizes $1$, $2$, $5$, $20$ appear in the ratio $6:3:2:1$.<br>'
     +'<b>Find.</b> $P_B$, $P(B\\ge5)$, $P(B\\ge2\\mid B>0)$, $P(1<B\\le5)$ and $P(B<5)$.<br>'
     +'<b>Method.</b> The ratio splits the probability of winning, $0.24$, into four shares. Each event is then a sum of PMF values.<br>'
     +'<b>Solution — (a).</b> The ratio has $6+3+2+1=12$ parts, so the shares are $\\tfrac{6}{12}$, $\\tfrac{3}{12}$, $\\tfrac{2}{12}$, $\\tfrac{1}{12}$ of $0.24$:'
     +'$$\\begin{aligned}P_B(0)&=1-0.24=0.76\\\\P_B(1)&=\\tfrac{6}{12}\\cdot0.24=0.12\\\\P_B(2)&=\\tfrac{3}{12}\\cdot0.24=0.06\\\\P_B(5)&=\\tfrac{2}{12}\\cdot0.24=0.04\\\\P_B(20)&=\\tfrac{1}{12}\\cdot0.24=0.02\\end{aligned}$$<br>'
     +'<b>Solution — (b).</b> Add the two largest prizes:'
     +'$$P(B\\ge5)=0.04+0.02=0.06$$<br>'
     +'<b>Solution — (c).</b> $P(B>0)=0.24>0$. Every prize of at least $2$ is a win, so the intersection is $\\{B\\ge2\\}$:'
     +'$$P(B\\ge2\\mid B>0)=\\frac{0.06+0.04+0.02}{0.24}=\\frac{0.12}{0.24}=\\frac12$$<br>'
     +'<b>Solution — (d).</b> The values in $(1,5]$ are $2$ and $5$. The values below $5$ are $0$, $1$, $2$:'
     +'$$P(1<B\\le5)=0.06+0.04=0.1,\\qquad P(B<5)=0.76+0.12+0.06=0.94$$<br>'
     +'<b>Check.</b> The PMF adds to $0.76+0.12+0.06+0.04+0.02=1$. In (c), the ratio alone gives $\\tfrac{3+2+1}{12}=\\tfrac12$. In (d), $P(B<5)=1-P(B\\ge5)=1-0.06=0.94$.',
  err:'Splitting the whole probability $1$ in the ratio $6:3:2:1$. The ratio holds among winning cards, so it splits $0.24$, and $P_B(0)=0.76$.',
  figSol:()=>figPmf({ xs:[0,1,2,5,20], ps:[0.76,0.12,0.06,0.04,0.02], labs:true, lfs:14, key:b=> b>=2 ? 'out' : b===1 ? 'h' : null,
    xlabel:'b', ylabel:'P_B(b)', xr:[-1,21], xticks:[0,1,2,5,10,15,20], yr:[0,0.95], yticks:[0,0.2,0.4,0.6,0.8], axes:{ ytickfmt:()=>'' },
    legend:[['out','(c) a win of at least $2$'],['h','a win of $1$']] }) },

{ id:'D3-15', module:'M3', type:'family', src:'YG P3.3.1',
  stem:'An airline sells more tickets than there are seats on a flight. The number $Y$ of ticket holders who do not show up is equally likely to be any integer from $3$ to $11$.',
  parts:['Write the PMF of $Y$, and name its family with its parameters.',
         'Find $P(Y>9)$ and $P(5\\le Y\\le8)$.',
         'The airline sells $6$ tickets more than there are seats. Someone is refused a seat when $Y<6$. Find the probability of this.',
         'Find the largest number $m$ of extra tickets for which the probability of refusing someone a seat is at most $0.2$.'],
  sol:'<b>Given.</b> $Y$ takes the integers $3,\\dots,11$ with equal probability.<br>'
     +'<b>Find.</b> $P_Y$ with its family, $P(Y>9)$, $P(5\\le Y\\le8)$, $P(Y<6)$ and the largest $m$.<br>'
     +'<b>Method.</b> Equally likely integers from $k$ to $l$ form the discrete uniform $(k,l)$ family, with $l-k+1$ values. An event with $j$ of the values has probability $j/(l-k+1)$.<br>'
     +'<b>Solution — (a).</b> There are $11-3+1=9$ values, so'
     +'$$P_Y(y)=\\begin{cases}\\tfrac19, & y=3,4,\\dots,11\\\\ 0, & \\text{otherwise}\\end{cases}$$'
     +'This is the discrete uniform $(3,11)$ PMF.<br>'
     +'<b>Solution — (b).</b> Count the values in each event:'
     +'$$P(Y>9)=P(Y\\in\\{10,11\\})=\\frac29,\\qquad P(5\\le Y\\le8)=\\frac49$$<br>'
     +'<b>Solution — (c).</b> $Y<6$ holds for $3$, $4$, $5$:'
     +'$$P(Y<6)=\\frac39=\\frac13$$<br>'
     +'<b>Solution — (d).</b> With $m$ extra tickets, someone is refused when $Y<m$. For $4\\le m\\le12$ that event holds $m-3$ of the values, so'
     +'$$P(Y<m)=\\frac{m-3}{9}\\le0.2\\quad\\Longleftrightarrow\\quad m-3\\le1.8\\quad\\Longleftrightarrow\\quad m\\le4.8$$'
     +'So $m=4$, with probability $\\tfrac19$ of refusing someone.<br>'
     +'<b>Check.</b> $m=5$ gives $P(Y<5)=\\tfrac29=0.2222$, above $0.2$. $m=4$ gives $\\tfrac19=0.1111$. In (b), $\\{5,6,7,8\\}$ has $4$ values.',
  err:'Counting $l-k=8$ values and using $\\tfrac18$. The integers from $3$ to $11$ are $l-k+1=9$ values.',
  figSol:()=>figPmf({ xs:[3,4,5,6,7,8,9,10,11], ps:Array(9).fill(1/9), key:y=> y<4 ? 'out' : y<6 ? 'err' : null,
    xlabel:'y', ylabel:'P_Y(y)', xr:[1.6,12.4], xticks:[2,3,4,5,6,7,8,9,10,11,12], yr:[0,0.2], yticks:[0,1/9],
    axes:{ ytickfmt:v=> v===0 ? '0' : '1/9' },
    legend:[['err','(c) refused with $6$ extra: $Y<6$'],['out','(d) refused with $4$ extra: $Y<4$']], at:'tr' }) },

{ id:'D3-16', module:'M3', type:'family', src:'YG P3.3.6',
  stem:'A delivery robot tries to dock at its charger. Each attempt succeeds with probability $0.4$, independently of the others, and the robot keeps trying until it docks. Let $N$ be the number of attempts, the successful one included.',
  parts:['Name the family of $N$, write its PMF, and find $P(N=3)$.',
         'Find $P(N>5)$.',
         'Find the probability that $N$ is even.',
         'The robot has failed $5$ times. Find the probability that it needs more than $8$ attempts in all, and compare it with $P(N>3)$.'],
  sol:'<b>Given.</b> Independent attempts, each succeeding with probability $p=0.4$, until the first success.<br>'
     +'<b>Find.</b> The family and $P_N$, $P(N=3)$, $P(N>5)$, $P(N\\text{ even})$ and $P(N>8\\mid N>5)$.<br>'
     +'<b>Method.</b> The trial of the first success is geometric $(p)$. “More than $n$ attempts” means the first $n$ attempts fail. A sum over every second value is a geometric series.<br>'
     +'<b>Solution — (a).</b> $N$ is geometric $(0.4)$. $N=n$ means $n-1$ failures and then a success:'
     +'$$P_N(n)=0.6^{n-1}\\,0.4,\\quad n=1,2,\\dots,\\qquad P(N=3)=0.6^{2}\\cdot0.4=0.144$$<br>'
     +'<b>Solution — (b).</b> More than $5$ attempts means five failures in a row:'
     +'$$P(N>5)=0.6^{5}=0.07776$$<br>'
     +'<b>Solution — (c).</b> Add the PMF at $n=2,4,6,\\dots$, that is $n=2j$ for $j=1,2,\\dots$ The terms form a geometric series with ratio $0.6^{2}=0.36$:'
     +'$$\\begin{aligned}P(N\\text{ even})&=\\sum_{j=1}^{\\infty}0.4\\cdot0.6^{2j-1}\\\\&=0.4\\cdot0.6\\sum_{j=1}^{\\infty}0.36^{\\,j-1}\\\\&=\\frac{0.24}{1-0.36}=\\frac{0.24}{0.64}=\\frac38=0.375\\end{aligned}$$<br>'
     +'<b>Solution — (d).</b> $P(N>5)>0$, and $\\{N>8\\}$ lies inside $\\{N>5\\}$, so the intersection is $\\{N>8\\}$:'
     +'$$P(N>8\\mid N>5)=\\frac{0.6^{8}}{0.6^{5}}=0.6^{3}=0.216$$'
     +'This equals $P(N>3)=0.6^{3}$. After five failures, the robot faces the same chances as at the start.<br>'
     +'<b>Check.</b> The odd values give $\\sum_{j\\ge1}0.4\\cdot0.36^{\\,j-1}=\\tfrac{0.4}{0.64}=\\tfrac58$, and $\\tfrac38+\\tfrac58=1$. In (b), $1-P(N\\le5)=1-0.4(1+0.6+0.36+0.216+0.1296)=1-0.92224=0.07776$.',
  err:'Counting the failures before the dock, not the attempts. That variable is $N-1$, its range starts at $0$, and its PMF is $0.6^{n}\\,0.4$.',
  figSol:()=>{ const xs = [1,2,3,4,5,6,7,8,9,10,11,12];
    return figPmf({ xs, ps:xs.map(n=>0.4*Math.pow(0.6,n-1)), key:n=> n>5 ? 'h' : n===3 ? 'out' : null, xlabel:'n', ylabel:'P_N(n)',
      xr:[0.2,12.8], yr:[0,0.48], yticks:[0,0.1,0.2,0.3,0.4], lab:n=> n===3 ? '0.144' : null,
      legend:[['out','(a) $P(N=3)$'],['h','(b) $N>5$: total $0.07776$']] }); } },

{ id:'D3-17', module:'M3', type:'family', src:'YG P3.3.10',
  stem:'Calls reach a taxi dispatcher at an average rate of $48$ an hour. The number of calls in an interval of $T$ minutes is Poisson with $\\alpha=\\lambda T$, where $\\lambda$ is the rate in calls a minute.',
  parts:['Find $\\lambda$ and the value of $\\alpha$ for $T=5$ minutes. Write the PMF of the number $K$ of calls in $5$ minutes, and find $P(K=3)$.',
         'Find $P(K\\le2)$.',
         'Find the probability of no call in $1.5$ minutes.',
         'Find the smallest $T$ for which at least one call arrives in $T$ minutes with probability at least $0.95$.'],
  sol:'<b>Given.</b> A rate of $48$ calls an hour, and a Poisson count with $\\alpha=\\lambda T$ in an interval of $T$ minutes.<br>'
     +'<b>Find.</b> $\\lambda$, $\\alpha$, $P_K$, $P(K=3)$, $P(K\\le2)$, $P(\\text{none in }1.5\\text{ min})$ and the smallest $T$.<br>'
     +'<b>Method.</b> Put the rate in the units of $T$ first. Then $P_K(k)=\\alpha^{k}e^{-\\alpha}/k!$, and “at least one” is the complement of $k=0$.<br>'
     +'<b>Solution — (a).</b> An hour is $60$ minutes:'
     +'$$\\lambda=\\frac{48}{60}=0.8\\text{ a minute},\\qquad \\alpha=0.8\\cdot5=4$$'
     +'$$P_K(k)=\\frac{4^{k}e^{-4}}{k!},\\quad k=0,1,2,\\dots,\\qquad P(K=3)=\\frac{4^{3}e^{-4}}{3!}=\\frac{64}{6}e^{-4}=0.1954$$<br>'
     +'<b>Solution — (b).</b> Add the first three terms:'
     +'$$P(K\\le2)=e^{-4}\\left(1+4+\\frac{4^{2}}{2}\\right)=13e^{-4}=0.2381$$<br>'
     +'<b>Solution — (c).</b> Now $\\alpha=0.8\\cdot1.5=1.2$, and no call is the term $k=0$:'
     +'$$P(\\text{none})=e^{-1.2}=0.3012$$<br>'
     +'<b>Solution — (d).</b> At least one call in $T$ minutes has probability $1-e^{-0.8T}$. The target needs $e^{-0.8T}\\le0.05$. Take logarithms, then divide by $-0.8$, which turns the inequality round:'
     +'$$T\\ge\\frac{\\ln 0.05}{-0.8}=\\frac{\\ln 20}{0.8}=3.745\\text{ minutes}$$<br>'
     +'<b>Check.</b> $e^{-4}=0.01832$, so $\\tfrac{64}{6}e^{-4}$ and $13e^{-4}$ give $0.1954$ and $0.2381$. In (d), $T=3.7$ gives $1-e^{-2.96}=0.9482$, below the target, and $T=3.8$ gives $1-e^{-3.04}=0.9522$.',
  err:'Mixing units: $\\alpha=48\\cdot5=240$ uses a rate an hour with $T$ in minutes. The rate must be $0.8$ a minute, so $\\alpha=4$.',
  figSol:()=>{ const fact = n => n<=1 ? 1 : n*fact(n-1), xs = [0,1,2,3,4,5,6,7,8,9,10,11,12];
    return figPmf({ xs, ps:xs.map(k=>Math.pow(4,k)*Math.exp(-4)/fact(k)), key:k=> k===3 ? 'out' : k<=2 ? 'h' : null,
      xlabel:'k', ylabel:'P_K(k)', xr:[-0.8,12.8], yr:[0,0.26], yticks:[0,0.1,0.2], lab:k=> k===3 ? '0.1954' : null,
      legend:[['out','(a) $P(K=3)$'],['h','(b) $K\\le2$: total $0.2381$']] }); } },

{ id:'D3-18', module:'M3', type:'family', src:'YG P3.3.14',
  stem:'A recruiter phones candidates one at a time until $3$ of them have accepted an interview. Each candidate accepts with probability $0.3$, independently of the others. Let $L$ be the number of calls made.',
  parts:['Name the family of $L$ and write its PMF.',
         'Find $P(L=5)$.',
         'Find $P(L\\ge6)$.',
         'Let $B$ be the number of acceptances among the first $8$ calls. Name the family of $B$, explain why $P(L\\le8)=P(B\\ge3)$, and find this probability.'],
  sol:'<b>Given.</b> Independent calls, each accepted with probability $p=0.3$, until the third acceptance.<br>'
     +'<b>Find.</b> The family and $P_L$, $P(L=5)$, $P(L\\ge6)$, and $P(L\\le8)$ through $B$.<br>'
     +'<b>Method.</b> The trial of the $k$-th success is Pascal $(k,p)$. A statement about $L$ is a statement about the number of successes in a fixed number of calls, which is binomial.<br>'
     +'<b>Solution — (a).</b> $L$ is Pascal $(3,0.3)$. $L=l$ means $2$ acceptances in the first $l-1$ calls and an acceptance on call $l$:'
     +'$$P_L(l)=\\binom{l-1}{2}\\,0.3^{3}\\,0.7^{\\,l-3},\\qquad l=3,4,5,\\dots$$<br>'
     +'<b>Solution — (b).</b> Put $l=5$:'
     +'$$P(L=5)=\\binom42\\,0.3^{3}\\,0.7^{2}=6\\cdot0.027\\cdot0.49=0.07938$$<br>'
     +'<b>Solution — (c).</b> $L\\ge6$ means at most $2$ acceptances in the first $5$ calls. Add the binomial terms for $0$, $1$ and $2$ acceptances:'
     +'$$\\begin{aligned}P(L\\ge6)&=0.7^{5}+5(0.3)(0.7^{4})+10(0.3^{2})(0.7^{3})\\\\&=0.16807+0.36015+0.3087=0.83692\\end{aligned}$$<br>'
     +'<b>Solution — (d).</b> $B$ counts successes in $8$ fixed calls, so it is binomial $(8,0.3)$. The third acceptance comes by call $8$ exactly when the first $8$ calls hold at least $3$ acceptances. So the two events are the same, and'
     +'$$\\begin{aligned}P(B\\ge3)&=1-\\left[0.7^{8}+8(0.3)(0.7^{7})+28(0.3^{2})(0.7^{6})\\right]\\\\&=1-\\left[0.05764801+0.19765032+0.29647548\\right]\\\\&=1-0.55177381=0.4482\\end{aligned}$$<br>'
     +'<b>Check.</b> In (c), use the complement through the PMF: $P_L(3)=0.027$, $P_L(4)=3(0.027)(0.7)=0.0567$ and $P_L(5)=0.07938$. They add to $0.16308$, and $1-0.16308=0.83692$.',
  err:'Writing $P(L=5)=\\binom53\\,0.3^{3}\\,0.7^{2}=0.1323$. That is any $3$ acceptances in $5$ calls. The fifth call must be the third acceptance, so only the first four calls are free.',
  figSol:()=>{ const xs = [3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20], C2 = l => (l-1)*(l-2)/2;
    return figPmf({ xs, ps:xs.map(l=>C2(l)*Math.pow(0.3,3)*Math.pow(0.7,l-3)), key:l=> l===5 ? 'out' : l<=8 ? 'h' : null,
      xlabel:'l', ylabel:'P_L(l)', xr:[2.2,20.8], xticks:[3,5,8,10,15,20], yr:[0,0.13], yticks:[0,0.04,0.08,0.12], lab:l=> l===5 ? '0.07938' : null,
      legend:[['out','(b) $P(L=5)$'],['h','(d) $L\\le8$: total $0.4482$']] }); } },

{ id:'D3-19', module:'M3', type:'cdf', src:'YG P3.4.1',
  stem:'The figure shows the CDF of a random variable $Y$. It jumps at $y=1$, $2$, $4$ and $5$, and its values are written above its flat pieces.',
  figure:()=>figCdf({ xs:[1,2,4,5], ps:[0.15,0.3,0.35,0.2], xr:[-0.5,6.5], xticks:[0,1,2,3,4,5,6], yticks:[0,0.15,0.45,0.8,1],
    vals:['0.15','0.45','0.8','1'], xlabel:'y', ylabel:'F_Y(y)' }),
  parts:['Find $P(Y<2)$ and $P(Y\\le2)$.',
         'Find $P(Y>2)$ and $P(Y\\ge2)$.',
         'Find $P(Y=3)$ and $P(1<Y<5)$.',
         'Find the PMF of $Y$.'],
  sol:'<b>Given.</b> $F_Y$ is $0$ before $y=1$, then $0.15$, $0.45$, $0.8$ and $1$ from $y=1$, $2$, $4$ and $5$ on.<br>'
     +'<b>Find.</b> $P(Y<2)$, $P(Y\\le2)$, $P(Y>2)$, $P(Y\\ge2)$, $P(Y=3)$, $P(1<Y<5)$ and $P_Y$.<br>'
     +'<b>Method.</b> $F_Y(y)=P(Y\\le y)$ includes $y$. A strict inequality uses the limit from the left, $F_Y(y^{-})$. The height of a jump is the probability of that value.<br>'
     +'<b>Solution — (a).</b> $Y<2$ leaves out the jump at $2$, and $Y\\le2$ includes it:'
     +'$$P(Y<2)=F_Y(2^{-})=0.15,\\qquad P(Y\\le2)=F_Y(2)=0.45$$<br>'
     +'<b>Solution — (b).</b> Use the complements of (a):'
     +'$$P(Y>2)=1-F_Y(2)=0.55,\\qquad P(Y\\ge2)=1-F_Y(2^{-})=0.85$$<br>'
     +'<b>Solution — (c).</b> The CDF is flat on $[2,4)$, so it has no jump at $3$. The open interval leaves out both ends:'
     +'$$P(Y=3)=F_Y(3)-F_Y(3^{-})=0.45-0.45=0$$'
     +'$$P(1<Y<5)=F_Y(5^{-})-F_Y(1)=0.8-0.15=0.65$$<br>'
     +'<b>Solution — (d).</b> Read the height of each jump:'
     +'$$\\begin{aligned}P_Y(1)&=0.15-0=0.15\\\\P_Y(2)&=0.45-0.15=0.3\\\\P_Y(4)&=0.8-0.45=0.35\\\\P_Y(5)&=1-0.8=0.2\\end{aligned}$$'
     +'$P_Y(y)=0$ at every other $y$.<br>'
     +'<b>Check.</b> Use the PMF of (d). $P(Y\\ge2)=0.3+0.35+0.2=0.85$, as in (b). $P(1<Y<5)=P_Y(2)+P_Y(4)=0.3+0.35=0.65$, as in (c).',
  err:'Writing $P(Y<2)=F_Y(2)=0.45$. The strict inequality leaves out $Y=2$, so the answer is the value just before the jump, $0.15$.',
  figSol:()=>figPmf({ xs:[1,2,4,5], ps:[0.15,0.3,0.35,0.2], labs:true, key:y=> y===2 || y===4 ? 'out' : null, xlabel:'y', ylabel:'P_Y(y)',
    xr:[-0.5,6.5], xticks:[0,1,2,3,4,5,6], yr:[0,0.46], yticks:[0,0.1,0.2,0.3,0.4],
    legend:[['out','(c) $1<Y<5$']], at:'tl' }) },

{ id:'D3-20', module:'M3', type:'cdf', src:'YG P3.4.4',
  stem:'At a help desk, each call is a password reset with probability $0.25$, independently of the other calls. Let $N$ be the number of calls that arrive before the first password reset.',
  parts:['Find the PMF of $N$, and say how $N$ is related to a geometric random variable.',
         'Find the CDF $F_N(x)$ for every real $x$.',
         'Find $P(2<N\\le6)$.',
         'Find the smallest integer $n$ with $F_N(n)\\ge0.9$.'],
  sol:'<b>Given.</b> Independent calls, each a password reset with probability $0.25$. $N$ counts the calls before the first reset.<br>'
     +'<b>Find.</b> $P_N$, $F_N(x)$, $P(2<N\\le6)$ and the smallest $n$ with $F_N(n)\\ge0.9$.<br>'
     +'<b>Method.</b> $N>n$ means the first $n+1$ calls are not resets. That gives the CDF in one step. The CDF is a staircase, flat between the integers.<br>'
     +'<b>Solution — (a).</b> $N=n$ means $n$ calls that are not resets, then a reset:'
     +'$$P_N(n)=0.75^{n}\\,0.25,\\qquad n=0,1,2,\\dots$$'
     +'The call number of the first reset is $X=N+1$, which is geometric $(0.25)$. So $N=X-1$, and its range starts at $0$.<br>'
     +'<b>Solution — (b).</b> For an integer $n\\ge0$, $N>n$ needs $n+1$ calls in a row that are not resets, so $P(N>n)=0.75^{\\,n+1}$. Between integers the CDF is flat:'
     +'$$F_N(x)=\\begin{cases}0, & x<0\\\\ 1-0.75^{\\lfloor x\\rfloor+1}, & x\\ge0\\end{cases}$$<br>'
     +'<b>Solution — (c).</b> The interval rule subtracts two values of the CDF:'
     +'$$\\begin{aligned}P(2<N\\le6)&=F_N(6)-F_N(2)\\\\&=0.75^{3}-0.75^{7}\\\\&=0.421875-0.1334838867=0.2884\\end{aligned}$$<br>'
     +'<b>Solution — (d).</b> The target is $1-0.75^{\\,n+1}\\ge0.9$, that is $0.75^{\\,n+1}\\le0.1$. Take logarithms. $\\ln0.75$ is negative, so dividing by it turns the inequality round:'
     +'$$n+1\\ge\\frac{\\ln0.1}{\\ln0.75}=8.004$$'
     +'So $n+1=9$, and $n=8$.<br>'
     +'<b>Check.</b> $F_N(7)=1-0.75^{8}=0.8999$ is just below $0.9$, and $F_N(8)=1-0.75^{9}=0.9249$. In (c), add the PMF at $3$ to $6$: $0.25(0.4219+0.3164+0.2373+0.1780)=0.2884$.',
  err:'Using the geometric CDF $1-0.75^{n}$ for $N$. That is $F_X(n)$ for $X=N+1$, and it gives $F_N(0)=0$, although $P(N=0)=0.25$.',
  figSol:()=>{ const xs = [0,1,2,3,4,5,6,7,8,9,10,11,12];
    return figCdf({ xs, ps:xs.map(n=>0.25*Math.pow(0.75,n)), xr:[-1,13], xticks:xs, yticks:[0,0.5,0.9,1], key:i=> i>=3 && i<=6 ? 'out' : i===8 ? 'h' : null,
      xlabel:'x', ylabel:'F_N(x)',
      more:a=>{ a.hline(0.9, { color:C.h, dash:'5 4', width:1.4, opacity:1 }); },
      legend:[['out','(c) the climb from $F_N(2)$ to $F_N(6)$'],['h','(d) first step at or above $0.9$']] }); } },

{ id:'D3-21', module:'M3', type:'mean', src:'YG P3.5.3',
  stem:'A card is drawn at random from a standard deck of $52$ cards, $13$ of them hearts. It is put back and the deck is shuffled before the next draw, so the draws are independent. Each heart wins one token. Let $X$ be the number of tokens won in six draws.',
  parts:['Find the probability of a heart in one draw. Name the family of $X$ and write its PMF.',
         'Find $E[X]$ from the definition, and check it with the formula for the family.',
         'Find $P(X<E[X])$ and $P(X>E[X])$.',
         '$12$ cards are drawn instead of $6$. Find $E[X]$ and $P(X=E[X])$.'],
  sol:'<b>Given.</b> Six independent draws, each card equally likely, $13$ hearts among $52$ cards. One token for each heart.<br>'
     +'<b>Find.</b> $p$, the family and $P_X$, $E[X]$ two ways, $P(X<E[X])$, $P(X>E[X])$, and the same with $12$ draws.<br>'
     +'<b>Method.</b> The $52$ cards are equally likely in each draw. A count of successes in a fixed number of independent draws is binomial.<br>'
     +'<b>Solution — (a).</b> $13$ of the $52$ cards are hearts, so $p=\\tfrac{13}{52}=\\tfrac14$. $X$ is binomial $(6,\\tfrac14)$:'
     +'$$P_X(x)=\\binom6x\\left(\\tfrac14\\right)^{x}\\left(\\tfrac34\\right)^{6-x}=\\frac{\\binom6x\\,3^{6-x}}{4096},\\qquad x=0,1,\\dots,6$$'
     +'The numerators are $729$, $1458$, $1215$, $540$, $135$, $18$, $1$.<br>'
     +'<b>Solution — (b).</b> Weight each value by its probability:'
     +'$$\\begin{aligned}E[X]&=\\frac{1\\cdot1458+2\\cdot1215+3\\cdot540+4\\cdot135+5\\cdot18+6\\cdot1}{4096}\\\\&=\\frac{1458+2430+1620+540+90+6}{4096}\\\\&=\\frac{6144}{4096}=\\frac32\\end{aligned}$$'
     +'The binomial formula gives the same value: $np=6\\cdot\\tfrac14=\\tfrac32$.<br>'
     +'<b>Solution — (c).</b> $E[X]=1.5$ is not a value of $X$. So $X<1.5$ means $X\\le1$, and $X>1.5$ means $X\\ge2$:'
     +'$$P(X<E[X])=\\frac{729+1458}{4096}=\\frac{2187}{4096}=0.5339$$'
     +'$$P(X>E[X])=1-\\frac{2187}{4096}=\\frac{1909}{4096}=0.4661$$<br>'
     +'<b>Solution — (d).</b> Now $X$ is binomial $(12,\\tfrac14)$, so $E[X]=12\\cdot\\tfrac14=3$, a value $X$ can take:'
     +'$$P(X=3)=\\binom{12}{3}\\left(\\tfrac14\\right)^{3}\\left(\\tfrac34\\right)^{9}=\\frac{220\\cdot19683}{16777216}=\\frac{4330260}{16777216}=0.2581$$<br>'
     +'<b>Check.</b> The numerators of (a) add to $729+1458+1215+540+135+18+1=4096$. In (c), $P(X\\ge2)=\\tfrac{1215+540+135+18+1}{4096}=\\tfrac{1909}{4096}$.',
  err:'Taking $E[X]$ as a value $X$ must take. With six draws $E[X]=1.5$, and $P(X=1.5)=0$.',
  figSol:()=>figPmf({ xs:[0,1,2,3,4,5,6], ps:[729,1458,1215,540,135,18,1].map(v=>v/4096), key:x=> x<1.5 ? 'mid' : 'out',
    xr:[-0.8,6.8], yr:[0,0.46], yticks:[0,0.1,0.2,0.3,0.4],
    extra:a=>{ a.vline(1.5, { color:C.h, dash:'5 4', width:1.6, opacity:1 }); a.note(1.5, 0.41, 'E[X]=1.5', { tex:true, anchor:'start', dx:8, color:C.h, fs:15 }); },
    legend:[['mid','$X<E[X]$: $0.5339$'],['out','$X>E[X]$: $0.4661$']] }) },

{ id:'D3-22', module:'M3', type:'mean', src:'YG P3.5.11',
  stem:'For each random variable below, compare its values with its expected value.',
  parts:['$K$ is geometric $(\\tfrac18)$. Find $E[K]$ and $P(K=E[K])$.',
         'For the same $K$, find $P(K>E[K])$ and $P(K<E[K])$.',
         '$M$ is Poisson $(2.5)$. Find $P(M<E[M])$.',
         '$U$ is discrete uniform $(2,8)$. Find $E[U]$, $P(U<E[U])$ and $P(U=E[U])$. What do the four answers show about the expected value?'],
  sol:'<b>Given.</b> $K$ geometric $(\\tfrac18)$, $M$ Poisson $(2.5)$, $U$ discrete uniform $(2,8)$.<br>'
     +'<b>Find.</b> The three means, and the probabilities of falling below, at and above each mean.<br>'
     +'<b>Method.</b> Use the family means: $1/p$, $\\alpha$ and $(k+l)/2$. “More than $n$ trials to the first success” has probability $(1-p)^{n}$.<br>'
     +'<b>Solution — (a).</b> $E[K]=1/p=8$. $K=8$ means seven failures, then a success:'
     +'$$P(K=8)=\\left(\\tfrac78\\right)^{7}\\tfrac18=0.04909$$<br>'
     +'<b>Solution — (b).</b> $K>8$ means eight failures. $K<8$ is the complement of $K\\ge8$, which means seven failures:'
     +'$$P(K>8)=\\left(\\tfrac78\\right)^{8}=0.3436,\\qquad P(K<8)=1-\\left(\\tfrac78\\right)^{7}=1-0.3927=0.6073$$<br>'
     +'<b>Solution — (c).</b> $E[M]=2.5$, so $M<2.5$ means $M\\le2$:'
     +'$$P(M\\le2)=e^{-2.5}\\left(1+2.5+\\frac{2.5^{2}}{2}\\right)=6.625\\,e^{-2.5}=0.5438$$<br>'
     +'<b>Solution — (d).</b> $E[U]=\\tfrac{2+8}{2}=5$. $U$ has $7$ equally likely values, and $2$, $3$, $4$ lie below $5$:'
     +'$$P(U<5)=\\frac37,\\qquad P(U=5)=\\frac17$$'
     +'The probability below the mean is $0.6073$, $0.5438$ and $\\tfrac37$ in the three cases. The mean is a balance point, not a middle value, and it need not split the probability in half.<br>'
     +'<b>Check.</b> In (a) and (b), $P(K=8)+P(K>8)=\\left(\\tfrac78\\right)^{7}\\left(\\tfrac18+\\tfrac78\\right)=\\left(\\tfrac78\\right)^{7}=0.3927$, which is $1-P(K<8)$. In (d), $\\tfrac37+\\tfrac17+\\tfrac37=1$.',
  err:'Assuming that every random variable falls below its mean with probability $\\tfrac12$. The geometric $(\\tfrac18)$ variable does so with probability $0.6073$.',
  figSol:()=>{ const xs = []; for(let k=1;k<=24;k++) xs.push(k);
    return figPmf({ xs, ps:xs.map(k=>Math.pow(7/8,k-1)/8), key:k=> k<8 ? 'mid' : k===8 ? 'h' : 'out', xlabel:'k', ylabel:'P_K(k)',
      xr:[0.2,24.8], xticks:[1,4,8,12,16,20,24], yr:[0,0.16], yticks:[0,0.05,0.1,0.15],
      extra:a=>{ a.vline(8, { color:C.h, dash:'5 4', width:1.6, opacity:1 }); a.note(8, 0.145, 'E[K]=8', { tex:true, anchor:'start', dx:8, color:C.h, fs:15 }); },
      legend:[['mid','$K<8$: $0.6073$'],['h','$K=8$: $0.04909$'],['out','$K>8$: $0.3436$']] }); } },

{ id:'D3-23', module:'M3', type:'mean', src:'YG P3.5.2',
  stem:'Three counts are modelled as Poisson random variables. $J$ counts the flaws in one metre of cable. $K$ counts the e-mails a person receives in an hour. $L$ counts the parcels dropped into a locker in ten minutes.',
  parts:['$P(J>0)=0.95$. Find $E[J]$.',
         '$E[K]=6$. Find $P(K=E[K])$.',
         '$E[L]=3$. Find $P(L\\le1)$.',
         'For the same $L$, find $P(L\\ge E[L])$.'],
  sol:'<b>Given.</b> Three Poisson counts: $P(J>0)=0.95$, $E[K]=6$ and $E[L]=3$.<br>'
     +'<b>Find.</b> $E[J]$, $P(K=6)$, $P(L\\le1)$ and $P(L\\ge3)$.<br>'
     +'<b>Method.</b> A Poisson $(\\alpha)$ variable has $E=\\alpha$, so a stated mean is the parameter. $P(J>0)=1-e^{-\\alpha}$ fixes $\\alpha$ through a logarithm.<br>'
     +'<b>Solution — (a).</b> $P(J=0)=e^{-\\alpha}=1-0.95=0.05$. Take logarithms:'
     +'$$\\alpha=-\\ln0.05=\\ln20=2.996,\\qquad E[J]=\\alpha=2.996$$<br>'
     +'<b>Solution — (b).</b> $E[K]=6$ gives $\\alpha=6$:'
     +'$$P(K=6)=\\frac{6^{6}e^{-6}}{6!}=\\frac{46656}{720}e^{-6}=64.8\\,e^{-6}=0.1606$$<br>'
     +'<b>Solution — (c).</b> $E[L]=3$ gives $\\alpha=3$. Add the terms for $0$ and $1$:'
     +'$$P(L\\le1)=e^{-3}(1+3)=4e^{-3}=0.1991$$<br>'
     +'<b>Solution — (d).</b> $L\\ge3$ is the complement of $L\\le2$:'
     +'$$P(L\\ge3)=1-e^{-3}\\left(1+3+\\frac{3^{2}}{2}\\right)=1-8.5\\,e^{-3}=0.5768$$<br>'
     +'<b>Check.</b> $e^{-3}=0.04979$, so $4e^{-3}=0.1991$ and $8.5e^{-3}=0.4232$, and $1-0.4232=0.5768$. In (a), $e^{-\\ln20}=\\tfrac{1}{20}=0.05$.',
  err:'Writing $E[J]=0.95$. The mean is the parameter $\\alpha$, and it is found from $P(J=0)=e^{-\\alpha}=0.05$.',
  figSol:()=>{ const fact = n => n<=1 ? 1 : n*fact(n-1), xs = [0,1,2,3,4,5,6,7,8,9,10];
    return figPmf({ xs, ps:xs.map(l=>Math.pow(3,l)*Math.exp(-3)/fact(l)), key:l=> l<=1 ? 'mid' : l>=3 ? 'out' : null,
      xlabel:'l', ylabel:'P_L(l)', xr:[-0.8,10.8], yr:[0,0.3], yticks:[0,0.1,0.2],
      legend:[['mid','(c) $L\\le1$: $0.1991$'],['out','(d) $L\\ge3$: $0.5768$']] }); } },

{ id:'D3-24', module:'M3', type:'derived', src:'YG P3.6.3',
  stem:'A random variable $V$ is discrete uniform $(-2,4)$. Let $Y=(V-1)^{2}$.',
  parts:['Find the PMF of $V$ and the PMF of $Y$, and sketch the PMF of $Y$.',
         'Find the CDF of $Y$.',
         'Find $P(Y>3)$.',
         'Find $E[Y]$ in two ways: from the PMF of $Y$, and as $\\sum_v g(v)P_V(v)$.'],
  sol:'<b>Given.</b> $V$ is equally likely to be any integer from $-2$ to $4$, and $Y=g(V)=(V-1)^{2}$.<br>'
     +'<b>Find.</b> $P_V$, $P_Y$, $F_Y$, $P(Y>3)$ and $E[Y]$ two ways.<br>'
     +'<b>Method.</b> List $g(v)$ for each value of $V$. Values of $v$ that give the same $y$ add their probabilities. $E[g(V)]$ can skip the PMF of $Y$.<br>'
     +'<b>Solution — (a).</b> $V$ has $4-(-2)+1=7$ values, so $P_V(v)=\\tfrac17$ for $v=-2,\\dots,4$. Then $v-1$ runs from $-3$ to $3$, and squaring pairs the values:'
     +'$$\\begin{aligned}P_Y(0)&=P_V(1)=\\tfrac17\\\\P_Y(1)&=P_V(0)+P_V(2)=\\tfrac27\\\\P_Y(4)&=P_V(-1)+P_V(3)=\\tfrac27\\\\P_Y(9)&=P_V(-2)+P_V(4)=\\tfrac27\\end{aligned}$$<br>'
     +'<b>Solution — (b).</b> Add the PMF of $Y$ from the left. The CDF is flat between the values:'
     +'$$F_Y(y)=\\begin{cases}0, & y<0\\\\ \\tfrac17, & 0\\le y<1\\\\ \\tfrac37, & 1\\le y<4\\\\ \\tfrac57, & 4\\le y<9\\\\ 1, & y\\ge9\\end{cases}$$<br>'
     +'<b>Solution — (c).</b> Use the complement of $Y\\le3$:'
     +'$$P(Y>3)=1-F_Y(3)=1-\\frac37=\\frac47$$<br>'
     +'<b>Solution — (d).</b> From the PMF of $Y$, and then from the seven values of $V$ one by one:'
     +'$$E[Y]=0\\cdot\\tfrac17+1\\cdot\\tfrac27+4\\cdot\\tfrac27+9\\cdot\\tfrac27=\\frac{28}{7}=4$$'
     +'$$E[Y]=\\frac{9+4+1+0+1+4+9}{7}=\\frac{28}{7}=4$$<br>'
     +'<b>Check.</b> In (c), $Y>3$ holds for $y=4$ and $y=9$: $\\tfrac27+\\tfrac27=\\tfrac47$. Also $E[V]=\\tfrac{-2+4}{2}=1$, so $E[Y]=E[(V-\\mu_V)^{2}]$ is $\\operatorname{Var}[V]$. The family formula gives $\\tfrac{(l-k)(l-k+2)}{12}=\\tfrac{6\\cdot8}{12}=4$.',
  err:'Copying $P_V(v)$ to $g(v)$ one by one. Then $y=1$, $4$ and $9$ each appear twice with $\\tfrac17$, instead of once with $\\tfrac27$.',
  figSol:()=>pair(
    figPmf({ w:520, h:360, xs:[-2,-1,0,1,2,3,4], ps:Array(7).fill(1/7), key:v=> v===1 ? null : Math.abs(v-1)===1 ? 'h' : Math.abs(v-1)===2 ? 'mid' : 'out',
      xlabel:'v', ylabel:'P_V(v)', xr:[-2.8,4.8], xticks:[-2,-1,0,1,2,3,4], yr:[0,0.42], yticks:[0,1/7,2/7], axes:{ ytickfmt:()=>'' },
      legend:[['in','each value: $\\tfrac{1}{7}$']], at:'tl' }),
    figPmf({ w:520, h:360, xs:[0,1,4,9], ps:[1/7,2/7,2/7,2/7], labs:true, pl:['\\tfrac{1}{7}','\\tfrac{2}{7}','\\tfrac{2}{7}','\\tfrac{2}{7}'],
      key:y=> y===0 ? null : y===1 ? 'h' : y===4 ? 'mid' : 'out', xlabel:'y', ylabel:'P_Y(y)', xr:[-0.8,9.8], xticks:[0,1,4,9],
      yr:[0,0.42], yticks:[0,1/7,2/7], axes:{ ytickfmt:()=>'' } })) },

{ id:'D3-25', module:'M3', type:'derived', src:'YG P3.6.5',
  stem:'A bike-share day pass costs $10$ euros and includes $3$ rides. Each further ride costs $4$ euros. The number $M$ of rides taken in a day is geometric with $E[M]=4$. The cost of the day is $C=10+4\\max(M-3,0)$.',
  parts:['Find the parameter of $M$ and the range $S_C$.',
         'Find the PMF of $C$.',
         'Find $P(C>20)$.',
         'Find $E[C]$.'],
  sol:'<b>Given.</b> $M$ geometric with $E[M]=4$, and $C=g(M)=10+4\\max(M-3,0)$.<br>'
     +'<b>Find.</b> $p$, $S_C$, $P_C$, $P(C>20)$ and $E[C]$.<br>'
     +'<b>Method.</b> $g$ sends $M=1$, $2$, $3$ to the same cost, and is one to one above $3$. So $P_C(10)$ adds three PMF values and every other $P_C$ copies one. For $E[C]$, write $C=10+4Y$ with $Y=\\max(M-3,0)$.<br>'
     +'<b>Solution — (a).</b> A geometric $(p)$ variable has $E[M]=1/p$, so $p=\\tfrac14$. $M\\le3$ gives $C=10$, and $M=3+j$ gives $C=10+4j$:'
     +'$$S_C=\\{10,14,18,22,\\dots\\}$$<br>'
     +'<b>Solution — (b).</b> $M\\le3$ is the complement of three failures in a row. Above $3$ each cost has one value of $M$:'
     +'$$\\begin{aligned}P_C(10)&=1-\\left(\\tfrac34\\right)^{3}=\\tfrac{37}{64}\\\\P_C(10+4j)&=P_M(3+j)=\\tfrac14\\left(\\tfrac34\\right)^{j+2},\\quad j=1,2,\\dots\\end{aligned}$$'
     +'For example $P_C(14)=\\tfrac{27}{256}$ and $P_C(18)=\\tfrac{81}{1024}$.<br>'
     +'<b>Solution — (c).</b> $C>20$ means $4(M-3)>10$, that is $M>5.5$. For a whole number that is $M\\ge6$, or five failures in a row:'
     +'$$P(C>20)=\\left(\\tfrac34\\right)^{5}=\\frac{243}{1024}=0.2373$$<br>'
     +'<b>Solution — (d).</b> By $E[aY+b]=aE[Y]+b$, $E[C]=10+4E[Y]$. Factor out $\\left(\\tfrac34\\right)^{3}$. The sum left over is the mean of a geometric $(\\tfrac14)$ variable, which is $4$:'
     +'$$\\begin{aligned}E[Y]&=\\sum_{j=1}^{\\infty}j\\cdot\\tfrac14\\left(\\tfrac34\\right)^{j+2}\\\\&=\\left(\\tfrac34\\right)^{3}\\sum_{j=1}^{\\infty}j\\cdot\\tfrac14\\left(\\tfrac34\\right)^{j-1}\\\\&=\\frac{27}{64}\\cdot4=\\frac{27}{16}\\end{aligned}$$'
     +'$$E[C]=10+4\\cdot\\frac{27}{16}=10+\\frac{27}{4}=\\frac{67}{4}=16.75$$<br>'
     +'<b>Check.</b> $\\max(M-3,0)=M-\\min(M,3)$. Here $\\min(M,3)$ is $1$, $2$ or $3$ with probabilities $\\tfrac14$, $\\tfrac{3}{16}$ and $P(M\\ge3)=\\tfrac{9}{16}$. So $E[\\min(M,3)]=1\\cdot\\tfrac14+2\\cdot\\tfrac{3}{16}+3\\cdot\\tfrac{9}{16}=\\tfrac{37}{16}$, and $E[Y]=4-\\tfrac{37}{16}=\\tfrac{27}{16}$, as in (d).',
  err:'Writing $E[C]=10+4(E[M]-3)=14$. The rule $\\max(M-3,0)$ is not linear, so $E[g(M)]\\ne g(E[M])$. The days with $M<3$ do not lower the cost.',
  figSol:()=>{ const js = [0,1,2,3,4,5,6,7,8,9,10];
    return figPmf({ xs:js.map(j=>10+4*j), ps:js.map(j=> j===0 ? 37/64 : 0.25*Math.pow(0.75,j+2)), key:c=> c>20 ? 'out' : c===10 ? 'h' : null,
      xlabel:'c', ylabel:'P_C(c)', xr:[7,52], xticks:[10,14,18,22,26,30,34,38,42,46,50], yr:[0,0.72], yticks:[0,0.2,0.4,0.6],
      lab:c=> c===10 ? '\\tfrac{37}{64}' : null,
      extra:a=>{ a.vline(16.75, { color:C.mid, dash:'5 4', width:1.6, opacity:1 }); a.note(16.75, 0.62, 'E[C]=16.75', { tex:true, anchor:'start', dx:8, color:C.mid, fs:15 }); },
      legend:[['h','$M\\le3$'],['out','(c) $C>20$: $0.2373$']] }); } },

{ id:'D3-26', module:'M3', type:'derived', src:'YG P3.7.5',
  stem:'A courier delivers a parcel in $D$ days, where $P_D(1)=0.15$, $P_D(2)=0.45$, $P_D(3)=0.25$ and $P_D(4)=0.15$. The customer pays $C=g(D)$: $50$ euros for delivery in one day, $40$ euros in two days, and $25$ euros in three or four days.',
  parts:['Find $E[D]$.',
         'Find $E[D-\\mu_D]$ by summing over the values of $D$.',
         'Find the PMF of $C$ and $E[C]$. Then find $E[C]$ again as $\\sum_d g(d)P_D(d)$.',
         'Find $E[1/D]$ and compare it with $1/E[D]$.'],
  sol:'<b>Given.</b> The PMF of $D$ on $\\{1,2,3,4\\}$ and the price rule $g$.<br>'
     +'<b>Find.</b> $E[D]$, $E[D-\\mu_D]$, $P_C$, $E[C]$ two ways, $E[1/D]$ and $1/E[D]$.<br>'
     +'<b>Method.</b> Every expected value here is a sum of $h(d)P_D(d)$ over the four values, for the right $h$. The PMF of $C$ merges the values $3$ and $4$, which have one price.<br>'
     +'<b>Solution — (a).</b> Weight each value by its probability:'
     +'$$E[D]=1(0.15)+2(0.45)+3(0.25)+4(0.15)=0.15+0.9+0.75+0.6=2.4$$<br>'
     +'<b>Solution — (b).</b> The deviations from $2.4$ are $-1.4$, $-0.4$, $0.6$, $1.6$:'
     +'$$\\begin{aligned}E[D-\\mu_D]&=(-1.4)(0.15)+(-0.4)(0.45)+(0.6)(0.25)+(1.6)(0.15)\\\\&=-0.21-0.18+0.15+0.24=0\\end{aligned}$$<br>'
     +'<b>Solution — (c).</b> $C=25$ for $D=3$ or $D=4$, so $P_C(25)=0.25+0.15=0.4$. Also $P_C(50)=0.15$ and $P_C(40)=0.45$:'
     +'$$E[C]=50(0.15)+40(0.45)+25(0.4)=7.5+18+10=35.5$$'
     +'Over the four values of $D$ instead:'
     +'$$E[C]=50(0.15)+40(0.45)+25(0.25)+25(0.15)=7.5+18+6.25+3.75=35.5$$<br>'
     +'<b>Solution — (d).</b> Weight $1/d$ by $P_D(d)$:'
     +'$$\\begin{aligned}E[1/D]&=\\frac{0.15}{1}+\\frac{0.45}{2}+\\frac{0.25}{3}+\\frac{0.15}{4}\\\\&=\\frac{36+54+20+9}{240}=\\frac{119}{240}=0.4958\\end{aligned}$$'
     +'$$\\frac{1}{E[D]}=\\frac{1}{2.4}=\\frac{5}{12}=0.4167$$'
     +'They differ, because $1/d$ is not a linear function.<br>'
     +'<b>Check.</b> In (d), the four terms are $0.15$, $0.225$, $0.08333$ and $0.0375$, and they add to $0.4958$. In (c), $P_C$ adds to $0.15+0.45+0.4=1$.',
  err:'Writing $E[1/D]=1/E[D]=0.4167$. Only a linear function makes the two equal for every PMF, and $1/d$ is not linear.',
  figSol:()=>pair(
    figPmf({ w:520, h:360, xs:[1,2,3,4], ps:[0.15,0.45,0.25,0.15], labs:true, key:d=> d>=3 ? 'out' : null, xlabel:'d', ylabel:'P_D(d)',
      xr:[0.2,4.8], xticks:[1,2,3,4], yr:[0,0.6], yticks:[0,0.2,0.4],
      extra:a=>{ a.vline(2.4, { color:C.h, dash:'5 4', width:1.6, opacity:1 }); a.note(2.4, 0.55, 'E[D]=2.4', { tex:true, anchor:'start', dx:8, color:C.h, fs:15 }); } }),
    figPmf({ w:520, h:360, xs:[25,40,50], ps:[0.4,0.45,0.15], labs:true, key:c=> c===25 ? 'out' : null, xlabel:'c', ylabel:'P_C(c)',
      xr:[20,55], xticks:[25,30,35,40,45,50], yr:[0,0.6], yticks:[0,0.2,0.4],
      extra:a=>{ a.vline(35.5, { color:C.h, dash:'5 4', width:1.6, opacity:1 }); a.note(35.5, 0.55, 'E[C]=35.5', { tex:true, anchor:'start', dx:8, color:C.h, fs:15 }); } })) },

{ id:'D3-27', module:'M3', type:'derived', src:'YG P3.7.4',
  stem:'A quiz team has one turn left. It can try one hard question, worth $3$ points and answered correctly with probability $0.35$. Or it can try two easy questions, each worth $1$ point and each answered correctly with probability $p$, independently. Let $X$ be the points from the hard question and $Y$ the points from the two easy questions.',
  parts:['Find the PMF of $X$ and $E[X]$.',
         'Find the PMF of $Y$ and $E[Y]$ as functions of $p$.',
         'For which values of $p$ do the two easy questions give more points on average?',
         'A sponsor pays $4$ tokens for each point plus $10$ tokens for playing. With $p=0.6$, find the expected payment for each choice.'],
  sol:'<b>Given.</b> Hard question: $3$ points with probability $0.35$. Two easy questions: $1$ point each, each with probability $p$, independently. Payment $4\\cdot\\text{points}+10$.<br>'
     +'<b>Find.</b> $P_X$, $E[X]$, $P_Y$, $E[Y]$, the range of $p$, and the two expected payments at $p=0.6$.<br>'
     +'<b>Method.</b> $Y$ counts successes in two independent questions, so it is binomial $(2,p)$. The payments are linear functions, so $E[aX+b]=aE[X]+b$ applies.<br>'
     +'<b>Solution — (a).</b> $P_X(0)=0.65$ and $P_X(3)=0.35$, so'
     +'$$E[X]=0(0.65)+3(0.35)=1.05$$<br>'
     +'<b>Solution — (b).</b> $Y$ is binomial $(2,p)$:'
     +'$$P_Y(0)=(1-p)^{2},\\qquad P_Y(1)=2p(1-p),\\qquad P_Y(2)=p^{2}$$'
     +'$$E[Y]=0\\cdot(1-p)^{2}+1\\cdot2p(1-p)+2p^{2}=2p-2p^{2}+2p^{2}=2p$$<br>'
     +'<b>Solution — (c).</b> The easy questions win on average when'
     +'$$2p>1.05\\quad\\Longleftrightarrow\\quad p>0.525$$<br>'
     +'<b>Solution — (d).</b> The payment is $4X+10$ or $4Y+10$. With $p=0.6$, $E[Y]=1.2$:'
     +'$$E[4X+10]=4(1.05)+10=14.2,\\qquad E[4Y+10]=4(1.2)+10=14.8$$'
     +'The two easy questions earn more, as (c) predicts for $p=0.6>0.525$.<br>'
     +'<b>Check.</b> Use the PMFs of the payments. The hard question pays $10$ or $22$: $10(0.65)+22(0.35)=6.5+7.7=14.2$. With $p=0.6$, $P_Y$ is $0.16$, $0.48$, $0.36$, and the payments $10$, $14$, $18$ give $1.6+6.72+6.48=14.8$.',
  err:'Choosing by the chance of scoring at all. Two easy questions give at least one point with probability $1-(1-p)^{2}$, but the question compares expected points, $2p$ against $1.05$.',
  figSol:()=>{ const a = P.Axes({ w:900, h:340, xr:[0,1], yr:[0,2.2], xlabel:'p', ylabel:'\\text{expected points}', yticksOverride:[0,0.5,1,1.05,1.5,2],
      ytickfmt:v=> v===1.05 ? '1.05' : v===1 ? '' : String(v), pad:{l:64,r:26,t:26,b:46} });
    a.poly([[0,1.05],[1,1.05]], { color:C.in, width:2.4 });
    a.poly([[0,0],[1,2]], { color:C.mid, width:2.4 });
    a.poly([[0.525,0],[0.525,1.05]], { color:C.muted, dash:'3 4', width:1.2 });
    a.point(0.525, 1.05, { r:6, color:C.h });
    a.note(0.525, 0, 'p=0.525', { tex:true, anchor:'start', dx:8, dy:-10, color:C.h, fs:15 });
    a.rect(0.525, 0, 1, 2.2, { fill:C.dec.out });
    return panel(a.svg(), legend([['in','hard question: $E[X]=1.05$'],['mid','easy questions: $E[Y]=2p$'],['out','easy questions better']], 'tl')); } },

{ id:'D3-28', module:'M3', type:'derived', src:'YG P3.7.1',
  stem:'Each day a player has one go at an arcade game that costs $2$ tokens. It gives a prize worth $12$ tokens with probability $0.15$, independently from day to day. Let $B$ be $1$ on a winning day and $0$ otherwise, and let $R=12B-2$ be the net gain of one day.',
  parts:['Name the family of $B$ and find $E[R]$.',
         'Let $K$ be the number of winning days in $30$ days, and $T=12K-60$ the net gain. Find $E[K]$ and $E[T]$.',
         'Over $10$ days the net gain is $12K-20$, with $K$ now the number of wins in $10$ days. Find the probability that it is positive.',
         'Find the price of a go that would make the expected net gain of one day zero.'],
  sol:'<b>Given.</b> A go costs $2$ tokens and wins a $12$-token prize with probability $0.15$, on independent days.<br>'
     +'<b>Find.</b> The family of $B$, $E[R]$, $E[K]$ and $E[T]$ for $30$ days, $P(12K-20>0)$ for $10$ days, and the fair price.<br>'
     +'<b>Method.</b> $B$ is Bernoulli, and $K$ counts wins in a fixed number of independent days, so it is binomial. $R$ and $T$ are linear in $B$ and $K$, so $E[aX+b]=aE[X]+b$ gives their means.<br>'
     +'<b>Solution — (a).</b> $B$ is Bernoulli $(0.15)$, with $E[B]=0.15$. So'
     +'$$E[R]=12(0.15)-2=1.8-2=-0.2$$'
     +'The player expects to lose $0.2$ tokens a day.<br>'
     +'<b>Solution — (b).</b> $K$ is binomial $(30,0.15)$, so $E[K]=30(0.15)=4.5$ and'
     +'$$E[T]=12(4.5)-60=54-60=-6$$'
     +'That is an expected loss of $6$ tokens over the $30$ days.<br>'
     +'<b>Solution — (c).</b> Now $K$ is binomial $(10,0.15)$. The net gain $12K-20$ is positive when $K>\\tfrac{20}{12}$, that is $K\\ge2$:'
     +'$$\\begin{aligned}P(K\\ge2)&=1-0.85^{10}-10(0.15)(0.85^{9})\\\\&=1-0.1969-0.3474=0.4557\\end{aligned}$$<br>'
     +'<b>Solution — (d).</b> A price $c$ gives $E[12B-c]=12(0.15)-c=1.8-c$. This is zero when'
     +'$$c=1.8\\text{ tokens}$$<br>'
     +'<b>Check.</b> In (a), use the PMF of $R$: $R=10$ with probability $0.15$ and $R=-2$ with probability $0.85$. Then $10(0.15)-2(0.85)=1.5-1.7$, a loss of $0.2$. In (c), with more digits, $0.1968744+0.3474254=0.5442998$, and $1-0.5442998=0.4557$.',
  err:'Writing $E[12K-60]=12E[K]=54$, so dropping the shift. In $E[aK+b]=aE[K]+b$ the shift stays: $E[T]=54-60$.',
  figSol:()=>{ const xs = [0,1,2,3,4,5,6,7,8,9,10], cb = k => { let c = 1; for(let j=0;j<k;j++) c = c*(10-j)/(j+1); return c; };
    return figPmf({ xs, ps:xs.map(k=>cb(k)*Math.pow(0.15,k)*Math.pow(0.85,10-k)), key:k=> k>=2 ? 'out' : 'err', xlabel:'k', ylabel:'P_K(k)',
      xr:[-0.8,10.8], yr:[0,0.46], yticks:[0,0.1,0.2,0.3,0.4], lab:k=> k===1 ? '0.3474' : null,
      legend:[['err','net gain not positive'],['out','(c) $K\\ge2$: $0.4557$']] }); } },

{ id:'D3-29', module:'M3', type:'var', src:'YG P3.8.4',
  stem:'A building has $6$ smoke sensors. On a given night each sensor gives a false alarm with probability $\\tfrac13$, independently of the others. Let $X$ be the number of false alarms in the night.',
  parts:['Name the family of $X$, and find $E[X]$ and $\\operatorname{Var}[X]$ from the family formulas.',
         'Find $E[X^{2}]$ from the definition, and use it to check $\\operatorname{Var}[X]$.',
         'Find $\\sigma_X$ and $P(\\mu_X-\\sigma_X\\le X\\le\\mu_X+\\sigma_X)$.',
         'Let $Z=(X-\\mu_X)/\\sigma_X$. Find $E[Z]$ and $\\operatorname{Var}[Z]$.'],
  sol:'<b>Given.</b> $6$ independent sensors, each with a false alarm with probability $\\tfrac13$.<br>'
     +'<b>Find.</b> The family, $E[X]$, $\\operatorname{Var}[X]$, $E[X^{2}]$, $\\sigma_X$, the probability within one standard deviation, $E[Z]$ and $\\operatorname{Var}[Z]$.<br>'
     +'<b>Method.</b> A count of successes in fixed independent trials is binomial. $Z$ is a linear function of $X$, so $E[aX+b]=aE[X]+b$ and $\\operatorname{Var}[aX+b]=a^{2}\\operatorname{Var}[X]$ apply.<br>'
     +'<b>Solution — (a).</b> $X$ is binomial $(6,\\tfrac13)$:'
     +'$$E[X]=np=6\\cdot\\tfrac13=2,\\qquad \\operatorname{Var}[X]=np(1-p)=6\\cdot\\tfrac13\\cdot\\tfrac23=\\frac43$$<br>'
     +'<b>Solution — (b).</b> $P_X(x)=\\binom6x\\,2^{6-x}/729$, with numerators $64$, $192$, $240$, $160$, $60$, $12$, $1$ for $x=0,\\dots,6$:'
     +'$$\\begin{aligned}E[X^{2}]&=\\frac{1\\cdot192+4\\cdot240+9\\cdot160+16\\cdot60+25\\cdot12+36\\cdot1}{729}\\\\&=\\frac{192+960+1440+960+300+36}{729}\\\\&=\\frac{3888}{729}=\\frac{16}{3}\\end{aligned}$$'
     +'$$\\operatorname{Var}[X]=E[X^{2}]-\\mu_X^{2}=\\frac{16}{3}-4=\\frac43$$<br>'
     +'<b>Solution — (c).</b> The standard deviation is the square root of the variance:'
     +'$$\\sigma_X=\\sqrt{4/3}=1.155$$'
     +'The interval runs from $\\mu_X-\\sigma_X=0.8453$ to $\\mu_X+\\sigma_X=3.155$, and it holds the values $1$, $2$, $3$:'
     +'$$P(0.8453\\le X\\le3.155)=\\frac{192+240+160}{729}=\\frac{592}{729}=0.8121$$<br>'
     +'<b>Solution — (d).</b> $Z=\\tfrac{1}{\\sigma_X}X-\\tfrac{\\mu_X}{\\sigma_X}$ is linear in $X$:'
     +'$$E[Z]=\\frac{E[X]-\\mu_X}{\\sigma_X}=0,\\qquad \\operatorname{Var}[Z]=\\frac{\\operatorname{Var}[X]}{\\sigma_X^{2}}=1$$<br>'
     +'<b>Check.</b> The numerators of (b) add to $64+192+240+160+60+12+1=729$. By the definition, $\\operatorname{Var}[X]=\\tfrac{4\\cdot64+1\\cdot192+0+1\\cdot160+4\\cdot60+9\\cdot12+16\\cdot1}{729}=\\tfrac{972}{729}=\\tfrac43$.',
  err:'Expecting a fixed share of the probability within one standard deviation of the mean. It depends on the PMF: here it is $0.8121$.',
  figSol:()=>figPmf({ xs:[0,1,2,3,4,5,6], ps:[64,192,240,160,60,12,1].map(v=>v/729), key:x=> x>=1 && x<=3 ? 'out' : null,
    xr:[-0.8,6.8], yr:[0,0.44], yticks:[0,0.1,0.2,0.3],
    extra:a=>{ const s = Math.sqrt(4/3);
      a.vline(2-s, { color:C.h, dash:'5 4', width:1.5, opacity:1 }); a.vline(2+s, { color:C.h, dash:'5 4', width:1.5, opacity:1 });
      a.note(2-s, 0.4, '\\mu_X-\\sigma_X', { tex:true, anchor:'end', dx:-6, color:C.h, fs:15 });
      a.note(2+s, 0.4, '\\mu_X+\\sigma_X', { tex:true, anchor:'start', dx:6, color:C.h, fs:15 }); },
    legend:[['out','inside: $\\tfrac{592}{729}=0.8121$']] }) },

{ id:'D3-30', module:'M3', type:'var', src:'YG P3.8.1',
  stem:'A technician repairs $N$ machines in a shift, where $P_N(0)=0.1$, $P_N(1)=0.4$, $P_N(2)=0.3$ and $P_N(3)=0.2$. A shift costs $C=40N+25$ euros.',
  parts:['Find $E[N]$, $E[N^{2}]$, $\\operatorname{Var}[N]$ and $\\sigma_N$.',
         'Find $E[C]$, $\\operatorname{Var}[C]$ and $\\sigma_C$.',
         'A planner guesses $N$ by the number $1$. Find the mean squared error $E[(N-1)^{2}]$.',
         'Which guess $\\hat x$ makes $E[(N-\\hat x)^{2}]$ smallest, and what is the smallest value?'],
  sol:'<b>Given.</b> The PMF of $N$ on $\\{0,1,2,3\\}$, and $C=40N+25$.<br>'
     +'<b>Find.</b> The moments and the spread of $N$ and of $C$, $E[(N-1)^{2}]$, and the best guess with its error.<br>'
     +'<b>Method.</b> Moments are sums over the four values. A linear function scales the variance by the square of its slope. A mean squared error is the expected value of a function of $N$.<br>'
     +'<b>Solution — (a).</b> Weight $n$ and $n^{2}$ by the PMF, then use the shortcut:'
     +'$$\\begin{aligned}E[N]&=1(0.4)+2(0.3)+3(0.2)=1.6\\\\E[N^{2}]&=1(0.4)+4(0.3)+9(0.2)=3.4\\\\\\operatorname{Var}[N]&=3.4-1.6^{2}=3.4-2.56=0.84\\end{aligned}$$'
     +'$$\\sigma_N=\\sqrt{0.84}=0.9165$$<br>'
     +'<b>Solution — (b).</b> $C$ is linear in $N$. The shift moves the mean but not the spread:'
     +'$$\\begin{aligned}E[C]&=40(1.6)+25=89\\\\\\operatorname{Var}[C]&=40^{2}(0.84)=1344\\\\\\sigma_C&=40\\,\\sigma_N=36.66\\end{aligned}$$<br>'
     +'<b>Solution — (c).</b> The squared errors are $1$, $0$, $1$, $4$ for $n=0,1,2,3$:'
     +'$$E[(N-1)^{2}]=1(0.1)+0(0.4)+1(0.3)+4(0.2)=1.2$$<br>'
     +'<b>Solution — (d).</b> Expand the square and use the moments of (a):'
     +'$$\\begin{aligned}E[(N-\\hat x)^{2}]&=E[N^{2}]-2\\hat x\\,E[N]+\\hat x^{2}\\\\&=3.4-3.2\\hat x+\\hat x^{2}\\\\&=(\\hat x-1.6)^{2}+0.84\\end{aligned}$$'
     +'The square is never negative, so the error is smallest at $\\hat x=E[N]=1.6$. The smallest value is $0.84=\\operatorname{Var}[N]$.<br>'
     +'<b>Check.</b> By the definition, $\\operatorname{Var}[N]=(-1.6)^{2}(0.1)+(-0.6)^{2}(0.4)+(0.4)^{2}(0.3)+(1.4)^{2}(0.2)=0.256+0.144+0.048+0.392=0.84$. In (d), $\\hat x=1$ gives $(1-1.6)^{2}+0.84=0.36+0.84=1.2$, as in (c).',
  err:'Writing $\\operatorname{Var}[40N+25]=40(0.84)+25$. The slope enters squared and the shift drops out: $1600(0.84)=1344$.',
  figSol:()=>figPmf({ xs:[0,1,2,3], ps:[0.1,0.4,0.3,0.2], xlabel:'n', ylabel:'P_N(n)', xr:[-0.8,3.8], xticks:[0,1,2,3],
    yr:[0,0.66], yticks:[0,0.1,0.2,0.3,0.4],
    extra:a=>{ const s = Math.sqrt(0.84);
      a.vline(1.6, { color:C.out, dash:'5 4', width:1.8, opacity:1 }); a.note(1.6, 0.6, '\\hat x=E[N]=1.6', { tex:true, anchor:'start', dx:8, color:C.out, fs:15 });
      a.span(1.6-s, 1.6+s, 0.46, '', { color:C.h });
      a.note(1.6+s, 0.46, '\\pm\\sigma_N', { tex:true, anchor:'start', dx:8, dy:-4, color:C.h, fs:15 }); },
    legend:[['out','best guess'],['h','$\\sigma_N=0.9165$']], at:'tr' }) }

]);

/* ======================================================================
   The scene that carries them.
   ====================================================================== */
window.DRILL_M3 = [

{ id:'m3-drill', module:'M3', nav:'Module 3 · practice questions',
  title:'Module 3 — practice questions',
  objective:'Thirty open-ended questions with worked solutions on random variables, PMFs, the families, CDFs, expected values, derived variables and variance.',
  keywords:'practice questions module 3 random variable range pmf constant tree bonus cdf staircase geometric binomial pascal poisson uniform expected value doubling derived variable expected profit variance standard deviation',
  steps:0, blocks:[
  {t:'eyebrow', text:'Module 3 · Practice D3-01 … D3-30'},
  {t:'title', text:'Practice questions'},
  {t:'small', html:'Work each question before opening its solution. Decide first how to get the PMF: from a tree, from a count, from a family, or from the jumps of a CDF. The mean and the variance then follow from sums over the range.'},
  {t:'rule', short:true},
  {t:'drill', module:'M3'}
]}

];
})();
