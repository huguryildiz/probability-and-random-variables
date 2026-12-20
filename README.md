<!-- markdownlint-disable MD033 MD041 -->

<p align="center">
  <img src="assets/icon.svg" alt="Probability and Random Variables logo" width="120" height="120">
</p>

<h1 align="center">Probability and Random Variables</h1>

<p align="center">
  <strong>Interactive Lecture Artifact</strong><br>
  <sub>An interactive deck for the undergraduate probability course I teach to electrical engineering students.</sub>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/HTML_%C2%B7_JavaScript-0b1220?style=for-the-badge&logo=javascript&logoColor=F7DF1E" alt="HTML and JavaScript">
  <img src="https://img.shields.io/badge/KaTeX-0b1220?style=for-the-badge&logo=latex&logoColor=4FBECE" alt="KaTeX">
  <img src="https://img.shields.io/badge/Pyodide-0b1220?style=for-the-badge&logo=python&logoColor=3776AB" alt="Pyodide">
  <img src="https://img.shields.io/badge/NumPy_%C2%B7_SciPy_%C2%B7_SymPy-0b1220?style=for-the-badge&logo=numpy&logoColor=4DABCF" alt="NumPy, SciPy and SymPy">
  <img src="https://img.shields.io/badge/Playwright-0b1220?style=for-the-badge&logo=playwright&logoColor=45BA4B" alt="Playwright">
  <a href="https://probability-and-random-variables.huguryildiz.com/"><img src="https://img.shields.io/badge/probability--and--random--variables.huguryildiz.com-0b1220?style=for-the-badge&logo=vercel&logoColor=white" alt="Live site"></a>
  <a href="https://github.com/huguryildiz/probability-and-random-variables/actions/workflows/checks.yml"><img src="https://img.shields.io/github/actions/workflow/status/huguryildiz/probability-and-random-variables/checks.yml?branch=main&style=for-the-badge&label=checks" alt="Checks"></a>
</p>

<h3 align="center">
  <a href="#what-this-is">Overview</a>
  &nbsp;·&nbsp;
  <a href="#topics">Topics</a>
  &nbsp;·&nbsp;
  <a href="#repository-layout">Architecture</a>
  &nbsp;·&nbsp;
  <a href="#building">Building</a>
  &nbsp;·&nbsp;
  <a href="#checks">Checks</a>
</h3>

---

## What this is

The course is taught from a single HTML document that works as both a lecture deck and a study
guide. Each scene reveals one idea at a time, so a derivation can be followed step by step, whether
it is projected in the lecture room or read alone before an exam.

The course follows the first seven chapters of Yates and Goodman, *Probability and Stochastic
Processes* (3rd edition). It runs from sample spaces, events and the axioms of probability, through
sequential experiments and counting, to discrete, continuous and multiple random variables, derived
random variables and conditional probability models. Random processes are not part of it.

Alongside the scenes, the artifact contains:

- **Laboratories.** Each has controls for an experiment, a set of events or a probability model. Moving one updates the figure and the numbers beside it, computed from the definitions at that moment.
- **Practice questions.** Thirty open-ended questions for each module, each with a worked solution that checks its own answer a second way.
- **Code pages.** Short Python and MATLAB programs that reproduce a result from the lecture, by exact enumeration or by simulation. A reader can run the Python versions in the browser from the course site.
- **Laser pointer and whiteboard.** The Laser button steps the pointer through three states: off, a red dot, and a dot that leaves ink behind it. Pressing `W` opens a whiteboard over the page, with four inks, three line widths and blank, squared or ruled paper. It takes a mouse, a finger or a pen such as the Apple Pencil.

The same content also produces a set of printable PDF editions: the lecture notes, a student workbook
with the questions only, and a formula reference.

## Topics

| Module | Title | Topics |
| --- | --- | --- |
| 0 | Why probability? | Uncertainty in engineering · the probability model · relative frequency · examples · the textbook · the course map · how to use the artifact |
| 1 | Experiments, models and probabilities | Sample spaces and events · set operations · the axioms and their consequences · equally likely outcomes · conditional probability · partitions, total probability and Bayes' rule · independence |
| 2 | Sequential experiments | Tree diagrams · counting methods · independent trials |
| 3 | Discrete random variables | The PMF · families of discrete random variables · the CDF · expected value · functions of a random variable · variance and standard deviation |
| 4 | Continuous random variables | The CDF and the PDF · expected values · families of continuous random variables · Gaussian random variables · delta functions and mixed random variables |
| 5 | Multiple random variables | Joint CDF, PMF and PDF · marginals · independence · expected values of functions of two random variables · covariance and correlation · bivariate Gaussian random variables |
| 6 | Probability models of derived random variables | Functions of two discrete random variables · functions yielding continuous, discrete or mixed random variables · the PDF of a sum |
| 7 | Conditional probability models | Conditioning a random variable by an event · conditional expected value · conditioning two random variables · conditioning by a random variable · bivariate Gaussian conditional PDFs |

## How students use it

Students open the course at its site address and work there; the artifact is not handed out as a
download. The PDF editions are available from the same site. Reading progress is kept in the reader's
own browser and is not sent anywhere. The site has no sign-in. Its cover page counts visits and
clicks on its links with GoatCounter, which sets no cookies and stores no personal data; the
artifact and the notes send nothing.

The artifact is built as the instructor copy. The published site carries the student one: the site
build removes presenter notes, source references and teaching notes from the file, instead of just
hiding them. The instructor solutions are not published.

Press `?` inside the artifact for the keyboard shortcuts.

## Repository layout

```text
build/     the artifact: sources in build/src/, the build script, and the browser checks
notes/     the lecture notes and the other PDF editions
verify/    Python scripts that recompute every numerical result independently
tools/     text checks on student-facing wording
web/       the public site and the script that assembles it
dist/      generated output; never edited by hand
assets/    the course icon
source/    private reference material; not tracked and never redistributed
```

`build/src/` is a set of numbered files concatenated in order. Content is data: scenes, laboratories
and questions are plain JavaScript objects, and one renderer and one plotting module draw them. Figures
are drawn at render time, so they always follow the current light or dark theme.

## Building

Node.js is the only requirement for the artifact and the notes. KaTeX is vendored into the sources, so
nothing is installed and nothing is fetched from the network.

```bash
cd build && node build.js                              # the artifact
cd notes && node build.js                              # the lecture notes
cd notes && node editions.js && node ../build/pw.js topdf.js   # the other editions and all PDFs
node web/build-site.js                                 # the public site, in site/
```

The artifact build is byte-reproducible. If a rebuild from unchanged sources changes the output, that
difference needs to be explained before anything ships.

The numerical checks use a local Python environment:

```bash
/opt/homebrew/bin/python3.12 -m venv .venv && .venv/bin/pip install -r requirements.txt
```

The MATLAB versions of the code pages are checked by `verify/code_check.py` when a local MATLAB
installation is present.

## Python on the site

The site is hosted on Vercel as static files. Vercel runs no Python: the code pages run Python in the
reader's browser through [Pyodide](https://pyodide.org), a build of CPython compiled to WebAssembly.

1. On Vercel, the build command runs `web/build-site.js`, which calls `web/pyodide.js`. That script
   downloads Pyodide 0.29.3 from jsDelivr, together with NumPy, Matplotlib and their dependencies, and
   checks every file against a pinned SHA-256. A mismatch stops the build. This is the one step that
   uses the network; the artifact and the notes still build offline.
2. The files are published under `pyodide/v0.29.3/` on the course site itself, so a reader's browser
   never contacts a third-party server. `vercel.json` serves them with a one-year immutable cache and
   the `application/wasm` content type.
3. Nothing is loaded when the page opens. The first press of **Run** loads the runtime and the two
   packages, which takes a few seconds; later runs reuse it.
4. Each program runs in a fresh namespace. Printed output appears under the code, and Matplotlib
   figures are drawn to PNG and shown in place of a window.

The code sent to Python never leaves the reader's browser. A copy of the artifact opened as a local
file (`file://`) makes no request and offers Copy only. For an offline local build, set
`SKIP_PYODIDE=1`; the site then has no runtime, and Run reports that Python could not be loaded.

## Checks

Before a release, the sources pass a chain of checks. Browser checks render every scene and look for
overflow, damaged mathematics and labels that collide with a drawn figure, and they drive every
laboratory control in both themes. Python scripts recompute every probability the course states, by
exact enumeration with fractions where possible. Text checks enforce the wording rules. The browser
checks run through `build/pw.js`, which locates the local Playwright install (set `PW_PATH` if it is
elsewhere). Report the result a run actually printed, not a remembered one.

## Reporting errors

If you find a mistake in a scene, a figure, a question or a PDF, please open an issue on
[GitHub Issues](https://github.com/huguryildiz/probability-and-random-variables/issues). Say where it
is (the scene title or the page number), what is wrong, and, if it is a display problem, which browser
and theme you used. A screenshot helps.

## Conventions

These are fixed for the whole course and stated in the artifact where a reader first meets them.

- Probability is written `P(A)` with round brackets. The textbook writes `P[A]`.
- `P(A | B) = P(A ∩ B) / P(B)`, defined only when `P(B) > 0`.
- `A ∪ B` is the union, `A ∩ B` the intersection, `Aᶜ` the complement and `A − B` the difference. `∅` is the null event and `S` the sample space.
- An exact answer is given as a fraction. A decimal answer is given to four significant figures.
- A textbook reference is marked `YG` (for example YG 1.4), so it is never confused with a chapter number of this course.

## Design

The visual language, the colour roles of events and the figure rules are in [`DESIGN.md`](DESIGN.md).
The audience, purpose and constraints are in [`PRODUCT.md`](PRODUCT.md). The design is shared with the
sibling courses [Signals and Systems](https://github.com/huguryildiz/signals-and-systems) and
[Digital Communications](https://github.com/huguryildiz/digital-communications); the three read as one
publication.

## Sources

The content is written from the course's own handwritten lecture notes and its past examinations,
following the order of the textbook. The textbook is cited by section and is never quoted, reproduced
or redistributed.

**Reference textbook**

- R. D. Yates and D. J. Goodman, *Probability and Stochastic Processes: A Friendly Introduction for Electrical and Computer Engineers*, 3rd ed., International Student Version. Wiley, 2015.

## Citing

[![DOI](https://zenodo.org/badge/DOI/10.5281/zenodo.25146757.svg)](https://doi.org/10.5281/zenodo.25146757)

Cite the [13 December 2026 snapshot](https://doi.org/10.5281/zenodo.25146758) to identify this exact archive. The [project DOI](https://doi.org/10.5281/zenodo.25146757) covers all versions.

If you use this material in teaching or research, please cite it. The citation metadata is in
[`CITATION.cff`](CITATION.cff), and GitHub's **Cite this repository** button in the repository sidebar
gives it in APA and BibTeX. In BibTeX:

```bibtex
@misc{yildiz_probability_random_variables,
  author       = {Y{\i}ld{\i}z, H{\"u}seyin U{\u{g}}ur},
  title        = {Probability and Random Variables: An Interactive Lecture Artifact},
  year         = {2026},
  version      = {0.1},
  howpublished = {\url{https://probability-and-random-variables.huguryildiz.com/}},
  note         = {Source: \url{https://github.com/huguryildiz/probability-and-random-variables}}
}
```

Please cite the version you used. When a new version is released, the version number in
`CITATION.cff` changes with it.

## License

The repository separates original course content from original software.

- **Course content** (scenes, laboratories, code pages, questions, worked solutions, lecture notes,
  figures and the authored material in the generated files) is licensed under
  [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/). See `LICENSE-CONTENT`.
- **Software** (the build pipeline, renderer, plotting code, checks, notes pipeline and public page) is
  licensed under the MIT License. See `LICENSE`.
- **Generated HTML files** combine both, plus third-party components, and each part keeps its own
  license.

KaTeX, the backdrop shader on the public page and the Pyodide runtime keep their upstream licenses; see
`THIRD_PARTY_NOTICES.md`. Material in `source/` is third-party and is covered by neither project
license.

Suggested attribution:

> Hüseyin Uğur Yıldız, *Probability and Random Variables*, https://huguryildiz.com/
