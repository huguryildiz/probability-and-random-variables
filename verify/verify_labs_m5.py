"""Check the Module 5 laboratories (JC, JP, ML, JD, MD, ID, TW, CR) against
independent references.

The laboratories are driven in the built page (dist/) through Playwright, as a
reader drives them: each slider is set and fires its input event, each
segmented button is clicked. The readouts are read back as the TeX that KaTeX
typeset and every number is compared with a reference computed here by another
route:

  JC  corner values from the definitions (mpmath); the rectangle probability of
      the two joint CDFs as the double integral of their density (scipy dblquad).
      The function G has no density, so its four-corner value is checked from
      the definition alone.
  JP  enumeration of the tree of two picks and of the c(x+y) table, in fractions.
  ML  row and column sums in fractions.
  JD  scipy dblquad with function limits; 200 states are read from the
      laboratory's own routine (LABS.JD.prob and .share) and must agree within
      1e-8, and the page's readouts must round the same references.
  MD  scipy quad of the joint density along each slice, with an indicator for
      the support.
  ID  the marginals by scipy quad of the joint density, the verdict by sampling
      the gap f - f_X f_Y on a grid.
  TW  E[g], E[X+Y] and Var[X+Y] = E[(X+Y)^2] - E[X+Y]^2 by fractions.
  CR  the exact covariance and coefficient from the model; the sample values
      recomputed with numpy from the pairs the laboratory drew (LABS.CR.pts()),
      divisor N.

A printed decimal must round to the reference at its printed precision; a
decimal of fewer than four figures claims to be exact. Fractions must be
reduced and exact.

Run from verify/ after `node build.js`:  ../.venv/bin/python verify_labs_m5.py
Prints a PASS or FAIL line for each state, then "N passed, M failed".
"""
import json, math, os, re, shutil, subprocess, tempfile
from decimal import Decimal
from fractions import Fraction as Fr

import mpmath as mp
import numpy as np
from scipy.integrate import dblquad, quad

mp.mp.dps = 30

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BUILD = os.path.join(ROOT, 'build')
DIST = os.path.join(ROOT, 'dist', 'Probability_and_Random_Variables.html')
SRC = os.path.join(BUILD, 'src', '75_labs_m5.js')

# ---------------------------------------------------------------------------
# The page driver: applies each state's controls and reads the readouts back
# as TeX; for CR also the drawn pairs; then calls LABS.JD at the JD states.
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
  for (const s of req.states) {
    if (!(s.lab in where)) { out.push({ error: 'laboratory not found in any scene' }); continue; }
    // every state starts from a freshly mounted laboratory
    await p.evaluate(i => APP.goId(i, 0), where[s.lab]); await p.waitForTimeout(120);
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
          if (Math.abs(+el.value - val) > 1e-9) return { error: `slider ${key} holds ${el.value}, not ${val}` };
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
        pts: lab === 'CR' ? LABS.CR.pts() : null,
      };
    }, [s.lab, s.steps]);
    if (errs.length > nErr) res.pageErrors = errs.slice(nErr);
    out.push(res);
  }
  const jd = await p.evaluate(list => list.map(([n, e, v]) => [LABS.JD.prob(n, e, v), LABS.JD.share(n, e, v)]), req.jd);
  console.log(JSON.stringify({ out, errs, jd }));
  await b.close();
})().catch(e => { console.log(JSON.stringify({ fatal: String(e && e.stack || e) })); process.exit(1); });
"""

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

def dd(got, i):
    """The TeX of readout i, without its dollars."""
    s = got['ro'][i][1] or ''
    m = re.fullmatch(r'\$(.*)\$', s.strip())
    return m.group(1) if m else s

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

# ---------------------------------------------------------------------------
# References
# ---------------------------------------------------------------------------
# JC: the definitions, and the densities for the rectangle
def jc_F(fn, a, b, x, y):
    x, y = mp.mpf(x), mp.mpf(y)
    if fn == 'exp':
        return 0 if x <= 0 or y <= 0 else (1 - mp.e ** (-x / a)) * (1 - mp.e ** (-y / b))
    if fn == 'uni':
        return min(max(x / 4, 0), 1) * min(max(y / 2, 0), 1)
    return 0 if x < 0 or y < 0 else 1 - mp.e ** (-(x / 2 + y / 3))

def jc_rect(fn, a, b, x1, x2, y1, y2):
    if fn == 'exp':
        lo_x, hi_x, lo_y, hi_y, f = max(x1, 0), max(x2, 0), max(y1, 0), max(y2, 0), lambda y, x: math.exp(-x / a - y / b) / (a * b)
    else:
        lo_x, hi_x, lo_y, hi_y, f = min(max(x1, 0), 4), min(max(x2, 0), 4), min(max(y1, 0), 2), min(max(y2, 0), 2), lambda y, x: 1 / 8
    if hi_x <= lo_x or hi_y <= lo_y:
        return 0.0
    return dblquad(f, lo_x, hi_x, lo_y, hi_y, epsabs=1e-13, epsrel=1e-12)[0]

def jc_steps(fn, a, b, x1, x2, y1, y2):
    st = [('seg', 'fn', fn)]
    if fn == 'exp':
        st += [('v', 'a', a), ('v', 'b', b)]
    # lower the first corners, raise the second, then place the first
    return st + [('v', 'x1', -1), ('v', 'y1', -1), ('v', 'x2', x2), ('v', 'y2', y2), ('v', 'x1', x1), ('v', 'y1', y1)]

def check_JC(S, ref, got):
    fn, a, b, x1, x2, y1, y2 = ref['args']
    corners = [(x2, y2), (x2, y1), (x1, y2), (x1, y1)]
    vals = [float(jc_F(fn, a, b, x, y)) for x, y in corners]
    for i, v in enumerate(vals):
        rounds(S, dd(got, i), v, f'corner {corners[i]}')
    comb = vals[0] - vals[1] - vals[2] + vals[3] if fn == 'bad' else jc_rect(fn, a, b, x1, x2, y1, y2)
    if fn == 'bad':   # the definition at 30 digits, so the cancellation does not matter
        comb = float(jc_F(fn, a, b, x2, y2) - jc_F(fn, a, b, x2, y1) - jc_F(fn, a, b, x1, y2) + jc_F(fn, a, b, x1, y1))
        if abs(comb) < 1e-12: comb = 0.0
    rounds(S, dd(got, 4), comb, 'combination')
    if 'expect' in ref:
        rounds(S, dd(got, 4), ref['expect'], 'stated value')
    S.ok(('Four-corner' in got['ro'][4][0]) == (fn == 'bad'), 'the combination is called a probability only for a CDF')

# JP: enumeration
def jp_points(md, p20, m):
    pts = {}
    if md == 'picks':
        p = Fr(p20, 20)
        for o in ['ss', 'sf', 'fs', 'ff']:
            pr = (p if o[0] == 's' else 1 - p) * (p if o[1] == 's' else 1 - p)
            X = o.count('s')
            Y = len(o) if 'f' not in o else o.index('f')
            pts[(X, Y)] = pts.get((X, Y), 0) + pr
    else:
        tot = sum(x + y for x in range(m + 1) for y in (1, 2))
        for x in range(m + 1):
            for y in (1, 2):
                pts[(x, y)] = Fr(x + y, tot)
    return {k: v for k, v in pts.items() if v > 0}

def check_JP(S, ref, got):
    md, p20, m, ev, k = ref['args']
    pts = jp_points(md, p20, m)
    A = {q: v for q, v in pts.items() if (q[0] == q[1] if ev == 'eq' else q[0] > q[1] if ev == 'gt' else q[0] + q[1] <= k if ev == 'sum' else q[0] <= k)}
    rounds(S, dd(got, 0), len(A), 'points in A')
    rounds(S, dd(got, 1), len(pts), 'points in S')
    frac_apx(S, dd(got, 2), sum(A.values(), Fr(0)), 'P(A)')
    if 'expect' in ref:
        S.ok(sum(A.values(), Fr(0)) == ref['expect'], 'stated value')

# ML: sums
def check_ML(S, ref, got):
    md, w, t = ref['args']
    if md == 'tab':
        W = sum(sum(r) for r in w)
        if W == 0:
            rounds(S, dd(got, 0), 0, 'total'); word(S, dd(got, 1), 'not defined', 'margins')
            return
        cells = [[Fr(v, W) for v in r] for r in w]
        refs = [sum(cells[0]), sum(cells[1])] + [cells[0][j] + cells[1][j] for j in range(3)]
        for i, r in enumerate(refs):
            frac_apx(S, dd(got, i), r, f'margin {i}')
        S.ok(refs[0] + refs[1] == 1 and sum(refs[2:]) == 1, 'margins sum to 1')
    else:
        T = Fr(t, 100)
        tab = [[Fr(1, 4) + T, Fr(1, 4) - T], [Fr(1, 4) - T, Fr(1, 4) + T]]
        for i, r in enumerate([tab[0][0], tab[0][1], tab[0][0] + tab[0][1], tab[0][0] + tab[1][0]]):
            rounds(S, dd(got, i), float(r), f'value {i}')

# JD: dblquad with function limits, split at candidate breaks
JDD = {'plate': ((0, 4), lambda x: 0, lambda x: 2, lambda y, x: 1 / 8, 8),
       'slot': ((0, 2), lambda x: 0, lambda x: x, lambda y, x: 1 / 2, 2),
       'ramp': ((0, 2), lambda x: 0, lambda x: 1, lambda y, x: (x + 2 * y) / 4, 2),
       'xy': ((0, 2), lambda x: 0, lambda x: 2, lambda y, x: x * y / 4, 4)}

def jd_ylims(e, p, x, lo, hi):
    if e == 'gt': a, b = x, hi
    elif e == 'sum': a, b = lo, p - x
    elif e == 'max': a, b = (lo, p) if x <= p else (0, 0)
    elif e == 'min': a, b = (lo, hi) if x <= p else (lo, p)
    else: a, b = (lo, math.sqrt(max(0, p * p - x * x))) if x <= p else (0, 0)
    a, b = max(a, lo), min(b, hi)
    return (a, b) if b > a else (0.0, 0.0)

def jd_ref(n, e, p, area=False):
    (x0, x1), lo, hi, f, ar = JDD[n]
    g = (lambda y, x: 1 / ar) if area else f
    c = [x0, x1, 0, 1, 2, 4, p, p - 1, p - 2, p - 4, p / 2, p / math.sqrt(2)] + [math.sqrt(p * p - h * h) for h in (0, 1, 2) if p >= h]
    c = sorted(set(v for v in c if x0 <= v <= x1))
    tot = 0.0
    for a, b in zip(c, c[1:]):
        if b - a < 1e-12: continue
        tot += dblquad(g, a, b, lambda x: jd_ylims(e, p, x, lo(x), hi(x))[0], lambda x: jd_ylims(e, p, x, lo(x), hi(x))[1],
                       epsabs=1e-12, epsrel=1e-12)[0]
    return tot

JD_PAR = {'sum': 's', 'max': 'w', 'min': 'w', 'circ': 'q'}

def check_JD(S, ref, got):
    n, e, p = ref['args']
    r, a = jd_ref(n, e, p), jd_ref(n, e, p, True)
    rounds(S, dd(got, 0), r, 'P(A)')
    rounds(S, dd(got, 1), a, 'area share')
    if 'expect' in ref:
        S.ok(abs(r - ref['expect']) < 1e-9, f'stated value {ref["expect"]} against {r}')

# MD: quad along each slice of the indicator density
MDD = {'slot': (lambda x, y: 0.5 if 0 <= y <= x <= 2 else 0.0),
       'ramp': (lambda x, y: (x + 2 * y) / 4 if 0 <= x <= 2 and 0 <= y <= 1 else 0.0),
       'curve': (lambda x, y: 6.0 if 0 <= x <= 1 and x * x <= y <= x else 0.0),
       'abs': (lambda x, y: 0.25 if 0 <= y <= abs(x) <= 2 else 0.0)}
MD_S = {'slot': ((0, 2), (0, 2)), 'ramp': ((0, 2), (0, 1)), 'curve': ((0, 1), (0, 1)), 'abs': ((-2, 2), (0, 2))}

def slice_int(fun, pts):
    """The integral of fun over [-3, 3], split at the given points."""
    c = sorted(set([-3.0, 3.0] + [v for v in pts if -3 < v < 3]))
    return sum(quad(fun, a, b, epsabs=1e-12, epsrel=1e-12, limit=200)[0] for a, b in zip(c, c[1:]))

def check_MD(S, ref, got):
    n, x0, y0 = ref['args']
    f = MDD[n]
    cand = lambda u: [0, 1, 2, -2, u, -u, u * u, math.sqrt(abs(u)), -abs(u), abs(u)]
    fx = slice_int(lambda y: f(x0, y), cand(x0))
    fy = slice_int(lambda x: f(x, y0), cand(y0))
    (a, b), (c, d) = MD_S[n]
    word(S, dd(got, 0), 'yes' if f(x0, y0) > 0 else 'no', 'in S_XY')
    word(S, dd(got, 1), 'yes' if a <= x0 <= b else 'no', 'in S_X')
    word(S, dd(got, 2), 'yes' if c <= y0 <= d else 'no', 'in S_Y')
    rounds(S, dd(got, 3), fx, 'f_X(x0)')
    rounds(S, dd(got, 4), fy, 'f_Y(y0)')
    if 'expect' in ref:
        S.ok(f(x0, y0) == 0 and abs(fx - ref['expect'][0]) < 1e-9 and abs(fy - ref['expect'][1]) < 1e-9, 'stated example')

# ID: marginals by quad; verdict from a grid
IDD = {'fam': lambda a: (lambda x, y: 1 + a * (2 * x - 1) * (2 * y - 1) if 0 <= x <= 1 and 0 <= y <= 1 else 0.0),
       'sq': lambda a: (lambda x, y: 9 * x * x * y * y if 0 <= x <= 1 and 0 <= y <= 1 else 0.0),
       'tri': lambda a: (lambda x, y: 18 * x * x * y * y if 0 <= y <= x <= 1 else 0.0)}

def check_ID(S, ref, got):
    n, a, x0, y0 = ref['args']
    f = IDD[n](a)
    fX = lambda x: slice_int(lambda y: f(x, y), [0, 1, x])
    fY = lambda y: slice_int(lambda x: f(x, y), [0, 1, y])
    v, pr = f(x0, y0), fX(x0) * fY(y0)
    rounds(S, dd(got, 0), v, 'f')
    rounds(S, dd(got, 1), pr, 'f_X f_Y')
    rounds(S, dd(got, 2), v - pr, 'difference')
    grid = [i / 8 for i in range(1, 8)]
    gap = max(abs(f(x, y) - fX(x) * fY(y)) for x in grid for y in grid)
    word(S, dd(got, 3), 'independent' if gap < 1e-8 else 'dependent', 'verdict')

# TW: fractions
TWG = {'sum': lambda x, y: x + y, 'prod': lambda x, y: x * y, 'sq': lambda x, y: (x - y) ** 2, 'max': max}

def check_TW(S, ref, got):
    g, d, t = ref['args']
    T = Fr(t, 100)
    pm = {(0, 0): Fr(1, 4) + T, (0, d): Fr(1, 4) - T, (d, 0): Fr(1, 4) - T, (d, d): Fr(1, 4) + T}
    E = lambda h: sum(h(x, y) * q for (x, y), q in pm.items())
    mx, my = E(lambda x, y: x), E(lambda x, y: y)
    es = E(lambda x, y: x + y)
    rounds(S, dd(got, 0), float(E(TWG[g])), 'E[g]')
    rounds(S, dd(got, 1), float(TWG[g](mx, my)), 'g(E,E)')
    rounds(S, dd(got, 2), float(es), 'E[X+Y]')
    rounds(S, dd(got, 3), float(E(lambda x, y: (x - mx) * (y - my))), 'cross term')
    rounds(S, dd(got, 4), float(E(lambda x, y: (x + y) ** 2) - es * es), 'Var[X+Y]')

# CR: the model's exact values and numpy on the drawn pairs
def check_CR(S, ref, got):
    md, n, rho, a, c, sx, sz = ref['args']
    pts = np.array(got['pts'])
    S.ok(len(pts) == n, f'{len(pts)} pairs drawn for N={n}')
    if md == 'lin':
        cov, r = a * c * rho, (None if a * c == 0 else math.copysign(1, a * c) * rho)
    elif md == 'sn':
        cov, r = sx * sx, sx / math.sqrt(sx * sx + sz * sz)
    else:
        cov, r = quad(lambda x: x ** 3 / 2, -1, 1)[0], 0.0   # E[X^3] for X uniform on [-1, 1]
        S.ok(np.allclose(pts[:, 1], pts[:, 0] ** 2), 'Y = X^2 for every pair')
    rounds(S, dd(got, 0), cov, 'exact Cov')
    if r is None: word(S, dd(got, 1), 'undefined', 'exact rho')
    else: rounds(S, dd(got, 1), r, 'exact rho')
    u, v = pts[:, 0], pts[:, 1]
    sc = float(np.mean((u - u.mean()) * (v - v.mean())))
    rounds(S, dd(got, 2), sc, 'sample Cov')
    if u.std() == 0 or v.std() == 0: word(S, dd(got, 3), 'undefined', 'sample rho')
    else: rounds(S, dd(got, 3), float(np.corrcoef(u, v)[0, 1]), 'sample rho')

CHECK = dict(JC=check_JC, JP=check_JP, ML=check_ML, JD=check_JD, MD=check_MD, ID=check_ID, TW=check_TW, CR=check_CR)

# ---------------------------------------------------------------------------
# The states: edge values of every control and the plan's stated numbers
# ---------------------------------------------------------------------------
STATES = []
def add(lab, steps, **ref):
    STATES.append((lab, steps, ref))

# JC
for args in [('exp', 2, 3, 2, 4, 3, 6), ('exp', 1, 5, -1, 8, -1, 8), ('exp', 5, 1, 0.5, 0.5, 1, 7), ('exp', 2.5, 4.5, -1, 1.3, 2.2, 2.2),
             ('uni', 2, 3, 1, 3, 0.5, 1.5), ('uni', 2, 3, -1, 8, -1, 8), ('uni', 2, 3, 3.5, 6, 1.9, 4), ('uni', 2, 3, -1, -0.5, 0, 2),
             ('bad', 2, 3, 0, 8, 0, 8), ('bad', 2, 3, 0.1, 0.2, 7.9, 8)]:
    add('JC', jc_steps(*args), args=args)
add('JC', jc_steps('bad', 2, 3, -1, 1, -1, 1), args=('bad', 2, 3, -1, 1, -1, 1), expect=1 - math.exp(-5 / 6))
add('JC', [('seg', 'cx', 'set')], args=('bad', 2, 3, 2, 4, 3, 6), expect=-math.exp(-2) * (1 - math.exp(-1)) ** 2)
add('JC', jc_steps('exp', 2, 3, 0, 4, 0, 3), args=('exp', 2, 3, 0, 4, 0, 3), expect=(1 - math.exp(-2)) * (1 - math.exp(-1)))

# JP
for md in ['picks', 'const']:
    for ev in ['eq', 'gt', 'sum', 'le']:
        for p20, m, k in ([(16, 2, 2), (0, 2, 0), (20, 2, 8), (7, 2, 1)] if md == 'picks' else [(16, 1, 0), (16, 2, 3), (16, 4, 8), (16, 3, 5)]):
            st = [('seg', 'md', md), ('seg', 'ev', ev)] + ([('v', 'p', p20 / 20)] if md == 'picks' else [('v', 'm', m)]) + ([('v', 'k', k)] if ev in ('sum', 'le') else [])
            add('JP', st, args=(md, p20, m, ev, k))
add('JP', [('seg', 'md', 'picks'), ('seg', 'ev', 'eq'), ('v', 'p', 0.8)], args=('picks', 16, 2, 'eq', 0), expect=Fr(84, 100))
add('JP', [('seg', 'md', 'picks'), ('seg', 'ev', 'gt'), ('v', 'p', 0.8)], args=('picks', 16, 2, 'gt', 0), expect=Fr(16, 100))
add('JP', [('seg', 'md', 'const'), ('seg', 'ev', 'gt'), ('v', 'm', 2)], args=('const', 16, 2, 'gt', 0), expect=Fr(1, 5))
add('JP', [('seg', 'md', 'const'), ('seg', 'ev', 'eq'), ('v', 'm', 2)], args=('const', 16, 2, 'eq', 0), expect=Fr(2, 5))

# ML
WK = ['w00', 'w01', 'w02', 'w10', 'w11', 'w12']
for w in [[[2, 1, 3], [1, 2, 1]], [[0, 0, 0], [0, 0, 0]], [[10, 10, 10], [10, 10, 10]], [[0, 0, 7], [0, 0, 0]], [[1, 0, 0], [0, 0, 9]]]:
    add('ML', [('seg', 'md', 'tab')] + [('v', k, w[int(k[1])][int(k[2])]) for k in WK], args=('tab', w, 0))
for t in [-25, -10, 0, 13, 25]:
    add('ML', [('seg', 'md', 'fam'), ('v', 't', t / 100)], args=('fam', None, t))

# JD: page states over every density and event, with the stated anchors
for n in ['plate', 'slot', 'ramp', 'xy']:
    for e, p in [('gt', 0), ('sum', 0), ('sum', 2), ('sum', 8), ('max', 1), ('min', 0.5), ('circ', 2), ('circ', 4)]:
        add('JD', [('seg', 'd', n), ('seg', 'ev', e)] + ([('v', 'p', p)] if e != 'gt' else []), args=(n, e, p))
for n, e, p, ex in [('plate', 'gt', 0, 1 / 4), ('ramp', 'gt', 0, 5 / 24), ('ramp', 'max', 1, 3 / 8), ('xy', 'circ', 2, 1 / 2), ('xy', 'gt', 0, 1 / 2),
                    ('slot', 'sum', 2, 1 / 2), ('slot', 'max', 2, 1.0)]:
    add('JD', [('seg', 'd', n), ('seg', 'ev', e)] + ([('v', 'p', p)] if e != 'gt' else []), args=(n, e, p), expect=ex)
# 200 states read from the laboratory's own routine: fixed, spread over all 20 combinations
JD_FN = []
for n in ['plate', 'slot', 'ramp', 'xy']:
    JD_FN.append((n, 'gt', 0.0))
    for e, top, k in [('sum', 8, 13), ('max', 4, 12), ('min', 4, 12), ('circ', 4, 12)]:
        JD_FN += [(n, e, round(top * i / (k - 1) * 20) / 20) for i in range(k)]
JD_FN = JD_FN[:200]

# MD
for n, pts in {'slot': [(1.2, 0.5), (0.5, 1.5), (0, 0), (2, 2), (-0.5, -0.5), (2.5, 2.5), (1.37, 0.91)],
               'ramp': [(1, 0.5), (-0.5, -0.5), (2.5, 1.5), (0, 1), (1.73, 0.29)],
               'curve': [(0.5, 0.3), (-0.25, -0.25), (1.25, 1.25), (0.33, 0.77), (0.9, 0.2)],
               'abs': [(-1.2, 0.5), (1.5, 1.8), (-2.5, -0.5), (2.5, 2.5), (0.3, 1.0), (0, 0)]}.items():
    for x0, y0 in pts:
        ref = dict(args=(n, x0, y0))
        if n == 'slot' and (x0, y0) == (0.5, 1.5): ref['expect'] = (0.25, 0.25)
        add('MD', [('seg', 'd', n), ('v', 'x', x0), ('v', 'y', y0)], **ref)

# ID
for n, a, x0, y0 in [('fam', 0.5, 0.75, 0.25), ('fam', 0, 0.3, 0.8), ('fam', -1, 0, 0), ('fam', 1, 1, 1), ('fam', 0.5, 0.5, 0.9),
                     ('sq', 0, 0.4, 0.6), ('sq', 0, 0, 1), ('tri', 0, 0.5, 0.75), ('tri', 0, 0.8, 0.3), ('tri', 0, 0, 0), ('tri', 0, 1, 1)]:
    add('ID', [('seg', 'd', n)] + ([('v', 'a', a)] if n == 'fam' else []) + [('v', 'x', x0), ('v', 'y', y0)], args=(n, a, x0, y0))

# TW
for g in ['sum', 'prod', 'sq', 'max']:
    for d, t in [(2, 10), (1, -25), (5, 25), (3, 0), (4, -7)]:
        add('TW', [('seg', 'g', g), ('v', 'd', d), ('v', 't', t / 100)], args=(g, d, t))

# CR
for md, n, rho, a, c, sx, sz in [('lin', 1000, 0.8, 1, 1, 3, 4), ('lin', 50, -1, 3, -3, 3, 4), ('lin', 2000, 1, -2.5, 1.5, 3, 4),
                                  ('lin', 500, 0, 2, 2, 3, 4), ('lin', 1000, 0.6, 0, 2, 3, 4), ('lin', 1000, 0.6, 2, 0, 3, 4),
                                  ('sn', 1000, 0, 1, 1, 3, 4), ('sn', 2000, 0, 1, 1, 0.2, 5), ('sn', 50, 0, 1, 1, 5, 0.2),
                                  ('sq', 1000, 0, 1, 1, 3, 4), ('sq', 50, 0, 1, 1, 3, 4)]:
    st = [('seg', 'md', md), ('v', 'n', n)]
    st += [('v', 'rho', rho), ('v', 'a', a), ('v', 'c', c)] if md == 'lin' else [('v', 'sx', sx), ('v', 'sz', sz)] if md == 'sn' else []
    add('CR', st, args=(md, n, rho, a, c, sx, sz))

def main():
    if not os.path.exists(DIST):
        raise SystemExit(f'FAIL  {DIST} is missing; run node build.js')
    if os.path.getmtime(DIST) < os.path.getmtime(SRC):
        raise SystemExit('FAIL  dist/ is older than build/src/75_labs_m5.js; run node build.js')
    tmp = tempfile.mkdtemp()
    try:
        drv, rq = os.path.join(tmp, 'drive.js'), os.path.join(tmp, 'states.json')
        with open(drv, 'w') as fh:
            fh.write(DRIVER)
        with open(rq, 'w') as fh:
            json.dump(dict(dist=DIST, states=[dict(lab=l, steps=s) for l, s, _ in STATES], jd=JD_FN), fh)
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
        S = State(f'{lab} {ref["args"]}')
        if 'error' in got:
            S.ok(False, got['error'])
        else:
            for e in got.get('pageErrors', []):
                S.ok(False, e)
            try:
                CHECK[lab](S, ref, got)
            except Exception as x:     # an unreadable readout is a failure, not a crash
                S.ok(False, f'unreadable output ({type(x).__name__}: {x})')
        S.done()
    # JD: the laboratory's own routine against dblquad, 1e-8 absolute, exact 0 and 1 only where they hold
    worst = 0.0
    for (n, e, p), (v, a) in zip(JD_FN, res['jd']):
        S = State(f'JD routine {n} {e} {p}')
        for got_, area in [(v, False), (a, True)]:
            t = jd_ref(n, e, p, area)
            if not S.ok(got_ is not None, 'not computed'):
                continue
            worst = max(worst, abs(got_ - t))
            S.ok(abs(got_ - t) <= 1e-8, f'{"share" if area else "P"} {got_!r} against dblquad {t!r}')
            if got_ in (0, 1):
                S.ok(abs(got_ - t) < 1e-10, f'exact {got_} where dblquad gives {t!r}')
        S.done()
    S = State('JD routine count'); S.ok(len(res['jd']) == 200, f'{len(res["jd"])} routine states'); S.done()
    S = State('page'); [S.ok(False, e) for e in res['errs']]; S.done()
    for ln in LINES:
        print(ln)
    print(f'JD routine worst absolute error against dblquad: {worst:.2e}')
    print(f'{NPASS[0]} passed, {NFAIL[0]} failed')
    if NFAIL[0]:
        raise SystemExit(1)

if __name__ == '__main__':
    main()
