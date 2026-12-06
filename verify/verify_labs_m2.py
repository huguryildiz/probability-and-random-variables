"""Check the Module 2 laboratories (TR, CN, BI) against independent references.

The laboratories are driven in the built page (dist/) through Playwright, the
way a reader drives them: each slider is set and fires its input event, each
segmented button is clicked. The printed readouts and equations are read back
as the TeX that KaTeX typeset, and every number is compared with a reference
computed here from the definitions, with exact fractions and math.comb.

A printed decimal must round to the reference at its printed precision; a
decimal printed with fewer than four significant figures claims to be exact
and must equal the reference. Counts must match exactly.

Run from verify/ after `node build.js`:  ../.venv/bin/python verify_labs_m2.py
Exits with status 1 on any mismatch, unreadable readout, or page error.
"""
import json, math, os, re, shutil, subprocess, sys, tempfile
from decimal import Decimal
from fractions import Fraction as Fr
from math import comb, perm, factorial

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BUILD = os.path.join(ROOT, 'build')
DIST = os.path.join(ROOT, 'dist', 'Probability_and_Random_Variables.html')
SRC = os.path.join(BUILD, 'src', '73_labs_m2.js')

# ---------------------------------------------------------------------------
# The page driver: sets each requested state and reads back the printed TeX.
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
          if (Math.abs(+el.value - val) > 1e-12) return { error: `slider ${key} holds ${el.value}, not ${val}` };
          el.dispatchEvent(new Event('input', { bubbles: true }));
        }
      }
      // text of an element with each formula replaced by $its TeX source$
      const tex = el => {
        if (!el) return null;
        const c = el.cloneNode(true);
        c.querySelectorAll('.eq-label').forEach(x => x.remove());
        c.querySelectorAll('.katex').forEach(k => {
          const a = k.querySelector('annotation[encoding="application/x-tex"]');
          k.replaceWith(document.createTextNode(a ? '$' + a.textContent + '$' : '[[no TeX source]]'));
        });
        return c.textContent.replace(/\s+/g, ' ').trim();
      };
      const svg = root.querySelector('.plots svg');
      const chips = svg ? [...svg.querySelectorAll('rect[rx="5"]')] : [];
      return {
        ro: [...root.querySelectorAll('.ro > div')].map(d => [tex(d.querySelector('dt')), tex(d.querySelector('dd'))]),
        eqs: [...root.querySelectorAll('.derive .eq')].map(e => [(e.querySelector('.eq-label') || {}).textContent || '', tex(e)]),
        notes: [...root.querySelectorAll('.derive .note')].map(tex),
        chips: chips.length,
        hiChips: chips.filter(r => r.getAttribute('stroke') === PLOT.COL.h).length,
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
# Bookkeeping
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

NUM = r'(\d+(?:\.\d+)?)(?:\\times10\^\{(-?\d+)\})?'
NUMNC = r'\d+(?:\.\d+)?(?:\\times10\^\{-?\d+\})?'   # the same, without groups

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
    except ValueError as x:
        return ok(where, False, str(x))
    # fewer than four figures claim an exact value; otherwise half a unit
    # of the last printed digit, with a hair of slack for float rounding
    if isinstance(ref, float):
        err = abs(float(v) - ref)
        good = err <= 1e-9 * abs(ref) if nd < 4 else err <= float(half) * (1 + 1e-9)
    else:
        ref = Fr(ref)
        err = abs(v - ref)
        good = err <= Fr(1, 10**9) * abs(ref) if nd < 4 else err <= half * (1 + Fr(1, 10**9))
    return ok(where, good, f'printed {s}, reference {float(ref):.12g}')

def integer(s):
    """An exact integer as printed, with {,} thousands groups."""
    t = s.replace('{,}', '').strip()
    if not re.fullmatch(r'\d+', t):
        raise ValueError(f'not a printed integer: {s!r}')
    return int(t)

def exact(where, s, ref):
    """Check a printed count against the exact reference."""
    try:
        return ok(where, integer(s) == ref, f'printed {s}, reference {ref}')
    except ValueError as x:
        return ok(where, False, str(x))

F = lambda x: Fr(str(x))          # a slider value as an exact fraction

# ---------------------------------------------------------------------------
# The control states
# ---------------------------------------------------------------------------
STATES = []                        # (lab, steps, reference payload)

def add(lab, steps, ref):
    STATES.append((lab, [list(x) for x in steps], ref))

# TR: N attempts, first p, factor r; edge states N=1, r=1, p near 0 and 1
for N, p, r in [(4, 0.3, 0.8), (1, 0.05, 0.5), (1, 0.95, 1), (6, 0.95, 0.5),
                (6, 0.05, 1), (3, 0.5, 0.75), (5, 0.37, 0.65), (2, 0.95, 0.95)]:
    add('TR', [('slider', 'N', N), ('slider', 'p', p), ('slider', 'r', r)], dict(N=N, p=p, r=r))

# CN: the whole grid of n, k and the three forms, k > n included
for form in ('rep', 'perm', 'comb'):
    for n in range(2, 13):
        for k in range(1, 9):
            add('CN', [('seg', 'form', form), ('slider', 'n', n), ('slider', 'k', k)], dict(form=form, n=n, k=k))

# BI counts: mode ties, n = 1 and 40, p near 0 and 1, k = 0 and k = n
for n, p, k in [(10, 0.3, 3), (1, 0.01, 0), (1, 0.99, 1), (40, 0.5, 20), (40, 0.01, 40),
                (40, 0.99, 0), (40, 0.99, 40), (10, 0.25, 2), (11, 0.25, 3), (3, 0.5, 1),
                (19, 0.05, 1), (7, 0.62, 7), (24, 0.13, 5)]:
    add('BI', [('seg', 'mode', 'pmf'), ('seg', 'shade', 'off'), ('slider', 'p', p),
               ('slider', 'n', n), ('slider', 'k', k)], dict(mode='pmf', n=n, p=p, k=k))

# BI smallest n: a sweep, edge states, and every state whose bound is an integer
target = {(0.3, 0.95), (0.01, 0.634), (0.01, 0.999), (0.99, 0.5), (0.5, 0.75), (0.1, 0.9),
          (0.01, 0.5), (0.5, 0.5), (0.2, 0.95)}
target |= {(p, t) for p in (0.01, 0.02, 0.05, 0.13, 0.37, 0.5, 0.77, 0.99)
           for t in (0.5, 0.634, 0.9, 0.95, 0.99, 0.999)}
for ph in range(1, 100):           # (1-p)^n = 1-t exactly, t on the 0.001 grid
    q, n = Fr(100 - ph, 100), 1
    while q ** n >= Fr(1, 1000):
        u = 1 - q ** n
        if u >= Fr(1, 2) and (u * 1000).denominator == 1:
            target.add((ph / 100, float(u)))
        n += 1
for p, t in sorted(target):
    add('BI', [('seg', 'mode', 'target'), ('slider', 'p', p), ('slider', 't', t)], dict(mode='target', p=p, t=t))

# ---------------------------------------------------------------------------
# References and comparisons, one function per laboratory
# ---------------------------------------------------------------------------
def check_TR(w, ref, got):
    N, p, r = ref['N'], F(ref['p']), F(ref['r'])
    alive, ps = Fr(1), []
    for k in range(1, N + 1):      # success first at attempt k, after k-1 failures
        q = p * r ** (k - 1)
        ps.append(alive * q)
        alive *= 1 - q
    ro = got['ro']
    if not ok(w, len(ro) == N + 2, f'{len(ro)} readouts, expected {N + 2}'):
        return
    for k in range(N):
        ok(w, f'first at }} {k+1}' in ro[k][0], f'readout {k} is {ro[k][0]}')
        rounds(f'{w} P(first at {k+1})', maths(ro[k][1]), ps[k])
    rounds(f'{w} P(within N)', maths(ro[N][1]), sum(ps))
    rounds(f'{w} P(all fail)', maths(ro[N + 1][1]), alive)
    # the leaves add to 1
    eq = got['eqs'][0][1]
    m = re.search(r'=([^=]+)\\end\{aligned\}', eq)
    ok(w, m is not None, f'no total in {eq}') and rounds(f'{w} leaves total', m.group(1), 1)
    # the identical-attempts note: (1-p)^N
    m = re.search(r'\(([\d.]+)\)\^\{(\d+)\}=([^$]+)\$', got['notes'][-1])
    if ok(w, m is not None, f'no (1-p)^N in note {got["notes"][-1]}'):
        rounds(f'{w} 1-p', m.group(1), 1 - p)
        exact(f'{w} N in note', m.group(2), N)
        rounds(f'{w} (1-p)^N', m.group(3), (1 - p) ** N)

def check_CN(w, ref, got):
    form, n, k = ref['form'], ref['n'], ref['k']
    pk = perm(n, k) if k <= n else 0
    ck = comb(n, k)                # 0 for k > n
    cnt = n ** k if form == 'rep' else pk if form == 'perm' else ck
    ro = got['ro']
    if not ok(w, len(ro) == 3, f'{len(ro)} readouts'):
        return
    if form == 'rep':
        exact(f'{w} n^k', maths(ro[0][1]), n ** k)
        exact(f'{w} (n)_k', maths(ro[1][1]), pk)
        rounds(f'{w} share', maths(ro[2][1]), Fr(pk, n ** k))
    else:
        exact(f'{w} (n)_k', maths(ro[0][1]), pk)
        exact(f'{w} C(n,k)', maths(ro[1][1]), ck)
        r = maths(ro[2][1])
        if k > n:
            ok(w, r == '\\text{undefined}', f'ratio printed {r} for k>n')
        else:
            m = re.fullmatch(r'(.+)=(\d+)!', r or '')
            ok(w, m is not None and integer(m.group(1)) == factorial(k) and int(m.group(2)) == k,
               f'ratio printed {r}, reference {factorial(k)}={k}!')
    # the derivation ends in the count
    eq = maths(got['eqs'][0][1])
    m = re.search(r'=([\d{},]+)(?:\\quad.*)?$', eq or '')
    ok(w, m is not None, f'no count in {eq}') and exact(f'{w} derived count', m.group(1), cnt)
    # the listed samples: one chip each, k! (or 1) of them marked
    if 0 < cnt <= 60:
        ok(w, got['chips'] == cnt, f'{got["chips"]} chips drawn, {cnt} samples')
        if form != 'rep':
            want = factorial(k) if form == 'perm' else 1
            ok(w, got['hiChips'] == want, f'{got["hiChips"]} chips marked, expected {want}')

def check_BI(w, ref, got):
    p = F(ref['p'])
    if ref['mode'] == 'pmf':
        n, k = ref['n'], ref['k']
        f = [comb(n, j) * p ** j * (1 - p) ** (n - j) for j in range(n + 1)]
        top = max(f)
        modes = [j for j in range(n + 1) if f[j] == top]
        ro = got['ro']
        if not ok(w, len(ro) == 5, f'{len(ro)} readouts'):
            return
        rounds(f'{w} P(K=k)', maths(ro[0][1]), f[k])
        rounds(f'{w} P(K>=1)', maths(ro[1][1]), 1 - f[0])
        rounds(f'{w} P(K<=k)', maths(ro[2][1]), sum(f[:k + 1]))
        md = [int(x) for x in re.split(r'\\ \\text\{and\}\\ ', maths(ro[3][1]))]
        ok(w, md == modes, f'most likely {md}, reference {modes}')
        rounds(f'{w} np', maths(ro[4][1]), n * p)
        # C(n,k) * p^k (1-p)^(n-k) = P(K=k)
        eq = maths(got['eqs'][0][1])
        m = re.search(r'=([\d{},]+)\\cdot(.+?)=([^=]+)$', eq or '')
        if comb(n, k) == 1:
            # a coefficient of 1 is left out: the line ends with the product itself
            m1 = re.search(r'\^\{\d+\}=([^=]+)$', eq or '')
            ok(w, m is None and m1 is not None, f'binomial line with coefficient 1 unreadable: {eq}')
            if m1:
                rounds(f'{w} P(K=k) in line', m1.group(1), f[k])
        elif ok(w, m is not None, f'binomial line unreadable: {eq}'):
            exact(f'{w} C(n,k)', m.group(1), comb(n, k))
            rounds(f'{w} p^k(1-p)^(n-k)', m.group(2), p ** k * (1 - p) ** (n - k))
            rounds(f'{w} P(K=k) in line', m.group(3), f[k])
        eq = maths(got['eqs'][1][1])
        rounds(f'{w} at-least-one line', eq.rsplit('=', 1)[-1], 1 - f[0])
        return
    t = F(ref['t'])
    ns = 1                         # smallest n with 1-(1-p)^n >= t, exactly
    while 1 - (1 - p) ** ns < t:
        ns += 1
    ro = got['ro']
    if not ok(w, len(ro) == 3, f'{len(ro)} readouts'):
        return
    exact(f'{w} smallest n', maths(ro[0][1]), ns)
    at = maths(ro[1][1])
    rounds(f'{w} P at n', at, 1 - (1 - p) ** ns)
    ok(w, parse(at)[0] >= t, f'printed P at n {at} is below t={ref["t"]}')
    before = maths(ro[2][1])
    if ns > 1:
        rounds(f'{w} P at n-1', before, 1 - (1 - p) ** (ns - 1))
        ok(w, parse(before)[0] < t, f'printed P at n-1 {before} is not below t={ref["t"]}')
    else:
        ok(w, before == '\\text{no trial}', f'P at n-1 printed {before} for n=1')
    # n* = ceil(ln(1-t)/ln(1-p)) = ceil(shown bound) = n
    eq = maths(got['eqs'][0][1])
    m = re.search(r'\\ln ([\d.]+)\}\{\\ln ([\d.]+)\}.*\\lceil ([^\\]+)\\rceil=(\d+)$', eq or '')
    if ok(w, m is not None, f'ceiling line unreadable: {eq}'):
        rounds(f'{w} 1-t', m.group(1), 1 - t)
        rounds(f'{w} 1-p', m.group(2), 1 - p)
        shown, n_eq = m.group(3), int(m.group(4))
        ok(w, n_eq == ns, f'ceiling line gives n={n_eq}, reference {ns}')
        v = parse(shown)[0]
        if v.denominator == 1:
            # an integer bound is claimed exact: (1-p)^v = 1-t
            ok(w, (1 - p) ** int(v) == 1 - t and max(1, int(v)) == ns,
               f'bound printed as the integer {shown}, which is not exact')
        else:
            rounds(f'{w} bound', shown, math.log(1 - ref['t']) / math.log(1 - ref['p']))
            ok(w, max(1, math.ceil(v)) == ns, f'ceil({shown}) is {math.ceil(v)}, but n={ns}')
    # the check at n and n-1, printed values against t
    chk = maths(got['eqs'][1][1])
    rows = re.findall(r'1-\(([\d.]+)\)\^\{(\d+)\}&?=(' + NUMNC + r')(\\ge |<)([\d.]+)', chk or '')
    if ok(w, len(rows) == (2 if ns > 1 else 1), f'check lines unreadable: {chk}'):
        for base, m_, val, rel, tt in rows:
            m_ = int(m_)
            rounds(f'{w} check at {m_}', val, 1 - (1 - p) ** m_)
            rounds(f'{w} t in check', tt, t)
            pv = parse(val)[0]
            ok(w, (pv >= parse(tt)[0]) if rel != '<' else (pv < parse(tt)[0]),
               f'printed {val} {rel} {tt} is false')

CHECK = dict(TR=check_TR, CN=check_CN, BI=check_BI)

# ---------------------------------------------------------------------------
# Run
# ---------------------------------------------------------------------------
def main():
    if not os.path.exists(DIST):
        raise SystemExit(f'FAIL  {DIST} is missing; run node build.js')
    if os.path.getmtime(DIST) < os.path.getmtime(SRC):
        raise SystemExit('FAIL  dist/ is older than build/src/73_labs_m2.js; run node build.js')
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
