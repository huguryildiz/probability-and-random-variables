/* ==========================================================================
   Practice questions — Module 5.

   Thirty questions in the form of midterm and final examination questions
   on pairs of random variables. Each one is a statement and three or four
   lettered parts, and each worked solution carries a figure that shows the
   answer: the joint PMF as a table or as points, the support of a joint PDF
   with the event shaded, the marginals beside it, or a cloud of sample
   pairs. The worked solution is hidden until the reader asks for it.

   The nine examination shapes come first, then twenty-one textbook shapes.
   Every number a solution states is re-derived by an independent route in
   verify/drills_m5.py.

   Section of each question, counted by its main topic:
     5.1 joint CDF                 D5-10 D5-11 D5-12
     5.2 joint PMF                 D5-13 D5-14 D5-15
     5.3 marginal PMF              D5-16 D5-17 D5-18
     5.4 joint PDF                 D5-07 D5-19 D5-20 D5-21
     5.5 marginal PDF              D5-05 D5-06 D5-22 D5-23
     5.6 independence              D5-04 D5-24 D5-25 D5-26
     5.7 expected values           D5-27 D5-28 D5-29
     5.8 covariance, correlation   D5-01 D5-02 D5-03 D5-08 D5-09 D5-30

   Every region probability is a double integral with the inner variable
   named on its limits. An area times a constant density appears only in a
   Check step.

   Colour roles: the support takes no event colour; the event or the counted
   points C.out; a second region or a slice C.h; the marginal of X C.in and
   of Y C.mid; an error C.err.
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

/* a region of the plane (PFIG.region) */
const figR = (o, lg, at) => panel(PFIG.region(Object.assign({ w:520, h:420 }, o)), lg ? legend(lg, at) : '');
/* a joint PMF table (PFIG.ptable) */
const figT = o => panel(PFIG.ptable(o));
/* a joint PMF as points (PFIG.joint) */
const figJ = (o, lg, at) => panel(PFIG.joint(Object.assign({ w:520, h:420 }, o)), lg ? legend(lg, at) : '');
/* a seeded cloud of sample pairs on equal axes (PFIG.scatter) */
const figS = (o, lg, at) => panel(PFIG.scatter(Object.assign({ w:460, n:320 }, o)), lg ? legend(lg, at) : '');
/* one density, or two on the same axes: f in C.in, f2 dashed in C.mid */
function figPdf(o){
  const ex = o.extra, { pdf } = PFIG;
  const svg = pdf(Object.assign({ w:520, h:360 }, o, { extra:a=>{
    if(o.f2){ const pts = []; for(let i=0;i<=400;i++){ const x = o.xr[0] + (o.xr[1]-o.xr[0])*i/400; pts.push([x, o.f2(x)]); }
      a.poly(pts, { color:C.mid, dash:'8 5' }); }
    if(ex) ex(a); } }));
  return panel(svg, o.legend ? legend(o.legend, o.at) : '');
}
/* tick labels written as fractions or names: pairs [value, text] */
const tickNames = list => v => { const t = list.find(([x])=> Math.abs(x - v) < 1e-9); return t ? t[1] : ''; };
/* dashed lines through the two means of a joint PMF plot */
const meanLines = (mx, my, xr, yr) => [{ pts:[[mx, yr[0]], [mx, yr[1]]], key:'h', dash:'5 4' },
                                       { pts:[[xr[0], my], [xr[1], my]], key:'h', dash:'5 4' }];
/* a standard Gaussian pair from a seeded uniform generator (Box–Muller) */
const gpair = u => { const r = Math.sqrt(-2*Math.log(1 - u())), t = 2*Math.PI*u(); return [r*Math.cos(t), r*Math.sin(t)]; };

/* ======================================================================
   The taxonomy: the question types of this module.
   ====================================================================== */
CONTENT.DRILLTYPES.M5 = [
  { k:'jcdf', name:'The joint CDF',
    asks:'A joint CDF is given by a formula or by cases. Find marginal CDFs and the probability of a rectangle, or show that a function is not a joint CDF.',
    method:['$F_{X,Y}(x,y)=P(X\\le x,Y\\le y)$, and $F_X(x)=F_{X,Y}(x,\\infty)$.',
            '$P(x_1<X\\le x_2,y_1<Y\\le y_2)=F(x_2,y_2)-F(x_2,y_1)-F(x_1,y_2)+F(x_1,y_1)$.',
            'A joint CDF gives a value of at least $0$ for every rectangle.'],
    go:'m5-rect' },

  { k:'jpmf', name:'The joint PMF',
    asks:'Build a joint PMF from an experiment or from a formula with a constant, then find the probability of an event.',
    method:['$P_{X,Y}(x,y)=P(X=x,Y=y)$, and the values add to $1$.',
            '$P(A)=\\sum_{(x,y)\\in A}P_{X,Y}(x,y)$: add the points inside $A$.',
            'A tree gives each pair as the product along its path.'],
    go:'m5-jpmf-events' },

  { k:'marg', name:'Marginal PMFs',
    asks:'From a joint PMF, find the PMF of each variable, then means, variances or an event.',
    method:['$P_X(x)=\\sum_yP_{X,Y}(x,y)$: a row sum of the table.',
            '$P_Y(y)=\\sum_xP_{X,Y}(x,y)$: a column sum.',
            'Each marginal adds to $1$. The marginals do not fix the joint PMF.'],
    go:'m5-margin' },

  { k:'jpdf', name:'The joint PDF',
    asks:'A joint PDF is given up to a constant. Find the constant and the probability of a region, or the joint CDF.',
    method:['The joint PDF has volume $1$: $\\iint f_{X,Y}\\,dx\\,dy=1$.',
            '$P(A)=\\iint_Af_{X,Y}\\,dx\\,dy$. The inner limits follow the region for each value of the outer variable.',
            'Split the outer integral wherever a limit changes its formula.'],
    go:'m5-prob-region' },

  { k:'mpdf', name:'Marginal PDFs',
    asks:'From a joint PDF, find the PDF of each variable, then decide independence and correlation.',
    method:['$f_X(x)=\\int f_{X,Y}(x,y)\\,dy$, over the slice of the support at $x$.',
            'The result is a function of $x$ alone. No $y$ is left in its limits.',
            'A slice in two pieces is integrated over both.'],
    go:'m5-margin-pdf' },

  { k:'indep', name:'Independent random variables',
    asks:'Decide whether two random variables are independent, or build their joint model from the marginals.',
    method:['Independent means $P_{X,Y}=P_XP_Y$ or $f_{X,Y}=f_Xf_Y$ for all $x$ and $y$.',
            'One pair where the two sides differ proves dependence.',
            'A triangle or a disc as the support always gives dependence.'],
    go:'m5-indep' },

  { k:'eg', name:'Expected values of two random variables',
    asks:'Find the expected value of a function of two random variables, and the mean and variance of a sum.',
    method:['$E[g(X,Y)]$ is a double sum or a double integral against the joint model.',
            '$E[X+Y]=E[X]+E[Y]$ for every pair.',
            '$\\operatorname{Var}[X+Y]=\\operatorname{Var}[X]+\\operatorname{Var}[Y]+2E[(X-\\mu_X)(Y-\\mu_Y)]$.'],
    go:'m5-var-sum' },

  { k:'cov', name:'Covariance and correlation',
    asks:'Find the covariance, the correlation $r_{X,Y}=E[XY]$ and the correlation coefficient $\\rho_{X,Y}$.',
    method:['$\\operatorname{Cov}[X,Y]=E[XY]-\\mu_X\\mu_Y$.',
            '$\\rho_{X,Y}=\\operatorname{Cov}[X,Y]/(\\sigma_X\\sigma_Y)$, with both variances positive, and $-1\\le\\rho_{X,Y}\\le1$.',
            'Independent gives uncorrelated. Uncorrelated does not give independent.'],
    go:'m5-ex-rho' }
];

/* ======================================================================
   The questions.
   ====================================================================== */
CONTENT.DRILL = CONTENT.DRILL.concat([

/* ---- the examination shapes -------------------------------------------- */

{ id:'D5-01', module:'M5', type:'cov', src:'MT2 Q3 (three tosses and a payout rule)',
  stem:'A spinner shows green or red, each with probability $\\tfrac12$, and one spin does not affect another. A player spins it three times. $X$ is the number of greens. The payout $Y$, in euros, is $3$ if the last spin is green. It is $1$ if the last spin is red but an earlier spin is green, and $0$ if no spin is green.',
  parts:['Find the joint PMF $P_{X,Y}(x,y)$ and write it as a table.',
         'Find the marginal PMFs $P_X(x)$ and $P_Y(y)$.',
         'Find $E[X]$, $E[Y]$, $\\operatorname{Var}[X]$ and $\\operatorname{Var}[Y]$.',
         'Find $\\operatorname{Cov}[X,Y]$ and the correlation coefficient $\\rho_{X,Y}$.'],
  sol:'<b>Given.</b> Three spins, each green with probability $\\tfrac12$, so the $8$ sequences have probability $\\tfrac18$ each.<br>'
     +'<b>Find.</b> $P_{X,Y}$, $P_X$, $P_Y$, the means and variances, $\\operatorname{Cov}[X,Y]$ and $\\rho_{X,Y}$.<br>'
     +'<b>Method.</b> List the $8$ sequences with their pair $(x,y)$ and add the probabilities of equal pairs. The marginals are row and column sums. The moments are sums against the PMFs.<br>'
     +'<b>Solution — (a).</b> Write $g$ for green and $r$ for red. The sequences give'
     +'$$\\begin{aligned}&rrr\\to(0,0),\\quad rrg\\to(1,3),\\quad rgr\\to(1,1),\\quad grr\\to(1,1)\\\\&rgg\\to(2,3),\\quad grg\\to(2,3),\\quad ggr\\to(2,1),\\quad ggg\\to(3,3)\\end{aligned}$$'
     +'Each sequence has probability $\\tfrac18$, so'
     +'$$P_{X,Y}(0,0)=\\tfrac18,\\quad P_{X,Y}(1,1)=\\tfrac28,\\quad P_{X,Y}(1,3)=\\tfrac18$$'
     +'$$P_{X,Y}(2,1)=\\tfrac18,\\quad P_{X,Y}(2,3)=\\tfrac28,\\quad P_{X,Y}(3,3)=\\tfrac18$$'
     +'Every other pair has probability $0$. The table is in the figure.<br>'
     +'<b>Solution — (b).</b> Add each row of the table for $P_X$:'
     +'$$P_X(0)=\\tfrac18$$$$P_X(1)=\\tfrac28+\\tfrac18=\\tfrac38$$$$P_X(2)=\\tfrac18+\\tfrac28=\\tfrac38$$$$P_X(3)=\\tfrac18$$'
     +'Add each column for $P_Y$:'
     +'$$P_Y(0)=\\tfrac18$$$$P_Y(1)=\\tfrac28+\\tfrac18=\\tfrac38$$$$P_Y(3)=\\tfrac18+\\tfrac28+\\tfrac18=\\tfrac12$$<br>'
     +'<b>Solution — (c).</b> The moments of $X$:'
     +'$$\\begin{aligned}E[X]&=\\frac{0\\cdot1+1\\cdot3+2\\cdot3+3\\cdot1}{8}=\\frac{12}{8}=\\frac32\\\\E[X^{2}]&=\\frac{0+3+12+9}{8}=3\\\\\\operatorname{Var}[X]&=3-\\left(\\frac32\\right)^{2}=\\frac34\\end{aligned}$$'
     +'The moments of $Y$:'
     +'$$\\begin{aligned}E[Y]&=\\frac{0\\cdot1+1\\cdot3+3\\cdot4}{8}=\\frac{15}{8}\\\\E[Y^{2}]&=\\frac{0+3+36}{8}=\\frac{39}{8}\\\\\\operatorname{Var}[Y]&=\\frac{39}{8}-\\frac{225}{64}\\\\&=\\frac{312-225}{64}\\\\&=\\frac{87}{64}\\end{aligned}$$<br>'
     +'<b>Solution — (d).</b> First the correlation $r_{X,Y}=E[XY]$, a sum over the six pairs:'
     +'$$\\begin{aligned}E[XY]&=\\frac{1\\cdot1\\cdot2+1\\cdot3\\cdot1+2\\cdot1\\cdot1+2\\cdot3\\cdot2+3\\cdot3\\cdot1}{8}\\\\&=\\frac{2+3+2+12+9}{8}=\\frac{28}{8}=\\frac72\\end{aligned}$$'
     +'Then subtract the product of the means:'
     +'$$\\begin{aligned}\\operatorname{Cov}[X,Y]&=\\frac72-\\frac32\\cdot\\frac{15}{8}\\\\&=\\frac{56}{16}-\\frac{45}{16}\\\\&=\\frac{11}{16}\\end{aligned}$$'
     +'Divide by the two standard deviations:'
     +'$$\\begin{aligned}\\rho_{X,Y}&=\\frac{11/16}{\\sqrt{\\tfrac34\\cdot\\tfrac{87}{64}}}=\\frac{11/16}{\\sqrt{261}/16}\\\\&=\\frac{11}{\\sqrt{261}}\\approx0.6809\\end{aligned}$$'
     +'A higher count of greens goes with a higher payout, so the sign is positive.<br>'
     +'<b>Check.</b> The marginals add to $\\tfrac{1+3+3+1}{8}=1$ and $\\tfrac{1+3+4}{8}=1$. By the definition, $(x-\\tfrac32)(y-\\tfrac{15}{8})=\\tfrac{(2x-3)(8y-15)}{16}$. Over the six pairs, weighted by $8P_{X,Y}$, this gives $\\tfrac{1}{8\\cdot16}(45+14-9-7+18+27)=\\tfrac{88}{128}=\\tfrac{11}{16}$.',
  err:'In (d), giving $r_{X,Y}=E[XY]=\\tfrac72$ as the covariance. The covariance subtracts $\\mu_X\\mu_Y$: $\\tfrac72-\\tfrac{45}{16}=\\tfrac{11}{16}$.',
  figSol:()=>row(
    figT({ xs:[0,1,2,3], ys:[0,1,3], cells:[['\\tfrac18','0','0'],['0','\\tfrac28','\\tfrac18'],['0','\\tfrac18','\\tfrac28'],['0','0','\\tfrac18']],
      mx:['\\tfrac18','\\tfrac38','\\tfrac38','\\tfrac18'], my:['\\tfrac18','\\tfrac38','\\tfrac12'], total:'1', cw:84, ch:56, hw:110 }),
    figJ({ pts:[{x:0,y:0,p:1,lab:'\\tfrac18',dx:26,dy:-14},{x:1,y:1,p:2,lab:'\\tfrac28'},{x:1,y:3,p:1,lab:'\\tfrac18'},{x:2,y:1,p:1,lab:'\\tfrac18'},
                {x:2,y:3,p:2,lab:'\\tfrac28'},{x:3,y:3,p:1,lab:'\\tfrac18'}],
      xr:[-0.6,3.8], yr:[-0.6,4.2], xticks:[0,1,2,3], yticks:[0,1,3], ylabel:'y\\ (\\text{euros})',
      lines:meanLines(1.5, 15/8, [-0.6,3.8], [-0.6,4.2]),
      notes:[[1.55,4.0,'\\mu_X=\\tfrac32','h','start',15], [3.75,2.05,'\\mu_Y=\\tfrac{15}{8}','h','end',15]] })) },

{ id:'D5-02', module:'M5', type:'cov', src:'MT2 Q3 (two overlapping toss counts)',
  stem:'A radio channel is watched in three time slots. Each slot is busy with probability $0.4$, and one slot does not affect another. Station A counts the busy slots among slots $1$ and $2$, and calls the count $X$. Station B counts the busy slots among slots $2$ and $3$, and calls the count $Y$.',
  parts:['Find the joint PMF $P_{X,Y}(x,y)$ and write it as a table.',
         'Find the marginal PMFs $P_X(x)$ and $P_Y(y)$.',
         'Find $E[X]$ and $\\operatorname{Var}[X]$. Say why $Y$ has the same mean and variance.',
         'Find $r_{X,Y}=E[XY]$, $\\operatorname{Cov}[X,Y]$ and $\\rho_{X,Y}$.'],
  sol:'<b>Given.</b> Slots $1,2,3$ busy with probability $0.4$ each, not affecting one another. $X$ counts slots $1,2$ and $Y$ counts slots $2,3$.<br>'
     +'<b>Find.</b> $P_{X,Y}$, $P_X$, $P_Y$, $E[X]$, $\\operatorname{Var}[X]$, $E[XY]$, $\\operatorname{Cov}[X,Y]$ and $\\rho_{X,Y}$.<br>'
     +'<b>Method.</b> Slot $2$ enters both counts. Split on slot $2$, then multiply the probabilities of the three slots, which do not affect one another.<br>'
     +'<b>Solution — (a).</b> If slot $2$ is idle (probability $0.6$), then $X$ is slot $1$ and $Y$ is slot $3$:'
     +'$$\\begin{aligned}&(0,0):\\ 0.6\\cdot0.6\\cdot0.6=0.216\\\\&(0,1):\\ 0.6\\cdot0.6\\cdot0.4=0.144\\\\&(1,0):\\ 0.4\\cdot0.6\\cdot0.6=0.144\\\\&(1,1):\\ 0.4\\cdot0.6\\cdot0.4=0.096\\end{aligned}$$'
     +'If slot $2$ is busy (probability $0.4$), each count is one more than its other slot:'
     +'$$\\begin{aligned}&(1,1):\\ 0.6\\cdot0.4\\cdot0.6=0.144\\\\&(1,2):\\ 0.6\\cdot0.4\\cdot0.4=0.096\\\\&(2,1):\\ 0.4\\cdot0.4\\cdot0.6=0.096\\\\&(2,2):\\ 0.4\\cdot0.4\\cdot0.4=0.064\\end{aligned}$$'
     +'The pair $(1,1)$ arises both ways, so $P_{X,Y}(1,1)=0.096+0.144=0.24$. The pairs $(0,2)$ and $(2,0)$ cannot occur.<br>'
     +'<b>Solution — (b).</b> Row sums:'
     +'$$P_X(0)=0.216+0.144=0.36$$$$P_X(1)=0.144+0.24+0.096=0.48$$$$P_X(2)=0.096+0.064=0.16$$'
     +'The table is symmetric, so the column sums are the same: $P_Y(0)=0.36$, $P_Y(1)=0.48$, $P_Y(2)=0.16$.<br>'
     +'<b>Solution — (c).</b> Sums against $P_X$:'
     +'$$\\begin{aligned}E[X]&=0(0.36)+1(0.48)+2(0.16)\\\\&=0.8\\\\E[X^{2}]&=0.48+4(0.16)=1.12\\\\\\operatorname{Var}[X]&=1.12-0.8^{2}=0.48\\end{aligned}$$'
     +'$Y$ has the same PMF as $X$, so it has the same mean and variance.<br>'
     +'<b>Solution — (d).</b> Only pairs with $x,y\\ge1$ add to $E[XY]$:'
     +'$$\\begin{aligned}E[XY]&=1\\cdot1(0.24)+1\\cdot2(0.096)+2\\cdot1(0.096)+2\\cdot2(0.064)\\\\&=0.24+0.192+0.192+0.256=0.88\\end{aligned}$$'
     +'$$\\operatorname{Cov}[X,Y]=0.88-0.8\\cdot0.8=0.24$$$$\\rho_{X,Y}=\\frac{0.24}{\\sqrt{0.48\\cdot0.48}}=0.5$$<br>'
     +'<b>Check.</b> The table adds to $0.216+2(0.144)+0.24+2(0.096)+0.064=1$. $X$ is a binomial $(2,0.4)$ count, with mean $2(0.4)=0.8$ and variance $2(0.4)(0.6)=0.48$. The covariance $0.24=0.4\\cdot0.6$ is the variance of the shared slot.',
  err:'In (d), taking $\\operatorname{Cov}[X,Y]=0$ because the slots do not affect one another. The counts share slot $2$, so they are not independent: $\\operatorname{Cov}[X,Y]=0.24$.',
  figSol:()=>row(
    figT({ xs:[0,1,2], ys:[0,1,2], cells:[['0.216','0.144','0'],['0.144','0.24','0.096'],['0','0.096','0.064']],
      mx:['0.36','0.48','0.16'], my:['0.36','0.48','0.16'], total:'1', cw:92, ch:58, hw:110 }),
    figJ({ pts:[{x:0,y:0,p:0.216,dx:30,dy:-14},{x:0,y:1,p:0.144,dx:30,dy:-14},{x:1,y:0,p:0.144},{x:1,y:1,p:0.24},{x:1,y:2,p:0.096},{x:2,y:1,p:0.096},{x:2,y:2,p:0.064}],
      xr:[-0.6,2.8], yr:[-0.6,2.9], lfs:15, lines:meanLines(0.8, 0.8, [-0.6,2.8], [-0.6,2.9]),
      notes:[[0.86,2.75,'\\mu_X=0.8','h','start',15], [2.75,0.92,'\\mu_Y','h','end',15]] })) },

{ id:'D5-03', module:'M5', type:'cov', src:'MT2 Q3 (two dice and a comparison code)',
  stem:'Two fair four-sided dice, one red and one blue, are rolled. Each shows $1$, $2$, $3$ or $4$. $X$ is the value on the red die. The code $Y$ is $1$ if the red value is larger and $-1$ if it is smaller. It is $0$ if the two values are equal.',
  parts:['Find the joint PMF $P_{X,Y}(x,y)$ and write it as a table.',
         'Find the marginal PMFs $P_X(x)$ and $P_Y(y)$.',
         'Find $E[X]$, $E[Y]$, $\\operatorname{Var}[X]$ and $\\operatorname{Var}[Y]$.',
         'Find $\\operatorname{Cov}[X,Y]$ and $\\rho_{X,Y}$.'],
  sol:'<b>Given.</b> $16$ equally likely pairs (red, blue), each with probability $\\tfrac{1}{16}$.<br>'
     +'<b>Find.</b> $P_{X,Y}$, the marginals, the means and variances, $\\operatorname{Cov}[X,Y]$ and $\\rho_{X,Y}$.<br>'
     +'<b>Method.</b> Fix the red value $x$ and count the blue values below, equal to and above it.<br>'
     +'<b>Solution — (a).</b> For red value $x$, the blue value is smaller in $x-1$ cases, equal in $1$ case and larger in $4-x$ cases:'
     +'$$P_{X,Y}(x,1)=\\frac{x-1}{16}$$$$P_{X,Y}(x,0)=\\frac{1}{16}$$$$P_{X,Y}(x,-1)=\\frac{4-x}{16}$$'
     +'for $x=1,2,3,4$. The figure writes the twelve values as a table.<br>'
     +'<b>Solution — (b).</b> Each row adds to $\\tfrac{(x-1)+1+(4-x)}{16}=\\tfrac{4}{16}$, so $P_X(x)=\\tfrac14$ for $x=1,2,3,4$. The columns give'
     +'$$P_Y(-1)=\\frac{3+2+1+0}{16}=\\frac38$$$$P_Y(0)=\\frac{4}{16}=\\frac14$$$$P_Y(1)=\\frac{0+1+2+3}{16}=\\frac38$$<br>'
     +'<b>Solution — (c).</b> The moments of $X$:'
     +'$$\\begin{aligned}E[X]&=\\frac{1+2+3+4}{4}=\\frac52\\\\E[X^{2}]&=\\frac{1+4+9+16}{4}=\\frac{15}{2}\\\\\\operatorname{Var}[X]&=\\frac{15}{2}-\\frac{25}{4}=\\frac54\\end{aligned}$$'
     +'The moments of $Y$:'
     +'$$E[Y]=-\\tfrac38+0+\\tfrac38=0$$$$E[Y^{2}]=\\tfrac38+\\tfrac38=\\tfrac34$$$$\\operatorname{Var}[Y]=\\tfrac34-0=\\tfrac34$$<br>'
     +'<b>Solution — (d).</b> In $E[XY]$ the column $y=0$ adds nothing. Each row adds $x\\,(P_{X,Y}(x,1)-P_{X,Y}(x,-1))$:'
     +'$$\\begin{aligned}E[XY]&=\\frac{1(0-3)+2(1-2)+3(2-1)+4(3-0)}{16}\\\\&=\\frac{-3-2+3+12}{16}=\\frac{10}{16}=\\frac58\\end{aligned}$$'
     +'$$\\begin{aligned}\\operatorname{Cov}[X,Y]&=E[XY]-E[X]E[Y]\\\\&=\\frac58-\\frac52\\cdot0\\\\&=\\frac58\\end{aligned}$$'
     +'$$\\begin{aligned}\\rho_{X,Y}&=\\frac{5/8}{\\sqrt{\\tfrac54\\cdot\\tfrac34}}=\\frac{5/8}{\\sqrt{15}/4}\\\\&=\\frac{5}{2\\sqrt{15}}=\\frac{\\sqrt{15}}{6}\\approx0.6455\\end{aligned}$$<br>'
     +'<b>Check.</b> The twelve values add to $\\tfrac{6+4+6}{16}=1$. A high red value makes $Y=1$ more likely, so $\\rho_{X,Y}>0$, and it lies in $[-1,1]$.',
  err:'In (d), reading $E[Y]=0$ as $\\operatorname{Cov}[X,Y]=0$. A zero mean of one variable makes $\\operatorname{Cov}[X,Y]=E[XY]$, which here is $\\tfrac58$.',
  figSol:()=>row(
    figT({ xs:[1,2,3,4], ys:['-1','0','1'], cells:[['\\tfrac{3}{16}','\\tfrac{1}{16}','0'],['\\tfrac{2}{16}','\\tfrac{1}{16}','\\tfrac{1}{16}'],
      ['\\tfrac{1}{16}','\\tfrac{1}{16}','\\tfrac{2}{16}'],['0','\\tfrac{1}{16}','\\tfrac{3}{16}']],
      mx:['\\tfrac14','\\tfrac14','\\tfrac14','\\tfrac14'], my:['\\tfrac38','\\tfrac14','\\tfrac38'], total:'1', cw:86, ch:56, hw:104 }),
    figJ({ pts:[[1,-1,3],[1,0,1],[2,-1,2],[2,0,1],[2,1,1],[3,-1,1],[3,0,1],[3,1,2],[4,0,1],[4,1,3]].map(([x,y,n])=>({x, y, p:n, lab:`\\tfrac{${n}}{16}`})),
      xr:[0.3,4.7], yr:[-1.6,1.9], xticks:[1,2,3,4], yticks:[-1,0,1], lfs:14,
      lines:meanLines(2.5, 0, [0.3,4.7], [-1.6,1.9]), notes:[[2.56,1.75,'\\mu_X=\\tfrac52','h','start',15]] })) },

{ id:'D5-04', module:'M5', type:'indep', src:'MT2 Q4 (exponential product with a constant)',
  stem:'Two lines of a factory run from the same moment. $X$ is the time, in hours, until the first fault on line A, and $Y$ the time until the first fault on line B. Their joint PDF is'
     +'$$f_{X,Y}(x,y)=\\begin{cases}c\\,e^{-3x-y}, & x\\ge0,\\ y\\ge0\\\\ 0, & \\text{otherwise}\\end{cases}$$'
     +'You may use $\\int_0^\\infty e^{-ax}\\,dx=\\tfrac1a$ for $a>0$.',
  parts:['Find $c$.',
         'Find $P(X\\ge Y)$.',
         'Find the marginal PDFs $f_X(x)$ and $f_Y(y)$.',
         'Are $X$ and $Y$ independent? Are they uncorrelated?'],
  sol:'<b>Given.</b> $f_{X,Y}=c\\,e^{-3x}e^{-y}$ on the quadrant $x\\ge0$, $y\\ge0$.<br>'
     +'<b>Find.</b> $c$, $P(X\\ge Y)$, $f_X$, $f_Y$, and whether $X,Y$ are independent and uncorrelated.<br>'
     +'<b>Method.</b> The volume under the joint PDF is $1$. The event $X\\ge Y$ is the part of the quadrant on or below the line $y=x$. The marginals integrate out the other variable.<br>'
     +'<b>Solution — (a).</b> The double integral splits into two single integrals:'
     +'$$\\begin{aligned}\\int_0^\\infty\\!\\!\\int_0^\\infty c\\,e^{-3x}e^{-y}\\,dy\\,dx&=c\\int_0^\\infty e^{-3x}\\,dx\\int_0^\\infty e^{-y}\\,dy\\\\&=c\\cdot\\frac13\\cdot1=\\frac c3=1\\end{aligned}$$'
     +'So $c=3$.<br>'
     +'<b>Solution — (b).</b> Take $y$ outside. For a fixed $y$, $x$ runs from $x=y$ to $\\infty$:'
     +'$$\\begin{aligned}P(X\\ge Y)&=\\int_{y=0}^{\\infty}e^{-y}\\int_{x=y}^{\\infty}3e^{-3x}\\,dx\\,dy\\\\&=\\int_0^\\infty e^{-y}\\left[-e^{-3x}\\right]_{x=y}^{\\infty}dy\\\\&=\\int_0^\\infty e^{-y}e^{-3y}\\,dy\\\\&=\\int_0^\\infty e^{-4y}\\,dy\\\\&=\\frac14\\end{aligned}$$<br>'
     +'<b>Solution — (c).</b> For $x\\ge0$, integrate over all $y\\ge0$:'
     +'$$\\begin{aligned}f_X(x)&=\\int_0^\\infty3e^{-3x}e^{-y}\\,dy\\\\&=3e^{-3x}\\cdot1\\\\&=3e^{-3x},\\qquad x\\ge0\\end{aligned}$$'
     +'For $y\\ge0$, integrate over all $x\\ge0$:'
     +'$$\\begin{aligned}f_Y(y)&=\\int_0^\\infty3e^{-3x}e^{-y}\\,dx\\\\&=3\\cdot\\frac13\\,e^{-y}\\\\&=e^{-y},\\qquad y\\ge0\\end{aligned}$$'
     +'Both are $0$ for negative arguments. $X$ is exponential with $\\lambda=3$ per hour, and $Y$ with $\\lambda=1$ per hour.<br>'
     +'<b>Solution — (d).</b> On the quadrant, $f_X(x)f_Y(y)=3e^{-3x}e^{-y}=f_{X,Y}(x,y)$. Off the quadrant both sides are $0$. So the product rule holds for all $x$ and $y$, and $X$ and $Y$ are independent.<br>'
     +'Independent variables are uncorrelated. With the exponential means $E[X]=\\tfrac13$ h and $E[Y]=1$ h, the double integral of $xy$ splits as in (a):'
     +'$$\\begin{aligned}E[XY]&=\\int_0^\\infty x\\,3e^{-3x}\\,dx\\int_0^\\infty y\\,e^{-y}\\,dy\\\\&=\\frac13\\cdot1\\\\&=\\frac13\\end{aligned}$$'
     +'$$\\operatorname{Cov}[X,Y]=\\frac13-\\frac13\\cdot1=0$$<br>'
     +'<b>Check.</b> In the other order, $\\int_{x=0}^{\\infty}3e^{-3x}\\int_{y=0}^{x}e^{-y}\\,dy\\,dx=\\int_0^\\infty3e^{-3x}(1-e^{-x})\\,dx=1-\\tfrac34=\\tfrac14$, as in (b).',
  err:'In (b), integrating $x$ from $0$ to $\\infty$ for every $y$, which gives $1$. On the event $X\\ge Y$ the inner limit starts at $x=y$.',
  figSol:()=>row(
    figR({ xr:[-0.3,2.6], yr:[-0.3,2.6], xticks:[1,2], yticks:[1,2], xlabel:'x\\ (\\text{h})', ylabel:'y\\ (\\text{h})',
      parts:[{x:[0,2.5], lo:0, hi:2.5, outline:false}, {x:[0,2.5], lo:0, hi:x=>x, key:'out'}],
      lines:[{pts:[[0,0],[2.5,2.5]], dash:'6 5'}],
      arrows:[{from:[1.6,0.8], to:[2.4,0.8]}],
      notes:[[1.75,0.4,'x\\ge y','out','middle',17], [1.1,1.45,'y=x','muted','end',15], [0.25,1.9,'(b)\\ \\tfrac14','out','start',16]] }),
    figPdf({ f:x=> x<0 ? 0 : 3*Math.exp(-3*x), f2:y=> y<0 ? 0 : Math.exp(-y), brk:[0], xr:[-0.3,3], yr:[0,3.3], xticks:[0,1,2,3], yticks:[0,1,2,3],
      xlabel:'t\\ (\\text{h})', ylabel:'f_X(t),\\ f_Y(t)', legend:[['in','$f_X(t)=3e^{-3t}$'],['mid','$f_Y(t)=e^{-t}$','dash']], at:'tr' })) },

{ id:'D5-05', module:'M5', type:'mpdf', src:'MT2 Q4 (cxy on a triangle)',
  stem:'A pair $(X,Y)$ has the joint PDF $f_{X,Y}(x,y)=c\\,xy$ on the triangle $x\\ge0$, $y\\ge0$, $x+y\\le2$, and $0$ elsewhere.',
  parts:['Find $c$.',
         'Find $P(X+Y\\le1)$.',
         'Find the marginal PDFs $f_X(x)$ and $f_Y(y)$.',
         'Are $X$ and $Y$ independent? Are they uncorrelated?'],
  sol:'<b>Given.</b> $f_{X,Y}=c\\,xy$ on the triangle with corners $(0,0)$, $(2,0)$, $(0,2)$.<br>'
     +'<b>Find.</b> $c$, $P(X+Y\\le1)$, $f_X$, $f_Y$, independence and correlation.<br>'
     +'<b>Method.</b> For a fixed $x$, the support runs from $y=0$ to $y=2-x$. That inner limit is used for $c$, for $f_X$ and for the moments.<br>'
     +'<b>Solution — (a).</b> The volume must be $1$:'
     +'$$\\begin{aligned}\\int_{x=0}^{2}\\int_{y=0}^{2-x}xy\\,dy\\,dx&=\\int_0^2x\\,\\frac{(2-x)^{2}}2\\,dx\\\\&=\\frac12\\int_0^2(4x-4x^{2}+x^{3})\\,dx\\\\&=\\frac12\\left[2x^{2}-\\frac{4x^{3}}3+\\frac{x^{4}}4\\right]_0^2\\\\&=\\frac12\\left(8-\\frac{32}{3}+4\\right)\\\\&=\\frac23\\end{aligned}$$'
     +'So $c\\cdot\\tfrac23=1$ and $c=\\tfrac32$.<br>'
     +'<b>Solution — (b).</b> The event is the smaller triangle $x+y\\le1$. For a fixed $x$ in $[0,1]$, $y$ runs from $0$ to $1-x$:'
     +'$$\\begin{aligned}P(X+Y\\le1)&=\\int_{x=0}^{1}\\int_{y=0}^{1-x}\\frac32xy\\,dy\\,dx\\\\&=\\frac34\\int_0^1x(1-x)^{2}\\,dx\\\\&=\\frac34\\left[\\frac{x^{2}}2-\\frac{2x^{3}}3+\\frac{x^{4}}4\\right]_0^1\\\\&=\\frac34\\cdot\\frac{1}{12}\\\\&=\\frac{1}{16}\\end{aligned}$$<br>'
     +'<b>Solution — (c).</b> For $0\\le x\\le2$:'
     +'$$\\begin{aligned}f_X(x)&=\\int_{0}^{2-x}\\frac32xy\\,dy\\\\&=\\frac32x\\cdot\\frac{(2-x)^{2}}2\\\\&=\\frac{3x(2-x)^{2}}4\\end{aligned}$$'
     +'and $f_X(x)=0$ otherwise. The support and the PDF are symmetric in $x$ and $y$, so the same steps give $f_Y(y)=\\tfrac{3y(2-y)^{2}}4$ for $0\\le y\\le2$.<br>'
     +'<b>Solution — (d).</b> Take the point $(1,\\tfrac32)$. It lies outside the triangle, since $1+\\tfrac32>2$, so $f_{X,Y}(1,\\tfrac32)=0$. But $f_X(1)=\\tfrac34$ and $f_Y(\\tfrac32)=\\tfrac{9}{32}$ are both positive. The product rule fails, so $X$ and $Y$ are dependent.<br>'
     +'For the correlation, first the mean of $X$:'
     +'$$\\begin{aligned}E[X]&=\\int_0^2x\\cdot\\frac{3x(2-x)^{2}}4\\,dx\\\\&=\\frac34\\int_0^2(4x^{2}-4x^{3}+x^{4})\\,dx\\\\&=\\frac34\\left[\\frac{4x^{3}}3-x^{4}+\\frac{x^{5}}5\\right]_0^2\\\\&=\\frac34\\cdot\\frac{16}{15}\\\\&=\\frac45\\end{aligned}$$'
     +'By symmetry $E[Y]=\\tfrac45$. Then $E[XY]$ as a double integral:'
     +'$$\\begin{aligned}E[XY]&=\\int_{x=0}^{2}\\int_{y=0}^{2-x}\\frac32x^{2}y^{2}\\,dy\\,dx\\\\&=\\frac12\\int_0^2x^{2}(2-x)^{3}\\,dx\\\\&=\\frac12\\left[\\frac{8x^{3}}3-3x^{4}+\\frac{6x^{5}}5-\\frac{x^{6}}6\\right]_0^2\\\\&=\\frac12\\cdot\\frac{16}{15}\\\\&=\\frac{8}{15}\\end{aligned}$$'
     +'$$\\begin{aligned}\\operatorname{Cov}[X,Y]&=\\frac{8}{15}-\\frac45\\cdot\\frac45\\\\&=\\frac{40}{75}-\\frac{48}{75}\\\\&=-\\frac{8}{75}\\end{aligned}$$'
     +'The covariance is not $0$, so $X$ and $Y$ are correlated. A large $x$ leaves less room for $y$, which makes the sign negative.<br>'
     +'<b>Check.</b> The marginal has area $\\tfrac34\\int_0^2(4x-4x^{2}+x^{3})\\,dx=\\tfrac34\\cdot\\tfrac43=1$. The small triangle is the large one shrunk by $\\tfrac12$ in each direction, and $xy\\,dx\\,dy$ scales by $(\\tfrac12)^{4}=\\tfrac{1}{16}$, as in (b).',
  err:'In (d), calling $X$ and $Y$ independent because $c\\,xy$ is a product of a function of $x$ and a function of $y$. The support is a triangle, not a rectangle, so the product rule fails off the triangle.',
  figSol:()=>row(
    figR({ xr:[-0.3,2.6], yr:[-0.3,2.5], xticks:[1,2], yticks:[1,2],
      parts:[{x:[0,2], lo:0, hi:x=>2-x}, {x:[0,1], lo:0, hi:x=>1-x, key:'out'}],
      dots:[{x:1, y:1.5, key:'err', r:6}],
      notes:[[0.32,0.28,'\\tfrac{1}{16}','out','middle',16], [1.1,1.62,'(1,\\,\\tfrac32)','err','start',15], [1.3,0.35,'f_{X,Y}=\\tfrac32xy',null,'middle',16]] }),
    figPdf({ f:x=> x<0||x>2 ? 0 : 3*x*(2-x)*(2-x)/4, brk:[0,2], xr:[-0.3,2.5], yr:[0,1], xticks:[0,0.8,1,2], yticks:[0,0.5,0.75],
      axes:{xtickfmt:tickNames([[0,'0'],[0.8,'4/5'],[1,'1'],[2,'2']]), ytickfmt:tickNames([[0,'0'],[0.5,'1/2'],[0.75,'3/4']])},
      extra:a=> a.vline(0.8, { color:C.h, dash:'5 4', width:1.6, opacity:1 }),
      legend:[['in','$f_X(x)=\\tfrac34x(2-x)^{2}$'],['h','$E[X]=\\tfrac45$','dash']], at:'tr' })) },

{ id:'D5-06', module:'M5', type:'mpdf', src:'MT2 Q4 (cxy under a square-root curve)',
  stem:'A pair $(X,Y)$ has the joint PDF $f_{X,Y}(x,y)=c\\,xy$ on the region $0\\le x\\le1$, $0\\le y\\le2\\sqrt{x}$, and $0$ elsewhere.',
  parts:['Find $c$.',
         'Find $P(Y\\ge X)$.',
         'Find the marginal PDFs $f_X(x)$ and $f_Y(y)$.',
         'Are $X$ and $Y$ independent? Are they uncorrelated?'],
  sol:'<b>Given.</b> $f_{X,Y}=c\\,xy$ under the curve $y=2\\sqrt x$ for $0\\le x\\le1$.<br>'
     +'<b>Find.</b> $c$, $P(Y\\ge X)$, $f_X$, $f_Y$, independence and correlation.<br>'
     +'<b>Method.</b> For a fixed $x$, $y$ runs from $0$ to $2\\sqrt x$. For a fixed $y$ in $[0,2]$, the condition $y\\le2\\sqrt x$ means $x\\ge y^{2}/4$, so $x$ runs from $y^{2}/4$ to $1$.<br>'
     +'<b>Solution — (a).</b> The volume must be $1$:'
     +'$$\\begin{aligned}\\int_{x=0}^{1}\\int_{y=0}^{2\\sqrt x}xy\\,dy\\,dx&=\\int_0^1x\\cdot\\frac{4x}2\\,dx\\\\&=\\int_0^12x^{2}\\,dx\\\\&=\\frac23\\end{aligned}$$'
     +'So $c=\\tfrac32$.<br>'
     +'<b>Solution — (b).</b> On $[0,1]$ we have $x\\le2\\sqrt x$, so for each $x$ the event runs from $y=x$ up to $y=2\\sqrt x$:'
     +'$$\\begin{aligned}P(Y\\ge X)&=\\int_{x=0}^{1}\\int_{y=x}^{2\\sqrt x}\\frac32xy\\,dy\\,dx\\\\&=\\frac34\\int_0^1x\\,(4x-x^{2})\\,dx\\\\&=\\frac34\\left[\\frac{4x^{3}}3-\\frac{x^{4}}4\\right]_0^1\\\\&=\\frac34\\cdot\\frac{13}{12}\\\\&=\\frac{13}{16}\\end{aligned}$$<br>'
     +'<b>Solution — (c).</b> For $0\\le x\\le1$:'
     +'$$\\begin{aligned}f_X(x)&=\\int_0^{2\\sqrt x}\\frac32xy\\,dy\\\\&=\\frac32x\\cdot\\frac{4x}2\\\\&=3x^{2}\\end{aligned}$$'
     +'For $0\\le y\\le2$, use the horizontal slice from $x=y^{2}/4$ to $x=1$:'
     +'$$\\begin{aligned}f_Y(y)&=\\int_{y^{2}/4}^{1}\\frac32xy\\,dx\\\\&=\\frac32y\\left[\\frac{x^{2}}2\\right]_{y^{2}/4}^{1}\\\\&=\\frac{3y}4\\left(1-\\frac{y^{4}}{16}\\right)\\end{aligned}$$'
     +'Both are $0$ outside these ranges.<br>'
     +'<b>Solution — (d).</b> At $(\\tfrac14,\\tfrac32)$ we have $2\\sqrt{1/4}=1<\\tfrac32$, so $f_{X,Y}=0$. But $f_X(\\tfrac14)=\\tfrac{3}{16}$ and $f_Y(\\tfrac32)$ are both positive. So $X$ and $Y$ are dependent.<br>'
     +'The means come from the marginals:'
     +'$$E[X]=\\int_0^13x^{3}\\,dx=\\frac34$$'
     +'$$\\begin{aligned}E[Y]&=\\int_0^2\\left(\\frac{3y^{2}}4-\\frac{3y^{6}}{64}\\right)dy\\\\&=\\left[\\frac{y^{3}}4-\\frac{3y^{7}}{448}\\right]_0^2\\\\&=2-\\frac{384}{448}=2-\\frac67=\\frac87\\end{aligned}$$'
     +'Then $E[XY]$, with $\\int_0^{2\\sqrt x}y^{2}\\,dy=\\tfrac{8x^{3/2}}3$:'
     +'$$\\begin{aligned}E[XY]&=\\int_{x=0}^{1}\\int_{y=0}^{2\\sqrt x}\\frac32x^{2}y^{2}\\,dy\\,dx\\\\&=\\int_0^1\\frac32x^{2}\\cdot\\frac{8x^{3/2}}3\\,dx\\\\&=4\\int_0^1x^{7/2}\\,dx\\\\&=\\frac89\\end{aligned}$$'
     +'$$\\begin{aligned}\\operatorname{Cov}[X,Y]&=\\frac89-\\frac34\\cdot\\frac87\\\\&=\\frac89-\\frac67\\\\&=\\frac{56-54}{63}\\\\&=\\frac{2}{63}\\end{aligned}$$'
     +'The covariance is not $0$, so $X$ and $Y$ are correlated, weakly and positively.<br>'
     +'<b>Check.</b> The complement is $P(Y<X)=\\int_0^1\\int_0^x\\tfrac32xy\\,dy\\,dx=\\int_0^1\\tfrac34x^{3}\\,dx=\\tfrac{3}{16}$, and $1-\\tfrac{3}{16}=\\tfrac{13}{16}$. The marginal of $Y$ has area $\\left[\\tfrac{3y^{2}}8-\\tfrac{y^{6}}{128}\\right]_0^2=\\tfrac32-\\tfrac12=1$.',
  err:'In (c), integrating $f_Y$ over $x$ from $0$ to $1$ for every $y$. A horizontal slice starts at the curve, $x=y^{2}/4$, not at $x=0$.',
  figSol:()=>row(
    figR({ xr:[-0.15,1.35], yr:[-0.2,2.3], xticks:[1], yticks:[1,2],
      parts:[{x:[0,1], lo:0, hi:x=>2*Math.sqrt(x)}, {x:[0,1], lo:x=>x, hi:x=>2*Math.sqrt(x), key:'out'}],
      lines:[{pts:[[0,0],[1.25,1.25]], dash:'6 5'}, {pts:[[0.5625,1.5],[1,1.5]], key:'mid', width:4}],
      notes:[[0.62,1.12,'\\tfrac{13}{16}','out','middle',17], [1.22,1.08,'y=x','muted','start',14], [0.55,2.05,'y=2\\sqrt{x}','muted','end',14],
             [1.05,1.6,'f_Y','mid','start',15]] }),
    figPdf({ f:x=> x<0||x>1 ? 0 : 3*x*x, f2:y=> y<0||y>2 ? 0 : 0.75*y*(1-Math.pow(y,4)/16), brk:[0,1,2], xr:[-0.2,2.3], yr:[0,3.3], xticks:[0,1,2], yticks:[0,1,2,3],
      xlabel:'t', ylabel:'f_X(t),\\ f_Y(t)', legend:[['in','$f_X(t)=3t^{2}$'],['mid','$f_Y(t)=\\tfrac{3t}{4}(1-\\tfrac{t^{4}}{16})$','dash']], at:'tr' })) },

{ id:'D5-07', module:'M5', type:'jpdf', src:'FIN Q2 (a PDF with |x| on a rectangle)',
  stem:'The position errors of a drilled hole, $X$ across and $Y$ along a plate, in mm, have the joint PDF'
     +'$$f_{X,Y}(x,y)=\\begin{cases}c\\,\\lvert x\\rvert\\left(1+\\dfrac{xy}{2}\\right), & -1\\le x\\le1,\\ -2\\le y\\le2\\\\ 0, & \\text{otherwise}\\end{cases}$$',
  parts:['Find $c$.',
         'Find $P(\\max(X,Y)>0)$.',
         'Find the marginal PDFs $f_X(x)$ and $f_Y(y)$.',
         'Find $\\operatorname{Cov}[X,Y]$.'],
  sol:'<b>Given.</b> $f_{X,Y}=c\\lvert x\\rvert(1+xy/2)$ on the rectangle $[-1,1]\\times[-2,2]$. There $\\lvert xy/2\\rvert\\le1$, so the PDF is never negative.<br>'
     +'<b>Find.</b> $c$, $P(\\max(X,Y)>0)$, $f_X$, $f_Y$ and $\\operatorname{Cov}[X,Y]$.<br>'
     +'<b>Method.</b> $\\max(X,Y)>0$ fails only when both are at most $0$. So find the complement, the lower-left quarter of the rectangle. Integrate $y$ first: the term $xy$ has a zero integral over a symmetric range of $y$.<br>'
     +'<b>Solution — (a).</b> For each $x$, integrate over $y$:'
     +'$$\\begin{aligned}\\int_{-2}^{2}\\left(1+\\frac{xy}2\\right)dy&=\\left[y+\\frac{xy^{2}}4\\right]_{-2}^{2}\\\\&=4+0\\\\&=4\\end{aligned}$$'
     +'Then over $x$, with $\\int_{-1}^{1}\\lvert x\\rvert\\,dx=2\\int_0^1x\\,dx=1$:'
     +'$$\\int_{-1}^{1}c\\lvert x\\rvert\\cdot4\\,dx=4c=1,\\qquad c=\\frac14$$<br>'
     +'<b>Solution — (b).</b> On the lower-left quarter $\\lvert x\\rvert=-x$. The inner integral over $y$ from $-2$ to $0$ is'
     +'$$\\begin{aligned}\\int_{-2}^{0}\\left(1+\\frac{xy}2\\right)dy&=\\left[y+\\frac{xy^{2}}4\\right]_{y=-2}^{0}\\\\&=0-(-2+x)\\\\&=2-x\\end{aligned}$$'
     +'$$\\begin{aligned}P(X\\le0,Y\\le0)&=\\int_{x=-1}^{0}\\frac14(-x)(2-x)\\,dx\\\\&=\\frac14\\int_{-1}^{0}(-2x+x^{2})\\,dx\\\\&=\\frac14\\left[-x^{2}+\\frac{x^{3}}3\\right]_{-1}^{0}\\\\&=\\frac14\\left(0-\\left(-1-\\frac13\\right)\\right)\\\\&=\\frac13\\end{aligned}$$'
     +'$$P(\\max(X,Y)>0)=1-P(X\\le0,Y\\le0)=1-\\frac13=\\frac23$$<br>'
     +'<b>Solution — (c).</b> The integral of (a) gives, for $-1\\le x\\le1$,'
     +'$$f_X(x)=\\frac14\\lvert x\\rvert\\cdot4=\\lvert x\\rvert$$'
     +'For $-2\\le y\\le2$, the term $x\\lvert x\\rvert$ is odd, so its integral over $[-1,1]$ is $0$:'
     +'$$\\begin{aligned}f_Y(y)&=\\frac14\\int_{-1}^{1}\\lvert x\\rvert\\,dx+\\frac{y}8\\int_{-1}^{1}x\\lvert x\\rvert\\,dx\\\\&=\\frac14\\cdot1+0\\\\&=\\frac14\\end{aligned}$$'
     +'Both marginals are $0$ outside these ranges. $Y$ is uniform on $[-2,2]$.<br>'
     +'<b>Solution — (d).</b> $f_X$ is even, so $E[X]=\\int_{-1}^{1}x\\lvert x\\rvert\\,dx=0$. $f_Y$ is uniform on $[-2,2]$, so $E[Y]=0$. In $E[XY]$, integrate $y$ first, with $\\int_{-2}^{2}y\\,dy=0$ and $\\int_{-2}^{2}y^{2}\\,dy=\\tfrac{16}{3}$:'
     +'$$\\begin{aligned}E[XY]&=\\int_{x=-1}^{1}\\int_{y=-2}^{2}\\frac14\\lvert x\\rvert\\left(xy+\\frac{x^{2}y^{2}}2\\right)dy\\,dx\\\\&=\\int_{-1}^{1}\\frac14\\lvert x\\rvert\\cdot\\frac{x^{2}}2\\cdot\\frac{16}3\\,dx\\\\&=\\frac23\\int_{-1}^{1}\\lvert x\\rvert^{3}\\,dx=\\frac23\\cdot\\frac12=\\frac13\\end{aligned}$$'
     +'$$\\begin{aligned}\\operatorname{Cov}[X,Y]&=E[XY]-E[X]E[Y]\\\\&=\\frac13-0\\\\&=\\frac13\\ \\text{mm}^{2}\\end{aligned}$$<br>'
     +'<b>Check.</b> In the other order, $\\int_{-1}^{0}(-x)(1+\\tfrac{xy}2)\\,dx=\\tfrac12-\\tfrac y6$. Then $\\tfrac14\\int_{-2}^{0}\\left(\\tfrac12-\\tfrac y6\\right)dy=\\tfrac14\\left(1+\\tfrac13\\right)=\\tfrac13$, as in (b).',
  err:'In (b), finding $P(X>0,Y>0)$ in place of $P(\\max(X,Y)>0)$. The maximum is positive when at least one of the two is positive, so only the lower-left quarter is left out.',
  figSol:()=>row(
    figR({ xr:[-1.5,1.6], yr:[-2.6,2.6], xticks:[], yticks:[], xlabel:'x\\ (\\text{mm})', ylabel:'y\\ (\\text{mm})',
      parts:[{x:[-1,1], lo:-2, hi:2}, {x:[0,1], lo:-2, hi:2, key:'out'}, {x:[-1,0], lo:0, hi:2, key:'out'}],
      notes:[[0.5,1.0,'\\max(x,y)>0','out','middle',16], [-0.5,-1.0,'\\tfrac13',null,'middle',17],
             [-1,-2.4,'-1','muted','middle',14], [1,-2.4,'1','muted','middle',14], [1.08,2,'2','muted','start',14], [1.08,-2,'-2','muted','start',14]] }),
    figPdf({ f:x=> Math.abs(x)>1 ? 0 : Math.abs(x), f2:y=> Math.abs(y)>2 ? 0 : 0.25, brk:[-1,0,1], xr:[-2.5,2.5], yr:[0,1.3], xticks:[-2,-1,0,1,2], yticks:[0,1],
      xlabel:'t\\ (\\text{mm})', ylabel:'f_X(t),\\ f_Y(t)',
      legend:[['in','$f_X(t)=\\lvert t\\rvert$'],['mid','$f_Y(t)=\\tfrac14$','dash']], at:'tr' })) },

{ id:'D5-08', module:'M5', type:'cov', src:'FIN Q2 (a linear PDF on a square)',
  stem:'The loads $X$ and $Y$ of two servers, as fractions of full capacity, have the joint PDF $f_{X,Y}(x,y)=c\\,(2x+y)$ for $0\\le x\\le1$, $0\\le y\\le1$, and $0$ elsewhere.',
  parts:['Find $c$.',
         'Find $P(X+Y\\le1)$.',
         'Find $E[X]$, $E[Y]$ and the correlation $r_{X,Y}=E[XY]$.',
         'Find $\\operatorname{Cov}[X,Y]$.'],
  sol:'<b>Given.</b> $f_{X,Y}=c(2x+y)$ on the unit square.<br>'
     +'<b>Find.</b> $c$, $P(X+Y\\le1)$, $E[X]$, $E[Y]$, $E[XY]$ and $\\operatorname{Cov}[X,Y]$.<br>'
     +'<b>Method.</b> Each quantity is a double integral over the square, or over the triangle below the line $x+y=1$. Integrate $y$ first and then $x$.<br>'
     +'<b>Solution — (a).</b> The volume must be $1$:'
     +'$$\\begin{aligned}\\int_{x=0}^{1}\\int_{y=0}^{1}(2x+y)\\,dy\\,dx&=\\int_0^1\\left(2x+\\frac12\\right)dx\\\\&=1+\\frac12\\\\&=\\frac32\\end{aligned}$$'
     +'So $c=\\tfrac23$.<br>'
     +'<b>Solution — (b).</b> For a fixed $x$, the event runs from $y=0$ to $y=1-x$:'
     +'$$\\begin{aligned}P(X+Y\\le1)&=\\frac23\\int_{x=0}^{1}\\int_{y=0}^{1-x}(2x+y)\\,dy\\,dx\\\\&=\\frac23\\int_0^1\\left(2x(1-x)+\\frac{(1-x)^{2}}2\\right)dx\\\\&=\\frac23\\left(\\left[x^{2}-\\frac{2x^{3}}3\\right]_0^1+\\left[-\\frac{(1-x)^{3}}6\\right]_0^1\\right)\\\\&=\\frac23\\left(\\frac13+\\frac16\\right)\\\\&=\\frac13\\end{aligned}$$<br>'
     +'<b>Solution — (c).</b> Each mean is a double integral, with $y$ inside:'
     +'$$\\begin{aligned}E[X]&=\\frac23\\int_0^1\\int_0^1x(2x+y)\\,dy\\,dx\\\\&=\\frac23\\int_0^1\\left(2x^{2}+\\frac x2\\right)dx\\\\&=\\frac23\\left(\\frac23+\\frac14\\right)\\\\&=\\frac{11}{18}\\\\E[Y]&=\\frac23\\int_0^1\\int_0^1y(2x+y)\\,dy\\,dx\\\\&=\\frac23\\int_0^1\\left(x+\\frac13\\right)dx\\\\&=\\frac23\\left(\\frac12+\\frac13\\right)\\\\&=\\frac59\\end{aligned}$$'
     +'$$\\begin{aligned}r_{X,Y}=E[XY]&=\\frac23\\int_0^1\\int_0^1(2x^{2}y+xy^{2})\\,dy\\,dx\\\\&=\\frac23\\int_0^1\\left(x^{2}+\\frac x3\\right)dx\\\\&=\\frac23\\left(\\frac13+\\frac16\\right)=\\frac13\\end{aligned}$$<br>'
     +'<b>Solution — (d).</b>'
     +'$$\\begin{aligned}\\operatorname{Cov}[X,Y]&=E[XY]-E[X]E[Y]\\\\&=\\frac13-\\frac{11}{18}\\cdot\\frac59\\\\&=\\frac{54}{162}-\\frac{55}{162}=-\\frac{1}{162}\\approx-0.006173\\end{aligned}$$'
     +'The covariance is very small and negative, so the loads are almost uncorrelated.<br>'
     +'<b>Check.</b> In the other order, $\\int_0^{1-y}(2x+y)\\,dx=(1-y)^{2}+y(1-y)=1-y$. Then $\\tfrac23\\int_0^1(1-y)\\,dy=\\tfrac23\\cdot\\tfrac12=\\tfrac13$, as in (b).',
  err:'In (d), giving $r_{X,Y}=\\tfrac13$ as the covariance. The correlation $E[XY]$ and the covariance $E[XY]-\\mu_X\\mu_Y$ are different numbers.',
  figSol:()=>row(
    figR({ xr:[-0.15,1.3], yr:[-0.15,1.25], xticks:[1], yticks:[1],
      parts:[{x:[0,1], lo:0, hi:1}, {x:[0,1], lo:0, hi:x=>1-x, key:'out'}],
      lines:[{pts:[[0,1],[1,0]], dash:'6 5'}], arrows:[{from:[0.3,0], to:[0.3,0.7]}],
      notes:[[0.62,0.14,'\\tfrac13','out','middle',17], [0.72,0.86,'f_{X,Y}=\\tfrac23(2x+y)',null,'middle',15], [0.62,0.52,'x+y=1','muted','start',14]] }),
    figPdf({ f:x=> x<0||x>1 ? 0 : (4*x+1)/3, f2:y=> y<0||y>1 ? 0 : 2*(1+y)/3, brk:[0,1], xr:[-0.2,1.3], yr:[0,2], xticks:[0,0.5,1], yticks:[0,1,1.5],
      xlabel:'t', ylabel:'f_X(t),\\ f_Y(t)',
      extra:a=>{ a.vline(11/18, { color:C.in, dash:'3 4', width:1.4, opacity:1 }); a.vline(5/9, { color:C.mid, dash:'3 4', width:1.4, opacity:1 }); },
      legend:[['in','$f_X,\\ E[X]=\\tfrac{11}{18}$'],['mid','$f_Y,\\ E[Y]=\\tfrac59$','dash']], at:'tl' })) },

{ id:'D5-09', module:'M5', type:'cov', src:'FIN Q2 (independent Gaussians, U = X + Y, V = X - Y)',
  stem:'$X$ and $Y$ are independent Gaussian random variables. $X$ has mean $3$ and variance $4$. $Y$ has mean $-1$ and variance $9$. Let $U=X+Y$ and $V=X-Y$.',
  parts:['Find $E[U]$ and $E[V]$.',
         'Find $\\operatorname{Var}[U]$ and $\\operatorname{Var}[V]$.',
         'Find $\\operatorname{Cov}[U,V]$, the correlation $r_{U,V}=E[UV]$ and $\\rho_{U,V}$.',
         'For which variance of $Y$, with everything else unchanged, would $U$ and $V$ be uncorrelated?'],
  sol:'<b>Given.</b> $\\mu_X=3$, $\\operatorname{Var}[X]=4$, $\\mu_Y=-1$, $\\operatorname{Var}[Y]=9$, $X$ and $Y$ independent. $U=X+Y$, $V=X-Y$.<br>'
     +'<b>Find.</b> The means and variances of $U$ and $V$, $\\operatorname{Cov}[U,V]$, $r_{U,V}$ and $\\rho_{U,V}$.<br>'
     +'<b>Method.</b> Linearity gives the means. Independence gives $\\operatorname{Cov}[X,Y]=0$. Expand each covariance with the deviations $\\tilde X=X-\\mu_X$ and $\\tilde Y=Y-\\mu_Y$. Only means and variances are used, not the Gaussian shape.<br>'
     +'<b>Solution — (a).</b> The expected value is linear:'
     +'$$E[U]=\\mu_X+\\mu_Y=3+(-1)=2,\\qquad E[V]=\\mu_X-\\mu_Y=3-(-1)=4$$<br>'
     +'<b>Solution — (b).</b> $U-E[U]=\\tilde X+\\tilde Y$ and $V-E[V]=\\tilde X-\\tilde Y$. Independent variables have $E[\\tilde X\\tilde Y]=\\operatorname{Cov}[X,Y]=0$:'
     +'$$\\begin{aligned}\\operatorname{Var}[U]&=E[(\\tilde X+\\tilde Y)^{2}]\\\\&=E[\\tilde X^{2}]+2E[\\tilde X\\tilde Y]+E[\\tilde Y^{2}]\\\\&=4+0+9\\\\&=13\\\\\\operatorname{Var}[V]&=E[(\\tilde X-\\tilde Y)^{2}]\\\\&=E[\\tilde X^{2}]-2E[\\tilde X\\tilde Y]+E[\\tilde Y^{2}]\\\\&=4-0+9\\\\&=13\\end{aligned}$$<br>'
     +'<b>Solution — (c).</b> The cross terms cancel in the product:'
     +'$$\\begin{aligned}\\operatorname{Cov}[U,V]&=E[(\\tilde X+\\tilde Y)(\\tilde X-\\tilde Y)]\\\\&=E[\\tilde X^{2}]-E[\\tilde Y^{2}]=4-9=-5\\end{aligned}$$'
     +'The correlation adds back the product of the means, and $\\rho$ divides by the standard deviations:'
     +'$$\\begin{aligned}r_{U,V}&=\\operatorname{Cov}[U,V]+E[U]E[V]\\\\&=-5+2\\cdot4\\\\&=3\\end{aligned}$$'
     +'$$\\rho_{U,V}=\\frac{-5}{\\sqrt{13\\cdot13}}=-\\frac{5}{13}\\approx-0.3846$$<br>'
     +'<b>Solution — (d).</b> In general $\\operatorname{Cov}[U,V]=\\operatorname{Var}[X]-\\operatorname{Var}[Y]$. This is $0$ when $\\operatorname{Var}[Y]=\\operatorname{Var}[X]=4$.<br>'
     +'<b>Check.</b> Directly, $E[UV]=E[X^{2}]-E[Y^{2}]$, with $E[X^{2}]=4+3^{2}=13$ and $E[Y^{2}]=9+(-1)^{2}=10$. So $E[UV]=13-10=3$, as in (c).',
  err:'In (b), writing $\\operatorname{Var}[X-Y]=\\operatorname{Var}[X]-\\operatorname{Var}[Y]=-5$. A variance is never negative. The minus sign enters squared, so the variances add: $4+9=13$.',
  figSol:()=>row(
    figS({ seed:23, xr:[-8,13], yr:[-9,12], xticks:[-5,0,5,10], yticks:[-5,0,5,10], xlabel:'x', ylabel:'y',
      gen:u=>{ const [a,b] = gpair(u); return [3+2*a, -1+3*b]; },
      lines:meanLines(3, -1, [-8,13], [-9,12]) }, [['in','$(X,Y)$, independent','dot']], 'tl'),
    figS({ seed:23, xr:[-11,15], yr:[-9,17], xticks:[-10,-5,0,5,10], yticks:[-5,0,5,10,15], xlabel:'u', ylabel:'v', key:'out',
      gen:u=>{ const [a,b] = gpair(u), x = 3+2*a, y = -1+3*b; return [x+y, x-y]; },
      lines:meanLines(2, 4, [-11,15], [-9,17]) }, [['out','$\\rho_{U,V}=-\\tfrac{5}{13}$','dot']], 'tr')) },

/* ---- the textbook shapes ----------------------------------------------- */
{ id:'D5-10', module:'M5', type:'jcdf', src:'YG P5.1.1',
  stem:'A bank has two counters. $X$ is the service time, in minutes, of the next customer at counter 1, and $Y$ the service time at counter 2. Their joint CDF is'
     +'$$F_{X,Y}(x,y)=\\begin{cases}\\left(1-e^{-x/5}\\right)\\left(1-e^{-y/10}\\right), & x\\ge0,\\ y\\ge0\\\\ 0, & \\text{otherwise}\\end{cases}$$',
  parts:['Find $P(X\\le5,\\ Y\\le10)$.',
         'Find the marginal CDFs $F_X(x)$ and $F_Y(y)$.',
         'Find $P(5<X\\le10,\\ 5<Y\\le10)$.',
         'Find $P(X>5,\\ Y>10)$.'],
  sol:'<b>Given.</b> $F_{X,Y}(x,y)=(1-e^{-x/5})(1-e^{-y/10})$ on the quadrant, and $0$ elsewhere.<br>'
     +'<b>Find.</b> One quadrant probability, $F_X$, $F_Y$, one rectangle and one upper quadrant.<br>'
     +'<b>Method.</b> A quadrant probability is one value of $F_{X,Y}$. A marginal CDF lets the other argument go to $\\infty$. A rectangle uses the four corners. The upper quadrant is the complement of a union.<br>'
     +'<b>Solution — (a).</b> The event is the quadrant at $(5,10)$:'
     +'$$\\begin{aligned}P(X\\le5,Y\\le10)&=F_{X,Y}(5,10)\\\\&=\\left(1-e^{-1}\\right)\\left(1-e^{-1}\\right)\\approx0.6321^{2}\\approx0.3996\\end{aligned}$$<br>'
     +'<b>Solution — (b).</b> As $y\\to\\infty$, $e^{-y/10}\\to0$. So for $x\\ge0$'
     +'$$F_X(x)=F_{X,Y}(x,\\infty)=1-e^{-x/5}$$'
     +'and $F_X(x)=0$ for $x<0$. In the same way, $F_Y(y)=F_{X,Y}(\\infty,y)=1-e^{-y/10}$ for $y\\ge0$, and $0$ for $y<0$.<br>'
     +'<b>Solution — (c).</b> Write $a(x)=1-e^{-x/5}$ and $b(y)=1-e^{-y/10}$, so $F_{X,Y}=a(x)b(y)$ on the quadrant. The four-corner rule factors:'
     +'$$\\begin{aligned}P(5<X\\le10,5<Y\\le10)&=F(10,10)-F(10,5)-F(5,10)+F(5,5)\\\\&=a(10)b(10)-a(10)b(5)-a(5)b(10)+a(5)b(5)\\\\&=\\big(a(10)-a(5)\\big)\\big(b(10)-b(5)\\big)\\\\&=\\left(e^{-1}-e^{-2}\\right)\\left(e^{-1/2}-e^{-1}\\right)\\\\&\\approx(0.3679-0.1353)(0.6065-0.3679)\\\\&\\approx0.2325\\cdot0.2387\\approx0.05550\\end{aligned}$$<br>'
     +'<b>Solution — (d).</b> The complement of $\\{X>5,Y>10\\}$ is $\\{X\\le5\\}\\cup\\{Y\\le10\\}$. The union rule gives'
     +'$$\\begin{aligned}P(X>5,Y>10)&=1-F_X(5)-F_Y(10)+F_{X,Y}(5,10)\\\\&=1-2\\left(1-e^{-1}\\right)+\\left(1-e^{-1}\\right)^{2}\\\\&=\\left(1-\\left(1-e^{-1}\\right)\\right)^{2}=e^{-2}\\approx0.1353\\end{aligned}$$<br>'
     +'<b>Check.</b> In (c), the four corner values are $F(10,10)\\approx0.5466$, $F(10,5)\\approx0.3402$, $F(5,10)\\approx0.3996$ and $F(5,5)\\approx0.2487$. Then $0.5466-0.3402-0.3996+0.2487=0.0555$, which agrees with (c) to the four decimals used.',
  err:'In (c), using only $F(10,10)-F(5,5)\\approx0.2979$. That difference counts two strips beside the rectangle. All four corners are needed.',
  figSol:()=>row(
    figR({ xr:[-1.5,16], yr:[-2,24], xticks:[5,10,15], yticks:[5,10,20], xlabel:'x\\ (\\text{min})', ylabel:'y\\ (\\text{min})',
      parts:[{x:[0,15], lo:0, hi:22, outline:false}, {x:[0,5], lo:0, hi:10, key:'h'}],
      notes:[[2.5,4.5,'(a)','h','middle',16]] }),
    figR({ xr:[-1.5,16], yr:[-2,24], xticks:[5,10,15], yticks:[5,10,20], xlabel:'x\\ (\\text{min})', ylabel:'y\\ (\\text{min})',
      parts:[{x:[0,15], lo:0, hi:22, outline:false}, {x:[5,10], lo:5, hi:10, key:'out'}, {x:[5,15], lo:10, hi:22, key:'h', op:0.18}],
      notes:[[7.5,6.6,'(c)','out','middle',16], [10.5,17,'(d)\\ e^{-2}','h','middle',16]] })) },

{ id:'D5-11', module:'M5', type:'jcdf', src:'YG Ex. 5.2',
  stem:'Two machines are switched on at the same moment. $X$ and $Y$ are the times, in hours, until each one pauses for the first time. Their joint CDF is'
     +'$$F_{X,Y}(x,y)=\\begin{cases}0, & x<0\\ \\text{or}\\ y<0\\\\ \\dfrac{xy(x+y)}{16}, & 0\\le x\\le2,\\ 0\\le y\\le2\\\\ \\dfrac{x(x+2)}{8}, & 0\\le x\\le2,\\ y>2\\\\ \\dfrac{y(y+2)}{8}, & x>2,\\ 0\\le y\\le2\\\\ 1, & x>2,\\ y>2\\end{cases}$$',
  parts:['Find the marginal CDFs $F_X(x)$ and $F_Y(y)$.',
         'Find $P(X\\le1,\\ Y\\le1)$.',
         'Find $P(1<X\\le2,\\ 1<Y\\le2)$.',
         'Find $P(X>1,\\ Y\\le1)$.'],
  sol:'<b>Given.</b> $F_{X,Y}$ by five cases, with $F_{X,Y}=xy(x+y)/16$ on the square $[0,2]^{2}$.<br>'
     +'<b>Find.</b> $F_X$, $F_Y$, one quadrant, one rectangle and one strip.<br>'
     +'<b>Method.</b> A marginal CDF is $F_{X,Y}$ with the other argument at $\\infty$, which is any value above $2$ here. Rectangles and strips use the corner rule.<br>'
     +'<b>Solution — (a).</b> For $0\\le x\\le2$ and $y>2$ the third case applies:'
     +'$$F_X(x)=F_{X,Y}(x,\\infty)=\\frac{x(x+2)}8,\\qquad 0\\le x\\le2$$'
     +'with $F_X(x)=0$ for $x<0$ and $F_X(x)=1$ for $x>2$. By the fourth case, $F_Y(y)=\\tfrac{y(y+2)}8$ for $0\\le y\\le2$, $0$ below and $1$ above.<br>'
     +'<b>Solution — (b).</b> The point $(1,1)$ lies in the square:'
     +'$$P(X\\le1,Y\\le1)=F_{X,Y}(1,1)=\\frac{1\\cdot1\\cdot2}{16}=\\frac18$$<br>'
     +'<b>Solution — (c).</b> The corners are $F(2,2)=\\tfrac{4\\cdot4}{16}=1$, $F(2,1)=F(1,2)=\\tfrac{2\\cdot3}{16}=\\tfrac38$ and $F(1,1)=\\tfrac18$:'
     +'$$\\begin{aligned}P(1<X\\le2,1<Y\\le2)&=F(2,2)-F(2,1)-F(1,2)+F(1,1)\\\\&=1-\\frac38-\\frac38+\\frac18=\\frac38\\end{aligned}$$<br>'
     +'<b>Solution — (d).</b> The event $\\{Y\\le1\\}$ splits into $\\{X\\le1,Y\\le1\\}$ and $\\{X>1,Y\\le1\\}$, which are disjoint:'
     +'$$\\begin{aligned}P(X>1,Y\\le1)&=F_Y(1)-F_{X,Y}(1,1)\\\\&=\\frac{1\\cdot3}8-\\frac18\\\\&=\\frac14\\end{aligned}$$<br>'
     +'<b>Check.</b> On the square the joint PDF is $\\tfrac{\\partial^{2}}{\\partial x\\,\\partial y}\\tfrac{x^{2}y+xy^{2}}{16}=\\tfrac{2x+2y}{16}=\\tfrac{x+y}8$. Then $\\int_{x=1}^{2}\\int_{y=1}^{2}\\tfrac{x+y}8\\,dy\\,dx=\\tfrac18\\int_1^2\\left(x+\\tfrac32\\right)dx=\\tfrac18\\left(\\tfrac32+\\tfrac32\\right)=\\tfrac38$, as in (c).',
  err:'In (a), taking $F_X(x)=F_{X,Y}(x,0)$. That is $P(X\\le x,Y\\le0)=0$. The marginal lets $y$ go to $\\infty$, which is the case $y>2$.',
  figSol:()=>row(
    figR({ xr:[-0.3,2.7], yr:[-0.3,2.7], xticks:[1,2], yticks:[1,2], xlabel:'x\\ (\\text{h})', ylabel:'y\\ (\\text{h})',
      parts:[{x:[0,2], lo:0, hi:2}, {x:[0,1], lo:0, hi:1, key:'h'}, {x:[1,2], lo:1, hi:2, key:'out'}],
      notes:[[0.5,0.45,'(b)\\ \\tfrac18','h','middle',16], [1.5,1.45,'(c)\\ \\tfrac38','out','middle',16]] }),
    figR({ xr:[-0.3,2.7], yr:[-0.3,2.7], xticks:[1,2], yticks:[1,2], xlabel:'x\\ (\\text{h})', ylabel:'y\\ (\\text{h})',
      parts:[{x:[0,2], lo:0, hi:2}, {x:[1,2], lo:0, hi:1, key:'out'}],
      notes:[[1.5,0.45,'(d)\\ \\tfrac14','out','middle',16]] })) },

{ id:'D5-12', module:'M5', type:'jcdf', src:'YG P5.1.6',
  stem:'A student proposes the function'
     +'$$G(x,y)=\\begin{cases}1, & x+2y\\ge2\\\\ 0, & x+2y<2\\end{cases}$$'
     +'as the joint CDF of a pair $(X,Y)$.',
  parts:['Show that $G(x,-\\infty)=0$, $G(-\\infty,y)=0$ and $G(\\infty,\\infty)=1$, and that $G$ never decreases when $x$ or $y$ grows.',
         'Find what the rule $F_X(x)=G(x,\\infty)$ would give, and say why the result is not a CDF.',
         'Evaluate the four-corner combination of $G$ on the rectangle $0<x\\le2$, $0<y\\le1$. What does it show?'],
  sol:'<b>Given.</b> $G=1$ on and above the line $x+2y=2$, and $G=0$ below it.<br>'
     +'<b>Find.</b> The limit values of $G$, the claimed marginal, and the four-corner combination on one rectangle.<br>'
     +'<b>Method.</b> Check each property of a joint CDF in turn. A joint CDF gives every rectangle a probability, so its four-corner combination is never negative.<br>'
     +'<b>Solution — (a).</b> Fix $x$. For $y<\\tfrac{2-x}2$ we have $x+2y<2$, so $G(x,y)=0$. Hence $G(x,y)\\to0$ as $y\\to-\\infty$. In the same way, $G(x,y)\\to0$ as $x\\to-\\infty$ for a fixed $y$. When both $x$ and $y$ are large, $x+2y\\ge2$ and $G=1$.<br>'
     +'If $x$ or $y$ grows, $x+2y$ grows. It can cross from below $2$ to $2$ or more, and never back. So $G$ can only step from $0$ up to $1$.<br>'
     +'<b>Solution — (b).</b> Fix any $x$. Once $y\\ge\\tfrac{2-x}2$, $G(x,y)=1$, so'
     +'$$G(x,\\infty)=1\\quad\\text{for every }x$$'
     +'A CDF must tend to $0$ as $x\\to-\\infty$. This function stays at $1$, so it is not a CDF.<br>'
     +'<b>Solution — (c).</b> Evaluate $G$ at the four corners:'
     +'$$G(2,1)=1\\ (4\\ge2)$$$$G(2,0)=1\\ (2\\ge2)$$$$G(0,1)=1\\ (2\\ge2)$$$$G(0,0)=0\\ (0<2)$$'
     +'$$\\begin{aligned}G(2,1)-G(2,0)-G(0,1)+G(0,0)&=1-1-1+0\\\\&=-1\\end{aligned}$$'
     +'For a joint CDF this number would be $P(0<X\\le2,0<Y\\le1)$, and a probability is never negative. So $G$ is not a joint CDF.<br>'
     +'<b>Check.</b> The corners $(2,0)$ and $(0,1)$ lie on the line $x+2y=2$, where $G=1$. The corner $(2,1)$ lies above it and $(0,0)$ below it.',
  err:'Concluding from (a) that $G$ is a joint CDF. The limit checks are needed, but they are not enough. Every rectangle must also get a value of at least $0$.',
  figSol:()=>figR({ w:900, h:420, xr:[-1,3.6], yr:[-0.6,2.1], xticks:[1,2], yticks:[1],
    parts:[{x:[-1,3.6], lo:x=>Math.max(-0.6, (2-x)/2), hi:2.1, key:'h', outline:false, op:0.2}],
    lines:[{pts:[[-1,1.5],[3.6,-0.3]], key:'h', dash:'6 5'}, {pts:[[0,0],[2,0],[2,1],[0,1],[0,0]], key:'err', width:2.4}],
    dots:[{x:2, y:1, key:'out'}, {x:2, y:0, key:'err'}, {x:0, y:1, key:'err'}, {x:0, y:0, key:'out'}],
    notes:[[2.08,1.14,'+G(2,1)=1','out','start',15], [1.92,-0.42,'-G(2,0)=-1','err','end',15], [-0.1,0.78,'-G(0,1)=-1','err','end',15],
           [-0.08,-0.25,'+G(0,0)=0','out','end',15], [2.9,1.6,'G=1','h','middle',17], [1,0.22,'\\text{sum}=-1','err','middle',17]] }, [['h','$x+2y\\ge2$']], 'tl') },

{ id:'D5-13', module:'M5', type:'jpmf', src:'YG P5.2.1',
  stem:'A pair $(X,Y)$ has the joint PMF'
     +'$$P_{X,Y}(x,y)=\\begin{cases}c\\,xy, & x\\in\\{1,2,3\\},\\ y\\in\\{2,4\\}\\\\ 0, & \\text{otherwise}\\end{cases}$$',
  parts:['Find $c$.',
         'Find $P(Y<X)$.',
         'Find $P(Y>X)$ and $P(Y=X)$.',
         'Find $P(Y=2)$ and $P(Y=4)$.'],
  sol:'<b>Given.</b> $P_{X,Y}=c\\,xy$ on the six pairs with $x\\in\\{1,2,3\\}$ and $y\\in\\{2,4\\}$.<br>'
     +'<b>Find.</b> $c$ and four event probabilities.<br>'
     +'<b>Method.</b> The six values add to $1$. Each event probability adds the values at the pairs inside the event.<br>'
     +'<b>Solution — (a).</b> The double sum factors:'
     +'$$\\sum_{x}\\sum_{y}c\\,xy=c\\,(1+2+3)(2+4)=36c=1,\\qquad c=\\frac{1}{36}$$<br>'
     +'<b>Solution — (b).</b> The only pair with $y<x$ is $(3,2)$:'
     +'$$P(Y<X)=\\frac{3\\cdot2}{36}=\\frac{6}{36}=\\frac16$$<br>'
     +'<b>Solution — (c).</b> The pairs with $y>x$ are $(1,2)$, $(1,4)$, $(2,4)$ and $(3,4)$. The only pair with $y=x$ is $(2,2)$:'
     +'$$P(Y>X)=\\frac{2+4+8+12}{36}=\\frac{26}{36}=\\frac{13}{18}$$'
     +'$$P(Y=X)=\\frac{2\\cdot2}{36}=\\frac{4}{36}=\\frac19$$<br>'
     +'<b>Solution — (d).</b> Add over the three values of $x$ for each $y$:'
     +'$$P(Y=2)=\\frac{(1+2+3)\\cdot2}{36}=\\frac{12}{36}=\\frac13$$'
     +'$$P(Y=4)=\\frac{(1+2+3)\\cdot4}{36}=\\frac{24}{36}=\\frac23$$<br>'
     +'<b>Check.</b> The three events of (b) and (c) cover every pair once: $\\tfrac{6}{36}+\\tfrac{26}{36}+\\tfrac{4}{36}=1$. Also $\\tfrac13+\\tfrac23=1$.',
  err:'In (a), adding $x+y$ in place of $xy$, which gives $c=\\tfrac{1}{30}$. The PMF is $c\\,xy$, and the six products add to $36$.',
  figSol:()=>row(
    figJ({ pts:[[1,2],[2,2],[3,2],[1,4],[2,4],[3,4]].map(([x,y])=>({x, y, p:x*y, lab:`\\tfrac{${x*y}}{36}`})),
      key:p=> p.y<p.x ? 'out' : p.y>p.x ? 'h' : null, xr:[-0.5,3.8], yr:[-0.5,6.2], xticks:[1,2,3], yticks:[2,4],
      },
      [['out','(b) $y<x$: $\\tfrac16$'],['h','(c) $y>x$: $\\tfrac{13}{18}$']], 'tl'),
    figT({ xs:[1,2,3], ys:[2,4], cells:[['\\tfrac{2}{36}','\\tfrac{4}{36}'],['\\tfrac{4}{36}','\\tfrac{8}{36}'],['\\tfrac{6}{36}','\\tfrac{12}{36}']],
      my:['\\tfrac13','\\tfrac23'], myn:'P(Y=y)', key:(i,j)=> [1,2,3][i] > [2,4][j] ? 'out' : [1,2,3][i] < [2,4][j] ? 'h' : null, cw:96, ch:58, hw:118 })) },

{ id:'D5-14', module:'M5', type:'jpmf', src:'YG Quiz 5.2',
  stem:'A courier makes one round a day. $X$ is $1$ if the round uses the motorway and $0$ if it does not. $Y$ is the number of parcels delivered late on that round. The joint PMF is'
     +'$$\\begin{array}{c|cccc} P_{X,Y}(x,y) & y=0 & y=1 & y=2 & y=3\\\\ \\hline x=0 & 0.24 & 0.16 & 0.08 & 0.02\\\\ x=1 & 0.06 & 0.14 & 0.18 & 0.12\\end{array}$$',
  parts:['Find $P(Y\\le1)$.',
         'Find $P(X<Y)$.',
         'Find $P(X+Y=2)$.',
         'Find $P(Y>2X)$.'],
  sol:'<b>Given.</b> The eight values of $P_{X,Y}$ in the table.<br>'
     +'<b>Find.</b> Four event probabilities.<br>'
     +'<b>Method.</b> For each event, list the cells $(x,y)$ that satisfy it, and add their values.<br>'
     +'<b>Solution — (a).</b> The cells with $y=0$ or $y=1$, in both rows:'
     +'$$P(Y\\le1)=0.24+0.16+0.06+0.14=0.60$$<br>'
     +'<b>Solution — (b).</b> For $x=0$ the cells $y=1,2,3$. For $x=1$ the cells $y=2,3$:'
     +'$$\\begin{aligned}P(X<Y)&=(0.16+0.08+0.02)+(0.18+0.12)\\\\&=0.26+0.30\\\\&=0.56\\end{aligned}$$<br>'
     +'<b>Solution — (c).</b> The cells $(0,2)$ and $(1,1)$:'
     +'$$P(X+Y=2)=0.08+0.14=0.22$$<br>'
     +'<b>Solution — (d).</b> For $x=0$ the condition is $y>0$, so $y=1,2,3$. For $x=1$ it is $y>2$, so $y=3$:'
     +'$$\\begin{aligned}P(Y>2X)&=(0.16+0.08+0.02)+0.12\\\\&=0.38\\end{aligned}$$<br>'
     +'<b>Check.</b> The table adds to $0.50+0.50=1$. The complement of (a) is $P(Y\\ge2)=0.08+0.02+0.18+0.12=0.40$, and $1-0.40=0.60$.',
  err:'In (b), counting the cell $(1,1)$, where $x=y$. The event $X<Y$ asks for a strict inequality.',
  figSol:()=>row(
    figT({ xs:[0,1], ys:[0,1,2,3], cells:[['0.24','0.16','0.08','0.02'],['0.06','0.14','0.18','0.12']],
      key:(i,j)=> i<j ? 'out' : null, corner:'(b)\\ x<y', cw:84, ch:58, hw:112 }),
    figT({ xs:[0,1], ys:[0,1,2,3], cells:[['0.24','0.16','0.08','0.02'],['0.06','0.14','0.18','0.12']],
      key:(i,j)=> j>2*i ? 'h' : null, corner:'(d)\\ y>2x', cw:84, ch:58, hw:112 })) },

{ id:'D5-15', module:'M5', type:'jpmf', src:'YG P5.2.7',
  stem:'In a penalty duel, Ada kicks first and scores with probability $0.7$. Bo kicks second. He scores with probability $0.6$ if Ada scored, and with probability $0.9$ if she missed. $X$ is the number of goals by Ada and $Y$ the number by Bo.',
  parts:['Draw the tree of the duel and find the joint PMF $P_{X,Y}(x,y)$.',
         'Find the probability of a tie, $P(X=Y)$.',
         'Find $P(Y=0)$ and $P(Y=1)$.',
         'Find the probability that exactly one goal is scored in the duel.'],
  sol:'<b>Given.</b> $P(\\text{Ada scores})=0.7$. Bo scores with probability $0.6$ after a goal by Ada and $0.9$ after a miss.<br>'
     +'<b>Find.</b> $P_{X,Y}$, $P(X=Y)$, $P(Y=0)$, $P(Y=1)$ and $P(X+Y=1)$.<br>'
     +'<b>Method.</b> The tree has Ada\'s kick first and Bo\'s kick second. The probability of a path is the product of its branch probabilities. Each path gives one pair $(x,y)$.<br>'
     +'<b>Solution — (a).</b> The four paths of the tree give'
     +'$$\\begin{aligned}P_{X,Y}(1,1)&=0.7\\cdot0.6=0.42\\\\P_{X,Y}(1,0)&=0.7\\cdot0.4=0.28\\\\P_{X,Y}(0,1)&=0.3\\cdot0.9=0.27\\\\P_{X,Y}(0,0)&=0.3\\cdot0.1=0.03\\end{aligned}$$<br>'
     +'<b>Solution — (b).</b> A tie is $(0,0)$ or $(1,1)$:'
     +'$$P(X=Y)=0.03+0.42=0.45$$<br>'
     +'<b>Solution — (c).</b> Add over Ada\'s result for each value of $Y$:'
     +'$$P(Y=0)=0.28+0.03=0.31,\\qquad P(Y=1)=0.42+0.27=0.69$$<br>'
     +'<b>Solution — (d).</b> Exactly one goal is $X+Y=1$, the pairs $(1,0)$ and $(0,1)$:'
     +'$$P(X+Y=1)=0.28+0.27=0.55$$<br>'
     +'<b>Check.</b> The four values add to $0.42+0.28+0.27+0.03=1$. $X+Y$ is $0$, $1$ or $2$, and a tie is $X+Y\\in\\{0,2\\}$. So $P(X+Y=1)=1-0.45=0.55$.',
  err:'In (c), using $P(Y=1)=0.6$, Bo\'s chance after a goal by Ada. Both branches count: $0.7\\cdot0.6+0.3\\cdot0.9=0.69$.',
  figSol:()=>row(
    panel(PFIG.treeG({ w:600, h:380, top:80, labW:78, leafW:120, root:{ kids:[
      { lab:'X=1', p:'0.7', kids:[{ lab:'Y=1', p:'0.6', leaf:'0.42', hi:'out' }, { lab:'Y=0', p:'0.4', leaf:'0.28', hi:'h' }] },
      { lab:'X=0', p:'0.3', kids:[{ lab:'Y=1', p:'0.9', leaf:'0.27', hi:'h' }, { lab:'Y=0', p:'0.1', leaf:'0.03', hi:'out' }] }] } }),
      legend([['out','(b) tie'],['h','(d) one goal']], 'tl')),
    figT({ xs:[0,1], ys:[0,1], cells:[['0.03','0.27'],['0.28','0.42']], my:['0.31','0.69'], myn:'P(Y=y)',
      key:(i,j)=> i===j ? 'out' : 'h', cw:100, ch:62, hw:118 })) },

{ id:'D5-16', module:'M5', type:'marg', src:'YG Quiz 5.3',
  stem:'A help desk records, in a five-minute slot, the number $X$ of e-mails and the number $Y$ of calls it receives. The joint PMF is'
     +'$$\\begin{array}{c|ccc} P_{X,Y}(x,y) & y=0 & y=1 & y=2\\\\ \\hline x=0 & 0.10 & 0.05 & 0.05\\\\ x=1 & 0.10 & 0.20 & 0.10\\\\ x=2 & 0.05 & 0.15 & 0.20\\end{array}$$',
  parts:['Find the marginal PMF $P_X(x)$.',
         'Find the marginal PMF $P_Y(y)$.',
         'Find $E[X]$ and $E[Y]$.',
         'Find $P(X>Y)$.'],
  sol:'<b>Given.</b> The nine values of $P_{X,Y}$ in the table.<br>'
     +'<b>Find.</b> $P_X$, $P_Y$, $E[X]$, $E[Y]$ and $P(X>Y)$.<br>'
     +'<b>Method.</b> $\\{X=x\\}$ is the union of the disjoint events $\\{X=x,Y=y\\}$, so $P_X(x)$ is the sum of row $x$. $P_Y(y)$ is the sum of column $y$.<br>'
     +'<b>Solution — (a).</b> Row sums:'
     +'$$P_X(0)=0.10+0.05+0.05=0.20$$$$P_X(1)=0.10+0.20+0.10=0.40$$$$P_X(2)=0.05+0.15+0.20=0.40$$<br>'
     +'<b>Solution — (b).</b> Column sums:'
     +'$$P_Y(0)=0.10+0.10+0.05=0.25$$$$P_Y(1)=0.05+0.20+0.15=0.40$$$$P_Y(2)=0.05+0.10+0.20=0.35$$<br>'
     +'<b>Solution — (c).</b> Each mean uses its own marginal:'
     +'$$\\begin{aligned}E[X]&=0(0.20)+1(0.40)+2(0.40)\\\\&=1.2\\end{aligned}$$$$\\begin{aligned}E[Y]&=0(0.25)+1(0.40)+2(0.35)\\\\&=1.1\\end{aligned}$$<br>'
     +'<b>Solution — (d).</b> The cells with $x>y$ are $(1,0)$, $(2,0)$ and $(2,1)$:'
     +'$$P(X>Y)=0.10+0.05+0.15=0.30$$<br>'
     +'<b>Check.</b> Each marginal adds to $1$: $0.20+0.40+0.40=1$ and $0.25+0.40+0.35=1$. Also $E[X]$ as a double sum over the table is $1(0.10+0.20+0.10)+2(0.05+0.15+0.20)=0.40+0.80=1.2$.',
  err:'In (b), taking $P_Y$ from a row of the table. With $x$ in the rows, $P_Y(y)$ is a column sum.',
  figSol:()=>row(
    figT({ xs:[0,1,2], ys:[0,1,2], cells:[['0.10','0.05','0.05'],['0.10','0.20','0.10'],['0.05','0.15','0.20']],
      mx:['0.20','0.40','0.40'], my:['0.25','0.40','0.35'], total:'1', key:(i,j)=> i>j ? 'out' : null, cw:88, ch:56, hw:110 }),
    figJ({ pts:[[0,0,'0.10'],[0,1,'0.05'],[0,2,'0.05'],[1,0,'0.10'],[1,1,'0.20'],[1,2,'0.10'],[2,0,'0.05'],[2,1,'0.15'],[2,2,'0.20']].map(([x,y,t])=>({x, y, p:+t, lab:t, dx:x===0 ? 30 : 0, dy:x===0 ? -14 : null})),
      key:p=> p.x>p.y ? 'out' : null, xr:[-0.6,2.8], yr:[-0.6,2.9], lfs:15 }, [['out','(d) $x>y$: $0.30$','dot']], 'tl')) },

{ id:'D5-17', module:'M5', type:'marg', src:'YG P5.3.4',
  stem:'A box holds ten cards, one for each pair of integers $(x,y)$ with $1\\le y\\le x\\le4$. One card is drawn, with every card equally likely. $X$ and $Y$ are the two numbers on it.',
  parts:['List the range $S_{X,Y}$ and write the joint PMF.',
         'Find the marginal PMF $P_X(x)$.',
         'Find the marginal PMF $P_Y(y)$.',
         'Find $E[X]$ and $E[Y]$.'],
  sol:'<b>Given.</b> Ten equally likely pairs with $1\\le y\\le x\\le4$.<br>'
     +'<b>Find.</b> $S_{X,Y}$, $P_{X,Y}$, $P_X$, $P_Y$, $E[X]$ and $E[Y]$.<br>'
     +'<b>Method.</b> Each pair has probability $\\tfrac{1}{10}$. A marginal counts the pairs in a row or a column and divides by $10$.<br>'
     +'<b>Solution — (a).</b> The range is'
     +'$$\\begin{aligned}S_{X,Y}=\\{&(1,1),(2,1),(2,2),(3,1),(3,2),(3,3),\\\\&(4,1),(4,2),(4,3),(4,4)\\}\\end{aligned}$$'
     +'and $P_{X,Y}(x,y)=\\tfrac{1}{10}$ on $S_{X,Y}$, $0$ elsewhere.<br>'
     +'<b>Solution — (b).</b> For a fixed $x$, the values $y=1,\\dots,x$ give $x$ pairs:'
     +'$$P_X(x)=\\sum_{y=1}^{x}\\frac{1}{10}=\\frac{x}{10},\\qquad x=1,2,3,4$$<br>'
     +'<b>Solution — (c).</b> For a fixed $y$, the values $x=y,\\dots,4$ give $5-y$ pairs:'
     +'$$P_Y(y)=\\sum_{x=y}^{4}\\frac{1}{10}=\\frac{5-y}{10},\\qquad y=1,2,3,4$$<br>'
     +'<b>Solution — (d).</b>'
     +'$$E[X]=\\frac{1\\cdot1+2\\cdot2+3\\cdot3+4\\cdot4}{10}=\\frac{30}{10}=3$$'
     +'$$E[Y]=\\frac{1\\cdot4+2\\cdot3+3\\cdot2+4\\cdot1}{10}=\\frac{20}{10}=2$$<br>'
     +'<b>Check.</b> $P_X$ adds to $\\tfrac{1+2+3+4}{10}=1$ and $P_Y$ to $\\tfrac{4+3+2+1}{10}=1$. On every card $y\\le x$, so $E[Y]\\le E[X]$.',
  err:'In (b), giving $X$ the probability $\\tfrac14$ for each value, as if $X$ were drawn first from $\\{1,2,3,4\\}$. The cards are equally likely, not the values of $X$, and $x=4$ has four cards.',
  figSol:()=>row(
    figT({ xs:[1,2,3,4], ys:[1,2,3,4], cells:[1,2,3,4].map(x=>[1,2,3,4].map(y=> y<=x ? '\\tfrac{1}{10}' : '0')),
      mx:['\\tfrac{1}{10}','\\tfrac{2}{10}','\\tfrac{3}{10}','\\tfrac{4}{10}'], my:['\\tfrac{4}{10}','\\tfrac{3}{10}','\\tfrac{2}{10}','\\tfrac{1}{10}'], total:'1', cw:78, ch:54, hw:100 }),
    figJ({ pts:[1,2,3,4].flatMap(x=>[1,2,3,4].filter(y=>y<=x).map(y=>({x, y, p:1, lab:''}))),
      xr:[0.3,4.8], yr:[0.3,4.8], xticks:[1,2,3,4], yticks:[1,2,3,4],
      lines:meanLines(3, 2, [0.3,4.8], [0.3,4.8]), notes:[[3.06,4.62,'E[X]=3','h','start',15], [4.75,2.14,'E[Y]=2','h','end',15]] })) },

{ id:'D5-18', module:'M5', type:'marg', src:'YG P5.3.2 (on P5.2.2)',
  stem:'A pair $(X,Y)$ has the joint PMF'
     +'$$P_{X,Y}(x,y)=\\begin{cases}c\\,\\lvert x+y\\rvert, & x\\in\\{-2,0,1\\},\\ y\\in\\{-1,1\\}\\\\ 0, & \\text{otherwise}\\end{cases}$$',
  parts:['Find $c$.',
         'Find the marginal PMFs $P_X(x)$ and $P_Y(y)$.',
         'Find $E[X]$ and $E[Y]$.',
         'Find the standard deviations $\\sigma_X$ and $\\sigma_Y$.'],
  sol:'<b>Given.</b> $P_{X,Y}=c\\lvert x+y\\rvert$ on the six pairs of $\\{-2,0,1\\}\\times\\{-1,1\\}$.<br>'
     +'<b>Find.</b> $c$, $P_X$, $P_Y$, the means and the standard deviations.<br>'
     +'<b>Method.</b> Write $\\lvert x+y\\rvert$ in a table. Its total fixes $c$. Row and column sums give the marginals.<br>'
     +'<b>Solution — (a).</b> The values of $\\lvert x+y\\rvert$ are'
     +'$$\\begin{aligned}&x=-2:\\ \\lvert-3\\rvert=3,\\ \\lvert-1\\rvert=1\\\\&x=0:\\ \\lvert-1\\rvert=1,\\ \\lvert1\\rvert=1\\\\&x=1:\\ \\lvert0\\rvert=0,\\ \\lvert2\\rvert=2\\end{aligned}$$'
     +'$$c\\,(3+1+1+1+0+2)=8c=1,\\qquad c=\\frac18$$<br>'
     +'<b>Solution — (b).</b> Row sums:'
     +'$$P_X(-2)=\\frac{3+1}8=\\frac12$$$$P_X(0)=\\frac{1+1}8=\\frac14$$$$P_X(1)=\\frac{0+2}8=\\frac14$$'
     +'Column sums:'
     +'$$P_Y(-1)=\\frac{3+1+0}8=\\frac12,\\qquad P_Y(1)=\\frac{1+1+2}8=\\frac12$$<br>'
     +'<b>Solution — (c).</b>'
     +'$$E[X]=-2\\cdot\\frac12+0\\cdot\\frac14+1\\cdot\\frac14=-\\frac34,\\qquad E[Y]=-1\\cdot\\frac12+1\\cdot\\frac12=0$$<br>'
     +'<b>Solution — (d).</b> Use $\\operatorname{Var}=E[X^{2}]-\\mu^{2}$ for each:'
     +'$$\\begin{aligned}E[X^{2}]&=4\\cdot\\frac12+0+1\\cdot\\frac14=\\frac94\\\\\\operatorname{Var}[X]&=\\frac94-\\frac{9}{16}=\\frac{27}{16}\\\\\\sigma_X&=\\frac{\\sqrt{27}}4=\\frac{3\\sqrt3}4\\approx1.299\\end{aligned}$$'
     +'$$E[Y^{2}]=1,\\qquad \\operatorname{Var}[Y]=1-0^{2}=1,\\qquad \\sigma_Y=1$$<br>'
     +'<b>Check.</b> Each marginal adds to $1$. As a double sum, $E[X]=\\tfrac18\\left(-2(3+1)+0+1(0+2)\\right)=\\tfrac{-8+2}8=-\\tfrac34$.',
  err:'In (a), writing $x+y$ without the absolute value, so that the negative values cancel the positive ones. A PMF is never negative: use $\\lvert x+y\\rvert$, which totals $8$.',
  figSol:()=>row(
    figT({ xs:['-2','0','1'], ys:['-1','1'], cells:[['\\tfrac38','\\tfrac18'],['\\tfrac18','\\tfrac18'],['0','\\tfrac28']],
      mx:['\\tfrac12','\\tfrac14','\\tfrac14'], my:['\\tfrac12','\\tfrac12'], total:'1', cw:96, ch:58, hw:110 }),
    panel(PFIG.pmf({ w:520, h:360, xs:[-2,0,1], ps:[0.5,0.25,0.25], xr:[-3,2], yr:[0,0.68], xticks:[-2,-1,0,1], yticks:[0,0.5],
      labs:true, pl:['\\tfrac12','\\tfrac14','\\tfrac14'], axes:{ytickfmt:tickNames([[0,'0'],[0.5,'1/2']])},
      extra:a=>{ a.vline(-0.75, { color:C.h, dash:'5 4', width:1.6, opacity:1 });
        a.note(-0.75, 0.6, 'E[X]=-\\tfrac34', { tex:true, anchor:'start', dx:7, color:C.h, fs:15 }); } }))) },

{ id:'D5-19', module:'M5', type:'jpdf', src:'YG P5.4.1',
  stem:'A pair $(X,Y)$ has the joint PDF $f_{X,Y}(x,y)=c\\,x^{2}y$ for $0\\le x\\le1$, $0\\le y\\le1$, and $0$ elsewhere.',
  parts:['Find $c$.',
         'Find $P(X>Y)$.',
         'Find $P(Y<X^{2})$.',
         'Find $P(\\max(X,Y)\\le\\tfrac12)$.'],
  sol:'<b>Given.</b> $f_{X,Y}=c\\,x^{2}y$ on the unit square.<br>'
     +'<b>Find.</b> $c$ and three region probabilities.<br>'
     +'<b>Method.</b> Each probability is a double integral over the part of the square in the event. Take $x$ outside, and let the inner limits of $y$ follow the event for each $x$.<br>'
     +'<b>Solution — (a).</b> The volume must be $1$:'
     +'$$\\begin{aligned}\\int_{x=0}^{1}\\int_{y=0}^{1}x^{2}y\\,dy\\,dx&=\\int_0^1x^{2}\\cdot\\frac12\\,dx\\\\&=\\frac12\\cdot\\frac13\\\\&=\\frac16\\end{aligned}$$'
     +'So $c=6$.<br>'
     +'<b>Solution — (b).</b> For a fixed $x$, the event runs from $y=0$ to $y=x$:'
     +'$$\\begin{aligned}P(X>Y)&=\\int_{x=0}^{1}\\int_{y=0}^{x}6x^{2}y\\,dy\\,dx\\\\&=\\int_0^16x^{2}\\cdot\\frac{x^{2}}2\\,dx\\\\&=3\\int_0^1x^{4}\\,dx\\\\&=\\frac35\\end{aligned}$$<br>'
     +'<b>Solution — (c).</b> For a fixed $x$, the event runs from $y=0$ to $y=x^{2}$:'
     +'$$\\begin{aligned}P(Y<X^{2})&=\\int_{x=0}^{1}\\int_{y=0}^{x^{2}}6x^{2}y\\,dy\\,dx\\\\&=\\int_0^16x^{2}\\cdot\\frac{x^{4}}2\\,dx\\\\&=3\\int_0^1x^{6}\\,dx\\\\&=\\frac37\\end{aligned}$$<br>'
     +'<b>Solution — (d).</b> $\\max(X,Y)\\le\\tfrac12$ means $X\\le\\tfrac12$ and $Y\\le\\tfrac12$, a smaller square:'
     +'$$\\begin{aligned}P\\left(\\max(X,Y)\\le\\tfrac12\\right)&=\\int_{x=0}^{1/2}\\int_{y=0}^{1/2}6x^{2}y\\,dy\\,dx\\\\&=\\int_0^{1/2}6x^{2}\\cdot\\frac18\\,dx\\\\&=\\frac34\\left[\\frac{x^{3}}3\\right]_0^{1/2}=\\frac34\\cdot\\frac{1}{24}=\\frac{1}{32}\\end{aligned}$$<br>'
     +'<b>Check.</b> (b) in the other order: $\\int_{y=0}^{1}\\int_{x=y}^{1}6x^{2}y\\,dx\\,dy=\\int_0^12y(1-y^{3})\\,dy=1-\\tfrac25=\\tfrac35$. (c) in the other order: $\\int_{y=0}^{1}\\int_{x=\\sqrt y}^{1}6x^{2}y\\,dx\\,dy=\\int_0^12y(1-y^{3/2})\\,dy=1-\\tfrac47=\\tfrac37$.',
  err:'In (b), using the area share $\\tfrac12$ of the triangle below $y=x$. That shortcut needs a constant density, and $6x^{2}y$ is not constant.',
  figSol:()=>{ const B = { w:420, h:400, xr:[-0.15,1.3], yr:[-0.15,1.25], xticks:[1], yticks:[1] }, SQ = {x:[0,1], lo:0, hi:1};
    return row(
      figR(Object.assign({ parts:[SQ, {x:[0,1], lo:0, hi:x=>x, key:'out'}], lines:[{pts:[[0,0],[1.08,1.08]], dash:'6 5'}],
        notes:[[0.68,0.22,'(b)\\ \\tfrac35','out','middle',16], [1.13,1.04,'y=x','muted','start',14]] }, B)),
      figR(Object.assign({ parts:[SQ, {x:[0,1], lo:0, hi:x=>x*x, key:'out'}],
        notes:[[0.74,0.18,'(c)\\ \\tfrac37','out','middle',16], [0.62,0.6,'y=x^{2}','muted','end',14]] }, B)),
      figR(Object.assign({ xticks:[0.5,1], yticks:[0.5,1], parts:[SQ, {x:[0,0.5], lo:0, hi:0.5, key:'out'}],
        notes:[[0.62,0.7,'(d)\\ \\tfrac{1}{32}','out','start',16]] }, B))); } },

{ id:'D5-20', module:'M5', type:'jpdf', src:'YG Quiz 5.4',
  stem:'A sensor reports a point $(X,Y)$, in dm, on a strip $0\\le x\\le3$, $0\\le y\\le1$. Its joint PDF is $f_{X,Y}(x,y)=c\\,xy$ on the strip, and $0$ elsewhere.',
  parts:['Find $c$.',
         'Find $P(X^{2}+Y^{2}\\le1)$, the probability of the quarter disc of radius $1$ dm at the corner.',
         'Find $P(X\\le3Y)$.'],
  sol:'<b>Given.</b> $f_{X,Y}=c\\,xy$ on $[0,3]\\times[0,1]$.<br>'
     +'<b>Find.</b> $c$, the probability of the quarter disc and $P(X\\le3Y)$.<br>'
     +'<b>Method.</b> The quarter disc is easiest in polar coordinates $x=r\\cos\\theta$, $y=r\\sin\\theta$, with $dx\\,dy=r\\,dr\\,d\\theta$. Here $r$ is the distance from the corner, a plain variable. The event $X\\le3Y$ is the part of the strip above the line $y=x/3$.<br>'
     +'<b>Solution — (a).</b> The volume must be $1$:'
     +'$$\\begin{aligned}\\int_{x=0}^{3}\\int_{y=0}^{1}xy\\,dy\\,dx&=\\int_0^3\\frac x2\\,dx\\\\&=\\frac94\\end{aligned}$$'
     +'So $c=\\tfrac49$.<br>'
     +'<b>Solution — (b).</b> The quarter disc has $0\\le r\\le1$ and $0\\le\\theta\\le\\tfrac\\pi2$. It lies inside the strip, since there $x\\le1\\le3$ and $y\\le1$. In polar form $xy=r^{2}\\cos\\theta\\sin\\theta$:'
     +'$$\\begin{aligned}P(X^{2}+Y^{2}\\le1)&=\\int_{\\theta=0}^{\\pi/2}\\int_{r=0}^{1}\\frac49r^{2}\\cos\\theta\\sin\\theta\\;r\\,dr\\,d\\theta\\\\&=\\frac49\\int_0^1r^{3}\\,dr\\int_0^{\\pi/2}\\sin\\theta\\cos\\theta\\,d\\theta\\\\&=\\frac49\\cdot\\frac14\\cdot\\left[\\frac{\\sin^{2}\\theta}2\\right]_0^{\\pi/2}=\\frac49\\cdot\\frac14\\cdot\\frac12=\\frac{1}{18}\\end{aligned}$$<br>'
     +'<b>Solution — (c).</b> For a fixed $x$ in $[0,3]$, the event runs from $y=x/3$ to $y=1$:'
     +'$$\\begin{aligned}P(X\\le3Y)&=\\int_{x=0}^{3}\\int_{y=x/3}^{1}\\frac49xy\\,dy\\,dx\\\\&=\\frac29\\int_0^3x\\left(1-\\frac{x^{2}}9\\right)dx\\\\&=\\frac29\\left[\\frac{x^{2}}2-\\frac{x^{4}}{36}\\right]_0^3\\\\&=\\frac29\\left(\\frac92-\\frac94\\right)\\\\&=\\frac12\\end{aligned}$$<br>'
     +'<b>Check.</b> (b) in Cartesian form: $\\int_{x=0}^{1}\\int_{y=0}^{\\sqrt{1-x^{2}}}\\tfrac49xy\\,dy\\,dx=\\tfrac29\\int_0^1x(1-x^{2})\\,dx=\\tfrac29\\cdot\\tfrac14=\\tfrac{1}{18}$. (c) in the other order: $\\int_{y=0}^{1}\\int_{x=0}^{3y}\\tfrac49xy\\,dx\\,dy=\\int_0^12y^{3}\\,dy=\\tfrac12$.',
  err:'In (b), using the area share $\\tfrac{\\pi/4}{3}\\approx0.2618$ of the quarter disc. The density $\\tfrac49xy$ is small near the corner, so the probability is much smaller.',
  figSol:()=>row(
    figR({ equal:true, h:300, xr:[-0.3,3.4], yr:[-0.3,1.4], xticks:[1,2,3], yticks:[1], xlabel:'x\\ (\\text{dm})', ylabel:'y\\ (\\text{dm})',
      parts:[{x:[0,3], lo:0, hi:1}, {x:[0,1], lo:0, hi:x=>Math.sqrt(Math.max(0, 1-x*x)), key:'out'}],
      arrows:[{from:[0,0], to:[0.62,0.62]}], notes:[[0.3,0.42,'r',null,'end',16], [1.6,0.5,'(b)\\ \\tfrac{1}{18}','out','start',16]] }),
    figR({ equal:true, h:300, xr:[-0.3,3.4], yr:[-0.3,1.4], xticks:[1,2,3], yticks:[1], xlabel:'x\\ (\\text{dm})', ylabel:'y\\ (\\text{dm})',
      parts:[{x:[0,3], lo:0, hi:1}, {x:[0,3], lo:x=>x/3, hi:1, key:'out'}],
      lines:[{pts:[[0,0],[3.3,1.1]], dash:'6 5'}], arrows:[{from:[1.2,0.4], to:[1.2,1]}],
      notes:[[0.75,0.72,'(c)\\ \\tfrac12','out','middle',16], [2.45,0.5,'y=x/3','muted','start',14]] })) },
{ id:'D5-21', module:'M5', type:'jpdf', src:'YG P5.4.3',
  stem:'A pair $(X,Y)$ has the joint PDF $f_{X,Y}(x,y)=c\\,xy$ on the triangle $0\\le y\\le x\\le2$, and $0$ elsewhere.',
  parts:['Find $c$.',
         'Find the joint CDF $F_{X,Y}(x,y)$ for every point of the plane, by cases.',
         'Read $F_{X,Y}(\\tfrac32,1)$ and $F_{X,Y}(3,\\tfrac32)$ from your answer.',
         'Find $P(\\tfrac12<X\\le1,\\ 0<Y\\le\\tfrac12)$.'],
  sol:'<b>Given.</b> $f_{X,Y}=c\\,xy$ on the triangle below the line $y=x$, for $0\\le x\\le2$.<br>'
     +'<b>Find.</b> $c$, $F_{X,Y}$ by cases, two of its values and one rectangle.<br>'
     +'<b>Method.</b> $F_{X,Y}(x,y)$ is the integral of the PDF over the part of the triangle below and left of $(x,y)$. Its shape changes with the position of $(x,y)$, which gives the cases.<br>'
     +'<b>Solution — (a).</b> For a fixed $x$, $y$ runs from $0$ to $x$:'
     +'$$\\begin{aligned}\\int_{x=0}^{2}\\int_{y=0}^{x}xy\\,dy\\,dx&=\\int_0^2\\frac{x^{3}}2\\,dx\\\\&=\\left[\\frac{x^{4}}8\\right]_0^2=2\\end{aligned}$$'
     +'So $2c=1$ and $c=\\tfrac12$.<br>'
     +'<b>Solution — (b).</b> Take first $0\\le y\\le x\\le2$. The part of the triangle in the quadrant has $0\\le v\\le y$ and $v\\le u\\le x$:'
     +'$$\\begin{aligned}F_{X,Y}(x,y)&=\\int_{v=0}^{y}\\int_{u=v}^{x}\\frac{uv}2\\,du\\,dv\\\\&=\\int_0^y\\frac v4\\left(x^{2}-v^{2}\\right)dv\\\\&=\\left[\\frac{x^{2}v^{2}}8-\\frac{v^{4}}{16}\\right]_0^y\\\\&=\\frac{x^{2}y^{2}}8-\\frac{y^{4}}{16}\\end{aligned}$$'
     +'If $0\\le x\\le2$ and $y>x$, the quadrant holds the whole part of the triangle left of $x$. So $F(x,y)=F(x,x)=\\tfrac{x^{4}}8-\\tfrac{x^{4}}{16}=\\tfrac{x^{4}}{16}$. If $x>2$ and $0\\le y\\le2$, it holds the part below $y$, so $F(x,y)=F(2,y)=\\tfrac{y^{2}}2-\\tfrac{y^{4}}{16}$.'
     +'$$F_{X,Y}(x,y)=\\begin{cases}0, & x<0\\ \\text{or}\\ y<0\\\\ \\dfrac{x^{2}y^{2}}8-\\dfrac{y^{4}}{16}, & 0\\le y\\le x\\le2\\\\ \\dfrac{x^{4}}{16}, & 0\\le x\\le2,\\ y>x\\\\ \\dfrac{y^{2}}2-\\dfrac{y^{4}}{16}, & x>2,\\ 0\\le y\\le2\\\\ 1, & x>2,\\ y>2\\end{cases}$$<br>'
     +'<b>Solution — (c).</b> The point $(\\tfrac32,1)$ has $0\\le y\\le x\\le2$:'
     +'$$\\begin{aligned}F_{X,Y}\\left(\\tfrac32,1\\right)&=\\frac{9/4}{8}-\\frac{1}{16}\\\\&=\\frac{9}{32}-\\frac{2}{32}\\\\&=\\frac{7}{32}\\end{aligned}$$'
     +'The point $(3,\\tfrac32)$ has $x>2$ and $0\\le y\\le2$:'
     +'$$\\begin{aligned}F_{X,Y}\\left(3,\\tfrac32\\right)&=\\frac{9/4}{2}-\\frac{81/16}{16}\\\\&=\\frac{288}{256}-\\frac{81}{256}\\\\&=\\frac{207}{256}\\end{aligned}$$<br>'
     +'<b>Solution — (d).</b> Use the corner rule. Here $F(1,\\tfrac12)=\\tfrac{1/4}{8}-\\tfrac{1/16}{16}=\\tfrac{7}{256}$ and $F(\\tfrac12,\\tfrac12)=\\tfrac{(1/2)^{4}}{16}=\\tfrac{1}{256}$. Both corners with $y=0$ give $0$:'
     +'$$\\begin{aligned}P&=F\\left(1,\\tfrac12\\right)-F\\left(1,0\\right)-F\\left(\\tfrac12,\\tfrac12\\right)+F\\left(\\tfrac12,0\\right)\\\\&=\\frac{7}{256}-0-\\frac{1}{256}+0\\\\&=\\frac{6}{256}=\\frac{3}{128}\\end{aligned}$$<br>'
     +'<b>Check.</b> The cases join: at $y=x$, $\\tfrac{x^{4}}8-\\tfrac{x^{4}}{16}=\\tfrac{x^{4}}{16}$, and at $x=2$, $\\tfrac{4y^{2}}8=\\tfrac{y^{2}}2$. In (d) the rectangle lies inside the triangle, since $y\\le\\tfrac12\\le x$. So $\\int_{x=1/2}^{1}\\int_{y=0}^{1/2}\\tfrac{xy}2\\,dy\\,dx=\\tfrac12\\left(\\tfrac12-\\tfrac18\\right)\\tfrac18=\\tfrac{3}{128}$.',
  err:'In (b), using $\\tfrac{x^{2}y^{2}}8-\\tfrac{y^{4}}{16}$ for every point with $0\\le x,y\\le2$. Above the line $y=x$ this formula is wrong: at $(1,2)$ it gives $-\\tfrac12$. There $F=\\tfrac{x^{4}}{16}$.',
  figSol:()=>{ const T = {x:[0,2], lo:0, hi:x=>x}, tk = tickNames([[0.5,'1/2'],[1,'1'],[1.5,'3/2'],[2,'2']]),
      B = { xr:[-0.3,2.6], yr:[-0.3,2.5], xticks:[0.5,1,1.5,2], yticks:[0.5,1,1.5,2], xfmt:tk, yfmt:tk };
    return row(
      figR(Object.assign({ parts:[T, {x:[0,1.5], lo:0, hi:x=>Math.min(x, 1), brk:[1], key:'h'}],
        lines:[{pts:[[1.5,0],[1.5,1]], key:'h', dash:'5 4'}, {pts:[[0,1],[1.5,1]], key:'h', dash:'5 4'}],
        dots:[{x:1.5, y:1, key:'h'}], notes:[[1.58,1.12,'F(\\tfrac32,1)=\\tfrac{7}{32}','h','start',15], [1.3,1.7,'y=x','muted','end',14]] }, B)),
      figR(Object.assign({ parts:[T, {x:[0.5,1], lo:0, hi:0.5, key:'out'}],
        notes:[[1.1,0.25,'(d)\\ \\tfrac{3}{128}','out','start',15], [1.3,1.7,'y=x','muted','end',14]] }, B))); } },

{ id:'D5-22', module:'M5', type:'mpdf', src:'YG P5.5.1',
  stem:'A pair $(X,Y)$ has a constant joint PDF $f_{X,Y}(x,y)=c$ on the region $-1\\le x\\le y\\le2$, and $0$ elsewhere.',
  parts:['Sketch the region and find $c$.',
         'Find $P(X>0)$.',
         'Find the marginal PDF $f_X(x)$.',
         'Find $E[X]$.'],
  sol:'<b>Given.</b> $f_{X,Y}=c$ on the triangle with corners $(-1,-1)$, $(-1,2)$ and $(2,2)$.<br>'
     +'<b>Find.</b> $c$, $P(X>0)$, $f_X$ and $E[X]$.<br>'
     +'<b>Method.</b> The region is a triangle above the line $y=x$ and below $y=2$. For a fixed $x$ in $[-1,2]$, $y$ runs from $x$ to $2$.<br>'
     +'<b>Solution — (a).</b> The volume must be $1$:'
     +'$$\\begin{aligned}\\int_{x=-1}^{2}\\int_{y=x}^{2}c\\,dy\\,dx&=c\\int_{-1}^{2}(2-x)\\,dx\\\\&=c\\left[2x-\\frac{x^{2}}2\\right]_{-1}^{2}\\\\&=c\\left(2-\\left(-2-\\frac12\\right)\\right)=\\frac92c=1\\end{aligned}$$'
     +'So $c=\\tfrac29$.<br>'
     +'<b>Solution — (b).</b> The event takes the part with $0<x\\le2$:'
     +'$$\\begin{aligned}P(X>0)&=\\int_{x=0}^{2}\\int_{y=x}^{2}\\frac29\\,dy\\,dx\\\\&=\\frac29\\left[2x-\\frac{x^{2}}2\\right]_0^2\\\\&=\\frac29\\cdot2\\\\&=\\frac49\\end{aligned}$$<br>'
     +'<b>Solution — (c).</b> For $-1\\le x\\le2$, integrate over the slice from $y=x$ to $y=2$:'
     +'$$f_X(x)=\\int_{x}^{2}\\frac29\\,dy=\\frac{2(2-x)}9$$'
     +'and $f_X(x)=0$ otherwise.<br>'
     +'<b>Solution — (d).</b>'
     +'$$\\begin{aligned}E[X]&=\\int_{-1}^{2}x\\cdot\\frac{2(2-x)}9\\,dx\\\\&=\\frac29\\left[x^{2}-\\frac{x^{3}}3\\right]_{-1}^{2}\\\\&=\\frac29\\left(\\left(4-\\frac83\\right)-\\left(1+\\frac13\\right)\\right)=\\frac29\\left(\\frac43-\\frac43\\right)=0\\end{aligned}$$<br>'
     +'<b>Check.</b> The marginal has area $\\tfrac29\\cdot\\tfrac92=1$. The density is constant, so (b) is $c$ times an area: the triangle $0\\le x\\le y\\le2$ has area $2$, and $\\tfrac29\\cdot2=\\tfrac49$.',
  err:'In (c), integrating $y$ from $-1$ to $2$ for every $x$, which gives the constant $\\tfrac23$. For a fixed $x$ the support starts at $y=x$.',
  figSol:()=>row(
    figR({ equal:true, xr:[-1.6,2.6], yr:[-1.6,2.6], xticks:[-1,1,2], yticks:[-1,1,2],
      parts:[{x:[-1,2], lo:x=>x, hi:2}, {x:[0,2], lo:x=>x, hi:2, key:'out'}],
      lines:[{pts:[[0.7,0.7],[0.7,2]], key:'h', width:4}],
      notes:[[1.3,1.6,'\\tfrac49','out','middle',17], [-0.6,1.5,'c=\\tfrac29',null,'middle',16], [0.78,0.4,'x','h','start',15]] }),
    figPdf({ f:x=> x<-1||x>2 ? 0 : 2*(2-x)/9, brk:[-1,2], xr:[-1.6,2.6], yr:[0,0.85], xticks:[-1,0,1,2], yticks:[0,2/9,6/9],
      axes:{ytickfmt:tickNames([[0,'0'],[2/9,'2/9'],[4/9,'4/9'],[6/9,'2/3']])}, shade:[{a:0, b:2, key:'out'}],
      legend:[['out','(b) area $\\tfrac49$'],['in','$E[X]=0$']], at:'tr' })) },

{ id:'D5-23', module:'M5', type:'mpdf', src:'YG P5.5.5, P5.7.13',
  stem:'A pair $(X,Y)$ has the joint PDF $f_{X,Y}(x,y)=c\\,x^{2}$ on the region $-2\\le x\\le2$, $0\\le y\\le x^{2}$, under the parabola $y=x^{2}$, and $0$ elsewhere.',
  parts:['Find $c$.',
         'Find the marginal PDF $f_X(x)$.',
         'Find the marginal PDF $f_Y(y)$.',
         'Find $E[X]$, $E[Y]$ and $\\operatorname{Cov}[X,Y]$. Are $X$ and $Y$ independent?'],
  sol:'<b>Given.</b> $f_{X,Y}=c\\,x^{2}$ under the parabola, for $-2\\le x\\le2$.<br>'
     +'<b>Find.</b> $c$, $f_X$, $f_Y$, $E[X]$, $E[Y]$, $\\operatorname{Cov}[X,Y]$, and whether $X,Y$ are independent.<br>'
     +'<b>Method.</b> A vertical slice at $x$ runs from $y=0$ to $y=x^{2}$. A horizontal slice at $y$ in $[0,4]$ keeps $x^{2}\\ge y$, which is two pieces: $-2\\le x\\le-\\sqrt y$ and $\\sqrt y\\le x\\le2$. Both pieces are integrated.<br>'
     +'<b>Solution — (a).</b> The volume must be $1$:'
     +'$$\\begin{aligned}\\int_{x=-2}^{2}\\int_{y=0}^{x^{2}}c\\,x^{2}\\,dy\\,dx&=c\\int_{-2}^{2}x^{4}\\,dx\\\\&=c\\left[\\frac{x^{5}}5\\right]_{-2}^{2}\\\\&=\\frac{64}{5}c\\\\&=1\\end{aligned}$$'
     +'So $c=\\tfrac{5}{64}$.<br>'
     +'<b>Solution — (b).</b> For $-2\\le x\\le2$:'
     +'$$f_X(x)=\\int_0^{x^{2}}\\frac{5}{64}x^{2}\\,dy=\\frac{5x^{4}}{64}$$'
     +'and $f_X(x)=0$ otherwise.<br>'
     +'<b>Solution — (c).</b> For $0\\le y\\le4$, add the two pieces of the slice:'
     +'$$\\begin{aligned}f_Y(y)&=\\int_{-2}^{-\\sqrt y}\\frac{5x^{2}}{64}\\,dx+\\int_{\\sqrt y}^{2}\\frac{5x^{2}}{64}\\,dx\\\\&=\\frac{5}{64}\\left[\\frac{x^{3}}3\\right]_{-2}^{-\\sqrt y}+\\frac{5}{64}\\left[\\frac{x^{3}}3\\right]_{\\sqrt y}^{2}\\\\&=\\frac{5}{64}\\cdot\\frac{8-y^{3/2}}3\\cdot2=\\frac{5\\left(8-y^{3/2}\\right)}{96}\\end{aligned}$$'
     +'and $f_Y(y)=0$ otherwise.<br>'
     +'<b>Solution — (d).</b> $f_X$ is even, so $E[X]=\\int_{-2}^{2}x\\cdot\\tfrac{5x^{4}}{64}\\,dx=0$. For $E[Y]$, integrate $y$ first:'
     +'$$\\begin{aligned}E[Y]&=\\int_{x=-2}^{2}\\int_{y=0}^{x^{2}}y\\,\\frac{5x^{2}}{64}\\,dy\\,dx\\\\&=\\frac{5}{64}\\int_{-2}^{2}x^{2}\\cdot\\frac{x^{4}}2\\,dx\\\\&=\\frac{5}{128}\\left[\\frac{x^{7}}7\\right]_{-2}^{2}=\\frac{5}{128}\\cdot\\frac{256}{7}=\\frac{10}{7}\\end{aligned}$$'
     +'In the same way $E[XY]=\\tfrac{5}{64}\\int_{-2}^{2}x^{3}\\cdot\\tfrac{x^{4}}2\\,dx=0$, because $x^{7}$ is odd. So'
     +'$$\\begin{aligned}\\operatorname{Cov}[X,Y]&=E[XY]-E[X]E[Y]\\\\&=0-0\\cdot\\frac{10}{7}\\\\&=0\\end{aligned}$$'
     +'$X$ and $Y$ are uncorrelated. They are not independent: at $(1,2)$ the point lies above the parabola, so $f_{X,Y}=0$, while $f_X(1)>0$ and $f_Y(2)>0$.<br>'
     +'<b>Check.</b> $\\int_0^4f_Y\\,dy=\\tfrac{5}{96}\\left[8y-\\tfrac25y^{5/2}\\right]_0^4=\\tfrac{5}{96}\\left(32-\\tfrac{64}{5}\\right)=1$. From the marginal, $E[Y]=\\tfrac{5}{96}\\left[4y^{2}-\\tfrac27y^{7/2}\\right]_0^4=\\tfrac{5}{96}\\left(64-\\tfrac{256}{7}\\right)=\\tfrac{10}{7}$.',
  err:'In (c), integrating only the piece $\\sqrt y\\le x\\le2$. That gives half of $f_Y$, which has area $\\tfrac12$. The slice has a second piece for negative $x$.',
  figSol:()=>row(
    figR({ w:440, h:400, xr:[-2.6,2.7], yr:[-0.4,4.6], xticks:[-2,-1,1,2], yticks:[1,2,3,4],
      parts:[{x:[-2,2], lo:0, hi:x=>x*x}],
      lines:[{pts:[[-2,1],[-1,1]], key:'mid', width:4}, {pts:[[1,1],[2,1]], key:'mid', width:4}, {pts:[[1.5,0],[1.5,2.25]], key:'in', width:3}],
      notes:[[-2.1,0.92,'y','mid','end',15], [1.58,2.5,'x','in','start',15], [1.0,3.2,'y=x^{2}','muted','end',14]] }),
    figPdf({ w:420, h:400, f:x=> Math.abs(x)>2 ? 0 : 5*Math.pow(x,4)/64, brk:[-2,2], xr:[-2.6,2.6], yr:[0,1.45], xticks:[-2,0,2], yticks:[0,0.5,1,1.25],
      extra:a=> a.note(0, 0.3, 'f_X(x)=\\tfrac{5x^{4}}{64}', { tex:true, anchor:'middle', color:C.in, fs:15 }) }),
    figPdf({ w:420, h:400, f:y=> y<0||y>4 ? 0 : 5*(8-Math.pow(y,1.5))/96, brk:[0,4], xr:[-0.5,4.6], yr:[0,0.55], xticks:[0,2,4], yticks:[0,0.2,0.4],
      key:'mid', xlabel:'y', ylabel:'f_Y(y)',
      extra:a=>{ a.vline(10/7, { color:C.h, dash:'5 4', width:1.6, opacity:1 }); a.note(10/7, 0.5, 'E[Y]=\\tfrac{10}{7}', { tex:true, anchor:'start', dx:7, color:C.h, fs:15 }); } })) },

{ id:'D5-24', module:'M5', type:'indep', src:'YG P5.6.1, P5.7.1',
  stem:'A shop sends parcels of weight $W\\in\\{1,2,4\\}$ kg over a distance $D\\in\\{50,200\\}$ km. The joint PMF is'
     +'$$\\begin{array}{c|cc} P_{W,D}(w,d) & d=50 & d=200\\\\ \\hline w=1 & 0.35 & 0.15\\\\ w=2 & 0.15 & 0.15\\\\ w=4 & 0.10 & 0.10\\end{array}$$'
     +'The cost of sending a parcel is $C=3+WD/50$ euros.',
  parts:['Find the marginal PMFs $P_W(w)$ and $P_D(d)$.',
         'Find $E[W]$ and $E[D]$.',
         'Are $W$ and $D$ independent?',
         'Find the expected cost $E[C]$.'],
  sol:'<b>Given.</b> The six values of $P_{W,D}$ and the cost $C=3+WD/50$.<br>'
     +'<b>Find.</b> $P_W$, $P_D$, $E[W]$, $E[D]$, independence and $E[C]$.<br>'
     +'<b>Method.</b> Marginals are row and column sums. Independence needs $P_{W,D}=P_WP_D$ in every cell. The cost is a function of the pair, so $E[C]$ is a sum over the table.<br>'
     +'<b>Solution — (a).</b> Row and column sums:'
     +'$$P_W(1)=0.50$$$$P_W(2)=0.30$$$$P_W(4)=0.20$$$$P_D(50)=0.60$$$$P_D(200)=0.40$$<br>'
     +'<b>Solution — (b).</b>'
     +'$$\\begin{aligned}E[W]&=1(0.50)+2(0.30)+4(0.20)\\\\&=1.9\\ \\text{kg}\\end{aligned}$$$$\\begin{aligned}E[D]&=50(0.60)+200(0.40)\\\\&=110\\ \\text{km}\\end{aligned}$$<br>'
     +'<b>Solution — (c).</b> Test the cell $(1,50)$:'
     +'$$\\begin{aligned}P_W(1)P_D(50)&=0.50\\cdot0.60\\\\&=0.30\\ne0.35\\\\&=P_{W,D}(1,50)\\end{aligned}$$'
     +'One cell where the product rule fails is enough. $W$ and $D$ are dependent.<br>'
     +'<b>Solution — (d).</b> By linearity, $E[C]=3+E[WD]/50$. The sum over the six cells is'
     +'$$\\begin{aligned}E[WD]&=50(0.35)+200(0.15)+100(0.15)+400(0.15)+200(0.10)+800(0.10)\\\\&=17.5+30+15+60+20+80=222.5\\end{aligned}$$'
     +'$$\\begin{aligned}E[C]&=3+\\frac{222.5}{50}\\\\&=3+4.45\\\\&=7.45\\ \\text{euros}\\end{aligned}$$<br>'
     +'<b>Check.</b> The six costs are $4,7,5,11,7,19$ euros. Weighted by the table: $4(0.35)+7(0.15)+5(0.15)+11(0.15)+7(0.10)+19(0.10)=1.4+1.05+0.75+1.65+0.7+1.9=7.45$.',
  err:'In (d), putting the means into the cost: $3+\\tfrac{1.9\\cdot110}{50}=7.18$ euros. In general $E[g(W,D)]\\ne g(E[W],E[D])$, and here $E[WD]=222.5$, not $1.9\\cdot110=209$.',
  figSol:()=>row(
    figT({ xs:[1,2,4], ys:[50,200], xn:'w', yn:'d', corner:'P_{W,D}', cells:[['0.35','0.15'],['0.15','0.15'],['0.10','0.10']],
      mx:['0.50','0.30','0.20'], my:['0.60','0.40'], mxn:'P_W', myn:'P_D', total:'1', key:(i,j)=> i===0 && j===0 ? 'err' : null, cw:100, ch:58, hw:110 }),
    figJ({ pts:[[1,50,0.35,4],[1,200,0.15,7],[2,50,0.15,5],[2,200,0.15,11],[4,50,0.10,7],[4,200,0.10,19]].map(([x,y,p,c])=>({x, y:y/50, p, lab:`C=${c}`})),
      xr:[0.2,4.9], yr:[0,5.2], xticks:[1,2,4], yticks:[1,4], xlabel:'w\\ (\\text{kg})', ylabel:'d/50', lfs:15,
      notes:[[2.6,2.5,'E[C]=7.45\\ \\text{euros}','in','middle',16]] })) },

{ id:'D5-25', module:'M5', type:'indep', src:'YG P5.6.7',
  stem:'The moisture $X$ of a grain sample, as a fraction, and the time $Y$ it waits for testing, in hours, have the joint PDF'
     +'$$f_{X,Y}(x,y)=\\begin{cases}k+\\dfrac{x^{2}}2, & 0\\le x\\le1,\\ 0\\le y\\le2\\\\ 0, & \\text{otherwise}\\end{cases}$$',
  parts:['Find $k$.',
         'Find the marginal PDFs $f_X(x)$ and $f_Y(y)$.',
         'Are $X$ and $Y$ independent?',
         'Find $P(X\\le\\tfrac12,\\ Y\\le1)$.'],
  sol:'<b>Given.</b> $f_{X,Y}=k+x^{2}/2$ on the rectangle $[0,1]\\times[0,2]$.<br>'
     +'<b>Find.</b> $k$, $f_X$, $f_Y$, independence and one rectangle probability.<br>'
     +'<b>Method.</b> The volume fixes $k$. The marginals integrate out the other variable. Then test $f_{X,Y}=f_Xf_Y$ at every point.<br>'
     +'<b>Solution — (a).</b> The inner integral over $y$ multiplies by the length $2$:'
     +'$$\\begin{aligned}\\int_{x=0}^{1}\\int_{y=0}^{2}\\left(k+\\frac{x^{2}}2\\right)dy\\,dx&=\\int_0^1(2k+x^{2})\\,dx\\\\&=2k+\\frac13\\\\&=1\\end{aligned}$$'
     +'So $k=\\tfrac13$, and $f_{X,Y}\\ge0$ on the rectangle.<br>'
     +'<b>Solution — (b).</b> For $0\\le x\\le1$ and for $0\\le y\\le2$:'
     +'$$f_X(x)=\\int_0^2\\left(\\frac13+\\frac{x^{2}}2\\right)dy=\\frac23+x^{2}$$'
     +'$$\\begin{aligned}f_Y(y)&=\\int_0^1\\left(\\frac13+\\frac{x^{2}}2\\right)dx\\\\&=\\frac13+\\frac16\\\\&=\\frac12\\end{aligned}$$'
     +'Both are $0$ outside these ranges.<br>'
     +'<b>Solution — (c).</b> On the rectangle,'
     +'$$\\begin{aligned}f_X(x)f_Y(y)&=\\left(\\frac23+x^{2}\\right)\\cdot\\frac12\\\\&=\\frac13+\\frac{x^{2}}2\\\\&=f_{X,Y}(x,y)\\end{aligned}$$'
     +'Off the rectangle both sides are $0$. The product rule holds for all $x$ and $y$, so $X$ and $Y$ are independent.<br>'
     +'<b>Solution — (d).</b> The event is the rectangle $[0,\\tfrac12]\\times[0,1]$:'
     +'$$\\begin{aligned}P\\left(X\\le\\tfrac12,Y\\le1\\right)&=\\int_{x=0}^{1/2}\\int_{y=0}^{1}\\left(\\frac13+\\frac{x^{2}}2\\right)dy\\,dx\\\\&=\\int_0^{1/2}\\left(\\frac13+\\frac{x^{2}}2\\right)dx\\\\&=\\left[\\frac x3+\\frac{x^{3}}6\\right]_0^{1/2}\\\\&=\\frac16+\\frac{1}{48}\\\\&=\\frac{9}{48}\\\\&=\\frac{3}{16}\\end{aligned}$$<br>'
     +'<b>Check.</b> With independence, the answer of (d) is $F_X(\\tfrac12)F_Y(1)$. Here $F_X(\\tfrac12)=\\left[\\tfrac{2x}3+\\tfrac{x^{3}}3\\right]_0^{1/2}=\\tfrac13+\\tfrac{1}{24}=\\tfrac38$ and $F_Y(1)=\\tfrac12$, so $\\tfrac38\\cdot\\tfrac12=\\tfrac{3}{16}$.',
  err:'In (c), deciding from the sum $k+x^{2}/2$ that the PDF does not factor. The test is $f_{X,Y}=f_Xf_Y$, and here $f_Y$ is a constant, so the product rule holds.',
  figSol:()=>row(
    figPdf({ f:x=> x<0||x>1 ? 0 : 2/3+x*x, brk:[0,1], xr:[-0.25,1.3], yr:[0,2.5], xticks:[0,0.5,1], yticks:[0,2/3,1],
      axes:{ytickfmt:tickNames([[0,'0'],[2/3,'2/3'],[1,'1']])}, shade:[{a:0, b:0.5, key:'out'}],
      legend:[['in','$f_X(x)=\\tfrac23+x^{2}$'],['out','$F_X(\\tfrac12)=\\tfrac38$']], at:'tl' }),
    figPdf({ f:y=> y<0||y>2 ? 0 : 0.5, brk:[0,2], xr:[-0.4,2.6], yr:[0,2], xticks:[0,1,2], yticks:[0,0.5,1], key:'mid', xlabel:'y\\ (\\text{h})', ylabel:'f_Y(y)',
      shade:[{a:0, b:1, key:'out'}], legend:[['mid','$f_Y(y)=\\tfrac12$'],['out','$F_Y(1)=\\tfrac12$']], at:'tl' })) },

{ id:'D5-26', module:'M5', type:'indep', src:'YG P5.6.8',
  stem:'Two tasks run on two machines at the same time and do not affect each other. The finishing times $X$ and $Y$, in hours, are independent, and each has the PDF $f(t)=\\tfrac{3t^{2}}8$ for $0\\le t\\le2$, and $0$ otherwise.',
  parts:['Find the CDF $F(t)$ of one finishing time.',
         'Write the joint PDF $f_{X,Y}(x,y)$, and find the probability that both tasks finish within $1$ hour.',
         'Find $P(\\max(X,Y)\\le1)$, the probability that the later task finishes within $1$ hour.',
         'Find the probability that both tasks take more than $1$ hour.'],
  sol:'<b>Given.</b> $X$ and $Y$ independent, each with PDF $\\tfrac{3t^{2}}8$ on $[0,2]$.<br>'
     +'<b>Find.</b> $F(t)$, $P(X\\le1,Y\\le1)$, $P(\\max(X,Y)\\le1)$ and $P(X>1,Y>1)$.<br>'
     +'<b>Method.</b> Independence gives the joint PDF as the product of the two PDFs. Each event is a square inside $[0,2]^{2}$.<br>'
     +'<b>Solution — (a).</b> For $0\\le t\\le2$:'
     +'$$\\begin{aligned}F(t)&=\\int_0^t\\frac{3u^{2}}8\\,du\\\\&=\\left[\\frac{u^{3}}8\\right]_0^t\\\\&=\\frac{t^{3}}8\\end{aligned}$$'
     +'with $F(t)=0$ for $t<0$ and $F(t)=1$ for $t>2$.<br>'
     +'<b>Solution — (b).</b> By independence, $f_{X,Y}(x,y)=\\tfrac{3x^{2}}8\\cdot\\tfrac{3y^{2}}8=\\tfrac{9x^{2}y^{2}}{64}$ on $[0,2]^{2}$, and $0$ elsewhere.'
     +'$$\\begin{aligned}P(X\\le1,Y\\le1)&=\\int_{x=0}^{1}\\int_{y=0}^{1}\\frac{9x^{2}y^{2}}{64}\\,dy\\,dx\\\\&=\\frac{9}{64}\\cdot\\frac13\\cdot\\frac13\\\\&=\\frac{1}{64}\\end{aligned}$$<br>'
     +'<b>Solution — (c).</b> The later task finishes within $1$ hour exactly when both do. So $\\{\\max(X,Y)\\le1\\}=\\{X\\le1,Y\\le1\\}$, and'
     +'$$P(\\max(X,Y)\\le1)=\\frac{1}{64}$$<br>'
     +'<b>Solution — (d).</b> The event is the square $(1,2]^{2}$, with $\\int_1^2y^{2}\\,dy=\\tfrac{8-1}3=\\tfrac73$:'
     +'$$\\begin{aligned}P(X>1,Y>1)&=\\int_{x=1}^{2}\\int_{y=1}^{2}\\frac{9x^{2}y^{2}}{64}\\,dy\\,dx\\\\&=\\frac{9}{64}\\cdot\\frac73\\cdot\\frac73\\\\&=\\frac{49}{64}\\end{aligned}$$<br>'
     +'<b>Check.</b> With the CDF, (b) is $F(1)^{2}=\\left(\\tfrac18\\right)^{2}=\\tfrac{1}{64}$ and (d) is $(1-F(1))^{2}=\\left(\\tfrac78\\right)^{2}=\\tfrac{49}{64}$.',
  err:'In (c), taking $P(\\max(X,Y)\\le1)=F(1)=\\tfrac18$, the value for one task. The maximum is at most $1$ only when both times are, so the answer is $F(1)^{2}=\\tfrac{1}{64}$.',
  figSol:()=>row(
    figR({ xr:[-0.3,2.7], yr:[-0.3,2.7], xticks:[1,2], yticks:[1,2], xlabel:'x\\ (\\text{h})', ylabel:'y\\ (\\text{h})',
      parts:[{x:[0,2], lo:0, hi:2}, {x:[0,1], lo:0, hi:1, key:'out'}, {x:[1,2], lo:1, hi:2, key:'h'}],
      notes:[[0.5,0.45,'\\tfrac{1}{64}','out','middle',17], [1.5,1.45,'\\tfrac{49}{64}','h','middle',17]] },
      [['out','(b), (c) both $\\le1$'],['h','(d) both $>1$']], 'tr'),
    panel(PFIG.cdfc({ w:520, h:360, F:t=> t<0 ? 0 : t>2 ? 1 : t*t*t/8, brk:[0,2], xr:[-0.4,2.6], xticks:[0,1,2], yticks:[0,0.125,0.5,1],
      xlabel:'t\\ (\\text{h})', ylabel:'F(t)', axes:{ytickfmt:tickNames([[0,'0'],[0.125,'1/8'],[0.5,'1/2'],[1,'1']])}, marks:[{x:1, key:'out'}] }),
      legend([['out','$F(1)=\\tfrac18$']], 'tc'))) },

{ id:'D5-27', module:'M5', type:'eg', src:'YG P5.7.3',
  stem:'A circuit board is inspected on both sides. $X$ is the number of faults on side A and $Y$ the number on side B. The joint PMF is'
     +'$$\\begin{array}{c|cc} P_{X,Y}(x,y) & y=0 & y=1\\\\ \\hline x=0 & 0.30 & 0.10\\\\ x=1 & 0.20 & 0.15\\\\ x=2 & 0.10 & 0.15\\end{array}$$',
  parts:['Find the marginal PMFs $P_X(x)$ and $P_Y(y)$.',
         'Find the expected total number of faults, $E[X+Y]$.',
         'Find $\\operatorname{Var}[X+Y]$.'],
  sol:'<b>Given.</b> The six values of $P_{X,Y}$ in the table.<br>'
     +'<b>Find.</b> $P_X$, $P_Y$, $E[X+Y]$ and $\\operatorname{Var}[X+Y]$.<br>'
     +'<b>Method.</b> $E[X+Y]=E[X]+E[Y]$ for any pair. For the variance, find $E[(X+Y)^{2}]$ as a sum over the table, with $g(x,y)=(x+y)^{2}$.<br>'
     +'<b>Solution — (a).</b> Row and column sums:'
     +'$$P_X(0)=0.40$$$$P_X(1)=0.35$$$$P_X(2)=0.25$$$$P_Y(0)=0.60$$$$P_Y(1)=0.40$$<br>'
     +'<b>Solution — (b).</b>'
     +'$$E[X]=0.35+2(0.25)=0.85$$$$E[Y]=0.40$$$$E[X+Y]=0.85+0.40=1.25$$<br>'
     +'<b>Solution — (c).</b> The six values of $(x+y)^{2}$ are $0,1,1,4,4,9$. Weight each by its cell:'
     +'$$\\begin{aligned}E[(X+Y)^{2}]&=0(0.30)+1(0.10)+1(0.20)+4(0.15)+4(0.10)+9(0.15)\\\\&=0.10+0.20+0.60+0.40+1.35=2.65\\end{aligned}$$'
     +'$$\\begin{aligned}\\operatorname{Var}[X+Y]&=E[(X+Y)^{2}]-(E[X+Y])^{2}\\\\&=2.65-1.5625\\\\&=1.0875\\end{aligned}$$<br>'
     +'<b>Check.</b> Use $\\operatorname{Var}[X+Y]=\\operatorname{Var}[X]+\\operatorname{Var}[Y]+2E[(X-\\mu_X)(Y-\\mu_Y)]$. Here $\\operatorname{Var}[X]=1.35-0.85^{2}=0.6275$ and $\\operatorname{Var}[Y]=0.40-0.40^{2}=0.24$. Expanding the cross term gives $E[XY]-\\mu_X\\mu_Y$, with $E[XY]=1(0.15)+2(0.15)=0.45$. So it is $0.45-0.85\\cdot0.40=0.11$. Then $0.6275+0.24+2(0.11)=1.0875$.',
  err:'In (c), adding the two variances: $0.6275+0.24=0.8675$. The faults on the two sides are not independent, and the cross term $2(0.11)$ is missing.',
  figSol:()=>row(
    figT({ xs:[0,1,2], ys:[0,1], cells:[['0.30','0.10'],['0.20','0.15'],['0.10','0.15']],
      mx:['0.40','0.35','0.25'], my:['0.60','0.40'], total:'1', cw:96, ch:56, hw:110 }),
    figJ({ pts:[[0,0,'0.30'],[0,1,'0.10'],[1,0,'0.20'],[1,1,'0.15'],[2,0,'0.10'],[2,1,'0.15']].map(([x,y,t])=>({x, y, p:+t, lab:t, dx:x===0 ? 30 : 0, dy:x===0 ? -14 : null})),
      xr:[-0.6,2.8], yr:[-0.6,1.9], xticks:[0,1,2], yticks:[0,1], lfs:15 }, [['in','$E[X+Y]=1.25$','dot']], 'tr')) },

{ id:'D5-28', module:'M5', type:'eg', src:'YG P5.7.4',
  stem:'A signal level $X$ is $1$ with probability $0.6$ and $-1$ with probability $0.4$. A gain $Y$ is $2$ with probability $0.25$ and $0$ with probability $0.75$. $X$ and $Y$ are chosen independently.',
  parts:['Find $E[X]$, $\\operatorname{Var}[X]$, $E[Y]$ and $\\operatorname{Var}[Y]$.',
         'Write the joint PMF of $(X,Y)$ as a table, and find $E[X+Y]$.',
         'Find $\\operatorname{Var}[X+Y]$.',
         'Find $E[XY]$ and $E[X^{2}Y^{2}]$.'],
  sol:'<b>Given.</b> $P_X(1)=0.6$, $P_X(-1)=0.4$, $P_Y(2)=0.25$, $P_Y(0)=0.75$, chosen independently.<br>'
     +'<b>Find.</b> The means and variances of $X$, $Y$ and $X+Y$, and $E[XY]$, $E[X^{2}Y^{2}]$.<br>'
     +'<b>Method.</b> Independent choices multiply, which gives the joint table. Every expected value of a function of $(X,Y)$ is then a sum over its four cells.<br>'
     +'<b>Solution — (a).</b>'
     +'$$E[X]=0.6-0.4=0.2$$$$E[X^{2}]=1$$$$\\operatorname{Var}[X]=1-0.2^{2}=0.96$$'
     +'$$E[Y]=2(0.25)=0.5$$$$E[Y^{2}]=4(0.25)=1$$$$\\operatorname{Var}[Y]=1-0.5^{2}=0.75$$<br>'
     +'<b>Solution — (b).</b> Each cell is a product of the two marginals:'
     +'$$\\begin{aligned}P_{X,Y}(-1,0)&=0.4\\cdot0.75=0.30\\\\P_{X,Y}(-1,2)&=0.4\\cdot0.25=0.10\\\\P_{X,Y}(1,0)&=0.6\\cdot0.75=0.45\\\\P_{X,Y}(1,2)&=0.6\\cdot0.25=0.15\\end{aligned}$$'
     +'$$E[X+Y]=E[X]+E[Y]=0.2+0.5=0.7$$<br>'
     +'<b>Solution — (c).</b> The values of $(x+y)^{2}$ in the four cells are $1$, $1$, $1$ and $9$:'
     +'$$\\begin{aligned}E[(X+Y)^{2}]&=1(0.30)+1(0.10)+1(0.45)+9(0.15)\\\\&=2.2\\end{aligned}$$'
     +'$$\\begin{aligned}\\operatorname{Var}[X+Y]&=2.2-0.7^{2}\\\\&=2.2-0.49\\\\&=1.71\\end{aligned}$$<br>'
     +'<b>Solution — (d).</b> $xy$ is $0$ in the cells with $y=0$:'
     +'$$\\begin{aligned}E[XY]&=(-1)(2)(0.10)+(1)(2)(0.15)\\\\&=-0.2+0.3\\\\&=0.1\\end{aligned}$$'
     +'$x^{2}y^{2}=4$ when $y=2$ and $0$ otherwise:'
     +'$$E[X^{2}Y^{2}]=4(0.10)+4(0.15)=1$$<br>'
     +'<b>Check.</b> The cross term is $E[XY]-\\mu_X\\mu_Y=0.1-0.2\\cdot0.5=0$. So $\\operatorname{Var}[X+Y]=0.96+0.75+0=1.71$, as in (c).',
  err:'In (d), taking $E[X^{2}Y^{2}]=(E[XY])^{2}=0.01$. The square of a mean is not the mean of a square: $E[X^{2}Y^{2}]=1$.',
  figSol:()=>row(
    figT({ xs:['-1','1'], ys:[0,2], cells:[['0.30','0.10'],['0.45','0.15']], mx:['0.4','0.6'], my:['0.75','0.25'], total:'1', cw:100, ch:60, hw:112 }),
    figJ({ pts:[{x:-1,y:0,p:0.30,lab:'0.30'},{x:-1,y:2,p:0.10,lab:'0.10'},{x:1,y:0,p:0.45,lab:'0.45'},{x:1,y:2,p:0.15,lab:'0.15'}],
      xr:[-1.8,1.8], yr:[-0.7,2.9], xticks:[-1,1], yticks:[0,2],
      lines:meanLines(0.2, 0.5, [-1.8,1.8], [-0.7,2.9]), notes:[[0.27,2.72,'\\mu_X=0.2','h','start',15], [1.75,0.66,'\\mu_Y=0.5','h','end',15]] })) },

{ id:'D5-29', module:'M5', type:'eg', src:'YG P5.7.6',
  stem:'Two readings $X$ and $Y$ have means $E[X]=2$ and $E[Y]=-1$, standard deviations $\\sigma_X=3$ and $\\sigma_Y=2$, and cross term $E[(X-\\mu_X)(Y-\\mu_Y)]=-1.5$. Two combinations are formed: $W=X+2Y$ and $V=3X-Y$.',
  parts:['Find $E[X^{2}]$, $E[Y^{2}]$ and $E[XY]$.',
         'Find $E[W]$ and $E[V]$.',
         'Find $\\operatorname{Var}[W]$.',
         'Find $\\operatorname{Var}[V]$.'],
  sol:'<b>Given.</b> $\\mu_X=2$, $\\mu_Y=-1$, $\\sigma_X=3$, $\\sigma_Y=2$, and $E[(X-\\mu_X)(Y-\\mu_Y)]=-1.5$.<br>'
     +'<b>Find.</b> Three second moments, the means of $W$ and $V$, and their variances.<br>'
     +'<b>Method.</b> Write $\\tilde X=X-\\mu_X$ and $\\tilde Y=Y-\\mu_Y$. A combination $aX+bY$ has deviation $a\\tilde X+b\\tilde Y$. Expand its square and take the expected value term by term.<br>'
     +'<b>Solution — (a).</b> Expand each moment around the means:'
     +'$$E[X^{2}]=\\sigma_X^{2}+\\mu_X^{2}=9+4=13$$$$E[Y^{2}]=\\sigma_Y^{2}+\\mu_Y^{2}=4+1=5$$'
     +'$$\\begin{aligned}E[XY]&=E[\\tilde X\\tilde Y]+\\mu_X\\mu_Y\\\\&=-1.5+2(-1)\\\\&=-3.5\\end{aligned}$$<br>'
     +'<b>Solution — (b).</b> The expected value is linear:'
     +'$$E[W]=2+2(-1)=0,\\qquad E[V]=3(2)-(-1)=7$$<br>'
     +'<b>Solution — (c).</b> $W-E[W]=\\tilde X+2\\tilde Y$:'
     +'$$\\begin{aligned}\\operatorname{Var}[W]&=E[\\tilde X^{2}]+4E[\\tilde X\\tilde Y]+4E[\\tilde Y^{2}]\\\\&=9+4(-1.5)+4(4)=9-6+16=19\\end{aligned}$$<br>'
     +'<b>Solution — (d).</b> $V-E[V]=3\\tilde X-\\tilde Y$:'
     +'$$\\begin{aligned}\\operatorname{Var}[V]&=9E[\\tilde X^{2}]-6E[\\tilde X\\tilde Y]+E[\\tilde Y^{2}]\\\\&=9(9)-6(-1.5)+4=81+9+4=94\\end{aligned}$$<br>'
     +'<b>Check.</b> From the raw moments of (a): $E[W^{2}]=E[X^{2}]+4E[XY]+4E[Y^{2}]=13-14+20=19$, and $\\operatorname{Var}[W]=19-0^{2}=19$. Also $E[V^{2}]=9(13)-6(-3.5)+5=143$, and $\\operatorname{Var}[V]=143-7^{2}=94$.',
  err:'In (d), writing $\\operatorname{Var}[3X-Y]=3\\operatorname{Var}[X]-\\operatorname{Var}[Y]$. The factors enter squared, and the cross term keeps the sign of $ab$: $9(9)+4-6(-1.5)=94$.',
  figSol:()=>{ const sp = ()=>{ const a = P.Axes({ w:620, h:360, xr:[-14,19], yr:[0,3], xlabel:'\\text{value}', ylabel:'',
        xticksOverride:[-10,0,7,10], yticksOverride:[], zeroAxes:false, pad:{l:30, r:24, t:24, b:46} });
      const bar = (m, s, y, k, t) => { a.poly([[m-s, y], [m+s, y]], { color:C[k], width:5 });
        a.raw(`<circle cx="${a.sx(m).toFixed(2)}" cy="${a.sy(y).toFixed(2)}" r="6" fill="${C[k]}"/>`);
        a.note(m, y, t, { tex:true, anchor:'middle', dy:-16, color:C[k], fs:16 }); };
      bar(0, Math.sqrt(19), 2.1, 'in', 'W:\\ \\mu=0,\\ \\sigma=\\sqrt{19}\\approx4.359');
      bar(7, Math.sqrt(94), 0.9, 'out', 'V:\\ \\mu=7,\\ \\sigma=\\sqrt{94}\\approx9.695');
      return a.svg(); };
    return row(
      figS({ seed:31, xr:[-9,13], yr:[-8,7], xticks:[-5,0,5,10], yticks:[-5,0,5], key:'in',
        gen:u=>{ const [a,b] = gpair(u), r = -0.25; return [2+3*a, -1+2*(r*a+Math.sqrt(1-r*r)*b)]; },
        lines:meanLines(2, -1, [-9,13], [-8,7]) }, [['in','pairs with these moments','dot']], 'tr'),
      panel(sp(), legend([['in','mean $\\pm$ one standard deviation']], 'tr'))); } },

{ id:'D5-30', module:'M5', type:'cov', src:'YG P5.8.1, P5.7.15',
  stem:'A receiver measures $Y=X+Z$, in volts. The signal $X$ has mean $0$ and standard deviation $\\sigma_X=2$ V. The noise $Z$ has mean $0$ and standard deviation $\\sigma_Z=1$ V. $X$ and $Z$ are independent.',
  parts:['Find $\\operatorname{Cov}[X,Y]$ and $\\operatorname{Var}[Y]$.',
         'Find the correlation coefficient $\\rho_{X,Y}$.',
         'Are $X$ and $Y$ independent?',
         'The signal-to-noise ratio is $\\Gamma=E[X^{2}]/E[Z^{2}]$. Show that $\\Gamma=\\rho_{X,Y}^{2}/(1-\\rho_{X,Y}^{2})$, and check it here. A second receiver of the same form has $\\rho_{X,Y}=0.9$. Find its $\\Gamma$.'],
  sol:'<b>Given.</b> $Y=X+Z$ with $E[X]=E[Z]=0$, $\\sigma_X=2$ V, $\\sigma_Z=1$ V, and $X$, $Z$ independent.<br>'
     +'<b>Find.</b> $\\operatorname{Cov}[X,Y]$, $\\operatorname{Var}[Y]$, $\\rho_{X,Y}$, independence, and $\\Gamma$ in terms of $\\rho_{X,Y}$.<br>'
     +'<b>Method.</b> Independence gives $E[XZ]=E[X]E[Z]=0$. With zero means, a covariance is $E$ of a product and a variance is $E$ of a square.<br>'
     +'<b>Solution — (a).</b> $E[Y]=0$, so'
     +'$$\\begin{aligned}\\operatorname{Cov}[X,Y]&=E[X(X+Z)]\\\\&=E[X^{2}]+E[XZ]\\\\&=4+0\\\\&=4\\ \\text{V}^{2}\\end{aligned}$$'
     +'$$\\begin{aligned}\\operatorname{Var}[Y]&=E[(X+Z)^{2}]\\\\&=E[X^{2}]+2E[XZ]+E[Z^{2}]\\\\&=4+0+1\\\\&=5\\ \\text{V}^{2}\\end{aligned}$$<br>'
     +'<b>Solution — (b).</b>'
     +'$$\\rho_{X,Y}=\\frac{4}{\\sqrt{4\\cdot5}}=\\frac{4}{\\sqrt{20}}=\\frac{2}{\\sqrt5}\\approx0.8944$$<br>'
     +'<b>Solution — (c).</b> Independent variables are uncorrelated. Here $\\operatorname{Cov}[X,Y]=4\\ne0$, so $X$ and $Y$ are not independent.<br>'
     +'<b>Solution — (d).</b> With zero means, $E[X^{2}]=\\sigma_X^{2}$ and $E[Z^{2}]=\\sigma_Z^{2}$. The steps of (a) and (b) hold for any $\\sigma_X$ and $\\sigma_Z$:'
     +'$$\\begin{aligned}\\rho_{X,Y}^{2}&=\\frac{\\sigma_X^{4}}{\\sigma_X^{2}(\\sigma_X^{2}+\\sigma_Z^{2})}\\\\&=\\frac{\\sigma_X^{2}}{\\sigma_X^{2}+\\sigma_Z^{2}}\\end{aligned}$$$$1-\\rho_{X,Y}^{2}=\\frac{\\sigma_Z^{2}}{\\sigma_X^{2}+\\sigma_Z^{2}}$$'
     +'Divide the first by the second:'
     +'$$\\frac{\\rho_{X,Y}^{2}}{1-\\rho_{X,Y}^{2}}=\\frac{\\sigma_X^{2}}{\\sigma_Z^{2}}=\\Gamma$$'
     +'Here $\\Gamma=\\tfrac41=4$, and $\\tfrac{4/5}{1/5}=4$. For $\\rho_{X,Y}=0.9$:'
     +'$$\\Gamma=\\frac{0.81}{1-0.81}=\\frac{0.81}{0.19}\\approx4.263$$<br>'
     +'<b>Check.</b> $\\rho_{X,Y}^{2}=\\tfrac45=0.8$ lies in $[0,1]$. A stronger signal makes $\\Gamma$ larger and $\\rho_{X,Y}$ closer to $1$: $4.263>4$ goes with $0.9>0.8944$.',
  err:'In (a), writing $\\sigma_Y=\\sigma_X+\\sigma_Z=3$ V. Variances add for independent terms, not standard deviations: $\\sigma_Y=\\sqrt{5}\\approx2.236$ V.',
  figSol:()=>row(
    figS({ seed:41, xr:[-7,7], yr:[-7,7], xticks:[-5,0,5], yticks:[-5,0,5], xlabel:'x\\ (\\text{V})', ylabel:'z\\ (\\text{V})',
      gen:u=>{ const [a,b] = gpair(u); return [2*a, b]; } }, [['in','$(X,Z)$: $\\rho=0$','dot']], 'tl'),
    figS({ seed:41, xr:[-7,7], yr:[-7,7], xticks:[-5,0,5], yticks:[-5,0,5], xlabel:'x\\ (\\text{V})', ylabel:'y\\ (\\text{V})', key:'out',
      gen:u=>{ const [a,b] = gpair(u); return [2*a, 2*a+b]; },
      lines:[{pts:[[-3.5,-3.5],[3.5,3.5]], key:'h', dash:'6 5'}] }, [['out','$(X,Y)$: $\\rho\\approx0.8944$','dot']], 'tl')) },

]);

/* ======================================================================
   The scene that carries them.
   ====================================================================== */
window.DRILL_M5 = [

{ id:'m5-drill', module:'M5', nav:'Module 5 · practice questions',
  title:'Module 5 — practice questions',
  objective:'Thirty open-ended questions with worked solutions on pairs of random variables. They cover joint CDFs, joint and marginal PMFs and PDFs, and independence. They also cover expected values, covariance and correlation.',
  keywords:'practice questions module 5 multiple random variables pair joint cdf joint pmf joint pdf marginal table support region double integral independent expected value covariance correlation coefficient uncorrelated orthogonal',
  steps:0, blocks:[
  {t:'eyebrow', text:'Module 5 · Practice D5-01 … D5-30'},
  {t:'title', text:'Practice questions'},
  {t:'small', html:'Work each question before opening its solution. A joint PMF is added over the points of an event. A joint PDF is integrated over a region, with the inner limits set by the region. A covariance is $E[XY]$ less the product of the means.'},
  {t:'rule', short:true},
  {t:'drill', module:'M5'}
]}

];
})();
