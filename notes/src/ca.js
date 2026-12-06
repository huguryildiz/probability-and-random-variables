/* Course notes — Appendix A.

   The results each chapter carries forward, and nothing else. One section a
   chapter, cut into one table a topic. The rows are the cards of that module's
   summary slide (m<N>-synth), in the module's order, joined by the few rules
   its teaching slides derive and the summary leaves out, such as the
   complement rule in Chapter 1 and the k-out-of-n rule in Chapter 2. Each row names its
   chapter and the textbook anchor of the slide that teaches it, or the chapter
   alone where that slide has no anchor. No derivations.

   `editions.js` slices this file at the APPENDIX heading and makes it Part 2
   of the Formula and Notation Reference, so the appendix and that part are one
   source rather than two copies to keep in step. */
(function(){
/* a table cell kept on one line, and the source of the family rows */
const NW = t => `<span style="white-space:nowrap">${t}</span>`;
const SRC = 'Ch.&nbsp;3&nbsp;&middot; YG&nbsp;3.3';
/* the sources of the continuous family rows */
const SRC4 = 'Ch.&nbsp;4&nbsp;&middot; YG&nbsp;4.5', SRC4G = 'Ch.&nbsp;4&nbsp;&middot; YG&nbsp;4.6';

/* The standard normal tables of A.4, printed by tools/gauss_tables.py from
   math.erfc and pasted here as data; verify_notes.py re-derives each entry.
   PHI: Phi(z) for z = 0.00 to 2.99, one row of ten columns for each first
   decimal, four decimals below z = 2 and five from z = 2.
   QZ: Q(z) = P(Z > z) for z = 3.00 to 4.99, three significant figures. */
const PHI = [
 '0.5000 0.5040 0.5080 0.5120 0.5160 0.5199 0.5239 0.5279 0.5319 0.5359',
 '0.5398 0.5438 0.5478 0.5517 0.5557 0.5596 0.5636 0.5675 0.5714 0.5753',
 '0.5793 0.5832 0.5871 0.5910 0.5948 0.5987 0.6026 0.6064 0.6103 0.6141',
 '0.6179 0.6217 0.6255 0.6293 0.6331 0.6368 0.6406 0.6443 0.6480 0.6517',
 '0.6554 0.6591 0.6628 0.6664 0.6700 0.6736 0.6772 0.6808 0.6844 0.6879',
 '0.6915 0.6950 0.6985 0.7019 0.7054 0.7088 0.7123 0.7157 0.7190 0.7224',
 '0.7257 0.7291 0.7324 0.7357 0.7389 0.7422 0.7454 0.7486 0.7517 0.7549',
 '0.7580 0.7611 0.7642 0.7673 0.7704 0.7734 0.7764 0.7794 0.7823 0.7852',
 '0.7881 0.7910 0.7939 0.7967 0.7995 0.8023 0.8051 0.8078 0.8106 0.8133',
 '0.8159 0.8186 0.8212 0.8238 0.8264 0.8289 0.8315 0.8340 0.8365 0.8389',
 '0.8413 0.8438 0.8461 0.8485 0.8508 0.8531 0.8554 0.8577 0.8599 0.8621',
 '0.8643 0.8665 0.8686 0.8708 0.8729 0.8749 0.8770 0.8790 0.8810 0.8830',
 '0.8849 0.8869 0.8888 0.8907 0.8925 0.8944 0.8962 0.8980 0.8997 0.9015',
 '0.9032 0.9049 0.9066 0.9082 0.9099 0.9115 0.9131 0.9147 0.9162 0.9177',
 '0.9192 0.9207 0.9222 0.9236 0.9251 0.9265 0.9279 0.9292 0.9306 0.9319',
 '0.9332 0.9345 0.9357 0.9370 0.9382 0.9394 0.9406 0.9418 0.9429 0.9441',
 '0.9452 0.9463 0.9474 0.9484 0.9495 0.9505 0.9515 0.9525 0.9535 0.9545',
 '0.9554 0.9564 0.9573 0.9582 0.9591 0.9599 0.9608 0.9616 0.9625 0.9633',
 '0.9641 0.9649 0.9656 0.9664 0.9671 0.9678 0.9686 0.9693 0.9699 0.9706',
 '0.9713 0.9719 0.9726 0.9732 0.9738 0.9744 0.9750 0.9756 0.9761 0.9767',
 '0.97725 0.97778 0.97831 0.97882 0.97932 0.97982 0.98030 0.98077 0.98124 0.98169',
 '0.98214 0.98257 0.98300 0.98341 0.98382 0.98422 0.98461 0.98500 0.98537 0.98574',
 '0.98610 0.98645 0.98679 0.98713 0.98745 0.98778 0.98809 0.98840 0.98870 0.98899',
 '0.98928 0.98956 0.98983 0.99010 0.99036 0.99061 0.99086 0.99111 0.99134 0.99158',
 '0.99180 0.99202 0.99224 0.99245 0.99266 0.99286 0.99305 0.99324 0.99343 0.99361',
 '0.99379 0.99396 0.99413 0.99430 0.99446 0.99461 0.99477 0.99492 0.99506 0.99520',
 '0.99534 0.99547 0.99560 0.99573 0.99585 0.99598 0.99609 0.99621 0.99632 0.99643',
 '0.99653 0.99664 0.99674 0.99683 0.99693 0.99702 0.99711 0.99720 0.99728 0.99736',
 '0.99744 0.99752 0.99760 0.99767 0.99774 0.99781 0.99788 0.99795 0.99801 0.99807',
 '0.99813 0.99819 0.99825 0.99831 0.99836 0.99841 0.99846 0.99851 0.99856 0.99861'
];
const QZ = [
 '1.35e-3 1.31e-3 1.26e-3 1.22e-3 1.18e-3 1.14e-3 1.11e-3 1.07e-3 1.04e-3 1.00e-3',
 '9.68e-4 9.35e-4 9.04e-4 8.74e-4 8.45e-4 8.16e-4 7.89e-4 7.62e-4 7.36e-4 7.11e-4',
 '6.87e-4 6.64e-4 6.41e-4 6.19e-4 5.98e-4 5.77e-4 5.57e-4 5.38e-4 5.19e-4 5.01e-4',
 '4.83e-4 4.66e-4 4.50e-4 4.34e-4 4.19e-4 4.04e-4 3.90e-4 3.76e-4 3.62e-4 3.49e-4',
 '3.37e-4 3.25e-4 3.13e-4 3.02e-4 2.91e-4 2.80e-4 2.70e-4 2.60e-4 2.51e-4 2.42e-4',
 '2.33e-4 2.24e-4 2.16e-4 2.08e-4 2.00e-4 1.93e-4 1.85e-4 1.78e-4 1.72e-4 1.65e-4',
 '1.59e-4 1.53e-4 1.47e-4 1.42e-4 1.36e-4 1.31e-4 1.26e-4 1.21e-4 1.17e-4 1.12e-4',
 '1.08e-4 1.04e-4 9.96e-5 9.57e-5 9.20e-5 8.84e-5 8.50e-5 8.16e-5 7.84e-5 7.53e-5',
 '7.23e-5 6.95e-5 6.67e-5 6.41e-5 6.15e-5 5.91e-5 5.67e-5 5.44e-5 5.22e-5 5.01e-5',
 '4.81e-5 4.61e-5 4.43e-5 4.25e-5 4.07e-5 3.91e-5 3.75e-5 3.59e-5 3.45e-5 3.30e-5',
 '3.17e-5 3.04e-5 2.91e-5 2.79e-5 2.67e-5 2.56e-5 2.45e-5 2.35e-5 2.25e-5 2.16e-5',
 '2.07e-5 1.98e-5 1.89e-5 1.81e-5 1.74e-5 1.66e-5 1.59e-5 1.52e-5 1.46e-5 1.39e-5',
 '1.33e-5 1.28e-5 1.22e-5 1.17e-5 1.12e-5 1.07e-5 1.02e-5 9.77e-6 9.34e-6 8.93e-6',
 '8.54e-6 8.16e-6 7.80e-6 7.46e-6 7.12e-6 6.81e-6 6.50e-6 6.21e-6 5.93e-6 5.67e-6',
 '5.41e-6 5.17e-6 4.94e-6 4.71e-6 4.50e-6 4.29e-6 4.10e-6 3.91e-6 3.73e-6 3.56e-6',
 '3.40e-6 3.24e-6 3.09e-6 2.95e-6 2.81e-6 2.68e-6 2.56e-6 2.44e-6 2.32e-6 2.22e-6',
 '2.11e-6 2.01e-6 1.92e-6 1.83e-6 1.74e-6 1.66e-6 1.58e-6 1.51e-6 1.43e-6 1.37e-6',
 '1.30e-6 1.24e-6 1.18e-6 1.12e-6 1.07e-6 1.02e-6 9.68e-7 9.21e-7 8.76e-7 8.34e-7',
 '7.93e-7 7.55e-7 7.18e-7 6.83e-7 6.49e-7 6.17e-7 5.87e-7 5.58e-7 5.30e-7 5.04e-7',
 '4.79e-7 4.55e-7 4.33e-7 4.11e-7 3.91e-7 3.71e-7 3.52e-7 3.35e-7 3.18e-7 3.02e-7'
];
/* a table number in TeX; a Q entry such as 1.35e-3 becomes 1.35 x 10^{-3} */
const NUM = v => `$${v}$`;
const SCI = v => { const [m, e] = v.split('e'); return `$${m}{\\times}10^{${e}}$`; };
/* the second-decimal column heads, 0.00 to 0.09 */
const COLS = [0,1,2,3,4,5,6,7,8,9].map(c => NUM('0.0' + c));
/* the table rows: the first decimal of z, then the ten entries */
const PHI_ROWS = PHI.map((r, i) => [NUM((i/10).toFixed(1))].concat(r.split(' ').map(NUM)));
const Q_ROWS = QZ.map((r, i) => [NUM((3 + i/10).toFixed(1))].concat(r.split(' ').map(SCI)));
/* Compact rows for the two lookup tables, so each fits one page. The style
   sits inside A.4, after the APPENDIX heading, so the formula reference that
   slices this file keeps it too. */
const GTAB_CSS = '<style>.gtab table{font-size:8.4pt;line-height:1.25}'
  + '.gtab th,.gtab td{padding:2pt 2pt 2pt 0;text-align:right;white-space:nowrap}'
  + '.gtab td:first-child,.gtab th:first-child{text-align:left;padding-right:6pt;color:var(--slate)}'
  + '.gtab.q table{font-size:7.6pt}.gtab.q td{padding-left:3pt}</style>';

window.CA = [

{t:'h1', num:'APPENDIX A', text:'Summary of formulas'},
{t:'p', lead:true, text:'The results each chapter carries forward, in course order and without derivations. Probability is written $P(\\cdot)$ with round brackets.'},

/* ---------------------------------------------------------------- 1 ------ */
{t:'h2', num:'A.1', text:'Experiments, models and probabilities — Chapter 1'},

/* sample spaces, events and the axioms */
{t:'table', cap:'Events, the axioms and their consequences.', head:['Question','Result','Source'], rows:[
 ['What is a sample space?','The set $S$ of all outcomes of an experiment. Outcomes exclude each other, and one always occurs.','Ch.&nbsp;1&nbsp;&middot;&nbsp;YG&nbsp;1.1'],
 ['What is an event?','A subset of $S$. It occurs when the outcome lies in it.','Ch.&nbsp;1&nbsp;&middot;&nbsp;YG&nbsp;1.1'],
 ['What does De Morgan\'s law say?','$(A\\cup B)^{c}=A^{c}\\cap B^{c}$ and $(A\\cap B)^{c}=A^{c}\\cup B^{c}$.','Ch.&nbsp;1&nbsp;&middot;&nbsp;YG&nbsp;1.1'],
 ['What are the three axioms?','$P(A)\\ge0$, $P(S)=1$, and $P(A_1\\cup A_2\\cup\\cdots)=P(A_1)+P(A_2)+\\cdots$ for mutually exclusive events.','Ch.&nbsp;1&nbsp;&middot;&nbsp;YG&nbsp;1.2'],
 ['What is the probability of a complement?','$P(A^{c})=1-P(A)$. So $P(\\varnothing)=0$ and $P(A)\\le1$. If $A\\subset B$, then $P(A)\\le P(B)$.','Ch.&nbsp;1&nbsp;&middot;&nbsp;YG&nbsp;1.2'],
 ['What is $P(A\\cup B)$?','$P(A)+P(B)-P(A\\cap B)$. The sum alone counts the overlap twice, so $P(A\\cup B)\\le P(A)+P(B)$.','Ch.&nbsp;1&nbsp;&middot;&nbsp;YG&nbsp;1.2'],
 ['When is $P(A)=|A|/|S|$?','Only when every outcome is equally likely. It is a model assumption.','Ch.&nbsp;1&nbsp;&middot;&nbsp;YG&nbsp;1.2']
]},

/* conditioning */
{t:'table', cap:'Conditional probability.', head:['Question','Result','Source'], rows:[
 ['What is $P(A\\mid B)$?','$P(A\\cap B)/P(B)$, defined only when $P(B)>0$. It is the share of $B$ that $A$ fills.','Ch.&nbsp;1&nbsp;&middot;&nbsp;YG&nbsp;1.3'],
 ['What is the multiplication rule?','$P(A\\cap B)=P(A\\mid B)\\,P(B)=P(B\\mid A)\\,P(A)$.','Ch.&nbsp;1&nbsp;&middot;&nbsp;YG&nbsp;1.3'],
 ['Is $P(\\cdot\\mid B)$ a probability?','Yes. For a fixed $B$ with $P(B)>0$ it obeys the three axioms, so $P(A^{c}\\mid B)=1-P(A\\mid B)$.','Ch.&nbsp;1']
]},

/* partitions, total probability and Bayes' rule */
{t:'table', cap:'Partitions, total probability and Bayes\' rule.', head:['Question','Result','Source'], rows:[
 ['What is a partition?','Mutually exclusive events $B_1,\\dots,B_m$ whose union is $S$. Exactly one of them occurs.','Ch.&nbsp;1&nbsp;&middot;&nbsp;YG&nbsp;1.4'],
 ['What is the law of total probability?','$P(A)=\\sum_{i}P(A\\mid B_i)\\,P(B_i)$ over a partition $B_1,\\dots,B_m$.','Ch.&nbsp;1&nbsp;&middot;&nbsp;YG&nbsp;1.4'],
 ['What is Bayes\' rule?','$P(B_i\\mid A)=P(A\\mid B_i)\\,P(B_i)/P(A)$, with $P(A)$ from total probability. It turns the prior $P(B_i)$ into the posterior $P(B_i\\mid A)$.','Ch.&nbsp;1&nbsp;&middot;&nbsp;YG&nbsp;1.4']
]},

/* independence */
{t:'table', cap:'Independence.', head:['Question','Result','Source'], rows:[
 ['When are $A$ and $B$ independent?','When $P(A\\cap B)=P(A)\\,P(B)$. With $P(B)>0$ this is $P(A\\mid B)=P(A)$.','Ch.&nbsp;1&nbsp;&middot;&nbsp;YG&nbsp;1.5'],
 ['Can disjoint events be independent?','Not when both have positive probability: $P(A\\cap B)=0\\ne P(A)\\,P(B)$.','Ch.&nbsp;1&nbsp;&middot;&nbsp;YG&nbsp;1.5'],
 ['Do complements keep independence?','Yes. $A$ and $B^{c}$, $A^{c}$ and $B$, and $A^{c}$ and $B^{c}$ are independent too. So $P(\\text{at least one})=1-P(A^{c})\\,P(B^{c})$.','Ch.&nbsp;1'],
 ['When are several events independent?','When the product rule holds for every subcollection: every pair, every triple, and so on. Pairwise independence is not enough.','Ch.&nbsp;1&nbsp;&middot;&nbsp;YG&nbsp;1.5']
]},

/* ---------------------------------------------------------------- 2 ------ */
{t:'h2', num:'A.2', text:'Sequential experiments — Chapter 2'},

/* tree diagrams */
{t:'table', cap:'Tree diagrams.', head:['Question','Result','Source'], rows:[
 ['What does a branch of a tree carry?','A probability conditional on the path that leads to it. The branches leaving a node add to $1$.','Ch.&nbsp;2&nbsp;&middot;&nbsp;YG&nbsp;2.1'],
 ['What is the probability of a leaf?','The product of the branches on its path, such as $P(M_i\\cap P)=P(M_i)\\,P(P\\mid M_i)$. The leaves add to $1$.','Ch.&nbsp;2&nbsp;&middot;&nbsp;YG&nbsp;2.1'],
 ['How is an event read off a tree?','Add the leaves that make up the event. A conditional probability is the sum of the leaves in both events over the sum of the leaves in the given event. It needs that second sum to be positive.','Ch.&nbsp;2&nbsp;&middot;&nbsp;YG&nbsp;2.1']
]},

/* counting methods */
{t:'table', cap:'Counting methods.', head:['Question','Result','Source'], rows:[
 ['What is the fundamental principle of counting?','Stages with $n_1,\\dots,n_k$ outcomes, each whatever happened before it, give $n_1n_2\\cdots n_k$ outcomes in all.','Ch.&nbsp;2&nbsp;&middot;&nbsp;YG&nbsp;2.2'],
 ['How many ordered samples of $k$ from $n$, without replacement?','$(n)_k=n(n-1)\\cdots(n-k+1)=n!/(n-k)!$. With $k=n$ this is $n!$, and $0!=1$.','Ch.&nbsp;2&nbsp;&middot;&nbsp;YG&nbsp;2.2'],
 ['How many unordered samples of $k$ from $n$?','$\\binom nk=(n)_k/k!=n!/(k!\\,(n-k)!)$. Also $\\binom nk=\\binom n{n-k}$.','Ch.&nbsp;2&nbsp;&middot;&nbsp;YG&nbsp;2.2'],
 ['How many ordered samples of $n$ from $m$, with replacement?','$m^{n}$.','Ch.&nbsp;2&nbsp;&middot;&nbsp;YG&nbsp;2.2'],
 ['How many sequences hold $n_i$ copies of symbol $i$?','The multinomial coefficient $\\binom{n}{n_0,\\dots,n_{m-1}}=n!/(n_0!\\,n_1!\\cdots n_{m-1}!)$, with $n_0+\\dots+n_{m-1}=n$.','Ch.&nbsp;2&nbsp;&middot;&nbsp;YG&nbsp;2.2'],
 ['When is $P(A)=|A|/|S|$ by counting valid?','When the outcomes are equally likely and both counts are made the same way, both ordered or both unordered.','Ch.&nbsp;2&nbsp;&middot;&nbsp;YG&nbsp;2.2']
]},

/* independent trials */
{t:'table', cap:'Independent trials.', head:['Question','Result','Source'], rows:[
 ['What is the probability of one sequence of trials?','$p^{n_1}(1-p)^{n_0}$ for $n_1$ successes and $n_0$ failures, in any order.','Ch.&nbsp;2&nbsp;&middot;&nbsp;YG&nbsp;2.3'],
 ['What is the binomial probability?','$P(K=k)=\\binom nk p^{k}(1-p)^{n-k}$ for $k=0,\\dots,n$, with a fixed $n$, independent trials and one common $p$.','Ch.&nbsp;2&nbsp;&middot;&nbsp;YG&nbsp;2.3'],
 ['What is $P(\\text{at least one success})$?','$1-(1-p)^{n}$. For $0<p<1$ and $0<q<1$ it reaches a target $q$ when $n\\ge\\ln(1-q)/\\ln(1-p)$, rounded up.','Ch.&nbsp;2&nbsp;&middot;&nbsp;YG&nbsp;2.3'],
 ['What is the multinomial probability?','$P(n_0,\\dots,n_{m-1})=\\binom{n}{n_0,\\dots,n_{m-1}}p_0^{n_0}\\cdots p_{m-1}^{n_{m-1}}$ for $m$ outcomes a trial.','Ch.&nbsp;2&nbsp;&middot;&nbsp;YG&nbsp;2.3']
]},

/* ---------------------------------------------------------------- 3 ------ */
{t:'h2', num:'A.3', text:'Discrete random variables — Chapter 3'},

/* random variables, the PMF and the CDF */
{t:'table', cap:'Random variables, the PMF and the CDF.', head:['Question','Result','Source'], rows:[
 ['What is a random variable?','A function that gives each outcome $s$ of an experiment a real number $X(s)$. It is discrete when its range $S_X$ is a countable list, and finite when that list ends.','Ch.&nbsp;3&nbsp;&middot;&nbsp;YG&nbsp;3.1'],
 ['What is the PMF of $X$?','$P_X(x)=P(X=x)$ for every real $x$. It is never negative, it is $0$ outside $S_X$, and it adds to $1$ over $S_X$.','Ch.&nbsp;3&nbsp;&middot;&nbsp;YG&nbsp;3.2'],
 ['How is $P(X\\in B)$ found from the PMF?','$\\sum_{x\\in B}P_X(x)$, the sum of the stems in $B$.','Ch.&nbsp;3&nbsp;&middot;&nbsp;YG&nbsp;3.2'],
 ['What is the CDF?','$F_X(x)=P(X\\le x)=\\sum_{x_i\\le x}P_X(x_i)$ for every real $x$. It is a staircase that never decreases, rises from $0$ to $1$ and is continuous from the right.','Ch.&nbsp;3&nbsp;&middot;&nbsp;YG&nbsp;3.4'],
 ['How is the PMF read from the CDF?','$P_X(x_i)=F_X(x_i)-F_X(x_i^{-})$, the height of the jump at $x_i$.','Ch.&nbsp;3&nbsp;&middot;&nbsp;YG&nbsp;3.4'],
 ['How does the CDF give interval probabilities?','$P(a<X\\le b)=F_X(b)-F_X(a)$ for $a<b$. To keep the left end, subtract $F_X(a^{-})$ instead.','Ch.&nbsp;3&nbsp;&middot;&nbsp;YG&nbsp;3.4']
]},

/* the six families; a formula cell is kept on one line so the table never
   breaks a formula at a plus sign */
{t:'table', cap:'The six families of discrete random variables.', head:['Family','Range $S_X$','PMF $P_X(x)$','$E[X]$','$\\operatorname{Var}[X]$','Source'], rows:[
 ['Bernoulli $(p)$, $0\\le p\\le1$',NW('$\\{0,1\\}$'),NW('$P_X(0)=1-p$')+'<br>'+NW('$P_X(1)=p$'),NW('$p$'),NW('$p(1-p)$'),SRC],
 ['Geometric $(p)$, $0<p<1$',NW('$\\{1,2,\\dots\\}$'),NW('$p(1-p)^{x-1}$'),NW('$1/p$'),NW('$(1-p)/p^{2}$'),SRC],
 ['Binomial $(n,p)$, integer $n\\ge1$, $0\\le p\\le1$',NW('$\\{0,1,\\dots,n\\}$'),NW('$\\binom nx p^{x}(1-p)^{n-x}$'),NW('$np$'),NW('$np(1-p)$'),SRC],
 ['Pascal $(k,p)$, integer $k\\ge1$, $0<p<1$',NW('$\\{k,k+1,\\dots\\}$'),NW('$\\binom{x-1}{k-1}p^{k}(1-p)^{x-k}$'),NW('$k/p$'),NW('$k(1-p)/p^{2}$'),SRC],
 ['Discrete uniform $(k,l)$, integers $k<l$',NW('$\\{k,\\dots,l\\}$'),NW('$1/(l-k+1)$'),NW('$(k+l)/2$'),NW('$(l-k)(l-k+2)/12$'),SRC],
 ['Poisson $(\\alpha)$, $\\alpha>0$, with $\\alpha=\\lambda T$',NW('$\\{0,1,2,\\dots\\}$'),NW('$\\alpha^{x}e^{-\\alpha}/x!$'),NW('$\\alpha$'),NW('$\\alpha$'),SRC]
]},
{t:'p', text:'The PMFs are derived in YG&nbsp;3.3, the means in YG&nbsp;3.5 and the variances in YG&nbsp;3.8. Geometric $(p)$ is the trial of the first success and Pascal $(k,p)$ the trial of the $k$-th. Pascal $(1,p)$ is geometric $(p)$, and binomial $(1,p)$ is Bernoulli $(p)$.'},

/* expected values */
{t:'table', cap:'Expected values and derived random variables.', head:['Question','Result','Source'], rows:[
 ['What is $E[X]$?','$\\mu_X=\\sum_x xP_X(x)$, the balance point of the PMF and the long-run average of independent observations.','Ch.&nbsp;3&nbsp;&middot;&nbsp;YG&nbsp;3.5'],
 ['How is the PMF of $Y=g(X)$ found?','$P_Y(y)=\\sum_{x:\\,g(x)=y}P_X(x)$: add the probabilities of the values of $x$ that give $y$.','Ch.&nbsp;3&nbsp;&middot;&nbsp;YG&nbsp;3.6'],
 ['How is $E[g(X)]$ found?','$\\sum_x g(x)P_X(x)$. The PMF of $g(X)$ is not needed.','Ch.&nbsp;3&nbsp;&middot;&nbsp;YG&nbsp;3.7'],
 ['What is $E[aX+b]$?','$aE[X]+b$. With $a=1$ and $b=-\\mu_X$ this gives $E[X-\\mu_X]=0$.','Ch.&nbsp;3&nbsp;&middot;&nbsp;YG&nbsp;3.7'],
 ['Is $E[g(X)]$ equal to $g(E[X])$?','Not in general. A linear $g$ is the one case where they agree for every $X$. For example, $E[X^{2}]\\ne(E[X])^{2}$ unless $X$ takes a single value.','Ch.&nbsp;3&nbsp;&middot;&nbsp;YG&nbsp;3.7']
]},

/* variance */
{t:'table', cap:'Variance, standard deviation and moments.', head:['Question','Result','Source'], rows:[
 ['What are the variance and the standard deviation?','$\\operatorname{Var}[X]=E[(X-\\mu_X)^{2}]$, and $\\sigma_X=\\sqrt{\\operatorname{Var}[X]}$ in the units of $X$.','Ch.&nbsp;3&nbsp;&middot;&nbsp;YG&nbsp;3.8'],
 ['What is the shortcut for the variance?','$\\operatorname{Var}[X]=E[X^{2}]-\\mu_X^{2}$.','Ch.&nbsp;3&nbsp;&middot;&nbsp;YG&nbsp;3.8'],
 ['What is the variance of $aX+b$?','$\\operatorname{Var}[aX+b]=a^{2}\\operatorname{Var}[X]$ and $\\sigma_{aX+b}=|a|\\,\\sigma_X$. The shift $b$ drops out.','Ch.&nbsp;3&nbsp;&middot;&nbsp;YG&nbsp;3.8'],
 ['Which guess $\\hat x$ minimises $E[(X-\\hat x)^{2}]$?','$\\hat x=E[X]$, and the smallest value is $\\operatorname{Var}[X]$.','Ch.&nbsp;3&nbsp;&middot;&nbsp;YG&nbsp;3.8'],
 ['What are moments?','$E[X^{n}]$ is the $n$-th moment and $E[(X-\\mu_X)^{n}]$ the $n$-th central moment. The variance is the second central moment.','Ch.&nbsp;3&nbsp;&middot;&nbsp;YG&nbsp;3.8']
]},

/* ---------------------------------------------------------------- 4 ------ */
{t:'h2', num:'A.4', text:'Continuous random variables — Chapter 4'},

/* the CDF and the PDF */
{t:'table', cap:'The CDF and the PDF of a continuous random variable.', head:['Question','Result','Source'], rows:[
 ['When is $X$ a continuous random variable?','When its CDF $F_X(x)=P(X\\le x)$ is a continuous function, with no jumps. Then $P(X=x)=0$ for every $x$.','Ch.&nbsp;4&nbsp;&middot;&nbsp;YG&nbsp;4.2'],
 ['How does the CDF give interval probabilities?','$P(x_1<X\\le x_2)=F_X(x_2)-F_X(x_1)$ for any $X$. For a continuous $X$ the endpoints do not matter, so all four interval forms are equal.','Ch.&nbsp;4&nbsp;&middot;&nbsp;YG&nbsp;4.2'],
 ['What are the quantile and the median?','The $q$-quantile is a value $a$ with $F_X(a)=q$. The median is the $1/2$-quantile.','Ch.&nbsp;4&nbsp;&middot;&nbsp;YG&nbsp;4.2'],
 ['What is the PDF?','$f_X(x)=dF_X(x)/dx$, the slope of the CDF. For a short width $\\Delta$, $P(x<X\\le x+\\Delta)\\approx f_X(x)\\Delta$.','Ch.&nbsp;4&nbsp;&middot;&nbsp;YG&nbsp;4.3'],
 ['What are the properties of a PDF?','$f_X(x)\\ge0$, $F_X(x)=\\int_{-\\infty}^{x}f_X(u)\\,du$ and $\\int_{-\\infty}^{\\infty}f_X(x)\\,dx=1$. A density can exceed $1$.','Ch.&nbsp;4&nbsp;&middot;&nbsp;YG&nbsp;4.3'],
 ['How is a probability found from the PDF?','As an area: $P(x_1<X\\le x_2)=\\int_{x_1}^{x_2}f_X(x)\\,dx$. A value of $f_X$ is a density, not a probability.','Ch.&nbsp;4&nbsp;&middot;&nbsp;YG&nbsp;4.3']
]},

/* expected values */
{t:'table', cap:'Expected value, variance and moments of a continuous random variable.', head:['Question','Result','Source'], rows:[
 ['What is $E[X]$?','$\\mu_X=\\int_{-\\infty}^{\\infty}x\\,f_X(x)\\,dx$, the balance point of the density.','Ch.&nbsp;4&nbsp;&middot;&nbsp;YG&nbsp;4.4'],
 ['How is $E[g(X)]$ found?','$\\int_{-\\infty}^{\\infty}g(x)\\,f_X(x)\\,dx$. No density of $g(X)$ is needed. In general $E[g(X)]\\ne g(E[X])$.','Ch.&nbsp;4&nbsp;&middot;&nbsp;YG&nbsp;4.4'],
 ['What is $E[aX+b]$?','$aE[X]+b$. With $a=1$ and $b=-\\mu_X$ this gives $E[X-\\mu_X]=0$.','Ch.&nbsp;4&nbsp;&middot;&nbsp;YG&nbsp;4.4'],
 ['What are the variance and its shortcut?','$\\operatorname{Var}[X]=E[(X-\\mu_X)^{2}]=E[X^{2}]-\\mu_X^{2}$. The standard deviation $\\sigma_X=\\sqrt{\\operatorname{Var}[X]}$ is in the units of $X$.','Ch.&nbsp;4&nbsp;&middot;&nbsp;YG&nbsp;4.4'],
 ['What is the variance of $aX+b$?','$\\operatorname{Var}[aX+b]=a^{2}\\operatorname{Var}[X]$ and $\\sigma_{aX+b}=|a|\\,\\sigma_X$.','Ch.&nbsp;4&nbsp;&middot;&nbsp;YG&nbsp;4.4'],
 ['What is the $n$-th moment?','$E[X^{n}]=\\int_{-\\infty}^{\\infty}x^{n}f_X(x)\\,dx$. For a voltage across a $1\\,\\Omega$ resistor, $E[X^{2}]$ is the average power.','Ch.&nbsp;4&nbsp;&middot;&nbsp;YG&nbsp;4.4']
]},

/* the three families; the CDF column holds on the range */
{t:'table', cap:'The three families of continuous random variables. The CDF column holds on the range.', short:'The three families of continuous random variables.', head:['Family','Range $S_X$','PDF $f_X(x)$','CDF $F_X(x)$','$E[X]$','$\\operatorname{Var}[X]$','Source'], rows:[
 ['Uniform $(a,b)$, $b>a$',NW('$[a,b)$'),NW('$\\frac{1}{b-a}$'),NW('$\\frac{x-a}{b-a}$'),NW('$\\frac{a+b}{2}$'),NW('$\\frac{(b-a)^{2}}{12}$'),SRC4],
 ['Exponential $(\\lambda)$, $\\lambda>0$',NW('$[0,\\infty)$'),NW('$\\lambda e^{-\\lambda x}$'),NW('$1-e^{-\\lambda x}$'),NW('$\\frac{1}{\\lambda}$'),NW('$\\frac{1}{\\lambda^{2}}$'),SRC4],
 ['Gaussian $(\\mu,\\sigma)$, $\\sigma>0$',NW('$(-\\infty,\\infty)$'),NW('$\\frac{e^{-(x-\\mu)^{2}/2\\sigma^{2}}}{\\sqrt{2\\pi\\sigma^{2}}}$'),NW('$\\Phi\\big(\\frac{x-\\mu}{\\sigma}\\big)$'),NW('$\\mu$'),NW('$\\sigma^{2}$'),SRC4G]
]},
{t:'p', text:'Below the range $F_X=0$, and above it $F_X=1$. In Gaussian $(\\mu,\\sigma)$ the second parameter is the standard deviation. Many books write $N(\\mu,\\sigma^{2})$ for the same variable.'},
{t:'p', text:'An exponential $X$ is memoryless: $P(X>t+h\\mid X>t)=P(X>h)$ for $t,h\\ge0$. Its tail is $P(X>x)=e^{-\\lambda x}$ for $x\\ge0$ (Ch.&nbsp;4).'},

/* Gaussian probabilities */
{t:'table', cap:'Gaussian probabilities and the standard normal.', head:['Question','Result','Source'], rows:[
 ['What are $\\Phi$ and $Q$?','For the standard normal $Z$, Gaussian $(0,1)$: $\\Phi(z)=P(Z\\le z)$ and $Q(z)=P(Z>z)=1-\\Phi(z)$.','Ch.&nbsp;4&nbsp;&middot;&nbsp;YG&nbsp;4.6'],
 ['How is $\\Phi$ found at a negative $z$?','By symmetry, $\\Phi(-z)=1-\\Phi(z)=Q(z)$.','Ch.&nbsp;4&nbsp;&middot;&nbsp;YG&nbsp;4.6'],
 ['What is $aX+b$ for a Gaussian $X$?','For $a\\ne0$, $aX+b$ is Gaussian $(a\\mu+b,|a|\\sigma)$. So $Z=(X-\\mu)/\\sigma$ is Gaussian $(0,1)$.','Ch.&nbsp;4&nbsp;&middot;&nbsp;YG&nbsp;4.6'],
 ['How is a Gaussian probability found?','Standardise: $F_X(x)=\\Phi((x-\\mu)/\\sigma)$, so $P(a<X\\le b)=\\Phi((b-\\mu)/\\sigma)-\\Phi((a-\\mu)/\\sigma)$.','Ch.&nbsp;4&nbsp;&middot;&nbsp;YG&nbsp;4.6'],
 ['What share lies within $k$ standard deviations?','$P(|X-\\mu|\\le k\\sigma)=2\\Phi(k)-1$: about $0.6827$, $0.9545$ and $0.9973$ for $k=1,2,3$. These hold for every Gaussian. For other distributions they need not hold.','Ch.&nbsp;4&nbsp;&middot;&nbsp;YG&nbsp;4.6']
]},

/* the lookup tables, compact so each fits one page */
{t:'raw', html:GTAB_CSS},
{t:'p', text:'Read $\\Phi(z)$ for $z\\ge0$ from the next table. The row gives $z$ to one decimal, and the column adds the second decimal. So $\\Phi(1.25)\\approx0.8944$ sits in row $1.2$, column $0.05$. For $z<0$ use $\\Phi(z)=1-\\Phi(-z)$.'},
{t:'raw', html:'<div class="gtab">'},
{t:'table', cap:'The standard normal CDF $\\Phi(z)=P(Z\\le z)$ for $z$ from $0.00$ to $2.99$. Entries are rounded to four decimals below $z=2$ and to five decimals from $z=2$.', short:'The standard normal CDF.', head:['$z$'].concat(COLS), rows:PHI_ROWS},
{t:'raw', html:'</div>'},
{t:'p', text:'From $z=3$ on, read the tail $Q(z)=P(Z>z)=1-\\Phi(z)$ from the next table. Its three significant figures keep the digits that $1-\\Phi(z)$ would lose to rounding.'},
{t:'raw', html:'<div class="gtab q">'},
{t:'table', cap:'The standard normal tail $Q(z)=P(Z>z)=1-\\Phi(z)$ for $z$ from $3.00$ to $4.99$, to three significant figures.', short:'The standard normal tail.', head:['$z$'].concat(COLS), rows:Q_ROWS},
{t:'raw', html:'</div>'},

/* ---------------------------------------------------------------- 5 ------ */
{t:'h2', num:'A.5', text:'Multiple random variables — Chapter 5'},

/* the joint CDF */
{t:'table', cap:'The joint CDF of two random variables.', head:['Question','Result','Source'], rows:[
 ['What is the joint CDF?','$F_{X,Y}(x,y)=P(X\\le x,Y\\le y)$ for all real $x$ and $y$: the probability of the quadrant below and to the left of $(x,y)$.','Ch.&nbsp;5&nbsp;&middot;&nbsp;YG&nbsp;5.1'],
 ['What are its properties?','$0\\le F_{X,Y}\\le1$, $F_{X,Y}(\\infty,\\infty)=1$, $F_{X,Y}(-\\infty,y)=F_{X,Y}(x,-\\infty)=0$, and $F_{X,Y}$ is nondecreasing in each argument.','Ch.&nbsp;5&nbsp;&middot;&nbsp;YG&nbsp;5.1'],
 ['How are the marginal CDFs found?','$F_X(x)=F_{X,Y}(x,\\infty)$ and $F_Y(y)=F_{X,Y}(\\infty,y)$.','Ch.&nbsp;5&nbsp;&middot;&nbsp;YG&nbsp;5.1'],
 ['What is the probability of a rectangle?','For $x_1<x_2$ and $y_1<y_2$, $P(x_1<X\\le x_2,\\,y_1<Y\\le y_2)=F_{X,Y}(x_2,y_2)-F_{X,Y}(x_2,y_1)-F_{X,Y}(x_1,y_2)+F_{X,Y}(x_1,y_1)$. The lower edges are left out.','Ch.&nbsp;5&nbsp;&middot;&nbsp;YG&nbsp;5.1']
]},

/* joint and marginal PMF and PDF */
{t:'table', cap:'Joint and marginal PMFs and PDFs.', head:['Question','Result','Source'], rows:[
 ['What is the joint PMF?','$P_{X,Y}(x,y)=P(X=x,Y=y)$, with range $S_{X,Y}$, the points of positive probability. It is never negative and sums to $1$.','Ch.&nbsp;5&nbsp;&middot;&nbsp;YG&nbsp;5.2'],
 ['How is an event found from the joint PMF?','$P(A)=\\sum_{(x,y)\\in A}P_{X,Y}(x,y)$, the sum over the points in $A$.','Ch.&nbsp;5&nbsp;&middot;&nbsp;YG&nbsp;5.2'],
 ['How are the marginal PMFs found?','$P_X(x)=\\sum_{y}P_{X,Y}(x,y)$ and $P_Y(y)=\\sum_{x}P_{X,Y}(x,y)$: the row and column sums of the table. The marginals do not fix the joint PMF.','Ch.&nbsp;5&nbsp;&middot;&nbsp;YG&nbsp;5.3'],
 ['What is the joint PDF?','$f_{X,Y}$ with $F_{X,Y}(x,y)=\\int_{-\\infty}^{x}\\int_{-\\infty}^{y}f_{X,Y}(u,v)\\,dv\\,du$, so $f_{X,Y}=\\partial^{2}F_{X,Y}/\\partial x\\,\\partial y$ where the derivative exists. It is never negative and integrates to $1$.','Ch.&nbsp;5&nbsp;&middot;&nbsp;YG&nbsp;5.4'],
 ['How is a region probability found from the joint PDF?','$P(A)=\\iint_Af_{X,Y}(x,y)\\,dx\\,dy$, with the inner limits read at each value of the outer variable. For a constant density, area share equals probability for every region.','Ch.&nbsp;5&nbsp;&middot;&nbsp;YG&nbsp;5.4'],
 ['How are the marginal PDFs found?','$f_X(x)=\\int_{-\\infty}^{\\infty}f_{X,Y}(x,y)\\,dy$ and $f_Y(y)=\\int_{-\\infty}^{\\infty}f_{X,Y}(x,y)\\,dx$, over every piece of the slice.','Ch.&nbsp;5&nbsp;&middot;&nbsp;YG&nbsp;5.5']
]},

/* independence */
{t:'table', cap:'Independent random variables.', head:['Question','Result','Source'], rows:[
 ['When are $X$ and $Y$ independent?','When $P_{X,Y}(x,y)=P_X(x)P_Y(y)$, or $f_{X,Y}(x,y)=f_X(x)f_Y(y)$, for all $x$ and $y$.','Ch.&nbsp;5&nbsp;&middot;&nbsp;YG&nbsp;5.6'],
 ['What does the support say?','Independence needs the support to pair every possible $x$ with every possible $y$. A triangle or a disc does not, so such a pair is dependent even when the formula of its density factorises.','Ch.&nbsp;5&nbsp;&middot;&nbsp;YG&nbsp;5.6'],
 ['When do marginals fix the joint model?','For independent variables only: the joint PMF or PDF is the product of the marginals.','Ch.&nbsp;5&nbsp;&middot;&nbsp;YG&nbsp;5.6']
]},

/* expected values of two random variables */
{t:'table', cap:'Expected values of functions of two random variables.', head:['Question','Result','Source'], rows:[
 ['How is $E[g(X,Y)]$ found?','$\\sum_x\\sum_yg(x,y)P_{X,Y}(x,y)$ or $\\iint g(x,y)f_{X,Y}(x,y)\\,dx\\,dy$. The model of $g(X,Y)$ is not needed. In general $E[g(X,Y)]\\ne g(E[X],E[Y])$.','Ch.&nbsp;5&nbsp;&middot;&nbsp;YG&nbsp;5.7'],
 ['What does linearity give?','$E[\\sum_ia_ig_i(X,Y)]=\\sum_ia_iE[g_i(X,Y)]$, so $E[X+Y]=E[X]+E[Y]$ for any pair, when the expected values are finite.','Ch.&nbsp;5&nbsp;&middot;&nbsp;YG&nbsp;5.7'],
 ['What is $\\operatorname{Var}[X+Y]$?','$\\operatorname{Var}[X]+\\operatorname{Var}[Y]+2\\operatorname{Cov}[X,Y]$, where $\\operatorname{Cov}[X,Y]=E[(X-\\mu_X)(Y-\\mu_Y)]$ is the cross term.','Ch.&nbsp;5&nbsp;&middot;&nbsp;YG&nbsp;5.7']
]},

/* covariance and correlation */
{t:'table', cap:'Covariance, correlation and the correlation coefficient.', head:['Question','Result','Source'], rows:[
 ['What are the covariance and the correlation?','$\\operatorname{Cov}[X,Y]=E[(X-\\mu_X)(Y-\\mu_Y)]=r_{X,Y}-\\mu_X\\mu_Y$, with the correlation $r_{X,Y}=E[XY]$. For $X=Y$ they are $\\operatorname{Var}[X]$ and $E[X^{2}]$.','Ch.&nbsp;5&nbsp;&middot;&nbsp;YG&nbsp;5.8'],
 ['What is the correlation coefficient?','$\\rho_{X,Y}=\\operatorname{Cov}[X,Y]/(\\sigma_X\\sigma_Y)$, defined when both variances are positive and finite. It has no units and $-1\\le\\rho_{X,Y}\\le1$.','Ch.&nbsp;5&nbsp;&middot;&nbsp;YG&nbsp;5.8'],
 ['How do linear changes act?','$\\operatorname{Cov}[aX+b,cY+d]=ac\\operatorname{Cov}[X,Y]$. For $ac\\ne0$, $\\rho_{aX+b,cY+d}=\\operatorname{sign}(ac)\\rho_{X,Y}$. If $Y=aX+b$ with $a\\ne0$, then $\\rho_{X,Y}=\\pm1$ with the sign of $a$.','Ch.&nbsp;5&nbsp;&middot;&nbsp;YG&nbsp;5.8'],
 ['What do uncorrelated and orthogonal mean?','Uncorrelated: $\\operatorname{Cov}[X,Y]=0$. Orthogonal: $r_{X,Y}=0$. The two agree only when $\\mu_X\\mu_Y=0$.','Ch.&nbsp;5&nbsp;&middot;&nbsp;YG&nbsp;5.8'],
 ['What does independence give?','$E[g(X)h(Y)]=E[g(X)]E[h(Y)]$, so $r_{X,Y}=\\mu_X\\mu_Y$, $\\operatorname{Cov}[X,Y]=0$ and $\\operatorname{Var}[X+Y]=\\operatorname{Var}[X]+\\operatorname{Var}[Y]$. Uncorrelated pairs need not be independent.','Ch.&nbsp;5&nbsp;&middot;&nbsp;YG&nbsp;5.8']
]},

/* ---------------------------------------------------------------- 6 ------ */
{t:'h2', num:'A.6', text:'Probability models of derived random variables — Chapter 6'},

/* the CDF method and its checks */
{t:'table', cap:'The CDF method for a derived random variable and its checks.', head:['Question','Result','Source'], rows:[
 ['What is a derived random variable?','$W=g(X)$ or $W=g(X,Y)$, a function of random variables that already have a model. Its model is written $S_W$, $P_W$, $F_W$ and $f_W$.','Ch.&nbsp;6&nbsp;&middot;&nbsp;YG&nbsp;6.1'],
 ['What are the two steps of the CDF method?','Write $F_W(w)=P(W\\le w)$ as an event about $X$ or $(X,Y)$ and find its probability, one case of $w$ at a time. Then $f_W(w)=dF_W(w)/dw$ where the derivative exists.','Ch.&nbsp;6&nbsp;&middot;&nbsp;YG&nbsp;6.2'],
 ['How is a derived CDF checked?','Where two pieces of $F_W$ meet, they give the same value, so there is no jump. The density has area $1$. At a break point $f_W$ is not defined.','Ch.&nbsp;6&nbsp;&middot;&nbsp;YG&nbsp;6.2'],
 ['What does a scale or a shift do?','$W=aX$ with $a>0$: $F_W(w)=F_X(w/a)$. With $a<0$ and $X$ continuous: $F_W(w)=1-F_X(w/a)$. For a continuous $X$, in both cases $f_W(w)=\\tfrac1{\\lvert a\\rvert}f_X(w/a)$. $W=X+b$: $F_W(w)=F_X(w-b)$.','Ch.&nbsp;6&nbsp;&middot;&nbsp;YG&nbsp;6.2'],
 ['Which families keep their form under scaling?','An exponential of rate $\\lambda$ times $a>0$ is exponential of rate $\\lambda/a$. A Gaussian $(\\mu,\\sigma)$ times $a\\ne0$, plus $b$, is Gaussian $(a\\mu+b,\\lvert a\\rvert\\sigma)$.','Ch.&nbsp;6&nbsp;&middot;&nbsp;YG&nbsp;6.2'],
 ['What changes when $g$ is many-to-one?','$\\{g(X)\\le w\\}$ can hold more than one piece of the $x$-axis, as $\\{X^{2}\\le w\\}=\\{-\\sqrt w\\le X\\le\\sqrt w\\}$. Every piece counts.','Ch.&nbsp;6&nbsp;&middot;&nbsp;YG&nbsp;6.2']
]},

/* the discrete and continuous rules side by side */
{t:'table', cap:'The discrete and continuous rules of Sections 6.1, 6.2, 6.4 and 6.5 side by side (Ch.&nbsp;6&nbsp;&middot;&nbsp;YG&nbsp;6.1, 6.2, 6.4, 6.5). The last row needs independent $X$ and $Y$, and its discrete form needs integer values.', short:'The discrete and continuous rules of Chapter 6 side by side.', head:['Result','Discrete','Continuous'], rows:[
 ['$W=g(X)$','$P_W(w)=\\sum_{g(x)=w}P_X(x)$','$F_W(w)=P\\big(g(X)\\le w\\big)$, then $f_W=dF_W/dw$'],
 ['$W=g(X,Y)$','$P_W(w)=\\sum_{g(x,y)=w}P_{X,Y}(x,y)$','$F_W(w)=\\iint_{g(x,y)\\le w}f_{X,Y}(x,y)\\,dx\\,dy$'],
 ['$W=X+Y$','The row above with $g(x,y)=x+y$','$f_W(w)=\\int f_{X,Y}(x,w-x)\\,dx$'],
 ['$W=X+Y$, independent','$P_W(w)=\\sum_kP_X(k)P_Y(w-k)$','$f_W(w)=\\int f_X(w-y)f_Y(y)\\,dy$']
]},

/* the maximum, the minimum and the sum */
{t:'table', cap:'The maximum, the minimum and the sum of two random variables.', head:['Question','Result','Source'], rows:[
 ['What is the CDF of the maximum?','$\\{\\max(X,Y)\\le w\\}=\\{X\\le w\\}\\cap\\{Y\\le w\\}$, so $F_{\\max}(w)=F_{X,Y}(w,w)$ for any pair. For independent $X$ and $Y$, $F_{\\max}(w)=F_X(w)F_Y(w)$.','Ch.&nbsp;6&nbsp;&middot;&nbsp;YG&nbsp;6.4'],
 ['What is the CDF of the minimum?','$\\{\\min(X,Y)>w\\}=\\{X>w\\}\\cap\\{Y>w\\}$, so $F_{\\min}(w)=1-P(X>w,Y>w)$ for any pair. For independent $X$ and $Y$, $F_{\\min}(w)=1-(1-F_X(w))(1-F_Y(w))$.','Ch.&nbsp;6&nbsp;&middot;&nbsp;YG&nbsp;6.4'],
 ['What is the minimum of two independent exponentials?','An exponential whose rate is the sum of the two rates: $P(\\min(X,Y)>w)=e^{-(\\lambda+\\mu)w}$ for $w\\ge0$.','Ch.&nbsp;6&nbsp;&middot;&nbsp;YG&nbsp;6.4'],
 ['What is the PDF of the sum?','$f_W(w)=\\int f_{X,Y}(x,w-x)\\,dx$, the joint density along the line $x+y=w$. It comes from $F_W(w)=\\iint_{x+y\\le w}f_{X,Y}\\,dx\\,dy$ by a derivative.','Ch.&nbsp;6&nbsp;&middot;&nbsp;YG&nbsp;6.5']
]},

/* the convolution integral and sum */
{t:'table', cap:'The convolution integral and the convolution sum.', head:['Question','Result','Source'], rows:[
 ['What is the convolution integral?','For independent $X$ and $Y$, $f_W(w)=(f_X*f_Y)(w)=\\int_{-\\infty}^{\\infty}f_X(w-y)f_Y(y)\\,dy=\\int_{-\\infty}^{\\infty}f_X(x)f_Y(w-x)\\,dx$.','Ch.&nbsp;6&nbsp;&middot;&nbsp;YG&nbsp;6.5'],
 ['How is it read?','Flip $f_X$, slide it by $w$ and multiply it point by point with $f_Y$. The area under the product is $f_W(w)$, not the area where the two curves overlap.','Ch.&nbsp;6&nbsp;&middot;&nbsp;YG&nbsp;6.5'],
 ['What is the convolution sum?','For independent integer-valued $X$ and $Y$, $P_W(w)=\\sum_kP_X(k)P_Y(w-k)$, over the $k$ where both factors are positive. It is the rule for $P_W$ with $g(x,y)=x+y$.','Ch.&nbsp;6&nbsp;&middot;&nbsp;YG&nbsp;6.5'],
 ['What is the sum of two independent exponentials of the same rate?','$f_W(w)=\\lambda^{2}we^{-\\lambda w}$ for $w\\ge0$. It is not exponential.','Ch.&nbsp;6&nbsp;&middot;&nbsp;YG&nbsp;6.5']
]},

/* ---------------------------------------------------------------- 7 ------ */
{t:'h2', num:'A.7', text:'Conditional probability models — Chapter 7'},

/* the cut-and-divide rule given an event */
{t:'table', cap:'A random variable given an event: the cut-and-divide rule.', head:['Question','Result','Source'], rows:[
 ['What are the conditional PMF, CDF and PDF given $B$?','For $P(B)>0$: $P_{X|B}(x)=P(X=x\\mid B)$, $F_{X|B}(x)=P(X\\le x\\mid B)$ and $f_{X|B}=dF_{X|B}/dx$. The conditional model adds or integrates to $1$.','Ch.&nbsp;7&nbsp;&middot;&nbsp;YG&nbsp;7.1'],
 ['What is the cut-and-divide rule?','For an event $B$ about $X$ alone, $P_{X|B}(x)=P_X(x)/P(B)$ and $f_{X|B}(x)=f_X(x)/P(B)$ for $x\\in B$, and $0$ elsewhere. $P(B)$ is the total of the kept part.','Ch.&nbsp;7&nbsp;&middot;&nbsp;YG&nbsp;7.1'],
 ['What is the partition theorem?','For a partition $B_1,\\dots,B_m$ with every $P(B_i)>0$: $P_X(x)=\\sum_iP_{X|B_i}(x)P(B_i)$ and $f_X(x)=\\sum_if_{X|B_i}(x)P(B_i)$. It is total probability applied to a PMF or PDF.','Ch.&nbsp;7&nbsp;&middot;&nbsp;YG&nbsp;7.1'],
 ['What is the joint model given $B$?','$P_{X,Y|B}=P_{X,Y}/P(B)$ and $f_{X,Y|B}=f_{X,Y}/P(B)$ on $B$, and $0$ elsewhere. An event in both variables can make independent $X$ and $Y$ dependent.','Ch.&nbsp;7&nbsp;&middot;&nbsp;YG&nbsp;7.3'],
 ['What is the model given $Y=y$?','$P_{X|Y}(x\\mid y)=P_{X,Y}(x,y)/P_Y(y)$ for $P_Y(y)>0$, and $f_{X|Y}(x\\mid y)=f_{X,Y}(x,y)/f_Y(y)$ for $f_Y(y)>0$: the slice at $y$ divided by its total.','Ch.&nbsp;7&nbsp;&middot;&nbsp;YG&nbsp;7.4'],
 ['What are the product rule and the independence test?','$f_{X,Y}=f_{X|Y}f_Y=f_{Y|X}f_X$. $X$ and $Y$ are independent if and only if $f_{X|Y}(x\\mid y)=f_X(x)$ for every $y$ with $f_Y(y)>0$.','Ch.&nbsp;7&nbsp;&middot;&nbsp;YG&nbsp;7.4']
]},

/* the discrete and continuous forms side by side */
{t:'table', cap:'The discrete and continuous forms of Sections 7.1 to 7.5 side by side (Ch.&nbsp;7&nbsp;&middot;&nbsp;YG&nbsp;7.1&ndash;7.5). Every conditioning event or value has positive probability or density.', short:'The discrete and continuous forms of Chapter 7 side by side.', head:['Result','Discrete','Continuous'], rows:[
 ['Model given $B$, for $x\\in B$','$P_{X|B}(x)=P_X(x)/P(B)$','$f_{X|B}(x)=f_X(x)/P(B)$'],
 ['Two variables given $B$, on $B$','$P_{X,Y|B}=P_{X,Y}/P(B)$','$f_{X,Y|B}=f_{X,Y}/P(B)$'],
 ['Partition theorem','$P_X(x)=\\sum_iP_{X|B_i}(x)P(B_i)$','$f_X(x)=\\sum_if_{X|B_i}(x)P(B_i)$'],
 ['Mean given $B$','$E[X\\mid B]=\\sum_xx\\,P_{X|B}(x)$','$E[X\\mid B]=\\int x\\,f_{X|B}(x)\\,dx$'],
 ['Model given $Y=y$','$P_{X|Y}(x\\mid y)=P_{X,Y}(x,y)/P_Y(y)$','$f_{X|Y}(x\\mid y)=f_{X,Y}(x,y)/f_Y(y)$'],
 ['Mean given $Y=y$','$E[X\\mid Y=y]=\\sum_xx\\,P_{X|Y}(x\\mid y)$','$E[X\\mid Y=y]=\\int x\\,f_{X|Y}(x\\mid y)\\,dx$'],
 ['Iterated expectation','$\\sum_yE[X\\mid Y=y]P_Y(y)=E[X]$','$\\int E[X\\mid Y=y]f_Y(y)\\,dy=E[X]$']
]},

/* conditional mean and variance, and iterated expectation */
{t:'table', cap:'Conditional means and variances, and iterated expectation.', head:['Question','Result','Source'], rows:[
 ['What are the conditional mean and variance given $B$?','$E[X\\mid B]$ and $E[g(X)\\mid B]$ sum or integrate against the conditional model. $\\operatorname{Var}[X\\mid B]=E[X^{2}\\mid B]-(E[X\\mid B])^{2}$ and $\\sigma_{X|B}=\\sqrt{\\operatorname{Var}[X\\mid B]}$.','Ch.&nbsp;7&nbsp;&middot;&nbsp;YG&nbsp;7.2'],
 ['Can conditioning raise the variance?','Yes. $\\operatorname{Var}[X\\mid B]$ can be larger or smaller than $\\operatorname{Var}[X]$, and the variance of a mixture is not the weighted average of the conditional variances.','Ch.&nbsp;7&nbsp;&middot;&nbsp;YG&nbsp;7.2'],
 ['What is the mean over a partition?','$E[X]=\\sum_iE[X\\mid B_i]P(B_i)$, with the case probabilities as weights, never equal weights.','Ch.&nbsp;7&nbsp;&middot;&nbsp;YG&nbsp;7.2'],
 ['What is $E[X\\mid Y]$?','$g(y)=E[X\\mid Y=y]$ sums or integrates $x$ against $P_{X|Y}$ or $f_{X|Y}$. $E[X\\mid Y]=g(Y)$ is a random variable. For independent $X$ and $Y$ it equals $E[X]$.','Ch.&nbsp;7&nbsp;&middot;&nbsp;YG&nbsp;7.5'],
 ['What is iterated expectation?','$E\\big[E[X\\mid Y]\\big]=E[X]$, the conditional means weighted by $P_Y$ or $f_Y$. Also $E\\big[E[g(X)\\mid Y]\\big]=E[g(X)]$.','Ch.&nbsp;7&nbsp;&middot;&nbsp;YG&nbsp;7.5']
]},

];
})();
