/* ==========================================================================
   Practice questions — Module 6.

   Thirty questions in the form of midterm and final examination questions
   on derived random variables. Each one is a statement and three or four
   lettered parts, and each worked solution carries a figure that shows the
   answer: the PMF of W as stems beside the joint table, the graph of g with
   the set {g(x) <= w} on the x axis, the support with the region {W <= w}
   shaded, or the CDF and the PDF of W. The worked solution is hidden until
   the reader asks for it.

   The three examination shapes are D6-13, D6-14 and D6-23. Every number a
   solution states is re-derived by an independent route in
   verify/drills_m6.py.

   Section of each question:
     6.1 PMF of a function of two discrete variables   D6-01 … D6-04
     6.2 functions yielding continuous variables       D6-05 … D6-12
     6.4 continuous functions of two variables         D6-13 … D6-22
     6.5 the PDF of a sum                              D6-23 … D6-30

   Every region probability is a double integral with the inner variable
   named on its limits. An area times a constant density appears only in a
   Check step. No integration by parts is used: a mean comes from linearity,
   from independence, from E[g(X,Y)], from a known family mean, or from a
   polynomial or exponential integral.

   Colour roles: the support takes no event colour; the set {W <= w} and the
   computed probability C.out; the level W = w, the line x + y = w and a
   merging group of cells C.h; X C.in and Y C.mid; an error C.err.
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
/* Each panel is its own figure, so the phone layout's rule for an in-plot
   legend (a row above the drawing) reaches its legend card. */
const panel = (svg, lg) => `<figure class="fig" style="position:relative;margin:0">${svg}${lg||''}</figure>`;
/* panels side by side: the artifact's stylesheet stacks .dr-pair on a phone,
   and the printed editions lay out .figrow as a grid of two or three */
const row = (...ps) => `<div class="dr-pair figrow ${ps.length===3 ? 'three' : 'two'}">${ps.map(p=>`<div>${p}</div>`).join('')}</div>`;
const f2 = v => (+v).toFixed(2);

/* a region of the plane (PFIG.region) */
const figR = (o, lg, at) => panel(PFIG.region(Object.assign({ w:520, h:420 }, o)), lg ? legend(lg, at) : '');
/* a joint PMF table (PFIG.ptable) */
const figT = o => panel(PFIG.ptable(o));
/* a PMF as stems (PFIG.pmf) */
const figP = (o, lg, at) => panel(PFIG.pmf(Object.assign({ w:520, h:360 }, o)), lg ? legend(lg, at) : '');
/* a continuous CDF (PFIG.cdfc) */
const figF = (o, lg, at) => panel(PFIG.cdfc(Object.assign({ w:520, h:360 }, o)), lg ? legend(lg, at) : '');
/* the graph of g with the set {g(x) <= w} on the x axis (PFIG.pullback) */
const figG = (o, lg, at) => panel(PFIG.pullback(Object.assign({ w2:520, h:360 }, o)), lg ? legend(lg, at) : '');
/* the convolution integrand (PFIG.overlap) */
const figO = (o, lg, at) => panel(PFIG.overlap(Object.assign({ w2:520, h:360 }, o)), lg ? legend(lg, at) : '');
/* one density, or two on the same axes: f in C.in (or o.key), f2 dashed in C.mid (or o.key2) */
function figPdf(o){
  const ex = o.extra, { pdf } = PFIG;
  const svg = pdf(Object.assign({ w:520, h:360 }, o, { extra:a=>{
    if(o.f2){ const pts = []; for(let i=0;i<=400;i++){ const x = o.xr[0] + (o.xr[1]-o.xr[0])*i/400; pts.push([x, o.f2(x)]); }
      a.poly(pts, { color:C[o.key2 || 'mid'], dash:'8 5' }); }
    if(ex) ex(a); } }));
  return panel(svg, o.legend ? legend(o.legend, o.at) : '');
}
/* tick labels written as fractions or names: pairs [value, text] */
const tickNames = list => v => { const t = list.find(([x])=> Math.abs(x - v) < 1e-9); return t ? t[1] : ''; };
/* a short upward arrow where a density is cut off at the top of its plot */
const cutArrow = (a, x, y0, y1, key) => {
  const X = a.sx(x), Y0 = a.sy(y0), Y1 = a.sy(y1), c = C[key || 'in'];
  a.raw(`<line x1="${f2(X)}" y1="${f2(Y0)}" x2="${f2(X)}" y2="${f2(Y1+8)}" stroke="${c}" stroke-width="2.2"/>`);
  a.raw(`<path d="M${f2(X)},${f2(Y1)} L${f2(X-5)},${f2(Y1+10)} L${f2(X+5)},${f2(Y1+10)} Z" fill="${c}"/>`);
};
/* the axes skip the number at the origin, which here is a value of the variable */
const Z0 = a => a.note(0, 0, '0', {tex:true, anchor:'middle', color:C.muted, fs:14, dy:20});

/* ======================================================================
   The taxonomy: the question types of this module.
   ====================================================================== */
CONTENT.DRILLTYPES.M6 = [
  { k:'pmf2', name:'The PMF of a function of two discrete variables',
    asks:'A joint PMF is given as a table, a formula or a product of marginals. Find the PMF of $W=g(X,Y)$, its mean and an event about $W$.',
    method:['List the pairs $(x,y)$ for each value $w$ of $g(x,y)$.',
            '$P_W(w)=\\sum_{g(x,y)=w}P_{X,Y}(x,y)$: add every cell that gives the same $w$.',
            '$E[W]$ from $P_W$ agrees with $E[g(X,Y)]$ summed over the cells.'],
    go:'m6-pmf2' },

  { k:'cdfm', name:'The CDF method for one variable',
    asks:'$X$ is continuous and $W=g(X)$. Find the range of $W$, its CDF and PDF, and a probability or the mean.',
    method:['Write $\\{W\\le w\\}$ as a set of values of $x$, and draw it on the $x$ axis.',
            '$F_W(w)=P(X\\in\\{x:g(x)\\le w\\})$, piece by piece in $w$.',
            '$f_W=F_W\'$. Check: no jump where two pieces meet, and area one.'],
    go:'m6-cdf-method' },

  { k:'cdf2', name:'The CDF of a function of two variables',
    asks:'A joint PDF is given and $W=g(X,Y)$. Find $F_W$ as a double integral over $\\{g(x,y)\\le w\\}$, then $f_W$ and a probability.',
    method:['Draw $\\{g(x,y)\\le w\\}$ inside the support for each case of $w$.',
            'Integrate the joint PDF over it, or over its complement, with inner limits that follow the region.',
            'Differentiate, then check: no jump and area one.'],
    go:'m6-cdf2' },

  { k:'maxmin', name:'The maximum and the minimum',
    asks:'Find the CDF and PDF of $\\max(X,Y)$ or $\\min(X,Y)$, a probability and the mean.',
    method:['$\\{\\max(X,Y)\\le w\\}=\\{X\\le w\\}\\cap\\{Y\\le w\\}$.',
            '$\\{\\min(X,Y)>w\\}=\\{X>w\\}\\cap\\{Y>w\\}$.',
            'Independent: $F_{\\max}=F_XF_Y$ and $1-F_{\\min}=(1-F_X)(1-F_Y)$.'],
    go:'m6-maxmin' },

  { k:'sum', name:'The PDF of a sum',
    asks:'A joint PDF is given and $W=X+Y$. Find $F_W$ or $f_W$, a probability and the mean.',
    method:['$F_W(w)$ integrates $f_{X,Y}$ over the region $x+y\\le w$.',
            '$f_W(w)=\\int f_{X,Y}(x,w-x)\\,dx$, over the part of the line $x+y=w$ inside the support.',
            '$E[W]=E[X]+E[Y]$ for every pair with finite $E[X]$ and $E[Y]$.'],
    go:'m6-sum' },

  { k:'conv', name:'Convolution of independent variables',
    asks:'$X$ and $Y$ are independent. Find the PDF or PMF of $W=X+Y$, a probability, the mean and the variance.',
    method:['$f_W(w)=(f_X*f_Y)(w)=\\int f_X(w-y)f_Y(y)\\,dy$: flip, slide, multiply, take the area.',
            'Integer-valued: $P_W(w)=\\sum_kP_X(k)P_Y(w-k)$, over the $k$ where both factors are positive.',
            'Independent: $\\operatorname{Var}[W]=\\operatorname{Var}[X]+\\operatorname{Var}[Y]$.'],
    go:'m6-conv' }
];

/* ======================================================================
   The questions.
   ====================================================================== */
CONTENT.DRILL = CONTENT.DRILL.concat([

/* ---- 6.1 PMF of a function of two discrete random variables ------------ */

{ id:'D6-01', module:'M6', type:'pmf2', src:'YG P6.1.1',
  stem:'A board game deals red and blue tokens. A player holds $X\\in\\{0,1,2\\}$ red tokens and $Y\\in\\{1,2,3\\}$ blue tokens. Their joint PMF is $P_{X,Y}(x,y)=\\tfrac{x+y}{27}$ on these nine pairs, and $0$ elsewhere. The score is $W=Y-X$.',
  parts:['Find the range $S_W$, and list the pairs $(x,y)$ that give each value $w$.',
         'Find the PMF $P_W(w)$, and check that it adds to $1$.',
         'Find $E[W]$.',
         'Find $P(W>1)$.'],
  sol:'<b>Given.</b> $P_{X,Y}(x,y)=\\tfrac{x+y}{27}$ for $x\\in\\{0,1,2\\}$ and $y\\in\\{1,2,3\\}$. $W=Y-X$.<br>'
     +'<b>Find.</b> $S_W$, the pairs for each $w$, $P_W$, $E[W]$ and $P(W>1)$.<br>'
     +'<b>Method.</b> $W$ is a function of two discrete variables. So $P_W(w)$ adds the joint PMF over the pairs with $y-x=w$.<br>'
     +'<b>Solution — (a).</b> The smallest score is $1-2=-1$, at $(2,1)$. The largest is $3-0=3$, at $(0,3)$. Each integer between them occurs:'
     +'$$\\begin{aligned}w=-1&:\\ (2,1)\\\\w=0&:\\ (1,1),\\ (2,2)\\\\w=1&:\\ (0,1),\\ (1,2),\\ (2,3)\\\\w=2&:\\ (0,2),\\ (1,3)\\\\w=3&:\\ (0,3)\\end{aligned}$$'
     +'So $S_W=\\{-1,0,1,2,3\\}$.<br>'
     +'<b>Solution — (b).</b> Add $\\tfrac{x+y}{27}$ over each list:'
     +'$$\\begin{aligned}P_W(-1)&=\\frac{3}{27}=\\frac19\\\\P_W(0)&=\\frac{2+4}{27}=\\frac29\\\\P_W(1)&=\\frac{1+3+5}{27}=\\frac{9}{27}=\\frac13\\\\P_W(2)&=\\frac{2+4}{27}=\\frac29\\\\P_W(3)&=\\frac{3}{27}=\\frac19\\end{aligned}$$'
     +'The sum is $\\tfrac{1+2+3+2+1}{9}=1$.<br>'
     +'<b>Solution — (c).</b> A sum against $P_W$:'
     +'$$\\begin{aligned}E[W]&=(-1)\\cdot\\frac19+0\\cdot\\frac29+1\\cdot\\frac39+2\\cdot\\frac29+3\\cdot\\frac19\\\\&=\\frac{-1+0+3+4+3}{9}=\\frac99=1\\end{aligned}$$<br>'
     +'<b>Solution — (d).</b> Only the values $2$ and $3$ exceed $1$:'
     +'$$P(W>1)=P_W(2)+P_W(3)=\\frac29+\\frac19=\\frac13$$<br>'
     +'<b>Check.</b> By linearity, $E[W]=E[Y]-E[X]$. The marginals are $P_X(x)=\\tfrac{3x+6}{27}$ and $P_Y(y)=\\tfrac{3y+3}{27}$:'
     +'$$\\begin{aligned}E[X]&=\\frac{0\\cdot6+1\\cdot9+2\\cdot12}{27}=\\frac{33}{27}=\\frac{11}{9}\\\\E[Y]&=\\frac{1\\cdot6+2\\cdot9+3\\cdot12}{27}=\\frac{60}{27}=\\frac{20}{9}\\end{aligned}$$'
     +'So $E[Y]-E[X]=\\tfrac99=1$, as in (c).',
  err:'In (b), reading $P_W(1)$ from one cell, such as $P_{X,Y}(0,1)=\\tfrac{1}{27}$. Three pairs give $w=1$, so $P_W(1)=\\tfrac{1+3+5}{27}=\\tfrac13$.',
  figSol:()=>row(
    figT({ xs:[0,1,2], ys:[1,2,3], cells:[[1,2,3],[2,3,4],[3,4,5]].map(r=>r.map(n=>`\\tfrac{${n}}{27}`)), cw:86, ch:58, hw:110,
      key:(i,j)=> (j+1)-i===1 ? 'out' : null }),
    figP({ xs:[-1,0,1,2,3], ps:[1,2,3,2,1].map(n=>n/9), labs:true, pl:['\\tfrac19','\\tfrac29','\\tfrac13','\\tfrac29','\\tfrac19'],
      key:x=> x===1 ? 'out' : null, xr:[-1.8,3.8], yr:[0,0.45], yticks:[], xlabel:'w', ylabel:'P_W(w)', extra:Z0 })) },

{ id:'D6-02', module:'M6', type:'pmf2', src:'YG P6.1.5, P6.1.6',
  stem:'Two fair eight-sided dice are rolled. Their faces $X$ and $Y$ are independent, and each is uniform on $\\{1,2,\\dots,8\\}$. Let $W=\\max(X,Y)$ be the larger face and $V=\\min(X,Y)$ the smaller face.',
  parts:['Find the PMF $P_W(m)$ for $m=1,\\dots,8$.',
         'Find the PMF $P_V(m)$ for $m=1,\\dots,8$.',
         'Find $E[W]$ and $E[V]$. Check that $E[W]+E[V]=E[X]+E[Y]$.',
         'Find $P(W\\ge7)$.'],
  sol:'<b>Given.</b> $64$ equally likely pairs $(x,y)$, each with probability $\\tfrac{1}{64}$.<br>'
     +'<b>Find.</b> $P_W$, $P_V$, $E[W]$, $E[V]$ and $P(W\\ge7)$.<br>'
     +'<b>Method.</b> Count pairs on the $8\\times8$ grid. $\\{W=m\\}$ is an L-shaped band: one face is $m$ and the other is at most $m$. $\\{V=m\\}$ is the band where one face is $m$ and the other is at least $m$.<br>'
     +'<b>Solution — (a).</b> The pairs $(m,y)$ with $y\\le m$ number $m$, and so do the pairs $(x,m)$ with $x\\le m$. The pair $(m,m)$ is in both lists:'
     +'$$\\#\\{W=m\\}=m+m-1=2m-1$$'
     +'$$P_W(m)=\\frac{2m-1}{64},\\qquad m=1,\\dots,8$$<br>'
     +'<b>Solution — (b).</b> A face at least $m$ has $9-m$ values. Again $(m,m)$ is counted twice:'
     +'$$\\#\\{V=m\\}=(9-m)+(9-m)-1=17-2m$$'
     +'$$P_V(m)=\\frac{17-2m}{64},\\qquad m=1,\\dots,8$$<br>'
     +'<b>Solution — (c).</b> Sums against the two PMFs:'
     +'$$\\begin{aligned}E[W]&=\\frac{1\\cdot1+2\\cdot3+3\\cdot5+4\\cdot7+5\\cdot9+6\\cdot11+7\\cdot13+8\\cdot15}{64}\\\\&=\\frac{1+6+15+28+45+66+91+120}{64}=\\frac{372}{64}=\\frac{93}{16}\\end{aligned}$$'
     +'$$\\begin{aligned}E[V]&=\\frac{1\\cdot15+2\\cdot13+3\\cdot11+4\\cdot9+5\\cdot7+6\\cdot5+7\\cdot3+8\\cdot1}{64}\\\\&=\\frac{15+26+33+36+35+30+21+8}{64}=\\frac{204}{64}=\\frac{51}{16}\\end{aligned}$$'
     +'Each face has mean $\\tfrac92$. For every pair, $\\max(x,y)+\\min(x,y)=x+y$, so linearity gives'
     +'$$E[W]+E[V]=\\frac{372+204}{64}=\\frac{576}{64}=9=\\frac92+\\frac92$$<br>'
     +'<b>Solution — (d).</b> Add the last two values of $P_W$:'
     +'$$P(W\\ge7)=P_W(7)+P_W(8)=\\frac{13+15}{64}=\\frac{28}{64}=\\frac{7}{16}$$<br>'
     +'<b>Check.</b> $\\{W\\le6\\}=\\{X\\le6\\}\\cap\\{Y\\le6\\}$ has probability $\\tfrac68\\cdot\\tfrac68=\\tfrac{36}{64}$. So $P(W\\ge7)=1-\\tfrac{36}{64}=\\tfrac{28}{64}$, as in (d). The PMF of $W$ adds to $\\tfrac{1+3+\\dots+15}{64}=\\tfrac{64}{64}=1$.',
  err:'In (a), writing $P_W(m)=P(X=m)P(Y=m)=\\tfrac{1}{64}$. That is the single pair $(m,m)$. The maximum equals $m$ on $2m-1$ pairs.',
  figSol:()=>row(
    figP({ xs:[1,2,3,4,5,6,7,8], ps:[1,3,5,7,9,11,13,15].map(n=>n/64), key:m=> m>=7 ? 'out' : null,
      xr:[0.2,8.8], yr:[0,0.28], yticks:[0,0.1,0.2], xlabel:'m', ylabel:'P_W(m)' },
      [['out','$P(W\\ge7)=\\tfrac{7}{16}$','dot']], 'tl'),
    figP({ xs:[1,2,3,4,5,6,7,8], ps:[15,13,11,9,7,5,3,1].map(n=>n/64), key:()=> 'mid',
      xr:[0.2,8.8], yr:[0,0.28], yticks:[0,0.1,0.2], xlabel:'m', ylabel:'P_V(m)' },
      [['mid','$P_V(m)=\\tfrac{17-2m}{64}$','dot']], 'tr')) },

{ id:'D6-03', module:'M6', type:'pmf2', src:'YG Quiz 6.4(A)',
  stem:'Two sensors count the faults on a line in one hour. $X$ is the count of sensor A and $Y$ the count of sensor B, each $0$, $1$ or $2$. Their joint PMF, with $x$ down and $y$ across, is'
     +'$$\\begin{array}{c|ccc} P_{X,Y}(x,y) & y=0 & y=1 & y=2\\\\ \\hline x=0 & 0.18 & 0.08 & 0.04\\\\ x=1 & 0.06 & 0.24 & 0.10\\\\ x=2 & 0.02 & 0.08 & 0.20\\end{array}$$'
     +'The disagreement of the two sensors is $W=\\lvert X-Y\\rvert$.',
  parts:['Find the range $S_W$, and the cells that give each value $w$.',
         'Find the PMF $P_W(w)$.',
         'Find $E[W]$ from $P_W$. Find it again as $E[g(X,Y)]$, summed over the cells.',
         'Find $P(W\\ge1)$, the probability that the two counts differ.'],
  sol:'<b>Given.</b> The $3\\times3$ table above, and $W=\\lvert X-Y\\rvert$.<br>'
     +'<b>Find.</b> $S_W$, $P_W$, $E[W]$ by two routes, and $P(W\\ge1)$.<br>'
     +'<b>Method.</b> Group the nine cells by the value of $\\lvert x-y\\rvert$, then add each group.<br>'
     +'<b>Solution — (a).</b> With $x,y\\in\\{0,1,2\\}$, the difference $\\lvert x-y\\rvert$ is $0$, $1$ or $2$. So $S_W=\\{0,1,2\\}$, with these cells:'
     +'$$\\begin{aligned}w=0&:\\ (0,0),\\ (1,1),\\ (2,2)\\\\w=1&:\\ (0,1),\\ (1,0),\\ (1,2),\\ (2,1)\\\\w=2&:\\ (0,2),\\ (2,0)\\end{aligned}$$<br>'
     +'<b>Solution — (b).</b> Add each group:'
     +'$$\\begin{aligned}P_W(0)&=0.18+0.24+0.20=0.62\\\\P_W(1)&=0.08+0.06+0.10+0.08=0.32\\\\P_W(2)&=0.04+0.02=0.06\\end{aligned}$$<br>'
     +'<b>Solution — (c).</b> From $P_W$:'
     +'$$E[W]=0(0.62)+1(0.32)+2(0.06)=0.44$$'
     +'From the cells, row by row, with $\\lvert x-y\\rvert$ as the weight of each cell:'
     +'$$\\begin{aligned}x=0&:\\ 0(0.18)+1(0.08)+2(0.04)=0.16\\\\x=1&:\\ 1(0.06)+0(0.24)+1(0.10)=0.16\\\\x=2&:\\ 2(0.02)+1(0.08)+0(0.20)=0.12\\end{aligned}$$'
     +'The total is $0.16+0.16+0.12=0.44$, the same value.<br>'
     +'<b>Solution — (d).</b> The counts differ when $w$ is $1$ or $2$:'
     +'$$P(W\\ge1)=P_W(1)+P_W(2)=0.32+0.06=0.38$$<br>'
     +'<b>Check.</b> The rows of the table add to $0.30$, $0.40$ and $0.30$, so the table adds to $1$. Through the complement, $P(W\\ge1)=1-P_W(0)=1-0.62=0.38$.',
  err:'In (b), adding only the cells $(0,1)$ and $(1,2)$ for $w=1$. The absolute value also counts $x-y=1$, so $(1,0)$ and $(2,1)$ belong to $w=1$ as well.',
  figSol:()=>row(
    figT({ xs:[0,1,2], ys:[0,1,2], cells:[['0.18','0.08','0.04'],['0.06','0.24','0.10'],['0.02','0.08','0.20']], cw:90, ch:58, hw:110,
      key:(i,j)=> Math.abs(i-j)===1 ? 'h' : Math.abs(i-j)===2 ? 'out' : null }),
    figP({ xs:[0,1,2], ps:[0.62,0.32,0.06], labs:true, pl:['0.62','0.32','0.06'],
      key:w=> w===1 ? 'h' : w===2 ? 'out' : null, xr:[-0.7,2.7], yr:[0,0.78], yticks:[], xlabel:'w', ylabel:'P_W(w)', extra:Z0 })) },

{ id:'D6-04', module:'M6', type:'pmf2', src:'YG Ex. 6.1',
  stem:'A plant has two production lines. On a given day, $X$ of them stop, where $X$ is binomial $(2,0.3)$. Every stopped line needs the same repair time $Y$ hours, uniform on $\\{1,2,3\\}$ and independent of $X$. The total repair time is $W=XY$ hours.',
  parts:['Find the joint PMF $P_{X,Y}(x,y)$, and write it as a table.',
         'Find the PMF $P_W(w)$.',
         'Find $E[W]$, and compare it with $E[X]E[Y]$.',
         'Find $P(W\\ge2)$.'],
  sol:'<b>Given.</b> $X$ binomial $(2,0.3)$, $Y$ uniform on $\\{1,2,3\\}$, $X$ and $Y$ independent. $W=XY$.<br>'
     +'<b>Find.</b> $P_{X,Y}$, $P_W$, $E[W]$ and $P(W\\ge2)$.<br>'
     +'<b>Method.</b> Independence gives each cell as $P_X(x)P_Y(y)$. Then group the cells by the value of $xy$.<br>'
     +'<b>Solution — (a).</b> The binomial PMF gives'
     +'$$P_X(0)=0.7^{2}=0.49,\\qquad P_X(1)=2(0.3)(0.7)=0.42,\\qquad P_X(2)=0.3^{2}=0.09$$'
     +'Each $P_Y(y)$ is $\\tfrac13$. So the cells in row $x$ are $P_X(x)/3$:'
     +'$$\\begin{aligned}x=0&:\\ \\tfrac{0.49}{3}\\ \\text{in each of the three cells}\\\\x=1&:\\ \\tfrac{0.42}{3}=0.14\\ \\text{in each cell}\\\\x=2&:\\ \\tfrac{0.09}{3}=0.03\\ \\text{in each cell}\\end{aligned}$$<br>'
     +'<b>Solution — (b).</b> The products $xy$ are $0$ on the whole row $x=0$. The other rows give $1,2,3$ and $2,4,6$:'
     +'$$\\begin{aligned}P_W(0)&=3\\cdot\\tfrac{0.49}{3}=0.49\\\\P_W(1)&=P_{X,Y}(1,1)=0.14\\\\P_W(2)&=P_{X,Y}(1,2)+P_{X,Y}(2,1)=0.14+0.03=0.17\\\\P_W(3)&=P_{X,Y}(1,3)=0.14\\\\P_W(4)&=P_{X,Y}(2,2)=0.03\\\\P_W(6)&=P_{X,Y}(2,3)=0.03\\end{aligned}$$<br>'
     +'<b>Solution — (c).</b> A sum against $P_W$:'
     +'$$\\begin{aligned}E[W]&=1(0.14)+2(0.17)+3(0.14)+4(0.03)+6(0.03)\\\\&=0.14+0.34+0.42+0.12+0.18=1.2\\end{aligned}$$'
     +'The means of the inputs are $E[X]=2(0.3)=0.6$ and $E[Y]=2$, so $E[X]E[Y]=1.2$. The two agree because $X$ and $Y$ are independent.<br>'
     +'<b>Solution — (d).</b> Add the values from $2$ up:'
     +'$$P(W\\ge2)=0.17+0.14+0.03+0.03=0.37$$<br>'
     +'<b>Check.</b> $P_W$ adds to $0.49+0.14+0.17+0.14+0.03+0.03=1$. Through the complement, $P(W\\ge2)=1-P_W(0)-P_W(1)=1-0.49-0.14=0.37$.',
  err:'In (b), listing $w=2$ once with the probability of one cell, $0.14$ or $0.03$. Both $(1,2)$ and $(2,1)$ give $w=2$, so $P_W(2)=0.17$.',
  figSol:()=>row(
    figT({ xs:[0,1,2], ys:[1,2,3], cells:[['\\tfrac{0.49}{3}','\\tfrac{0.49}{3}','\\tfrac{0.49}{3}'],['0.14','0.14','0.14'],['0.03','0.03','0.03']], cw:90, ch:58, hw:110,
      key:(i,j)=> i===0 ? 'h' : i*(j+1)===2 ? 'out' : null }),
    figP({ xs:[0,1,2,3,4,6], ps:[0.49,0.14,0.17,0.14,0.03,0.03], labs:true, pl:['0.49','0.14','0.17','0.14','0.03','0.03'],
      key:w=> w===2 ? 'out' : w===0 ? 'h' : null, xr:[-0.7,6.7], yr:[0,0.62], yticks:[], xlabel:'w\\ (\\text{h})', ylabel:'P_W(w)', extra:Z0 })) },

/* ---- 6.2 functions yielding continuous random variables ---------------- */

{ id:'D6-05', module:'M6', type:'cdfm', src:'YG Ex. 6.3',
  stem:'A pointer moves along a $2$ cm track. Its position $X$, in cm, has the PDF $f_X(x)=\\tfrac38x^{2}$ for $0\\le x\\le2$, and $0$ elsewhere. A lever multiplies the position by a constant $a>0$, so the reading is $W=aX$.',
  parts:['Find the range of $W$, the CDF $F_W(w)$ and the PDF $f_W(w)$ for a general $a>0$.',
         'Sketch $f_W$ for $a=\\tfrac14$, $a=1$ and $a=3$. Give the range and the largest value of each.',
         'For $a=3$, find $P(W>4)$.'],
  sol:'<b>Given.</b> $f_X(x)=\\tfrac38x^{2}$ on $[0,2]$, and $W=aX$ with $a>0$.<br>'
     +'<b>Find.</b> The range, $F_W$ and $f_W$, three sketches, and $P(W>4)$ for $a=3$.<br>'
     +'<b>Method.</b> Use the CDF method. For $a>0$, dividing by $a$ keeps the direction of an inequality, so $\\{aX\\le w\\}=\\{X\\le w/a\\}$.<br>'
     +'<b>Solution — (a).</b> $X$ runs over $[0,2]$, so $W$ runs over $[0,2a]$. First the CDF of $X$ for $0\\le x\\le2$:'
     +'$$F_X(x)=\\int_0^{x}\\frac38u^{2}\\,du=\\left[\\frac{u^{3}}8\\right]_0^{x}=\\frac{x^{3}}8$$'
     +'For $0\\le w\\le2a$, the CDF method gives'
     +'$$\\begin{aligned}F_W(w)&=P(aX\\le w)=P\\left(X\\le\\frac wa\\right)\\\\&=F_X\\left(\\frac wa\\right)=\\frac{w^{3}}{8a^{3}}\\end{aligned}$$'
     +'So $F_W(w)=0$ for $w<0$, $\\tfrac{w^{3}}{8a^{3}}$ for $0\\le w\\le2a$, and $1$ for $w>2a$. Differentiate:'
     +'$$f_W(w)=\\frac{3w^{2}}{8a^{3}},\\qquad 0\\le w\\le2a$$'
     +'and $f_W(w)=0$ elsewhere. This is $\\tfrac1af_X(w/a)$.<br>'
     +'<b>Solution — (b).</b> Each density rises to its largest value at the right end $w=2a$:'
     +'$$f_W(2a)=\\frac{3(2a)^{2}}{8a^{3}}=\\frac{3}{2a}$$'
     +'For $a=\\tfrac14$ the range is $[0,\\tfrac12]$ and the peak is $6$. For $a=1$ the range is $[0,2]$ and the peak is $1.5$. For $a=3$ the range is $[0,6]$ and the peak is $0.5$. A larger $a$ spreads the density and lowers it, and the area stays $1$.<br>'
     +'<b>Solution — (c).</b> For $a=3$, $8a^{3}=216$, so $F_W(w)=\\tfrac{w^{3}}{216}$ on $[0,6]$:'
     +'$$\\begin{aligned}P(W>4)&=1-F_W(4)=1-\\frac{64}{216}\\\\&=\\frac{152}{216}=\\frac{19}{27}\\approx0.7037\\end{aligned}$$<br>'
     +'<b>Check.</b> No jump: $F_W(2a)=\\tfrac{8a^{3}}{8a^{3}}=1$. For $a=3$, the mean from $f_W$ is'
     +'$$E[W]=\\int_0^{6}w\\cdot\\frac{3w^{2}}{216}\\,dw=\\frac{3}{216}\\left[\\frac{w^{4}}4\\right]_0^{6}=\\frac{3\\cdot324}{216}=\\frac92$$'
     +'By linearity, $E[W]=3E[X]$ with $E[X]=\\int_0^2\\tfrac38x^{3}\\,dx=\\tfrac38\\cdot4=\\tfrac32$. So $E[W]=\\tfrac92$, the same value.',
  err:'In (a), leaving out the factor $\\tfrac1a$: $f_W(w)=f_X(w/a)=\\tfrac{3w^{2}}{8a^{2}}$. Its area over $[0,2a]$ is $a$, not $1$.',
  figSol:()=>row(
    figPdf({ f:t=> t>=0 && t<=0.5 ? 3*t*t/(8/64) : 0, f2:t=> t>=0 && t<=2 ? 3*t*t/8 : 0, brk:[0,0.5],
      extra:a=>{ const ps = []; for(let i=0;i<=200;i++){ const t = 6*i/200; ps.push([t, 3*t*t/216]); } ps.push([6,0],[6.5,0]); a.poly(ps, { color:C.out }); },
      xr:[-0.3,6.5], yr:[0,6.6], xticks:[0,0.5,2,6], yticks:[0,1.5,3,6], xlabel:'w\\ (\\text{cm})', ylabel:'f_W(w)',
      legend:[['in','$a=\\tfrac14$'],['mid','$a=1$','dash'],['out','$a=3$']], at:'tr' }),
    figPdf({ f:t=> t>=0 && t<=6 ? 3*t*t/216 : 0, key:'out', brk:[0,6], shade:[{a:4, b:6}],
      xr:[-0.4,6.8], yr:[0,0.6], xticks:[0,2,4,6], yticks:[0,0.25,0.5], xlabel:'w\\ (\\text{cm})', ylabel:'f_W(w)',
      legend:[['out','$P(W>4)=\\tfrac{19}{27}$']], at:'tl' })) },

{ id:'D6-06', module:'M6', type:'cdfm', src:'YG P6.2.13',
  stem:'A field radio carries a battery that lasts $8$ hours in normal use. A task takes $X$ hours, where $X$ is exponential with mean $3$ h. The task drains the battery at twice the normal rate. The charge left after the task, in hours of normal use, is $W=8-2X$.',
  parts:['Find the range of $W$ and the CDF $F_W(w)$.',
         'Find the PDF $f_W(w)$.',
         'Find $P(W<0)$, the probability that the battery runs out before the task ends.',
         'Find $P(W>5)$ and $E[W]$.'],
  sol:'<b>Given.</b> $X$ exponential with mean $3$ h, so $P(X>x)=e^{-x/3}$ for $x\\ge0$. $W=8-2X$.<br>'
     +'<b>Find.</b> The range, $F_W$, $f_W$, $P(W<0)$, $P(W>5)$ and $E[W]$.<br>'
     +'<b>Method.</b> Use the CDF method. The scale $-2$ is negative, so solving $8-2X\\le w$ for $X$ turns the inequality round.<br>'
     +'<b>Solution — (a).</b> $X$ runs over $[0,\\infty)$, so $W=8-2X$ runs over $(-\\infty,8]$. For $w\\le8$, solve the inequality step by step:'
     +'$$\\begin{aligned}8-2X\\le w&\\iff-2X\\le w-8\\\\&\\iff X\\ge\\frac{8-w}{2}\\end{aligned}$$'
     +'The second step divides by $-2$, which turns the inequality round. So'
     +'$$F_W(w)=P\\left(X\\ge\\frac{8-w}2\\right)=e^{-(8-w)/6},\\qquad w\\le8$$'
     +'and $F_W(w)=1$ for $w>8$.<br>'
     +'<b>Solution — (b).</b> Differentiate. The derivative of the exponent $-(8-w)/6$ is $\\tfrac16$:'
     +'$$f_W(w)=\\frac16e^{-(8-w)/6},\\qquad w<8$$'
     +'and $f_W(w)=0$ for $w>8$. The density jumps at $w=8$ and is not defined there.<br>'
     +'<b>Solution — (c).</b> $W$ is continuous, so $P(W<0)=F_W(0)$:'
     +'$$P(W<0)=F_W(0)=e^{-8/6}=e^{-4/3}\\approx0.2636$$<br>'
     +'<b>Solution — (d).</b> Through the complement:'
     +'$$P(W>5)=1-F_W(5)=1-e^{-3/6}=1-e^{-1/2}\\approx0.3935$$'
     +'By linearity, $E[W]=8-2E[X]=8-2\\cdot3=2$ h.<br>'
     +'<b>Check.</b> $F_W(8)=e^{0}=1$, so there is no jump at $w=8$. The mean from $f_W$ uses the substitution $v=8-w$, with $dw=-dv$. The limit $w=-\\infty$ becomes $v=\\infty$, and $w=8$ becomes $v=0$:'
     +'$$\\begin{aligned}E[W]&=\\int_{-\\infty}^{8}w\\cdot\\frac16e^{-(8-w)/6}\\,dw=\\int_{0}^{\\infty}(8-v)\\,\\frac16e^{-v/6}\\,dv\\\\&=8\\cdot1-6=2\\end{aligned}$$'
     +'Here $\\int_0^\\infty\\tfrac16e^{-v/6}\\,dv=1$, and $\\int_0^\\infty v\\cdot\\tfrac16e^{-v/6}\\,dv=6$ is the mean of an exponential with mean $6$.',
  err:'In (a), writing $F_W(w)=F_X\\big(\\tfrac{8-w}2\\big)$. Dividing by $-2$ turns the inequality round, so $F_W(w)=P\\big(X\\ge\\tfrac{8-w}2\\big)=1-F_X\\big(\\tfrac{8-w}2\\big)$.',
  figSol:()=>row(
    figPdf({ f:t=> t<8 ? Math.exp(-(8-t)/6)/6 : 0, brk:[8], shade:[{a:-14, b:0}],
      xr:[-14,10.5], yr:[0,0.2], xticks:[-10,-5,0,5,8], yticks:[0,0.1], xlabel:'w\\ (\\text{h})', ylabel:'f_W(w)', extra:Z0,
      legend:[['in','$f_W(w)=\\tfrac16e^{-(8-w)/6}$'],['out','$P(W<0)\\approx0.2636$']], at:'tl' }),
    figF({ F:t=> t<8 ? Math.exp(-(8-t)/6) : 1, brk:[8], marks:[{x:0, key:'out'}, {x:5, key:'h'}],
      xr:[-14,10.5], xticks:[-10,0,5,8], xlabel:'w\\ (\\text{h})', ylabel:'F_W(w)', extra:Z0 },
      [['out','$F_W(0)\\approx0.2636$','dot'],['h','$F_W(5)\\approx0.6065$','dot']], 'tl')) },

{ id:'D6-07', module:'M6', type:'cdfm', src:'YG Ex. 6.4, P6.2.1',
  stem:'The position error $X$ of a drilled hole, in mm, is uniform on $(-3,2)$. The squared error is $W=X^{2}$, in $\\text{mm}^{2}$.',
  parts:['Find the range of $W$ and the CDF $F_W(w)$, piece by piece.',
         'Find the PDF $f_W(w)$. Say where it is not defined.',
         'Find $P(W\\le1)$ and $P(W>6.25)$.',
         'Find $E[W]$ from $f_W$, and again as $E[X^{2}]$.'],
  sol:'<b>Given.</b> $f_X(x)=\\tfrac15$ on $(-3,2)$, and $W=X^{2}$.<br>'
     +'<b>Find.</b> The range, $F_W$, $f_W$, $P(W\\le1)$, $P(W>6.25)$ and $E[W]$ by two routes.<br>'
     +'<b>Method.</b> For $w\\ge0$, $\\{X^{2}\\le w\\}=\\{-\\sqrt w\\le X\\le\\sqrt w\\}$. Keep the part of this interval inside the support. The upper end $\\sqrt w$ leaves the support when $\\sqrt w>2$, that is $w>4$.<br>'
     +'<b>Solution — (a).</b> On $(-3,2)$, $x^{2}$ runs from $0$ up to $(-3)^{2}=9$. So $W$ runs over $[0,9]$.<br>'
     +'Case $0\\le w\\le4$: both ends $\\pm\\sqrt w$ lie in $[-2,2]$, inside the support:'
     +'$$F_W(w)=\\int_{-\\sqrt w}^{\\sqrt w}\\frac15\\,dx=\\frac{2\\sqrt w}5$$'
     +'Case $4\\le w\\le9$: the upper end is cut at $x=2$, and $-\\sqrt w\\ge-3$:'
     +'$$F_W(w)=\\int_{-\\sqrt w}^{2}\\frac15\\,dx=\\frac{\\sqrt w+2}5$$'
     +'So $F_W(w)=0$ for $w<0$, then the two pieces, and $F_W(w)=1$ for $w>9$.<br>'
     +'<b>Solution — (b).</b> The derivative of $\\sqrt w$ is $\\tfrac{1}{2\\sqrt w}$:'
     +'$$f_W(w)=\\begin{cases}\\dfrac{1}{5\\sqrt w}, & 0<w<4\\\\[1ex]\\dfrac{1}{10\\sqrt w}, & 4<w<9\\end{cases}$$'
     +'and $0$ elsewhere. At $w=4$ the density jumps from $\\tfrac{1}{10}$ to $\\tfrac{1}{20}$, so it is not defined there. Near $w=0$ it grows without bound, and it is not defined at $w=0$.<br>'
     +'<b>Solution — (c).</b> Read both values from the CDF. Here $\\sqrt{6.25}=2.5$:'
     +'$$P(W\\le1)=F_W(1)=\\frac{2\\cdot1}5=\\frac25$$'
     +'$$\\begin{aligned}P(W>6.25)&=1-F_W(6.25)=1-\\frac{2.5+2}5\\\\&=1-0.9=\\frac{1}{10}\\end{aligned}$$<br>'
     +'<b>Solution — (d).</b> From $f_W$, with $w/\\sqrt w=w^{1/2}$ and $\\int w^{1/2}dw=\\tfrac23w^{3/2}$:'
     +'$$\\begin{aligned}E[W]&=\\int_0^4\\frac{w^{1/2}}5\\,dw+\\int_4^9\\frac{w^{1/2}}{10}\\,dw\\\\&=\\frac15\\left[\\frac23w^{3/2}\\right]_0^4+\\frac{1}{10}\\left[\\frac23w^{3/2}\\right]_4^9\\\\&=\\frac15\\cdot\\frac{16}{3}+\\frac{1}{10}\\cdot\\frac{2(27-8)}3\\\\&=\\frac{16}{15}+\\frac{19}{15}=\\frac{35}{15}=\\frac73\\end{aligned}$$'
     +'As $E[X^{2}]$, against the density of $X$:'
     +'$$E[X^{2}]=\\int_{-3}^{2}\\frac{x^{2}}5\\,dx=\\frac15\\left[\\frac{x^{3}}3\\right]_{-3}^{2}=\\frac15\\cdot\\frac{8+27}3=\\frac73$$<br>'
     +'<b>Check.</b> No jump at $w=4$: both pieces give $\\tfrac45$. At $w=9$, $\\tfrac{3+2}5=1$. The area is $\\int_0^4\\tfrac{dw}{5\\sqrt w}+\\int_4^9\\tfrac{dw}{10\\sqrt w}=\\tfrac15\\cdot4+\\tfrac{1}{10}\\cdot2=\\tfrac45+\\tfrac15=1$.',
  err:'In (a), writing $F_W(w)=P(X\\le\\sqrt w)$. That also counts the $x$ below $-\\sqrt w$, where $x^{2}>w$. For $w=1$ it gives $\\tfrac45$ in place of $\\tfrac25$.',
  figSol:()=>row(
    figG({ g:t=> t*t, w:6.25, sets:[{a:-2.5, b:2, key:'out'}], xr:[-3.1,2.6], yr:[0,10.2], xticks:[-3,-2.5,-1,1,2], yticks:[4,6.25,9],
      xlabel:'x\\ (\\text{mm})', ylabel:'g(x)=x^{2}' }),
    figPdf({ f:t=> t>0 && t<4 ? Math.min(0.7, 1/(5*Math.sqrt(t))) : t>4 && t<9 ? 1/(10*Math.sqrt(t)) : 0, brk:[0,4,9], shade:[{a:6.25, b:9}],
      xr:[-0.6,10], yr:[0,0.8], xticks:[0,4,6.25,9], yticks:[0,0.1,0.2,0.4], xlabel:'w\\ (\\text{mm}^{2})', ylabel:'f_W(w)',
      extra:a=> cutArrow(a, 0.05, 0.7, 0.78), legend:[['out','$P(W>6.25)=\\tfrac{1}{10}$']], at:'tr' })) },

{ id:'D6-08', module:'M6', type:'cdfm', src:'YG P6.2.2',
  stem:'The noise $X$ at a receiver, in volts, is Gaussian with mean $0$ and standard deviation $2$ V. A rectifier outputs $W=\\lvert X\\rvert$. Use the table of $\\Phi$, the standard Gaussian CDF.',
  parts:['Find the CDF $F_W(w)$ in terms of $\\Phi$.',
         'Find $P(W\\le3)$ and $P(W>5)$.',
         'Find the PDF $f_W(w)$.',
         'Find $E[W]$ by the substitution $u=w^{2}/8$.'],
  sol:'<b>Given.</b> $X$ Gaussian $(0,2)$, so $P(X\\le x)=\\Phi(x/2)$. $W=\\lvert X\\rvert$. $\\Phi$ is the standard Gaussian CDF, and $\\Phi(-z)=1-\\Phi(z)$.<br>'
     +'<b>Find.</b> $F_W$, $P(W\\le3)$, $P(W>5)$, $f_W$ and $E[W]$.<br>'
     +'<b>Method.</b> For $w\\ge0$, $\\{\\lvert X\\rvert\\le w\\}=\\{-w\\le X\\le w\\}$. Its probability is a difference of two values of $\\Phi$.<br>'
     +'<b>Solution — (a).</b> $W\\ge0$, so $F_W(w)=0$ for $w<0$. For $w\\ge0$:'
     +'$$\\begin{aligned}F_W(w)&=P(-w\\le X\\le w)=\\Phi\\left(\\frac w2\\right)-\\Phi\\left(-\\frac w2\\right)\\\\&=\\Phi\\left(\\frac w2\\right)-\\left(1-\\Phi\\left(\\frac w2\\right)\\right)=2\\Phi\\left(\\frac w2\\right)-1\\end{aligned}$$<br>'
     +'<b>Solution — (b).</b> The table gives $\\Phi(1.5)=0.9332$ and $\\Phi(2.5)=0.99379$:'
     +'$$P(W\\le3)=2\\Phi(1.5)-1=2(0.9332)-1=0.8664$$'
     +'$$\\begin{aligned}P(W>5)&=1-\\big(2\\Phi(2.5)-1\\big)=2\\big(1-\\Phi(2.5)\\big)\\\\&=2(1-0.99379)=2(0.00621)=0.01242\\end{aligned}$$<br>'
     +'<b>Solution — (c).</b> Write $F_W(w)=F_X(w)-F_X(-w)$ and differentiate. The chain rule gives $f_X(w)+f_X(-w)$. The Gaussian density with mean $0$ is even, so this is $2f_X(w)$:'
     +'$$f_W(w)=2\\cdot\\frac{1}{2\\sqrt{2\\pi}}e^{-w^{2}/8}=\\frac{1}{\\sqrt{2\\pi}}e^{-w^{2}/8},\\qquad w\\ge0$$'
     +'and $f_W(w)=0$ for $w<0$.<br>'
     +'<b>Solution — (d).</b> Substitute $u=w^{2}/8$. Then $du=\\tfrac w4\\,dw$, so $w\\,dw=4\\,du$. The limits $0$ and $\\infty$ stay $0$ and $\\infty$:'
     +'$$\\begin{aligned}E[W]&=\\int_0^\\infty w\\cdot\\frac{1}{\\sqrt{2\\pi}}e^{-w^{2}/8}\\,dw=\\frac{4}{\\sqrt{2\\pi}}\\int_0^\\infty e^{-u}\\,du\\\\&=\\frac{4}{\\sqrt{2\\pi}}=2\\sqrt{\\frac2\\pi}\\approx1.596\\ \\text{V}\\end{aligned}$$<br>'
     +'<b>Check.</b> $F_W(0)=2\\Phi(0)-1=2(0.5)-1=0$, so there is no jump at $0$. The area of $f_W$ is twice the area of $f_X$ over $[0,\\infty)$, which is $2\\cdot\\tfrac12=1$. Also $E[W^{2}]=E[X^{2}]=4$, so $\\operatorname{Var}[W]=4-\\tfrac8\\pi\\approx1.454$, which is positive as a variance must be.',
  err:'In (a), writing $F_W(w)=\\Phi(w/2)$. That is $P(X\\le w)$, which also counts $X<-w$. The event $\\{\\lvert X\\rvert\\le w\\}$ is the interval $[-w,w]$, so $F_W(w)=2\\Phi(w/2)-1$.',
  figSol:()=>row(
    figG({ g:t=> Math.abs(t), w:3, sets:[{a:-3, b:3, key:'out'}], brk:[0], xr:[-6.5,6.5], yr:[0,6.6], xticks:[-6,-3,3,6], yticks:[3,6],
      xlabel:'x\\ (\\text{V})', ylabel:'g(x)=\\lvert x\\rvert' }),
    figPdf({ f:t=> t<0 ? 0 : Math.exp(-t*t/8)/Math.sqrt(2*Math.PI), key:'out', brk:[0], shade:[{a:0, b:3}],
      f2:t=> Math.exp(-t*t/8)/(2*Math.sqrt(2*Math.PI)), key2:'in',
      xr:[-6.5,6.5], yr:[0,0.62], xticks:[-6,-3,0,3,6], yticks:[], xlabel:'w,\\ x\\ (\\text{V})', ylabel:'',
      legend:[['out','$f_W$, $P(W\\le3)=0.8664$'],['in','$f_X$','dash']], at:'tr' })) },

{ id:'D6-09', module:'M6', type:'cdfm', src:'YG P6.2.3',
  stem:'A tank holds $90$ L of water. It empties in a time $T$, in seconds, that is uniform on $(30,45)$. The average flow out is $Q=90/T$, in L/s.',
  parts:['Find the range of $Q$ and the CDF $F_Q(q)$.',
         'Find the PDF $f_Q(q)$.',
         'Find $P(Q>2.5)$.',
         'Find $E[Q]$, and compare it with $90/E[T]$. You may use $\\int dx/x=\\ln x$.'],
  sol:'<b>Given.</b> $f_T(t)=\\tfrac{1}{15}$ on $(30,45)$, and $Q=90/T$.<br>'
     +'<b>Find.</b> The range, $F_Q$, $f_Q$, $P(Q>2.5)$ and $E[Q]$.<br>'
     +'<b>Method.</b> Use the CDF method. $T$ is positive, and a larger $T$ gives a smaller $Q$. So taking the reciprocal turns the inequality round.<br>'
     +'<b>Solution — (a).</b> $Q$ runs from $\\tfrac{90}{45}=2$ to $\\tfrac{90}{30}=3$ L/s. For $2\\le q\\le3$, multiply $90/T\\le q$ by $T>0$ and divide by $q>0$:'
     +'$$\\frac{90}{T}\\le q\\iff T\\ge\\frac{90}q$$'
     +'$$\\begin{aligned}F_Q(q)&=P\\left(T\\ge\\frac{90}q\\right)=\\int_{90/q}^{45}\\frac{1}{15}\\,dt\\\\&=\\frac{45-90/q}{15}=3-\\frac6q\\end{aligned}$$'
     +'So $F_Q(q)=0$ for $q<2$, $3-\\tfrac6q$ for $2\\le q\\le3$, and $1$ for $q>3$.<br>'
     +'<b>Solution — (b).</b> The derivative of $-\\tfrac6q$ is $\\tfrac6{q^{2}}$:'
     +'$$f_Q(q)=\\frac{6}{q^{2}},\\qquad 2<q<3$$'
     +'and $0$ elsewhere.<br>'
     +'<b>Solution — (c).</b> Through the complement, with $\\tfrac6{2.5}=2.4$:'
     +'$$P(Q>2.5)=1-F_Q(2.5)=1-(3-2.4)=0.4=\\frac25$$<br>'
     +'<b>Solution — (d).</b> From $f_Q$:'
     +'$$\\begin{aligned}E[Q]&=\\int_2^3q\\cdot\\frac{6}{q^{2}}\\,dq=6\\int_2^3\\frac{dq}q\\\\&=6\\big[\\ln q\\big]_2^3=6\\ln1.5\\approx2.433\\ \\text{L/s}\\end{aligned}$$'
     +'$E[T]=37.5$ s, so $90/E[T]=2.4$ L/s. The mean of $90/T$ is not $90$ divided by the mean of $T$.<br>'
     +'<b>Check.</b> No jump: $F_Q(2)=3-3=0$ and $F_Q(3)=3-2=1$. As $E[g(T)]$, against the density of $T$:'
     +'$$E\\left[\\frac{90}T\\right]=\\int_{30}^{45}\\frac{90}t\\cdot\\frac{1}{15}\\,dt=6\\big[\\ln t\\big]_{30}^{45}=6\\ln1.5$$'
     +'This is the value of (d).',
  err:'In (a), writing $P(90/T\\le q)=P(T\\le90/q)$. Taking the reciprocal turns the inequality round: a small flow means a long emptying time.',
  figSol:()=>row(
    figG({ g:t=> 90/t, w:2.5, sets:[{a:36, b:45, key:'out'}], xr:[27,48], yr:[0,3.6], xticks:[30,36,45], yticks:[2,2.5,3],
      xlabel:'t\\ (\\text{s})', ylabel:'q=90/t\\ (\\text{L/s})' }),
    figPdf({ f:q=> q>2 && q<3 ? 6/(q*q) : 0, brk:[2,3], shade:[{a:2.5, b:3}],
      xr:[1.6,3.4], yr:[0,1.8], xticks:[2,2.5,3], yticks:[0,0.5,1,1.5], xlabel:'q\\ (\\text{L/s})', ylabel:'f_Q(q)',
      extra:a=> a.vline(6*Math.log(1.5), { color:C.h, dash:'5 4', width:1.6, opacity:1 }),
      legend:[['out','$P(Q>2.5)=\\tfrac25$'],['h','$E[Q]\\approx2.433$','dash']], at:'tr' })) },

{ id:'D6-10', module:'M6', type:'cdfm', src:'YG P6.2.9',
  stem:'The position error $X$ of a drilled hole, in mm, is uniform on $(-3,2)$. Its square $S=X^{2}$ has the CDF $F_S(s)=\\tfrac{2\\sqrt s}5$ for $0\\le s\\le4$ and $F_S(s)=\\tfrac{\\sqrt s+2}5$ for $4\\le s\\le9$. The cost of repairing the hole is $W=5+2X^{2}$ euros.',
  parts:['Find the range of $W$, and write $F_W(w)$ through $F_S$, piece by piece.',
         'Find $P(W\\le13)$.',
         'Find $P(W>20)$.',
         'Find $E[W]$.'],
  sol:'<b>Given.</b> $X$ uniform on $(-3,2)$, $S=X^{2}$ with the CDF above, and $W=5+2S$.<br>'
     +'<b>Find.</b> The range, $F_W$, $P(W\\le13)$, $P(W>20)$ and $E[W]$.<br>'
     +'<b>Method.</b> $W$ is a shift and a positive scale of $S$. So $\\{W\\le w\\}$ is an event about $S$ with the inequality kept as it is.<br>'
     +'<b>Solution — (a).</b> $S$ runs over $[0,9]$, so $W$ runs over $[5+0,5+18]=[5,23]$. Subtract $5$, then divide by $2>0$:'
     +'$$5+2S\\le w\\iff S\\le\\frac{w-5}2$$'
     +'So $F_W(w)=F_S\\left(\\tfrac{w-5}2\\right)$. The break $s=4$ of $F_S$ moves to $w=5+2\\cdot4=13$:'
     +'$$F_W(w)=\\begin{cases}0, & w<5\\\\[0.5ex]\\dfrac25\\sqrt{\\dfrac{w-5}2}, & 5\\le w\\le13\\\\[1.5ex]\\dfrac15\\left(\\sqrt{\\dfrac{w-5}2}+2\\right), & 13\\le w\\le23\\\\[1.5ex]1, & w>23\\end{cases}$$<br>'
     +'<b>Solution — (b).</b> $w=13$ gives $s=4$:'
     +'$$P(W\\le13)=F_S(4)=\\frac{2\\cdot2}5=\\frac45$$<br>'
     +'<b>Solution — (c).</b> $w=20$ gives $s=\\tfrac{15}{2}=7.5$, and $\\sqrt{7.5}=\\tfrac{\\sqrt{30}}2$:'
     +'$$\\begin{aligned}P(W>20)&=1-F_S(7.5)=1-\\frac{\\sqrt{7.5}+2}5\\\\&=\\frac35-\\frac{\\sqrt{30}}{10}\\approx0.05228\\end{aligned}$$<br>'
     +'<b>Solution — (d).</b> By linearity, $E[W]=5+2E[X^{2}]$. Against the density $\\tfrac15$ of $X$:'
     +'$$E[X^{2}]=\\int_{-3}^{2}\\frac{x^{2}}5\\,dx=\\frac15\\cdot\\frac{8+27}3=\\frac73$$'
     +'$$E[W]=5+2\\cdot\\frac73=\\frac{29}{3}\\approx9.667\\ \\text{euros}$$<br>'
     +'<b>Check.</b> No jump at $w=13$: both pieces give $\\tfrac45$. At $w=23$, $F_S(9)=\\tfrac{3+2}5=1$. A second route to $E[X^{2}]$: $X$ has mean $-\\tfrac12$ and variance $\\tfrac{5^{2}}{12}=\\tfrac{25}{12}$, so $E[X^{2}]=\\tfrac{25}{12}+\\tfrac14=\\tfrac{28}{12}=\\tfrac73$.',
  err:'In (a), writing $F_W(w)=F_S(2w+5)$ or $F_S\\big(\\tfrac w2-5\\big)$. Solve $5+2s\\le w$ for $s$: subtract $5$ first, then divide by $2$.',
  figSol:()=>row(
    figG({ g:t=> 5+2*t*t, w:20, sets:[{a:-Math.sqrt(7.5), b:2, key:'out'}], xr:[-3.15,2.6], yr:[0,25], xticks:[-3,-1,1,2], yticks:[13,20],
      xlabel:'x\\ (\\text{mm})', ylabel:'g(x)=5+2x^{2}' }),
    figF({ F:t=> t<5 ? 0 : t<=13 ? 0.4*Math.sqrt((t-5)/2) : t<=23 ? (Math.sqrt((t-5)/2)+2)/5 : 1, brk:[5,13,23],
      marks:[{x:13, key:'h'}, {x:20, key:'out'}], xr:[2,25.5], xticks:[5,13,20,23], yticks:[0,0.8,1], xlabel:'w\\ (\\text{euros})', ylabel:'F_W(w)',
      axes:{ytickfmt:tickNames([[0,'0'],[0.8,'4/5'],[1,'1']])} },
      [['out','$F_W(20)\\approx0.9477$','dot']], 'tl')) },

{ id:'D6-11', module:'M6', type:'cdfm', src:'YG P6.2.5',
  stem:'A service takes $X$ seconds, where $X$ is exponential with rate $2$ per second. The cost of the service grows with the square of its length: $W=X^{2}$.',
  parts:['Find the range of $W$ and the CDF $F_W(w)$.',
         'Find the PDF $f_W(w)$. Say what happens near $w=0$.',
         'Find $P(W>\\tfrac14)$.',
         'Find $E[W]$.'],
  sol:'<b>Given.</b> $X$ exponential with $\\lambda=2$, so $P(X>x)=e^{-2x}$ for $x\\ge0$. $W=X^{2}$.<br>'
     +'<b>Find.</b> The range, $F_W$, $f_W$, $P(W>\\tfrac14)$ and $E[W]$.<br>'
     +'<b>Method.</b> Use the CDF method. $X$ is never negative, so only the root $+\\sqrt w$ matters.<br>'
     +'<b>Solution — (a).</b> $X\\ge0$, so $W\\ge0$ and the range is $[0,\\infty)$. For $w\\ge0$, the negative root lies outside the support:'
     +'$$\\{X^{2}\\le w\\}=\\{0\\le X\\le\\sqrt w\\}$$'
     +'$$F_W(w)=P(X\\le\\sqrt w)=1-e^{-2\\sqrt w},\\qquad w\\ge0$$'
     +'and $F_W(w)=0$ for $w<0$.<br>'
     +'<b>Solution — (b).</b> By the chain rule, the derivative of $-2\\sqrt w$ is $-\\tfrac{1}{\\sqrt w}$:'
     +'$$f_W(w)=-e^{-2\\sqrt w}\\cdot\\left(-\\frac{1}{\\sqrt w}\\right)=\\frac{e^{-2\\sqrt w}}{\\sqrt w},\\qquad w>0$$'
     +'and $0$ for $w<0$. Near $w=0$ the factor $\\tfrac1{\\sqrt w}$ grows without bound, so the density is not defined at $w=0$.<br>'
     +'<b>Solution — (c).</b> Here $\\sqrt{1/4}=\\tfrac12$:'
     +'$$P\\left(W>\\frac14\\right)=1-F_W\\left(\\frac14\\right)=e^{-2\\cdot\\frac12}=e^{-1}\\approx0.3679$$<br>'
     +'<b>Solution — (d).</b> $E[W]=E[X^{2}]$. An exponential of rate $\\lambda$ has mean $\\tfrac1\\lambda$ and variance $\\tfrac1{\\lambda^{2}}$:'
     +'$$E[X^{2}]=\\operatorname{Var}[X]+E[X]^{2}=\\frac14+\\frac14=\\frac12\\ \\text{s}^{2}$$'
     +'The integral $\\int w\\,f_W(w)\\,dw$ would need integration by parts, so the mean comes from the moments of $X$ alone.<br>'
     +'<b>Check.</b> $F_W(0)=1-1=0$, so there is no jump at $0$, and $F_W\\to1$. For the area, substitute $u=\\sqrt w$, with $du=\\tfrac{dw}{2\\sqrt w}$:'
     +'$$\\int_0^\\infty\\frac{e^{-2\\sqrt w}}{\\sqrt w}\\,dw=\\int_0^\\infty2e^{-2u}\\,du=1$$',
  err:'In (b), differentiating $1-e^{-2\\sqrt w}$ as $2e^{-2\\sqrt w}$. The chain rule brings the factor $\\tfrac{d}{dw}\\sqrt w=\\tfrac{1}{2\\sqrt w}$.',
  figSol:()=>row(
    figPdf({ f:t=> t>0 ? Math.min(3.2, Math.exp(-2*Math.sqrt(t))/Math.sqrt(t)) : 0, brk:[0], shade:[{a:0.25, b:3}],
      xr:[-0.15,2.2], yr:[0,3.6], xticks:[0,0.25,1,2], yticks:[0,1,2,3], xlabel:'w\\ (\\text{s}^{2})', ylabel:'f_W(w)',
      extra:a=> cutArrow(a, 0.012, 3.2, 3.55), legend:[['out','$P(W>\\tfrac14)=e^{-1}$']], at:'tr' }),
    figF({ F:t=> t<0 ? 0 : 1-Math.exp(-2*Math.sqrt(t)), brk:[0], marks:[{x:0.25, key:'out'}],
      xr:[-0.15,2.2], xticks:[0,0.25,1,2], xlabel:'w\\ (\\text{s}^{2})', ylabel:'F_W(w)' })) },

{ id:'D6-12', module:'M6', type:'cdfm', src:'YG P6.2.7',
  stem:'A program draws $U$ uniform on $(0,1)$ and returns $W=-2\\ln U$.',
  parts:['Find the range of $W$.',
         'Find the CDF $F_W(w)$. Show that $W$ is exponential, and give its mean.',
         'Find $P(W>4)$.',
         'A second program returns $-\\ln(1-U)/\\lambda$ for a rate $\\lambda>0$. Show that its output is exponential with rate $\\lambda$.'],
  sol:'<b>Given.</b> $U$ uniform on $(0,1)$, so $P(U\\le u)=u$ for $0\\le u\\le1$. $W=-2\\ln U$.<br>'
     +'<b>Find.</b> The range, $F_W$, the family of $W$ and its mean, $P(W>4)$, and the family of $-\\ln(1-U)/\\lambda$.<br>'
     +'<b>Method.</b> Use the CDF method. Turn $\\{W\\le w\\}$ into an event about $U$. Dividing by $-2$ turns the inequality round, and $e^{t}$ is increasing.<br>'
     +'<b>Solution — (a).</b> For $0<u<1$, $\\ln u$ runs over $(-\\infty,0)$. So $W=-2\\ln U$ runs over $(0,\\infty)$.<br>'
     +'<b>Solution — (b).</b> For $w>0$, solve the inequality step by step:'
     +'$$\\begin{aligned}-2\\ln U\\le w&\\iff\\ln U\\ge-\\frac w2\\\\&\\iff U\\ge e^{-w/2}\\end{aligned}$$'
     +'$$F_W(w)=P\\left(U\\ge e^{-w/2}\\right)=1-e^{-w/2},\\qquad w\\ge0$$'
     +'and $F_W(w)=0$ for $w<0$. This is the CDF of an exponential with rate $\\tfrac12$. So $W$ is exponential with mean $2$, and $f_W(w)=\\tfrac12e^{-w/2}$ for $w\\ge0$.<br>'
     +'<b>Solution — (c).</b> Through the complement:'
     +'$$P(W>4)=1-F_W(4)=e^{-2}\\approx0.1353$$<br>'
     +'<b>Solution — (d).</b> First, $V=1-U$ is uniform on $(0,1)$ as well. For $0\\le v\\le1$, $P(V\\le v)=P(U\\ge1-v)=v$. Then, for $w\\ge0$:'
     +'$$\\begin{aligned}-\\frac{\\ln V}{\\lambda}\\le w&\\iff\\ln V\\ge-\\lambda w\\\\&\\iff V\\ge e^{-\\lambda w}\\end{aligned}$$'
     +'$$P\\left(-\\frac{\\ln V}{\\lambda}\\le w\\right)=1-e^{-\\lambda w}$$'
     +'This is the exponential CDF with rate $\\lambda$. So the program turns a uniform draw into an exponential draw.<br>'
     +'<b>Check.</b> $F_W(0)=0$, so there is no jump at $0$, and $F_W\\to1$. Directly from $U$: $P(W>4)=P(\\ln U<-2)=P(U<e^{-2})=e^{-2}$, as in (c). The mean $2$ comes from the exponential family. The integral $E[-2\\ln U]$ would need integration by parts, so it is not used.',
  err:'In (b), keeping the direction of the inequality: $\\{-2\\ln U\\le w\\}=\\{\\ln U\\le-w/2\\}$. Dividing by $-2$ turns it round, so the event is $\\{U\\ge e^{-w/2}\\}$.',
  figSol:()=>row(
    figG({ g:u=> -2*Math.log(u), w:4, sets:[{a:Math.exp(-2), b:1, key:'out'}], xr:[0.02,1], yr:[0,8.2], xticks:[0.5,1], yticks:[2,4,6,8],
      xlabel:'u', ylabel:'g(u)=-2\\ln u',
      extra:a=> a.note(Math.exp(-2), 0, 'e^{-2}', {tex:true, anchor:'middle', color:C.out, fs:15, dy:24}) },
      [['out','$\\{-2\\ln u\\le4\\}$']], 'tr'),
    figPdf({ f:t=> t<0 ? 0 : 0.5*Math.exp(-t/2), brk:[0], shade:[{a:4, b:12}],
      xr:[-0.6,12], yr:[0,0.6], xticks:[0,2,4,8,12], yticks:[0,0.25,0.5], xlabel:'w', ylabel:'f_W(w)',
      legend:[['in','$f_W(w)=\\tfrac12e^{-w/2}$'],['out','$P(W>4)=e^{-2}$']], at:'tr' })) },


/* ---- 6.4 continuous functions of two continuous random variables ------- */

{ id:'D6-13', module:'M6', type:'maxmin', src:'FIN Q3 (the minimum of two independent uniform times)',
  stem:'Two kitchen timers are started together. Timer A rings after $X$ minutes, uniform on $(0,4)$. Timer B rings after $Y$ minutes, uniform on $(0,3)$. The two are independent. Let $W=\\min(X,Y)$ be the time of the first ring.',
  parts:['Find the CDF $F_W(w)$.',
         'Find the PDF $f_W(w)$.',
         'Find $E[W]$ and $P(W\\le E[W])$.',
         'Find the mean of the later ring, $E[\\max(X,Y)]$.'],
  sol:'<b>Given.</b> $f_{X,Y}=\\tfrac14\\cdot\\tfrac13=\\tfrac{1}{12}$ on the rectangle $0\\le x\\le4$, $0\\le y\\le3$. $W=\\min(X,Y)$.<br>'
     +'<b>Find.</b> $F_W$, $f_W$, $E[W]$, $P(W\\le E[W])$ and $E[\\max(X,Y)]$.<br>'
     +'<b>Method.</b> The minimum is above $w$ only when both times are: $\\{W>w\\}=\\{X>w\\}\\cap\\{Y>w\\}$. That event is the corner of the rectangle above and right of $(w,w)$.<br>'
     +'<b>Solution — (a).</b> $W$ runs over $[0,3]$. For $0\\le w\\le3$, integrate over the corner, with $y$ inside:'
     +'$$\\begin{aligned}P(W>w)&=\\int_{x=w}^{4}\\int_{y=w}^{3}\\frac{1}{12}\\,dy\\,dx=\\frac{(4-w)(3-w)}{12}\\\\&=1-\\frac{7w}{12}+\\frac{w^{2}}{12}\\end{aligned}$$'
     +'$$F_W(w)=1-P(W>w)=\\frac{7w}{12}-\\frac{w^{2}}{12},\\qquad 0\\le w\\le3$$'
     +'and $F_W(w)=0$ for $w<0$, $F_W(w)=1$ for $w>3$.<br>'
     +'<b>Solution — (b).</b> Differentiate:'
     +'$$f_W(w)=\\frac{7}{12}-\\frac w6,\\qquad 0<w<3$$'
     +'and $0$ elsewhere. At $w=3$ it drops from $\\tfrac{1}{12}$ to $0$, so it is not defined there.<br>'
     +'<b>Solution — (c).</b> From $f_W$:'
     +'$$\\begin{aligned}E[W]&=\\int_0^3w\\left(\\frac{7}{12}-\\frac w6\\right)dw=\\left[\\frac{7w^{2}}{24}-\\frac{w^{3}}{18}\\right]_0^3\\\\&=\\frac{63}{24}-\\frac{27}{18}=\\frac{21}{8}-\\frac{12}{8}=\\frac98\\ \\text{min}\\end{aligned}$$'
     +'$$\\begin{aligned}P\\left(W\\le\\frac98\\right)&=\\frac{7}{12}\\cdot\\frac98-\\frac{1}{12}\\cdot\\frac{81}{64}=\\frac{504}{768}-\\frac{81}{768}\\\\&=\\frac{423}{768}=\\frac{141}{256}\\approx0.5508\\end{aligned}$$<br>'
     +'<b>Solution — (d).</b> For every pair, $\\max(x,y)+\\min(x,y)=x+y$. By linearity, with $E[X]=2$ and $E[Y]=\\tfrac32$:'
     +'$$E[\\max(X,Y)]=E[X]+E[Y]-E[W]=2+\\frac32-\\frac98=\\frac{19}{8}\\ \\text{min}$$<br>'
     +'<b>Check.</b> $F_W(3)=\\tfrac{21}{12}-\\tfrac{9}{12}=1$, so there is no jump at $w=3$. The maximum has its own CDF $F_X(w)F_Y(w)$: $\\tfrac{w^{2}}{12}$ on $[0,3]$, then $\\tfrac w4$ on $[3,4]$. Its mean is'
     +'$$\\int_0^3w\\cdot\\frac w6\\,dw+\\int_3^4w\\cdot\\frac14\\,dw=\\frac{27}{18}+\\frac{16-9}{8}=\\frac32+\\frac78=\\frac{19}{8}$$'
     +'This is the value of (d).',
  err:'In (a), writing $F_W(w)=F_X(w)F_Y(w)=\\tfrac{w^{2}}{12}$. That product is the CDF of the maximum. The minimum is at most $w$ when either time is, so use $1-P(X>w)P(Y>w)$.',
  figSol:()=>{ const m = 9/8; return row(
    figR({ xr:[-0.4,4.6], yr:[-0.4,3.6], xticks:[1,2,3,4], yticks:[1,2,3], xlabel:'x\\ (\\text{min})', ylabel:'y\\ (\\text{min})',
      parts:[{x:[0,4], lo:0, hi:3}, {x:[0,m], lo:0, hi:3, key:'out', outline:false}, {x:[m,4], lo:0, hi:m, key:'out', outline:false},
             {x:[m,4], lo:m, hi:3, key:'h'}],
      dots:[{x:m, y:m, key:'h', r:6}],
      notes:[[2.6,2.1,'\\{W>w\\}',null,'middle',17], [m+0.12,m-0.32,'(w,\\,w)','h','start',15]] },
      [['out','$\\{W\\le w\\}$, $w=\\tfrac98$']], 'tr'),
    figPdf({ f:t=> t>=0 && t<3 ? 7/12 - t/6 : 0, brk:[0,3], shade:[{a:0, b:m}],
      xr:[-0.4,3.6], yr:[0,0.75], xticks:[0,1,2,3], yticks:[0,0.25,0.5], xlabel:'w\\ (\\text{min})', ylabel:'f_W(w)',
      extra:a=> a.vline(m, { color:C.h, dash:'5 4', width:1.6, opacity:1 }),
      legend:[['out','$P(W\\le\\tfrac98)\\approx0.5508$'],['h','$E[W]=\\tfrac98$','dash']], at:'tr' })); } },

{ id:'D6-14', module:'M6', type:'cdf2', src:'FIN Q3 (the product of a pair on a triangle)',
  stem:'A pair $(X,Y)$ has the joint PDF $f_{X,Y}(x,y)=\\tfrac12$ on the triangle $0\\le y\\le x\\le2$, and $0$ elsewhere. Let $Z=XY$. You may use $\\int dx/x=\\ln x$.',
  parts:['Find the range of $Z$ and the CDF $F_Z(z)$.',
         'Find $P(Z\\ge2)$.',
         'Find the PDF $f_Z(z)$. Say what happens near $z=0$.',
         'Find $E[Z]$.'],
  sol:'<b>Given.</b> $f_{X,Y}=\\tfrac12$ on $0\\le y\\le x\\le2$, and $Z=XY$.<br>'
     +'<b>Find.</b> The range, $F_Z$, $P(Z\\ge2)$, $f_Z$ and $E[Z]$.<br>'
     +'<b>Method.</b> The region $\\{xy\\le z\\}$ has a curved edge that crosses the edge $y=x$. Its complement $\\{xy>z\\}$ inside the triangle is simpler. For a fixed $x$, $y$ runs from the curve $y=z/x$ up to $y=x$. This needs $z/x<x$, that is $x>\\sqrt z$.<br>'
     +'<b>Solution — (a).</b> $XY$ is largest at the corner $(2,2)$, so $Z$ runs over $[0,4]$. For $0<z\\le4$:'
     +'$$\\begin{aligned}P(Z>z)&=\\int_{x=\\sqrt z}^{2}\\int_{y=z/x}^{x}\\frac12\\,dy\\,dx=\\frac12\\int_{\\sqrt z}^{2}\\left(x-\\frac zx\\right)dx\\\\&=\\frac12\\Big[\\frac{x^{2}}2-z\\ln x\\Big]_{\\sqrt z}^{2}\\\\&=\\frac12\\left(2-z\\ln2-\\frac z2+\\frac z2\\ln z\\right)\\end{aligned}$$'
     +'The last step uses $\\ln\\sqrt z=\\tfrac12\\ln z$. Collect the logarithms, with $\\ln z-2\\ln2=\\ln\\tfrac z4$:'
     +'$$P(Z>z)=1-\\frac z4+\\frac z4\\ln\\frac z4$$'
     +'$$F_Z(z)=\\frac z4\\left(1-\\ln\\frac z4\\right),\\qquad 0<z\\le4$$'
     +'and $F_Z(z)=0$ for $z\\le0$, $F_Z(z)=1$ for $z>4$.<br>'
     +'<b>Solution — (b).</b> At $z=2$, $\\ln\\tfrac24=-\\ln2$:'
     +'$$\\begin{aligned}P(Z\\ge2)&=1-F_Z(2)=1-\\frac12(1+\\ln2)\\\\&=\\frac{1-\\ln2}{2}\\approx0.1534\\end{aligned}$$<br>'
     +'<b>Solution — (c).</b> Use the product rule. The derivative of $\\ln\\tfrac z4$ is $\\tfrac1z$:'
     +'$$\\begin{aligned}f_Z(z)&=\\frac14\\left(1-\\ln\\frac z4\\right)+\\frac z4\\left(-\\frac1z\\right)\\\\&=-\\frac14\\ln\\frac z4=\\frac14\\ln\\frac4z,\\qquad 0<z<4\\end{aligned}$$'
     +'and $0$ elsewhere. Near $z=0$, $\\ln\\tfrac4z$ grows without bound, so the density is not defined at $z=0$.<br>'
     +'<b>Solution — (d).</b> $E[Z]=E[XY]$, a double integral against the joint PDF with $y$ inside:'
     +'$$E[XY]=\\int_{x=0}^{2}\\int_{y=0}^{x}\\frac{xy}2\\,dy\\,dx=\\int_0^2\\frac{x^{3}}4\\,dx=\\frac{16}{16}=1$$'
     +'The integral $\\int z\\,f_Z(z)\\,dz$ would need integration by parts, so $E[XY]$ is used instead.<br>'
     +'<b>Check.</b> $F_Z(4)=1\\cdot(1-\\ln1)=1$. As $z\\to0$, $z\\ln z\\to0$, so $F_Z\\to0$ and there is no jump at $0$. The triangle has area $2$, so $\\tfrac12$ is a valid density.',
  err:'In (a), integrating $\\{xy\\le z\\}$ with $y$ from $0$ to $z/x$ for every $x$. For $x<\\sqrt z$ that limit lies above the edge $y=x$, outside the support.',
  figSol:()=>{ const r2 = Math.SQRT2, hyp = []; for(let i=0;i<=60;i++){ const t = 1 + 1.25*i/60; hyp.push([t, 2/t]); } return row(
    figR({ xr:[-0.3,2.6], yr:[-0.3,2.5], xticks:[1,2], yticks:[1],
      parts:[{x:[0,2], lo:0, hi:t=>t}, {x:[0,2], lo:0, hi:t=>Math.min(t, 2/t), brk:[r2], key:'out'}, {x:[r2,2], lo:t=>2/t, hi:t=>t, key:'h'}],
      lines:[{pts:hyp, key:'h', dash:'6 5'}],
      arrows:[{from:[1.8, 2/1.8], to:[1.8, 1.78]}],
      notes:[[2.3,0.9,'xy=2','h','start',15], [1.2,0.35,'\\{xy\\le2\\}',null,'middle',16]] },
      [['h','$P(Z>2)\\approx0.1534$']], 'tl'),
    figPdf({ f:t=> t>0 && t<4 ? Math.min(0.75, Math.log(4/t)/4) : 0, brk:[0,4], shade:[{a:2, b:4}],
      xr:[-0.3,4.5], yr:[0,0.85], xticks:[0,1,2,3,4], yticks:[0,0.25,0.5], xlabel:'z', ylabel:'f_Z(z)',
      extra:a=> cutArrow(a, 0.03, 0.75, 0.83), legend:[['in','$f_Z(z)=\\tfrac14\\ln\\tfrac4z$'],['out','$P(Z\\ge2)$']], at:'tr' })); } },

{ id:'D6-15', module:'M6', type:'maxmin', src:'YG P6.4.12',
  stem:'A server has two power supplies working in parallel. It runs until both have failed. The lifetimes $X$ and $Y$, in hours, are independent exponentials with means $3$ h and $6$ h. Let $W=\\max(X,Y)$ be the time the server stops.',
  parts:['Find the CDF $F_W(w)$.',
         'Find $P(W>6)$.',
         'Find the PDF $f_W(w)$ and $E[W]$.',
         'Find $P(W\\le7)$.'],
  sol:'<b>Given.</b> $f_X(x)=\\tfrac13e^{-x/3}$ and $f_Y(y)=\\tfrac16e^{-y/6}$ for $x,y\\ge0$, independent. $W=\\max(X,Y)$.<br>'
     +'<b>Find.</b> $F_W$, $P(W>6)$, $f_W$, $E[W]$ and $P(W\\le7)$.<br>'
     +'<b>Method.</b> The maximum is at most $w$ only when both are: $\\{W\\le w\\}=\\{X\\le w\\}\\cap\\{Y\\le w\\}$. That is the square $[0,w]^{2}$ of the quadrant.<br>'
     +'<b>Solution — (a).</b> For $w\\ge0$, the joint PDF is a product, so the double integral splits:'
     +'$$\\begin{aligned}F_W(w)&=\\int_{x=0}^{w}\\int_{y=0}^{w}\\frac13e^{-x/3}\\,\\frac16e^{-y/6}\\,dy\\,dx\\\\&=\\left(1-e^{-w/3}\\right)\\left(1-e^{-w/6}\\right)\\end{aligned}$$'
     +'and $F_W(w)=0$ for $w<0$.<br>'
     +'<b>Solution — (b).</b> Through the complement, with $1-e^{-2}\\approx0.8647$ and $1-e^{-1}\\approx0.6321$:'
     +'$$P(W>6)=1-\\left(1-e^{-2}\\right)\\left(1-e^{-1}\\right)\\approx1-0.5466=0.4534$$<br>'
     +'<b>Solution — (c).</b> Multiply out the CDF, using $e^{-w/3}e^{-w/6}=e^{-w/2}$:'
     +'$$F_W(w)=1-e^{-w/3}-e^{-w/6}+e^{-w/2}$$'
     +'$$f_W(w)=\\frac13e^{-w/3}+\\frac16e^{-w/6}-\\frac12e^{-w/2},\\qquad w\\ge0$$'
     +'Each term is $\\lambda e^{-\\lambda w}$ for some rate $\\lambda$, and $\\int_0^\\infty w\\,\\lambda e^{-\\lambda w}\\,dw=\\tfrac1\\lambda$ is the exponential mean:'
     +'$$E[W]=3+6-2=7\\ \\text{h}$$<br>'
     +'<b>Solution — (d).</b> With $1-e^{-7/3}\\approx0.9030$ and $1-e^{-7/6}\\approx0.6886$:'
     +'$$P(W\\le7)=\\left(1-e^{-7/3}\\right)\\left(1-e^{-7/6}\\right)\\approx0.6218$$<br>'
     +'<b>Check.</b> $F_W(0)=0$, so there is no jump. The area is $1+1-1=1$. A second route to the mean: $\\min(X,Y)$ is exponential with rate $\\tfrac13+\\tfrac16=\\tfrac12$, so its mean is $2$ h. Since $\\max+\\min=X+Y$, $E[W]=3+6-2=7$ h.',
  err:'In (c), taking $E[W]$ as the larger of the two means, $6$ h. The maximum is at least each lifetime, so $E[W]\\ge6$, and here $E[W]=7$ h.',
  figSol:()=>{ const fW = t=> t<0 ? 0 : Math.exp(-t/3)/3 + Math.exp(-t/6)/6 - Math.exp(-t/2)/2; return row(
    figPdf({ f:fW, brk:[0], shade:[{a:6, b:30}], xr:[-1,28], yr:[0,0.125], xticks:[0,6,7,14,21,28], yticks:[0,0.05,0.1], xlabel:'w\\ (\\text{h})', ylabel:'f_W(w)',
      extra:a=> a.vline(7, { color:C.h, dash:'5 4', width:1.6, opacity:1 }),
      legend:[['out','$P(W>6)\\approx0.4534$'],['h','$E[W]=7$','dash']], at:'tr' }),
    figF({ F:t=> t<0 ? 0 : (1-Math.exp(-t/3))*(1-Math.exp(-t/6)), brk:[0], marks:[{x:6, key:'h'}, {x:7, key:'out'}],
      xr:[-1,28], xticks:[0,6,7,14,21,28], xlabel:'w\\ (\\text{h})', ylabel:'F_W(w)' })); } },

{ id:'D6-16', module:'M6', type:'maxmin', src:'YG P6.4.1, P6.4.4',
  stem:'A pair $(X,Y)$ has the joint PDF $f_{X,Y}(x,y)=c\\,(x^{2}+y^{2})$ for $0\\le x\\le1$, $0\\le y\\le1$, and $0$ elsewhere.',
  parts:['Find $c$.',
         'Find the CDF and the PDF of $\\max(X,Y)$, and $P(\\max(X,Y)>0.9)$.',
         'Find the CDF of $\\min(X,Y)$, and $P(\\min(X,Y)\\le\\tfrac12)$.',
         'Find $E[\\max(X,Y)]$ and $E[\\min(X,Y)]$. Check that they add to $E[X]+E[Y]$.'],
  sol:'<b>Given.</b> $f_{X,Y}=c(x^{2}+y^{2})$ on the unit square.<br>'
     +'<b>Find.</b> $c$, $F_{\\max}$, $f_{\\max}$, $P(\\max>0.9)$, $F_{\\min}$, $P(\\min\\le\\tfrac12)$, and the two means.<br>'
     +'<b>Method.</b> $\\{\\max\\le w\\}$ is the square $[0,w]^{2}$, and $\\{\\min>w\\}$ is the square $[w,1]^{2}$. $X$ and $Y$ are dependent, so integrate the joint PDF over each square.<br>'
     +'<b>Solution — (a).</b> The volume must be $1$:'
     +'$$\\int_{x=0}^{1}\\int_{y=0}^{1}(x^{2}+y^{2})\\,dy\\,dx=\\int_0^1\\left(x^{2}+\\frac13\\right)dx=\\frac13+\\frac13=\\frac23$$'
     +'So $c=\\tfrac32$.<br>'
     +'<b>Solution — (b).</b> For $0\\le w\\le1$, with $y$ inside:'
     +'$$\\begin{aligned}F_{\\max}(w)&=\\int_{x=0}^{w}\\int_{y=0}^{w}\\frac32(x^{2}+y^{2})\\,dy\\,dx=\\frac32\\int_0^w\\left(x^{2}w+\\frac{w^{3}}3\\right)dx\\\\&=\\frac32\\left(\\frac{w^{4}}3+\\frac{w^{4}}3\\right)=w^{4}\\end{aligned}$$'
     +'So $F_{\\max}(w)=w^{4}$ on $[0,1]$, $0$ below and $1$ above. Then $f_{\\max}(w)=4w^{3}$ on $(0,1)$, and'
     +'$$P(\\max(X,Y)>0.9)=1-0.9^{4}=1-0.6561=0.3439$$<br>'
     +'<b>Solution — (c).</b> For $0\\le w\\le1$, integrate over the upper square:'
     +'$$\\begin{aligned}P(\\min>w)&=\\int_{x=w}^{1}\\int_{y=w}^{1}\\frac32(x^{2}+y^{2})\\,dy\\,dx\\\\&=\\frac32\\int_w^1\\left(x^{2}(1-w)+\\frac{1-w^{3}}3\\right)dx\\\\&=\\frac32\\cdot2\\cdot\\frac{(1-w)(1-w^{3})}{3}=(1-w)(1-w^{3})\\end{aligned}$$'
     +'$$F_{\\min}(w)=1-(1-w)(1-w^{3})=w+w^{3}-w^{4},\\qquad 0\\le w\\le1$$'
     +'$$P\\left(\\min(X,Y)\\le\\frac12\\right)=\\frac12+\\frac18-\\frac{1}{16}=\\frac{9}{16}$$<br>'
     +'<b>Solution — (d).</b> The PDF of the minimum is $f_{\\min}(w)=1+3w^{2}-4w^{3}$ on $(0,1)$:'
     +'$$E[\\max]=\\int_0^1w\\cdot4w^{3}\\,dw=\\frac45$$'
     +'$$E[\\min]=\\int_0^1\\left(w+3w^{3}-4w^{4}\\right)dw=\\frac12+\\frac34-\\frac45=\\frac{9}{20}$$'
     +'Their sum is $\\tfrac{16}{20}+\\tfrac{9}{20}=\\tfrac54$. By symmetry $E[Y]=E[X]$, and'
     +'$$E[X]=\\int_{x=0}^{1}\\int_{y=0}^{1}\\frac32x(x^{2}+y^{2})\\,dy\\,dx=\\frac32\\left(\\frac14+\\frac16\\right)=\\frac58$$'
     +'So $E[X]+E[Y]=\\tfrac54$, as $\\max+\\min=X+Y$ requires.<br>'
     +'<b>Check.</b> $F_{\\max}(1)=1$ and $F_{\\min}(1)=1+1-1=1$. Both are $0$ at $w=0$, so neither has a jump. The area of $f_{\\min}$ is $1+1-1=1$.',
  err:'In (b), writing $F_{\\max}(w)=F_X(w)F_Y(w)$. $X$ and $Y$ are dependent here, since $x^{2}+y^{2}$ is not a product of a function of $x$ and a function of $y$. Integrate the joint PDF over $[0,w]^{2}$.',
  figSol:()=>row(
    figR({ xr:[-0.15,1.95], yr:[-0.15,1.2], xticks:[0.5,0.9,1], yticks:[0.5,0.9,1],
      parts:[{x:[0,1], lo:0, hi:1}, {x:[0,0.9], lo:0.9, hi:1, key:'out', outline:false}, {x:[0.9,1], lo:0, hi:1, key:'out', outline:false},
             {x:[0,0.5], lo:0, hi:1, key:'h', outline:false}, {x:[0.5,1], lo:0, hi:0.5, key:'h', outline:false}],
      notes:[[0.72,0.7,'f=\\tfrac32(x^{2}+y^{2})',null,'middle',15]] },
      [['out','$\\{\\max>0.9\\}$'],['h','$\\{\\min\\le\\tfrac12\\}$']], 'tr'),
    figF({ F:t=> t<0 ? 0 : t>1 ? 1 : Math.pow(t,4), brk:[0,1], marks:[{x:0.9, key:'out'}],
      extra:a=>{ const ps = []; for(let i=0;i<=200;i++){ const t = -0.2 + 1.4*i/200, v = t<0 ? 0 : t>1 ? 1 : t+t*t*t-t*t*t*t; ps.push([t, v]); }
        a.poly(ps, { color:C.mid, dash:'8 5' }); },
      xr:[-0.2,1.2], xticks:[0,0.5,0.9,1], xlabel:'w', ylabel:'F(w)' },
      [['in','$F_{\\max}(w)=w^{4}$'],['mid','$F_{\\min}(w)$','dash']], 'tl')) },

{ id:'D6-17', module:'M6', type:'maxmin', src:'YG P6.4.3',
  stem:'A point $(X,Y)$ is uniform on the triangle $x\\ge0$, $y\\ge0$, $x+y\\le2$, so $f_{X,Y}=\\tfrac12$ there and $0$ elsewhere.',
  parts:['Find the CDF of $\\min(X,Y)$.',
         'Find the CDF of $\\max(X,Y)$, piece by piece.',
         'Find $P(\\max(X,Y)\\le1.5)$ and $P(\\min(X,Y)>0.25)$.',
         'Find $E[\\min(X,Y)]$ and $E[\\max(X,Y)]$.'],
  sol:'<b>Given.</b> $f_{X,Y}=\\tfrac12$ on the triangle with corners $(0,0)$, $(2,0)$, $(0,2)$.<br>'
     +'<b>Find.</b> $F_{\\min}$, $F_{\\max}$, two probabilities and the two means.<br>'
     +'<b>Method.</b> $\\{\\min>w\\}$ is the part of the triangle above and right of $(w,w)$. $\\{\\max\\le w\\}$ is the part below and left of it. The corner $(w,w)$ leaves the triangle at $w=1$, where $2w=2$.<br>'
     +'<b>Solution — (a).</b> The smaller coordinate is at most $1$, so it runs over $[0,1]$. For $0\\le w\\le1$, $x$ runs from $w$ to $2-w$, and $y$ from $w$ to $2-x$:'
     +'$$\\begin{aligned}P(\\min>w)&=\\int_{x=w}^{2-w}\\int_{y=w}^{2-x}\\frac12\\,dy\\,dx=\\frac12\\int_w^{2-w}(2-w-x)\\,dx\\\\&=\\frac12\\cdot\\frac{(2-2w)^{2}}2=(1-w)^{2}\\end{aligned}$$'
     +'$$F_{\\min}(w)=1-(1-w)^{2},\\qquad 0\\le w\\le1$$<br>'
     +'<b>Solution — (b).</b> Case $0\\le w\\le1$: the square $[0,w]^{2}$ lies inside the triangle:'
     +'$$F_{\\max}(w)=\\int_{x=0}^{w}\\int_{y=0}^{w}\\frac12\\,dy\\,dx=\\frac{w^{2}}2$$'
     +'Case $1\\le w\\le2$: the edge $x+y=2$ cuts the square. For $x\\le2-w$, $y$ runs up to $w$. For $2-w\\le x\\le w$, $y$ runs up to $2-x$:'
     +'$$\\begin{aligned}F_{\\max}(w)&=\\frac12\\int_{x=0}^{2-w}w\\,dx+\\frac12\\int_{x=2-w}^{w}(2-x)\\,dx\\\\&=\\frac12\\big(w(2-w)+2w-2\\big)\\\\&=1-\\frac{(2-w)^{2}}2\\end{aligned}$$'
     +'So $F_{\\max}(w)=0$ for $w<0$, then the two pieces, and $1$ for $w>2$.<br>'
     +'<b>Solution — (c).</b> From the two CDFs:'
     +'$$P(\\max(X,Y)\\le1.5)=1-\\frac{0.5^{2}}2=1-\\frac18=\\frac78$$'
     +'$$P(\\min(X,Y)>0.25)=(1-0.25)^{2}=\\frac{9}{16}$$<br>'
     +'<b>Solution — (d).</b> The densities are $f_{\\min}(w)=2(1-w)$ on $(0,1)$, and $f_{\\max}(w)=w$ on $(0,1)$, $2-w$ on $(1,2)$:'
     +'$$E[\\min]=\\int_0^12w(1-w)\\,dw=1-\\frac23=\\frac13$$'
     +'$$E[\\max]=\\int_0^1w^{2}\\,dw+\\int_1^2w(2-w)\\,dw=\\frac13+\\left(4-\\frac83\\right)-\\left(1-\\frac13\\right)=1$$<br>'
     +'<b>Check.</b> No jump at $w=1$: both pieces of $F_{\\max}$ give $\\tfrac12$. The marginal is $f_X(x)=\\tfrac{2-x}2$ on $[0,2]$, so $E[X]=\\int_0^2\\tfrac{x(2-x)}2dx=\\tfrac23$. Then $E[X]+E[Y]=\\tfrac43=\\tfrac13+1$. By area, $\\{\\min>0.25\\}$ is a triangle with legs $1.5$, so its probability is $\\tfrac12\\cdot\\tfrac{1.5^{2}}2=\\tfrac{9}{16}$.',
  err:'In (b), using $\\tfrac{w^{2}}2$ for every $w$. For $w>1$ the corner $(w,w)$ leaves the triangle, and $\\tfrac{w^{2}}2$ reaches $2$ at $w=2$.',
  figSol:()=>row(
    figR({ xr:[-0.3,2.5], yr:[-0.3,2.4], xticks:[1,1.5,2], yticks:[1,1.5,2],
      parts:[{x:[0,2], lo:0, hi:t=>2-t}, {x:[0,1.5], lo:0, hi:t=>Math.min(1.5, 2-t), brk:[0.5], key:'out'}],
      lines:[{pts:[[1.5,0],[1.5,1.5]], key:'h', dash:'6 5'}, {pts:[[0,1.5],[1.5,1.5]], key:'h', dash:'6 5'}],
      dots:[{x:1.5, y:1.5, key:'h', r:6}],
      notes:[[1.62,1.62,'(1.5,\\,1.5)','h','start',15]] },
      [['out','$\\{\\max\\le1.5\\}$: $\\tfrac78$']], 'tr'),
    figF({ F:t=> t<0 ? 0 : t<=1 ? t*t/2 : t<=2 ? 1-(2-t)*(2-t)/2 : 1, brk:[0,1,2], marks:[{x:1.5, key:'out'}],
      extra:a=>{ const ps = []; for(let i=0;i<=200;i++){ const t = -0.3 + 2.6*i/200, v = t<0 ? 0 : t>1 ? 1 : 1-(1-t)*(1-t); ps.push([t, v]); }
        a.poly(ps, { color:C.mid, dash:'8 5' });
        a.note(0.75, 0.62, 'F_{\\min}', {tex:true, anchor:'start', color:C.mid, fs:16});
        a.note(0.95, 0.2, 'F_{\\max}', {tex:true, anchor:'start', color:C.in, fs:16}); },
      xr:[-0.3,2.3], xticks:[0,1,1.5,2], xlabel:'w', ylabel:'F(w)' })) },

{ id:'D6-18', module:'M6', type:'cdf2', src:'YG P6.4.5',
  stem:'A pair $(X,Y)$ has the joint PDF $f_{X,Y}(x,y)=3y$ on the triangle $0\\le x\\le y\\le1$, and $0$ elsewhere. Let $D=Y-X$.',
  parts:['Find the range of $D$ and the CDF $F_D(d)$.',
         'Find the PDF $f_D(d)$.',
         'Find $P(D>\\tfrac12)$.',
         'Find $E[D]$ from $f_D$, and again by linearity.'],
  sol:'<b>Given.</b> $f_{X,Y}=3y$ on $0\\le x\\le y\\le1$, and $D=Y-X$.<br>'
     +'<b>Find.</b> The range, $F_D$, $f_D$, $P(D>\\tfrac12)$ and $E[D]$ by two routes.<br>'
     +'<b>Method.</b> The event $\\{D>d\\}$ is $\\{x<y-d\\}$, the part of the triangle above the line $y=x+d$. Take $y$ outside: for a fixed $y\\ge d$, $x$ runs from $0$ to $y-d$.<br>'
     +'<b>Solution — (a).</b> On the support $y\\ge x$, so $D\\ge0$. Also $D\\le Y\\le1$, so $D$ runs over $[0,1]$. For $0\\le d\\le1$:'
     +'$$\\begin{aligned}P(D>d)&=\\int_{y=d}^{1}\\int_{x=0}^{y-d}3y\\,dx\\,dy=\\int_d^1\\left(3y^{2}-3dy\\right)dy\\\\&=\\Big[y^{3}-\\frac{3d}2y^{2}\\Big]_d^1=1-\\frac{3d}2-d^{3}+\\frac{3d^{3}}2\\\\&=1-\\frac{3d}2+\\frac{d^{3}}2\\end{aligned}$$'
     +'$$F_D(d)=\\frac{3d}2-\\frac{d^{3}}2,\\qquad 0\\le d\\le1$$'
     +'and $F_D(d)=0$ for $d<0$, $1$ for $d>1$.<br>'
     +'<b>Solution — (b).</b> Differentiate:'
     +'$$f_D(d)=\\frac32-\\frac{3d^{2}}2=\\frac32\\left(1-d^{2}\\right),\\qquad 0<d<1$$<br>'
     +'<b>Solution — (c).</b> From (a), with $d=\\tfrac12$:'
     +'$$P\\left(D>\\frac12\\right)=1-\\frac34+\\frac{1}{16}=\\frac{5}{16}$$<br>'
     +'<b>Solution — (d).</b> From $f_D$:'
     +'$$E[D]=\\int_0^1s\\cdot\\frac32\\left(1-s^{2}\\right)ds=\\frac32\\left(\\frac12-\\frac14\\right)=\\frac38$$'
     +'By linearity, $E[D]=E[Y]-E[X]$. Both are double integrals with $x$ inside:'
     +'$$E[Y]=\\int_{y=0}^{1}\\int_{x=0}^{y}3y^{2}\\,dx\\,dy=\\int_0^13y^{3}\\,dy=\\frac34$$'
     +'$$E[X]=\\int_{y=0}^{1}\\int_{x=0}^{y}3xy\\,dx\\,dy=\\int_0^1\\frac{3y^{3}}2\\,dy=\\frac38$$'
     +'So $E[D]=\\tfrac34-\\tfrac38=\\tfrac38$, the same value.<br>'
     +'<b>Check.</b> $F_D(0)=0$ and $F_D(1)=\\tfrac32-\\tfrac12=1$, so there is no jump. The area is $\\tfrac32\\left(1-\\tfrac13\\right)=1$.',
  err:'In (a), letting $x$ run from $0$ to $y-d$ for every $y$ in $[0,1]$. For $y<d$ that upper limit is negative, so the outer integral starts at $y=d$.',
  figSol:()=>row(
    figR({ xr:[-0.15,1.9], yr:[-0.15,1.25], xticks:[0.5,1], yticks:[0.5,1],
      parts:[{x:[0,1], lo:t=>t, hi:1}, {x:[0,0.5], lo:t=>t+0.5, hi:1, key:'out'}],
      lines:[{pts:[[0,0.5],[0.6,1.1]], key:'h', dash:'6 5'}],
      arrows:[{from:[0,0.8], to:[0.3,0.8]}],
      notes:[[0.62,1.12,'y=x+\\tfrac12','h','start',15], [0.68,0.84,'f=3y',null,'middle',15]] },
      [['out','$\\{D>\\tfrac12\\}$: $\\tfrac{5}{16}$']], 'tr'),
    figPdf({ f:t=> t>=0 && t<=1 ? 1.5*(1-t*t) : 0, brk:[0,1], shade:[{a:0.5, b:1}],
      xr:[-0.2,1.3], yr:[0,1.8], xticks:[0,0.5,1], yticks:[0,0.5,1,1.5], xlabel:'d', ylabel:'f_D(d)',
      extra:a=> a.vline(3/8, { color:C.h, dash:'5 4', width:1.6, opacity:1 }),
      legend:[['out','$P(D>\\tfrac12)=\\tfrac{5}{16}$'],['h','$E[D]=\\tfrac38$','dash']], at:'tr' })) },

{ id:'D6-19', module:'M6', type:'cdf2', src:'YG P6.4.7',
  stem:'$X$ is uniform on $(0,1)$ and $Y$ is uniform on $(0,3)$, and the two are independent. Let $W=Y/X$.',
  parts:['Find the range of $W$, and draw the region $\\{W\\le w\\}$.',
         'Find $F_W(w)$ for $0\\le w\\le3$.',
         'Find $F_W(w)$ for $w\\ge3$, and the PDF $f_W(w)$.',
         'Find $P(W\\le2)$ and $P(W>6)$.'],
  sol:'<b>Given.</b> $f_{X,Y}=1\\cdot\\tfrac13=\\tfrac13$ on the rectangle $0\\le x\\le1$, $0\\le y\\le3$. $W=Y/X$.<br>'
     +'<b>Find.</b> The range, the region, $F_W$ in two cases, $f_W$, $P(W\\le2)$ and $P(W>6)$.<br>'
     +'<b>Method.</b> $X>0$, so $\\{Y/X\\le w\\}=\\{Y\\le wX\\}$: the part of the rectangle below the line $y=wx$. The line leaves through the top edge $y=3$ at $x=3/w$. That point is inside the rectangle when $w>3$.<br>'
     +'<b>Solution — (a).</b> $Y/X$ can be any value in $[0,\\infty)$: near $0$ when $Y$ is small, and large when $X$ is small. The region is a triangle under the line $y=wx$ for $w\\le3$. For $w>3$ it is a triangle plus a rectangle, as in the figure.<br>'
     +'<b>Solution — (b).</b> For $0\\le w\\le3$, $y$ runs from $0$ to $wx$ for every $x$:'
     +'$$F_W(w)=\\int_{x=0}^{1}\\int_{y=0}^{wx}\\frac13\\,dy\\,dx=\\int_0^1\\frac{wx}3\\,dx=\\frac w6$$<br>'
     +'<b>Solution — (c).</b> For $w\\ge3$, split the outer integral at $x=3/w$:'
     +'$$\\begin{aligned}F_W(w)&=\\int_{x=0}^{3/w}\\int_{y=0}^{wx}\\frac13\\,dy\\,dx+\\int_{x=3/w}^{1}\\int_{y=0}^{3}\\frac13\\,dy\\,dx\\\\&=\\frac w3\\cdot\\frac12\\cdot\\frac{9}{w^{2}}+\\left(1-\\frac3w\\right)\\\\&=\\frac{3}{2w}+1-\\frac3w=1-\\frac{3}{2w}\\end{aligned}$$'
     +'Differentiate each piece:'
     +'$$f_W(w)=\\begin{cases}\\dfrac16, & 0<w<3\\\\[1ex]\\dfrac{3}{2w^{2}}, & w>3\\end{cases}$$'
     +'and $0$ for $w<0$.<br>'
     +'<b>Solution — (d).</b> From the two pieces:'
     +'$$P(W\\le2)=\\frac26=\\frac13,\\qquad P(W>6)=1-\\left(1-\\frac{3}{12}\\right)=\\frac14$$<br>'
     +'<b>Check.</b> No jump at $w=3$: $\\tfrac36=\\tfrac12$ and $1-\\tfrac36=\\tfrac12$. $F_W\\to1$ as $w\\to\\infty$. The area is $\\tfrac36+\\left[-\\tfrac{3}{2w}\\right]_3^\\infty=\\tfrac12+\\tfrac12=1$. By area, $\\{Y\\le2X\\}$ is a triangle of area $1$, so $P(W\\le2)=\\tfrac13$. $W$ has no mean: $\\int w\\cdot\\tfrac{3}{2w^{2}}\\,dw$ grows like $\\ln w$ without bound.',
  err:'In (c), keeping $F_W(w)=\\tfrac w6$ for $w>3$. It passes $1$ at $w=6$. Once the line $y=wx$ leaves through the top edge, the region is a triangle plus a rectangle.',
  figSol:()=>row(
    figR({ xr:[-0.15,1.9], yr:[-0.3,3.5], xticks:[0.5,1], yticks:[1,2,3],
      parts:[{x:[0,1], lo:0, hi:3}, {x:[0,1], lo:0, hi:t=>Math.min(3, 6*t), brk:[0.5], key:'out'}],
      lines:[{pts:[[0,0],[0.55,3.3]], key:'h', width:2.4}],
      notes:[[0.6,3.3,'y=6x','h','start',15], [0.78,1.3,'\\{Y\\le6X\\}',null,'middle',16]] },
      [['out','$\\{W\\le6\\}$']], 'tr'),
    figF({ F:t=> t<0 ? 0 : t<=3 ? t/6 : 1-1.5/t, brk:[0,3], marks:[{x:2, key:'h'}, {x:6, key:'out'}],
      xr:[-0.8,16], xticks:[0,2,3,6,12], yticks:[0,1/3,0.75,1], xlabel:'w', ylabel:'F_W(w)',
      axes:{ytickfmt:tickNames([[0,'0'],[1/3,'1/3'],[0.75,'3/4'],[1,'1']])} })) },

{ id:'D6-20', module:'M6', type:'maxmin', src:'YG P6.4.12',
  stem:'A file is sent over two links at once. On link A it waits $X$ minutes in a queue, exponential with mean $12$ min, then takes $20$ min to transfer. On link B it waits $Y$ minutes, exponential with mean $6$ min, then takes $30$ min. $X$ and $Y$ are independent. The file is complete when the first copy arrives, at $T=\\min(X+20,\\,Y+30)$.',
  parts:['Find $P(T>t)$ for every $t$.',
         'Find the CDF $F_T(t)$ and the PDF $f_T(t)$, piece by piece.',
         'Find $P(T>40)$.',
         'Find the probability that link A delivers first.'],
  sol:'<b>Given.</b> $P(X>x)=e^{-x/12}$ and $P(Y>y)=e^{-y/6}$ for $x,y\\ge0$, independent. $T=\\min(X+20,Y+30)$.<br>'
     +'<b>Find.</b> $P(T>t)$, $F_T$, $f_T$, $P(T>40)$ and $P(X+20<Y+30)$.<br>'
     +'<b>Method.</b> The minimum is above $t$ only when both arrival times are: $\\{T>t\\}=\\{X>t-20\\}\\cap\\{Y>t-30\\}$. Independence turns this into a product.<br>'
     +'<b>Solution — (a).</b> An event $\\{X>s\\}$ with $s<0$ is certain. So there are three cases:'
     +'$$P(T>t)=\\begin{cases}1, & t<20\\\\e^{-(t-20)/12}, & 20\\le t<30\\\\e^{-(t-20)/12}\\,e^{-(t-30)/6}, & t\\ge30\\end{cases}$$<br>'
     +'<b>Solution — (b).</b> For $t\\ge30$ the exponent is $\\tfrac{t-20}{12}+\\tfrac{t-30}6=\\tfrac{3t-80}{12}$. So'
     +'$$F_T(t)=\\begin{cases}0, & t<20\\\\1-e^{-(t-20)/12}, & 20\\le t\\le30\\\\1-e^{-(3t-80)/12}, & t\\ge30\\end{cases}$$'
     +'Differentiate each piece:'
     +'$$f_T(t)=\\begin{cases}\\dfrac{1}{12}e^{-(t-20)/12}, & 20<t<30\\\\[1ex]\\dfrac14e^{-(3t-80)/12}, & t>30\\end{cases}$$'
     +'and $0$ for $t<20$. The density jumps at $t=20$ and at $t=30$, so it is not defined there.<br>'
     +'<b>Solution — (c).</b> At $t=40$ the exponent is $\\tfrac{120-80}{12}=\\tfrac{10}{3}$:'
     +'$$P(T>40)=e^{-10/3}\\approx0.03567$$<br>'
     +'<b>Solution — (d).</b> Link A is first when $X+20<Y+30$, that is $X<Y+10$. Find the complement $\\{X\\ge Y+10\\}$, with $x$ inside running from $y+10$ to $\\infty$:'
     +'$$\\begin{aligned}P(X\\ge Y+10)&=\\int_{y=0}^{\\infty}\\int_{x=y+10}^{\\infty}\\frac{1}{12}e^{-x/12}\\,\\frac16e^{-y/6}\\,dx\\,dy\\\\&=\\int_0^\\infty\\frac16e^{-y/6}\\,e^{-(y+10)/12}\\,dy=\\frac16e^{-10/12}\\int_0^\\infty e^{-y/4}\\,dy\\\\&=\\frac16e^{-5/6}\\cdot4=\\frac23e^{-5/6}\\end{aligned}$$'
     +'$$P(\\text{A first})=1-\\frac23e^{-5/6}\\approx0.7103$$<br>'
     +'<b>Check.</b> No jump at $t=30$: both pieces of $F_T$ give $1-e^{-10/12}$. $F_T(20)=0$ and $F_T\\to1$. At $t=40$ the factors are $e^{-20/12}$ and $e^{-10/6}$, whose exponents add to $\\tfrac{10}{3}$, as in (c). The mean is not asked: on the piece from $20$ to $30$ it would need integration by parts.',
  err:'In (a), writing $P(T>t)=P(X>t)P(Y>t)$. The fixed transfer times shift each variable: $\\{X+20>t\\}=\\{X>t-20\\}$, and that event is certain for $t<20$.',
  figSol:()=>row(
    figF({ F:t=> t<20 ? 0 : t<=30 ? 1-Math.exp(-(t-20)/12) : 1-Math.exp(-(3*t-80)/12), brk:[20,30], marks:[{x:40, key:'out'}],
      xr:[12,56], xticks:[20,30,40,50], xlabel:'t\\ (\\text{min})', ylabel:'F_T(t)' }),
    figR({ xr:[-3,42], yr:[-3,44], xticks:[10,20,30,40], yticks:[10,20,30], xlabel:'x\\ (\\text{min})', ylabel:'y\\ (\\text{min})',
      parts:[{x:[0,40], lo:0, hi:30, outline:false}, {x:[0,40], lo:t=>Math.max(0, t-10), hi:30, brk:[10], key:'out'}],
      lines:[{pts:[[10,0],[40,30]], key:'h', width:2.2}],
      notes:[[33,15,'x=y+10','h','start',15], [12,22,'\\{X<Y+10\\}',null,'middle',16]] },
      [['out','A first: $\\approx0.7103$']], 'tr')) },

{ id:'D6-21', module:'M6', type:'cdf2', src:'own (the classic meeting problem)',
  stem:'Two friends agree to meet at a café between 12:00 and 12:40. Each arrives at a time uniform over the $40$ minutes, and the two arrivals are independent. Let $X$ and $Y$ be the arrival times in minutes after 12:00. The first to arrive waits $W=\\lvert X-Y\\rvert$ minutes.',
  parts:['Find the range of $W$, and write $P(W>w)$ as a double integral.',
         'Find the CDF $F_W(w)$ and the PDF $f_W(w)$.',
         'Find $E[W]$ from $f_W$, and again as $E[g(X,Y)]$.',
         'Find $P(W>15)$.'],
  sol:'<b>Given.</b> $f_{X,Y}=\\tfrac{1}{40}\\cdot\\tfrac{1}{40}=\\tfrac{1}{1600}$ on the square $[0,40]^{2}$. $W=\\lvert X-Y\\rvert$.<br>'
     +'<b>Find.</b> The range, $P(W>w)$, $F_W$, $f_W$, $E[W]$ by two routes, and $P(W>15)$.<br>'
     +'<b>Method.</b> $\\{W>w\\}$ is two corner triangles of the square: $\\{X-Y>w\\}$ below the line $y=x-w$, and $\\{Y-X>w\\}$ above $y=x+w$. They have the same probability by symmetry.<br>'
     +'<b>Solution — (a).</b> $W$ runs over $[0,40]$. For $0\\le w\\le40$, in the lower triangle $x$ runs from $w$ to $40$ and $y$ from $0$ to $x-w$:'
     +'$$\\begin{aligned}P(X-Y>w)&=\\int_{x=w}^{40}\\int_{y=0}^{x-w}\\frac{1}{1600}\\,dy\\,dx=\\int_w^{40}\\frac{x-w}{1600}\\,dx\\\\&=\\frac{(40-w)^{2}}{3200}\\end{aligned}$$'
     +'Double it for the upper triangle:'
     +'$$P(W>w)=\\frac{(40-w)^{2}}{1600}=\\left(1-\\frac w{40}\\right)^{2}$$<br>'
     +'<b>Solution — (b).</b> Through the complement, and then the derivative:'
     +'$$F_W(w)=1-\\left(1-\\frac w{40}\\right)^{2},\\qquad f_W(w)=\\frac{1}{20}\\left(1-\\frac w{40}\\right),\\qquad 0\\le w\\le40$$'
     +'with $F_W(w)=0$ for $w<0$ and $1$ for $w>40$.<br>'
     +'<b>Solution — (c).</b> From $f_W$:'
     +'$$\\begin{aligned}E[W]&=\\int_0^{40}\\frac w{20}\\left(1-\\frac w{40}\\right)dw=\\frac{1}{20}\\left[\\frac{w^{2}}2-\\frac{w^{3}}{120}\\right]_0^{40}\\\\&=\\frac{1}{20}\\left(800-\\frac{1600}{3}\\right)=\\frac{1}{20}\\cdot\\frac{800}{3}=\\frac{40}{3}\\ \\text{min}\\end{aligned}$$'
     +'As $E[g(X,Y)]$, use the two halves of the square. On the half $y\\le x$, $\\lvert x-y\\rvert=x-y$:'
     +'$$\\begin{aligned}E[W]&=2\\int_{x=0}^{40}\\int_{y=0}^{x}\\frac{x-y}{1600}\\,dy\\,dx=2\\int_0^{40}\\frac{x^{2}}{3200}\\,dx\\\\&=\\frac{1}{1600}\\cdot\\frac{64000}{3}=\\frac{40}{3}\\end{aligned}$$<br>'
     +'<b>Solution — (d).</b> From (a), with $1-\\tfrac{15}{40}=\\tfrac58$:'
     +'$$P(W>15)=\\left(\\frac58\\right)^{2}=\\frac{25}{64}\\approx0.3906$$<br>'
     +'<b>Check.</b> $F_W(0)=0$ and $F_W(40)=1$, so there is no jump. By area, the two triangles of $\\{W>15\\}$ have legs $25$, so their area is $2\\cdot\\tfrac{25^{2}}2=625$. Then $\\tfrac{625}{1600}=\\tfrac{25}{64}$, as in (d).',
  err:'In (a), finding only $P(X-Y>w)$. Either friend can arrive first, so $\\{W>w\\}$ is two triangles, and the probability doubles.',
  figSol:()=>row(
    figR({ xr:[-4,64], yr:[-4,46], xticks:[15,25,40], yticks:[15,25,40], xlabel:'x\\ (\\text{min})', ylabel:'y\\ (\\text{min})',
      parts:[{x:[0,40], lo:0, hi:40}, {x:[15,40], lo:0, hi:t=>t-15, key:'out'}, {x:[0,25], lo:t=>t+15, hi:40, key:'out'}],
      lines:[{pts:[[15,0],[40,25]], key:'h', dash:'6 5'}, {pts:[[0,15],[25,40]], key:'h', dash:'6 5'}],
      notes:[[43,6,'x-y>15',null,'start',15], [9,31,'y-x>15',null,'middle',15]] },
      [['out','$P(W>15)=\\tfrac{25}{64}$']], 'tr'),
    figPdf({ f:t=> t>=0 && t<=40 ? (1-t/40)/20 : 0, brk:[0,40], shade:[{a:15, b:40}],
      xr:[-3,44], yr:[0,0.06], xticks:[0,15,40], yticks:[0,0.025,0.05], xlabel:'w\\ (\\text{min})', ylabel:'f_W(w)',
      extra:a=> a.vline(40/3, { color:C.h, dash:'5 4', width:1.6, opacity:1 }),
      legend:[['out','$P(W>15)$'],['h','$E[W]=\\tfrac{40}{3}$','dash']], at:'tr' })) },

{ id:'D6-22', module:'M6', type:'cdf2', src:'YG P6.4.8',
  stem:'A drop of paint lands at a point uniform on a disc of radius $5$ cm, so $f_{X,Y}=\\tfrac1{25\\pi}$ on the disc $x^{2}+y^{2}\\le25$. Let $R=\\sqrt{X^{2}+Y^{2}}$ be its distance from the centre.',
  parts:['Find the CDF $F_R(r)$ by a double integral in polar coordinates.',
         'Find the PDF $f_R(r)$ and $E[R]$.',
         'Find $P(R>3)$.',
         'Show that $W=R^{2}$ is uniform on $(0,25)$.'],
  sol:'<b>Given.</b> $f_{X,Y}=\\tfrac1{25\\pi}$ on the disc of radius $5$. $R$ is the distance from the centre.<br>'
     +'<b>Find.</b> $F_R$, $f_R$, $E[R]$, $P(R>3)$ and the model of $W=R^{2}$.<br>'
     +'<b>Method.</b> $\\{R\\le r\\}$ is the disc of radius $r$. In polar coordinates $x=\\rho\\cos\\theta$, $y=\\rho\\sin\\theta$, the area element is $dx\\,dy=\\rho\\,d\\rho\\,d\\theta$, and the disc has constant limits.<br>'
     +'<b>Solution — (a).</b> $R$ runs over $[0,5]$. For $0\\le r\\le5$, with $\\rho$ inside:'
     +'$$\\begin{aligned}F_R(r)&=\\int_{\\theta=0}^{2\\pi}\\int_{\\rho=0}^{r}\\frac{1}{25\\pi}\\,\\rho\\,d\\rho\\,d\\theta=\\frac{1}{25\\pi}\\cdot2\\pi\\cdot\\frac{r^{2}}2\\\\&=\\frac{r^{2}}{25}\\end{aligned}$$'
     +'and $F_R(r)=0$ for $r<0$, $1$ for $r>5$.<br>'
     +'<b>Solution — (b).</b> Differentiate:'
     +'$$f_R(r)=\\frac{2r}{25},\\qquad 0<r<5$$'
     +'$$E[R]=\\int_0^5r\\cdot\\frac{2r}{25}\\,dr=\\frac{2}{25}\\cdot\\frac{125}{3}=\\frac{10}{3}\\ \\text{cm}$$<br>'
     +'<b>Solution — (c).</b> Through the complement:'
     +'$$P(R>3)=1-\\frac{9}{25}=\\frac{16}{25}$$<br>'
     +'<b>Solution — (d).</b> $R\\ge0$, so for $0\\le w\\le25$, $\\{R^{2}\\le w\\}=\\{R\\le\\sqrt w\\}$:'
     +'$$F_W(w)=F_R(\\sqrt w)=\\frac{w}{25},\\qquad 0\\le w\\le25$$'
     +'This is the CDF of the uniform $(0,25)$ model, with $f_W=\\tfrac{1}{25}$.<br>'
     +'<b>Check.</b> $F_R(5)=1$, so there is no jump. A second route to $E[W]$: from $f_R$, $E[R^{2}]=\\int_0^5r^{2}\\cdot\\tfrac{2r}{25}\\,dr=\\tfrac{2}{25}\\cdot\\tfrac{625}{4}=\\tfrac{25}{2}$, the mean of the uniform $(0,25)$ model. By area, the ring $3<R\\le5$ has area $\\pi(25-9)$, and $\\tfrac{16\\pi}{25\\pi}=\\tfrac{16}{25}$, as in (c).',
  err:'In (b), taking $R$ uniform on $(0,5)$, with $E[R]=2.5$ cm. A ring at distance $r$ has length $2\\pi r$, so large distances are more likely: $f_R(r)=\\tfrac{2r}{25}$.',
  figSol:()=>{ const o = t=> Math.sqrt(Math.max(0, 25-t*t)), i3 = t=> Math.sqrt(Math.max(0, 9-t*t)); return row(
    figR({ xr:[-6.2,6.2], yr:[-6.2,6.2], xticks:[-5,5], yticks:[-5,5], equal:true, w:440, h:440, xlabel:'x\\ (\\text{cm})', ylabel:'y\\ (\\text{cm})',
      parts:[{x:[-5,5], lo:t=>-o(t), hi:o}, {x:[-3,3], lo:t=>-i3(t), hi:i3, key:'h'}],
      notes:[[0,0,'R\\le3',null,'middle',16], [3.4,4.4,'R>3',null,'middle',16]] }),
    figPdf({ f:t=> t>=0 && t<=5 ? 2*t/25 : 0, brk:[0,5], shade:[{a:3, b:5}],
      xr:[-0.5,6], yr:[0,0.62], xticks:[0,3,5], yticks:[0,0.2,0.4], xlabel:'r\\ (\\text{cm})', ylabel:'f_R(r)',
      extra:a=> a.vline(10/3, { color:C.h, dash:'5 4', width:1.6, opacity:1 }),
      legend:[['out','$P(R>3)=\\tfrac{16}{25}$'],['h','$E[R]=\\tfrac{10}{3}$','dash']], at:'tr' })); } },

/* ---- 6.5 the PDF of a sum of two random variables ---------------------- */

{ id:'D6-23', module:'M6', type:'conv', src:'FIN Q3 (the sum of two independent exponentials)',
  stem:'A call to a help line waits $X$ minutes in a queue and is then served for $Y$ minutes. $X$ is exponential with mean $2$ min, $Y$ is exponential with mean $\\tfrac23$ min, and the two are independent. Let $Z=X+Y$ be the total time of the call.',
  parts:['Find the CDF $F_Z(z)$ by a double integral over the region $x+y\\le z$.',
         'Find the PDF $f_Z(z)$ by the convolution integral, and check it against $F_Z$.',
         'Find $E[Z]$ and $P(Z\\le E[Z])$.',
         'Find $P(Z>5)$.'],
  sol:'<b>Given.</b> $f_X(x)=\\tfrac12e^{-x/2}$ and $f_Y(y)=\\tfrac32e^{-3y/2}$ for $x,y\\ge0$, independent. $Z=X+Y$.<br>'
     +'<b>Find.</b> $F_Z$, $f_Z$, $E[Z]$, $P(Z\\le E[Z])$ and $P(Z>5)$.<br>'
     +'<b>Method.</b> $\\{Z\\le z\\}$ is the triangle $x\\ge0$, $y\\ge0$, $x+y\\le z$. For a fixed $x$, $y$ runs from $0$ to $z-x$. Independence gives $f_{X,Y}=f_Xf_Y$.<br>'
     +'<b>Solution — (a).</b> $Z$ runs over $[0,\\infty)$. For $z\\ge0$, integrate $y$ first:'
     +'$$\\begin{aligned}F_Z(z)&=\\int_{x=0}^{z}\\int_{y=0}^{z-x}\\frac12e^{-x/2}\\,\\frac32e^{-3y/2}\\,dy\\,dx\\\\&=\\int_0^z\\frac12e^{-x/2}\\left(1-e^{-3(z-x)/2}\\right)dx\\\\&=\\left(1-e^{-z/2}\\right)-\\frac12e^{-3z/2}\\int_0^ze^{x}\\,dx\\end{aligned}$$'
     +'The last step uses $e^{-x/2}e^{3x/2}=e^{x}$. With $\\int_0^ze^{x}\\,dx=e^{z}-1$:'
     +'$$\\begin{aligned}F_Z(z)&=1-e^{-z/2}-\\frac12e^{-z/2}+\\frac12e^{-3z/2}\\\\&=1-\\frac32e^{-z/2}+\\frac12e^{-3z/2},\\qquad z\\ge0\\end{aligned}$$'
     +'and $F_Z(z)=0$ for $z<0$.<br>'
     +'<b>Solution — (b).</b> For $z\\ge0$, the product $f_X(z-y)f_Y(y)$ is positive for $0\\le y\\le z$:'
     +'$$\\begin{aligned}f_Z(z)&=\\int_0^z\\frac12e^{-(z-y)/2}\\,\\frac32e^{-3y/2}\\,dy=\\frac34e^{-z/2}\\int_0^ze^{-y}\\,dy\\\\&=\\frac34e^{-z/2}\\left(1-e^{-z}\\right)=\\frac34\\left(e^{-z/2}-e^{-3z/2}\\right)\\end{aligned}$$'
     +'The derivative of $F_Z$ is $\\tfrac34e^{-z/2}-\\tfrac34e^{-3z/2}$, the same function.<br>'
     +'<b>Solution — (c).</b> By linearity, $E[Z]=2+\\tfrac23=\\tfrac83$ min. With $e^{-4/3}\\approx0.2636$ and $e^{-4}\\approx0.01832$:'
     +'$$P\\left(Z\\le\\frac83\\right)=1-\\frac32e^{-4/3}+\\frac12e^{-4}\\approx0.6138$$<br>'
     +'<b>Solution — (d).</b> Through the complement, with $e^{-5/2}\\approx0.08208$:'
     +'$$P(Z>5)=\\frac32e^{-5/2}-\\frac12e^{-15/2}\\approx0.1229$$<br>'
     +'<b>Check.</b> $F_Z(0)=1-\\tfrac32+\\tfrac12=0$, so there is no jump, and $F_Z\\to1$. The mean from $f_Z$ uses $\\int_0^\\infty z\\,e^{-\\lambda z}\\,dz=\\tfrac1{\\lambda^{2}}$, which is the exponential mean $\\tfrac1\\lambda$ divided by $\\lambda$:'
     +'$$E[Z]=\\frac34\\left(4-\\frac49\\right)=\\frac34\\cdot\\frac{32}{9}=\\frac83$$',
  err:'Calling $Z$ exponential with rate $\\tfrac12+\\tfrac32=2$. Rates add for the minimum of two exponentials, not for their sum.',
  figSol:()=>{ const zz = 8/3, fX = t=> t<0 ? 0 : 0.5*Math.exp(-t/2), fY = t=> t<0 ? 0 : 1.5*Math.exp(-1.5*t); return row(
    figO({ fx:fY, fy:fX, w:zz, brkx:[0], brky:[0], ov:[0,zz], xr:[-0.5,5], yr:[0,1.6], xticks:[0,1,2,8/3,4], yticks:[0,0.5,1,1.5], xlabel:'y\\ (\\text{min})',
      axes:{xtickfmt:tickNames([[0,'0'],[1,'1'],[2,'2'],[8/3,'8/3'],[4,'4']])} },
      [['in','$f_Y(y)$'],['out','$f_X(\\tfrac83-y)$','dash'],['h','product']], 'tr'),
    figPdf({ f:t=> t<0 ? 0 : 0.75*(Math.exp(-t/2)-Math.exp(-1.5*t)), brk:[0], shade:[{a:5, b:12}],
      xr:[-0.5,12], yr:[0,0.35], xticks:[0,4,5,8,12], yticks:[0,0.1,0.2,0.3], xlabel:'z\\ (\\text{min})', ylabel:'f_Z(z)',
      extra:a=> a.vline(zz, { color:C.h, dash:'5 4', width:1.6, opacity:1 }),
      legend:[['out','$P(Z>5)\\approx0.1229$'],['h','$E[Z]=\\tfrac83$','dash']], at:'tr' })); } },

{ id:'D6-24', module:'M6', type:'sum', src:'YG P6.5.2, Ex. 6.11',
  stem:'A pair $(X,Y)$ has the joint PDF $f_{X,Y}(x,y)=24xy$ on the triangle $x\\ge0$, $y\\ge0$, $x+y\\le1$, and $0$ elsewhere. Let $W=X+Y$.',
  parts:['Find the CDF $F_W(w)$ by a double integral over the region $x+y\\le w$.',
         'Find the PDF $f_W(w)$ by $f_W(w)=\\int f_{X,Y}(x,w-x)\\,dx$, and compare it with $F_W\'$.',
         'Find $P(W>\\tfrac12)$.',
         'Find $E[W]$ from $f_W$, and again as $E[X]+E[Y]$.'],
  sol:'<b>Given.</b> $f_{X,Y}=24xy$ on the triangle $x,y\\ge0$, $x+y\\le1$. $W=X+Y$.<br>'
     +'<b>Find.</b> $F_W$, $f_W$ by two routes, $P(W>\\tfrac12)$ and $E[W]$ by two routes.<br>'
     +'<b>Method.</b> The support ends at the edge $x+y=1$, so $W$ runs over $[0,1]$. For $0\\le w\\le1$ the region $x+y\\le w$ lies inside the support.<br>'
     +'<b>Solution — (a).</b> For $0\\le w\\le1$, with $y$ inside running from $0$ to $w-x$:'
     +'$$\\begin{aligned}F_W(w)&=\\int_{x=0}^{w}\\int_{y=0}^{w-x}24xy\\,dy\\,dx=\\int_0^w12x(w-x)^{2}\\,dx\\\\&=12\\int_0^w\\left(w^{2}x-2wx^{2}+x^{3}\\right)dx=12\\left(\\frac{w^{4}}2-\\frac{2w^{4}}3+\\frac{w^{4}}4\\right)\\\\&=12\\cdot\\frac{w^{4}}{12}=w^{4}\\end{aligned}$$'
     +'So $F_W(w)=0$ for $w<0$, $w^{4}$ on $[0,1]$, and $1$ for $w>1$.<br>'
     +'<b>Solution — (b).</b> On the line $x+y=w$ the support has $0\\le x\\le w$:'
     +'$$f_W(w)=\\int_0^w24x(w-x)\\,dx=24\\left(\\frac{w^{3}}2-\\frac{w^{3}}3\\right)=4w^{3},\\qquad 0\\le w\\le1$$'
     +'The derivative of $w^{4}$ is $4w^{3}$, the same function.<br>'
     +'<b>Solution — (c).</b> Through the complement:'
     +'$$P\\left(W>\\frac12\\right)=1-\\left(\\frac12\\right)^{4}=1-\\frac{1}{16}=\\frac{15}{16}$$<br>'
     +'<b>Solution — (d).</b> From $f_W$:'
     +'$$E[W]=\\int_0^1w\\cdot4w^{3}\\,dw=\\frac45$$'
     +'The marginal is $f_X(x)=\\int_0^{1-x}24xy\\,dy=12x(1-x)^{2}$ on $[0,1]$:'
     +'$$E[X]=\\int_0^112x^{2}(1-x)^{2}\\,dx=12\\left(\\frac13-\\frac12+\\frac15\\right)=\\frac{12}{30}=\\frac25$$'
     +'By symmetry $E[Y]=\\tfrac25$, so $E[X]+E[Y]=\\tfrac45$, the same value.<br>'
     +'<b>Check.</b> $F_W(1)=1$ is the volume under $24xy$, so the density is valid. $F_W(0)=0$, and there is no jump at $w=1$.',
  err:'In (b), using the convolution $\\int f_X(x)f_Y(w-x)\\,dx$. $X$ and $Y$ are dependent, since the support is a triangle. The joint density itself goes under the integral.',
  figSol:()=>row(
    figR({ xr:[-0.15,1.25], yr:[-0.15,1.2], xticks:[0.5,1], yticks:[0.5,1],
      parts:[{x:[0,1], lo:0, hi:t=>1-t}, {x:[0,0.5], lo:0, hi:t=>0.5-t, key:'out'}],
      lines:[{pts:[[0,0.5],[0.5,0]], key:'h', width:2.6}],
      notes:[[0.36,0.3,'x+y=\\tfrac12','h','start',15], [0.55,0.62,'f=24xy',null,'middle',15]] },
      [['out','$F_W(\\tfrac12)=\\tfrac{1}{16}$']], 'tr'),
    figPdf({ f:t=> t>=0 && t<=1 ? 4*t*t*t : 0, brk:[0,1], shade:[{a:0.5, b:1}],
      xr:[-0.2,1.3], yr:[0,6.5], xticks:[0,0.5,1], yticks:[0,2,4], xlabel:'w', ylabel:'f_W(w)',
      extra:a=> a.vline(0.8, { color:C.h, dash:'5 4', width:1.6, opacity:1 }),
      legend:[['out','$P(W>\\tfrac12)=\\tfrac{15}{16}$'],['h','$E[W]=\\tfrac45$','dash']], at:'tr' })) },

{ id:'D6-25', module:'M6', type:'conv', src:'YG P6.5.4',
  stem:'A repair has two steps. The travel time $X$ is uniform on $(1,3)$ hours, and the work time $Y$ is uniform on $(0,3)$ hours. The two are independent. Let $W=X+Y$ be the total time.',
  parts:['Find the range of $W$. For each $w$, find the set of $y$ where $f_X(w-y)f_Y(y)>0$.',
         'Find the PDF $f_W(w)$ by the convolution integral, piece by piece.',
         'Find $P(W>5)$ and $P(W\\le2.5)$.',
         'Find $E[W]$ from $f_W$, and again by linearity.'],
  sol:'<b>Given.</b> $f_X=\\tfrac12$ on $(1,3)$ and $f_Y=\\tfrac13$ on $(0,3)$, independent. $W=X+Y$.<br>'
     +'<b>Find.</b> The range, the overlap for each $w$, $f_W$, $P(W>5)$, $P(W\\le2.5)$ and $E[W]$ by two routes.<br>'
     +'<b>Method.</b> In $f_W(w)=\\int f_X(w-y)f_Y(y)\\,dy$, the product is $\\tfrac12\\cdot\\tfrac13=\\tfrac16$ where both factors are positive and $0$ elsewhere. So $f_W(w)$ is $\\tfrac16$ times the length of that overlap.<br>'
     +'<b>Solution — (a).</b> $W$ runs from $1+0=1$ to $3+3=6$. The factor $f_X(w-y)$ needs $1\\le w-y\\le3$, that is $w-3\\le y\\le w-1$. The factor $f_Y(y)$ needs $0\\le y\\le3$. Their overlap is'
     +'$$\\begin{aligned}1\\le w\\le3&:\\ 0\\le y\\le w-1\\\\3\\le w\\le4&:\\ w-3\\le y\\le w-1\\\\4\\le w\\le6&:\\ w-3\\le y\\le3\\end{aligned}$$<br>'
     +'<b>Solution — (b).</b> Integrate $\\tfrac16$ over each overlap:'
     +'$$\\begin{aligned}1\\le w\\le3&:\\quad f_W(w)=\\int_0^{w-1}\\frac16\\,dy=\\frac{w-1}6\\\\3\\le w\\le4&:\\quad f_W(w)=\\int_{w-3}^{w-1}\\frac16\\,dy=\\frac26=\\frac13\\\\4\\le w\\le6&:\\quad f_W(w)=\\int_{w-3}^{3}\\frac16\\,dy=\\frac{6-w}6\\end{aligned}$$'
     +'and $f_W(w)=0$ outside $[1,6]$.<br>'
     +'<b>Solution — (c).</b> Each probability is an area under one piece:'
     +'$$P(W>5)=\\int_5^6\\frac{6-w}6\\,dw=\\left[-\\frac{(6-w)^{2}}{12}\\right]_5^6=\\frac{1}{12}$$'
     +'$$P(W\\le2.5)=\\int_1^{2.5}\\frac{w-1}6\\,dw=\\left[\\frac{(w-1)^{2}}{12}\\right]_1^{2.5}=\\frac{2.25}{12}=\\frac{3}{16}$$<br>'
     +'<b>Solution — (d).</b> From $f_W$, piece by piece:'
     +'$$\\begin{aligned}\\int_1^3w\\cdot\\frac{w-1}6\\,dw&=\\frac16\\left[\\frac{w^{3}}3-\\frac{w^{2}}2\\right]_1^3=\\frac16\\cdot\\frac{28}{6}=\\frac79\\\\\\int_3^4\\frac w3\\,dw&=\\frac{16-9}6=\\frac76\\\\\\int_4^6w\\cdot\\frac{6-w}6\\,dw&=\\frac16\\left[3w^{2}-\\frac{w^{3}}3\\right]_4^6=\\frac16\\cdot\\frac{28}{3}=\\frac{14}{9}\\end{aligned}$$'
     +'$$E[W]=\\frac79+\\frac76+\\frac{14}{9}=\\frac73+\\frac76=\\frac72\\ \\text{h}$$'
     +'By linearity, $E[W]=E[X]+E[Y]=2+\\tfrac32=\\tfrac72$ h, the same value.<br>'
     +'<b>Check.</b> No jump: at $w=3$ both pieces give $\\tfrac13$, and at $w=4$ both give $\\tfrac13$. Each of the three pieces has area $\\tfrac13$, so the area is $1$.',
  err:'In (b), using one overlap length for every $w$. The overlap grows from $0$ to $2$, stays at $2$, then shrinks back to $0$.',
  figSol:()=>{ const fX = t=> t>1 && t<3 ? 0.5 : 0, fY = t=> t>0 && t<3 ? 1/3 : 0; return row(
    figO({ fx:fY, fy:fX, w:3.5, brkx:[0,3], brky:[1,3], ov:[0.5,2.5], xr:[-0.6,4.2], yr:[0,0.95], xticks:[0,0.5,2.5,3], yticks:[0,1/6,1/3,0.5], xlabel:'y\\ (\\text{h})',
      axes:{ytickfmt:tickNames([[0,'0'],[1/6,'1/6'],[1/3,'1/3'],[0.5,'1/2']])} },
      [['in','$f_Y(y)$'],['out','$f_X(3.5-y)$','dash'],['h','product']], 'tr'),
    figPdf({ f:t=> t>1 && t<=3 ? (t-1)/6 : t>3 && t<=4 ? 1/3 : t>4 && t<6 ? (6-t)/6 : 0, brk:[1,3,4,6],
      shade:[{a:1, b:2.5, key:'h'}, {a:5, b:6}],
      xr:[0,6.8], yr:[0,0.5], xticks:[1,2.5,3,4,5,6], yticks:[0,1/6,1/3], xlabel:'w\\ (\\text{h})', ylabel:'f_W(w)',
      axes:{ytickfmt:tickNames([[0,'0'],[1/6,'1/6'],[1/3,'1/3']])},
      legend:[['h','$P(W\\le2.5)=\\tfrac{3}{16}$'],['out','$P(W>5)=\\tfrac{1}{12}$']], at:'tr' })); } },

{ id:'D6-26', module:'M6', type:'conv', src:'YG P6.1.3, P6.5.1',
  stem:'A player takes two free throws, and each goes in with probability $0.55$. $X$ is the number that go in, binomial $(2,0.55)$. Then a bonus shot goes in with probability $0.2$, and $Y$ is $1$ if it does and $0$ if not. $X$ and $Y$ are independent. The score is $W=X+Y$.',
  parts:['Find the PMFs $P_X$ and $P_Y$.',
         'Find the PMF $P_W(w)$ by the convolution sum.',
         'Find $E[W]$ and $\\operatorname{Var}[W]$, and compare them with the sums for $X$ and $Y$.',
         'Find $P(W\\ge2)$.'],
  sol:'<b>Given.</b> $X$ binomial $(2,0.55)$, $Y$ Bernoulli $(0.2)$, independent. $W=X+Y$.<br>'
     +'<b>Find.</b> $P_X$, $P_Y$, $P_W$, $E[W]$, $\\operatorname{Var}[W]$ and $P(W\\ge2)$.<br>'
     +'<b>Method.</b> Both variables are integer-valued and independent. So $P_W(w)=\\sum_kP_X(k)P_Y(w-k)$, over the $k$ where both factors are positive.<br>'
     +'<b>Solution — (a).</b> The binomial PMF, with $1-0.55=0.45$:'
     +'$$P_X(0)=0.45^{2}=0.2025,\\qquad P_X(1)=2(0.55)(0.45)=0.495,\\qquad P_X(2)=0.55^{2}=0.3025$$'
     +'and $P_Y(0)=0.8$, $P_Y(1)=0.2$.<br>'
     +'<b>Solution — (b).</b> $W$ runs over $\\{0,1,2,3\\}$. $Y$ takes only $0$ and $1$, so each sum has at most two terms:'
     +'$$\\begin{aligned}P_W(0)&=P_X(0)P_Y(0)=0.2025(0.8)=0.162\\\\P_W(1)&=P_X(0)P_Y(1)+P_X(1)P_Y(0)=0.0405+0.396=0.4365\\\\P_W(2)&=P_X(1)P_Y(1)+P_X(2)P_Y(0)=0.099+0.242=0.341\\\\P_W(3)&=P_X(2)P_Y(1)=0.3025(0.2)=0.0605\\end{aligned}$$<br>'
     +'<b>Solution — (c).</b> Sums against $P_W$:'
     +'$$\\begin{aligned}E[W]&=0.4365+2(0.341)+3(0.0605)=0.4365+0.682+0.1815=1.3\\\\E[W^{2}]&=0.4365+4(0.341)+9(0.0605)=0.4365+1.364+0.5445=2.345\\\\\\operatorname{Var}[W]&=2.345-1.3^{2}=2.345-1.69=0.655\\end{aligned}$$'
     +'For the inputs, $E[X]=2(0.55)=1.1$, $\\operatorname{Var}[X]=2(0.55)(0.45)=0.495$, $E[Y]=0.2$ and $\\operatorname{Var}[Y]=0.2(0.8)=0.16$. So $E[W]=1.1+0.2$, and $\\operatorname{Var}[W]=0.495+0.16$. The variances add because $X$ and $Y$ are independent.<br>'
     +'<b>Solution — (d).</b> Add the last two values:'
     +'$$P(W\\ge2)=0.341+0.0605=0.4015$$<br>'
     +'<b>Check.</b> $P_W$ adds to $0.162+0.4365+0.341+0.0605=1$. Through the complement, $P(W\\ge2)=1-0.162-0.4365=0.4015$.',
  err:'In (b), adding a term $P_X(0)P_Y(2)$ for $w=2$. $Y$ takes only $0$ and $1$, so $P_Y(2)=0$, and only $k=1$ and $k=2$ add anything.',
  figSol:()=>row(
    figT({ xs:[0,1,2], ys:[0,1], cells:[['0.162','0.0405'],['0.396','0.099'],['0.242','0.0605']], cw:104, ch:58, hw:110,
      key:(i,j)=> i+j===2 ? 'out' : null }),
    figP({ xs:[0,1,2,3], ps:[0.162,0.4365,0.341,0.0605], labs:true, pl:['0.162','0.4365','0.341','0.0605'],
      key:w=> w===2 ? 'out' : null, xr:[-0.7,3.7], yr:[0,0.56], yticks:[], xlabel:'w', ylabel:'P_W(w)', extra:Z0 })) },

{ id:'D6-27', module:'M6', type:'conv', src:'YG P6.5.5',
  stem:'A part passes two identical stages in series. Each stage takes an exponential time with rate $\\tfrac16$ per minute, and the two times $X$ and $Y$ are independent. Let $W=X+Y$ be the total time.',
  parts:['Find the PDF $f_W(w)$ by the convolution integral.',
         'Find the CDF $F_W(w)$ by a double integral, and check that $F_W\'=f_W$.',
         'Find $P(W>12)$.',
         'Find $E[W]$ and $P(W\\le E[W])$.'],
  sol:'<b>Given.</b> $f_X(x)=\\tfrac16e^{-x/6}$ and $f_Y(y)=\\tfrac16e^{-y/6}$ for $x,y\\ge0$, independent. $W=X+Y$.<br>'
     +'<b>Find.</b> $f_W$, $F_W$, $P(W>12)$, $E[W]$ and $P(W\\le E[W])$.<br>'
     +'<b>Method.</b> The rates are equal, so the formula for two different rates divides by zero. Work the integral directly. The product $f_X(w-y)f_Y(y)$ does not depend on $y$.<br>'
     +'<b>Solution — (a).</b> For $w\\ge0$, the product is positive for $0\\le y\\le w$:'
     +'$$\\begin{aligned}f_W(w)&=\\int_0^w\\frac16e^{-(w-y)/6}\\,\\frac16e^{-y/6}\\,dy=\\frac{1}{36}e^{-w/6}\\int_0^wdy\\\\&=\\frac{w}{36}e^{-w/6},\\qquad w\\ge0\\end{aligned}$$'
     +'and $f_W(w)=0$ for $w<0$.<br>'
     +'<b>Solution — (b).</b> For $w\\ge0$, with $y$ inside running from $0$ to $w-x$:'
     +'$$\\begin{aligned}F_W(w)&=\\int_{x=0}^{w}\\int_{y=0}^{w-x}\\frac{1}{36}e^{-x/6}e^{-y/6}\\,dy\\,dx=\\int_0^w\\frac16e^{-x/6}\\left(1-e^{-(w-x)/6}\\right)dx\\\\&=\\left(1-e^{-w/6}\\right)-\\frac16e^{-w/6}\\int_0^wdx=1-e^{-w/6}-\\frac w6e^{-w/6}\\end{aligned}$$'
     +'By the product rule, the derivative of $-\\tfrac w6e^{-w/6}$ is $-\\tfrac16e^{-w/6}+\\tfrac{w}{36}e^{-w/6}$. So'
     +'$$F_W\'(w)=\\frac16e^{-w/6}-\\frac16e^{-w/6}+\\frac{w}{36}e^{-w/6}=\\frac{w}{36}e^{-w/6}=f_W(w)$$<br>'
     +'<b>Solution — (c).</b> At $w=12$, $e^{-w/6}=e^{-2}$ and $\\tfrac w6=2$:'
     +'$$P(W>12)=1-F_W(12)=e^{-2}+2e^{-2}=3e^{-2}\\approx0.4060$$<br>'
     +'<b>Solution — (d).</b> By linearity, $E[W]=6+6=12$ min. So'
     +'$$P(W\\le12)=1-3e^{-2}\\approx0.5940$$'
     +'The integral $\\int w\\,f_W(w)\\,dw$ would need integration by parts, so the mean comes from linearity alone.<br>'
     +'<b>Check.</b> $F_W(0)=1-1-0=0$, so there is no jump, and $F_W\\to1$ because $we^{-w/6}\\to0$. Also $f_W(0)=0$: a sum of two positive times is rarely near $0$.',
  err:'Calling $W$ exponential with rate $\\tfrac16+\\tfrac16=\\tfrac13$. That is the model of the minimum of the two stages. The sum has the density $\\tfrac{w}{36}e^{-w/6}$, which is $0$ at $w=0$.',
  figSol:()=>{ const fe = t=> t<0 ? 0 : Math.exp(-t/6)/6; return row(
    figO({ fx:fe, fy:fe, w:12, brkx:[0], brky:[0], ov:[0,12], xr:[-2,24], yr:[0,0.19], xticks:[0,6,12,18,24], yticks:[0,0.05,0.1,0.15], xlabel:'y\\ (\\text{min})' },
      [['in','$f_Y(y)$'],['out','$f_X(12-y)$','dash'],['h','product']], 'tr'),
    figPdf({ f:t=> t<0 ? 0 : t*Math.exp(-t/6)/36, brk:[0], shade:[{a:12, b:60}],
      xr:[-2,50], yr:[0,0.075], xticks:[0,6,12,24,36,48], yticks:[0,0.02,0.04,0.06], xlabel:'w\\ (\\text{min})', ylabel:'f_W(w)',
      extra:a=> a.vline(12, { color:C.h, dash:'5 4', width:1.6, opacity:1 }),
      legend:[['out','$P(W>12)=3e^{-2}$'],['h','$E[W]=12$','dash']], at:'tr' })); } },

{ id:'D6-28', module:'M6', type:'sum', src:'YG P6.5.6',
  stem:'A pair $(X,Y)$ has the joint PDF $f_{X,Y}(x,y)=6x$ on the triangle $0\\le x\\le y\\le1$, and $0$ elsewhere. Let $W=X+Y$.',
  parts:['Find the range of $W$. For each $w$, find the values of $x$ where the line $x+y=w$ meets the support.',
         'Find the PDF $f_W(w)$, piece by piece.',
         'Find $P(W>1.5)$.',
         'Find $E[W]$ from $f_W$, and again as $E[X]+E[Y]$.'],
  sol:'<b>Given.</b> $f_{X,Y}=6x$ on $0\\le x\\le y\\le1$, and $W=X+Y$.<br>'
     +'<b>Find.</b> The range, the segment of the line in the support, $f_W$, $P(W>1.5)$ and $E[W]$ by two routes.<br>'
     +'<b>Method.</b> $f_W(w)=\\int f_{X,Y}(x,w-x)\\,dx$, over the $x$ where the point $(x,w-x)$ lies in the support.<br>'
     +'<b>Solution — (a).</b> $W$ runs from $0$ to $1+1=2$. The point $(x,w-x)$ is in the support when $0\\le x\\le w-x\\le1$. These give three conditions: $x\\ge0$, $x\\le\\tfrac w2$ and $x\\ge w-1$. So'
     +'$$\\begin{aligned}0\\le w\\le1&:\\ 0\\le x\\le\\frac w2\\\\1\\le w\\le2&:\\ w-1\\le x\\le\\frac w2\\end{aligned}$$<br>'
     +'<b>Solution — (b).</b> Integrate $6x$ along each segment:'
     +'$$\\begin{aligned}0\\le w\\le1&:\\quad f_W(w)=\\int_0^{w/2}6x\\,dx=3\\left(\\frac w2\\right)^{2}=\\frac{3w^{2}}4\\\\1\\le w\\le2&:\\quad f_W(w)=\\int_{w-1}^{w/2}6x\\,dx=3\\left(\\frac{w^{2}}4-(w-1)^{2}\\right)\\end{aligned}$$'
     +'and $f_W(w)=0$ outside $[0,2]$.<br>'
     +'<b>Solution — (c).</b> An antiderivative of the second piece is $\\tfrac{w^{3}}4-(w-1)^{3}$:'
     +'$$\\begin{aligned}P(W>1.5)&=\\Big[\\frac{w^{3}}4-(w-1)^{3}\\Big]_{1.5}^{2}=(2-1)-(0.84375-0.125)\\\\&=1-0.71875=0.28125=\\frac{9}{32}\\end{aligned}$$<br>'
     +'<b>Solution — (d).</b> From $f_W$, the first piece gives'
     +'$$\\int_0^1w\\cdot\\frac{3w^{2}}4\\,dw=\\frac{3}{16}$$'
     +'For the second piece, $3w\\left(\\tfrac{w^{2}}4-(w-1)^{2}\\right)=-\\tfrac94w^{3}+6w^{2}-3w$:'
     +'$$\\begin{aligned}\\int_1^2\\left(-\\frac94w^{3}+6w^{2}-3w\\right)dw&=\\Big[-\\frac{9w^{4}}{16}+2w^{3}-\\frac{3w^{2}}2\\Big]_1^2\\\\&=(-9+16-6)-\\left(-\\frac{9}{16}+2-\\frac32\\right)=1+\\frac{1}{16}=\\frac{17}{16}\\end{aligned}$$'
     +'So $E[W]=\\tfrac{3}{16}+\\tfrac{17}{16}=\\tfrac{20}{16}=\\tfrac54$. The marginals are $f_X(x)=6x(1-x)$ and $f_Y(y)=3y^{2}$ on $[0,1]$:'
     +'$$E[X]=\\int_0^16x^{2}(1-x)\\,dx=\\frac12,\\qquad E[Y]=\\int_0^13y^{3}\\,dy=\\frac34$$'
     +'Then $E[X]+E[Y]=\\tfrac54$, the same value.<br>'
     +'<b>Check.</b> No jump at $w=1$: both pieces give $\\tfrac34$. At $w=2$ the density is $3(1-1)=0$. The area is $\\left[\\tfrac{w^{3}}4\\right]_0^1+\\left[\\tfrac{w^{3}}4-(w-1)^{3}\\right]_1^2=\\tfrac14+\\tfrac34=1$.',
  err:'In (b), letting $x$ run from $0$ to $\\tfrac w2$ for every $w$. For $w>1$ the point also needs $y=w-x\\le1$, so $x\\ge w-1$.',
  figSol:()=>row(
    figR({ xr:[-0.15,1.9], yr:[-0.15,1.25], xticks:[0.5,1], yticks:[0.5,1],
      parts:[{x:[0,1], lo:t=>t, hi:1}, {x:[0.5,0.75], lo:t=>1.5-t, hi:1, key:'out'}, {x:[0.75,1], lo:t=>t, hi:1, key:'out'}],
      lines:[{pts:[[0.5,1],[0.75,0.75]], key:'h', width:3}],
      notes:[[0.86,0.6,'x+y=1.5','h','start',15], [0.25,0.75,'f=6x',null,'middle',15]] },
      [['out','$P(W>1.5)=\\tfrac{9}{32}$']], 'tr'),
    figPdf({ f:t=> t>=0 && t<=1 ? 0.75*t*t : t>1 && t<=2 ? 3*(t*t/4-(t-1)*(t-1)) : 0, brk:[0,1,2], shade:[{a:1.5, b:2}],
      xr:[-0.2,2.3], yr:[0,1.4], xticks:[0,0.5,1,1.5,2], yticks:[0,0.25,0.5,0.75], xlabel:'w', ylabel:'f_W(w)',
      extra:a=> a.vline(1.25, { color:C.h, dash:'5 4', width:1.6, opacity:1 }),
      legend:[['out','$P(W>1.5)$'],['h','$E[W]=\\tfrac54$','dash']], at:'tl' })) },

{ id:'D6-29', module:'M6', type:'conv', src:'YG P6.5.5',
  stem:'A message is delayed twice. A random delay $X$ in seconds is exponential with rate $1$ per second. A second delay $Y$ is uniform on $(0,2)$ s. The two are independent. Let $W=X+Y$ be the total delay.',
  parts:['Find the PDF $f_W(w)$ for $0\\le w\\le2$ by the convolution integral.',
         'Find $f_W(w)$ for $w\\ge2$. Check that $f_W$ has no jump at $w=2$ and has area one.',
         'Find $P(W\\le1)$ and $P(W>3)$.',
         'Find $E[W]$.'],
  sol:'<b>Given.</b> $f_X(x)=e^{-x}$ for $x\\ge0$ and $f_Y=\\tfrac12$ on $(0,2)$, independent. $W=X+Y$.<br>'
     +'<b>Find.</b> $f_W$ in two pieces, the two checks, $P(W\\le1)$, $P(W>3)$ and $E[W]$.<br>'
     +'<b>Method.</b> In $f_W(w)=\\int f_X(w-y)f_Y(y)\\,dy$, the factor $f_X(w-y)$ needs $y\\le w$, and $f_Y(y)$ needs $0\\le y\\le2$. So $y$ runs from $0$ to the smaller of $w$ and $2$.<br>'
     +'<b>Solution — (a).</b> For $0\\le w\\le2$, $y$ runs from $0$ to $w$:'
     +'$$\\begin{aligned}f_W(w)&=\\int_0^w\\frac12e^{-(w-y)}\\,dy=\\frac12e^{-w}\\int_0^we^{y}\\,dy\\\\&=\\frac12e^{-w}\\left(e^{w}-1\\right)=\\frac{1-e^{-w}}2\\end{aligned}$$<br>'
     +'<b>Solution — (b).</b> For $w\\ge2$, $y$ runs from $0$ to $2$:'
     +'$$f_W(w)=\\frac12e^{-w}\\int_0^2e^{y}\\,dy=\\frac{e^{2}-1}2\\,e^{-w}$$'
     +'At $w=2$ both pieces give $\\tfrac{1-e^{-2}}2$, so there is no jump. The two areas are'
     +'$$\\int_0^2\\frac{1-e^{-w}}2\\,dw=\\frac{2-(1-e^{-2})}2=\\frac{1+e^{-2}}2,\\qquad\\int_2^\\infty\\frac{e^{2}-1}2e^{-w}\\,dw=\\frac{1-e^{-2}}2$$'
     +'They add to $1$.<br>'
     +'<b>Solution — (c).</b> Each probability is an area under one piece:'
     +'$$P(W\\le1)=\\int_0^1\\frac{1-e^{-w}}2\\,dw=\\frac{1-(1-e^{-1})}2=\\frac{e^{-1}}2\\approx0.1839$$'
     +'$$P(W>3)=\\int_3^\\infty\\frac{e^{2}-1}2e^{-w}\\,dw=\\frac{e^{-1}-e^{-3}}2\\approx0.1590$$<br>'
     +'<b>Solution — (d).</b> By linearity, $E[W]=E[X]+E[Y]=1+1=2$ s. The integral $\\int w\\,f_W(w)\\,dw$ would need integration by parts on $[0,2]$, so the mean comes from linearity alone.<br>'
     +'<b>Check.</b> $P(W\\le1)$ as a double integral over $x+y\\le1$, with $x$ inside:'
     +'$$\\begin{aligned}P(W\\le1)&=\\int_{y=0}^{1}\\int_{x=0}^{1-y}\\frac12e^{-x}\\,dx\\,dy=\\frac12\\int_0^1\\left(1-e^{-(1-y)}\\right)dy\\\\&=\\frac12\\left(1-(1-e^{-1})\\right)=\\frac{e^{-1}}2\\end{aligned}$$'
     +'This is the value of (c).',
  err:'In (a), integrating $y$ from $0$ to $2$ for every $w$. For $w<2$ the factor $f_X(w-y)$ is $0$ once $y>w$, so the upper limit is $w$.',
  figSol:()=>{ const fX = t=> t<0 ? 0 : Math.exp(-t), fY = t=> t>0 && t<2 ? 0.5 : 0; return row(
    figO({ fx:fY, fy:fX, w:1, brkx:[0,2], brky:[0], ov:[0,1], xr:[-0.6,3], yr:[0,1.2], xticks:[0,1,2], yticks:[0,0.5,1], xlabel:'y\\ (\\text{s})' },
      [['in','$f_Y(y)$'],['out','$f_X(1-y)$','dash'],['h','product']], 'tr'),
    figPdf({ f:t=> t<0 ? 0 : t<=2 ? (1-Math.exp(-t))/2 : (Math.exp(2)-1)*Math.exp(-t)/2, brk:[0,2], shade:[{a:0, b:1, key:'h'}, {a:3, b:9}],
      xr:[-0.4,7], yr:[0,0.6], xticks:[0,1,2,3,5,7], yticks:[0,0.2,0.4], xlabel:'w\\ (\\text{s})', ylabel:'f_W(w)',
      legend:[['h','$P(W\\le1)\\approx0.1839$'],['out','$P(W>3)\\approx0.1590$']], at:'tr' })); } },

{ id:'D6-30', module:'M6', type:'conv', src:'YG P6.1.3',
  stem:'A game uses two loaded spinners. Spinner A shows $X\\in\\{1,2,3\\}$ with $P_X=(0.2,0.5,0.3)$. Spinner B shows $Y\\in\\{1,2,3,4\\}$ with $P_Y=(0.1,0.4,0.4,0.1)$. The spins are independent, and the score is $W=X+Y$.',
  parts:['Find the range of $W$, and write $P_W(w)$ as a convolution sum.',
         'Find the PMF $P_W(w)$, and draw it as stems.',
         'Find $E[W]$, and compare it with $E[X]+E[Y]$.',
         'Find $P(W\\ge6)$.'],
  sol:'<b>Given.</b> $P_X=(0.2,0.5,0.3)$ on $1,2,3$ and $P_Y=(0.1,0.4,0.4,0.1)$ on $1,2,3,4$, independent. $W=X+Y$.<br>'
     +'<b>Find.</b> The range, $P_W$, $E[W]$ and $P(W\\ge6)$.<br>'
     +'<b>Method.</b> For independent integer-valued variables, $P_W(w)=\\sum_kP_X(k)P_Y(w-k)$. Keep only the $k$ in $\\{1,2,3\\}$ with $w-k$ in $\\{1,2,3,4\\}$.<br>'
     +'<b>Solution — (a).</b> $W$ runs from $1+1=2$ to $3+4=7$, so $S_W=\\{2,3,4,5,6,7\\}$, and'
     +'$$P_W(w)=\\sum_{k=1}^{3}P_X(k)\\,P_Y(w-k)$$'
     +'with $P_Y(w-k)=0$ when $w-k$ is outside $\\{1,2,3,4\\}$.<br>'
     +'<b>Solution — (b).</b> The terms for each $w$:'
     +'$$\\begin{aligned}P_W(2)&=0.2(0.1)=0.02\\\\P_W(3)&=0.2(0.4)+0.5(0.1)=0.13\\\\P_W(4)&=0.2(0.4)+0.5(0.4)+0.3(0.1)=0.31\\\\P_W(5)&=0.2(0.1)+0.5(0.4)+0.3(0.4)=0.34\\\\P_W(6)&=0.5(0.1)+0.3(0.4)=0.17\\\\P_W(7)&=0.3(0.1)=0.03\\end{aligned}$$'
     +'The figure draws them as stems.<br>'
     +'<b>Solution — (c).</b> A sum against $P_W$:'
     +'$$\\begin{aligned}E[W]&=2(0.02)+3(0.13)+4(0.31)+5(0.34)+6(0.17)+7(0.03)\\\\&=0.04+0.39+1.24+1.70+1.02+0.21=4.6\\end{aligned}$$'
     +'For the inputs, $E[X]=0.2+1.0+0.9=2.1$ and $E[Y]=0.1+0.8+1.2+0.4=2.5$. So $E[W]=2.1+2.5$, as linearity requires.<br>'
     +'<b>Solution — (d).</b> Add the last two values:'
     +'$$P(W\\ge6)=0.17+0.03=0.2$$<br>'
     +'<b>Check.</b> $P_W$ adds to $0.02+0.13+0.31+0.34+0.17+0.03=1$. The pairs with $x+y\\ge6$ are $(2,4)$, $(3,3)$ and $(3,4)$, with $0.05+0.12+0.03=0.20$, as in (d).',
  err:'In (b), giving $P_Y(w-k)$ a positive value for $k=2,3$ at $w=2$, where $w-k$ lies outside $\\{1,2,3,4\\}$. Only $k=1$ contributes, so $P_W(2)=0.02$.',
  figSol:()=>row(
    figT({ xs:[1,2,3], ys:[1,2,3,4], cells:[['0.02','0.08','0.08','0.02'],['0.05','0.20','0.20','0.05'],['0.03','0.12','0.12','0.03']], cw:78, ch:56, hw:100,
      key:(i,j)=> (i+1)+(j+1)>=6 ? 'out' : null }),
    figP({ xs:[2,3,4,5,6,7], ps:[0.02,0.13,0.31,0.34,0.17,0.03], labs:true, pl:['0.02','0.13','0.31','0.34','0.17','0.03'],
      key:w=> w>=6 ? 'out' : null, xr:[1.2,7.8], yr:[0,0.44], yticks:[0,0.1,0.2,0.3], xlabel:'w', ylabel:'P_W(w)' })) },
]);

/* ======================================================================
   The scene that carries them.
   ====================================================================== */
window.DRILL_M6 = [

{ id:'m6-drill', module:'M6', nav:'Module 6 · practice questions',
  title:'Module 6 — practice questions',
  objective:'Thirty open-ended questions with worked solutions on derived random variables. They cover the PMF of a function of two discrete variables and the CDF method for one variable. They also cover functions of two continuous variables, the maximum and the minimum, and the PDF of a sum.',
  keywords:'practice questions module 6 derived random variable function of random variables pmf cdf method pdf maximum minimum ratio product sum convolution',
  steps:0, blocks:[
  {t:'eyebrow', text:'Module 6 · Practice D6-01 … D6-30'},
  {t:'title', text:'Practice questions'},
  {t:'small', html:'Work each question before opening its solution. Find the range of $W$ first. Then write the event $\\{W\\le w\\}$ as an event about the inputs, find $F_W$ piece by piece, and differentiate. Check that $F_W$ has no jump and that $f_W$ has area one.'},
  {t:'rule', short:true},
  {t:'drill', module:'M6'}
]}

];
})();
