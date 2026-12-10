/* ==========================================================================
   Module 0 — Orientation.

   The course opening, laid out as the sibling courses' openings are: why an
   engineer needs probability, what a probability model is made of, the
   frequency reading of a probability, where the subject is met, the book,
   the map and the controls. It carries no examinable method and therefore no
   question section.
   ========================================================================== */
(function(){
const P = PLOT, C = P.COL;
/* photographs live in 77_images.js as data URIs */
const cover = (k, alt) => `<img class="cover" src="${IMG[k]}" alt="${alt}">`;

/* A seeded uniform generator (mulberry32), so every simulated run is the same
   on every build and the artifact stays byte-reproducible. */
function urng(seed){
  let a = seed>>>0;
  return () => { a = (a + 0x6D2B79F5)>>>0; let t = a;
    t = Math.imul(t ^ (t>>>15), t | 1); t ^= t + Math.imul(t ^ (t>>>7), t | 61);
    return ((t ^ (t>>>14))>>>0) / 4294967296; };
}
/* A seeded standard Gaussian, by Box–Muller on the uniform generator. */
function grng(seed){
  const u = urng(seed);
  return () => Math.sqrt(-2*Math.log(u()+1e-12)) * Math.cos(2*Math.PI*u());
}

/* The running share of heads in one seeded run of n fair coin tosses. */
function headShare(seed, n){
  const u = urng(seed), out = []; let h = 0;
  for(let k=1;k<=n;k++){ if(u() < 0.5) h++; out.push([k, h/k]); }
  return out;
}

/* The cover figure: three runs of a fair coin, each the running share of
   heads after k tosses, settling towards one half. */
function figCover(){
  const N = 1000;
  const a = P.Axes({w:1000,h:300,xr:[0,N],yr:[0,1],
    xlabel:'\\text{number of tosses } n', ylabel:'\\text{share of heads}',
    pad:{l:64,r:24,t:20,b:44}, xtarget:5, yticksOverride:[0,0.5,1]});
  a.hline(0.5, {color:C.muted, dash:'6 5'});
  [[7,C.in],[19,C.h],[31,C.mid]].forEach(([s,col])=> a.poly(headShare(s, N), {color:col, width:1.9}));
  a.note(N, 0.56, 'P(\\text{heads})=\\tfrac12', {tex:true, anchor:'end', color:C.ink, fs:15});
  return a.svg();
}

/* One quantity measured again and again: a 5 V source read by a voltmeter
   with Gaussian error of standard deviation 0.05 V. The readings are dots in
   the order they were taken; the histogram of all of them stands beside. */
function figRepeat(){
  const g = grng(5), n = 60, v = Array.from({length:n}, () => 5 + 0.05*g());
  const a = P.Axes({w:620,h:340,xr:[0,n+1],yr:[4.8,5.2],
    xlabel:'\\text{reading number}', ylabel:'\\text{volts}',
    pad:{l:64,r:22,t:20,b:44}, xtarget:6, yticksOverride:[4.8,4.9,5,5.1,5.2]});
  a.hline(5, {color:C.muted, dash:'6 5'});
  v.forEach((y,k)=> a.point(k+1, y, {color:C.in, r:3.6}));
  a.note(n+0.5, 5.165, '\\text{true value } 5\\ \\text{V}', {tex:true, anchor:'end', color:C.ink, fs:14});
  return a.svg();
}

/* A probability model as four blocks, left to right: the experiment, the set
   of its outcomes, the events built from them, and the number each event is
   given. Under each block sits the die-roll instance of it. */
function figModel(){
  const it = [], bw = 196, bh = 66, x = 24, gap = 118, y0 = 20;
  const names = ['Experiment','Sample space','Events','Probability'];
  const inst  = ['\\text{roll one die}','S=\\{1,2,\\dots,6\\}','A=\\{2,4,6\\}','P(A)=\\tfrac36=\\tfrac12'];
  const gloss = ['a procedure and what is observed','every possible outcome','sets of outcomes','a number for each event'];
  names.forEach((nm,i)=>{
    const y = y0 + i*gap;
    it.push({t:'box',x,y,w:bw,h:bh,label:'',color:i===3?C.h:null});
    it.push({t:'text',x:x+bw/2,y:y+bh/2+6,label:nm,fs:18,color:C.ink});
    it.push({t:'text',x:x+bw+40,y:y+24,label:gloss[i],fs:14,anchor:'start'});
    it.push({t:'text',x:x+bw+40,y:y+56,label:inst[i],tex:true,fs:19,anchor:'start',color:i===3?C.h:C.in});
    if(i<3) it.push({t:'arrow',x1:x+bw/2,y1:y+bh,x2:x+bw/2,y2:y+gap});
  });
  return P.blocks({w:600,h:y0+3*gap+bh+16,items:it});
}

/* The share of heads in one run of n tosses, for the slider under the
   frequency scene. The default n = 1000 draws the run the caption describes. */
function figFreq(v){
  const n = v && v.n ? Math.round(v.n) : 1000, run = headShare(7, n), last = run[run.length-1][1];
  const a = P.Axes({w:620,h:360,xr:[0,n],yr:[0,1],
    xlabel:'\\text{number of tosses } n', ylabel:'\\text{share of heads}',
    pad:{l:64,r:22,t:20,b:44}, xtarget:5, yticksOverride:[0,0.25,0.5,0.75,1]});
  a.hline(0.5, {color:C.muted, dash:'6 5'});
  a.poly(run, {color:C.in, width:2});
  a.point(n, last, {color:C.coral, r:5});
  a.note(n, last > 0.5 ? last+0.09 : last-0.09, `${(last).toFixed(3)}`, {anchor:'end', color:C.coral, fs:15});
  return a.svg();
}

/* ---- the gallery: four places a probability model is used ---- */
/* Binomial probabilities by the recursion p(k+1)/p(k) = (n-k)/(k+1) · p/(1-p). */
function binom(n, p){
  const out = [Math.pow(1-p, n)];
  for(let k=0;k<n;k++) out.push(out[k]*(n-k)/(k+1)*p/(1-p));
  return out;
}
function poisson(lam, kmax){
  const out = [Math.exp(-lam)];
  for(let k=0;k<kmax;k++) out.push(out[k]*lam/(k+1));
  return out;
}
const GAL = {w:520,h:300,pad:{l:62,r:20,t:20,b:44}};
function galleryFigs(){
  /* a: bit errors in a 100-bit packet, each bit wrong with probability 0.02 */
  const a = P.Axes(Object.assign({}, GAL, {xr:[-0.5,8.5],yr:[0,0.3],
    xlabel:'\\text{bit errors in a packet}', ylabel:'\\text{probability}', xticksOverride:[0,2,4,6,8], yticksOverride:[0,0.1,0.2,0.3]}));
  a.stem(binom(100,0.02).slice(0,9).map((p,k)=>[k,p]), {color:C.in});
  /* b: calls reaching a switch in one minute, Poisson with mean 4 */
  const b = P.Axes(Object.assign({}, GAL, {xr:[-0.5,12.5],yr:[0,0.24],
    xlabel:'\\text{calls in one minute}', ylabel:'\\text{probability}', xticksOverride:[0,2,4,6,8,10,12], yticksOverride:[0,0.1,0.2]}));
  b.stem(poisson(4,12).map((p,k)=>[k,p]), {color:C.mid});
  /* c: lifetime of a component, exponential with mean 2 years; P(T > 3) shaded */
  const c = P.Axes(Object.assign({}, GAL, {xr:[0,8],yr:[0,0.55],
    xlabel:'t\\ (\\text{years})', ylabel:'f_T(t)', xtarget:4, yticksOverride:[0,0.25,0.5]}));
  c.area(t=>0.5*Math.exp(-t/2), 3, 8, {color:C.dec.h});
  c.curve(t=>0.5*Math.exp(-t/2), {color:C.h, width:2.2});
  c.note(3.3, 0.16, 'P(T>3)', {tex:true, color:C.h, fs:15});
  /* d: resistance of a 100-ohm resistor, Gaussian with sigma 1 ohm; the 2% band shaded */
  const gs = x => Math.exp(-((x-100)**2)/2)/Math.sqrt(2*Math.PI);
  const d = P.Axes(Object.assign({}, GAL, {xr:[96,104],yr:[0,0.46],
    xlabel:'R\\ (\\Omega)', ylabel:'f_R(r)', xticksOverride:[96,98,100,102,104], yticksOverride:[0,0.2,0.4]}));
  d.area(gs, 98, 102, {color:C.dec.out});
  d.curve(gs, {color:C.out, width:2.2});
  return {a:a.svg(), b:b.svg(), c:c.svg(), d:d.svg()};
}

/* ---- the course map ---- */
const COURSE_PATH = CONTENT.COURSE_PATH = [
  {m:'M1', t:'Experiments and probabilities', label:['Experiments','and events'], s:'axioms · conditional · Bayes',
   dep:'Start here: an experiment, its outcomes and the events built from them.',
   add:'Give each event a probability that obeys three axioms, condition on what is known, and turn evidence around with Bayes’ rule.',
   next:'Module 2 builds experiments in stages and counts their outcomes.'},
  {m:'M2', t:'Sequential experiments', label:['Sequential','experiments'], s:'trees · counting · trials',
   dep:'Use conditional probability and independence from Module 1.',
   add:'Draw an experiment as a tree, count outcomes with permutations and combinations, and repeat independent trials.',
   next:'Module 3 gives each outcome a number.'},
  {m:'M3', t:'Discrete random variables', label:['Discrete','variables'], s:'PMF · CDF · mean · variance',
   dep:'Take the counting and the independent trials of Module 2.',
   add:'Describe a random number by its PMF and CDF, meet the standard families, and summarise them by a mean and a variance.',
   next:'Module 4 lets the number take any value in an interval.'},
  {m:'M4', t:'Continuous random variables', label:['Continuous','variables'], s:'PDF · Gaussian · exponential',
   dep:'Keep the CDF, the mean and the variance of Module 3.',
   add:'Describe a random number by a density, and work with the uniform, exponential and Gaussian families.',
   next:'Module 5 looks at two random numbers at once.'},
  {m:'M5', t:'Multiple random variables', label:['Multiple','variables'], s:'joint · marginal · covariance',
   dep:'Use the PMF and PDF of Modules 3 and 4.',
   add:'Describe two random variables together, find each one alone, and measure how they move together.',
   next:'Module 6 builds new random variables from old ones.'},
  {m:'M6', t:'Derived random variables', label:['Derived','variables'], s:'g(X) · sums · max and min',
   dep:'Start from a joint model of Module 5.',
   add:'Find the distribution of a function of one or two random variables, including sums, maxima and minima.',
   next:'Module 7 updates a model when something is observed.'},
  {m:'M7', t:'Conditional probability models', label:['Conditional','models'], s:'given an event · given Y = y',
   dep:'Return to conditional probability of Module 1, now for random variables.',
   add:'Condition a random variable on an event or on another random variable, and find the conditional mean.',
   next:'The path closes where it began: with what an observation tells us.'}
];

/* A node label is drawn over its own disc, with the orbit and a spoke behind it,
   so it carries the halo every figure label carries. */
const MAPHALO = 'paint-order="stroke" stroke="var(--fig-halo,#FFFFFF)"'
  + ' stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round"';

function conceptMap(){
  const cx=500, cy=300, R=222, nodeR=78;
  const g=[];
  /* The orbit is cut into one arc between neighbours, each stopping clear of
     the disc it runs into, so nothing drawn crosses a label. */
  const N=COURSE_PATH.length, ang=i=>(-90+i*360/N)*Math.PI/180;
  const gap=Math.asin(Math.min(1,(nodeR+6)/R));
  for(let i=0;i<N;i++){
    const a0=ang(i)+gap, a1=ang(i+1)-gap;
    if(a1<=a0) continue;
    const p0=[cx+R*Math.cos(a0), cy+R*Math.sin(a0)], p1=[cx+R*Math.cos(a1), cy+R*Math.sin(a1)];
    g.push(`<path class="course-orbit" d="M${p0[0].toFixed(1)},${p0[1].toFixed(1)} A${R},${R} 0 0 1 ${p1[0].toFixed(1)},${p1[1].toFixed(1)}"/>`);
  }
  g.push(`<circle class="course-core" cx="${cx}" cy="${cy}" r="92"/>`);
  g.push(`<text class="course-core-k" x="${cx}" y="${cy-12}" text-anchor="middle">M0</text>`);
  g.push(`<text class="course-core-t" x="${cx}" y="${cy+20}" text-anchor="middle">orientation</text>`);
  COURSE_PATH.forEach((n,i)=>{
    const a=ang(i);
    const x=cx+R*Math.cos(a), y=cy+R*Math.sin(a);
    const x0=cx+94*Math.cos(a), y0=cy+94*Math.sin(a);
    const x1=cx+(R-nodeR-4)*Math.cos(a), y1=cy+(R-nodeR-4)*Math.sin(a);
    g.push(`<line class="course-spoke" style="--i:${i}" x1="${x0.toFixed(1)}" y1="${y0.toFixed(1)}" x2="${x1.toFixed(1)}" y2="${y1.toFixed(1)}"/>`);
    const lines=n.label||[n.t];
    const title=lines.map((line,j)=>`<text class="course-node-title" ${MAPHALO} x="${x.toFixed(1)}" y="${(y-(lines.length===1?4:18)+j*28).toFixed(1)}" text-anchor="middle">${line}</text>`).join('');
    const idY=y+(lines.length===1?25:40);
    g.push(`<g class="course-node${i===0?' is-active':''}" style="--i:${i}" data-course-node="${n.m}" role="button" tabindex="0" aria-label="${n.m}: ${n.t}" aria-pressed="${i===0?'true':'false'}">
      <circle class="course-node-disc" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${nodeR}"/>
      ${title}
      <text class="course-node-id" ${MAPHALO} x="${x.toFixed(1)}" y="${idY.toFixed(1)}" text-anchor="middle">${n.m}</text>
    </g>`);
  });
  return `<svg class="course-map-svg" viewBox="190 -10 620 620" xmlns="http://www.w3.org/2000/svg" aria-label="Interactive course map. Select a module to read its place in the course." font-family="var(--sans)">${g.join('')}</svg>`;
}

function courseMapPanel(){
  const buttons = COURSE_PATH.map((n,i)=>`<button class="course-path-btn${i===0?' is-active':''}" data-course-node="${n.m}" aria-pressed="${i===0?'true':'false'}">${n.m}</button>`).join('');
  return `<section class="course-map-panel" data-course-map-panel aria-live="polite">
    <p class="course-map-kicker">THE LEARNING PATH <span>01 / ${String(COURSE_PATH.length).padStart(2,'0')}</span></p>
    <h3>${COURSE_PATH[0].t}</h3>
    <p class="course-map-topic">${COURSE_PATH[0].s}</p>
    <div class="course-map-copy"><p><b>Uses.</b> ${COURSE_PATH[0].dep}</p><p><b>Adds.</b> ${COURSE_PATH[0].add}</p><p><b>Leads to.</b> ${COURSE_PATH[0].next}</p></div>
    <div class="course-map-controls" aria-label="Choose a module">${buttons}</div>
    <p class="course-map-hint">Select a node or module label to follow the dependency chain.</p>
  </section>`;
}


const SC = [

/* The cover takes no address. It is left out of `CONTENT.SECTIONS`, and an
   address is derived only for a scene that is declared there. */
{ id:'title', module:'M0', nav:'Title', title:'Probability and Random Variables',
  keywords:'title cover version', steps:0, blocks:[
  {t:'stack', style:'justify-content:center;flex:1;align-items:flex-start', items:[
    {t:'eyebrow', text:'Interactive learning artifact · Modules 0–7'},
    {t:'title', level:1, text:'Probability and Random Variables'},
    {t:'lede', text:'A single toss of a coin cannot be predicted, but the share of heads in many tosses can. The course builds the models that describe such regularity, and uses them to reason about signals, errors and failures.'},
    {t:'raw', html:()=>`<div style="margin:22px 0 26px;width:1100px;max-width:100%">${figCover()}</div>`}
  ]}
]},

{ id:'m0-why', module:'M0', nav:'Uncertainty in engineering', title:'Uncertainty in engineering',
  objective:'Show that a repeated engineering measurement gives different results, and that the spread is regular.',
  keywords:'uncertainty random measurement noise repeat experiment regular pattern model engineering',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 0 · Orientation'},
  {t:'title', text:'Uncertainty in Engineering'},
  {t:'cols', ratio:'c-7-5', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figRepeat,
      caption:'Sixty readings of the same $5$ V source. No two readings agree, but they stay close to $5$ V and spread by about the same amount each time.'}
  ], right:[
    {t:'note', kind:'def', head:'Uncertainty', html:'The same procedure, repeated, gives different results: a noisy voltage, the number of calls in a minute, the life of a component.'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'def', head:'Regularity', html:'A single result cannot be predicted. The <b>share</b> of results that fall in a range is nearly the same in every long run.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'ok', head:'Prediction of frequencies', html:'A probability model does not predict the next reading. It predicts how often each kind of reading occurs, and engineering decisions are made from that.'}]}
  ]}
]},

{ id:'m0-model', module:'M0', nav:'A probability model', title:'A probability model',
  objective:'Name the four parts of a probability model before any definition.',
  keywords:'probability model experiment sample space outcome event probability die',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 0 · Orientation'},
  {t:'title', text:'A Probability Model'},
  {t:'cols', ratio:'c-7-5', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figModel,
      caption:'The four parts of a model, with one die roll as the example. Module 1 defines each part.'}
  ], right:[
    {t:'note', kind:'def', head:'Experiment and outcomes', html:'An <b>experiment</b> is a procedure together with what is observed. Its <b>sample space</b> $S$ lists every outcome that can occur.'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'def', head:'Events and probabilities', html:'An <b>event</b> is a set of outcomes, such as "the roll is even". The model gives each event a probability between $0$ and $1$.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'warn', head:'Random variables', html:'From Module 3 on, each outcome is given a number, such as the number of bit errors. That number is a <b>random variable</b>.'}]}
  ]}
]},

{ id:'m0-frequency', module:'M0', nav:'Probability as a long-run share', title:'Probability as a long-run share',
  objective:'Read a probability as the share of trials in which an event occurs, over many trials.',
  keywords:'relative frequency long run share coin toss heads one half convergence trials',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 0 · Orientation'},
  {t:'title', text:'Probability as a Long-Run Share'},
  {t:'cols', ratio:'c-7-5', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figFreq,
      live:{controls:[{k:'n', label:'tosses $n$', min:10, max:1000, step:10, v:1000}]},
      caption:'The share of heads in one run of a fair coin. Move the slider: early in the run the share swings widely, and later it stays near $\\tfrac12$.'}
  ], right:[
    {t:'note', kind:'def', head:'Relative frequency', html:'Repeat an experiment $n$ times, independently and under the same conditions, and count the trials in which $A$ occurs. The share $n_A/n$ settles as $n$ grows.'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'warn', head:'Not a promise', html:'The share does not move closer to $\\tfrac12$ at every toss. A run of heads still happens. It only matters less as $n$ grows.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Given', html:'A fair coin is tossed $1000$ times.<div class="nsep"></div>Which share of heads is most likely?',
        ask:{key:'m0-frequency', choices:['exactly $0.500$','between $0.47$ and $0.53$','below $0.40$'], answer:1,
          why:'A share near $\\tfrac12$ is likely, but exactly $500$ heads has probability only about $0.025$.'}}]}
  ]}
]},

{ id:'m0-examples', module:'M0', nav:'Probability around us', title:'Probability around us',
  objective:'Connect the course to four engineering questions that a probability model answers.',
  keywords:'examples bit errors packet calls switch lifetime component resistor tolerance binomial poisson exponential gaussian',
  budget:'A gallery of four engineering models, one figure each. Each is met again in a later module.',
  slide:true, steps:1, blocks:[
  {t:'eyebrow', text:'Module 0 · Orientation'},
  {t:'title', text:'Probability Around Us'},
  {t:'cols', ratio:'c-8-4', fill:true, left:[
    {t:'grid', cols:2, gap:'18px 22px', items:[
      [{t:'fig', frame:true, svg:()=>galleryFigs().a, caption:'Bit errors in a $100$-bit packet when each bit is wrong with probability $0.02$. Module 3.'}],
      [{t:'fig', frame:true, svg:()=>galleryFigs().b, caption:'Calls reaching a switch in one minute, with an average of $4$ calls. Module 3.'}],
      [{t:'fig', frame:true, svg:()=>galleryFigs().c, caption:'The life of a component with a mean life of $2$ years. The shaded area is the chance it lasts beyond $3$ years. Module 4.'}],
      [{t:'fig', frame:true, svg:()=>galleryFigs().d, caption:'The resistance of a $100\\ \\Omega$ resistor. The shaded area is the share inside a $\\pm2\\%$ tolerance. Module 4.'}]
    ]}
  ], right:[
    {t:'note', kind:'def', head:'Discrete counts', html:'Errors and calls are counted, so each figure gives a probability to each whole number.'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'def', head:'Continuous values', html:'A lifetime or a resistance can take any value. Probability is then an <b>area</b> under a curve, not the height of a stem.'}]}
  ]}
]},

{ id:'m0-books', module:'M0', nav:'Course textbook', title:'Course textbook',
  objective:'Name the textbook the course follows.',
  keywords:'textbook book reference Yates Goodman probability stochastic processes reading',
  budget:'The textbook cover with its full reference.',
  slide:true, steps:0, blocks:[
  {t:'eyebrow', text:'Module 0 · Orientation'},
  {t:'title', text:'Course Textbook'},
  {t:'cols', ratio:'c-5-7', vcenter:true, left:[
    {t:'fig', svg:()=>cover('book-yates-goodman','Cover of Probability and Stochastic Processes, third edition, by Roy D. Yates and David J. Goodman')}
  ], right:[
    {t:'note', kind:'def', head:'Main textbook', html:'R. D. Yates and D. J. Goodman, <i>Probability and Stochastic Processes: A Friendly Introduction for Electrical and Computer Engineers</i>, 3rd ed., International Student Version. Hoboken, NJ: Wiley, 2014.'},
    {t:'note', kind:'warn', head:'Chapters', html:'The course follows Chapters 1 to 7: one module a chapter, from experiments and events to conditional probability models.'}
  ]}
]},

{ id:'m0-map', module:'M0', nav:'Course concept map', title:'Course concept map',
  objective:'Give a single mental picture of the dependency structure.',
  keywords:'course map modules overview structure dependencies events discrete continuous joint derived conditional',
  slide:true, steps:0, blocks:[
  {t:'eyebrow', text:'Module 0 · Orientation'},
  {t:'title', text:'Course Structure'},
  {t:'cols', ratio:'c-7-5', vcenter:true, left:[
    {t:'fig', svg:conceptMap}
  ], right:[
    {t:'raw', html:courseMapPanel}
  ]}
]},

{ id:'m0-howto', module:'M0', nav:'Using the course artifact', title:'Using the course artifact',
  objective:'Explain the controls, the textbook anchors and the fixed conventions.',
  keywords:'help navigation laser board privacy conventions anchors textbook',
  slide:true, steps:0, blocks:[
  {t:'eyebrow', text:'Module 0 · Orientation'},
  {t:'title', text:'Using the Course Artifact'},
  {t:'grid', cols:3, gap:'30px 28px', style:'flex:1;min-height:0;grid-auto-rows:1fr;', items:[
    [{t:'note', kind:'def', head:'Navigation', html:'<kbd>→</kbd> or <kbd>space</kbd> gives the next state, and <kbd>←</kbd> goes back one. <kbd>↑</kbd> and <kbd>↓</kbd> move a whole scene, and <kbd>Home</kbd> returns to the title.'}],
    [{t:'note', kind:'def', head:'Keys', html:'<kbd>M</kbd> map, <kbd>/</kbd> search, <kbd>G</kbd> glossary, <kbd>?</kbd> help. <kbd>P</kbd> laser, <kbd>A</kbd> pen on the slide, <kbd>W</kbd> board, <kbd>D</kbd> light or dark.'}],
    [{t:'note', kind:'def', head:'The laser', html:'<kbd>P</kbd> steps the pointer through three states: off, a red dot, and a dot that leaves ink behind it while the button is held. <kbd>C</kbd> clears the ink and <kbd>T</kbd> holds it until you do.'}],
    [{t:'note', kind:'def', head:'Solutions', html:'Every solution stays hidden until you ask for it.'}],
    [{t:'note', kind:'warn', head:'Textbook anchors', html:'The band above the title gives the course address. An open book and a number such as <b>YG CH1.3</b> give the matching section in Yates and Goodman, <em>Probability and Stochastic Processes</em>, 3rd edition.'}],
    [{t:'note', kind:'warn', head:'Conventions', html:'Probability is written $P(A)$. The textbook writes $P[A]$. $P(A\\mid B)$ is used only when $P(B)>0$.'}]
  ]},
  {t:'note', kind:'ok', head:'Privacy and offline use', html:'The artifact is one file. It uses no network and keeps your progress only on this device. <button class="btn" data-act="reset" style="margin-left:14px">Reset all local progress</button>'}
]}

];

window.SCENES_M0 = SC;
})();
