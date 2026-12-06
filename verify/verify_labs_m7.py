"""Check the Module 7 laboratories (PE, EB, JB, RV, IE) against independent
references.

The laboratories are driven in a browser through Playwright, as a reader
drives them: each segmented button is clicked, each slider is set and fires
its input event. The readouts are read back as the TeX that KaTeX typeset and
every number is compared with a reference computed here by another route:

  PE  binomial and geometric by exact enumeration in fractions (p is a whole
      number of hundredths), Poisson by scipy.stats, uniform, exponential and
      Gaussian by scipy quad of the density over the pieces of B; P(B), the
      total of the conditional model, the conditional PMF or PDF at x,
      F_{X|B}(x) and P(X in C | B). A continuous [a, a], the complement of a
      whole finite support and of {0..n} must read "no conditional model".
      200 states through LABS.PE.calc.
  EB  scipy quad of x f_X and x^2 f_X over the pieces of B, divided by P(B).
      200 states through LABS.EB.calc.
  JB  the table in fractions; xy/4 and the uniform density by scipy dblquad
      over B. Every state through LABS.JB.calc.
  RV  the marginal at the slice as scipy quad of the joint density along the
      slab, the conditional density as the joint over that marginal, and the
      interval probability by quad. Slices with marginal 0 (machines y = 0,
      signal w = 0 and w = 4 + b) and slices outside the support must read
      "does not exist"; the signal junctions w = b and w = 4 are valid
      states. 200 states through LABS.RV.calc.
  IE  the table in fractions; the curve E[.|.] by quad of the joint, the
      weighted means by dblquad, the marginal mean directly. 120 states
      through LABS.IE.calc.

A printed decimal must round to the reference at its printed precision; a
decimal of fewer than four figures claims to be exact. Fractions must be
reduced and exact.

Where the page comes from: the built page (dist/) when it is newer than
build/src/75_labs_m7.js and its scenes hold the five laboratories; otherwise
a page assembled here from build/src. `--dist` or `--src` forces one of the
two.

Run from the repository root:  .venv/bin/python verify/verify_labs_m7.py
Prints a PASS or FAIL line for each state, then "N passed, M failed".
"""
import json, math, os, random, re, shutil, subprocess, sys, tempfile
from decimal import Decimal
from fractions import Fraction as Fr

from scipy.integrate import dblquad, quad
from scipy.stats import poisson

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BUILD = os.path.join(ROOT, 'build')
SRCDIR = os.path.join(BUILD, 'src')
DIST = os.path.join(ROOT, 'dist', 'Probability_and_Random_Variables.html')
SRC = os.path.join(SRCDIR, '75_labs_m7.js')
SCENE_OF = {'PE': 'm7-lab-event', 'EB': 'm7-lab-ev', 'JB': 'm7-lab-joint', 'RV': 'm7-lab-rv', 'IE': 'm7-lab-iter'}

# ---------------------------------------------------------------------------
# The page driver: applies each state's controls and reads the readouts back
# as TeX; then calls each laboratory's routine on the bulk states.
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
  await p.goto('file://' + req.page, { waitUntil: 'load' });
  await p.waitForTimeout(400);
  const out = [];
  for (const s of req.states) {
    // every state starts from a freshly mounted laboratory
    if (req.mode === 'dist') { await p.evaluate(i => APP.goId(i, 0), req.scenes[s.lab]); await p.waitForTimeout(120); }
    else await p.evaluate(l => mountLab(l), s.lab);
    const nErr = errs.length;
    const res = await p.evaluate(([lab, steps]) => {
      const root = document.querySelector(`[data-lab="${lab}"]`);
      if (!root) return { error: 'no [data-lab] element' };
      for (const [kind, key, val] of steps) {
        if (kind === 'seg') {
          const btn = root.querySelector(`[data-seg="${key}"][data-val="${val}"]`);
          if (!btn) return { error: `no button ${key}=${val}` };
          btn.click();
        } else {
          const el = root.querySelector(`[data-v="${key}"]`);
          if (!el) return { error: `no slider ${key}` };
          el.value = String(val);
          if (Math.abs(+el.value - val) > 1e-9) return { error: `slider ${key} holds ${el.value}, not ${val} (range ${el.min}..${el.max} step ${el.step})` };
          el.dispatchEvent(new Event('input', { bubbles: true }));
        }
      }
      const tex = el => {
        if (!el) return null;
        const c = el.cloneNode(true);
        c.querySelectorAll('.katex').forEach(k => {
          const a = k.querySelector('annotation[encoding="application/x-tex"]');
          k.replaceWith(document.createTextNode(a ? '$' + a.textContent + '$' : '[[no TeX source]]'));
        });
        return c.textContent.replace(/\s+/g, ' ').trim();
      };
      return {
        ro: [...root.querySelectorAll('.ro > div')].map(d => [tex(d.querySelector('dt')), tex(d.querySelector('dd'))]),
        heads: [...root.querySelectorAll('.derive .note .note-h')].map(tex),
        svgs: root.querySelectorAll('svg').length,
      };
    }, [s.lab, s.steps]);
    if (errs.length > nErr) res.pageErrors = errs.slice(nErr);
    out.push(res);
  }
  const bulk = await p.evaluate(q => ({
    PE: q.PE.map(s => LABS.PE.calc(s)),
    EB: q.EB.map(s => LABS.EB.calc(s)),
    JB: q.JB.map(s => LABS.JB.calc(s)),
    RV: q.RV.map(s => LABS.RV.calc(s)),
    IE: q.IE.map(s => LABS.IE.calc(s)),
  }), req.bulk);
  console.log(JSON.stringify({ out, errs, bulk }));
  await b.close();
})().catch(e => { console.log(JSON.stringify({ fatal: String(e && e.stack || e) })); process.exit(1); });
"""

HARNESS_FILES = ['30_katex.js', '40_core.js', '60_plot.js', '70_labs.js', '72_figs.js', '75_labs_m7.js']

def harness(path):
    """A page with the laboratory machinery and a mountLab(key) that mounts one laboratory afresh."""
    css = ''.join(open(os.path.join(SRCDIR, f), encoding='utf8').read() for f in ['10_style.css', '20_katex.css'])
    js = '\n'.join(open(os.path.join(SRCDIR, f), encoding='utf8').read() for f in HARNESS_FILES)
    with open(path, 'w', encoding='utf8') as fh:
        fh.write('<!doctype html><meta charset=utf8><style>' + css + '</style><body><div id="host" style="width:1712px">'
                 '</div><script>' + js + '\nfunction mountLab(k){ const h = document.getElementById("host");'
                 ' h.innerHTML = \'<div class="lab" data-lab="\' + k + \'"></div>\'; LABS[k].mount(h.firstChild); }\n</script>')

# ---------------------------------------------------------------------------
# Bookkeeping and number reading
# ---------------------------------------------------------------------------
NPASS, NFAIL, LINES = [0], [0], []

class State:
    """The checks of one state, reported as one PASS or FAIL line."""
    def __init__(self, name):
        self.name, self.bad = name, []
    def ok(self, cond, msg):
        if cond:
            NPASS[0] += 1
        else:
            NFAIL[0] += 1
            self.bad.append(msg)
        return cond
    def done(self):
        LINES.append(('PASS  ' if not self.bad else 'FAIL  ') + self.name + ('' if not self.bad else ': ' + '; '.join(self.bad[:4])))

def strip(s):
    """The TeX of a readout cell, without its dollars."""
    s = (s or '').strip()
    m = re.fullmatch(r'\$(.*)\$', s)
    return m.group(1) if m else s

def dd(got, i):
    return strip(got['ro'][i][1])

NUM = r'(-?\d+(?:\.\d+)?)(?:\\times10\^\{(-?\d+)\})?'

def rounds(S, s, ref, what):
    """The printed decimal s is the reference at its printed precision; fewer than four figures claim exactness."""
    m = re.fullmatch(NUM, (s or '').strip())
    if not S.ok(m is not None, f'{what}: not a number {s!r}'):
        return
    d, e = Decimal(m.group(1)), int(m.group(2) or 0)
    v = float(m.group(1)) * 10.0 ** e
    t = d.as_tuple()
    nd = len(t.digits) if d != 0 else 1
    if nd < 4:
        S.ok(abs(v - ref) <= 1e-9 * max(1.0, abs(ref)), f'{what}: printed {s} as exact, reference {ref:.12g}')
    else:
        half = 10.0 ** (t.exponent + e) / 2
        S.ok(abs(v - ref) <= half * (1 + 1e-6), f'{what}: printed {s}, reference {ref:.12g}')

def frac_apx(S, s, ref, what):
    """A reduced slash fraction with its decimal, or an integer, equal to the Fraction ref."""
    m = re.fullmatch(r'(-?\d+)(?:/(\d+))?(?:(=|\\approx)(-?\d+(?:\.\d+)?))?', (s or '').strip())
    if not S.ok(m is not None, f'{what}: not a fraction {s!r}'):
        return
    n, d = int(m.group(1)), int(m.group(2) or 1)
    S.ok(Fr(n, d) == ref, f'{what}: printed {n}/{d}, reference {ref}')
    S.ok(math.gcd(n, d) == 1, f'{what}: {n}/{d} not reduced')
    if d > 1 and m.group(3):
        rounds(S, m.group(4), float(ref), what + ' decimal')
        S.ok((m.group(3) == '=') == (Fr(Decimal(m.group(4))) == ref), f'{what}: wrong relation sign')

def word(S, s, w, what):
    S.ok((s or '').strip() == f'\\text{{{w}}}', f'{what}: printed {s!r}, expected {w}')

def close(S, got, ref, what, rel=1e-8, ab=1e-12):
    S.ok(abs(got - ref) <= max(ab, rel * abs(ref)), f'{what} {got!r} against {ref!r}')

def Q(f, a, b, pts=None):
    """quad with tight tolerances; a zero-width interval is 0."""
    if not b > a:
        return 0.0
    p = sorted(set(x for x in (pts or []) if a < x < b)) or None
    return quad(f, a, b, points=p, epsabs=0, epsrel=1e-12, limit=400)[0]

# ---------------------------------------------------------------------------
# PE: the families by enumeration or quad
# ---------------------------------------------------------------------------
DISC = ('bin', 'geo', 'poi')

def pe_range(s):
    """The display range on the grid: integers for a discrete family, halves for a continuous one."""
    f = s['fam']
    if f == 'bin': return 0, s['n']
    if f in ('geo',): return 1, 30
    if f == 'poi': return 0, 30
    if f == 'uni': return s['ua'], s['ub']
    if f == 'exp': return 0, math.floor(Fr(1200, s['lam']))
    return math.ceil(Fr(2 * s['mu'] - 8 * s['sg'], 10)), math.floor(Fr(2 * s['mu'] + 8 * s['sg'], 10))

def pe_pmf(s):
    """A discrete PMF as an exact function (binomial, geometric) or a float one (Poisson)."""
    f = s['fam']
    if f == 'bin':
        n, p = s['n'], Fr(s['p'], 100)
        return lambda k: Fr(math.comb(n, k)) * p ** k * (1 - p) ** (n - k) if 0 <= k <= n else Fr(0)
    if f == 'geo':
        p = Fr(s['p'], 100)
        return lambda k: p * (1 - p) ** (k - 1) if k >= 1 else Fr(0)
    al = s['al'] / 10
    return lambda k: float(poisson.pmf(k, al)) if k >= 0 else 0.0

def pe_upper(s, b):
    """P(X > b) for a discrete family, exactly or by the survival function."""
    f = s['fam']
    if f == 'bin':
        pm = pe_pmf(s); return sum((pm(k) for k in range(b + 1, s['n'] + 1)), Fr(0))
    if f == 'geo':
        return (1 - Fr(s['p'], 100)) ** max(0, b)
    return float(poisson.sf(b, s['al'] / 10))

def pe_pdf(s):
    f = s['fam']
    if f == 'uni':
        A, B = s['ua'] / 2, s['ub'] / 2
        return (lambda x: 1 / (B - A) if A <= x <= B else 0.0), [A, B], (A, B)
    if f == 'exp':
        l = s['lam'] / 100
        return (lambda x: l * math.exp(-l * x) if x >= 0 else 0.0), [0.0], (0.0, math.inf)
    mu, sg = s['mu'] / 10, s['sg'] / 10
    return (lambda x: math.exp(-((x - mu) / sg) ** 2 / 2) / (sg * math.sqrt(2 * math.pi))), [], (mu - 40 * sg, mu + 40 * sg)

def pe_ref(s):
    """Every PE readout of a state, by enumeration (discrete) or quad (continuous)."""
    lo, hi = pe_range(s)
    if s['fam'] in DISC:
        pm = pe_pmf(s)
        a, b, x, c1, c2 = s['a'], s['b'], s['x'], s['c1'], s['c2']
        inB = (lambda k: a <= k <= b) if s['ev'] == 'in' else (lambda k: k < a or k > b)
        start = 1 if s['fam'] == 'geo' else 0
        top = s['n'] if s['fam'] == 'bin' else max(b, x, c2) + 1
        # the probability of {k in B, k <= h} for an integer h, with the tail beyond `top` added in closed form
        def kept(h=None, l=None):
            t = sum((pm(k) for k in range(start, top + 1) if inB(k) and (h is None or k <= h) and (l is None or k >= l)), Fr(0) if s['fam'] != 'poi' else 0.0)
            if h is None and s['fam'] != 'bin' and s['ev'] == 'out':
                t += pe_upper(s, top)        # every k > top > b is in B
            return t
        PB = kept()
        if PB == 0:
            return dict(valid=False)
        return dict(valid=True, PB=float(PB), total=1.0, px=float(pm(x) / PB) if inB(x) else 0.0,
                    F=float(kept(h=x) / PB), PC=float(kept(h=c2, l=c1) / PB))
    f, brk, (s0, s1) = pe_pdf(s)
    a, b, x, c1, c2 = (s[k] / 2 for k in ('a', 'b', 'x', 'c1', 'c2'))
    pcs = [(a, b)] if s['ev'] == 'in' else [(s0, a), (b, s1)]
    P = lambda l, h: sum(Q(f, max(p, l), min(q, h), brk) for p, q in pcs if max(p, l) < min(q, h))
    PB = P(-math.inf, math.inf)
    if PB <= 1e-300 or (s['ev'] == 'in' and a == b):
        return dict(valid=False)
    inB = (a <= x <= b) if s['ev'] == 'in' else (x < a or x > b)
    # the kept mass outside the drawn axis, which the tail note reports
    fam = s['fam']
    if fam == 'uni': w_ = (s['ub'] - s['ua']) / 2; xr = (s['ua'] / 2 - 0.15 * w_, s['ub'] / 2 + 0.15 * w_)
    elif fam == 'exp': E = 600 / s['lam']; xr = (-0.04 * E, E)
    else: xr = (s['mu'] / 10 - 4 * s['sg'] / 10, s['mu'] / 10 + 4 * s['sg'] / 10)
    beyond = P(-math.inf, xr[0]) + P(xr[1], math.inf)
    return dict(valid=True, PB=PB, total=1.0, px=f(x) / PB if inB else 0.0, F=P(-math.inf, x) / PB, PC=P(c1, c2) / PB, beyond=beyond)

def pe_zero(s):
    """The three states with P(B) = 0, decided on the integers."""
    if s['fam'] in DISC: return s['ev'] == 'out' and s['fam'] == 'bin' and s['a'] == 0 and s['b'] == s['n']
    if s['ev'] == 'in': return s['a'] == s['b']
    return s['fam'] == 'uni' and s['a'] == s['ua'] and s['b'] == s['ub']

PE_PAR = {'bin': [('n', 1), ('p', 100)], 'geo': [('p', 100)], 'poi': [('al', 10)], 'uni': [('ua', 2), ('ub', 2)],
          'exp': [('lam', 100)], 'gau': [('mu', 10), ('sg', 10)]}

def pe_steps(s):
    g = 1 if s['fam'] in DISC else 2
    st = [('seg', 'fam', s['fam'])] + [('v', k, s[k] / d) for k, d in PE_PAR[s['fam']]]
    return st + [('seg', 'ev', s['ev'])] + [('v', k, s[k] / g) for k in ('a', 'b', 'c1', 'c2', 'x')]

def check_PE(S, ref, got):
    s = ref['args']
    r = pe_ref(s)
    S.ok(r['valid'] == (not pe_zero(s)), 'probability-0 decision agrees with the reference')
    if not r['valid']:
        S.ok(dd(got, 0) == '0', f'P(B) printed {dd(got, 0)!r}, expected 0')
        for i in range(1, 5): word(S, dd(got, i), 'no conditional model', f'readout {i}')
        S.ok(any('Probability' in (h or '') for h in got['heads']), 'a note says the event has probability 0')
        return
    for i, k in enumerate(['PB', 'total', 'px', 'F', 'PC']):
        rounds(S, dd(got, i), r[k], k)
    for k, e in ref.get('expect', {}).items():
        S.ok(abs(r[k] - e) < 5e-5, f'stated {k} {e} against {r[k]}')

# ---------------------------------------------------------------------------
# EB: quad of the Gaussian density over B
# ---------------------------------------------------------------------------
def eb_ref(s):
    mu, sg = s['mu'], s['sg']
    f = lambda x: math.exp(-((x - mu) / sg) ** 2 / 2) / (sg * math.sqrt(2 * math.pi))
    a, c, L, H = mu + s['k'] * sg / 2, s['j'] * sg / 2, mu - 40 * sg, mu + 40 * sg
    pcs = {'gt': [(a, H)], 'lt': [(L, a)], 'out': [(L, mu - c), (mu + c, H)], 'inn': [(mu - c, mu + c)]}[s['ev']]
    m = lambda g: sum(Q(lambda x: g(x) * f(x), p, q, [mu]) for p, q in pcs)
    PB = m(lambda x: 1.0); E = m(lambda x: x) / PB; E2 = m(lambda x: x * x) / PB; V = E2 - E * E
    return dict(PB=PB, E=E, V=V, sd=math.sqrt(V), raised=V > sg * sg)

def eb_steps(s):
    return [('seg', 'ev', s['ev']), ('v', 'mu', s['mu']), ('v', 'sg', s['sg']),
            ('v', 'k', s['k']) if s['ev'] in ('gt', 'lt') else ('v', 'j', s['j'])]

def check_EB(S, ref, got):
    s = ref['args']; r = eb_ref(s)
    rounds(S, dd(got, 0), r['PB'], 'P(B)')
    rounds(S, dd(got, 1), r['E'], 'E[X|B]')
    rounds(S, dd(got, 2), r['V'], 'Var[X|B]')
    rounds(S, dd(got, 3), r['sd'], 'sigma_X|B')
    rounds(S, dd(got, 4), s['mu'], 'E[X]')
    rounds(S, dd(got, 5), s['sg'] ** 2, 'Var[X]')
    word(S, dd(got, 6), 'spread raised' if r['raised'] else 'spread lowered', 'spread flag')
    for k, e in ref.get('expect', {}).items():
        S.ok(abs(r[k] - e) < 5e-3 * max(1, abs(e)) if k != 'raised' else r[k] == e, f'stated {k} {e} against {r[k]}')

# ---------------------------------------------------------------------------
# JB: the table in fractions, the densities by dblquad
# ---------------------------------------------------------------------------
TAB = [[10, 4, 1], [3, 12, 5], [1, 4, 10]]

def jb_ref(s):
    if s['md'] == 'tab':
        inB = (lambda x, y: y > x) if s['ev'] == 'yx' else (lambda x, y: x + y > s['ct'])
        cells = [(x, y, Fr(TAB[x - 1][y - 1], 50)) for x in range(1, 4) for y in range(1, 4) if inB(x, y)]
        PB = sum((p for _, _, p in cells), Fr(0))
        if PB == 0: return dict(valid=False, exact=True)
        E = lambda g: sum((g(x, y) * p for x, y, p in cells), Fr(0)) / PB
        EX, EY, EXY = E(lambda x, y: x), E(lambda x, y: y), E(lambda x, y: x * y)
        return dict(valid=True, exact=True, PB=PB, EX=EX, EY=EY, EXY=EXY, prod=EX * EY, dep=EXY != EX * EY)
    f = (lambda y, x: x * y / 4) if s['md'] == 'xy4' else (lambda y, x: 0.25)
    c = s['cc'] / 2
    lo = (lambda x: x) if s['ev'] == 'yx' else (lambda x: min(max(c - x, 0.0), 2.0))
    I = lambda g: dblquad(lambda y, x: g(x, y) * f(y, x), 0, 2, lo, lambda x: 2.0, epsabs=1e-13, epsrel=1e-12)[0]
    PB = I(lambda x, y: 1.0); EX = I(lambda x, y: x) / PB; EY = I(lambda x, y: y) / PB; EXY = I(lambda x, y: x * y) / PB
    return dict(valid=True, exact=False, PB=PB, EX=EX, EY=EY, EXY=EXY, prod=EX * EY, dep=abs(EXY - EX * EY) > 1e-9)

def jb_steps(s):
    st = [('seg', 'md', s['md']), ('seg', 'ev', s['ev'])]
    if s['ev'] == 'sum': st.append(('v', 'c', s['ct'] if s['md'] == 'tab' else s['cc'] / 2))
    return st

def check_JB(S, ref, got):
    s = ref['args']; r = jb_ref(s)
    if not r['valid']:
        S.ok(dd(got, 0) == '0', f'P(B) printed {dd(got, 0)!r}')
        for i in range(1, 6): word(S, dd(got, i), 'no conditional model', f'readout {i}')
        S.ok(any('Probability' in (h or '') for h in got['heads']), 'a note says the event has probability 0')
        return
    num = frac_apx if r['exact'] else (lambda S_, s_, v, w: rounds(S_, s_, float(v), w))
    num(S, dd(got, 0), r['PB'], 'P(B)')
    for i, k in enumerate(['EX', 'EY', 'EXY', 'prod'], start=1):
        num(S, dd(got, i), r[k], k)
    if r['dep']: word(S, dd(got, 5), 'dependent given B', 'flag')
    else: S.ok(dd(got, 5).startswith('E[XY\\mid B]='), f'flag {dd(got, 5)!r}, expected the equality')
    for k, e in ref.get('expect', {}).items():
        S.ok(abs(float(r[k]) - e) < 5e-4, f'stated {k} {e} against {float(r[k])}')

# ---------------------------------------------------------------------------
# RV: quad of the joint density along the slab
# ---------------------------------------------------------------------------
def rv_joint(s):
    """The joint density f(first, second), the range of the first and of the second variable, and its breaks."""
    m, b = s['m'], s['b2'] / 2
    if s['md'] == 'sq':
        return (lambda x, y: 0.8 * (1 + x * y) if 0 <= x <= 1 and 0 <= y <= 1 else 0.0), (0, 1), (0, 1)
    if s['md'] == 'mach':
        return (lambda x, y: 2 / m ** 2 * math.exp(-(x + y) / m) if 0 <= x <= y else 0.0), (0, math.inf), (0, math.inf)
    return (lambda x, w: 1 / (4 * b) if 0 <= x <= 4 and x <= w <= x + b else 0.0), (0, 4), (0, 4 + b)

def rv_ref(s):
    f, R1, R2 = rv_joint(s)
    v, t, lo, hi = s['s'] / 20, s['t'] / 20, s['lo'] / 20, s['hi'] / 20
    m, b = s['m'], s['b2'] / 2
    if s['giv'] == 'xy':
        # the slice along the first variable at the second = v
        g = lambda u: f(u, v)
        span = (R1[0], min(R1[1], v) if s['md'] == 'mach' else R1[1])
        pts = [v, v - b, 4] if s['md'] == 'sig' else [v]
    else:
        # the slice along the second variable at the first = v
        g = lambda u: f(v, u)
        span = R2 if s['md'] == 'sq' else (v, v + 60 * m) if s['md'] == 'mach' else (v, v + b)
        pts = []
    marg = Q(g, span[0], span[1], pts) if span[1] > span[0] else 0.0
    # outside the support the joint density is 0 along the whole slab
    if marg <= 1e-14:
        return dict(exists=False, marg=0.0)
    return dict(exists=True, marg=marg, area=marg, div=1.0, dens=g(t) / marg,
                prob=Q(g, max(lo, span[0]), min(hi, span[1]), pts) / marg)

def rv_steps(s):
    st = [('seg', 'md', s['md']), ('seg', 'giv', s['giv'])]
    if s['md'] == 'mach': st.append(('v', 'm', s['m']))
    if s['md'] == 'sig': st.append(('v', 'b2', s['b2'] / 2))
    return st + [('v', 's', s['s'] / 20), ('v', 't', s['t'] / 20), ('v', 'lo', s['lo'] / 20), ('v', 'hi', s['hi'] / 20)]

def check_RV(S, ref, got):
    s = ref['args']; r = rv_ref(s)
    if not r['exists']:
        S.ok(dd(got, 0) == '0' and dd(got, 1) == '0', f'marginal and area printed {dd(got, 0)!r}, {dd(got, 1)!r}')
        for i in (2, 3, 4): word(S, dd(got, i), 'does not exist', f'readout {i}')
        S.ok(any('No conditional density' in (h or '') for h in got['heads']), 'a note says the density does not exist')
        return
    for i, k in enumerate(['marg', 'area', 'div', 'dens', 'prob']):
        rounds(S, dd(got, i), r[k], k)
    for k, e in ref.get('expect', {}).items():
        S.ok(abs(r[k] - e) < 1e-6, f'stated {k} {e} against {r[k]}')

# ---------------------------------------------------------------------------
# IE: the table in fractions; the curve and the means by quad and dblquad
# ---------------------------------------------------------------------------
def ie_ref(s):
    if s['md'] == 'tab':
        PY = [Fr(sum(TAB[x][j] for x in range(3)), 50) for j in range(3)]
        Ec = [sum(Fr((x + 1) * TAB[x][j], 50) for x in range(3)) / PY[j] for j in range(3)]
        PX = [Fr(sum(TAB[i]), 50) for i in range(3)]
        ys = range(s['u'], s['v'] + 1)
        con = sum((Ec[y - 1] * PY[y - 1] for y in ys), Fr(0)); Pw = sum((PY[y - 1] for y in ys), Fr(0))
        return dict(exact=True, valid=True, a=sum((Ec[j] * PY[j] for j in range(3)), Fr(0)), marg=sum((Fr(i + 1) * PX[i] for i in range(3)), Fr(0)),
                    b=sum((Ec[y - 1] for y in ys), Fr(0)) / len(ys), c=con / Pw, contrib=con, Pw=Pw)
    if s['md'] == 'mach':
        m = s['m']; u, v = s['u'] / 2, s['v'] / 2
        j = lambda x, y: 2 / m ** 2 * math.exp(-(x + y) / m)
        fX = lambda x: Q(lambda y: j(x, y), x, x + 60 * m)
        E = lambda x: Q(lambda y: y * j(x, y), x, x + 60 * m) / fX(x)
        a = dblquad(lambda y, x: y * j(x, y), 0, 60 * m, lambda x: x, lambda x: x + 60 * m, epsabs=1e-12, epsrel=1e-11)[0]
        marg = Q(lambda y: y * Q(lambda x: j(x, y), 0, y), 0, 80 * m)
        if s['u'] == s['v']: return dict(exact=False, valid=False, a=a, marg=marg)
        con = Q(lambda x: E(x) * fX(x), u, v); Pw = Q(fX, u, v)
        return dict(exact=False, valid=True, a=a, marg=marg, b=Q(E, u, v) / (v - u), c=con / Pw, contrib=con, Pw=Pw)
    b = s['b2'] / 2; u, v = s['u'] / 4, s['v'] / 4
    j = lambda x, w: 1 / (4 * b) if 0 <= x <= 4 and x <= w <= x + b else 0.0
    fW = lambda w: Q(lambda x: j(x, w), 0, 4, [w - b, w])
    E = lambda w: Q(lambda x: x * j(x, w), 0, 4, [w - b, w]) / fW(w)
    a = Q(lambda w: Q(lambda x: x * j(x, w), 0, 4, [w - b, w]), 0, 4 + b, [b, 4])
    marg = Q(lambda x: x * 0.25, 0, 4)
    if s['u'] == s['v']: return dict(exact=False, valid=False, a=a, marg=marg)
    con = Q(lambda w: Q(lambda x: x * j(x, w), 0, 4, [w - b, w]), u, v, [b, 4]); Pw = Q(fW, u, v, [b, 4])
    return dict(exact=False, valid=True, a=a, marg=marg, b=Q(E, u, v, [b, 4]) / (v - u), c=con / Pw, contrib=con, Pw=Pw)

def ie_compare(r):
    eq = lambda p, q: abs(p - q) <= 1e-7 * max(1, abs(p))
    a, b, c = float(r['a']), float(r['b']), float(r['c'])
    if eq(a, b) and eq(a, c): return 'all three agree'
    if eq(a, b): return '(a) and (b) agree, (c) differs'
    if eq(a, c): return '(a) and (c) agree, (b) differs'
    if eq(b, c): return '(b) and (c) agree, (a) differs'
    return 'all three differ'

def ie_steps(s):
    st = [('seg', 'md', s['md'])]
    if s['md'] == 'mach': st.append(('v', 'm', s['m']))
    if s['md'] == 'sig': st.append(('v', 'b2', s['b2'] / 2))
    q = 1 if s['md'] == 'tab' else 2 if s['md'] == 'mach' else 4
    return st + [('v', 'u', s['u'] / q), ('v', 'v', s['v'] / q)]

def check_IE(S, ref, got):
    s = ref['args']; r = ie_ref(s)
    num = frac_apx if r['exact'] else (lambda S_, s_, v, w: rounds(S_, s_, float(v), w))
    num(S, dd(got, 0), r['a'], '(a)')
    num(S, dd(got, 1), r['marg'], 'marginal mean')
    S.ok(abs(float(r['a']) - float(r['marg'])) < 1e-7 * max(1, abs(float(r['a']))), '(a) equals the marginal mean')
    if not r['valid']:
        word(S, dd(got, 2), 'window has length 0', '(b)')
        word(S, dd(got, 3), 'window has probability 0', '(c)')
        word(S, dd(got, 6), 'window has probability 0', 'comparison')
        return
    num(S, dd(got, 2), r['b'], '(b)')
    num(S, dd(got, 3), r['c'], '(c)')
    num(S, dd(got, 4), r['contrib'], 'window contribution')
    if r['exact']: frac_apx(S, dd(got, 5), r['Pw'], 'P(window)')
    else: rounds(S, dd(got, 5), r['Pw'], 'P(window)')
    word(S, dd(got, 6), ie_compare(r), 'comparison')
    for k, e in ref.get('expect', {}).items():
        S.ok(abs(float(r[k]) - e) < 5e-4, f'stated {k} {e} against {float(r[k])}')

CHECK = dict(PE=check_PE, EB=check_EB, JB=check_JB, RV=check_RV, IE=check_IE)

# ---------------------------------------------------------------------------
# The states: each laboratory's default first (its first mount on the page),
# then the edge values of every control and the plan's stated numbers
# ---------------------------------------------------------------------------
STATES = []
def add(lab, steps, **ref):
    STATES.append((lab, steps, ref))

PE0 = dict(fam='bin', n=10, p=30, al=15, ua=-2, ub=6, lam=50, mu=10, sg=20, ev='in', a=4, b=10, c1=5, c2=7, x=4)
def pe(**kw):
    s = dict(PE0); s.update(kw); return s

# defaults, read before any control is moved
add('PE', [], args=PE0, expect=dict(PB=0.3504, px=0.5711))
add('EB', [], args=dict(mu=50, sg=10, ev='out', k=0, j=2), expect=dict(PB=0.3173, E=50, V=252.5, sd=15.89, raised=True))
add('JB', [], args=dict(md='tab', ev='yx', ct=4, cc=4), expect=dict(PB=0.2, EXY=4.1))
add('RV', [], args=dict(md='sq', m=6, b2=4, giv='xy', s=5, t=10, lo=5, hi=15), expect=dict(marg=0.9, dens=1.0))
add('IE', [], args=dict(md='mach', m=6, b2=4, u=0, v=24), expect=dict(a=9, b=12, c=8.7761, contrib=8.6154, Pw=1 - math.exp(-4)))

# PE: each family at a typical state, the ends of every parameter, the probability-0 events, the complement with an undrawn tail
for s, ex in [
        (pe(), None), (pe(ev='out', a=0, b=10), None), (pe(ev='out', a=4, b=10), None), (pe(n=1, p=1, a=0, b=1, c1=0, c2=1, x=1), None),
        (pe(n=20, p=99, a=19, b=20, c1=0, c2=20, x=20), None), (pe(n=20, p=1, ev='out', a=0, b=19, c1=20, c2=20, x=20), None),
        (pe(n=20, p=1, ev='out', a=0, b=20, c1=0, c2=20, x=0), None),
        (pe(fam='geo', p=30, a=5, b=30, c1=6, c2=10, x=5), None), (pe(fam='geo', p=1, ev='out', a=1, b=30, c1=1, c2=30, x=30), None),
        (pe(fam='geo', p=99, a=1, b=1, c1=1, c2=1, x=1), None), (pe(fam='geo', p=99, ev='out', a=1, b=2, c1=1, c2=30, x=3), None),
        (pe(fam='poi', al=15, a=2, b=30, c1=3, c2=5, x=2), None), (pe(fam='poi', al=1, ev='out', a=0, b=30, c1=0, c2=30, x=30), None),
        (pe(fam='poi', al=100, ev='out', a=3, b=17, c1=0, c2=30, x=20), None), (pe(fam='poi', al=100, a=0, b=0, c1=0, c2=0, x=0), None),
        (pe(fam='uni', ua=-2, ub=6, a=0, b=6, c1=1, c2=3, x=0), None), (pe(fam='uni', ua=-2, ub=6, a=2, b=2, c1=1, c2=3, x=2), None),
        (pe(fam='uni', ua=-2, ub=6, ev='out', a=-2, b=6, c1=-2, c2=6, x=-2), None), (pe(fam='uni', ua=-2, ub=6, ev='out', a=-2, b=2, c1=0, c2=6, x=2), None),
        (pe(fam='uni', ua=-10, ub=20, ev='out', a=0, b=4, c1=-10, c2=20, x=0), None), (pe(fam='uni', ua=19, ub=20, a=19, b=20, c1=19, c2=20, x=20), None),
        (pe(fam='exp', lam=50, a=4, b=24, c1=6, c2=10, x=4), None), (pe(fam='exp', lam=50, ev='out', a=0, b=24, c1=0, c2=24, x=24), None),
        (pe(fam='exp', lam=10, ev='out', a=10, b=60, c1=0, c2=120, x=5), None), (pe(fam='exp', lam=300, a=0, b=4, c1=0, c2=4, x=0), None),
        (pe(fam='exp', lam=37, a=8, b=8, c1=0, c2=32, x=8), None),
        (pe(fam='gau', mu=10, sg=20, a=-2, b=9, c1=0, c2=4, x=2), None), (pe(fam='gau', mu=10, sg=20, ev='out', a=-14, b=18, c1=-14, c2=18, x=0), None),
        (pe(fam='gau', mu=-100, sg=50, ev='out', a=-50, b=-10, c1=-60, c2=-20, x=-55), None), (pe(fam='gau', mu=100, sg=2, a=19, b=21, c1=19, c2=20, x=20), None),
        (pe(fam='gau', mu=37, sg=13, a=5, b=5, c1=3, c2=8, x=5), None)]:
    ref = dict(args=s)
    if ex: ref['expect'] = ex
    add('PE', pe_steps(s), **ref)

# EB: the plan's three states, every event at the ends of a and c and of mu and sigma
for s, ex in [(dict(mu=50, sg=10, ev='out', k=0, j=2), dict(V=252.5, raised=True)), (dict(mu=50, sg=10, ev='gt', k=0, j=2), dict(V=36.338, raised=False)),
              (dict(mu=50, sg=10, ev='inn', k=0, j=2), dict(V=29.11, raised=False)),
              (dict(mu=20, sg=2, ev='gt', k=-6, j=1), None), (dict(mu=20, sg=2, ev='gt', k=6, j=1), None), (dict(mu=80, sg=20, ev='lt', k=-6, j=1), None),
              (dict(mu=80, sg=20, ev='lt', k=6, j=1), None), (dict(mu=35, sg=7, ev='lt', k=1, j=1), None), (dict(mu=20, sg=2, ev='out', k=0, j=1), None),
              (dict(mu=80, sg=20, ev='out', k=0, j=6), None), (dict(mu=65, sg=13, ev='inn', k=0, j=1), None), (dict(mu=45, sg=3, ev='inn', k=0, j=6), None)]:
    ref = dict(args=s)
    if ex: ref['expect'] = ex
    add('EB', eb_steps(s), **ref)

# JB: every model and event, every level, the empty table event c = 6, the one-cell event c = 5
for md in ('tab', 'xy4', 'uni'):
    add('JB', jb_steps(dict(md=md, ev='yx', ct=4, cc=4)), args=dict(md=md, ev='yx', ct=4, cc=4))
    for c in (range(3, 7) if md == 'tab' else range(1, 8)):
        s = dict(md=md, ev='sum', ct=c if md == 'tab' else 4, cc=c if md != 'tab' else 4)
        ref = dict(args=s)
        if md == 'xy4' and c == 4: ref['expect'] = dict(PB=5 / 6, EXY=152 / 75, prod=1296 / 625)
        add('JB', jb_steps(s), **ref)

# RV: every model and direction, slices at the ends and outside the support, the signal junctions
def rv(**kw):
    s = dict(md='sq', m=6, b2=4, giv='xy', s=5, t=10, lo=5, hi=15); s.update(kw); return s
for s, ex in [(rv(), dict(marg=0.9, dens=1.0, prob=0.5)), (rv(s=0, t=0, lo=0, hi=20), None), (rv(s=20, t=20, lo=0, hi=20), None),
              (rv(giv='yx', s=13, t=7, lo=3, hi=11), None),
              (rv(md='mach', m=6, giv='yx', s=60, t=180, lo=60, hi=180), dict(prob=1 - math.exp(-1))),
              (rv(md='mach', m=6, giv='xy', s=240, t=120, lo=0, hi=120), dict(prob=1 / (1 + math.exp(-1)))),
              (rv(md='mach', m=2, giv='xy', s=0, t=0, lo=0, hi=0), None), (rv(md='mach', m=10, giv='xy', s=1, t=1, lo=0, hi=1), None),
              (rv(md='mach', m=10, giv='yx', s=0, t=0, lo=0, hi=800), None), (rv(md='mach', m=2, giv='yx', s=160, t=320, lo=200, hi=300), None),
              (rv(md='mach', m=10, giv='xy', s=800, t=800, lo=400, hi=800), None),
              (rv(md='sig', b2=4, giv='xy', s=0, t=0, lo=0, hi=0), None), (rv(md='sig', b2=4, giv='xy', s=120, t=80, lo=80, hi=80), None),
              (rv(md='sig', b2=4, giv='xy', s=40, t=20, lo=0, hi=20), None), (rv(md='sig', b2=4, giv='xy', s=80, t=60, lo=40, hi=70), None),
              (rv(md='sig', b2=2, giv='xy', s=20, t=10, lo=0, hi=20), None), (rv(md='sig', b2=2, giv='xy', s=80, t=70, lo=60, hi=80), None),
              (rv(md='sig', b2=6, giv='xy', s=60, t=30, lo=10, hi=50), None), (rv(md='sig', b2=6, giv='xy', s=80, t=50, lo=20, hi=80), None),
              (rv(md='sig', b2=6, giv='xy', s=1, t=0, lo=0, hi=1), None), (rv(md='sig', b2=6, giv='xy', s=139, t=80, lo=79, hi=80), None),
              (rv(md='sig', b2=4, giv='yx', s=0, t=10, lo=0, hi=40), None), (rv(md='sig', b2=4, giv='yx', s=80, t=100, lo=90, hi=110), None),
              (rv(md='sig', b2=4, giv='xy', s=60, t=40, lo=30, hi=50), dict(prob=0.5))]:
    ref = dict(args=s)
    if ex: ref['expect'] = ex
    add('RV', rv_steps(s), **ref)

# IE: the default, the window ends and a window of length 0 in each model; the signal window (0,6) with b = 2
for s, ex in [(dict(md='mach', m=6, b2=4, u=0, v=24), dict(a=9, b=12, c=8.7761)), (dict(md='mach', m=2, b2=4, u=0, v=16), None),
              (dict(md='mach', m=10, b2=4, u=20, v=80), None), (dict(md='mach', m=6, b2=4, u=10, v=10), None),
              (dict(md='mach', m=10, b2=4, u=79, v=80), None),
              (dict(md='sig', m=6, b2=4, u=0, v=24), dict(a=2, b=2, c=2)), (dict(md='sig', m=6, b2=4, u=0, v=8), None),
              (dict(md='sig', m=6, b2=4, u=8, v=16), None), (dict(md='sig', m=6, b2=2, u=3, v=17), None),
              (dict(md='sig', m=6, b2=6, u=0, v=28), None), (dict(md='sig', m=6, b2=6, u=5, v=5), None),
              (dict(md='tab', m=6, b2=4, u=1, v=3), dict(a=2, b=Fr(1105, 560))), (dict(md='tab', m=6, b2=4, u=2, v=2), None),
              (dict(md='tab', m=6, b2=4, u=1, v=2), None), (dict(md='tab', m=6, b2=4, u=3, v=3), None)]:
    ref = dict(args=s)
    if ex: ref['expect'] = {k: float(v) for k, v in ex.items()}
    add('IE', ie_steps(s), **ref)

# ---------------------------------------------------------------------------
# Bulk states through each laboratory's own routine, in its integer units
# ---------------------------------------------------------------------------
RNG = random.Random(707)
BULK_PE = []
while len(BULK_PE) < 200:
    fam = ['bin', 'geo', 'poi', 'uni', 'exp', 'gau'][len(BULK_PE) % 6]
    s = dict(fam=fam, n=RNG.randint(1, 20), p=RNG.randint(1, 99), al=RNG.randint(1, 100), ua=RNG.randint(-10, 18),
             lam=RNG.randint(10, 300), mu=RNG.randint(-100, 100), sg=RNG.randint(2, 50), ev=RNG.choice(['in', 'out']))
    s['ub'] = RNG.randint(s['ua'] + 1, 20)
    lo, hi = pe_range(s)
    a = RNG.randint(lo, hi); b = RNG.randint(a, hi)
    # a tenth of the states sit on a probability-0 event where the family has one
    if RNG.random() < 0.1:
        if fam in ('uni', 'exp', 'gau'): b = a; s['ev'] = 'in'
        if fam == 'uni' and RNG.random() < 0.5: a, b, s['ev'] = lo, hi, 'out'
        if fam == 'bin': a, b, s['ev'] = lo, hi, 'out'
    c1 = RNG.randint(lo, hi); c2 = RNG.randint(c1, hi)
    s.update(a=a, b=b, c1=c1, c2=c2, x=RNG.randint(lo, hi))
    BULK_PE.append(s)
BULK_EB = []
for i in range(200):
    BULK_EB.append(dict(mu=5 * RNG.randint(4, 16), sg=RNG.randint(2, 20), ev=['gt', 'lt', 'out', 'inn'][i % 4], k=RNG.randint(-6, 6), j=RNG.randint(1, 6)))
BULK_JB = [dict(md=md, ev=ev, ct=c, cc=c2) for md in ('tab', 'xy4', 'uni') for ev in ('yx', 'sum')
           for c, c2 in (zip(range(3, 7), [4] * 4) if md == 'tab' else zip([4] * 7, range(1, 8)))]
BULK_RV = []
for i in range(200):
    md = ['sq', 'mach', 'sig'][i % 3]; giv = ['xy', 'yx'][(i // 3) % 2]
    s = dict(md=md, giv=giv, m=RNG.randint(2, 10), b2=RNG.randint(2, 6))
    s0, s1 = (0, 20) if md == 'sq' else (0, 80 * s['m']) if md == 'mach' else (0, 80 + 10 * s['b2']) if giv == 'xy' else (0, 80)
    # one state in ten is outside the support, one in ten at its ends or at a junction
    r = RNG.random()
    if r < 0.1: sv = RNG.choice([s0 - RNG.randint(1, 10), s1 + RNG.randint(1, 10)])
    elif r < 0.2: sv = RNG.choice([s0, s1] + ([10 * s['b2'], 80] if md == 'sig' and giv == 'xy' else []))
    else: sv = RNG.randint(s0, s1)
    if md == 'sq': t0, t1 = 0, 20
    elif md == 'mach': t0, t1 = (0, max(0, sv)) if giv == 'xy' else (sv, sv + 80 * s['m'])
    else: t0, t1 = (max(0, sv - 10 * s['b2']), min(80, sv)) if giv == 'xy' else (sv, sv + 10 * s['b2'])
    if t1 < t0: t0, t1 = t1, t0
    lo = RNG.randint(t0, t1); hi = RNG.randint(lo, t1)
    s.update(s=sv, t=RNG.randint(t0, t1), lo=lo, hi=hi)
    BULK_RV.append(s)
BULK_IE = []
for i in range(120):
    md = ['tab', 'mach', 'sig'][i % 3]
    s = dict(md=md, m=RNG.randint(2, 10), b2=RNG.randint(2, 6))
    w1 = 3 if md == 'tab' else 8 * s['m'] if md == 'mach' else 16 + 2 * s['b2']
    w0 = 1 if md == 'tab' else 0
    u = RNG.randint(w0, w1); v = u if RNG.random() < 0.08 else RNG.randint(u, w1)
    s.update(u=u, v=v)
    BULK_IE.append(s)

def bulk_checks(res):
    # PE: every value against enumeration or quad
    S = State(f'PE routine, {len(BULK_PE)} states ({sum(pe_zero(s) for s in BULK_PE)} with P(B) = 0)')
    for s, got in zip(BULK_PE, res['PE']):
        r = pe_ref(s)
        if not S.ok(got['valid'] == r['valid'] == (not pe_zero(s)), f'validity at {s}') or not r['valid']:
            continue
        for k in ('PB', 'total', 'px', 'F', 'PC'):
            close(S, got[k], r[k], f'{k} at {s}', rel=1e-8, ab=1e-300)
        if 'beyond' in r:
            close(S, got['beyond'], r['beyond'], f'beyond at {s}', rel=1e-6, ab=1e-12)
    S.done()
    # EB: against quad
    S = State(f'EB routine, {len(BULK_EB)} states')
    for s, got in zip(BULK_EB, res['EB']):
        r = eb_ref(s)
        for k in ('PB', 'E', 'V', 'sd'):
            close(S, got[k], r[k], f'{k} at {s}', rel=1e-7, ab=1e-9)
        S.ok(got['raised'] == r['raised'], f'flag at {s}')
    S.done()
    # JB: exact table, dblquad for the densities
    S = State(f'JB routine, {len(BULK_JB)} states (every model, event and level)')
    for s, got in zip(BULK_JB, res['JB']):
        r = jb_ref(s)
        if not S.ok(got['valid'] == r['valid'], f'validity at {s}') or not r['valid']:
            continue
        for k in ('PB', 'EX', 'EY', 'EXY', 'prod'):
            close(S, got[k], float(r[k]), f'{k} at {s}', rel=1e-10)
        S.ok(got['dep'] == r['dep'], f'dependence flag at {s}')
    S.done()
    # RV: against quad of the slice
    S = State(f'RV routine, {len(BULK_RV)} states ({sum(not rv_ref(s)["exists"] for s in BULK_RV)} where the conditional density does not exist)')
    for s, got in zip(BULK_RV, res['RV']):
        r = rv_ref(s)
        if not S.ok(got['exists'] == r['exists'], f'existence at {s}') or not r['exists']:
            continue
        for k in ('marg', 'area', 'div', 'dens', 'prob'):
            close(S, got[k], r[k], f'{k} at {s}', rel=1e-8, ab=1e-12)
    S.done()
    # IE: against the marginal mean and the reference integrals
    S = State(f'IE routine, {len(BULK_IE)} states ({sum(s["u"] == s["v"] and s["md"] != "tab" for s in BULK_IE)} windows of length 0)')
    for s, got in zip(BULK_IE, res['IE']):
        r = ie_ref(s)
        close(S, got['a'], float(r['marg']), f'(a) against the marginal mean at {s}', rel=1e-8)
        close(S, got['marg'], float(r['marg']), f'marginal mean at {s}', rel=1e-8)
        if not S.ok(got['valid'] == r['valid'], f'validity at {s}') or not r['valid']:
            continue
        for k in ('b', 'c', 'contrib', 'Pw'):
            close(S, got[k], float(r[k]), f'{k} at {s}', rel=1e-8, ab=1e-12)
    S.done()

def main():
    force = 'dist' if '--dist' in sys.argv else 'src' if '--src' in sys.argv else None
    tmp = tempfile.mkdtemp()
    try:
        mode = force
        if mode is None:
            fresh = os.path.exists(DIST) and os.path.getmtime(DIST) >= os.path.getmtime(SRC)
            has = fresh and all(f"'{sid}'" in open(DIST, encoding='utf8').read() for sid in SCENE_OF.values())
            mode = 'dist' if has else 'src'
        if mode == 'dist':
            if not os.path.exists(DIST) or os.path.getmtime(DIST) < os.path.getmtime(SRC):
                raise SystemExit('FAIL  dist/ is missing or older than build/src/75_labs_m7.js; run node build.js')
            page = DIST
            print('Page: the built artifact (dist/)')
        else:
            page = os.path.join(tmp, 'labs_m7.html'); harness(page)
            print('Page: assembled from build/src (dist/ is stale or has no M7 laboratory scenes, or --src was given)')
        drv, rq = os.path.join(tmp, 'drive.js'), os.path.join(tmp, 'states.json')
        with open(drv, 'w') as fh:
            fh.write(DRIVER)
        with open(rq, 'w') as fh:
            json.dump(dict(page=page, mode=mode, scenes=SCENE_OF, states=[dict(lab=l, steps=s) for l, s, _ in STATES],
                           bulk=dict(PE=BULK_PE, EB=BULK_EB, JB=BULK_JB, RV=BULK_RV, IE=BULK_IE)), fh)
        r = subprocess.run(['node', 'pw.js', drv, rq], cwd=BUILD, capture_output=True, text=True, timeout=1800)
    finally:
        shutil.rmtree(tmp, ignore_errors=True)
    try:
        res = json.loads(r.stdout.strip().splitlines()[-1])
    except Exception:
        raise SystemExit(f'FAIL  the page driver gave no result (exit {r.returncode})\n{r.stdout}\n{r.stderr}')
    if r.returncode != 0 or 'fatal' in res:
        raise SystemExit(f'FAIL  the page driver failed (exit {r.returncode}): {res.get("fatal", r.stderr)}')
    for (lab, steps, ref), got in zip(STATES, res['out']):
        S = State(f'{lab} {ref["args"]}' + (' [default]' if not steps else ''))
        if 'error' in got:
            S.ok(False, got['error'])
        else:
            for e in got.get('pageErrors', []):
                S.ok(False, e)
            S.ok(got['svgs'] > 0, 'no figure drawn')
            try:
                CHECK[lab](S, ref, got)
            except Exception as x:     # an unreadable readout is a failure, not a crash
                S.ok(False, f'unreadable output ({type(x).__name__}: {x})')
        S.done()
    bulk_checks(res['bulk'])
    S = State('page'); [S.ok(False, e) for e in res['errs']]; S.done()
    for ln in LINES:
        print(ln)
    print(f'{NPASS[0]} passed, {NFAIL[0]} failed')
    if NFAIL[0]:
        raise SystemExit(1)

if __name__ == '__main__':
    main()
