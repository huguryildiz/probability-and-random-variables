/* Builds the four document editions that sit beside the lecture notes.

   The first three are generated from the content the artifact already carries —
   the exam drills, the glossary and the conventions manifest — so a question id
   means the same thing in every edition, and nothing here is a second copy of
   anything that would have to be kept in step by hand. The fourth prints
   `src/cb.js`, the laboratories, which have no slide counterpart and so are
   not part of the lecture notes. It is built only when `src/cb.js` exists.

     Student_Workbook.html    every question, no answers and no solutions
     Instructor_Solutions.html every question with its full solution, plus provenance
     Formula_Reference.html   the conventions, the summary of formulas, the glossary
     Laboratory_Sheets.html   the laboratories, each run and measured (if cb.js exists)
     PDF_VERSIONS.md          the version history of the PDFs, as a table

   The renderer, the stylesheet and the KaTeX build are the ones the lecture notes
   use, so the five documents are one typographic family.

     cd notes && node editions.js     ->  ../dist/*.html
     cd build && node pw.js ../notes/topdf.js   renders every one of them to PDF   */
const fs = require('fs'), path = require('path');
const S = p => fs.readFileSync(path.join(__dirname, p), 'utf8');
const B = path.join(__dirname, '..', 'build', 'src');
const R = p => fs.readFileSync(path.join(B, p), 'utf8');
const g = s => s.replace(/<\/script>/gi, '<\\/script>');

/* the exam drills and the glossary, loaded the way the artifact loads them.
   A drill file that does not parse (one still being written) is skipped with a
   warning, so the other editions still build. */
const vm = require('vm');
const DRILL_FILES = fs.readdirSync(B).filter(f => /^9[2-8]_drill_m\d\.js$/.test(f)).sort()
  .filter(f => { try { new vm.Script(R(f), {filename:f}); return true; }
                 catch(e){ console.warn('editions: skipping ' + f + ' — ' + e.message); return false; } });

/* the cover line every edition shares */
const KICKER = 'Events &middot; Axioms &middot; Conditioning &middot; Random variables';

/* The mark is `assets/icon.svg` and nothing else. It is read here, given
   the class the stylesheet sizes it by, and handed to `render.js` as a global,
   so the artifact, the lecture notes and the three editions all draw the same
   file. */
const MARK = JSON.stringify(
  fs.readFileSync(path.join(__dirname, '..', 'assets', 'icon.svg'), 'utf8').trim()
    .replace(/^<svg /, '<svg class="eelogo" aria-hidden="true" focusable="false" ')
    .replace(/\swidth="\d+"\sheight="\d+"/, ''));

const doc = (title, builder, extra = '') => `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8">
<title>${title}</title>
<style>${R('20_katex.css')}</style>
<style>${S('src/notes.css')}</style>
<style>
.qcard{ break-inside:avoid; margin:0 0 13pt; }
.qcard .qh{ font-family:var(--mono); font-size:8.2pt; letter-spacing:.16em; text-transform:uppercase;
  color:var(--slate); margin-bottom:3pt; }
/* The frame must not rewrite the mathematics a type name carries: uppercase
   would turn a_k into A_K and the tracking would pull an expression apart
   glyph by glyph. Both are reset inside the typeset subtree. */
.qcard .qh .katex{ text-transform:none; letter-spacing:normal; font-size:1.05em; }
.qcard .opts{ margin:5pt 0 0 0; padding:0; list-style:none; }
.qcard .opts li{ margin:2.5pt 0 2.5pt 14pt; text-indent:-14pt; }
.qcard .opts li b{ font-family:var(--mono); font-size:8.6pt; color:var(--slate); }
.qcard .key{ border-left:2px solid var(--accent); padding-left:8pt; margin-top:6pt; }
.qcard .why{ margin-top:4pt; }
.workspace{ border:1px dashed var(--rule2); height:58pt; margin-top:6pt; border-radius:2px; }
/* the notation table: symbol column sized to its widest entry, chapter column narrow */
.gloss td{ vertical-align:baseline; }
.gloss td.s{ white-space:nowrap; padding-right:14pt; }
.gloss td.c, .gloss th:last-child{ text-align:right; padding-right:0; font-family:var(--mono); font-size:8.6pt; color:var(--muted); }
.gloss tr{ break-inside:avoid; }
</style></head><body><div id="doc"></div>
<script>${g(R('30_katex.js'))}</script>
<script>${g(R('60_plot.js'))}</script>
<script>${g(R('72_figs.js'))}</script>
<script>window.ICON_SVG=${MARK};</script>
<script>${g(S('src/render.js'))}</script>
<script>${g(R('80_content_core.js'))}</script>
${DRILL_FILES.map(f => `<script>${g(R(f))}</script>`).join('\n')}
${extra}
<script>${builder}</script>
</body></html>`;

const MODULE_TITLE = `const MT = Object.fromEntries(CONTENT.MODULES.map(m=>[m.id,m.title]));`;
/* A question-type name may carry mathematics — `Inverse transform from a
   rational $X(j\\omega)$` is one — so it goes through the same md() the running
   text uses. Interpolated raw it prints the dollar signs and the backslash on
   the page, which is the R8 failure in the one place nobody proofreads. The
   .qh frame is uppercase mono with wide tracking and both are reset on .katex
   below, so the typeset name keeps its own case and spacing. */
const KIND = `const KIND = (m,k)=>{ const t=(CONTENT.DRILLTYPES[m]||[]).find(x=>x.k===k);
  return t ? renderInline(t.name) : k; };`;
const GROUP = `const BY = {};
  CONTENT.DRILL.forEach(q=>{ (BY[q.module] = BY[q.module] || []).push(q); });
  const MODS = CONTENT.MODULES.map(m=>m.id).filter(id=>BY[id]);`;

/* ---------------------------------------------------------------- workbook */
const workbook = `
${MODULE_TITLE}${KIND}${GROUP}
const B = [
 {t:'cover', kicker:'${KICKER}', text:'Probability and Random Variables', sub:'Student Workbook', foot:CONTENT.DRILL.length + ' questions &middot; ' + (MODS.length > 1 ? 'Modules 1&ndash;' + MODS.length : 'Module 1')},
 {t:'page'},
 {t:'h1', text:'Contents', rule:false},
 {t:'p', lead:true, text:'Every question in the course, with no answer and no solution. Work each one on the page, then check it against the artifact or against the instructor edition.'},
 {t:'toc', items: MODS.map(id=>[id.replace('M',''), MT[id], BY[id].length + ' questions'])},
 {t:'h3', text:'How to use it'},
 {t:'p', text:'The questions are in the order the course meets them, and each is labelled with what it asks for. Only the statement and its lettered parts are printed. The reasoning is left for you to supply. The question numbers are shared with every other edition, so D1-04 is the same question in the artifact, in this workbook and in the instructor solutions.'},
 {t:'page'}
];
MODS.forEach((id,i)=>{
  B.push({t:'h1', num:'MODULE ' + id.replace('M',''), text: MT[id]});
  B.push({t:'p', lead:true, text:BY[id].length + ' questions on ' + MT[id].toLowerCase() + '. Write your reasoning in the space under each one.'});
  BY[id].forEach(q=>{
    B.push({t:'raw', html:'<div class="qcard"><div class="qh">' + q.id + ' &middot; ' + KIND(id,q.type) + '</div>'});
    B.push({t:'p', text:q.stem});
    if(q.figure) B.push({t:'fig', svg:q.figure});
    B.push({t:'raw', html:'<ul class="opts">' + (q.parts||[]).map((o,k)=>
      '<li><b>' + 'abcde'[k] + ')</b>&nbsp; ' + renderInline(o) + '</li>').join('') + '</ul>'});
    B.push({t:'raw', html:'<div class="workspace"></div></div>'});
  });
  if(i < MODS.length-1) B.push({t:'page'});
});
B.push({t:'colophon', doc:'Student Workbook'});
renderNotes(B, document.getElementById('doc'));`;

/* ------------------------------------------------------ instructor solutions */
const solutions = `
${MODULE_TITLE}${KIND}${GROUP}
const B = [
 {t:'cover', kicker:'${KICKER}', text:'Probability and Random Variables', sub:'Instructor Solutions', foot:'Instructor edition &middot; ' + CONTENT.DRILL.length + ' questions'},
 {t:'page'},
 {t:'h1', text:'Contents', rule:false},
 {t:'p', lead:true, text:'Every question with its worked solution, the error it is built to catch, and a teaching note. Not for distribution to students.'},
 {t:'box', kind:'warn', hd:'Instructor edition', html:'This document prints the worked solution and the source pages behind every question. The student workbook contains the same questions with none of it. Question ids are shared, so a number quoted in class resolves in either document.'},
 {t:'toc', items: MODS.map(id=>[id.replace('M',''), MT[id], BY[id].length + ' questions'])},
 {t:'page'}
];
MODS.forEach((id,i)=>{
  B.push({t:'h1', num:'MODULE ' + id.replace('M',''), text: MT[id]});
  BY[id].forEach(q=>{
    B.push({t:'raw', html:'<div class="qcard"><div class="qh">' + q.id + ' &middot; ' + KIND(id,q.type) +
      (q.src ? ' &middot; ref ' + q.src : '') + '</div>'});
    B.push({t:'p', text:q.stem});
    if(q.figure) B.push({t:'fig', svg:q.figure});
    B.push({t:'raw', html:'<ul class="opts">' + (q.parts||[]).map((o,k)=>
      '<li><b>' + 'abcde'[k] + ')</b>&nbsp; ' + renderInline(o) + '</li>').join('') + '</ul>'});
    if(q.figSol) B.push({t:'fig', svg:q.figSol});
    if(q.sol) B.push({t:'raw', html:'<div class="why"><b>Worked solution.</b> ' + renderInline(q.sol) + '</div>'});
    if(q.err) B.push({t:'raw', html:'<div class="why"><b>The error this catches.</b> ' + renderInline(q.err) + '</div>'});
    if(q.teach) B.push({t:'raw', html:'<div class="why"><b>Teaching note.</b> ' + renderInline(q.teach) + '</div>'});
    B.push({t:'raw', html:'</div>'});
  });
  if(i < MODS.length-1) B.push({t:'page'});
});
B.push({t:'colophon', doc:'Instructor Solutions'});
renderNotes(B, document.getElementById('doc'));`;

/* -------------------------------------------------------- formula reference */
const reference = `
const B = [
 {t:'cover', kicker:'${KICKER}', text:'Probability and Random Variables', sub:'Formula and Notation Reference', foot:'Conventions &middot; formulas &middot; notation'},
 {t:'page'},
 {t:'h1', text:'Contents', rule:false},
 {t:'p', lead:true, text:'The conventions used throughout the course, every formula it establishes, and every symbol it defines. Nothing here is derived. The derivations are in the lecture notes.'},
 {t:'toc', items:[['1','Conventions','Probability notation, set operations, the definition of conditional probability, and how numbers are given.',''],
   ['2','Summary of formulas','Everything the course establishes, in the order it establishes it.',''],
   ['3','Notation','Every symbol the course defines.','']]},
 {t:'h3', text:'How to read it'},
 {t:'p', text:'Part 1 states the conventions. Part 2 is the summary of formulas, in the order the course establishes them. Part 3 defines every symbol. Nothing here is derived. Where a result needs an argument, the argument is in the lecture notes chapter named beside it.'},
 {t:'page'},
 {t:'h1', num:'PART 1', text:'Conventions'},
 {t:'p', lead:true, text:'These hold everywhere in the course, without local variation. Where a result depends on one of them, it is restated at that point.'},
 {t:'table', head:['Convention','Statement'], rows:[
   ['Probability', CONTENT.META.conventions.prob],
   ['Sets and events', CONTENT.META.conventions.sets],
   ['Numbers', CONTENT.META.conventions.numbers],
   ['Textbook anchors', 'A <b>' + CONTENT.BOOKMARK + '</b> marker points to the related section of ' + CONTENT.BOOKREF + '.']
 ]},
 {t:'eqbox', cap:'Conditional probability', tex:CONTENT.META.conventions.cond,
  after:'Every conditional probability in the course rests on this definition. It has no value when $P(B)=0$.'},
 {t:'page'},
 {t:'h1', num:'PART 2', text:'Summary of formulas'}
];
/* Appendix A of the lecture notes is this part, verbatim: one source, not two. */
const APP = CA.slice(CA.findIndex(b=>b.t==='h1' && /APPENDIX/.test(b.num||'')) + 1);
B.push.apply(B, APP.filter(b=>b.t!=='title'));
B.push({t:'page'});
B.push({t:'h1', num:'PART 3', text:'Notation'});
B.push({t:'p', lead:true, text:'Every symbol the course defines, with the chapter that defines it. A symbol is never reused for a second meaning.'});
/* one row a symbol: the symbol, its meaning, and the chapter its scene belongs to */
B.push({t:'raw', html:'<table class="gloss"><thead><tr><th>Symbol</th><th>Meaning</th><th>Ch.</th></tr></thead><tbody>' + Object.keys(CONTENT.GLOSS).map(k=>{
  const e = CONTENT.GLOSS[k];
  const ch = ((e.go||'').match(/^m(\\d+)-/)||[])[1] || '';
  return '<tr><td class="s">' + renderInline('$' + (e.s||'').replace(/\\$/g,'') + '$') + '</td><td>' + renderInline(e.d||'') + '</td><td class="c">' + ch + '</td></tr>';
}).join('') + '</tbody></table>'});
B.push({t:'colophon', doc:'Formula and Notation Reference'});
renderNotes(B, document.getElementById('doc'));`;

/* -------------------------------------------------------- laboratory sheets */
/* The contents page, the four laboratories and every figure are `src/cb.js`;
   this adds the cover and the colophon. With captions on, the figures and the
   table are numbered by laboratory and listed after the contents, as they are
   in the lecture notes. */
const labsheets = `
renderNotes([
 {t:'cover', kicker:'${KICKER}', text:'Probability and Random Variables', sub:'Laboratory Sheets', foot:'Laboratories'},
 {t:'page'}
].concat(CB, [{t:'colophon', doc:'Laboratory Sheets'}]), document.getElementById('doc'), {captions:true});`;

const OUT = path.join(__dirname, '..', 'dist');
fs.mkdirSync(OUT, { recursive: true });
const write = (name, html) => {
  fs.writeFileSync(path.join(OUT, name), html);
  console.log(name.padEnd(30), (html.length / 1048576).toFixed(2) + ' MB');
};
write('Student_Workbook.html', doc('Probability and Random Variables — Student Workbook', workbook));
write('Instructor_Solutions.html', doc('Probability and Random Variables — Instructor Solutions', solutions));
write('Formula_Reference.html', doc('Probability and Random Variables — Formula and Notation Reference', reference,
  `<script>${g(S('src/ca.js'))}</script>`));
const HAS_LABS = fs.existsSync(path.join(__dirname, 'src', 'cb.js'));
if(HAS_LABS) write('Laboratory_Sheets.html', doc('Probability and Random Variables — Laboratory Sheets', labsheets,
  `<script>${g(S('src/cb.js'))}</script>`));
else console.log('Laboratory_Sheets.html'.padEnd(30), 'skipped: no src/cb.js');

/* The version history of the PDFs, as a table beside them. The rows are read
   from DOC_HISTORY in render.js, the list each PDF prints on its last page, so
   the two cannot disagree. */
const HIST = require('vm').runInNewContext(
  S('src/render.js').match(/window\.DOC_HISTORY\s*=\s*(\[[\s\S]*?\]);/)[1]);
write('PDF_VERSIONS.md', '# PDF version history\n\n' +
  'Applies to Lecture_Notes.pdf, Student_Workbook.pdf, Instructor_Solutions.pdf' +
  (HAS_LABS ? ', Formula_Reference.pdf and Laboratory_Sheets.pdf' : ' and Formula_Reference.pdf') + '. Newest first.\n\n' +
  '| Version | Date | Description |\n| --- | --- | --- |\n' +
  HIST.map(r => '| ' + r.join(' | ') + ' |').join('\n') + '\n');
