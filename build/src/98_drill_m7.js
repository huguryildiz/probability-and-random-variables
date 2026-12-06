/* ==========================================================================
   Practice questions — Module 7.

   Thirty questions in the form of midterm and final examination questions
   on conditional probability models. Each one is a statement and three or
   four lettered parts, and each worked solution carries a figure that shows
   the answer: the PMF or PDF with the event coloured and the conditional
   model drawn beside it, the support with the event or the slab shaded, the
   conditional density on its support, or the curve of a conditional mean
   with the density of the conditioning variable under it. The worked
   solution is hidden until the reader asks for it.

   The three examination shapes are D7-07, D7-19 and D7-20. Every number a
   solution states is re-derived by an independent route in
   verify/drills_m7.py.

   Section of each question:
     7.1 conditioning a random variable by an event          D7-01 … D7-06
     7.2 conditional expected value given an event           D7-07 … D7-12
     7.3 conditioning two random variables by an event       D7-13 … D7-18
     7.4 conditioning by a random variable                   D7-19 … D7-24
     7.5 conditional expected value given a random variable  D7-25 … D7-30

   Every solution makes the same four moves: the event (or the value Y = y)
   and its probability (or density), the model restricted to it, the
   division, and the checks. Every region probability is a double integral
   with the inner variable named on its limits. No integration by parts is
   used: a mean comes from a polynomial or exponential integral, from a
   substitution, or from a known family mean.

   Colour roles: the support takes no event colour; the event or the slab
   C.h; the conditional model and the computed probability C.out; X C.in and
   Y C.mid; values outside the event are muted.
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
/* each panel is its own figure, so the phone rule for an in-plot legend reaches it */
const panel = (svg, lg) => `<figure class="fig" style="position:relative;margin:0">${svg}${lg||''}</figure>`;
/* panels side by side: stacked on a phone, a grid in the printed editions */
const row = (...ps) => `<div class="dr-pair figrow ${ps.length===3 ? 'three' : 'two'}">${ps.map(p=>`<div>${p}</div>`).join('')}</div>`;

/* a region of the plane (PFIG.region) */
const figR = (o, lg, at) => panel(PFIG.region(Object.assign({ w:520, h:420 }, o)), lg ? legend(lg, at) : '');
/* a joint PMF table (PFIG.ptable) */
const figT = o => panel(PFIG.ptable(o));
/* a PMF as stems (PFIG.pmf) */
const figP = (o, lg, at) => panel(PFIG.pmf(Object.assign({ w:520, h:360 }, o)), lg ? legend(lg, at) : '');
/* a joint PMF as labelled points (PFIG.joint) */
const figJ = (o, lg, at) => panel(PFIG.joint(Object.assign({ w:520, h:420 }, o)), lg ? legend(lg, at) : '');
/* a sampled curve on the axes a, between x0 and x1 */
const curve = (a, f, x0, x1, key, dash) => {
  const pts = []; for(let i=0;i<=400;i++){ const x = x0 + (x1-x0)*i/400; pts.push([x, f(x)]); }
  a.poly(pts, { color:C[key], dash });
};
/* one density, with an optional second curve f2 (dashed, o.key2 or C.out) drawn
   over [o.a2, o.b2] only, so a conditional density shows its own support */
function figPdf(o){
  const ex = o.extra, { pdf } = PFIG;
  const svg = pdf(Object.assign({ w:520, h:360 }, o, { extra:a=>{
    if(o.f2){
      const lo = o.a2 != null ? o.a2 : o.xr[0], hi = o.b2 != null ? o.b2 : o.xr[1];
      const cuts = [lo, ...(o.brk2 || []).filter(b => b > lo && b < hi), hi];
      /* each piece of the second curve is drawn on its own, so a gap stays a gap */
      for(let k=0;k<cuts.length-1;k++) if(!o.skip2 || !o.skip2(k)) curve(a, o.f2, cuts[k]+1e-9, cuts[k+1]-1e-9, o.key2 || 'out', '8 5');
    }
    if(ex) ex(a); } }));
  return panel(svg, o.legend ? legend(o.legend, o.at) : '');
}
/* a dashed vertical mark at x */
const vmark = (a, x, key) => a.vline(x, { color:C[key || 'h'], dash:'5 4', width:1.6, opacity:1 });
/* the axes skip the number at the origin, which here is a value of the variable */
const Z0 = a => a.note(0, 0, '0', {tex:true, anchor:'middle', color:C.muted, fs:14, dy:20});
/* tick labels written as fractions or names: pairs [value, text] */
const tickNames = list => v => { const t = list.find(([x])=> Math.abs(x - v) < 1e-9); return t ? t[1] : ''; };

/* ======================================================================
   The taxonomy: the question types of this module.
   ====================================================================== */
CONTENT.DRILLTYPES.M7 = [
  { k:'cev', name:'A random variable given an event',
    asks:'A PMF, a CDF or a PDF is given, with an event $B$. Find $P(B)$, the conditional model, a conditional probability, or a model built from a partition.',
    method:['Find $P(B)$: the total of the model over the event. It must be positive.',
            'Keep the model on $B$, set it to $0$ elsewhere, and divide by $P(B)$.',
            'Check that the conditional model adds up or integrates to $1$.'],
    go:'m7-event' },

  { k:'cex', name:'The conditional mean and variance given an event',
    asks:'Find $E[X\\mid B]$, $E[X^2\\mid B]$ and $\\operatorname{Var}[X\\mid B]$, or $E[X]$ from the means of a partition.',
    method:['Find the conditional model $P_{X|B}$ or $f_{X|B}$ first.',
            '$E[X\\mid B]$ and $E[X^2\\mid B]$ are sums or integrals against it, and $\\operatorname{Var}[X\\mid B]=E[X^2\\mid B]-(E[X\\mid B])^2$.',
            'For a partition, $E[X]=\\sum_iE[X\\mid B_i]P(B_i)$, with the weights $P(B_i)$.'],
    go:'m7-ev-def' },

  { k:'cjoint', name:'Two random variables given an event',
    asks:'A joint PMF or PDF is given, with an event $B$ in the plane. Find $P(B)$, the conditional joint model, its marginals and conditional means.',
    method:['Draw $B$ inside the support, and find $P(B)$ as a sum over cells or a double integral.',
            'The conditional joint model is the joint model on $B$ divided by $P(B)$.',
            'Marginals and means come from it as from any joint model.'],
    go:'m7-joint-event' },

  { k:'crv', name:'One random variable given another',
    asks:'Find a marginal, the conditional PMF or PDF at a value $Y=y$, and a probability under it.',
    method:['Find $P_Y(y)$ or $f_Y(y)$ at the value. It must be positive.',
            'Take the row or the slice of the joint model at $Y=y$ and divide it by that number.',
            'The joint model is also $f_{Y|X}f_X$: a conditional model times a marginal.'],
    go:'m7-by-rv' },

  { k:'citer', name:'The conditional mean given a random variable',
    asks:'Find $E[X\\mid Y=y]$ as a function of $y$, then $E[X]$ by iterated expectation, and a second moment.',
    method:['$E[X\\mid Y=y]$ is the mean of the conditional model at $Y=y$.',
            '$E[X]=E[E[X\\mid Y]]$: weight $E[X\\mid Y=y]$ by $P_Y(y)$ or $f_Y(y)$.',
            'The same holds for $E[X^2]$, and then $\\operatorname{Var}[X]=E[X^2]-(E[X])^2$.'],
    go:'m7-ev-given-rv' }
];

/* ======================================================================
   The questions.
   ====================================================================== */
CONTENT.DRILL = CONTENT.DRILL.concat([

/* ---- 7.1 conditioning a random variable by an event --------------------- */

{ id:'D7-01', module:'M7', type:'cev',
  stem:'A clinic records the change $X$ in the number of people in its waiting room during one hour. The CDF of $X$ is'
     +'$$F_X(x)=\\begin{cases}0, & x<-2\\\\0.15, & -2\\le x<0\\\\0.40, & 0\\le x<1\\\\0.75, & 1\\le x<4\\\\1, & x\\ge4\\end{cases}$$'
     +'Let $B=\\{X>0\\}$ be the event that the room fills up during the hour.',
  parts:['Find the PMF $P_X(x)$.',
         'Find $P(B)$ and the conditional PMF $P_{X|B}(x)$.',
         'Find the conditional CDF $F_{X|B}(x)$.',
         'Find $P(X\\le2\\mid B)$.'],
  sol:'<b>Given.</b> The CDF $F_X$ above, and $B=\\{X>0\\}$.<br>'
     +'<b>Find.</b> $P_X$, $P(B)$, $P_{X|B}$, $F_{X|B}$ and $P(X\\le2\\mid B)$.<br>'
     +'<b>Method.</b> $X$ is discrete: its values are where $F_X$ jumps, and the jump heights are the probabilities. $B$ is written through $X$ alone, so $P_{X|B}(x)=P_X(x)/P(B)$ for $x$ in $B$, and $0$ elsewhere.<br>'
     +'<b>Solution — (a).</b> The jumps sit at $x=-2$, $0$, $1$ and $4$. Each height is the value after the jump minus the value before it:'
     +'$$\\begin{aligned}P_X(-2)&=0.15-0=0.15\\\\P_X(0)&=0.40-0.15=0.25\\\\P_X(1)&=0.75-0.40=0.35\\\\P_X(4)&=1-0.75=0.25\\end{aligned}$$'
     +'and $P_X(x)=0$ at every other $x$.<br>'
     +'<b>Solution — (b).</b> The values of $X$ in $B$ are $1$ and $4$. Add their probabilities:'
     +'$$P(B)=P_X(1)+P_X(4)=0.35+0.25=0.60=\\frac35$$'
     +'This is positive, so the conditional PMF exists. Divide each kept value by $P(B)$:'
     +'$$P_{X|B}(1)=\\frac{0.35}{0.60}=\\frac{7}{12},\\qquad P_{X|B}(4)=\\frac{0.25}{0.60}=\\frac{5}{12}$$'
     +'and $P_{X|B}(x)=0$ for every other $x$.<br>'
     +'<b>Solution — (c).</b> Add the conditional PMF up to $x$:'
     +'$$F_{X|B}(x)=\\begin{cases}0, & x<1\\\\\\tfrac{7}{12}, & 1\\le x<4\\\\1, & x\\ge4\\end{cases}$$<br>'
     +'<b>Solution — (d).</b> Read the conditional CDF at the point $2$, which lies between $1$ and $4$:'
     +'$$P(X\\le2\\mid B)=F_{X|B}(2)=\\frac{7}{12}$$<br>'
     +'<b>Check.</b> The conditional PMF adds to $\\tfrac{7}{12}+\\tfrac{5}{12}=\\tfrac{12}{12}=1$. By the definition of a conditional probability, $\\{X\\le2\\}\\cap B=\\{X=1\\}$, so'
     +'$$P(X\\le2\\mid B)=\\frac{P(X=1)}{P(B)}=\\frac{0.35}{0.60}=\\frac{7}{12}$$'
     +'This is the value of (d).',
  err:'In (b), keeping $0.35$ and $0.25$ as the conditional PMF. They add to $0.60$, not to $1$. Divide each by $P(B)=0.60$.',
  figSol:()=>row(
    figP({ xs:[-2,0,1,4], ps:[0.15,0.25,0.35,0.25], labs:true, pl:['0.15','0.25','0.35','0.25'],
      key:x=> x>0 ? 'h' : 'muted', xr:[-2.8,4.8], yr:[0,0.46], yticks:[], xlabel:'x', ylabel:'P_X(x)', extra:Z0 },
      [['h','$B=\\{X>0\\}$','dot']], 'tl'),
    figP({ xs:[1,4], ps:[7/12,5/12], labs:true, pl:['\\tfrac{7}{12}','\\tfrac{5}{12}'],
      key:()=> 'out', xr:[-2.8,4.8], xticks:[-2,0,1,4], yr:[0,0.78], yticks:[], xlabel:'x', ylabel:'P_{X|B}(x)', extra:Z0 },
      [['out','$P_{X|B}(x)$','dot']], 'tl')) },

{ id:'D7-02', module:'M7', type:'cev',
  stem:'An inspector opens a crate of five bottles of juice. Each bottle is underfilled with probability $0.3$, independently of the others. Let $X$ be the number of underfilled bottles, so $X$ is binomial $(5,0.3)$. The crate is sent back when $B=\\{X\\ge1\\}$ occurs.',
  parts:['Find $P(B)$.',
         'Find the conditional PMF $P_{X|B}(x)$ for $x=1,\\dots,5$.',
         'Find $P(X\\ge3\\mid B)$.',
         'Find $P(X\\ge3)$, and explain why it is smaller than the answer to (c).'],
  sol:'<b>Given.</b> $P_X(x)=\\binom5x(0.3)^x(0.7)^{5-x}$ for $x=0,\\dots,5$, and $B=\\{X\\ge1\\}$.<br>'
     +'<b>Find.</b> $P(B)$, $P_{X|B}$, $P(X\\ge3\\mid B)$ and $P(X\\ge3)$.<br>'
     +'<b>Method.</b> $B$ is written through $X$, so the conditional PMF is $P_X(x)/P(B)$ on $x=1,\\dots,5$. The complement gives $P(B)$ in one step.<br>'
     +'<b>Solution — (a).</b> $B$ fails only when no bottle is underfilled:'
     +'$$P(B)=1-P_X(0)=1-0.7^5=1-0.16807=0.83193\\approx0.8319$$<br>'
     +'<b>Solution — (b).</b> The binomial PMF on $B$:'
     +'$$\\begin{aligned}P_X(1)&=5(0.3)(0.7)^4=0.36015\\\\P_X(2)&=10(0.3)^2(0.7)^3=0.3087\\\\P_X(3)&=10(0.3)^3(0.7)^2=0.1323\\\\P_X(4)&=5(0.3)^4(0.7)=0.02835\\\\P_X(5)&=0.3^5=0.00243\\end{aligned}$$'
     +'Divide each by $P(B)=0.83193$:'
     +'$$\\begin{aligned}P_{X|B}(1)&=\\frac{0.36015}{0.83193}\\approx0.4329\\\\P_{X|B}(2)&=\\frac{0.3087}{0.83193}\\approx0.3711\\\\P_{X|B}(3)&=\\frac{0.1323}{0.83193}\\approx0.1590\\\\P_{X|B}(4)&=\\frac{0.02835}{0.83193}\\approx0.03408\\\\P_{X|B}(5)&=\\frac{0.00243}{0.83193}\\approx0.002921\\end{aligned}$$<br>'
     +'<b>Solution — (c).</b> Add the conditional PMF from $3$ up, with the exact numerators:'
     +'$$P(X\\ge3\\mid B)=\\frac{0.1323+0.02835+0.00243}{0.83193}=\\frac{0.16308}{0.83193}\\approx0.1960$$<br>'
     +'<b>Solution — (d).</b> Without the condition:'
     +'$$P(X\\ge3)=0.1323+0.02835+0.00243=0.16308\\approx0.1631$$'
     +'The event $\\{X\\ge3\\}$ lies inside $B$, so $P(X\\ge3\\mid B)=P(X\\ge3)/P(B)$. Dividing by $P(B)<1$ makes it larger.<br>'
     +'<b>Check.</b> The five kept values add to $0.36015+0.3087+0.1323+0.02835+0.00243=0.83193$. This is $P(B)$, so after the division they add to $1$.',
  err:'In (b), taking the binomial value $P_X(1)=0.36015$ as $P_{X|B}(1)$. The kept values add to $0.83193$, so each must be divided by $P(B)$.',
  figSol:()=>row(
    figP({ xs:[0,1,2,3,4,5], ps:[0.16807,0.36015,0.3087,0.1323,0.02835,0.00243],
      key:x=> x>=1 ? 'h' : 'muted', xr:[-0.7,5.7], yr:[0,0.52], yticks:[0,0.2,0.4], xlabel:'x', ylabel:'P_X(x)', extra:Z0 },
      [['h','$B=\\{X\\ge1\\}$','dot']], 'tr'),
    figP({ xs:[1,2,3,4,5], ps:[0.4329,0.3711,0.1590,0.03408,0.002921], labs:true, pl:['0.4329','0.3711','0.1590','',''],
      key:x=> x>=3 ? 'out' : 'h', xr:[-0.7,5.7], xticks:[0,1,2,3,4,5], yr:[0,0.56], yticks:[0,0.2,0.4], xlabel:'x', ylabel:'P_{X|B}(x)', extra:Z0 },
      [['h','$P_{X|B}(x)$','dot'],['out','$P(X\\ge3\\mid B)\\approx0.1960$','dot']], 'tr')) },

{ id:'D7-03', module:'M7', type:'cev',
  stem:'A van needs $X$ hours to unload at a warehouse. The PDF of $X$ is $f_X(x)=\\tfrac{2(3-x)}{9}$ for $0\\le x\\le3$, and $0$ elsewhere. A manager studies only the days on which $B=\\{1\\le X\\le2\\}$ occurs.',
  parts:['Find $P(B)$.',
         'Find the conditional PDF $f_{X|B}(x)$, and check that its area is $1$.',
         'Find the conditional CDF $F_{X|B}(x)$.',
         'Find $P(X>1.5\\mid B)$.'],
  sol:'<b>Given.</b> $f_X(x)=\\tfrac{2(3-x)}{9}$ on $[0,3]$, and $B=\\{1\\le X\\le2\\}$.<br>'
     +'<b>Find.</b> $P(B)$, $f_{X|B}$, $F_{X|B}$ and $P(X>1.5\\mid B)$.<br>'
     +'<b>Method.</b> $B$ is an interval of values of $X$. So $f_{X|B}=f_X/P(B)$ on $[1,2]$, and $0$ elsewhere.<br>'
     +'<b>Solution — (a).</b> Integrate the PDF over $B$. An antiderivative of $3-x$ is $3x-\\tfrac{x^2}2$:'
     +'$$\\begin{aligned}P(B)&=\\int_1^2\\frac{2(3-x)}{9}\\,dx=\\frac29\\Big[3x-\\frac{x^2}2\\Big]_1^2\\\\&=\\frac29\\left((6-2)-\\left(3-\\frac12\\right)\\right)\\\\&=\\frac29\\cdot\\frac32=\\frac13\\end{aligned}$$<br>'
     +'<b>Solution — (b).</b> $P(B)>0$, so divide the PDF on $[1,2]$ by $\\tfrac13$:'
     +'$$f_{X|B}(x)=\\frac{2(3-x)/9}{1/3}=\\frac{2(3-x)}{3},\\qquad 1\\le x\\le2$$'
     +'and $0$ elsewhere. Its area is'
     +'$$\\int_1^2\\frac{2(3-x)}{3}\\,dx=\\frac23\\Big[3x-\\frac{x^2}2\\Big]_1^2=\\frac23\\cdot\\frac32=1$$<br>'
     +'<b>Solution — (c).</b> For $1\\le x\\le2$, integrate the conditional PDF from $1$ to $x$:'
     +'$$\\begin{aligned}F_{X|B}(x)&=\\int_1^x\\frac{2(3-t)}{3}\\,dt=\\frac23\\Big[3t-\\frac{t^2}2\\Big]_1^x\\\\&=\\frac23\\left(3x-\\frac{x^2}2-\\frac52\\right)\\\\&=2x-\\frac{x^2}3-\\frac53\\end{aligned}$$'
     +'and $F_{X|B}(x)=0$ for $x<1$, $F_{X|B}(x)=1$ for $x>2$.<br>'
     +'<b>Solution — (d).</b> Through the complement, at $x=1.5$:'
     +'$$\\begin{aligned}P(X>1.5\\mid B)&=1-F_{X|B}(1.5)=1-\\left(3-\\frac34-\\frac53\\right)\\\\&=1-\\frac{36-9-20}{12}=1-\\frac{7}{12}=\\frac{5}{12}\\end{aligned}$$<br>'
     +'<b>Check.</b> At $x=2$ the CDF of (c) gives $4-\\tfrac43-\\tfrac53=1$, so it has no jump there. By the definition of a conditional probability, with $\\tfrac{27}{8}=3(1.5)-\\tfrac{1.5^2}2$:'
     +'$$\\begin{aligned}P(1.5<X\\le2)&=\\frac29\\Big[3x-\\frac{x^2}2\\Big]_{1.5}^{2}=\\frac29\\left(4-\\frac{27}{8}\\right)=\\frac29\\cdot\\frac58=\\frac{5}{36}\\\\P(X>1.5\\mid B)&=\\frac{5/36}{1/3}=\\frac{15}{36}=\\frac{5}{12}\\end{aligned}$$',
  err:'In (b), keeping $f_X(x)=\\tfrac{2(3-x)}{9}$ on $[1,2]$ as the conditional PDF. Its area there is $P(B)=\\tfrac13$, not $1$.',
  figSol:()=>row(
    figPdf({ f:t=> t>=0 && t<=3 ? 2*(3-t)/9 : 0, brk:[0,3], shade:[{a:1, b:2, key:'h'}],
      xr:[-0.4,3.5], yr:[0,0.95], xticks:[0,1,2,3], yticks:[0,0.25,0.5,0.75], xlabel:'x\\ (\\text{h})', ylabel:'f_X(x)',
      f2:t=> 2*(3-t)/3, a2:1, b2:2,
      extra:a=>{ vmark(a, 1, 'h'); vmark(a, 2, 'h'); },
      legend:[['h','$P(B)=\\tfrac13$'],['out','$f_{X|B}(x)$','dash']], at:'tr' }),
    figPdf({ f:t=> t>=1 && t<=2 ? 2*(3-t)/3 : 0, brk:[1,2], key:'out', shade:[{a:1.5, b:2}],
      xr:[-0.4,3.5], yr:[0,1.6], xticks:[0,1,1.5,2,3], yticks:[0,0.5,1,1.5], xlabel:'x\\ (\\text{h})', ylabel:'f_{X|B}(x)',
      legend:[['out','$P(X>1.5\\mid B)=\\tfrac{5}{12}$']], at:'tr' })) },

{ id:'D7-04', module:'M7', type:'cev',
  stem:'An online shop ships each parcel in $N$ days. One fifth of the parcels are express. For an express parcel, $N$ is uniform on $\\{1,2\\}$. For a standard parcel, $N$ is uniform on $\\{2,3,4,5\\}$. Let $E$ be the event that a parcel is express.',
  parts:['Find the PMF $P_N(n)$ by the partition theorem.',
         'Let $B=\\{N\\le3\\}$. Find $P(B)$ and the conditional PMF $P_{N|B}(n)$.',
         'Find $P(E\\mid N\\le3)$, the probability that a parcel that arrives within three days is express.'],
  sol:'<b>Given.</b> $P(E)=0.2$ and $P(E^c)=0.8$. $P_{N|E}(n)=\\tfrac12$ for $n=1,2$, and $P_{N|E^c}(n)=\\tfrac14$ for $n=2,3,4,5$.<br>'
     +'<b>Find.</b> $P_N$, $P(B)$, $P_{N|B}$ and $P(E\\mid B)$.<br>'
     +'<b>Method.</b> $E$ and $E^c$ form a partition. The partition theorem gives $P_N(n)=P_{N|E}(n)P(E)+P_{N|E^c}(n)P(E^c)$. Then $B$ is written through $N$, so $P_{N|B}=P_N/P(B)$ on $B$.<br>'
     +'<b>Solution — (a).</b> Each value of $n$ in turn:'
     +'$$\\begin{aligned}P_N(1)&=\\tfrac12(0.2)+0(0.8)=0.1\\\\P_N(2)&=\\tfrac12(0.2)+\\tfrac14(0.8)=0.1+0.2=0.3\\\\P_N(n)&=0(0.2)+\\tfrac14(0.8)=0.2,\\qquad n=3,4,5\\end{aligned}$$<br>'
     +'<b>Solution — (b).</b> $B$ holds the values $1$, $2$ and $3$:'
     +'$$P(B)=0.1+0.3+0.2=0.6=\\frac35$$'
     +'This is positive. Divide each kept value by it:'
     +'$$P_{N|B}(1)=\\frac{0.1}{0.6}=\\frac16,\\qquad P_{N|B}(2)=\\frac{0.3}{0.6}=\\frac12,\\qquad P_{N|B}(3)=\\frac{0.2}{0.6}=\\frac13$$'
     +'and $P_{N|B}(n)=0$ for $n=4,5$.<br>'
     +'<b>Solution — (c).</b> An express parcel always has $N\\le2$, so $P(B\\mid E)=1$. By the definition of a conditional probability:'
     +'$$P(E\\mid B)=\\frac{P(E\\cap B)}{P(B)}=\\frac{P(B\\mid E)P(E)}{P(B)}=\\frac{1\\cdot0.2}{0.6}=\\frac13$$<br>'
     +'<b>Check.</b> $P_N$ adds to $0.1+0.3+3(0.2)=1$, and $P_{N|B}$ adds to $\\tfrac16+\\tfrac12+\\tfrac13=1$. A standard parcel has $N\\le3$ for two of its four values, so'
     +'$$P(E^c\\mid B)=\\frac{\\tfrac24(0.8)}{0.6}=\\frac{0.4}{0.6}=\\frac23$$'
     +'and $\\tfrac13+\\tfrac23=1$.',
  err:'In (a), averaging the two conditional PMFs with equal weights, which gives $P_N(2)=\\tfrac12\\left(\\tfrac12+\\tfrac14\\right)=\\tfrac38$. The weights are $P(E)=0.2$ and $P(E^c)=0.8$.',
  figSol:()=>row(
    figP({ xs:[1,2,3,4,5], ps:[0.1,0.3,0.2,0.2,0.2], labs:true, pl:['0.1','0.3','0.2','0.2','0.2'],
      key:n=> n<=3 ? 'h' : 'muted', xr:[0.3,5.7], yr:[0,0.42], yticks:[], xlabel:'n\\ (\\text{days})', ylabel:'P_N(n)' },
      [['h','$B=\\{N\\le3\\}$','dot']], 'tr'),
    figP({ xs:[1,2,3], ps:[1/6,1/2,1/3], labs:true, pl:['\\tfrac16','\\tfrac12','\\tfrac13'],
      key:()=> 'out', xr:[0.3,5.7], xticks:[1,2,3,4,5], yr:[0,0.72], yticks:[], xlabel:'n\\ (\\text{days})', ylabel:'P_{N|B}(n)' },
      [['out','$P_{N|B}(n)$','dot']], 'tr')) },

{ id:'D7-05', module:'M7', type:'cev',
  stem:'A noise meter in a city is wired with probability $0.55$ and wireless with probability $0.45$. A wired meter gives a reading $X$, in dB, that is Gaussian $(80,6)$. A wireless meter gives a reading that is Gaussian $(62,5)$. Use the table of $\\Phi$, the CDF of a standard Gaussian $Z$, and $Q(z)=P(Z>z)=1-\\Phi(z)$.',
  parts:['Write the PDF $f_X(x)$ by the partition theorem.',
         'Find $P(X<68)$.',
         'Find $P(\\text{wired}\\mid X<68)$.',
         'Find $P(\\text{wireless}\\mid X<68)$, and check that the two answers add to $1$.'],
  sol:'<b>Given.</b> Wired ($W$) with $P(W)=0.55$ and $X$ Gaussian $(80,6)$. Wireless ($W^c$) with $P(W^c)=0.45$ and $X$ Gaussian $(62,5)$.<br>'
     +'<b>Find.</b> $f_X$, $P(X<68)$ and the two conditional probabilities of the meter type.<br>'
     +'<b>Method.</b> $W$ and $W^c$ form a partition, so the PDF and every probability of $X$ are weighted sums. The type given the reading is a conditional probability of an event.<br>'
     +'<b>Solution — (a).</b> With $f_{X|W}$ and $f_{X|W^c}$ the two Gaussian PDFs:'
     +'$$f_X(x)=0.55\\,f_{X|W}(x)+0.45\\,f_{X|W^c}(x)$$'
     +'$$f_X(x)=\\frac{0.55}{6\\sqrt{2\\pi}}e^{-(x-80)^2/72}+\\frac{0.45}{5\\sqrt{2\\pi}}e^{-(x-62)^2/50}$$<br>'
     +'<b>Solution — (b).</b> Standardise $68$ in each case. For a wired meter, $z=\\tfrac{68-80}{6}=-2.00$. For a wireless meter, $z=\\tfrac{68-62}{5}=1.20$. The table gives $\\Phi(2.00)=0.97725$ and $\\Phi(1.20)=0.8849$:'
     +'$$P(X<68\\mid W)=\\Phi(-2.00)=Q(2.00)=1-0.97725=0.02275$$'
     +'$$P(X<68\\mid W^c)=\\Phi(1.20)=0.8849$$'
     +'Weight them by the partition theorem:'
     +'$$\\begin{aligned}P(X<68)&=0.55(0.02275)+0.45(0.8849)\\\\&=0.0125125+0.398205=0.4107175\\approx0.4107\\end{aligned}$$<br>'
     +'<b>Solution — (c).</b> By the definition of a conditional probability:'
     +'$$P(W\\mid X<68)=\\frac{0.55(0.02275)}{P(X<68)}=\\frac{0.0125125}{0.4107175}\\approx0.03046$$<br>'
     +'<b>Solution — (d).</b> In the same way:'
     +'$$P(W^c\\mid X<68)=\\frac{0.398205}{0.4107175}\\approx0.9695$$'
     +'The two numerators add to the denominator, so the answers add to $1$: $0.03046+0.9695\\approx1$.<br>'
     +'<b>Check.</b> A reading below $68$ dB is $2$ standard deviations below the wired mean but above the wireless mean. So such a reading almost always comes from a wireless meter, as (d) says.',
  err:'In (b), using $Q(1.20)$ for the wireless meter. Its mean $62$ lies below $68$, so $P(X<68\\mid W^c)=\\Phi(1.20)$, more than one half.',
  figSol:()=>{ const g = (t, m, s) => Math.exp(-(t-m)*(t-m)/(2*s*s))/(s*Math.sqrt(2*Math.PI));
    const fX = t => 0.55*g(t,80,6) + 0.45*g(t,62,5); return row(
    figPdf({ f:fX, shade:[{a:40, b:68}], xr:[45,100], yr:[0,0.052], xticks:[50,62,68,80,90,100], yticks:[0,0.02,0.04],
      xlabel:'x\\ (\\text{dB})', ylabel:'f_X(x)',
      extra:a=>{ curve(a, t=> 0.55*g(t,80,6), 45, 100, 'mid', '8 5'); curve(a, t=> 0.45*g(t,62,5), 45, 100, 'h', '3 4'); vmark(a, 68, 'h'); },
      legend:[['in','$f_X(x)$'],['mid','$0.55\\,f_{X|W}(x)$','dash'],['h','$0.45\\,f_{X|W^c}(x)$','dash'],['out','$P(X<68)\\approx0.4107$']], at:'tr' }),
    figP({ xs:[1,2], ps:[0.03046,0.9695], labs:true, pl:['0.03046','0.9695'], key:()=> 'out',
      xr:[0.4,2.6], xticks:[1,2], xtickfmt:()=> '', yr:[0,1.2], yticks:[0,0.5,1],
      xlabel:'\\text{meter}', ylabel:'P(\\cdot\\mid X<68)',
      extra:a=>{ a.note(1, 0, '\\text{wired}', {tex:true, anchor:'middle', color:C.muted, fs:15, dy:22});
                 a.note(2, 0, '\\text{wireless}', {tex:true, anchor:'middle', color:C.muted, fs:15, dy:22}); } })); } },

{ id:'D7-06', module:'M7', type:'cev',
  stem:'An agent in a call centre dials numbers until someone answers. Each call is answered with probability $0.2$, independently of the others. Let $N$ be the number of the first answered call, so $P_N(n)=0.2(0.8)^{n-1}$ for $n=1,2,\\dots$ Let $B=\\{N>8\\}$: the first eight calls are not answered.',
  parts:['Find $P(B)$.',
         'Find the conditional PMF $P_{N|B}(n)$.',
         'Let $M=N-8$ be the number of further calls. Find the conditional PMF of $M$ given $B$, and name its family.',
         'Find $P(N>12\\mid B)$.'],
  sol:'<b>Given.</b> $N$ geometric with $p=0.2$: $P_N(n)=0.2(0.8)^{n-1}$ for $n\\ge1$. $B=\\{N>8\\}$.<br>'
     +'<b>Find.</b> $P(B)$, $P_{N|B}$, the conditional PMF of $M=N-8$, and $P(N>12\\mid B)$.<br>'
     +'<b>Method.</b> $B$ is written through $N$, so $P_{N|B}(n)=P_N(n)/P(B)$ for $n\\ge9$. Shifting the values by $8$ gives the PMF of $M$.<br>'
     +'<b>Solution — (a).</b> Sum the PMF over $n\\ge9$. It is a geometric series with first term $0.2(0.8)^8$ and ratio $0.8$:'
     +'$$P(B)=\\sum_{n=9}^{\\infty}0.2(0.8)^{n-1}=\\frac{0.2(0.8)^8}{1-0.8}=0.8^8\\approx0.1678$$'
     +'In words, all of the first eight calls fail.<br>'
     +'<b>Solution — (b).</b> $P(B)>0$. For $n\\ge9$, divide by $0.8^8$:'
     +'$$P_{N|B}(n)=\\frac{0.2(0.8)^{n-1}}{0.8^8}=0.2(0.8)^{n-9},\\qquad n=9,10,\\dots$$'
     +'and $P_{N|B}(n)=0$ for $n\\le8$.<br>'
     +'<b>Solution — (c).</b> $M=m$ is the same event as $N=m+8$. Put $n=m+8$ into (b):'
     +'$$P(M=m\\mid B)=0.2(0.8)^{(m+8)-9}=0.2(0.8)^{m-1},\\qquad m=1,2,\\dots$$'
     +'Given $B$, $M$ is geometric with $p=0.2$ again, the same PMF as $N$. The eight failed calls change nothing.<br>'
     +'<b>Solution — (d).</b> $\\{N>12\\}$ lies inside $B$, so the definition gives'
     +'$$P(N>12\\mid B)=\\frac{P(N>12)}{P(N>8)}=\\frac{0.8^{12}}{0.8^8}=0.8^4=0.4096$$<br>'
     +'<b>Check.</b> The conditional PMF of (b) adds to $\\sum_{n\\ge9}0.2(0.8)^{n-9}=\\tfrac{0.2}{1-0.8}=1$. By (c), $N>12$ given $B$ is $M>4$, four more failed calls: $0.8^4=0.4096$, as in (d).',
  err:'In (b), keeping $0.2(0.8)^{n-1}$ for $n\\ge9$. These values add to $P(B)\\approx0.1678$, so each must be divided by $0.8^8$.',
  figSol:()=>{ const ns = Array.from({length:20}, (_, i)=> i+1), ms = Array.from({length:12}, (_, i)=> i+1); return row(
    figP({ xs:ns, ps:ns.map(n=> 0.2*Math.pow(0.8, n-1)), key:n=> n>=9 ? 'h' : 'muted',
      xr:[0,21], xticks:[1,4,8,9,12,16,20], yr:[0,0.25], yticks:[0,0.1,0.2], xlabel:'n', ylabel:'P_N(n)' },
      [['h','$B=\\{N>8\\}$','dot']], 'tr'),
    figP({ xs:ms, ps:ms.map(m=> 0.2*Math.pow(0.8, m-1)), key:m=> m>4 ? 'out' : 'h',
      xr:[0,13], xticks:[1,4,8,12], yr:[0,0.25], yticks:[0,0.1,0.2], xlabel:'m', ylabel:'P(M=m\\mid B)' },
      [['h','$P(M=m\\mid B)$','dot'],['out','$P(M>4\\mid B)=0.4096$','dot']], 'tr')); } },

/* ---- 7.2 conditional expected value given an event ---------------------- */

{ id:'D7-07', module:'M7', type:'cex', src:'FIN Q4 (a triangular PDF given a middle interval)',
  stem:'The time $X$, in minutes, that a customer waits at a pharmacy counter has the triangular PDF'
     +'$$f_X(x)=\\begin{cases}\\tfrac{x}{6}, & 0\\le x\\le2\\\\\\tfrac{6-x}{12}, & 2\\le x\\le6\\\\0, & \\text{otherwise}\\end{cases}$$'
     +'Let $A=\\{1<X<5\\}$.',
  parts:['Find $P(A)$.',
         'Find the conditional PDF $f_{X|A}(x)$ and $E[X\\mid A]$.',
         'Find $\\operatorname{Var}[X\\mid A]$.',
         'Find $E[X]$ and $\\operatorname{Var}[X]$, and compare them with (b) and (c).'],
  sol:'<b>Given.</b> The triangular PDF above, and $A=\\{1<X<5\\}$.<br>'
     +'<b>Find.</b> $P(A)$, $f_{X|A}$, $E[X\\mid A]$, $\\operatorname{Var}[X\\mid A]$, $E[X]$ and $\\operatorname{Var}[X]$.<br>'
     +'<b>Method.</b> $A$ is an interval of values of $X$. So $f_{X|A}=f_X/P(A)$ on $(1,5)$, and the conditional moments are integrals against $f_{X|A}$. The PDF changes formula at $x=2$, so each integral splits there.<br>'
     +'<b>Solution — (a).</b> Integrate each piece over its part of $(1,5)$:'
     +'$$\\begin{aligned}P(A)&=\\int_1^2\\frac x6\\,dx+\\int_2^5\\frac{6-x}{12}\\,dx=\\Big[\\frac{x^2}{12}\\Big]_1^2+\\frac1{12}\\Big[6x-\\frac{x^2}2\\Big]_2^5\\\\&=\\frac{4-1}{12}+\\frac{1}{12}\\left(\\frac{35}{2}-10\\right)=\\frac{3}{12}+\\frac{15}{24}=\\frac78\\end{aligned}$$<br>'
     +'<b>Solution — (b).</b> $P(A)>0$, so multiply the PDF on $(1,5)$ by $\\tfrac87$:'
     +'$$f_{X|A}(x)=\\begin{cases}\\tfrac87\\cdot\\tfrac x6=\\tfrac{4x}{21}, & 1<x\\le2\\\\\\tfrac87\\cdot\\tfrac{6-x}{12}=\\tfrac{2(6-x)}{21}, & 2\\le x<5\\end{cases}$$'
     +'and $0$ elsewhere. The mean is the integral of $x$ against it:'
     +'$$\\begin{aligned}E[X\\mid A]&=\\int_1^2\\frac{4x^2}{21}\\,dx+\\int_2^5\\frac{2(6x-x^2)}{21}\\,dx\\\\&=\\frac{4}{21}\\Big[\\frac{x^3}3\\Big]_1^2+\\frac{2}{21}\\Big[3x^2-\\frac{x^3}3\\Big]_2^5\\\\&=\\frac4{21}\\cdot\\frac73+\\frac2{21}\\left(\\frac{100}{3}-\\frac{28}{3}\\right)\\\\&=\\frac{28}{63}+\\frac{144}{63}=\\frac{172}{63}\\approx2.730\\ \\text{min}\\end{aligned}$$<br>'
     +'<b>Solution — (c).</b> The second moment against the same PDF:'
     +'$$\\begin{aligned}E[X^2\\mid A]&=\\int_1^2\\frac{4x^3}{21}\\,dx+\\int_2^5\\frac{2(6x^2-x^3)}{21}\\,dx\\\\&=\\frac{4}{21}\\Big[\\frac{x^4}4\\Big]_1^2+\\frac{2}{21}\\Big[2x^3-\\frac{x^4}4\\Big]_2^5\\\\&=\\frac{4}{21}\\cdot\\frac{15}{4}+\\frac{2}{21}\\left(\\frac{375}{4}-12\\right)\\\\&=\\frac{15}{21}+\\frac{327}{42}=\\frac{357}{42}=\\frac{17}{2}\\end{aligned}$$'
     +'$$\\begin{aligned}\\operatorname{Var}[X\\mid A]&=\\frac{17}{2}-\\left(\\frac{172}{63}\\right)^2=\\frac{17}{2}-\\frac{29584}{3969}\\\\&=\\frac{8305}{7938}\\approx1.046\\ \\text{min}^2\\end{aligned}$$<br>'
     +'<b>Solution — (d).</b> The same integrals over the whole support $[0,6]$:'
     +'$$\\begin{aligned}E[X]&=\\Big[\\frac{x^3}{18}\\Big]_0^2+\\frac{1}{12}\\Big[3x^2-\\frac{x^3}3\\Big]_2^6=\\frac49+\\frac{1}{12}\\cdot\\frac{80}{3}=\\frac49+\\frac{20}{9}=\\frac83\\\\E[X^2]&=\\Big[\\frac{x^4}{24}\\Big]_0^2+\\frac{1}{12}\\Big[2x^3-\\frac{x^4}4\\Big]_2^6=\\frac23+8=\\frac{26}{3}\\\\\\operatorname{Var}[X]&=\\frac{26}{3}-\\frac{64}{9}=\\frac{14}{9}\\approx1.556\\end{aligned}$$'
     +'Given $A$, both tails are cut off. The mean moves from $2.667$ to $2.730$, toward the middle of $(1,5)$, and the variance drops from $1.556$ to $1.046$.<br>'
     +'<b>Check.</b> The conditional PDF has area'
     +'$$\\frac{4}{21}\\Big[\\frac{x^2}{2}\\Big]_1^2+\\frac{2}{21}\\Big[6x-\\frac{x^2}2\\Big]_2^5=\\frac{4}{21}\\cdot\\frac32+\\frac{2}{21}\\cdot\\frac{15}{2}=\\frac{6}{21}+\\frac{15}{21}=1$$'
     +'The mean $2.730$ lies between the ends $1$ and $5$ of the conditional support.',
  err:'In (c), integrating $x^2f_X(x)$ over $(1,5)$ without the factor $\\tfrac87$. Every conditional moment uses $f_{X|A}$, so each integral is divided by $P(A)=\\tfrac78$.',
  figSol:()=>{ const fX = t=> t<0 || t>6 ? 0 : t<=2 ? t/6 : (6-t)/12, m = 172/63; return row(
    figPdf({ f:fX, brk:[0,2,6], shade:[{a:1, b:5, key:'h'}], xr:[-0.5,6.6], yr:[0,0.52], xticks:[0,1,2,3,4,5,6], yticks:[0,0.2,0.4],
      xlabel:'x\\ (\\text{min})', ylabel:'f_X(x)', f2:t=> 8/7*fX(t), a2:1, b2:5, brk2:[2],
      extra:a=>{ vmark(a, m, 'out'); },
      legend:[['h','$P(A)=\\tfrac78$'],['out','$f_{X|A}(x)$','dash']], at:'tr' }),
    figPdf({ f:t=> t>1 && t<5 ? 8/7*fX(t) : 0, brk:[1,2,5], key:'out', xr:[-0.5,6.6], yr:[0,0.52], xticks:[0,1,2,3,4,5,6], yticks:[0,0.2,0.4],
      xlabel:'x\\ (\\text{min})', ylabel:'f_{X|A}(x)', extra:a=> vmark(a, m, 'out'),
      legend:[['out','$E[X\\mid A]\\approx2.730$','dash']], at:'tr' })); } },

{ id:'D7-08', module:'M7', type:'cex',
  stem:'The goal difference $X$ (home goals minus away goals) of a football match in a local league has the PMF'
     +'$$\\begin{array}{c|cccccc} x & -2 & -1 & 0 & 1 & 2 & 3\\\\ \\hline P_X(x) & 0.10 & 0.20 & 0.30 & 0.15 & 0.15 & 0.10\\end{array}$$'
     +'Let $B=\\{|X|\\ge2\\}$: the match is decided by two goals or more.',
  parts:['Find $P(B)$ and the conditional PMF $P_{X|B}(x)$.',
         'Find $E[X\\mid B]$.',
         'Find $\\operatorname{Var}[X\\mid B]$.',
         'Find $E[X]$ and $\\operatorname{Var}[X]$, and compare them with (b) and (c).'],
  sol:'<b>Given.</b> The PMF above, and $B=\\{|X|\\ge2\\}$.<br>'
     +'<b>Find.</b> $P(B)$, $P_{X|B}$, $E[X\\mid B]$, $\\operatorname{Var}[X\\mid B]$, $E[X]$ and $\\operatorname{Var}[X]$.<br>'
     +'<b>Method.</b> $B$ is written through $X$: it holds the values $-2$, $2$ and $3$. Divide their probabilities by $P(B)$, then take sums against $P_{X|B}$.<br>'
     +'<b>Solution — (a).</b> Add the kept values:'
     +'$$P(B)=P_X(-2)+P_X(2)+P_X(3)=0.10+0.15+0.10=0.35=\\frac{7}{20}$$'
     +'Divide each by $0.35$:'
     +'$$P_{X|B}(-2)=\\frac{0.10}{0.35}=\\frac27,\\qquad P_{X|B}(2)=\\frac{0.15}{0.35}=\\frac37,\\qquad P_{X|B}(3)=\\frac{0.10}{0.35}=\\frac27$$<br>'
     +'<b>Solution — (b).</b> A sum against $P_{X|B}$:'
     +'$$\\begin{aligned}E[X\\mid B]&=(-2)\\cdot\\frac27+2\\cdot\\frac37+3\\cdot\\frac27\\\\&=-\\frac47+\\frac67+\\frac67=\\frac87\\approx1.143\\end{aligned}$$<br>'
     +'<b>Solution — (c).</b> The second moment, then the variance:'
     +'$$E[X^2\\mid B]=4\\cdot\\frac27+4\\cdot\\frac37+9\\cdot\\frac27=\\frac{8+12+18}{7}=\\frac{38}{7}$$'
     +'$$\\operatorname{Var}[X\\mid B]=\\frac{38}{7}-\\left(\\frac87\\right)^2=\\frac{266-64}{49}=\\frac{202}{49}\\approx4.122$$<br>'
     +'<b>Solution — (d).</b> Sums against $P_X$:'
     +'$$\\begin{aligned}E[X]&=(-2)(0.10)+(-1)(0.20)+0+0.15+2(0.15)+3(0.10)=0.35\\\\E[X^2]&=4(0.10)+0.20+0+0.15+4(0.15)+9(0.10)=2.25\\\\\\operatorname{Var}[X]&=2.25-0.35^2=2.1275\\approx2.128\\end{aligned}$$'
     +'Given $B$, the three middle values are removed. The mean rises from $0.35$ to $1.143$, and the variance nearly doubles.<br>'
     +'<b>Check.</b> The variance of (c) by its definition, with $x-\\tfrac87$ equal to $-\\tfrac{22}{7}$, $\\tfrac67$ and $\\tfrac{13}{7}$:'
     +'$$\\left(\\frac{22}{7}\\right)^2\\frac27+\\left(\\frac67\\right)^2\\frac37+\\left(\\frac{13}{7}\\right)^2\\frac27=\\frac{968+108+338}{343}=\\frac{1414}{343}=\\frac{202}{49}$$',
  err:'In (c), adding $x^2P_X(x)$ over $B$ without dividing by $P(B)$, which gives $1.9$. The conditional second moment is a sum against $P_{X|B}$.',
  figSol:()=>row(
    figP({ xs:[-2,-1,0,1,2,3], ps:[0.10,0.20,0.30,0.15,0.15,0.10], labs:true, pl:['0.10','0.20','0.30','0.15','0.15','0.10'],
      key:x=> Math.abs(x)>=2 ? 'h' : 'muted', xr:[-2.8,3.8], yr:[0,0.4], yticks:[], xlabel:'x', ylabel:'P_X(x)', extra:Z0 },
      [['h','$B=\\{|X|\\ge2\\}$','dot']], 'tl'),
    figP({ xs:[-2,2,3], ps:[2/7,3/7,2/7], labs:true, pl:['\\tfrac27','\\tfrac37','\\tfrac27'],
      key:()=> 'out', xr:[-2.8,3.8], xticks:[-2,-1,0,1,2,3], yr:[0,0.6], yticks:[], xlabel:'x', ylabel:'P_{X|B}(x)',
      extra:a=>{ Z0(a); vmark(a, 8/7, 'out'); } },
      [['out','$E[X\\mid B]=\\tfrac87$','dash']], 'tl')) },

{ id:'D7-09', module:'M7', type:'cex',
  stem:'The time $T$, in hours, that a car stays in a parking space is exponential with mean $6$ h: $f_T(t)=\\tfrac16e^{-t/6}$ for $t\\ge0$. A car has already been parked for $4$ h, so $B=\\{T>4\\}$ has occurred.',
  parts:['Find $P(B)$ and the conditional PDF $f_{T|B}(t)$.',
         'Find $E[T\\mid B]$.',
         'Find $\\operatorname{Var}[T\\mid B]$.',
         'Find $P(T>9\\mid B)$.'],
  sol:'<b>Given.</b> $f_T(t)=\\tfrac16e^{-t/6}$ for $t\\ge0$, and $B=\\{T>4\\}$.<br>'
     +'<b>Find.</b> $P(B)$, $f_{T|B}$, $E[T\\mid B]$, $\\operatorname{Var}[T\\mid B]$ and $P(T>9\\mid B)$.<br>'
     +'<b>Method.</b> $f_{T|B}=f_T/P(B)$ for $t>4$. The substitution $u=t-4$ turns each conditional moment into a moment of an exponential with mean $6$, whose values are known: $E[U]=6$ and $E[U^2]=\\operatorname{Var}[U]+6^2=72$.<br>'
     +'<b>Solution — (a).</b> An antiderivative of $\\tfrac16e^{-t/6}$ is $-e^{-t/6}$:'
     +'$$P(B)=\\int_4^\\infty\\frac16e^{-t/6}\\,dt=\\Big[-e^{-t/6}\\Big]_4^\\infty=e^{-2/3}\\approx0.5134$$'
     +'This is positive. Divide, with $e^{-t/6}/e^{-4/6}=e^{-(t-4)/6}$:'
     +'$$f_{T|B}(t)=\\frac16e^{-(t-4)/6},\\qquad t>4$$'
     +'and $0$ for $t\\le4$. It is the original PDF moved $4$ h to the right.<br>'
     +'<b>Solution — (b).</b> Substitute $u=t-4$: $t=4$ gives $u=0$, $t\\to\\infty$ gives $u\\to\\infty$, and $dt=du$:'
     +'$$\\begin{aligned}E[T\\mid B]&=\\int_4^\\infty t\\,\\frac16e^{-(t-4)/6}\\,dt=\\int_0^\\infty(u+4)\\frac16e^{-u/6}\\,du\\\\&=E[U]+4=6+4=10\\ \\text{h}\\end{aligned}$$<br>'
     +'<b>Solution — (c).</b> The same substitution for the second moment:'
     +'$$\\begin{aligned}E[T^2\\mid B]&=\\int_0^\\infty(u+4)^2\\frac16e^{-u/6}\\,du=E[U^2]+8E[U]+16\\\\&=72+48+16=136\\end{aligned}$$'
     +'$$\\operatorname{Var}[T\\mid B]=136-10^2=36\\ \\text{h}^2$$'
     +'This is the variance of the original exponential.<br>'
     +'<b>Solution — (d).</b> Integrate the conditional PDF from $9$:'
     +'$$P(T>9\\mid B)=\\int_9^\\infty\\frac16e^{-(t-4)/6}\\,dt=\\Big[-e^{-(t-4)/6}\\Big]_9^\\infty=e^{-5/6}\\approx0.4346$$<br>'
     +'<b>Check.</b> The area of $f_{T|B}$ is $\\big[-e^{-(t-4)/6}\\big]_4^\\infty=1$. By the definition, $P(T>9)/P(T>4)=e^{-9/6}/e^{-4/6}=e^{-5/6}$, as in (d). The mean $10$ lies inside the support $t>4$.',
  err:'In (b), giving $E[T\\mid B]=6$, the unconditional mean. Given $T>4$, the time already parked is added: $E[T\\mid B]=4+6=10$ h.',
  figSol:()=>row(
    figPdf({ f:t=> t<0 ? 0 : Math.exp(-t/6)/6, brk:[0], shade:[{a:4, b:40, key:'h'}], xr:[-1,26], yr:[0,0.36], xticks:[0,4,10,16,22], yticks:[0,0.1,0.2,0.3],
      xlabel:'t\\ (\\text{h})', ylabel:'f_T(t)', f2:t=> Math.exp(-(t-4)/6)/6, a2:4, b2:26,
      extra:a=>{ vmark(a, 10, 'out'); a.poly([[4,0],[4,1/6]], { color:C.out, dash:'8 5' }); },
      legend:[['h','$P(B)\\approx0.5134$'],['out','$f_{T|B}(t)$','dash'],['out','$E[T\\mid B]=10$','dot']], at:'tr' }),
    figPdf({ f:t=> t<4 ? 0 : Math.exp(-(t-4)/6)/6, brk:[4], key:'out', shade:[{a:9, b:40}], xr:[-1,26], yr:[0,0.36], xticks:[0,4,9,16,22], yticks:[0,0.1,0.2,0.3],
      xlabel:'t\\ (\\text{h})', ylabel:'f_{T|B}(t)',
      legend:[['out','$P(T>9\\mid B)\\approx0.4346$']], at:'tr' })) },

{ id:'D7-10', module:'M7', type:'cex',
  stem:'A dart lands at a distance $X$, in cm, to the left (negative) or right (positive) of a centre line. The PDF of $X$ is $f_X(x)=\\tfrac{3(4-x^2)}{32}$ for $-2<x<2$, and $0$ elsewhere.',
  parts:['Find $P(X>0)$ and the conditional PDF of $X$ given $X>0$.',
         'Find $E[X\\mid X>0]$ and $\\operatorname{Var}[X\\mid X>0]$.',
         'Let $B=\\{|X|>1\\}$. Find $P(B)$, $E[X\\mid B]$ and $\\operatorname{Var}[X\\mid B]$.',
         'Find $\\operatorname{Var}[X]$, and compare it with the two conditional variances.'],
  sol:'<b>Given.</b> $f_X(x)=\\tfrac{3(4-x^2)}{32}$ on $(-2,2)$. It is an even function: $f_X(-x)=f_X(x)$.<br>'
     +'<b>Find.</b> $P(X>0)$, $f_{X|X>0}$, its mean and variance, $P(B)$, $E[X\\mid B]$, $\\operatorname{Var}[X\\mid B]$ and $\\operatorname{Var}[X]$.<br>'
     +'<b>Method.</b> Each event is a set of values of $X$, so the conditional PDF is $f_X$ divided by the probability of the event, on the event. The moments are polynomial integrals. An antiderivative of $4-x^2$ is $4x-\\tfrac{x^3}3$.<br>'
     +'<b>Solution — (a).</b> Integrate over $(0,2)$:'
     +'$$P(X>0)=\\frac{3}{32}\\Big[4x-\\frac{x^3}3\\Big]_0^2=\\frac{3}{32}\\left(8-\\frac83\\right)=\\frac{3}{32}\\cdot\\frac{16}{3}=\\frac12$$'
     +'$$f_{X|X>0}(x)=\\frac{3(4-x^2)/32}{1/2}=\\frac{3(4-x^2)}{16},\\qquad 0<x<2$$<br>'
     +'<b>Solution — (b).</b> The first and second moments against it:'
     +'$$E[X\\mid X>0]=\\frac{3}{16}\\int_0^2(4x-x^3)\\,dx=\\frac{3}{16}\\Big[2x^2-\\frac{x^4}4\\Big]_0^2=\\frac{3}{16}(8-4)=\\frac34\\ \\text{cm}$$'
     +'$$E[X^2\\mid X>0]=\\frac{3}{16}\\int_0^2(4x^2-x^4)\\,dx=\\frac{3}{16}\\Big[\\frac{4x^3}3-\\frac{x^5}5\\Big]_0^2=\\frac{3}{16}\\cdot\\frac{64}{15}=\\frac45$$'
     +'$$\\operatorname{Var}[X\\mid X>0]=\\frac45-\\left(\\frac34\\right)^2=\\frac{64-45}{80}=\\frac{19}{80}\\ \\text{cm}^2$$<br>'
     +'<b>Solution — (c).</b> $B$ is the two outer pieces $(-2,-1)$ and $(1,2)$. By symmetry each has the same probability:'
     +'$$P(B)=2\\cdot\\frac{3}{32}\\Big[4x-\\frac{x^3}3\\Big]_1^2=\\frac{3}{16}\\left(\\frac{16}{3}-\\frac{11}{3}\\right)=\\frac{3}{16}\\cdot\\frac53=\\frac{5}{16}$$'
     +'So $f_{X|B}(x)=\\tfrac{3(4-x^2)/32}{5/16}=\\tfrac{3(4-x^2)}{10}$ for $1<|x|<2$. This PDF is even and its support is symmetric, so $E[X\\mid B]=0$. Then the variance is the second moment:'
     +'$$\\begin{aligned}\\operatorname{Var}[X\\mid B]&=2\\int_1^2x^2\\,\\frac{3(4-x^2)}{10}\\,dx=\\frac35\\Big[\\frac{4x^3}3-\\frac{x^5}5\\Big]_1^2\\\\&=\\frac35\\left(\\frac{64}{15}-\\frac{17}{15}\\right)=\\frac35\\cdot\\frac{47}{15}=\\frac{47}{25}\\ \\text{cm}^2\\end{aligned}$$<br>'
     +'<b>Solution — (d).</b> $E[X]=0$ by symmetry. The second moment over $(-2,2)$ is twice the integral over $(0,2)$:'
     +'$$\\operatorname{Var}[X]=E[X^2]=2\\cdot\\frac{3}{32}\\cdot\\frac{64}{15}=\\frac45\\ \\text{cm}^2$$'
     +'Given $X>0$, the variance drops to $\\tfrac{19}{80}$. Given $|X|>1$, it rises to $\\tfrac{47}{25}=1.88$. Conditioning can lower or raise a variance.<br>'
     +'<b>Check.</b> The area of $f_{X|B}$ is $2\\cdot\\tfrac{3}{10}\\big[4x-\\tfrac{x^3}3\\big]_1^2=\\tfrac35\\cdot\\tfrac53=1$. The mean $\\tfrac34$ lies inside $(0,2)$.',
  err:'In (c), expecting $\\operatorname{Var}[X\\mid B]$ to be smaller than $\\operatorname{Var}[X]$. The event keeps only the outer values, so the spread grows from $\\tfrac45$ to $\\tfrac{47}{25}$.',
  figSol:()=>{ const fX = t=> t>-2 && t<2 ? 3*(4-t*t)/32 : 0; return row(
    figPdf({ f:fX, brk:[-2,2], shade:[{a:0, b:2, key:'h'}], xr:[-2.5,2.5], yr:[0,0.95], xticks:[-2,-1,0,1,2], yticks:[0,0.25,0.5,0.75],
      xlabel:'x\\ (\\text{cm})', ylabel:'f_X(x)', f2:t=> 2*fX(t), a2:0, b2:2,
      legend:[['h','$\\{X>0\\}$'],['out','$f_{X|X>0}(x)$','dash']], at:'tl' }),
    figPdf({ f:fX, brk:[-2,2], shade:[{a:-2, b:-1, key:'h'}, {a:1, b:2, key:'h'}], xr:[-2.5,2.5], yr:[0,0.95], xticks:[-2,-1,0,1,2], yticks:[0,0.25,0.5,0.75],
      xlabel:'x\\ (\\text{cm})', ylabel:'f_X(x)', f2:t=> 16/5*fX(t), a2:-2, b2:2, brk2:[-1,1], skip2:k=> k===1,
      legend:[['h','$B=\\{|X|>1\\}$'],['out','$f_{X|B}(x)$','dash']], at:'tl' })); } },

{ id:'D7-11', module:'M7', type:'cex',
  stem:'A print shop gets three types of jobs. A type-1 job (probability $0.5$) takes $X$ seconds, uniform on $(1,3)$. A type-2 job (probability $0.3$) takes an exponential time with mean $4$ s. A type-3 job (probability $0.2$) takes a time uniform on $(5,9)$.',
  parts:['Find $E[X]$ from the three conditional means.',
         'Find $E[X^2]$ and $\\operatorname{Var}[X]$.',
         'Find $P(X>5)$.',
         'Find $P(\\text{type 3}\\mid X>5)$.'],
  sol:'<b>Given.</b> The partition $B_1,B_2,B_3$ of the job types, with $P(B_1)=0.5$, $P(B_2)=0.3$ and $P(B_3)=0.2$, and the conditional model of $X$ for each type.<br>'
     +'<b>Find.</b> $E[X]$, $E[X^2]$, $\\operatorname{Var}[X]$, $P(X>5)$ and $P(B_3\\mid X>5)$.<br>'
     +'<b>Method.</b> Each type has a known family, so its conditional moments are known. The theorem $E[g(X)]=\\sum_iE[g(X)\\mid B_i]P(B_i)$ weights them by the type probabilities.<br>'
     +'<b>Solution — (a).</b> The conditional means are the midpoints $2$ and $7$ for the uniform types, and $4$ for the exponential type:'
     +'$$E[X]=2(0.5)+4(0.3)+7(0.2)=1+1.2+1.4=3.6\\ \\text{s}$$<br>'
     +'<b>Solution — (b).</b> The conditional second moments. For the exponential type, $E[X^2\\mid B_2]=\\operatorname{Var}+\\text{mean}^2=16+16=32$:'
     +'$$\\begin{aligned}E[X^2\\mid B_1]&=\\int_1^3\\frac{x^2}2\\,dx=\\frac{27-1}{6}=\\frac{13}{3}\\\\E[X^2\\mid B_3]&=\\int_5^9\\frac{x^2}4\\,dx=\\frac{729-125}{12}=\\frac{151}{3}\\end{aligned}$$'
     +'Weight them:'
     +'$$\\begin{aligned}E[X^2]&=\\frac{13}{3}(0.5)+32(0.3)+\\frac{151}{3}(0.2)=\\frac{65}{30}+\\frac{288}{30}+\\frac{302}{30}\\\\&=\\frac{655}{30}=\\frac{131}{6}\\approx21.83\\end{aligned}$$'
     +'$$\\operatorname{Var}[X]=\\frac{131}{6}-3.6^2=\\frac{131}{6}-12.96\\approx8.873\\ \\text{s}^2$$<br>'
     +'<b>Solution — (c).</b> A type-1 job never exceeds $5$ s, and a type-3 job always does. For the exponential type, $P(X>5\\mid B_2)=e^{-5/4}\\approx0.2865$. By the partition theorem:'
     +'$$\\begin{aligned}P(X>5)&=0(0.5)+0.3\\,e^{-5/4}+1(0.2)\\\\&\\approx0.08595+0.2=0.28595\\approx0.2860\\end{aligned}$$<br>'
     +'<b>Solution — (d).</b> By the definition of a conditional probability:'
     +'$$P(B_3\\mid X>5)=\\frac{P(X>5\\mid B_3)P(B_3)}{P(X>5)}=\\frac{0.2}{0.28595}\\approx0.6994$$<br>'
     +'<b>Check.</b> The other type that can exceed $5$ s has $P(B_2\\mid X>5)=\\tfrac{0.08595}{0.28595}\\approx0.3006$. Then $0.6994+0.3006=1$, since type 1 has probability $0$ here.',
  err:'In (a), averaging the three conditional means with equal weights, $\\tfrac{2+4+7}{3}=\\tfrac{13}{3}$. Each mean is weighted by the probability of its type.',
  figSol:()=>{ const fX = t=> (t>1 && t<3 ? 0.25 : 0) + (t>=0 ? 0.3*Math.exp(-t/4)/4 : 0) + (t>5 && t<9 ? 0.05 : 0); return row(
    figPdf({ f:fX, brk:[0,1,3,5,9], shade:[{a:5, b:20}], xr:[-0.6,16], yr:[0,0.42], xticks:[0,1,3,5,9,12,16], yticks:[0,0.1,0.2,0.3],
      xlabel:'x\\ (\\text{s})', ylabel:'f_X(x)', extra:a=> vmark(a, 3.6, 'h'),
      legend:[['out','$P(X>5)\\approx0.2860$'],['h','$E[X]=3.6$','dash']], at:'tr' }),
    figP({ xs:[1,2,3], ps:[0,0.3006,0.6994], labs:true, pl:['0','0.3006','0.6994'], key:k=> k===3 ? 'out' : 'h',
      xr:[0.4,3.6], xticks:[1,2,3], yr:[0,0.9], yticks:[0,0.25,0.5,0.75], xlabel:'\\text{type } i', ylabel:'P(B_i\\mid X>5)' })); } },

{ id:'D7-12', module:'M7', type:'cex',
  stem:'A kitchen scale has an error $W$, in grams, that is Gaussian $(0,3)$: $f_W(w)=\\tfrac{1}{3\\sqrt{2\\pi}}e^{-w^2/18}$. A cook notices only the errors that make food look heavier, so $B=\\{W>0\\}$.',
  parts:['Find $P(B)$ and the conditional PDF $f_{W|B}(w)$.',
         'Find $E[W\\mid B]$, using the substitution $u=\\tfrac{w^2}{18}$.',
         'Find $E[W^2\\mid B]$ and $\\operatorname{Var}[W\\mid B]$.',
         'Compare $\\operatorname{Var}[W\\mid B]$ with $\\operatorname{Var}[W]=9$.'],
  sol:'<b>Given.</b> $f_W(w)=\\tfrac{1}{3\\sqrt{2\\pi}}e^{-w^2/18}$ for every real $w$, and $B=\\{W>0\\}$.<br>'
     +'<b>Find.</b> $P(B)$, $f_{W|B}$, $E[W\\mid B]$, $E[W^2\\mid B]$ and $\\operatorname{Var}[W\\mid B]$.<br>'
     +'<b>Method.</b> The Gaussian PDF with mean $0$ is even. So half of its area and half of its second moment lie on $w>0$. The mean needs one substitution, because $w\\,e^{-w^2/18}$ is a derivative up to a constant.<br>'
     +'<b>Solution — (a).</b> By symmetry, $P(B)=\\tfrac12$. Divide on $w>0$:'
     +'$$f_{W|B}(w)=\\frac{f_W(w)}{1/2}=\\frac{2}{3\\sqrt{2\\pi}}e^{-w^2/18},\\qquad w>0$$'
     +'and $0$ for $w\\le0$.<br>'
     +'<b>Solution — (b).</b> Substitute $u=\\tfrac{w^2}{18}$, so $du=\\tfrac{w}{9}\\,dw$ and $w\\,dw=9\\,du$. The limits $w=0$ and $w\\to\\infty$ become $u=0$ and $u\\to\\infty$:'
     +'$$\\begin{aligned}E[W\\mid B]&=\\frac{2}{3\\sqrt{2\\pi}}\\int_0^\\infty w\\,e^{-w^2/18}\\,dw=\\frac{2}{3\\sqrt{2\\pi}}\\int_0^\\infty9\\,e^{-u}\\,du\\\\&=\\frac{18}{3\\sqrt{2\\pi}}\\Big[-e^{-u}\\Big]_0^\\infty=\\frac{6}{\\sqrt{2\\pi}}=3\\sqrt{\\frac2\\pi}\\approx2.394\\ \\text{g}\\end{aligned}$$<br>'
     +'<b>Solution — (c).</b> The function $w^2f_W(w)$ is even, so half of $E[W^2]=9$ comes from $w>0$:'
     +'$$E[W^2\\mid B]=\\frac{1}{1/2}\\int_0^\\infty w^2f_W(w)\\,dw=2\\cdot\\frac92=9$$'
     +'$$\\operatorname{Var}[W\\mid B]=9-\\left(3\\sqrt{\\frac2\\pi}\\right)^2=9-\\frac{18}{\\pi}=9\\left(1-\\frac2\\pi\\right)\\approx3.270\\ \\text{g}^2$$<br>'
     +'<b>Solution — (d).</b> Given $B$, the variance drops from $9$ to $3.270$. The condition removes the negative half, so the remaining errors lie closer to their own mean.<br>'
     +'<b>Check.</b> The area of $f_{W|B}$ is $2\\cdot\\tfrac12=1$. The mean $2.394$ lies inside the support $w>0$. Also $\\tfrac{18}{\\pi}\\approx5.730$ and $9-5.730=3.270$.',
  err:'In (b), keeping the unconditional mean $E[W]=0$. Every value in $B$ is positive, so $E[W\\mid B]>0$.',
  figSol:()=>{ const fW = t=> Math.exp(-t*t/18)/(3*Math.sqrt(2*Math.PI)); return row(
    figPdf({ f:fW, shade:[{a:0, b:12, key:'h'}], xr:[-10,10], yr:[0,0.3], xticks:[-9,-6,-3,0,3,6,9], yticks:[0,0.1,0.2],
      xlabel:'w\\ (\\text{g})', ylabel:'f_W(w)', f2:t=> 2*fW(t), a2:0, b2:10,
      extra:a=>{ vmark(a, 3*Math.sqrt(2/Math.PI), 'out'); a.poly([[0,0],[0,2*fW(0)]], { color:C.out, dash:'8 5' }); },
      legend:[['h','$B=\\{W>0\\}$'],['out','$f_{W|B}(w)$','dash']], at:'tl' }),
    figPdf({ f:t=> t>0 ? 2*fW(t) : 0, brk:[0], key:'out', xr:[-1,10], yr:[0,0.3], xticks:[0,3,6,9], yticks:[0,0.1,0.2],
      xlabel:'w\\ (\\text{g})', ylabel:'f_{W|B}(w)', extra:a=> vmark(a, 3*Math.sqrt(2/Math.PI), 'out'),
      legend:[['out','$E[W\\mid B]\\approx2.394$','dash']], at:'tr' })); } },

/* ---- 7.3 conditioning two random variables by an event ------------------ */

{ id:'D7-13', module:'M7', type:'cjoint',
  stem:'In a game, two players each pick a whole number from $1$ to $5$ at random, independently. Let $X$ be the first number and $Y$ the second, so each of the $25$ pairs has probability $\\tfrac{1}{25}$. A round scores when $B=\\{X+Y\\ge7\\}$ occurs.',
  parts:['List the pairs in $B$. Find $P(B)$ and the conditional joint PMF $P_{X,Y|B}(x,y)$.',
         'Find $E[X+Y\\mid B]$.',
         'Find $E[X\\mid B]$ and $\\operatorname{Var}[X\\mid B]$.',
         'Find $P(X=Y\\mid B)$.'],
  sol:'<b>Given.</b> $P_{X,Y}(x,y)=\\tfrac{1}{25}$ for $x,y\\in\\{1,\\dots,5\\}$, and $B=\\{X+Y\\ge7\\}$.<br>'
     +'<b>Find.</b> The pairs of $B$, $P(B)$, $P_{X,Y|B}$, $E[X+Y\\mid B]$, $E[X\\mid B]$, $\\operatorname{Var}[X\\mid B]$ and $P(X=Y\\mid B)$.<br>'
     +'<b>Method.</b> Keep the cells of $B$ and divide each by $P(B)$. Every conditional mean is then a sum over those cells.<br>'
     +'<b>Solution — (a).</b> The pairs, by their sum:'
     +'$$\\begin{aligned}x+y=7&:\\ (2,5),\\ (3,4),\\ (4,3),\\ (5,2)\\\\x+y=8&:\\ (3,5),\\ (4,4),\\ (5,3)\\\\x+y=9&:\\ (4,5),\\ (5,4)\\\\x+y=10&:\\ (5,5)\\end{aligned}$$'
     +'There are $10$ pairs, so $P(B)=\\tfrac{10}{25}=\\tfrac25$. Each kept cell becomes'
     +'$$P_{X,Y|B}(x,y)=\\frac{1/25}{2/5}=\\frac{1}{10},\\qquad (x,y)\\in B$$'
     +'and $0$ outside $B$.<br>'
     +'<b>Solution — (b).</b> Group the cells by the value of $x+y$:'
     +'$$E[X+Y\\mid B]=\\frac{7\\cdot4+8\\cdot3+9\\cdot2+10\\cdot1}{10}=\\frac{28+24+18+10}{10}=8$$<br>'
     +'<b>Solution — (c).</b> Count the cells of $B$ in each column $x$: $1$ for $x=2$, $2$ for $x=3$, $3$ for $x=4$ and $4$ for $x=5$. So $P_{X|B}(x)$ is $\\tfrac{1}{10},\\tfrac{2}{10},\\tfrac{3}{10},\\tfrac{4}{10}$:'
     +'$$E[X\\mid B]=\\frac{2\\cdot1+3\\cdot2+4\\cdot3+5\\cdot4}{10}=\\frac{40}{10}=4$$'
     +'$$E[X^2\\mid B]=\\frac{4\\cdot1+9\\cdot2+16\\cdot3+25\\cdot4}{10}=\\frac{170}{10}=17$$'
     +'$$\\operatorname{Var}[X\\mid B]=17-4^2=1$$<br>'
     +'<b>Solution — (d).</b> The cells of $B$ with $x=y$ are $(4,4)$ and $(5,5)$:'
     +'$$P(X=Y\\mid B)=2\\cdot\\frac{1}{10}=\\frac15$$<br>'
     +'<b>Check.</b> $B$ is symmetric in $x$ and $y$, so $E[Y\\mid B]=E[X\\mid B]=4$. Linearity gives $E[X+Y\\mid B]=4+4=8$, as in (b).',
  err:'In (a), keeping $\\tfrac{1}{25}$ in each cell of $B$. The ten cells then add to $\\tfrac25$, not to $1$.',
  figSol:()=>{ const pts = []; for(let a=1;a<=5;a++) for(let b=1;b<=5;b++) pts.push({ x:a, y:b, p:1, lab:'' }); return row(
    figJ({ pts, key:p=> p.x+p.y>=7 ? 'h' : 'muted', xr:[0.3,5.7], yr:[0.3,6.5], xticks:[1,2,3,4,5], yticks:[1,2,3,4,5],
      lines:[{ pts:[[1.5,5.5],[5.5,1.5]], key:'h' }] },
      [['h','$B$: $\\tfrac{1}{10}$ each','dot']], 'tl'),
    figP({ xs:[2,3,4,5], ps:[0.1,0.2,0.3,0.4], labs:true, pl:['0.1','0.2','0.3','0.4'], key:()=> 'out',
      xr:[0.3,5.7], xticks:[1,2,3,4,5], yr:[0,0.52], yticks:[], xlabel:'x', ylabel:'P_{X|B}(x)' },
      [['out','$P_{X|B}(x)$, $E[X\\mid B]=4$','dot']], 'tl')); } },

{ id:'D7-14', module:'M7', type:'cjoint',
  stem:'A café records the number $X$ of hot drinks and the number $Y$ of cold drinks that a group orders. The joint PMF is $P_{X,Y}(x,y)=\\tfrac{x^2+y}{60}$ for $x,y\\in\\{1,2,3\\}$, and $0$ elsewhere. Let $B=\\{Y>X\\}$ and $W=XY$.',
  parts:['Find $P(B)$ and the conditional joint PMF $P_{X,Y|B}(x,y)$.',
         'Find $E[W\\mid B]$.',
         'Find $\\operatorname{Var}[W\\mid B]$.'],
  sol:'<b>Given.</b> $P_{X,Y}(x,y)=\\tfrac{x^2+y}{60}$ on the nine pairs, $B=\\{Y>X\\}$ and $W=XY$.<br>'
     +'<b>Find.</b> $P(B)$, $P_{X,Y|B}$, $E[W\\mid B]$ and $\\operatorname{Var}[W\\mid B]$.<br>'
     +'<b>Method.</b> Write the table in sixtieths, keep the cells above the diagonal, and divide by $P(B)$. Then $E[g(X,Y)\\mid B]$ is a sum over the kept cells.<br>'
     +'<b>Solution — (a).</b> The cells in sixtieths, with $x$ down and $y$ across, are $(2,3,4)$, $(5,6,7)$ and $(10,11,12)$. They add to $9+18+33=60$. The cells with $y>x$ are $(1,2)$, $(1,3)$ and $(2,3)$:'
     +'$$P(B)=\\frac{3+4+7}{60}=\\frac{14}{60}=\\frac{7}{30}$$'
     +'Divide each kept cell by $P(B)$:'
     +'$$P_{X,Y|B}(1,2)=\\frac{3}{14},\\qquad P_{X,Y|B}(1,3)=\\frac{4}{14}=\\frac27,\\qquad P_{X,Y|B}(2,3)=\\frac{7}{14}=\\frac12$$<br>'
     +'<b>Solution — (b).</b> On the three cells, $W=xy$ is $2$, $3$ and $6$:'
     +'$$E[W\\mid B]=2\\cdot\\frac{3}{14}+3\\cdot\\frac{4}{14}+6\\cdot\\frac{7}{14}=\\frac{6+12+42}{14}=\\frac{60}{14}=\\frac{30}{7}\\approx4.286$$<br>'
     +'<b>Solution — (c).</b> The second moment, then the variance:'
     +'$$E[W^2\\mid B]=4\\cdot\\frac{3}{14}+9\\cdot\\frac{4}{14}+36\\cdot\\frac{7}{14}=\\frac{12+36+252}{14}=\\frac{150}{7}$$'
     +'$$\\operatorname{Var}[W\\mid B]=\\frac{150}{7}-\\left(\\frac{30}{7}\\right)^2=\\frac{1050-900}{49}=\\frac{150}{49}\\approx3.061$$<br>'
     +'<b>Check.</b> The conditional cells add to $\\tfrac{3+4+7}{14}=1$. The variance by its definition, with $w-\\tfrac{30}{7}$ equal to $-\\tfrac{16}{7}$, $-\\tfrac97$ and $\\tfrac{12}{7}$:'
     +'$$\\frac{256}{49}\\cdot\\frac{3}{14}+\\frac{81}{49}\\cdot\\frac{4}{14}+\\frac{144}{49}\\cdot\\frac{7}{14}=\\frac{768+324+1008}{686}=\\frac{2100}{686}=\\frac{150}{49}$$',
  err:'In (a), keeping $\\tfrac{3}{60}$, $\\tfrac{4}{60}$ and $\\tfrac{7}{60}$ as the conditional cells. They add to $P(B)=\\tfrac{7}{30}$, so each is divided by it.',
  figSol:()=>row(
    figT({ xs:[1,2,3], ys:[1,2,3], cells:[[2,3,4],[5,6,7],[10,11,12]].map(r=>r.map(n=>`\\tfrac{${n}}{60}`)), cw:86, ch:58, hw:110,
      key:(i,j)=> j>i ? 'h' : null }),
    figP({ xs:[2,3,6], ps:[3/14,4/14,7/14], labs:true, pl:['\\tfrac{3}{14}','\\tfrac{2}{7}','\\tfrac{1}{2}'], key:()=> 'out',
      xr:[0.8,7], xticks:[2,3,4,5,6], yr:[0,0.7], yticks:[], xlabel:'w', ylabel:'P_{W|B}(w)', extra:a=> vmark(a, 30/7, 'out') },
      [['out','$E[W\\mid B]=\\tfrac{30}{7}$','dash']], 'tl')) },

{ id:'D7-15', module:'M7', type:'cjoint',
  stem:'A shop has two checkout lanes. $X$ and $Y$ are the times, in minutes, until the next customer reaches lane 1 and lane 2. Their joint PDF is $f_{X,Y}(x,y)=12e^{-(3x+4y)}$ for $x,y\\ge0$, and $0$ elsewhere. Let $A=\\{Y\\le X\\}$: lane 2 is served first.',
  parts:['Find $P(A)$ as a double integral.',
         'Find the conditional joint PDF $f_{X,Y|A}$ and the conditional PDF $f_{Y|A}(y)$.',
         'Find $P(Y>0.2\\mid A)$.',
         'Find the conditional PDF $f_{X|A}(x)$, and check that its area is $1$.'],
  sol:'<b>Given.</b> $f_{X,Y}(x,y)=12e^{-3x}e^{-4y}$ on the quadrant $x,y\\ge0$, and $A=\\{Y\\le X\\}$.<br>'
     +'<b>Find.</b> $P(A)$, $f_{X,Y|A}$, $f_{Y|A}$, $P(Y>0.2\\mid A)$ and $f_{X|A}$.<br>'
     +'<b>Method.</b> $A$ is the part of the quadrant below the line $y=x$. Find $P(A)$, divide the joint PDF on $A$ by it, then integrate out one variable for each marginal.<br>'
     +'<b>Solution — (a).</b> For a fixed $x$, $y$ runs from $0$ to $x$:'
     +'$$\\begin{aligned}P(A)&=\\int_{x=0}^{\\infty}\\int_{y=0}^{x}12e^{-3x}e^{-4y}\\,dy\\,dx=\\int_0^\\infty12e^{-3x}\\,\\frac{1-e^{-4x}}{4}\\,dx\\\\&=\\int_0^\\infty3\\left(e^{-3x}-e^{-7x}\\right)dx=3\\left(\\frac13-\\frac17\\right)=\\frac47\\end{aligned}$$<br>'
     +'<b>Solution — (b).</b> $P(A)>0$. Divide by $\\tfrac47$:'
     +'$$f_{X,Y|A}(x,y)=\\frac{12e^{-(3x+4y)}}{4/7}=21e^{-(3x+4y)},\\qquad 0\\le y\\le x$$'
     +'and $0$ elsewhere. For a fixed $y\\ge0$, $x$ runs from $y$ to $\\infty$:'
     +'$$f_{Y|A}(y)=\\int_{x=y}^{\\infty}21e^{-3x}e^{-4y}\\,dx=21e^{-4y}\\,\\frac{e^{-3y}}{3}=7e^{-7y},\\qquad y\\ge0$$<br>'
     +'<b>Solution — (c).</b> Integrate $f_{Y|A}$ from $0.2$, with $7(0.2)=1.4$:'
     +'$$P(Y>0.2\\mid A)=\\int_{0.2}^\\infty7e^{-7y}\\,dy=\\Big[-e^{-7y}\\Big]_{0.2}^\\infty=e^{-1.4}\\approx0.2466$$<br>'
     +'<b>Solution — (d).</b> For a fixed $x\\ge0$, $y$ runs from $0$ to $x$:'
     +'$$f_{X|A}(x)=\\int_{y=0}^{x}21e^{-3x}e^{-4y}\\,dy=21e^{-3x}\\,\\frac{1-e^{-4x}}{4}=\\frac{21}{4}\\left(e^{-3x}-e^{-7x}\\right),\\qquad x\\ge0$$'
     +'Its area is'
     +'$$\\int_0^\\infty\\frac{21}{4}\\left(e^{-3x}-e^{-7x}\\right)dx=\\frac{21}{4}\\left(\\frac13-\\frac17\\right)=\\frac{21}{4}\\cdot\\frac{4}{21}=1$$<br>'
     +'<b>Check.</b> $f_{Y|A}$ has area $\\big[-e^{-7y}\\big]_0^\\infty=1$. Given $A$, $Y$ is exponential with rate $3+4=7$: the minimum of the two times, as Module 6 found.',
  err:'In (b), keeping $12e^{-(3x+4y)}$ on $A$ as the conditional PDF. Its integral over $A$ is $\\tfrac47$, so it is divided by $P(A)$.',
  figSol:()=>row(
    figR({ xr:[-0.15,1.25], yr:[-0.15,1.15], xticks:[0.5,1], yticks:[0.2,0.5,1], xlabel:'x\\ (\\text{min})', ylabel:'y\\ (\\text{min})',
      parts:[{x:[0,1.2], lo:0, hi:1.1}, {x:[0,1.1], lo:0, hi:t=>t, key:'h'}, {x:[0.2,1.1], lo:0.2, hi:t=>t, key:'out', outline:false}],
      lines:[{pts:[[0,0],[1.1,1.1]], key:'h', dash:'6 5'}],
      notes:[[0.28,0.52,'y=x','h','start',15], [0.95,0.08,'A',null,'middle',17]] },
      [['h','$A=\\{Y\\le X\\}$'],['out','$\\{Y>0.2\\}\\cap A$']], 'tl'),
    figPdf({ f:t=> t<0 ? 0 : 7*Math.exp(-7*t), brk:[0], key:'out', shade:[{a:0.2, b:3}], xr:[-0.1,1.1], yr:[0,7.6], xticks:[0,0.2,0.5,1], yticks:[0,2,4,6],
      xlabel:'y\\ (\\text{min})', ylabel:'f_{Y|A}(y)',
      legend:[['out','$P(Y>0.2\\mid A)\\approx0.2466$']], at:'tr' })) },

{ id:'D7-16', module:'M7', type:'cjoint',
  stem:'Two water tanks are checked at noon. $X$ and $Y$ are the fractions of tank 1 and tank 2 that are full. Their joint PDF is $f_{X,Y}(x,y)=\\tfrac25(2x+3y)$ for $0\\le x\\le1$, $0\\le y\\le1$, and $0$ elsewhere. Let $A=\\{Y<X\\}$.',
  parts:['Find $P(A)$.',
         'Find the conditional PDFs $f_{X|A}(x)$ and $f_{Y|A}(y)$.',
         'Find $E[X\\mid A]$ and $E[Y\\mid A]$.',
         'Find $E[X]$ and $E[Y]$, and compare them with (c).'],
  sol:'<b>Given.</b> $f_{X,Y}=\\tfrac25(2x+3y)$ on the unit square, and $A=\\{Y<X\\}$.<br>'
     +'<b>Find.</b> $P(A)$, $f_{X|A}$, $f_{Y|A}$, $E[X\\mid A]$, $E[Y\\mid A]$, $E[X]$ and $E[Y]$.<br>'
     +'<b>Method.</b> $A$ is the triangle below the diagonal. Divide the joint PDF on $A$ by $P(A)$, then integrate out one variable at a time, with limits that follow the triangle.<br>'
     +'<b>Solution — (a).</b> For a fixed $x$, $y$ runs from $0$ to $x$:'
     +'$$\\begin{aligned}P(A)&=\\int_{x=0}^{1}\\int_{y=0}^{x}\\frac25(2x+3y)\\,dy\\,dx=\\frac25\\int_0^1\\left(2x^2+\\frac{3x^2}{2}\\right)dx\\\\&=\\frac25\\int_0^1\\frac{7x^2}{2}\\,dx=\\frac25\\cdot\\frac76=\\frac{7}{15}\\end{aligned}$$<br>'
     +'<b>Solution — (b).</b> The conditional joint PDF is $\\tfrac{2(2x+3y)/5}{7/15}=\\tfrac67(2x+3y)$ on $0\\le y<x\\le1$. Integrate out $y$, then $x$:'
     +'$$f_{X|A}(x)=\\int_{y=0}^{x}\\frac67(2x+3y)\\,dy=\\frac67\\left(2x^2+\\frac{3x^2}2\\right)=3x^2,\\qquad 0\\le x\\le1$$'
     +'$$\\begin{aligned}f_{Y|A}(y)&=\\int_{x=y}^{1}\\frac67(2x+3y)\\,dx=\\frac67\\Big[x^2+3xy\\Big]_y^1=\\frac67\\left(1+3y-4y^2\\right)\\\\&=\\frac67(1-y)(1+4y),\\qquad 0\\le y\\le1\\end{aligned}$$<br>'
     +'<b>Solution — (c).</b> Integrals against the two conditional PDFs:'
     +'$$E[X\\mid A]=\\int_0^1x\\cdot3x^2\\,dx=\\Big[\\frac{3x^4}4\\Big]_0^1=\\frac34$$'
     +'$$E[Y\\mid A]=\\frac67\\int_0^1\\left(y+3y^2-4y^3\\right)dy=\\frac67\\Big[\\frac{y^2}2+y^3-y^4\\Big]_0^1=\\frac67\\cdot\\frac12=\\frac37$$<br>'
     +'<b>Solution — (d).</b> Double integrals against the joint PDF over the square:'
     +'$$E[X]=\\int_{x=0}^{1}\\int_{y=0}^{1}\\frac25(2x^2+3xy)\\,dy\\,dx=\\frac25\\int_0^1\\left(2x^2+\\frac{3x}2\\right)dx=\\frac25\\cdot\\frac{17}{12}=\\frac{17}{30}$$'
     +'$$E[Y]=\\int_{y=0}^{1}\\int_{x=0}^{1}\\frac25(2xy+3y^2)\\,dx\\,dy=\\frac25\\int_0^1\\left(y+3y^2\\right)dy=\\frac25\\cdot\\frac32=\\frac35$$'
     +'Given $A$, $X$ is the larger fraction, so its mean rises from $\\tfrac{17}{30}\\approx0.5667$ to $0.75$. The mean of $Y$ falls from $0.6$ to $\\tfrac37\\approx0.4286$.<br>'
     +'<b>Check.</b> The two conditional PDFs have area $\\big[x^3\\big]_0^1=1$ and $\\tfrac67\\big[y+\\tfrac{3y^2}2-\\tfrac{4y^3}3\\big]_0^1=\\tfrac67\\cdot\\tfrac76=1$.',
  err:'In (b), integrating $\\tfrac25(2x+3y)$ over the triangle without dividing by $P(A)$. The result has area $\\tfrac{7}{15}$, not $1$.',
  figSol:()=>row(
    figR({ xr:[-0.12,1.2], yr:[-0.12,1.15], xticks:[0.5,1], yticks:[0.5,1],
      parts:[{x:[0,1], lo:0, hi:1}, {x:[0,1], lo:0, hi:t=>t, key:'h'}],
      notes:[[0.68,0.22,'A',null,'middle',18], [0.52,0.74,'y=x','h','start',15]] },
      [['h','$P(A)=\\tfrac{7}{15}$']], 'tl'),
    figPdf({ f:t=> t>=0 && t<=1 ? 3*t*t : 0, brk:[0,1], key:'out', xr:[-0.1,1.15], yr:[0,3.4], xticks:[0,0.5,1], yticks:[0,1,2,3],
      xlabel:'x,\\ y', ylabel:'\\text{density}', f2:t=> 6/7*(1-t)*(1+4*t), a2:0, b2:1, key2:'mid',
      legend:[['out','$f_{X|A}(x)=3x^2$'],['mid','$f_{Y|A}(y)$','dash']], at:'tl' })) },

{ id:'D7-17', module:'M7', type:'cjoint',
  stem:'A seed falls at a point $(X,Y)$, in metres, uniform on a garden bed $[0,2]\\times[0,1]$. So $f_{X,Y}(x,y)=\\tfrac12$ on the bed, and $X$ and $Y$ are independent. A path runs from the corner $(0,0)$ to the corner $(2,1)$. Let $B=\\{X\\le2Y\\}$: the seed falls above the path.',
  parts:['Find $P(B)$ as a double integral, and the conditional joint PDF $f_{X,Y|B}$.',
         'Find the conditional PDFs $f_{X|B}(x)$ and $f_{Y|B}(y)$.',
         'Find $E[X\\mid B]$, $E[Y\\mid B]$ and $E[XY\\mid B]$.',
         'Are $X$ and $Y$ independent given $B$? Compare with $E[XY]$ without the condition.'],
  sol:'<b>Given.</b> $f_{X,Y}=\\tfrac12$ on $0\\le x\\le2$, $0\\le y\\le1$, and $B=\\{X\\le2Y\\}$.<br>'
     +'<b>Find.</b> $P(B)$, $f_{X,Y|B}$, $f_{X|B}$, $f_{Y|B}$, the three conditional means, and whether $X$ and $Y$ stay independent.<br>'
     +'<b>Method.</b> $B$ is the triangle with corners $(0,0)$, $(0,1)$ and $(2,1)$. For a fixed $y$, $x$ runs from $0$ to $2y$. Divide the joint PDF on $B$ by $P(B)$.<br>'
     +'<b>Solution — (a).</b> With $x$ inside:'
     +'$$P(B)=\\int_{y=0}^{1}\\int_{x=0}^{2y}\\frac12\\,dx\\,dy=\\int_0^1y\\,dy=\\Big[\\frac{y^2}2\\Big]_0^1=\\frac12$$'
     +'$$f_{X,Y|B}(x,y)=\\frac{1/2}{1/2}=1,\\qquad 0\\le x\\le2y\\le2$$'
     +'and $0$ elsewhere.<br>'
     +'<b>Solution — (b).</b> For a fixed $x$, the triangle runs from $y=\\tfrac x2$ to $y=1$. For a fixed $y$, it runs from $x=0$ to $x=2y$:'
     +'$$f_{X|B}(x)=\\int_{y=x/2}^{1}1\\,dy=1-\\frac x2,\\quad 0\\le x\\le2,\\qquad f_{Y|B}(y)=\\int_{x=0}^{2y}1\\,dx=2y,\\quad 0\\le y\\le1$$<br>'
     +'<b>Solution — (c).</b> The three means:'
     +'$$E[X\\mid B]=\\int_0^2x\\left(1-\\frac x2\\right)dx=\\Big[\\frac{x^2}2-\\frac{x^3}6\\Big]_0^2=2-\\frac86=\\frac23$$'
     +'$$E[Y\\mid B]=\\int_0^1y\\cdot2y\\,dy=\\Big[\\frac{2y^3}3\\Big]_0^1=\\frac23$$'
     +'$$E[XY\\mid B]=\\int_{y=0}^{1}\\int_{x=0}^{2y}xy\\,dx\\,dy=\\int_0^1y\\,\\frac{(2y)^2}{2}\\,dy=\\int_0^12y^3\\,dy=\\frac12$$<br>'
     +'<b>Solution — (d).</b> The product of the conditional means is $\\tfrac23\\cdot\\tfrac23=\\tfrac49$. This differs from $E[XY\\mid B]=\\tfrac12$, so $X$ and $Y$ are dependent given $B$. Without the condition, $E[X]=1$ and $E[Y]=\\tfrac12$, so $E[XY]=E[X]E[Y]=\\tfrac12$. The event, written through both variables, creates the dependence.<br>'
     +'<b>Check.</b> The triangle $B$ has area $\\tfrac12\\cdot2\\cdot1=1$, so the constant $1$ is a valid PDF on it. Also $\\int_0^2\\left(1-\\tfrac x2\\right)dx=2-1=1$ and $\\int_0^12y\\,dy=1$.',
  err:'In (d), assuming that independent variables stay independent given any event. That holds for an event written through one variable alone, and fails here.',
  figSol:()=>row(
    figR({ xr:[-0.25,2.35], yr:[-0.2,1.3], xticks:[1,2], yticks:[0.5,1], xlabel:'x\\ (\\text{m})', ylabel:'y\\ (\\text{m})', h:360,
      parts:[{x:[0,2], lo:0, hi:1}, {x:[0,2], lo:t=>t/2, hi:1, key:'h'}],
      lines:[{pts:[[0,0],[2,1]], key:'h', dash:'6 5'}],
      notes:[[0.55,0.75,'B',null,'middle',18], [1.55,0.42,'x=2y','h','start',15]] },
      [['h','$P(B)=\\tfrac12$']], 'tr'),
    figPdf({ f:t=> t>=0 && t<=2 ? 1-t/2 : 0, brk:[0,2], key:'out', xr:[-0.15,2.3], yr:[0,2.3], xticks:[0,0.5,1,1.5,2], yticks:[0,1,2],
      xlabel:'x,\\ y\\ (\\text{m})', ylabel:'\\text{density}', f2:t=> 2*t, a2:0, b2:1, key2:'mid',
      legend:[['out','$f_{X|B}(x)=1-\\tfrac x2$'],['mid','$f_{Y|B}(y)=2y$','dash']], at:'tr' })) },

{ id:'D7-18', module:'M7', type:'cjoint',
  stem:'A pizza shop measures each order in hours. The preparation time $X$ has the PDF $f_X(x)=2(1-x)$ for $0<x<1$. The delivery time $Y$ is uniform on $(0,1)$ and independent of $X$. Let $A=\\{X+Y>1\\}$: the order takes more than one hour.',
  parts:['Find $P(A)$ as a double integral.',
         'Find the conditional joint PDF $f_{X,Y|A}$.',
         'Find $E[X\\mid A]$ and $E[Y\\mid A]$.',
         'Compare them with $E[X]$ and $E[Y]$.'],
  sol:'<b>Given.</b> $f_{X,Y}(x,y)=2(1-x)\\cdot1=2(1-x)$ on the unit square, by independence. $A=\\{X+Y>1\\}$.<br>'
     +'<b>Find.</b> $P(A)$, $f_{X,Y|A}$, $E[X\\mid A]$, $E[Y\\mid A]$, $E[X]$ and $E[Y]$.<br>'
     +'<b>Method.</b> $A$ is the triangle above the line $x+y=1$. For a fixed $x$, $y$ runs from $1-x$ to $1$. Divide the joint PDF on $A$ by $P(A)$.<br>'
     +'<b>Solution — (a).</b> With $y$ inside:'
     +'$$\\begin{aligned}P(A)&=\\int_{x=0}^{1}\\int_{y=1-x}^{1}2(1-x)\\,dy\\,dx=\\int_0^12(1-x)\\,x\\,dx\\\\&=2\\Big[\\frac{x^2}2-\\frac{x^3}3\\Big]_0^1=2\\left(\\frac12-\\frac13\\right)=\\frac13\\end{aligned}$$<br>'
     +'<b>Solution — (b).</b> $P(A)>0$. Divide by $\\tfrac13$:'
     +'$$f_{X,Y|A}(x,y)=\\frac{2(1-x)}{1/3}=6(1-x),\\qquad 0<x<1,\\ 1-x<y<1$$'
     +'and $0$ elsewhere.<br>'
     +'<b>Solution — (c).</b> Double integrals against $f_{X,Y|A}$, with $y$ inside:'
     +'$$\\begin{aligned}E[X\\mid A]&=\\int_{x=0}^{1}\\int_{y=1-x}^{1}6x(1-x)\\,dy\\,dx=\\int_0^16x^2(1-x)\\,dx\\\\&=6\\left(\\frac13-\\frac14\\right)=\\frac12\\ \\text{h}\\end{aligned}$$'
     +'The inner integral of $y$ is $\\tfrac{1-(1-x)^2}{2}=\\tfrac{2x-x^2}{2}$:'
     +'$$\\begin{aligned}E[Y\\mid A]&=\\int_{x=0}^{1}\\int_{y=1-x}^{1}6y(1-x)\\,dy\\,dx=\\int_0^13(1-x)(2x-x^2)\\,dx\\\\&=3\\int_0^1\\left(2x-3x^2+x^3\\right)dx=3\\left(1-1+\\frac14\\right)=\\frac34\\ \\text{h}\\end{aligned}$$<br>'
     +'<b>Solution — (d).</b> Without the condition:'
     +'$$E[X]=\\int_0^12x(1-x)\\,dx=2\\left(\\frac12-\\frac13\\right)=\\frac13,\\qquad E[Y]=\\frac12$$'
     +'A long order pushes both means up: $X$ from $\\tfrac13$ to $\\tfrac12$ h and $Y$ from $\\tfrac12$ to $\\tfrac34$ h.<br>'
     +'<b>Check.</b> The conditional joint PDF integrates to $\\int_0^16(1-x)\\,x\\,dx=6\\left(\\tfrac12-\\tfrac13\\right)=1$. Both conditional means lie inside $(0,1)$.',
  err:'In (c), integrating $x$ against $2(1-x)$ over $A$ and stopping there. That gives $E[X\\mid A]P(A)=\\tfrac16$, so it is still divided by $P(A)=\\tfrac13$.',
  figSol:()=>row(
    figR({ xr:[-0.12,1.2], yr:[-0.12,1.15], xticks:[0.5,1], yticks:[0.5,1], xlabel:'x\\ (\\text{h})', ylabel:'y\\ (\\text{h})',
      parts:[{x:[0,1], lo:0, hi:1}, {x:[0,1], lo:t=>1-t, hi:1, key:'h'}],
      dots:[{x:0.5, y:0.75, key:'out', r:6}],
      notes:[[0.75,0.55,'A',null,'middle',18], [0.1,0.4,'x+y=1','h','start',15], [0.56,0.86,'(\\tfrac12,\\tfrac34)','out','start',15]] },
      [['h','$P(A)=\\tfrac13$'],['out','$(E[X\\mid A],E[Y\\mid A])$','dot']], 'tl'),
    figPdf({ f:t=> t>0 && t<1 ? 6*t*(1-t) : 0, brk:[0,1], key:'out', xr:[-0.1,1.15], yr:[0,3.4], xticks:[0,0.5,1], yticks:[0,1,2,3],
      xlabel:'x,\\ y\\ (\\text{h})', ylabel:'\\text{density}', f2:t=> 3*t*t, a2:0, b2:1, key2:'mid',
      legend:[['out','$f_{X|A}(x)=6x(1-x)$'],['mid','$f_{Y|A}(y)=3y^2$','dash']], at:'tl' })) },

/* ---- 7.4 conditioning by a random variable ------------------------------ */

{ id:'D7-19', module:'M7', type:'crv', src:'FIN Q4 (a uniform density on a rectangle with a corner cut off)',
  stem:'A frisbee lands at a point $(X,Y)$, in metres, of a field. The field is the region $0\\le x\\le4$, $0\\le y\\le3$, $x+y\\le5$: a rectangle with one corner cut off by a fence. The joint PDF is a constant $c$ on the field, and $0$ elsewhere.',
  parts:['Find $c$ and the marginal PDF $f_Y(y)$.',
         'Find the conditional PDF $f_{X|Y}(x\\mid2)$, $E[X\\mid Y=2]$ and $\\operatorname{Var}[X\\mid Y=2]$.',
         'Find $E[X\\mid Y=y]$ and $\\operatorname{Var}[X\\mid Y=y]$ for every $y$ in $(0,3)$.'],
  sol:'<b>Given.</b> $f_{X,Y}=c$ on the field $0\\le x\\le4$, $0\\le y\\le3$, $x+y\\le5$.<br>'
     +'<b>Find.</b> $c$, $f_Y$, $f_{X|Y}(x\\mid2)$, the conditional mean and variance at $y=2$, and both as functions of $y$.<br>'
     +'<b>Method.</b> For a fixed $y$, $x$ runs from $0$ to the smaller of $4$ and $5-y$. That limit changes at $y=1$, so every integral in $y$ splits there. The slice at $Y=y$ divided by $f_Y(y)$ is the conditional PDF.<br>'
     +'<b>Solution — (a).</b> The total probability is $1$. With $x$ inside:'
     +'$$\\begin{aligned}1&=\\int_{y=0}^{1}\\int_{x=0}^{4}c\\,dx\\,dy+\\int_{y=1}^{3}\\int_{x=0}^{5-y}c\\,dx\\,dy=c\\left(4+\\Big[5y-\\frac{y^2}2\\Big]_1^3\\right)\\\\&=c\\left(4+\\frac{21}{2}-\\frac92\\right)=10c\\end{aligned}$$'
     +'So $c=\\tfrac{1}{10}$. The marginal integrates out $x$ over the same limits:'
     +'$$f_Y(y)=\\begin{cases}\\int_0^4\\tfrac{1}{10}\\,dx=0.4, & 0\\le y\\le1\\\\[2pt]\\int_0^{5-y}\\tfrac{1}{10}\\,dx=\\tfrac{5-y}{10}, & 1\\le y\\le3\\end{cases}$$<br>'
     +'<b>Solution — (b).</b> At $y=2$, $f_Y(2)=\\tfrac{3}{10}>0$, and the slice runs over $0\\le x\\le3$:'
     +'$$f_{X|Y}(x\\mid2)=\\frac{f_{X,Y}(x,2)}{f_Y(2)}=\\frac{1/10}{3/10}=\\frac13,\\qquad 0\\le x\\le3$$'
     +'Given $Y=2$, $X$ is uniform on $(0,3)$:'
     +'$$E[X\\mid Y=2]=\\int_0^3\\frac x3\\,dx=\\frac32,\\qquad E[X^2\\mid Y=2]=\\int_0^3\\frac{x^2}3\\,dx=\\Big[\\frac{x^3}9\\Big]_0^3=3$$'
     +'$$\\operatorname{Var}[X\\mid Y=2]=3-\\left(\\frac32\\right)^2=\\frac34$$<br>'
     +'<b>Solution — (c).</b> For $0<y<1$, $f_{X|Y}(x\\mid y)=\\tfrac{1/10}{4/10}=\\tfrac14$ on $(0,4)$. For $1<y<3$, $f_{X|Y}(x\\mid y)=\\tfrac{1/10}{(5-y)/10}=\\tfrac{1}{5-y}$ on $(0,5-y)$. A uniform PDF on $(0,L)$ has mean $\\tfrac L2$ and second moment $\\tfrac{L^2}{3}$, so its variance is $\\tfrac{L^2}3-\\tfrac{L^2}4=\\tfrac{L^2}{12}$:'
     +'$$E[X\\mid Y=y]=\\begin{cases}2, & 0<y<1\\\\\\tfrac{5-y}{2}, & 1\\le y<3\\end{cases}\\qquad\\operatorname{Var}[X\\mid Y=y]=\\begin{cases}\\tfrac{16}{12}=\\tfrac43, & 0<y<1\\\\\\tfrac{(5-y)^2}{12}, & 1\\le y<3\\end{cases}$$<br>'
     +'<b>Check.</b> The marginal has area $0.4+\\int_1^3\\tfrac{5-y}{10}\\,dy=0.4+\\tfrac{1}{10}\\big[5y-\\tfrac{y^2}2\\big]_1^3=0.4+0.6=1$. At $y=2$ the formulas of (c) give $\\tfrac32$ and $\\tfrac{9}{12}=\\tfrac34$, as in (b).',
  err:'In (b), using the joint value $\\tfrac{1}{10}$ as the conditional PDF. The slice at $y=2$ has area $\\tfrac{3}{10}$, so it is divided by $f_Y(2)=\\tfrac{3}{10}$.',
  figSol:()=>row(
    figR({ xr:[-0.4,4.6], yr:[-0.4,3.6], xticks:[1,2,3,4], yticks:[1,2,3], xlabel:'x\\ (\\text{m})', ylabel:'y\\ (\\text{m})',
      parts:[{x:[0,4], lo:0, hi:t=> Math.min(3, 5-t), brk:[2]}],
      lines:[{pts:[[0,2],[3,2]], key:'h', width:4}],
      notes:[[3.15,2.15,'Y=2','h','start',15], [3.2,2.85,'x+y=5',null,'start',14]] },
      [['h','$\\text{slab at } Y=2$']], 'tr'),
    figPdf({ f:t=> t<1 ? 2 : (5-t)/2, brk:[1], key:'out', xr:[0,3], yr:[0,2.6], xticks:[0,1,2,3], yticks:[0,1,1.5,2],
      xlabel:'y\\ (\\text{m})', ylabel:'E[X\\mid Y=y]',
      extra:a=>{ a.raw(`<circle cx="${a.sx(2).toFixed(2)}" cy="${a.sy(1.5).toFixed(2)}" r="6" fill="${C.h}"/>`); },
      legend:[['out','$E[X\\mid Y=y]$'],['h','$E[X\\mid Y=2]=\\tfrac32$','dot']], at:'tr' })) },

{ id:'D7-20', module:'M7', type:'crv', src:'FIN Q4 (a conditional support in two pieces)',
  stem:'A flower bed has the shape of a V. A seed falls at a point $(X,Y)$, in metres, uniform on the bed $0\\le y\\le1$, $1-y\\le|x|\\le2-y$. So $f_{X,Y}(x,y)=\\tfrac12$ on the bed, and $0$ elsewhere.',
  parts:['Find the marginal PDF $f_Y(y)$.',
         'Find the conditional PDF $f_{X|Y}(x\\mid y)$ for $0<y<1$, with its support.',
         'Find $E[X\\mid Y=y]$ and $\\operatorname{Var}[X\\mid Y=y]$.',
         'At $y=0.8$, find $\\operatorname{Var}[X\\mid Y=0.8]$ and $P(X>1\\mid Y=0.8)$.'],
  sol:'<b>Given.</b> $f_{X,Y}=\\tfrac12$ on the bed $0\\le y\\le1$, $1-y\\le|x|\\le2-y$.<br>'
     +'<b>Find.</b> $f_Y$, $f_{X|Y}$ with its support, $E[X\\mid Y=y]$, $\\operatorname{Var}[X\\mid Y=y]$, and two values at $y=0.8$.<br>'
     +'<b>Method.</b> For a fixed $y$, the condition $1-y\\le|x|\\le2-y$ gives two intervals of $x$, one on each side of $0$: $-(2-y)\\le x\\le-(1-y)$ and $1-y\\le x\\le2-y$. Each has length $1$.<br>'
     +'<b>Solution — (a).</b> Integrate out $x$ over both intervals:'
     +'$$f_Y(y)=\\int_{x=-(2-y)}^{-(1-y)}\\frac12\\,dx+\\int_{x=1-y}^{2-y}\\frac12\\,dx=\\frac12+\\frac12=1,\\qquad 0\\le y\\le1$$'
     +'So $Y$ is uniform on $(0,1)$.<br>'
     +'<b>Solution — (b).</b> $f_Y(y)=1>0$ on $(0,1)$. Divide the slice by it:'
     +'$$f_{X|Y}(x\\mid y)=\\frac{1/2}{1}=\\frac12\\quad\\text{for } -(2-y)\\le x\\le-(1-y)\\ \\text{ or }\\ 1-y\\le x\\le2-y$$'
     +'and $0$ elsewhere. The support is two intervals with a gap of length $2(1-y)$ between them.<br>'
     +'<b>Solution — (c).</b> The mean adds the two pieces. The integrand $x$ is odd and the two intervals are mirror images, so the pieces cancel:'
     +'$$E[X\\mid Y=y]=\\frac12\\int_{-(2-y)}^{-(1-y)}x\\,dx+\\frac12\\int_{1-y}^{2-y}x\\,dx=0$$'
     +'The mean $0$ lies in the gap, outside both intervals. The integrand $x^2$ is even, so the two pieces of the second moment are equal:'
     +'$$\\begin{aligned}E[X^2\\mid Y=y]&=2\\cdot\\frac12\\int_{1-y}^{2-y}x^2\\,dx=\\frac{(2-y)^3-(1-y)^3}{3}\\\\&=\\frac{(8-12y+6y^2-y^3)-(1-3y+3y^2-y^3)}{3}=\\frac{7-9y+3y^2}{3}\\end{aligned}$$'
     +'$$\\operatorname{Var}[X\\mid Y=y]=E[X^2\\mid Y=y]-0^2=y^2-3y+\\frac73$$<br>'
     +'<b>Solution — (d).</b> At $y=0.8$ the support is $-1.2\\le x\\le-0.2$ and $0.2\\le x\\le1.2$:'
     +'$$\\operatorname{Var}[X\\mid Y=0.8]=0.64-2.4+\\frac73=\\frac{48-180+175}{75}=\\frac{43}{75}\\approx0.5733$$'
     +'Only the right interval reaches above $1$:'
     +'$$P(X>1\\mid Y=0.8)=\\int_1^{1.2}\\frac12\\,dx=\\frac{0.2}{2}=\\frac{1}{10}$$<br>'
     +'<b>Check.</b> The bed is two strips of area $1$ each, so $\\tfrac12$ is a valid PDF. At $y=0.8$ the left piece of the mean is'
     +'$$\\frac12\\int_{-1.2}^{-0.2}x\\,dx=\\frac14\\Big[x^2\\Big]_{-1.2}^{-0.2}=\\frac14(0.04-1.44)=-0.35$$'
     +'The right piece is its mirror image and gives $+0.35$, so the mean is $0$.',
  err:'In (c), integrating $x$ over the single interval from $-(2-y)$ to $2-y$. The gap between $-(1-y)$ and $1-y$ is outside the support and carries no density.',
  figSol:()=>{ const yv = 0.8; return row(
    figR({ xr:[-2.4,2.4], yr:[-0.2,1.3], xticks:[-2,-1,1,2], yticks:[0.5], xlabel:'x\\ (\\text{m})', ylabel:'y\\ (\\text{m})', h:340,
      parts:[{x:[0,2], lo:t=> Math.max(0, 1-t), hi:t=> Math.min(1, 2-t), brk:[1]}, {x:[-2,0], lo:t=> Math.max(0, 1+t), hi:t=> Math.min(1, 2+t), brk:[-1]}],
      lines:[{pts:[[-1.2,yv],[-0.2,yv]], key:'h', width:4}, {pts:[[0.2,yv],[1.2,yv]], key:'h', width:4}],
      notes:[[1.45,0.86,'Y=0.8','h','start',15]] },
      [['h','$\\text{slab at } Y=0.8$']], 'tl'),
    figPdf({ f:t=> (t>=-1.2 && t<=-0.2) || (t>=0.2 && t<=1.2) ? 0.5 : 0, brk:[-1.2,-0.2,0.2,1.2], key:'out', shade:[{a:1, b:1.2}],
      xr:[-2.2,2.2], yr:[0,0.8], xticks:[-2,-1,0,1,2], yticks:[],
      xlabel:'x\\ (\\text{m})', ylabel:'f_{X|Y}(x\\mid 0.8)', extra:a=>{ vmark(a, 0, 'out'); a.note(0.7, 0.5, '\\tfrac12', {tex:true, anchor:'middle', color:C.out, fs:16, dy:-14}); },
      legend:[['out','$P(X>1\\mid Y=0.8)=\\tfrac{1}{10}$'],['out','$E[X\\mid Y=0.8]$','dash']], at:'tl' })); } },

{ id:'D7-21', module:'M7', type:'crv',
  stem:'A family orders $X$ pizzas, with $P_X(1)=0.5$, $P_X(2)=0.3$ and $P_X(3)=0.2$. Each pizza is vegetarian with probability $\\tfrac12$, independently of the others. So, given $X=x$, the number $Y$ of vegetarian pizzas is binomial $(x,\\tfrac12)$.',
  parts:['Find the joint PMF $P_{X,Y}(x,y)$ as a table.',
         'Find the marginal PMF $P_Y(y)$.',
         'Find the conditional PMF $P_{X|Y}(x\\mid1)$.',
         'Find the conditional PMF $P_{X|Y}(x\\mid2)$.'],
  sol:'<b>Given.</b> $P_X=(0.5,0.3,0.2)$ on $\\{1,2,3\\}$, and $P_{Y|X}(y\\mid x)=\\binom xy\\left(\\tfrac12\\right)^x$ for $y=0,\\dots,x$.<br>'
     +'<b>Find.</b> $P_{X,Y}$, $P_Y$, $P_{X|Y}(\\cdot\\mid1)$ and $P_{X|Y}(\\cdot\\mid2)$.<br>'
     +'<b>Method.</b> The joint PMF is a conditional PMF times a marginal: $P_{X,Y}(x,y)=P_{Y|X}(y\\mid x)P_X(x)$. Then $P_{X|Y}(x\\mid y)$ is the column $y$ of the table divided by its total $P_Y(y)$.<br>'
     +'<b>Solution — (a).</b> Row by row, with the binomial weights $\\left(\\tfrac12,\\tfrac12\\right)$, $\\left(\\tfrac14,\\tfrac12,\\tfrac14\\right)$ and $\\left(\\tfrac18,\\tfrac38,\\tfrac38,\\tfrac18\\right)$:'
     +'$$\\begin{array}{c|cccc} P_{X,Y}(x,y) & y=0 & y=1 & y=2 & y=3\\\\ \\hline x=1 & 0.25 & 0.25 & 0 & 0\\\\ x=2 & 0.075 & 0.15 & 0.075 & 0\\\\ x=3 & 0.025 & 0.075 & 0.075 & 0.025\\end{array}$$<br>'
     +'<b>Solution — (b).</b> Add each column:'
     +'$$\\begin{aligned}P_Y(0)&=0.25+0.075+0.025=0.35=\\frac{7}{20}\\\\P_Y(1)&=0.25+0.15+0.075=0.475=\\frac{19}{40}\\\\P_Y(2)&=0.075+0.075=0.15=\\frac{3}{20}\\\\P_Y(3)&=0.025=\\frac{1}{40}\\end{aligned}$$<br>'
     +'<b>Solution — (c).</b> $P_Y(1)>0$. Divide the column $y=1$ by $0.475$:'
     +'$$P_{X|Y}(1\\mid1)=\\frac{0.25}{0.475}=\\frac{10}{19},\\quad P_{X|Y}(2\\mid1)=\\frac{0.15}{0.475}=\\frac{6}{19},\\quad P_{X|Y}(3\\mid1)=\\frac{0.075}{0.475}=\\frac{3}{19}$$<br>'
     +'<b>Solution — (d).</b> The column $y=2$ has two nonzero cells. Divide by $0.15$:'
     +'$$P_{X|Y}(2\\mid2)=\\frac{0.075}{0.15}=\\frac12,\\qquad P_{X|Y}(3\\mid2)=\\frac{0.075}{0.15}=\\frac12$$'
     +'and $P_{X|Y}(1\\mid2)=0$: one pizza cannot hold two vegetarian pizzas.<br>'
     +'<b>Check.</b> $P_Y$ adds to $0.35+0.475+0.15+0.025=1$. The answer to (c) adds to $\\tfrac{10+6+3}{19}=1$.',
  err:'In (c), reading the column $y=1$ of the table as the conditional PMF. Its total is $P_Y(1)=0.475$, so each cell is divided by it.',
  figSol:()=>row(
    figT({ xs:[1,2,3], ys:[0,1,2,3], cells:[['0.25','0.25','0','0'],['0.075','0.15','0.075','0'],['0.025','0.075','0.075','0.025']], cw:80, ch:56, hw:104,
      key:(i,j)=> j===1 ? 'h' : null }),
    figP({ xs:[1,2,3], ps:[10/19,6/19,3/19], labs:true, pl:['\\tfrac{10}{19}','\\tfrac{6}{19}','\\tfrac{3}{19}'], key:()=> 'out',
      xr:[0.3,3.7], yr:[0,0.72], yticks:[], xlabel:'x', ylabel:'P_{X|Y}(x\\mid 1)' },
      [['out','$P_{X|Y}(x\\mid1)$','dot']], 'tr')) },

{ id:'D7-22', module:'M7', type:'crv',
  stem:'A square tablecloth has side $X$ metres, uniform on $(1,3)$. Given $X=x$, a stain on it covers an area $Y$, in m$^2$, uniform on $(0,x^2)$.',
  parts:['Find the joint PDF $f_{X,Y}(x,y)$, with its support.',
         'Find the marginal PDF $f_Y(y)$ for $0<y<1$ and for $1<y<9$.',
         'Find $f_Y(4)$ and the conditional PDF $f_{X|Y}(x\\mid4)$.',
         'Find $P(X>2.5\\mid Y=4)$.'],
  sol:'<b>Given.</b> $f_X(x)=\\tfrac12$ on $(1,3)$, and $f_{Y|X}(y\\mid x)=\\tfrac{1}{x^2}$ on $(0,x^2)$.<br>'
     +'<b>Find.</b> $f_{X,Y}$, $f_Y$, $f_Y(4)$, $f_{X|Y}(x\\mid4)$ and $P(X>2.5\\mid Y=4)$.<br>'
     +'<b>Method.</b> The joint PDF is $f_{Y|X}f_X$. For a fixed $y$, the support needs $x>1$ and $x^2>y$, that is $x>\\sqrt y$. So the lower limit in $x$ is $1$ when $y<1$ and $\\sqrt y$ when $y>1$.<br>'
     +'<b>Solution — (a).</b> Multiply:'
     +'$$f_{X,Y}(x,y)=\\frac{1}{x^2}\\cdot\\frac12=\\frac{1}{2x^2},\\qquad 1<x<3,\\ 0<y<x^2$$'
     +'and $0$ elsewhere.<br>'
     +'<b>Solution — (b).</b> An antiderivative of $\\tfrac{1}{2x^2}$ is $-\\tfrac{1}{2x}$. For $0<y<1$, $x$ runs over $(1,3)$:'
     +'$$f_Y(y)=\\int_{x=1}^{3}\\frac{1}{2x^2}\\,dx=\\frac12\\Big[-\\frac1x\\Big]_1^3=\\frac12\\left(1-\\frac13\\right)=\\frac13$$'
     +'For $1<y<9$, $x$ runs over $(\\sqrt y,3)$:'
     +'$$f_Y(y)=\\int_{x=\\sqrt y}^{3}\\frac{1}{2x^2}\\,dx=\\frac12\\left(\\frac{1}{\\sqrt y}-\\frac13\\right)=-\\frac16+\\frac{1}{2\\sqrt y}$$<br>'
     +'<b>Solution — (c).</b> At $y=4$, $\\sqrt y=2$:'
     +'$$f_Y(4)=-\\frac16+\\frac14=\\frac{1}{12}$$'
     +'This is positive. The slice at $y=4$ runs over $2<x<3$:'
     +'$$f_{X|Y}(x\\mid4)=\\frac{1/(2x^2)}{1/12}=\\frac{6}{x^2},\\qquad 2<x<3$$<br>'
     +'<b>Solution — (d).</b> Integrate the conditional PDF from $2.5$ to $3$:'
     +'$$P(X>2.5\\mid Y=4)=\\int_{2.5}^{3}\\frac{6}{x^2}\\,dx=6\\Big[-\\frac1x\\Big]_{2.5}^{3}=6\\left(0.4-\\frac13\\right)=6\\cdot\\frac{1}{15}=\\frac25$$<br>'
     +'<b>Check.</b> The conditional PDF has area $6\\big[-\\tfrac1x\\big]_2^3=6\\left(\\tfrac12-\\tfrac13\\right)=1$. The marginal has area'
     +'$$\\int_0^1\\frac13\\,dy+\\Big[-\\frac y6+\\sqrt y\\Big]_1^9=\\frac13+\\frac32-\\frac56=1$$',
  err:'In (b), integrating $x$ from $1$ to $3$ for every $y$. For $y>1$ a cloth with $x^2<y$ cannot carry the stain, so the lower limit is $\\sqrt y$.',
  figSol:()=>row(
    figR({ xr:[-0.3,3.5], yr:[-0.8,10], xticks:[1,2,3], yticks:[1,4,9], xlabel:'x\\ (\\text{m})', ylabel:'y\\ (\\text{m}^2)',
      parts:[{x:[1,3], lo:0, hi:t=> t*t}, {x:[2.5,3], lo:3.85, hi:4.15, key:'out', outline:false}],
      lines:[{pts:[[2,4],[3,4]], key:'h', width:4}],
      notes:[[1.25,4.4,'Y=4','h','start',15], [1.6,8.4,'y=x^2',null,'start',14]] },
      [['h','$\\text{slab at } Y=4$']], 'tl'),
    figPdf({ f:t=> t>2 && t<3 ? 6/(t*t) : 0, brk:[2,3], key:'out', shade:[{a:2.5, b:3}], xr:[0.8,3.4], yr:[0,1.9], xticks:[1,2,2.5,3], yticks:[0,0.5,1,1.5],
      xlabel:'x\\ (\\text{m})', ylabel:'f_{X|Y}(x\\mid 4)',
      legend:[['out','$P(X>2.5\\mid Y=4)=\\tfrac25$']], at:'tl' })) },

{ id:'D7-23', module:'M7', type:'crv',
  stem:'A bakery records, as fractions of the day\'s capacity, the bread $X$ and the cake $Y$ that it sells. Their joint PDF is $f_{X,Y}(x,y)=\\tfrac{12}{7}(x^2+xy)$ for $0\\le x\\le1$, $0\\le y\\le1$, and $0$ elsewhere.',
  parts:['Find the marginal PDFs $f_X(x)$ and $f_Y(y)$.',
         'Find the conditional PDF $f_{Y|X}(y\\mid x)$ for $0<x\\le1$.',
         'Find $f_{Y|X}(y\\mid\\tfrac12)$.',
         'Find $P(Y>\\tfrac12\\mid X=\\tfrac12)$.'],
  sol:'<b>Given.</b> $f_{X,Y}=\\tfrac{12}{7}(x^2+xy)$ on the unit square.<br>'
     +'<b>Find.</b> $f_X$, $f_Y$, $f_{Y|X}$, the slice at $x=\\tfrac12$, and $P(Y>\\tfrac12\\mid X=\\tfrac12)$.<br>'
     +'<b>Method.</b> Each marginal integrates out the other variable over $[0,1]$. Then $f_{Y|X}(y\\mid x)=f_{X,Y}(x,y)/f_X(x)$ wherever $f_X(x)>0$.<br>'
     +'<b>Solution — (a).</b> Integrate out $y$, then $x$:'
     +'$$f_X(x)=\\int_{y=0}^{1}\\frac{12}{7}(x^2+xy)\\,dy=\\frac{12}{7}\\left(x^2+\\frac x2\\right)=\\frac{6x(2x+1)}{7},\\qquad 0\\le x\\le1$$'
     +'$$f_Y(y)=\\int_{x=0}^{1}\\frac{12}{7}(x^2+xy)\\,dx=\\frac{12}{7}\\left(\\frac13+\\frac y2\\right)=\\frac{2(3y+2)}{7},\\qquad 0\\le y\\le1$$<br>'
     +'<b>Solution — (b).</b> $f_X(x)>0$ for $0<x\\le1$. Divide, and cancel the factor $x$:'
     +'$$f_{Y|X}(y\\mid x)=\\frac{\\tfrac{12}{7}x(x+y)}{\\tfrac{6}{7}x(2x+1)}=\\frac{2(x+y)}{2x+1},\\qquad 0\\le y\\le1$$<br>'
     +'<b>Solution — (c).</b> Put $x=\\tfrac12$, so $2x+1=2$:'
     +'$$f_{Y|X}\\left(y\\,\\middle|\\,\\tfrac12\\right)=\\frac{2\\left(\\tfrac12+y\\right)}{2}=y+\\frac12,\\qquad 0\\le y\\le1$$<br>'
     +'<b>Solution — (d).</b> Integrate the slice from $\\tfrac12$ to $1$:'
     +'$$\\begin{aligned}P\\left(Y>\\tfrac12\\,\\middle|\\,X=\\tfrac12\\right)&=\\int_{1/2}^{1}\\left(y+\\frac12\\right)dy=\\Big[\\frac{y^2}{2}+\\frac y2\\Big]_{1/2}^{1}\\\\&=1-\\left(\\frac18+\\frac14\\right)=\\frac58\\end{aligned}$$<br>'
     +'<b>Check.</b> The slice of (c) has area $\\big[\\tfrac{y^2}2+\\tfrac y2\\big]_0^1=1$. The marginal $f_X$ has area $\\tfrac67\\big[\\tfrac{2x^3}3+\\tfrac{x^2}2\\big]_0^1=\\tfrac67\\cdot\\tfrac76=1$. The slice depends on $x$, so $X$ and $Y$ are dependent.',
  err:'In (c), using the slice $f_{X,Y}\\left(\\tfrac12,y\\right)=\\tfrac{12}{7}\\left(\\tfrac14+\\tfrac y2\\right)$ as the conditional PDF. Its area is $f_X\\left(\\tfrac12\\right)=\\tfrac67$, so it is divided by that number.',
  figSol:()=>row(
    figR({ xr:[-0.12,1.2], yr:[-0.12,1.15], xticks:[0.5,1], yticks:[0.5,1],
      parts:[{x:[0,1], lo:0, hi:1}, {x:[0.48,0.52], lo:0.5, hi:1, key:'out', outline:false}],
      lines:[{pts:[[0.5,0],[0.5,1]], key:'h', width:4}],
      notes:[[0.56,0.2,'X=\\tfrac12','h','start',15]] },
      [['h','$\\text{slab at } X=\\tfrac12$']], 'tr'),
    figPdf({ f:t=> t>=0 && t<=1 ? t+0.5 : 0, brk:[0,1], key:'out', shade:[{a:0.5, b:1}], xr:[-0.1,1.2], yr:[0,1.8], xticks:[0,0.5,1], yticks:[0,0.5,1,1.5],
      xlabel:'y', ylabel:'f_{Y|X}(y\\mid \\tfrac12)',
      legend:[['out','$P(Y>\\tfrac12\\mid X=\\tfrac12)=\\tfrac58$']], at:'tl' })) },

{ id:'D7-24', module:'M7', type:'crv',
  stem:'A torch holds two identical battery cells that run together. Their lifetimes are independent exponentials with mean $4$ h. Let $X$ be the time of the first failure and $Y$ the time of the second. The pair has the joint PDF $f_{X,Y}(x,y)=\\tfrac18e^{-(x+y)/4}$ for $0<x<y$, and $0$ elsewhere.',
  parts:['Find $f_X(x)$ and the conditional PDF $f_{Y|X}(y\\mid x)$. Say what it means.',
         'Find $E[Y\\mid X=x]$.',
         'Find $f_Y(y)$, and $P(X<\\tfrac y2\\mid Y=y)$ at $y=16$.',
         'Find $E[X]$, and $E[Y]$ in two ways.'],
  sol:'<b>Given.</b> $f_{X,Y}=\\tfrac18e^{-x/4}e^{-y/4}$ on the wedge $0<x<y$.<br>'
     +'<b>Find.</b> $f_X$, $f_{Y|X}$, $E[Y\\mid X=x]$, $f_Y$, $P(X<8\\mid Y=16)$, $E[X]$ and $E[Y]$.<br>'
     +'<b>Method.</b> For a fixed $x$, $y$ runs from $x$ to $\\infty$. For a fixed $y$, $x$ runs from $0$ to $y$. Divide each slice by its marginal. A conditional mean of a shifted exponential uses the substitution $u=y-x$.<br>'
     +'<b>Solution — (a).</b> Integrate out $y$:'
     +'$$f_X(x)=\\int_{y=x}^{\\infty}\\frac18e^{-x/4}e^{-y/4}\\,dy=\\frac18e^{-x/4}\\cdot4e^{-x/4}=\\frac12e^{-x/2},\\qquad x>0$$'
     +'So $X$ is exponential with mean $2$ h: the first of two failures. Divide the slice by $f_X(x)>0$:'
     +'$$f_{Y|X}(y\\mid x)=\\frac{\\tfrac18e^{-(x+y)/4}}{\\tfrac12e^{-x/2}}=\\frac14e^{-(y-x)/4},\\qquad y>x$$'
     +'Given the first failure at $x$, the other cell lasts a further exponential time with mean $4$ h. It starts again as new.<br>'
     +'<b>Solution — (b).</b> Substitute $u=y-x$: $y=x$ gives $u=0$, and $dy=du$. An exponential with mean $4$ has $\\int_0^\\infty u\\,\\tfrac14e^{-u/4}\\,du=4$:'
     +'$$E[Y\\mid X=x]=\\int_x^\\infty y\\,\\frac14e^{-(y-x)/4}\\,dy=\\int_0^\\infty(u+x)\\frac14e^{-u/4}\\,du=4+x\\ \\text{h}$$<br>'
     +'<b>Solution — (c).</b> Integrate out $x$:'
     +'$$f_Y(y)=\\int_{x=0}^{y}\\frac18e^{-x/4}e^{-y/4}\\,dx=\\frac18e^{-y/4}\\cdot4\\left(1-e^{-y/4}\\right)=\\frac12e^{-y/4}\\left(1-e^{-y/4}\\right),\\qquad y>0$$'
     +'At $y=16$, $f_Y(16)>0$. The slice runs over $0<x<16$, and $e^{-16/4}=e^{-4}$ cancels:'
     +'$$f_{X|Y}(x\\mid16)=\\frac{\\tfrac18e^{-x/4}e^{-4}}{\\tfrac12e^{-4}\\left(1-e^{-4}\\right)}=\\frac{e^{-x/4}}{4\\left(1-e^{-4}\\right)},\\qquad 0<x<16$$'
     +'Integrate it from $0$ to $8$, and use $1-e^{-4}=(1-e^{-2})(1+e^{-2})$:'
     +'$$P(X<8\\mid Y=16)=\\frac{1-e^{-2}}{1-e^{-4}}=\\frac{1}{1+e^{-2}}\\approx0.8808$$<br>'
     +'<b>Solution — (d).</b> $X$ is exponential with mean $2$, so $E[X]=2$ h. By iterated expectation and (b):'
     +'$$E[Y]=E\\big[E[Y\\mid X]\\big]=E[X+4]=2+4=6\\ \\text{h}$$'
     +'From the marginal, write $f_Y(y)=2\\cdot\\tfrac14e^{-y/4}-\\tfrac12e^{-y/2}$. Each term is a multiple of an exponential PDF, with means $4$ and $2$:'
     +'$$E[Y]=2\\cdot4-1\\cdot2=6\\ \\text{h}$$<br>'
     +'<b>Check.</b> The marginal of (c) has area $2\\cdot1-1=1$. The conditional PDF of (a) has area $\\big[-e^{-(y-x)/4}\\big]_x^\\infty=1$.',
  err:'In (a), giving $f_{Y|X}(y\\mid x)=\\tfrac18e^{-(x+y)/4}$, or the support $y>0$. The slice is divided by $f_X(x)$, and $Y$ cannot be less than $X$.',
  figSol:()=>row(
    figR({ xr:[-1.2,21], yr:[-1.2,21], xticks:[4,8,12,16,20], yticks:[4,8,12,16,20], xlabel:'x\\ (\\text{h})', ylabel:'y\\ (\\text{h})',
      parts:[{x:[0,20], lo:t=>t, hi:20}, {x:[0,8], lo:15.6, hi:16.4, key:'out', outline:false}],
      lines:[{pts:[[0,16],[16,16]], key:'h', width:4}],
      notes:[[1,17.4,'Y=16','h','start',15], [10.5,8.6,'y=x',null,'start',14]] },
      [['h','$\\text{slab at } Y=16$'],['out','$\\{X<8\\}$']], 'tr'),
    figPdf({ f:t=> t>0 && t<16 ? Math.exp(-t/4)/(4*(1-Math.exp(-4))) : 0, brk:[0,16], key:'out', shade:[{a:0, b:8}],
      xr:[-1,18], yr:[0,0.3], xticks:[0,4,8,12,16], yticks:[0,0.1,0.2],
      xlabel:'x\\ (\\text{h})', ylabel:'f_{X|Y}(x\\mid 16)',
      legend:[['out','$P(X<8\\mid Y=16)\\approx0.8808$']], at:'tr' })) },

/* ---- 7.5 conditional expected value given a random variable ------------- */

{ id:'D7-25', module:'M7', type:'citer',
  stem:'At a toll gate, $X$ is the number of adults in a car, with $P_X(1)=0.3$ and $P_X(3)=0.7$. $Y$ is the number of large bags in the car. Given $X$, the PMF of $Y$ is'
     +'$$\\begin{array}{c|ccc} & y=0 & y=1 & y=2\\\\ \\hline P_{Y|X}(y\\mid1) & 0.6 & 0.4 & 0\\\\ P_{Y|X}(y\\mid3) & 0.2 & 0.5 & 0.3\\end{array}$$',
  parts:['Find $E[Y\\mid X=1]$, $E[Y\\mid X=3]$ and $\\operatorname{Var}[Y\\mid X=3]$.',
         'Find $E[Y]$ by iterated expectation.',
         'Find the marginal PMF $P_Y(y)$, and check $E[Y]$ from it.',
         'Find $E[X\\mid Y=1]$.'],
  sol:'<b>Given.</b> $P_X(1)=0.3$, $P_X(3)=0.7$, and the two conditional PMFs of $Y$ above.<br>'
     +'<b>Find.</b> The conditional means and variance, $E[Y]$ by two routes, $P_Y$ and $E[X\\mid Y=1]$.<br>'
     +'<b>Method.</b> $E[Y\\mid X=x]$ is a sum against $P_{Y|X}(\\cdot\\mid x)$. Iterated expectation weights these means by $P_X$. For the reverse direction, build the joint table $P_{Y|X}P_X$ and divide a column by its total.<br>'
     +'<b>Solution — (a).</b> Sums against each row:'
     +'$$E[Y\\mid X=1]=0(0.6)+1(0.4)+2(0)=0.4=\\frac25$$'
     +'$$E[Y\\mid X=3]=0(0.2)+1(0.5)+2(0.3)=1.1=\\frac{11}{10}$$'
     +'$$E[Y^2\\mid X=3]=0+1(0.5)+4(0.3)=1.7,\\qquad\\operatorname{Var}[Y\\mid X=3]=1.7-1.1^2=0.49$$<br>'
     +'<b>Solution — (b).</b> Weight the conditional means by $P_X$:'
     +'$$E[Y]=E\\big[E[Y\\mid X]\\big]=0.4(0.3)+1.1(0.7)=0.12+0.77=0.89$$<br>'
     +'<b>Solution — (c).</b> The joint PMF is $P_{Y|X}(y\\mid x)P_X(x)$. The row $x=1$ is $0.18$, $0.12$, $0$, and the row $x=3$ is $0.14$, $0.35$, $0.21$. Add each column:'
     +'$$P_Y(0)=0.18+0.14=0.32,\\qquad P_Y(1)=0.12+0.35=0.47,\\qquad P_Y(2)=0+0.21=0.21$$'
     +'$$E[Y]=0(0.32)+1(0.47)+2(0.21)=0.89$$'
     +'This agrees with (b).<br>'
     +'<b>Solution — (d).</b> $P_Y(1)=0.47>0$. Divide the column $y=1$ by it:'
     +'$$P_{X|Y}(1\\mid1)=\\frac{0.12}{0.47}=\\frac{12}{47},\\qquad P_{X|Y}(3\\mid1)=\\frac{0.35}{0.47}=\\frac{35}{47}$$'
     +'$$E[X\\mid Y=1]=1\\cdot\\frac{12}{47}+3\\cdot\\frac{35}{47}=\\frac{117}{47}\\approx2.489$$<br>'
     +'<b>Check.</b> $P_Y$ adds to $0.32+0.47+0.21=1$. The mean $2.489$ lies between the values $1$ and $3$ of $X$.',
  err:'In (b), averaging $0.4$ and $1.1$ with equal weights, which gives $0.75$. The weights are $P_X(1)=0.3$ and $P_X(3)=0.7$.',
  figSol:()=>row(
    figT({ xs:[1,3], ys:[0,1,2], cells:[['0.18','0.12','0'],['0.14','0.35','0.21']], cw:86, ch:58, hw:104,
      mx:['0.3','0.7'], my:['0.32','0.47','0.21'], key:(i,j)=> j===1 ? 'h' : null }),
    figP({ xs:[1,3], ps:[12/47,35/47], labs:true, pl:['\\tfrac{12}{47}','\\tfrac{35}{47}'], key:()=> 'out',
      xr:[0.2,3.8], xticks:[1,2,3], yr:[0,1], yticks:[], xlabel:'x', ylabel:'P_{X|Y}(x\\mid 1)', extra:a=> vmark(a, 117/47, 'out') },
      [['out','$E[X\\mid Y=1]\\approx2.489$','dash']], 'tl')) },

{ id:'D7-26', module:'M7', type:'citer',
  stem:'A climbing plant grows to a height $X$, in metres, with PDF $f_X(x)=\\tfrac38x^2$ for $0<x<2$. A snail climbs it and stops at a height $Y$. Given $X=x$, the conditional PDF of $Y$ is $f_{Y|X}(y\\mid x)=\\tfrac{3y^2}{x^3}$ for $0<y<x$.',
  parts:['Find $E[Y\\mid X=x]$ and $E[Y^2\\mid X=x]$.',
         'Find $E[Y]$ by iterated expectation.',
         'Find $E[Y^2]$ and $\\operatorname{Var}[Y]$.'],
  sol:'<b>Given.</b> $f_X(x)=\\tfrac38x^2$ on $(0,2)$, and $f_{Y|X}(y\\mid x)=\\tfrac{3y^2}{x^3}$ on $(0,x)$.<br>'
     +'<b>Find.</b> $E[Y\\mid X=x]$, $E[Y^2\\mid X=x]$, $E[Y]$, $E[Y^2]$ and $\\operatorname{Var}[Y]$.<br>'
     +'<b>Method.</b> The conditional moments are integrals against $f_{Y|X}$. Iterated expectation then turns them into means of functions of $X$, which are integrals against $f_X$.<br>'
     +'<b>Solution — (a).</b> For a fixed $x$ in $(0,2)$:'
     +'$$E[Y\\mid X=x]=\\int_0^xy\\,\\frac{3y^2}{x^3}\\,dy=\\frac{3}{x^3}\\Big[\\frac{y^4}4\\Big]_0^x=\\frac{3x}{4}$$'
     +'$$E[Y^2\\mid X=x]=\\int_0^xy^2\\,\\frac{3y^2}{x^3}\\,dy=\\frac{3}{x^3}\\Big[\\frac{y^5}5\\Big]_0^x=\\frac{3x^2}{5}$$<br>'
     +'<b>Solution — (b).</b> By (a), $E[Y\\mid X]=\\tfrac34X$. First the mean of $X$:'
     +'$$E[X]=\\int_0^2x\\cdot\\frac38x^2\\,dx=\\frac38\\Big[\\frac{x^4}4\\Big]_0^2=\\frac38\\cdot4=\\frac32$$'
     +'$$E[Y]=E\\big[E[Y\\mid X]\\big]=\\frac34E[X]=\\frac34\\cdot\\frac32=\\frac98\\ \\text{m}$$<br>'
     +'<b>Solution — (c).</b> By (a), $E[Y^2\\mid X]=\\tfrac35X^2$:'
     +'$$E[X^2]=\\int_0^2x^2\\cdot\\frac38x^2\\,dx=\\frac38\\Big[\\frac{x^5}5\\Big]_0^2=\\frac38\\cdot\\frac{32}{5}=\\frac{12}{5}$$'
     +'$$E[Y^2]=\\frac35E[X^2]=\\frac35\\cdot\\frac{12}{5}=\\frac{36}{25}$$'
     +'$$\\operatorname{Var}[Y]=\\frac{36}{25}-\\left(\\frac98\\right)^2=\\frac{2304-2025}{1600}=\\frac{279}{1600}\\approx0.1744\\ \\text{m}^2$$<br>'
     +'<b>Check.</b> The joint PDF is $f_{Y|X}f_X=\\tfrac{9y^2}{8x}$ on $0<y<x<2$. The mean of $Y$ directly, with $y$ inside:'
     +'$$E[Y]=\\int_{x=0}^{2}\\int_{y=0}^{x}y\\,\\frac{9y^2}{8x}\\,dy\\,dx=\\int_0^2\\frac{9}{8x}\\cdot\\frac{x^4}{4}\\,dx=\\int_0^2\\frac{9x^3}{32}\\,dx=\\frac{9\\cdot16}{128}=\\frac98$$',
  err:'In (b), replacing $X$ by a fixed height such as $2$ in $\\tfrac34X$, which gives $\\tfrac32$. The conditional mean is a function of $X$, and its mean uses $f_X$.',
  figSol:()=>row(
    figPdf({ f:t=> 0.75*t, key:'out', xr:[0,2], yr:[0,1.75], xticks:[0,0.5,1,1.5,2], yticks:[0,0.5,1,1.5],
      xlabel:'x\\ (\\text{m})', ylabel:'E[Y\\mid X=x]', extra:a=> a.hline ? a.hline(9/8, { color:C.h, dash:'5 4', width:1.6 }) : null,
      legend:[['out','$E[Y\\mid X=x]=\\tfrac{3x}{4}$'],['h','$E[Y]=\\tfrac98$','dash']], at:'tl' }),
    figPdf({ f:t=> t>0 && t<2 ? 3*t*t/8 : 0, brk:[0,2], xr:[-0.15,2.3], yr:[0,1.75], xticks:[0,0.5,1,1.5,2], yticks:[0,0.5,1,1.5],
      xlabel:'x\\ (\\text{m})', ylabel:'f_X(x)',
      legend:[['in','$f_X(x)=\\tfrac38x^2$']], at:'tl' })) },

{ id:'D7-27', module:'M7', type:'citer',
  stem:'A football team gets $N$ free kicks in a match, where $N$ is uniform on $\\{1,2,3,4\\}$. Each kick scores with probability $0.4$, independently of the others. So, given $N=n$, the number $K$ of goals from free kicks is binomial $(n,0.4)$.',
  parts:['Find $E[K\\mid N=n]$ and $E[K^2\\mid N=n]$.',
         'Find $E[K]$, $E[K^2]$ and $\\operatorname{Var}[K]$ by iterated expectation.',
         'Find $P(K=0)$.',
         'Find $E[N\\mid K=0]$.'],
  sol:'<b>Given.</b> $P_N(n)=\\tfrac14$ for $n=1,2,3,4$, and $K$ binomial $(n,0.4)$ given $N=n$.<br>'
     +'<b>Find.</b> The conditional moments, $E[K]$, $E[K^2]$, $\\operatorname{Var}[K]$, $P(K=0)$ and $E[N\\mid K=0]$.<br>'
     +'<b>Method.</b> A binomial $(n,p)$ has mean $np$ and variance $np(1-p)$. Iterated expectation weights the conditional moments by $P_N$. For the reverse direction, divide the joint values with $k=0$ by $P(K=0)$.<br>'
     +'<b>Solution — (a).</b> With $p=0.4$, the variance is $0.24n$, so'
     +'$$E[K\\mid N=n]=0.4n,\\qquad E[K^2\\mid N=n]=0.24n+(0.4n)^2=0.24n+0.16n^2$$<br>'
     +'<b>Solution — (b).</b> The uniform $N$ has $E[N]=\\tfrac{1+2+3+4}{4}=2.5$ and $E[N^2]=\\tfrac{1+4+9+16}{4}=7.5$:'
     +'$$E[K]=0.4\\,E[N]=0.4(2.5)=1$$'
     +'$$E[K^2]=0.24\\,E[N]+0.16\\,E[N^2]=0.6+1.2=1.8=\\frac95$$'
     +'$$\\operatorname{Var}[K]=\\frac95-1^2=\\frac45$$<br>'
     +'<b>Solution — (c).</b> Given $N=n$, no kick scores with probability $0.6^n$. By the partition theorem:'
     +'$$\\begin{aligned}P(K=0)&=\\frac14\\left(0.6+0.36+0.216+0.1296\\right)\\\\&=\\frac14(1.3056)=0.3264=\\frac{204}{625}\\end{aligned}$$<br>'
     +'<b>Solution — (d).</b> $P_{N|K}(n\\mid0)=\\tfrac{\\frac14(0.6)^n}{0.3264}=\\tfrac{0.6^n}{1.3056}$. The mean against it:'
     +'$$E[N\\mid K=0]=\\frac{1(0.6)+2(0.36)+3(0.216)+4(0.1296)}{1.3056}=\\frac{2.4864}{1.3056}\\approx1.904$$<br>'
     +'<b>Check.</b> The conditional PMF of (d) adds to $\\tfrac{1.3056}{1.3056}=1$. No goals makes a small $N$ more likely, so $E[N\\mid K=0]=1.904$ lies below $E[N]=2.5$.',
  err:'In (b), writing $E[K^2]=(0.4)^2E[N^2]$. That drops the conditional variance $0.24n$, and gives $1.2$ in place of $1.8$.',
  figSol:()=>row(
    figP({ xs:[1,2,3,4], ps:[0.4,0.8,1.2,1.6], labs:true, pl:['0.4','0.8','1.2','1.6'], key:()=> 'out',
      xr:[0.3,4.7], yr:[0,2], yticks:[0,0.5,1,1.5], xlabel:'n', ylabel:'E[K\\mid N=n]', extra:a=> a.hline ? a.hline(1, { color:C.h, dash:'5 4', width:1.6 }) : null },
      [['out','$E[K\\mid N=n]=0.4n$','dot'],['h','$E[K]=1$','dash']], 'tl'),
    figP({ xs:[1,2,3,4], ps:[0.6,0.36,0.216,0.1296].map(v=> v/1.3056), key:()=> 'out',
      xr:[0.3,4.7], yr:[0,0.6], yticks:[0,0.2,0.4], xlabel:'n', ylabel:'P_{N|K}(n\\mid 0)', extra:a=> vmark(a, 2.4864/1.3056, 'out') },
      [['out','$E[N\\mid K=0]\\approx1.904$','dash']], 'tr')) },

{ id:'D7-28', module:'M7', type:'citer',
  stem:'The speed $Y$ of a car, in units of $10$ m/s, is uniform on $(0,2)$. Given $Y=y$, its braking distance $X$, in units of $10$ m, is uniform on $(0,y^2)$.',
  parts:['Find $E[X\\mid Y=y]$ and $\\operatorname{Var}[X\\mid Y=y]$.',
         'Find $E[X]$ by iterated expectation.',
         'Find the marginal PDF $f_X(x)$, and check $E[X]$ from it.',
         'Find $P\\big(E[X\\mid Y]>1\\big)$.'],
  sol:'<b>Given.</b> $f_Y(y)=\\tfrac12$ on $(0,2)$, and $f_{X|Y}(x\\mid y)=\\tfrac{1}{y^2}$ on $(0,y^2)$.<br>'
     +'<b>Find.</b> $E[X\\mid Y=y]$, $\\operatorname{Var}[X\\mid Y=y]$, $E[X]$ by two routes, $f_X$, and $P(E[X\\mid Y]>1)$.<br>'
     +'<b>Method.</b> Given $Y=y$, $X$ is uniform, so its mean and variance are known. $E[X\\mid Y]$ is a function of $Y$, so its mean and its probabilities come from $f_Y$.<br>'
     +'<b>Solution — (a).</b> A uniform PDF on $(0,L)$ has mean $\\tfrac L2$ and variance $\\tfrac{L^2}{12}$. With $L=y^2$:'
     +'$$E[X\\mid Y=y]=\\frac{y^2}{2},\\qquad\\operatorname{Var}[X\\mid Y=y]=\\frac{y^4}{12}$$<br>'
     +'<b>Solution — (b).</b> Weight by $f_Y$:'
     +'$$E[X]=E\\left[\\frac{Y^2}{2}\\right]=\\int_0^2\\frac{y^2}{2}\\cdot\\frac12\\,dy=\\frac14\\Big[\\frac{y^3}{3}\\Big]_0^2=\\frac14\\cdot\\frac83=\\frac23$$<br>'
     +'<b>Solution — (c).</b> The joint PDF is $\\tfrac{1}{y^2}\\cdot\\tfrac12=\\tfrac{1}{2y^2}$ on $0<y<2$, $0<x<y^2$. For a fixed $x$ in $(0,4)$, $y$ runs from $\\sqrt x$ to $2$:'
     +'$$f_X(x)=\\int_{y=\\sqrt x}^{2}\\frac{1}{2y^2}\\,dy=\\frac12\\Big[-\\frac1y\\Big]_{\\sqrt x}^{2}=-\\frac14+\\frac{1}{2\\sqrt x},\\qquad 0<x<4$$'
     +'The mean from it, with $x\\cdot\\tfrac{1}{2\\sqrt x}=\\tfrac{\\sqrt x}{2}$:'
     +'$$E[X]=\\int_0^4\\left(-\\frac x4+\\frac{\\sqrt x}{2}\\right)dx=\\Big[-\\frac{x^2}{8}+\\frac{x^{3/2}}{3}\\Big]_0^4=-2+\\frac83=\\frac23$$'
     +'This agrees with (b).<br>'
     +'<b>Solution — (d).</b> $E[X\\mid Y]=\\tfrac{Y^2}{2}$ exceeds $1$ when $Y^2>2$, that is $Y>\\sqrt2$, since $Y>0$:'
     +'$$P\\left(\\frac{Y^2}2>1\\right)=P(Y>\\sqrt2)=\\frac{2-\\sqrt2}{2}=1-\\frac{\\sqrt2}2\\approx0.2929$$<br>'
     +'<b>Check.</b> The marginal has area $\\big[-\\tfrac x4+\\sqrt x\\big]_0^4=-1+2=1$.',
  err:'In (b), writing $E[X]=\\tfrac{(E[Y])^2}{2}=\\tfrac12$. The mean of $\\tfrac{Y^2}{2}$ needs $E[Y^2]=\\tfrac43$, not $(E[Y])^2$.',
  figSol:()=>{ const r2 = Math.SQRT2; return row(
    figPdf({ f:t=> t*t/2, key:'out', xr:[0,2], yr:[0,2.3], xticks:[0,0.5,1,r2,2], yticks:[0,0.5,1.5,2],
      axes:{xtickfmt:tickNames([[0,'0'],[0.5,'0.5'],[1,'1'],[2,'2']])},
      xlabel:'y', ylabel:'E[X\\mid Y=y]', extra:a=>{ a.note(r2, 0, '\\sqrt2', {tex:true, anchor:'middle', color:C.muted, fs:14, dy:22}); if(a.hline) a.hline(1, { color:C.h, dash:'5 4', width:1.6 }); vmark(a, r2, 'h'); },
      legend:[['out','$E[X\\mid Y=y]=\\tfrac{y^2}{2}$'],['h','$\\text{level } 1$','dash']], at:'tl' }),
    figPdf({ f:t=> t>0 && t<2 ? 0.5 : 0, brk:[0,2], key:'mid', shade:[{a:r2, b:2}], xr:[-0.15,2.3], yr:[0,0.8], xticks:[0,0.5,1,r2,2], yticks:[0,0.25,0.5],
      axes:{xtickfmt:tickNames([[0,'0'],[0.5,'0.5'],[1,'1'],[2,'2']])},
      xlabel:'y', ylabel:'f_Y(y)', extra:a=> a.note(r2, 0, '\\sqrt2', {tex:true, anchor:'middle', color:C.muted, fs:14, dy:22}),
      legend:[['out','$P(Y>\\sqrt2)\\approx0.2929$']], at:'tl' })); } },

{ id:'D7-29', module:'M7', type:'citer',
  stem:'At a market, $Y=1$ on a dry day (probability $0.6$) and $Y=2$ on a rainy day (probability $0.4$). $X$ is the change in the price of a bunch of flowers, in euros: $-1$, $0$ or $1$. Given $Y$, the PMF of $X$ is'
     +'$$\\begin{array}{c|ccc} & x=-1 & x=0 & x=1\\\\ \\hline P_{X|Y}(x\\mid1) & \\tfrac14 & \\tfrac12 & \\tfrac14\\\\ P_{X|Y}(x\\mid2) & \\tfrac12 & 0 & \\tfrac12\\end{array}$$',
  parts:['Find the joint PMF $P_{X,Y}(x,y)$ and the marginal PMF $P_X(x)$.',
         'Find $E[X\\mid Y=y]$ and $\\operatorname{Var}[X\\mid Y=y]$ for $y=1,2$.',
         'Find $E[X]$, $E[XY]$ and $\\operatorname{Cov}[X,Y]$.',
         'Are $X$ and $Y$ independent?'],
  sol:'<b>Given.</b> $P_Y(1)=0.6$, $P_Y(2)=0.4$, and the two conditional PMFs of $X$ above.<br>'
     +'<b>Find.</b> $P_{X,Y}$, $P_X$, the conditional means and variances, $E[X]$, $E[XY]$, the covariance, and whether $X$ and $Y$ are independent.<br>'
     +'<b>Method.</b> The joint PMF is $P_{X|Y}P_Y$. The conditional moments are sums against each row. $E[X]$ and $E[XY]$ follow by iterated expectation, with $E[XY\\mid Y=y]=y\\,E[X\\mid Y=y]$.<br>'
     +'<b>Solution — (a).</b> Multiply each row by $P_Y(y)$:'
     +'$$\\begin{array}{c|ccc} P_{X,Y}(x,y) & x=-1 & x=0 & x=1\\\\ \\hline y=1 & 0.15 & 0.30 & 0.15\\\\ y=2 & 0.2 & 0 & 0.2\\end{array}$$'
     +'Add each column: $P_X(-1)=0.35$, $P_X(0)=0.30$ and $P_X(1)=0.35$.<br>'
     +'<b>Solution — (b).</b> Sums against each row:'
     +'$$E[X\\mid Y=1]=-\\tfrac14+0\\cdot\\tfrac12+1\\cdot\\tfrac14=0,\\qquad E[X^2\\mid Y=1]=(-1)^2\\cdot\\tfrac14+1^2\\cdot\\tfrac14=\\tfrac12$$'
     +'$$E[X\\mid Y=2]=(-1)\\cdot\\tfrac12+1\\cdot\\tfrac12=0,\\qquad E[X^2\\mid Y=2]=(-1)^2\\cdot\\tfrac12+1^2\\cdot\\tfrac12=1$$'
     +'Both means are $0$, so the variances equal the second moments: $\\operatorname{Var}[X\\mid Y=1]=\\tfrac12$ and $\\operatorname{Var}[X\\mid Y=2]=1$.<br>'
     +'<b>Solution — (c).</b> By iterated expectation:'
     +'$$E[X]=0(0.6)+0(0.4)=0,\\qquad E[XY]=1\\cdot0\\cdot(0.6)+2\\cdot0\\cdot(0.4)=0$$'
     +'With $E[Y]=1(0.6)+2(0.4)=1.4$, the covariance is $E[XY]-E[X]E[Y]=0-0(1.4)=0$.<br>'
     +'<b>Solution — (d).</b> No. The cell $(x,y)=(0,2)$ has $P_{X,Y}(0,2)=0$, while $P_X(0)P_Y(2)=0.30(0.4)=0.12$. Equivalently, $P_{X|Y}(\\cdot\\mid y)$ changes with $y$. The conditional mean does not depend on $y$, and $X$ and $Y$ are uncorrelated, yet they are dependent.<br>'
     +'<b>Check.</b> The joint table adds to $0.6+0.4=1$. From $P_X$, $E[X]=-0.35+0+0.35=0$, as in (c).',
  err:'In (d), concluding independence from $E[X\\mid Y=y]=0$ for every $y$. Independence needs the whole conditional PMF to stay the same, and here the spread changes with $y$.',
  figSol:()=>row(
    figP({ xs:[-1,0,1], ps:[0.25,0.5,0.25], labs:true, pl:['\\tfrac14','\\tfrac12','\\tfrac14'], key:()=> 'out',
      xr:[-1.7,1.7], yr:[0,0.72], yticks:[], xlabel:'x\\ (\\text{euro})', ylabel:'P_{X|Y}(x\\mid 1)', extra:Z0 },
      [['out','$E[X\\mid Y=1]=0$','dot']], 'tl'),
    figP({ xs:[-1,0,1], ps:[0.5,0,0.5], labs:true, pl:['\\tfrac12','0','\\tfrac12'], key:x=> x===0 ? 'err' : 'out',
      xr:[-1.7,1.7], yr:[0,0.72], yticks:[], xlabel:'x\\ (\\text{euro})', ylabel:'P_{X|Y}(x\\mid 2)', extra:Z0 },
      [['out','$E[X\\mid Y=2]=0$','dot']], 'tl')) },

{ id:'D7-30', module:'M7', type:'citer',
  stem:'At a fishing spot, the catch rate $Y$, in fish per hour, is uniform on $(0.5,2)$. Given $Y=y$, the waiting time $X$, in hours, until the first catch is exponential with rate $y$. You may use $\\int dy/y=\\ln y$.',
  parts:['Find $E[X\\mid Y=y]$ and $E[X^2\\mid Y=y]$.',
         'Find $E[X]$ by iterated expectation.',
         'Find $E[X^2]$ and $\\operatorname{Var}[X]$.',
         'Compare $E[X]$ with $1/E[Y]$.'],
  sol:'<b>Given.</b> $f_Y(y)=\\tfrac{1}{1.5}=\\tfrac23$ on $(0.5,2)$, and $f_{X|Y}(x\\mid y)=y\\,e^{-yx}$ for $x\\ge0$.<br>'
     +'<b>Find.</b> $E[X\\mid Y=y]$, $E[X^2\\mid Y=y]$, $E[X]$, $E[X^2]$, $\\operatorname{Var}[X]$ and $1/E[Y]$.<br>'
     +'<b>Method.</b> Given $Y=y$, $X$ is exponential, so its moments are known. Iterated expectation then needs only integrals of $\\tfrac1y$ and $\\tfrac{1}{y^2}$ against $f_Y$.<br>'
     +'<b>Solution — (a).</b> An exponential with rate $y$ has mean $\\tfrac1y$ and variance $\\tfrac{1}{y^2}$:'
     +'$$E[X\\mid Y=y]=\\frac1y,\\qquad E[X^2\\mid Y=y]=\\frac{1}{y^2}+\\left(\\frac1y\\right)^2=\\frac{2}{y^2}$$<br>'
     +'<b>Solution — (b).</b> Weight $\\tfrac1y$ by $f_Y$, with $\\ln2-\\ln0.5=\\ln4=2\\ln2$:'
     +'$$\\begin{aligned}E[X]&=\\int_{0.5}^{2}\\frac1y\\cdot\\frac23\\,dy=\\frac23\\Big[\\ln y\\Big]_{0.5}^{2}=\\frac23\\cdot2\\ln2\\\\&=\\frac43\\ln2\\approx0.9242\\ \\text{h}\\end{aligned}$$<br>'
     +'<b>Solution — (c).</b> An antiderivative of $\\tfrac{1}{y^2}$ is $-\\tfrac1y$:'
     +'$$E[X^2]=\\int_{0.5}^{2}\\frac{2}{y^2}\\cdot\\frac23\\,dy=\\frac43\\Big[-\\frac1y\\Big]_{0.5}^{2}=\\frac43\\left(2-0.5\\right)=2$$'
     +'$$\\operatorname{Var}[X]=2-\\left(\\frac43\\ln2\\right)^2\\approx2-0.8541=1.146\\ \\text{h}^2$$<br>'
     +'<b>Solution — (d).</b> $E[Y]=\\tfrac{0.5+2}{2}=1.25$, so $1/E[Y]=0.8$ h. This is smaller than $E[X]\\approx0.9242$ h. The mean of $\\tfrac1Y$ is not $\\tfrac{1}{E[Y]}$.<br>'
     +'<b>Check.</b> $f_Y$ has area $\\tfrac23\\cdot1.5=1$. The conditional mean $\\tfrac1y$ runs from $0.5$ to $2$ over the support, and $E[X]\\approx0.9242$ lies between them.',
  err:'In (b), writing $E[X]=\\tfrac{1}{E[Y]}=0.8$. Iterated expectation averages $\\tfrac1y$ over $f_Y$, and that average is not $\\tfrac{1}{E[Y]}$.',
  figSol:()=>{ const m = 4/3*Math.log(2); return row(
    figPdf({ f:t=> 1/t, key:'out', xr:[0.5,2], yr:[0,2.4], xticks:[0.5,1,1.5,2], yticks:[0,0.5,1,1.5,2],
      xlabel:'y\\ (\\text{fish/h})', ylabel:'E[X\\mid Y=y]', extra:a=>{ if(a.hline) a.hline(m, { color:C.h, dash:'5 4', width:1.6 }); },
      legend:[['out','$E[X\\mid Y=y]=\\tfrac1y$'],['h','$E[X]\\approx0.9242$','dash']], at:'tr' }),
    figPdf({ f:t=> t>0.5 && t<2 ? 2/3 : 0, brk:[0.5,2], key:'mid', xr:[0,2.3], yr:[0,1], xticks:[0.5,1,1.25,2], yticks:[0,0.5],
      xlabel:'y\\ (\\text{fish/h})', ylabel:'f_Y(y)', extra:a=> vmark(a, 1.25, 'h'),
      legend:[['mid','$f_Y(y)=\\tfrac23$'],['h','$E[Y]=1.25$','dash']], at:'tr' })); } },
]);

/* ======================================================================
   The scene that carries them.
   ====================================================================== */
window.DRILL_M7 = [

{ id:'m7-drill', module:'M7', nav:'Module 7 · practice questions',
  title:'Module 7 — practice questions',
  objective:'Thirty open-ended questions with worked solutions on conditional probability models. They cover a random variable given an event, the conditional mean and variance, and two variables given an event. They also cover one variable given another and iterated expectation.',
  keywords:'practice questions module 7 conditional probability model conditional pmf conditional pdf conditional mean conditional variance iterated expectation event slice',
  steps:0, blocks:[
  {t:'eyebrow', text:'Module 7 · Practice D7-01 … D7-30'},
  {t:'title', text:'Practice questions'},
  {t:'small', html:'Work each question before opening its solution. Find the probability of the event, or the density of the given value, first. Then keep the model on the event or the slice and divide by that number. Check that the result adds up or integrates to one.'},
  {t:'rule', short:true},
  {t:'drill', module:'M7'}
]}

];
})();
