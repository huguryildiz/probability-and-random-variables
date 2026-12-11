/* ==========================================================================
   NUMBERING — the contents address of every scene, and its textbook anchor.

   Two independent things live here, and they answer different questions.

   The address (`sec`) says where a scene sits in this course: chapter, section,
   scene. The chapters are the ones the lecture notes already carry, so the
   artifact and the notes name the same material the same way.

   The anchor (`book`) says where the same material is developed at length in
   the course textbook. It is a reference and nothing more: no title, no
   sentence and no figure is taken from there.

   Both are declared once, here, and derived onto the scene objects at load
   time by `applyNumbering`. No scene file carries either field, so a
   renumbering is an edit to this file alone.

   In this course the chapter numbers and the textbook's agree, one module a
   chapter. The mark in `CONTENT.BOOKMARK` is still printed on every anchor, so
   an anchor always says which book it points into.
   ========================================================================== */
(function(){

/* ---- chapters ----------------------------------------------------------
   `flat:true` marks a chapter with no section level: its scenes are numbered
   two-part. Chapter 0 is the course opening, short enough that a section level
   would be an empty frame. */
CONTENT.CHAPTERS = [
  { n:'0', module:'M0', title:'Why probability?', flat:true },
  { n:'1', module:'M1', title:'Experiments, models and probabilities' },
  { n:'2', module:'M2', title:'Sequential experiments' },
  { n:'3', module:'M3', title:'Discrete random variables' },
  { n:'4', module:'M4', title:'Continuous random variables' },
  { n:'5', module:'M5', title:'Multiple random variables' },
  { n:'6', module:'M6', title:'Probability models of derived random variables' },
  { n:'7', module:'M7', title:'Conditional probability models' }
];

/* ---- sections ----------------------------------------------------------
   Per module, in scene order: the section number, its title, and the scene ids
   it holds. A laboratory is listed inside the section whose material it
   exercises but takes a laboratory number rather than an ordinal, so the
   ordinals of the teaching scenes around it stay unbroken.

   A flat chapter lists its scenes under a single entry with no title. The
   artifact cover is deliberately absent: it takes no address. A chapter whose
   scenes are not written yet lists no sections. */
CONTENT.SECTIONS = {

  M0: [
    { n:'0', ids:['m0-why','m0-model','m0-frequency','m0-examples','m0-books','m0-map','m0-howto'] }
  ],

  M1: [
    { n:'1.0', title:'Opening',                          ids:['m1-open'] },
    { n:'1.1', title:'Experiments, outcomes and events', ids:[
        'm1-experiment','m1-spaces','m1-events','m1-setops','m1-disjoint','m1-demorgan','m1-ex-sets','m1-ex-sets-b',
        'm1-real-sets','m1-lab-events','m1-code-sets'] },
    { n:'1.2', title:'Probability axioms',               ids:[
        'm1-axioms','m1-consequences','m1-union','m1-union-b','m1-equally','m1-ex-urn','m1-ex-urn-b','m1-frequency',
        'm1-real-axioms','m1-lab-freq','m1-code-axioms'] },
    { n:'1.3', title:'Conditional probability',          ids:[
        'm1-cond','m1-ex-cond','m1-ex-cond-b','m1-mult','m1-cond-prob','m1-real-cond','m1-lab-cond','m1-code-cond'] },
    { n:'1.4', title:'Partitions, total probability and Bayes\u2019 rule', ids:[
        'm1-partition','m1-total','m1-total-b','m1-bayes','m1-bayes-b','m1-ex-channel','m1-ex-channel-b','m1-ex-radar','m1-ex-radar-b','m1-baserate',
        'm1-real-bayes','m1-lab-bayes','m1-code-bayes'] },
    { n:'1.5', title:'Independence',                     ids:[
        'm1-indep','m1-indep-disjoint','m1-ex-dice','m1-ex-dice-b','m1-indep-comp','m1-mutual',
        'm1-real-indep','m1-lab-indep','m1-code-indep'] },
    { n:'1.6', title:'Summary',                          ids:['m1-chain','m1-quick','m1-synth','m1-projects'] }
  ],

  M2: [
    { n:'2.0', title:'Opening',                          ids:['m2-open'] },
    { n:'2.1', title:'Tree diagrams',                    ids:[
        'm2-sequential','m2-tree','m2-ex-lights','m2-ex-lights-b','m2-backwards','m2-ex-retry','m2-ex-retry-b',
        'm2-real-trees','m2-lab-tree','m2-code-tree'] },
    { n:'2.2', title:'Counting methods',                 ids:[
        'm2-fundamental','m2-perm','m2-perm-b','m2-comb','m2-comb-b','m2-replace','m2-multinom','m2-multinom-b',
        'm2-count-prob','m2-ex-pin','m2-ex-pin-b','m2-ex-hand','m2-ex-hand-b','m2-real-count','m2-lab-count','m2-code-count'] },
    { n:'2.3', title:'Independent trials',               ids:[
        'm2-trials','m2-binomial','m2-binomial-b','m2-atleast','m2-multi-prob','m2-multi-prob-b','m2-ex-packet','m2-ex-packet-b',
        'm2-real-trials','m2-lab-binom','m2-code-trials'] },
    { n:'2.4', title:'Summary',                          ids:['m2-chain','m2-quick','m2-synth','m2-projects'] }
  ],

  M3: [
    { n:'3.0', title:'Opening',                          ids:['m3-open'] },
    { n:'3.1', title:'Definitions',                      ids:[
        'm3-rv','m3-range','m3-events','m3-real-rv','m3-lab-map','m3-code-rv'] },
    { n:'3.2', title:'Probability mass function',        ids:[
        'm3-pmf','m3-pmf-props','m3-ex-const','m3-ex-const-b','m3-ex-tests','m3-ex-tests-b','m3-real-pmf','m3-lab-pmf','m3-code-pmf'] },
    { n:'3.3', title:'Families of discrete random variables', ids:[
        'm3-bern-unif','m3-geometric','m3-binomial','m3-pascal','m3-pascal-b','m3-poisson','m3-ex-arrivals','m3-ex-arrivals-b',
        'm3-real-families','m3-lab-families','m3-code-families'] },
    { n:'3.4', title:'Cumulative distribution function', ids:[
        'm3-cdf','m3-cdf-props','m3-cdf-interval','m3-ex-cdf','m3-ex-cdf-b','m3-ex-geocdf','m3-ex-geocdf-b','m3-real-cdf','m3-lab-cdf','m3-code-cdf'] },
    { n:'3.5', title:'Averages and expected value',      ids:[
        'm3-averages','m3-mean','m3-mean-freq','m3-mean-families','m3-mean-geo-b','m3-poisson-limit','m3-poisson-limit-b','m3-ex-mean','m3-ex-mean-b',
        'm3-real-mean','m3-lab-mean','m3-code-mean'] },
    { n:'3.6', title:'Functions of a random variable',   ids:[
        'm3-derived','m3-derived-pmf','m3-ex-parking','m3-ex-parking-b','m3-real-derived','m3-lab-derived','m3-code-derived'] },
    { n:'3.7', title:'Expected value of a derived random variable', ids:[
        'm3-eg','m3-linear','m3-g-of-mean','m3-ex-stock','m3-ex-stock-b','m3-real-eg','m3-lab-stock','m3-code-eg'] },
    { n:'3.8', title:'Variance and standard deviation',  ids:[
        'm3-var','m3-var-short','m3-var-lin','m3-var-families','m3-ex-var','m3-ex-var-b','m3-real-var','m3-lab-var','m3-code-var'] },
    { n:'3.9', title:'Summary',                          ids:['m3-chain','m3-families','m3-quick','m3-synth','m3-projects'] }
  ],

  /* Section 4.7 of the book (delta functions, mixed random variables) is not
     taught, as in the lecture notes; the summary takes the next number, 4.7,
     as the summaries of Modules 2 and 3 do. */
  M4: [
    { n:'4.0', title:'Opening',                          ids:['m4-open'] },
    { n:'4.1', title:'Continuous sample space',          ids:[
        'm4-cont','m4-point-zero','m4-ex-window','m4-ex-window-b','m4-real-cont','m4-lab-sectors','m4-code-cont'] },
    { n:'4.2', title:'Cumulative distribution function', ids:[
        'm4-cdf','m4-cdf-props','m4-ex-max','m4-ex-max-b','m4-ex-cdf','m4-ex-cdf-b','m4-real-cdf','m4-lab-cdf','m4-code-cdf'] },
    { n:'4.3', title:'Probability density function',     ids:[
        'm4-pdf','m4-pdf-props','m4-ex-const','m4-ex-const-b','m4-ex-maxpdf','m4-ex-maxpdf-b','m4-endpoints','m4-real-pdf','m4-lab-density','m4-code-pdf'] },
    { n:'4.4', title:'Expected values',                  ids:[
        'm4-mean','m4-eg','m4-rules','m4-rules-b','m4-ex-var','m4-ex-var-b','m4-ex-sym','m4-ex-sym-b','m4-real-mean','m4-lab-balance','m4-code-mean'] },
    { n:'4.5', title:'Families of continuous random variables', ids:[
        'm4-uniform','m4-uniform-b','m4-exponential','m4-exponential-b','m4-ex-gaps','m4-ex-gaps-b','m4-memoryless','m4-real-families','m4-lab-families','m4-code-families'] },
    { n:'4.6', title:'Gaussian random variables',        ids:[
        'm4-gauss','m4-gauss-lin','m4-phi','m4-standardise','m4-sigma','m4-ex-noise','m4-ex-noise-b','m4-real-gauss','m4-lab-gauss','m4-code-gauss'] },
    { n:'4.7', title:'Summary',                          ids:['m4-chain','m4-families','m4-quick','m4-synth','m4-projects'] }
  ],

  M5: [
    { n:'5.0', title:'Opening',                          ids:['m5-open'] },
    { n:'5.1', title:'Joint cumulative distribution function', ids:[
        'm5-jcdf','m5-jcdf-props','m5-rect','m5-ex-jcdf','m5-ex-jcdf-b','m5-real-jcdf','m5-lab-jcdf','m5-code-jcdf'] },
    { n:'5.2', title:'Joint probability mass function',  ids:[
        'm5-jpmf','m5-ex-picks','m5-ex-picks-b','m5-jpmf-events','m5-ex-const','m5-ex-const-b','m5-real-jpmf','m5-lab-jpmf','m5-code-jpmf'] },
    { n:'5.3', title:'Marginal PMF',                     ids:[
        'm5-margin','m5-ex-margin','m5-ex-margin-b','m5-same-margins','m5-real-margin','m5-lab-margin','m5-code-margin'] },
    { n:'5.4', title:'Joint probability density function', ids:[
        'm5-jpdf','m5-prob-region','m5-limits','m5-ex-jcdf-tri','m5-ex-jcdf-tri-b','m5-ex-jpdf','m5-ex-jpdf-b','m5-ex-disc','m5-ex-disc-b','m5-real-jpdf','m5-lab-jpdf','m5-code-jpdf'] },
    { n:'5.5', title:'Marginal PDF',                     ids:[
        'm5-margin-pdf','m5-ex-margin-tri','m5-ex-margin-tri-b','m5-ex-margin-rect','m5-ex-margin-rect-b','m5-ex-margin-curve','m5-ex-margin-curve-b','m5-real-margin-pdf','m5-lab-mpdf','m5-code-mpdf'] },
    { n:'5.6', title:'Independent random variables',     ids:[
        'm5-indep','m5-ex-indep-pmf','m5-ex-indep-pmf-b','m5-ex-indep-pdf','m5-ex-indep-pdf-b','m5-support','m5-ex-lifetimes','m5-ex-lifetimes-b','m5-real-indep','m5-lab-indep','m5-code-indep'] },
    { n:'5.7', title:'Expected value of a function of two random variables', ids:[
        'm5-eg','m5-linear','m5-linear-b','m5-var-sum','m5-ex-trip','m5-ex-trip-b','m5-ex-eg-pdf','m5-ex-eg-pdf-b','m5-real-eg','m5-lab-eg','m5-code-eg'] },
    { n:'5.8', title:'Covariance, correlation and independence', ids:[
        'm5-cov','m5-cov-short','m5-rho','m5-rho-b','m5-ex-rho','m5-ex-rho-b','m5-indep-uncorr','m5-uncorr','m5-ex-signal','m5-ex-signal-b','m5-real-cov','m5-lab-cov','m5-code-cov'] },
    /* Sections 5.9 and 5.10 of the book (bivariate Gaussian and more than two
       variables) are not taught, as in the lecture notes; the summary takes
       the next number, 5.9. */
    { n:'5.9', title:'Summary',                          ids:['m5-chain','m5-formulas','m5-quick','m5-synth','m5-projects'] }
  ],

  /* Section 6.3 of the book (limiters, impulses, mixed random variables) and
     6.6 (MATLAB) are not taught, as in the lecture notes. The sections keep
     the book's numbers, so 6.3 is declared in `CONTENT.SKIPPED` and left
     empty; the summary takes the next free number, 6.6. */
  M6: [
    { n:'6.0', title:'Opening',                          ids:['m6-open'] },
    { n:'6.1', title:'PMF of a function of two discrete random variables', ids:[
        'm6-pmf2','m6-ex-merge','m6-ex-merge-b','m6-ex-picks','m6-ex-picks-b','m6-ex-minmax-pmf','m6-ex-minmax-pmf-b','m6-real-pmf2','m6-lab-pmf2','m6-code-pmf2'] },
    { n:'6.2', title:'Functions yielding continuous random variables', ids:[
        'm6-cdf-method','m6-scale','m6-scale-b','m6-ex-scale','m6-ex-scale-b','m6-ex-mirror','m6-ex-mirror-b','m6-ex-square','m6-ex-square-b','m6-ex-recip','m6-ex-recip-b',
        'm6-real-cdf1','m6-lab-cdfm','m6-code-cdf1'] },
    { n:'6.4', title:'Continuous functions of two continuous random variables', ids:[
        'm6-cdf2','m6-maxmin','m6-ex-max','m6-ex-max-b','m6-ex-min','m6-ex-min-b','m6-ex-ratio','m6-ex-ratio-b','m6-ex-prod','m6-ex-prod-b',
        'm6-real-two','m6-lab-maxmin','m6-code-two'] },
    { n:'6.5', title:'PDF of the sum of two random variables', ids:[
        'm6-sum','m6-ex-sum-dep','m6-ex-sum-dep-b','m6-conv','m6-conv-b','m6-ex-conv-unif','m6-ex-conv-unif-b','m6-ex-conv-pmf','m6-ex-conv-pmf-b','m6-ex-exp-sum','m6-ex-exp-sum-b',
        'm6-real-sum','m6-lab-sum','m6-code-sum'] },
    { n:'6.6', title:'Summary',                          ids:['m6-chain','m6-formulas','m6-quick','m6-synth','m6-projects'] }
  ],

  /* Sections 7.6 (bivariate Gaussian conditional densities) and 7.7 (MATLAB)
     of the book are not taught, as in the lecture notes; the summary takes the
     next number, 7.6. */
  M7: [
    { n:'7.0', title:'Opening',                          ids:['m7-open'] },
    { n:'7.1', title:'Conditioning a random variable by an event', ids:[
        'm7-event','m7-ex-ramp','m7-ex-ramp-b','m7-partition','m7-ex-defects','m7-ex-defects-b','m7-ex-chip','m7-ex-chip-b','m7-ex-memoryless','m7-ex-memoryless-b',
        'm7-real-event','m7-lab-event','m7-code-event'] },
    { n:'7.2', title:'Conditional expected value given an event', ids:[
        'm7-ev-def','m7-ex-ev-pdf','m7-ex-ev-pdf-b','m7-total-ev','m7-total-ev-b','m7-ex-residual','m7-ex-residual-b','m7-ex-var-up','m7-ex-var-up-b','m7-ex-var-mix','m7-ex-var-mix-b',
        'm7-real-ev','m7-lab-ev','m7-code-ev'] },
    { n:'7.3', title:'Conditioning two random variables by an event', ids:[
        'm7-joint-event','m7-ex-table','m7-ex-table-b','m7-ex-xy4','m7-ex-xy4-b','m7-dep-by-event',
        'm7-real-joint','m7-lab-joint','m7-code-joint'] },
    { n:'7.4', title:'Conditioning by a random variable', ids:[
        'm7-by-rv','m7-ex-slice','m7-ex-slice-b','m7-ex-machines','m7-ex-machines-b','m7-ex-noise','m7-ex-noise-b','m7-indep-cond',
        'm7-real-rv','m7-lab-rv','m7-code-rv'] },
    { n:'7.5', title:'Conditional expected value given a random variable', ids:[
        'm7-ev-given-rv','m7-ex-curve','m7-ex-curve-b','m7-iterated','m7-ex-iter-cont','m7-ex-iter-cont-b','m7-ex-random-rate','m7-ex-random-rate-b',
        'm7-real-iter','m7-lab-iter','m7-code-iter'] },
    { n:'7.6', title:'Summary',                          ids:['m7-chain','m7-formulas','m7-quick','m7-synth','m7-projects'] }
  ]

};

/* Section numbers the textbook has and the course leaves out. `seccheck.js`
   accepts exactly these as the gaps in a chapter's run of sections. */
CONTENT.SKIPPED = { M6:['6.3'] };

/* ---- textbook anchors --------------------------------------------------
   Scene id to the textbook section that develops the same material. A scene
   resting on two places names both. A scene with no counterpart — the course
   opening, the concept map, the closing material — is simply absent from this
   table and renders no anchor. Every anchor is read in the book, at the
   section itself, before it is written here. */
CONTENT.BOOK = {
  /* Module 1 is Chapter 1 of the book. Each section was read at its own
     pages, not inferred from the contents: 1.1 (p. 3) sets, mutually
     exclusive and collectively exhaustive events; 1.2 (p. 8) the three
     axioms, with countable additivity, the relative-frequency reading and
     equally likely outcomes; 1.3 (p. 11) conditional probability; 1.4
     (p. 14) partitions, total probability and Bayes' rule; 1.5 (p. 20)
     independence, including that independent and mutually exclusive are not
     synonyms. The opening, the summary and the code pages carry no anchor. */
  'm1-experiment':'1.1', 'm1-spaces':'1.1', 'm1-events':'1.1', 'm1-setops':'1.1', 'm1-disjoint':'1.1',
  'm1-demorgan':'1.1', 'm1-ex-sets':'1.1', 'm1-ex-sets-b':'1.1', 'm1-real-sets':'1.1', 'm1-lab-events':'1.1',
  'm1-axioms':'1.2', 'm1-consequences':'1.2', 'm1-union':'1.2', 'm1-union-b':'1.2', 'm1-equally':'1.2', 'm1-ex-urn':'1.2', 'm1-ex-urn-b':'1.2',
  'm1-frequency':'1.2', 'm1-real-axioms':'1.2', 'm1-lab-freq':'1.2',
  'm1-cond':'1.3', 'm1-ex-cond':'1.3', 'm1-ex-cond-b':'1.3', 'm1-mult':'1.3', 'm1-cond-prob':'1.3', 'm1-real-cond':'1.3', 'm1-lab-cond':'1.3',
  'm1-partition':'1.4', 'm1-total':'1.4', 'm1-total-b':'1.4', 'm1-bayes':'1.4', 'm1-bayes-b':'1.4', 'm1-ex-channel':'1.4',
  'm1-ex-channel-b':'1.4', 'm1-ex-radar':'1.4', 'm1-ex-radar-b':'1.4',
  'm1-baserate':'1.4', 'm1-real-bayes':'1.4', 'm1-lab-bayes':'1.4',
  'm1-indep':'1.5', 'm1-indep-disjoint':'1.5', 'm1-ex-dice':'1.5', 'm1-ex-dice-b':'1.5', 'm1-indep-comp':'1.5', 'm1-mutual':'1.5',
  'm1-real-indep':'1.5', 'm1-lab-indep':'1.5',
  /* Module 2 is Chapter 2 of the book, read at its pages: 2.1 (p. 31) tree
     diagrams, with branch probabilities that are conditional and leaves that
     are path products; 2.2 (p. 35) the fundamental principle of counting,
     k-permutations, combinations, sampling with replacement and the
     multinomial coefficient; 2.3 (p. 44) independent trials, the binomial
     and multinomial probabilities. */
  'm2-sequential':'2.1', 'm2-tree':'2.1', 'm2-ex-lights':'2.1', 'm2-ex-lights-b':'2.1', 'm2-backwards':'2.1', 'm2-ex-retry':'2.1', 'm2-ex-retry-b':'2.1',
  'm2-real-trees':'2.1', 'm2-lab-tree':'2.1',
  'm2-fundamental':'2.2', 'm2-perm':'2.2', 'm2-perm-b':'2.2', 'm2-comb':'2.2', 'm2-comb-b':'2.2', 'm2-replace':'2.2', 'm2-multinom':'2.2', 'm2-multinom-b':'2.2',
  'm2-count-prob':'2.2', 'm2-ex-pin':'2.2', 'm2-ex-pin-b':'2.2', 'm2-ex-hand':'2.2', 'm2-ex-hand-b':'2.2', 'm2-real-count':'2.2', 'm2-lab-count':'2.2',
  'm2-trials':'2.3', 'm2-binomial':'2.3', 'm2-binomial-b':'2.3', 'm2-atleast':'2.3', 'm2-multi-prob':'2.3', 'm2-multi-prob-b':'2.3',
  'm2-ex-packet':'2.3', 'm2-ex-packet-b':'2.3',
  'm2-real-trials':'2.3', 'm2-lab-binom':'2.3',
  /* Module 3 is Chapter 3 of the book, read at its pages: 3.1 (p. 53)
     random variables and discrete random variables; 3.2 (p. 56) the PMF and
     its three properties; 3.3 (p. 59) the six families; 3.4 (p. 66) the CDF,
     its properties and the interval rule; 3.5 (p. 70) averages of data,
     expected value, the family means and the Poisson limit; 3.6 (p. 75)
     derived random variables and their PMF; 3.7 (p. 79) the expected value
     of a derived random variable and of aX+b; 3.8 (p. 82) variance, the
     least-squares guess, moments and the family variances. */
  'm3-rv':'3.1', 'm3-range':'3.1', 'm3-events':'3.1', 'm3-real-rv':'3.1', 'm3-lab-map':'3.1',
  'm3-pmf':'3.2', 'm3-pmf-props':'3.2', 'm3-ex-const':'3.2', 'm3-ex-const-b':'3.2', 'm3-ex-tests':'3.2', 'm3-ex-tests-b':'3.2', 'm3-real-pmf':'3.2', 'm3-lab-pmf':'3.2',
  'm3-bern-unif':'3.3', 'm3-geometric':'3.3', 'm3-binomial':'3.3', 'm3-pascal':'3.3', 'm3-pascal-b':'3.3', 'm3-poisson':'3.3', 'm3-ex-arrivals':'3.3', 'm3-ex-arrivals-b':'3.3', 'm3-real-families':'3.3', 'm3-lab-families':'3.3',
  'm3-cdf':'3.4', 'm3-cdf-props':'3.4', 'm3-cdf-interval':'3.4', 'm3-ex-cdf':'3.4', 'm3-ex-cdf-b':'3.4', 'm3-ex-geocdf':'3.4', 'm3-ex-geocdf-b':'3.4', 'm3-real-cdf':'3.4', 'm3-lab-cdf':'3.4',
  'm3-averages':'3.5', 'm3-mean':'3.5', 'm3-mean-freq':'3.5', 'm3-mean-families':'3.5', 'm3-mean-geo-b':'3.5', 'm3-poisson-limit':'3.5', 'm3-poisson-limit-b':'3.5', 'm3-ex-mean':'3.5', 'm3-ex-mean-b':'3.5', 'm3-real-mean':'3.5', 'm3-lab-mean':'3.5',
  'm3-derived':'3.6', 'm3-derived-pmf':'3.6', 'm3-ex-parking':'3.6', 'm3-ex-parking-b':'3.6', 'm3-real-derived':'3.6', 'm3-lab-derived':'3.6',
  'm3-eg':'3.7', 'm3-linear':'3.7', 'm3-g-of-mean':'3.7', 'm3-ex-stock':'3.7', 'm3-ex-stock-b':'3.7', 'm3-real-eg':'3.7', 'm3-lab-stock':'3.7',
  'm3-var':'3.8', 'm3-var-short':'3.8', 'm3-var-lin':'3.8', 'm3-var-families':'3.8', 'm3-ex-var':'3.8', 'm3-ex-var-b':'3.8', 'm3-real-var':'3.8', 'm3-lab-var':'3.8',
  /* Module 4 is Chapter 4 of the book, read at its pages: 4.1 (p. 106) the
     continuous sample space and P(X = x) = 0; 4.2 (p. 109) the CDF and the
     definition of a continuous random variable; 4.3 (p. 111) the PDF, its
     properties, probability as area, endpoints; 4.4 (p. 116) expected value,
     E[g(X)], the rules, variance; 4.5 (p. 119) the uniform and exponential
     families; 4.6 (p. 125) Gaussian random variables, Phi and Q. The
     memoryless property is not in the book's text, so its scene carries no
     anchor. */
  'm4-cont':'4.1', 'm4-point-zero':'4.1', 'm4-ex-window':'4.1', 'm4-ex-window-b':'4.1', 'm4-real-cont':'4.1', 'm4-lab-sectors':'4.1',
  'm4-cdf':'4.2', 'm4-cdf-props':'4.2', 'm4-ex-max':'4.2', 'm4-ex-max-b':'4.2', 'm4-ex-cdf':'4.2', 'm4-ex-cdf-b':'4.2', 'm4-real-cdf':'4.2', 'm4-lab-cdf':'4.2',
  'm4-pdf':'4.3', 'm4-pdf-props':'4.3', 'm4-ex-const':'4.3', 'm4-ex-const-b':'4.3', 'm4-ex-maxpdf':'4.3', 'm4-ex-maxpdf-b':'4.3', 'm4-endpoints':'4.3', 'm4-real-pdf':'4.3', 'm4-lab-density':'4.3',
  'm4-mean':'4.4', 'm4-eg':'4.4', 'm4-rules':'4.4', 'm4-rules-b':'4.4', 'm4-ex-var':'4.4', 'm4-ex-var-b':'4.4', 'm4-ex-sym':'4.4', 'm4-ex-sym-b':'4.4', 'm4-real-mean':'4.4', 'm4-lab-balance':'4.4',
  'm4-uniform':'4.5', 'm4-uniform-b':'4.5', 'm4-exponential':'4.5', 'm4-exponential-b':'4.5', 'm4-ex-gaps':'4.5', 'm4-ex-gaps-b':'4.5', 'm4-real-families':'4.5', 'm4-lab-families':'4.5',
  'm4-gauss':'4.6', 'm4-gauss-lin':'4.6', 'm4-phi':'4.6', 'm4-standardise':'4.6', 'm4-sigma':'4.6', 'm4-ex-noise':'4.6', 'm4-ex-noise-b':'4.6', 'm4-real-gauss':'4.6', 'm4-lab-gauss':'4.6',
  /* Module 5 is Chapter 5 of the book, read at its pages: 5.1 (p. 149) the
     joint CDF and its properties; 5.2 (p. 152) the joint PMF; 5.3 (p. 155)
     marginal PMFs; 5.4 (p. 157) the joint PDF; 5.5 (p. 163) marginal PDFs;
     5.6 (p. 164) independent variables; 5.7 (p. 167) expected values of
     functions of two; 5.8 (p. 170) covariance, correlation, independence
     and the signal-plus-noise example. */
  'm5-jcdf':'5.1', 'm5-jcdf-props':'5.1', 'm5-rect':'5.1', 'm5-ex-jcdf':'5.1', 'm5-ex-jcdf-b':'5.1', 'm5-real-jcdf':'5.1', 'm5-lab-jcdf':'5.1',
  'm5-jpmf':'5.2', 'm5-ex-picks':'5.2', 'm5-ex-picks-b':'5.2', 'm5-jpmf-events':'5.2', 'm5-ex-const':'5.2', 'm5-ex-const-b':'5.2', 'm5-real-jpmf':'5.2', 'm5-lab-jpmf':'5.2',
  'm5-margin':'5.3', 'm5-ex-margin':'5.3', 'm5-ex-margin-b':'5.3', 'm5-same-margins':'5.3', 'm5-real-margin':'5.3', 'm5-lab-margin':'5.3',
  'm5-jpdf':'5.4', 'm5-prob-region':'5.4', 'm5-limits':'5.4', 'm5-ex-jcdf-tri':'5.4', 'm5-ex-jcdf-tri-b':'5.4', 'm5-ex-jpdf':'5.4', 'm5-ex-jpdf-b':'5.4', 'm5-ex-disc':'5.4', 'm5-ex-disc-b':'5.4', 'm5-real-jpdf':'5.4', 'm5-lab-jpdf':'5.4',
  'm5-margin-pdf':'5.5', 'm5-ex-margin-tri':'5.5', 'm5-ex-margin-tri-b':'5.5', 'm5-ex-margin-rect':'5.5', 'm5-ex-margin-rect-b':'5.5', 'm5-ex-margin-curve':'5.5', 'm5-ex-margin-curve-b':'5.5', 'm5-real-margin-pdf':'5.5', 'm5-lab-mpdf':'5.5',
  'm5-indep':'5.6', 'm5-ex-indep-pmf':'5.6', 'm5-ex-indep-pmf-b':'5.6', 'm5-ex-indep-pdf':'5.6', 'm5-ex-indep-pdf-b':'5.6', 'm5-support':'5.6', 'm5-ex-lifetimes':'5.6', 'm5-ex-lifetimes-b':'5.6', 'm5-real-indep':'5.6', 'm5-lab-indep':'5.6',
  'm5-eg':'5.7', 'm5-linear':'5.7', 'm5-linear-b':'5.7', 'm5-var-sum':'5.7', 'm5-ex-trip':'5.7', 'm5-ex-trip-b':'5.7', 'm5-ex-eg-pdf':'5.7', 'm5-ex-eg-pdf-b':'5.7', 'm5-real-eg':'5.7', 'm5-lab-eg':'5.7',
  'm5-cov':'5.8', 'm5-cov-short':'5.8', 'm5-rho':'5.8', 'm5-rho-b':'5.8', 'm5-ex-rho':'5.8', 'm5-ex-rho-b':'5.8', 'm5-indep-uncorr':'5.8', 'm5-uncorr':'5.8', 'm5-ex-signal':'5.8', 'm5-ex-signal-b':'5.8', 'm5-real-cov':'5.8', 'm5-lab-cov':'5.8',
  /* Module 6 is Chapter 6 of the book, read at its pages: 6.1 (p. 204) the
     PMF of a function of two discrete variables; 6.2 (p. 205) functions
     yielding continuous variables, the two-step method, aX and X+b; 6.4
     (p. 214) continuous functions of two continuous variables, the maximum;
     6.5 (p. 217) the PDF of a sum, convolution. Section 6.3 (p. 211) and 6.6
     (p. 219) are not taught. */
  'm6-pmf2':'6.1', 'm6-ex-merge':'6.1', 'm6-ex-merge-b':'6.1', 'm6-ex-picks':'6.1', 'm6-ex-picks-b':'6.1', 'm6-ex-minmax-pmf':'6.1', 'm6-ex-minmax-pmf-b':'6.1', 'm6-real-pmf2':'6.1', 'm6-lab-pmf2':'6.1',
  'm6-cdf-method':'6.2', 'm6-scale':'6.2', 'm6-scale-b':'6.2', 'm6-ex-scale':'6.2', 'm6-ex-scale-b':'6.2', 'm6-ex-mirror':'6.2', 'm6-ex-mirror-b':'6.2', 'm6-ex-square':'6.2', 'm6-ex-square-b':'6.2', 'm6-ex-recip':'6.2', 'm6-ex-recip-b':'6.2', 'm6-real-cdf1':'6.2', 'm6-lab-cdfm':'6.2',
  'm6-cdf2':'6.4', 'm6-maxmin':'6.4', 'm6-ex-max':'6.4', 'm6-ex-max-b':'6.4', 'm6-ex-min':'6.4', 'm6-ex-min-b':'6.4', 'm6-ex-ratio':'6.4', 'm6-ex-ratio-b':'6.4', 'm6-ex-prod':'6.4', 'm6-ex-prod-b':'6.4', 'm6-real-two':'6.4', 'm6-lab-maxmin':'6.4',
  'm6-sum':'6.5', 'm6-ex-sum-dep':'6.5', 'm6-ex-sum-dep-b':'6.5', 'm6-conv':'6.5', 'm6-conv-b':'6.5', 'm6-ex-conv-unif':'6.5', 'm6-ex-conv-unif-b':'6.5', 'm6-ex-conv-pmf':'6.5', 'm6-ex-conv-pmf-b':'6.5', 'm6-ex-exp-sum':'6.5', 'm6-ex-exp-sum-b':'6.5', 'm6-real-sum':'6.5', 'm6-lab-sum':'6.5',
  /* Module 7 is Chapter 7 of the book, read at its pages: 7.1 (p. 227)
     conditioning by an event, the partition theorem; 7.2 (p. 233) the
     conditional mean and variance; 7.3 (p. 236) two variables given an event;
     7.4 (p. 240) conditioning by a random variable; 7.5 (p. 245) the
     conditional mean given a random variable and iterated expectation.
     Sections 7.6 (p. 248) and 7.7 (p. 251) are not taught. */
  'm7-event':'7.1', 'm7-ex-ramp':'7.1', 'm7-ex-ramp-b':'7.1', 'm7-partition':'7.1', 'm7-ex-defects':'7.1', 'm7-ex-defects-b':'7.1', 'm7-ex-chip':'7.1', 'm7-ex-chip-b':'7.1', 'm7-ex-memoryless':'7.1', 'm7-ex-memoryless-b':'7.1', 'm7-real-event':'7.1', 'm7-lab-event':'7.1',
  'm7-ev-def':'7.2', 'm7-ex-ev-pdf':'7.2', 'm7-ex-ev-pdf-b':'7.2', 'm7-total-ev':'7.2', 'm7-total-ev-b':'7.2', 'm7-ex-residual':'7.2', 'm7-ex-residual-b':'7.2', 'm7-ex-var-up':'7.2', 'm7-ex-var-up-b':'7.2', 'm7-ex-var-mix':'7.2', 'm7-ex-var-mix-b':'7.2', 'm7-real-ev':'7.2', 'm7-lab-ev':'7.2',
  'm7-joint-event':'7.3', 'm7-ex-table':'7.3', 'm7-ex-table-b':'7.3', 'm7-ex-xy4':'7.3', 'm7-ex-xy4-b':'7.3', 'm7-dep-by-event':'7.3', 'm7-real-joint':'7.3', 'm7-lab-joint':'7.3',
  'm7-by-rv':'7.4', 'm7-ex-slice':'7.4', 'm7-ex-slice-b':'7.4', 'm7-ex-machines':'7.4', 'm7-ex-machines-b':'7.4', 'm7-ex-noise':'7.4', 'm7-ex-noise-b':'7.4', 'm7-indep-cond':'7.4', 'm7-real-rv':'7.4', 'm7-lab-rv':'7.4',
  'm7-ev-given-rv':'7.5', 'm7-ex-curve':'7.5', 'm7-ex-curve-b':'7.5', 'm7-iterated':'7.5', 'm7-ex-iter-cont':'7.5', 'm7-ex-iter-cont-b':'7.5', 'm7-ex-random-rate':'7.5', 'm7-ex-random-rate-b':'7.5', 'm7-real-iter':'7.5', 'm7-lab-iter':'7.5'
};

/* ---- derivation --------------------------------------------------------
   Hangs `sec` and `book` on every scene object, and returns the chapter view
   the contents surfaces render from. Addresses are computed rather than
   written down twice, so a section that gains a scene renumbers by itself and
   cannot drift out of step with the declaration.

   Three id shapes take a space of their own rather than an ordinal, because
   they are not teaching scenes: a laboratory (`*-lab-*`) takes `L`, a code
   page (`*-code-*`) takes `C` after its section, and the question scene of a
   module takes `Q1`.

   A converted module names a laboratory after the section it closes: the one
   in section 1.4 is Laboratory 1.4 and has the address 1.4.L, and two in one
   section take a and b in declared order. Its scene file writes `{lab}` where
   the number goes, in `nav`, `title`, `keywords` and the text of its blocks,
   and it is filled in here. A module not yet converted keeps its letters and
   numbers its laboratories through the chapter (2.L1, 2.L2). The single
   letters in code (`{t:'lab', id:'B'}`) are internal keys either way. */
function nameLab(s){
  const fill = t => typeof t === 'string' ? t.split('{lab}').join(s.lab) : t;
  s.nav = fill(s.nav); s.title = fill(s.title); s.keywords = fill(s.keywords);
  (s.blocks||[]).forEach(b=>{ if(b.text) b.text = fill(b.text); if(b.html) b.html = fill(b.html); });
}
window.applyNumbering = function(scenes){
  const byId = {};
  scenes.forEach(s=>{ byId[s.id] = s; });

  return CONTENT.CHAPTERS.map(ch=>{
    const secs = CONTENT.SECTIONS[ch.module] || [];
    let labN = 0;
    const out = { n:ch.n, title:ch.title, module:ch.module, flat:!!ch.flat, sections:[] };

    /* The questions close the chapter: they are worked after the teaching
       scenes. The scene is listed where it occurs, so it is collected from the
       scene array rather than from the declaration. */
    const q = { drill:byId[ch.module.toLowerCase()+'-drill'] };
    if(q.drill) q.drill.sec = ch.n+'.Q1';

    secs.forEach(sec=>{
      const entries = [];
      let ord = 0, labK = 0;
      const named = sec.ids.filter(id=>/-lab-/.test(id) && byId[id] && /\{lab\}/.test(byId[id].title||''));
      sec.ids.forEach(id=>{
        const s = byId[id];
        if(!s){ console.error('numbering: no scene with id '+id); return; }
        if(named.includes(id)){
          const suf = named.length > 1 ? 'abcdefgh'[labK++] : '';
          s.lab = sec.n+suf;
          s.sec = sec.n+'.L'+suf;
          nameLab(s);
        }
        else s.sec = /-lab-/.test(id)  ? ch.n+'.L'+(++labN)
                   : /-code-/.test(id) ? sec.n+'.C'
                   : ch.flat           ? ch.n+'.'+(++ord)
                   :                     sec.n+'.'+(++ord);
        s.book = CONTENT.BOOK[id];
        entries.push(s);
      });
      out.sections.push({ n:sec.n, title:sec.title, scenes:entries });
    });

    out.q = q;
    return out;
  });
};

})();
