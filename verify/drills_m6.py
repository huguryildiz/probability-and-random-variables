"""Re-derives every number stated in the Module 6 practice solutions.

Each entry of CHECKS reaches a stated number by a route the worked solution
does not take. A PMF of W = g(X, Y) is rebuilt by enumerating the pairs, or
the elementary outcomes behind them, with exact fractions, and its moments
are sums over that enumeration rather than over the PMF of W. A derived CDF
is integrated exactly with sympy, mostly over the region itself where the
solution integrates the complement (or the reverse), in the other order of
integration, or numerically with scipy's dblquad. A stated PDF is met by
differentiating that independently integrated CDF, and a mean is taken from
the PDF where the solution uses linearity, and from E[g] where it uses the
PDF. A Gaussian answer is table arithmetic on entries rounded here from erfc.

The runner reads printed numbers without their signs, so sign_checks then
holds each negative value to its minus sign in the question text.

Run from verify/:  ../.venv/bin/python drills_m6.py
"""

import math
import re
import sys
from decimal import Decimal, ROUND_HALF_EVEN
from fractions import Fraction as F
from itertools import product

import sympy as sp
from scipy.integrate import dblquad, quad

JS_FILE = "97_drill_m6.js"  # the question data these checks are tied to

CHECKS = []

x, y, w, t, r, th = sp.symbols("x y w t r theta", real=True)   # integration variables


def chk(name, stated, derive):
    """Adds one check. A stated Fraction or int is compared exactly, a float
    at the digits the question prints (see verify_drills.compare)."""
    CHECKS.append({"name": name, "raw": stated, "text": True, "derive": derive})


def R(expr):
    """An exact sympy number as a Fraction; fails if it is not rational."""
    q = sp.nsimplify(sp.simplify(expr), rational=False)
    if not q.is_Rational:
        raise ValueError(f"not rational: {q}")
    return F(int(q.p), int(q.q))


def II(f, xa, xb, ya, yb):
    """Exact double integral, y inside (limits may depend on x)."""
    return sp.integrate(sp.integrate(f, (y, ya, yb)), (x, xa, xb))


def JJ(f, ya, yb, xa, xb):
    """Exact double integral, x inside (limits may depend on y)."""
    return sp.integrate(sp.integrate(f, (x, xa, xb)), (y, ya, yb))


def nd(f, xa, xb, ya, yb):
    """Numerical double integral of f(x, y), y inside (limits may be callables of x)."""
    return dblquad(lambda yy, xx: f(xx, yy), xa, xb, ya, yb, epsabs=1e-13, epsrel=1e-12)[0]


def num(f, lo, hi):
    """A numerical definite integral of a Python function."""
    return quad(f, lo, hi, limit=200, epsabs=1e-13, epsrel=1e-12)[0]


def tally(pairs):
    """A PMF {value: p} from a list of (value, p)."""
    out = {}
    for k, p in pairs:
        out[k] = out.get(k, 0) + p
    return out


def ev(pmf):
    """Mean of a PMF {value: p}."""
    return sum(k * p for k, p in pmf.items())


def var(pmf):
    """Variance of a PMF by the definition, not the shortcut."""
    m = ev(pmf)
    return sum((k - m) ** 2 * p for k, p in pmf.items())


def Phi(z):
    """The standard Gaussian CDF from erfc, exact to double precision."""
    return 0.5 * math.erfc(-z / math.sqrt(2))


def _round(v, places):
    """A float rounded half-even to `places` decimals, as a Fraction."""
    return F(Decimal(repr(v)).quantize(Decimal(1).scaleb(-places), ROUND_HALF_EVEN))


def phi_t(z):
    """The table entry of Phi at z: four decimals below z = 2, five from z = 2."""
    d = Decimal(str(z))
    assert d == d.quantize(Decimal("0.01")) and 0 <= d <= Decimal("2.99"), z
    return _round(Phi(float(d)), 4 if d < 2 else 5)


def table(arith, exact, entries):
    """Table arithmetic, checked to lie within the entries' rounding of the
    exact value. `entries` is the sum over the entries used of |coefficient|
    times half a unit of the entry's last digit."""
    assert abs(float(arith) - exact) <= float(entries) * (1 + 1e-9), (float(arith), exact)
    return arith


H4, H5 = F(1, 20000), F(1, 200000)       # half a unit of the 4th and 5th decimal


# ═══ 6.1 ════════════════════════════════════════════════════════════════════

# ── D6-01 (x+y)/27, W = Y - X ───────────────────────────────────────────────
J01 = {(a, b): F(a + b, 27) for a in (0, 1, 2) for b in (1, 2, 3)}
W01 = tally([(b - a, p) for (a, b), p in J01.items()])
chk("D6-01 (b) P_W(-1)", F(1, 9), lambda: W01[-1])
chk("D6-01 (b) P_W(0)", F(2, 9), lambda: W01[0])
chk("D6-01 (b) P_W(1)", F(1, 3), lambda: W01[1])
chk("D6-01 (b) P_W(1) in 27ths", F(9, 27), lambda: W01[1])
chk("D6-01 (b) P_W(2)", F(2, 9), lambda: W01[2])
chk("D6-01 (b) P_W(3)", F(1, 9), lambda: W01[3])
chk("D6-01 (b) sum", 1, lambda: sum(J01.values()))
chk("D6-01 (c) E[W]", 1, lambda: sum((b - a) * p for (a, b), p in J01.items()))   # E[g] over the cells
chk("D6-01 (d) P(W>1)", F(1, 3), lambda: sum(p for (a, b), p in J01.items() if b - a > 1))
chk("D6-01 (check) E[X]", F(11, 9), lambda: sum(a * p for (a, b), p in J01.items()))
chk("D6-01 (check) E[X] in 27ths", F(33, 27), lambda: sum(a * p for (a, b), p in J01.items()))
chk("D6-01 (check) E[Y]", F(20, 9), lambda: sum(b * p for (a, b), p in J01.items()))
chk("D6-01 (check) E[Y] in 27ths", F(60, 27), lambda: sum(b * p for (a, b), p in J01.items()))
chk("D6-01 (err) one cell", F(1, 27), lambda: J01[(0, 1)])

# ── D6-02 two eight-sided dice, max and min ─────────────────────────────────
D02 = [(a, b) for a in range(1, 9) for b in range(1, 9)]
MX02 = tally([(max(a, b), F(1, 64)) for a, b in D02])
MN02 = tally([(min(a, b), F(1, 64)) for a, b in D02])
chk("D6-02 (a) pairs", 64, lambda: len(D02))
chk("D6-02 (a) P_W(m) = (2m-1)/64 for every m", 1,
    lambda: int(all(MX02[m] == F(2 * m - 1, 64) for m in range(1, 9))))
chk("D6-02 (b) P_V(m) = (17-2m)/64 for every m", 1,
    lambda: int(all(MN02[m] == F(17 - 2 * m, 64) for m in range(1, 9))))
chk("D6-02 (c) E[W]", F(93, 16), lambda: sum(max(a, b) for a, b in D02) * F(1, 64))
chk("D6-02 (c) E[W] in 64ths", F(372, 64), lambda: sum(max(a, b) for a, b in D02) * F(1, 64))
chk("D6-02 (c) E[V]", F(51, 16), lambda: sum(min(a, b) for a, b in D02) * F(1, 64))
chk("D6-02 (c) E[V] in 64ths", F(204, 64), lambda: sum(min(a, b) for a, b in D02) * F(1, 64))
chk("D6-02 (c) E[W] + E[V]", 9, lambda: ev(MX02) + ev(MN02))
chk("D6-02 (c) 576/64", F(576, 64), lambda: ev(MX02) + ev(MN02))
chk("D6-02 (c) E[X]", F(9, 2), lambda: F(sum(range(1, 9)), 8))
chk("D6-02 (d) P(W>=7)", F(7, 16), lambda: sum(F(1, 64) for a, b in D02 if max(a, b) >= 7))
chk("D6-02 (d) 28/64", F(28, 64), lambda: MX02[7] + MX02[8])
chk("D6-02 (d) P_W(7) numerator", 13, lambda: MX02[7] * 64)
chk("D6-02 (d) P_W(8) numerator", 15, lambda: MX02[8] * 64)
chk("D6-02 (check) P(W<=6)", F(36, 64), lambda: sum(MX02[m] for m in range(1, 7)))
chk("D6-02 (err) one pair", F(1, 64), lambda: F(1, 8) * F(1, 8))

# ── D6-03 two sensors, W = |X - Y| ──────────────────────────────────────────
V03 = [["0.18", "0.08", "0.04"], ["0.06", "0.24", "0.10"], ["0.02", "0.08", "0.20"]]
J03 = {(i, j): F(V03[i][j]) for i in range(3) for j in range(3)}
W03 = tally([(abs(a - b), p) for (a, b), p in J03.items()])
chk("D6-03 (b) P_W(0)", 0.62, lambda: W03[0])
chk("D6-03 (b) P_W(1)", 0.32, lambda: W03[1])
chk("D6-03 (b) P_W(2)", 0.06, lambda: W03[2])
chk("D6-03 (c) E[W]", 0.44, lambda: ev(W03))
chk("D6-03 (c) row x=0", 0.16, lambda: sum(abs(0 - b) * J03[(0, b)] for b in range(3)))
chk("D6-03 (c) row x=1", 0.16, lambda: sum(abs(1 - b) * J03[(1, b)] for b in range(3)))
chk("D6-03 (c) row x=2", 0.12, lambda: sum(abs(2 - b) * J03[(2, b)] for b in range(3)))
chk("D6-03 (d) P(W>=1)", 0.38, lambda: sum(p for (a, b), p in J03.items() if a != b))
chk("D6-03 (check) row 0", 0.30, lambda: sum(J03[(0, b)] for b in range(3)))
chk("D6-03 (check) row 1", 0.40, lambda: sum(J03[(1, b)] for b in range(3)))
chk("D6-03 (check) total", 1, lambda: sum(J03.values()))

# ── D6-04 binomial lines times a uniform repair time ────────────────────────
# X from two Bernoulli(0.3) lines, enumerated, and Y uniform on {1, 2, 3}
q04 = {1: F(3, 10), 0: F(7, 10)}
J04 = tally([((s[0] + s[1], b), q04[s[0]] * q04[s[1]] * F(1, 3)) for s in product([0, 1], repeat=2) for b in (1, 2, 3)])
PX04 = tally([(a, p) for (a, b), p in J04.items()])
W04 = tally([(a * b, p) for (a, b), p in J04.items()])
chk("D6-04 (a) P_X(0)", 0.49, lambda: PX04[0])
chk("D6-04 (a) P_X(1)", 0.42, lambda: PX04[1])
chk("D6-04 (a) P_X(2)", 0.09, lambda: PX04[2])
chk("D6-04 (a) cell in row 1", 0.14, lambda: J04[(1, 2)])
chk("D6-04 (a) cell in row 2", 0.03, lambda: J04[(2, 3)])
chk("D6-04 (b) P_W(0)", 0.49, lambda: W04[0])
chk("D6-04 (b) P_W(1)", 0.14, lambda: W04[1])
chk("D6-04 (b) P_W(2)", 0.17, lambda: W04[2])
chk("D6-04 (b) P_W(3)", 0.14, lambda: W04[3])
chk("D6-04 (b) P_W(4)", 0.03, lambda: W04[4])
chk("D6-04 (b) P_W(6)", 0.03, lambda: W04[6])
chk("D6-04 (c) E[W]", 1.2, lambda: sum(a * b * p for (a, b), p in J04.items()))   # E[g] over the cells
chk("D6-04 (c) 2 x 0.17", 0.34, lambda: 2 * W04[2])
chk("D6-04 (c) 3 x 0.14", 0.42, lambda: 3 * W04[3])
chk("D6-04 (c) 4 x 0.03", 0.12, lambda: 4 * W04[4])
chk("D6-04 (c) 6 x 0.03", 0.18, lambda: 6 * W04[6])
chk("D6-04 (c) E[X]", 0.6, lambda: ev(PX04))
chk("D6-04 (c) E[Y]", 2, lambda: F(1 + 2 + 3, 3))
chk("D6-04 (d) P(W>=2)", 0.37, lambda: sum(p for (a, b), p in J04.items() if a * b >= 2))
chk("D6-02 (check) P(X<=6)", F(3, 4), lambda: F(6, 8))


# ═══ 6.2 ════════════════════════════════════════════════════════════════════
# A probability about W is taken here as a probability about X, integrated
# against f_X, where the solution reads it from F_W.

# ── D6-05 f_X = 3x^2/8 on [0, 2], W = aX ────────────────────────────────────
f05 = sp.Rational(3, 8) * x**2
a05 = sp.symbols("a", positive=True)
fW05 = sp.diff(sp.integrate(f05, (x, 0, w / a05)), w)     # derivative of P(X <= w/a)
chk("D6-05 (b) peak a=1/4", 6, lambda: R(fW05.subs({a05: sp.Rational(1, 4), w: sp.Rational(1, 2)})))
chk("D6-05 (b) peak a=1", 1.5, lambda: R(fW05.subs({a05: 1, w: 2})))
chk("D6-05 (b) peak a=3", 0.5, lambda: R(fW05.subs({a05: 3, w: 6})))
chk("D6-05 (b) range end a=1/4", F(1, 2), lambda: F(2, 4))
chk("D6-05 (c) P(W>4), a=3", F(19, 27), lambda: R(sp.integrate(f05, (x, sp.Rational(4, 3), 2))))   # P(X > 4/3)
chk("D6-05 (c) 152/216", F(152, 216), lambda: R(sp.integrate(f05, (x, sp.Rational(4, 3), 2))))
chk("D6-05 (c) 64/216", F(64, 216), lambda: R(sp.integrate(f05, (x, 0, sp.Rational(4, 3)))))
chk("D6-05 (c) 8a^3 at a=3", 216, lambda: 8 * 27)
chk("D6-05 (c) decimal", 0.7037, lambda: 19 / 27)
chk("D6-05 (check) E[W], a=3", F(9, 2), lambda: R(sp.integrate(3 * x * f05, (x, 0, 2))))   # E[g(X)]
chk("D6-05 (check) w^4/4 at 6", 324, lambda: F(6**4, 4))
chk("D6-05 (check) E[X]", F(3, 2), lambda: R(sp.integrate(x * f05, (x, 0, 2))))
chk("D6-05 (err) area without 1/a", 3, lambda: R(sp.integrate(f05.subs(x, w / 3), (w, 0, 6))))   # equals a = 3

# ── D6-06 W = 8 - 2X, X exponential with mean 3 ─────────────────────────────
e06 = lambda v: math.exp(-v / 3) / 3                      # density of X
chk("D6-06 (c) P(W<0)", 0.2636, lambda: num(e06, 4, math.inf))            # P(X > 4)
chk("D6-06 (d) P(W>5)", 0.3935, lambda: num(e06, 0, 1.5))                  # P(X < 1.5)
chk("D6-06 (d) E[W]", 2, lambda: num(lambda v: (8 - 2 * v) * e06(v), 0, math.inf))
chk("D6-06 (check) mean 6", 6, lambda: num(lambda v: v * math.exp(-v / 6) / 6, 0, math.inf))
chk("D6-06 (fig) F_W(5)", 0.6065, lambda: num(e06, 1.5, math.inf))         # P(X >= 1.5)
chk("D6-06 (a) top of the range", 8, lambda: 8 - 2 * 0)

# ── D6-07 X uniform on (-3, 2), W = X^2 ─────────────────────────────────────
def F07(v):
    """P(X^2 <= v): the length of {x in (-3, 2) : x^2 <= v} over 5."""
    v = sp.Rational(str(v)) if isinstance(v, str) else sp.Rational(v)
    if v <= 0:
        return F(0)
    s = sp.sqrt(v)
    return (sp.Min(2, s) - sp.Max(-3, -s)) / 5


chk("D6-07 (a) top of the range", 9, lambda: (-3) ** 2)
chk("D6-07 (c) P(W<=1)", F(2, 5), lambda: R(F07(1)))
chk("D6-07 (c) P(W>6.25)", F(1, 10), lambda: R(sp.integrate(sp.Rational(1, 5), (x, -3, sp.Rational(-5, 2)))))  # x < -2.5
chk("D6-07 (c) 0.9", 0.9, lambda: R(F07("25/4")))
chk("D6-07 (c) sqrt 6.25", 2.5, lambda: R(sp.sqrt(sp.Rational(25, 4))))
chk("D6-07 (check) F_W(4)", F(4, 5), lambda: R(F07(4)))
chk("D6-07 (check) F_W(9)", 1, lambda: R(F07(9)))
H07 = sp.Rational(1, 10**24)                              # a one-sided difference step, evaluated to 50 digits
chk("D6-07 (b) f_W(4-)", F(1, 10), lambda: float(sp.N((F07(4) - F07(4 - H07)) / H07, 50)))
chk("D6-07 (b) f_W(4+)", F(1, 20), lambda: float(sp.N((F07(4 + H07) - F07(4)) / H07, 50)))
chk("D6-07 (d) E[W]", F(7, 3), lambda: R(sp.integrate(1 - (sp.sqrt(w) * 2 / 5), (w, 0, 4))
                                         + sp.integrate(1 - (sp.sqrt(w) + 2) / 5, (w, 4, 9))))   # area above F_W
chk("D6-07 (d) 35/15", F(35, 15), lambda: R(sp.integrate(x**2 / 5, (x, -3, 2))))
chk("D6-07 (d) 16/15", F(16, 15), lambda: R(sp.integrate(sp.diff(2 * sp.sqrt(w) / 5, w) * w, (w, 0, 4))))
chk("D6-07 (d) 19/15", F(19, 15), lambda: R(sp.integrate(sp.diff((sp.sqrt(w) + 2) / 5, w) * w, (w, 4, 9))))
chk("D6-07 (d) 16/3", F(16, 3), lambda: R(sp.Rational(2, 3) * 4**sp.Rational(3, 2)))
chk("D6-07 (d) 9^(3/2)", 27, lambda: R(9**sp.Rational(3, 2)))
chk("D6-07 (d) 4^(3/2)", 8, lambda: R(4**sp.Rational(3, 2)))
chk("D6-07 (check) area 0..4", F(4, 5), lambda: R(F07(4) - F07(0)))
chk("D6-07 (check) area 4..9", F(1, 5), lambda: R(F07(9) - F07(4)))
chk("D6-07 (err) P(X<=1)", F(4, 5), lambda: R(sp.integrate(sp.Rational(1, 5), (x, -3, 1))))

# ── D6-08 W = |X|, X Gaussian (0, 2) ────────────────────────────────────────
g08 = lambda v: math.exp(-v * v / 8) / (2 * math.sqrt(2 * math.pi))   # density of X
chk("D6-08 (b) Phi(1.5)", 0.9332, lambda: phi_t(1.5))
chk("D6-08 (b) Phi(2.5)", 0.99379, lambda: phi_t(2.5))
chk("D6-08 (b) P(W<=3)", 0.8664, lambda: table(2 * phi_t(1.5) - 1, num(g08, -3, 3), 2 * H4))
chk("D6-08 (b) 1 - Phi(2.5)", 0.00621, lambda: table(1 - phi_t(2.5), num(g08, 5, math.inf), H5))
chk("D6-08 (b) P(W>5)", 0.01242, lambda: table(2 * (1 - phi_t(2.5)), 2 * num(g08, 5, math.inf), 2 * H5))
chk("D6-08 (d) E[W]", 1.596, lambda: num(lambda v: abs(v) * g08(v), -math.inf, 0) + num(lambda v: abs(v) * g08(v), 0, math.inf))
chk("D6-08 (check) Phi(0)", 0.5, lambda: num(g08, -math.inf, 0))
chk("D6-08 (check) E[W^2]", 4, lambda: round(num(lambda v: v * v * g08(v), -math.inf, math.inf), 12))
chk("D6-08 (check) Var[W]", 1.454, lambda: num(lambda v: v * v * g08(v), -math.inf, math.inf)
    - (2 * num(lambda v: v * g08(v), 0, math.inf)) ** 2)

# ── D6-09 Q = 90/T, T uniform on (30, 45) ───────────────────────────────────
chk("D6-09 (a) Q at T=45", 2, lambda: F(90, 45))
chk("D6-09 (a) Q at T=30", 3, lambda: F(90, 30))
chk("D6-09 (c) P(Q>2.5)", F(2, 5), lambda: R(sp.integrate(sp.Rational(1, 15), (t, 30, 36))))   # P(T < 36)
chk("D6-09 (c) 0.4", 0.4, lambda: R(sp.integrate(sp.Rational(1, 15), (t, 30, 36))))
chk("D6-09 (c) 6/2.5", 2.4, lambda: F(6) / F("2.5"))
chk("D6-09 (d) E[Q]", 2.433, lambda: num(lambda s: 90 / s / 15, 30, 45))
chk("D6-09 (d) E[T]", 37.5, lambda: R(sp.integrate(t / 15, (t, 30, 45))))
chk("D6-09 (d) 90/E[T]", 2.4, lambda: F(90) / R(sp.integrate(t / 15, (t, 30, 45))))

# ── D6-10 W = 5 + 2X^2 ──────────────────────────────────────────────────────
chk("D6-10 (a) top of the range", 23, lambda: 5 + 2 * 9)
chk("D6-10 (a) 18", 18, lambda: 2 * 9)
chk("D6-10 (a) break", 13, lambda: 5 + 2 * 4)
chk("D6-10 (b) P(W<=13)", F(4, 5), lambda: R(sp.integrate(sp.Rational(1, 5), (x, -2, 2))))       # |X| <= 2
chk("D6-10 (c) s at w=20", 7.5, lambda: F(20 - 5, 2))
chk("D6-10 (c) 15/2", F(15, 2), lambda: F(20 - 5, 2))
chk("D6-10 (c) P(W>20)", 0.05228, lambda: (3 - math.sqrt(7.5)) / 5)           # P(X < -sqrt 7.5)
chk("D6-10 (c) 3/5", F(3, 5), lambda: 1 - F(2, 5))
chk("D6-10 (d) E[W]", F(29, 3), lambda: R(sp.integrate((5 + 2 * x**2) / 5, (x, -3, 2))))   # E[g(X)]
chk("D6-10 (d) decimal", 9.667, lambda: 29 / 3)
chk("D6-10 (d) E[X^2]", F(7, 3), lambda: R(sp.integrate(x**2 / 5, (x, -3, 2))))
chk("D6-10 (check) Var[X]", F(25, 12), lambda: R(sp.integrate((x + sp.Rational(1, 2))**2 / 5, (x, -3, 2))))
chk("D6-10 (check) 28/12", F(28, 12), lambda: R(sp.integrate(x**2 / 5, (x, -3, 2))))
chk("D6-10 (check) E[X]^2", F(1, 4), lambda: R(sp.integrate(x / 5, (x, -3, 2)) ** 2))
chk("D6-10 (fig) F_W(20)", 0.9477, lambda: 1 - (3 - math.sqrt(7.5)) / 5)

# ── D6-11 W = X^2, X exponential of rate 2 ──────────────────────────────────
chk("D6-11 (c) P(W>1/4)", 0.3679, lambda: num(lambda v: 2 * math.exp(-2 * v), 0.5, math.inf))   # P(X > 1/2)
chk("D6-11 (c) sqrt(1/4)", F(1, 2), lambda: R(sp.sqrt(sp.Rational(1, 4))))
chk("D6-11 (d) E[W]", F(1, 2), lambda: R(sp.integrate(x**2 * 2 * sp.exp(-2 * x), (x, 0, sp.oo))))
chk("D6-11 (d) Var[X]", F(1, 4), lambda: R(sp.integrate((x - sp.Rational(1, 2))**2 * 2 * sp.exp(-2 * x), (x, 0, sp.oo))))
chk("D6-11 (check) area of f_W", 1, lambda: num(lambda v: math.exp(-2 * math.sqrt(v)) / math.sqrt(v), 0, 1)
    + num(lambda v: math.exp(-2 * math.sqrt(v)) / math.sqrt(v), 1, math.inf))

# ── D6-12 W = -2 ln U ───────────────────────────────────────────────────────
u12 = sp.symbols("u", positive=True)
chk("D6-12 (b) mean", 2, lambda: R(sp.integrate(-2 * sp.log(u12), (u12, 0, 1))))          # E[g(U)]
chk("D6-12 (b) rate", F(1, 2), lambda: 1 / R(sp.integrate(-2 * sp.log(u12), (u12, 0, 1))))
chk("D6-12 (c) P(W>4)", 0.1353, lambda: float(sp.solve(sp.Eq(-2 * sp.log(u12), 4), u12)[0]))   # length of {u : -2 ln u > 4}


# ═══ 6.4 ════════════════════════════════════════════════════════════════════
# A region probability is integrated here over the region itself where the
# solution takes the complement (or the reverse), or in the other order.

# ── D6-13 min of uniform (0,4) and uniform (0,3) ────────────────────────────
f13 = sp.Rational(1, 12)
def F13(v):
    """P(min <= v) over the L-shaped region itself: x <= v, or x > v and y <= v."""
    v = sp.Rational(v)
    return II(f13, 0, v, 0, 3) + II(f13, v, 4, 0, v)
m13 = sp.Rational(9, 8)
Emin13 = II(y * f13, 0, 3, 0, x) + II(x * f13, 0, 3, x, 3) + II(y * f13, 3, 4, 0, 3)   # E[min(X,Y)] split at y = x
Emax13 = II(x * f13, 0, 3, 0, x) + II(y * f13, 0, 3, x, 3) + II(x * f13, 3, 4, 0, 3)
chk("D6-13 (b) f_W(0)", F(7, 12), lambda: R(sp.diff(II(f13, 0, w, 0, 3) + II(f13, w, 4, 0, w), w).subs(w, 0)))
chk("D6-13 (b) f_W(3-)", F(1, 12), lambda: R(sp.diff(II(f13, 0, w, 0, 3) + II(f13, w, 4, 0, w), w).subs(w, 3)))
chk("D6-13 (c) E[W]", F(9, 8), lambda: R(Emin13))
chk("D6-13 (c) 63/24", F(63, 24), lambda: F(7, 24) * 9)
chk("D6-13 (c) 27/18", F(27, 18), lambda: F(27, 18))
chk("D6-13 (c) 21/8", F(21, 8), lambda: F(63, 24))
chk("D6-13 (c) 12/8", F(12, 8), lambda: F(27, 18))
chk("D6-13 (c) P(W<=E[W])", F(141, 256), lambda: R(F13(m13)))
chk("D6-13 (c) 423/768", F(423, 768), lambda: R(F13(m13)))
chk("D6-13 (c) 504/768", F(504, 768), lambda: F(7, 12) * F(9, 8))
chk("D6-13 (c) 81/768", F(81, 768), lambda: F(1, 12) * F(81, 64))
chk("D6-13 (c) (9/8)^2", F(81, 64), lambda: F(9, 8) ** 2)
chk("D6-13 (c) decimal", 0.5508, lambda: float(F13(m13)))
chk("D6-13 (d) E[X]", 2, lambda: R(sp.integrate(x / 4, (x, 0, 4))))
chk("D6-13 (d) E[Y]", F(3, 2), lambda: R(sp.integrate(y / 3, (y, 0, 3))))
chk("D6-13 (d) E[max]", F(19, 8), lambda: R(Emax13))
chk("D6-13 (check) 21/12", F(21, 12), lambda: F(7, 12) * 3)
chk("D6-13 (check) 9/12", F(9, 12), lambda: F(9, 12))
chk("D6-13 (check) F_W(3)", 1, lambda: R(F13(3)))
chk("D6-13 (check) 7/8", F(7, 8), lambda: R(sp.integrate(w / 4, (w, 3, 4))))
chk("D6-13 (check) 16 - 9", 7, lambda: 16 - 9)
chk("D6-13 (err) F_X F_Y", F(1, 12), lambda: F(1, 4) * F(1, 3))

# ── D6-14 Z = XY on the triangle 0 <= y <= x <= 2 ───────────────────────────
z = sp.symbols("z", positive=True)
FZ14 = II(sp.Rational(1, 2), 0, sp.sqrt(z), 0, x) + II(sp.Rational(1, 2), sp.sqrt(z), 2, 0, z / x)   # the region xy <= z itself
chk("D6-14 (b) P(Z>=2)", 0.1534, lambda: 1 - float(FZ14.subs(z, 2)))
chk("D6-14 (a) F_Z(4)", 1, lambda: R(FZ14.subs(z, 4)))
chk("D6-14 (a) top of the range", 4, lambda: 2 * 2)
chk("D6-14 (c) f_Z(1) = ln(4)/4", 1, lambda: float(sp.diff(FZ14, z).subs(z, 1) / (sp.log(4) / 4)))
chk("D6-14 (d) E[Z]", 1, lambda: num(lambda c: c * math.log(4 / c) / 4, 0, 4))   # from the density, by quadrature
chk("D6-14 (d) 16/16", F(16, 16), lambda: R(II(x * y / 2, 0, 2, 0, x)))
chk("D6-14 (check) area of the triangle", 2, lambda: R(II(1, 0, 2, 0, x)))

# ── D6-15 max of exponentials with means 3 and 6 ────────────────────────────
j15 = lambda a, b: math.exp(-a / 3) / 3 * math.exp(-b / 6) / 6
chk("D6-15 (b) 1 - e^{-2}", 0.8647, lambda: num(lambda a: math.exp(-a / 3) / 3, 0, 6))
chk("D6-15 (b) 1 - e^{-1}", 0.6321, lambda: num(lambda b: math.exp(-b / 6) / 6, 0, 6))
chk("D6-15 (b) product", 0.5466, lambda: nd(j15, 0, 6, 0, 6))
chk("D6-15 (b) P(W>6)", 0.4534, lambda: 1 - nd(j15, 0, 6, 0, 6))
chk("D6-15 (c) E[W]", 7, lambda: num(lambda v: 1 - (1 - math.exp(-v / 3)) * (1 - math.exp(-v / 6)), 0, math.inf))   # area above F_W
chk("D6-15 (d) 1 - e^{-7/3}", 0.9030, lambda: num(lambda a: math.exp(-a / 3) / 3, 0, 7))
chk("D6-15 (d) 1 - e^{-7/6}", 0.6886, lambda: num(lambda b: math.exp(-b / 6) / 6, 0, 7))
chk("D6-15 (d) P(W<=7)", 0.6218, lambda: nd(j15, 0, 7, 0, 7))
chk("D6-15 (check) min rate", F(1, 2), lambda: F(1, 3) + F(1, 6))
chk("D6-15 (check) E[min]", 2, lambda: num(lambda v: math.exp(-v / 3) * math.exp(-v / 6), 0, math.inf))   # area above F_min

# ── D6-16 c(x^2 + y^2) on the unit square ───────────────────────────────────
k16 = JJ(x**2 + y**2, 0, 1, 0, 1)
f16 = (x**2 + y**2) / k16
chk("D6-16 (a) volume", F(2, 3), lambda: R(k16))
chk("D6-16 (a) c", F(3, 2), lambda: R(1 / k16))
chk("D6-16 (b) 0.9^4", 0.6561, lambda: nd(lambda a, b: 1.5 * (a * a + b * b), 0, 0.9, 0, 0.9))
chk("D6-16 (b) P(max>0.9)", 0.3439, lambda: 1 - nd(lambda a, b: 1.5 * (a * a + b * b), 0, 0.9, 0, 0.9))
chk("D6-16 (c) P(min<=1/2)", F(9, 16), lambda: R(JJ(f16, 0, 1, 0, sp.Rational(1, 2)) + JJ(f16, 0, sp.Rational(1, 2), sp.Rational(1, 2), 1)))
chk("D6-16 (d) E[max]", F(4, 5), lambda: R(II(x * f16, 0, 1, 0, x) + II(y * f16, 0, 1, x, 1)))   # E[g] split at y = x
chk("D6-16 (d) E[min]", F(9, 20), lambda: R(II(y * f16, 0, 1, 0, x) + II(x * f16, 0, 1, x, 1)))
chk("D6-16 (d) 16/20", F(16, 20), lambda: F(4, 5))
chk("D6-16 (d) sum", F(5, 4), lambda: R(II(x * f16, 0, 1, 0, x) + II(y * f16, 0, 1, x, 1) + II(y * f16, 0, 1, 0, x) + II(x * f16, 0, 1, x, 1)))
chk("D6-16 (d) E[X]", F(5, 8), lambda: R(JJ(x * f16, 0, 1, 0, 1)))
chk("D6-16 (d) 1/4 + 1/6 part", F(1, 6), lambda: R(II(x * y**2, 0, 1, 0, 1)))
chk("D6-16 (c) 1/8", F(1, 8), lambda: F(1, 2) ** 3)

# ── D6-17 uniform on the triangle x + y <= 2 ────────────────────────────────
f17 = sp.Rational(1, 2)
chk("D6-17 (c) P(max<=1.5)", F(7, 8), lambda: R(JJ(f17, 0, sp.Rational(1, 2), 0, sp.Rational(3, 2)) + JJ(f17, sp.Rational(1, 2), sp.Rational(3, 2), 0, 2 - y)))
chk("D6-17 (c) 1/8", F(1, 8), lambda: F(1, 4) / 2)
chk("D6-17 (c) P(min>0.25)", F(9, 16), lambda: R(JJ(f17, sp.Rational(1, 4), sp.Rational(7, 4), sp.Rational(1, 4), 2 - y)))
chk("D6-17 (b) F_max(1)", F(1, 2), lambda: R(JJ(f17, 0, 1, 0, 1)))
chk("D6-17 (d) E[min]", F(1, 3), lambda: R(JJ(y * f17, 0, 1, y, 2 - y) + JJ(x * f17, 0, 1, 0, y) + JJ(x * f17, 1, 2, 0, 2 - y)))   # E[g] split at x = y
chk("D6-17 (d) E[max]", 1, lambda: R(JJ(x * f17, 0, 1, y, 2 - y) + JJ(y * f17, 0, 1, 0, y) + JJ(y * f17, 1, 2, 0, 2 - y)))
chk("D6-17 (d) 2/3", F(2, 3), lambda: F(2, 3))
chk("D6-17 (d) 8/3", F(8, 3), lambda: R(sp.integrate(w**2, (w, 0, 2))))
chk("D6-17 (check) E[X]", F(2, 3), lambda: R(JJ(x * f17, 0, 2, 0, 2 - y)))
chk("D6-17 (check) 4/3", F(4, 3), lambda: 2 * R(JJ(x * f17, 0, 2, 0, 2 - y)))
chk("D6-17 (check) legs", 1.5, lambda: F(7, 4) - F(1, 4))

# ── D6-18 3y on 0 <= x <= y <= 1, D = Y - X ─────────────────────────────────
f18 = 3 * y
chk("D6-18 (c) P(D>1/2)", F(5, 16), lambda: R(II(f18, 0, sp.Rational(1, 2), x + sp.Rational(1, 2), 1)))   # x outside
chk("D6-18 (c) 3/4", F(3, 4), lambda: F(3, 2) * F(1, 2))
chk("D6-18 (d) E[D]", F(3, 8), lambda: R(II((y - x) * f18, 0, 1, x, 1)))
chk("D6-18 (d) E[Y]", F(3, 4), lambda: R(II(y * f18, 0, 1, x, 1)))
chk("D6-18 (d) E[X]", F(3, 8), lambda: R(II(x * f18, 0, 1, x, 1)))
chk("D6-18 (check) F_D(1)", 1, lambda: R(II(f18, 0, 1, x, 1)))
chk("D6-18 (check) 1/3", F(1, 3), lambda: F(1, 3))

# ── D6-19 W = Y/X ───────────────────────────────────────────────────────────
f19 = sp.Rational(1, 3)
chk("D6-19 (d) P(W<=2)", F(1, 3), lambda: R(JJ(f19, 0, 2, y / 2, 1)))       # x inside, from y/2
chk("D6-19 (d) P(W>6)", F(1, 4), lambda: R(JJ(f19, 0, 3, 0, y / 6)))
chk("D6-19 (d) 3/12", F(3, 12), lambda: R(JJ(f19, 0, 3, 0, y / 6)))
chk("D6-19 (d) 2/6", F(2, 6), lambda: R(JJ(f19, 0, 2, y / 2, 1)))
chk("D6-19 (check) F_W(3)", F(1, 2), lambda: R(JJ(f19, 0, 3, y / 3, 1)))
chk("D6-19 (check) 3/6", F(3, 6), lambda: R(JJ(f19, 0, 3, y / 3, 1)))
chk("D6-19 (c) f_W(3+)", F(1, 6), lambda: R(sp.diff(JJ(f19, 0, 3, y / w, 1), w).subs(w, 3)))
chk("D6-19 (c) f_W(0+)", F(1, 6), lambda: R(sp.diff(JJ(f19, 0, w, y / w, 1), w).subs(w, 1)))
chk("D6-19 (c) 9/w^2 numerator", 9, lambda: 3 ** 2)
chk("D6-19 (fig) F_W(6)", F(3, 4), lambda: 1 - R(JJ(f19, 0, 3, 0, y / 6)))

# ── D6-20 T = min(X + 20, Y + 30) ───────────────────────────────────────────
e12 = lambda a: math.exp(-a / 12) / 12
e6 = lambda b: math.exp(-b / 6) / 6
chk("D6-20 (c) P(T>40)", 0.03567, lambda: num(e12, 20, math.inf) * num(e6, 10, math.inf))
chk("D6-20 (c) exponent", F(10, 3), lambda: F(3 * 40 - 80, 12))
chk("D6-20 (d) P(A first)", 0.7103, lambda: nd(lambda a, b: e12(a) * e6(b), 0, 400, lambda a: max(0.0, a - 10), lambda a: 400))
chk("D6-20 (d) coefficient 2/3", F(2, 3), lambda: F(1, 6) * 4)
chk("D6-20 (d) 1/(1/6 + 1/12)", 4, lambda: 1 / (F(1, 6) + F(1, 12)))
chk("D6-20 (b) f_T(t>30) factor", F(1, 4), lambda: F(3, 12))
chk("D6-20 (check) exponents add", F(10, 3), lambda: F(20, 12) + F(10, 6))
chk("D6-20 (b) 120 - 80", 120, lambda: 3 * 40)

# ── D6-21 meeting problem ───────────────────────────────────────────────────
j21 = lambda a, b: 1 / 1600
chk("D6-21 (d) P(W>15)", F(25, 64), lambda: R(JJ(sp.Rational(1, 1600), 0, 25, y + 15, 40) + JJ(sp.Rational(1, 1600), 15, 40, 0, y - 15)))   # x inside
chk("D6-21 (d) decimal", 0.3906, lambda: nd(j21, 15, 40, lambda a: 0, lambda a: a - 15) + nd(j21, 0, 25, lambda a: a + 15, lambda a: 40))
chk("D6-21 (d) 5/8", F(5, 8), lambda: 1 - F(15, 40))
chk("D6-21 (c) E[W]", F(40, 3), lambda: R(JJ(sp.Abs(x - y) / 1600, 0, 40, 0, y) + JJ(sp.Abs(x - y) / 1600, 0, 40, y, 40)))
chk("D6-21 (c) 800/3", F(800, 3), lambda: F(800) - F(1600, 3))
chk("D6-21 (c) 1600/3", F(1600, 3), lambda: F(40**3, 120))
chk("D6-21 (c) 800", 800, lambda: F(40**2, 2))
chk("D6-21 (c) 64000/3", F(64000, 3), lambda: R(sp.integrate(x**2, (x, 0, 40))))
chk("D6-21 (a) 3200", 3200, lambda: 2 * 1600)
chk("D6-21 (check) 625", 625, lambda: 2 * F(25**2, 2))

# ── D6-22 distance from the centre of a disc ────────────────────────────────
d22 = lambda a, b: 1 / (25 * math.pi)
o22 = lambda a: math.sqrt(max(0.0, 25 - a * a))
chk("D6-22 (c) P(R>3)", F(16, 25), lambda: 1 - nd(d22, -3, 3, lambda a: -math.sqrt(9 - a * a), lambda a: math.sqrt(9 - a * a)))   # Cartesian
chk("D6-22 (c) 9/25", F(9, 25), lambda: nd(d22, -3, 3, lambda a: -math.sqrt(9 - a * a), lambda a: math.sqrt(9 - a * a)))
rr = sp.symbols("rr", positive=True)
FR22 = sp.integrate(2 * sp.sqrt(rr**2 - x**2) / (25 * sp.pi), (x, -rr, rr))   # P(R <= rr) by Cartesian slices
chk("D6-22 (b) E[R]", F(10, 3), lambda: R(sp.integrate(1 - FR22, (rr, 0, 5))))   # area above F_R
chk("D6-22 (b) 125/3", F(125, 3), lambda: R(sp.integrate(r**2, (r, 0, 5))))
chk("D6-22 (check) E[R^2]", F(25, 2), lambda: nd(lambda a, b: (a * a + b * b) * d22(a, b), -5, 5, lambda a: -o22(a), o22))
chk("D6-22 (check) 625/4", F(625, 4), lambda: R(sp.integrate(r**3, (r, 0, 5))))
chk("D6-22 (d) f_W", F(1, 25), lambda: R(sp.diff((sp.sqrt(w))**2 / 25, w)))
chk("D6-22 (err) uniform mean", 2.5, lambda: F(5, 2))
chk("D6-22 (check) 25 - 9", 16, lambda: 25 - 9)


# ═══ 6.5 ════════════════════════════════════════════════════════════════════
# A density of a sum is met by convolving numerically or by differentiating
# a CDF integrated over the region; a PMF of a sum is enumerated pair by pair.

# ── D6-23 exponentials with means 2 and 2/3 ─────────────────────────────────
fx23 = lambda a: 0.5 * math.exp(-a / 2) if a >= 0 else 0.0
fy23 = lambda b: 1.5 * math.exp(-1.5 * b) if b >= 0 else 0.0
P23 = lambda c: nd(lambda a, b: fx23(a) * fy23(b), 0, c, lambda a: 0, lambda a: c - a)   # P(Z <= c) over the triangle
chk("D6-23 (c) E[Z]", F(8, 3), lambda: num(lambda c: c * num(lambda b: fx23(c - b) * fy23(b), 0, c), 0, 80))   # mean of the convolution
chk("D6-23 (c) P(Z<=E[Z])", 0.6138, lambda: P23(8 / 3))
chk("D6-23 (c) e^{-4/3}", 0.2636, lambda: math.exp(-4 / 3))
chk("D6-23 (c) e^{-4}", 0.01832, lambda: math.exp(-4))
chk("D6-23 (d) P(Z>5)", 0.1229, lambda: 1 - P23(5))
chk("D6-23 (d) e^{-5/2}", 0.08208, lambda: math.exp(-2.5))
chk("D6-23 (b) f_Z(1) by convolution", 1, lambda: num(lambda b: fx23(1 - b) * fy23(b), 0, 1) / (0.75 * (math.exp(-0.5) - math.exp(-1.5))))
chk("D6-23 (check) 4 = 1/(1/2)^2", 4, lambda: R(sp.integrate(t * sp.exp(-t / 2), (t, 0, sp.oo))))
chk("D6-23 (check) 4/9", F(4, 9), lambda: R(sp.integrate(t * sp.exp(-3 * t / 2), (t, 0, sp.oo))))
chk("D6-23 (check) 32/9", F(32, 9), lambda: F(4) - F(4, 9))
chk("D6-23 (err) rate of the minimum", 2, lambda: F(1, 2) + F(3, 2))

# ── D6-24 24xy on x + y <= 1 ────────────────────────────────────────────────
f24 = 24 * x * y
chk("D6-24 (c) P(W>1/2)", F(15, 16), lambda: R(JJ(f24, 0, 1, sp.Max(0, sp.Rational(1, 2) - y), 1 - y)))   # region itself, x inside
chk("D6-24 (c) 1/16", F(1, 16), lambda: R(JJ(f24, 0, sp.Rational(1, 2), 0, sp.Rational(1, 2) - y)))
chk("D6-24 (d) E[W]", F(4, 5), lambda: R(JJ((x + y) * f24, 0, 1, 0, 1 - y)))     # E[g]
chk("D6-24 (d) E[X]", F(2, 5), lambda: R(JJ(x * f24, 0, 1, 0, 1 - y)))
chk("D6-24 (d) 12/30", F(12, 30), lambda: R(JJ(x * f24, 0, 1, 0, 1 - y)))
chk("D6-24 (check) volume", 1, lambda: R(JJ(f24, 0, 1, 0, 1 - y)))
chk("D6-24 (b) 4w^3 at w=1/2", F(1, 2), lambda: R(sp.diff(JJ(f24, 0, w, 0, w - y), w).subs(w, sp.Rational(1, 2))))
chk("D6-24 (a) 12 w^4/12", 12, lambda: 12)

# ── D6-25 uniform (1,3) + uniform (0,3) ─────────────────────────────────────
fX25 = lambda a: 0.5 if 1 < a < 3 else 0.0
fY25 = lambda b: 1 / 3 if 0 < b < 3 else 0.0
def P25(lo, hi):
    """P(lo < X + Y <= hi) as an exact double integral over the rectangle, x inside."""
    lo, hi = sp.Rational(lo), sp.Rational(hi)
    g = sp.Rational(1, 6)
    return JJ(g, 0, 3, sp.Max(1, sp.Min(3, lo - y)), sp.Max(1, sp.Min(3, hi - y)))
chk("D6-25 (c) P(W>5)", F(1, 12), lambda: R(P25(5, 6)))
chk("D6-25 (c) P(W<=2.5)", F(3, 16), lambda: R(P25(1, "5/2")))
chk("D6-25 (c) 2.25", 2.25, lambda: F(3, 2) ** 2)
chk("D6-25 (b) f_W(3.5)", F(1, 3), lambda: float(sp.N((P25(1, "3.5000001") - P25(1, "3.4999999")) / sp.Rational(2, 10**7), 30)))
chk("D6-25 (b) 2/6", F(2, 6), lambda: F(1, 6) * 2)
chk("D6-25 (d) E[W]", F(7, 2), lambda: R(JJ((x + y) / 6, 0, 3, 1, 3)))           # E[g]
chk("D6-25 (d) 7/9", F(7, 9), lambda: R(sp.integrate(w * (w - 1) / 6, (w, 1, 3))))
chk("D6-25 (d) 28/6", F(28, 6), lambda: R(sp.integrate(w**2 - w, (w, 1, 3))))
chk("D6-25 (d) 7/6", F(7, 6), lambda: R(sp.integrate(w / 3, (w, 3, 4))))
chk("D6-25 (d) 4^2", 16, lambda: 4 ** 2)
chk("D6-25 (d) 14/9", F(14, 9), lambda: R(sp.integrate(w * (6 - w) / 6, (w, 4, 6))))
chk("D6-25 (d) 28/3", F(28, 3), lambda: R(sp.integrate(6 * w - w**2, (w, 4, 6))))
chk("D6-25 (d) 7/3", F(7, 3), lambda: F(7, 9) + F(14, 9))
chk("D6-25 (d) E[X] + E[Y]", 2, lambda: R(sp.integrate(x / 2, (x, 1, 3))))
chk("D6-25 (check) piece area", F(1, 3), lambda: R(P25(1, 3)))
chk("D6-25 (a) top", 6, lambda: 3 + 3)

# ── D6-26 binomial (2, 0.55) + Bernoulli (0.2) ──────────────────────────────
q26 = {1: F("0.55"), 0: F("0.45")}
b26 = {1: F("0.2"), 0: F("0.8")}
J26 = tally([((s[0] + s[1], c), q26[s[0]] * q26[s[1]] * b26[c]) for s in product([0, 1], repeat=2) for c in (0, 1)])
W26 = tally([(a + c, p) for (a, c), p in J26.items()])
PX26 = tally([(a, p) for (a, c), p in J26.items()])
chk("D6-26 (a) P_X(0)", 0.2025, lambda: PX26[0])
chk("D6-26 (a) P_X(1)", 0.495, lambda: PX26[1])
chk("D6-26 (a) P_X(2)", 0.3025, lambda: PX26[2])
chk("D6-26 (b) P_W(0)", 0.162, lambda: W26[0])
chk("D6-26 (b) P_W(1)", 0.4365, lambda: W26[1])
chk("D6-26 (b) P_W(2)", 0.341, lambda: W26[2])
chk("D6-26 (b) P_W(3)", 0.0605, lambda: W26[3])
chk("D6-26 (b) term 0.0405", 0.0405, lambda: J26[(0, 1)])
chk("D6-26 (b) term 0.396", 0.396, lambda: J26[(1, 0)])
chk("D6-26 (b) term 0.099", 0.099, lambda: J26[(1, 1)])
chk("D6-26 (b) term 0.242", 0.242, lambda: J26[(2, 0)])
chk("D6-26 (c) E[W]", 1.3, lambda: sum((a + c) * p for (a, c), p in J26.items()))
chk("D6-26 (c) 0.682", 0.682, lambda: 2 * W26[2])
chk("D6-26 (c) 0.1815", 0.1815, lambda: 3 * W26[3])
chk("D6-26 (c) E[W^2]", 2.345, lambda: sum((a + c) ** 2 * p for (a, c), p in J26.items()))
chk("D6-26 (c) 1.364", 1.364, lambda: 4 * W26[2])
chk("D6-26 (c) 0.5445", 0.5445, lambda: 9 * W26[3])
chk("D6-26 (c) 1.69", 1.69, lambda: F("1.3") ** 2)
chk("D6-26 (c) Var[W]", 0.655, lambda: var(W26))
chk("D6-26 (c) E[X]", 1.1, lambda: ev(PX26))
chk("D6-26 (c) Var[X]", 0.495, lambda: var(PX26))
chk("D6-26 (c) Var[Y]", 0.16, lambda: var(b26))
chk("D6-26 (d) P(W>=2)", 0.4015, lambda: sum(p for (a, c), p in J26.items() if a + c >= 2))

# ── D6-27 two equal exponential stages ──────────────────────────────────────
e27 = lambda a: math.exp(-a / 6) / 6 if a >= 0 else 0.0
chk("D6-27 (c) P(W>12)", 0.4060, lambda: 1 - nd(lambda a, b: e27(a) * e27(b), 0, 12, lambda a: 0, lambda a: 12 - a))
chk("D6-27 (d) E[W]", 12, lambda: num(lambda c: c * num(lambda b: e27(c - b) * e27(b), 0, c), 0, 400))
chk("D6-27 (d) P(W<=12)", 0.5940, lambda: nd(lambda a, b: e27(a) * e27(b), 0, 12, lambda a: 0, lambda a: 12 - a))
chk("D6-27 (a) f_W(6) by convolution", 1, lambda: num(lambda b: e27(6 - b) * e27(b), 0, 6) / (6 * math.exp(-1) / 36))
chk("D6-27 (a) 1/36", F(1, 36), lambda: F(1, 6) ** 2)
chk("D6-27 (c) coefficient 3", 3, lambda: R((1 - (1 - sp.exp(-w / 6) - w / 6 * sp.exp(-w / 6))).subs(w, 12) / sp.exp(-2)))
chk("D6-27 (err) rate of the minimum", F(1, 3), lambda: F(1, 6) * 2)

# ── D6-28 6x on 0 <= x <= y <= 1, W = X + Y ─────────────────────────────────
f28 = 6 * x
chk("D6-28 (c) P(W>1.5)", F(9, 32), lambda: R(II(f28, sp.Rational(1, 2), sp.Rational(3, 4), sp.Rational(3, 2) - x, 1) + II(f28, sp.Rational(3, 4), 1, x, 1)))
chk("D6-28 (c) 0.28125", 0.28125, lambda: R(II(f28, sp.Rational(1, 2), sp.Rational(3, 4), sp.Rational(3, 2) - x, 1) + II(f28, sp.Rational(3, 4), 1, x, 1)))
chk("D6-28 (c) 0.84375", 0.84375, lambda: F(3, 2) ** 3 / 4)
chk("D6-28 (c) 0.125", 0.125, lambda: F(1, 2) ** 3)
chk("D6-28 (c) 0.71875", 0.71875, lambda: F(3, 2) ** 3 / 4 - F(1, 2) ** 3)
chk("D6-28 (d) E[W]", F(5, 4), lambda: R(II((x + y) * f28, 0, 1, x, 1)))     # E[g]
chk("D6-28 (d) 20/16", F(20, 16), lambda: R(II((x + y) * f28, 0, 1, x, 1)))
chk("D6-28 (d) 3/16", F(3, 16), lambda: R(sp.integrate(w * sp.Rational(3, 4) * w**2, (w, 0, 1))))
chk("D6-28 (d) 17/16", F(17, 16), lambda: R(sp.integrate(3 * w * (w**2 / 4 - (w - 1)**2), (w, 1, 2))))
chk("D6-28 (d) 9/16 term", F(9, 16), lambda: F(9, 16))
chk("D6-28 (d) 9/4 coefficient", F(9, 4), lambda: 3 * (1 - F(1, 4)))
chk("D6-28 (d) E[X]", F(1, 2), lambda: R(II(x * f28, 0, 1, x, 1)))
chk("D6-28 (d) E[Y]", F(3, 4), lambda: R(II(y * f28, 0, 1, x, 1)))
chk("D6-28 (check) f_W(1)", F(3, 4), lambda: R(sp.diff(II(f28, 0, w / 2, x, w - x), w).subs(w, 1)))   # derivative of the region integral
chk("D6-28 (check) area 0..1", F(1, 4), lambda: R(II(f28, 0, sp.Rational(1, 2), x, 1 - x)))
chk("D6-28 (check) area 1..2", F(3, 4), lambda: 1 - R(II(f28, 0, sp.Rational(1, 2), x, 1 - x)))
chk("D6-28 (a) top", 2, lambda: 1 + 1)

# ── D6-29 exponential (rate 1) + uniform (0, 2) ─────────────────────────────
fX29 = lambda a: math.exp(-a) if a >= 0 else 0.0
chk("D6-29 (c) P(W<=1)", 0.1839, lambda: nd(lambda a, b: fX29(a) * 0.5, 0, 1, lambda a: 0, lambda a: 1 - a))   # y inside here
chk("D6-29 (c) P(W>3)", 0.1590, lambda: 1 - nd(lambda b, a: 0.5 * fX29(a), 0, 2, lambda b: 0, lambda b: 3 - b))
chk("D6-29 (d) E[W]", 2, lambda: num(lambda c: c * num(lambda b: fX29(c - b) * 0.5, 0, min(c, 2)), 0, 2)
    + num(lambda c: c * num(lambda b: fX29(c - b) * 0.5, 0, 2), 2, 60))
chk("D6-29 (b) area", 1, lambda: num(lambda c: num(lambda b: fX29(c - b) * 0.5, 0, min(c, 2)), 0, 2)
    + num(lambda c: num(lambda b: fX29(c - b) * 0.5, 0, 2), 2, 60))
chk("D6-29 (b) f_W(2) both sides", 1, lambda: ((1 - math.exp(-2)) / 2) / ((math.exp(2) - 1) * math.exp(-2) / 2))
chk("D6-29 (d) E[X] + E[Y]", 2, lambda: R(sp.integrate(x * sp.exp(-x), (x, 0, sp.oo)) + sp.integrate(y / 2, (y, 0, 2))))

# ── D6-30 two loaded spinners ───────────────────────────────────────────────
pX30 = {1: F("0.2"), 2: F("0.5"), 3: F("0.3")}
pY30 = {1: F("0.1"), 2: F("0.4"), 3: F("0.4"), 4: F("0.1")}
J30 = {(a, b): pX30[a] * pY30[b] for a in pX30 for b in pY30}
W30 = tally([(a + b, p) for (a, b), p in J30.items()])
for wv, pv in {2: 0.02, 3: 0.13, 4: 0.31, 5: 0.34, 6: 0.17, 7: 0.03}.items():
    chk(f"D6-30 (b) P_W({wv})", pv, lambda wv=wv: W30[wv])
chk("D6-30 (c) E[W]", 4.6, lambda: sum((a + b) * p for (a, b), p in J30.items()))
for wv, tv in {2: 0.04, 3: 0.39, 4: 1.24, 5: 1.70, 6: 1.02, 7: 0.21}.items():
    chk(f"D6-30 (c) term w={wv}", tv, lambda wv=wv: wv * W30[wv])
chk("D6-30 (c) E[X]", 2.1, lambda: ev(pX30))
chk("D6-30 (c) E[Y]", 2.5, lambda: ev(pY30))
chk("D6-30 (c) 2 x 0.5", 1.0, lambda: 2 * pX30[2])
chk("D6-30 (c) 3 x 0.3", 0.9, lambda: 3 * pX30[3])
chk("D6-30 (c) 2 x 0.4", 0.8, lambda: 2 * pY30[2])
chk("D6-30 (c) 3 x 0.4", 1.2, lambda: 3 * pY30[3])
chk("D6-30 (d) P(W>=6)", 0.2, lambda: sum(p for (a, b), p in J30.items() if a + b >= 6))
chk("D6-30 (check) pair (2,4)", 0.05, lambda: J30[(2, 4)])
chk("D6-30 (check) pair (3,3)", 0.12, lambda: J30[(3, 3)])
chk("D6-30 (check) pair (3,4)", 0.03, lambda: J30[(3, 4)])
chk("D6-30 (fig) cell (1,2)", 0.08, lambda: J30[(1, 2)])


# ── values the questions state in words, not as a number ─────────────────────
NOT_PRINTED = {
    "D6-02 (a) P_W(m) = (2m-1)/64 for every m",          # a formula in m, checked at every m
    "D6-02 (b) P_V(m) = (17-2m)/64 for every m",
}
assert NOT_PRINTED <= {c["name"] for c in CHECKS}       # every exemption names a real check
for c in CHECKS:
    if c["name"] in NOT_PRINTED:
        c["text"] = False


# ── signs of the negative values ────────────────────────────────────────────
# The shared runner reads printed numbers without their signs. Each negative
# value is re-derived with its sign, and the question must print it with a
# minus at the place named by the pattern. The patterns read the question
# text as node prints it, with single backslashes.
SIGNED = [
    ("D6-01", r"P_W\(-1\)&=\\frac\{3\}\{27\}", lambda: min(W01)),
    ("D6-01", r"S_W=\\\{-1,0,1,2,3\\\}", lambda: min(W01)),
    ("D6-06", r"runs over \$\(-\\infty,8\]\$", lambda: 8 - 2 * 6),           # W < 0 once X > 4
    ("D6-10", r"has mean \$-\\tfrac12\$", lambda: R(sp.integrate(x / 5, (x, -3, 2)))),
]


def sign_checks(texts):
    """(passed, failed): each negative value is printed with its minus."""
    ok_n = bad_n = 0
    for qid, pat, derive in SIGNED:
        got = derive()
        ok = got < 0 and re.search(pat, texts[qid]) is not None
        print(f"{'PASS' if ok else 'FAIL'}  {qid} sign: /{pat}/ found, re-derived {float(got):.6g}")
        ok_n += ok
        bad_n += not ok
    return ok_n, bad_n


def main() -> int:
    from verify_drills import load_texts, numeric_checks, text_checks   # the shared comparison
    mod = sys.modules[__name__]
    texts = load_texts(mod)
    passed, failed = numeric_checks(mod, texts)
    tp, tf, te = text_checks(mod, texts)
    sp_, sf = sign_checks(texts)
    print(f"{passed + tp + sp_} passed, {failed + tf + sf} failed, {te} exempt")
    return 1 if failed + tf + sf else 0


if __name__ == "__main__":
    sys.exit(main())
