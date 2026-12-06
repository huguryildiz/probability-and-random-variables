"""Check the Module 4 laboratories (AR, CF, DN, MO, FC, GS) against
independent references.

The laboratories are driven in the built page (dist/) through Playwright, the
way a reader drives them: each slider is set and fires its input event, each
segmented button is clicked. The printed readouts, equations and notes are read
back as the TeX that KaTeX typeset, and every number is compared with a
reference computed here from the definitions: exact fractions for the sectors,
the CDFs and the uniform family, exact symbolic integration (sympy) for every
density, constant, CDF and expected value, and 50-digit arithmetic (mpmath,
which sympy requires) for the exponential and the Gaussian. None of the
laboratories' own code is reproduced here.

The erfc of the Gaussian laboratory is read straight from the page
(LABS.GS.erfc) at 200 points from -6 to 26 and compared with math.erfc; its
relative error must stay below 1e-7. The Gaussian table is rebuilt here from
math.erfc: Φ(z) for z = 0.00, ..., 2.99, rounded to four decimals below z = 2
and to five from z = 2, with z rounded to the 0.01 grid half away from zero.

A printed decimal must round to the reference at its printed precision; a
decimal printed with fewer than four significant figures claims to be exact
and must equal the reference. Fractions must be reduced and exact.

Run from verify/ after `node build.js`:  ../.venv/bin/python verify_labs_m4.py
Exits with status 1 on any mismatch, unreadable readout, or page error.
"""
import json, math, os, re, shutil, subprocess, tempfile
from decimal import Decimal, ROUND_HALF_UP
from fractions import Fraction as Fr

import mpmath as mp
import sympy as sp

mp.mp.dps = 50

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BUILD = os.path.join(ROOT, 'build')
DIST = os.path.join(ROOT, 'dist', 'Probability_and_Random_Variables.html')
SRC = os.path.join(BUILD, 'src', '75_labs_m4.js')

# ---------------------------------------------------------------------------
# The page driver: sets each requested state and reads back the printed TeX,
# then evaluates the laboratory's erfc at the requested points.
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
      return {
        labeq: tex(root.querySelector('.lab-eq')),
        ro: [...root.querySelectorAll('.ro > div')].map(d => [tex(d.querySelector('dt')), tex(d.querySelector('dd'))]),
        eqs: [...root.querySelectorAll('.derive .eq')].map(e => [head(e.querySelector('.eq-label')), tex(e)]),
        notes: [...root.querySelectorAll('.derive .note')].map(n => [head(n.querySelector('.note-h')), tex(n)]),
        outs,
      };
    }, [s.lab, s.steps]);
    if (errs.length > nErr) res.pageErrors = errs.slice(nErr);
    out.push(res);
  }
  // the laboratory's erfc at each requested point; LABS is a top-level const
  const erfc = await p.evaluate(xs => xs.map(x => LABS.GS.erfc(x)), req.erfc);
  console.log(JSON.stringify({ out, errs, erfc }));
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

def parse(s):
    """A printed number, plain or m×10^e: (value, half a unit of the last digit, significant figures)."""
    m = re.fullmatch(NUM, (s or '').strip())
    if not m:
        raise ValueError(f'not a printed number: {s!r}')
    d, e = Decimal(m.group(1)), int(m.group(2) or 0)
    t = d.as_tuple()
    v = mp.mpf(m.group(1)) * mp.power(10, e)
    half = mp.power(10, t.exponent + e) / 2
    nd = len(t.digits) if d != 0 else 1
    return v, half, nd

def to_mp(ref):
    """A reference as a 50-digit number."""
    if isinstance(ref, Fr):
        return mp.mpf(ref.numerator) / ref.denominator
    if isinstance(ref, (sp.Basic,)):
        return mp.mpf(str(sp.N(ref, 50)))
    return mp.mpf(ref)

def rounds(where, s, ref):
    """The printed number s is the reference at its printed precision; fewer than
    four figures claim an exact value."""
    try:
        v, half, nd = parse(s)
    except (ValueError, TypeError) as x:
        return ok(where, False, str(x))
    r = to_mp(ref)
    if nd < 4:
        good = v == 0 if r == 0 else abs(v - r) <= mp.mpf('1e-9') * abs(r)
    else:
        good = abs(v - r) <= half * (1 + mp.mpf('1e-6'))
    return ok(where, good, f'printed {s}, reference {mp.nstr(r, 12)}')

def frac_apx(where, s, ref):
    """A reduced slash fraction with its decimal ('=' exact, '\\approx' rounded), or an integer."""
    ref = Fr(ref)
    m = re.fullmatch(r'(-?\d+)(?:/(\d+))?(?:(=|\\approx)(-?\d+(?:\.\d+)?))?', (s or '').strip())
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
    v = Fr(Decimal(m.group(4)))
    if m.group(3) == '=':
        ok(where, v == ref, f'"=" claims {m.group(4)} is exact for {ref}')
    else:
        dig = len(Decimal(m.group(4)).as_tuple().digits)
        half = Fr(1, 2) * Fr(10) ** Decimal(m.group(4)).as_tuple().exponent
        ok(where, v != ref and abs(v - ref) <= half, f'decimal {m.group(4)} does not round {ref}')
        ok(where, dig >= 4, f'rounded decimal {m.group(4)} has fewer than four figures')

def ro(got, dt):
    """The value TeX of the readout whose key is exactly `dt` (TeX in dollars)."""
    for k, v in got['ro']:
        if (k or '') == dt:
            return maths(v)
    return None

def ro_has(got, part):
    """The value TeX of the first readout whose key contains `part`."""
    for k, v in got['ro']:
        if part in (k or ''):
            return maths(v)
    return None

def eq_by(got, label):
    """The TeX of the card whose label starts with `label`."""
    for lb, t in got['eqs']:
        if lb.startswith(label):
            return maths(t)
    return None

def note_heads(got):
    return [h for h, _ in got['notes']]

def note_by(got, head):
    for h, t in got['notes']:
        if h.startswith(head):
            return t
    return None

def outs_are(w, got, want):
    """The values printed beside the sliders."""
    for k, v in want.items():
        o = got['outs'].get(k)
        try:
            ok(w, o is not None and abs(float(o) - float(v)) < 1e-9, f'slider {k} shows {o}, expected {v}')
        except ValueError:
            ok(w, False, f'slider {k} shows {o!r}')

def last_num(t):
    """The number after the last '=' or '\\approx' of a TeX string."""
    m = re.findall(r'(?:=|\\approx)\s*(' + NUM + r')\s*$', (t or '').strip())
    return m[-1][0] if m else None

F = lambda x: Fr(str(x))          # a slider value as an exact fraction
R = lambda x: sp.Rational(str(x))  # the same as a sympy rational
X = sp.Symbol('x', real=True)

# ---------------------------------------------------------------------------
# The control states
# ---------------------------------------------------------------------------
STATES = []                        # (lab, steps, reference payload)

def add(lab, steps, ref):
    STATES.append((lab, [list(x) for x in steps], ref))

# AR: the edges of every slider, a point at x = 0 and on a sector boundary,
# a window of width 0, the widest window, and windows that wrap
for e, L, x, h in [(4, 1, 0.37, 0.1), (2, 1, 0, 0.1), (4, 1, 0.25, 0.1), (2, 1, 0.99, 0.25),
                   (8, 0.55, 0.54, 0.13), (8, 2, 1.99, 0.5), (3, 0.5, 0.49, 0), (5, 1.25, 0.05, 0.3),
                   (6, 1.6, 0.8, 0.4), (7, 0.75, 0.38, 0.18)]:
    add('AR', [('v', 'L', L), ('v', 'e', e), ('v', 'x', x), ('v', 'h', h)], dict(e=e, L=L, x=x, h=h))

# CF: each CDF; ends below, inside and above the support; a = b; the extreme levels
for cdf, k, a, b, q in [('sq', 2, 1, 2, 0.5), ('sq', 2, -1, 4, 0.01), ('sq', 2, 2.5, 2.5, 0.99),
                        ('sq', 2, -0.5, 1.35, 0.37), ('dart', 1, 0.2, 0.7, 0.5), ('dart', 1, -1, 0.65, 0.99),
                        ('dart', 1, 0.95, 4, 0.01), ('max', 1, 0.25, 0.75, 0.5), ('max', 2, 0.5, 0.75, 0.25),
                        ('max', 3, 0.1, 0.9, 0.5), ('max', 5, -1, 4, 0.99), ('max', 4, 0.35, 0.35, 0.01)]:
    add('CF', [('seg', 'cdf', cdf), ('v', 'k', k), ('v', 'b', 4), ('v', 'a', a), ('v', 'b', b), ('v', 'q', q)],
        dict(cdf=cdf, k=k, a=a, b=b, q=q))

# DN: each shape at both ends of its parameter; a corner inside the strip, the
# strip at the right edge, a at the corner, a = b, and a peak above 1
DN_STATES = [
    ('inc', dict(L=1.5), 0.5, 1.2, 0.2), ('inc', dict(L=1), 0, 1, 0.01), ('inc', dict(L=4), 1.5, 4.5, 0.5),
    ('inc', dict(L=2), 2, 2, 0.3), ('dec', dict(L=1), 0.2, 0.6, 0.1), ('dec', dict(L=4), -0.5, 2.5, 0.5),
    ('par', dict(w=0.5), -0.55, 0.3, 0.5), ('par', dict(w=2), -1, 1, 0.05), ('par', dict(w=1.35), 0.25, 0.25, 0.2),
    ('ramp', dict(L=4, k=0.4), 0.4, 3.1, 0.5), ('ramp', dict(L=3, k=1.5), 1.3, 2, 0.4),
    ('ramp', dict(L=1, k=0.9), 0, 1.15, 0.25), ('ramp', dict(L=2.5, k=0.25), -0.35, 0.2, 0.01),
]
for sh, par, a, b, d in DN_STATES:
    steps = [('seg', 'sh', sh)] + [('v', key, val) for key, val in par.items()]
    steps += [('v', 'b', b), ('v', 'a', a), ('v', 'b', b), ('v', 'd', d)]
    add('DN', steps, dict(sh=sh, par=par, a=a, b=b, d=d))

# MO: every shape with every g at one setting, then the indicator with t left
# of, inside and right of the support, and the edges of the uniform
MO_PAR = {'inc': dict(L=2), 'dec': dict(L=3.5), 'par': dict(w=1.35), 'ramp': dict(L=3, k=1.5), 'uni': dict(ua=-1, ub=3)}
for sh, par in MO_PAR.items():
    for g in ('x', 'x2', 'ab', 'ex', 'cs', 'ind'):
        steps = [('seg', 'sh', sh)] + [('v', key, val) for key, val in par.items()] + [('seg', 'g', g), ('v', 't', 1)]
        add('MO', steps, dict(sh=sh, par=par, g=g, t=1))
for sh, par, t in [('uni', dict(ua=-2, ub=4), 5), ('uni', dict(ua=-2, ub=4), -3), ('uni', dict(ua=3.9, ub=4), 3.95),
                   ('par', dict(w=0.5), -0.5), ('ramp', dict(L=1, k=0.1), 1), ('inc', dict(L=4), 0)]:
    steps = [('seg', 'sh', sh)] + [('v', key, val) for key, val in par.items()] + [('seg', 'g', 'ind'), ('v', 't', t)]
    add('MO', steps, dict(sh=sh, par=par, g='ind', t=t))
add('MO', [('seg', 'sh', 'uni'), ('v', 'ua', -2), ('v', 'ub', -1.9), ('seg', 'g', 'ex')],
    dict(sh='uni', par=dict(ua=-2, ub=-1.9), g='ex', t=None))

# FC: shape mode for both families at their edges; memory mode with the
# exponential, the uniform equal and different, both sides 1 or 0, and P(X > t) = 0
FC_STATES = [
    ('uni', 'shape', dict(ua=-1, ub=3, c=1, d=3)), ('uni', 'shape', dict(ua=-5, ub=10, c=-6, d=11)),
    ('uni', 'shape', dict(ua=9.5, ub=10, c=9.7, d=9.7)), ('exp', 'shape', dict(lam=0.5, c=1, d=3)),
    ('exp', 'shape', dict(lam=0.1, c=-1, d=12)), ('exp', 'shape', dict(lam=3, c=0.5, d=11.9)), ('exp', 'shape', dict(lam=3, c=11.9, d=12)),
    ('exp', 'mem', dict(lam=0.5, t=2, h=1)), ('exp', 'mem', dict(lam=3, t=12, h=12)), ('exp', 'mem', dict(lam=0.1, t=0, h=0)),
    ('uni', 'mem', dict(ua=-1, ub=9, t=3, h=2)), ('uni', 'mem', dict(ua=0, ub=8, t=0, h=3)),
    ('uni', 'mem', dict(ua=1, ub=8, t=2.5, h=0)), ('uni', 'mem', dict(ua=-2, ub=8, t=0, h=3)),
    ('uni', 'mem', dict(ua=-2, ub=8, t=4, h=0)), ('uni', 'mem', dict(ua=5, ub=9, t=1, h=2)),
    ('uni', 'mem', dict(ua=-1, ub=3, t=1, h=4)), ('uni', 'mem', dict(ua=-1, ub=3, t=4, h=2)),
    ('uni', 'mem', dict(ua=-1, ub=3, t=3, h=0.5)),
]
for fam, mode, par in FC_STATES:
    steps = [('seg', 'fam', fam), ('seg', 'mode', mode)]
    if fam == 'uni':
        steps += [('v', 'ub', 10), ('v', 'ua', par['ua']), ('v', 'ub', par['ub'])]
    else:
        steps += [('v', 'lam', par['lam'])]
    steps += [('v', key, par[key]) for key in ('d', 'c', 'd', 't', 'h') if key in par]
    add('FC', steps, dict(fam=fam, mode=mode, **par))

# GS: limits on the grid and off it, rounding that moves the event, rounded
# limits that coincide, tails past the table and far past the smallest double
GS_STATES = [
    ('int', 1, 2, dict(a=-1, b=4)), ('int', 0, 5, dict(a=-9.8, b=9.8)), ('int', 0.1, 0.3, dict(a=-0.3, b=0.5)),
    ('int', 0, 2, dict(a=-3, b=3)), ('int', -10, 0.2, dict(a=25.3, b=30)), ('int', 3, 0.7, dict(a=3, b=3)),
    ('int', 0, 3, dict(a=0.1, b=0.2)), ('int', 2.5, 4.9, dict(a=-30, b=30)), ('int', 0, 0.2, dict(a=0.5, b=0.6)),
    ('int', -3.3, 1.7, dict(a=-8.1, b=-3.3)), ('int', 1, 0.3, dict(a=-1.3, b=0.2)), ('int', 0, 1, dict(a=2.3, b=2.9)), ('int', 0, 1, dict(a=3, b=4)),
    ('tail', 0.3, 0.7, dict(c=1.1)), ('tail', 0, 1, dict(c=0)), ('tail', 0, 1, dict(c=1.9)), ('tail', 0, 1, dict(c=2)),
    ('tail', 0, 1, dict(c=-2.9)), ('tail', 0, 0.2, dict(c=1)), ('tail', 10, 0.2, dict(c=-30)), ('tail', -10, 0.2, dict(c=30)),
    ('tail', 1, 3, dict(c=10)), ('tail', 0, 4.1, dict(c=12.3)),
    ('two', 0, 1, dict(k=0)), ('two', 0, 1, dict(k=1)), ('two', 0, 1, dict(k=1.96)), ('two', 0, 1, dict(k=2)),
    ('two', 0, 1, dict(k=2.99)), ('two', -7.3, 4.9, dict(k=3.55)), ('two', 0, 1, dict(k=4)),
]
for ev, mu, sg, par in GS_STATES:
    steps = [('v', 'mu', mu), ('v', 'sg', sg), ('seg', 'ev', ev)]
    if ev == 'int':
        steps += [('v', 'b', 30), ('v', 'a', par['a']), ('v', 'b', par['b'])]
    else:
        steps += [('v', key, val) for key, val in par.items()]
    add('GS', steps, dict(ev=ev, mu=mu, sg=sg, **par))

# ---------------------------------------------------------------------------
# References and comparisons, one function per laboratory
# ---------------------------------------------------------------------------
def check_AR(w, ref, got):
    n, L, x, h = 2 ** ref['e'], F(ref['L']), F(ref['x']), F(ref['h'])
    outs_are(w, got, {'e': n, 'L': ref['L'], 'x': ref['x'], 'h': ref['h']})
    # sector k is the arc ((k-1)L/n, kL/n], with x = 0 in sector 1
    s = next(k for k in range(1, n + 1) if (k - 1) * L / n < x <= k * L / n) if x > 0 else 1
    got_s = ro_has(got, 'Sector of')
    ok(w, got_s == str(s), f'sector printed {got_s}, reference {s}')
    frac_apx(f'{w} P(sector)', ro(got, '$P(\\text{sector})$'), Fr(1, n))
    frac_apx(f'{w} window', ro(got, '$P(\\text{window})$'), 2 * h / L)
    # the card: arc ends and the bound
    t = eq_by(got, 'Sector, bound and window') or ''
    m = re.search(r'\(([\d.]+),\\ ([\d.]+)\]', t)
    if ok(w, m is not None, f'arc unreadable: {t}'):
        rounds(f'{w} arc lo', m.group(1), (s - 1) * L / n)
        rounds(f'{w} arc hi', m.group(2), s * L / n)
    ok(w, f'\\le P(\\text{{sector }} {s})=1/{n}' in t, f'bound line wrong: {t}')
    heads = note_heads(got)
    wraps = h > 0 and (x - h < 0 or x + h > L)
    want = 'A window of width' if h == 0 else 'The window wraps' if wraps else 'Doubling'
    ok(w, any(hd.startswith(want) for hd in heads), f'note {want!r} missing: {heads}')

def cf_F(cdf, k, t):
    """The CDF of the laboratory's three variables, from their definitions."""
    hi = 3 if cdf == 'sq' else 1
    u = min(max(t, Fr(0)), Fr(hi))
    return u if cdf == 'dart' else u ** k if cdf == 'max' else u * u / 9

def check_CF(w, ref, got):
    cdf, k, a, b, q = ref['cdf'], ref['k'], F(ref['a']), F(ref['b']), F(ref['q'])
    Fa, Fb = cf_F(cdf, k, a), cf_F(cdf, k, b)
    rounds(f'{w} F(a)', ro(got, '$F_X(a)$'), Fa)
    rounds(f'{w} F(b)', ro(got, '$F_X(b)$'), Fb)
    rounds(f'{w} P', ro(got, '$P(a<X\\le b)$'), Fb - Fa)
    # the quantile solves F(x) = q on the support
    xq = mp.mpf(q.numerator) / q.denominator
    xq = xq if cdf == 'dart' else xq ** (mp.mpf(1) / k) if cdf == 'max' else 3 * mp.sqrt(xq)
    rounds(f'{w} quantile', ro_has(got, 'Quantile'), xq)
    # the other endpoint forms carry the same value
    t = eq_by(got, 'The other endpoint forms')
    rounds(f'{w} endpoints', last_num(t), Fb - Fa)
    if a == b:
        ok(w, 'An empty interval' in note_heads(got), f'no empty-interval note: {note_heads(got)}')

def dn_shape(sh, p):
    """The pieces (lo, hi, g) of the unnormalised shape, from the definitions."""
    if sh == 'inc':
        return [(0, R(p['L']), X)]
    if sh == 'dec':
        return [(0, R(p['L']), R(p['L']) - X)]
    if sh == 'par':
        w = R(p['w']); return [(-w, w, 1 - X ** 2 / w ** 2)]
    if sh == 'ramp':
        L, k = R(p['L']), R(p['k']); return [(0, k, X / k), (k, L, sp.Integer(1))]
    return [(R(p['ua']), R(p['ub']), sp.Integer(1))]

def dens(sh, p):
    """The constant c, the density f(t) and the CDF F(t), by exact integration."""
    pcs = dn_shape(sh, p)
    c = 1 / sum(sp.integrate(g, (X, lo, hi)) for lo, hi, g in pcs)
    def f(t):
        t = R(t)
        for lo, hi, g in pcs:
            if lo <= t <= hi:
                return c * g.subs(X, t)
        return sp.Integer(0)
    def Fc(t):
        t = R(t)
        return sum(c * sp.integrate(g, (X, lo, min(hi, t))) for lo, hi, g in pcs if t > lo)
    peak = max(c * g.subs(X, v) for lo, hi, g in pcs for v in (lo, hi, 0) if lo <= v <= hi)
    return c, f, Fc, peak, pcs

def check_DN(w, ref, got):
    sh, p, a, b, d = ref['sh'], ref['par'], ref['a'], ref['b'], ref['d']
    c, f, Fc, peak, pcs = dens(sh, p)
    rounds(f'{w} c', ro_has(got, 'Constant'), c)
    rounds(f'{w} area', ro(got, '$P(a<X\\le b)$'), Fc(b) - Fc(a))
    rounds(f'{w} peak', ro_has(got, 'Peak'), peak)
    strip = f(a) * R(d)
    exact_ = Fc(sp.Rational(str(a)) + R(d)) - Fc(a)
    rounds(f'{w} strip', ro(got, '$f_X(a)\\Delta$'), strip)
    rounds(f'{w} exact strip', ro(got, '$P(a<X\\le a+\\Delta)$'), exact_)
    # the note: a corner inside the strip or a jump at a, else the peak, else a thin strip
    brk = sorted({v for lo, hi, _ in pcs for v in (lo, hi)})
    A, D = R(a), R(d)
    corner = any(A < v < A + D for v in brk) or any(v == A and abs(f(a) - f(A + sp.Rational(1, 10 ** 9))) > sp.Rational(1, 10 ** 6) for v in brk)
    want = 'A corner in the strip' if corner else 'Common error' if peak > 1 else 'A thin strip'
    ok(w, any(hd.startswith(want) for hd in note_heads(got)), f'note {want!r} missing: {note_heads(got)}')

MO_G = {'x': X, 'x2': X ** 2, 'ab': sp.Abs(X), 'ex': sp.exp(X), 'cs': sp.cos(2 * sp.pi * X)}

def check_MO(w, ref, got):
    sh, p, g, t = ref['sh'], ref['par'], ref['g'], ref['t']
    c, f, Fc, peak, pcs = dens(sh, p)
    # integrate over the support, split at 0 so |x| is a polynomial on each piece
    def E(h):
        tot = 0
        for lo, hi, gg in pcs:
            cuts = [lo] + ([0] if lo < 0 < hi else []) + [hi]
            for u, v in zip(cuts, cuts[1:]):
                hh = h.subs(sp.Abs(X), X if u >= 0 else -X)
                tot += sp.integrate(hh * c * gg, (X, u, v))
        return tot
    EX, EX2 = E(X), E(X ** 2)
    rounds(f'{w} E[X]', ro(got, '$E[X]$'), EX)
    rounds(f'{w} Var', ro(got, '$\\operatorname{Var}[X]$'), EX2 - EX ** 2)
    if g == 'ind':
        Eg = 1 - Fc(t)
        gE = 1 if EX > R(t) else 0           # exact rationals; E = t is not above t
    else:
        Eg = E(MO_G[g])
        gE = MO_G[g].subs(X, EX)
    rounds(f'{w} E[g]', ro(got, '$E[g(X)]$'), Eg)
    rounds(f'{w} g(E)', ro(got, '$g(E[X])$'), gE)
    if g == 'ind':
        nt = note_by(got, 'A Bernoulli variable') or ''
        ok(w, bool(nt), f'no Bernoulli note: {note_heads(got)}')
        lo, hi = pcs[0][0], pcs[-1][1]
        if R(t) >= hi:
            ok(w, 'so $X>t$ never happens and $p=0$' in nt, f'p = 0 not said: {nt}')
        elif R(t) < lo:
            ok(w, 'so $X>t$ always happens and $p=1$' in nt, f'p = 1 not said: {nt}')

def check_FC(w, ref, got):
    fam, mode = ref['fam'], ref['mode']
    if fam == 'uni':
        a, b = F(ref['ua']), F(ref['ub'])
        S = lambda x: Fr(1) if x <= a else Fr(0) if x >= b else (b - x) / (b - a)
        Fd = lambda x: 1 - S(x)
        E, V = (a + b) / 2, (b - a) ** 2 / 12
    else:
        lam = mp.mpf(str(ref['lam']))
        S = lambda x: mp.mpf(1) if x <= 0 else mp.exp(-lam * mp.mpf(x.numerator) / x.denominator)
        Fd = lambda x: 1 - S(x)
        E, V = 1 / lam, 1 / lam ** 2
    if mode == 'shape':
        c, d = F(ref['c']), F(ref['d'])
        rounds(f'{w} E', ro(got, '$E[X]$'), E)
        rounds(f'{w} Var', ro(got, '$\\operatorname{Var}[X]$'), V)
        rounds(f'{w} sd', ro(got, '$\\sigma_X$'), mp.sqrt(to_mp(V)))
        rounds(f'{w} P(c<X<=d)', ro(got, '$P(c<X\\le d)$'), to_mp(Fd(d)) - to_mp(Fd(c)))
        return
    t, h = F(ref['t']), F(ref['h'])
    St, Sth, Sh = S(t), S(t + h), S(h)
    rounds(f'{w} P(X>t)', ro(got, '$P(X>t)$'), St)
    rounds(f'{w} P(X>t+h)', ro(got, '$P(X>t+h)$'), Sth)
    rounds(f'{w} P(X>h)', ro(got, '$P(X>h)$'), Sh)
    cond = ro(got, '$P(X>t+h\\mid X>t)$')
    heads = note_heads(got)
    if St == 0:
        ok(w, cond == '\\text{undefined}', f'conditional printed {cond} where P(X>t) = 0')
        ok(w, 'No condition to use' in heads, f'no undefined note: {heads}')
        return
    rounds(f'{w} conditional', cond, to_mp(Sth) / to_mp(St))
    if fam == 'exp':
        ok(w, 'Memoryless' in heads, f'no memoryless note: {heads}')
    else:
        same = Sth / St == Sh                    # exact fractions decide
        want = 'Equal here' if same else 'The uniform remembers'
        ok(w, want in heads, f'note {want!r} missing (sides {Sth / St}, {Sh}): {heads}')

# ---- the Gaussian table and the standard normal, rebuilt from math.erfc
def phi_float(z):
    return 0.5 * math.erfc(-z / math.sqrt(2))

def table(z100):
    """Φ(z100/100) from the table, z100 in 0..299: four decimals below 2, five from 2."""
    q = Decimal('0.0001') if z100 < 200 else Decimal('0.00001')
    return Fr(Decimal(repr(phi_float(z100 / 100))).quantize(q, rounding=ROUND_HALF_UP))

def tab_phi(z100):
    """Φ at a rounded z from the table, using Φ(-z) = 1 - Φ(z); None beyond the table."""
    if abs(z100) >= 300:
        return None
    return table(z100) if z100 >= 0 else 1 - table(-z100)

def round01(z):
    """z rounded to the 0.01 grid, half away from zero, in hundredths."""
    n = z * 100
    s = -1 if n < 0 else 1
    return s * math.floor(abs(n) + Fr(1, 2))

def mp_q(z):
    """Q(z) = P(Z > z) = erfc(z/sqrt 2)/2 for z >= 0, to 50 digits at any size."""
    if z == math.inf:
        return mp.mpf(0)
    return mp.erfc((mp.mpf(z.numerator) / z.denominator) / mp.sqrt(2)) / 2

def mp_int(za, zb):
    """P(za < Z <= zb), as a difference of tails on the side that keeps its figures."""
    if za >= zb:
        return mp.mpf(0)
    if za != -math.inf and za >= 0:
        return mp_q(za) - mp_q(zb)
    if zb != math.inf and zb <= 0:
        return mp_q(-zb) - (mp_q(-za) if za != -math.inf else 0)
    return 1 - (mp_q(-za) if za != -math.inf else 0) - mp_q(zb)

def check_GS(w, ref, got):
    ev, mu, sg = ref['ev'], F(ref['mu']), F(ref['sg'])
    zx = lambda x: (F(x) - mu) / sg
    if ev == 'int':
        za, zb = zx(ref['a']), zx(ref['b'])
        P = mp_int(za, zb)
        ra, rb = round01(za), round01(zb)
        if ra == rb:
            T = Fr(0)
        elif abs(ra) < 300 and abs(rb) < 300:
            T = tab_phi(rb) - tab_phi(ra)
        else:
            T = mp_int(Fr(ra, 100), Fr(rb, 100))
        moved = za * 100 != ra or zb * 100 != rb
    elif ev == 'tail':
        zc = zx(ref['c'])
        P = mp_int(zc, math.inf)
        rc = round01(zc)
        T = 1 - tab_phi(rc) if abs(rc) < 300 else mp_int(Fr(rc, 100), math.inf)
        moved = zc * 100 != rc
    else:
        k = F(ref['k'])
        P = 2 * mp_int(k, math.inf) if k else mp.mpf(1)
        rk = round01(k)
        T = 2 * (1 - tab_phi(rk)) if rk < 300 else 2 * mp_int(Fr(rk, 100), math.inf)
        moved = False
    tp, ep = ro_has(got, 'from the table'), ro_has(got, 'from erfc')
    if isinstance(T, Fr):
        # a table answer is exact arithmetic on table entries
        try:
            parse(tp)                  # a readable number first
            ok(w, Fr(Decimal(tp)) == T, f'table answer {tp}, reference {T} = {float(T)}')
        except (ValueError, TypeError, ArithmeticError) as x:
            ok(w, False, f'table answer unreadable {tp!r}: {x}')
    else:
        rounds(f'{w} table (erfc beyond the table)', tp, T)
    rounds(f'{w} erfc', ep, P)
    ok(w, P == 0 or not re.fullmatch(r'0(\.0+)?', (ep or '').strip()), f'a positive probability printed as {ep}')
    heads = note_heads(got)
    if ev != 'int' or not isinstance(T, Fr):
        # Q is stated in the one note, whatever its head
        nt = ' '.join(t for _, t in got['notes'])
        ok(w, 'Q(z)=P(Z>z)' in nt, f'Q(z) = P(Z > z) not stated: {heads}')
    if moved:
        ok(w, 'Rounding moves the event' in heads, f'no rounding note: {heads}')

CHECK = dict(AR=check_AR, CF=check_CF, DN=check_DN, MO=check_MO, FC=check_FC, GS=check_GS)

# 200 points for erfc: 100 from -6 to 6, 100 in the tail from 6 to 26
ERFC_X = [-6 + 12 * i / 99 for i in range(100)] + [6 + 20 * (i + 1) / 100 for i in range(100)]

def main():
    if not os.path.exists(DIST):
        raise SystemExit(f'FAIL  {DIST} is missing; run node build.js')
    if os.path.getmtime(DIST) < os.path.getmtime(SRC):
        raise SystemExit('FAIL  dist/ is older than build/src/75_labs_m4.js; run node build.js')
    tmp = tempfile.mkdtemp()
    try:
        drv, rq = os.path.join(tmp, 'drive.js'), os.path.join(tmp, 'states.json')
        with open(drv, 'w') as fh:
            fh.write(DRIVER)
        with open(rq, 'w') as fh:
            json.dump(dict(dist=DIST, states=[dict(lab=l, steps=s) for l, s, _ in STATES], erfc=ERFC_X), fh)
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
    # erfc against math.erfc, relative error below 1e-7
    worst = 0.0
    for x, v in zip(ERFC_X, res['erfc']):
        e = math.erfc(x)
        rel = abs(v - e) / e
        worst = max(worst, rel)
        ok(f'erfc({x:.4g})', rel < 1e-7, f'lab {v!r}, math.erfc {e!r}, relative error {rel:.3g}')
    ok('erfc', len(res['erfc']) == 200, f'{len(res["erfc"])} erfc values for 200 points')
    print('states: ' + ', '.join(f'{k} {v}' for k, v in per.items()) + f' · erfc worst relative error {worst:.2e}'
          + f' · checks: {NCHK[0]}')
    for f_ in FAIL[:40]:
        print('FAIL  ' + f_)
    if len(FAIL) > 40:
        print(f'… and {len(FAIL) - 40} more')
    print(f'{NCHK[0] - len(FAIL)} passed, {len(FAIL)} failed')
    if FAIL or NCHK[0] == 0:
        raise SystemExit(1)
    print('ALL OK')

if __name__ == '__main__':
    main()
