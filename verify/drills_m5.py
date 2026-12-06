"""Re-derives every number stated in the Module 5 practice solutions.

Each entry of CHECKS reaches a stated number by a route the worked solution
does not take. A joint PMF is rebuilt by listing the outcomes of the
experiment and counting them with exact fractions, and its moments are sums
over that enumeration. A joint PDF is integrated exactly with sympy, mostly
in the other order of integration or over the complement of the event, or
numerically with scipy's dblquad. A joint CDF value is an integral of the
joint PDF, not a value of the formula by cases.

The runner reads printed numbers without their signs, so a negative stated
value is checked as its absolute value, and sign_checks then holds each
negative result to its minus sign.

Run from verify/:  ../.venv/bin/python drills_m5.py
"""

import math
import re
import sys
from fractions import Fraction as F
from itertools import product

import sympy as sp
from scipy.integrate import dblquad, quad

JS_FILE = "96_drill_m5.js"  # the question data these checks are tied to

CHECKS = []

x, y, u, v, r, th = sp.symbols("x y u v r theta", real=True)   # integration variables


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
    """Numerical double integral of f(x, y), y inside."""
    return dblquad(lambda yy, xx: f(xx, yy), xa, xb, ya, yb, epsabs=1e-13, epsrel=1e-13)[0]


def pmf_moments(table):
    """Means, variances, E[XY] of a joint PMF {(x, y): p}, by direct sums."""
    ex = sum(a * p for (a, b), p in table.items())
    ey = sum(b * p for (a, b), p in table.items())
    vx = sum((a - ex) ** 2 * p for (a, b), p in table.items())   # definition, not the shortcut
    vy = sum((b - ey) ** 2 * p for (a, b), p in table.items())
    cv = sum((a - ex) * (b - ey) * p for (a, b), p in table.items())
    exy = sum(a * b * p for (a, b), p in table.items())
    return ex, ey, vx, vy, cv, exy


def tally(outcomes):
    """A joint PMF {(x, y): p} from a list of ((x, y), p) outcomes."""
    t = {}
    for k, p in outcomes:
        t[k] = t.get(k, 0) + p
    return t


def marg(table, i):
    """Marginal PMF of coordinate i of a joint PMF."""
    m = {}
    for k, p in table.items():
        m[k[i]] = m.get(k[i], 0) + p
    return m


# ── D5-01 three spins, count X and payout Y ─────────────────────────────────
def pay(s):
    """Payout of a spin sequence s (1 = green)."""
    return 3 if s[2] else (1 if any(s[:2]) else 0)


T01 = tally([((sum(s), pay(s)), F(1, 8)) for s in product([0, 1], repeat=3)])
M01 = pmf_moments(T01)
chk("D5-01 (a) P(0,0)", F(1, 8), lambda: T01[(0, 0)])
chk("D5-01 (a) P(1,1)", F(2, 8), lambda: T01[(1, 1)])
chk("D5-01 (a) P(1,3)", F(1, 8), lambda: T01[(1, 3)])
chk("D5-01 (a) P(2,1)", F(1, 8), lambda: T01[(2, 1)])
chk("D5-01 (a) P(2,3)", F(2, 8), lambda: T01[(2, 3)])
chk("D5-01 (a) P(3,3)", F(1, 8), lambda: T01[(3, 3)])
chk("D5-01 (b) P_X(1)", F(3, 8), lambda: marg(T01, 0)[1])
chk("D5-01 (b) P_X(2)", F(3, 8), lambda: marg(T01, 0)[2])
chk("D5-01 (b) P_Y(1)", F(3, 8), lambda: marg(T01, 1)[1])
chk("D5-01 (b) P_Y(3)", F(1, 2), lambda: marg(T01, 1)[3])
chk("D5-01 (c) E[X]", F(3, 2), lambda: M01[0])
chk("D5-01 (c) E[X^2]", 3, lambda: sum(a * a * p for (a, b), p in T01.items()))
chk("D5-01 (c) Var[X]", F(3, 4), lambda: M01[2])
chk("D5-01 (c) E[Y]", F(15, 8), lambda: M01[1])
chk("D5-01 (c) E[Y^2]", F(39, 8), lambda: sum(b * b * p for (a, b), p in T01.items()))
chk("D5-01 (c) (15/8)^2", F(225, 64), lambda: M01[1] ** 2)
chk("D5-01 (c) Var[Y]", F(87, 64), lambda: M01[3])
chk("D5-01 (d) E[XY]", F(7, 2), lambda: M01[5])
chk("D5-01 (d) mu_X mu_Y in 16ths", F(45, 16), lambda: M01[0] * M01[1])
chk("D5-01 (d) Cov", F(11, 16), lambda: M01[4])
chk("D5-01 (d) 261", 261, lambda: (M01[2] * M01[3] * 256))
chk("D5-01 (d) rho", 0.6809, lambda: float(M01[4]) / math.sqrt(float(M01[2] * M01[3])))
chk("D5-01 (check) 88/128", F(88, 128),
    lambda: sum((2 * a - 3) * (8 * b - 15) * p * 8 for (a, b), p in T01.items()) / (8 * 16))

# ── D5-02 three slots, overlapping counts ───────────────────────────────────
pb = {1: F(2, 5), 0: F(3, 5)}
T02 = tally([((s[0] + s[1], s[1] + s[2]), pb[s[0]] * pb[s[1]] * pb[s[2]]) for s in product([0, 1], repeat=3)])
M02 = pmf_moments(T02)
chk("D5-02 (a) P(0,0)", 0.216, lambda: T02[(0, 0)])
chk("D5-02 (a) P(0,1)", 0.144, lambda: T02[(0, 1)])
chk("D5-02 (a) P(1,1)", 0.24, lambda: T02[(1, 1)])
chk("D5-02 (a) P(1,2)", 0.096, lambda: T02[(1, 2)])
chk("D5-02 (a) P(2,2)", 0.064, lambda: T02[(2, 2)])
chk("D5-02 (b) P_X(0)", 0.36, lambda: marg(T02, 0)[0])
chk("D5-02 (b) P_X(1)", 0.48, lambda: marg(T02, 0)[1])
chk("D5-02 (b) P_X(2)", 0.16, lambda: marg(T02, 0)[2])
chk("D5-02 (c) E[X]", 0.8, lambda: M02[0])
chk("D5-02 (c) E[X^2]", 1.12, lambda: sum(a * a * p for (a, b), p in T02.items()))
chk("D5-02 (c) Var[X]", 0.48, lambda: M02[2])
chk("D5-02 (d) E[XY]", 0.88, lambda: M02[5])
chk("D5-02 (d) 2*2*0.064", 0.256, lambda: 4 * T02[(2, 2)])
chk("D5-02 (d) Cov", 0.24, lambda: M02[4])
chk("D5-02 (d) rho", 0.5, lambda: M02[4] / M02[2])

# ── D5-03 two four-sided dice ───────────────────────────────────────────────
def code(a, b):
    """1 if red > blue, 0 if equal, -1 if smaller."""
    return (a > b) - (a < b)


T03 = tally([((a, code(a, b)), F(1, 16)) for a, b in product(range(1, 5), repeat=2)])
M03 = pmf_moments(T03)
chk("D5-03 (a) P(1,-1)", F(3, 16), lambda: T03[(1, -1)])
chk("D5-03 (a) P(3,1)", F(2, 16), lambda: T03[(3, 1)])
chk("D5-03 (b) P_X", F(1, 4), lambda: marg(T03, 0)[3])
chk("D5-03 (b) P_Y(-1)", F(3, 8), lambda: marg(T03, 1)[-1])
chk("D5-03 (b) P_Y(0)", F(1, 4), lambda: marg(T03, 1)[0])
chk("D5-03 (c) E[X]", F(5, 2), lambda: M03[0])
chk("D5-03 (c) E[X^2]", F(15, 2), lambda: sum(a * a * p for (a, b), p in T03.items()))
chk("D5-03 (c) mu_X^2", F(25, 4), lambda: M03[0] ** 2)
chk("D5-03 (c) Var[X]", F(5, 4), lambda: M03[2])
chk("D5-03 (c) E[Y]", 0, lambda: M03[1])
chk("D5-03 (c) Var[Y]", F(3, 4), lambda: M03[3])
chk("D5-03 (d) E[XY] 10/16", F(10, 16), lambda: M03[5])
chk("D5-03 (d) Cov", F(5, 8), lambda: M03[4])
chk("D5-03 (d) sqrt(15)/6 denominator", 6, lambda: R(sp.sqrt(15) / (5 / (2 * sp.sqrt(15)))))
chk("D5-03 (d) rho", 0.6455, lambda: float(M03[4]) / math.sqrt(float(M03[2] * M03[3])))

# ── D5-04 exponential product on the quadrant ───────────────────────────────
c04 = 1 / II(sp.exp(-3 * x - y), 0, sp.oo, 0, sp.oo)
f04 = c04 * sp.exp(-3 * x - y)
chk("D5-04 (a) c", 3, lambda: R(c04))
chk("D5-04 (a) int e^{-3x}", F(1, 3), lambda: R(sp.integrate(sp.exp(-3 * x), (x, 0, sp.oo))))
chk("D5-04 (b) P(X >= Y)", F(1, 4), lambda: R(II(f04, 0, sp.oo, 0, x)))        # x outside, y below x
chk("D5-04 (b) e^{-4y} rate", 4, lambda: R(1 / JJ(f04, 0, sp.oo, y, sp.oo)))
chk("D5-04 (d) E[X]", F(1, 3), lambda: R(II(x * f04, 0, sp.oo, 0, sp.oo)))
chk("D5-04 (d) E[Y]", 1, lambda: R(II(y * f04, 0, sp.oo, 0, sp.oo)))
chk("D5-04 (d) E[XY]", F(1, 3), lambda: R(II(x * y * f04, 0, sp.oo, 0, sp.oo)))
chk("D5-04 (d) Cov", 0, lambda: R(II(x * y * f04, 0, sp.oo, 0, sp.oo) - F(1, 3)))
chk("D5-04 (check) 3/4", F(3, 4), lambda: R(sp.integrate(3 * sp.exp(-4 * x), (x, 0, sp.oo))))

# ── D5-05 cxy on the triangle x + y <= 2 ────────────────────────────────────
k05 = JJ(x * y, 0, 2, 0, 2 - y)                         # x inside: a different order
c05 = 1 / k05
f05 = c05 * x * y
fX05 = sp.integrate(f05, (y, 0, 2 - x))
chk("D5-05 (a) volume of xy", F(2, 3), lambda: R(k05))
chk("D5-05 (a) c", F(3, 2), lambda: R(c05))
chk("D5-05 (a) 32/3", F(32, 3), lambda: F(4 * 8, 3))
chk("D5-05 (b) P(X+Y <= 1)", F(1, 16), lambda: R(JJ(f05, 0, 1, 0, 1 - y)))
chk("D5-05 (b) 1/12", F(1, 12), lambda: R(sp.integrate(x * (1 - x) ** 2, (x, 0, 1))))
chk("D5-05 (d) f_X(1)", F(3, 4), lambda: R(fX05.subs(x, 1)))
chk("D5-05 (d) f_Y(3/2)", F(9, 32), lambda: R(sp.integrate(f05, (x, 0, 2 - y)).subs(y, sp.Rational(3, 2))))
chk("D5-05 (d) E[X]", F(4, 5), lambda: R(JJ(x * f05, 0, 2, 0, 2 - y)))
chk("D5-05 (d) 16/15", F(16, 15), lambda: R(sp.integrate(4 * x**2 - 4 * x**3 + x**4, (x, 0, 2))))
chk("D5-05 (d) E[XY]", F(8, 15), lambda: R(JJ(x * y * f05, 0, 2, 0, 2 - y)))
chk("D5-05 (d) 40/75", F(40, 75), lambda: F(8, 15))
chk("D5-05 (d) 48/75", F(48, 75), lambda: F(4, 5) ** 2)
chk("D5-05 (d) |Cov|", F(8, 75), lambda: abs(R(JJ((x - F(4, 5)) * (y - F(4, 5)) * f05, 0, 2, 0, 2 - y))))
chk("D5-05 (check) area of f_X", 1, lambda: R(sp.integrate(fX05, (x, 0, 2))))

# ── D5-06 cxy under y = 2 sqrt(x) ───────────────────────────────────────────
k06 = JJ(x * y, 0, 2, y**2 / 4, 1)                      # x inside, from the curve
c06 = 1 / k06
f06 = c06 * x * y
fY06 = sp.integrate(f06, (x, y**2 / 4, 1))
chk("D5-06 (a) volume", F(2, 3), lambda: R(k06))
chk("D5-06 (a) c", F(3, 2), lambda: R(c06))
chk("D5-06 (b) P(Y >= X)", F(13, 16), lambda: R(1 - JJ(f06, 0, 1, y, 1)))   # complement, x inside
chk("D5-06 (b) 13/12", F(13, 12), lambda: R(sp.integrate(4 * x**2 - x**3, (x, 0, 1))))
chk("D5-06 (check) P(Y < X)", F(3, 16), lambda: R(JJ(f06, 0, 1, y, 1)))
chk("D5-06 (d) f_X(1/4)", F(3, 16), lambda: R(sp.integrate(f06, (y, 0, 2 * sp.sqrt(x))).subs(x, sp.Rational(1, 4))))
chk("D5-06 (d) E[X]", F(3, 4), lambda: R(JJ(x * f06, 0, 2, y**2 / 4, 1)))
chk("D5-06 (d) E[Y]", F(8, 7), lambda: R(JJ(y * f06, 0, 2, y**2 / 4, 1)))
chk("D5-06 (d) 384/448", F(384, 448), lambda: R(sp.Rational(3, 448) * 2**7))
chk("D5-06 (d) E[XY]", F(8, 9), lambda: R(JJ(x * y * f06, 0, 2, y**2 / 4, 1)))
chk("D5-06 (d) 6/7", F(6, 7), lambda: F(3, 4) * F(8, 7))
chk("D5-06 (d) Cov", F(2, 63), lambda: R(JJ((x - F(3, 4)) * (y - F(8, 7)) * f06, 0, 2, y**2 / 4, 1)))
chk("D5-06 (check) area of f_Y", 1, lambda: R(sp.integrate(fY06, (y, 0, 2))))

# ── D5-07 |x|(1 + xy/2) on [-1,1] x [-2,2] ──────────────────────────────────
g07 = lambda xx, yy: abs(xx) * (1 + xx * yy / 2)          # unnormalised, for dblquad
k07 = nd(g07, -1, 0, -2, 2) + nd(g07, 0, 1, -2, 2)      # split at the kink x = 0
chk("D5-07 (a) c", F(1, 4), lambda: 1 / k07)
chk("D5-07 (b) P(X<=0, Y<=0)", F(1, 3), lambda: nd(g07, -1, 0, -2, 0) / k07)
chk("D5-07 (b) P(max > 0)", F(2, 3), lambda: (nd(g07, 0, 1, -2, 2) + nd(g07, -1, 0, 0, 2)) / k07)   # the L shape itself
chk("D5-07 (c) f_Y(1.3)", F(1, 4), lambda: (quad(lambda a: g07(a, 1.3), -1, 0, epsabs=1e-14)[0]
                                              + quad(lambda a: g07(a, 1.3), 0, 1, epsabs=1e-14)[0]) / k07)
chk("D5-07 (d) int y^2", F(16, 3), lambda: R(sp.integrate(y**2, (y, -2, 2))))
chk("D5-07 (d) E[XY] = Cov", F(1, 3), lambda: (nd(lambda a, b: a * b * g07(a, b), -1, 0, -2, 2)
                                              + nd(lambda a, b: a * b * g07(a, b), 0, 1, -2, 2)) / k07)
chk("D5-07 (d) E[X] = 0", 0, lambda: round(nd(lambda a, b: a * g07(a, b), -1, 1, -2, 2), 12))

# ── D5-08 c(2x + y) on the unit square ──────────────────────────────────────
k08 = JJ(2 * x + y, 0, 1, 0, 1)
f08 = (2 * x + y) / k08
chk("D5-08 (a) volume", F(3, 2), lambda: R(k08))
chk("D5-08 (a) c", F(2, 3), lambda: R(1 / k08))
chk("D5-08 (b) P(X+Y <= 1)", F(1, 3), lambda: R(JJ(f08, 0, 1, 0, 1 - y)))
chk("D5-08 (b) 1/6", F(1, 6), lambda: R(sp.integrate((1 - x)**2 / 2, (x, 0, 1))))
chk("D5-08 (c) E[X]", F(11, 18), lambda: R(JJ(x * f08, 0, 1, 0, 1)))
chk("D5-08 (c) E[Y]", F(5, 9), lambda: R(JJ(y * f08, 0, 1, 0, 1)))
chk("D5-08 (c) r = E[XY]", F(1, 3), lambda: R(JJ(x * y * f08, 0, 1, 0, 1)))
chk("D5-08 (d) 54/162", F(54, 162), lambda: F(1, 3))
chk("D5-08 (d) 55/162", F(55, 162), lambda: F(11, 18) * F(5, 9))
chk("D5-08 (d) |Cov|", F(1, 162), lambda: abs(R(JJ((x - F(11, 18)) * (y - F(5, 9)) * f08, 0, 1, 0, 1))))
chk("D5-08 (d) |Cov| decimal", 0.006173, lambda: 1 / 162)

# ── D5-09 U = X + Y, V = X - Y ──────────────────────────────────────────────
# Moments of a pair of independent variables from their first two moments,
# expanded symbolically: E[(aX+bY)(cX+dY)] with E[XY] = E[X]E[Y].
mX, vX, mY, vY = 3, 4, -1, 9
EX2, EY2, EXY = vX + mX**2, vY + mY**2, mX * mY


def e2(a, b, c, d):
    """E[(aX + bY)(cX + dY)] for independent X, Y."""
    return a * c * EX2 + (a * d + b * c) * EXY + b * d * EY2


chk("D5-09 (a) E[U]", 2, lambda: mX + mY)
chk("D5-09 (a) E[V]", 4, lambda: mX - mY)
chk("D5-09 (b) Var[U]", 13, lambda: e2(1, 1, 1, 1) - (mX + mY) ** 2)
chk("D5-09 (b) Var[V]", 13, lambda: e2(1, -1, 1, -1) - (mX - mY) ** 2)
chk("D5-09 (c) |Cov[U,V]|", 5, lambda: abs(e2(1, 1, 1, -1) - (mX + mY) * (mX - mY)))
chk("D5-09 (c) r_{U,V}", 3, lambda: e2(1, 1, 1, -1))
chk("D5-09 (c) |rho|", F(5, 13), lambda: abs(F(e2(1, 1, 1, -1) - 8, 13)))
chk("D5-09 (c) |rho| decimal", 0.3846, lambda: 5 / 13)
chk("D5-09 (check) E[X^2]", 13, lambda: EX2)
chk("D5-09 (check) E[Y^2]", 10, lambda: EY2)

# ── D5-10 product-form exponential joint CDF ────────────────────────────────
f10 = sp.exp(-x / 5) / 5 * sp.exp(-y / 10) / 10          # the joint PDF, integrated
n10 = lambda a, b, c, d: float(II(f10, a, b, c, d))
chk("D5-10 (a) P(X<=5, Y<=10)", 0.3996, lambda: n10(0, 5, 0, 10))
chk("D5-10 (a) 1 - e^{-1}", 0.6321, lambda: n10(0, 5, 0, sp.oo))
chk("D5-10 (c) rectangle", 0.05550, lambda: n10(5, 10, 5, 10))
chk("D5-10 (c) e^{-1}", 0.3679, lambda: math.exp(-1))
chk("D5-10 (c) e^{-2}", 0.1353, lambda: math.exp(-2))
chk("D5-10 (c) e^{-1/2}", 0.6065, lambda: math.exp(-0.5))
chk("D5-10 (c) X strip", 0.2325, lambda: n10(5, 10, 0, sp.oo))
chk("D5-10 (c) Y strip", 0.2387, lambda: n10(0, sp.oo, 5, 10))
chk("D5-10 (d) P(X>5, Y>10)", 0.1353, lambda: n10(5, sp.oo, 10, sp.oo))
chk("D5-10 (check) F(10,10)", 0.5466, lambda: n10(0, 10, 0, 10))
chk("D5-10 (check) F(10,5)", 0.3402, lambda: n10(0, 10, 0, 5))
chk("D5-10 (check) F(5,5)", 0.2487, lambda: n10(0, 5, 0, 5))
chk("D5-10 (check) rounded sum", 0.0555, lambda: F("0.5466") - F("0.3402") - F("0.3996") + F("0.2487"))
chk("D5-10 (err) F(10,10) - F(5,5)", 0.2979, lambda: n10(0, 10, 0, 10) - n10(0, 5, 0, 5))

# ── D5-11 joint CDF xy(x+y)/16 on [0,2]^2 ───────────────────────────────────
f11 = (x + y) / 8                                       # its density, by the derivative of the CDF
chk("D5-11 (check) density integrates to 1", 1, lambda: R(II(f11, 0, 2, 0, 2)))
chk("D5-11 (b) F(1,1)", F(1, 8), lambda: R(II(f11, 0, 1, 0, 1)))
chk("D5-11 (c) F(2,1)", F(3, 8), lambda: R(II(f11, 0, 2, 0, 1)))
chk("D5-11 (c) rectangle", F(3, 8), lambda: R(JJ(f11, 1, 2, 1, 2)))
chk("D5-11 (d) F_Y(1)", F(3, 8), lambda: R(JJ(f11, 0, 1, 0, 2)))
chk("D5-11 (d) P(X>1, Y<=1)", F(1, 4), lambda: R(II(f11, 1, 2, 0, 1)))
chk("D5-11 (check) x + 3/2 at 1..2", 3, lambda: R(sp.integrate(x + sp.Rational(3, 2), (x, 1, 2))))
chk("D5-11 (check) derivative of the CDF", F(1, 8),
    lambda: R(sp.diff(x * y * (x + y) / 16, x, y).subs({x: 1, y: 0})))


# ── D5-12 G = 1 on x + 2y >= 2 ──────────────────────────────────────────────
def G12(a, b):
    """The proposed function."""
    return 1 if a + 2 * b >= 2 else 0


chk("D5-12 (c) |four corners|", 1, lambda: abs(G12(2, 1) - G12(2, 0) - G12(0, 1) + G12(0, 0)))
chk("D5-12 (b) G(-1e9, inf)", 1, lambda: G12(-1e9, 1e12))

# ── D5-13 cxy on {1,2,3} x {2,4} ────────────────────────────────────────────
S13 = [(a, b) for a in (1, 2, 3) for b in (2, 4)]
c13 = F(1, sum(a * b for a, b in S13))
P13 = {k: c13 * k[0] * k[1] for k in S13}
chk("D5-13 (a) total 36", 36, lambda: sum(a * b for a, b in S13))
chk("D5-13 (a) c", F(1, 36), lambda: c13)
chk("D5-13 (b) P(Y<X)", F(1, 6), lambda: sum(p for (a, b), p in P13.items() if b < a))
chk("D5-13 (c) P(Y>X)", F(13, 18), lambda: sum(p for (a, b), p in P13.items() if b > a))
chk("D5-13 (c) 26/36", F(26, 36), lambda: 1 - sum(p for (a, b), p in P13.items() if b <= a))
chk("D5-13 (c) P(Y=X)", F(1, 9), lambda: sum(p for (a, b), p in P13.items() if b == a))
chk("D5-13 (d) P(Y=2)", F(1, 3), lambda: sum(p for (a, b), p in P13.items() if b == 2))
chk("D5-13 (d) P(Y=4)", F(2, 3), lambda: sum(p for (a, b), p in P13.items() if b == 4))
chk("D5-13 (err) c with x + y", F(1, 30), lambda: F(1, sum(a + b for a, b in S13)))

# ── D5-14 2 x 4 table ───────────────────────────────────────────────────────
P14 = {(0, 0): F("0.24"), (0, 1): F("0.16"), (0, 2): F("0.08"), (0, 3): F("0.02"),
       (1, 0): F("0.06"), (1, 1): F("0.14"), (1, 2): F("0.18"), (1, 3): F("0.12")}
ev = lambda cond: sum(p for (a, b), p in P14.items() if cond(a, b))
chk("D5-14 (check) total", 1, lambda: sum(P14.values()))
chk("D5-14 (a) P(Y<=1)", 0.60, lambda: 1 - ev(lambda a, b: b >= 2))           # through the complement
chk("D5-14 (b) P(X<Y)", 0.56, lambda: ev(lambda a, b: a < b))
chk("D5-14 (b) row 0 part", 0.26, lambda: ev(lambda a, b: a == 0 and b > 0))
chk("D5-14 (b) row 1 part", 0.30, lambda: ev(lambda a, b: a == 1 and b > 1))
chk("D5-14 (c) P(X+Y=2)", 0.22, lambda: ev(lambda a, b: a + b == 2))
chk("D5-14 (d) P(Y>2X)", 0.38, lambda: ev(lambda a, b: b > 2 * a))
chk("D5-14 (check) P(Y>=2)", 0.40, lambda: ev(lambda a, b: b >= 2))

# ── D5-15 penalty duel ──────────────────────────────────────────────────────
ada = {1: F("0.7"), 0: F("0.3")}
bo = {1: {1: F("0.6"), 0: F("0.4")}, 0: {1: F("0.9"), 0: F("0.1")}}   # Bo's result given Ada's
P15 = {(a, b): ada[a] * bo[a][b] for a in (0, 1) for b in (0, 1)}
chk("D5-15 (a) P(1,1)", 0.42, lambda: P15[(1, 1)])
chk("D5-15 (a) P(1,0)", 0.28, lambda: P15[(1, 0)])
chk("D5-15 (a) P(0,1)", 0.27, lambda: P15[(0, 1)])
chk("D5-15 (a) P(0,0)", 0.03, lambda: P15[(0, 0)])
chk("D5-15 (b) tie", 0.45, lambda: sum(p for (a, b), p in P15.items() if a == b))
chk("D5-15 (c) P(Y=0)", 0.31, lambda: marg(P15, 1)[0])
chk("D5-15 (c) P(Y=1)", 0.69, lambda: marg(P15, 1)[1])
chk("D5-15 (d) P(X+Y=1)", 0.55, lambda: sum(p for (a, b), p in P15.items() if a + b == 1))

# ── D5-16 3 x 3 table ───────────────────────────────────────────────────────
V16 = [["0.10", "0.05", "0.05"], ["0.10", "0.20", "0.10"], ["0.05", "0.15", "0.20"]]
P16 = {(i, j): F(V16[i][j]) for i in range(3) for j in range(3)}
M16 = pmf_moments(P16)
chk("D5-16 (a) P_X(0)", 0.20, lambda: marg(P16, 0)[0])
chk("D5-16 (a) P_X(1)", 0.40, lambda: marg(P16, 0)[1])
chk("D5-16 (a) P_X(2)", 0.40, lambda: marg(P16, 0)[2])
chk("D5-16 (b) P_Y(0)", 0.25, lambda: marg(P16, 1)[0])
chk("D5-16 (b) P_Y(1)", 0.40, lambda: marg(P16, 1)[1])
chk("D5-16 (b) P_Y(2)", 0.35, lambda: marg(P16, 1)[2])
chk("D5-16 (c) E[X]", 1.2, lambda: M16[0])
chk("D5-16 (c) E[Y]", 1.1, lambda: M16[1])
chk("D5-16 (d) P(X>Y)", 0.30, lambda: sum(p for (a, b), p in P16.items() if a > b))
chk("D5-16 (check) 2 x row 2", 0.80, lambda: 2 * marg(P16, 0)[2])

# ── D5-17 ten cards, 1 <= y <= x <= 4 ───────────────────────────────────────
S17 = [(a, b) for a in range(1, 5) for b in range(1, 5) if b <= a]
P17 = {k: F(1, len(S17)) for k in S17}
M17 = pmf_moments(P17)
chk("D5-17 (a) count", 10, lambda: len(S17))
chk("D5-17 (b) P_X(4)", F(4, 10), lambda: marg(P17, 0)[4])
chk("D5-17 (c) P_Y(1)", F(4, 10), lambda: marg(P17, 1)[1])
chk("D5-17 (c) P_Y(3)", F(2, 10), lambda: marg(P17, 1)[3])
chk("D5-17 (d) E[X]", 3, lambda: M17[0])
chk("D5-17 (d) 30/10", F(30, 10), lambda: M17[0])
chk("D5-17 (d) E[Y]", 2, lambda: M17[1])
chk("D5-17 (d) 20/10", F(20, 10), lambda: M17[1])

# ── D5-18 c|x + y| ──────────────────────────────────────────────────────────
S18 = [(a, b) for a in (-2, 0, 1) for b in (-1, 1)]
c18 = F(1, sum(abs(a + b) for a, b in S18))
P18 = {k: c18 * abs(k[0] + k[1]) for k in S18}
M18 = pmf_moments(P18)
chk("D5-18 (a) total 8", 8, lambda: sum(abs(a + b) for a, b in S18))
chk("D5-18 (a) c", F(1, 8), lambda: c18)
chk("D5-18 (b) P_X(-2)", F(1, 2), lambda: marg(P18, 0)[-2])
chk("D5-18 (b) P_X(0)", F(1, 4), lambda: marg(P18, 0)[0])
chk("D5-18 (b) P_X(1)", F(1, 4), lambda: marg(P18, 0)[1])
chk("D5-18 (b) P_Y(1)", F(1, 2), lambda: marg(P18, 1)[1])
chk("D5-18 (c) |E[X]|", F(3, 4), lambda: abs(M18[0]))
chk("D5-18 (c) E[Y]", 0, lambda: M18[1])
chk("D5-18 (d) E[X^2]", F(9, 4), lambda: sum(a * a * p for (a, b), p in P18.items()))
chk("D5-18 (d) mu_X^2", F(9, 16), lambda: M18[0] ** 2)
chk("D5-18 (d) Var[X]", F(27, 16), lambda: M18[2])
chk("D5-18 (d) sigma_X", 1.299, lambda: math.sqrt(M18[2]))
chk("D5-18 (d) sigma_Y", 1, lambda: M18[3])

# ── D5-19 6 x^2 y on the unit square ────────────────────────────────────────
c19 = 1 / II(x**2 * y, 0, 1, 0, 1)
f19 = c19 * x**2 * y
chk("D5-19 (a) c", 6, lambda: R(c19))
chk("D5-19 (a) 1/6", F(1, 6), lambda: R(1 / c19))
chk("D5-19 (b) P(X>Y)", F(3, 5), lambda: R(JJ(f19, 0, 1, y, 1)))                 # x inside
chk("D5-19 (c) P(Y<X^2)", F(3, 7), lambda: R(JJ(f19, 0, 1, sp.sqrt(y), 1)))
chk("D5-19 (check) 4/7", F(4, 7), lambda: R(sp.integrate(2 * y**sp.Rational(5, 2), (y, 0, 1))))
chk("D5-19 (check) 2/5", F(2, 5), lambda: R(sp.integrate(2 * y**4, (y, 0, 1))))
chk("D5-19 (d) P(max <= 1/2)", F(1, 32), lambda: nd(lambda a, b: 6 * a * a * b, 0, 0.5, 0, 0.5))
chk("D5-19 (d) 1/24", F(1, 24), lambda: R(sp.integrate(x**2, (x, 0, sp.Rational(1, 2)))))
chk("D5-19 (d) 1/8", F(1, 8), lambda: R(sp.integrate(y, (y, 0, sp.Rational(1, 2)))))

# ── D5-20 cxy on [0,3] x [0,1] ──────────────────────────────────────────────
k20 = II(x * y, 0, 3, 0, 1)
c20 = 1 / k20
chk("D5-20 (a) volume", F(9, 4), lambda: R(k20))
chk("D5-20 (a) c", F(4, 9), lambda: R(c20))
chk("D5-20 (b) quarter disc", F(1, 18), lambda: R(II(c20 * x * y, 0, 1, 0, sp.sqrt(1 - x**2))))   # Cartesian
chk("D5-20 (b) int r^3", F(1, 4), lambda: R(sp.integrate(r**3, (r, 0, 1))))
chk("D5-20 (b) int sin cos", F(1, 2), lambda: R(sp.integrate(sp.sin(th) * sp.cos(th), (th, 0, sp.pi / 2))))
chk("D5-20 (c) P(X <= 3Y)", F(1, 2), lambda: R(JJ(c20 * x * y, 0, 1, 0, 3 * y)))      # x inside
chk("D5-20 (c) 9/4", F(9, 4), lambda: F(9, 2) - F(81, 36))
chk("D5-20 (err) area share", 0.2618, lambda: math.pi / 4 / 3)

# ── D5-21 xy/2 on 0 <= y <= x <= 2 and its joint CDF ───────────────────────
c21 = 1 / II(x * y, 0, 2, 0, x)
f21 = c21 * x * y


def F21(a, b):
    """Joint CDF as the integral of the PDF over the triangle below and left of (a, b)."""
    a, b = sp.Rational(a), sp.Rational(b)
    if a <= 0 or b <= 0:
        return 0
    xa = sp.Min(a, 2)
    return JJ(f21, 0, sp.Min(b, xa), y, xa)            # y outside, x from y to min(a, 2)


chk("D5-21 (a) volume", 2, lambda: R(1 / c21))
chk("D5-21 (a) c", F(1, 2), lambda: R(c21))
chk("D5-21 (c) F(3/2,1)", F(7, 32), lambda: R(F21("3/2", 1)))
chk("D5-21 (c) 9/32", F(9, 32), lambda: F(9, 4) / 8)
chk("D5-21 (c) F(3,3/2)", F(207, 256), lambda: R(F21(3, "3/2")))
chk("D5-21 (c) 288/256", F(288, 256), lambda: F(9, 4) / 2)
chk("D5-21 (c) 81/256", F(81, 256), lambda: F(81, 16) / 16)
chk("D5-21 (d) F(1,1/2)", F(7, 256), lambda: R(F21(1, "1/2")))
chk("D5-21 (d) F(1/2,1/2)", F(1, 256), lambda: R(F21("1/2", "1/2")))
chk("D5-21 (d) rectangle", F(3, 128), lambda: R(II(f21, sp.Rational(1, 2), 1, 0, sp.Rational(1, 2))))
chk("D5-21 (d) 6/256", F(6, 256), lambda: R(II(f21, sp.Rational(1, 2), 1, 0, sp.Rational(1, 2))))
chk("D5-21 (err) formula above y=x", F(1, 2), lambda: abs(F(1 * 4, 8) - F(16, 16)))
chk("D5-21 (err) true F(1, 2)", F(1, 16), lambda: R(F21(1, 2)))

# ── D5-22 constant on -1 <= x <= y <= 2 ─────────────────────────────────────
k22 = JJ(1, -1, 2, -1, y)                               # area, x inside
c22 = 1 / k22
chk("D5-22 (a) area", F(9, 2), lambda: R(k22))
chk("D5-22 (a) c", F(2, 9), lambda: R(c22))
chk("D5-22 (b) P(X>0)", F(4, 9), lambda: R(JJ(c22, 0, 2, 0, y)))
chk("D5-22 (d) E[X]", 0, lambda: R(JJ(c22 * x, -1, 2, -1, y)))
chk("D5-22 (d) 4/3", F(4, 3), lambda: F(4) - F(8, 3))
chk("D5-22 (err) 2/3", F(2, 3), lambda: R(c22 * 3))
chk("D5-22 (check) area 2", 2, lambda: R(JJ(1, 0, 2, 0, y)))

# ── D5-23 c x^2 under the parabola on [-2, 2] ───────────────────────────────
k23 = II(x**2, -2, 2, 0, x**2)
c23 = 1 / k23
f23 = c23 * x**2
fY23 = sp.integrate(f23, (x, -2, -sp.sqrt(y))) + sp.integrate(f23, (x, sp.sqrt(y), 2))
chk("D5-23 (a) 64/5", F(64, 5), lambda: R(k23))
chk("D5-23 (a) c", F(5, 64), lambda: R(c23))
chk("D5-23 (c) 96 f_Y(0)/5", 8, lambda: R(fY23.subs(y, 0) * 96 / 5))
chk("D5-23 (c) 5/96 factor", F(5, 96), lambda: R(fY23.subs(y, 0) / 8))
chk("D5-23 (d) E[Y]", F(10, 7), lambda: R(sp.integrate(y * fY23, (y, 0, 4))))       # from the marginal
chk("D5-23 (d) 5/128", F(5, 128), lambda: R(c23 / 2))
chk("D5-23 (d) 256/7", F(256, 7), lambda: R(sp.integrate(x**6, (x, -2, 2))))
chk("D5-23 (d) Cov", 0, lambda: R(II((x - 0) * (y - sp.Rational(10, 7)) * f23, -2, 2, 0, x**2)))
chk("D5-23 (check) area of f_Y", 1, lambda: R(sp.integrate(fY23, (y, 0, 4))))
chk("D5-23 (check) 64/5", F(64, 5), lambda: F(2, 5) * 32)
chk("D5-23 (err) half area", F(1, 2), lambda: R(sp.integrate(sp.integrate(f23, (x, sp.sqrt(y), 2)), (y, 0, 4))))

# ── D5-24 weight and distance ───────────────────────────────────────────────
P24 = {(1, 50): F("0.35"), (1, 200): F("0.15"), (2, 50): F("0.15"), (2, 200): F("0.15"),
       (4, 50): F("0.10"), (4, 200): F("0.10")}
M24 = pmf_moments(P24)
chk("D5-24 (a) P_W(1)", 0.50, lambda: marg(P24, 0)[1])
chk("D5-24 (a) P_W(2)", 0.30, lambda: marg(P24, 0)[2])
chk("D5-24 (a) P_W(4)", 0.20, lambda: marg(P24, 0)[4])
chk("D5-24 (a) P_D(50)", 0.60, lambda: marg(P24, 1)[50])
chk("D5-24 (a) P_D(200)", 0.40, lambda: marg(P24, 1)[200])
chk("D5-24 (b) E[W]", 1.9, lambda: M24[0])
chk("D5-24 (b) E[D]", 110, lambda: M24[1])
chk("D5-24 (c) product", 0.30, lambda: marg(P24, 0)[1] * marg(P24, 1)[50])
chk("D5-24 (d) E[WD]", 222.5, lambda: M24[5])
chk("D5-24 (d) E[WD]/50", 4.45, lambda: M24[5] / 50)
chk("D5-24 (d) E[C]", 7.45, lambda: sum((3 + F(a * b, 50)) * p for (a, b), p in P24.items()))
chk("D5-24 (err) g(E[W], E[D])", 7.18, lambda: 3 + M24[0] * M24[1] / 50)
chk("D5-24 (err) 1.9 x 110", 209, lambda: M24[0] * M24[1])
chk("D5-24 (check) largest cost", 19, lambda: 3 + F(4 * 200, 50))

# ── D5-25 k + x^2/2 on [0,1] x [0,2] ────────────────────────────────────────
k = sp.symbols("k")
k25 = sp.solve(sp.Eq(JJ(k + x**2 / 2, 0, 2, 0, 1), 1), k)[0]
f25 = k25 + x**2 / 2
chk("D5-25 (a) k", F(1, 3), lambda: R(k25))
chk("D5-25 (b) f_X(0)", F(2, 3), lambda: R(sp.integrate(f25, (y, 0, 2)).subs(x, 0)))
chk("D5-25 (b) f_Y", F(1, 2), lambda: R(sp.integrate(f25, (x, 0, 1))))
chk("D5-25 (b) 1/6", F(1, 6), lambda: R(sp.integrate(x**2 / 2, (x, 0, 1))))
chk("D5-25 (c) f - f_X f_Y", 0, lambda: R(sp.simplify(f25 - sp.integrate(f25, (y, 0, 2)) * sp.integrate(f25, (x, 0, 1)))))
chk("D5-25 (d) P(X<=1/2, Y<=1)", F(3, 16), lambda: R(JJ(f25, 0, 1, 0, sp.Rational(1, 2))))
chk("D5-25 (d) 1/48", F(1, 48), lambda: R(sp.integrate(x**2 / 2, (x, 0, sp.Rational(1, 2)))))
chk("D5-25 (d) 9/48", F(9, 48), lambda: F(1, 6) + F(1, 48))
chk("D5-25 (check) F_X(1/2)", F(3, 8), lambda: R(sp.integrate(sp.integrate(f25, (y, 0, 2)), (x, 0, sp.Rational(1, 2)))))
chk("D5-25 (check) 1/24", F(1, 24), lambda: R(sp.Rational(1, 2)**3 / 3))

# ── D5-26 two independent finishing times, f = 3t^2/8 ───────────────────────
f26 = sp.Rational(3, 8) * x**2 * sp.Rational(3, 8) * y**2
chk("D5-26 (a) F(1)", F(1, 8), lambda: R(sp.integrate(sp.Rational(3, 8) * u**2, (u, 0, 1))))
chk("D5-26 (b) 9/64", F(9, 64), lambda: R(f26.subs({x: 1, y: 1})))
chk("D5-26 (b) both <= 1", F(1, 64), lambda: R(JJ(f26, 0, 1, 0, 1)))
chk("D5-26 (c) max <= 1", F(1, 64), lambda: R(1 - JJ(f26, 1, 2, 0, 2) - JJ(f26, 0, 1, 1, 2)))   # complement of max > 1
chk("D5-26 (d) both > 1", F(49, 64), lambda: R(JJ(f26, 1, 2, 1, 2)))
chk("D5-26 (d) 7/3", F(7, 3), lambda: R(sp.integrate(y**2, (y, 1, 2))))
chk("D5-26 (check) 7/8", F(7, 8), lambda: R(sp.integrate(sp.Rational(3, 8) * u**2, (u, 1, 2))))

# ── D5-27 faults on two sides ───────────────────────────────────────────────
P27 = {(0, 0): F("0.30"), (0, 1): F("0.10"), (1, 0): F("0.20"), (1, 1): F("0.15"),
       (2, 0): F("0.10"), (2, 1): F("0.15")}
S27 = tally([((a + b, 0), p) for (a, b), p in P27.items()])   # the total X + Y, tallied from the table
ES = sum(s * p for (s, _), p in S27.items())
M27 = pmf_moments(P27)
chk("D5-27 (a) P_X(0)", 0.40, lambda: marg(P27, 0)[0])
chk("D5-27 (a) P_X(1)", 0.35, lambda: marg(P27, 0)[1])
chk("D5-27 (a) P_X(2)", 0.25, lambda: marg(P27, 0)[2])
chk("D5-27 (a) P_Y(0)", 0.60, lambda: marg(P27, 1)[0])
chk("D5-27 (a) P_Y(1)", 0.40, lambda: marg(P27, 1)[1])
chk("D5-27 (b) E[X]", 0.85, lambda: M27[0])
chk("D5-27 (b) E[X+Y]", 1.25, lambda: ES)
chk("D5-27 (c) 9 x 0.15", 1.35, lambda: 9 * P27[(2, 1)])
chk("D5-27 (c) E[(X+Y)^2]", 2.65, lambda: sum(s * s * p for (s, _), p in S27.items()))
chk("D5-27 (c) 1.25^2", 1.5625, lambda: ES ** 2)
chk("D5-27 (c) Var[X+Y]", 1.0875, lambda: sum((s - ES) ** 2 * p for (s, _), p in S27.items()))   # definition
chk("D5-27 (check) Var[X]", 0.6275, lambda: M27[2])
chk("D5-27 (check) Var[Y]", 0.24, lambda: M27[3])
chk("D5-27 (check) E[XY]", 0.45, lambda: M27[5])
chk("D5-27 (check) cross term", 0.11, lambda: M27[4])
chk("D5-27 (err) sum of variances", 0.8675, lambda: M27[2] + M27[3])

# ── D5-28 independent two-valued X, Y ───────────────────────────────────────
pX = {1: F("0.6"), -1: F("0.4")}
pY = {2: F("0.25"), 0: F("0.75")}
P28 = {(a, b): pX[a] * pY[b] for a in pX for b in pY}
M28 = pmf_moments(P28)
chk("D5-28 (a) E[X]", 0.2, lambda: M28[0])
chk("D5-28 (a) Var[X]", 0.96, lambda: M28[2])
chk("D5-28 (a) E[Y]", 0.5, lambda: M28[1])
chk("D5-28 (a) Var[Y]", 0.75, lambda: M28[3])
chk("D5-28 (b) P(-1,0)", 0.30, lambda: P28[(-1, 0)])
chk("D5-28 (b) P(-1,2)", 0.10, lambda: P28[(-1, 2)])
chk("D5-28 (b) P(1,0)", 0.45, lambda: P28[(1, 0)])
chk("D5-28 (b) P(1,2)", 0.15, lambda: P28[(1, 2)])
chk("D5-28 (b) E[X+Y]", 0.7, lambda: sum((a + b) * p for (a, b), p in P28.items()))
chk("D5-28 (c) E[(X+Y)^2]", 2.2, lambda: sum((a + b) ** 2 * p for (a, b), p in P28.items()))
chk("D5-28 (c) 0.7^2", 0.49, lambda: F("0.7") ** 2)
chk("D5-28 (c) Var[X+Y]", 1.71, lambda: sum((a + b - F("0.7")) ** 2 * p for (a, b), p in P28.items()))
chk("D5-28 (d) E[XY]", 0.1, lambda: M28[5])
chk("D5-28 (d) E[X^2 Y^2]", 1, lambda: sum((a * b) ** 2 * p for (a, b), p in P28.items()))
chk("D5-28 (err) (E[XY])^2", 0.01, lambda: M28[5] ** 2)

# ── D5-29 two linear combinations ───────────────────────────────────────────
# A small discrete pair with these exact moments, built and summed: X and Y
# take mu +- sigma on the four sign pairs, with weights that give the cross term.
mx29, my29, sx29, sy29, cr29 = F(2), F(-1), F(3), F(2), F(-3, 2)
q29 = cr29 / (sx29 * sy29)                               # correlation of the signs
pts29 = {(mx29 + a * sx29, my29 + b * sy29): (1 + a * b * q29) / 4 for a in (1, -1) for b in (1, -1)}
E29 = lambda g: sum(g(a, b) * p for (a, b), p in pts29.items())
chk("D5-29 (a) E[X^2]", 13, lambda: E29(lambda a, b: a * a))
chk("D5-29 (a) E[Y^2]", 5, lambda: E29(lambda a, b: b * b))
chk("D5-29 (a) |E[XY]|", 3.5, lambda: abs(E29(lambda a, b: a * b)))
chk("D5-29 (b) E[W]", 0, lambda: E29(lambda a, b: a + 2 * b))
chk("D5-29 (b) E[V]", 7, lambda: E29(lambda a, b: 3 * a - b))
chk("D5-29 (c) Var[W]", 19, lambda: E29(lambda a, b: (a + 2 * b) ** 2) - E29(lambda a, b: a + 2 * b) ** 2)
chk("D5-29 (c) 4 x 4", 16, lambda: 4 * sy29 ** 2)
chk("D5-29 (d) Var[V]", 94, lambda: E29(lambda a, b: (3 * a - b) ** 2) - E29(lambda a, b: 3 * a - b) ** 2)
chk("D5-29 (d) 9 x 9", 81, lambda: 9 * sx29 ** 2)
chk("D5-29 (check) E[V^2]", 143, lambda: E29(lambda a, b: (3 * a - b) ** 2))
chk("D5-29 (check) 4E[XY]", 14, lambda: abs(4 * E29(lambda a, b: a * b)))
chk("D5-29 (fig) sigma_W", 4.359, lambda: math.sqrt(19))
chk("D5-29 (fig) sigma_V", 9.695, lambda: math.sqrt(94))

# ── D5-30 signal plus noise ─────────────────────────────────────────────────
# X and Z as two-point variables with the stated moments (+-sigma, each 1/2):
# only first and second moments enter, so any such pair gives the same values.
P30 = {(a, b): F(1, 4) for a in (2, -2) for b in (1, -1)}
E30 = lambda g: sum(g(a, b) * p for (a, b), p in P30.items())
cov30 = E30(lambda a, b: a * (a + b))
var30 = E30(lambda a, b: (a + b) ** 2)
chk("D5-30 (a) Cov[X,Y]", 4, lambda: cov30)
chk("D5-30 (a) Var[Y]", 5, lambda: var30)
chk("D5-30 (b) rho", 0.8944, lambda: float(cov30) / math.sqrt(4 * float(var30)))
chk("D5-30 (b) sqrt 20", 20, lambda: 4 * var30)
chk("D5-30 (d) Gamma", 4, lambda: E30(lambda a, b: a * a) / E30(lambda a, b: b * b))
chk("D5-30 (d) rho^2", 0.8, lambda: cov30 ** 2 / (4 * var30))
chk("D5-30 (d) 0.81", 0.81, lambda: F("0.9") ** 2)
chk("D5-30 (d) 0.19", 0.19, lambda: 1 - F("0.9") ** 2)
chk("D5-30 (d) Gamma at 0.9", 4.263, lambda: 0.81 / 0.19)
chk("D5-30 (err) sigma_Y", 2.236, lambda: math.sqrt(var30))

# ── intermediate values found by the reverse sweep ──────────────────────────
for (w, d), t in {(1, 50): 17.5, (1, 200): 30, (2, 50): 15, (2, 200): 60, (4, 50): 20, (4, 200): 80}.items():
    chk(f"D5-24 (d) term w={w} d={d}", t, lambda w=w, d=d: w * d * P24[(w, d)])
for (w, d), t in {(1, 50): 1.4, (1, 200): 1.05, (2, 50): 0.75, (2, 200): 1.65, (4, 50): 0.7, (4, 200): 1.9}.items():
    chk(f"D5-24 (check) cost term w={w} d={d}", t, lambda w=w, d=d: (3 + F(w * d, 50)) * P24[(w, d)])
chk("D5-05 (a) 4/3", F(4, 3), lambda: R(sp.integrate(4 * x - 4 * x**2 + x**3, (x, 0, 2))))
chk("D5-06 (d) 54/63", F(54, 63), lambda: F(6, 7))
chk("D5-06 (d) 56/63", F(56, 63), lambda: R(JJ(x * y * f06, 0, 2, y**2 / 4, 1)))
chk("D5-20 (c) factor 2/9", F(2, 9), lambda: R(c20 / 2))
chk("D5-22 (d) 8/3", F(8, 3), lambda: R(sp.integrate(x**2, (x, 0, 2))))
chk("D5-01 (c) 312/64", F(312, 64), lambda: sum(b * b * p for (a, b), p in T01.items()))
chk("D5-02 (d) 1*2*0.096", 0.192, lambda: 2 * T02[(1, 2)])
for (a, b), t in {(0, 0): 45, (1, 1): 14, (1, 3): 9, (2, 1): 7, (2, 3): 18, (3, 3): 27}.items():
    chk(f"D5-01 (check) term ({a},{b})", t, lambda a=a, b=b: abs((2 * a - 3) * (8 * b - 15) * T01[(a, b)] * 8))
chk("D5-29 (check) 4E[Y^2]", 20, lambda: 4 * E29(lambda a, b: b * b))

# ── values the questions state in words, not as a number ─────────────────────
NOT_PRINTED = {
    "D5-03 (d) sqrt(15)/6 denominator",                  # printed only inside a fraction with a root
    "D5-11 (check) derivative of the CDF",               # a coefficient, printed as (x+y)/8
    "D5-12 (b) G(-1e9, inf)",                            # a limit, stated in words
    "D5-04 (b) e^{-4y} rate",                            # printed only inside an exponent
}
assert NOT_PRINTED <= {c["name"] for c in CHECKS}       # every exemption names a real check
for c in CHECKS:
    if c["name"] in NOT_PRINTED:
        c["text"] = False


# ── signs of the negative results ───────────────────────────────────────────
# The shared runner reads printed numbers without their signs. Each negative
# result is therefore re-derived with its sign and looked for in the solution.
SIGNED = [
    ("D5-05", "8", "75", lambda: R(JJ((x - F(4, 5)) * (y - F(4, 5)) * f05, 0, 2, 0, 2 - y))),
    ("D5-08", "1", "162", lambda: R(JJ((x - F(11, 18)) * (y - F(5, 9)) * f08, 0, 1, 0, 1))),
    ("D5-09", "5", None, lambda: F(e2(1, 1, 1, -1) - (mX + mY) * (mX - mY))),
    ("D5-09", "5", "13", lambda: F(e2(1, 1, 1, -1) - (mX + mY) * (mX - mY), 13)),
    ("D5-18", "3", "4", lambda: M18[0]),
    ("D5-29", "3.5", None, lambda: E29(lambda a, b: a * b)),
]
# the rounded forms of two of them, held to their signs in the same way
SIGNED_DECIMAL = [
    ("D5-08", "0.006173", lambda: R(JJ((x - F(11, 18)) * (y - F(5, 9)) * f08, 0, 1, 0, 1))),
    ("D5-09", "0.3846", lambda: F(e2(1, 1, 1, -1) - (mX + mY) * (mX - mY), 13)),
]


def sign_checks(texts):
    """(passed, failed): the result is printed with a minus and never without it."""
    ok_n = bad_n = 0
    for qid, num, den, derive in SIGNED:
        got = derive()
        want = F(num) / F(den) if den else F(num)
        body = (r"\\+[td]?frac\{?%s\}?\{?%s\}?" % (num, den)) if den else re.escape(num) + r"(?![\d./])"
        lead = r"(?:=|\\+approx)\s*"
        ok = (got == -want and re.search(lead + "-" + body, texts[qid]) is not None
              and re.search(lead + body, texts[qid]) is None)
        print(f"{'PASS' if ok else 'FAIL'}  {qid} sign: prints -{num}{'/' + den if den else ''}, re-derived {float(got):.6g}")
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
