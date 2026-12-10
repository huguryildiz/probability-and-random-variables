/* ==========================================================================
   COURSE CONTENT — the shared constants every other content file reads.

   This file holds what is true of the course as a whole: its identity, the
   module list the contents rail filters on, the notation glossary, the
   conventions fixed for the whole artifact, and the mark that tells this
   course's chapter numbers apart from the textbook's.

   Addresses and textbook anchors are not here. They are declared once in
   `89_sections.js` and derived onto the scenes at load time.
   ========================================================================== */
const CONTENT = {

  META: {
    course:'Probability and Random Variables',
    title:'Probability and Random Variables',
    version:'0.1',
    language:'Academic English',
    /* Each is stated once on the page, in the scene where it is first needed,
       and repeated here so the conventions panel can show it without the
       reader having to find that scene again. */
    conventions:{
      prob:'Probability is written $P(\\cdot)$ with round brackets. The textbook writes the same thing $P[\\cdot]$. Events are capital letters: $P(A)$, $P(A\\cup B)$.',
      cond:'P(A\\mid B)=\\frac{P(A\\cap B)}{P(B)}\\quad\\text{defined only when }P(B)>0',
      sets:'$A\\cup B$ is the union, $A\\cap B$ the intersection, $A^{c}$ the complement and $A-B$ the difference. $\\varnothing$ is the null event and $S$ the sample space.',
      numbers:'An exact answer is given as a fraction. A decimal answer is given to four significant figures.',
      expect:'The expected value and the variance are written with square brackets, $E[X]$ and $\\operatorname{Var}[X]$, as in the textbook. Probability keeps its round brackets.',
      gauss:'Gaussian $(\\mu,\\sigma)$: the second parameter $\\sigma$ is the standard deviation, as in the textbook. Many books write $N(\\mu,\\sigma^{2})$. $Q(z)=P(Z>z)=1-\\Phi(z)$.',
      corr:'The <b>correlation</b> is $r_{X,Y}=E[XY]$. The <b>correlation coefficient</b> is $\\rho_{X,Y}=\\operatorname{Cov}[X,Y]/(\\sigma_X\\sigma_Y)$. Uncorrelated means $\\operatorname{Cov}[X,Y]=0$; orthogonal means $r_{X,Y}=0$.',
      derived:'A derived random variable is called $W$, with range $S_W$ and model $P_W$, $F_W$, $f_W$. The CDF $F_W(w)=P(W\\le w)$ is written piece by piece in $w$, and the PDF is its derivative where it exists. The convolution is written $(f_X*f_Y)(w)$.',
      cond7:'Conditioning on an event is written $P_{X|B}$, $f_{X|B}$, $F_{X|B}$, $E[X\\mid B]$, $\\operatorname{Var}[X\\mid B]$ and $\\sigma_{X|B}$, defined when $P(B)>0$. Conditioning on a random variable is written $P_{X|Y}(x\\mid y)$, $f_{X|Y}(x\\mid y)$ and $E[X\\mid Y=y]$, defined where $P_Y(y)>0$ or $f_Y(y)>0$. $E[X\\mid Y]$ is the random variable $g(Y)$ with $g(y)=E[X\\mid Y=y]$.'
    }
  },

  MODULES: [
    { id:'M0', title:'Why Probability?' },
    { id:'M1', title:'Experiments, Models and Probabilities' },
    { id:'M2', title:'Sequential Experiments' },
    { id:'M3', title:'Discrete Random Variables' },
    { id:'M4', title:'Continuous Random Variables' },
    { id:'M5', title:'Multiple Random Variables' },
    { id:'M6', title:'Derived Random Variables' },
    { id:'M7', title:'Conditional Probability Models' }
  ],

  /* ---- the textbook mark ----
     The short form that prefixes every rendered anchor, and the full statement
     of what it points into. The full form is printed once, in the scene that
     introduces the convention, and nowhere else. An anchor is never rendered
     as a bare chapter number. */
  BOOKMARK:'YG',
  BOOKREF:'Yates and Goodman, <i>Probability and Stochastic Processes</i>, 3rd edition',

  /* On screen the mark is an open book rather than the letters. It is drawn
     here, once, as inline SVG in `currentColor`: the artifact is one offline
     file, so an icon cannot be fetched. In the printed notes the letters stay. */
  BOOKICON:
    '<svg class="ebicon" viewBox="0 0 16 16" width="11" height="11" aria-hidden="true" focusable="false">'
  + '<path d="M8 4.4C7.2 3.5 6 3 4.6 3H2v9.1h2.6c1.4 0 2.6.5 3.4 1.4" '
  + 'fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round"/>'
  + '<path d="M8 4.4C8.8 3.5 10 3 11.4 3H14v9.1h-2.6c-1.4 0-2.6.5-3.4 1.4" '
  + 'fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round"/>'
  + '<path d="M8 4.4v9.1" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>'
  + '</svg>',

  /* ---- notation glossary; every symbol defined once, linked from prose ----
     `go` names the scene where the symbol is introduced. Every symbol the
     course defines, in the order the course defines it. A symbol is never
     reused for a second meaning. */
  GLOSS: {
    /* Chapter 1 */
    S:{ s:'S,\\;s', d:'The sample space: the set of every outcome of an experiment. One outcome is written $s$.', go:'m1-experiment' },
    A:{ s:'A,\\;B,\\;C', d:'Events: subsets of $S$. An event occurs when the outcome of the experiment is in it.', go:'m1-events' },
    card:{ s:'|A|', d:'The number of outcomes in a finite event $A$.', go:'m1-equally' },
    null:{ s:'\\varnothing', d:'The null event, which contains no outcome and never occurs.', go:'m1-events' },
    cup:{ s:'A\\cup B,\\;A\\cap B', d:'Union (A or B or both) and intersection (A and B). The intersection is also written $AB$.', go:'m1-setops' },
    comp:{ s:'A^{c},\\;A-B', d:'Complement (not $A$) and difference (in $A$ but not in $B$), with $A-B=A\\cap B^{c}$.', go:'m1-setops' },
    P:{ s:'P(A)', d:'The probability of the event $A$, a number from $0$ to $1$ that obeys the three axioms.', go:'m1-axioms' },
    PAB:{ s:'P(A\\mid B)', d:'The conditional probability of $A$ given $B$: $P(A\\cap B)/P(B)$, defined when $P(B)>0$.', go:'m1-cond' },
    Bi:{ s:'B_1,\\dots,B_m', d:'A partition of $S$: mutually exclusive events whose union is $S$.', go:'m1-partition' },
    fact:{ s:'n!,\\;(n)_k', d:'$n!=n(n-1)\\cdots1$ orderings of $n$ distinct objects, and $(n)_k=n!/(n-k)!$ ordered samples of $k$ drawn without replacement.', go:'m2-perm' },
    binom:{ s:'\\binom{n}{k}', d:'"$n$ choose $k$": the number of ways to choose $k$ of $n$ distinct objects when the order does not count, $n!/(k!\\,(n-k)!)$.', go:'m2-comb' },
    multi:{ s:'\\binom{n}{n_0,\\dots,n_{m-1}}', d:'The multinomial coefficient: the number of length-$n$ sequences with $n_i$ copies of symbol $i$, $n!/(n_0!\\cdots n_{m-1}!)$.', go:'m2-multinom' },
    p:{ s:'p,\\;1-p', d:'The success and failure probabilities of one trial in a sequence of independent trials.', go:'m2-trials' },
    /* Chapter 3 */
    X:{ s:'X,\\;x', d:'A random variable: a function that gives each outcome $s$ a real number $X(s)$. A capital letter names the variable and a small letter one of its values.', go:'m3-rv' },
    SX:{ s:'S_X', d:'The range of $X$: the set of values $X$ can take.', go:'m3-range' },
    PX:{ s:'P_X(x)', d:'The probability mass function (PMF) of a discrete $X$: $P_X(x)=P(X=x)$ for every real $x$.', go:'m3-pmf' },
    alpha:{ s:'\\alpha', d:'The parameter of a Poisson random variable, the mean number of arrivals: $\\alpha=\\lambda T$ for a rate $\\lambda$ and an interval $T$.', go:'m3-poisson' },
    FX:{ s:'F_X(x)', d:'The cumulative distribution function (CDF): $F_X(x)=P(X\\le x)$ for every real $x$.', go:'m3-cdf' },
    EX:{ s:'E[X],\\;\\mu_X', d:'The expected value of $X$: $\\sum_{x\\in S_X}x\\,P_X(x)$.', go:'m3-mean' },
    gX:{ s:'Y=g(X)', d:'A derived random variable: the function $g$ applied to the value of $X$.', go:'m3-derived' },
    Var:{ s:'\\operatorname{Var}[X],\\;\\sigma_X', d:'The variance $E[(X-\\mu_X)^{2}]$ and the standard deviation $\\sigma_X=\\sqrt{\\operatorname{Var}[X]}$.', go:'m3-var' },
    fX:{ s:'f_X(x)', d:'The probability density function (PDF) of a continuous $X$: $f_X(x)=dF_X(x)/dx$. Probabilities are areas under it.', go:'m4-pdf' },
    Phi:{ s:'\\Phi(z)', d:'The CDF of the standard normal random variable $Z$, Gaussian $(0,1)$: $\\Phi(z)=P(Z\\le z)$, read from a table.', go:'m4-phi' },
    Q:{ s:'Q(z)', d:'The standard normal complementary CDF: $Q(z)=P(Z>z)=1-\\Phi(z)$.', go:'m4-phi' },
    /* Chapter 5 */
    FXY:{ s:'F_{X,Y}(x,y)', d:'The joint CDF of $X$ and $Y$: $P(X\\le x,\\,Y\\le y)$.', go:'m5-jcdf' },
    PXY:{ s:'P_{X,Y}(x,y)', d:'The joint PMF of discrete $X$ and $Y$: $P(X=x,\\,Y=y)$.', go:'m5-jpmf' },
    SXY:{ s:'S_{X,Y}', d:'The range of the pair: the points where the joint PMF or PDF is positive.', go:'m5-jpmf' },
    fXY:{ s:'f_{X,Y}(x,y)', d:'The joint PDF of continuous $X$ and $Y$. The probability of a region is its double integral over the region.', go:'m5-jpdf' },
    Eg2:{ s:'E[g(X,Y)]', d:'The expected value of a function of two variables: a double sum or double integral of $g$ times the joint PMF or PDF.', go:'m5-eg' },
    Cov:{ s:'\\operatorname{Cov}[X,Y]', d:'The covariance $E[(X-\\mu_X)(Y-\\mu_Y)]$. Zero covariance is called uncorrelated.', go:'m5-cov' },
    rXY:{ s:'r_{X,Y}', d:'The correlation $E[XY]$. Zero correlation is called orthogonal.', go:'m5-cov-short' },
    rho:{ s:'\\rho_{X,Y}', d:'The correlation coefficient $\\operatorname{Cov}[X,Y]/(\\sigma_X\\sigma_Y)$, defined when both variances are positive.', go:'m5-rho' },
    /* Chapter 6 */
    Wg:{ s:'W=g(X),\\;W=g(X,Y)', d:'A derived random variable: a function of one random variable or of a pair. Its range is $S_W$.', go:'m6-pmf2' },
    FW:{ s:'P_W(w),\\;F_W(w),\\;f_W(w)', d:'The PMF, CDF and PDF of the derived variable $W$. The CDF $F_W(w)=P(W\\le w)$ is found first; the PDF is its derivative.', go:'m6-cdf-method' },
    conv:{ s:'(f_X*f_Y)(w)', d:'The convolution $\\int f_X(w-y)f_Y(y)\\,dy$: the PDF of $X+Y$ for independent $X$ and $Y$. For integer-valued variables, the sum $\\sum_kP_X(k)P_Y(w-k)$.', go:'m6-conv' },
    /* Chapter 7 */
    PXB:{ s:'P_{X|B}(x),\\;f_{X|B}(x),\\;F_{X|B}(x)', d:'The conditional PMF, PDF and CDF of $X$ given an event $B$ with $P(B)>0$: the model cut down to $B$ and divided by $P(B)$.', go:'m7-event' },
    EXB:{ s:'E[X\\mid B],\\;\\operatorname{Var}[X\\mid B]', d:'The mean and variance of $X$ computed with the conditional model given $B$. The standard deviation is $\\sigma_{X|B}$.', go:'m7-ev-def' },
    PXgY:{ s:'P_{X|Y}(x\\mid y),\\;f_{X|Y}(x\\mid y)', d:'The model of $X$ given that $Y=y$: the joint model along $Y=y$ divided by $P_Y(y)$ or $f_Y(y)$.', go:'m7-by-rv' },
    EXY:{ s:'E[X\\mid Y=y],\\;E[X\\mid Y]', d:'The mean of $X$ given $Y=y$ is a function of $y$. Written with the random $Y$ in place of $y$ it is the random variable $E[X\\mid Y]$, and $E[E[X\\mid Y]]=E[X]$.', go:'m7-ev-given-rv' }
  },

  /* ---- practice questions: open-ended, in the form they are asked in ----
     DRILL holds the questions themselves, one flat array populated by the
     module drill files. DRILLTYPES holds, per module, the recurring question
     types those questions are drawn from: what each type asks for, the method
     that answers it, and the scene where that method is taught. */
  DRILL: [],
  DRILLTYPES: {}
};
