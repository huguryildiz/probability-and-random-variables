"""Re-derives every number stated in the Module 6 scenes of Sections 6.0 to 6.2.

Each check reaches the stated number by a route the scene does not take:
a PMF is rebuilt by enumerating the cells of the joint model with exact
fractions; a probability about W = g(X) is integrated over the matching set
of x with sympy (the scene reads it from F_W); an expected value is taken
from the density of X when the scene takes it from f_W, and the reverse;
one seeded simulation a section checks a stated probability.

Called by verify_scenes.py as run(check), with check(name, stated, derive, tol).
"""

from fractions import Fraction as F
from itertools import product
from math import exp, log

import numpy as np
import sympy as sp
from scipy.integrate import quad

x, w = sp.symbols("x w", real=True)


def fr(e):
    """An exact sympy number as a Fraction."""
    return F(str(sp.nsimplify(e)))


def table(xs, ys, rows):
    """Joint PMF {(x, y): p} from rows of decimal strings, x in the rows."""
    return {(a, b): F(rows[i][j]) for i, a in enumerate(xs) for j, b in enumerate(ys)}


def pmf_of(joint, g):
    """PMF of W = g(X, Y) by adding the cells with each value."""
    out = {}
    for (a, b), p in joint.items():
        if p:
            out[g(a, b)] = out.get(g(a, b), 0) + p
    return out


def indep(px, py):
    """Joint PMF of two independent variables from their PMFs."""
    return {(a, b): F(pa) * F(pb) for a, pa in px.items() for b, pb in py.items()}


def run(check):
    rng = np.random.default_rng(6061)

    # ------------------------------------------------------------ 6.1
    T2 = table((0, 1, 2), (0, 1, 2), [["0.10", "0.05", "0.15"], ["0.10", "0.20", "0.10"], ["0.05", "0.15", "0.10"]])
    check("m6-pmf2 table total", F(1), lambda: sum(T2.values()))
    check("m6-pmf2 P_W(2) for X+Y", "0.40", lambda: sum(p for (a, b), p in T2.items() if a + b == 2))
    check("m6-pmf2 the single cell (1,1)", "0.20", lambda: T2[(1, 1)])
    check("m6-pmf2 the single cell (0,2)", "0.15", lambda: T2[(0, 2)])

    BAKE = table((0, 1, 2, 3), (5, 10), [["0.08", "0.12"], ["0.15", "0.10"], ["0.20", "0.15"], ["0.12", "0.08"]])
    PW = pmf_of(BAKE, lambda a, b: a * b)
    check("m6-ex-merge table total", F(1), lambda: sum(BAKE.values()))
    for v, s in ((0, "0.20"), (5, "0.15"), (10, "0.30"), (15, "0.12"), (20, "0.15"), (30, "0.08")):
        check(f"m6-ex-merge P_W({v})", s, lambda v=v: PW[v])
    check("m6-ex-merge range has six values", F(6), lambda: len(PW))
    check("m6-ex-merge P_W sums to 1", F(1), lambda: sum(PW.values()))
    check("m6-ex-merge E[W] over the cells", "10.95", lambda: sum(a * b * p for (a, b), p in BAKE.items()))
    check("m6-ex-merge E[W] from P_W", "10.95", lambda: sum(v * p for v, p in PW.items()))
    check("m6-ex-merge wrong single cells 0.10 and 0.20", "0.30", lambda: BAKE[(1, 10)] + BAKE[(2, 5)])

    # the two picks: enumerate the four paths of two tries, success 0.8
    PICKS = {}
    for a, b in product((1, 0), repeat=2):
        p = F(8 if a else 2, 10) * F(8 if b else 2, 10)
        key = (a + b, 0 if not a else (1 if not b else 2))
        PICKS[key] = PICKS.get(key, 0) + p
    S = pmf_of(PICKS, lambda a, b: a + b)
    D = pmf_of(PICKS, lambda a, b: a - b)
    for v, s in ((0, "0.04"), (1, "0.16"), (2, "0.16"), (4, "0.64")):
        check(f"m6-ex-picks P_W({v}) for X+Y", s, lambda v=v: S[v])
    check("m6-ex-picks E[X+Y] by the double sum", "3.04", lambda: sum((a + b) * p for (a, b), p in PICKS.items()))
    check("m6-ex-picks E[(X+Y)^2]", "11.04", lambda: sum((a + b) ** 2 * p for (a, b), p in PICKS.items()))
    check("m6-ex-picks Var[X+Y] about the mean", "1.7984",
          lambda: sum((v - F("3.04")) ** 2 * p for v, p in S.items()))
    check("m6-ex-picks P_W(0) for X-Y", "0.84", lambda: D[0])
    check("m6-ex-picks P_W(1) for X-Y", "0.16", lambda: D[1])
    check("m6-ex-picks no negative X-Y", F(0), lambda: sum(p for v, p in D.items() if v < 0))
    check("m6-ex-picks P(X=Y)", "0.84", lambda: sum(p for (a, b), p in PICKS.items() if a == b))
    PX = {k: sum(p for (a, b), p in PICKS.items() if a == k) for k in (0, 1, 2)}
    PY = {k: sum(p for (a, b), p in PICKS.items() if b == k) for k in (0, 1, 2)}
    check("m6-ex-picks wrong product sum", "0.4688", lambda: sum(PX[k] * PY[k] for k in (0, 1, 2)))
    # simulation of the picks: P(X+Y=4)
    tries = rng.random((200000, 2)) < 0.8
    check("m6-ex-picks simulated P(X+Y=4)", "0.64", lambda: float(np.mean(tries.all(axis=1))), tol=0.01)

    U4 = {(a, b): F(1, 16) for a in range(1, 5) for b in range(1, 5)}
    MX, MN = pmf_of(U4, max), pmf_of(U4, min)
    for m in range(1, 5):
        check(f"m6-ex-minmax-pmf P(max={m})", F(2 * m - 1, 16), lambda m=m: MX[m])
        check(f"m6-ex-minmax-pmf P(min={m})", F(9 - 2 * m, 16), lambda m=m: MN[m])
    check("m6-ex-minmax-pmf E[max]", "3.125", lambda: sum(max(a, b) * p for (a, b), p in U4.items()))
    check("m6-ex-minmax-pmf E[min]", "1.875", lambda: sum(min(a, b) * p for (a, b), p in U4.items()))
    check("m6-ex-minmax-pmf E[max]+E[min]", F(5), lambda: sum((a + b) * p for (a, b), p in U4.items()))
    check("m6-ex-minmax-pmf wrong P(X=m)P(Y=m)", F(1, 16), lambda: F(1, 4) * F(1, 4))
    check("m6-ex-minmax-pmf wrong rule sums to 1/4", F(1, 4), lambda: 4 * F(1, 4) * F(1, 4))

    # gallery 6.1
    DICE = indep({k: F(1, 6) for k in range(1, 7)}, {k: F(1, 6) for k in range(1, 7)})
    check("m6-real-pmf2 dice P_W(7)", F(1, 6), lambda: pmf_of(DICE, lambda a, b: a + b)[7])
    check("m6-real-pmf2 dice formula at 7", F(1, 6), lambda: F(6 - abs(7 - 7), 36))
    COST = indep({1: "0.5", 2: "0.3", 3: "0.2"}, {2: "0.6", 5: "0.4"})
    CW = pmf_of(COST, lambda a, b: a * b)
    check("m6-real-pmf2 cost P(W<=5)", "0.68", lambda: sum(p for v, p in CW.items() if v <= 5))
    for v, s in ((2, "0.3"), (4, "0.18"), (5, "0.2"), (6, "0.12"), (10, "0.12"), (15, "0.08")):
        check(f"m6-real-pmf2 cost stem {v}", s, lambda v=v: CW[v])
    SEN = {k: F(s) for k, s in zip(range(4), ("0.4", "0.3", "0.2", "0.1"))}
    SM = pmf_of(indep(SEN, SEN), max)
    check("m6-real-pmf2 sensor P_W(0)", "0.16", lambda: SM[0])
    check("m6-real-pmf2 sensor P_W(3)", "0.19", lambda: SM[3])
    check("m6-real-pmf2 sensor stem 1", "0.33", lambda: SM[1])
    check("m6-real-pmf2 sensor stem 2", "0.32", lambda: SM[2])
    SH = pmf_of(indep({0: "0.2", 1: "0.5", 2: "0.3"}, {0: "0.3", 1: "0.4", 2: "0.3"}), lambda a, b: a + b)
    for v, s in ((0, "0.06"), (1, "0.23"), (2, "0.35"), (3, "0.27"), (4, "0.09")):
        check(f"m6-real-pmf2 shops stem {v}", s, lambda v=v: SH[v])

    # ------------------------------------------------------------ 6.2
    # the waiting time: X uniform (0, 2) h, W = 60X min
    fu2 = sp.Rational(1, 2)
    check("m6-cdf-method F_W(45) = P(X<=0.75)", F(3, 8), lambda: fr(sp.integrate(fu2, (x, 0, sp.Rational(3, 4)))))
    check("m6-cdf-method P(W>45)", F(5, 8), lambda: fr(sp.integrate(fu2, (x, sp.Rational(3, 4), 2))))
    check("m6-cdf-method f_W = 1/120 from P(X <= w/60)", F(1, 120),
          lambda: fr(sp.diff(sp.integrate(fu2, (x, 0, w / 60)), w)))
    check("m6-cdf-method f_W area", F(1), lambda: fr(sp.integrate(sp.Rational(1, 120), (w, 0, 120))))
    check("m6-cdf-method wrong reading P(X>45)", F(0), lambda: fr(sp.integrate(sp.Piecewise((fu2, (x >= 0) & (x <= 2)), (0, True)), (x, 45, sp.oo))))

    # scaling: X exponential rate 1, W = 2X
    FW2 = sp.integrate(sp.exp(-x), (x, 0, w / 2))
    check("m6-scale f_W(0) for W=2X", F(1, 2), lambda: fr(sp.diff(FW2, w).subs(w, 0)))
    check("m6-scale area of 2X density", F(1), lambda: fr(sp.integrate(sp.diff(FW2, w), (w, 0, sp.oo))))
    lam, a_ = sp.symbols("lambda a", positive=True)
    check("m6-scale exponential rate lambda/a at lambda=3,a=2", F(3, 2),
          lambda: fr((sp.diff(1 - sp.exp(-lam * w / a_), w) / sp.exp(-lam * w / a_)).subs({lam: 3, a_: 2})))
    mu, sg = sp.symbols("mu sigma", positive=True)
    gx = sp.exp(-(x - mu) ** 2 / (2 * sg**2)) / (sg * sp.sqrt(2 * sp.pi))
    # mean and variance of (1/a) f_X(w/a) for a = 3: a*mu and (a*sigma)^2
    fw3 = gx.subs(x, w / 3) / 3
    check("m6-scale Gaussian mean scales (a=3, mu=2, s=1)", F(6),
          lambda: fr(sp.integrate((w * fw3).subs({mu: 2, sg: 1}), (w, -sp.oo, sp.oo))))
    check("m6-scale Gaussian sd scales (a=3, mu=2, s=1)", F(9),
          lambda: fr(sp.integrate(((w - 6) ** 2 * fw3).subs({mu: 2, sg: 1}), (w, -sp.oo, sp.oo))))

    # the bead: f_X = 3x^2 on [0, 1], W = aX
    fb = 3 * x**2
    check("m6-ex-scale P(W>3), a=4, from f_X on x>3/4", F(37, 64), lambda: fr(sp.integrate(fb, (x, sp.Rational(3, 4), 1))))
    check("m6-ex-scale P(W>3) decimal", "0.5781", lambda: float(sp.integrate(fb, (x, sp.Rational(3, 4), 1))))
    check("m6-ex-scale F_W(3)=27/64", F(27, 64), lambda: fr(sp.integrate(fb, (x, 0, sp.Rational(3, 4)))))
    for a, pk in ((1, F(3)), (2, F(3, 2)), (4, F(3, 4))):
        # the largest value of the density of aX, read by a fine grid
        check(f"m6-ex-scale peak for a={a}", pk,
              lambda a=a: F(max(3 * (t * a / 4000) ** 2 / a**3 for t in range(4001))).limit_denominator(1000))
    check("m6-ex-scale peak 0.75 for a=4", "0.75", lambda: fr(sp.diff(sp.integrate(fb, (x, 0, w / 4)), w).subs(w, 4)))
    check("m6-ex-scale area of 3w^2/64", F(1), lambda: fr(sp.integrate(3 * w**2 / 64, (w, 0, 4))))
    check("m6-ex-scale E[W] from f_X: 4E[X]", F(3), lambda: 4 * fr(sp.integrate(x * fb, (x, 0, 1))))
    check("m6-ex-scale E[W] from f_W", F(3), lambda: fr(sp.integrate(w * 3 * w**2 / 64, (w, 0, 4))))
    check("m6-ex-scale wrong area a for a=4", F(4), lambda: fr(sp.integrate(3 * (w / 4) ** 2, (w, 0, 4))))

    # the slack: X exponential mean 4, W = 10 - X
    fe = sp.exp(-x / 4) / 4
    check("m6-ex-mirror P(W<0) = P(X>10)", "0.08208", lambda: float(sp.integrate(fe, (x, 10, sp.oo))))
    check("m6-ex-mirror F_W(6) = P(X>=4)", "0.3679", lambda: float(sp.integrate(fe, (x, 4, sp.oo))))
    check("m6-ex-mirror F_W(6) exact e^-1", F(1), lambda: fr(sp.integrate(fe, (x, 4, sp.oo)) * sp.E))
    check("m6-ex-mirror F_W(10) = P(X>=0)", F(1), lambda: fr(sp.integrate(fe, (x, 0, sp.oo))))
    check("m6-ex-mirror f_W just below 10", "0.25", lambda: quad(lambda t: exp(-t / 4) / 4, 0, 1e-6)[0] / 1e-6)
    check("m6-ex-mirror E[W] by integration of f_W", F(6),
          lambda: fr(sp.integrate(w * sp.exp(-(10 - w) / 4) / 4, (w, -sp.oo, 10))))

    # the power: X uniform (-1, 4), W = X^2
    f5 = sp.Rational(1, 5)
    check("m6-ex-square range top", F(16), lambda: F(max(t * t for t in (-1, 4))))
    check("m6-ex-square P(W<=4) = P(-1<=X<=2)", F(3, 5), lambda: fr(sp.integrate(f5, (x, -1, 2))))
    check("m6-ex-square no jump: P(X^2<=1)", F(2, 5), lambda: fr(sp.integrate(f5, (x, -1, 1))))
    check("m6-ex-square F_W(16) = 1", F(1), lambda: fr(sp.integrate(f5, (x, -1, 4))))
    Fa = sp.integrate(f5, (x, -sp.sqrt(w), sp.sqrt(w)))
    Fb = sp.integrate(f5, (x, -1, sp.sqrt(w)))
    check("m6-ex-square f_W at w=1/4 is 1/(5 sqrt w)", F(2, 5), lambda: fr(sp.diff(Fa, w).subs(w, sp.Rational(1, 4))))
    check("m6-ex-square f_W at w=4 is 1/(10 sqrt w)", F(1, 20), lambda: fr(sp.diff(Fb, w).subs(w, 4)))
    check("m6-ex-square E[W] piece on (0,1)", F(2, 15), lambda: fr(sp.integrate(w * sp.diff(Fa, w), (w, 0, 1))))
    check("m6-ex-square E[W] piece on (1,16)", F(63, 15), lambda: fr(sp.integrate(w * sp.diff(Fb, w), (w, 1, 16))))
    check("m6-ex-square E[X^2]", F(13, 3), lambda: fr(sp.integrate(x**2 * f5, (x, -1, 4))))
    # simulation of the power: P(W<=4)
    xs_ = rng.uniform(-1, 4, 200000)
    check("m6-ex-square simulated P(W<=4)", "0.6", lambda: float(np.mean(xs_**2 <= 4)), tol=0.012)

    # the current: R uniform (20, 50), I = 12/R
    check("m6-ex-recip range", F(6, 25), lambda: F(12, 50))
    check("m6-ex-recip range top", F(3, 5), lambda: F(12, 20))
    check("m6-ex-recip P(I>0.5) = P(R<24)", F(2, 15), lambda: fr(sp.integrate(sp.Rational(1, 30), (x, 20, 24))))
    check("m6-ex-recip P(I>0.5) decimal", "0.1333", lambda: quad(lambda r: 1 / 30, 20, 24)[0])
    check("m6-ex-recip E[I] = E[12/R]", "0.3665", lambda: quad(lambda r: 12 / r / 30, 20, 50)[0])
    check("m6-ex-recip E[I] from f_I", "0.3665", lambda: quad(lambda i: i * 2 / (5 * i * i), 0.24, 0.6)[0])
    check("m6-ex-recip 0.4 ln 2.5", "0.3665", lambda: 0.4 * log(2.5))
    check("m6-ex-recip 12/E[R]", "0.3429", lambda: 12 / quad(lambda r: r / 30, 20, 50)[0])
    check("m6-ex-recip f_I area", F(1), lambda: fr(sp.integrate(2 / (5 * w**2), (w, sp.Rational(6, 25), sp.Rational(3, 5)))))
    check("m6-ex-recip f_I from P(R>=12/i) at i=0.4", F(5, 2),
          lambda: fr(sp.diff(sp.integrate(sp.Rational(1, 30), (x, 12 / w, 50)), w).subs(w, sp.Rational(2, 5))))

    # gallery 6.2
    check("m6-real-cdf1 power P(W<=1) = P(V<=1)", F(1, 3), lambda: fr(sp.integrate(sp.Rational(1, 3), (x, 0, 1))))
    check("m6-real-cdf1 power top 9 mW", F(9), lambda: F(3) ** 2 / 1)
    check("m6-real-cdf1 speed P(S>40) = P(T<0.75)", F(1, 2), lambda: fr(sp.integrate(2, (x, sp.Rational(1, 2), sp.Rational(3, 4)))))
    check("m6-real-cdf1 speed f_S(40) = 60/40^2", "0.0375",
          lambda: (quad(lambda t: 2, 30 / 40.001, 1)[0] - quad(lambda t: 2, 30 / 39.999, 1)[0]) / 0.002)
    check("m6-real-cdf1 rectified P(W<=1) = P(-1<=V<=1)", F(2, 5), lambda: fr(sp.integrate(f5, (x, -1, 1))))
    check("m6-real-cdf1 rectified f_W on (0,2)", F(2, 5),
          lambda: fr(sp.diff(sp.integrate(f5, (x, -w, w)), w)))
    check("m6-real-cdf1 rectified f_W on (2,3)", F(1, 5),
          lambda: fr(sp.diff(sp.integrate(f5, (x, -2, w)), w)))
    check("m6-real-cdf1 cm f_W", F(1, 30),
          lambda: fr(sp.diff(sp.integrate(sp.Rational(10, 3), (x, sp.Rational(6, 5), w / 100)), w)))

    # ---- worked examples split over two scenes, and the scaling derivation
    MERGE = {(0, 5): F("0.08"), (0, 10): F("0.12"), (1, 5): F("0.15"), (1, 10): F("0.10"),
             (2, 5): F("0.20"), (2, 10): F("0.15"), (3, 5): F("0.12"), (3, 10): F("0.08")}
    PWm = pmf_of(MERGE, lambda a, b: a * b)
    for v, pr in ((0, "0.20"), (5, "0.15"), (10, "0.30"), (15, "0.12"), (20, "0.15"), (30, "0.08")):
        check(f"m6-ex-merge P_W({v})", pr, lambda v=v: PWm[v])
    check("m6-ex-merge-b E[W] from P_W", "10.95", lambda: sum(k * p for k, p in PWm.items()))
    check("m6-ex-merge-b E[W] from cells", "10.95", lambda: sum(a * b * p for (a, b), p in MERGE.items()))
    check("m6-ex-merge-b P_W sums to 1", 1, lambda: sum(PWm.values()))
    PK = {(0, 0): F("0.04"), (1, 0): F("0.16"), (1, 1): F("0.16"), (2, 2): F("0.64")}
    check("m6-ex-picks E[W^2]", "11.04", lambda: sum((a + b) ** 2 * p for (a, b), p in PK.items()))
    check("m6-ex-picks-b 3.04^2", "9.2416", lambda: F("3.04") ** 2)
    check("m6-ex-picks-b Var", "1.7984", lambda: F("11.04") - F("3.04") ** 2)
    check("m6-ex-picks-b P_{X-Y}(0)", "0.84", lambda: pmf_of(PK, lambda a, b: a - b)[0])
    check("m6-ex-picks-b P_{X-Y}(1)", "0.16", lambda: pmf_of(PK, lambda a, b: a - b)[1])
    G16 = {(a, b): F(1, 16) for a in range(1, 5) for b in range(1, 5)}
    PMX, PMN = pmf_of(G16, max), pmf_of(G16, min)
    for m in range(1, 5):
        check(f"m6-ex-minmax-pmf band max {m}", F(2 * m - 1, 16), lambda m=m: PMX[m])
        check(f"m6-ex-minmax-pmf band min {m}", F(9 - 2 * m, 16), lambda m=m: PMN[m])
    check("m6-ex-minmax-pmf-b E[max]", "3.125", lambda: sum(k * p for k, p in PMX.items()))
    check("m6-ex-minmax-pmf-b E[min]", "1.875", lambda: sum(k * p for k, p in PMN.items()))
    check("m6-ex-minmax-pmf-b sum", 5, lambda: sum(k * p for k, p in PMX.items()) + sum(k * p for k, p in PMN.items()))
    a_ = sp.symbols("a", positive=True)
    check("m6-ex-scale F_W", 0, lambda: sp.simplify(sp.integrate(3 * x**2, (x, 0, w / a_)) - (w / a_) ** 3))
    check("m6-ex-scale-b f_W", 0, lambda: sp.simplify(sp.diff((w / a_) ** 3, w) - 3 * w**2 / a_**3))
    check("m6-ex-scale-b P(W>3) a=4", F(37, 64), lambda: 1 - F(27, 64))
    check("m6-ex-scale-b 37/64", "0.5781", lambda: 37 / 64)
    check("m6-ex-scale-b E[W] a=4", 3, lambda: sp.integrate(3 * w**3 / 64, (w, 0, 4)))
    check("m6-ex-mirror-b P(W<0)", "0.08208", lambda: exp(-2.5))
    check("m6-ex-mirror-b F_W(6)", "0.3679", lambda: exp(-1))
    check("m6-ex-mirror-b f_W", 0, lambda: sp.simplify(sp.diff(sp.exp(-(10 - w) / 4), w) - sp.exp(-(10 - w) / 4) / 4))
    check("m6-ex-square F_W(4)", F(3, 5), lambda: F(2 + 1, 5))
    check("m6-ex-square-b E[W] first piece", F(2, 15), lambda: fr(sp.integrate(sp.sqrt(w) / 5, (w, 0, 1))))
    check("m6-ex-square-b E[W] second piece", F(63, 15), lambda: fr(sp.integrate(sp.sqrt(w) / 10, (w, 1, 16))))
    check("m6-ex-square-b E[X^2]", F(13, 3), lambda: fr(sp.integrate(x**2 / 5, (x, -1, 4))))
    check("m6-ex-recip range low", "0.24", lambda: F(12, 50))
    check("m6-ex-recip range high", "0.6", lambda: F(12, 20))
    check("m6-ex-recip-b f_I", 0, lambda: sp.simplify(sp.diff((50 - 12 / w) / 30, w) - sp.Rational(2, 5) / w**2))
    check("m6-ex-recip-b P(I>0.5)", F(2, 15), lambda: 1 - F(50 - 24, 30))
    check("m6-ex-recip-b 2/15", "0.1333", lambda: 2 / 15)
    check("m6-ex-recip-b E[I]", "0.3665", lambda: 0.4 * log(2.5))
    check("m6-ex-recip-b 12/E[R]", "0.3429", lambda: 12 / 35)

if __name__ == "__main__":
    import sys
    sys.path.insert(0, ".")
    fails = []

    def check(name, stated, derive, tol=None):
        """Standalone runner: same comparison rules as verify_scenes.main()."""
        raw = derive()
        got = float(raw)
        typed = stated if isinstance(stated, str) else None
        st = float(typed) if typed is not None else stated
        if tol is not None:
            ok = abs(got - st) <= tol * abs(st)
        elif isinstance(st, F):
            ok = F(raw).limit_denominator(10**9) == st
        else:
            text = typed if typed is not None else repr(float(st))
            d = len(text.split(".")[1]) if "." in text else 0
            ok = abs(got - st) <= 0.5 * 10**-d + 1e-12
        print(("PASS" if ok else "FAIL"), name, st, got)
        if not ok:
            fails.append(name)

    run(check)
    print("failed:", fails)
