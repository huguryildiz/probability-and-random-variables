/* ==========================================================================
   Module 7 — Conditional probability models, summary (Section 7.6).

   The chain of the module, the discrete and continuous forms side by side,
   the quick check, the recall deck and the projects. Every result here was
   stated in its own scene of Sections 7.1 to 7.5; nothing new is introduced.
   The scenes are appended to window.SCENES_M7.
   ========================================================================== */
(function(){
const P = PLOT, C = P.COL;
const { widen } = PFIG;

/* ---- 7.6 figure ------------------------------------------------------- */
/* The moves of the module as a chain of boxes, each with its sections. */
function figChain(){
  const it = [], bw = 330, bh = 46, x = 30, gap = 58, y0 = 14;
  const steps = [['\\text{An event }B\\text{ or a value }Y=y','7.1, 7.3, 7.4'],
                 ['\\text{The model cut to }B\\text{, or the slice at }y','7.1, 7.3, 7.4'],
                 ['\\text{Divided by }P(B)\\text{ or }f_Y(y)','7.1, 7.3, 7.4'],
                 ['E[X\\mid B]\\text{ or }E[X\\mid Y=y]','7.2, 7.5'],
                 ['\\text{Weighted back to }E[X]','7.2, 7.5']];
  steps.forEach(([nm,sec],i)=>{
    const y = y0 + i*gap;
    it.push({t:'box',x,y,w:bw,h:bh,label:'',color:i===0?C.h:null});
    it.push({t:'text',x:x+bw/2,y:y+bh/2+3,label:nm,fs:16,color:C.ink,tex:true});
    it.push({t:'text',x:x+bw+22,y:y+bh/2+3,label:'\\text{Section '+sec+'}',fs:14,anchor:'start',tex:true});
    if(i<steps.length-1) it.push({t:'arrow',x1:x+bw/2,y1:y+bh,x2:x+bw/2,y2:y+gap});
  });
  return widen(P.blocks({w:570,h:y0+(steps.length-1)*gap+bh+12,items:it}), 1.35);
}

const given = (key, html, choices, answer, why) => ({t:'note', kind:'def', head:'Given', html,
  ask:{key, choices, answer, why}});

const SC = [
/* ---------------------------------------------------------------- 7.6 ---- */
{ id:'m7-chain', module:'M7', nav:'From an event to a weighted mean', title:'From an event to a weighted mean',
  objective:'Follow one problem through the module: the event or the value, the cut model, the division, the conditional mean and the weights.',
  keywords:'summary chain cut and divide conditional model conditional mean weighted average iterated expectation',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 7 · Summary'},
  {t:'title', text:'From an event to a weighted mean'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figChain,
      caption:'The moves of the module, in the order a problem uses them. Each box names its sections.'}
  ], right:[
    {t:'note', kind:'def', head:'Method', html:'<ol class="steps"><li>Name the event $B$ or the value $Y=y$, and find $P(B)$ or $f_Y(y)$. It must be positive.</li><li>Cut the model to $B$, or take the slice at $y$.</li><li>Divide by the number from move 1.</li><li>Sum or integrate against the result for a conditional mean.</li></ol>'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'warn', head:'Check', html:'The conditional model adds or integrates to $1$. The conditional mean lies between the lower and upper ends of its support. Means of the cases average back to $E[X]$ only with their weights.'}]},
    {t:'reveal', at:2, items:[
      given('m7-chain', '$X$ uniform on $(0,1)$ and $B=\\{X<\\tfrac12\\}$.<div class="nsep"></div>$f_{X|B}(x)$ on $(0,\\tfrac12)$ is',
        ['$2$','$1$','$\\tfrac12$'], 0, '$f_X=1$ is divided by $P(B)=\\tfrac12$.')]}
  ]}
]},

{ id:'m7-formulas', module:'M7', nav:'Discrete and continuous side by side', title:'Discrete and continuous side by side',
  objective:'Collect the discrete and continuous forms of the module results.',
  keywords:'summary table formulas conditional pmf pdf given an event given a random variable conditional mean iterated expectation product rule',
  budget:'a reference table of the results of sections 7.1 to 7.5',
  slide:true, steps:0, blocks:[
  {t:'eyebrow', text:'Module 7 · Summary'},
  {t:'title', text:'Discrete and continuous side by side'},
  {t:'eq', label:'Given an event $B$ with $P(B)>0$', tex:'\\begin{array}{lll}&\\text{discrete}&\\text{continuous}\\\\[4pt]\\hline\\\\[-8pt]'
    +'\\text{model, }x\\in B&P_{X|B}(x)=\\dfrac{P_X(x)}{P(B)}&f_{X|B}(x)=\\dfrac{f_X(x)}{P(B)}\\\\[10pt]'
    +'\\text{two variables, }(x,y)\\in B&P_{X,Y|B}=\\dfrac{P_{X,Y}}{P(B)}&f_{X,Y|B}=\\dfrac{f_{X,Y}}{P(B)}\\\\[10pt]'
    +'\\text{mean}&E[X\\mid B]=\\sum_xx\\,P_{X|B}(x)&E[X\\mid B]=\\int x\\,f_{X|B}(x)\\,dx\\\\[8pt]'
    +'\\text{partition}&P_X(x)=\\sum_iP_{X|B_i}(x)P(B_i)&f_X(x)=\\sum_if_{X|B_i}(x)P(B_i)\\end{array}'},
  {t:'eq', label:'Given a value $Y=y$ with $P_Y(y)>0$ or $f_Y(y)>0$', tex:'\\begin{array}{lll}&\\text{discrete}&\\text{continuous}\\\\[4pt]\\hline\\\\[-8pt]'
    +'\\text{model}&P_{X|Y}(x\\mid y)=\\dfrac{P_{X,Y}(x,y)}{P_Y(y)}&f_{X|Y}(x\\mid y)=\\dfrac{f_{X,Y}(x,y)}{f_Y(y)}\\\\[10pt]'
    +'\\text{mean}&E[X\\mid Y=y]=\\sum_xx\\,P_{X|Y}(x\\mid y)&E[X\\mid Y=y]=\\int x\\,f_{X|Y}(x\\mid y)\\,dx\\\\[8pt]'
    +'\\text{product rule}&P_{X,Y}=P_{X|Y}\\,P_Y&f_{X,Y}=f_{X|Y}\\,f_Y=f_{Y|X}\\,f_X\\end{array}'},
  {t:'eq', label:'Weights', tex:'E[X]=\\sum_iE[X\\mid B_i]\\,P(B_i),\\qquad E\\big[E[X\\mid Y]\\big]=E[X],\\qquad \\operatorname{Var}[X\\mid B]=E[X^{2}\\mid B]-\\big(E[X\\mid B]\\big)^{2}'},
  {t:'note', kind:'warn', head:'Conditions', html:'The events $B_i$ form a partition with every $P(B_i)>0$. $X$ and $Y$ are independent if and only if $f_{X|Y}(x\\mid y)=f_X(x)$ for every $y$ with $f_Y(y)>0$.'}
]},

{ id:'m7-quick', module:'M7', nav:'Quick check', title:'Quick check',
  objective:'Check the module ideas with six short predictions.',
  keywords:'quick check predict conditional pmf conditional density conditional mean conditional variance independence iterated expectation',
  budget:'a set of six prediction cards. The questions carry no figure',
  slide:true, steps:0, blocks:[
  {t:'eyebrow', text:'Module 7 · Quick check'},
  {t:'title', text:'Quick check'},
  {t:'grid', cols:3, gap:'22px 20px', style:'flex:1;grid-auto-rows:1fr;padding-bottom:8px', items:[
    [{t:'note', kind:'def', head:'Cut a PMF', html:'$X$ is the score of a fair die. $P(X=5\\mid X>4)$ is',
      ask:{key:'m7-qc0', choices:['$\\tfrac12$','$\\tfrac16$','$\\tfrac13$'], answer:0,
        why:'$X>4$ keeps $5$ and $6$, and they are equally likely.'}}],
    [{t:'note', kind:'def', head:'Cut a density', html:'$X$ is uniform on $(0,1)$. For $0.8<x<1$, $f_{X|B}(x)$ with $B=\\{X>0.8\\}$ is',
      ask:{key:'m7-qc1', choices:['$5$','$1$','$0.2$'], answer:0,
        why:'$f_X=1$ is divided by $P(B)=0.2$.'}}],
    [{t:'note', kind:'def', head:'Conditional mean', html:'$X$ is uniform on $(0,6)$. $E[X\\mid X>4]$ is',
      ask:{key:'m7-qc2', choices:['$5$','$3$','$4$'], answer:0,
        why:'Given $X>4$, $X$ is uniform on $(4,6)$.'}}],
    [{t:'note', kind:'def', head:'Conditional variance', html:'$X$ is uniform on $(-2,2)$, so $\\operatorname{Var}[X]=\\tfrac43$. $\\operatorname{Var}[X\\mid\\lvert X\\rvert>1]$ is',
      ask:{key:'m7-qc3', choices:['$\\tfrac73$','$\\tfrac43$','$\\tfrac13$'], answer:0,
        why:'The mean stays $0$, and $E[X^{2}\\mid B]=\\int_1^2x^{2}\\,dx=\\tfrac73$: larger than $\\tfrac43$.'}}],
    [{t:'note', kind:'def', head:'Independence', html:'$X$ and $Y$ are independent. $f_{X|Y}(x\\mid y)$ is',
      ask:{key:'m7-qc4', choices:['$f_X(x)$','$f_{X,Y}(x,y)$','$f_Y(y)$'], answer:0,
        why:'$f_{X,Y}=f_Xf_Y$, divided by $f_Y(y)$.'}}],
    [{t:'note', kind:'def', head:'Iterated expectation', html:'$Y$ is uniform on $(0,2)$ and $E[X\\mid Y=y]=y$. $E[X]$ is',
      ask:{key:'m7-qc5', choices:['$1$','$2$','$\\tfrac12$'], answer:0,
        why:'$E[X]=E\\big[E[X\\mid Y]\\big]=E[Y]=1$.'}}]
  ]}
]},

{ id:'m7-synth', module:'M7', nav:'Summary', title:'Module 7 summary',
  objective:'Collect the results this module contributes to the rest of the course.',
  keywords:'summary conditional pmf pdf cdf partition theorem conditional mean variance joint event slice product rule iterated expectation recall',
  dark:true, steps:1, blocks:[
  {t:'eyebrow', text:'Module 7 · Summary'},
  {t:'title', text:'Module 7 summary'},
  {t:'raw', html:()=>RECALL.deck('m7', [
    {q:'How is the model of $X$ given an event $B$ found?', a:'Cut the model to $B$ and divide by $P(B)>0$. For an event about $X$ alone, $P_{X|B}(x)=P_X(x)/P(B)$ on $B$ and $0$ elsewhere.'},
    {q:'What is the conditional CDF?', a:'$F_{X|B}(x)=P(X\\le x\\mid B)$. For a continuous $X$, $f_{X|B}=dF_{X|B}/dx$.'},
    {q:'What is the partition theorem for a PMF?', a:'For a partition $B_1,\\dots,B_m$ with every $P(B_i)>0$, $P_X(x)=\\sum_iP_{X|B_i}(x)P(B_i)$. The PDF form is the same.'},
    {q:'How are the conditional mean and variance found?', a:'$E[X\\mid B]$ sums or integrates $x$ against the conditional model. $\\operatorname{Var}[X\\mid B]=E[X^{2}\\mid B]-(E[X\\mid B])^{2}$, and it can exceed $\\operatorname{Var}[X]$.'},
    {q:'What is the joint model given an event $B$?', a:'$f_{X,Y|B}=f_{X,Y}/P(B)$ on $B$ and $0$ elsewhere, and $P_{X,Y|B}$ likewise. $E[g(X,Y)\\mid B]$ integrates $g$ against it.'},
    {q:'Do independent $X$ and $Y$ stay independent given an event?', a:'Not always: an event such as $\\{X+Y>2\\}$ can make them dependent. An event about one variable alone keeps them independent.'},
    {q:'What is $f_{X|Y}(x\\mid y)$?', a:'The slice of the joint density at $Y=y$ divided by its area: $f_{X,Y}(x,y)/f_Y(y)$, for $f_Y(y)>0$.'},
    {q:'How is a joint model built from a conditional one?', a:'$f_{X,Y}(x,y)=f_{Y|X}(y\\mid x)f_X(x)=f_{X|Y}(x\\mid y)f_Y(y)$. Independence holds if and only if $f_{X|Y}=f_X$ for every $y$ with $f_Y(y)>0$.'},
    {q:'What is $E[X\\mid Y]$?', a:'$E[X\\mid Y=y]=\\int x\\,f_{X|Y}(x\\mid y)\\,dx$ is a function $g(y)$. $E[X\\mid Y]=g(Y)$ is a random variable.'},
    {q:'What is iterated expectation?', a:'$E\\big[E[X\\mid Y]\\big]=E[X]$: the conditional means weighted by $P_Y$ or $f_Y$. Also $E\\big[E[g(X)\\mid Y]\\big]=E[g(X)]$.'}
  ], {cols:2})}
]},

{ id:'m7-projects', module:'M7', nav:'Projects to try', title:'Projects to try',
  objective:'Offer three optional projects that use the module on simulated experiments.',
  keywords:'projects matlab python simulation kept draws memoryless mixture random rate conditional mean',
  dark:true, steps:0, blocks:[
  {t:'eyebrow', text:'Module 7 · Projects'},
  {t:'title', text:'Projects to try'},
  {t:'raw', html:()=>PROJECTS.deck('m7', [
    {title:'A gap that has already lasted',
     aim:'Simulate exponential gaps and compare the kept draws above a time with the conditional density.',
     learn:['A conditional model from kept draws.','Why the exponential density only moves.','A conditional mean from samples.'],
     steps:['Draw $10^{5}$ gaps of mean $8$ ms, each as $-8\\ln(1-U)$ with a fixed seed.',
            'Keep the gaps above $10$ ms.',
            'Compare the fraction of kept gaps above $16$ with $0.4724$, and their mean with $18$.',
            'Subtract $10$ from each kept gap and plot their histogram over $\\tfrac18e^{-u/8}$.'],
     look:'The histogram follows the original density. About $0.2865$ of the draws are kept.'},
    {title:'Defects from two shifts',
     aim:'Simulate a defect count whose shift is drawn first, and compare it with a binomial.',
     learn:['The partition theorem for a PMF.','Why a mixture of binomials is not binomial.','The mean and variance of a mixture.'],
     steps:['For each of $10^{5}$ samples, draw the shift: day with probability $0.6$, night with $0.4$.',
            'Draw four items, each defective with probability $0.1$ by day or $0.3$ by night.',
            'Compare the relative frequencies of $K$ with $P_K$ and with a binomial $(4,\\,0.18)$.',
            'Compare the sample mean with $0.72$ and the sample variance with $0.7056$ and $0.552$.'],
     look:'The frequencies follow $P_K$, not the binomial. The variance is near $0.7056$, above $0.552$.'},
    {title:'A random rate',
     aim:'Simulate an exponential whose rate is itself random, and compare its mean with iterated expectation.',
     learn:['A conditional model given a value.','Iterated expectation.','Why $E[X]$ is not $1/E[Y]$.'],
     steps:['Draw $10^{5}$ rates $Y$ uniform on $(1,3)$.',
            'For each rate, draw $X=-\\ln(1-U)/Y$.',
            'Compare the sample mean of $X$ with $\\tfrac12\\ln3\\approx0.5493$.',
            'Print $1/E[Y]=0.5$ beside it.'],
     look:'The sample mean is close to $0.5493$, above $0.5$.'}
  ])}
]}
];

window.SCENES_M7 = (window.SCENES_M7||[]).concat(SC);
})();
