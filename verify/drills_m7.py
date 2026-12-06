"""Re-derives every number stated in the Module 7 practice solutions.

Each entry of CHECKS reaches a stated number by a route the worked solution
does not take. A conditional PMF is rebuilt by enumerating the outcomes or
the cells of the joint table with exact fractions, and its moments are sums
over that enumeration. A conditional PDF is integrated exactly with sympy,
often in the other order of integration, and every region probability is
also met by scipy's dblquad. A conditional density is integrated to 1, and
a mean E[X] is reached both from the marginal and from E[E[X|Y]]. A
Gaussian answer is table arithmetic on entries rounded here from erfc.

The runner reads printed numbers without their signs, so sign_checks then
holds each negative result to its minus sign in the question text, in the
form of drills_m5.py.

Run from verify/:  ../.venv/bin/python drills_m7.py
"""

import math
import re
import sys
from decimal import Decimal, ROUND_HALF_EVEN
from fractions import Fraction as F
from itertools import product

import sympy as sp
from scipy.integrate import dblquad, quad

JS_FILE = "98_drill_m7.js"  # the question data these checks are tied to

CHECKS = []

x, y, t, u, w = sp.symbols("x y t u w", real=True)   # integration variables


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


def given(pmf, keep):
    """(P(B), conditional PMF) of a PMF {outcome: p} given the outcomes with keep(k)."""
    pB = sum(p for k, p in pmf.items() if keep(k))
    return pB, {k: p / pB for k, p in pmf.items() if keep(k)}


def ev(pmf, g=lambda k: k):
    """Mean of g over a PMF {outcome: p}."""
    return sum(g(k) * p for k, p in pmf.items())


def var(pmf, g=lambda k: k):
    """Variance of g over a PMF, by the definition, not the shortcut."""
    m = ev(pmf, g)
    return sum((g(k) - m) ** 2 * p for k, p in pmf.items())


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


# ═══ 7.1 ════════════════════════════════════════════════════════════════════

# ── D7-01 a PMF read from a CDF, given X > 0 ────────────────────────────────
F01 = [(-2, F("0.15")), (0, F("0.40")), (1, F("0.75")), (4, F(1))]   # CDF just after each jump
P01 = {k: Fk - (F01[i - 1][1] if i else 0) for i, (k, Fk) in enumerate(F01)}
pB01, c01 = given(P01, lambda k: k > 0)
chk("D7-01 (a) P_X(-2)", 0.15, lambda: P01[-2])
chk("D7-01 (a) P_X(0)", 0.25, lambda: P01[0])
chk("D7-01 (a) P_X(1)", 0.35, lambda: P01[1])
chk("D7-01 (a) P_X(4)", 0.25, lambda: P01[4])
chk("D7-01 (a) sum", 1, lambda: sum(P01.values()))
chk("D7-01 (b) P(B)", F(3, 5), lambda: 1 - F01[1][1])                 # 1 - F_X(0)
chk("D7-01 (b) P(B) as 0.60", 0.60, lambda: pB01)
chk("D7-01 (b) P_X|B(1)", F(7, 12), lambda: c01[1])
chk("D7-01 (b) P_X|B(4)", F(5, 12), lambda: c01[4])
chk("D7-01 (c) F_X|B on [1,4)", F(7, 12), lambda: (F01[2][1] - F01[1][1]) / (1 - F01[1][1]))
chk("D7-01 (d) P(X<=2|B)", F(7, 12), lambda: sum(p for k, p in c01.items() if k <= 2))
chk("D7-01 (check) 12/12", 1, lambda: sum(c01.values()))

# ── D7-02 binomial (5, 0.3) given X >= 1 ────────────────────────────────────
P02 = {k: math.comb(5, k) * F(3, 10) ** k * F(7, 10) ** (5 - k) for k in range(6)}
pB02, c02 = given(P02, lambda k: k >= 1)
chk("D7-02 (a) 0.7^5", F(16807, 100000), lambda: P02[0])
chk("D7-02 (a) P(B) exact", F(83193, 100000), lambda: pB02)
chk("D7-02 (a) P(B)", 0.8319, lambda: float(pB02))
for k, v in {1: "0.36015", 2: "0.3087", 3: "0.1323", 4: "0.02835", 5: "0.00243"}.items():
    chk(f"D7-02 (b) P_X({k})", F(v), lambda k=k: P02[k])
for k, v in {1: 0.4329, 2: 0.3711, 3: 0.1590, 4: 0.03408, 5: 0.002921}.items():
    chk(f"D7-02 (b) P_X|B({k})", v, lambda k=k: float(c02[k]))
chk("D7-02 (c) P(X>=3) exact", F(16308, 100000), lambda: sum(P02[k] for k in (3, 4, 5)))
chk("D7-02 (c) P(X>=3|B)", 0.1960, lambda: float(sum(c02[k] for k in (3, 4, 5))))
chk("D7-02 (d) P(X>=3)", 0.1631, lambda: float(1 - sum(P02[k] for k in (0, 1, 2))))
chk("D7-02 (check) kept sum", F(83193, 100000), lambda: sum(P02[k] for k in range(1, 6)))

# ── D7-03 2(3-x)/9 on [0,3] given 1 <= X <= 2 ───────────────────────────────
f03 = 2 * (3 - x) / 9
pB03 = sp.integrate(f03, (x, 1, 2))
fc03 = f03 / pB03
chk("D7-03 (a) P(B)", F(1, 3), lambda: R(pB03))
chk("D7-03 (a) bracket difference", F(3, 2), lambda: R(sp.integrate(3 - x, (x, 1, 2))))
chk("D7-03 (a) 2/9", F(2, 9), lambda: R(sp.diff(f03, x) * -1))       # coefficient of -x is 2/9
chk("D7-03 (a) area of f_X", 1, lambda: R(sp.integrate(f03, (x, 0, 3))))
chk("D7-03 (b) f_X|B at 1.5 = 2(1.5)/3", 1, lambda: R(fc03.subs(x, F(3, 2))))
chk("D7-03 (b) area", 1, lambda: R(sp.integrate(fc03, (x, 1, 2))))
FB03 = sp.integrate(fc03.subs(x, t), (t, 1, x))
chk("D7-03 (c) constant -5/3", F(5, 3), lambda: -R(sp.expand(FB03 - (2 * x - x ** 2 / 3))))
chk("D7-03 (c) 5/2 in the bracket", F(5, 2), lambda: R((3 * t - t ** 2 / 2).subs(t, 1)))
chk("D7-03 (d) F_X|B(1.5)", F(7, 12), lambda: R(FB03.subs(x, F(3, 2))))
chk("D7-03 (d) P(X>1.5|B)", F(5, 12), lambda: F(num(lambda s: 2 * (3 - s) / 9, 1.5, 2) / num(lambda s: 2 * (3 - s) / 9, 1, 2)).limit_denominator(1000))
chk("D7-03 (d) 3/4 = 1.5^2/3", F(3, 4), lambda: F(3, 2) ** 2 / 3)
chk("D7-03 (check) F at 2", 1, lambda: R(FB03.subs(x, 2)))
chk("D7-03 (check) 27/8", F(27, 8), lambda: 3 * F(3, 2) - F(3, 2) ** 2 / 2)
chk("D7-03 (check) 5/8", F(5, 8), lambda: 4 - F(27, 8))
chk("D7-03 (check) P(1.5<X<=2)", F(5, 36), lambda: R(sp.integrate(f03, (x, F(3, 2), 2))))
chk("D7-03 (check) 15/36", F(15, 36), lambda: R(sp.integrate(f03, (x, F(3, 2), 2)) * 3))

# ── D7-04 express and standard parcels ──────────────────────────────────────
pE04 = F(1, 5)
cE04 = {1: F(1, 2), 2: F(1, 2)}
cS04 = {n: F(1, 4) for n in (2, 3, 4, 5)}
J04 = {("E", n): pE04 * p for n, p in cE04.items()} | {("S", n): (1 - pE04) * p for n, p in cS04.items()}   # (type, days)
P04 = {}
for (typ, n), p in J04.items():
    P04[n] = P04.get(n, 0) + p
pB04, c04 = given(P04, lambda n: n <= 3)
chk("D7-04 (a) P_N(1)", 0.1, lambda: P04[1])
chk("D7-04 (a) P_N(2)", 0.3, lambda: P04[2])
chk("D7-04 (a) P_N(3)", 0.2, lambda: P04[3])
chk("D7-04 (a) 1/2 of 0.2", 0.1, lambda: J04[("E", 2)])
chk("D7-04 (a) 1/4 of 0.8", 0.2, lambda: J04[("S", 2)])
chk("D7-04 (a) P(E^c)", 0.8, lambda: 1 - pE04)
chk("D7-04 (b) P(B)", F(3, 5), lambda: pB04)
chk("D7-04 (b) P(B) as 0.6", 0.6, lambda: pB04)
chk("D7-04 (b) P_N|B(1)", F(1, 6), lambda: c04[1])
chk("D7-04 (b) P_N|B(2)", F(1, 2), lambda: c04[2])
chk("D7-04 (b) P_N|B(3)", F(1, 3), lambda: c04[3])
chk("D7-04 (c) P(E|B)", F(1, 3), lambda: sum(p for (typ, n), p in J04.items() if typ == "E" and n <= 3) / pB04)
chk("D7-04 (check) P(E^c|B)", F(2, 3), lambda: sum(p for (typ, n), p in J04.items() if typ == "S" and n <= 3) / pB04)
chk("D7-04 (check) 2/4 of 0.8", 0.4, lambda: sum(p for (typ, n), p in J04.items() if typ == "S" and n <= 3))
chk("D7-04 (err) equal weights", F(3, 8), lambda: (cE04[2] + cS04[2]) / 2)

# ── D7-05 a Gaussian mixture and the table ──────────────────────────────────
z_w, z_l = F(68 - 80, 6), F(68 - 62, 5)
phi2, phi12 = phi_t(2.00), phi_t(1.20)
arith05 = F(55, 100) * (1 - phi2) + F(45, 100) * phi12
exact05 = 0.55 * Phi(-2.0) + 0.45 * Phi(1.2)
chk("D7-05 (b) z wired |z| as 2.00", 2.00, lambda: -z_w)
chk("D7-05 (b) z wireless", 1.20, lambda: z_l)
chk("D7-05 (b) table Phi(2.00)", 0.97725, lambda: phi2)
chk("D7-05 (b) table Phi(1.20)", 0.8849, lambda: phi12)
chk("D7-05 (b) Q(2.00)", 0.02275, lambda: 1 - phi2)
chk("D7-05 (b) 0.55 x 0.02275", F("0.0125125"), lambda: F(55, 100) * (1 - phi2))
chk("D7-05 (b) 0.45 x 0.8849", F("0.398205"), lambda: F(45, 100) * phi12)
chk("D7-05 (b) sum exact", F("0.4107175"), lambda: table(arith05, exact05, F(55, 100) * H5 + F(45, 100) * H4))
chk("D7-05 (b) P(X<68)", 0.4107, lambda: float(arith05))
chk("D7-05 (c) P(wired|X<68)", 0.03046, lambda: float(F(55, 100) * (1 - phi2) / arith05))
chk("D7-05 (d) P(wireless|X<68)", 0.9695, lambda: float(F(45, 100) * phi12 / arith05))

# ── D7-06 geometric (0.2) given N > 8 ───────────────────────────────────────
P06 = lambda n: F(1, 5) * F(4, 5) ** (n - 1)
pB06 = 1 - sum(P06(n) for n in range(1, 9))        # complement of the first eight values
chk("D7-06 (a) P(B)", 0.1678, lambda: float(pB06))
chk("D7-06 (b) P_N|B(9) = 0.2", 0.2, lambda: P06(9) / pB06)
chk("D7-06 (b) P_N|B(15) = 0.2(0.8)^6", F(1, 5) * F(4, 5) ** 6, lambda: P06(15) / pB06)
chk("D7-06 (c) P(M=1|B) = P_N(1)", 0.2, lambda: P06(9) / pB06)
chk("D7-06 (d) P(N>12|B)", 0.4096, lambda: (1 - sum(P06(n) for n in range(1, 13))) / pB06)
chk("D7-06 (check) sum of P_N|B", 1, lambda: R(sp.summation(sp.Rational(1, 5) * sp.Rational(4, 5) ** (sp.Symbol("n") - 9), (sp.Symbol("n"), 9, sp.oo))))
chk("D7-06 (check) ratio 0.8", 0.8, lambda: P06(10) / P06(9))


# ═══ 7.2 ════════════════════════════════════════════════════════════════════

# ── D7-07 a triangular PDF on (0,6) given 1 < X < 5 ─────────────────────────
f07 = sp.Piecewise((x / 6, x <= 2), ((6 - x) / 12, True))
I07 = lambda g, a, b: sp.integrate(g * x / 6, (x, a, min(b, 2))) + sp.integrate(g * (6 - x) / 12, (x, max(a, 2), b))
pA07 = I07(1, 1, 5)
EA07 = I07(x, 1, 5) / pA07
EA207 = I07(x ** 2, 1, 5) / pA07
chk("D7-07 (a) P(A)", F(7, 8), lambda: R(pA07))
chk("D7-07 (a) P(A) by quad", F(7, 8), lambda: F(num(lambda s: s / 6 if s <= 2 else (6 - s) / 12, 1, 5)).limit_denominator(1000))
chk("D7-07 (a) first piece 3/12", F(3, 12), lambda: R(sp.integrate(x / 6, (x, 1, 2))))
chk("D7-07 (a) bracket 35/2", F(35, 2), lambda: R((6 * x - x ** 2 / 2).subs(x, 5)))
chk("D7-07 (a) bracket 10", 10, lambda: R((6 * x - x ** 2 / 2).subs(x, 2)))
chk("D7-07 (a) second piece 15/24", F(15, 24), lambda: R(sp.integrate((6 - x) / 12, (x, 2, 5))))
chk("D7-07 (b) 8/7", F(8, 7), lambda: 1 / R(pA07))
chk("D7-07 (b) 4x/21 at x=1", F(4, 21), lambda: R(F(8, 7) * f07.subs(x, 1)))
chk("D7-07 (b) 2(6-x)/21 at x=3", F(6, 21), lambda: R(F(8, 7) * f07.subs(x, 3)))
chk("D7-07 (b) 7/3", F(7, 3), lambda: R(sp.integrate(x ** 2, (x, 1, 2))))
chk("D7-07 (b) 100/3", F(100, 3), lambda: R((3 * x ** 2 - x ** 3 / 3).subs(x, 5)))
chk("D7-07 (b) 28/3", F(28, 3), lambda: R((3 * x ** 2 - x ** 3 / 3).subs(x, 2)))
chk("D7-07 (b) 28/63", F(28, 63), lambda: R(sp.integrate(4 * x ** 2 / 21, (x, 1, 2))))
chk("D7-07 (b) 144/63", F(144, 63), lambda: R(sp.integrate(2 * (6 * x - x ** 2) / 21, (x, 2, 5))))
chk("D7-07 (b) E[X|A]", F(172, 63), lambda: R(EA07))
chk("D7-07 (b) E[X|A] decimal", 2.730, lambda: float(EA07))
chk("D7-07 (c) 15/4", F(15, 4), lambda: R(sp.integrate(x ** 3, (x, 1, 2))))
chk("D7-07 (c) 375/4", F(375, 4), lambda: R((2 * x ** 3 - x ** 4 / 4).subs(x, 5)))
chk("D7-07 (c) 12", 12, lambda: R((2 * x ** 3 - x ** 4 / 4).subs(x, 2)))
chk("D7-07 (c) 15/21", F(15, 21), lambda: R(sp.integrate(4 * x ** 3 / 21, (x, 1, 2))))
chk("D7-07 (c) 327/42", F(327, 42), lambda: R(sp.integrate(2 * (6 * x ** 2 - x ** 3) / 21, (x, 2, 5))))
chk("D7-07 (c) 357/42", F(357, 42), lambda: R(EA207))
chk("D7-07 (c) E[X^2|A]", F(17, 2), lambda: R(EA207))
chk("D7-07 (c) (172/63)^2", F(29584, 3969), lambda: R(EA07 ** 2))
chk("D7-07 (c) Var[X|A]", F(8305, 7938), lambda: R(I07((x - EA07) ** 2, 1, 5) / pA07))   # by the definition
chk("D7-07 (c) Var[X|A] decimal", 1.046, lambda: float(R(EA207 - EA07 ** 2)))
chk("D7-07 (d) 4/9", F(4, 9), lambda: R(sp.integrate(x ** 2 / 6, (x, 0, 2))))
chk("D7-07 (d) 80/3", F(80, 3), lambda: R((3 * x ** 2 - x ** 3 / 3).subs(x, 6) - (3 * x ** 2 - x ** 3 / 3).subs(x, 2)))
chk("D7-07 (d) 20/9", F(20, 9), lambda: R(sp.integrate(x * (6 - x) / 12, (x, 2, 6))))
chk("D7-07 (d) E[X]", F(8, 3), lambda: R(I07(x, 0, 6)))
chk("D7-07 (d) 2/3", F(2, 3), lambda: R(sp.integrate(x ** 3 / 6, (x, 0, 2))))
chk("D7-07 (d) 8", 8, lambda: R(sp.integrate(x ** 2 * (6 - x) / 12, (x, 2, 6))))
chk("D7-07 (d) E[X^2]", F(26, 3), lambda: R(I07(x ** 2, 0, 6)))
chk("D7-07 (d) 64/9", F(64, 9), lambda: F(8, 3) ** 2)
chk("D7-07 (d) Var[X]", F(14, 9), lambda: R(I07((x - F(8, 3)) ** 2, 0, 6)))
chk("D7-07 (d) Var[X] decimal", 1.556, lambda: 14 / 9)
chk("D7-07 (d) E[X] decimal", 2.667, lambda: 8 / 3)
chk("D7-07 (check) 6/21", F(6, 21), lambda: R(sp.integrate(4 * x / 21, (x, 1, 2))))
chk("D7-07 (check) 15/21", F(15, 21), lambda: R(sp.integrate(2 * (6 - x) / 21, (x, 2, 5))))
chk("D7-07 (check) 15/2 bracket", F(15, 2), lambda: R(sp.integrate(6 - x, (x, 2, 5))))

# ── D7-08 goal difference given |X| >= 2 ────────────────────────────────────
P08 = {-2: F("0.10"), -1: F("0.20"), 0: F("0.30"), 1: F("0.15"), 2: F("0.15"), 3: F("0.10")}
pB08, c08 = given(P08, lambda k: abs(k) >= 2)
chk("D7-08 (a) P(B)", F(7, 20), lambda: pB08)
chk("D7-08 (a) P(B) as 0.35", 0.35, lambda: pB08)
chk("D7-08 (a) P_X|B(-2)", F(2, 7), lambda: c08[-2])
chk("D7-08 (a) P_X|B(2)", F(3, 7), lambda: c08[2])
chk("D7-08 (a) P_X|B(3)", F(2, 7), lambda: c08[3])
chk("D7-08 (b) |(-2)(2/7)|", F(4, 7), lambda: -(-2) * c08[-2])
chk("D7-08 (b) 6/7", F(6, 7), lambda: 2 * c08[2])
chk("D7-08 (b) E[X|B]", F(8, 7), lambda: ev(c08))
chk("D7-08 (b) E[X|B] decimal", 1.143, lambda: float(ev(c08)))
chk("D7-08 (c) E[X^2|B]", F(38, 7), lambda: ev(c08, lambda k: k * k))
chk("D7-08 (c) Var[X|B]", F(202, 49), lambda: var(c08))
chk("D7-08 (c) Var[X|B] decimal", 4.122, lambda: float(var(c08)))
chk("D7-08 (c) 266", 266, lambda: 38 * 7)
chk("D7-08 (d) E[X]", 0.35, lambda: ev(P08))
chk("D7-08 (d) E[X^2]", 2.25, lambda: ev(P08, lambda k: k * k))
chk("D7-08 (d) Var[X] exact", F("2.1275"), lambda: var(P08))
chk("D7-08 (d) Var[X]", 2.128, lambda: float(var(P08)))
chk("D7-08 (d) (-2)(0.10)", 0.2, lambda: -(-2) * P08[-2])
chk("D7-08 (check) 22/7", F(22, 7), lambda: ev(c08) - (-2))
chk("D7-08 (check) 13/7", F(13, 7), lambda: 3 - ev(c08))
chk("D7-08 (check) 968+108+338", F(1414, 343), lambda: var(c08))
chk("D7-08 (check) 968", 968, lambda: 22 ** 2 * 2)
chk("D7-08 (check) 108", 108, lambda: 6 ** 2 * 3)
chk("D7-08 (check) 338", 338, lambda: 13 ** 2 * 2)
chk("D7-08 (err) unscaled second moment", 1.9, lambda: sum(k * k * p for k, p in P08.items() if abs(k) >= 2))

# ── D7-09 exponential, mean 6 h, given T > 4 ────────────────────────────────
fT09 = sp.exp(-t / 6) / 6
pB09 = sp.integrate(fT09, (t, 4, sp.oo))
chk("D7-09 (a) P(B)", 0.5134, lambda: float(pB09))
chk("D7-09 (b) E[T|B]", 10, lambda: R(sp.integrate(t * fT09, (t, 4, sp.oo)) / pB09))   # directly, no shift
chk("D7-09 (b) E[U]", 6, lambda: R(sp.integrate(u * sp.exp(-u / 6) / 6, (u, 0, sp.oo))))
chk("D7-09 (c) E[U^2]", 72, lambda: R(sp.integrate(u ** 2 * sp.exp(-u / 6) / 6, (u, 0, sp.oo))))
chk("D7-09 (c) 8 E[U]", 48, lambda: 8 * 6)
chk("D7-09 (c) E[T^2|B]", 136, lambda: R(sp.integrate(t ** 2 * fT09, (t, 4, sp.oo)) / pB09))
chk("D7-09 (c) Var[T|B]", 36, lambda: R(sp.integrate((t - 10) ** 2 * fT09, (t, 4, sp.oo)) / pB09))
chk("D7-09 (d) P(T>9|B)", 0.4346, lambda: num(lambda s: math.exp(-s / 6) / 6, 9, 400) / num(lambda s: math.exp(-s / 6) / 6, 4, 400))
chk("D7-09 (check) area", 1, lambda: R(sp.integrate(sp.exp(-(t - 4) / 6) / 6, (t, 4, sp.oo))))

# ── D7-10 3(4-x^2)/32 on (-2,2), two events ─────────────────────────────────
f10 = 3 * (4 - x ** 2) / 32
p10 = sp.integrate(f10, (x, 0, 2))
pB10 = sp.integrate(f10, (x, -2, -1)) + sp.integrate(f10, (x, 1, 2))
chk("D7-10 (a) P(X>0)", F(1, 2), lambda: R(p10))
chk("D7-10 (a) 16/3", F(16, 3), lambda: R(sp.integrate(4 - x ** 2, (x, 0, 2))))
chk("D7-10 (b) E[X|X>0]", F(3, 4), lambda: R(sp.integrate(x * f10, (x, 0, 2)) / p10))
chk("D7-10 (b) 8-4", 4, lambda: R(sp.integrate(4 * x - x ** 3, (x, 0, 2))))
chk("D7-10 (b) 64/15", F(64, 15), lambda: R(sp.integrate(4 * x ** 2 - x ** 4, (x, 0, 2))))
chk("D7-10 (b) E[X^2|X>0]", F(4, 5), lambda: R(sp.integrate(x ** 2 * f10, (x, 0, 2)) / p10))
chk("D7-10 (b) Var[X|X>0]", F(19, 80), lambda: R(sp.integrate((x - F(3, 4)) ** 2 * f10, (x, 0, 2)) / p10))
chk("D7-10 (b) 64/80 - 45/80", 45, lambda: 80 * F(9, 16))
chk("D7-10 (c) P(B)", F(5, 16), lambda: R(pB10))
chk("D7-10 (c) 11/3", F(11, 3), lambda: R((4 * x - x ** 3 / 3).subs(x, 1)))
chk("D7-10 (c) 5/3", F(5, 3), lambda: R(sp.integrate(4 - x ** 2, (x, 1, 2))))
chk("D7-10 (c) f_X|B coefficient 3/10", F(3, 10), lambda: R(f10.subs(x, 0) / pB10 / 4))
chk("D7-10 (c) E[X|B]", 0, lambda: R((sp.integrate(x * f10, (x, -2, -1)) + sp.integrate(x * f10, (x, 1, 2))) / pB10))
chk("D7-10 (c) 17/15", F(17, 15), lambda: R((4 * x ** 3 / 3 - x ** 5 / 5).subs(x, 1)))
chk("D7-10 (c) 47/15", F(47, 15), lambda: R(sp.integrate(4 * x ** 2 - x ** 4, (x, 1, 2))))
chk("D7-10 (c) Var[X|B]", F(47, 25), lambda: R((sp.integrate(x ** 2 * f10, (x, -2, -1)) + sp.integrate(x ** 2 * f10, (x, 1, 2))) / pB10))
chk("D7-10 (d) 47/25 = 1.88", 1.88, lambda: F(47, 25))
chk("D7-10 (d) Var[X]", F(4, 5), lambda: R(sp.integrate(x ** 2 * f10, (x, -2, 2)) - sp.integrate(x * f10, (x, -2, 2)) ** 2))
chk("D7-10 (check) area of f_X|B", 1, lambda: F(num(lambda s: 3 * (4 - s * s) / 10, 1, 2) * 2).limit_denominator(100))

# ── D7-11 three job types ───────────────────────────────────────────────────
pB11 = {1: F(1, 2), 2: F(3, 10), 3: F(1, 5)}
fc11 = {1: (sp.Rational(1, 2), 1, 3), 2: (sp.exp(-x / 4) / 4, 0, sp.oo), 3: (sp.Rational(1, 4), 5, 9)}
mom11 = lambda k, i: sp.integrate(x ** k * fc11[i][0], (x, fc11[i][1], fc11[i][2]))
EX11 = sum(mom11(1, i) * pB11[i] for i in pB11)
EX211 = sum(mom11(2, i) * pB11[i] for i in pB11)
pgt11 = sum(sp.integrate(fc11[i][0], (x, sp.Max(5, fc11[i][1]), sp.Max(5, fc11[i][2]))) * pB11[i] for i in pB11)
mix11 = lambda s: (0.25 if 1 < s < 3 else 0) + 0.3 * math.exp(-s / 4) / 4 + (0.05 if 5 < s < 9 else 0)
chk("D7-11 (a) E[X|B1]", 2, lambda: R(mom11(1, 1)))
chk("D7-11 (a) E[X|B2]", 4, lambda: R(mom11(1, 2)))
chk("D7-11 (a) E[X|B3]", 7, lambda: R(mom11(1, 3)))
chk("D7-11 (a) E[X]", 3.6, lambda: R(EX11))
chk("D7-11 (a) E[X] by quad of the mixture", 3.6, lambda: num(lambda s: s * mix11(s), 0, 1, ) + num(lambda s: s * mix11(s), 1, 3) + num(lambda s: s * mix11(s), 3, 5) + num(lambda s: s * mix11(s), 5, 9) + num(lambda s: s * mix11(s), 9, 400))
chk("D7-11 (a) 0.3 x 4", 1.2, lambda: F(3, 10) * 4)
chk("D7-11 (a) 0.2 x 7", 1.4, lambda: F(1, 5) * 7)
chk("D7-11 (b) E[X^2|B1]", F(13, 3), lambda: R(mom11(2, 1)))
chk("D7-11 (b) E[X^2|B2]", 32, lambda: R(mom11(2, 2)))
chk("D7-11 (b) E[X^2|B3]", F(151, 3), lambda: R(mom11(2, 3)))
chk("D7-11 (b) 16 = Var of type 2", 16, lambda: R(mom11(2, 2) - mom11(1, 2) ** 2))
chk("D7-11 (b) 26/6 numerator", 26, lambda: 27 - 1)
chk("D7-11 (b) 729-125 numerator", 604, lambda: 729 - 125)
chk("D7-11 (b) 65/30", F(65, 30), lambda: R(mom11(2, 1) * pB11[1]))
chk("D7-11 (b) 288/30", F(288, 30), lambda: R(mom11(2, 2) * pB11[2]))
chk("D7-11 (b) 302/30", F(302, 30), lambda: R(mom11(2, 3) * pB11[3]))
chk("D7-11 (b) 655/30", F(655, 30), lambda: R(EX211))
chk("D7-11 (b) E[X^2]", F(131, 6), lambda: R(EX211))
chk("D7-11 (b) E[X^2] decimal", 21.83, lambda: float(R(EX211)))
chk("D7-11 (b) 3.6^2", 12.96, lambda: F(18, 5) ** 2)
chk("D7-11 (b) Var[X]", 8.873, lambda: num(lambda s: (s - 3.6) ** 2 * mix11(s), 0, 1) + num(lambda s: (s - 3.6) ** 2 * mix11(s), 1, 3) + num(lambda s: (s - 3.6) ** 2 * mix11(s), 3, 5) + num(lambda s: (s - 3.6) ** 2 * mix11(s), 5, 9) + num(lambda s: (s - 3.6) ** 2 * mix11(s), 9, 600))
chk("D7-11 (c) e^{-5/4}", 0.2865, lambda: math.exp(-1.25))
chk("D7-11 (c) 0.3 e^{-5/4}", 0.08595, lambda: 0.3 * math.exp(-1.25))
chk("D7-11 (c) 0.28595", 0.28595, lambda: float(pgt11))
chk("D7-11 (c) P(X>5)", 0.2860, lambda: num(mix11, 5, 9) + num(mix11, 9, 600))
chk("D7-11 (d) P(B3|X>5)", 0.6994, lambda: 0.2 / float(pgt11))
chk("D7-11 (check) P(B2|X>5)", 0.3006, lambda: 0.3 * math.exp(-1.25) / float(pgt11))
chk("D7-11 (err) unweighted", F(13, 3), lambda: R(sum(mom11(1, i) for i in pB11) / 3))

# ── D7-12 Gaussian (0,3) given W > 0 ────────────────────────────────────────
fW12 = sp.exp(-w ** 2 / 18) / (3 * sp.sqrt(2 * sp.pi))
pB12 = sp.integrate(fW12, (w, 0, sp.oo))
EB12 = sp.integrate(w * fW12, (w, 0, sp.oo)) / pB12
chk("D7-12 (a) P(B)", F(1, 2), lambda: R(pB12))
chk("D7-12 (b) E[W|B] = 6/sqrt(2 pi)", 0, lambda: R(sp.simplify(EB12 - 6 / sp.sqrt(2 * sp.pi))))
chk("D7-12 (b) 3 sqrt(2/pi) - 6/sqrt(2 pi)", 0, lambda: R(sp.simplify(3 * sp.sqrt(2 / sp.pi) - 6 / sp.sqrt(2 * sp.pi))))
chk("D7-12 (b) E[W|B]", 2.394, lambda: num(lambda v: v * 2 * math.exp(-v * v / 18) / (3 * math.sqrt(2 * math.pi)), 0, 80))
chk("D7-12 (b) 18/3 from w dw = 9 du", 18, lambda: 2 * 9)
chk("D7-12 (c) E[W^2|B]", 9, lambda: R(sp.integrate(w ** 2 * fW12, (w, 0, sp.oo)) / pB12))
chk("D7-12 (c) half of 9", F(9, 2), lambda: R(sp.integrate(w ** 2 * fW12, (w, 0, sp.oo))))
chk("D7-12 (c) Var[W|B]", 3.270, lambda: num(lambda v: (v - 3 * math.sqrt(2 / math.pi)) ** 2 * 2 * math.exp(-v * v / 18) / (3 * math.sqrt(2 * math.pi)), 0, 80))
chk("D7-12 (check) 18/pi", 5.730, lambda: 18 / math.pi)

# ═══ 7.3 ════════════════════════════════════════════════════════════════════

# ── D7-13 two numbers from 1..5 given X + Y >= 7 ────────────────────────────
J13 = {(a, b): F(1, 25) for a, b in product(range(1, 6), repeat=2)}
pB13, c13 = given(J13, lambda k: k[0] + k[1] >= 7)
chk("D7-13 (a) number of pairs", 10, lambda: len(c13))
chk("D7-13 (a) P(B)", F(2, 5), lambda: pB13)
chk("D7-13 (a) 10/25", F(10, 25), lambda: pB13)
chk("D7-13 (a) each cell", F(1, 10), lambda: c13[(4, 4)])
chk("D7-13 (b) E[X+Y|B]", 8, lambda: ev(c13, lambda k: k[0] + k[1]))
for s_, n_ in {7: 4, 8: 3, 9: 2, 10: 1}.items():
    chk(f"D7-13 (b) pairs with sum {s_}", n_, lambda s_=s_: sum(1 for k in c13 if k[0] + k[1] == s_))
chk("D7-13 (b) 28+24+18+10", 80, lambda: 10 * ev(c13, lambda k: k[0] + k[1]))
chk("D7-13 (c) E[X|B]", 4, lambda: ev(c13, lambda k: k[0]))
chk("D7-13 (c) E[X^2|B]", 17, lambda: ev(c13, lambda k: k[0] ** 2))
chk("D7-13 (c) 170", 170, lambda: 10 * ev(c13, lambda k: k[0] ** 2))
chk("D7-13 (c) Var[X|B]", 1, lambda: var(c13, lambda k: k[0]))
chk("D7-13 (c) P_X|B(5)", F(4, 10), lambda: sum(p for k, p in c13.items() if k[0] == 5))
chk("D7-13 (c) P_X|B(4)", F(3, 10), lambda: sum(p for k, p in c13.items() if k[0] == 4))
chk("D7-13 (c) P_X|B(3)", F(2, 10), lambda: sum(p for k, p in c13.items() if k[0] == 3))
chk("D7-13 (d) P(X=Y|B)", F(1, 5), lambda: sum(p for k, p in c13.items() if k[0] == k[1]))
chk("D7-13 (check) E[Y|B]", 4, lambda: ev(c13, lambda k: k[1]))

# ── D7-14 (x^2+y)/60 given Y > X, W = XY ────────────────────────────────────
J14 = {(a, b): F(a * a + b, 60) for a, b in product(range(1, 4), repeat=2)}
pB14, c14 = given(J14, lambda k: k[1] > k[0])
chk("D7-14 (a) table sum", 1, lambda: sum(J14.values()))
chk("D7-14 (a) row sums 9", 9, lambda: 60 * sum(J14[(1, b)] for b in (1, 2, 3)))
chk("D7-14 (a) row sums 18", 18, lambda: 60 * sum(J14[(2, b)] for b in (1, 2, 3)))
chk("D7-14 (a) row sums 33", 33, lambda: 60 * sum(J14[(3, b)] for b in (1, 2, 3)))
chk("D7-14 (a) P(B) in 60ths", F(14, 60), lambda: pB14)
chk("D7-14 (a) P(B)", F(7, 30), lambda: pB14)
chk("D7-14 (a) P(1,2|B)", F(3, 14), lambda: c14[(1, 2)])
chk("D7-14 (a) P(1,3|B)", F(2, 7), lambda: c14[(1, 3)])
chk("D7-14 (a) P(1,3|B) in 14ths", F(4, 14), lambda: c14[(1, 3)])
chk("D7-14 (a) P(2,3|B)", F(1, 2), lambda: c14[(2, 3)])
chk("D7-14 (a) P(2,3|B) in 14ths", F(7, 14), lambda: c14[(2, 3)])
chk("D7-14 (b) E[W|B]", F(30, 7), lambda: ev(c14, lambda k: k[0] * k[1]))
chk("D7-14 (b) 60/14", F(60, 14), lambda: ev(c14, lambda k: k[0] * k[1]))
chk("D7-14 (b) decimal", 4.286, lambda: float(ev(c14, lambda k: k[0] * k[1])))
chk("D7-14 (c) E[W^2|B]", F(150, 7), lambda: ev(c14, lambda k: (k[0] * k[1]) ** 2))
chk("D7-14 (c) 300/14 numerator 12+36+252", 300, lambda: 14 * ev(c14, lambda k: (k[0] * k[1]) ** 2))
chk("D7-14 (c) Var[W|B]", F(150, 49), lambda: var(c14, lambda k: k[0] * k[1]))
chk("D7-14 (c) Var decimal", 3.061, lambda: float(var(c14, lambda k: k[0] * k[1])))
chk("D7-14 (c) 1050-900", 150, lambda: 1050 - 900)
chk("D7-14 (check) 16/7", F(16, 7), lambda: F(30, 7) - 2)
chk("D7-14 (check) 9/7", F(9, 7), lambda: F(30, 7) - 3)
chk("D7-14 (check) 12/7", F(12, 7), lambda: 6 - F(30, 7))
chk("D7-14 (check) 2100/686", F(2100, 686), lambda: var(c14, lambda k: k[0] * k[1]))
chk("D7-14 (check) 768", 768, lambda: 256 * 3)
chk("D7-14 (check) 324", 324, lambda: 81 * 4)
chk("D7-14 (check) 1008", 1008, lambda: 144 * 7)
chk("D7-14 (err) 7/60", F(7, 60), lambda: J14[(2, 3)])

# ── D7-15 12 e^{-(3x+4y)} given Y <= X ──────────────────────────────────────
f15 = 12 * sp.exp(-3 * x - 4 * y)
pA15 = II(f15, 0, sp.oo, 0, x)
chk("D7-15 (a) P(A)", F(4, 7), lambda: R(pA15))
chk("D7-15 (a) P(A) by dblquad", 0.5714285714, lambda: nd(lambda a, b: 12 * math.exp(-3 * a - 4 * b), 0, 30, lambda a: 0, lambda a: a))
chk("D7-15 (a) P(A) other order", F(4, 7), lambda: R(JJ(f15, 0, sp.oo, y, sp.oo)))
chk("D7-15 (b) 21", 21, lambda: R(12 / pA15))
fYA15 = sp.integrate(f15 / pA15, (x, y, sp.oo))
chk("D7-15 (b) f_Y|A = 7 e^{-7y}", 0, lambda: R(sp.simplify(fYA15 - 7 * sp.exp(-7 * y))))
chk("D7-15 (b) rate 7", 7, lambda: R(fYA15.subs(y, 0)))
chk("D7-15 (c) 7(0.2)", 1.4, lambda: F(7) * F(1, 5))
chk("D7-15 (c) P(Y>0.2|A)", 0.2466, lambda: nd(lambda a, b: 12 * math.exp(-3 * a - 4 * b), 0.2, 30, lambda a: 0.2, lambda a: a) / (4 / 7))
fXA15 = sp.integrate(f15 / pA15, (y, 0, x))
chk("D7-15 (d) f_X|A = 21/4 (e^-3x - e^-7x)", 0, lambda: R(sp.simplify(fXA15 - sp.Rational(21, 4) * (sp.exp(-3 * x) - sp.exp(-7 * x)))))
chk("D7-15 (d) 21/4", F(21, 4), lambda: R(sp.limit(fXA15 / (sp.exp(-3 * x) - sp.exp(-7 * x)), x, 1)))
chk("D7-15 (d) area", 1, lambda: R(sp.integrate(fXA15, (x, 0, sp.oo))))
chk("D7-15 (d) 4/21", F(4, 21), lambda: F(1, 3) - F(1, 7))
chk("D7-15 (check) area of f_Y|A", 1, lambda: R(sp.integrate(fYA15, (y, 0, sp.oo))))
chk("D7-15 (check) rates 3 and 4", 7, lambda: 3 + 4)

# ── D7-16 (2/5)(2x+3y) on the unit square given Y < X ───────────────────────
f16 = sp.Rational(2, 5) * (2 * x + 3 * y)
pA16 = JJ(f16, 0, 1, y, 1)                                    # x inside, the other order
fc16 = f16 / pA16
chk("D7-16 (a) P(A)", F(7, 15), lambda: R(pA16))
chk("D7-16 (a) P(A) by dblquad", 0.4666666667, lambda: nd(lambda a, b: 0.4 * (2 * a + 3 * b), 0, 1, lambda a: 0, lambda a: a))
chk("D7-16 (a) 7/6", F(7, 6), lambda: R(sp.integrate(7 * x ** 2 / 2, (x, 0, 1))))
chk("D7-16 (b) 6/7", F(6, 7), lambda: R(sp.Rational(2, 5) / pA16))
chk("D7-16 (b) f_X|A = 3x^2", 0, lambda: R(sp.simplify(sp.integrate(fc16, (y, 0, x)) - 3 * x ** 2)))
chk("D7-16 (b) f_Y|A = (6/7)(1-y)(1+4y)", 0, lambda: R(sp.simplify(sp.integrate(fc16, (x, y, 1)) - sp.Rational(6, 7) * (1 - y) * (1 + 4 * y))))
chk("D7-16 (c) E[X|A]", F(3, 4), lambda: R(II(x * fc16, 0, 1, 0, x)))
chk("D7-16 (c) E[Y|A]", F(3, 7), lambda: R(II(y * fc16, 0, 1, 0, x)))
chk("D7-16 (c) 1/2 in the bracket", F(1, 2), lambda: R(sp.integrate(y + 3 * y ** 2 - 4 * y ** 3, (y, 0, 1))))
chk("D7-16 (d) 17/12", F(17, 12), lambda: R(sp.integrate(2 * x ** 2 + 3 * x / 2, (x, 0, 1))))
chk("D7-16 (d) E[X]", F(17, 30), lambda: R(JJ(x * f16, 0, 1, 0, 1)))
chk("D7-16 (d) 3/2", F(3, 2), lambda: R(sp.integrate(y + 3 * y ** 2, (y, 0, 1))))
chk("D7-16 (d) E[Y]", F(3, 5), lambda: R(II(y * f16, 0, 1, 0, 1)))
chk("D7-16 (d) E[Y] as 0.6", 0.6, lambda: R(II(y * f16, 0, 1, 0, 1)))
chk("D7-16 (d) 17/30 decimal", 0.5667, lambda: 17 / 30)
chk("D7-16 (d) 0.75", 0.75, lambda: R(II(x * fc16, 0, 1, 0, x)))
chk("D7-16 (d) 3/7 decimal", 0.4286, lambda: 3 / 7)
chk("D7-16 (check) area of f_Y|A", 1, lambda: R(sp.integrate(sp.Rational(6, 7) * (1 - y) * (1 + 4 * y), (y, 0, 1))))

# ── D7-17 uniform 1/2 on [0,2]x[0,1] given X <= 2Y ──────────────────────────
pB17 = II(sp.Rational(1, 2), 0, 2, x / 2, 1)                  # y inside, the other order
chk("D7-17 (a) P(B)", F(1, 2), lambda: R(pB17))
chk("D7-17 (a) P(B) by dblquad", 0.5, lambda: nd(lambda a, b: 0.5, 0, 2, lambda a: a / 2, lambda a: 1))
chk("D7-17 (a) f_X,Y|B", 1, lambda: R(sp.Rational(1, 2) / pB17))
chk("D7-17 (b) f_X|B at x=1", F(1, 2), lambda: R(sp.integrate(1, (y, sp.Rational(1, 2), 1))))
chk("D7-17 (b) f_Y|B at y=1", 2, lambda: R(sp.integrate(1, (x, 0, 2))))
chk("D7-17 (c) E[X|B]", F(2, 3), lambda: R(JJ(x, 0, 1, 0, 2 * y)))
chk("D7-17 (c) 8/6", F(8, 6), lambda: F(8, 6))
chk("D7-17 (c) E[Y|B]", F(2, 3), lambda: R(II(y, 0, 2, x / 2, 1)))
chk("D7-17 (c) E[XY|B]", F(1, 2), lambda: R(II(x * y, 0, 2, x / 2, 1)))
chk("D7-17 (d) product", F(4, 9), lambda: R(JJ(x, 0, 1, 0, 2 * y) * II(y, 0, 2, x / 2, 1)))
chk("D7-17 (d) E[X]", 1, lambda: R(II(x / 2, 0, 2, 0, 1)))
chk("D7-17 (d) E[XY]", F(1, 2), lambda: R(II(x * y / 2, 0, 2, 0, 1)))
chk("D7-17 (check) area of B", 1, lambda: R(II(1, 0, 2, x / 2, 1)))

# ── D7-18 2(1-x) times uniform given X + Y > 1 ──────────────────────────────
f18 = 2 * (1 - x)
pA18 = JJ(f18, 0, 1, 1 - y, 1)                                # x inside, the other order
chk("D7-18 (a) P(A)", F(1, 3), lambda: R(pA18))
chk("D7-18 (a) P(A) by dblquad", 0.3333333333, lambda: nd(lambda a, b: 2 * (1 - a), 0, 1, lambda a: 1 - a, lambda a: 1))
chk("D7-18 (b) 6", 6, lambda: R(2 / pA18))
chk("D7-18 (c) E[X|A]", F(1, 2), lambda: R(JJ(x * f18, 0, 1, 1 - y, 1) / pA18))
chk("D7-18 (c) E[Y|A]", F(3, 4), lambda: R(JJ(y * f18, 0, 1, 1 - y, 1) / pA18))
chk("D7-18 (c) 1/4", F(1, 4), lambda: R(sp.integrate(2 * x - 3 * x ** 2 + x ** 3, (x, 0, 1))))
chk("D7-18 (d) E[X]", F(1, 3), lambda: R(sp.integrate(x * f18, (x, 0, 1))))
chk("D7-18 (d) E[Y]", F(1, 2), lambda: R(sp.integrate(y, (y, 0, 1))))
chk("D7-18 (err) E[X|A]P(A)", F(1, 6), lambda: R(JJ(x * f18, 0, 1, 1 - y, 1)))

# ═══ 7.4 ════════════════════════════════════════════════════════════════════

# ── D7-19 uniform on a rectangle with a corner cut off ──────────────────────
area19 = JJ(1, 0, 3, 0, sp.Min(4, 5 - y))
fY19 = lambda yv: sp.Min(4, 5 - yv) / area19
chk("D7-19 (a) area", 10, lambda: R(area19))
chk("D7-19 (a) area by dblquad", 10.0, lambda: nd(lambda a, b: 1.0, 0, 4, lambda a: 0, lambda a: min(3, 5 - a)))
chk("D7-19 (a) c", F(1, 10), lambda: R(1 / area19))
chk("D7-19 (a) 21/2", F(21, 2), lambda: R((5 * y - y ** 2 / 2).subs(y, 3)))
chk("D7-19 (a) 9/2", F(9, 2), lambda: R((5 * y - y ** 2 / 2).subs(y, 1)))
chk("D7-19 (a) f_Y on (0,1)", 0.4, lambda: R(fY19(F(1, 2))))
chk("D7-19 (b) f_Y(2)", F(3, 10), lambda: R(fY19(2)))
chk("D7-19 (b) f_X|Y(x|2)", F(1, 3), lambda: R((1 / area19) / fY19(2)))
chk("D7-19 (b) E[X|Y=2]", F(3, 2), lambda: R(sp.integrate(x / 3, (x, 0, 3))))
chk("D7-19 (b) E[X^2|Y=2]", 3, lambda: R(sp.integrate(x ** 2 / 3, (x, 0, 3))))
chk("D7-19 (b) Var[X|Y=2]", F(3, 4), lambda: R(sp.integrate((x - F(3, 2)) ** 2 / 3, (x, 0, 3))))
chk("D7-19 (c) E[X|Y=y<1]", 2, lambda: R(sp.integrate(x / 4, (x, 0, 4))))
chk("D7-19 (c) Var 16/12", F(16, 12), lambda: R(sp.integrate((x - 2) ** 2 / 4, (x, 0, 4))))
chk("D7-19 (c) Var[X|Y=y<1]", F(4, 3), lambda: R(sp.integrate((x - 2) ** 2 / 4, (x, 0, 4))))
chk("D7-19 (c) formula at y=2: 9/12", F(9, 12), lambda: F(5 - 2) ** 2 / 12)
chk("D7-19 (c) slice formula E at y=2.5", F(5, 4), lambda: R(sp.integrate(x / (5 - sp.Rational(5, 2)), (x, 0, sp.Rational(5, 2)))))
chk("D7-19 (check) f_Y area", 1, lambda: R(sp.integrate(sp.Rational(2, 5), (y, 0, 1)) + sp.integrate((5 - y) / 10, (y, 1, 3))))
chk("D7-19 (check) 0.6", 0.6, lambda: R(sp.integrate((5 - y) / 10, (y, 1, 3))))

# ── D7-20 a V-shaped bed, a support in two pieces ───────────────────────────
area20 = JJ(1, 0, 1, 1 - y, 2 - y) + JJ(1, 0, 1, -(2 - y), -(1 - y))
fY20 = sp.integrate(sp.Rational(1, 2), (x, 1 - y, 2 - y)) + sp.integrate(sp.Rational(1, 2), (x, -(2 - y), -(1 - y)))
E20 = (sp.integrate(x / 2, (x, 1 - y, 2 - y)) + sp.integrate(x / 2, (x, -(2 - y), -(1 - y)))) / fY20
E220 = (sp.integrate(x ** 2 / 2, (x, 1 - y, 2 - y)) + sp.integrate(x ** 2 / 2, (x, -(2 - y), -(1 - y)))) / fY20
chk("D7-20 (a) f_Y", 1, lambda: R(fY20))
chk("D7-20 (a) each piece 1/2", F(1, 2), lambda: R(sp.integrate(sp.Rational(1, 2), (x, 1 - y, 2 - y))))
chk("D7-20 (a) area by dblquad", 2.0, lambda: nd(lambda a, b: 1.0, 0, 1, lambda a: 1 - a, lambda a: 1) + nd(lambda a, b: 1.0, 1, 2, lambda a: 0, lambda a: 2 - a) + nd(lambda a, b: 1.0, -1, 0, lambda a: 1 + a, lambda a: 1) + nd(lambda a, b: 1.0, -2, -1, lambda a: 0, lambda a: 2 + a))
chk("D7-20 (b) f_X|Y", F(1, 2), lambda: R(sp.Rational(1, 2) / fY20))
chk("D7-20 (c) E[X|Y=y]", 0, lambda: R(E20))
chk("D7-20 (c) Var = y^2 - 3y + 7/3", 0, lambda: R(sp.expand(E220 - E20 ** 2 - (y ** 2 - 3 * y + sp.Rational(7, 3)))))
chk("D7-20 (c) constant 7", 7, lambda: R(3 * E220.subs(y, 0)))
chk("D7-20 (c) coefficient 9", 9, lambda: -R(sp.diff(3 * E220, y).subs(y, 0)))
chk("D7-20 (c) cube 8", 8, lambda: 2 ** 3)
chk("D7-20 (c) 12y", 12, lambda: R(-sp.diff((2 - y) ** 3, y).subs(y, 0)))
chk("D7-20 (c) 6y^2", 6, lambda: R(sp.diff((2 - y) ** 3, y, 2).subs(y, 0) / 2))
chk("D7-20 (d) Var[X|Y=0.8]", F(43, 75), lambda: R((E220 - E20 ** 2).subs(y, sp.Rational(4, 5))))
chk("D7-20 (d) Var decimal", 0.5733, lambda: num(lambda s: s * s * 0.5, -1.2, -0.2) + num(lambda s: s * s * 0.5, 0.2, 1.2))
chk("D7-20 (d) 0.8^2", 0.64, lambda: F(4, 5) ** 2)
chk("D7-20 (d) 3(0.8)", 2.4, lambda: 3 * F(4, 5))
chk("D7-20 (d) 48/75", 48, lambda: 75 * F(16, 25))
chk("D7-20 (d) 180/75", 180, lambda: 75 * F(12, 5))
chk("D7-20 (d) 175/75", 175, lambda: 75 * F(7, 3))
chk("D7-20 (d) left end of right piece", 0.2, lambda: 1 - F(4, 5))
chk("D7-20 (d) right end", 1.2, lambda: 2 - F(4, 5))
chk("D7-20 (d) P(X>1|Y=0.8)", F(1, 10), lambda: R(sp.integrate(sp.Rational(1, 2), (x, 1, sp.Rational(6, 5)))))
chk("D7-20 (check) 0.04", 0.04, lambda: F(1, 5) ** 2)
chk("D7-20 (check) 1.44", 1.44, lambda: F(6, 5) ** 2)
chk("D7-20 (check) |left piece|", F(7, 20), lambda: -R(sp.integrate(x / 2, (x, -sp.Rational(6, 5), -sp.Rational(1, 5)))))
chk("D7-20 (check) gap 2(1-y) at y=0.8", 0.4, lambda: 2 * (1 - F(4, 5)))

# ── D7-21 pizzas and vegetarian pizzas ──────────────────────────────────────
pX21 = {1: F(1, 2), 2: F(3, 10), 3: F(1, 5)}
J21 = {(a, b): pX21[a] * math.comb(a, b) * F(1, 2) ** a for a in pX21 for b in range(a + 1)}
PY21 = {b: sum(p for (a, bb), p in J21.items() if bb == b) for b in range(4)}
for cell, v in {(1, 0): 0.25, (1, 1): 0.25, (2, 0): 0.075, (2, 1): 0.15, (2, 2): 0.075, (3, 0): 0.025, (3, 1): 0.075, (3, 3): 0.025}.items():
    chk(f"D7-21 (a) cell {cell}", v, lambda cell=cell: J21[cell])
chk("D7-21 (a) binomial 3/8", F(3, 8), lambda: math.comb(3, 1) * F(1, 2) ** 3)
chk("D7-21 (a) binomial 1/8", F(1, 8), lambda: F(1, 2) ** 3)
chk("D7-21 (b) P_Y(0)", F(7, 20), lambda: PY21[0])
chk("D7-21 (b) P_Y(0) decimal", 0.35, lambda: PY21[0])
chk("D7-21 (b) P_Y(1)", F(19, 40), lambda: PY21[1])
chk("D7-21 (b) P_Y(1) decimal", 0.475, lambda: PY21[1])
chk("D7-21 (b) P_Y(2)", F(3, 20), lambda: PY21[2])
chk("D7-21 (b) P_Y(2) decimal", 0.15, lambda: PY21[2])
chk("D7-21 (b) P_Y(3)", F(1, 40), lambda: PY21[3])
chk("D7-21 (c) P_X|Y(1|1)", F(10, 19), lambda: J21[(1, 1)] / PY21[1])
chk("D7-21 (c) P_X|Y(2|1)", F(6, 19), lambda: J21[(2, 1)] / PY21[1])
chk("D7-21 (c) P_X|Y(3|1)", F(3, 19), lambda: J21[(3, 1)] / PY21[1])
chk("D7-21 (d) P_X|Y(2|2)", F(1, 2), lambda: J21[(2, 2)] / PY21[2])
chk("D7-21 (d) P_X|Y(3|2)", F(1, 2), lambda: J21[(3, 2)] / PY21[2])
chk("D7-21 (d) P_X|Y(1|2)", 0, lambda: J21.get((1, 2), F(0)) / PY21[2])
chk("D7-21 (check) sum of P_Y", 1, lambda: sum(PY21.values()))

# ── D7-22 a tablecloth and a stain ──────────────────────────────────────────
f22 = 1 / (2 * x ** 2)
fY22a = sp.integrate(f22, (x, 1, 3))
fY22b = sp.integrate(f22, (x, sp.sqrt(y), 3))
chk("D7-22 (a) total probability", 1, lambda: R(II(f22, 1, 3, 0, x ** 2)))
chk("D7-22 (a) total by dblquad", 1.0, lambda: nd(lambda a, b: 1 / (2 * a * a), 1, 3, lambda a: 0, lambda a: a * a))
chk("D7-22 (b) f_Y on (0,1)", F(1, 3), lambda: R(fY22a))
chk("D7-22 (b) f_Y on (1,9) at y=1 is 1/3", F(1, 3), lambda: R(fY22b.subs(y, 1)))
chk("D7-22 (b) -1/6 + 1/(2 sqrt y)", 0, lambda: R(sp.simplify(fY22b - (-sp.Rational(1, 6) + 1 / (2 * sp.sqrt(y))))))
chk("D7-22 (c) f_Y(4)", F(1, 12), lambda: R(fY22b.subs(y, 4)))
chk("D7-22 (c) 1/4 = 1/(2 sqrt 4)", F(1, 4), lambda: F(1, 2 * 2))
chk("D7-22 (c) 6/x^2 at x=2", F(3, 2), lambda: R((f22 / fY22b.subs(y, 4)).subs(x, 2)))
chk("D7-22 (c) 6", 6, lambda: R(1 / (2 * fY22b.subs(y, 4))))
chk("D7-22 (d) P(X>2.5|Y=4)", F(2, 5), lambda: R(sp.integrate(f22 / fY22b.subs(y, 4), (x, sp.Rational(5, 2), 3))))
chk("D7-22 (d) 1/2.5", 0.4, lambda: 1 / F(5, 2))
chk("D7-22 (d) 1/15", F(1, 15), lambda: F(2, 5) - F(1, 3))
chk("D7-22 (check) area of f_X|Y", 1, lambda: R(sp.integrate(f22 / fY22b.subs(y, 4), (x, 2, 3))))
chk("D7-22 (check) area of f_Y", 1, lambda: R(sp.integrate(fY22a, (y, 0, 1)) + sp.integrate(fY22b, (y, 1, 9))))
chk("D7-22 (check) 3/2", F(3, 2), lambda: R((-y / 6 + sp.sqrt(y)).subs(y, 9)))
chk("D7-22 (check) 5/6", F(5, 6), lambda: R((-y / 6 + sp.sqrt(y)).subs(y, 1)))

# ── D7-23 (12/7)(x^2+xy) on the unit square ─────────────────────────────────
f23 = sp.Rational(12, 7) * (x ** 2 + x * y)
fX23 = sp.integrate(f23, (y, 0, 1))
fY23 = sp.integrate(f23, (x, 0, 1))
chk("D7-23 (a) total", 1, lambda: R(II(f23, 0, 1, 0, 1)))
chk("D7-23 (a) f_X = 6x(2x+1)/7", 0, lambda: R(sp.expand(fX23 - 6 * x * (2 * x + 1) / 7)))
chk("D7-23 (a) f_Y = 2(3y+2)/7", 0, lambda: R(sp.expand(fY23 - 2 * (3 * y + 2) / 7)))
chk("D7-23 (b) f_Y|X = 2(x+y)/(2x+1)", 0, lambda: R(sp.simplify(f23 / fX23 - 2 * (x + y) / (2 * x + 1))))
chk("D7-23 (c) slice at x=1/2 is y + 1/2", 0, lambda: R(sp.simplify((f23 / fX23).subs(x, sp.Rational(1, 2)) - (y + sp.Rational(1, 2)))))
chk("D7-23 (d) P(Y>1/2|X=1/2)", F(5, 8), lambda: F(num(lambda s: (0.25 + 0.5 * s) / (0.25 + 0.25), 0.5, 1)).limit_denominator(100))
chk("D7-23 (d) 1/8 + 1/4", F(3, 8), lambda: F(1, 8) + F(1, 4))
chk("D7-23 (check) f_X area", 1, lambda: R(sp.integrate(fX23, (x, 0, 1))))
chk("D7-23 (check) 7/6", F(7, 6), lambda: F(2, 3) + F(1, 2))
chk("D7-23 (check) f_X(1/2)", F(6, 7), lambda: R(fX23.subs(x, sp.Rational(1, 2))))
chk("D7-23 (err) slice at 1/2 constant", F(1, 4), lambda: F(1, 2) ** 2)

# ── D7-24 two battery cells, first and second failure ───────────────────────
f24 = sp.exp(-(x + y) / 4) / 8
fX24 = sp.integrate(f24, (y, x, sp.oo))
fY24 = sp.integrate(f24, (x, 0, y))
fYX24 = sp.simplify(f24 / fX24)
chk("D7-24 (a) total", 1, lambda: R(II(f24, 0, sp.oo, x, sp.oo)))
chk("D7-24 (a) f_X = e^{-x/2}/2", 0, lambda: R(sp.simplify(fX24 - sp.exp(-x / 2) / 2)))
chk("D7-24 (a) E[X] from f_X", 2, lambda: R(sp.integrate(x * fX24, (x, 0, sp.oo))))
chk("D7-24 (a) f_Y|X = e^{-(y-x)/4}/4", 0, lambda: R(sp.simplify(fYX24 - sp.exp(-(y - x) / 4) / 4)))
chk("D7-24 (b) E[Y|X=x] - x", 4, lambda: R(sp.simplify(sp.integrate(y * fYX24, (y, x, sp.oo)) - x)))
chk("D7-24 (c) f_Y", 0, lambda: R(sp.simplify(fY24 - sp.exp(-y / 4) * (1 - sp.exp(-y / 4)) / 2)))
chk("D7-24 (c) P(X<8|Y=16)", 0.8808, lambda: num(lambda a: math.exp(-(a + 16) / 4) / 8, 0, 8) / num(lambda a: math.exp(-(a + 16) / 4) / 8, 0, 16))
chk("D7-24 (c) 1/(1+e^-2) identity", 0, lambda: R(sp.simplify((1 - sp.exp(-2)) / (1 - sp.exp(-4)) - 1 / (1 + sp.exp(-2)))))
chk("D7-24 (d) E[Y] from f_Y", 6, lambda: R(sp.integrate(y * fY24, (y, 0, sp.oo))))
chk("D7-24 (d) E[Y] = E[E[Y|X]]", 6, lambda: R(sp.integrate((x + 4) * fX24, (x, 0, sp.oo))))
chk("D7-24 (d) E[Y] by dblquad", 6.0, lambda: nd(lambda a, b: b * math.exp(-(a + b) / 4) / 8, 0, 80, lambda a: a, lambda a: 200))
chk("D7-24 (check) area of f_Y", 1, lambda: R(sp.integrate(fY24, (y, 0, sp.oo))))
chk("D7-24 (check) area of f_Y|X", 1, lambda: R(sp.integrate(fYX24.subs(x, 3), (y, 3, sp.oo))))

# ═══ 7.5 ════════════════════════════════════════════════════════════════════

# ── D7-25 adults in a car and bags ──────────────────────────────────────────
pX25 = {1: F(3, 10), 3: F(7, 10)}
cY25 = {1: {0: F(6, 10), 1: F(4, 10), 2: F(0)}, 3: {0: F(2, 10), 1: F(5, 10), 2: F(3, 10)}}
J25 = {(a, b): pX25[a] * cY25[a][b] for a in pX25 for b in range(3)}
PY25 = {b: sum(p for (a, bb), p in J25.items() if bb == b) for b in range(3)}
chk("D7-25 (a) E[Y|X=1]", F(2, 5), lambda: ev(cY25[1]))
chk("D7-25 (a) E[Y|X=1] decimal", 0.4, lambda: ev(cY25[1]))
chk("D7-25 (a) E[Y|X=3]", F(11, 10), lambda: ev(cY25[3]))
chk("D7-25 (a) E[Y^2|X=3]", 1.7, lambda: ev(cY25[3], lambda b: b * b))
chk("D7-25 (a) 1.1^2", 1.21, lambda: F(11, 10) ** 2)
chk("D7-25 (a) Var[Y|X=3]", 0.49, lambda: var(cY25[3]))
chk("D7-25 (b) E[Y] iterated", 0.89, lambda: sum(ev(cY25[a]) * pX25[a] for a in pX25))
chk("D7-25 (b) 0.12", 0.12, lambda: ev(cY25[1]) * pX25[1])
chk("D7-25 (b) 0.77", 0.77, lambda: ev(cY25[3]) * pX25[3])
for cell, v in {(1, 0): 0.18, (1, 1): 0.12, (3, 0): 0.14, (3, 1): 0.35, (3, 2): 0.21}.items():
    chk(f"D7-25 (c) cell {cell}", v, lambda cell=cell: J25[cell])
chk("D7-25 (c) P_Y(0)", 0.32, lambda: PY25[0])
chk("D7-25 (c) P_Y(1)", 0.47, lambda: PY25[1])
chk("D7-25 (c) P_Y(2)", 0.21, lambda: PY25[2])
chk("D7-25 (c) E[Y] from P_Y", 0.89, lambda: sum(b * p for b, p in PY25.items()))
chk("D7-25 (c) 2(0.21)", 0.42, lambda: 2 * PY25[2])
chk("D7-25 (d) P_X|Y(1|1)", F(12, 47), lambda: J25[(1, 1)] / PY25[1])
chk("D7-25 (d) P_X|Y(3|1)", F(35, 47), lambda: J25[(3, 1)] / PY25[1])
chk("D7-25 (d) E[X|Y=1]", F(117, 47), lambda: sum(a * J25[(a, 1)] for a in pX25) / PY25[1])
chk("D7-25 (d) E[X|Y=1] decimal", 2.489, lambda: float(sum(a * J25[(a, 1)] for a in pX25) / PY25[1]))
chk("D7-25 (err) unweighted", 0.75, lambda: (ev(cY25[1]) + ev(cY25[3])) / 2)

# ── D7-26 a plant and a snail ───────────────────────────────────────────────
fX26 = sp.Rational(3, 8) * x ** 2
fYX26 = 3 * y ** 2 / x ** 3
chk("D7-26 (a) E[Y|X=x] = 3x/4", 0, lambda: R(sp.simplify(sp.integrate(y * fYX26, (y, 0, x)) - 3 * x / 4)))
chk("D7-26 (a) E[Y^2|X=x] = 3x^2/5", 0, lambda: R(sp.simplify(sp.integrate(y ** 2 * fYX26, (y, 0, x)) - 3 * x ** 2 / 5)))
chk("D7-26 (a) area of f_Y|X", 1, lambda: R(sp.simplify(sp.integrate(fYX26, (y, 0, x)))))
chk("D7-26 (b) E[X]", F(3, 2), lambda: R(sp.integrate(x * fX26, (x, 0, 2))))
chk("D7-26 (b) E[Y]", F(9, 8), lambda: R(II(y * fX26 * fYX26, 0, 2, 0, x)))
chk("D7-26 (b) E[Y] other order", F(9, 8), lambda: R(JJ(y * fX26 * fYX26, 0, 2, y, 2)))
chk("D7-26 (c) E[X^2]", F(12, 5), lambda: R(sp.integrate(x ** 2 * fX26, (x, 0, 2))))
chk("D7-26 (c) 32/5", F(32, 5), lambda: R(sp.integrate(x ** 4, (x, 0, 2))))
chk("D7-26 (c) E[Y^2]", F(36, 25), lambda: R(JJ(y ** 2 * fX26 * fYX26, 0, 2, y, 2)))
chk("D7-26 (c) Var[Y]", F(279, 1600), lambda: R(JJ((y - F(9, 8)) ** 2 * fX26 * fYX26, 0, 2, y, 2)))
chk("D7-26 (c) Var decimal", 0.1744, lambda: 279 / 1600)
chk("D7-26 (c) 2304", 2304, lambda: 1600 * F(36, 25))
chk("D7-26 (c) 2025", 2025, lambda: 1600 * F(81, 64))
chk("D7-26 (check) joint 9y^2/(8x)", 0, lambda: R(sp.simplify(fX26 * fYX26 - 9 * y ** 2 / (8 * x))))
chk("D7-26 (check) 9*16/128", F(9 * 16, 128), lambda: R(sp.integrate(9 * x ** 3 / 32, (x, 0, 2))))
chk("D7-26 (err) 3/4 times 2", F(3, 2), lambda: F(3, 4) * 2)

# ── D7-27 free kicks and goals ──────────────────────────────────────────────
J27 = {(n, k): F(1, 4) * math.comb(n, k) * F(2, 5) ** k * F(3, 5) ** (n - k) for n in range(1, 5) for k in range(n + 1)}
PK27 = {k: sum(p for (n, kk), p in J27.items() if kk == k) for k in range(5)}
chk("D7-27 (a) Var coefficient 0.24", 0.24, lambda: F(2, 5) * F(3, 5))
chk("D7-27 (a) 0.16", 0.16, lambda: F(2, 5) ** 2)
chk("D7-27 (b) E[N]", 2.5, lambda: F(1 + 2 + 3 + 4, 4))
chk("D7-27 (b) E[N^2]", 7.5, lambda: F(1 + 4 + 9 + 16, 4))
chk("D7-27 (b) E[K]", 1, lambda: sum(k * p for k, p in PK27.items()))
chk("D7-27 (b) E[K^2]", F(9, 5), lambda: sum(k * k * p for k, p in PK27.items()))
chk("D7-27 (b) E[K^2] decimal", 1.8, lambda: sum(k * k * p for k, p in PK27.items()))
chk("D7-27 (b) 0.24 x 2.5", 0.6, lambda: F(6, 25) * F(5, 2))
chk("D7-27 (b) 0.16 x 7.5", 1.2, lambda: F(4, 25) * F(15, 2))
chk("D7-27 (b) Var[K]", F(4, 5), lambda: var(PK27))
chk("D7-27 (c) 0.6^2", 0.36, lambda: F(3, 5) ** 2)
chk("D7-27 (c) 0.6^3", 0.216, lambda: F(3, 5) ** 3)
chk("D7-27 (c) 0.6^4", 0.1296, lambda: F(3, 5) ** 4)
chk("D7-27 (c) sum of powers", 1.3056, lambda: 4 * PK27[0])
chk("D7-27 (c) P(K=0) decimal", 0.3264, lambda: PK27[0])
chk("D7-27 (c) P(K=0)", F(204, 625), lambda: PK27[0])
chk("D7-27 (d) numerator 2.4864", 2.4864, lambda: 4 * sum(n * J27[(n, 0)] for n in range(1, 5)))
chk("D7-27 (d) 2(0.36)", 0.72, lambda: 2 * F(9, 25))
chk("D7-27 (d) 3(0.216)", 0.648, lambda: 3 * F(27, 125))
chk("D7-27 (d) 4(0.1296)", 0.5184, lambda: 4 * F(81, 625))
chk("D7-27 (d) E[N|K=0]", 1.904, lambda: float(sum(n * J27[(n, 0)] for n in range(1, 5)) / PK27[0]))
chk("D7-27 (err) dropped variance", 1.2, lambda: F(4, 25) * F(15, 2))

# ── D7-28 speed and braking distance ────────────────────────────────────────
fY28 = sp.Rational(1, 2)
fXY28 = 1 / y ** 2
chk("D7-28 (a) E[X|Y=y] = y^2/2", 0, lambda: R(sp.simplify(sp.integrate(x * fXY28, (x, 0, y ** 2)) - y ** 2 / 2)))
chk("D7-28 (a) Var[X|Y=y] = y^4/12", 0, lambda: R(sp.simplify(sp.integrate((x - y ** 2 / 2) ** 2 * fXY28, (x, 0, y ** 2)) - y ** 4 / 12)))
chk("D7-28 (b) E[X] iterated", F(2, 3), lambda: R(sp.integrate(y ** 2 / 2 * fY28, (y, 0, 2))))
chk("D7-28 (b) 8/3", F(8, 3), lambda: R(sp.integrate(y ** 2, (y, 0, 2))))
fX28 = sp.integrate(fY28 * fXY28, (y, sp.sqrt(x), 2))
chk("D7-28 (c) f_X = -1/4 + 1/(2 sqrt x)", 0, lambda: R(sp.simplify(fX28 - (-sp.Rational(1, 4) + 1 / (2 * sp.sqrt(x))))))
chk("D7-28 (c) E[X] from f_X", F(2, 3), lambda: R(sp.integrate(x * fX28, (x, 0, 4))))
chk("D7-28 (c) E[X] by dblquad", 0.6666666667, lambda: nd(lambda b, a: a * 0.5 / (b * b), 0, 2, lambda b: 0, lambda b: b * b))
chk("D7-28 (c) -2 = -16/8", 2, lambda: F(16, 8))
chk("D7-28 (d) P(E[X|Y]>1)", 0.2929, lambda: num(lambda b: 0.5, math.sqrt(2), 2))
chk("D7-28 (check) area of f_X", 1, lambda: R(sp.integrate(fX28, (x, 0, 4))))
chk("D7-28 (err) (E[Y])^2/2", F(1, 2), lambda: F(1) ** 2 / 2)
chk("D7-28 (err) E[Y^2]", F(4, 3), lambda: R(sp.integrate(y ** 2 * fY28, (y, 0, 2))))

# ── D7-29 a mean that does not depend on y ──────────────────────────────────
pY29 = {1: F(3, 5), 2: F(2, 5)}
cX29 = {1: {-1: F(1, 4), 0: F(1, 2), 1: F(1, 4)}, 2: {-1: F(1, 2), 0: F(0), 1: F(1, 2)}}
J29 = {(a, b): pY29[b] * cX29[b][a] for b in pY29 for a in (-1, 0, 1)}
PX29 = {a: sum(p for (aa, b), p in J29.items() if aa == a) for a in (-1, 0, 1)}
for cell, v in {(-1, 1): 0.15, (0, 1): 0.30, (1, 1): 0.15, (-1, 2): 0.2, (1, 2): 0.2}.items():
    chk(f"D7-29 (a) cell {cell}", v, lambda cell=cell: J29[cell])
chk("D7-29 (a) P_X(-1)", 0.35, lambda: PX29[-1])
chk("D7-29 (a) P_X(0)", 0.30, lambda: PX29[0])
chk("D7-29 (a) P_X(1)", 0.35, lambda: PX29[1])
chk("D7-29 (b) E[X|Y=1]", 0, lambda: ev(cX29[1]))
chk("D7-29 (b) E[X|Y=2]", 0, lambda: ev(cX29[2]))
chk("D7-29 (b) Var[X|Y=1]", F(1, 2), lambda: var(cX29[1]))
chk("D7-29 (b) Var[X|Y=2]", 1, lambda: var(cX29[2]))
chk("D7-29 (c) E[X]", 0, lambda: sum(a * p for (a, b), p in J29.items()))
chk("D7-29 (c) E[XY]", 0, lambda: sum(a * b * p for (a, b), p in J29.items()))
chk("D7-29 (c) E[Y]", 1.4, lambda: sum(b * p for b, p in pY29.items()))
chk("D7-29 (d) P_X(0)P_Y(2)", 0.12, lambda: PX29[0] * pY29[2])
chk("D7-29 (check) table sum", 1, lambda: sum(J29.values()))

# ── D7-30 a random catch rate ───────────────────────────────────────────────
fY30 = sp.Rational(2, 3)
EX30 = sp.integrate(sp.integrate(x * y * sp.exp(-y * x), (x, 0, sp.oo)) * fY30, (y, sp.Rational(1, 2), 2))
EX230 = sp.integrate(sp.integrate(x ** 2 * y * sp.exp(-y * x), (x, 0, sp.oo)) * fY30, (y, sp.Rational(1, 2), 2))
chk("D7-30 (a) E[X|Y=y] y", 1, lambda: R(sp.simplify(sp.integrate(x * y * sp.exp(-y * x), (x, 0, sp.oo), conds="none") * y)))
chk("D7-30 (a) E[X^2|Y=y] y^2", 2, lambda: R(sp.simplify(sp.integrate(x ** 2 * y * sp.exp(-y * x), (x, 0, sp.oo), conds="none") * y ** 2)))
chk("D7-30 (b) f_Y = 1/1.5", F(2, 3), lambda: 1 / F(3, 2))
chk("D7-30 (b) E[X]", 0.9242, lambda: nd(lambda b, a: a * b * math.exp(-b * a) * 2 / 3, 0.5, 2, lambda b: 0, lambda b: 80))
chk("D7-30 (b) E[X] = (4/3) ln 2", 0, lambda: R(sp.simplify(EX30 - sp.Rational(4, 3) * sp.log(2))))
chk("D7-30 (c) E[X^2]", 2, lambda: R(EX230))
chk("D7-30 (c) (4/3 ln 2)^2", 0.8541, lambda: (4 / 3 * math.log(2)) ** 2)
chk("D7-30 (c) Var[X]", 1.146, lambda: nd(lambda b, a: (a - 4 / 3 * math.log(2)) ** 2 * b * math.exp(-b * a) * 2 / 3, 0.5, 2, lambda b: 0, lambda b: 120))
chk("D7-30 (c) 2 - 0.5", 1.5, lambda: F(2) - F(1, 2))
chk("D7-30 (d) E[Y]", 1.25, lambda: R(sp.integrate(y * fY30, (y, sp.Rational(1, 2), 2))))
chk("D7-30 (d) 1/E[Y]", 0.8, lambda: 1 / F(5, 4))
chk("D7-30 (check) f_Y area", 1, lambda: F(2, 3) * F(3, 2))


# ── values the questions state in words, not as a number ─────────────────────
NOT_PRINTED = {
    "D7-03 (d) 3/4 = 1.5^2/3",                            # printed as \frac34 inside a sum
    "D7-06 (b) P_N|B(15) = 0.2(0.8)^6",                   # the formula 0.2(0.8)^{n-9} at one n
    "D7-07 (a) P(A) by quad",                            # the second route of a printed 7/8
    "D7-08 (c) 266",                                     # printed as 266 inside a fraction
    "D7-11 (b) 26/6 numerator",                          # printed as 27-1
    "D7-11 (b) 729-125 numerator",
    "D7-13 (a) number of pairs",
    "D7-14 (c) 300/14 numerator 12+36+252",
    "D7-14 (c) 1050-900",
    "D7-15 (a) P(A) by dblquad",
    "D7-16 (a) P(A) by dblquad",
    "D7-17 (a) P(B) by dblquad",
    "D7-18 (a) P(A) by dblquad",
    "D7-19 (a) area by dblquad",
    "D7-19 (c) slice formula E at y=2.5",
    "D7-20 (a) area by dblquad",
    "D7-20 (d) 48/75", "D7-20 (d) 180/75", "D7-20 (d) 175/75",
    "D7-20 (check) gap 2(1-y) at y=0.8",
    "D7-22 (a) total by dblquad",
    "D7-24 (d) E[Y] by dblquad",
    "D7-28 (c) E[X] by dblquad",
    "D7-28 (c) -2 = -16/8",
    "D7-20 (c) cube 8", "D7-20 (c) 12y", "D7-20 (c) 6y^2",
    "D7-26 (check) 9*16/128",
    "D7-13 (b) 28+24+18+10", "D7-13 (c) 170",           # numerators inside a fraction that reduces
    "D7-23 (d) 1/8 + 1/4", "D7-25 (a) 1.1^2", "D7-25 (c) 2(0.21)",   # written as the sum or the product
    "D7-27 (d) 2(0.36)", "D7-27 (d) 3(0.216)", "D7-27 (d) 4(0.1296)",
}
assert NOT_PRINTED <= {c["name"] for c in CHECKS}       # every exemption names a real check
for c in CHECKS:
    if c["name"] in NOT_PRINTED:
        c["text"] = False


# ── signs of the negative results ───────────────────────────────────────────
# The shared runner reads printed numbers without their signs. Each negative
# result is therefore re-derived with its sign and looked for in the solution,
# as drills_m5.py does: printed with a minus after = or \approx, and never
# without it.
SIGNED = [
    ("D7-01", "2", None, lambda: min(P01)),                                   # the lowest value of X
    ("D7-08", "4", "7", lambda: -2 * c08[-2]),                                # the term (-2)(2/7)
    ("D7-29", "1", "4", lambda: -1 * cX29[1][-1]),                            # the term (-1)(1/4)
]
# the rounded forms, held to their signs in the same way
SIGNED_DECIMAL = [
    ("D7-20", "0.35", lambda: R(sp.integrate(x / 2, (x, -sp.Rational(6, 5), -sp.Rational(1, 5))))),   # the left piece of the mean
]


def sign_checks(texts):
    """(passed, failed): the result is printed with a minus and never without it."""
    ok_n = bad_n = 0
    for qid, num_, den, derive in SIGNED:
        got = derive()
        want = F(num_) / F(den) if den else F(num_)
        body = (r"\\+[td]?frac\{?%s\}?\{?%s\}?" % (num_, den)) if den else re.escape(num_) + r"(?![\d./])"
        lead = r"(?:=|\\+approx)\s*"
        ok = (got == -want and re.search(lead + "-" + body, texts[qid]) is not None
              and re.search(lead + body, texts[qid]) is None)
        print(f"{'PASS' if ok else 'FAIL'}  {qid} sign: prints -{num_}{'/' + den if den else ''}, re-derived {float(got):.6g}")
        ok_n += ok
        bad_n += not ok
    for qid, shown, derive in SIGNED_DECIMAL:
        got = float(derive())
        lead = r"(?:=|\\+approx)\s*"
        ok = (abs(got + float(shown)) <= 0.5 * 10 ** -len(shown.split(".")[1])
              and re.search(lead + "-" + re.escape(shown), texts[qid]) is not None
              and re.search(lead + re.escape(shown), texts[qid]) is None)
        print(f"{'PASS' if ok else 'FAIL'}  {qid} sign: prints -{shown}, re-derived {got:.6g}")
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
