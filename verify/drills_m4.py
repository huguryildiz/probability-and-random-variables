"""Re-derives every number stated in the Module 4 practice solutions.

Each entry of CHECKS reaches a stated number by a route the worked solution
does not take. An exact answer is integrated symbolically with sympy, often
in a different form: a mean as the area above the CDF, E[X] = int (1 - F),
or a probability as an area under the PDF where the solution reads the CDF.
A rounded answer is integrated numerically with scipy's quad. A Gaussian
answer is table arithmetic: each table entry is made here by rounding the
erfc value of Phi to the table's digits (four decimals below z = 2, five
from z = 2, three significant figures for Q from z = 3), the arithmetic is
done exactly on those entries, and the result must also lie within the
table's rounding of the exact value.

Run from verify/:  ../.venv/bin/python drills_m4.py
"""

import math
import sys
from decimal import Decimal, ROUND_HALF_EVEN
from fractions import Fraction as F

import sympy as sp
from scipy.integrate import quad

JS_FILE = "95_drill_m4.js"  # the question data these checks are tied to

CHECKS = []

x, u, t = sp.symbols("x u t", real=True)   # integration variables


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


def I(expr, lo, hi, var=x):
    """An exact definite integral."""
    return sp.integrate(expr, (var, lo, hi))


def num(f, lo, hi):
    """A numerical definite integral of a Python function."""
    return quad(f, lo, hi, limit=200, epsabs=1e-13, epsrel=1e-13)[0]


def Phi(z):
    """The standard normal CDF from erfc, exact to double precision."""
    return 0.5 * math.erfc(-z / math.sqrt(2))


def _round(v, places):
    """A float rounded half-even to `places` decimals, as a Fraction."""
    return F(Decimal(repr(v)).quantize(Decimal(1).scaleb(-places), ROUND_HALF_EVEN))


def phi_t(z):
    """The table entry of Phi at z: z on the 0.01 grid, 0 <= z <= 2.99."""
    d = Decimal(str(z))
    assert d == d.quantize(Decimal("0.01")) and 0 <= d <= Decimal("2.99"), z
    return _round(Phi(float(d)), 4 if d < 2 else 5)


def q_t(z):
    """The table entry of Q at z: z on the 0.01 grid, 3 <= z <= 4.99, to 3
    significant figures."""
    d = Decimal(str(z))
    assert d == d.quantize(Decimal("0.01")) and 3 <= d <= Decimal("4.99"), z
    v = 1 - Phi(float(d))
    e = math.floor(math.log10(v))                       # decimal exponent of the leading digit
    return _round(v, 2 - e)


def table(arith, exact, entries):
    """Table arithmetic, checked to lie within the entries' rounding of the
    exact value. `entries` is the sum over the entries used of |coefficient|
    times half a unit of the entry's last digit."""
    assert abs(float(arith) - exact) <= float(entries) * (1 + 1e-9), (float(arith), exact)
    return arith


H4, H5 = F(1, 20000), F(1, 200000)       # half a unit of the 4th and 5th decimal

# ── D4-01 CDF c(x^3 + x) on [0, 2] ───────────────────────────────────────────
c01 = sp.symbols("c")
c01v = sp.solve(sp.Eq(c01 * (2**3 + 2), 1), c01)[0]          # the CDF meets 1 at x = 2
F01 = c01v * (x**3 + x)
f01 = sp.diff(F01, x)
chk("D4-01 (a) c", F(1, 10), lambda: R(c01v))
chk("D4-01 (a) 10c coefficient", 10, lambda: 2**3 + 2)
chk("D4-01 (a) P(-1 <= X <= 1)", F(1, 5), lambda: R(I(f01, 0, 1)))       # area, not CDF values
chk("D4-01 (b) area of f", 1, lambda: R(I(f01, 0, 2)))
chk("D4-01 (c) E[X]", F(7, 5), lambda: R(I(1 - F01, 0, 2)))             # E[X] = int (1 - F)
chk("D4-01 (c) 3x^4/4 at 2", 12, lambda: R(sp.Rational(3, 4) * 2**4))
chk("D4-01 (c) E[X^2]", F(164, 75), lambda: R(I(2 * x * (1 - F01), 0, 2)))   # int 2x(1 - F)
chk("D4-01 (c) 3x^5/5 at 2", F(96, 5), lambda: R(sp.Rational(3, 5) * 2**5))
chk("D4-01 (c) x^3/3 at 2", F(8, 3), lambda: R(sp.Rational(8, 3)))
chk("D4-01 (c) mu^2", F(147, 75), lambda: R(I(1 - F01, 0, 2) ** 2))
chk("D4-01 (c) Var[X]", F(17, 75), lambda: R(I((x - sp.Rational(7, 5))**2 * f01, 0, 2)))
chk("D4-01 (c) Var[X] decimal", 0.2267,
    lambda: num(lambda v: (v - 1.4)**2 * (3 * v * v + 1) / 10, 0, 2))
chk("D4-01 (check) area up to 1", F(2, 10), lambda: R(F01.subs(x, 1)))

# ── D4-02 PDF c(4 - x^2) on [-2, 2] ──────────────────────────────────────────
c02 = 1 / I(4 - x**2, -2, 2)
f02 = c02 * (4 - x**2)
F02 = sp.integrate(f02.subs(x, u), (u, -2, x))
chk("D4-02 (a) c", F(3, 32), lambda: R(c02))
chk("D4-02 (a) 16/3", F(16, 3), lambda: R(I(4 - x**2, 0, 2)))
chk("D4-02 (a) 32/3", F(32, 3), lambda: R(I(4 - x**2, -2, 2)))
chk("D4-02 (a) CDF constant 16/32", F(16, 32), lambda: R(F02.subs(x, 0)))
chk("D4-02 (a) CDF coefficient 12", 12, lambda: R(32 * sp.diff(F02, x).subs(x, 0)))
chk("D4-02 (b) 12(1.5)", 18, lambda: R(12 * sp.Rational(3, 2)))
chk("D4-02 (b) 1.5^3", 3.375, lambda: R(sp.Rational(3, 2) ** 3))
chk("D4-02 (b) 12(0.5)", 6, lambda: R(12 * sp.Rational(1, 2)))
chk("D4-02 (b) 0.5^3", 0.125, lambda: R(sp.Rational(1, 2) ** 3))
chk("D4-02 (b) 32 F(1.5)", 30.625, lambda: R(32 * F02.subs(x, sp.Rational(3, 2))))
chk("D4-02 (b) 32 F(0.5)", 21.875, lambda: R(32 * F02.subs(x, sp.Rational(1, 2))))
chk("D4-02 (b) 32 P", 8.75, lambda: R(32 * I(f02, sp.Rational(1, 2), sp.Rational(3, 2))))
chk("D4-02 (b) P(|X - 1| <= 0.5)", F(35, 128), lambda: R(I(f02, sp.Rational(1, 2), sp.Rational(3, 2))))
chk("D4-02 (b) decimal", 0.2734, lambda: num(lambda v: 3 * (4 - v * v) / 32, 0.5, 1.5))
chk("D4-02 (c) E[X]", 0, lambda: R(I(x * f02, -2, 2)))
chk("D4-02 (c) 32/5", F(32, 5), lambda: R(sp.Rational(2**5, 5)))
chk("D4-02 (c) 64/15", F(64, 15), lambda: R(2 * (sp.Rational(32, 3) - sp.Rational(32, 5)) / 2))
chk("D4-02 (c) E[X^2]", F(4, 5), lambda: R(I(x**2 * f02, -2, 2)))
chk("D4-02 (c) Var[X]", F(4, 5), lambda: R(I((x - I(x * f02, -2, 2))**2 * f02, -2, 2)))
chk("D4-02 (check) F(2)", 1, lambda: R(F02.subs(x, 2)))
chk("D4-02 (check) 4x - x^3/3 at 1.5", F(39, 8), lambda: R((4 * x - x**3 / 3).subs(x, sp.Rational(3, 2))))
chk("D4-02 (check) 4x - x^3/3 at 0.5", F(47, 24), lambda: R((4 * x - x**3 / 3).subs(x, sp.Rational(1, 2))))
chk("D4-02 (check) difference", F(70, 24), lambda: R(sp.Rational(39, 8) - sp.Rational(47, 24)))

# ── D4-03 a ramp then a flat piece, read from a plot ────────────────────────
c03 = sp.symbols("c")
ramp03 = c03 * (x + 1) / 2                                    # 0 at -1, c at 1
c03v = sp.solve(sp.Eq(I(ramp03, -1, 1) + I(c03, 1, 4), 1), c03)[0]
f03 = sp.Piecewise((0, x < -1), (ramp03.subs(c03, c03v), x <= 1), (c03v, x <= 4), (0, True))
chk("D4-03 (a) c", F(1, 4), lambda: R(c03v))
chk("D4-03 (a) total area in units of c", 4, lambda: R(I(ramp03, -1, 1) / c03 + 3))
chk("D4-03 (a) slope of the ramp", F(1, 8), lambda: R(sp.diff(ramp03.subs(c03, c03v), x)))
chk("D4-03 (b) P(0 <= X <= 2)", F(7, 16), lambda: R(I(f03, 0, 2)))
chk("D4-03 (b) ramp part", F(3, 16), lambda: R(I(f03, 0, 1)))
chk("D4-03 (b) x^2/2 + x at 1", F(3, 2), lambda: R((x**2 / 2 + x).subs(x, 1)))
chk("D4-03 (b) flat part", F(4, 16), lambda: R(I(f03, 1, 2)))
chk("D4-03 (c) E[X]", F(47, 24), lambda: R(I(1 - sp.integrate(f03.subs(x, u), (u, -1, x)), -1, 4) - 1))  # E[X] = a + int_a^b (1 - F)
chk("D4-03 (c) E[X] decimal", 1.958,
    lambda: num(lambda v: v * (v + 1) / 8, -1, 1) + num(lambda v: v / 4, 1, 4))
chk("D4-03 (c) ramp bracket", F(2, 3), lambda: R(I(x * (x + 1), -1, 1)))
chk("D4-03 (c) flat bracket", F(15, 2), lambda: R(I(x, 1, 4)))
chk("D4-03 (c) ramp moment", F(1, 12), lambda: R(I(x * f03, -1, 1)))
chk("D4-03 (c) flat moment", F(15, 8), lambda: R(I(x * f03, 1, 4)))
chk("D4-03 (d) F(1)", F(1, 4), lambda: R(I(f03, -1, 1)))
chk("D4-03 (d) F(1) as sixteenths", F(4, 16), lambda: R(I(f03, -1, 1)))
chk("D4-03 (check) F(2)", F(2, 4), lambda: R(I(f03, -1, 2)))
chk("D4-03 (check) F(0)", F(1, 16), lambda: R(I(f03, -1, 0)))

# ── D4-04 three short parts ──────────────────────────────────────────────────
E = math.e
chk("D4-04 (a) E[Y]", 1.718, lambda: num(math.exp, 0, 1))
chk("D4-04 (a) E[Y^2]", 3.195, lambda: num(lambda v: math.exp(2 * v), 0, 1))
chk("D4-04 (a) Var[Y]", 0.2420, lambda: num(lambda v: (math.exp(v) - num(math.exp, 0, 1))**2, 0, 1))
chk("D4-04 (b) mean in minutes", 30, lambda: R(sp.Rational(1, 2) * 60))
chk("D4-04 (b) lambda per minute", F(1, 30), lambda: R(1 / (sp.Rational(1, 2) * 60)))
chk("D4-04 (b) remaining wait", 45, lambda: 65 - 20)
chk("D4-04 (b) P(T >= 65 | T > 20)", 0.2231,
    lambda: num(lambda v: math.exp(-v / 30) / 30, 65, math.inf) / num(lambda v: math.exp(-v / 30) / 30, 20, math.inf))
chk("D4-04 (c) E[Y]", 2, lambda: 5 - 2 * F(3, 2))
chk("D4-04 (c) sigma_Y", 4, lambda: R(sp.sqrt((-2)**2 * 4)))
chk("D4-04 (c) Var[Y]", 16, lambda: (-2)**2 * 4)
chk("D4-04 (c) z upper", 0.5, lambda: F(4 - 2, 4))
chk("D4-04 (c) |z lower|", 1.5, lambda: abs(F(-4 - 2, 4)))
chk("D4-04 (c) Phi(0.5)", 0.6915, lambda: phi_t(0.5))
chk("D4-04 (c) Phi(1.5)", 0.9332, lambda: phi_t(1.5))
chk("D4-04 (c) 1 - Phi(1.5)", 0.0668, lambda: 1 - phi_t(1.5))
chk("D4-04 (c) P(|Y| < 4)", 0.6247,
    lambda: table(phi_t(0.5) - (1 - phi_t(1.5)), Phi(0.5) - Phi(-1.5), 2 * H4))

# ── D4-05 three short parts ──────────────────────────────────────────────────
chk("D4-05 (a) P(|X| >= 1)", F(3, 5), lambda: R(I(sp.Rational(1, 5), -2, -1) + I(sp.Rational(1, 5), 1, 3)))
chk("D4-05 (a) left piece", F(1, 5), lambda: R(I(sp.Rational(1, 5), -2, -1)))
chk("D4-05 (a) right piece", F(2, 5), lambda: R(I(sp.Rational(1, 5), 1, 3)))
chk("D4-05 (b) 0.25^2", 0.0625, lambda: F(1, 4) ** 2)
chk("D4-05 (b) sigma^2", 64, lambda: 4 / F(1, 4) ** 2)
chk("D4-05 (b) sigma", 8, lambda: R(sp.sqrt(4 / sp.Rational(1, 16))))
chk("D4-05 (b) |z|", 1.5, lambda: abs(F(108 - 120, 8)))
chk("D4-05 (b) P(X >= 108)", 0.9332, lambda: table(phi_t(1.5), 1 - Phi(-1.5), H4))
chk("D4-05 (c) 0.96", 0.96, lambda: 1 - F(4, 100))
chk("D4-05 (c) -ln 0.96", 0.04082, lambda: -math.log(0.96))
# the warranty found by bisection on the CDF, not by the logarithm
def warranty05():
    """The W in months where the exponential (mean 40) CDF reaches 0.04."""
    lo, hi = 0.0, 40.0
    for _ in range(200):
        mid = (lo + hi) / 2
        lo, hi = (mid, hi) if 1 - math.exp(-mid / 40) < 0.04 else (lo, mid)
    return lo
chk("D4-05 (c) W", 1.633, warranty05)
chk("D4-05 (check) e^{-1.633/40}", 0.9600, lambda: math.exp(-1.633 / 40))
chk("D4-05 (check) F_L(1.633)", 0.0400, lambda: 1 - _round(math.exp(-1.633 / 40), 4))
chk("D4-05 (check) complement", F(2, 5), lambda: R(I(sp.Rational(1, 5), -1, 1)))

# ── D4-06 three short parts ──────────────────────────────────────────────────
th = sp.symbols("theta", real=True)
chk("D4-06 (a) density of Theta", 4, lambda: R(1 / sp.Rational(1, 4)))
chk("D4-06 (a) E[X]", 0.6366, lambda: num(lambda v: 4 * math.cos(2 * math.pi * v), 0, 0.25))
chk("D4-06 (a) E[X] = 2/pi", 0.6366, lambda: 2 / math.pi)
chk("D4-06 (a) E[X^2]", F(1, 2), lambda: R(I(4 * sp.cos(2 * sp.pi * th)**2, 0, sp.Rational(1, 4), th)))
chk("D4-06 (a) Var[X]", 0.09472,
    lambda: num(lambda v: 4 * (math.cos(2 * math.pi * v) - 2 / math.pi)**2, 0, 0.25))
chk("D4-06 (b) lambda", 0.003466, lambda: math.log(2) / 200)
# the 0.9-quantile found by bisection on the CDF with the median as its only input
def q06():
    """The age where the exponential with median 200 has CDF 0.9."""
    lam = -math.log(0.5) / 200
    lo, hi = 0.0, 10000.0
    for _ in range(200):
        mid = (lo + hi) / 2
        lo, hi = (mid, hi) if 1 - math.exp(-lam * mid) < 0.9 else (lo, mid)
    return lo
chk("D4-06 (b) 0.9-quantile", 664.4, q06)
chk("D4-06 (b) e^{-lambda t}", 0.1, lambda: 1 - F(9, 10))
chk("D4-06 (c) sigma", 2.5, lambda: R(sp.sqrt(sp.Rational(625, 100))))
chk("D4-06 (c) z", 1.6, lambda: F(4) / F(5, 2))
chk("D4-06 (c) Phi(1.6)", 0.9452, lambda: phi_t(1.6))
chk("D4-06 (c) Q(1.6)", 0.0548, lambda: 1 - phi_t(1.6))
chk("D4-06 (c) P(|X - 10| > 4)", 0.1096, lambda: table(2 * (1 - phi_t(1.6)), 2 * (1 - Phi(1.6)), 2 * H4))
chk("D4-06 (check) (E[X])^2", 0.4053, lambda: (2 / math.pi) ** 2)
chk("D4-06 (check) lambda t", 2.303, lambda: 0.003466 * 664.4)
chk("D4-06 (check) 2 Phi(1.6) - 1", 0.8904, lambda: table(2 * phi_t(1.6) - 1, 2 * Phi(1.6) - 1, 2 * H4))


# ── D4-07 a dial cut into arcs ───────────────────────────────────────────────
# arcs as intervals of the rim; probabilities by length, counted with Fractions
arcs07 = [(F(k - 1, 4), F(k, 4)) for k in range(1, 9)]
len07 = lambda lo, hi: (min(hi, F(2)) - max(lo, F(0))) / 2     # length inside [0, 2) over 2
chk("D4-07 (a) P_K(k)", F(1, 8), lambda: len07(*arcs07[0]))
chk("D4-07 (a) arc length", 0.25, lambda: F(2, 8))
chk("D4-07 (a) number of arcs", 8, lambda: len(arcs07))
chk("D4-07 (b) P(0.5 <= X < 1.25)", F(3, 8), lambda: sum(len07(lo, hi) for lo, hi in arcs07 if lo >= F(1, 2) and hi <= F(5, 4)))
chk("D4-07 (b) first arc of the event", 3, lambda: next(k + 1 for k, (lo, hi) in enumerate(arcs07) if lo <= F(1, 2) < hi))
chk("D4-07 (b) last arc of the event", 5, lambda: next(k + 1 for k, (lo, hi) in enumerate(arcs07) if lo < F(5, 4) <= hi))
chk("D4-07 (b) width of the event", 0.75, lambda: F(5, 4) - F(1, 2))
chk("D4-07 (c) arc holding 0.6", 3, lambda: next(k + 1 for k, (lo, hi) in enumerate(arcs07) if lo <= F(6, 10) < hi))
chk("D4-07 (c) bound", F(1, 8), lambda: len07(*arcs07[2]))
# the bound 1/n for n = 2^k arcs: the largest number below all of them is 0
chk("D4-07 (d) P(X = 0.6)", 0, lambda: F(0) if all(len07(*next((lo, hi) for lo, hi in
    [(F(2 * (j - 1), 2**k), F(2 * j, 2**k)) for j in range(1, 2**k + 1)] if lo <= F(6, 10) < hi)) == F(1, 2**k)
    for k in range(3, 16)) and F(1, 2**15) < F(1, 10**4) else None)
chk("D4-07 (check) PMF sum", 1, lambda: sum(len07(lo, hi) for lo, hi in arcs07))

# ── D4-08 a van arriving in a 20-minute window ───────────────────────────────
win08 = lambda lo, hi: (min(hi, F(20)) - max(lo, F(0))) / 20
chk("D4-08 (a) +-2 min", 0.2, lambda: win08(F(8), F(12)))
chk("D4-08 (a) S at 13:50", 10, lambda: 50 - 40)
chk("D4-08 (a) window length", 4, lambda: 12 - 8)
chk("D4-08 (b) 13:57 to 14:03", 0.15, lambda: win08(F(17), F(23)))
chk("D4-08 (b) S at 13:57", 17, lambda: 57 - 40)
chk("D4-08 (b) S at 14:03", 23, lambda: 60 + 3 - 40)
chk("D4-08 (c) +-0.5 min", 0.05, lambda: win08(F(10) - F(1, 2), F(10) + F(1, 2)))
chk("D4-08 (c) +-0.05 min", 0.005, lambda: win08(F(10) - F(1, 20), F(10) + F(1, 20)))
chk("D4-08 (c) exact moment", 0, lambda: win08(F(10), F(10)))
chk("D4-08 (check) P(S < 17)", F(17, 20), lambda: win08(F(0), F(17)))
chk("D4-08 (b) 3/20", F(3, 20), lambda: 1 - win08(F(0), F(17)))

# ── D4-09 linear CDF (x + 2)/5 on [-2, 3] ────────────────────────────────────
f09 = sp.Rational(1, 5)                                      # the density on [-2, 3]
chk("D4-09 (a) P(X > 1)", F(2, 5), lambda: R(I(f09, 1, 3)))
chk("D4-09 (a) F(1)", F(3, 5), lambda: R(I(f09, -2, 1)))
chk("D4-09 (b) P(X < 0)", F(2, 5), lambda: R(I(f09, -2, 0)))
chk("D4-09 (c) P(-1 < X <= 2.5)", F(7, 10), lambda: R(I(f09, -1, sp.Rational(5, 2))))
chk("D4-09 (c) 5 F(2.5)", 4.5, lambda: F(5, 2) + 2)
chk("D4-09 (c) 5 P", 3.5, lambda: 5 * R(I(f09, -1, sp.Rational(5, 2))))
chk("D4-09 (d) a", 2, lambda: R(sp.solve(sp.Eq(I(f09, -2, x), sp.Rational(4, 5)), x)[0]))
chk("D4-09 (d) a + 2", 4, lambda: F(4, 5) * 5)
chk("D4-09 (check) P(0 <= X <= 1)", F(1, 5), lambda: R(I(f09, 0, 1)))

# ── D4-10 CDF c (v + 2)^2 on [-2, 4] ─────────────────────────────────────────
c10 = 1 / sp.Rational(36)
f10 = sp.diff(c10 * (x + 2)**2, x)
chk("D4-10 (a) c", F(1, 36), lambda: R(1 / ((4 + 2)**2)))
chk("D4-10 (a) 36c", 36, lambda: (4 + 2)**2)
chk("D4-10 (b) P(V > 1)", F(3, 4), lambda: R(I(f10, 1, 4)))
chk("D4-10 (b) F(1) in 36ths", F(9, 36), lambda: R(I(f10, -2, 1)))
chk("D4-10 (b) 27/36", F(27, 36), lambda: R(I(f10, 1, 4)))
chk("D4-10 (c) P(-3 < V <= 0)", F(1, 9), lambda: R(I(f10, -2, 0)))
chk("D4-10 (c) F(0) in 36ths", F(4, 36), lambda: R(I(f10, -2, 0)))
chk("D4-10 (d) F(a)", F(4, 9), lambda: 1 - F(5, 9))
chk("D4-10 (d) (a + 2)^2", 16, lambda: F(4, 9) * 36)
# the quantile found by bisection on the CDF itself
def a10():
    """The v in [-2, 4] with P(V > v) = 5/9, by bisection."""
    lo, hi = F(-2), F(4)
    for _ in range(80):
        mid = (lo + hi) / 2
        lo, hi = (mid, hi) if 1 - (mid + 2)**2 / 36 > F(5, 9) else (lo, mid)
    return float(lo)
chk("D4-10 (d) a", 2, a10)
chk("D4-10 (d) a + 2", 4, lambda: a10() + 2)
chk("D4-10 (d) rejected root", 6, lambda: abs(-4 - 2))
chk("D4-10 (check) density factor", 2, lambda: R(f10.subs(x, -1) * 36))
chk("D4-10 (check) F(2) in 36ths", F(16, 36), lambda: R(I(f10, -2, 2)))

# ── D4-11 CDF in five pieces with a flat middle ──────────────────────────────
# the density read off each rising piece; probabilities as areas
f11 = sp.Piecewise((0, x < -1), (sp.Rational(1, 5), x < 1), (0, x < 2), (sp.Rational(3, 10), x < 4), (0, True))
chk("D4-11 (a) P(1 < X < 2)", 0, lambda: R(I(f11, 1, 2)))
chk("D4-11 (a) F at the flat piece", F(2, 5), lambda: R(I(f11, -1, sp.Rational(3, 2))))
chk("D4-11 (b) P(X <= 0)", F(1, 5), lambda: R(I(f11, -1, 0)))
chk("D4-11 (b) P(0.5 < X <= 2.5)", F(1, 4), lambda: R(I(f11, sp.Rational(1, 2), sp.Rational(5, 2))))
chk("D4-11 (b) F(2.5)", F(11, 20), lambda: R(I(f11, -1, sp.Rational(5, 2))))
chk("D4-11 (b) 3/20", F(3, 20), lambda: R(I(f11, 2, sp.Rational(5, 2))))
chk("D4-11 (b) 5 F(0.5)", 1.5, lambda: 5 * R(I(f11, -1, sp.Rational(1, 2))))
chk("D4-11 (b) F(0.5)", F(6, 20), lambda: R(I(f11, -1, sp.Rational(1, 2))))
chk("D4-11 (c) P(X > 3)", F(3, 10), lambda: R(I(f11, 3, 4)))
# the median by bisection on the area under the density, exactly in Fractions
def med11():
    """The m where the area of the D4-11 density from -1 reaches 1/2."""
    area = lambda m: F(1, 5) * (min(m, 1) + 1) + F(3, 10) * max(F(0), min(m, 4) - 2)
    lo, hi = F(-1), F(4)
    for _ in range(70):
        mid = (lo + hi) / 2
        lo, hi = (mid, hi) if area(mid) < F(1, 2) else (lo, mid)
    return float(lo)
chk("D4-11 (d) median", F(7, 3), med11)
chk("D4-11 (d) median decimal", 2.333, med11)
chk("D4-11 (d) 3(m - 2)/10", F(1, 10), lambda: F(1, 2) - F(2, 5))
chk("D4-11 (d) m - 2", F(1, 3), lambda: (F(1, 2) - F(2, 5)) * F(10, 3))
chk("D4-11 (check) F(7/3)", F(1, 2), lambda: R(I(f11, -1, sp.Rational(7, 3))))
chk("D4-11 (check) 6/10", F(6, 10), lambda: R(I(f11, 2, 4)))
chk("D4-11 (d) 14:20 minutes", 20, lambda: (F(7, 3) - 2) * 60)

# ── D4-12 linear CDF (y - 1)/6 on [1, 7] ─────────────────────────────────────
f12 = sp.Rational(1, 6)
chk("D4-12 (b) P(Y <= 4)", F(1, 2), lambda: R(I(f12, 1, 4)))
chk("D4-12 (b) F(4)", F(3, 6), lambda: R(I(f12, 1, 4)))
chk("D4-12 (b) P(Y > 5.5)", F(1, 4), lambda: R(I(f12, sp.Rational(11, 2), 7)))
chk("D4-12 (b) 6 F(5.5)", 4.5, lambda: 6 * R(I(f12, 1, sp.Rational(11, 2))))
chk("D4-12 (b) 6 P(Y > 5.5)", 1.5, lambda: 6 * R(I(f12, sp.Rational(11, 2), 7)))
chk("D4-12 (c) P(0 < Y <= 2.5)", F(1, 4), lambda: R(I(f12, 1, sp.Rational(5, 2))))
chk("D4-12 (d) P(2 <= Y <= 3)", F(1, 6), lambda: R(I(f12, 2, 3)))
chk("D4-12 (d) F(3)", F(2, 6), lambda: R(I(f12, 1, 3)))

# ── D4-13 PDF c x on [1, 3] ──────────────────────────────────────────────────
c13 = 1 / I(x, 1, 3)
f13 = c13 * x
chk("D4-13 (a) c", F(1, 4), lambda: R(c13))
chk("D4-13 (a) area in units of c", 4, lambda: R(I(x, 1, 3)))
chk("D4-13 (b) P(X <= 2)", F(3, 8), lambda: R(I(f13, 1, 2)))
chk("D4-13 (b) x^2/2 bracket", F(3, 2), lambda: R(I(x, 1, 2)))
chk("D4-13 (b) P(X > 2.5)", F(11, 32), lambda: R(I(f13, sp.Rational(5, 2), 3)))
chk("D4-13 (b) 2.5^2", 6.25, lambda: F(5, 2) ** 2)
chk("D4-13 (b) 8 P(X > 2.5)", 2.75, lambda: 8 * R(I(f13, sp.Rational(5, 2), 3)))
chk("D4-13 (c) F(3)", 1, lambda: R(I(f13, 1, 3)))
chk("D4-13 (check) 8 F(2.5)", 5.25, lambda: 8 * R(I(f13, 1, sp.Rational(5, 2))))
chk("D4-13 (err) wrong c", F(2, 9), lambda: R(1 / I(x, 0, 3)))

# ── D4-14 Rayleigh with a = 2 ────────────────────────────────────────────────
f14 = lambda v: 4 * v * math.exp(-2 * v * v)
chk("D4-14 (b) total area", 1, lambda: R(I(4 * x * sp.exp(-2 * x**2), 0, sp.oo)))
chk("D4-14 (c) e^-0.5", 0.6065, lambda: math.exp(-0.5))
chk("D4-14 (c) e^-2", 0.1353, lambda: math.exp(-2))
chk("D4-14 (c) P(0.5 < X <= 1)", 0.4712, lambda: num(f14, 0.5, 1))
# the median by bisection on the numerical CDF
def med14():
    """The m where the area under the Rayleigh density from 0 reaches 1/2."""
    lo, hi = 0.0, 3.0
    for _ in range(60):
        mid = (lo + hi) / 2
        lo, hi = (mid, hi) if num(f14, 0, mid) < 0.5 else (lo, mid)
    return lo
chk("D4-14 (d) median", 0.5887, med14)
chk("D4-14 (d) ln2 / 2", 0.3466, lambda: math.log(2) / 2)

# ── D4-15 PDF a + b x on [0, 2] ──────────────────────────────────────────────
a15, b15 = sp.symbols("a b")
chk("D4-15 (a) b = 1/2 - a", F(1, 2), lambda: R(sp.solve(sp.Eq(I(a15 + b15 * x, 0, 2), 1), b15)[0].subs(a15, 0)))
chk("D4-15 (a) largest a", 1, lambda: R(sp.solve(sp.Eq((a15 + 2 * b15).subs(b15, sp.Rational(1, 2) - a15), 0), a15)[0]))
chk("D4-15 (c) b", F(1, 4), lambda: F(1, 2) - F(1, 4))
f15 = (1 + x) / 4
chk("D4-15 (c) E[X]", F(7, 6), lambda: R(I(1 - I(f15.subs(x, u), 0, x, u), 0, 2)))    # int (1 - F)
chk("D4-15 (c) E[X] decimal", 1.167, lambda: num(lambda v: v * (1 + v) / 4, 0, 2))
chk("D4-15 (c) 14/3", F(14, 3), lambda: R(2 + sp.Rational(8, 3)))
chk("D4-15 (c) P(X > 1)", F(5, 8), lambda: R(I(f15, 1, 2)))
chk("D4-15 (c) F(1) parts", F(1, 8), lambda: R(I(x / 4, 0, 1)))
chk("D4-15 (check) 5/2", F(5, 2), lambda: R((x + x**2 / 2).subs(x, 2) - (x + x**2 / 2).subs(x, 1)))
chk("D4-15 (check) area at a = 0", 1, lambda: R(I(x / 2, 0, 2)))
chk("D4-15 (check) area at a = 1", 1, lambda: R(I(1 - x / 2, 0, 2)))

# ── D4-16 CDF x(4 - x)/4 on [0, 2] ───────────────────────────────────────────
F16 = x * (4 - x) / 4
f16 = sp.diff(F16, x)
chk("D4-16 (a) f(0)", 1, lambda: R(f16.subs(x, 0)))
chk("D4-16 (b) area", 1, lambda: R(I(f16, 0, 2)))
chk("D4-16 (c) P(X > 1)", F(1, 4), lambda: R(I(f16, 1, 2)))
chk("D4-16 (c) F(1) numerator", 3, lambda: R(4 * F16.subs(x, 1)))
chk("D4-16 (d) P(0 < X <= 0.1)", 0.0975, lambda: num(lambda v: (2 - v) / 2, 0, 0.1))
chk("D4-16 (d) 4 - 0.1", 3.9, lambda: 4 - F(1, 10))
chk("D4-16 (d) approximation", 0.1, lambda: R(f16.subs(x, 0)) * F(1, 10))
chk("D4-16 (check) gap", 0.0025, lambda: F(1, 10) - R(F16.subs(x, sp.Rational(1, 10))))

# ── D4-17 uniform on [-2, 4] and Y = X^2 ─────────────────────────────────────
f17 = sp.Rational(1, 6)
chk("D4-17 (a) E[X]", 1, lambda: R(I(x * f17, -2, 4)))
chk("D4-17 (a) bracket of x^2/2", 6, lambda: R(I(x, -2, 4)))
chk("D4-17 (a) E[X^2]", 4, lambda: R(I(x**2 * f17, -2, 4)))
chk("D4-17 (a) 64/3", F(64, 3), lambda: R(sp.Rational(4**3, 3)))
chk("D4-17 (a) 8/3", F(8, 3), lambda: R(sp.Rational(2**3, 3)))
chk("D4-17 (a) Var[X]", 3, lambda: R(I((x - 1)**2 * f17, -2, 4)))
chk("D4-17 (b) h(E[X])", 1, lambda: R(I(x * f17, -2, 4)) ** 2)
chk("D4-17 (c) E[Y^2]", F(176, 5), lambda: R(I(x**4 * f17, -2, 4)))
chk("D4-17 (c) E[Y^2] decimal", 35.2, lambda: num(lambda v: v**4 / 6, -2, 4))
chk("D4-17 (c) 1024/5", F(1024, 5), lambda: R(sp.Rational(4**5, 5)))
chk("D4-17 (c) 32/5", F(32, 5), lambda: R(sp.Rational(2**5, 5)))
chk("D4-17 (c) Var[Y]", 19.2, lambda: R(I((x**2 - 4)**2 * f17, -2, 4)))
chk("D4-17 (d) P(Y <= 1)", F(1, 3), lambda: R(I(f17, -1, 1)))
chk("D4-17 (d) 2/6", F(2, 6), lambda: R(I(f17, -1, 1)))
chk("D4-17 (check) 36/12", 3, lambda: F((4 + 2)**2, 12))

# ── D4-18 PDF y/8 on [0, 4] ──────────────────────────────────────────────────
f18 = x / 8
mu18 = sp.Rational(8, 3)
s18 = math.sqrt(8 / 9)
chk("D4-18 (a) E[Y]", F(8, 3), lambda: R(I(1 - I(f18.subs(x, u), 0, x, u), 0, 4)))     # int (1 - F)
chk("D4-18 (a) E[Y] decimal", 2.667, lambda: num(lambda v: v * v / 8, 0, 4))
chk("D4-18 (a) 64/3", F(64, 3), lambda: R(I(x**2, 0, 4)))
chk("D4-18 (b) E[Y^2]", 8, lambda: R(I(x**2 * f18, 0, 4)))
chk("D4-18 (b) 64", 64, lambda: R(I(x**3, 0, 4)))
chk("D4-18 (b) 64/9", F(64, 9), lambda: R(mu18**2))
chk("D4-18 (b) Var[Y]", F(8, 9), lambda: R(I((x - mu18)**2 * f18, 0, 4)))
chk("D4-18 (c) sigma_Y", 0.9428, lambda: math.sqrt(num(lambda v: (v - 8 / 3)**2 * v / 8, 0, 4)))
chk("D4-18 (d) within one sigma", 0.6285, lambda: num(lambda v: v / 8, 8 / 3 - s18, 8 / 3 + s18))
chk("D4-18 (d) lower end inside", 1, lambda: int(8 / 3 - s18 > 0))
chk("D4-18 (check) area", 1, lambda: R(I(f18, 0, 4)))
chk("D4-18 (check) middle", 2, lambda: F(4, 2))

# ── D4-19 CDF (v + 2)^2 / 25 on [-2, 3] ──────────────────────────────────────
F19 = (x + 2)**2 / 25
f19 = sp.diff(F19, x)
chk("D4-19 (b) E[V]", F(4, 3), lambda: R(-2 + I(1 - F19, -2, 3)))                    # a + int (1 - F)
chk("D4-19 (b) bracket at 3", 18, lambda: R((x**3 / 3 + x**2).subs(x, 3)))
chk("D4-19 (b) bracket at -2", F(4, 3), lambda: R((x**3 / 3 + x**2).subs(x, -2)))
chk("D4-19 (b) 50/3", F(50, 3), lambda: R(I(x**2 + 2 * x, -2, 3)))
chk("D4-19 (c) E[V^2]", F(19, 6), lambda: R(I(x**2 * f19, -2, 3)))
chk("D4-19 (c) 153/4", F(153, 4), lambda: R((x**4 / 4 + 2 * x**3 / 3).subs(x, 3)))
chk("D4-19 (c) 4/3 term", F(4, 3), lambda: -R((x**4 / 4 + 2 * x**3 / 3).subs(x, -2)))
chk("D4-19 (c) 475/12", F(475, 12), lambda: R(I(x**3 + 2 * x**2, -2, 3)))
chk("D4-19 (c) 57/18", F(57, 18), lambda: F(19, 6))
chk("D4-19 (c) 32/18", F(32, 18), lambda: F(4, 3) ** 2)
chk("D4-19 (c) Var[V]", F(25, 18), lambda: R(I((x - sp.Rational(4, 3))**2 * f19, -2, 3)))
chk("D4-19 (c) Var[V] decimal", 1.389, lambda: num(lambda v: (v - 4 / 3)**2 * 2 * (v + 2) / 25, -2, 3))
chk("D4-19 (fig) sigma_V", 1.179, lambda: math.sqrt(num(lambda v: (v - 4 / 3)**2 * 2 * (v + 2) / 25, -2, 3)))
chk("D4-19 (d) E[V^3]", 7, lambda: R(I(x**3 * f19, -2, 3)))
chk("D4-19 (d) 891/10", F(891, 10), lambda: R((x**5 / 5 + x**4 / 2).subs(x, 3)))
chk("D4-19 (d) 16/10", F(16, 10), lambda: R((x**5 / 5 + x**4 / 2).subs(x, -2)))
chk("D4-19 (d) 175/2", F(175, 2), lambda: R(I(x**4 + 2 * x**3, -2, 3)))
chk("D4-19 (check) area", 1, lambda: R(I(f19, -2, 3)))
chk("D4-19 (err) mean cubed", F(64, 27), lambda: F(4, 3) ** 3)

# ── D4-20 PDF c y^2 on [-2, 2] ───────────────────────────────────────────────
c20 = 1 / I(x**2, -2, 2)
f20 = c20 * x**2
chk("D4-20 (a) c", F(3, 16), lambda: R(c20))
chk("D4-20 (a) 16/3", F(16, 3), lambda: R(I(x**2, -2, 2)))
chk("D4-20 (b) E[Y]", 0, lambda: R(I(x * f20, -2, 2)))
chk("D4-20 (c) E[Y^2]", F(12, 5), lambda: R(I(x**2 * f20, -2, 2)))
chk("D4-20 (c) 64/5", F(64, 5), lambda: R(I(x**4, -2, 2)))
chk("D4-20 (c) Var[Y]", F(12, 5), lambda: R(I(x**2 * f20, -2, 2) - I(x * f20, -2, 2)**2))
chk("D4-20 (d) sigma^2", 2.4, lambda: R(I(x**2 * f20, -2, 2)))
chk("D4-20 (d) sigma_Y", 1.549, lambda: math.sqrt(num(lambda v: 3 * v**4 / 16, -2, 2)))
chk("D4-20 (d) P(|Y| <= sigma)", 0.4648, lambda: num(lambda v: 3 * v * v / 16, -math.sqrt(2.4), math.sqrt(2.4)))
chk("D4-20 (err) Gaussian share", 0.68, lambda: _round(float(table(2 * phi_t(1) - 1, 2 * Phi(1) - 1, 2 * H4)), 2))

# ── D4-21 exponential with variance 16 ───────────────────────────────────────
lam21 = 1 / math.sqrt(16)
f21 = lambda v: lam21 * math.exp(-lam21 * v)
chk("D4-21 (a) lambda", F(1, 4), lambda: R(1 / sp.sqrt(16)))
chk("D4-21 (b) E[Y]", 4, lambda: num(lambda v: v * f21(v), 0, math.inf))
chk("D4-21 (b) E[Y^2]", 32, lambda: num(lambda v: v * v * f21(v), 0, math.inf))    # by integration, not the formula
chk("D4-21 (c) P(Y > 10)", 0.08208, lambda: num(f21, 10, math.inf))
chk("D4-21 (c) exponent", 2.5, lambda: F(10, 4))
chk("D4-21 (d) P(2 < Y <= 10)", 0.5244, lambda: num(f21, 2, 10))
chk("D4-21 (d) e^-0.5", 0.6065, lambda: num(f21, 2, math.inf))
chk("D4-21 (check) P(Y <= 2)", 0.3935, lambda: num(f21, 0, 2))

# ── D4-22 uniform with mean 6 and P(U > 9) = 1/5 ─────────────────────────────
w22 = sp.symbols("w", positive=True)
w22v = sp.solve(sp.Eq((6 + w22 - 9) / (2 * w22), sp.Rational(1, 5)), w22)[0]
chk("D4-22 (a) w", 5, lambda: R(w22v))
chk("D4-22 (a) 3w", 15, lambda: R(3 * w22v))
chk("D4-22 (a) a", 1, lambda: R(6 - w22v))
chk("D4-22 (a) b", 11, lambda: R(6 + w22v))
f22 = sp.Rational(1, 10)
chk("D4-22 (b) P(U < 4)", F(3, 10), lambda: R(I(f22, 1, 4)))
chk("D4-22 (c) Var[U]", F(25, 3), lambda: R(I((x - 6)**2 * f22, 1, 11)))
chk("D4-22 (c) 100/12", F(100, 12), lambda: R(I((x - 6)**2 * f22, 1, 11)))
chk("D4-22 (c) Var decimal", 8.333, lambda: num(lambda v: (v - 6)**2 / 10, 1, 11))
chk("D4-22 (c) sigma_U", 2.887, lambda: math.sqrt(num(lambda v: (v - 6)**2 / 10, 1, 11)))
chk("D4-22 (d) P(|U - 6| < 2)", F(2, 5), lambda: R(I(f22, 4, 8)))
chk("D4-22 (d) 4/10", F(4, 10), lambda: R(I(f22, 4, 8)))
chk("D4-22 (check) P(U > 9)", F(1, 5), lambda: R(I(f22, 9, 11)))

# ── D4-23 uniform from mean 2 and variance 12 ────────────────────────────────
a23, b23 = sp.symbols("a b", real=True)
sol23 = [s for s in sp.solve([sp.Eq((a23 + b23) / 2, 2), sp.Eq((b23 - a23)**2 / 12, 12)], [a23, b23]) if s[1] > s[0]][0]
chk("D4-23 (a) |a|", 4, lambda: abs(R(sol23[0])))
chk("D4-23 (a) b", 8, lambda: R(sol23[1]))
chk("D4-23 (a) (b - a)^2", 144, lambda: R((sol23[1] - sol23[0])**2))
chk("D4-23 (a) a + b", 4, lambda: R(sol23[0] + sol23[1]))
chk("D4-23 (b) density", F(1, 12), lambda: R(1 / (sol23[1] - sol23[0])))
f23 = sp.Rational(1, 12)
chk("D4-23 (c) P(|X| < 2)", F(1, 3), lambda: R(I(f23, -2, 2)))
chk("D4-23 (c) 4/12", F(4, 12), lambda: R(I(f23, -2, 2)))
chk("D4-23 (d) sigma_X", 3.464, lambda: math.sqrt(num(lambda v: (v - 2)**2 / 12, -4, 8)))
chk("D4-23 (d) E + sigma", 5.464, lambda: 2 + math.sqrt(num(lambda v: (v - 2)**2 / 12, -4, 8)))
chk("D4-23 (d) P(X > E + sigma)", 0.2113, lambda: num(lambda v: 1 / 12, 2 + math.sqrt(12), 8))
chk("D4-23 (check) 9.464", 9.464, lambda: 5.464 + 4)
chk("D4-23 (check) 2.536", 2.536, lambda: 12 - 9.464)
chk("D4-23 (err) 2 + 12", 14, lambda: 2 + 12)

# ── D4-24 two calling plans ──────────────────────────────────────────────────
lam24 = 0.2
f24 = lambda v: lam24 * math.exp(-lam24 * v)
costA = lambda: num(lambda v: 0.40 * v * f24(v), 0, math.inf)
costB = lambda: num(lambda v: (1.00 + 0.50 * max(v - 5, 0)) * f24(v), 0, 5) + num(lambda v: (1.00 + 0.50 * (v - 5)) * f24(v), 5, math.inf)
chk("D4-24 (a) E[cost A]", 2.00, costA)
chk("D4-24 (a) E[T]", 5, lambda: num(lambda v: v * f24(v), 0, math.inf))
chk("D4-24 (c) E[(T - 5)^+]", 1.839, lambda: num(lambda v: (v - 5) * f24(v), 5, math.inf))
chk("D4-24 (c) E[cost B]", 1.920, costB)
chk("D4-24 (c) 0.50 x 5", 2.5, lambda: F(1, 2) * 5)
chk("D4-24 (d) saving", 0.080, lambda: F(2) - F("1.920"))
chk("D4-24 (check) P(T > 5)", 0.3679, lambda: num(f24, 5, math.inf))
# (b) for several s: the integral against the closed form P(T > s)/lambda
chk("D4-24 (b) formula at s = 2", 1, lambda: round(num(lambda v: (v - 2) * f24(v), 2, math.inf) / (math.exp(-lam24 * 2) / lam24), 12))

# ── D4-25 exponential delay, lambda = 0.4 per ms ─────────────────────────────
lam25 = 0.4
f25 = lambda v: lam25 * math.exp(-lam25 * v)
chk("D4-25 (a) E[Y]", 2.5, lambda: R(1 / sp.Rational(2, 5)))
chk("D4-25 (a) P(Y > E[Y])", 0.3679, lambda: num(f25, 2.5, math.inf))
chk("D4-25 (b) 2E[Y]", 5, lambda: R(2 / sp.Rational(2, 5)))
chk("D4-25 (b) P(Y > 2E[Y])", 0.1353, lambda: num(f25, 5, math.inf))
chk("D4-25 (c) P(E < Y <= 2E)", 0.2325, lambda: num(f25, 2.5, 5))
def med25():
    """The median of the exponential (0.4) by bisection on the area."""
    lo, hi = 0.0, 20.0
    for _ in range(60):
        mid = (lo + hi) / 2
        lo, hi = (mid, hi) if num(f25, 0, mid) < 0.5 else (lo, mid)
    return lo
chk("D4-25 (d) median", 1.733, med25)
chk("D4-25 (check) e^{-0.4 x 1.733}", 0.5000, lambda: math.exp(-0.4 * 1.733))
chk("D4-25 (check) F(1.733)", 0.5, lambda: 1 - _round(math.exp(-0.4 * 1.733), 4))

# ── D4-26 Gaussian temperature, mean 22, sigma 4 ─────────────────────────────
z26 = lambda t: F(t - 22, 4)                                 # exact z of a temperature
chk("D4-26 (a) z", 1.5, lambda: z26(28))
chk("D4-26 (a) Phi(1.5)", 0.9332, lambda: phi_t(float(z26(28))))
chk("D4-26 (a) P(T > 28)", 0.0668, lambda: table(1 - phi_t(1.5), 1 - Phi(1.5), H4))
chk("D4-26 (b) |z|", 1.25, lambda: abs(z26(17)))
chk("D4-26 (b) Phi(1.25)", 0.8944, lambda: phi_t(1.25))
chk("D4-26 (b) P(T < 17)", 0.1056, lambda: table(1 - phi_t(1.25), Phi(-1.25), H4))
chk("D4-26 (c) |z low|", 0.5, lambda: abs(z26(20)))
chk("D4-26 (c) z high", 0.75, lambda: z26(25))
chk("D4-26 (c) Phi(0.75)", 0.7734, lambda: phi_t(0.75))
chk("D4-26 (c) Phi(0.5)", 0.6915, lambda: phi_t(0.5))
chk("D4-26 (c) Phi(-0.5)", 0.3085, lambda: 1 - phi_t(0.5))
chk("D4-26 (c) P(20 <= T <= 25)", 0.4649, lambda: table(phi_t(0.75) - (1 - phi_t(0.5)), Phi(0.75) - Phi(-0.5), 2 * H4))
chk("D4-26 (c) exact value", 0.4648, lambda: num(lambda v: math.exp(-(v - 22)**2 / 32) / math.sqrt(32 * math.pi), 20, 25))
chk("D4-26 (check) P(17 < T < 20)", 0.2029, lambda: table((1 - phi_t(0.5)) - (1 - phi_t(1.25)), Phi(-0.5) - Phi(-1.25), 2 * H4))
chk("D4-26 (check) P(25 < T < 28)", 0.1598, lambda: table(phi_t(1.5) - phi_t(0.75), Phi(1.5) - Phi(0.75), 2 * H4))
chk("D4-26 (check) sum", 1.0000, lambda: (1 - phi_t(1.5)) + (1 - phi_t(1.25)) + (phi_t(0.75) - 1 + phi_t(0.5))
    + (phi_t(1.25) - phi_t(0.5)) + (phi_t(1.5) - phi_t(0.75)))

# ── D4-27 bag weight, sigma 8, P(W <= 512) = 0.9332 ──────────────────────────
# the z read back from the table: the grid point whose entry is 0.9332
z27 = lambda: next(F(k, 100) for k in range(0, 300) if phi_t(k / 100) == F("0.9332"))
chk("D4-27 (a) z", 1.5, z27)
chk("D4-27 (a) mu", 500, lambda: 512 - 8 * z27())
chk("D4-27 (a) 512 - mu", 12, lambda: 8 * z27())
chk("D4-27 (b) |z|", 1.25, lambda: abs(F(490 - 500, 8)))
chk("D4-27 (b) Phi(1.25)", 0.8944, lambda: phi_t(1.25))
chk("D4-27 (b) P(W < 490)", 0.1056, lambda: table(1 - phi_t(1.25), Phi(-1.25), H4))
chk("D4-27 (c) P(490 <= W <= 512)", 0.8276, lambda: table(phi_t(1.5) - (1 - phi_t(1.25)), Phi(1.5) - Phi(-1.25), 2 * H4))
chk("D4-27 (c) exact value", 0.8275, lambda: num(lambda v: math.exp(-(v - 500)**2 / 128) / math.sqrt(128 * math.pi), 490, 512))
chk("D4-27 (check) Q(1.5)", 0.0668, lambda: 1 - phi_t(1.5))
chk("D4-27 (check) sum", 1.0000, lambda: (1 - phi_t(1.25)) + (phi_t(1.5) - 1 + phi_t(1.25)) + (1 - phi_t(1.5)))

# ── D4-28 test score, mean 75, P(T < 69) = 0.2266 ────────────────────────────
z28 = lambda: next(F(k, 100) for k in range(0, 300) if 1 - phi_t(k / 100) == F("0.2266"))
chk("D4-28 (a) 1 - 0.2266", 0.7734, lambda: 1 - F("0.2266"))
chk("D4-28 (a) |z|", 0.75, z28)
chk("D4-28 (a) 75 - 69", 6, lambda: 75 - 69)
chk("D4-28 (a) sigma", 8, lambda: 6 / z28())
chk("D4-28 (a) Var[T]", 64, lambda: (6 / z28()) ** 2)
chk("D4-28 (b) |z low|", 1.5, lambda: abs(F(63 - 75, 8)))
chk("D4-28 (b) z high", 1, lambda: F(83 - 75, 8))
chk("D4-28 (b) Phi(1)", 0.8413, lambda: phi_t(1))
chk("D4-28 (b) Phi(1.5)", 0.9332, lambda: phi_t(1.5))
chk("D4-28 (b) 1 - Phi(1.5)", 0.0668, lambda: 1 - phi_t(1.5))
chk("D4-28 (b) P(63 < T <= 83)", 0.7745, lambda: table(phi_t(1) - (1 - phi_t(1.5)), Phi(1) - Phi(-1.5), 2 * H4))
chk("D4-28 (c) z", 1.5, lambda: F(87 - 75, 8))
chk("D4-28 (c) P(T > 87)", 0.0668, lambda: table(1 - phi_t(1.5), 1 - Phi(1.5), H4))
chk("D4-28 (check) P(T < 69) with sigma 8", 0.2266, lambda: table(1 - phi_t(0.75), Phi(-0.75), H4))

# ── D4-29 reservoir level, variance 100, median 30 ───────────────────────────
chk("D4-29 (a) sigma", 10, lambda: R(sp.sqrt(100)))
chk("D4-29 (b) z", 2, lambda: F(50 - 30, 10))
chk("D4-29 (b) Phi(2)", 0.97725, lambda: phi_t(2))
chk("D4-29 (b) P(L > 50)", 0.02275, lambda: table(1 - phi_t(2), 1 - Phi(2), H5))
chk("D4-29 (c) z", 3.2, lambda: F(62 - 30, 10))
chk("D4-29 (c) Q(3.2)", 0.000687, lambda: table(q_t(3.2), 1 - Phi(3.2), F(1, 2 * 10**6)))
chk("D4-29 (d) |z|", 4.2, lambda: abs(F(-12 - 30, 10)))
chk("D4-29 (d) Q(4.2)", 0.0000133, lambda: table(q_t(4.2), Phi(-4.2), F(1, 2 * 10**7)))
chk("D4-29 (c) mantissa of Q(3.2)", 6.87, lambda: q_t(3.2) * 10**4)
chk("D4-29 (d) mantissa of Q(4.2)", 1.33, lambda: q_t(4.2) * 10**5)

# ── D4-30 four Gaussians ─────────────────────────────────────────────────────
chk("D4-30 (a) z", 1.7, lambda: F("5.1") / 3)
chk("D4-30 (a) P(X <= 5.1)", 0.9554, lambda: table(phi_t(1.7), Phi(1.7), H4))
chk("D4-30 (b) |z low|", 1.6, lambda: abs((F("3.2") - 4) / F("0.5")))
chk("D4-30 (b) z high", 1.2, lambda: (F("4.6") - 4) / F("0.5"))
chk("D4-30 (b) Phi(1.2)", 0.8849, lambda: phi_t(1.2))
chk("D4-30 (b) Phi(1.6)", 0.9452, lambda: phi_t(1.6))
chk("D4-30 (b) 1 - Phi(1.6)", 0.0548, lambda: 1 - phi_t(1.6))
chk("D4-30 (b) P(3.2 < Y <= 4.6)", 0.8301, lambda: table(phi_t(1.2) - (1 - phi_t(1.6)), Phi(1.2) - Phi(-1.6), 2 * H4))
chk("D4-30 (c) z", 0.5, lambda: F(0 - (-2), 4))
chk("D4-30 (c) P(W > 0)", 0.3085, lambda: table(1 - phi_t(0.5), 1 - Phi(0.5), H4))
chk("D4-30 (d) Q(1.5)", 0.0668, lambda: 1 - phi_t(1.5))
chk("D4-30 (d) P(|V - mu| > 1.5 sigma)", 0.1336, lambda: table(2 * (1 - phi_t(1.5)), 2 * (1 - Phi(1.5)), 2 * H4))
chk("D4-30 (check) Q(1.2)", 0.1151, lambda: 1 - phi_t(1.2))
chk("D4-30 (check) 1 - Q(1.2) - Q(1.6)", 0.8301, lambda: 1 - (1 - phi_t(1.2)) - (1 - phi_t(1.6)))
chk("D4-30 (err) z with the variance", 2.4, lambda: (F("4.6") - 4) / F("0.25"))

# ── numbers found by the reverse sweep (printed, not yet re-derived) ────────
chk("D4-02 (c) 3/16", F(3, 16), lambda: R(c02 * 2))
chk("D4-05 (c) lambda", F(1, 40), lambda: R(1 / I(x * sp.exp(-x / 40) / 40, 0, sp.oo)))
chk("D4-06 (err) cos(pi/4)", 0.7071, lambda: math.cos(2 * math.pi * num(lambda v: 4 * v, 0, 0.25)))
chk("D4-08 (err) 6/20", 0.3, lambda: F(23 - 17, 20))
chk("D4-09 (check) F(2)", F(4, 5), lambda: R(I(f09, -2, 2)))
chk("D4-13 (b) factor 1/8", F(1, 8), lambda: R(c13 / 2))
chk("D4-13 (a) x^2/2 at 3", F(9, 2), lambda: R((x**2 / 2).subs(x, 3)))
chk("D4-15 (check) x + x^2/2 at 1", F(3, 2), lambda: R((x + x**2 / 2).subs(x, 1)))
chk("D4-15 (c) x^3/3 at 2", F(8, 3), lambda: R((x**3 / 3).subs(x, 2)))
chk("D4-16 (c) 2x - x^2/2 at 1", F(3, 2), lambda: R((2 * x - x**2 / 2).subs(x, 1)))
chk("D4-17 (a) density", F(1, 6), lambda: R(1 / I(1, -2, 4)))
chk("D4-18 (d) factor 1/4", F(1, 4), lambda: R(4 * sp.Rational(1, 16)))
chk("D4-19 (b) factor 2/25", F(2, 25), lambda: R(sp.diff(F19, x).coeff(x, 1)))
chk("D4-19 (check) E[V + 2]", F(10, 3), lambda: R(I((x + 2) * f19, -2, 3)))
chk("D4-19 (check) int u^2 from 0 to 5", F(125, 3), lambda: R(I(u**2, 0, 5, u)))
chk("D4-24 (b) lambda", F(1, 5), lambda: R(1 / I(x * sp.exp(-x / 5) / 5, 0, sp.oo)))
chk("D4-30 (c) Phi(0.5)", 0.6915, lambda: phi_t(0.5))
chk("D4-30 (err) variance", 0.25, lambda: F("0.5") ** 2)

# ── values the questions state in words, not as a number ─────────────────────
NOT_PRINTED = {
    # printed only inside an exponent, which the runner strips
    "D4-04 (b) remaining wait", "D4-06 (check) lambda t", "D4-21 (c) exponent",
}
assert NOT_PRINTED <= {c["name"] for c in CHECKS}       # every exemption names a real check
for c in CHECKS:
    if c["name"] in NOT_PRINTED:
        c["text"] = False


def main() -> int:
    from verify_drills import load_texts, numeric_checks, text_checks   # the shared comparison
    mod = sys.modules[__name__]
    texts = load_texts(mod)
    passed, failed = numeric_checks(mod, texts)
    tp, tf, te = text_checks(mod, texts)
    print(f"{passed + tp} passed, {failed + tf} failed, {te} exempt")
    return 1 if failed + tf else 0


if __name__ == "__main__":
    sys.exit(main())
