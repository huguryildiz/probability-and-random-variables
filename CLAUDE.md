# Probability and Random Variables — operating instructions

This file is authoritative for routine work. `AGENTS.md` carries the same text so Codex and Claude
share one root contract. This file, `DESIGN.md`, `PRODUCT.md`, and selected `.claude/` instruction
files are tracked. Working plans, reports, source material, and other local records remain outside git
and must be backed up with the working copy.

## Communication and authority

- Be exact about what was verified. Do not invent source content, references, results, or gate
  outcomes.
- The build pipeline, content schema, and sections of `DESIGN.md` marked LOCKED are locked. If a
  requested change needs one of them to change, report the issue before modifying it.
- Use `TODO.md` for current work and release state. Files in `.claude/plans/` are historical when
  their status conflicts with `TODO.md` or a later report.
- Read `DESIGN.md` before editing a scene, figure, or style; read `PRODUCT.md` before design work.
  Read `.claude/reference/history.md` when the reason for a decision is unclear.
- When a design question is not settled by `DESIGN.md`, `.claude/rules/` or Module 1, take the answer
  from the sibling repository `~/Documents/GitHub/digital-communications` (its `DESIGN.md`, source and
  built output), then from `~/Documents/GitHub/signals-and-systems`, rather than inventing one. Read
  them only; never edit those repositories from here.

## Facts

- The artifact is `dist/Probability_and_Random_Variables.html`, built by `build/build.js` from
  `build/src/*`.
- Eight modules, M0–M7 as declared in `build/src/80_content_core.js` (`CONTENT.MODULES`). M1–M7
  follow Chapters 1–7 of Yates and Goodman, *Probability and Stochastic Processes*, 3rd edition.
  Random processes are out of scope. Addresses, sections and textbook anchors are declared once in
  `build/src/89_sections.js`.
- Module 1 is the reference design for M2–M7. `TODO.md` carries the state of each module.
- Textbook anchors are marked `YG` (for example YG 1.4). The book's printed page number plus 15 is
  its page in `source/book.pdf`.
- Each module has thirty practice questions. Past examinations are the first source for them. Where
  they do not reach thirty, the rest are written from textbook problems, reworded and with new
  numbers.

## Task-specific rules

Claude Code loads path-scoped `.claude/rules/` files automatically when it reads matching files.
Codex must read the relevant rule files before making the corresponding change:

| Task | Read |
| --- | --- |
| Student-facing content, examples, questions, mathematics | `.claude/rules/content-writing.md` |
| Scenes, figures, plotting, styles, KaTeX | `.claude/rules/figures-and-math.md` and `DESIGN.md` |
| Notes or PDF production | `.claude/rules/notes-and-pdf.md` |
| Source-based authoring or correction | `.claude/rules/source-audit.md` |
| Build, verification, site, or generated output | `.claude/rules/build-pipeline.md` |

Read all applicable rows. These files hold the detailed editorial rules, fixed mathematical and
content decisions, commands, and known implementation traps. Keep them as the single source of those
details; do not duplicate their full text here.

## Repository and working loop

- `build/src/` holds the interactive artifact; `notes/src/` holds lecture notes; `web/` builds the
  public page; `verify/` holds numerical checks; `dist/` is generated output. `source/` contains
  private reference material; never reproduce or redistribute it. The textbook scan carries a personal
  watermark: never copy any of its text into the repository.
- The one place for chapter, section, address, and textbook anchors is `build/src/89_sections.js`.
  Scene order is assembled in `build/src/99_tail.html`.
- Shared probability figures (Venn diagrams, outcome chips, dice grids, trees, the unit square) are
  drawn by `PFIG` in `build/src/72_figs.js`. The artifact and the notes both load it.
- Run `git status` before writing generated output. Preserve unrelated changes in this shared tree.
  Stage only task-owned paths and state what a commit contains beyond your own work.
- Never hand-edit `dist/`, run `npm install`, or fetch dependencies from the network. Do not run
  blanket search-and-replace across `build/src/*.js`.
- `.claude/settings.json` and `.codex/hooks.json` call one repository guard: `agent_guard.py` blocks
  common `npm install` calls and direct agent edits to `dist/` before a tool runs. These agent hooks
  are not CI gates.
- For routine source changes (styling, wording, a single figure), rebuild and inspect a screenshot;
  that is the whole loop. Run the full gate chain only before a release, after a change to
  mathematics or laboratory logic, or when the owner asks. Report actual gate numbers.
- Commit rebuilt tracked `dist/` files with the sources that produced them. Commit and push to `main`
  only when the owner asks. No pull requests or AI attribution in commits.
- Six course repositories under `~/Documents/GitHub` are siblings and share one engine:
  `signals-and-systems`, `probability-and-random-variables`, `communication-systems`,
  `digital-communications`, `quantum-computing` and `optimization-for-communication-networks`.
  `build/src/40_core.js` is kept byte-identical in all six; `60_plot.js`, `90_app.js`,
  `10_style.css`, `notes/src/notes.css`, `notes/src/render.js`, `notes/topdf.js`, and `web/` share
  their machinery but carry course-specific parts. A fix to shared machinery goes into every sibling in
  the same working session, each rebuilt and checked, and each commit message names the sync.
  Course-specific additions stay in their own repository.
- If work spans hours or is interrupted, update `TODO.md` and append durable context to
  `.claude/reference/history.md` before ending.
