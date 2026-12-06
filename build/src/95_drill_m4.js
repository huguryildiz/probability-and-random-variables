/* ==========================================================================
   Practice questions — Module 4.

   Thirty questions in the form of midterm and final examination questions
   on continuous random variables. Each one is a statement and three or four
   lettered parts, and each worked solution carries a figure that shows the
   answer: the PDF with the area asked for, the CDF with the values read
   from it, or one panel per part for the three-part questions. The worked
   solution is hidden until the reader asks for it.

   The six examination shapes come first, then twenty-four textbook shapes.
   Every number a solution states is re-derived by an independent route in
   verify/drills_m4.py.

   Section of each question, counted by its main topic:
     4.1 continuous sample space   D4-07 D4-08
     4.2 CDF                       D4-01 D4-09 D4-10 D4-11 D4-12
     4.3 PDF                       D4-02 D4-03 D4-13 D4-14 D4-15 D4-16
     4.4 expected values           D4-04 D4-17 D4-18 D4-19 D4-20
     4.5 uniform and exponential   D4-06 D4-21 D4-22 D4-23 D4-24 D4-25
     4.6 Gaussian                  D4-05 D4-26 D4-27 D4-28 D4-29 D4-30
   The textbook lists no problem under 4.1, so D4-07 and D4-08 recast the
   section's own spinner example and its opening argument.

   Gaussian answers are table arithmetic: Phi to four decimals below z=2 and
   to five from z=2, Q to three significant figures from z=3, and every z on
   the 0.01 grid.

   Colour roles: a given value or region takes C.h, a result C.out, a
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
/* Each panel is its own figure, so the phone layout's rule for an in-plot
   legend (a row above the drawing) reaches its legend card. */
const panel = (svg, lg) => `<figure class="fig" style="position:relative;margin:0">${svg}${lg||''}</figure>`;
/* panels side by side: the artifact's stylesheet stacks .dr-pair on a phone,
   and the printed editions lay out .figrow as a grid of two or three */
const row = (...ps) => `<div class="dr-pair figrow ${ps.length===3 ? 'three' : 'two'}">${ps.map(p=>`<div>${p}</div>`).join('')}</div>`;

/* A density (PFIG.pdf) with an optional legend card. */
function figPdf(o){
  const { pdf } = PFIG;
  return panel(pdf(Object.assign({ w:900, h:320 }, o)), o.legend ? legend(o.legend, o.at) : '');
}
/* A continuous CDF (PFIG.cdfc) with an optional legend card. */
function figCdfc(o){
  return panel(PFIG.cdfc(Object.assign({ w:900, h:320 }, o)), o.legend ? legend(o.legend, o.at) : '');
}
/* a dashed vertical marker with a TeX label at its top */
function mark(a, x, y, tex, key, side){
  a.vline(x, { color:C[key||'out'], dash:'5 4', width:1.6, opacity:1 });
  a.note(x, y, tex, { tex:true, anchor:side==='l' ? 'end' : 'start', dx:side==='l' ? -7 : 7, color:C[key||'out'], fs:15 });
}
/* tick labels written as fractions or names: pairs [value, text] */
const tickNames = list => v => { const t = list.find(([x])=> Math.abs(x - v) < 1e-9); return t ? t[1] : ''; };

/* the densities used more than once */
const gauss = (m, s) => x => Math.exp(-(x-m)*(x-m)/(2*s*s))/Math.sqrt(2*Math.PI*s*s);
const expo = l => x => x < 0 ? 0 : l*Math.exp(-l*x);
const unif = (a, b) => x => x >= a && x <= b ? 1/(b-a) : 0;

/* ======================================================================
   The taxonomy: the question types of this module.
   ====================================================================== */
CONTENT.DRILLTYPES.M4 = [
  { k:'point', name:'A continuous sample space',
    asks:'A quantity can take every value in an interval. Find the probability of an interval, and explain why a single value has probability zero.',
    method:['With no value preferred, the probability of an interval is its length over the length of the range.',
            'A single value lies inside intervals as short as you like, so its probability is $0$.',
            'Probability zero does not mean impossible. Some value always occurs.'],
    go:'m4-point-zero' },

  { k:'cdf', name:'The CDF of a continuous random variable',
    asks:'A CDF is given by cases. Find a constant, the probability of an interval, and a quantile.',
    method:['A continuous CDF has no jumps, so its pieces meet. This fixes a constant.',
            '$P(x_1<X\\le x_2)=F_X(x_2)-F_X(x_1)$. Below the range $F_X=0$, above it $F_X=1$.',
            'The $q$-quantile solves $F_X(a)=q$ on the piece where $F_X$ reaches $q$.'],
    go:'m4-cdf-props' },

  { k:'pdf', name:'The probability density function',
    asks:'A PDF is given up to a constant, by cases, or as a plot. Find the constant, an area, and the CDF.',
    method:['The total area under $f_X$ is $1$. This fixes a constant.',
            'A probability is the area $\\int_{x_1}^{x_2}f_X(x)\\,dx$. Split the integral where the formula changes.',
            '$F_X(x)=\\int_{-\\infty}^{x}f_X(u)\\,du$, and $f_X=dF_X/dx$ goes back.'],
    go:'m4-pdf-props' },

  { k:'mean', name:'Expected values',
    asks:'Find the mean, a moment, the variance or the expected value of a function of a continuous random variable.',
    method:['$E[g(X)]=\\int g(x)f_X(x)\\,dx$. No density of $g(X)$ is needed.',
            '$\\operatorname{Var}[X]=E[X^{2}]-\\mu_X^{2}$, and $\\operatorname{Var}[aX+b]=a^{2}\\operatorname{Var}[X]$.',
            'A density symmetric about $m$ has $E[X]=m$. In general $E[g(X)]\\ne g(E[X])$.'],
    go:'m4-mean' },

  { k:'family', name:'Uniform and exponential random variables',
    asks:'Name the family, find its parameters from the facts given, and find probabilities, quantiles or expected costs.',
    method:['Uniform $(a,b)$: $E[X]=(a+b)/2$ and $\\operatorname{Var}[X]=(b-a)^{2}/12$.',
            'Exponential $(\\lambda)$: $P(X>x)=e^{-\\lambda x}$, $E[X]=1/\\lambda$, $\\operatorname{Var}[X]=1/\\lambda^{2}$. Rates and times share one unit.',
            'Memoryless: $P(X>t+h\\mid X>t)=P(X>h)$ for $t,h\\ge0$.'],
    go:'m4-uniform' },

  { k:'gauss', name:'Gaussian random variables',
    asks:'Standardise a Gaussian random variable and read its probabilities from the table, or work back from a probability to a parameter.',
    method:['Gaussian $(\\mu,\\sigma)$ has $F_X(x)=\\Phi((x-\\mu)/\\sigma)$, with $\\sigma$ the standard deviation.',
            '$\\Phi(-z)=1-\\Phi(z)$ and $Q(z)=P(Z>z)=1-\\Phi(z)$.',
            '$Y=aX+b$ is Gaussian $(a\\mu+b,|a|\\sigma)$ for $a\\ne0$.'],
    go:'m4-standardise' }
];

/* ======================================================================
   The questions.
   ====================================================================== */
CONTENT.DRILL = CONTENT.DRILL.concat([

/* ---- the examination shapes -------------------------------------------- */

{ id:'D4-01', module:'M4', type:'cdf', src:'MT2 Q1 (CDF with a constant)',
  stem:'A random variable $X$ has the CDF'
     +'$$F_X(x)=\\begin{cases}0, & x<0\\\\ c\\,(x^{3}+x), & 0\\le x\\le2\\\\ 1, & x>2\\end{cases}$$'
     +'where $c$ is a constant.',
  parts:['Find $c$, and use the CDF to find $P(-1\\le X\\le1)$.',
         'Find the PDF $f_X(x)$ for every real $x$.',
         'Find $E[X]$ and $\\operatorname{Var}[X]$.'],
  sol:'<b>Given.</b> $F_X(x)=c(x^{3}+x)$ on $[0,2]$, $0$ below it and $1$ above it.<br>'
     +'<b>Find.</b> $c$, $P(-1\\le X\\le1)$, $f_X(x)$, $E[X]$ and $\\operatorname{Var}[X]$.<br>'
     +'<b>Method.</b> A continuous CDF has no jump, so the middle piece must reach $1$ at $x=2$. The PDF is the slope of the CDF. The mean and the variance are integrals against the PDF.<br>'
     +'<b>Solution — (a).</b> At the right end the CDF meets the value $1$:'
     +'$$F_X(2)=c\\,(2^{3}+2)=10c=1,\\qquad c=\\frac{1}{10}$$'
     +'$X$ is continuous, so the endpoint $-1$ carries no probability. The left end lies below the range, where $F_X(-1)=0$:'
     +'$$P(-1\\le X\\le1)=F_X(1)-F_X(-1)=\\frac{1+1}{10}-0=\\frac15$$<br>'
     +'<b>Solution — (b).</b> Differentiate the middle piece:'
     +'$$f_X(x)=\\frac{d}{dx}\\,\\frac{x^{3}+x}{10}=\\frac{3x^{2}+1}{10},\\qquad 0\\le x\\le2$$'
     +'Outside $[0,2]$ the CDF is constant, so $f_X(x)=0$ there.<br>'
     +'<b>Solution — (c).</b> Weight $x$ by the density and integrate:'
     +'$$\\begin{aligned}E[X]&=\\int_0^2x\\cdot\\frac{3x^{2}+1}{10}\\,dx\\\\&=\\frac{1}{10}\\left[\\frac{3x^{4}}4+\\frac{x^{2}}2\\right]_0^2\\\\&=\\frac{1}{10}(12+2)=\\frac75\\end{aligned}$$'
     +'Then the second moment, and the shortcut $\\operatorname{Var}[X]=E[X^{2}]-\\mu_X^{2}$:'
     +'$$\\begin{aligned}E[X^{2}]&=\\int_0^2x^{2}\\cdot\\frac{3x^{2}+1}{10}\\,dx\\\\&=\\frac{1}{10}\\left[\\frac{3x^{5}}5+\\frac{x^{3}}3\\right]_0^2\\\\&=\\frac{1}{10}\\left(\\frac{96}{5}+\\frac83\\right)=\\frac{164}{75}\\end{aligned}$$'
     +'$$\\begin{aligned}\\operatorname{Var}[X]&=\\frac{164}{75}-\\left(\\frac75\\right)^{2}\\\\&=\\frac{164}{75}-\\frac{147}{75}=\\frac{17}{75}\\approx0.2267\\end{aligned}$$<br>'
     +'<b>Check.</b> The density has area $\\int_0^2\\tfrac{3x^{2}+1}{10}\\,dx=\\tfrac{1}{10}\\left[x^{3}+x\\right]_0^2=\\tfrac{8+2}{10}=1$. The area up to $1$ is $\\tfrac{1}{10}\\left[x^{3}+x\\right]_0^1=\\tfrac{2}{10}$, as in (a).',
  err:'In (a), using the middle formula at $x=-1$: $c\\,((-1)^{3}-1)=-\\tfrac{2}{10}$. That formula holds only on $[0,2]$. Below $0$ the CDF is $0$.',
  figSol:()=>row(
    figCdfc({ w:520, h:360, F:x=> x<0 ? 0 : x>2 ? 1 : (x*x*x+x)/10, brk:[0,2], xr:[-1.4,2.6], xticks:[-1,0,1,2],
      yticks:[0,0.2,0.5,1], marks:[{x:1, key:'out'}],
      axes:{ytickfmt:tickNames([[0,'0'],[0.2,'1/5'],[0.5,'1/2'],[1,'1']])},
      legend:[['out','(a) $F_X(1)=\\tfrac15$']], at:'tl' }),
    figPdf({ w:520, h:360, f:x=> x<0 || x>2 ? 0 : (3*x*x+1)/10, brk:[0,2], xr:[-1.4,2.6], yr:[0,1.6], xticks:[-1,0,1,2],
      yticks:[0,0.5,1,1.3], shade:[{a:-1, b:1, key:'out'}],
      extra:a=> mark(a, 1.4, 1.42, 'E[X]=\\tfrac75', 'h', 'l'),
      legend:[['out','area $\\tfrac15$']], at:'tl' })) },

{ id:'D4-02', module:'M4', type:'pdf', src:'MT2 Q1 (PDF with a constant)',
  stem:'A random variable $X$ has the PDF $f_X(x)=c\\,(4-x^{2})$ for $-2\\le x\\le2$, and $f_X(x)=0$ otherwise.',
  parts:['Find $c$ and the CDF $F_X(x)$ for every real $x$.',
         'Find $P(|X-1|\\le0.5)$.',
         'Find $E[X]$ and $\\operatorname{Var}[X]$.'],
  sol:'<b>Given.</b> $f_X(x)=c(4-x^{2})$ on $[-2,2]$, and $0$ elsewhere.<br>'
     +'<b>Find.</b> $c$, $F_X(x)$, $P(|X-1|\\le0.5)$, $E[X]$ and $\\operatorname{Var}[X]$.<br>'
     +'<b>Method.</b> The total area under the PDF is $1$, which fixes $c$. The CDF integrates the PDF from the left end of the range. The density is symmetric about $0$, which gives the mean.<br>'
     +'<b>Solution — (a).</b> Set the total area to $1$:'
     +'$$\\begin{aligned}\\int_{-2}^{2}c\\,(4-x^{2})\\,dx&=c\\left[4x-\\frac{x^{3}}3\\right]_{-2}^{2}\\\\&=c\\left(\\frac{16}{3}+\\frac{16}{3}\\right)=\\frac{32c}3=1\\end{aligned}$$'
     +'So $c=\\tfrac{3}{32}$. For $-2\\le x\\le2$, integrate from the left end:'
     +'$$\\begin{aligned}F_X(x)&=\\int_{-2}^{x}\\frac{3}{32}(4-u^{2})\\,du\\\\&=\\frac{3}{32}\\left[4u-\\frac{u^{3}}3\\right]_{-2}^{x}\\\\&=\\frac{3}{32}\\left(4x-\\frac{x^{3}}3+\\frac{16}{3}\\right)\\\\&=\\frac{16+12x-x^{3}}{32}\\end{aligned}$$'
     +'$$F_X(x)=\\begin{cases}0, & x<-2\\\\ \\dfrac{16+12x-x^{3}}{32}, & -2\\le x\\le2\\\\ 1, & x>2\\end{cases}$$<br>'
     +'<b>Solution — (b).</b> $|X-1|\\le0.5$ is the interval $0.5\\le X\\le1.5$. Its endpoints carry no probability, so the CDF rule applies:'
     +'$$\\begin{aligned}P(0.5\\le X\\le1.5)&=F_X(1.5)-F_X(0.5)\\\\&=\\frac{16+18-3.375}{32}-\\frac{16+6-0.125}{32}\\\\&=\\frac{30.625-21.875}{32}\\\\&=\\frac{8.75}{32}=\\frac{35}{128}\\approx0.2734\\end{aligned}$$<br>'
     +'<b>Solution — (c).</b> The integrand $x\\,f_X(x)$ is odd, so its integral over $[-2,2]$ is $0$:'
     +'$$E[X]=\\frac{3}{32}\\int_{-2}^{2}(4x-x^{3})\\,dx=\\frac{3}{32}\\left[2x^{2}-\\frac{x^{4}}4\\right]_{-2}^{2}=\\frac{3}{32}(4-4)=0$$'
     +'The second moment uses the even integrand $x^{2}f_X(x)$:'
     +'$$\\begin{aligned}E[X^{2}]&=\\frac{3}{32}\\int_{-2}^{2}(4x^{2}-x^{4})\\,dx\\\\&=\\frac{3}{32}\\left[\\frac{4x^{3}}3-\\frac{x^{5}}5\\right]_{-2}^{2}\\\\&=\\frac{3}{32}\\cdot2\\left(\\frac{32}{3}-\\frac{32}{5}\\right)\\\\&=\\frac{3}{16}\\cdot\\frac{64}{15}=\\frac45\\end{aligned}$$'
     +'$$\\operatorname{Var}[X]=E[X^{2}]-\\mu_X^{2}=\\frac45-0=\\frac45$$<br>'
     +'<b>Check.</b> The CDF gives $F_X(-2)=\\tfrac{16-24+8}{32}=0$ and $F_X(2)=\\tfrac{16+24-8}{32}=1$. By area, (b) is $\\tfrac{3}{32}\\left[4x-\\tfrac{x^{3}}3\\right]_{0.5}^{1.5}=\\tfrac{3}{32}\\left(\\tfrac{39}{8}-\\tfrac{47}{24}\\right)=\\tfrac{3}{32}\\cdot\\tfrac{70}{24}=\\tfrac{35}{128}$.',
  err:'In (b), reading $|X-1|\\le0.5$ as $-0.5\\le X\\le0.5$. The event is the interval of half width $0.5$ around $1$, which is $0.5\\le X\\le1.5$.',
  figSol:()=>row(
    figPdf({ w:520, h:360, f:x=> Math.abs(x)>2 ? 0 : 3*(4-x*x)/32, brk:[-2,2], xr:[-2.6,2.6], yr:[0,0.56], xticks:[-2,-1,0,0.5,1,1.5,2],
      yticks:[0,0.125,0.25], shade:[{a:0.5, b:1.5, key:'out'}],
      axes:{ytickfmt:tickNames([[0,'0'],[0.125,'1/8'],[0.25,'1/4']])},
      legend:[['out','(b) $\\tfrac{35}{128}$']], at:'tl' }),
    figCdfc({ w:520, h:360, F:x=> x<-2 ? 0 : x>2 ? 1 : (16+12*x-x*x*x)/32, brk:[-2,2], xr:[-2.6,2.6], xticks:[-2,-1,0,0.5,1,1.5,2],
      marks:[{x:0.5, key:'h'},{x:1.5, key:'out'}],
      legend:[['h','$F_X(0.5)$'],['out','$F_X(1.5)$']], at:'tl' })) },

{ id:'D4-03', module:'M4', type:'pdf', src:'MT2 Q1 (PDF from a plot)',
  stem:'The PDF of a random variable $X$ is drawn below. It is $0$ for $x<-1$. It rises along a straight line from $0$ at $x=-1$ to the height $c$ at $x=1$. It stays at $c$ up to $x=4$, and it is $0$ for $x>4$.',
  figure:()=>figPdf({ f:x=> x<-1 || x>4 ? 0 : x<1 ? (x+1)/8 : 0.25, brk:[-1,1,4], xr:[-2,5], yr:[0,0.34],
    xticks:[-1,0,1,2,3,4], yticks:[0,0.25], axes:{ytickfmt:tickNames([[0,'0'],[0.25,'c']])} }),
  parts:['Find the constant $c$.',
         'Find $P(0\\le X\\le2)$.',
         'Find $E[X]$.',
         'Find the CDF $F_X(x)$ for every real $x$.'],
  sol:'<b>Given.</b> A density that rises linearly from $0$ at $x=-1$ to $c$ at $x=1$, stays at $c$ on $[1,4]$, and is $0$ elsewhere.<br>'
     +'<b>Find.</b> $c$, $P(0\\le X\\le2)$, $E[X]$ and $F_X(x)$.<br>'
     +'<b>Method.</b> The area under the plot is a triangle plus a rectangle, and it must be $1$. Every integral that crosses the corner at $x=1$ is split there.<br>'
     +'<b>Solution — (a).</b> The triangle has base $2$ and height $c$. The rectangle has width $3$ and height $c$:'
     +'$$\\frac12\\cdot2\\cdot c+3c=4c=1,\\qquad c=\\frac14$$'
     +'The rising line passes through $(-1,0)$ and $(1,\\tfrac14)$, so its slope is $\\tfrac18$:'
     +'$$f_X(x)=\\begin{cases}\\dfrac{x+1}8, & -1\\le x\\le1\\\\ \\dfrac14, & 1<x\\le4\\\\ 0, & \\text{otherwise}\\end{cases}$$<br>'
     +'<b>Solution — (b).</b> Split the area at the corner $x=1$:'
     +'$$\\begin{aligned}P(0\\le X\\le2)&=\\int_0^1\\frac{x+1}8\\,dx+\\int_1^2\\frac14\\,dx\\\\&=\\frac18\\left[\\frac{x^{2}}2+x\\right]_0^1+\\frac14\\left[x\\right]_1^2\\\\&=\\frac18\\cdot\\frac32+\\frac14\\\\&=\\frac{3}{16}+\\frac{4}{16}=\\frac{7}{16}\\end{aligned}$$<br>'
     +'<b>Solution — (c).</b> Split the mean at the same corner:'
     +'$$\\begin{aligned}E[X]&=\\int_{-1}^{1}x\\cdot\\frac{x+1}8\\,dx+\\int_1^4x\\cdot\\frac14\\,dx\\\\&=\\frac18\\left[\\frac{x^{3}}3+\\frac{x^{2}}2\\right]_{-1}^{1}+\\frac14\\left[\\frac{x^{2}}2\\right]_1^4\\\\&=\\frac18\\cdot\\frac23+\\frac14\\cdot\\frac{15}{2}\\\\&=\\frac{1}{12}+\\frac{15}{8}=\\frac{47}{24}\\approx1.958\\end{aligned}$$<br>'
     +'<b>Solution — (d).</b> On the rising piece, integrate from $-1$:'
     +'$$F_X(x)=\\int_{-1}^{x}\\frac{u+1}8\\,du=\\frac18\\left[\\frac{(u+1)^{2}}2\\right]_{-1}^{x}=\\frac{(x+1)^{2}}{16},\\qquad -1\\le x\\le1$$'
     +'So $F_X(1)=\\tfrac{4}{16}=\\tfrac14$. On the flat piece, add the area from $1$ to $x$:'
     +'$$F_X(x)=\\frac14+\\int_1^x\\frac14\\,du=\\frac14+\\frac{x-1}4=\\frac x4,\\qquad 1\\le x\\le4$$'
     +'$$F_X(x)=\\begin{cases}0, & x<-1\\\\ \\dfrac{(x+1)^{2}}{16}, & -1\\le x\\le1\\\\ \\dfrac x4, & 1<x\\le4\\\\ 1, & x>4\\end{cases}$$<br>'
     +'<b>Check.</b> The CDF reaches $F_X(4)=\\tfrac44=1$, and both formulas give $\\tfrac14$ at $x=1$, so it has no jump. From the CDF, (b) is $F_X(2)-F_X(0)=\\tfrac24-\\tfrac{1}{16}=\\tfrac{7}{16}$.',
  err:'In (b), integrating one formula across the corner at $x=1$. The density changes its formula there, so the integral splits into two.',
  figSol:()=>row(
    figPdf({ w:520, h:360, f:x=> x<-1 || x>4 ? 0 : x<1 ? (x+1)/8 : 0.25, brk:[-1,1,4], xr:[-2,5], yr:[0,0.4],
      xticks:[-1,0,1,2,3,4], yticks:[0,0.125,0.25], shade:[{a:0, b:2, key:'out'}],
      axes:{ytickfmt:tickNames([[0,'0'],[0.125,'1/8'],[0.25,'1/4']])},
      extra:a=> mark(a, 47/24, 0.34, 'E[X]', 'h', 'r'),
      legend:[['out','(b) $\\tfrac{7}{16}$']], at:'tl' }),
    figCdfc({ w:520, h:360, F:x=> x<-1 ? 0 : x<1 ? (x+1)*(x+1)/16 : x<4 ? x/4 : 1, brk:[-1,1,4], xr:[-2,5],
      xticks:[-1,0,1,2,3,4], yticks:[0,0.25,0.5,1], marks:[{x:0, key:'h'},{x:2, key:'out'}],
      axes:{ytickfmt:tickNames([[0,'0'],[0.25,'1/4'],[0.5,'1/2'],[1,'1']])},
      legend:[['h','$F_X(0)$'],['out','$F_X(2)$']], at:'tl' })) },

{ id:'D4-04', module:'M4', type:'mean', src:'MT2 Q2 (three short parts)',
  stem:'Answer the three parts separately. Use the table of $\\Phi(z)$, the CDF of the standard normal $Z$.',
  parts:['$X$ is uniform on $[0,1]$ and $Y=e^{X}$. Find $E[Y]$ and $\\operatorname{Var}[Y]$.',
         'The length $T$ of a repair job is exponential with mean $0.5$ hours. A job has already taken $20$ minutes. Find the probability that it lasts at least $65$ minutes in all.',
         '$X$ is Gaussian with mean $1.5$ and variance $4$, and $Y=5-2X$. Find the mean and the standard deviation of $Y$, and then $P(|Y|<4)$.'],
  sol:'<b>Given.</b> (a) $X$ uniform on $[0,1]$ and $Y=e^{X}$. (b) $T$ exponential with mean $0.5$ h, and $T>20$ min. (c) $X$ Gaussian with $\\mu=1.5$ and $\\sigma=2$, and $Y=5-2X$.<br>'
     +'<b>Find.</b> $E[Y]$ and $\\operatorname{Var}[Y]$ in (a), $P(T\\ge65\\mid T>20)$ in (b), the parameters of $Y$ and $P(|Y|<4)$ in (c).<br>'
     +'<b>Method.</b> (a) is $E[g(X)]=\\int g(x)f_X(x)\\,dx$, with no density of $Y$ needed. (b) uses the memoryless property, with the rate and the times in minutes. (c) uses the linear rule for a Gaussian, then the table.<br>'
     +'<b>Solution — (a).</b> The density of $X$ is $1$ on $[0,1]$:'
     +'$$E[Y]=\\int_0^1e^{x}\\,dx=\\left[e^{x}\\right]_0^1=e-1\\approx1.718$$'
     +'$$E[Y^{2}]=\\int_0^1e^{2x}\\,dx=\\left[\\frac{e^{2x}}2\\right]_0^1=\\frac{e^{2}-1}2\\approx3.195$$'
     +'$$\\begin{aligned}\\operatorname{Var}[Y]&=\\frac{e^{2}-1}2-(e-1)^{2}\\\\&=(e-1)\\left(\\frac{e+1}2-(e-1)\\right)\\\\&=\\frac{(e-1)(3-e)}2\\approx0.2420\\end{aligned}$$<br>'
     +'<b>Solution — (b).</b> The mean is $0.5$ h, which is $30$ min, so $\\lambda=\\tfrac{1}{30}$ per minute. $P(T>20)>0$, so the condition is allowed. An endpoint has probability $0$, so $\\{T\\ge65\\}$ and $\\{T>65\\}$ have the same probability:'
     +'$$\\begin{aligned}P(T\\ge65\\mid T>20)&=P(T>20+45\\mid T>20)\\\\&=P(T>45)=e^{-45/30}\\\\&=e^{-1.5}\\approx0.2231\\end{aligned}$$<br>'
     +'<b>Solution — (c).</b> By the linear rule, $Y$ is Gaussian with'
     +'$$E[Y]=5-2(1.5)=2,\\qquad \\sigma_Y=|-2|\\cdot2=4$$'
     +'Standardise both ends, and use $\\Phi(-z)=1-\\Phi(z)$:'
     +'$$\\begin{aligned}P(|Y|<4)&=P(-4<Y<4)\\\\&=\\Phi\\left(\\tfrac{4-2}4\\right)-\\Phi\\left(\\tfrac{-4-2}4\\right)\\\\&=\\Phi(0.5)-\\Phi(-1.5)\\\\&=\\Phi(0.5)-(1-\\Phi(1.5))\\\\&\\approx0.6915-(1-0.9332)\\\\&=0.6915-0.0668=0.6247\\end{aligned}$$<br>'
     +'<b>Check.</b> In (a), $Y$ lies in $[1,e]$, and $E[Y]\\approx1.718$ lies there too. In (b), without the property: $\\tfrac{P(T\\ge65)}{P(T>20)}=\\tfrac{e^{-65/30}}{e^{-20/30}}=e^{-45/30}$. In (c), $\\operatorname{Var}[Y]=(-2)^{2}\\cdot4=16$, so $\\sigma_Y=4$.',
  err:'In (b), using the rate $\\lambda=1/0.5=2$ with times in minutes, which gives $e^{-90}$. The rate and the times must share one unit: $\\tfrac{1}{30}$ per minute.',
  figSol:()=>row(
    figPdf({ w:420, h:380, f:x=> x<0 || x>1 ? 0 : Math.exp(x), brk:[0,1], xr:[-0.3,1.3], yr:[0,3.3], xticks:[0,0.5,1],
      yticks:[0,1,2,Math.E], ylabel:'e^{x}f_X(x)', axes:{ytickfmt:tickNames([[0,'0'],[1,'1'],[2,'2'],[Math.E,'e']])},
      shade:[{a:0, b:1, key:'out'}], legend:[['out','(a) area $E[Y]$']], at:'tl' }),
    figPdf({ w:420, h:380, f:expo(1/30), xr:[-8,130], yr:[0,0.04], xticks:[0,20,65,120], yticks:[0,0.02],
      xlabel:'t\\ (\\text{min})', ylabel:'f_T(t)',
      shade:[{a:20, b:130, key:'h'},{a:65, b:130, key:'out'}],
      legend:[['h','$T>20$'],['out','(b) $T\\ge65$']], at:'tr' }),
    figPdf({ w:420, h:380, f:gauss(2,4), xr:[-12,16], yr:[0,0.12], xticks:[-8,-4,0,2,4,8,12], yticks:[0,0.05,0.1],
      ylabel:'f_Y(y)', xlabel:'y', shade:[{a:-4, b:4, key:'out'}],
      legend:[['out','(c) $|Y|<4$']], at:'tr' })) },

{ id:'D4-05', module:'M4', type:'gauss', src:'MT2 Q2 (three short parts)',
  stem:'Answer the three parts separately. Use the table of $\\Phi(z)$, the CDF of the standard normal $Z$.',
  parts:['$X$ is uniform on $[-2,3]$. Find $P(|X|\\ge1)$.',
         '$X$ is Gaussian with mean $120$, and $\\operatorname{Var}[0.25X+7]=4$. Find the standard deviation of $X$. Write $P(X\\ge108)$ in terms of $\\Phi$, and evaluate it.',
         'The life of a pump is exponential with mean $40$ months. Find the longest warranty $W$, in months, for which at most $4\\%$ of the pumps fail before $W$.'],
  sol:'<b>Given.</b> (a) $X$ uniform on $[-2,3]$. (b) $X$ Gaussian with $\\mu=120$ and $\\operatorname{Var}[0.25X+7]=4$. (c) A life $L$, exponential with mean $40$ months.<br>'
     +'<b>Find.</b> $P(|X|\\ge1)$ in (a), $\\sigma$ and $P(X\\ge108)$ in (b), the warranty $W$ in (c).<br>'
     +'<b>Method.</b> (a) uses length over length. (b) uses $\\operatorname{Var}[aX+b]=a^{2}\\operatorname{Var}[X]$, then standardises. (c) solves $F_L(W)\\le0.04$ for $W$.<br>'
     +'<b>Solution — (a).</b> The density is $\\tfrac15$ on $[-2,3]$. The event $|X|\\ge1$ is $X\\le-1$ or $X\\ge1$, two disjoint pieces:'
     +'$$P(|X|\\ge1)=\\frac{-1-(-2)}5+\\frac{3-1}5=\\frac15+\\frac25=\\frac35$$<br>'
     +'<b>Solution — (b).</b> The shift $7$ drops out and the scale enters squared:'
     +'$$\\operatorname{Var}[0.25X+7]=0.0625\\,\\sigma^{2}=4,\\qquad \\sigma^{2}=64,\\qquad \\sigma=8$$'
     +'An endpoint has probability $0$, so $P(X\\ge108)=1-P(X<108)=1-F_X(108)$:'
     +'$$\\begin{aligned}P(X\\ge108)&=1-\\Phi\\left(\\tfrac{108-120}8\\right)\\\\&=1-\\Phi(-1.5)=\\Phi(1.5)\\approx0.9332\\end{aligned}$$<br>'
     +'<b>Solution — (c).</b> Here $\\lambda=\\tfrac{1}{40}$ per month and $F_L(W)=1-e^{-W/40}$. The condition is $F_L(W)\\le0.04$:'
     +'$$1-e^{-W/40}\\le0.04,\\qquad e^{-W/40}\\ge0.96,\\qquad -\\frac{W}{40}\\ge\\ln0.96$$'
     +'Multiply by $-40$. The factor is negative, so the inequality turns over:'
     +'$$W\\le-40\\ln0.96\\approx40(0.04082)\\approx1.633\\ \\text{months}$$'
     +'The longest warranty is $W\\approx1.633$ months.<br>'
     +'<b>Check.</b> In (a), the complement $P(-1<X<1)=\\tfrac25$, and $1-\\tfrac25=\\tfrac35$. In (b), $0.25^{2}\\cdot64=4$. In (c), $F_L(1.633)=1-e^{-1.633/40}\\approx1-0.9600=0.0400$.',
  err:'In (b), writing $\\operatorname{Var}[0.25X+7]=0.25\\operatorname{Var}[X]+7$. The scale enters squared and the shift drops out: $0.0625\\operatorname{Var}[X]$.',
  figSol:()=>row(
    figPdf({ w:420, h:380, f:unif(-2,3), brk:[-2,3], xr:[-3,4], yr:[0,0.32], xticks:[-2,-1,0,1,2,3], yticks:[0],
      extra:a=> a.note(2, 0.2, 'f_X=\\tfrac15', { tex:true, anchor:'middle', dy:-14, color:C.in, fs:15 }),
      shade:[{a:-2, b:-1, key:'out'},{a:1, b:3, key:'out'}], legend:[['out','(a) $|X|\\ge1$']], at:'tr' }),
    figPdf({ w:420, h:380, f:gauss(120,8), xr:[90,150], yr:[0,0.064], xticks:[96,108,120,132,144], yticks:[0,0.025,0.05],
      shade:[{a:108, b:150, key:'out'}], legend:[['out','(b) $X\\ge108$']], at:'tl' }),
    figPdf({ w:420, h:380, f:expo(1/40), xr:[-1,10], yr:[0,0.034], xticks:[0,1.633,4,8], yticks:[0,0.025],
      xlabel:'w\\ (\\text{months})', ylabel:'f_L(w)', axes:{xtickfmt:v=> v===1.633 ? 'W' : String(v)},
      shade:[{a:0, b:1.633, key:'err'}], legend:[['err','(c) area $0.04$']], at:'tr' })) },

{ id:'D4-06', module:'M4', type:'family', src:'MT2 Q2 (three short parts)',
  stem:'Answer the three parts separately. Use the table of $\\Phi(z)$, the CDF of the standard normal $Z$, and $Q(z)=P(Z>z)=1-\\Phi(z)$.',
  parts:['A phase $\\Theta$, measured in turns, is uniform on $[0,\\tfrac14]$, and $X=\\cos(2\\pi\\Theta)$. Find $E[X]$ and $\\operatorname{Var}[X]$. You may use $\\cos^{2}u=\\tfrac12(1+\\cos2u)$.',
         'The life of a water filter is exponential with median $200$ days. Find $\\lambda$, and the age by which a filter has failed with probability $0.9$.',
         '$X$ is Gaussian with mean $10$ and variance $6.25$. Write $P(|X-10|>4)$ in terms of $Q$, and evaluate it.'],
  sol:'<b>Given.</b> (a) $\\Theta$ uniform on $[0,\\tfrac14]$ and $X=\\cos(2\\pi\\Theta)$. (b) A life $L$, exponential with median $200$ days. (c) $X$ Gaussian with $\\mu=10$ and $\\sigma=\\sqrt{6.25}=2.5$.<br>'
     +'<b>Find.</b> $E[X]$ and $\\operatorname{Var}[X]$ in (a), $\\lambda$ and the $0.9$-quantile in (b), $P(|X-10|>4)$ in (c).<br>'
     +'<b>Method.</b> (a) is $E[g(\\Theta)]$ as an integral. (b) solves $F_L=\\tfrac12$ for $\\lambda$, then $F_L=0.9$ for the age. (c) standardises and uses the symmetry of the two tails.<br>'
     +'<b>Solution — (a).</b> The density of $\\Theta$ is $4$ on $[0,\\tfrac14]$:'
     +'$$\\begin{aligned}E[X]&=\\int_0^{1/4}4\\cos(2\\pi\\theta)\\,d\\theta\\\\&=4\\left[\\frac{\\sin(2\\pi\\theta)}{2\\pi}\\right]_0^{1/4}\\\\&=\\frac4{2\\pi}(1-0)=\\frac2\\pi\\approx0.6366\\end{aligned}$$'
     +'For the second moment, replace $\\cos^{2}$ by the identity:'
     +'$$\\begin{aligned}E[X^{2}]&=\\int_0^{1/4}4\\cos^{2}(2\\pi\\theta)\\,d\\theta\\\\&=\\int_0^{1/4}2\\,(1+\\cos4\\pi\\theta)\\,d\\theta\\\\&=2\\left[\\theta+\\frac{\\sin4\\pi\\theta}{4\\pi}\\right]_0^{1/4}\\\\&=2\\left(\\frac14+0\\right)=\\frac12\\end{aligned}$$'
     +'$$\\operatorname{Var}[X]=E[X^{2}]-(E[X])^{2}=\\frac12-\\frac4{\\pi^{2}}\\approx0.09472$$<br>'
     +'<b>Solution — (b).</b> The median $m=200$ has $F_L(m)=\\tfrac12$:'
     +'$$1-e^{-200\\lambda}=\\frac12,\\qquad e^{-200\\lambda}=\\frac12,\\qquad \\lambda=\\frac{\\ln2}{200}\\approx0.003466\\ \\text{per day}$$'
     +'The age $t$ with $F_L(t)=0.9$ solves $e^{-\\lambda t}=0.1$:'
     +'$$t=\\frac{\\ln10}{\\lambda}=\\frac{200\\ln10}{\\ln2}\\approx664.4\\ \\text{days}$$<br>'
     +'<b>Solution — (c).</b> The distance $4$ is $4/2.5=1.6$ standard deviations. The two tails have equal area:'
     +'$$\\begin{aligned}P(|X-10|>4)&=P(Z>1.6)+P(Z<-1.6)\\\\&=2Q(1.6)=2(1-\\Phi(1.6))\\\\&\\approx2(1-0.9452)\\\\&=2(0.0548)=0.1096\\end{aligned}$$<br>'
     +'<b>Check.</b> In (a), $0\\le X\\le1$, and $E[X^{2}]=\\tfrac12$ exceeds $(E[X])^{2}\\approx0.4053$, so the variance is positive. In (b), $F_L(664.4)=1-e^{-0.003466\\times664.4}\\approx1-e^{-2.303}\\approx0.9$. In (c), the inside has $2\\Phi(1.6)-1\\approx0.8904$, and $1-0.8904=0.1096$.',
  err:'In (a), taking $E[X]=\\cos(2\\pi E[\\Theta])=\\cos(\\pi/4)\\approx0.7071$. In general $E[g(\\Theta)]\\ne g(E[\\Theta])$.',
  figSol:()=>row(
    figPdf({ w:420, h:380, f:t=> t<0 || t>0.25 ? 0 : 4*Math.cos(2*Math.PI*t), brk:[0,0.25], xr:[-0.06,0.31], yr:[0,5.2],
      xticks:[0,0.125,0.25], yticks:[0,2,4], xlabel:'\\theta', ylabel:'g(\\theta)f_\\Theta(\\theta)',
      shade:[{a:0, b:0.25, key:'out'}], legend:[['out','(a) area $E[X]$']], at:'tr' }),
    figCdfc({ w:420, h:380, F:x=> x<0 ? 0 : 1-Math.exp(-x*Math.LN2/200), brk:[0], xr:[-40,900], xticks:[0,200,664.4],
      yticks:[0,0.5,0.9,1], xlabel:'t\\ (\\text{days})', ylabel:'F_L(t)', axes:{xtickfmt:v=> v===664.4 ? '664.4' : String(v)},
      marks:[{x:200, key:'h'},{x:664.4, key:'out'}],
      extra:a=>{ a.note(200, 0.5, 'm=200', { tex:true, anchor:'start', dx:10, dy:16, color:C.h, fs:15 });
        a.note(664.4, 0.9, 'F_L=0.9', { tex:true, anchor:'start', dx:10, dy:20, color:C.out, fs:15 }); } }),
    figPdf({ w:420, h:380, f:gauss(10,2.5), xr:[0,20], yr:[0,0.2], xticks:[2.5,6,10,14,17.5], yticks:[0,0.1],
      shade:[{a:0, b:6, key:'out'},{a:14, b:20, key:'out'}], legend:[['out','(c) $|X-10|>4$']], at:'tr' })) },

/* ---- the textbook shapes ----------------------------------------------- */

{ id:'D4-07', module:'M4', type:'point', src:'YG Ex. 4.1',
  stem:'A game dial has a rim of length $2$ m. A pointer is spun and stops at a point $X$, measured in metres along the rim from a fixed mark, so $0\\le X<2$. No stopping point is preferred. The rim is cut into $8$ equal arcs, and arc $k$ holds the points with $(k-1)/4\\le X<k/4$. Let $K$ be the number of the arc where the pointer stops.',
  parts:['Find the PMF of $K$.',
         'Find $P(0.5\\le X<1.25)$, and name the arcs that make up this event.',
         'The point $x=0.6$ lies in one arc. Use that arc to bound $P(X=0.6)$.',
         'Cut the rim into $n$ equal arcs instead, and let $n$ grow. What is $P(X=0.6)$? Does this mean that the pointer never stops at $0.6$?'],
  sol:'<b>Given.</b> $X$ spread evenly over a rim of length $2$ m, and $8$ equal arcs of length $0.25$ m.<br>'
     +'<b>Find.</b> The PMF of $K$, $P(0.5\\le X<1.25)$, a bound on $P(X=0.6)$, and its limit as the arcs shrink.<br>'
     +'<b>Method.</b> With no point preferred, a piece of the rim has probability equal to its length over $2$. A single point lies inside one arc, so it can have no more probability than that arc.<br>'
     +'<b>Solution — (a).</b> Each arc has length $2/8=0.25$ m, so'
     +'$$P_K(k)=\\frac{0.25}{2}=\\frac18,\\qquad k=1,2,\\dots,8$$'
     +'and $P_K(k)=0$ for every other $k$.<br>'
     +'<b>Solution — (b).</b> The interval $[0.5,1.25)$ is the union of arc $3$, $[0.5,0.75)$, arc $4$, $[0.75,1)$, and arc $5$, $[1,1.25)$. The arcs do not overlap:'
     +'$$P(0.5\\le X<1.25)=P_K(3)+P_K(4)+P_K(5)=\\frac38$$<br>'
     +'<b>Solution — (c).</b> The point $0.6$ lies in arc $3$. The event $\\{X=0.6\\}$ lies inside $\\{K=3\\}$, so'
     +'$$P(X=0.6)\\le P(K=3)=\\frac18$$<br>'
     +'<b>Solution — (d).</b> With $n$ equal arcs, each arc has probability $1/n$, and $0.6$ lies in one of them. So $P(X=0.6)\\le1/n$ for every $n$. The only number that is at least $0$ and at most every $1/n$ is $0$:'
     +'$$P(X=0.6)=0$$'
     +'This does not mean that the pointer never stops at $0.6$. It stops at some point on every spin, and every single point has probability $0$. Probability is carried by intervals, not by points.<br>'
     +'<b>Check.</b> The PMF adds to $8\\cdot\\tfrac18=1$. By length, (b) is $\\tfrac{1.25-0.5}{2}=\\tfrac{0.75}{2}=\\tfrac38$. For $n=8$ the bound of (d) is $\\tfrac18$, as in (c).',
  err:'In (d), reading $P(X=0.6)=0$ as "the pointer cannot stop at $0.6$". Each point has probability $0$, yet the pointer stops at some point on every spin.',
  figSol:()=>row(
    panel(PFIG.pmf({ w:520, h:360, xs:[1,2,3,4,5,6,7,8], ps:[1,1,1,1,1,1,1,1].map(v=>v/8), xlabel:'k', ylabel:'P_K(k)',
      key:k=> k>=3 && k<=5 ? 'out' : null, xr:[0.2,8.8], yr:[0,0.2], yticks:[0,0.125],
      axes:{ytickfmt:tickNames([[0,'0'],[0.125,'1/8']])} }), legend([['out','(b) arcs $3,4,5$']], 'tr')),
    panel(PFIG.pmf({ w:520, h:360, xs:[4,8,16,32], ps:[1/4,1/8,1/16,1/32], xlabel:'n', ylabel:'1/n',
      key:n=> n===8 ? 'h' : 'out', xr:[0,36], yr:[0,0.32], xticks:[4,8,16,32], yticks:[0,0.125,0.25],
      axes:{ytickfmt:tickNames([[0,'0'],[0.125,'1/8'],[0.25,'1/4']])} }), legend([['out','bound on $P(X=0.6)$']], 'tr'))) },

{ id:'D4-08', module:'M4', type:'point', src:'YG Sec. 4.1 (opening argument)',
  stem:'A parcel van arrives at a moment spread evenly over the $20$ minutes from 13:40 to 14:00, with no moment preferred. Let $S$ be its arrival time in minutes after 13:40.',
  parts:['Find the probability that the van arrives within $\\pm2$ minutes of 13:50.',
         'Find the probability that the van arrives between 13:57 and 14:03.',
         'Find the probability that it arrives within $\\pm0.5$ minutes of 13:50, and within $\\pm0.05$ minutes. Then find the probability that it arrives exactly at 13:50.',
         'Every moment of the window has probability $0$, yet the van arrives. Explain why this is not a contradiction.'],
  sol:'<b>Given.</b> $S$ spread evenly over $[0,20]$ minutes, so its density is $\\tfrac{1}{20}$ there.<br>'
     +'<b>Find.</b> The probabilities of four windows, of one exact moment, and the meaning of probability zero.<br>'
     +'<b>Method.</b> With no moment preferred, a window has probability equal to the part of it inside $[0,20]$ over $20$. The time 13:50 is $S=10$.<br>'
     +'<b>Solution — (a).</b> The window is $8\\le S\\le12$, of length $4$:'
     +'$$P(8\\le S\\le12)=\\frac{4}{20}=0.2$$<br>'
     +'<b>Solution — (b).</b> The window is $17\\le S\\le23$, but the van never arrives after $S=20$. Only the part $[17,20]$ counts:'
     +'$$P(17\\le S\\le23)=P(17\\le S\\le20)=\\frac{3}{20}=0.15$$<br>'
     +'<b>Solution — (c).</b> A window of half width $h$ around $S=10$ has length $2h$:'
     +'$$P(|S-10|\\le h)=\\frac{2h}{20}=\\frac{h}{10}$$'
     +'For $h=0.5$ this is $0.05$, and for $h=0.05$ it is $0.005$. The exact moment lies inside every such window, so $P(S=10)\\le h/10$ for every $h>0$. Hence $P(S=10)=0$.<br>'
     +'<b>Solution — (d).</b> Probability is carried by intervals. Cut the window into pieces, and their probabilities add to $1$. A single moment is an interval of length $0$, so it carries no probability. Probability zero does not mean impossible.<br>'
     +'<b>Check.</b> In (a), $h=2$ gives $\\tfrac{2}{10}=0.2$. In (b), the complement is $P(S<17)=\\tfrac{17}{20}$, and $1-\\tfrac{17}{20}=\\tfrac{3}{20}$.',
  err:'In (b), using the whole width of $6$ minutes: $6/20=0.3$. The van never arrives after 14:00, so only $3$ of those minutes count.',
  figSol:()=>figPdf({ f:unif(0,20), brk:[0,20], xr:[-2,25], yr:[0,0.075], xticks:[0,8,10,12,17,20,23], yticks:[0,0.05],
    xlabel:'s\\ (\\text{min})', ylabel:'f_S(s)', axes:{ytickfmt:tickNames([[0,'0'],[0.05,'1/20']])},
    shade:[{a:8, b:12, key:'out'},{a:17, b:23, key:'h'}],
    legend:[['out','(a) $0.2$'],['h','(b) $0.15$']], at:'tr' }) },

{ id:'D4-09', module:'M4', type:'cdf', src:'YG P4.2.1',
  stem:'The position error $X$ of a sensor, in mm, has the CDF'
     +'$$F_X(x)=\\begin{cases}0, & x<-2\\\\ \\dfrac{x+2}{5}, & -2\\le x\\le3\\\\ 1, & x>3\\end{cases}$$',
  parts:['Find $P(X>1)$.',
         'Find $P(X<0)$.',
         'Find $P(-1<X\\le2.5)$.',
         'Find the value $a$ with $P(X\\le a)=0.8$.'],
  sol:'<b>Given.</b> A CDF that rises linearly from $0$ at $x=-2$ to $1$ at $x=3$.<br>'
     +'<b>Find.</b> Three probabilities and the $0.8$-quantile.<br>'
     +'<b>Method.</b> Every probability is a difference of two CDF values. $F_X$ has no jump, so $X$ is continuous and an endpoint carries no probability.<br>'
     +'<b>Solution — (a).</b> The event above $1$ is the complement of $X\\le1$:'
     +'$$P(X>1)=1-F_X(1)=1-\\frac{3}{5}=\\frac{2}{5}$$<br>'
     +'<b>Solution — (b).</b> $P(X=0)=0$, so leaving out the endpoint $0$ changes nothing:'
     +'$$P(X<0)=P(X\\le0)=F_X(0)=\\frac{2}{5}$$<br>'
     +'<b>Solution — (c).</b> Use the interval rule:'
     +'$$P(-1<X\\le2.5)=F_X(2.5)-F_X(-1)=\\frac{4.5}{5}-\\frac{1}{5}=\\frac{3.5}{5}=\\frac{7}{10}$$<br>'
     +'<b>Solution — (d).</b> The level $0.8$ lies between $0$ and $1$, so $a$ is on the rising piece:'
     +'$$\\frac{a+2}{5}=0.8,\\qquad a+2=4,\\qquad a=2$$<br>'
     +'<b>Check.</b> The three events $X<0$, $0\\le X\\le1$ and $X>1$ cover the line, and $\\tfrac25+\\tfrac15+\\tfrac25=1$. In (d), $F_X(2)=\\tfrac45=0.8$.',
  err:'In (a), answering $F_X(1)=\\tfrac35$. The event $X>1$ is the part above $1$, so it is $1-F_X(1)$.',
  figSol:()=>figCdfc({ F:x=> x<-2 ? 0 : x>3 ? 1 : (x+2)/5, brk:[-2,3], xr:[-3,4], xticks:[-2,-1,0,1,2,2.5,3],
    yticks:[0,0.2,0.8,1], marks:[{x:-1, key:'h'},{x:2.5, key:'out'},{x:2, key:'mid'}],
    extra:a=> a.poly([[0,0.8],[2,0.8]], { color:C.mid, dash:'5 4', width:1.5 }),
    legend:[['h','$F_X(-1)$'],['out','$F_X(2.5)$'],['mid','(d) $F_X(a)=0.8$']], at:'tl' }) },

{ id:'D4-10', module:'M4', type:'cdf', src:'YG P4.2.2',
  stem:'The output $V$ of a voltage regulator, in volts above its set point, has the CDF'
     +'$$F_V(v)=\\begin{cases}0, & v<-2\\\\ c\\,(v+2)^{2}, & -2\\le v\\le4\\\\ 1, & v>4\\end{cases}$$',
  parts:['Find the constant $c$.',
         'Find $P(V>1)$.',
         'Find $P(-3<V\\le0)$.',
         'Find the value $a$ with $P(V>a)=\\tfrac{5}{9}$.'],
  sol:'<b>Given.</b> $F_V(v)=c(v+2)^{2}$ on $[-2,4]$, $0$ below and $1$ above.<br>'
     +'<b>Find.</b> $c$, two probabilities, and the value $a$ that $V$ exceeds with probability $\\tfrac59$.<br>'
     +'<b>Method.</b> A continuous CDF has no jump, so the middle piece reaches $1$ at $v=4$. Probabilities are differences of CDF values.<br>'
     +'<b>Solution — (a).</b> At the right end:'
     +'$$F_V(4)=c\\,(4+2)^{2}=36c=1,\\qquad c=\\frac{1}{36}$$<br>'
     +'<b>Solution — (b).</b> Use the complement:'
     +'$$P(V>1)=1-F_V(1)=1-\\frac{9}{36}=\\frac{27}{36}=\\frac{3}{4}$$<br>'
     +'<b>Solution — (c).</b> The left end $-3$ lies below the range, where $F_V(-3)=0$:'
     +'$$P(-3<V\\le0)=F_V(0)-F_V(-3)=\\frac{4}{36}-0=\\frac{1}{9}$$<br>'
     +'<b>Solution — (d).</b> $P(V>a)=\\tfrac59$ means $F_V(a)=1-\\tfrac59=\\tfrac49$. That level lies on the middle piece:'
     +'$$\\frac{(a+2)^{2}}{36}=\\frac{4}{9},\\qquad (a+2)^{2}=16$$'
     +'On the range $a+2\\ge0$, so take the positive root. Then $a+2=4$ and $a=2$. The root $a+2=-4$ gives $a=-6$, outside the range.<br>'
     +'<b>Check.</b> The PDF is $f_V(v)=\\tfrac{2(v+2)}{36}$ on $[-2,4]$. Its area above $1$ is $\\tfrac{1}{36}\\left[(v+2)^{2}\\right]_1^4=\\tfrac{36-9}{36}=\\tfrac34$, as in (b). In (d), $1-F_V(2)=1-\\tfrac{16}{36}=\\tfrac59$.',
  err:'In (d), solving $F_V(a)=\\tfrac59$. The question gives $P(V>a)$, so the CDF value is $1-\\tfrac59=\\tfrac49$.',
  figSol:()=>figCdfc({ F:v=> v<-2 ? 0 : v>4 ? 1 : (v+2)*(v+2)/36, brk:[-2,4], xr:[-3.4,5], xticks:[-3,-2,0,1,2,4],
    yticks:[0,0.25,4/9,1], axes:{ytickfmt:tickNames([[0,'0'],[0.25,'1/4'],[4/9,'4/9'],[1,'1']])},
    xlabel:'v', ylabel:'F_V(v)', marks:[{x:0, key:'h'},{x:1, key:'out'},{x:2, key:'mid'}],
    legend:[['h','$F_V(0)=\\tfrac19$'],['out','$F_V(1)=\\tfrac14$'],['mid','(d) $F_V(2)=\\tfrac49$']], at:'tl' }) },

{ id:'D4-11', module:'M4', type:'cdf', src:'YG P4.2.4',
  stem:'The time $X$, in hours after noon, at which a courier reaches a depot has the CDF'
     +'$$F_X(x)=\\begin{cases}0, & x<-1\\\\ \\dfrac{x+1}{5}, & -1\\le x<1\\\\ \\dfrac{2}{5}, & 1\\le x<2\\\\ \\dfrac{2}{5}+\\dfrac{3(x-2)}{10}, & 2\\le x<4\\\\ 1, & x\\ge4\\end{cases}$$',
  parts:['Sketch $F_X$. On which interval does $X$ have probability $0$?',
         'Find $P(X\\le0)$ and $P(0.5<X\\le2.5)$.',
         'Find $P(X>3)$.',
         'Find the median of $X$.'],
  sol:'<b>Given.</b> A CDF in five pieces: $0$, a rise to $\\tfrac25$, a flat piece on $[1,2)$, a rise to $1$, and $1$.<br>'
     +'<b>Find.</b> The interval of probability $0$, three probabilities and the median.<br>'
     +'<b>Method.</b> The pieces meet at $-1$, $1$, $2$ and $4$, so $F_X$ is continuous. A flat piece carries no probability. The median solves $F_X(m)=\\tfrac12$ on the piece that reaches $\\tfrac12$.<br>'
     +'<b>Solution — (a).</b> $F_X$ is flat on $[1,2]$, so'
     +'$$P(1<X<2)=F_X(2)-F_X(1)=\\frac{2}{5}-\\frac{2}{5}=0$$'
     +'An arrival between 13:00 and 14:00 has probability $0$.<br>'
     +'<b>Solution — (b).</b> Read the first piece at $0$:'
     +'$$P(X\\le0)=F_X(0)=\\frac{1}{5}$$'
     +'The ends $0.5$ and $2.5$ lie on different pieces:'
     +'$$\\begin{aligned}P(0.5<X\\le2.5)&=F_X(2.5)-F_X(0.5)\\\\&=\\left(\\frac{2}{5}+\\frac{3}{20}\\right)-\\frac{1.5}{5}\\\\&=\\frac{11}{20}-\\frac{6}{20}=\\frac{1}{4}\\end{aligned}$$<br>'
     +'<b>Solution — (c).</b> Use the complement with the last rising piece:'
     +'$$P(X>3)=1-F_X(3)=1-\\left(\\frac{2}{5}+\\frac{3}{10}\\right)=\\frac{3}{10}$$<br>'
     +'<b>Solution — (d).</b> $F_X(2)=\\tfrac25<\\tfrac12$ and $F_X(4)=1$, so the median lies on $[2,4)$, where $F_X$ is strictly increasing:'
     +'$$\\frac{2}{5}+\\frac{3(m-2)}{10}=\\frac12,\\qquad \\frac{3(m-2)}{10}=\\frac{1}{10},\\qquad m=2+\\frac13=\\frac{7}{3}\\approx2.333$$'
     +'So half of the arrivals come by 14:20 at the latest.<br>'
     +'<b>Check.</b> $F_X(\\tfrac73)=\\tfrac25+\\tfrac{3}{10}\\cdot\\tfrac13=\\tfrac25+\\tfrac{1}{10}=\\tfrac12$. The last piece gives $F_X(4)=\\tfrac25+\\tfrac{6}{10}=1$, so it meets the value $1$.',
  err:'In (b), using the length $2$ over the length $5$ of the range. The CDF is not one straight line across the flat piece, so read the two values of $F_X$.',
  figSol:()=>figCdfc({ F:x=> x<-1 ? 0 : x<1 ? (x+1)/5 : x<2 ? 0.4 : x<4 ? 0.4+0.3*(x-2) : 1, brk:[-1,1,2,4], xr:[-2,5],
    xticks:[-1,0,0.5,1,2,2.5,4], yticks:[0,0.4,0.5,1], axes:{ytickfmt:tickNames([[0,'0'],[0.4,'2/5'],[0.5,'1/2'],[1,'1']])},
    marks:[{x:0.5, key:'h'},{x:2.5, key:'out'},{x:7/3, key:'mid'}],
    extra:a=> a.note(1.5, 0.4, '\\text{flat}', { tex:true, anchor:'middle', dy:-12, color:C.muted, fs:15 }),
    legend:[['h','$F_X(0.5)$'],['out','$F_X(2.5)$'],['mid','(d) median $\\tfrac73$']], at:'tl' }) },

{ id:'D4-12', module:'M4', type:'cdf', src:'YG Quiz 4.2',
  stem:'The wait $Y$ for a lift, in seconds, has the CDF'
     +'$$F_Y(y)=\\begin{cases}0, & y<1\\\\ \\dfrac{y-1}{6}, & 1\\le y\\le7\\\\ 1, & y>7\\end{cases}$$',
  parts:['Sketch $F_Y$. Is $Y$ a continuous random variable?',
         'Find $P(Y\\le4)$ and $P(Y>5.5)$.',
         'Find $P(0<Y\\le2.5)$.',
         'Find $P(2\\le Y\\le3)$ and $P(2<Y<3)$.'],
  sol:'<b>Given.</b> A CDF that rises linearly from $0$ at $y=1$ to $1$ at $y=7$.<br>'
     +'<b>Find.</b> Whether $Y$ is continuous, and five probabilities.<br>'
     +'<b>Method.</b> $Y$ is continuous when $F_Y$ is a continuous function. Probabilities are differences of CDF values, with $F_Y=0$ below the range.<br>'
     +'<b>Solution — (a).</b> The three pieces meet: $\\tfrac{1-1}6=0$ at $y=1$ and $\\tfrac{7-1}6=1$ at $y=7$. $F_Y$ has no jump, so $Y$ is continuous.<br>'
     +'<b>Solution — (b).</b> Read the middle piece:'
     +'$$P(Y\\le4)=F_Y(4)=\\frac{3}{6}=\\frac12$$'
     +'$$P(Y>5.5)=1-F_Y(5.5)=1-\\frac{4.5}{6}=\\frac{1.5}{6}=\\frac{1}{4}$$<br>'
     +'<b>Solution — (c).</b> The left end $0$ lies below the range, where $F_Y(0)=0$:'
     +'$$P(0<Y\\le2.5)=F_Y(2.5)-F_Y(0)=\\frac{1.5}{6}-0=\\frac{1}{4}$$<br>'
     +'<b>Solution — (d).</b> $Y$ is continuous, so the endpoints $2$ and $3$ carry no probability. Both events have the same probability:'
     +'$$P(2\\le Y\\le3)=P(2<Y<3)=F_Y(3)-F_Y(2)=\\frac{2}{6}-\\frac{1}{6}=\\frac{1}{6}$$<br>'
     +'<b>Check.</b> The PDF is $\\tfrac16$ on $[1,7]$. By area, (b) is $\\tfrac{4-1}6=\\tfrac12$ and $\\tfrac{7-5.5}6=\\tfrac14$, and (c) is $\\tfrac{2.5-1}6=\\tfrac14$.',
  err:'In (c), using the middle formula at $y=0$, which gives $-\\tfrac16$. Below $1$ the CDF is $0$.',
  figSol:()=>figCdfc({ F:y=> y<1 ? 0 : y>7 ? 1 : (y-1)/6, brk:[1,7], xr:[-0.6,8.2], xticks:[0,1,2,2.5,3,4,5.5,7],
    yticks:[0,0.25,0.5,0.75,1], xlabel:'y\\ (\\text{s})', ylabel:'F_Y(y)', marks:[{x:2.5, key:'h'},{x:4, key:'out'},{x:5.5, key:'mid'}],
    extra:a=>{ [[2.5,'h','F_Y(2.5)=\\tfrac14'],[4,'out','F_Y(4)=\\tfrac12'],[5.5,'mid','F_Y(5.5)=\\tfrac34']].forEach(([y,k,t])=>
      a.note(y, (y-1)/6, t, { tex:true, anchor:'start', dx:12, dy:22, color:C[k], fs:15 })); } }) },

{ id:'D4-13', module:'M4', type:'pdf', src:'YG P4.3.1',
  stem:'The length $X$ of a cut rod, in metres, has the PDF $f_X(x)=cx$ for $1\\le x\\le3$, and $f_X(x)=0$ otherwise.',
  parts:['Find the constant $c$.',
         'Find $P(X\\le2)$ and $P(X>2.5)$.',
         'Find the CDF $F_X(x)$ for every real $x$, and check it at both ends of the range.'],
  sol:'<b>Given.</b> $f_X(x)=cx$ on $[1,3]$, and $0$ elsewhere.<br>'
     +'<b>Find.</b> $c$, two probabilities and the CDF.<br>'
     +'<b>Method.</b> The total area is $1$, which fixes $c$. A probability is an area under the PDF. The CDF integrates the PDF from the left end of the range.<br>'
     +'<b>Solution — (a).</b> The density is $0$ below $1$, so the integral starts at $1$:'
     +'$$\\int_1^3cx\\,dx=c\\left[\\frac{x^{2}}2\\right]_1^3=c\\left(\\frac92-\\frac12\\right)=4c=1,\\qquad c=\\frac{1}{4}$$<br>'
     +'<b>Solution — (b).</b> Integrate $x/4$ over each event:'
     +'$$P(X\\le2)=\\int_1^2\\frac x4\\,dx=\\frac14\\left[\\frac{x^{2}}2\\right]_1^2=\\frac14\\cdot\\frac32=\\frac{3}{8}$$'
     +'$$P(X>2.5)=\\int_{2.5}^{3}\\frac x4\\,dx=\\frac18\\left[x^{2}\\right]_{2.5}^{3}=\\frac{9-6.25}{8}=\\frac{2.75}{8}=\\frac{11}{32}$$<br>'
     +'<b>Solution — (c).</b> For $1\\le x\\le3$:'
     +'$$F_X(x)=\\int_1^x\\frac u4\\,du=\\frac18\\left[u^{2}\\right]_1^x=\\frac{x^{2}-1}{8}$$'
     +'$$F_X(x)=\\begin{cases}0, & x<1\\\\ \\dfrac{x^{2}-1}{8}, & 1\\le x\\le3\\\\ 1, & x>3\\end{cases}$$'
     +'At the ends, $F_X(1)=0$ and $F_X(3)=\\tfrac{9-1}{8}=1$, so the pieces meet and $F_X$ has no jump.<br>'
     +'<b>Check.</b> From the CDF, $F_X(2)=\\tfrac{4-1}{8}=\\tfrac38$ and $1-F_X(2.5)=1-\\tfrac{5.25}{8}=\\tfrac{2.75}{8}$, as in (b). Also $\\tfrac{d}{dx}\\tfrac{x^{2}-1}{8}=\\tfrac x4$.',
  err:'In (a), integrating from $0$: $\\int_0^3cx\\,dx=\\tfrac92c$ gives $c=\\tfrac29$. The density is $0$ below $1$, so the integral starts at $1$.',
  figSol:()=>row(
    figPdf({ w:520, h:360, f:x=> x<1 || x>3 ? 0 : x/4, brk:[1,3], xr:[0,3.6], yr:[0,0.95], xticks:[0,1,2,2.5,3], yticks:[0,0.25,0.5,0.75],
      shade:[{a:1, b:2, key:'out'},{a:2.5, b:3, key:'h'}], legend:[['out','$P(X\\le2)=\\tfrac38$'],['h','$P(X>2.5)=\\tfrac{11}{32}$']], at:'tl' }),
    figCdfc({ w:520, h:360, F:x=> x<1 ? 0 : x>3 ? 1 : (x*x-1)/8, brk:[1,3], xr:[0,3.6], xticks:[0,1,2,2.5,3],
      yticks:[0,0.375,1], axes:{ytickfmt:tickNames([[0,'0'],[0.375,'3/8'],[1,'1']])},
      marks:[{x:2, key:'out'},{x:2.5, key:'h'}] })) },

{ id:'D4-14', module:'M4', type:'pdf', src:'YG P4.3.4',
  stem:'The amplitude $X$ of a received radio signal, in volts, has the Rayleigh PDF $f_X(x)=a^{2}x\\,e^{-a^{2}x^{2}/2}$ for $x\\ge0$, and $f_X(x)=0$ for $x<0$. Here $a=2$.',
  parts:['Find the CDF $F_X(x)$ for $x\\ge0$, using the substitution $u=a^{2}s^{2}/2$ in the integral of the PDF.',
         'Use (a) to show that the total area under $f_X$ is $1$.',
         'Find $P(0.5<X\\le1)$.',
         'Find the median of $X$.'],
  sol:'<b>Given.</b> With $a=2$, $f_X(x)=4x\\,e^{-2x^{2}}$ for $x\\ge0$, and $0$ for $x<0$.<br>'
     +'<b>Find.</b> $F_X$, the total area, $P(0.5<X\\le1)$ and the median.<br>'
     +'<b>Method.</b> The CDF integrates the PDF from $0$. The factor $4s$ is the derivative of $2s^{2}$, so the substitution $u=2s^{2}$ turns the integrand into $e^{-u}$.<br>'
     +'<b>Solution — (a).</b> With $a=2$ the substitution is $u=2s^{2}$, so $du=4s\\,ds$. The limits $s=0$ and $s=x$ become $u=0$ and $u=2x^{2}$:'
     +'$$\\begin{aligned}F_X(x)&=\\int_0^x4s\\,e^{-2s^{2}}\\,ds\\\\&=\\int_0^{2x^{2}}e^{-u}\\,du\\\\&=\\left[-e^{-u}\\right]_0^{2x^{2}}\\\\&=1-e^{-2x^{2}},\\qquad x\\ge0\\end{aligned}$$'
     +'For $x<0$, $F_X(x)=0$.<br>'
     +'<b>Solution — (b).</b> As $x\\to\\infty$, $e^{-2x^{2}}\\to0$, so $F_X(x)\\to1$. The total area under $f_X$ is $1$.<br>'
     +'<b>Solution — (c).</b> Use the interval rule with (a):'
     +'$$\\begin{aligned}P(0.5<X\\le1)&=F_X(1)-F_X(0.5)\\\\&=(1-e^{-2})-(1-e^{-0.5})\\\\&=e^{-0.5}-e^{-2}\\\\&\\approx0.6065-0.1353=0.4712\\end{aligned}$$<br>'
     +'<b>Solution — (d).</b> The median $m$ solves $F_X(m)=\\tfrac12$:'
     +'$$1-e^{-2m^{2}}=\\frac12,\\qquad e^{-2m^{2}}=\\frac12,\\qquad 2m^{2}=\\ln2$$'
     +'$m$ is positive, so take the positive root:'
     +'$$m=\\sqrt{\\frac{\\ln2}{2}}\\approx\\sqrt{0.3466}\\approx0.5887\\ \\text{V}$$<br>'
     +'<b>Check.</b> Differentiate (a): $\\tfrac{d}{dx}\\left(1-e^{-2x^{2}}\\right)=4x\\,e^{-2x^{2}}=f_X(x)$. Also $F_X(0)=1-e^{0}=0$, so the CDF meets $0$ at the left end.',
  err:'In (a), keeping the old limits $0$ and $x$ after the substitution. The new variable runs from $u=0$ to $u=2x^{2}$.',
  figSol:()=>row(
    figPdf({ w:520, h:360, f:x=> x<0 ? 0 : 4*x*Math.exp(-2*x*x), brk:[0], xr:[-0.3,2.2], yr:[0,1.6], xticks:[0,0.5,1,1.5,2], yticks:[0,0.5,1],
      shade:[{a:0.5, b:1, key:'out'}], extra:a=> mark(a, 0.5887, 1.45, 'm', 'mid', 'l'),
      legend:[['out','(c) $0.4712$'],['mid','(d) median $m$','dash']], at:'tr' }),
    figCdfc({ w:520, h:360, F:x=> x<0 ? 0 : 1-Math.exp(-2*x*x), brk:[0], xr:[-0.3,2.2], xticks:[0,0.5,1,1.5,2],
      marks:[{x:0.5, key:'h'},{x:1, key:'out'},{x:0.5887, key:'mid'}] })) },

{ id:'D4-15', module:'M4', type:'pdf', src:'YG P4.3.6',
  stem:'A random variable $X$ has the PDF $f_X(x)=a+bx$ for $0\\le x\\le2$, and $f_X(x)=0$ otherwise, where $a$ and $b$ are constants.',
  parts:['Find the conditions on $a$ and $b$ for $f_X$ to be a PDF.',
         'Find the CDF $F_X(x)$ for every real $x$, in terms of $a$ and $b$.',
         'Take $a=\\tfrac{1}{4}$. Find $b$, $E[X]$ and $P(X>1)$.'],
  sol:'<b>Given.</b> $f_X(x)=a+bx$ on $[0,2]$, and $0$ elsewhere.<br>'
     +'<b>Find.</b> The admissible $(a,b)$, the CDF, and for $a=\\tfrac14$ the value of $b$, $E[X]$ and $P(X>1)$.<br>'
     +'<b>Method.</b> A PDF has total area $1$ and is never negative. A straight line on $[0,2]$ is never negative exactly when it is not negative at both ends.<br>'
     +'<b>Solution — (a).</b> The area condition:'
     +'$$\\int_0^2(a+bx)\\,dx=\\left[ax+\\frac{bx^{2}}2\\right]_0^2=2a+2b=1,\\qquad b=\\frac12-a$$'
     +'The ends: $f_X(0)=a\\ge0$, and $f_X(2)=a+2b\\ge0$. Put $b=\\tfrac12-a$ into the second:'
     +'$$a+1-2a=1-a\\ge0,\\qquad a\\le1$$'
     +'So $f_X$ is a PDF exactly when $0\\le a\\le1$ and $b=\\tfrac12-a$.<br>'
     +'<b>Solution — (b).</b> For $0\\le x\\le2$:'
     +'$$F_X(x)=\\int_0^x(a+bu)\\,du=ax+\\frac{bx^{2}}2$$'
     +'and $F_X(x)=0$ for $x<0$, $F_X(x)=1$ for $x>2$. The pieces meet, since $F_X(2)=2a+2b=1$.<br>'
     +'<b>Solution — (c).</b> With $a=\\tfrac14$, $b=\\tfrac12-\\tfrac14=\\tfrac{1}{4}$, so $f_X(x)=\\tfrac{1+x}{4}$:'
     +'$$\\begin{aligned}E[X]&=\\int_0^2x\\cdot\\frac{1+x}4\\,dx\\\\&=\\frac14\\left[\\frac{x^{2}}2+\\frac{x^{3}}3\\right]_0^2\\\\&=\\frac14\\left(2+\\frac83\\right)=\\frac14\\cdot\\frac{14}{3}=\\frac{7}{6}\\approx1.167\\end{aligned}$$'
     +'$$P(X>1)=1-F_X(1)=1-\\left(\\frac14+\\frac18\\right)=\\frac{5}{8}$$<br>'
     +'<b>Check.</b> By area, $P(X>1)=\\tfrac14\\left[x+\\tfrac{x^{2}}2\\right]_1^2=\\tfrac14\\left(4-\\tfrac32\\right)=\\tfrac14\\cdot\\tfrac52=\\tfrac58$. The extreme case $a=0$ gives $f_X=\\tfrac x2$, with area $\\left[\\tfrac{x^{2}}4\\right]_0^2=1$. The case $a=1$ gives $f_X=1-\\tfrac x2$, with area $\\left[x-\\tfrac{x^{2}}4\\right]_0^2=2-1=1$.',
  err:'In (a), checking $a+bx\\ge0$ only at $x=0$. A line can turn negative inside the interval, so both ends must be checked: $a\\ge0$ and $a+2b\\ge0$.',
  figSol:()=>figPdf({ f:x=> x<0 || x>2 ? 0 : (1+x)/4, brk:[0,2], xr:[-0.4,2.6], yr:[0,1.25], xticks:[0,1,2], yticks:[0,0.25,0.5,0.75,1],
    shade:[{a:1, b:2, key:'out'}],
    extra:a=>{ a.poly([[0,0],[2,1]], { color:C.mid, dash:'6 4', width:1.6 }); a.poly([[0,1],[2,0]], { color:C.mid, dash:'6 4', width:1.6 });
      mark(a, 7/6, 1.12, 'E[X]=\\tfrac76', 'h', 'l'); },
    legend:[['out','(c) $P(X>1)=\\tfrac58$'],['mid','$a=0$ and $a=1$','dash']], at:'tr' }) },

{ id:'D4-16', module:'M4', type:'pdf', src:'YG P4.3.2',
  stem:'The time $X$, in minutes, that a printer needs to warm up has the CDF'
     +'$$F_X(x)=\\begin{cases}0, & x<0\\\\ \\dfrac{x(4-x)}{4}, & 0\\le x\\le2\\\\ 1, & x>2\\end{cases}$$',
  parts:['Find the PDF $f_X(x)$ for every real $x$.',
         'Sketch $f_X$, and check that its area is $1$.',
         'Find $P(X>1)$ from the CDF, and again as an area under the PDF.',
         'Find $P(0<X\\le0.1)$ from the CDF, and compare it with $f_X(0)\\times0.1$.'],
  sol:'<b>Given.</b> $F_X(x)=\\tfrac{4x-x^{2}}{4}$ on $[0,2]$, $0$ below and $1$ above.<br>'
     +'<b>Find.</b> $f_X$, its area, $P(X>1)$ two ways, and a short strip against its approximation.<br>'
     +'<b>Method.</b> The PDF is the slope of the CDF. For a short width $\\Delta$, $P(x<X\\le x+\\Delta)\\approx f_X(x)\\Delta$.<br>'
     +'<b>Solution — (a).</b> Differentiate the middle piece:'
     +'$$f_X(x)=\\frac{d}{dx}\\,\\frac{4x-x^{2}}4=\\frac{4-2x}4=\\frac{2-x}{2},\\qquad 0\\le x\\le2$$'
     +'and $f_X(x)=0$ outside $[0,2]$, where $F_X$ is constant.<br>'
     +'<b>Solution — (b).</b> The PDF falls in a straight line from $f_X(0)=1$ to $f_X(2)=0$. Its area is'
     +'$$\\int_0^2\\frac{2-x}{2}\\,dx=\\frac12\\left[2x-\\frac{x^{2}}2\\right]_0^2=\\frac12(4-2)=1$$<br>'
     +'<b>Solution — (c).</b> From the CDF:'
     +'$$P(X>1)=1-F_X(1)=1-\\frac{1\\cdot3}{4}=\\frac{1}{4}$$'
     +'As an area:'
     +'$$P(X>1)=\\int_1^2\\frac{2-x}{2}\\,dx=\\frac12\\left[2x-\\frac{x^{2}}2\\right]_1^2=\\frac12\\left(2-\\frac32\\right)=\\frac{1}{4}$$<br>'
     +'<b>Solution — (d).</b> From the CDF, with $F_X(0)=0$:'
     +'$$P(0<X\\le0.1)=F_X(0.1)=\\frac{0.1\\times3.9}{4}=0.0975$$'
     +'The approximation is $f_X(0)\\times0.1=1\\times0.1=0.1$. It is a little too large, because the density falls across the strip.<br>'
     +'<b>Check.</b> $F_X(2)=\\tfrac{2\\cdot2}{4}=1$, so the CDF meets $1$ at the right end. The strip gap is $0.1-0.0975=0.0025$, small next to $0.1$.',
  err:'Reading the density value $f_X(0)=1$ as $P(X=0)$. A density is probability per minute, and $P(X=0)=0$.',
  figSol:()=>figPdf({ f:x=> x<0 || x>2 ? 0 : (2-x)/2, brk:[0,2], xr:[-0.4,2.6], yr:[0,1.25], xticks:[0,1,2], yticks:[0,0.5,1],
    shade:[{a:0, b:0.1, key:'h'},{a:1, b:2, key:'out'}],
    legend:[['out','(c) $P(X>1)=\\tfrac14$'],['h','(d) strip, $0.0975$']], at:'tr' }) },

{ id:'D4-17', module:'M4', type:'mean', src:'YG P4.4.1',
  stem:'A random variable $X$ is uniform on $[-2,4]$, and $Y=h(X)=X^{2}$.',
  parts:['Find $E[X]$ and $\\operatorname{Var}[X]$.',
         'Find $h(E[X])$ and $E[h(X)]$. Are they equal?',
         'Find $E[Y^{2}]$ and $\\operatorname{Var}[Y]$.',
         'Find $P(Y\\le1)$.'],
  sol:'<b>Given.</b> $f_X(x)=\\tfrac16$ on $[-2,4]$, and $Y=X^{2}$.<br>'
     +'<b>Find.</b> The mean and the variance of $X$, $h(E[X])$ against $E[h(X)]$, the variance of $Y$, and $P(Y\\le1)$.<br>'
     +'<b>Method.</b> Every expected value is $E[g(X)]=\\int g(x)f_X(x)\\,dx$, so no density of $Y$ is needed. An event about $Y$ is rewritten as an event about $X$.<br>'
     +'<b>Solution — (a).</b> Integrate against the density $\\tfrac16$:'
     +'$$E[X]=\\int_{-2}^{4}\\frac x6\\,dx=\\frac16\\left[\\frac{x^{2}}2\\right]_{-2}^{4}=\\frac16(8-2)=1$$'
     +'$$E[X^{2}]=\\int_{-2}^{4}\\frac{x^{2}}6\\,dx=\\frac16\\left[\\frac{x^{3}}3\\right]_{-2}^{4}=\\frac16\\left(\\frac{64}{3}+\\frac{8}{3}\\right)=4$$'
     +'$$\\operatorname{Var}[X]=E[X^{2}]-(E[X])^{2}=4-1=3$$<br>'
     +'<b>Solution — (b).</b> $h(E[X])=1^{2}=1$, while $E[h(X)]=E[X^{2}]=4$. They are not equal. The gap is $4-1=3=\\operatorname{Var}[X]$.<br>'
     +'<b>Solution — (c).</b> $Y^{2}=X^{4}$, so'
     +'$$E[Y^{2}]=\\int_{-2}^{4}\\frac{x^{4}}6\\,dx=\\frac16\\left[\\frac{x^{5}}5\\right]_{-2}^{4}=\\frac16\\left(\\frac{1024}{5}+\\frac{32}{5}\\right)=\\frac{176}{5}=35.2$$'
     +'$$\\operatorname{Var}[Y]=E[Y^{2}]-(E[Y])^{2}=35.2-4^{2}=19.2$$<br>'
     +'<b>Solution — (d).</b> $X^{2}\\le1$ exactly when $-1\\le X\\le1$, an interval inside $[-2,4]$:'
     +'$$P(Y\\le1)=P(-1\\le X\\le1)=\\frac{2}{6}=\\frac{1}{3}$$<br>'
     +'<b>Check.</b> The uniform formulas give $E[X]=\\tfrac{-2+4}{2}=1$ and $\\operatorname{Var}[X]=\\tfrac{(4+2)^{2}}{12}=\\tfrac{36}{12}=3$, as in (a).',
  err:'In (b), taking $E[X^{2}]=(E[X])^{2}=1$. In general $E[h(X)]\\ne h(E[X])$. Here the two differ by $\\operatorname{Var}[X]=3$.',
  figSol:()=>row(
    figPdf({ w:520, h:360, f:unif(-2,4), brk:[-2,4], xr:[-3,5], yr:[0,0.28], xticks:[-2,-1,0,1,2,4], yticks:[0], shade:[{a:-1, b:1, key:'out'}],
      extra:a=>{ mark(a, 1, 0.24, 'E[X]=1', 'h', 'r');
        a.note(3, 1/6, '\\tfrac16', { tex:true, anchor:'middle', dy:-14, color:C.in, fs:15 }); }, legend:[['out','(d) $Y\\le1$']], at:'tl' }),
    figPdf({ w:520, h:360, f:x=> x<-2 || x>4 ? 0 : x*x/6, brk:[-2,4], xr:[-3,5], yr:[0,3.3], xticks:[-2,-1,0,1,2,4], yticks:[0,1,2,3],
      ylabel:'x^{2}f_X(x)', shade:[{a:-2, b:4, key:'out'}], legend:[['out','area $E[X^{2}]=4$']], at:'tl' })) },

{ id:'D4-18', module:'M4', type:'mean', src:'YG P4.4.4',
  stem:'A raindrop lands at a point spread evenly over a round plate of radius $4$ cm. Its distance $Y$ from the centre has the PDF $f_Y(y)=y/8$ for $0\\le y\\le4$, and $f_Y(y)=0$ otherwise.',
  parts:['Find $E[Y]$.',
         'Find $E[Y^{2}]$ and $\\operatorname{Var}[Y]$.',
         'Find the standard deviation $\\sigma_Y$.',
         'Find $P(\\mu_Y-\\sigma_Y\\le Y\\le\\mu_Y+\\sigma_Y)$.'],
  sol:'<b>Given.</b> $f_Y(y)=\\tfrac y8$ on $[0,4]$, and $0$ elsewhere.<br>'
     +'<b>Find.</b> $E[Y]$, $E[Y^{2}]$, $\\operatorname{Var}[Y]$, $\\sigma_Y$ and the probability within one standard deviation of the mean.<br>'
     +'<b>Method.</b> The moments are integrals against the PDF. The last probability is an area, read from the CDF $F_Y(y)=y^{2}/16$ on $[0,4]$.<br>'
     +'<b>Solution — (a).</b> Weight $y$ by the density:'
     +'$$E[Y]=\\int_0^4y\\cdot\\frac y8\\,dy=\\frac18\\left[\\frac{y^{3}}3\\right]_0^4=\\frac18\\cdot\\frac{64}{3}=\\frac{8}{3}\\approx2.667$$<br>'
     +'<b>Solution — (b).</b> The second moment, then the shortcut:'
     +'$$E[Y^{2}]=\\int_0^4y^{2}\\cdot\\frac y8\\,dy=\\frac18\\left[\\frac{y^{4}}4\\right]_0^4=\\frac18\\cdot64=8$$'
     +'$$\\operatorname{Var}[Y]=8-\\left(\\frac83\\right)^{2}=\\frac{72}{9}-\\frac{64}{9}=\\frac{8}{9}$$<br>'
     +'<b>Solution — (c).</b> Take the square root:'
     +'$$\\sigma_Y=\\sqrt{\\frac89}=\\frac{2\\sqrt2}{3}\\approx0.9428\\ \\text{cm}$$<br>'
     +'<b>Solution — (d).</b> The CDF on $[0,4]$ is $F_Y(y)=\\int_0^y\\tfrac v8\\,dv=\\tfrac{y^{2}}{16}$. The ends $\\mu_Y\\pm\\sigma_Y\\approx2.667\\pm0.9428$ lie inside $[0,4]$. Use $p^{2}-q^{2}=(p+q)(p-q)$:'
     +'$$\\begin{aligned}P(|Y-\\mu_Y|\\le\\sigma_Y)&=\\frac{(\\mu_Y+\\sigma_Y)^{2}-(\\mu_Y-\\sigma_Y)^{2}}{16}\\\\&=\\frac{4\\mu_Y\\sigma_Y}{16}=\\frac{1}{4}\\cdot\\frac83\\cdot\\frac{2\\sqrt2}{3}\\\\&=\\frac{4\\sqrt2}{9}\\approx0.6285\\end{aligned}$$<br>'
     +'<b>Check.</b> The density has area $\\tfrac18\\left[\\tfrac{y^{2}}2\\right]_0^4=\\tfrac18\\cdot8=1$. The mean $\\tfrac83$ lies right of the middle $2$, because the density grows to the right.',
  err:'In (b), writing $\\operatorname{Var}[Y]=E[Y^{2}]-E[Y]=8-\\tfrac83$. The shortcut subtracts the square of the mean, $\\left(\\tfrac83\\right)^{2}=\\tfrac{64}{9}$.',
  figSol:()=>figPdf({ f:y=> y<0 || y>4 ? 0 : y/8, brk:[0,4], xr:[-0.5,4.6], yr:[0,0.66], xticks:[0,1,2,3,4], yticks:[0,0.25,0.5],
    xlabel:'y\\ (\\text{cm})', ylabel:'f_Y(y)', shade:[{a:8/3-Math.sqrt(8/9), b:8/3+Math.sqrt(8/9), key:'out'}],
    extra:a=> mark(a, 8/3, 0.6, '\\mu_Y=\\tfrac83', 'h', 'l'),
    legend:[['out','(d) $0.6285$ within $\\sigma_Y$']], at:'tl' }) },

{ id:'D4-19', module:'M4', type:'mean', src:'YG P4.4.6',
  stem:'The tracking error $V$ of an antenna, in degrees, has the CDF'
     +'$$F_V(v)=\\begin{cases}0, & v<-2\\\\ \\dfrac{(v+2)^{2}}{25}, & -2\\le v\\le3\\\\ 1, & v>3\\end{cases}$$',
  parts:['Find the PDF $f_V(v)$.',
         'Find $E[V]$.',
         'Find $\\operatorname{Var}[V]$.',
         'Find the third moment $E[V^{3}]$.'],
  sol:'<b>Given.</b> $F_V(v)=\\tfrac{(v+2)^{2}}{25}$ on $[-2,3]$, $0$ below and $1$ above.<br>'
     +'<b>Find.</b> $f_V$, $E[V]$, $\\operatorname{Var}[V]$ and $E[V^{3}]$.<br>'
     +'<b>Method.</b> Differentiate the CDF to get the PDF, then integrate $v^{n}f_V(v)$ for each moment. Expand $v^{n}(v+2)$ before integrating.<br>'
     +'<b>Solution — (a).</b> Differentiate the middle piece:'
     +'$$f_V(v)=\\frac{2(v+2)}{25},\\qquad -2\\le v\\le3$$'
     +'and $f_V(v)=0$ elsewhere.<br>'
     +'<b>Solution — (b).</b> Expand $v(v+2)=v^{2}+2v$:'
     +'$$\\begin{aligned}E[V]&=\\frac{2}{25}\\int_{-2}^{3}(v^{2}+2v)\\,dv\\\\&=\\frac{2}{25}\\left[\\frac{v^{3}}3+v^{2}\\right]_{-2}^{3}\\\\&=\\frac{2}{25}\\left(18-\\frac43\\right)=\\frac{2}{25}\\cdot\\frac{50}{3}=\\frac{4}{3}\\end{aligned}$$<br>'
     +'<b>Solution — (c).</b> Expand $v^{2}(v+2)=v^{3}+2v^{2}$:'
     +'$$\\begin{aligned}E[V^{2}]&=\\frac{2}{25}\\left[\\frac{v^{4}}4+\\frac{2v^{3}}3\\right]_{-2}^{3}\\\\&=\\frac{2}{25}\\left(\\frac{153}{4}+\\frac43\\right)\\\\&=\\frac{2}{25}\\cdot\\frac{475}{12}=\\frac{19}{6}\\end{aligned}$$'
     +'$$\\operatorname{Var}[V]=\\frac{19}{6}-\\left(\\frac43\\right)^{2}=\\frac{57}{18}-\\frac{32}{18}=\\frac{25}{18}\\approx1.389$$<br>'
     +'<b>Solution — (d).</b> Expand $v^{3}(v+2)=v^{4}+2v^{3}$:'
     +'$$\\begin{aligned}E[V^{3}]&=\\frac{2}{25}\\left[\\frac{v^{5}}5+\\frac{v^{4}}2\\right]_{-2}^{3}\\\\&=\\frac{2}{25}\\left(\\frac{891}{10}-\\frac{16}{10}\\right)\\\\&=\\frac{2}{25}\\cdot\\frac{175}{2}=7\\end{aligned}$$<br>'
     +'<b>Check.</b> The PDF has area $F_V(3)-F_V(-2)=\\tfrac{25}{25}-0=1$. For the mean, substitute $u=v+2$, with new limits $0$ and $5$: $E[V+2]=\\tfrac{2}{25}\\int_0^5u^{2}\\,du=\\tfrac{2}{25}\\cdot\\tfrac{125}{3}=\\tfrac{10}{3}$. Then $E[V]=\\tfrac{10}{3}-2=\\tfrac43$.',
  err:'In (d), cubing the mean: $(E[V])^{3}=\\tfrac{64}{27}$. A third moment is the integral $\\int v^{3}f_V(v)\\,dv$.',
  figSol:()=>row(
    figCdfc({ w:520, h:360, F:v=> v<-2 ? 0 : v>3 ? 1 : (v+2)*(v+2)/25, brk:[-2,3], xr:[-3,4], xticks:[-2,-1,0,1,2,3],
      xlabel:'v', ylabel:'F_V(v)', marks:[{x:4/3, key:'h'}], legend:[['h','$\\mu_V=\\tfrac43$']], at:'tl' }),
    figPdf({ w:520, h:360, f:v=> v<-2 || v>3 ? 0 : 2*(v+2)/25, brk:[-2,3], xr:[-3,4], yr:[0,0.55], xticks:[-2,-1,0,1,2,3], yticks:[0,0.2,0.4],
      xlabel:'v', ylabel:'f_V(v)',
      extra:a=>{ const m = 4/3, s = Math.sqrt(25/18);
        mark(a, m, 0.48, '\\mu_V', 'h', 'l');
        a.span(m-s, m+s, 0.08, '\\pm\\sigma_V', { tex:true, color:C.out, fs:15 }); },
      legend:[['out','$\\sigma_V\\approx1.179$']], at:'tl' })) },

{ id:'D4-20', module:'M4', type:'mean', src:'YG Quiz 4.4',
  stem:'The offset $Y$ of a laser spot from a target line, in mm, has the PDF $f_Y(y)=c\\,y^{2}$ for $-2\\le y\\le2$, and $f_Y(y)=0$ otherwise.',
  parts:['Find the constant $c$.',
         'Find $E[Y]$ without evaluating an integral.',
         'Find $E[Y^{2}]$ and $\\operatorname{Var}[Y]$.',
         'Find $\\sigma_Y$ and $P(|Y|\\le\\sigma_Y)$.'],
  sol:'<b>Given.</b> $f_Y(y)=cy^{2}$ on $[-2,2]$, and $0$ elsewhere.<br>'
     +'<b>Find.</b> $c$, $E[Y]$, $E[Y^{2}]$, $\\operatorname{Var}[Y]$, $\\sigma_Y$ and $P(|Y|\\le\\sigma_Y)$.<br>'
     +'<b>Method.</b> The total area fixes $c$. The density is symmetric about $0$, so it balances at $0$. The rest are integrals of powers of $y$.<br>'
     +'<b>Solution — (a).</b> Set the area to $1$:'
     +'$$\\int_{-2}^{2}cy^{2}\\,dy=c\\left[\\frac{y^{3}}3\\right]_{-2}^{2}=c\\cdot\\frac{16}{3}=1,\\qquad c=\\frac{3}{16}$$<br>'
     +'<b>Solution — (b).</b> $f_Y(-y)=f_Y(y)$, so the density is symmetric about $0$ and balances there: $E[Y]=0$.<br>'
     +'<b>Solution — (c).</b> The second moment:'
     +'$$E[Y^{2}]=\\int_{-2}^{2}y^{2}\\cdot\\frac{3}{16}y^{2}\\,dy=\\frac{3}{16}\\left[\\frac{y^{5}}5\\right]_{-2}^{2}=\\frac{3}{16}\\cdot\\frac{64}{5}=\\frac{12}{5}$$'
     +'$$\\operatorname{Var}[Y]=E[Y^{2}]-0^{2}=\\frac{12}{5}$$<br>'
     +'<b>Solution — (d).</b> $\\sigma_Y=\\sqrt{12/5}=\\sqrt{2.4}\\approx1.549$ mm, which is inside $[-2,2]$:'
     +'$$\\begin{aligned}P(|Y|\\le\\sigma_Y)&=\\int_{-\\sigma_Y}^{\\sigma_Y}\\frac{3}{16}y^{2}\\,dy=\\frac{3}{16}\\left[\\frac{y^{3}}3\\right]_{-\\sigma_Y}^{\\sigma_Y}\\\\&=\\frac{\\sigma_Y^{3}}{8}=\\frac{2.4^{3/2}}{8}\\approx0.4648\\end{aligned}$$<br>'
     +'<b>Check.</b> The integral for the mean is $\\tfrac{3}{16}\\left[\\tfrac{y^{4}}4\\right]_{-2}^{2}=\\tfrac{3}{16}(4-4)=0$, as in (b). Most of the area lies near $\\pm2$, so less than half of it lies within $\\sigma_Y$ of the mean.',
  err:'In (d), expecting about $0.68$ within one standard deviation. That share is a Gaussian value and need not hold for other densities. Here most of the area lies near $\\pm2$.',
  figSol:()=>figPdf({ f:y=> Math.abs(y)>2 ? 0 : 3*y*y/16, brk:[-2,2], xr:[-2.6,2.6], yr:[0,0.95], xticks:[-2,-1,0,1,2], yticks:[0,0.25,0.5,0.75],
    xlabel:'y\\ (\\text{mm})', ylabel:'f_Y(y)', shade:[{a:-Math.sqrt(2.4), b:Math.sqrt(2.4), key:'out'}],
    legend:[['out','(d) $P(|Y|\\le\\sigma_Y)\\approx0.4648$']], at:'tr' }) },

{ id:'D4-21', module:'M4', type:'family', src:'YG P4.5.4',
  stem:'The gap $Y$ between two meteor detections, in minutes, is exponential with variance $16$.',
  parts:['Find $\\lambda$ and the PDF of $Y$.',
         'Find $E[Y^{2}]$, using the variance and not an integral.',
         'Find $P(Y>10)$.',
         'Find $P(2<Y\\le10)$.'],
  sol:'<b>Given.</b> $Y$ exponential $(\\lambda)$ with $\\operatorname{Var}[Y]=16$ min$^{2}$.<br>'
     +'<b>Find.</b> $\\lambda$, $f_Y$, $E[Y^{2}]$, $P(Y>10)$ and $P(2<Y\\le10)$.<br>'
     +'<b>Method.</b> The exponential family has $\\operatorname{Var}[Y]=1/\\lambda^{2}$ and $E[Y]=1/\\lambda$. Its tail is $P(Y>y)=e^{-\\lambda y}$.<br>'
     +'<b>Solution — (a).</b> Solve for the rate, with $\\lambda>0$:'
     +'$$\\frac{1}{\\lambda^{2}}=16,\\qquad \\lambda=\\frac{1}{4}\\ \\text{per minute}$$'
     +'$$f_Y(y)=\\frac14e^{-y/4},\\quad y\\ge0,\\qquad f_Y(y)=0,\\quad y<0$$<br>'
     +'<b>Solution — (b).</b> $E[Y]=1/\\lambda=4$. Rearrange the shortcut $\\operatorname{Var}[Y]=E[Y^{2}]-(E[Y])^{2}$:'
     +'$$E[Y^{2}]=\\operatorname{Var}[Y]+(E[Y])^{2}=16+4^{2}=32$$<br>'
     +'<b>Solution — (c).</b> Use the tail:'
     +'$$P(Y>10)=e^{-10/4}=e^{-2.5}\\approx0.08208$$<br>'
     +'<b>Solution — (d).</b> Take the difference of two tails:'
     +'$$\\begin{aligned}P(2<Y\\le10)&=P(Y>2)-P(Y>10)\\\\&=e^{-0.5}-e^{-2.5}\\\\&\\approx0.6065-0.08208=0.5244\\end{aligned}$$<br>'
     +'<b>Check.</b> From the CDF $F_Y(y)=1-e^{-y/4}$: $F_Y(10)-F_Y(2)=(1-e^{-2.5})-(1-e^{-0.5})$, the same as (d). The answers to (c) and (d) and $P(Y\\le2)=1-e^{-0.5}\\approx0.3935$ add to $1$.',
  err:'In (a), taking $\\lambda=16$ or $\\lambda=\\tfrac{1}{16}$. The variance is $1/\\lambda^{2}$, so $\\lambda=\\tfrac14$ per minute.',
  figSol:()=>figPdf({ f:expo(0.25), xr:[-1.5,22], yr:[0,0.3], xticks:[0,2,4,10,16,20], yticks:[0,0.1,0.2],
    xlabel:'y\\ (\\text{min})', ylabel:'f_Y(y)', shade:[{a:2, b:10, key:'h'},{a:10, b:22, key:'out'}],
    legend:[['h','(d) $0.5244$'],['out','(c) $0.08208$']], at:'tr' }) },

{ id:'D4-22', module:'M4', type:'family', src:'YG P4.5.9',
  stem:'The delay $U$ of a train, in minutes, is uniform on an interval $[a,b]$. Its mean is $6$ minutes, and $P(U>9)=\\tfrac15$.',
  parts:['Find $a$ and $b$.',
         'Find $P(U<4)$.',
         'Find $\\operatorname{Var}[U]$ and $\\sigma_U$.',
         'Find $P(|U-6|<2)$.'],
  sol:'<b>Given.</b> $U$ uniform on $[a,b]$, $E[U]=6$ and $P(U>9)=\\tfrac15$.<br>'
     +'<b>Find.</b> $a$, $b$, $P(U<4)$, $\\operatorname{Var}[U]$, $\\sigma_U$ and $P(|U-6|<2)$.<br>'
     +'<b>Method.</b> The mean is the midpoint, so write $a=6-w$ and $b=6+w$ with $w>0$. A probability is a length over $b-a=2w$.<br>'
     +'<b>Solution — (a).</b> The tail condition, with $9$ inside $[a,b]$:'
     +'$$P(U>9)=\\frac{(6+w)-9}{2w}=\\frac{w-3}{2w}=\\frac15$$'
     +'$$5(w-3)=2w,\\qquad 3w=15,\\qquad w=5$$'
     +'So $a=1$ and $b=11$. The point $9$ is inside $[1,11]$, as assumed.<br>'
     +'<b>Solution — (b).</b> Length over length:'
     +'$$P(U<4)=\\frac{4-1}{10}=\\frac{3}{10}$$<br>'
     +'<b>Solution — (c).</b> Use the uniform variance:'
     +'$$\\operatorname{Var}[U]=\\frac{(11-1)^{2}}{12}=\\frac{100}{12}=\\frac{25}{3}\\approx8.333,\\qquad \\sigma_U=\\sqrt{25/3}\\approx2.887$$<br>'
     +'<b>Solution — (d).</b> $|U-6|<2$ is the interval $4<U<8$, of length $4$:'
     +'$$P(|U-6|<2)=\\frac{4}{10}=\\frac{2}{5}$$<br>'
     +'<b>Check.</b> With $a=1$ and $b=11$: the midpoint is $\\tfrac{1+11}2=6$ and $P(U>9)=\\tfrac{11-9}{10}=\\tfrac15$, as given.',
  err:'In (a), setting $b-9=\\tfrac15$. A probability is a length divided by the whole length $b-a$.',
  figSol:()=>figPdf({ f:unif(1,11), brk:[1,11], xr:[-0.5,12.5], yr:[0,0.15], xticks:[1,4,6,8,9,11], yticks:[0,0.1],
    xlabel:'u\\ (\\text{min})', ylabel:'f_U(u)', axes:{ytickfmt:tickNames([[0,'0'],[0.1,'1/10']])},
    shade:[{a:1, b:4, key:'out'},{a:9, b:11, key:'h'}],
    legend:[['h','given: $\\tfrac15$'],['out','(b) $\\tfrac{3}{10}$']], at:'tr' }) },

{ id:'D4-23', module:'M4', type:'family', src:'YG P4.5.12',
  stem:'A uniform random variable $X$ has mean $2$ and variance $12$.',
  parts:['Find the ends $a<b$ of its range.',
         'Write its PDF and its CDF.',
         'Find $P(|X|<2)$.',
         'Find $P(X>E[X]+\\sigma_X)$.'],
  sol:'<b>Given.</b> $X$ uniform $(a,b)$ with $E[X]=2$ and $\\operatorname{Var}[X]=12$.<br>'
     +'<b>Find.</b> $a$, $b$, $f_X$, $F_X$, $P(|X|<2)$ and $P(X>E[X]+\\sigma_X)$.<br>'
     +'<b>Method.</b> $E[X]=\\tfrac{a+b}{2}$ gives the centre and $\\operatorname{Var}[X]=\\tfrac{(b-a)^{2}}{12}$ gives the length. A probability is then a length over $b-a$.<br>'
     +'<b>Solution — (a).</b> The length is positive:'
     +'$$\\frac{(b-a)^{2}}{12}=12,\\qquad (b-a)^{2}=144,\\qquad b-a=12$$'
     +'With $a+b=4$: $a=-4$ and $b=8$.<br>'
     +'<b>Solution — (b).</b> The density and the CDF:'
     +'$$f_X(x)=\\frac{1}{12},\\quad -4\\le x<8$$'
     +'$$F_X(x)=\\begin{cases}0, & x\\le-4\\\\ \\dfrac{x+4}{12}, & -4<x\\le8\\\\ 1, & x>8\\end{cases}$$<br>'
     +'<b>Solution — (c).</b> $|X|<2$ is $-2<X<2$, inside the range:'
     +'$$P(|X|<2)=\\frac{2-(-2)}{12}=\\frac{4}{12}=\\frac{1}{3}$$<br>'
     +'<b>Solution — (d).</b> $\\sigma_X=\\sqrt{12}=2\\sqrt3\\approx3.464$, so $E[X]+\\sigma_X\\approx5.464$, inside the range:'
     +'$$P(X>2+2\\sqrt3)=\\frac{8-2-2\\sqrt3}{12}=\\frac{3-\\sqrt3}{6}\\approx0.2113$$<br>'
     +'<b>Check.</b> $\\tfrac{-4+8}{2}=2$ and $\\tfrac{(8+4)^{2}}{12}=12$. From the CDF, $1-F_X(5.464)=1-\\tfrac{9.464}{12}=\\tfrac{2.536}{12}\\approx0.2113$.',
  err:'In (d), adding the variance in place of the standard deviation: $2+12=14$ lies beyond $b=8$ and gives probability $0$. The standard deviation is $\\sqrt{12}\\approx3.464$.',
  figSol:()=>figPdf({ f:unif(-4,8), brk:[-4,8], xr:[-5.5,9.5], yr:[0,0.125], xticks:[-4,-2,0,2,5.464,8], yticks:[0],
    axes:{xtickfmt:v=> v===5.464 ? '5.464' : String(v)},
    extra:a=> a.note(-3, 1/12, 'f_X=\\tfrac{1}{12}', { tex:true, anchor:'start', dy:-14, color:C.in, fs:15 }),
    shade:[{a:-2, b:2, key:'h'},{a:2+2*Math.sqrt(3), b:8, key:'out'}],
    legend:[['h','(c) $\\tfrac13$'],['out','(d) $0.2113$']], at:'tr' }) },

{ id:'D4-24', module:'M4', type:'family', src:'YG P4.5.15',
  stem:'The length $T$ of a phone call, in minutes, is exponential with mean $5$ minutes. Plan A charges $0.40$ euro a minute for the exact length of the call. Plan B charges $1.00$ euro for a call of up to $5$ minutes, and $0.50$ euro a minute for the time beyond $5$ minutes. Write $(T-s)^{+}$ for $T-s$ when $T>s$ and $0$ otherwise.',
  parts:['Find the expected cost of a call under plan A.',
         'For $s\\ge0$, show that $E[(T-s)^{+}]=P(T>s)/\\lambda$. Use the substitution $u=t-s$.',
         'Find the expected cost of a call under plan B.',
         'Which plan is cheaper on average? Explain the result of (b) with the memoryless property.'],
  sol:'<b>Given.</b> $T$ exponential with $\\lambda=\\tfrac15$ per minute. Cost A is $0.40\\,T$, and cost B is $1.00+0.50\\,(T-5)^{+}$.<br>'
     +'<b>Find.</b> Both expected costs, the formula for $E[(T-s)^{+}]$, and the cheaper plan.<br>'
     +'<b>Method.</b> Expected values are linear, so each cost needs one expected value. $E[(T-s)^{+}]$ is $E[g(T)]$ with $g(t)=(t-s)^{+}$, which is $0$ for $t\\le s$.<br>'
     +'<b>Solution — (a).</b> $E[T]=1/\\lambda=5$, so'
     +'$$E[0.40\\,T]=0.40\\times5=2.00\\ \\text{euro}$$<br>'
     +'<b>Solution — (b).</b> The integrand is $0$ for $t<s$, so the integral starts at $s$:'
     +'$$E[(T-s)^{+}]=\\int_s^{\\infty}(t-s)\\,\\lambda e^{-\\lambda t}\\,dt$$'
     +'Substitute $u=t-s$, so $t=u+s$ and $dt=du$. The limits $t=s$ and $t\\to\\infty$ become $u=0$ and $u\\to\\infty$:'
     +'$$\\begin{aligned}E[(T-s)^{+}]&=\\int_0^{\\infty}u\\,\\lambda e^{-\\lambda(u+s)}\\,du\\\\&=e^{-\\lambda s}\\int_0^{\\infty}u\\,\\lambda e^{-\\lambda u}\\,du\\end{aligned}$$'
     +'The last integral is the mean of an exponential $(\\lambda)$ variable, $1/\\lambda$. With $P(T>s)=e^{-\\lambda s}$:'
     +'$$E[(T-s)^{+}]=\\frac{e^{-\\lambda s}}{\\lambda}=\\frac{P(T>s)}{\\lambda}$$<br>'
     +'<b>Solution — (c).</b> Take $s=5$ and $\\lambda=\\tfrac15$:'
     +'$$E[(T-5)^{+}]=5e^{-1}\\approx1.839$$'
     +'$$E[1.00+0.50\\,(T-5)^{+}]=1.00+0.50\\times5e^{-1}=1+2.5e^{-1}\\approx1.920\\ \\text{euro}$$<br>'
     +'<b>Solution — (d).</b> Plan B is cheaper on average, by about $2.00-1.920=0.080$ euro a call. By the memoryless property, a call that has passed $5$ minutes goes on for a further exponential time with mean $5$. That extra time is used only with probability $P(T>5)$, which gives (b).<br>'
     +'<b>Check.</b> With $s=0$, (b) gives $E[T^{+}]=E[T]=P(T>0)/\\lambda=5$, as it must. The probability of a call beyond $5$ minutes is $e^{-1}\\approx0.3679$.',
  err:'In (c), charging $0.50$ euro a minute for the whole call once it passes $5$ minutes. Plan B charges only for the time beyond $5$ minutes, $(T-5)^{+}$.',
  figSol:()=>row(
    figPdf({ w:520, h:360, f:expo(0.2), xr:[-1,32], yr:[0,0.27], xticks:[0,5,10,20,30], yticks:[0,0.1,0.2],
      xlabel:'t\\ (\\text{min})', ylabel:'f_T(t)', shade:[{a:5, b:32, key:'h'}],
      legend:[['h','$P(T>5)=e^{-1}$']], at:'tr' }),
    figPdf({ w:520, h:360, f:t=> t<5 ? 0 : (t-5)*0.2*Math.exp(-0.2*t), brk:[5], xr:[-1,32], yr:[0,0.17], xticks:[0,5,10,20,30], yticks:[0,0.05,0.1,0.15],
      xlabel:'t\\ (\\text{min})', ylabel:'(t-5)^{+}f_T(t)', shade:[{a:5, b:32, key:'out'}],
      legend:[['out','area $5e^{-1}\\approx1.839$']], at:'tr' })) },

{ id:'D4-25', module:'M4', type:'family', src:'YG P4.5.5',
  stem:'The connection delay $Y$ of a network, in milliseconds, is exponential with $\\lambda=0.4$ per ms.',
  parts:['Find $E[Y]$ and $P(Y>E[Y])$.',
         'Find $P(Y>2E[Y])$.',
         'Find $P(E[Y]<Y\\le2E[Y])$.',
         'Find the median of $Y$, and compare it with $E[Y]$.'],
  sol:'<b>Given.</b> $Y$ exponential with $\\lambda=0.4$ per ms.<br>'
     +'<b>Find.</b> $E[Y]$, two tail probabilities, the probability between them, and the median.<br>'
     +'<b>Method.</b> $E[Y]=1/\\lambda$ and $P(Y>y)=e^{-\\lambda y}$. The median solves $F_Y(m)=\\tfrac12$.<br>'
     +'<b>Solution — (a).</b> The mean is $E[Y]=1/0.4=2.5$ ms, and'
     +'$$P(Y>2.5)=e^{-0.4\\times2.5}=e^{-1}\\approx0.3679$$<br>'
     +'<b>Solution — (b).</b> Twice the mean is $5$ ms:'
     +'$$P(Y>5)=e^{-0.4\\times5}=e^{-2}\\approx0.1353$$<br>'
     +'<b>Solution — (c).</b> Take the difference of the two tails:'
     +'$$P(2.5<Y\\le5)=e^{-1}-e^{-2}\\approx0.2325$$<br>'
     +'<b>Solution — (d).</b> Solve $F_Y(m)=\\tfrac12$:'
     +'$$1-e^{-0.4m}=\\frac12,\\qquad m=\\frac{\\ln2}{0.4}=2.5\\ln2\\approx1.733\\ \\text{ms}$$'
     +'The median is below the mean $2.5$ ms. The long right tail pulls the mean up.<br>'
     +'<b>Check.</b> In (a) and (b), $\\lambda E[Y]=1$ for every rate, so these answers do not depend on $\\lambda$. The median gives $F_Y(1.733)=1-e^{-0.4\\times1.733}\\approx1-0.5000=0.5$.',
  err:'In (a), expecting $P(Y>E[Y])=\\tfrac12$. That holds for a symmetric density. The exponential has a long right tail, so its mean lies above its median.',
  figSol:()=>figPdf({ f:expo(0.4), xr:[-0.5,8.5], yr:[0,0.5], xticks:[0,1.733,2.5,5,7.5], yticks:[0,0.2,0.4],
    xlabel:'y\\ (\\text{ms})', ylabel:'f_Y(y)', axes:{xtickfmt:v=> v===1.733 ? 'm' : String(v)},
    shade:[{a:2.5, b:5, key:'out'},{a:5, b:8.5, key:'h'}],
    extra:a=> a.vline(1.733, { color:C.mid, dash:'5 4', width:1.6, opacity:1 }),
    legend:[['out','(c) $0.2325$'],['h','(b) $0.1353$'],['mid','median $m$','dash']], at:'tr' }) },

{ id:'D4-26', module:'M4', type:'gauss', src:'YG P4.6.1',
  stem:'The daily high temperature $T$ in a town in May, in $^{\\circ}$C, is Gaussian with mean $22$ and standard deviation $4$. Use the table of $\\Phi(z)$, the CDF of the standard normal $Z$, and $Q(z)=P(Z>z)=1-\\Phi(z)$.',
  parts:['Find $P(T>28)$.',
         'Find $P(T<17)$.',
         'Find $P(20\\le T\\le25)$.'],
  sol:'<b>Given.</b> $T$ Gaussian with $\\mu=22$ and $\\sigma=4$.<br>'
     +'<b>Find.</b> Three probabilities.<br>'
     +'<b>Method.</b> Standardise with $z=(t-22)/4$, so that $F_T(t)=\\Phi(z)$. A negative $z$ is read with $\\Phi(-z)=1-\\Phi(z)$. An endpoint has probability $0$, so $<$ and $\\le$ give the same answer.<br>'
     +'<b>Solution — (a).</b> The value $28$ is $z=\\tfrac{28-22}{4}=1.5$:'
     +'$$P(T>28)=Q(1.5)=1-\\Phi(1.5)\\approx1-0.9332=0.0668$$<br>'
     +'<b>Solution — (b).</b> The value $17$ is $z=\\tfrac{17-22}{4}=-1.25$:'
     +'$$P(T<17)=\\Phi(-1.25)=1-\\Phi(1.25)\\approx1-0.8944=0.1056$$<br>'
     +'<b>Solution — (c).</b> The ends are $z=\\tfrac{20-22}{4}=-0.5$ and $z=\\tfrac{25-22}{4}=0.75$:'
     +'$$\\begin{aligned}P(20\\le T\\le25)&=\\Phi(0.75)-\\Phi(-0.5)\\\\&=\\Phi(0.75)-(1-\\Phi(0.5))\\\\&\\approx0.7734-(1-0.6915)\\\\&=0.7734-0.3085=0.4649\\end{aligned}$$'
     +'The exact value is $0.4648$. The table rounds each entry, and the last digit shows it.<br>'
     +'<b>Check.</b> The five pieces of the line add to $1$. The two pieces left over are $P(17<T<20)\\approx0.3085-0.1056=0.2029$ and $P(25<T<28)\\approx0.9332-0.7734=0.1598$. Then $0.0668+0.1056+0.4649+0.2029+0.1598=1.0000$.',
  err:'In (b), reading $\\Phi(-1.25)$ as $-\\Phi(1.25)$. A probability is never negative: $\\Phi(-1.25)=1-\\Phi(1.25)$.',
  figSol:()=>figPdf({ f:gauss(22,4), xr:[8,36], yr:[0,0.125], xticks:[10,14,17,20,22,25,28,30,34], yticks:[0,0.05,0.1],
    xlabel:'t\\ (^{\\circ}\\text{C})', ylabel:'f_T(t)',
    shade:[{a:8, b:17, key:'mid'},{a:20, b:25, key:'out'},{a:28, b:36, key:'h'}],
    legend:[['h','(a) $0.0668$'],['mid','(b) $0.1056$'],['out','(c) $0.4649$']], at:'tr' }) },

{ id:'D4-27', module:'M4', type:'gauss', src:'YG P4.6.4',
  stem:'A machine fills bags whose weight $W$, in grams, is Gaussian with standard deviation $8$. The mean $\\mu$ is not known, but $P(W\\le512)=0.9332$. Use the table of $\\Phi(z)$, the CDF of the standard normal $Z$, and $Q(z)=P(Z>z)=1-\\Phi(z)$.',
  parts:['Find the mean $\\mu$.',
         'Find $P(W<490)$.',
         'Find $P(490\\le W\\le512)$.'],
  sol:'<b>Given.</b> $W$ Gaussian with $\\sigma=8$ g and $P(W\\le512)=0.9332$.<br>'
     +'<b>Find.</b> $\\mu$, $P(W<490)$ and $P(490\\le W\\le512)$.<br>'
     +'<b>Method.</b> $P(W\\le512)=\\Phi\\left(\\tfrac{512-\\mu}{8}\\right)$. Read the $z$ with $\\Phi(z)=0.9332$ from the table. $\\Phi$ is strictly increasing, so that $z$ is the only one.<br>'
     +'<b>Solution — (a).</b> The table gives $\\Phi(1.5)\\approx0.9332$, so'
     +'$$\\frac{512-\\mu}{8}=1.5,\\qquad 512-\\mu=12,\\qquad \\mu=500\\ \\text{g}$$<br>'
     +'<b>Solution — (b).</b> The value $490$ is $z=\\tfrac{490-500}{8}=-1.25$:'
     +'$$P(W<490)=\\Phi(-1.25)=1-\\Phi(1.25)\\approx1-0.8944=0.1056$$<br>'
     +'<b>Solution — (c).</b> Subtract the two CDF values:'
     +'$$P(490\\le W\\le512)=\\Phi(1.5)-\\Phi(-1.25)\\approx0.9332-0.1056=0.8276$$'
     +'The exact value is $0.8275$. The table rounds each entry.<br>'
     +'<b>Check.</b> With $\\mu=500$, $P(W\\le512)=\\Phi\\left(\\tfrac{12}{8}\\right)=\\Phi(1.5)\\approx0.9332$, as given. Also $P(W>512)=Q(1.5)\\approx0.0668$, and $0.1056+0.8276+0.0668=1.0000$.',
  err:'In (a), solving $\\tfrac{512-\\mu}{8}=0.9332$. The number $0.9332$ is a value of $\\Phi$. First read $z=1.5$ from the table, then solve for $\\mu$.',
  figSol:()=>figPdf({ f:gauss(500,8), xr:[472,528], yr:[0,0.064], xticks:[476,484,490,500,512,524], yticks:[0,0.025,0.05],
    xlabel:'w\\ (\\text{g})', ylabel:'f_W(w)', shade:[{a:472, b:490, key:'mid'},{a:490, b:512, key:'out'}],
    extra:a=> mark(a, 512, 0.058, 'z=1.5', 'h', 'r'),
    legend:[['mid','(b) $0.1056$'],['out','(c) $0.8276$']], at:'tl' }) },

{ id:'D4-28', module:'M4', type:'gauss', src:'YG P4.6.6',
  stem:'The score $T$ on an aptitude test is Gaussian with mean $75$. Its variance is not known, but $P(T<69)=0.2266$. Use the table of $\\Phi(z)$, the CDF of the standard normal $Z$, and $Q(z)=P(Z>z)=1-\\Phi(z)$.',
  parts:['Find the standard deviation and the variance of $T$.',
         'Find $P(63<T\\le83)$.',
         'Find $P(T>87)$.'],
  sol:'<b>Given.</b> $T$ Gaussian with $\\mu=75$ and $P(T<69)=0.2266$.<br>'
     +'<b>Find.</b> $\\sigma$, $\\operatorname{Var}[T]$, $P(63<T\\le83)$ and $P(T>87)$.<br>'
     +'<b>Method.</b> $P(T<69)=\\Phi\\left(\\tfrac{69-75}{\\sigma}\\right)$. The value $0.2266$ is below $\\tfrac12$, so the $z$ is negative. Read it through $\\Phi(-z)=1-\\Phi(z)$.<br>'
     +'<b>Solution — (a).</b> $1-0.2266=0.7734$, and the table gives $\\Phi(0.75)\\approx0.7734$. So $\\Phi(-0.75)\\approx0.2266$, and'
     +'$$\\frac{69-75}{\\sigma}=-0.75,\\qquad \\sigma=\\frac{6}{0.75}=8,\\qquad \\operatorname{Var}[T]=64$$'
     +'This is the one positive solution, since $\\sigma>0$.<br>'
     +'<b>Solution — (b).</b> The ends are $z=\\tfrac{63-75}{8}=-1.5$ and $z=\\tfrac{83-75}{8}=1$:'
     +'$$\\begin{aligned}P(63<T\\le83)&=\\Phi(1)-\\Phi(-1.5)\\\\&=\\Phi(1)-(1-\\Phi(1.5))\\\\&\\approx0.8413-(1-0.9332)\\\\&=0.8413-0.0668=0.7745\\end{aligned}$$<br>'
     +'<b>Solution — (c).</b> The value $87$ is $z=\\tfrac{87-75}{8}=1.5$:'
     +'$$P(T>87)=Q(1.5)=1-\\Phi(1.5)\\approx1-0.9332=0.0668$$<br>'
     +'<b>Check.</b> With $\\sigma=8$, $P(T<69)=\\Phi\\left(-\\tfrac68\\right)=1-\\Phi(0.75)\\approx0.2266$, as given. The scores $63$ and $87$ lie $1.5\\sigma$ either side of the mean, so $P(T\\le63)=P(T>87)\\approx0.0668$.',
  err:'In (a), writing $\\tfrac{69-75}{\\sigma}=0.75$, which gives $\\sigma=-8$. The probability is below $\\tfrac12$, so $69$ lies below the mean and $z=-0.75$.',
  figSol:()=>figPdf({ f:gauss(75,8), xr:[45,105], yr:[0,0.064], xticks:[51,63,69,75,83,87,99], yticks:[0,0.025,0.05],
    xlabel:'t', ylabel:'f_T(t)', shade:[{a:63, b:83, key:'out'},{a:87, b:105, key:'mid'}],
    extra:a=> mark(a, 69, 0.058, 'z=-0.75', 'h', 'l'),
    legend:[['out','(b) $0.7745$'],['mid','(c) $0.0668$']], at:'tr' }) },

{ id:'D4-29', module:'M4', type:'gauss', src:'YG P4.6.9',
  stem:'The water level $L$ of a reservoir, in cm above a marker, is Gaussian with variance $100$ and median $30$. $Z$ is standard normal. Use the table of $\\Phi(z)$ for $z<3$, and the table of $Q(z)=P(Z>z)=1-\\Phi(z)$ for $z\\ge3$.',
  parts:['Find the mean and the standard deviation of $L$.',
         'Find $P(L>50)$.',
         'Find $P(L>62)$.',
         'Find $P(L<-12)$.'],
  sol:'<b>Given.</b> $L$ Gaussian with $\\operatorname{Var}[L]=100$ and median $30$.<br>'
     +'<b>Find.</b> $\\mu$, $\\sigma$, and three tail probabilities.<br>'
     +'<b>Method.</b> A Gaussian density is symmetric about its mean, so half of the probability lies on each side of $\\mu$. Tails beyond $z=3$ come from the table of $Q$.<br>'
     +'<b>Solution — (a).</b> By symmetry $P(L\\le\\mu)=\\tfrac12$, so the median is the mean: $\\mu=30$ cm. Then $\\sigma=\\sqrt{100}=10$ cm.<br>'
     +'<b>Solution — (b).</b> The value $50$ is $z=\\tfrac{50-30}{10}=2$:'
     +'$$P(L>50)=Q(2)=1-\\Phi(2)\\approx1-0.97725=0.02275$$<br>'
     +'<b>Solution — (c).</b> The value $62$ is $z=\\tfrac{62-30}{10}=3.2$, beyond the $\\Phi$ table:'
     +'$$P(L>62)=Q(3.2)\\approx6.87\\times10^{-4}$$<br>'
     +'<b>Solution — (d).</b> The value $-12$ is $z=\\tfrac{-12-30}{10}=-4.2$. By symmetry the left tail equals the right tail:'
     +'$$P(L<-12)=\\Phi(-4.2)=1-\\Phi(4.2)=Q(4.2)\\approx1.33\\times10^{-5}$$<br>'
     +'<b>Check.</b> The tails shrink as $z$ grows: $0.02275>0.000687>0.0000133$. Each tail is below $Q(2)$, since each $|z|$ exceeds $2$.',
  err:'In (a), taking $\\sigma=100$. The number $100$ is the variance, so $\\sigma=\\sqrt{100}=10$.',
  figSol:()=>figPdf({ f:gauss(30,10), xr:[-20,80], yr:[0,0.05], xticks:[-12,0,10,30,50,62,70], yticks:[0,0.02,0.04],
    xlabel:'\\ell\\ (\\text{cm})', ylabel:'f_L(\\ell)', shade:[{a:50, b:80, key:'out'}],
    extra:a=>{ mark(a, 62, 0.022, 'Q(3.2)', 'h', 'r'); mark(a, -12, 0.022, 'Q(4.2)', 'mid', 'r'); },
    legend:[['out','(b) $0.02275$']], at:'tr' }) },

{ id:'D4-30', module:'M4', type:'gauss', src:'YG P4.6.3',
  stem:'Four Gaussian random variables are given below, each with its mean and standard deviation. Use the table of $\\Phi(z)$, the CDF of the standard normal $Z$, and $Q(z)=P(Z>z)=1-\\Phi(z)$.',
  parts:['$X$ has mean $0$ and standard deviation $3$. Find $P(X\\le5.1)$.',
         '$Y$ has mean $4$ and standard deviation $0.5$. Find $P(3.2<Y\\le4.6)$.',
         '$W$ has mean $-2$ and standard deviation $4$. Find $P(W>0)$.',
         '$V$ has mean $\\mu$ and standard deviation $\\sigma$. Find $P(|V-\\mu|>1.5\\sigma)$, and say why the answer does not depend on $\\mu$ or $\\sigma$.'],
  sol:'<b>Given.</b> Four Gaussian random variables with stated means and standard deviations.<br>'
     +'<b>Find.</b> One probability for each.<br>'
     +'<b>Method.</b> Standardise each event with $z=(x-\\mu)/\\sigma$ and read $\\Phi$ from the table. Use $\\Phi(-z)=1-\\Phi(z)$ for a negative $z$.<br>'
     +'<b>Solution — (a).</b> The value $5.1$ is $z=\\tfrac{5.1-0}{3}=1.7$:'
     +'$$P(X\\le5.1)=\\Phi(1.7)\\approx0.9554$$<br>'
     +'<b>Solution — (b).</b> The ends are $z=\\tfrac{3.2-4}{0.5}=-1.6$ and $z=\\tfrac{4.6-4}{0.5}=1.2$:'
     +'$$\\begin{aligned}P(3.2<Y\\le4.6)&=\\Phi(1.2)-\\Phi(-1.6)\\\\&=\\Phi(1.2)-(1-\\Phi(1.6))\\\\&\\approx0.8849-(1-0.9452)\\\\&=0.8849-0.0548=0.8301\\end{aligned}$$<br>'
     +'<b>Solution — (c).</b> The value $0$ is $z=\\tfrac{0-(-2)}{4}=0.5$:'
     +'$$P(W>0)=Q(0.5)=1-\\Phi(0.5)\\approx1-0.6915=0.3085$$<br>'
     +'<b>Solution — (d).</b> Standardise: $|V-\\mu|>1.5\\sigma$ is the same event as $|Z|>1.5$ with $Z=(V-\\mu)/\\sigma$. The two tails are equal:'
     +'$$P(|V-\\mu|>1.5\\sigma)=2Q(1.5)=2(1-\\Phi(1.5))\\approx2(0.0668)=0.1336$$'
     +'Standardising removes $\\mu$ and divides the distance $1.5\\sigma$ by $\\sigma$, so neither parameter is left.<br>'
     +'<b>Check.</b> In (b), with $Q$: $1-Q(1.2)-Q(1.6)\\approx1-0.1151-0.0548=0.8301$. In (c), $W>0$ lies above the mean $-2$, so its probability is below $\\tfrac12$.',
  err:'In (b), standardising with the variance: $\\tfrac{4.6-4}{0.25}=2.4$. Divide by the standard deviation $0.5$, which gives $z=1.2$.',
  figSol:()=>{ const z = x=> Math.exp(-x*x/2)/Math.sqrt(2*Math.PI), Z = { xr:[-3.6,3.6], yr:[0,0.52], yticks:[0,0.2], xlabel:'z', ylabel:'f_Z(z)', w:520, h:300 };
    return row(
      figPdf(Object.assign({ f:z, xticks:[-3,0,1.7,3], shade:[{a:-3.6, b:1.7, key:'out'}], legend:[['out','(a) $0.9554$']], at:'tl' }, Z)),
      figPdf(Object.assign({ f:z, xticks:[-3,-1.6,0,1.2,3], shade:[{a:-1.6, b:1.2, key:'out'}], legend:[['out','(b) $0.8301$']], at:'tl' }, Z)))
    + row(
      figPdf(Object.assign({ f:z, xticks:[-3,0,0.5,3], shade:[{a:0.5, b:3.6, key:'out'}], legend:[['out','(c) $0.3085$']], at:'tl' }, Z)),
      figPdf(Object.assign({ f:z, xticks:[-3,-1.5,0,1.5,3], shade:[{a:-3.6, b:-1.5, key:'out'},{a:1.5, b:3.6, key:'out'}], legend:[['out','(d) $0.1336$']], at:'tl' }, Z))); } }

]);

/* ======================================================================
   The scene that carries them.
   ====================================================================== */
window.DRILL_M4 = [

{ id:'m4-drill', module:'M4', nav:'Module 4 · practice questions',
  title:'Module 4 — practice questions',
  objective:'Thirty open-ended questions with worked solutions on continuous random variables: CDFs, PDFs, expected values, the uniform and exponential families, and Gaussian probabilities.',
  keywords:'practice questions module 4 continuous random variable cdf pdf constant area quantile median expected value variance moment uniform exponential memoryless gaussian standard normal phi Q table',
  steps:0, blocks:[
  {t:'eyebrow', text:'Module 4 · Practice D4-01 … D4-30'},
  {t:'title', text:'Practice questions'},
  {t:'small', html:'Work each question before opening its solution. A probability is an area under the PDF or a rise of the CDF. A mean or a variance is an integral, and a Gaussian probability comes from the table after standardising.'},
  {t:'rule', short:true},
  {t:'drill', module:'M4'}
]}

];
})();
