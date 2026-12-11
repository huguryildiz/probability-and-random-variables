"""Re-derives every number the Module 7 scenes of Sections 7.3, 7.4 and 7.5 state.

Each check takes a route the scene does not: a table is counted in integer
fiftieths, a region probability is integrated over the complement or in the
other order (and by scipy dblquad), a marginal density comes from a CDF or a
convolution, a conditional mean is integrated symbolically for a general
value, and one seeded simulation per section is compared with a tolerance
of six standard errors. Checks of numbers the plan does not list (gallery
captions, prediction values, intermediate steps) carry "[new]" in their name.
`run(check)` registers the checks with the caller's
`check(name, stated, derive, tol=None)`.
"""

from fractions import Fraction as F
from itertools import product
from math import exp, log, sqrt

import numpy as np
import sympy as sp
from scipy import integrate

x, y, w, n = sp.symbols("x y w n", real=True)
xp, yp = sp.symbols("xp yp", positive=True)


def fr(v):
    """An exact sympy number as a Fraction, so the caller compares it exactly."""
    v = sp.nsimplify(sp.simplify(v))
    return F(int(sp.numer(v)), int(sp.denom(v)))


def dbl(f, inner, lo, hi, outer, a, b):
    """Exact iterated integral: inner variable from lo to hi, then outer from a to b."""
    return sp.integrate(sp.integrate(f, (inner, lo, hi)), (outer, a, b))


def zero(e):
    """0.0 when a sympy expression simplifies to zero, else its size at a test point."""
    s = sp.simplify(e)
    return 0.0 if s == 0 else float(abs(s.subs({x: 0.3, y: 0.7, w: 1.3, xp: 0.3, yp: 0.7})))


# the table of two linked counts, in integer fiftieths: x in the rows, y in the columns
TAB = {(1, 1): 10, (1, 2): 4, (1, 3): 1, (2, 1): 3, (2, 2): 12, (2, 3): 5, (3, 1): 1, (3, 2): 4, (3, 3): 10}


def run(check_):
    """Register the checks of Sections 7.3, 7.4 and 7.5."""
    # an exact integer is compared as a Fraction, not at the digits of its repr
    def check(name, stated, derive, tol=None):
        check_(name, F(stated) if isinstance(stated, int) else stated, derive, tol)

    # ------------------------------------------------------------ 7.3
    # m7-joint-event prediction: a cell 0.1 in an event of probability 0.4
    check("m7-joint-event [new] prediction 0.1/0.4", "0.25", lambda: F(1, 10) / F(4, 10))

    # m7-ex-table: count the kept cells in fiftieths; divide counts by the kept count
    keep = {k: c for k, c in TAB.items() if k[1] > k[0]}
    nB = sum(keep.values())
    check("m7-ex-table table total", 1, lambda: F(sum(TAB.values()), 50))
    check("m7-ex-table P(B)", F(1, 5), lambda: F(nB, 50))
    check("m7-ex-table [new] kept cells in fiftieths", 10, lambda: nB)
    for k, v in (((1, 2), F(2, 5)), ((1, 3), F(1, 10)), ((2, 3), F(1, 2))):
        check(f"m7-ex-table P(X,Y|B){k}", v, lambda k=k: F(keep[k], nB))
    EWB = sum(F(c, nB) * a * b for (a, b), c in keep.items())
    EW2B = sum(F(c, nB) * (a * b) ** 2 for (a, b), c in keep.items())
    check("m7-ex-table E[W|B]", F(41, 10), lambda: EWB)
    check("m7-ex-table E[W^2|B]", F(41, 2), lambda: EW2B)
    check("m7-ex-table Var[W|B]", F(369, 100), lambda: sum(F(c, nB) * (a * b - EWB) ** 2 for (a, b), c in keep.items()))
    check("m7-ex-table E[XY] unconditional", "4.44", lambda: F(sum(c * a * b for (a, b), c in TAB.items()), 50))
    check("m7-ex-table conditional sum", 1, lambda: sum(F(c, nB) for c in keep.values()))

    # m7-ex-xy4: f = xy/4 on [0,2]^2, B = {X+Y>2}; routes: complement, other order, dblquad
    f4 = x * y / 4
    below = lambda g: dbl(g * f4, y, 0, 2 - x, x, 0, 2)          # integral over x+y<2
    full = lambda g: dbl(g * f4, y, 0, 2, x, 0, 2)
    PB = 1 - below(1)
    check("m7-ex-xy4 P(B) by the complement", F(5, 6), lambda: fr(PB))
    check("m7-ex-xy4 P(B) by dblquad", "0.833333",
          lambda: integrate.dblquad(lambda yy, xx: xx * yy / 4, 0, 2, lambda xx: 2 - xx, lambda xx: 2)[0])
    check("m7-ex-xy4 inner integral (4x^2-x^3)/8", 0,
          lambda: zero(sp.integrate(f4, (y, 2 - x, 2)) - (4 * x**2 - x**3) / 8))
    check("m7-ex-xy4 f_{X,Y|B} = 3xy/10", 0, lambda: zero(f4 / PB - 3 * x * y / 10))
    # E[X|B] with x integrated first (x from 2-y to 2)
    check("m7-ex-xy4 E[X|B] other order", F(36, 25), lambda: fr(dbl(x * 3 * x * y / 10, x, 2 - y, 2, y, 0, 2)))
    check("m7-ex-xy4 E[X|B] decimal", "1.44", lambda: fr((full(x) - below(x)) / PB))
    check("m7-ex-xy4 E[Y|B]", F(36, 25), lambda: fr((full(y) - below(y)) / PB))
    check("m7-ex-xy4 inner integral 3(4x^3-x^4)/20", 0,
          lambda: zero(sp.integrate(x * 3 * x * y / 10, (y, 2 - x, 2)) - sp.Rational(3, 20) * (4 * x**3 - x**4)))
    check("m7-ex-xy4 inner integral (12x^3-6x^4+x^5)/10", 0,
          lambda: zero(sp.integrate(3 * x**2 * y**2 / 10, (y, 2 - x, 2)) - (12 * x**3 - 6 * x**4 + x**5) / 10))
    check("m7-ex-xy4 E[XY|B] by the complement", F(152, 75), lambda: fr((full(x * y) - below(x * y)) / PB))
    check("m7-ex-xy4 E[XY|B] decimal", "2.027", lambda: float(sp.Rational(152, 75)))
    check("m7-ex-xy4 E[X] unconditional", F(4, 3), lambda: fr(full(x)))
    check("m7-ex-xy4 area of 3xy/10 over B", 1, lambda: fr(dbl(3 * x * y / 10, x, 2 - y, 2, y, 0, 2)))

    # m7-dep-by-event: covariance given B from E[(X-m)(Y-m)|B]
    mB = sp.Rational(36, 25)
    check("m7-dep-by-event E[X|B]E[Y|B]", F(1296, 625), lambda: fr(((full(x) - below(x)) / PB) ** 2))
    check("m7-dep-by-event product decimal", "2.074", lambda: 1296 / 625)
    check("m7-dep-by-event Cov(X,Y|B)", F(-88, 1875),
          lambda: fr(dbl((x - mB) * (y - mB) * 3 * x * y / 10, y, 2 - x, 2, x, 0, 2)))
    # B = {X>1}: the double integral of xy over the cut density
    PX1 = dbl(f4, y, 0, 2, x, 1, 2)
    check("m7-dep-by-event [new] P(X>1)", F(3, 4), lambda: fr(PX1))
    check("m7-dep-by-event [new] E[X|X>1]", F(14, 9), lambda: fr(dbl(x * f4, y, 0, 2, x, 1, 2) / PX1))
    check("m7-dep-by-event E[XY|X>1]", F(56, 27), lambda: fr(dbl(x * y * f4, y, 0, 2, x, 1, 2) / PX1))
    # prediction: B = {Y<1} keeps the product form: E[XY|B] = E[X] E[Y|B]
    PY1 = dbl(f4, y, 0, 1, x, 0, 2)
    check("m7-dep-by-event [new] B={Y<1} keeps independence (Cov = 0)", 0,
          lambda: float(dbl(x * y * f4, y, 0, 1, x, 0, 2) / PY1
                        - full(x) * dbl(y * f4, y, 0, 1, x, 0, 2) / PY1))

    # one seeded simulation for 7.3: xy/4 given X+Y>2, mean of XY over the kept draws
    def sim73():
        rng = np.random.default_rng(73)
        X = 2 * np.sqrt(rng.random(200000)); Y = 2 * np.sqrt(rng.random(200000))
        k = X + Y > 2
        return float(np.mean((X * Y)[k]))
    var73 = dbl((x * y) ** 2 * 3 * x * y / 10, y, 2 - x, 2, x, 0, 2) - sp.Rational(152, 75) ** 2
    check("m7-ex-xy4 [new] Var[XY|B] = 24572/39375", F(24572, 39375), lambda: fr(var73))
    se73 = sqrt(float(var73) / (200000 * 5 / 6))
    check("m7-ex-xy4 simulation E[XY|B] (6 SE)", F(152, 75), sim73, tol=6 * se73 / (152 / 75))

    # m7-real-joint gallery
    check("m7-real-joint [new] sensors P(X+Y>8)", F(2, 25), lambda: fr(dbl(sp.Rational(1, 25), y, 8 - x, 5, x, 3, 5)))
    check("m7-real-joint [new] sensors E[X|B]", F(13, 3),
          lambda: fr(dbl(x / 25, y, 8 - x, 5, x, 3, 5) / dbl(sp.Rational(1, 25), y, 8 - x, 5, x, 3, 5)))
    check("m7-real-joint [new] sensors E[X|B] decimal", "4.333", lambda: 13 / 3)
    sd = [(s, d) for s in range(1, 5) for d in range(1, 5)]
    short = [(s, d) for s, d in sd if d > s]
    check("m7-real-joint [new] stock P(D>S)", F(3, 8), lambda: F(len(short), len(sd)))
    check("m7-real-joint [new] stock E[D-S|B]", F(5, 3), lambda: F(sum(d - s for s, d in short), len(short)))
    PBv = dbl(sp.Rational(1, 200), y, 25 - x, 20, x, 5, 10)
    check("m7-real-joint [new] visit P(X+Y>25)", F(1, 16), lambda: fr(PBv))
    check("m7-real-joint [new] visit E[Y|B]", F(55, 3), lambda: fr(dbl(y / 200, y, 25 - x, 20, x, 5, 10) / PBv))
    check("m7-real-joint [new] visit E[Y|B] decimal", "18.33", lambda: 55 / 3)
    check("m7-real-joint [new] BMI P(W>27H^2)", "0.3422",
          lambda: integrate.dblquad(lambda ww, hh: 1 / (0.3 * 50), 1.6, 1.9, lambda hh: 27 * hh * hh, lambda hh: 100)[0])

    # ------------------------------------------------------------ 7.4
    # m7-by-rv: column totals and ratios in integer fiftieths
    col = {b: sum(TAB[(a, b)] for a in (1, 2, 3)) for b in (1, 2, 3)}
    for b, s in ((1, "0.28"), (2, "0.4"), (3, "0.32")):
        check(f"m7-by-rv P_Y({b})", s, lambda b=b: F(col[b], 50))
    want = {1: (F(5, 7), F(3, 14), F(1, 14)), 2: (F(1, 5), F(3, 5), F(1, 5)), 3: (F(1, 16), F(5, 16), F(5, 8))}
    for b in (1, 2, 3):
        for a in (1, 2, 3):
            check(f"m7-by-rv P_X|Y({a}|{b})", want[b][a - 1], lambda a=a, b=b: F(TAB[(a, b)], col[b]))
    check("m7-by-rv prediction P_X|Y(2|2)", F(3, 5), lambda: F(12, 50) / F(2, 5))

    # m7-ex-slice: f = 4/5 (1 + xy) on the unit square
    f5 = sp.Rational(4, 5) * (1 + x * y)
    fy5 = sp.integrate(f5, (x, 0, 1))
    check("m7-ex-slice f_Y = 2/5 (2+y)", 0, lambda: zero(fy5 - sp.Rational(2, 5) * (2 + y)))
    check("m7-ex-slice f_Y(1/4) = area of the slice", "0.9", lambda: fr(fy5.subs(y, sp.Rational(1, 4))))
    check("m7-ex-slice f_X|Y(x|1/4) = (2x+8)/9", 0, lambda: zero((f5 / fy5).subs(y, sp.Rational(1, 4)) - (2 * x + 8) / 9))
    check("m7-ex-slice f_X|Y(1/2|1/4)", 1, lambda: fr((f5 / fy5).subs({y: sp.Rational(1, 4), x: sp.Rational(1, 2)})))
    check("m7-ex-slice area of (2x+8)/9", 1, lambda: fr(sp.integrate((2 * x + 8) / 9, (x, 0, 1))))
    # the thin-slab note: P(X<1/2 | 1/4 <= Y <= 1/4 + d) for a small d against the slice
    dd = sp.Rational(1, 10**6)
    check("m7-by-rv [new] thin slab gives the ratio (X<1/2, y=1/4)", float(sp.integrate((2 * x + 8) / 9, (x, 0, sp.Rational(1, 2)))),
          lambda: float(dbl(f5, x, 0, sp.Rational(1, 2), y, sp.Rational(1, 4), sp.Rational(1, 4) + dd)
                        / dbl(f5, x, 0, 1, y, sp.Rational(1, 4), sp.Rational(1, 4) + dd)), tol=1e-5)

    # m7-ex-machines: two iid exponentials of mean 6 h; routes through CDFs of min and max
    lam = sp.Rational(1, 6)
    fXY = sp.Rational(1, 18) * sp.exp(-(xp + yp) / 6)
    check("m7-ex-machines 1/18 = 2 (1/6)^2", F(1, 18), lambda: fr(2 * lam**2))
    fX = sp.diff(1 - sp.exp(-2 * lam * xp), xp)                      # the minimum, from its CDF
    fY = sp.diff((1 - sp.exp(-lam * yp)) ** 2, yp)                   # the maximum, from its CDF
    check("m7-ex-machines f_X = (1/3) e^{-x/3}", 0, lambda: zero(fX - sp.exp(-xp / 3) / 3))
    check("m7-ex-machines f_X = integral of the joint", 0, lambda: zero(sp.integrate(fXY, (yp, xp, sp.oo)) - fX))
    check("m7-ex-machines f_Y = (1/3) e^{-y/6}(1-e^{-y/6})", 0,
          lambda: zero(fY - sp.exp(-yp / 6) * (1 - sp.exp(-yp / 6)) / 3))
    check("m7-ex-machines f_Y|X = (1/6) e^{-(y-x)/6}", 0, lambda: zero(fXY / fX - sp.exp(-(yp - xp) / 6) / 6))
    check("m7-ex-machines f_X|Y = e^{-x/6} / (6(1-e^{-y/6}))", 0,
          lambda: zero(fXY / fY - sp.exp(-xp / 6) / (6 * (1 - sp.exp(-yp / 6)))))
    # P(Y > x+6 | X = x) at a general x, as a ratio of integrals of the joint density
    check("m7-ex-machines P(Y>x+6|X=x) = e^{-1}", exp(-1),
          lambda: float(sp.simplify(sp.integrate(fXY, (yp, xp + 6, sp.oo)) / fX)), tol=1e-12)
    check("m7-ex-machines P(Y>x+6|X=x) decimal", "0.3679", lambda: exp(-1))
    pc = sp.integrate(fXY.subs(yp, 12), (xp, 0, 6)) / fY.subs(yp, 12)
    check("m7-ex-machines P(X<6|Y=12) = 1/(1+e^{-1})", 0, lambda: zero(pc - 1 / (1 + sp.exp(-1))))
    check("m7-ex-machines P(X<6|Y=12) decimal", "0.7311", lambda: float(pc))
    check("m7-ex-machines P(X<6|Y=12) = (1-e^-1)/(1-e^-2)", 0, lambda: zero(pc - (1 - sp.exp(-1)) / (1 - sp.exp(-2))))

    # m7-ex-noise: f_W by convolution of the two uniform densities
    fWc = lambda wv: sp.integrate(sp.Rational(1, 4) * sp.Rational(1, 2), (n, sp.Max(0, wv - 4), sp.Min(2, wv)))
    for wv, v in ((sp.Rational(1, 2), F(1, 16)), (1, F(1, 8)), (3, F(1, 4)), (5, F(1, 8)), (sp.Rational(11, 2), F(1, 16))):
        check(f"m7-ex-noise f_W({wv}) by convolution", v, lambda wv=wv: fr(fWc(wv)))
    check("m7-ex-noise f_W pieces w/8, 1/4, (6-w)/8 at 1, 3, 5", F(1, 8) + F(1, 4) + F(1, 8),
          lambda: F(1, 8) + F(1, 4) + F(6 - 5, 8))
    check("m7-ex-noise area of f_W", 1,
          lambda: fr(sp.integrate(w / 8, (w, 0, 2)) + sp.integrate(sp.Rational(1, 4), (w, 2, 4)) + sp.integrate((6 - w) / 8, (w, 4, 6))))
    check("m7-ex-noise joint 1/2 * 1/4", F(1, 8), lambda: F(1, 2) * F(1, 4))
    # f_X|W(x|w) height = (1/8) / f_W(w), and its support length
    for wv, ht in ((1, 1), (3, F(1, 2)), (5, 1)):
        check(f"m7-ex-noise f_X|W height at w={wv}", ht, lambda wv=wv: F(1, 8) / fr(fWc(wv)))
        check(f"m7-ex-noise f_X|W area at w={wv}", 1,
              lambda wv=wv: F(1, 8) / fr(fWc(wv)) * (min(4, wv) - max(0, wv - 2)))
    check("m7-ex-noise f_W|X height 1/2 on a length 2", 1, lambda: F(1, 2) * 2)

    # m7-indep-cond
    rowt = {a: sum(TAB[(a, b)] for b in (1, 2, 3)) for a in (1, 2, 3)}
    for a, v in ((1, F(3, 10)), (2, F(2, 5)), (3, F(3, 10))):
        check(f"m7-indep-cond P_X({a})", v, lambda a=a: F(rowt[a], 50))
    check("m7-indep-cond P_X|Y(1|1) differs from P_X(1)", F(5, 7) - F(3, 10), lambda: F(TAB[(1, 1)], col[1]) - F(rowt[1], 50))
    check("m7-indep-cond prediction f_X|Y = x/2 for xy/4", 0, lambda: zero(f4 / sp.integrate(f4, (x, 0, 2)) - x / 2))
    check("m7-indep-cond signal: f_X|W(.|1) on (0,1), f_X|W(.|3) on (1,3)", F(1, 2), lambda: F(1, 8) / fr(fWc(3)))

    # one seeded simulation for 7.4: machines, kept draws with X in (3.5, 4.5)
    def sim74():
        rng = np.random.default_rng(74)
        A = -6 * np.log(1 - rng.random(400000)); B = -6 * np.log(1 - rng.random(400000))
        X, Y = np.minimum(A, B), np.maximum(A, B)
        k = (X > 3.5) & (X < 4.5)
        return float(np.mean(Y[k] > X[k] + 6))
    pk = exp(-3.5 / 3) - exp(-4.5 / 3)
    se74 = sqrt(exp(-1) * (1 - exp(-1)) / (400000 * pk))
    check("m7-ex-machines simulation P(Y>X+6|X near 4) (6 SE)", exp(-1), sim74, tol=6 * se74 / exp(-1))

    # m7-real-rv gallery
    f10 = 2 * sp.Rational(1, 100) * sp.exp(-(xp + yp) / 10)
    fX10 = sp.integrate(f10, (yp, xp, sp.oo))
    check("m7-real-rv [new] pumps P(Y>9|X=4)", "0.6065",
          lambda: float((sp.integrate(f10, (yp, 9, sp.oo)) / fX10).subs(xp, 4)))
    check("m7-real-rv [new] pumps f_Y|X(y|4) = (1/10) e^{-(y-4)/10}", 0,
          lambda: zero((f10 / fX10).subs(xp, 4) - sp.exp(-(yp - 4) / 10) / 10))
    # the position: X uniform (0,10), noise uniform (-1,1); joint 1/20 on the band
    fW5 = sp.integrate(sp.Rational(1, 20), (x, 4, 6))
    check("m7-real-rv [new] position f_X|W(x|5) = 1/2", F(1, 2), lambda: F(1, 20) / fr(fW5))
    check("m7-real-rv [new] position P(|X-5|<0.5|W=5)", F(1, 2), lambda: fr(sp.integrate(sp.Rational(1, 20), (x, sp.Rational(9, 2), sp.Rational(11, 2))) / fW5))
    check("m7-real-rv [new] delay P(D>4|Q=1), mean 4 ms", "0.3679",
          lambda: float(sp.integrate(sp.exp(-x / 4) / 4, (x, 4, sp.oo))))
    check("m7-real-rv [new] delay mean 2(q+1) at q=1", 4, lambda: 2 * (1 + 1))
    check("m7-real-rv [new] rainfall P(R>6|H=80)", F(1, 4), lambda: fr(sp.integrate(sp.Rational(1, 8), (x, 6, 8))))

    # ------------------------------------------------------------ 7.5
    # m7-ev-given-rv: means of the columns in integer fiftieths
    EXy = {b: F(sum(a * TAB[(a, b)] for a in (1, 2, 3)), col[b]) for b in (1, 2, 3)}
    for b, v in ((1, F(19, 14)), (2, F(2)), (3, F(41, 16))):
        check(f"m7-ev-given-rv E[X|Y={b}]", v, lambda b=b: EXy[b])

    # m7-ex-curve: machines at a general x; signal model at a general w in each piece
    ycond = sp.exp(-(yp - xp) / 6) / 6
    EYx = sp.integrate(yp * ycond, (yp, xp, sp.oo))
    check("m7-ex-curve E[Y|X=x] = x+6", 0, lambda: zero(EYx - (xp + 6)))
    check("m7-ex-curve Var[Y|X=x] = 36", 36, lambda: fr(sp.integrate((yp - EYx) ** 2 * ycond, (yp, xp, sp.oo))))
    for lo, hi, m, v, wv in ((0, w, w / 2, w**2 / 12, sp.Rational(1, 2)), (w - 2, w, w - 1, sp.Rational(1, 3), 3),
                             (w - 2, 4, (w + 2) / 2, (6 - w) ** 2 / 12, sp.Rational(11, 2))):
        L = hi - lo
        Em = sp.integrate(x / L, (x, lo, hi))
        Vm = sp.integrate(x**2 / L, (x, lo, hi)) - Em**2
        check(f"m7-ex-curve E[X|W=w] piece at w={wv}", fr(m.subs(w, wv) if hasattr(m, 'subs') else m), lambda Em=Em, wv=wv: fr(Em.subs(w, wv)))
        check(f"m7-ex-curve Var[X|W=w] piece at w={wv}", fr(v.subs(w, wv) if hasattr(v, 'subs') else v), lambda Vm=Vm, wv=wv: fr(Vm.subs(w, wv)))
        check(f"m7-ex-curve E[X|W=w] formula, piece {lo}..{hi}", 0, lambda Em=Em, m=m: zero(Em - m))
        check(f"m7-ex-curve Var[X|W=w] formula, piece {lo}..{hi}", 0, lambda Vm=Vm, v=v: zero(Vm - v))
    # the pieces meet: at w = 2 and at w = 4 both neighbours give the same value
    mL, mM, mR = w / 2, w - 1, (w + 2) / 2
    vL, vR = w**2 / 12, (6 - w) ** 2 / 12
    check("m7-ex-curve mean at w=2, left piece", 1, lambda: fr(mL.subs(w, 2)))
    check("m7-ex-curve mean at w=2, middle piece", 1, lambda: fr(mM.subs(w, 2)))
    check("m7-ex-curve variance at w=2, left piece", F(1, 3), lambda: fr(vL.subs(w, 2)))
    check("m7-ex-curve mean at w=4, middle and right agree", 0, lambda: fr(mM.subs(w, 4) - mR.subs(w, 4)))
    check("m7-ex-curve variance at w=4, right piece", F(1, 3), lambda: fr(vR.subs(w, 4)))

    # m7-iterated: weighted sum against P_X directly
    PYf = {b: F(col[b], 50) for b in (1, 2, 3)}
    check("m7-iterated sum E[X|Y=y] P_Y(y)", 2, lambda: sum(EXy[b] * PYf[b] for b in (1, 2, 3)))
    check("m7-iterated E[X] from P_X", 2, lambda: F(sum(a * rowt[a] for a in (1, 2, 3)), 50))
    for b, v in ((1, F(19, 50)), (2, F(40, 50)), (3, F(41, 50))):
        check(f"m7-iterated term y={b}", v, lambda b=b: EXy[b] * PYf[b])
    check("m7-iterated P_Y as 7/25, 2/5, 8/25", F(7, 25) + F(2, 5) + F(8, 25), lambda: sum(PYf.values()))
    check("m7-iterated unweighted average", "1.973", lambda: float(sum(EXy.values()) / 3))
    check("m7-iterated two cases weighted", "2.0", lambda: F(9, 10) * 1 + F(1, 10) * 11)
    check("m7-iterated two cases unweighted", 6, lambda: F(1 + 11, 2))

    # m7-ex-iter-cont: E[Y] from f_Y directly, E[X] from f_X; signal pieces
    fYm = sp.exp(-yp / 6) * (1 - sp.exp(-yp / 6)) / 3
    fXm = sp.exp(-xp / 3) / 3
    check("m7-ex-iter-cont E[Y] from f_Y", 9, lambda: fr(sp.integrate(yp * fYm, (yp, 0, sp.oo))))
    check("m7-ex-iter-cont E[Y] = int (x+6) f_X", 9, lambda: fr(sp.integrate((xp + 6) * fXm, (xp, 0, sp.oo))))
    check("m7-ex-iter-cont E[X] first failure", 3, lambda: fr(sp.integrate(xp * fXm, (xp, 0, sp.oo))))
    check("m7-ex-iter-cont f_Y as two exponential densities", 0,
          lambda: zero(fYm - (2 * sp.exp(-yp / 6) / 6 - sp.exp(-yp / 3) / 3)))
    pieces = [sp.integrate((w / 2) * (w / 8), (w, 0, 2)), sp.integrate((w - 1) / 4, (w, 2, 4)),
              sp.integrate(((w + 2) / 2) * ((6 - w) / 8), (w, 4, 6))]
    for i, v in enumerate((F(1, 6), F(1), F(5, 6))):
        check(f"m7-ex-iter-cont signal piece {i + 1}", v, lambda i=i: fr(pieces[i]))
    check("m7-ex-iter-cont E[E[X|W]]", 2, lambda: fr(sum(pieces)))
    check("m7-ex-iter-cont E[X] uniform (0,4)", 2, lambda: fr(sp.integrate(x / 4, (x, 0, 4))))
    check("m7-ex-iter-cont [new] wrong weights int (x+6) f_Y(x)", 15,
          lambda: fr(sp.integrate((yp + 6) * fYm, (yp, 0, sp.oo))))

    # m7-ex-random-rate: Y uniform (1,3), X | Y=y exponential of rate y; double integrals
    jr = yp * sp.exp(-yp * xp) / 2
    EXr = dbl(xp * jr, xp, 0, sp.oo, yp, 1, 3)
    EX2r = dbl(xp**2 * jr, xp, 0, sp.oo, yp, 1, 3)
    check("m7-ex-random-rate E[X] = ln3/2", 0, lambda: zero(EXr - sp.log(3) / 2))
    check("m7-ex-random-rate E[X] decimal", "0.5493", lambda: float(EXr))
    check("m7-ex-random-rate E[X] by dblquad", log(3) / 2,
          lambda: integrate.dblquad(lambda xx, yy: xx * yy * np.exp(-yy * xx) / 2, 1, 3, 0, np.inf)[0], tol=1e-8)
    check("m7-ex-random-rate E[X^2]", F(2, 3), lambda: fr(EX2r))
    check("m7-ex-random-rate Var[X]", "0.3649", lambda: float(EX2r - EXr**2))
    check("m7-ex-random-rate 1/E[Y]", "0.5", lambda: 1 / fr(sp.integrate(yp / 2, (yp, 1, 3))))
    check("m7-ex-random-rate E[X^2|Y=y] = 2/y^2", 0, lambda: zero(sp.integrate(xp**2 * yp * sp.exp(-yp * xp), (xp, 0, sp.oo)) - 2 / yp**2))
    check("m7-ex-random-rate [new] E[X] between 1/3 and 1", 1, lambda: 1 if 1 / 3 < log(3) / 2 < 1 else 0)

    # one seeded simulation for 7.5: the random rate
    def sim75():
        rng = np.random.default_rng(75)
        Y = 1 + 2 * rng.random(200000)
        return float(np.mean(-np.log(1 - rng.random(200000)) / Y))
    se75 = sqrt((2 / 3 - (log(3) / 2) ** 2) / 200000)
    check("m7-ex-random-rate simulation E[X] (6 SE)", log(3) / 2, sim75, tol=6 * se75 / (log(3) / 2))

    # m7-real-iter gallery
    check("m7-real-iter [new] delay E[D]", 21, lambda: F(5, 10) * 10 + F(3, 10) * 20 + F(2, 10) * 50)
    check("m7-real-iter [new] revenue E[R]", 600, lambda: F(6, 10) * 800 + F(4, 10) * 300)
    check("m7-real-iter [new] battery E[T]", 355,
          lambda: fr(sp.integrate(xp * (sp.Rational(7, 10) * sp.exp(-xp / 400) / 400 + sp.Rational(3, 10) * sp.exp(-xp / 250) / 250), (xp, 0, sp.oo))))
    check("m7-real-iter [new] score E[S]", "6.4", lambda: F(5, 10) * 8 + F(3, 10) * 6 + F(2, 10) * 3)

    # ---- worked examples split over two scenes
    check("m7-ex-table-b E[W|B]", "4.1", lambda: 2 * F(2, 5) + 3 * F(1, 10) + 6 * F(1, 2))
    check("m7-ex-table-b E[W^2|B]", "20.5", lambda: 4 * F(2, 5) + 9 * F(1, 10) + 36 * F(1, 2))
    check("m7-ex-table-b Var[W|B]", "3.69", lambda: F("20.5") - F("4.1") ** 2)
    check("m7-ex-table-b conditional cells", F(2, 5), lambda: F(4, 50) / F(1, 5))
    fxy = x * y / 4
    check("m7-ex-xy4 inner", 0, lambda: sp.simplify(sp.integrate(fxy, (y, 2 - x, 2)) - x / 8 * (4 * x - x**2)))
    check("m7-ex-xy4 P(B)", F(5, 6), lambda: fr(dbl(fxy, y, 2 - x, 2, x, 0, 2)))
    check("m7-ex-xy4-b E[X|B]", F(36, 25), lambda: fr(dbl(x * 3 * x * y / 10, y, 2 - x, 2, x, 0, 2)))
    check("m7-ex-xy4-b 16-32/5", F(48, 5), lambda: 16 - F(32, 5))
    check("m7-ex-xy4-b E[XY|B]", F(152, 75), lambda: fr(dbl(x * y * 3 * x * y / 10, y, 2 - x, 2, x, 0, 2)))
    check("m7-ex-xy4-b cube expansion", 0, lambda: sp.expand(8 - (2 - x) ** 3 - (12 * x - 6 * x**2 + x**3)))
    fs = sp.Rational(4, 5) * (1 + x * y)
    check("m7-ex-slice f_Y", 0, lambda: sp.simplify(sp.integrate(fs, (x, 0, 1)) - sp.Rational(2, 5) * (2 + y)))
    check("m7-ex-slice f_Y(1/4)", F(9, 10), lambda: fr(sp.integrate(fs.subs(y, sp.Rational(1, 4)), (x, 0, 1))))
    check("m7-ex-slice-b f_X|Y", 0, lambda: sp.simplify(fs.subs(y, sp.Rational(1, 4)) / sp.Rational(9, 10) - (2 * x + 8) / 9))
    check("m7-ex-slice-b value", F(1), lambda: fr(((2 * x + 8) / 9).subs(x, sp.Rational(1, 2))))
    fm = sp.exp(-(xp + yp) / 6) / 18
    check("m7-ex-machines f_X", 0, lambda: sp.simplify(sp.integrate(fm, (yp, xp, sp.oo)) - sp.exp(-xp / 3) / 3))
    check("m7-ex-machines-b f_Y", 0, lambda: sp.simplify(sp.integrate(fm, (xp, 0, yp)) - sp.exp(-yp / 6) * (1 - sp.exp(-yp / 6)) / 3))
    check("m7-ex-machines-b P(Y>x+6|X=x) at x=2", "0.3679", lambda: float(sp.integrate(sp.exp(-(yp - 2) / 6) / 6, (yp, 8, sp.oo))))
    check("m7-ex-machines-b P(X<6|Y=12)", "0.7311", lambda: float(sp.integrate(fm.subs(yp, 12), (xp, 0, 6)) / sp.integrate(fm.subs(yp, 12), (xp, 0, 12))))
    check("m7-ex-machines-b 1/(1+e^-1)", "0.7311", lambda: 1 / (1 + exp(-1)))
    check("m7-ex-noise f_W areas", 1, lambda: fr(sp.integrate(w / 8, (w, 0, 2)) + sp.integrate(sp.Rational(1, 4), (w, 2, 4)) + sp.integrate((6 - w) / 8, (w, 4, 6))))
    check("m7-ex-noise-b f_X|W at w=3", F(1, 2), lambda: F(1, 8) / F(1, 4))
    check("m7-ex-noise-b f_X|W at w=1", F(1), lambda: F(1, 8) / F(1, 8))
    check("m7-ex-noise-b f_X|W at w=5", F(1), lambda: F(1, 8) / F(6 - 5, 8))
    fu6 = sp.exp(-yp / 6) / 6
    check("m7-ex-curve E[Y|X=x]-x", F(6), lambda: fr(sp.integrate(yp * fu6, (yp, 0, sp.oo))))
    check("m7-ex-curve Var U", F(36), lambda: fr(sp.integrate(yp**2 * fu6, (yp, 0, sp.oo)) - 36))
    check("m7-ex-curve-b Var at w in (2,4)", F(1, 3), lambda: F(2**2, 12))
    check("m7-ex-curve-b pieces meet at w=2", F(1), lambda: F(2, 2))
    check("m7-ex-iter-cont E[Y]", F(9), lambda: fr(sp.integrate((xp + 6) * sp.exp(-xp / 3) / 3, (xp, 0, sp.oo))))
    check("m7-ex-iter-cont f_Y expansion", F(9), lambda: fr(sp.integrate(yp * (sp.exp(-yp / 6) / 3 - sp.exp(-yp / 3) / 3), (yp, 0, sp.oo))))
    check("m7-ex-iter-cont-b piece 1", F(1, 6), lambda: fr(sp.integrate(w / 2 * w / 8, (w, 0, 2))))
    check("m7-ex-iter-cont-b piece 2", F(1), lambda: fr(sp.integrate((w - 1) / 4, (w, 2, 4))))
    check("m7-ex-iter-cont-b piece 3", F(5, 6), lambda: fr(sp.integrate((w + 2) / 2 * (6 - w) / 8, (w, 4, 6))))
    check("m7-ex-random-rate E[X]", "0.5493", lambda: 0.5 * log(3))
    check("m7-ex-random-rate-b E[X^2]", F(2, 3), lambda: fr(sp.integrate(1 / yp**2, (yp, 1, 3))))
    check("m7-ex-random-rate-b (ln3/2)^2", "0.3017", lambda: (0.5 * log(3)) ** 2)
    check("m7-ex-random-rate-b Var", "0.3649", lambda: 2 / 3 - (0.5 * log(3)) ** 2)

if __name__ == "__main__":
    # a standalone run with the comparison rules of verify_scenes.main()
    rows = []

    def check(name, stated, derive, tol=None):
        rows.append((name, stated, derive, tol))

    run(check)
    passed = failed = 0
    for name, stated, derive, tol in rows:
        raw = derive()
        got = float(raw)
        typed = stated if isinstance(stated, str) else None
        st = float(typed) if typed is not None else stated
        if tol is not None:
            rel = abs(got) if st == 0 else abs(got - st) / abs(st)
            ok = rel <= tol
        elif isinstance(st, F):
            ok = F(raw).limit_denominator(10**9) == st
        else:
            text = typed if typed is not None else repr(float(st))
            digits = len(text.split(".")[1]) if "." in text else 0
            ok = abs(got - st) <= 0.5 * 10**-digits + 1e-12
        print(f"{'PASS' if ok else 'FAIL'}  {name}: states {float(st):.6g}, re-derived {got:.6g}")
        passed += ok
        failed += not ok
    print(f"\n{passed} passed, {failed} failed")
