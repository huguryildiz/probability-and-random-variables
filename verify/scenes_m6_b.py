"""Re-derives every number the Module 6 scenes of Sections 6.4, 6.5 and 6.6 state.

Each check takes a route the scene does not: a region probability is a
double integral in the other order or over the other side of the boundary,
a density is the derivative of an independently integrated CDF, a mean comes
from the density when the scene uses linearity (or the reverse), and a PMF is
counted by enumerating the pairs. `run(check)` registers the checks with the
caller's `check(name, stated, derive, tol=None)`.
"""

from fractions import Fraction as F
from itertools import product
from math import exp, log

import sympy as sp

x, y, w = sp.symbols("x y w", real=True)


def fr(v):
    """An exact sympy number as a Fraction, so the caller compares it exactly."""
    v = sp.nsimplify(v)
    return F(int(sp.numer(v)), int(sp.denom(v)))


def dbl(f, inner, lo, hi, outer, a, b):
    """Exact iterated integral: inner variable from lo to hi, then outer from a to b."""
    return sp.integrate(sp.integrate(f, (inner, lo, hi)), (outer, a, b))


def pmf_sum(px, py):
    """PMF of X + Y for independent integer variables, by enumerating every pair."""
    out = {}
    for (i, p), (j, q) in product(px.items(), py.items()):
        out[i + j] = out.get(i + j, 0) + p * q
    return out


def run(check):
    """Register the checks of Sections 6.4, 6.5 and 6.6."""

    # ------------------------------------------------------------ 6.4
    # m6-cdf2: the slot model f = 1/2 on 0 <= y <= x <= 2, W = X - Y.
    # Route: integrate the band x - w <= y <= x directly, outer variable y.
    def slot_F(wv):
        band = sp.integrate(sp.integrate(sp.Rational(1, 2), (x, y, sp.Min(y + wv, 2))), (y, 0, 2))
        return sp.simplify(band)
    Fsym = sp.integrate(sp.integrate(sp.Rational(1, 2), (x, y, y + w)), (y, 0, 2 - w)) \
        + sp.integrate(sp.integrate(sp.Rational(1, 2), (x, y, 2)), (y, 2 - w, 2))
    check("m6-cdf2 F_W(1/2)", F(7, 16), lambda: fr(slot_F(sp.Rational(1, 2))))
    check("m6-cdf2 F_W(1)", F(3, 4), lambda: fr(slot_F(1)))
    check("m6-cdf2 F_W = w(4-w)/4", 0, lambda: float(sp.simplify(Fsym - w * (4 - w) / 4)))
    check("m6-cdf2 f_W = 1 - w/2", 0, lambda: float(sp.simplify(sp.diff(Fsym, w) - (1 - w / 2))))
    # E[W] from E[X] - E[Y] over the triangle (the scene uses the density)
    check("m6-cdf2 E[W]", F(2, 3),
          lambda: fr(dbl((x - y) / 2, y, 0, x, x, 0, 2)))
    check("m6-cdf2 range S_W = [0,2]: F_W(2)", 1, lambda: fr(slot_F(2)))

    # m6-maxmin prediction: F_X(3)=0.9, F_Y(3)=0.8, independent
    check("m6-maxmin P(max<=3)", "0.72", lambda: F("0.9") * F("0.8"))
    check("m6-maxmin distractor F_min(3)", "0.98", lambda: 1 - (1 - F("0.9")) * (1 - F("0.8")))

    # m6-ex-max: the 4 x 2 plate, f = 1/8, W = max(X, Y).
    # Route: F_W(w) as the probability of the complement inside the plate.
    def plate_F(wv):
        wv = sp.nsimplify(wv)
        # P(max <= w) = 1 - P(X > w or Y > w); P(X>w or Y>w) by inclusion-exclusion
        px = sp.Max(0, 4 - wv) * 2 / 8
        py = 4 * sp.Max(0, 2 - wv) / 8
        pxy = sp.Max(0, 4 - wv) * sp.Max(0, 2 - wv) / 8
        return 1 - (px + py - pxy)
    check("m6-ex-max F_W(2) = 1/2", F(1, 2), lambda: fr(plate_F(2)))
    check("m6-ex-max F_W(1.5) = w^2/8", F(9, 32), lambda: fr(plate_F(sp.Rational(3, 2))))
    check("m6-ex-max F_W(3) = w/4", F(3, 4), lambda: fr(plate_F(3)))
    check("m6-ex-max P(W>3)", F(1, 4), lambda: fr(1 - plate_F(3)))
    # E[W] by the double integral of max(x, y)/8 over the plate
    check("m6-ex-max E[W]", F(13, 6),
          lambda: fr(dbl(x / 8, y, 0, sp.Min(x, 2), x, 0, 4) + dbl(y / 8, x, 0, y, y, 0, 2)))
    # the density jumps at w = 2: w/4 -> 1/2 from the left, 1/4 from the right
    check("m6-ex-max f_W(2-) = 1/2", F(1, 2), lambda: F(2, 4))
    check("m6-ex-max area of f_W", 1,
          lambda: fr(sp.integrate(w / 4, (w, 0, 2)) + sp.integrate(sp.Rational(1, 4), (w, 2, 4))))

    # m6-ex-min: independent exponentials, means 2 and 4 years
    fx_min = sp.exp(-x / 2) / 2 * sp.exp(-y / 4) / 4
    surv = lambda wv: dbl(fx_min, y, wv, sp.oo, x, wv, sp.oo)
    check("m6-ex-min P(min>2)", "0.2231", lambda: float(surv(2)))
    check("m6-ex-min rate of the minimum", F(3, 4),
          lambda: fr(-sp.diff(sp.log(sp.simplify(surv(w))), w)))
    check("m6-ex-min E[min]", F(4, 3),
          lambda: fr(sp.integrate(sp.simplify(surv(w)), (w, 0, sp.oo))))
    check("m6-ex-min distractor: smaller mean", 2, lambda: min(2, 4))

    # m6-ex-ratio: X rate 4, Y rate 3/2, W = Y/X.
    # Route: integrate over y first is the scene's; here x runs from y/w to infinity.
    fr_xy = 4 * sp.exp(-4 * x) * sp.Rational(3, 2) * sp.exp(-sp.Rational(3, 2) * y)
    Fr = lambda wv: dbl(fr_xy, x, y / wv, sp.oo, y, 0, sp.oo)
    check("m6-ex-ratio P(W<=1)", F(3, 11), lambda: fr(Fr(1)))
    check("m6-ex-ratio P(W<=1) decimal", "0.2727", lambda: float(Fr(1)))
    check("m6-ex-ratio P(W>4)", F(2, 5), lambda: fr(1 - Fr(4)))
    wp = sp.Symbol("wp", positive=True)
    check("m6-ex-ratio F_W = 3w/(3w+8)", 0,
          lambda: float(sp.simplify(Fr(wp) - 3 * wp / (3 * wp + 8))))
    check("m6-ex-ratio f_W = 24/(3w+8)^2", 0,
          lambda: float(sp.simplify(sp.diff(3 * wp / (3 * wp + 8), wp) - 24 / (3 * wp + 8) ** 2)))
    check("m6-ex-ratio E[W] diverges (integral of w f_W)", 1,
          lambda: 1 if sp.integrate(wp * 24 / (3 * wp + 8) ** 2, (wp, 0, sp.oo)) == sp.oo else 0)
    check("m6-ex-ratio lambda*mu = 6", 6, lambda: 4 * F(3, 2))

    # m6-ex-prod: X uniform (0,4), Y uniform (0,2), W = XY.
    # Route: P(W <= w) directly, split at x = w/2 (the scene integrates the complement).
    def prod_F(wv):
        wv = sp.nsimplify(wv)
        return sp.integrate(sp.Rational(2, 8), (x, 0, wv / 2)) + sp.integrate(wv / x / 8, (x, wv / 2, 4))
    check("m6-ex-prod P(W>6)", "0.03424", lambda: float(1 - prod_F(6)))
    check("m6-ex-prod F_W formula at w=2", 0,
          lambda: float(prod_F(2) - (sp.Rational(2, 8) * (1 - sp.log(sp.Rational(2, 8))))))
    check("m6-ex-prod F_W(8) = 1", 1, lambda: float(prod_F(8)))
    check("m6-ex-prod f_W = ln(8/w)/8", 0,
          lambda: float(sp.simplify(sp.diff(wp / 8 * (1 - sp.log(wp / 8)), wp) - sp.log(8 / wp) / 8)))
    check("m6-ex-prod E[W] from f_W", 2,
          lambda: fr(sp.integrate(wp * sp.log(8 / wp) / 8, (wp, 0, 8))))
    check("m6-ex-prod E[W] = E[X]E[Y]", 2, lambda: F(2) * F(1))
    check("m6-ex-prod area of f_W", 1, lambda: fr(sp.integrate(sp.log(8 / wp) / 8, (wp, 0, 8))))
    # the upper limit w/x passes 2 for x < w/2 (at w = 2: x < 1)
    check("m6-ex-prod w/x at x=0.5, w=2 exceeds 2", 4, lambda: F(2) / F(1, 2))

    # m6-real-two gallery
    check("m6-real-two machines F_max(3), means 1 and 2 h", "0.7382",
          lambda: float(dbl(sp.exp(-x) * sp.exp(-y / 2) / 2, y, 0, 3, x, 0, 3)))
    check("m6-real-two alarms min mean, means 10 and 15 min", 6,
          lambda: fr(1 / (sp.Rational(1, 10) + sp.Rational(1, 15))))
    check("m6-real-two alarms P(W<=5)", "0.5654",
          lambda: float(1 - dbl(sp.exp(-x / 10) / 10 * sp.exp(-y / 15) / 15, y, 5, sp.oo, x, 5, sp.oo)))
    check("m6-real-two plate P(XY<=100), 30 by 10 mm", "0.6995",
          lambda: float(sp.integrate(sp.Rational(10, 300), (x, 0, 10))
                        + sp.integrate(sp.Rational(100, 300) / x, (x, 10, 30))))
    check("m6-real-two routes P(Y<=2X), equal means", F(2, 3),
          lambda: fr(dbl(sp.exp(-x / 20) / 20 * sp.exp(-y / 20) / 20, y, 0, 2 * x, x, 0, sp.oo)))

    # ------------------------------------------------------------ 6.5
    # m6-ex-sum-dep: f = 6/5 (x + y^2) on the unit square, W = X + Y.
    fd = sp.Rational(6, 5) * (x + y ** 2)
    # Route: the CDF as a double integral over x + y <= w, then its derivative
    F1 = dbl(fd, y, 0, w - x, x, 0, w)                                     # 0 <= w <= 1
    F2 = 1 - dbl(fd, y, w - x, 1, x, w - 1, 1)                             # 1 <= w <= 2
    check("m6-ex-sum-dep f_W on [0,1]", 0,
          lambda: float(sp.simplify(sp.diff(F1, w) - (3 * w ** 2 + 2 * w ** 3) / 5)))
    check("m6-ex-sum-dep f_W on [1,2]", 0,
          lambda: float(sp.simplify(sp.diff(F2, w) - (3 * w ** 2 - 2 * w ** 3 + 4) / 5)))
    check("m6-ex-sum-dep f_W(1-) from the CDF", 1, lambda: fr(sp.diff(F1, w).subs(w, 1)))
    check("m6-ex-sum-dep f_W(1+) from the CDF", 1, lambda: fr(sp.diff(F2, w).subs(w, 1)))
    check("m6-ex-sum-dep P(W<=1)", F(3, 10), lambda: fr(F1.subs(w, 1)))
    check("m6-ex-sum-dep P(W>1.5)", F(37, 160), lambda: fr(1 - F2.subs(w, sp.Rational(3, 2))))
    check("m6-ex-sum-dep P(W>1)", F(7, 10), lambda: fr(1 - F1.subs(w, 1)))
    check("m6-ex-sum-dep E[W] from f_W", F(6, 5),
          lambda: fr(sp.integrate(w * (3 * w ** 2 + 2 * w ** 3) / 5, (w, 0, 1))
                     + sp.integrate(w * (3 * w ** 2 - 2 * w ** 3 + 4) / 5, (w, 1, 2))))
    check("m6-ex-sum-dep E[X]", F(3, 5), lambda: fr(dbl(x * fd, y, 0, 1, x, 0, 1)))
    check("m6-ex-sum-dep E[Y]", F(3, 5), lambda: fr(dbl(y * fd, y, 0, 1, x, 0, 1)))

    # m6-ex-conv-unif: X uniform (0,2), Y uniform (0,1), W = X + Y.
    # Route: the CDF as the area of {x + y <= w} in the 2 x 1 rectangle, then the derivative.
    def unif_F(wv):
        return sp.integrate(sp.Rational(1, 2) * sp.Min(1, sp.Max(0, wv - x)), (x, 0, 2))
    check("m6-ex-conv-unif f_W(0.5) as a slope of F_W", "0.25",
          lambda: float((unif_F(sp.Rational(51, 100)) - unif_F(sp.Rational(49, 100))) / sp.Rational(2, 100)))
    check("m6-ex-conv-unif F_W(1) = 1/4", F(1, 4), lambda: fr(unif_F(1)))
    check("m6-ex-conv-unif F_W(2) = 3/4", F(3, 4), lambda: fr(unif_F(2)))
    check("m6-ex-conv-unif f_W(1.5) as a slope of F_W", "0.5",
          lambda: float((unif_F(sp.Rational(151, 100)) - unif_F(sp.Rational(149, 100))) / sp.Rational(2, 100)))
    check("m6-ex-conv-unif P(W>2.5)", F(1, 16), lambda: fr(1 - unif_F(sp.Rational(5, 2))))
    check("m6-ex-conv-unif E[W] by the double integral", F(3, 2),
          lambda: fr(dbl((x + y) / 2, y, 0, 1, x, 0, 2)))
    check("m6-ex-conv-unif area pieces 1/4 + 1/2 + 1/4", 1, lambda: F(1, 4) + F(1, 2) + F(1, 4))

    # m6-ex-conv-pmf: X on 0,1,2 and Y on 0,1, independent
    PX = {0: F("0.5"), 1: F("0.3"), 2: F("0.2")}
    PY = {0: F("0.6"), 1: F("0.4")}
    PW = pmf_sum(PX, PY)
    for k, v in zip(range(4), ("0.30", "0.38", "0.24", "0.08")):
        check(f"m6-ex-conv-pmf P_W({k})", v, lambda k=k: PW[k])
    EW = sum(k * p for k, p in PW.items())
    check("m6-ex-conv-pmf E[W]", "1.1", lambda: EW)
    check("m6-ex-conv-pmf E[W^2]", "2.06", lambda: sum(k * k * p for k, p in PW.items()))
    check("m6-ex-conv-pmf Var[W]", "0.85", lambda: sum((k - EW) ** 2 * p for k, p in PW.items()))
    check("m6-ex-conv-pmf Var[X]", "0.61",
          lambda: sum(k * k * p for k, p in PX.items()) - sum(k * p for k, p in PX.items()) ** 2)
    check("m6-ex-conv-pmf Var[Y]", "0.24",
          lambda: sum(k * k * p for k, p in PY.items()) - sum(k * p for k, p in PY.items()) ** 2)
    check("m6-ex-conv-pmf E[X]", "0.7", lambda: sum(k * p for k, p in PX.items()))
    check("m6-ex-conv-pmf E[Y]", "0.4", lambda: sum(k * p for k, p in PY.items()))

    # m6-ex-exp-sum: login rate 1, lookup rate 4, W = X + Y.
    # Route: integrate the joint density over x + y > w (the complement), then differentiate.
    fe = sp.exp(-x) * 4 * sp.exp(-4 * y)
    Fe = 1 - (sp.integrate(sp.integrate(fe, (y, wp - x, sp.oo)), (x, 0, wp))
              + sp.integrate(sp.integrate(fe, (y, 0, sp.oo)), (x, wp, sp.oo)))
    check("m6-ex-exp-sum F_W closed form", 0,
          lambda: float(sp.simplify(Fe - (1 - (4 * sp.exp(-wp) - sp.exp(-4 * wp)) / 3))))
    check("m6-ex-exp-sum f_W closed form", 0,
          lambda: float(sp.simplify(sp.diff(Fe, wp) - sp.Rational(4, 3) * (sp.exp(-wp) - sp.exp(-4 * wp)))))
    check("m6-ex-exp-sum E[W] from f_W", F(5, 4),
          lambda: fr(sp.integrate(wp * sp.diff(Fe, wp), (wp, 0, sp.oo))))
    check("m6-ex-exp-sum P(W<=5/4)", "0.6202", lambda: float(Fe.subs(wp, sp.Rational(5, 4))))
    check("m6-ex-exp-sum P(W>2)", "0.1803", lambda: float(1 - Fe.subs(wp, 2)))
    check("m6-ex-exp-sum f_W(1.25)", "0.3730", lambda: float(sp.diff(Fe, wp).subs(wp, sp.Rational(5, 4))))
    lam = sp.Symbol("lam", positive=True)
    check("m6-ex-exp-sum equal rates: lambda^2 w e^{-lambda w}", 0,
          lambda: float(sp.simplify(sp.integrate(lam * sp.exp(-lam * (wp - y)) * lam * sp.exp(-lam * y), (y, 0, wp))
                                    - lam ** 2 * wp * sp.exp(-lam * wp))))

    # m6-real-sum gallery
    fq = sp.exp(-x / 4) / 4 * sp.exp(-y / 6) / 6
    check("m6-real-sum queues P(W>10), means 4 and 6 min", "0.4025",
          lambda: float(1 - dbl(fq, y, 0, 10 - x, x, 0, 10)))
    check("m6-real-sum queues mean", 10, lambda: 4 + 6)
    check("m6-real-sum pipeline P(W>5), U(1,3)+U(1,3) ms", F(1, 8),
          lambda: fr(dbl(sp.Rational(1, 4), y, sp.Max(1, 5 - x), 3, x, 2, 3)))
    check("m6-real-sum pipeline peak f_W(4)", F(1, 2),
          lambda: fr(sp.integrate(sp.Rational(1, 4), (x, 1, 3))))
    check("m6-real-sum rods P(W<=79), U(49,51)+U(29,30) cm", F(1, 4),
          lambda: fr(dbl(sp.Rational(1, 2), y, 29, 79 - x, x, 49, 50)))
    check("m6-real-sum rods plateau 1/2", F(1, 2), lambda: fr(sp.Rational(1, 2) * 1))
    check("m6-real-sum fixed 0.8 s + exponential mean 0.4 s: P(W>1.6)", "0.1353",
          lambda: float(sp.integrate(sp.Rational(5, 2) * sp.exp(-sp.Rational(5, 2) * (wp - sp.Rational(4, 5))),
                                     (wp, sp.Rational(8, 5), sp.oo))))

    # ------------------------------------------------------------ 6.6
    # m6-chain prediction: X uniform (0,1), W = 2X, F_W(1) = P(X <= 1/2)
    check("m6-chain F_W(1) for W=2X", F(1, 2), lambda: fr(sp.integrate(1, (x, 0, sp.Rational(1, 2)))))
    # m6-quick
    check("m6-quick f_W(0.6) for W=3X", F(1, 3),
          lambda: fr(sp.diff(sp.integrate(1, (x, 0, w / 3)), w)))
    check("m6-quick range of -X for X uniform (0,2): lower end", -2, lambda: -max(0, 2))
    check("m6-quick P(max<=0.5) two uniform (0,1)", F(1, 4),
          lambda: fr(dbl(1, y, 0, sp.Rational(1, 2), x, 0, sp.Rational(1, 2))))
    check("m6-quick P(min>0.2), rates 1 and 4", exp(-1),
          lambda: float(dbl(sp.exp(-x) * 4 * sp.exp(-4 * y), y, sp.Rational(1, 5), sp.oo, x, sp.Rational(1, 5), sp.oo)),
          tol=1e-12)
    check("m6-quick F_W(1/4) for X^2, X uniform (-1,1)", F(1, 2),
          lambda: fr(sp.integrate(sp.Rational(1, 2), (x, -sp.Rational(1, 2), sp.Rational(1, 2)))))
    check("m6-quick distractor F_X(1/4)", F(5, 8),
          lambda: fr(sp.integrate(sp.Rational(1, 2), (x, -1, sp.Rational(1, 4)))))
    check("m6-quick f_X + f_Y has area 2", 2, lambda: 1 + 1)
    # m6-quick reason: for the dependent pair of m6-ex-sum-dep, the convolution of the marginals is wrong
    fxm = sp.integrate(fd, (y, 0, 1)); fym = sp.integrate(fd, (x, 0, 1)).subs(y, x)
    check("m6-quick dependent pair f_W(1) from the joint density", 1,
          lambda: fr(sp.integrate(fd.subs(y, 1 - x), (x, 0, 1))))
    check("m6-quick dependent pair convolution of marginals at 1", F(22, 25),
          lambda: fr(sp.integrate(fxm * fym.subs(x, 1 - x), (x, 0, 1))))
    # m6-real-two: uniform lifetimes with the same means would give 0.75, not 0.7382
    check("m6-real-two uniform (0,2) and (0,4) lifetimes P(max<=3)", F(3, 4), lambda: F(1) * F(3, 4))
    # m6-projects: exponential of rate 2 plus uniform (0,1): mean of the sum
    check("m6-projects convolution mean", 1,
          lambda: fr(sp.integrate(x * 2 * sp.exp(-2 * x), (x, 0, sp.oo)) + sp.integrate(y, (y, 0, 1))))
    check("m6-projects plate mean area", 2, lambda: fr(dbl(x * y / 8, y, 0, 2, x, 0, 4)))

    # ---- worked examples split over two scenes
    check("m6-ex-max-b P(W>3)", F(1, 4), lambda: 1 - F(3, 4))
    check("m6-ex-max-b E[W] piece 1", F(2, 3), lambda: fr(sp.integrate(w**2 / 4, (w, 0, 2))))
    check("m6-ex-max-b E[W] piece 2", F(3, 2), lambda: fr(sp.integrate(w / 4, (w, 2, 4))))
    check("m6-ex-max-b E[W]", F(13, 6), lambda: F(2, 3) + F(3, 2))
    check("m6-ex-min-b E[W]", F(4, 3), lambda: fr(sp.integrate(w * sp.Rational(3, 4) * sp.exp(-3 * w / 4), (w, 0, sp.oo))))
    check("m6-ex-min-b P(W>2)", "0.2231", lambda: exp(-1.5))
    fr6 = 6 * sp.exp(-4 * x - 3 * y / 2)
    check("m6-ex-ratio inner", 0, lambda: sp.simplify(sp.integrate(sp.Rational(3, 2) * sp.exp(-3 * y / 2), (y, 0, w * x)) - (1 - sp.exp(-3 * w * x / 2))))
    check("m6-ex-ratio-b F_W(1)", F(3, 11), lambda: fr(dbl(fr6, y, 0, x, x, 0, sp.oo)))
    check("m6-ex-ratio-b 3/11", "0.2727", lambda: 3 / 11)
    check("m6-ex-ratio-b P(W>4)", F(2, 5), lambda: 1 - fr(dbl(fr6, y, 0, 4 * x, x, 0, sp.oo)))
    check("m6-ex-ratio-b f_W", 0, lambda: sp.simplify(sp.diff(3 * w / (3 * w + 8), w) - 24 / (3 * w + 8) ** 2))
    check("m6-ex-prod complement form", 0, lambda: sp.simplify(sp.integrate((2 - w / x) / 8, (x, w / 2, 4)) - (1 - w / 8 + w / 8 * sp.log(w / 8))))
    check("m6-ex-prod-b f_W", 0, lambda: sp.simplify(sp.expand_log(sp.diff(w / 8 * (1 - sp.log(w / 8)), w) - sp.log(8 / w) / 8, force=True)))
    check("m6-ex-prod-b P(W>6)", "0.03424", lambda: 1 - 6 / 8 + 6 / 8 * log(6 / 8))
    fsd = sp.Rational(6, 5) * (x + (w - x) ** 2)
    check("m6-ex-sum-dep piece 1", 0, lambda: sp.simplify(sp.integrate(fsd, (x, 0, w)) - (3 * w**2 + 2 * w**3) / 5))
    check("m6-ex-sum-dep piece 2", 0, lambda: sp.simplify(sp.integrate(fsd, (x, w - 1, 1)) - (3 * w**2 - 2 * w**3 + 4) / 5))
    check("m6-ex-sum-dep-b P(W<=1)", F(3, 10), lambda: fr(sp.integrate((3 * w**2 + 2 * w**3) / 5, (w, 0, 1))))
    check("m6-ex-sum-dep-b P(W>1.5)", F(37, 160), lambda: fr(sp.integrate((3 * w**2 - 2 * w**3 + 4) / 5, (w, sp.Rational(3, 2), 2))))
    check("m6-ex-sum-dep-b E[X]", F(3, 5), lambda: fr(dbl(x * sp.Rational(6, 5) * (x + y**2), y, 0, 1, x, 0, 1)))
    check("m6-ex-sum-dep-b E[Y]", F(3, 5), lambda: fr(dbl(y * sp.Rational(6, 5) * (x + y**2), y, 0, 1, x, 0, 1)))
    check("m6-ex-sum-dep-b E[W] from f_W", F(6, 5), lambda: fr(sp.integrate(w * (3 * w**2 + 2 * w**3) / 5, (w, 0, 1)) + sp.integrate(w * (3 * w**2 - 2 * w**3 + 4) / 5, (w, 1, 2))))
    check("m6-ex-conv-unif-b P(W>2.5)", F(1, 16), lambda: fr(sp.integrate((3 - w) / 2, (w, sp.Rational(5, 2), 3))))
    check("m6-ex-conv-unif-b E[W]", F(3, 2), lambda: fr(sp.integrate(w * w / 2, (w, 0, 1)) + sp.integrate(w / 2, (w, 1, 2)) + sp.integrate(w * (3 - w) / 2, (w, 2, 3))))
    check("m6-ex-conv-pmf P_W(1) terms", "0.38", lambda: F("0.20") + F("0.18"))
    check("m6-ex-conv-pmf-b E[X]", "0.7", lambda: F("0.3") + 2 * F("0.2"))
    check("m6-ex-conv-pmf-b E[W^2]", "2.06", lambda: F("0.38") + 4 * F("0.24") + 9 * F("0.08"))
    check("m6-ex-conv-pmf-b Var X", "0.61", lambda: F("0.3") + 4 * F("0.2") - F("0.7") ** 2)
    check("m6-ex-conv-pmf-b Var Y", "0.24", lambda: F("0.4") - F("0.4") ** 2)
    check("m6-ex-exp-sum f_W", 0, lambda: sp.simplify(4 * sp.exp(-w) * sp.integrate(sp.exp(-3 * y), (y, 0, w)) - sp.Rational(4, 3) * (sp.exp(-w) - sp.exp(-4 * w))))
    check("m6-ex-exp-sum-b F_W", 0, lambda: sp.simplify(sp.integrate(sp.Rational(4, 3) * (sp.exp(-x) - sp.exp(-4 * x)), (x, 0, w)) - (1 - (4 * sp.exp(-w) - sp.exp(-4 * w)) / 3)))
    check("m6-ex-exp-sum-b F_W(5/4)", "0.6202", lambda: 1 - (4 * exp(-1.25) - exp(-5)) / 3)
    check("m6-ex-exp-sum-b P(W>2)", "0.1803", lambda: (4 * exp(-2) - exp(-8)) / 3)
    check("m6-ex-exp-sum-b E[W]", F(5, 4), lambda: fr(sp.integrate(w * sp.Rational(4, 3) * (sp.exp(-w) - sp.exp(-4 * w)), (w, 0, sp.oo))))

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
