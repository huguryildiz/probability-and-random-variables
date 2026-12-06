"""Check the Module 3 laboratories (MP, PM, FA, CD, AV, FN, NV, VR) against
independent references.

The laboratories are driven in the built page (dist/) through Playwright, the
way a reader drives them: each slider is set and fires its input event, each
segmented button is clicked. The printed readouts, equations and notes are read
back as the TeX that KaTeX typeset, and every number is compared with a
reference computed here from the definitions: exact fractions, math.comb,
enumeration of outcomes, and high-precision series for the Poisson PMF. None of
the laboratories' own code is reproduced here.

A printed decimal must round to the reference at its printed precision; a
decimal printed with fewer than four significant figures claims to be exact
and must equal the reference. Fractions and counts must match exactly, and a
printed fraction must be reduced.

Run from verify/ after `node build.js`:  ../.venv/bin/python verify_labs_m3.py
Exits with status 1 on any mismatch, unreadable readout, or page error.
"""
import json, math, os, re, shutil, subprocess, sys, tempfile
from decimal import Decimal, getcontext
from fractions import Fraction as Fr
from math import comb

getcontext().prec = 60

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BUILD = os.path.join(ROOT, 'build')
DIST = os.path.join(ROOT, 'dist', 'Probability_and_Random_Variables.html')
SRC = os.path.join(BUILD, 'src', '74_labs_m3.js')

# ---------------------------------------------------------------------------
# The page driver: sets each requested state and reads back the printed TeX.
# Playwright is resolved by build/pw.js, as for every gate.
# ---------------------------------------------------------------------------
DRIVER = r"""
const { chromium } = require('/home/claude/.npm-global/lib/node_modules/playwright');
const fs = require('fs');
(async () => {
  const req = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  const errs = [];
  p.on('pageerror', e => errs.push('PAGEERROR ' + e.message));
  p.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text()); });
  await p.goto('file://' + req.dist, { waitUntil: 'load' });
  await p.waitForTimeout(400);
  // the scene of each laboratory, read off the scene list
  const where = await p.evaluate(() => {
    const found = {};
    const walk = (blocks, sid) => (blocks || []).forEach(bl => {
      if (!bl || typeof bl !== 'object') return;
      if (bl.t === 'lab' && !(bl.id in found)) found[bl.id] = sid;
      ['left', 'right', 'items', 'blocks'].forEach(k => {
        if (Array.isArray(bl[k])) bl[k].forEach(x => Array.isArray(x) ? walk(x, sid) : walk([x], sid));
      });
    });
    APP.scenes().forEach(s => walk(s.blocks, s.id));
    return found;
  });
  const out = [];
  let cur = null;
  for (const s of req.states) {
    if (!(s.lab in where)) { out.push({ error: 'laboratory not found in any scene' }); continue; }
    if (cur !== s.lab) { await p.evaluate(i => APP.goId(i, 0), where[s.lab]); await p.waitForTimeout(300); cur = s.lab; }
    const nErr = errs.length;
    const res = await p.evaluate(([lab, steps]) => {
      const root = document.querySelector(`[data-lab="${lab}"]`);
      if (!root) return { error: 'no [data-lab] element' };
      // apply the controls in order, as a reader would
      for (const [kind, key, val] of steps) {
        if (kind === 'seg') {
          const btn = root.querySelector(`[data-seg="${key}"][data-val="${val}"]`);
          if (!btn) return { error: `no button ${key}=${val}` };
          btn.click();
        } else {
          const el = root.querySelector(`[data-v="${key}"]`);
          if (!el) return { error: `no slider ${key}` };
          el.value = String(val);
          if (Math.abs(+el.value - val) > 1e-9) return { error: `slider ${key} holds ${el.value}, not ${val}` };
          el.dispatchEvent(new Event('input', { bubbles: true }));
        }
      }
      // text of an element with each formula replaced by $its TeX source$
      const tex = el => {
        if (!el) return null;
        const c = el.cloneNode(true);
        c.querySelectorAll('.eq-label, .note-h').forEach(x => x.remove());
        c.querySelectorAll('.katex').forEach(k => {
          const a = k.querySelector('annotation[encoding="application/x-tex"]');
          k.replaceWith(document.createTextNode(a ? '$' + a.textContent + '$' : '[[no TeX source]]'));
        });
        return c.textContent.replace(/\s+/g, ' ').trim();
      };
      // a label or tab with its formulas as TeX
      const head = el => {
        if (!el) return '';
        const c = el.cloneNode(true);
        c.querySelectorAll('.katex').forEach(k => {
          const a = k.querySelector('annotation[encoding="application/x-tex"]');
          k.replaceWith(document.createTextNode(a ? '$' + a.textContent + '$' : '?'));
        });
        return c.textContent.replace(/\s+/g, ' ').trim();
      };
      const outs = {};
      root.querySelectorAll('[data-out]').forEach(o => { outs[o.dataset.out] = o.textContent.trim(); });
      const shown = {};
      root.querySelectorAll('[data-ctl]').forEach(c => { shown[c.dataset.ctl] = c.style.display !== 'none'; });
      return {
        labeq: tex(root.querySelector('.lab-eq')),
        ro: [...root.querySelectorAll('.ro > div')].map(d => [tex(d.querySelector('dt')), tex(d.querySelector('dd'))]),
        eqs: [...root.querySelectorAll('.derive .eq')].map(e => [head(e.querySelector('.eq-label')), tex(e)]),
        notes: [...root.querySelectorAll('.derive .note')].map(n => [head(n.querySelector('.note-h')), tex(n)]),
        outs, shown,
      };
    }, [s.lab, s.steps]);
    if (errs.length > nErr) res.pageErrors = errs.slice(nErr);
    out.push(res);
  }
  console.log(JSON.stringify({ out, errs }));
  await b.close();
})().catch(e => { console.log(JSON.stringify({ fatal: String(e && e.stack || e) })); process.exit(1); });
"""

# ---------------------------------------------------------------------------
# Bookkeeping and parsing
# ---------------------------------------------------------------------------
FAIL, NCHK = [], [0]

def bad(where, msg):
    """Record one failure."""
    FAIL.append(f'{where}: {msg}')

def ok(where, cond, msg):
    """Count one check and record it when it fails."""
    NCHK[0] += 1
    if not cond:
        bad(where, msg)
    return cond

def maths(s):
    """The TeX of the formulas in one read-back string, joined."""
    if s is None:
        return None
    parts = re.findall(r'\$([^$]*)\$', s)
    return ' '.join(parts) if parts else None

NUM = r'(-?\d+(?:\.\d+)?)(?:\\times10\^\{(-?\d+)\})?'
NUMNC = r'-?\d+(?:\.\d+)?(?:\\times10\^\{-?\d+\})?'

def parse(s):
    """A printed decimal: (value, half unit of the last digit, significant figures)."""
    m = re.fullmatch(NUM, s.strip())
    if not m:
        raise ValueError(f'not a printed number: {s!r}')
    d, e = Decimal(m.group(1)), int(m.group(2) or 0)
    t = d.as_tuple()
    unit = Fr(10) ** t.exponent * Fr(10) ** e
    return Fr(d) * Fr(10) ** e, unit / 2, len(t.digits)

def rounds(where, s, ref):
    """Check that the printed decimal s is the reference at its printed precision."""
    try:
        v, half, nd = parse(s)
    except (ValueError, TypeError, AttributeError) as x:
        return ok(where, False, str(x))
    # fewer than four figures claim an exact value; otherwise half a unit
    # of the last printed digit, with a hair of slack for float rounding
    if isinstance(ref, (float, Decimal)):
        ref = float(ref)
        err = abs(float(v) - ref)
        good = err <= 1e-9 * max(abs(ref), 1e-300) if nd < 4 else err <= float(half) * (1 + 1e-9)
        if nd < 4 and ref == 0:
            good = v == 0
    else:
        ref = Fr(ref)
        err = abs(v - ref)
        good = err == 0 if nd < 4 else err <= half * (1 + Fr(1, 10**9))
    return ok(where, good, f'printed {s}, reference {float(ref):.12g}')

def exact(where, s, ref):
    """Check a printed integer against the exact reference."""
    t = (s or '').replace('{,}', '').strip()
    if not ok(where, re.fullmatch(r'-?\d+', t) is not None, f'not a printed integer: {s!r}'):
        return False
    return ok(where, int(t) == ref, f'printed {s}, reference {ref}')

def frac_apx(where, s, ref):
    """A reduced slash fraction with its decimal ('=' exact, '\\approx' rounded), or an integer."""
    ref = Fr(ref)
    m = re.fullmatch(r'(-?\d+)(?:/(\d+))?(?:(=|\\approx)(' + NUMNC + r'))?', (s or '').strip())
    if not ok(where, m is not None, f'not a fraction readout: {s!r}'):
        return
    n, d = int(m.group(1)), int(m.group(2) or 1)
    ok(where, Fr(n, d) == ref, f'printed {n}/{d}, reference {ref}')
    ok(where, math.gcd(n, d) == 1, f'fraction {n}/{d} is not reduced')
    if ref.denominator == 1:
        ok(where, m.group(3) is None and d == 1, f'integer printed as {s}')
        return
    if not ok(where, m.group(3) is not None, f'no decimal after {s}'):
        return
    v, half, nd = parse(m.group(4))
    if m.group(3) == '=':
        ok(where, v == ref, f'"=" claims {m.group(4)} is exact for {ref}')
    else:
        ok(where, v != ref and abs(v - ref) <= half, f'decimal {m.group(4)} does not round {ref}')
        ok(where, nd >= 4, f'rounded decimal {m.group(4)} has fewer than four figures')

def tex_frac(s):
    """A TeX fraction (\\frac{a}{b}, \\tfrac{a}{b}, \\tfrac12), a slash fraction or a decimal, as a Fraction."""
    s = s.strip()
    neg = s.startswith('-')
    s = s.lstrip('-')
    m = re.fullmatch(r'\\t?frac\{?(\d+)\}?\{?(\d+)\}?', s) or re.fullmatch(r'\\t?frac(\d)(\d+)', s)
    if m:
        v = Fr(int(m.group(1)), int(m.group(2)))
    elif re.fullmatch(r'\d+/\d+', s):
        a, b = s.split('/'); v = Fr(int(a), int(b))
    else:
        v = parse(s)[0]
    return -v if neg else v

def eq_by(got, label):
    """The TeX of the labelled card whose label starts with `label`."""
    for lb, t in got['eqs']:
        if lb.startswith(label):
            return maths(t)
    return None

def note_by(got, head):
    """The text of the note whose tab starts with `head`."""
    for h, t in got['notes']:
        if h.startswith(head):
            return t
    return None

def ro_by(got, key):
    """The value TeX of the readout whose key contains `key`."""
    for dt, dd in got['ro']:
        if key in (dt or ''):
            return maths(dd)
    return None

def outs_are(w, got, want):
    """The values printed beside the sliders."""
    for k, v in want.items():
        o = got['outs'].get(k)
        try:
            ok(w, o is not None and abs(float(o) - v) < 1e-9, f'slider {k} shows {o}, expected {v}')
        except ValueError:
            ok(w, False, f'slider {k} shows {o!r}')

F = lambda x: Fr(str(x))          # a slider value as an exact fraction

# ---------------------------------------------------------------------------
# References from the definitions
# ---------------------------------------------------------------------------
def dice_outcomes():
    """The 16 equally likely outcomes of two four-sided dice."""
    return [(i, j) for i in range(1, 5) for j in range(1, 5)]

MP_F = {'sum': lambda i, j: i + j, 'max': max, 'min': min, 'dif': lambda i, j: abs(i - j)}

def poisson(a, x):
    """Poisson (a) PMF at x, from its formula, to 60 digits."""
    a = Decimal(str(a))
    return (-a).exp() * a ** x / math.factorial(x)

def poisson_cdf(a, m):
    return sum(poisson(a, x) for x in range(m + 1))

# ---------------------------------------------------------------------------
# The control states
# ---------------------------------------------------------------------------
STATES = []                        # (lab, steps, reference payload)

def add(lab, steps, ref):
    STATES.append((lab, [list(x) for x in steps], ref))

# MP: every function and every value of its range
for fn, rng in [('sum', range(2, 9)), ('max', range(1, 5)), ('min', range(1, 5)), ('dif', range(0, 4))]:
    for x in rng:
        add('MP', [('seg', 'fn', fn), ('slider', 'x', x)], dict(fn=fn, x=x))

# PM: weights, the three events, every k, and the all-zero weights
PMW = [[1, 2, 4, 2, 1], [0, 0, 0, 0, 7], [3, 0, 5, 10, 1], [10, 10, 10, 10, 10], [1, 0, 0, 0, 0], [2, 7, 1, 8, 3]]
for w in PMW:
    for ev in ('le', 'ge', 'even'):
        for k in (range(5) if ev != 'even' else [2]):
            add('PM', [('seg', 'ev', ev)] + [('slider', f'w{i}', w[i]) for i in range(5)] + [('slider', 'k', k)],
                dict(w=w, ev=ev, k=k))
add('PM', [('seg', 'ev', 'le')] + [('slider', f'w{i}', 0) for i in range(5)], dict(w=[0] * 5, ev='le', k=None))

# FA: each family over its parameter ranges, then the three relations
FA_STATES = [
    dict(fam='bern', p=0.3, x=1), dict(fam='bern', p=0.3, x=0), dict(fam='bern', p=0, x=1), dict(fam='bern', p=1, x=1),
    dict(fam='geo', p=0.3, x=3), dict(fam='geo', p=0.01, x=30), dict(fam='geo', p=0.99, x=1), dict(fam='geo', p=0.5, x=8),
    dict(fam='bin', n=10, p=0.3, x=3), dict(fam='bin', n=1, p=0.5, x=0), dict(fam='bin', n=20, p=0.01, x=20),
    dict(fam='bin', n=20, p=1, x=20), dict(fam='bin', n=20, p=0, x=0), dict(fam='bin', n=7, p=0.62, x=5),
    dict(fam='pas', k=3, p=0.3, x=5), dict(fam='pas', k=1, p=0.3, x=3), dict(fam='pas', k=6, p=0.01, x=30),
    dict(fam='pas', k=6, p=0.99, x=6), dict(fam='pas', k=2, p=0.5, x=4),
    dict(fam='unif', ku=2, lu=7, x=4), dict(fam='unif', ku=-5, lu=10, x=-5), dict(fam='unif', ku=9, lu=10, x=10),
    dict(fam='unif', ku=-1, lu=1, x=0),
    dict(fam='poi', a=1.5, x=2), dict(fam='poi', a=0.1, x=0), dict(fam='poi', a=10, x=10), dict(fam='poi', a=0.1, x=7),
    dict(fam='poi', a=4.4, x=9),
]
FA_REL = [dict(rel='pas1', p=0.3, x=3), dict(rel='pas1', p=0.77, x=2), dict(rel='bin1', p=0.3, x=1), dict(rel='bin1', p=0.85, x=0),
          dict(rel='binN', a=1.5, nO=20, x=2), dict(rel='binN', a=1.5, nO=2, x=0), dict(rel='binN', a=10, nO=10, x=10),
          dict(rel='binN', a=3, nO=100, x=4), dict(rel='binN', a=0.1, nO=1, x=1),
          dict(rel='binN', a=1.5, nO=2, x=5), dict(rel='binN', a=0.1, nO=1, x=4)]
for s in FA_STATES:
    st = [('seg', 'rel', 'off'), ('seg', 'fam', s['fam'])]
    if s['fam'] == 'unif':
        st += [('slider', 'lu', 10), ('slider', 'ku', s['ku']), ('slider', 'lu', s['lu'])]
    for k in ('n', 'k', 'p', 'a'):
        if k in s:
            st.append(('slider', k, s[k]))
    st.append(('slider', 'x', s['x']))
    add('FA', st, dict(s, rel='off'))
for s in FA_REL:
    fam = {'pas1': 'geo', 'bin1': 'bern', 'binN': 'poi'}[s['rel']]
    st = [('seg', 'fam', fam), ('seg', 'rel', s['rel'])]
    for k in ('p', 'a', 'nO'):
        if k in s:
            st.append(('slider', k, s[k]))
    st.append(('slider', 'x', s['x']))
    add('FA', st, dict(s, fam=fam))

# CD: each PMF, ends between values, on values, equal, at the edges
CD_STATES = {
    'dice': [(3, 6), (0, 10), (5, 5), (4.5, 7.5), (2, 2.5), (7, 8)],
    'cx':   [(1, 3), (0, 7), (2.5, 5.5), (6, 6), (0, 0.5), (3, 6)],
    'ex':   [(0, 2), (-1, 5), (2, 4), (2.5, 3.5), (-1, 0), (1.5, 4)],
}
for pm, abl in CD_STATES.items():
    for a, b in abl:
        add('CD', [('seg', 'pm', pm), ('slider', 'a', a), ('slider', 'b', b)], dict(pm=pm, a=a, b=b))
for p, a, b in [(0.3, 1, 4), (0.05, 0, 12), (0.95, 0.5, 2.5), (0.5, 3, 3), (0.35, 0, 0.5), (0.2, 6.5, 11), (0.95, 10, 11), (0.95, 9.5, 12)]:
    add('CD', [('seg', 'pm', 'geo'), ('slider', 'p', p), ('slider', 'a', a), ('slider', 'b', b)], dict(pm='geo', p=p, a=a, b=b))

# AV: every PMF and run at a few sizes; one state repeated to test the seed
for pm in ('cx', 'tests', 'die', 'geo'):
    for seed in ('1', '2', '3'):
        for n in (10, 500, 2000):
            add('AV', [('seg', 'pm', pm), ('seg', 'seed', seed), ('slider', 'n', n)], dict(pm=pm, seed=seed, n=n))
add('AV', [('seg', 'pm', 'cx'), ('seg', 'seed', '1'), ('slider', 'n', 500)], dict(pm='cx', seed='1', n=500, repeat=True))

# FN: every function and every value of Y
FN_G = {'sq': lambda x: x * x, 'ab': abs, 'mn': lambda x: min(x, 1), 'lin': lambda x: 2 * x + 1, 'sq1': lambda x: (x - 1) ** 2}
FN_X = [-2, -1, 0, 1, 2, 3]
FN_P = [F('0.1'), F('0.15'), F('0.25'), F('0.2'), F('0.2'), F('0.1')]
for g, f in FN_G.items():
    for yi in range(len(set(map(f, FN_X)))):
        add('FN', [('seg', 'g', g), ('slider', 'yi', yi)], dict(g=g, yi=yi))

# NV: the bakery of the worked example at s = 0..4, ties, and the other demands
NV_STATES = [dict(dem='bak', c=3, r=10, s=s) for s in range(0, 13)]
NV_STATES += [dict(dem='bak', c=4, r=10, s=2), dict(dem='bak', c=1.5, r=10, s=4), dict(dem='bak', c=10, r=1, s=5),
              dict(dem='bak', c=0.5, r=20, s=12), dict(dem='bak', c=6.5, r=13.5, s=1)]
NV_STATES += [dict(dem='uni', m=m, c=c, r=r, s=s) for m, c, r, s in
              [(6, 3, 10, 3), (1, 0.5, 1, 0), (12, 2, 9, 7), (5, 5, 12, 2), (4, 3, 15, 4), (12, 10, 20, 12)]]
NV_STATES += [dict(dem='poi', a=a, c=c, r=r, s=s) for a, c, r, s in
              [(2, 3, 10, 3), (0.5, 0.5, 1, 0), (10, 2, 9, 12), (4.5, 5, 12, 2), (7, 1, 20, 9)]]
for s in NV_STATES:
    st = [('seg', 'dem', s['dem'])]
    if 'm' in s: st.append(('slider', 'm', s['m']))
    if 'a' in s: st.append(('slider', 'a', s['a']))
    st += [('slider', 'c', s['c']), ('slider', 'r', s['r']), ('slider', 's', s['s'])]
    add('NV', st, s)

# VR: the default, a = 0, negative a, one-point and all-zero weights
VRS = [([1, 4, 3, 1, 1], 2, -1), ([1, 4, 3, 1, 1], 0, 3), ([1, 4, 3, 1, 1], -1.5, 2), ([0, 0, 5, 0, 0], 2, 1),
       ([10, 0, 0, 0, 10], 0.5, -5), ([2, 7, 1, 8, 3], -2, 5), ([1, 1, 1, 1, 1], 1, 0), ([0, 3, 0, 6, 0], -0.5, -4)]
for w, a, b in VRS:
    add('VR', [('slider', f'w{i}', w[i]) for i in range(5)] + [('slider', 'a', a), ('slider', 'b', b)], dict(w=w, a=a, b=b))
add('VR', [('slider', f'w{i}', 0) for i in range(5)], dict(w=[0] * 5, a=None, b=None))

# ---------------------------------------------------------------------------
# References and comparisons, one function per laboratory
# ---------------------------------------------------------------------------
def check_MP(w, ref, got):
    f, x = MP_F[ref['fn']], ref['x']
    outs_are(w, got, {'x': x})
    sx = sorted({f(i, j) for i, j in dice_outcomes()})
    ev = [(i, j) for i, j in dice_outcomes() if f(i, j) == x]
    k = len(ev)
    r = maths(got['ro'][0][1])
    ok(w, r == '\\{' + ','.join(map(str, sx)) + '\\}', f'S_X printed {r}, reference {sx}')
    exact(f'{w} count', maths(got['ro'][1][1]), k)
    pr = maths(got['ro'][2][1])
    m = re.fullmatch(r'(\d+)/16(?:=(\d+)/(\d+))?', pr or '')
    if ok(w, m is not None, f'P(X=x) unreadable: {pr}'):
        ok(w, int(m.group(1)) == k, f'P(X=x) count {m.group(1)}, reference {k}')
        red = Fr(k, 16)
        if red.denominator != 16:
            ok(w, m.group(2) is not None and Fr(int(m.group(2)), int(m.group(3))) == red
               and math.gcd(int(m.group(2)), int(m.group(3))) == 1, f'reduced form missing or wrong: {pr}')
        else:
            ok(w, m.group(2) is None, f'reduced form printed for {k}/16')
    eq = eq_by(got, 'The event')
    pairs = re.findall(r'\((\d),(\d)\)', eq or '')
    ok(w, sorted((int(a), int(b)) for a, b in pairs) == sorted(ev), f'event lists {pairs}, reference {ev}')
    m = re.search(r'\\frac\{(\d+)\}\{16\}(?:=\\frac\{(\d+)\}\{(\d+)\})?', eq or '')
    ok(w, m is not None and int(m.group(1)) == k, f'event card probability unreadable: {eq}')
    nt = note_by(got, 'Common error') or ''
    m = re.search(r'set of \$(\d+)\$ outcomes? it sends to \$(-?\d+)\.?\$', nt)
    ok(w, m is not None and int(m.group(1)) == k and int(m.group(2)) == x, f'note numbers wrong: {nt}')

def pm_event(ev, k):
    return [x for x in range(5) if (x <= k if ev == 'le' else x >= k if ev == 'ge' else x % 2 == 0)]

def check_PM(w, ref, got):
    wt = ref['w']; W = sum(wt)
    outs_are(w, got, {f'w{i}': wt[i] for i in range(5)})
    ok(w, got['shown'].get('k') == (ref['ev'] != 'even'), f'k control shown={got["shown"].get("k")} for {ref["ev"]}')
    exact(f'{w} total', ro_by(got, 'Total'), W)
    if W == 0:
        for key in ('Constant', 'P(X\\in B)'):
            ok(w, ro_by(got, key) == '\\text{undefined}', f'{key} printed {ro_by(got, key)} with no PMF')
        ok(w, note_by(got, 'No PMF') is not None, 'no "No PMF" note with all weights zero')
        ok(w, 'not defined' in (eq_by(got, 'Constant') or ''), 'constant card does not say c is not defined')
        return
    B = pm_event(ref['ev'], ref['k'])
    nB = sum(wt[x] for x in B)
    frac_apx(f'{w} c', ro_by(got, 'Constant'), Fr(1, W))
    frac_apx(f'{w} P(B)', ro_by(got, 'P(X\\in B)'), Fr(nB, W))
    exact(f'{w} sum of stems', ro_by(got, '\\sum_x P_X(x)'), 1)
    le = maths(got['labeq'])
    m = re.search(r'=\\\{([\d,]+)\\\}$', le or '')
    ok(w, m is not None and [int(v) for v in m.group(1).split(',')] == B, f'B printed {le}, reference {B}')
    eq = eq_by(got, '$P(X\\in B)$')
    names = [int(v) for v in re.findall(r'P_X\((\d)\)', eq or '')]
    ok(w, names == B, f'sum names {names}, reference {B}')
    terms = re.findall(r'\\tfrac\{(\d+)\}\{(\d+)\}', eq or '')
    ok(w, [(int(a), int(b)) for a, b in terms] == [(wt[x], W) for x in B], f'sum terms {terms}')
    m = re.search(r'=\\frac\{(\d+)\}\{(\d+)\}(?:=(\\frac\{\d+\}\{\d+\}|\d+))?\\end', eq or '')
    if ok(w, m is not None, f'sum result unreadable: {eq}'):
        ok(w, int(m.group(1)) == nB and int(m.group(2)) == W, f'sum result {m.group(1)}/{m.group(2)}, reference {nB}/{W}')
        red = Fr(nB, W)
        if m.group(3):
            ok(w, tex_frac(m.group(3)) == red, f'reduced result {m.group(3)}, reference {red}')
        else:
            ok(w, math.gcd(nB, W) == 1 and nB != 0, f'result {nB}/{W} not reduced')
    ch = eq_by(got, 'Check')
    m = re.search(r'\\frac\{1\}\{(\d+)\}\(([\d+]+)\)=\\frac\{(\d+)\}\{(\d+)\}=1', ch or '')
    ok(w, m is not None and int(m.group(1)) == W and [int(v) for v in m.group(2).split('+')] == wt
       and int(m.group(3)) == W == int(m.group(4)), f'check card wrong: {ch}')
    nt = note_by(got, 'Normalising') or ''
    m = re.search(r'total \$(\d+)\$', nt)
    ok(w, m is not None and int(m.group(1)) == W, f'normalising note total wrong: {nt}')

def fa_pmf(fam, s, x):
    """The PMF of a family at x, from its formula (exact where the parameters are)."""
    if fam == 'bern':
        p = F(s['p']); return (1 - p) if x == 0 else p if x == 1 else Fr(0)
    if fam == 'geo':
        p = F(s['p']); return p * (1 - p) ** (x - 1) if x >= 1 else Fr(0)
    if fam == 'bin':
        p, n = F(s['p']), s['n']; return comb(n, x) * p ** x * (1 - p) ** (n - x) if 0 <= x <= n else Fr(0)
    if fam == 'pas':
        p, k = F(s['p']), s['k']; return comb(x - 1, k - 1) * p ** k * (1 - p) ** (x - k) if x >= k else Fr(0)
    if fam == 'unif':
        return Fr(1, s['lu'] - s['ku'] + 1) if s['ku'] <= x <= s['lu'] else Fr(0)
    return poisson(s['a'], x) if x >= 0 else Decimal(0)

def fa_tail(fam, s, m):
    """P(X > m): a closed form for the geometric, one minus the CDF otherwise."""
    if fam == 'geo':
        return (1 - F(s['p'])) ** m
    if fam == 'pas':
        return 1 - sum(fa_pmf(fam, s, x) for x in range(s['k'], m + 1))
    if fam == 'poi':
        return 1 - poisson_cdf(s['a'], m)
    return Fr(0)

def as_num(v):
    return v if isinstance(v, Fr) else Decimal(v)

def check_FA(w, ref, got):
    fam, rel = ref['fam'], ref['rel']
    s = dict(ref)
    want = {k: ref[k] for k in ('p', 'n', 'k', 'ku', 'lu', 'a', 'x', 'nO') if k in ref}
    outs_are(w, got, want)
    shown = {'bern': ['p'], 'geo': ['p'], 'bin': ['n', 'p'], 'pas': ['k', 'p'], 'unif': ['ku', 'lu'], 'poi': ['a']}[fam]
    for c in ('p', 'n', 'k', 'ku', 'lu', 'a'):
        ok(w, got['shown'].get(c) == (c in shown), f'control {c} shown={got["shown"].get(c)} for {fam}')
    ok(w, got['shown'].get('nO') == (rel == 'binN'), f'binomial n shown={got["shown"].get("nO")}')
    x = ref['x']
    # the drawn range: the whole range of a finite family; for an infinite one
    # the first m >= lo + 7 with P(X > m) <= 0.01, at most 30
    lo = {'bern': 0, 'geo': 1, 'bin': 0, 'pas': s.get('k'), 'unif': s.get('ku'), 'poi': 0}[fam]
    if fam in ('geo', 'pas', 'poi'):
        hi = lo + 7
        while hi < 30 and fa_tail(fam, s, hi) > Fr(1, 100):
            hi += 1
    else:
        hi = {'bern': 1, 'bin': s.get('n'), 'unif': s.get('lu')}[fam]
    v = fa_pmf(fam, s, x)
    rounds(f'{w} P_X(x)', ro_by(got, f'P_X({x})'), v)
    dts = [dt for dt, _ in got['ro']]
    m = re.search(r'P\(X\\le (-?\d+)\)', ' '.join(dts))
    if ok(w, m is not None, f'no drawn-range readout in {dts}'):
        ok(w, int(m.group(1)) == hi, f'drawn up to {m.group(1)}, reference {hi}')
        rounds(f'{w} drawn mass', ro_by(got, 'Drawn'), sum(as_num(fa_pmf(fam, s, t)) for t in range(lo, hi + 1)))
        tl = fa_tail(fam, s, hi)
        rounds(f'{w} tail', ro_by(got, 'Tail'), tl)
        if fam in ('geo', 'pas', 'poi') and rel == 'off':
            nt = note_by(got, '') or ''
            mm = re.search(r'P\(X>(\d+)\)=(' + NUMNC + r')\$', nt)
            if ok(w, mm is not None, f'tail sentence missing from note: {nt}'):
                ok(w, int(mm.group(1)) == hi, f'note tail at {mm.group(1)}, reference {hi}')
                rounds(f'{w} note tail', mm.group(2), tl)
    # the PMF card: parameters filled in and the value
    eq = eq_by(got, 'PMF at') or ''
    p = F(s['p']) if 'p' in s else None
    if fam == 'geo':
        mm = re.search(r'\((' + NUMNC + r')\)\^\{(\d+)\}\((' + NUMNC + r')\)=(' + NUMNC + r')\\end', eq)
        if ok(w, mm is not None, f'geometric card unreadable: {eq}'):
            rounds(f'{w} 1-p', mm.group(1), 1 - p); exact(f'{w} x-1', mm.group(2), x - 1)
            rounds(f'{w} p', mm.group(3), p); rounds(f'{w} card value', mm.group(4), v)
    elif fam == 'bin':
        mm = re.search(r'\\binom\{(\d+)\}\{(\d+)\}\((' + NUMNC + r')\)\^\{(\d+)\}\((' + NUMNC + r')\)\^\{(\d+)\}=(' + NUMNC + r')\\end', eq)
        if ok(w, mm is not None, f'binomial card unreadable: {eq}'):
            ok(w, [int(mm.group(i)) for i in (1, 2, 4, 6)] == [s['n'], x, x, s['n'] - x], f'binomial card indices {eq}')
            rounds(f'{w} p', mm.group(3), p); rounds(f'{w} 1-p', mm.group(5), 1 - p); rounds(f'{w} card value', mm.group(7), v)
    elif fam == 'pas':
        mm = re.search(r'\\binom\{(\d+)\}\{(\d+)\}\((' + NUMNC + r')\)\^\{(\d+)\}\((' + NUMNC + r')\)\^\{(\d+)\}=(' + NUMNC + r')\\end', eq)
        if ok(w, mm is not None, f'Pascal card unreadable: {eq}'):
            ok(w, [int(mm.group(i)) for i in (1, 2, 4, 6)] == [x - 1, s['k'] - 1, s['k'], x - s['k']], f'Pascal card indices {eq}')
            rounds(f'{w} p', mm.group(3), p); rounds(f'{w} 1-p', mm.group(5), 1 - p); rounds(f'{w} card value', mm.group(7), v)
    elif fam == 'bern':
        mm = re.search(r'&=(' + NUMNC + r')=(' + NUMNC + r')\\end', eq)
        if ok(w, mm is not None, f'Bernoulli card unreadable: {eq}'):
            rounds(f'{w} card value', mm.group(2), v)
    elif fam == 'unif':
        mm = re.search(r'\\frac\{1\}\{(\d+)\}(=|\\approx)(' + NUMNC + r')\\end', eq)
        if ok(w, mm is not None, f'uniform card unreadable: {eq}'):
            exact(f'{w} l-k+1', mm.group(1), s['lu'] - s['ku'] + 1)
            rounds(f'{w} card value', mm.group(3), v)
            ok(w, (mm.group(2) == '=') == (parse(mm.group(3))[0] == v), f'uniform card uses {mm.group(2)} wrongly')
    else:
        mm = re.search(r'\\frac\{\((' + NUMNC + r')\)\^\{(\d+)\}e\^\{-(' + NUMNC + r')\}\}\{(\d+)!\}=(' + NUMNC + r')\\end', eq)
        if ok(w, mm is not None, f'Poisson card unreadable: {eq}'):
            rounds(f'{w} alpha', mm.group(1), F(s['a'])); exact(f'{w} x', mm.group(2), x)
            rounds(f'{w} alpha in e', mm.group(3), F(s['a'])); exact(f'{w} x!', mm.group(4), x)
            rounds(f'{w} card value', mm.group(5), v)
    if rel == 'off':
        ok(w, ro_by(got, 'Largest gap') is None, 'gap readout shown with no relation')
        return
    # the relation: the second family at x and the largest gap
    if rel == 'pas1':
        ov = lambda t: fa_pmf('pas', dict(k=1, p=s['p']), t)
    elif rel == 'bin1':
        ov = lambda t: fa_pmf('bin', dict(n=1, p=s['p']), t)
    else:
        nO = s['nO']; pa = F(s['a']) / nO
        ov = lambda t: comb(nO, t) * pa ** t * (1 - pa) ** (nO - t) if 0 <= t <= nO else Fr(0)
    top = max(hi, s['nO'] if rel == 'binN' else 1)
    dec = lambda v: v if isinstance(v, Decimal) else Decimal(v.numerator) / Decimal(v.denominator)
    gap = max(abs(dec(fa_pmf(fam, s, t)) - dec(ov(t))) for t in range(min(lo, 0), top + 1))
    g = ro_by(got, 'Largest gap')
    if rel in ('pas1', 'bin1'):
        ok(w, g == '0', f'gap printed {g} for identical families')
    else:
        rounds(f'{w} gap', g, gap)
    rc = None
    for lb, t in got['eqs']:
        if not lb.startswith('PMF at'):
            rc = maths(t)
    # outside the range of the second family the card says so and prints no formula
    lo2, hi2 = {'pas1': (1, None), 'bin1': (0, 1), 'binN': (0, s.get('nO'))}[rel]
    if x < lo2 or (hi2 is not None and x > hi2):
        ok(w, ov(x) == 0, 'reference: overlay not 0 outside its range')
        rng = re.escape('\\{0,\\dots,' + str(hi2) + '\\}') if rel == 'binN' else ''
        ok(w, rc is not None and 'is outside the range' in rc and '\\binom' not in rc
           and re.search(re.escape(f'x={x}\\text{{ is outside the range }}') + rng, rc) is not None
           and rc.rstrip().endswith('0'), f'out-of-range relation card wrong: {rc}')
    else:
        mm = re.search(r'=(' + NUMNC + r')$', rc or '')
        if ok(w, mm is not None, f'relation card unreadable: {rc}'):
            rounds(f'{w} relation value', mm.group(1), ov(x))
    if rel == 'binN':
        nt = note_by(got, 'Binomial approaches') or ''
        mm = re.search(r'mean \$\\alpha=(' + NUMNC + r')\$.*\$n=(\d+)\$ the largest gap is \$(' + NUMNC + r')\$', nt)
        if ok(w, mm is not None, f'binomial note unreadable: {nt}'):
            rounds(f'{w} note alpha', mm.group(1), F(s['a'])); exact(f'{w} note n', mm.group(2), s['nO'])
            rounds(f'{w} note gap', mm.group(3), gap)

CD_PMF = {'dice': ([2, 3, 4, 5, 6, 7, 8], [1, 2, 3, 4, 3, 2, 1], 16),
          'cx': ([1, 2, 3, 6], [6, 3, 2, 1], 12),
          'ex': ([0, 1, 2, 4], [2, 3, 4, 1], 10)}

def check_CD(w, ref, got):
    pm, a, b = ref['pm'], F(ref['a']), F(ref['b'])
    outs_are(w, got, {'a': ref['a'], 'b': ref['b']})
    ok(w, got['shown'].get('p') == (pm == 'geo'), 'p control shown wrongly')
    if pm == 'geo':
        p = F(ref['p'])
        cdf = lambda t: Fr(0) if t < 1 else 1 - (1 - p) ** math.floor(t)
        inside = [x for x in range(1, 13) if a < x <= b]
        pmfv = lambda x: p * (1 - p) ** (x - 1)
    else:
        xs, num, D = CD_PMF[pm]
        pm_ = {x: Fr(n, D) for x, n in zip(xs, num)}
        ok(w, sum(pm_.values()) == 1, f'{pm} PMF does not add to 1')
        cdf = lambda t: sum(v for x, v in pm_.items() if x <= t)
        inside = [x for x in xs if a < x <= b]
        pmfv = lambda x: pm_[x]
    Fa, Fb, dif = cdf(a), cdf(b), cdf(b) - cdf(a)
    sm = sum((pmfv(x) for x in inside), Fr(0))
    ok(w, dif == sm, 'reference: the two routes differ')
    vals = [ro_by(got, 'F_X(a)'), ro_by(got, 'F_X(b)'), ro_by(got, 'P(a<X'), ro_by(got, 'Stems in')]
    for name, s_, r_ in zip(('F(a)', 'F(b)', 'P(a<X<=b)', 'stems'), vals, (Fa, Fb, dif, sm)):
        if pm in ('dice', 'cx'):
            frac_apx(f'{w} {name}', s_, r_)
        else:
            rounds(f'{w} {name}', s_, r_)
    # a positive probability never prints as 0
    for name, s_, r_ in (('P(a<X<=b)', vals[2], dif), ('stems', vals[3], sm)):
        if r_ > 0:
            ok(w, s_ is not None and s_.strip() != '0', f'{name} printed {s_} for a positive value {float(r_):.6g}')
    eq = eq_by(got, 'From the CDF') or ''
    mm = re.search(r'=(' + NUMNC + r'|\\frac\{\d+\}\{\d+\})(?:\\end\{aligned\})?$', eq)
    if ok(w, mm is not None, f'CDF card unreadable: {eq}'):
        v = mm.group(1)
        if v.startswith('\\frac'):
            ok(w, tex_frac(v) == dif, f'CDF card result {v}, reference {dif}')
        else:
            rounds(f'{w} CDF card', v, dif)
    if pm == 'geo':
        # the CDF route as a difference of tails: 1 below x = 1, (1-p)^floor(t) above
        tt = r'(1|\((?:' + NUMNC + r')\)\^\{(\d+)\})'
        mm = re.search(r'X\\le [\d.]+\)&=' + tt + '-' + tt + '=', eq)
        if ok(w, mm is not None, f'tail difference unreadable: {eq}'):
            for t, whole, ex in ((a, mm.group(1), mm.group(2)), (b, mm.group(3), mm.group(4))):
                if t < 1:
                    ok(w, whole == '1', f'tail at {t} printed {whole}, reference 1')
                else:
                    ok(w, ex is not None and int(ex) == math.floor(t), f'tail exponent at {t} printed {whole}')
        for t, Ft in ((b, Fb), (a, Fa)):
            if t >= 1:
                mm = re.search(r'F_X\(' + re.escape(str(float(t)).rstrip('0').rstrip('.')) + r'\)&=1-\((' + NUMNC
                               + r')\)\^\{\\lfloor [\d.]+\\rfloor\}=1-\(' + NUMNC + r'\)\^\{(\d+)\}=(' + NUMNC + ')', eq)
                if ok(w, mm is not None, f'geometric CDF line for {t} unreadable: {eq}'):
                    rounds(f'{w} 1-p', mm.group(1), 1 - F(ref['p'])); exact(f'{w} floor', mm.group(2), math.floor(t))
                    rounds(f'{w} F line', mm.group(3), Ft)
    es = eq_by(got, 'From the stems') or ''
    if not inside:
        ok(w, 'no value of' in es and es.rstrip().endswith('0'), f'empty interval card wrong: {es}')
    else:
        names = [int(v) for v in re.findall(r'P_X\((\d+)\)', es)]
        want = inside if len(inside) <= 4 else [inside[0], inside[-1]]
        ok(w, names == want, f'stems named {names}, reference {want}')
        mm = re.search(r'=(' + NUMNC + r'|\\t?frac\{\d+\}\{\d+\})\\end\{aligned\}$', es)
        if ok(w, mm is not None, f'stems card unreadable: {es}'):
            v = mm.group(1)
            if 'frac' in v:
                ok(w, tex_frac(v) == sm, f'stems card result {v}, reference {sm}')
            else:
                rounds(f'{w} stems card', v, sm)
    nt = note_by(got, 'Common error') or ''
    stem_at_a = (pm == 'geo' and a == int(a) and 1 <= a <= 12) or (pm != 'geo' and a in CD_PMF[pm][0])
    ok(w, ('Counting the stem at' in nt) == (stem_at_a and a < b), f'endpoint note does not match a={a}: {nt}')

AV_PMF = {'cx': ([1, 2, 3, 6], [Fr(1, 2), Fr(1, 4), Fr(1, 6), Fr(1, 12)]),
          'tests': ([0, 1, 2, 3], [F('0.1'), F('0.09'), F('0.081'), F('0.729')]),
          'die': ([1, 2, 3, 4, 5, 6], [Fr(1, 6)] * 6)}
AV_SUM = {}

def check_AV(w, ref, got):
    pm, n = ref['pm'], ref['n']
    outs_are(w, got, {'n': n})
    if pm == 'geo':
        p = Fr(1, 4)
        # E[X] = sum of x p (1-p)^(x-1), summed in closed form: 1/p; the variance (1-p)/p^2
        E, V = 1 / p, (1 - p) / p ** 2
        ok(w, abs(sum(x * p * (1 - p) ** (x - 1) for x in range(1, 400)) - E) < Fr(1, 10**30), 'geometric mean series')
    else:
        xs, ps = AV_PMF[pm]
        ok(w, sum(ps) == 1, f'{pm} PMF does not add to 1')
        E = sum(x * q for x, q in zip(xs, ps)); V = sum(x * x * q for x, q in zip(xs, ps)) - E * E
    if pm == 'tests':
        # the story: a part passes each test with probability 0.9, testing stops at the first failure or after three
        q = F('0.9')
        ok(w, ps == [1 - q, q * (1 - q), q * q * (1 - q), q ** 3], 'tests PMF is not the stop-at-first-failure PMF')
        le = maths(got['labeq']) or ''
        ok(w, [F(v) for v in re.findall(r'\d\.\d+', le)] == ps, f'tests PMF printed {le}')
    rounds(f'{w} E[X]', ro_by(got, 'E[X]'), E)
    eq = eq_by(got, 'Expected value') or ''
    mm = re.search(r'=(' + NUMNC + r')$', eq)
    ok(w, mm is not None, f'E card unreadable: {eq}') and rounds(f'{w} E card', mm.group(1), E)
    # the terms written in the E card add to E[X]
    if pm in ('cx', 'tests'):
        terms = re.findall(r'(\d)\((\\tfrac\{?\d+\}?\{?\d+\}?|\\tfrac\d+|[\d.]+)\)', eq)
        tot = sum(int(x) * tex_frac(t) for x, t in terms)
        ok(w, len(terms) == len(AV_PMF[pm][0]) and tot == E, f'E card terms {terms} add to {tot}, not {E}')
    elif pm == 'die':
        ok(w, '\\tfrac{1+2+3+4+5+6}{6}' in eq and Fr(21, 6) == E, f'die E card {eq}')
    else:
        ok(w, '\\frac{1}{0.25}' in eq and 1 / F('0.25') == E, f'geometric E card {eq}')
    sc = eq_by(got, 'Sample mean') or ''
    mm = re.search(r'\\frac\{(\d+)\}\{(\d+)\}=(' + NUMNC + r')$', sc)
    if not ok(w, mm is not None, f'sample mean card unreadable: {sc}'):
        return
    S, nn = int(mm.group(1)), int(mm.group(2))
    exact(f'{w} n in card', str(nn), n)
    rounds(f'{w} S/n', mm.group(3), Fr(S, n))
    rounds(f'{w} sample mean', ro_by(got, 'Sample mean'), Fr(S, n))
    rounds(f'{w} difference', ro_by(got, '\\bar x_n-E[X]'), Fr(S, n) - E)
    # a long-run average: within six standard errors of E[X], and every draw a possible value
    lo_v = 1 if pm == 'geo' else min(AV_PMF[pm][0])
    ok(w, S >= n * lo_v and (pm == 'geo' or S <= n * max(AV_PMF[pm][0])), f'sum {S} impossible for {n} draws')
    ok(w, abs(Fr(S, n) - E) <= 6 * math.sqrt(V / n), f'sample mean {S}/{n} is more than 6 standard errors from {E}')
    nt = note_by(got, 'Long-run') or ''
    mm = re.search(r'\$E\[X\]=(' + NUMNC + r')\$', nt)
    ok(w, mm is not None, f'note E[X] missing: {nt}') and rounds(f'{w} note E', mm.group(1), E)
    key = (pm, ref['seed'], n)
    if ref.get('repeat'):
        ok(w, AV_SUM.get(key) == S, f'the same run gave {S}, earlier {AV_SUM.get(key)}')
    else:
        AV_SUM[key] = S

def check_FN(w, ref, got):
    f = FN_G[ref['g']]
    ok(w, sum(FN_P) == 1, 'the PMF of X does not add to 1')
    pY = {}
    for x, q in zip(FN_X, FN_P):
        pY[f(x)] = pY.get(f(x), Fr(0)) + q
    ys = sorted(pY)
    y = ys[ref['yi']]
    outs_are(w, got, {'yi': y})
    xs = [x for x in FN_X if f(x) == y]
    r = maths(got['ro'][0][1])
    ok(w, r == '\\{' + ','.join(map(str, ys)) + '\\}', f'S_Y printed {r}, reference {ys}')
    r = maths(got['ro'][1][1])
    ok(w, r == '\\{' + ','.join(map(str, xs)) + '\\}', f'x set printed {r}, reference {xs}')
    rounds(f'{w} P_Y(y)', maths(got['ro'][2][1]), pY[y])
    eq = eq_by(got, f'$P_Y({y})$') or ''
    names = [int(v) for v in re.findall(r'P_X\((-?\d+)\)', eq)]
    ok(w, names == xs, f'sum names {names}, reference {xs}')
    mm = re.search(r'=([\d.+]+)=(' + NUMNC + r')(?:\\end\{aligned\})?$', eq) if len(xs) > 1 else re.search(r'=(' + NUMNC + r')$', eq)
    if ok(w, mm is not None, f'sum card unreadable: {eq}'):
        if len(xs) > 1:
            terms = [F(t) for t in mm.group(1).split('+')]
            ok(w, terms == [FN_P[FN_X.index(x)] for x in xs], f'sum terms {terms}')
            rounds(f'{w} sum', mm.group(2), pY[y])
        else:
            rounds(f'{w} single term', mm.group(1), pY[y])
    tb = eq_by(got, 'PMF of') or ''
    mm = re.search(r'y&([-\d&]+)\\\\\\hline P_Y\(y\)&([\d.&]+)\\end', tb)
    if ok(w, mm is not None, f'PMF table unreadable: {tb}'):
        ok(w, [int(v) for v in mm.group(1).split('&')] == ys, f'table values {mm.group(1)}')
        pv = mm.group(2).split('&')
        ok(w, len(pv) == len(ys), f'table has {len(pv)} probabilities')
        for yy, s_ in zip(ys, pv):
            rounds(f'{w} table P_Y({yy})', s_, pY[yy])
    le = maths(got['labeq']) or ''
    ok(w, le.startswith('Y=g(X)='), f'lab equation {le}')

def check_NV(w, ref, got):
    r, c, s = F(ref['r']), F(ref['c']), ref['s']
    want = {'c': ref['c'], 'r': ref['r'], 's': s}
    if 'm' in ref: want['m'] = ref['m']
    if 'a' in ref: want['a'] = ref['a']
    outs_are(w, got, want)
    ok(w, got['shown'].get('a') == (ref['dem'] == 'poi') and got['shown'].get('m') == (ref['dem'] == 'uni'), 'demand controls shown wrongly')
    if ref['dem'] == 'poi':
        a = Decimal(str(ref['a']))
        cdf = lambda t: poisson_cdf(ref['a'], t)
        # E[min(X, s)] = sum over x < s of x P(x), plus s P(X >= s)
        emin = lambda t: sum(x * poisson(ref['a'], x) for x in range(t)) + t * (1 - cdf(t - 1)) if t > 0 else Decimal(0)
        EX = a
        prof = lambda t: Decimal(r.numerator) / r.denominator * emin(t) - Decimal(c.numerator) / c.denominator * t
        Ps = [prof(t) for t in range(13)]
        top = max(Ps)
        best = [t for t in range(13) if abs(Ps[t] - top) <= Decimal('1e-9') * max(1, abs(top))]
        gE = Decimal(r.numerator) / r.denominator * min(EX, s) - Decimal(c.numerator) / c.denominator * s
        em = emin(s)
    else:
        if ref['dem'] == 'bak':
            pm = {x: F(v) for x, v in zip(range(5), ('0.1', '0.2', '0.3', '0.25', '0.15'))}
        else:
            pm = {x: Fr(1, ref['m'] + 1) for x in range(ref['m'] + 1)}
        ok(w, sum(pm.values()) == 1, 'demand PMF does not add to 1')
        EX = sum(x * q for x, q in pm.items())
        g = lambda x, t: r * min(x, t) - c * t
        Ps = [sum(g(x, t) * q for x, q in pm.items()) for t in range(13)]
        top = max(Ps)
        best = [t for t in range(13) if Ps[t] == top]
        gE = r * min(EX, s) - c * s
        em = sum(min(x, s) * q for x, q in pm.items())
        if ref['dem'] == 'bak' and ref['c'] == 3 and ref['r'] == 10:
            # the worked example: 0, 6, 10, 11, 9.5 at s = 0..4, best s = 3 with 11
            ok(w, Ps[:5] == [0, 6, 10, 11, F('9.5')] and best == [3], f'bakery profits {Ps[:5]}, best {best}')
    rounds(f'{w} E[g_s(X)]', ro_by(got, 'E[g_s(X)]'), Ps[s])
    rounds(f'{w} g_s(E[X])', ro_by(got, 'g_s(E[X])'), gE)
    bs = ro_by(got, 'Best')
    got_best = [int(v) for v in re.findall(r'\d+', bs or '')]
    ok(w, got_best == best, f'best s printed {bs}, reference {best}')
    tie_label = any('a tie' in (dt or '') for dt, _ in got['ro'])
    ok(w, tie_label == (len(best) > 1), f'tie label shown={tie_label} for best {best}')
    rounds(f'{w} max profit', ro_by(got, '\\max_s'), top)
    eq = eq_by(got, 'Expected profit') or ''
    mm = re.search(r'=(' + NUMNC + r')\((' + NUMNC + r')\)-(' + NUMNC + r')\((\d+)\)=(' + NUMNC + r')$', eq)
    if ok(w, mm is not None, f'expected profit card unreadable: {eq}'):
        rounds(f'{w} r', mm.group(1), r); rounds(f'{w} E[min]', mm.group(2), em)
        rounds(f'{w} c', mm.group(3), c); exact(f'{w} s', mm.group(4), s); rounds(f'{w} card E[g]', mm.group(5), Ps[s])
    eq = eq_by(got, 'Profit at the mean') or ''
    mm = re.search(r'\\min\((' + NUMNC + r'),(\d+)\)-(' + NUMNC + r')\((\d+)\)=\(?(' + NUMNC + r')\)?$', eq)
    if ok(w, mm is not None, f'mean profit card unreadable: {eq}'):
        rounds(f'{w} E[X]', mm.group(1), EX); exact(f'{w} s in min', mm.group(2), s)
        rounds(f'{w} card g(E[X])', mm.group(5), gE)
    same = abs(Decimal(str(float(Ps[s]))) - Decimal(str(float(gE)))) <= Decimal('1e-9') * max(1, abs(Decimal(str(float(Ps[s])))))
    nt = note_by(got, 'Profit at the mean' if same else 'Common error') or ''
    ok(w, nt != '', f'note for E[g]={float(Ps[s])} against g(E)={float(gE)} missing')
    nums = re.findall(r'=(' + NUMNC + r')\$', nt)
    if ok(w, len(nums) >= (1 if same else 2), f'note numbers missing: {nt}'):
        if same:
            rounds(f'{w} note value', nums[0], Ps[s])
        else:
            rounds(f'{w} note g(E)', nums[0], gE); rounds(f'{w} note E[g]', nums[1], Ps[s])

def check_VR(w, ref, got):
    wt = ref['w']; W = sum(wt)
    outs_are(w, got, {f'w{i}': wt[i] for i in range(5)})
    if W == 0:
        for dt, dd in got['ro']:
            ok(w, maths(dd) == '\\text{undefined}', f'{dt} printed {maths(dd)} with no PMF')
        ok(w, note_by(got, 'No PMF') is not None, 'no "No PMF" note with all weights zero')
        return
    a, b = F(ref['a']), F(ref['b'])
    outs_are(w, got, {'a': ref['a'], 'b': ref['b']})
    pX = {x: Fr(wt[x], W) for x in range(5) if wt[x]}
    pY = {}
    for x, q in pX.items():                       # Y = aX + b, masses on one value added
        pY[a * x + b] = pY.get(a * x + b, Fr(0)) + q
    EX = sum(x * q for x, q in pX.items()); VX = sum((x - EX) ** 2 * q for x, q in pX.items())
    EY = sum(y * q for y, q in pY.items()); VY = sum((y - EY) ** 2 * q for y, q in pY.items())
    ok(w, EY == a * EX + b and VY == a * a * VX, 'reference: the identities fail')
    rounds(f'{w} E[X]', ro_by(got, 'E[X]'), EX)
    rounds(f'{w} Var[X]', ro_by(got, 'Var}[X]'), VX)
    rounds(f'{w} sigma_X', ro_by(got, '\\sigma_X'), math.sqrt(VX))
    rounds(f'{w} E[Y]', ro_by(got, 'E[Y]'), EY)
    rounds(f'{w} Var[Y]', ro_by(got, 'Var}[Y]'), VY)
    rounds(f'{w} sigma_Y', ro_by(got, '\\sigma_Y'), math.sqrt(VY))
    eq = eq_by(got, 'Mean of') or ''
    mm = re.search(r'P_Y\(y\)=(' + NUMNC + r')\\\\aE\[X\]\+b&=\((' + NUMNC + r')\)\((' + NUMNC + r')\)\+\(?(' + NUMNC + r')\)?=(' + NUMNC + r')\\end', eq)
    if ok(w, mm is not None, f'mean card unreadable: {eq}'):
        rounds(f'{w} E[Y] by PMF', mm.group(1), EY); rounds(f'{w} a', mm.group(2), a)
        rounds(f'{w} E[X] in card', mm.group(3), EX); rounds(f'{w} b', mm.group(4), b)
        rounds(f'{w} aE[X]+b', mm.group(5), a * EX + b)
    eq = eq_by(got, 'Variance of') or ''
    mm = re.search(r'P_Y\(y\)=(' + NUMNC + r')\\\\a\^2\\operatorname\{Var\}\[X\]&=\((' + NUMNC + r')\)\^2\((' + NUMNC + r')\)=(' + NUMNC + r')\\end', eq)
    if ok(w, mm is not None, f'variance card unreadable: {eq}'):
        rounds(f'{w} Var[Y] by PMF', mm.group(1), VY); rounds(f'{w} a in var', mm.group(2), a)
        rounds(f'{w} Var[X] in card', mm.group(3), VX); rounds(f'{w} a^2 Var[X]', mm.group(4), a * a * VX)
    le = maths(got['labeq']) or ''
    mm = re.fullmatch(r'Y=aX\+b=(' + NUMNC + r')X([+-])(' + NUMNC + r')', le)
    if ok(w, mm is not None, f'lab equation unreadable: {le}'):
        rounds(f'{w} a in Y', mm.group(1), a)
        rounds(f'{w} b in Y', mm.group(3), b if mm.group(2) == '+' else -b)
    if a == 0:
        nt = note_by(got, 'All mass') or ''
        mm = re.search(r'goes to \$Y=(' + NUMNC + r')\$', nt)
        ok(w, mm is not None and parse(mm.group(1))[0] == b and len(pY) == 1, f'a = 0 note wrong: {nt}')
    else:
        nt = note_by(got, 'Shift and scale') or ''
        mm = re.search(r'\$\|a\|=(' + NUMNC + r')\$', nt)
        ok(w, mm is not None and parse(mm.group(1))[0] == abs(a), f'|a| in note wrong: {nt}')

CHECK = dict(MP=check_MP, PM=check_PM, FA=check_FA, CD=check_CD, AV=check_AV, FN=check_FN, NV=check_NV, VR=check_VR)

# ---------------------------------------------------------------------------
# Run
# ---------------------------------------------------------------------------
def main():
    if not os.path.exists(DIST):
        raise SystemExit(f'FAIL  {DIST} is missing; run node build.js')
    if os.path.getmtime(DIST) < os.path.getmtime(SRC):
        raise SystemExit('FAIL  dist/ is older than build/src/74_labs_m3.js; run node build.js')
    tmp = tempfile.mkdtemp()
    try:
        drv, rq = os.path.join(tmp, 'drive.js'), os.path.join(tmp, 'states.json')
        with open(drv, 'w') as h:
            h.write(DRIVER)
        with open(rq, 'w') as h:
            json.dump(dict(dist=DIST, states=[dict(lab=l, steps=s) for l, s, _ in STATES]), h)
        r = subprocess.run(['node', 'pw.js', drv, rq], cwd=BUILD, capture_output=True, text=True, timeout=900)
    finally:
        shutil.rmtree(tmp, ignore_errors=True)
    try:
        res = json.loads(r.stdout.strip().splitlines()[-1])
    except Exception:
        raise SystemExit(f'FAIL  the page driver gave no result (exit {r.returncode})\n{r.stdout}\n{r.stderr}')
    if r.returncode != 0 or 'fatal' in res:
        raise SystemExit(f'FAIL  the page driver failed (exit {r.returncode}): {res.get("fatal", r.stderr)}')
    per = {}
    for (lab, steps, ref), got in zip(STATES, res['out']):
        w = f'{lab} {ref}'
        per[lab] = per.get(lab, 0) + 1
        if 'error' in got:
            bad(w, got['error']); continue
        for e in got.get('pageErrors', []):
            bad(w, e)
        try:
            CHECK[lab](w, ref, got)
        except Exception as x:     # an unreadable readout is a failure, not a crash
            bad(w, f'unreadable output ({type(x).__name__}: {x})')
    for e in res['errs']:
        if not any(e in f for f in FAIL):
            bad('page', e)
    if len(res['out']) != len(STATES):
        bad('driver', f'{len(res["out"])} results for {len(STATES)} states')
    # different runs of one PMF give different draws
    for pm in ('cx', 'tests', 'die', 'geo'):
        for n in (500, 2000):
            ss = [AV_SUM.get((pm, sd, n)) for sd in '123']
            # a run that ignored its seed would repeat one sum three times; two equal sums can happen by chance
            ok(f'AV {pm} n={n}', None not in ss and len(set(ss)) >= 2, f'runs 1-3 gave sums {ss}')
    print('states: ' + ', '.join(f'{k} {v}' for k, v in per.items()) + f' · checks: {NCHK[0]}')
    for f in FAIL[:40]:
        print('FAIL  ' + f)
    if len(FAIL) > 40:
        print(f'… and {len(FAIL) - 40} more')
    if FAIL or NCHK[0] == 0:
        raise SystemExit(1)
    print('ALL OK')

if __name__ == '__main__':
    main()
