"""Check the Module 6 laboratories (DP, CM, MM, SM) against independent
references.

The laboratories are driven in a browser through Playwright, as a reader
drives them: each segmented button is clicked, each slider is set and fires
its input event. The readouts are read back as the TeX that KaTeX typeset and
every number is compared with a reference computed here by another route:

  DP  enumeration of the joint table in fractions: P_W, the size of S_W, the
      sum, E[W] from P_W and from the cells; that both marginals are uniform
      for every t. The laboratory's own routine (LABS.DP.calc) is compared at
      every (m, g) and 21 values of t, exactly.
  CM  F_W(w) as the integral of the density of X over the pieces of [a,b]
      where g(x) <= w (scipy quad; the pieces are cut at the roots of
      g(x) = w and tested at their midpoints); f_W(w) as a central difference
      of that F_W at smooth points; at a break point the laboratory must say
      "not defined here", and X^2 at w = 0 with 0 in [a,b] "unbounded".
      200 states through LABS.CM.calc.
  MM  scipy dblquad of the joint density over {X <= w, Y <= w}, over
      {X > w, Y > w} and over the half-planes for F_X, F_Y; E[max], E[min],
      E[X], E[Y] by dblquad of max, min, x and y against the density.
  SM  scipy quad of f_X(x) f_Y(w-x) with the densities written here; E and
      Var of each variable by quad; the convolution sum by enumeration of the
      pairs. 200 states through LABS.SM.calc.

A printed decimal must round to the reference at its printed precision; a
decimal of fewer than four figures claims to be exact. Fractions must be
reduced and exact.

Where the page comes from: the built page (dist/) when it is newer than
build/src/75_labs_m6.js and its scenes hold the four laboratories; otherwise
a page assembled here from build/src (style, KaTeX, core, plot, laboratory
kit, figures and this laboratory file), with each laboratory mounted in a
bare element. `--dist` or `--src` forces one of the two.

Run from the repository root:  .venv/bin/python verify/verify_labs_m6.py
Prints a PASS or FAIL line for each state, then "N passed, M failed".
"""
import json, math, os, random, re, shutil, subprocess, sys, tempfile
from decimal import Decimal
from fractions import Fraction as Fr

from scipy.integrate import dblquad, quad

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BUILD = os.path.join(ROOT, 'build')
SRCDIR = os.path.join(BUILD, 'src')
DIST = os.path.join(ROOT, 'dist', 'Probability_and_Random_Variables.html')
SRC = os.path.join(SRCDIR, '75_labs_m6.js')
SCENE_OF = {'DP': 'm6-lab-pmf2', 'CM': 'm6-lab-cdfm', 'MM': 'm6-lab-maxmin', 'SM': 'm6-lab-sum'}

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
        svgs: root.querySelectorAll('svg').length,
      };
    }, [s.lab, s.steps]);
    if (errs.length > nErr) res.pageErrors = errs.slice(nErr);
    out.push(res);
  }
  const bulk = await p.evaluate(q => ({
    DP: q.DP.map(([m, t, g]) => LABS.DP.calc(m, t, g)),
    CM: q.CM.map(s => LABS.CM.calc(s)),
    MM: q.MM.map(([s, w]) => LABS.MM.calc(s, w)),
    SM: q.SM.map(([s, w]) => LABS.SM.calc(s, w)),
  }), req.bulk);
  console.log(JSON.stringify({ out, errs, bulk }));
  await b.close();
})().catch(e => { console.log(JSON.stringify({ fatal: String(e && e.stack || e) })); process.exit(1); });
"""

HARNESS_FILES = ['30_katex.js', '40_core.js', '60_plot.js', '70_labs.js', '72_figs.js', '75_labs_m6.js']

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

def tex_value(t):
    """The value of an interval end as the laboratory writes it: a decimal, -?\\sqrt{v} or -?\\tfrac{p}{q}."""
    t = t.strip()
    sg = -1 if t.startswith('-') else 1
    u = t[1:] if sg < 0 else t
    m = re.fullmatch(r'\\sqrt\{([\d.]+)\}', u)
    if m: return sg * math.sqrt(float(m.group(1)))
    m = re.fullmatch(r'\\tfrac\{([\d.]+)\}\{([\d.]+)\}', u)
    if m: return sg * float(m.group(1)) / float(m.group(2))
    return sg * float(u)

# ---------------------------------------------------------------------------
# DP: enumeration in fractions
# ---------------------------------------------------------------------------
DPG = {'sum': lambda x, y: x + y, 'dif': lambda x, y: x - y, 'prod': lambda x, y: x * y,
       'max': max, 'min': min, 'adif': lambda x, y: abs(x - y)}

def dp_ref(m, t, g):
    T = Fr(t, 10)
    P = {(x, y): (1 + T * (2 * x - m) * (2 * y - m) / Fr(m * m)) / (m + 1) ** 2 for x in range(m + 1) for y in range(m + 1)}
    assert sum(P.values()) == 1 and all(v >= 0 for v in P.values())
    pw, cells = {}, {}
    for (x, y), v in P.items():
        if v > 0:
            w = DPG[g](x, y)
            pw[w] = pw.get(w, 0) + v
            cells[w] = cells.get(w, 0) + 1
    e1 = sum(w * v for w, v in pw.items())
    e2 = sum(DPG[g](x, y) * v for (x, y), v in P.items())
    margX = [sum(P[(x, y)] for y in range(m + 1)) for x in range(m + 1)]
    margY = [sum(P[(x, y)] for x in range(m + 1)) for y in range(m + 1)]
    return dict(P=P, pw=dict(sorted(pw.items())), cells=cells, e1=e1, e2=e2,
                uniform=all(v == Fr(1, m + 1) for v in margX + margY))

def check_DP(S, ref, got):
    m, t, g, k = ref['args']
    r = dp_ref(m, t, g)
    vals = list(r['pw'])
    w = vals[k]
    S.ok(strip(got['ro'][0][0]) == f'P_W({w})', f'chosen value: {got["ro"][0][0]!r}, expected w={w}')
    frac_apx(S, dd(got, 0), r['pw'][w], 'P_W(w)')
    rounds(S, dd(got, 1), r['cells'][w], 'cells with W=w')
    rounds(S, dd(got, 2), len(vals), 'values in S_W')
    frac_apx(S, dd(got, 3), sum(r['pw'].values()), 'sum of P_W')
    frac_apx(S, dd(got, 4), r['e1'], 'E[W] from P_W')
    frac_apx(S, dd(got, 5), r['e2'], 'E[W] from the cells')
    S.ok(r['e1'] == r['e2'], 'the two routes to E[W] agree')
    S.ok(r['uniform'], 'both marginals uniform')
    if 'expect' in ref:
        S.ok(r['pw'][w] == ref['expect'], f'stated value {ref["expect"]}')

# ---------------------------------------------------------------------------
# CM: the measure of {g(x) <= w} in [a, b]
# ---------------------------------------------------------------------------
def cm_g(g, c, d):
    return {'lin': lambda x: c * x + d, 'sq': lambda x: x * x, 'abs': abs, 'rec': lambda x: 12 / x}[g]

def cm_pieces(a, b, g, c, d, w):
    """The pieces of [a, b] where g(x) <= w, cut at the roots of g(x) = w and at 0."""
    cut = [a, b, 0.0]
    if g == 'lin': cut.append((w - d) / c)
    elif g == 'sq' and w >= 0: cut += [math.sqrt(w), -math.sqrt(w)]
    elif g == 'abs': cut += [w, -w]
    elif g == 'rec' and w != 0: cut.append(12 / w)
    cut = sorted(set(v for v in cut if a <= v <= b))
    G = cm_g(g, c, d)
    return [(p, q) for p, q in zip(cut, cut[1:]) if q > p and G((p + q) / 2) <= w]

def cm_F(a, b, g, c, d, w):
    """F_W(w): the density 1/(b-a) of X integrated over the pieces."""
    return sum(quad(lambda x: 1 / (b - a), p, q)[0] for p, q in cm_pieces(a, b, g, c, d, w))

def cm_break(a, b, g, c, d, w):
    """'unb', 'undef' or None, decided in fractions: a corner of F_W at g(a), g(b) and the minimum 0 of X^2, |X|."""
    A, B, C, D, Wf = Fr(a), Fr(b), Fr(c), Fr(d), Fr(w)
    G = {'lin': lambda x: C * x + D, 'sq': lambda x: x * x, 'abs': abs, 'rec': lambda x: Fr(12) / x}[g]
    has0 = A <= 0 <= B
    if g == 'rec' and has0: return None
    if g == 'sq' and Wf == 0 and has0: return 'unb'
    if Wf in (G(A), G(B)) or (g in ('sq', 'abs') and has0 and Wf == 0): return 'undef'
    return None

def cm_ref(a, b, g, c, d, w):
    if g == 'rec' and a <= 0 <= b: return dict(valid=False)
    F = cm_F(a, b, g, c, d, w)
    k = cm_break(a, b, g, c, d, w)
    f = None
    if k is None:
        h = 1e-6 * max(1.0, abs(w))
        f = (cm_F(a, b, g, c, d, w + h) - cm_F(a, b, g, c, d, w - h)) / (2 * h)
    pcs = cm_pieces(a, b, g, c, d, w)
    ends = (pcs[0][0], pcs[-1][1]) if pcs else None
    if not pcs:
        # a set of length 0 can still hold one point, an end of [a, b] or a root of g(x) = w
        G = cm_g(g, c, d)
        pts = [v for v in [a, b, 0.0] + ([math.sqrt(w), -math.sqrt(w)] if g == 'sq' and w >= 0 else [])
               + ([w, -w] if g == 'abs' else []) + ([(w - d) / c] if g == 'lin' else []) + ([12 / w] if g == 'rec' and w else [])
               if a <= v <= b and not (g == 'rec' and v == 0) and G(v) <= w + 1e-12]
        ends = (min(pts), max(pts)) if pts else None
    return dict(valid=True, F=F, k=k or 'num', f=f, set=ends)

def cm_range(a, b, g, c, d):
    """The slider range of w: the range of W and 0.5 on each side, in twentieths."""
    if g == 'lin': lo, hi = sorted([c * a + d, c * b + d])
    elif g == 'sq': lo, hi = (0 if a <= 0 <= b else min(a * a, b * b)), max(a * a, b * b)
    elif g == 'abs': lo, hi = (0 if a <= 0 <= b else min(abs(a), abs(b))), max(abs(a), abs(b))
    elif a <= 0 <= b: return (-10, 10)
    else: lo, hi = 12 / b, 12 / a
    return (math.floor(20 * (lo - 0.5) + 1e-9), math.ceil(20 * (hi + 0.5) - 1e-9))

def cm_steps(a, b, g, c, d, w):
    return [('seg', 'g', g), ('v', 'a', a), ('v', 'b', b)] + ([('v', 'c', c), ('v', 'd', d)] if g == 'lin' else []) + [('v', 'w', w)]

def check_CM(S, ref, got):
    a, b, g, c, d, w = ref['args']
    r = cm_ref(a, b, g, c, d, w)
    if not r['valid']:
        word(S, dd(got, 0), 'unbounded', 'range')
        word(S, dd(got, 1), 'not computed', 'F')
        word(S, dd(got, 2), 'not computed', 'f')
        S.ok(any('unbounded' in (h or '') for h in got['heads']), 'a note says W is unbounded')
        S.ok(got['svgs'] > 0, 'a figure is drawn')
        return
    st = dd(got, 0)
    if r['set'] is None:
        S.ok(st == '\\varnothing', f'set {st!r}, expected empty')
    else:
        m = re.fullmatch(r'\[(.+),\\ (.+)\]', st) or re.fullmatch(r'\\\{(.+)\\\}()', st)
        if S.ok(m is not None, f'set not readable {st!r}'):
            l = tex_value(m.group(1)); u = tex_value(m.group(2)) if m.group(2) else l
            S.ok(abs(l - r['set'][0]) < 1e-9 and abs(u - r['set'][1]) < 1e-9, f'set {st} against {r["set"]}')
    rounds(S, dd(got, 1), r['F'], 'F_W(w)')
    if r['k'] == 'unb': word(S, dd(got, 2), 'unbounded', 'f_W(w)')
    elif r['k'] == 'undef': word(S, dd(got, 2), 'not defined here', 'f_W(w)')
    else: rounds(S, dd(got, 2), r['f'], 'f_W(w)')
    if 'expect' in ref:
        eF, ef = ref['expect']
        S.ok(abs(r['F'] - eF) < 1e-9, f'stated F {eF} against {r["F"]}')
        if ef is not None: S.ok(r['f'] is not None and abs(r['f'] - ef) < 1e-6, f'stated f {ef} against {r["f"]}')

# ---------------------------------------------------------------------------
# MM: double integrals of the joint density
# ---------------------------------------------------------------------------
def mm_model(md, p, q, l, mu):
    """Density, x range, y limits as functions of x, and a finite end for each variable."""
    if md == 'uni': return (lambda y, x: 1 / (p * q)), (0, p), (lambda x: 0, lambda x: q), p, q
    if md == 'exp':
        return (lambda y, x: l * mu * math.exp(-l * x - mu * y)), (0, math.inf), (lambda x: 0, lambda x: math.inf), None, None
    return (lambda y, x: 0.5), (0, 2), (lambda x: 0, lambda x: x), 2, 2

def dq(f, x0, x1, ylo, yhi, ea=1e-12):
    if x1 <= x0: return 0.0
    # a part of zero width at every x (y from x to x) adds nothing
    return dblquad(f, x0, x1, ylo, yhi, epsabs=ea, epsrel=1e-11)[0]

def mm_ref(md, p, q, l, mu, w):
    f, (X0, X1), (lo, hi), ex, ey = mm_model(md, p, q, l, mu)
    cl = lambda v, a, b: min(max(v, a), b)
    Fmax = dq(f, X0, min(w, X1), lo, lambda x: cl(w, lo(x), hi(x)))
    # the absolute tolerance follows the density at the corner (w, w), so a far tail keeps its figures
    Pmin = dq(f, max(w, X0), X1, lambda x: cl(w, lo(x), hi(x)), hi, ea=1e-12 * min(1.0, f(w, w)) or 1e-12)
    FX = dq(f, X0, min(w, X1), lo, hi)
    FY = dq(f, X0, X1, lo, lambda x: cl(w, lo(x), hi(x)))
    # each mean split along y = x, so max and min are smooth on each part
    E = lambda h: (dq(lambda y, x: h(x, y) * f(y, x), X0, X1, lo, lambda x: min(x, hi(x)))
                   + dq(lambda y, x: h(x, y) * f(y, x), X0, X1, lambda x: min(max(x, lo(x)), hi(x)), hi))
    return dict(Fmax=Fmax, Fmin=1 - Pmin, Pmin=Pmin, prod=FX * FY, prodMin=1 - (1 - FX) * (1 - FY),
                Emax=E(max), Emin=E(min), EX=E(lambda x, y: x), EY=E(lambda x, y: y))

def mm_steps(md, p, q, l, mu, w):
    return [('seg', 'md', md)] + ([('v', 'p', p), ('v', 'q', q)] if md == 'uni' else [('v', 'l', l), ('v', 'mu', mu)] if md == 'exp' else []) + [('v', 'w', w)]

def check_MM(S, ref, got):
    md, p, q, l, mu, w = ref['args']
    r = mm_ref(md, p, q, l, mu, w)
    for i, k in enumerate(['Fmax', 'Fmin', 'Pmin', 'prod', 'prodMin']):
        rounds(S, dd(got, i), r[k], k)
    v = dd(got, 5)
    if md == 'slot': S.ok(v.startswith('\\text{not valid'), f'product formulas {v!r}, expected not valid')
    else: word(S, v, 'valid', 'product formulas')
    for k, e in ref.get('expect', {}).items():
        S.ok(abs(r[k] - e) < 1e-8, f'stated {k} {e} against {r[k]}')

# ---------------------------------------------------------------------------
# SM: quad of the convolution integrand; enumeration of the integer pair
# ---------------------------------------------------------------------------
def sm_dens(f, p, r):
    return (lambda x: 1 / p if 0 <= x <= p else 0.0) if f == 'u' else (lambda x: r * math.exp(-r * x) if x >= 0 else 0.0)

def sm_ref(fx, fy, p, q, l, mu, w):
    fX, fY = sm_dens(fx, p, l), sm_dens(fy, q, mu)
    lo, hi = 0.0, w
    pts = sorted(set(v for v in [0, p, w - q, w, w - 0] if lo < v < hi)) or None
    fw = quad(lambda x: fX(x) * fY(w - x), lo, hi, points=pts, epsabs=1e-13, epsrel=1e-12, limit=200)[0] if hi > lo else 0.0
    mom = lambda g, f, e: quad(lambda x: g(x) * f(x), 0, e if e else math.inf, epsabs=1e-13, epsrel=1e-12)[0]
    EX = mom(lambda x: x, fX, p if fx == 'u' else None); EY = mom(lambda x: x, fY, q if fy == 'u' else None)
    VX = mom(lambda x: x * x, fX, p if fx == 'u' else None) - EX ** 2
    VY = mom(lambda x: x * x, fY, q if fy == 'u' else None) - EY ** 2
    return dict(f=fw, E=EX + EY, V=VX + VY)

def sm_steps(fx, fy, p, q, l, mu, w):
    return ([('seg', 'md', 'conv'), ('seg', 'fx', fx), ('seg', 'fy', fy), ('v', 'p' if fx == 'u' else 'l', p if fx == 'u' else l),
             ('v', 'q' if fy == 'u' else 'mu', q if fy == 'u' else mu), ('v', 'w', w)])

def check_SM(S, ref, got):
    if ref['args'][0] == 'pmf':
        _, n, m, w = ref['args']
        pw = {}
        for x in range(1, n + 1):
            for y in range(1, m + 1):
                pw[x + y] = pw.get(x + y, 0) + Fr(1, n * m)
        E = sum(k * v for k, v in pw.items()); V = sum(k * k * v for k, v in pw.items()) - E * E
        frac_apx(S, dd(got, 0), pw.get(w, Fr(0)), 'P_W(w)')
        rounds(S, dd(got, 1), pw.get(w, 0) * n * m, 'terms with mass')
        frac_apx(S, dd(got, 2), E, 'E[W]')
        frac_apx(S, dd(got, 3), V, 'Var[W]')
        if 'expect' in ref: S.ok(pw.get(w) == ref['expect'], 'stated value')
        return
    fx, fy, p, q, l, mu, w = ref['args']
    r = sm_ref(fx, fy, p, q, l, mu, w)
    rounds(S, dd(got, 0), r['f'], 'area under the product')
    rounds(S, dd(got, 1), r['f'], 'closed form')
    rounds(S, dd(got, 2), r['E'], 'E[W]')
    rounds(S, dd(got, 3), r['V'], 'Var[W]')
    S.ok(any('Equal rates' in (h or '') for h in got['heads']) == (fx == fy == 'e' and l == mu), 'equal-rate note exactly when lambda = mu')
    for k, e in ref.get('expect', {}).items():
        S.ok(abs(r[k] - e) < 1e-9, f'stated {k} {e} against {r[k]}')

CHECK = dict(DP=check_DP, CM=check_CM, MM=check_MM, SM=check_SM)

# ---------------------------------------------------------------------------
# The states: each laboratory's default first (its first mount on the page),
# then edge values of every control and the plan's stated numbers
# ---------------------------------------------------------------------------
STATES = []
def add(lab, steps, **ref):
    STATES.append((lab, steps, ref))

# defaults, read before any control is moved
add('DP', [], args=(2, 5, 'sum', 2), expect=Fr(2, 9))
add('CM', [], args=(-2, 3, 'sq', -2, 1, 2.25), expect=(0.6, 2 / 15))
add('MM', [], args=('uni', 2, 3, 1, 0.5, 1), expect=dict(Fmax=1 / 6, Fmin=2 / 3))
add('SM', [], args=('u', 'u', 2, 1, 1, 2, 1.5), expect=dict(f=0.5, E=1.5))

# DP: every m and g at the ends and inside of t, first, middle and last value of S_W
for m in range(1, 5):
    for g in DPG:
        for t in (-10, 0, 7, 10):
            n = len(dp_ref(m, t, g)['pw'])
            for k in sorted({0, n // 2, n - 1}):
                add('DP', [('seg', 'g', g), ('v', 'm', m), ('v', 't', t / 10), ('v', 'k', k)], args=(m, t, g, k))

# CM: plan anchors, break points, range ends, all four g, both signs of c, the skipped c = 0
for args, ex in [((-1, 4, 'sq', -2, 1, 4), (0.6, None)), ((-2, 3, 'sq', -2, 1, 0), None), ((-2, 3, 'sq', -2, 1, 4), None),
                 ((-2, 3, 'sq', -2, 1, 9), None), ((-2, 3, 'sq', -2, 1, -0.5), (0.0, 0.0)), ((-2, 3, 'sq', -2, 1, 9.5), (1.0, 0.0)),
                 ((0.5, 3, 'sq', -2, 1, 1), None), ((0.5, 3, 'sq', -2, 1, 0.25), None), ((-3, -1, 'sq', -2, 1, 4), None),
                 ((0, 2, 'sq', -2, 1, 0), None), ((0, 2, 'sq', -2, 1, 1.05), None), ((-2, 2, 'sq', -2, 1, 4), None),
                 ((-2, 3, 'abs', -2, 1, 0), None), ((-2, 3, 'abs', -2, 1, 1.5), None), ((-2, 3, 'abs', -2, 1, 2), None),
                 ((-3, -2.5, 'abs', -2, 1, 2.7), None), ((1, 4, 'abs', -2, 1, 1), None),
                 ((-2, 3, 'lin', -2, 1, 0), (0.5, 0.1)), ((-2, 3, 'lin', -2, 1, -5), None), ((-2, 3, 'lin', -2, 1, 5), None),
                 ((-3, 4, 'lin', 3, -5, -14), None), ((-3, 4, 'lin', 3, -5, 2.35), None), ((-1, 1, 'lin', 0.5, 5, 5.2), None),
                 ((-3, 1, 'lin', -3, 5, 14.5), None), ((-3, 1, 'lin', -0.5, -5, -4.95), None),
                 ((0.5, 3.5, 'rec', -2, 1, 4), None), ((0.5, 3.5, 'rec', -2, 1, 3.45), None), ((0.5, 3.5, 'rec', -2, 1, 24), None),
                 ((0.5, 3.5, 'rec', -2, 1, 2.95), (0.0, 0.0)), ((1, 4, 'rec', -2, 1, 12), None), ((1, 4, 'rec', -2, 1, 3), None),
                 ((-3, -1, 'rec', -2, 1, -6), None), ((-3, -1, 'rec', -2, 1, -4), None), ((-3, -1, 'rec', -2, 1, -3.5), (1.0, 0.0)),
                 ((-3, -2.5, 'rec', -2, 1, -4.5), None),
                 ((-2, 3, 'rec', -2, 1, 0), None), ((0, 1, 'rec', -2, 1, 0), None), ((-3, 0, 'rec', -2, 1, 0), None)]:
    ref = dict(args=args)
    if ex: ref['expect'] = ex
    add('CM', cm_steps(*args), **ref)
# the c slider steps across 0: from c = -2, setting 0 gives c = 0.5
add('CM', [('seg', 'g', 'lin'), ('v', 'a', -2), ('v', 'b', 3), ('v', 'c', -2), ('v', 'd', 1), ('v', 'c', 0), ('v', 'w', 1)],
    args=(-2, 3, 'lin', 0.5, 1, 1))

# MM: plan anchors and the ends of every control
for args, ex in [(('uni', 4, 2, 1, 1, 3), dict(Fmax=0.75, Emax=13 / 6)), (('uni', 4, 2, 1, 1, 0), None), (('uni', 4, 2, 1, 1, 4), None),
                 (('uni', 1, 4, 1, 1, 0.55), None), (('uni', 3.5, 3.5, 1, 1, 2), None),
                 (('exp', 2, 3, 0.5, 0.25, 2), dict(Pmin=math.exp(-1.5), Emin=4 / 3)), (('exp', 2, 3, 3, 3, 0), None),
                 (('exp', 2, 3, 3, 3, 2), None), (('exp', 2, 3, 0.25, 3, 24), None), (('exp', 2, 3, 1.75, 0.75, 1.35), None),
                 (('slot', 2, 3, 1, 1, 1), dict(Fmax=0.25, prod=3 / 16)), (('slot', 2, 3, 1, 1, 0), None),
                 (('slot', 2, 3, 1, 1, 2), None), (('slot', 2, 3, 1, 1, 0.35), None)]:
    ref = dict(args=args)
    if ex: ref['expect'] = ex
    add('MM', mm_steps(*args), **ref)

# SM: every pair of families, equal rates, ends of the slide; then the integer pair
for args, ex in [(('u', 'u', 2, 1, 1, 2, 2.5), dict(f=0.25)), (('u', 'u', 2, 1, 1, 2, 0), None), (('u', 'u', 2, 1, 1, 2, 3), None),
                 (('u', 'u', 0.5, 4, 1, 2, 2.05), None), (('u', 'u', 3, 3, 1, 2, 3), None),
                 (('e', 'e', 2, 1, 1, 3, 1.25), dict(E=4 / 3, f=1.5 * (math.exp(-1.25) - math.exp(-3.75)))),
                 (('e', 'e', 2, 1, 1, 1, 1.5), dict(f=1.5 * math.exp(-1.5))), (('e', 'e', 2, 1, 3, 3, 0), None),
                 (('e', 'e', 2, 1, 0.25, 3, 25.95), None), (('e', 'e', 2, 1, 2.75, 0.5, 6), None),
                 (('u', 'e', 4, 1, 1, 0.25, 1.5), None), (('u', 'e', 0.5, 1, 1, 3, 0.5), None), (('u', 'e', 2, 1, 1, 1.5, 6), None),
                 (('e', 'u', 2, 1, 0.75, 1, 2.2), None), (('e', 'u', 2, 4, 3, 1, 0.05), None)]:
    ref = dict(args=args)
    if ex: ref['expect'] = ex
    add('SM', sm_steps(*args), **ref)
for n, m, w, ex in [(4, 3, 5, Fr(1, 4)), (1, 1, 2, Fr(1)), (8, 8, 9, Fr(1, 8)), (8, 8, 16, Fr(1, 64)), (6, 4, 2, None), (1, 8, 6, None), (6, 4, 5, Fr(1, 6))]:
    ref = dict(args=('pmf', n, m, w))
    if ex is not None: ref['expect'] = ex
    add('SM', [('seg', 'md', 'pmf'), ('v', 'n', n), ('v', 'm', m), ('v', 'k', w)], **ref)

# ---------------------------------------------------------------------------
# Bulk states through each laboratory's own routine, in its integer units
# ---------------------------------------------------------------------------
RNG = random.Random(606)
BULK_DP = [(m, t, g) for m in range(1, 5) for g in DPG for t in range(-10, 11)]
BULK_CM = []
while len(BULK_CM) < 200:
    a2 = RNG.randint(-6, 2); b2 = RNG.randint(a2 + 1, 8); g = RNG.choice(['lin', 'sq', 'abs', 'rec'])
    c2 = RNG.choice([v for v in range(-6, 7) if v]); d = RNG.randint(-5, 5)
    lo, hi = cm_range(a2 / 2, b2 / 2, g, c2 / 2, d)
    # a quarter of the states sit on a break point, where one exists inside the range
    brk = []
    if g == 'lin': brk = [5 * c2 * a2 + 20 * d, 5 * c2 * b2 + 20 * d]
    elif g == 'sq': brk = [5 * a2 * a2, 5 * b2 * b2, 0]
    elif g == 'abs': brk = [10 * abs(a2), 10 * abs(b2), 0]
    elif not (a2 <= 0 <= b2): brk = [480 // v for v in (a2, b2) if 480 % v == 0]
    brk = [v for v in brk if lo <= v <= hi]
    w20 = RNG.choice(brk) if brk and RNG.random() < 0.25 else RNG.randint(lo, hi)
    BULK_CM.append(dict(a=a2, b=b2, g=g, c=c2, d=d, w=w20))
BULK_MM = []
for i in range(120):
    md = ['uni', 'exp', 'slot'][i % 3]
    s = dict(md=md, p=RNG.randint(2, 8), q=RNG.randint(2, 8), l=RNG.randint(1, 12), mu=RNG.randint(1, 12))
    end = max(s['p'], s['q']) / 2 if md == 'uni' else 6 * max(4 / s['l'], 4 / s['mu']) if md == 'exp' else 2
    BULK_MM.append((s, RNG.randint(0, math.floor(20 * end + 1e-9))))
BULK_SM = []
for i in range(200):
    fx, fy = [('u', 'u'), ('u', 'e'), ('e', 'u'), ('e', 'e')][i % 4]
    s = dict(fx=fx, fy=fy, p=RNG.randint(1, 8), q=RNG.randint(1, 8), l=RNG.randint(1, 12), mu=RNG.randint(1, 12))
    if i % 20 == 3: s['mu'] = s['l']     # equal rates reached exactly
    end = (s['p'] / 2 if fx == 'u' else 24 / s['l']) + (s['q'] / 2 if fy == 'u' else 24 / s['mu'])
    BULK_SM.append((s, RNG.randint(0, math.floor(20 * end + 1e-9))))

def bulk_checks(res):
    # DP: exact numerators over D against the enumeration
    S = State(f'DP routine, {len(BULK_DP)} states (every m, g and 21 values of t)')
    for (m, t, g), got in zip(BULK_DP, res['DP']):
        r = dp_ref(m, t, g); D = got['D']
        S.ok([[w, Fr(n, D)] for w, n in got['pw']] == [[w, v] for w, v in r['pw'].items()], f'P_W at {(m, t, g)}')
        S.ok(Fr(got['e1'], D) == r['e1'] and Fr(got['e2'], D) == r['e2'] and Fr(got['total'], D) == 1, f'E[W] or sum at {(m, t, g)}')
        S.ok(r['uniform'], f'marginals at {(m, t, g)}')
    S.done()
    # CM: F to 1e-9, f to a relative 1e-5 at smooth points, the kind at breaks
    S = State(f'CM routine, {len(BULK_CM)} states ({sum(1 for s in BULK_CM if cm_break(s["a"]/2, s["b"]/2, s["g"], s["c"]/2, s["d"], s["w"]/20)) } on a break point)')
    worst = 0.0
    for s, got in zip(BULK_CM, res['CM']):
        a, b, c, d, w = s['a'] / 2, s['b'] / 2, s['c'] / 2, s['d'], s['w'] / 20
        r = cm_ref(a, b, s['g'], c, d, w)
        tag = f'{s}'
        if not S.ok(got['valid'] == r['valid'], f'validity at {tag}') or not r['valid']:
            continue
        S.ok(abs(got['F'] - r['F']) <= 1e-9, f'F {got["F"]} against {r["F"]} at {tag}')
        S.ok(got['k'] == r['k'], f'kind {got["k"]} against {r["k"]} at {tag}')
        if r['k'] == 'num' and got['k'] == 'num':
            err = abs(got['f'] - r['f']) / max(1.0, abs(r['f'])); worst = max(worst, err)
            S.ok(err <= 1e-5, f'f {got["f"]} against {r["f"]} at {tag}')
    S.done()
    LINES.append(f'      CM routine worst relative error of f against the central difference: {worst:.1e}')
    # MM: every value against dblquad
    S = State(f'MM routine, {len(BULK_MM)} states')
    for (s, w20), got in zip(BULK_MM, res['MM']):
        r = mm_ref(s['md'], s['p'] / 2, s['q'] / 2, s['l'] / 4, s['mu'] / 4, w20 / 20)
        for k in ['Fmax', 'Fmin', 'Pmin', 'prod', 'prodMin', 'Emax', 'Emin', 'EX', 'EY']:
            S.ok(abs(got[k] - r[k]) <= 1e-7 * max(1, abs(r[k])), f'{k} {got[k]} against {r[k]} at {s} w={w20 / 20}')
    S.done()
    # SM: area and closed form against quad
    S = State(f'SM routine, {len(BULK_SM)} states ({sum(1 for s, _ in BULK_SM if s["fx"] == s["fy"] == "e" and s["l"] == s["mu"])} with equal rates)')
    worst = 0.0
    for (s, w20), got in zip(BULK_SM, res['SM']):
        r = sm_ref(s['fx'], s['fy'], s['p'] / 2, s['q'] / 2, s['l'] / 4, s['mu'] / 4, w20 / 20)
        for k in ['area', 'closed']:
            worst = max(worst, abs(got[k] - r['f']))
            S.ok(abs(got[k] - r['f']) <= 1e-9, f'{k} {got[k]} against quad {r["f"]} at {s} w={w20 / 20}')
        S.ok(abs(got['EX'] + got['EY'] - r['E']) <= 1e-9 and abs(got['VX'] + got['VY'] - r['V']) <= 1e-8, f'moments at {s}')
    S.done()
    LINES.append(f'      SM routine worst absolute error against quad: {worst:.1e}')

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
                raise SystemExit('FAIL  dist/ is missing or older than build/src/75_labs_m6.js; run node build.js')
            page = DIST
            print('Page: the built artifact (dist/)')
        else:
            page = os.path.join(tmp, 'labs_m6.html'); harness(page)
            print('Page: assembled from build/src (dist/ is stale or has no M6 scenes, or --src was given)')
        drv, rq = os.path.join(tmp, 'drive.js'), os.path.join(tmp, 'states.json')
        with open(drv, 'w') as fh:
            fh.write(DRIVER)
        with open(rq, 'w') as fh:
            json.dump(dict(page=page, mode=mode, scenes=SCENE_OF, states=[dict(lab=l, steps=s) for l, s, _ in STATES],
                           bulk=dict(DP=BULK_DP, CM=BULK_CM, MM=BULK_MM, SM=BULK_SM)), fh)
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
