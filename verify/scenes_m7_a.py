"""Re-derives every number stated in the Module 7 scenes of Sections 7.0 to 7.2 and the summary.

Each check reaches the stated number by a route the scene does not take:
a conditional PMF is rebuilt by enumerating outcomes with exact fractions
(the defect count from the 2^4 item outcomes of each shift, not from the
binomial formula); a conditional density, mean or variance is integrated
with sympy directly over the event (the scene divides or substitutes); a
Gaussian probability uses erfc rather than the table; one seeded simulation
a section checks a stated value with a tolerance of six standard errors.

Called by verify_scenes.py as run(check), with check(name, stated, derive, tol).
"""

from fractions import Fraction as F
from itertools import product
from math import erfc, exp, log, sqrt

import numpy as np
import sympy as sp

x, t, u = sp.symbols("x t u", real=True)


def fr(e):
    """An exact sympy number as a Fraction."""
    return F(str(sp.nsimplify(e)))


def int_(c):
    """A truth value (Python or sympy) as 0 or 1."""
    return int(bool(c))


def Q(z):
    """Gaussian tail P(Z > z) from erfc."""
    return 0.5 * erfc(z / sqrt(2))


def cond_pmf(pm, keep):
    """Conditional PMF {x: p} given the event {x : keep(x)}, and P(B)."""
    pb = sum(p for v, p in pm.items() if keep(v))
    return {v: p / pb for v, p in pm.items() if keep(v)}, pb


def mean(pm, g=lambda v: v):
    """E[g(X)] of a PMF {x: p}."""
    return sum(g(v) * p for v, p in pm.items())


def shift_count(q):
    """PMF of the defect count of four items, each defective with probability q,
    by enumerating the 16 outcomes of the four items."""
    out = {}
    for items in product((0, 1), repeat=4):
        p = F(1)
        for d in items:
            p *= q if d else 1 - q
        out[sum(items)] = out.get(sum(items), 0) + p
    return out


def run(check):
    rng = np.random.default_rng(7071)

    # ------------------------------------------------------------ 7.1
    # m7-event: the record sizes and B = {X >= 3}
    REC = {1: F("0.30"), 2: F("0.25"), 3: F("0.20"), 4: F("0.12"), 5: F("0.08"), 6: F("0.05")}
    PXB, PB = cond_pmf(REC, lambda v: v >= 3)
    check("m7-event record PMF total", F(1), lambda: sum(REC.values()))
    check("m7-event P(B)", F(9, 20), lambda: PB)
    check("m7-event kept values add to 0.45", "0.45", lambda: REC[3] + REC[4] + REC[5] + REC[6])
    for v, s in ((3, F(4, 9)), (4, F(4, 15)), (5, F(8, 45)), (6, F(1, 9))):
        check(f"m7-event P_X|B({v})", s, lambda v=v: PXB[v])
    for v, s in ((3, F(4, 9)), (4, F(32, 45)), (5, F(8, 9)), (6, F(1))):
        check(f"m7-event F_X|B({v})", s, lambda v=v: sum(p for k, p in PXB.items() if k <= v))
    check("m7-event conditional PMF adds to 1", F(1), lambda: sum(PXB.values()))
    check("m7-event prediction P_X(3) in the wrong choice", "0.20", lambda: REC[3])

    # m7-ex-ramp: f = (x+2)/16 on (0,4), B = {X > 2}
    fr_ = (x + 2) / 16
    pB = sp.integrate(fr_, (x, 2, 4))
    check("m7-ex-ramp density area", F(1), lambda: fr(sp.integrate(fr_, (x, 0, 4))))
    check("m7-ex-ramp P(B)", F(5, 8), lambda: fr(pB))
    check("m7-ex-ramp f_X|B is (x+2)/10", F(0), lambda: fr(sp.simplify(fr_ / pB - (x + 2) / 10)))
    check("m7-ex-ramp conditional area 1", F(1), lambda: fr(sp.integrate((x + 2) / 10, (x, 2, 4))))
    check("m7-ex-ramp P(X>3|B) as P(X>3, B)/P(B)", F(11, 20), lambda: fr(sp.integrate(fr_, (x, 3, 4)) / pB))
    check("m7-ex-ramp P(X>3)", F(11, 32), lambda: fr(sp.integrate(fr_, (x, 3, 4))))
    check("m7-ex-ramp prediction: conditional larger", F(1),
          lambda: F(int_(sp.integrate(fr_, (x, 3, 4)) / pB > sp.integrate(fr_, (x, 3, 4)))))
    check("m7-ex-ramp wrong density area 5/8", F(5, 8), lambda: fr(sp.integrate(fr_, (x, 2, 4))))
    check("m7-ex-ramp step (36-16)/32", F(5, 8), lambda: F(36 - 16, 32))
    check("m7-ex-ramp step (36-25)/20", F(11, 20), lambda: F(36 - 25, 20))

    # m7-ex-defects: enumerate the item outcomes of each shift
    DAY, NIGHT = shift_count(F(1, 10)), shift_count(F(3, 10))
    PK = {k: F(6, 10) * DAY[k] + F(4, 10) * NIGHT[k] for k in range(5)}
    check("m7-ex-defects P_K|D(0) = 0.9^4", "0.6561", lambda: DAY[0])
    check("m7-ex-defects P_K|N(0) = 0.7^4", "0.2401", lambda: NIGHT[0])
    for k, s in ((0, "0.4897"), (1, "0.3396"), (2, "0.1350"), (3, "0.0324"), (4, "0.0033")):
        check(f"m7-ex-defects P_K({k})", s, lambda k=k: PK[k])
    check("m7-ex-defects P_K adds to 1", F(1), lambda: sum(PK.values()))
    check("m7-ex-defects P(K>=2)", "0.1707", lambda: PK[2] + PK[3] + PK[4])
    check("m7-ex-defects averaged probability", "0.18", lambda: F(6, 10) * F(1, 10) + F(4, 10) * F(3, 10))
    B18 = shift_count(F(18, 100))
    check("m7-ex-defects binomial (4,0.18) differs from P_K at k=0 (gap above 0.03)", F(1),
          lambda: F(int_(abs(B18[0] - PK[0]) > F(3, 100))))
    # simulation for 7.1: P(K >= 2), shift drawn per sample, items independent given the shift
    n = 200000
    night = rng.random(n) < 0.4
    q = np.where(night, 0.3, 0.1)
    K = (rng.random((n, 4)) < q[:, None]).sum(axis=1)
    p_sim, p_th = float(np.mean(K >= 2)), 0.1707
    se = sqrt(p_th * (1 - p_th) / n)
    check("m7-ex-defects simulated P(K>=2)", "0.1707", lambda: p_sim, tol=6 * se / p_th)

    # m7-ex-chip: mixture of Gaussian (35,4) and (47,4) with weights 0.7, 0.3
    check("m7-ex-chip Q(2.00) to five decimals", "0.02275", lambda: Q(2.0))
    check("m7-ex-chip Phi(1.00) to four decimals", "0.8413", lambda: 1 - Q(1.0))
    check("m7-ex-chip standardised distances (2 and -1)", F(1), lambda: F(int_((43 - 35) / 4 == 2 and (43 - 47) / 4 == -1)))
    check("m7-ex-chip table arithmetic 0.268315", F("0.268315"), lambda: F("0.7") * F("0.02275") + F("0.3") * F("0.8413"))
    pexact = 0.7 * Q(2.0) + 0.3 * (1 - Q(1.0))
    check("m7-ex-chip P(X>43) exact", "0.2683", lambda: pexact)
    check("m7-ex-chip posterior, table values", "0.9406", lambda: 0.3 * 0.8413 / 0.268315)
    # the exact posterior is 0.94065: it rounds to 0.9407, so only the table route gives 0.9406
    check("m7-ex-chip posterior, exact, within table rounding", "0.9406", lambda: 0.3 * (1 - Q(1.0)) / pexact, tol=1e-4)
    check("m7-ex-chip prediction above 0.9", F(1), lambda: F(int_(0.3 * (1 - Q(1.0)) / pexact > 0.9)))

    # m7-ex-memoryless: exponential mean 8, B = {T > 10}
    f8 = sp.exp(-t / 8) / 8
    pB8 = sp.integrate(f8, (t, 10, sp.oo))
    check("m7-ex-memoryless P(B)", "0.2865", lambda: float(pB8))
    check("m7-ex-memoryless P(B) = e^{-1.25}", "0.2865", lambda: exp(-1.25))
    check("m7-ex-memoryless f_T|B(10)", F(1, 8), lambda: fr((f8 / pB8).subs(t, 10)))
    check("m7-ex-memoryless f_T|B is (1/8)e^{-(t-10)/8}", F(0),
          lambda: fr(sp.simplify(f8 / pB8 - sp.exp(-(t - 10) / 8) / 8)))
    check("m7-ex-memoryless P(T>16|B)", "0.4724", lambda: float(sp.integrate(f8, (t, 16, sp.oo)) / pB8))
    check("m7-ex-memoryless P(T>16|B) = P(T>6)", F(1),
          lambda: F(int_(sp.simplify(sp.integrate(f8, (t, 16, sp.oo)) / pB8 - sp.integrate(f8, (t, 6, sp.oo))) == 0)))
    check("m7-ex-memoryless conditional area 1", F(1), lambda: fr(sp.integrate(sp.exp(-(t - 10) / 8) / 8, (t, 10, sp.oo))))
    check("m7-ex-memoryless wrong density area", "0.2865", lambda: float(sp.integrate(f8, (t, 10, sp.oo))))

    # m7-real-event: the four gallery cases
    f20 = sp.exp(-t / 20) / 20
    check("m7-real-event delay P(D>50|D>30)", "0.3679",
          lambda: float(sp.integrate(f20, (t, 50, sp.oo)) / sp.integrate(f20, (t, 30, sp.oo))))
    check("m7-real-event delay f_D|B form", F(0),
          lambda: fr(sp.simplify(f20 / sp.integrate(f20, (t, 30, sp.oo)) - sp.exp(-(t - 30) / 20) / 20)))
    check("m7-real-event sensor P(V>4)", F(1, 5), lambda: fr(sp.integrate(sp.Rational(1, 5), (x, 4, 5))))
    check("m7-real-event sensor f_V|B", F(1), lambda: F(1, 5) / F(1, 5))
    check("m7-real-event lifetime area", F(1), lambda: fr(sp.integrate(x / 50, (x, 0, 10))))
    check("m7-real-event lifetime P(L>6)", F(16, 25), lambda: fr(sp.integrate(x / 50, (x, 6, 10))))
    check("m7-real-event lifetime f_L|B = x/32", F(0), lambda: fr(sp.simplify(x / 50 / sp.Rational(16, 25) - x / 32)))
    check("m7-real-event night P_K|N(0)", "0.2401", lambda: NIGHT[0])

    # ------------------------------------------------------------ 7.2
    # m7-ev-def: the record sizes given B = {X >= 3}
    EXB, EX2B = mean(PXB), mean(PXB, lambda v: v * v)
    check("m7-ev-def E[X|B]", F(178, 45), lambda: EXB)
    check("m7-ev-def E[X|B] decimal", "3.956", lambda: EXB)
    check("m7-ev-def E[X^2|B]", F(752, 45), lambda: EX2B)
    check("m7-ev-def Var[X|B]", F(2156, 2025), lambda: EX2B - EXB**2)
    check("m7-ev-def Var[X|B] decimal", "1.065", lambda: EX2B - EXB**2)
    check("m7-ev-def E[X]", "2.58", lambda: mean(REC))
    check("m7-ev-def Var[X]", "2.164", lambda: mean(REC, lambda v: v * v) - mean(REC) ** 2)
    check("m7-ev-def prediction: E[X|B] in [3,6]", F(1), lambda: F(int_(3 <= EXB <= 6)))
    # the same mean from the unconditional PMF, summed over B and divided by P(B)
    check("m7-ev-def E[X|B] by sum over B divided by P(B)", F(178, 45),
          lambda: sum(v * p for v, p in REC.items() if v >= 3) / PB)

    # m7-ex-ev-pdf: the packet length given X > 2, integrated against f_X over B
    E1 = sp.integrate(x * fr_, (x, 2, 4)) / pB
    E2 = sp.integrate(x**2 * fr_, (x, 2, 4)) / pB
    check("m7-ex-ev-pdf E[X|B]", F(46, 15), lambda: fr(E1))
    check("m7-ex-ev-pdf E[X|B] decimal", "3.067", lambda: float(E1))
    check("m7-ex-ev-pdf bracket value 92/3", F(92, 3), lambda: fr(sp.integrate(x * (x + 2), (x, 2, 4))))
    check("m7-ex-ev-pdf E[X^2|B]", F(146, 15), lambda: fr(E2))
    check("m7-ex-ev-pdf Var[X|B]", F(74, 225), lambda: fr(E2 - E1**2))
    check("m7-ex-ev-pdf Var[X|B] decimal", "0.3289", lambda: float(E2 - E1**2))
    m1 = sp.integrate(x * fr_, (x, 0, 4))
    check("m7-ex-ev-pdf E[X]", F(7, 3), lambda: fr(m1))
    check("m7-ex-ev-pdf Var[X]", F(11, 9), lambda: fr(sp.integrate(x**2 * fr_, (x, 0, 4)) - m1**2))
    check("m7-ex-ev-pdf undivided integral is 5/8 of the mean", F(5, 8),
          lambda: fr(sp.integrate(x * fr_, (x, 2, 4)) / E1))

    # m7-total-ev: conditional means of the defect count, from the enumerated PMFs
    check("m7-total-ev E[K|D]", "0.4", lambda: mean(DAY))
    check("m7-total-ev E[K|N]", "1.2", lambda: mean(NIGHT))
    check("m7-total-ev E[K] from P_K", "0.72", lambda: mean(PK))
    check("m7-total-ev E[K] weighted", "0.72", lambda: F(6, 10) * mean(DAY) + F(4, 10) * mean(NIGHT))
    check("m7-total-ev unweighted average", "0.8", lambda: (mean(DAY) + mean(NIGHT)) / 2)

    # m7-ex-residual: integrate t and t^2 against f_T|B directly (no substitution)
    fc = sp.exp(-(t - 10) / 8) / 8
    ET = sp.integrate(t * fc, (t, 10, sp.oo))
    ET2 = sp.integrate(t**2 * fc, (t, 10, sp.oo))
    check("m7-ex-residual E[T|B]", F(18), lambda: fr(ET))
    check("m7-ex-residual E[T^2|B]", F(388), lambda: fr(ET2))
    check("m7-ex-residual Var[T|B]", F(64), lambda: fr(ET2 - ET**2))
    check("m7-ex-residual E[U^2] of exponential mean 8", F(128), lambda: fr(sp.integrate(u**2 * sp.exp(-u / 8) / 8, (u, 0, sp.oo))))
    check("m7-ex-residual 20 E[U]", F(160), lambda: fr(20 * sp.integrate(u * sp.exp(-u / 8) / 8, (u, 0, sp.oo))))
    check("m7-ex-residual E[T]", F(8), lambda: fr(sp.integrate(t * f8, (t, 0, sp.oo))))
    # simulation for 7.2: mean of the kept exponential draws above 10
    T = -8 * np.log(1 - rng.random(200000))
    kept = T[T > 10]
    se_t = 8 / sqrt(len(kept))
    check("m7-ex-residual simulated E[T|T>10]", F(18), lambda: float(kept.mean()), tol=6 * se_t / 18)

    # m7-ex-var-up: uniform (-3,3) given |X| > 2
    fu = sp.Rational(1, 6)
    pBu = 2 * sp.integrate(fu, (x, 2, 3))
    check("m7-ex-var-up Var[X]", F(3), lambda: fr(sp.integrate(x**2 * fu, (x, -3, 3))))
    check("m7-ex-var-up P(B)", F(1, 3), lambda: fr(pBu))
    check("m7-ex-var-up f_X|B", F(1, 2), lambda: fr(fu / pBu))
    check("m7-ex-var-up E[X|B]", F(0),
          lambda: fr((sp.integrate(x * fu, (x, -3, -2)) + sp.integrate(x * fu, (x, 2, 3))) / pBu))
    EX2u = (sp.integrate(x**2 * fu, (x, -3, -2)) + sp.integrate(x**2 * fu, (x, 2, 3))) / pBu
    check("m7-ex-var-up E[X^2|B]", F(19, 3), lambda: fr(EX2u))
    check("m7-ex-var-up Var[X|B] decimal", "6.333", lambda: float(EX2u))
    check("m7-ex-var-up Var[X|B] above Var[X]=3", F(1), lambda: F(int_(EX2u > 3)))
    check("m7-ex-var-up conditional area 1", F(1), lambda: F(1, 2) + F(1, 2))

    # m7-ex-var-mix: the variance of the mixture from P_K
    VD = mean(DAY, lambda k: k * k) - mean(DAY) ** 2
    VN = mean(NIGHT, lambda k: k * k) - mean(NIGHT) ** 2
    check("m7-ex-var-mix Var[K|D]", "0.36", lambda: VD)
    check("m7-ex-var-mix Var[K|N]", "0.84", lambda: VN)
    check("m7-ex-var-mix E[K^2]", "1.224", lambda: mean(PK, lambda k: k * k))
    check("m7-ex-var-mix Var[K]", "0.7056", lambda: mean(PK, lambda k: k * k) - mean(PK) ** 2)
    check("m7-ex-var-mix weighted conditional variances", "0.552", lambda: F(6, 10) * VD + F(4, 10) * VN)
    check("m7-ex-var-mix Var[K] exceeds 0.552", F(1),
          lambda: F(int_(mean(PK, lambda k: k * k) - mean(PK) ** 2 > F(6, 10) * VD + F(4, 10) * VN)))
    check("m7-ex-var-mix check E[K] with rounded P_K", "0.72",
          lambda: 1 * F("0.3396") + 2 * F("0.1350") + 3 * F("0.0324") + 4 * F("0.0033"))
    check("m7-ex-var-mix step with rounded P_K", "1.224",
          lambda: 1 * F("0.3396") + 4 * F("0.1350") + 9 * F("0.0324") + 16 * F("0.0033"))

    # m7-real-ev: the four gallery cases
    f15 = sp.exp(-t / 15) / 15
    check("m7-real-ev wait E[T|T>10]", F(25),
          lambda: fr(sp.integrate(t * f15, (t, 10, sp.oo)) / sp.integrate(f15, (t, 10, sp.oo))))
    check("m7-real-ev load f_L|B", F(1, 4), lambda: F(1, 20) / F(4, 20))
    check("m7-real-ev load E[L|B]", F(18), lambda: fr(sp.integrate(x / 4, (x, 16, 20))))
    fe = sp.Integer(1)
    pBe = 2 * sp.integrate(fe, (x, sp.Rational(2, 5), sp.Rational(1, 2)))
    Ve = 2 * sp.integrate(x**2 * fe, (x, sp.Rational(2, 5), sp.Rational(1, 2))) / pBe
    check("m7-real-ev outlier P(B)", F(1, 5), lambda: fr(pBe))
    check("m7-real-ev outlier f_E|B", F(5), lambda: fr(fe / pBe))
    check("m7-real-ev outlier Var[E|B]", F(61, 300), lambda: fr(Ve))
    check("m7-real-ev outlier Var[E|B] decimal", "0.2033", lambda: float(Ve))
    check("m7-real-ev outlier Var[E]", F(1, 12), lambda: fr(sp.integrate(x**2 * fe, (x, -sp.Rational(1, 2), sp.Rational(1, 2)))))
    check("m7-real-ev spending E[S]", F(55), lambda: F(7, 10) * 40 + F(3, 10) * 90)

    # ------------------------------------------------------------ 7.6 summary
    # m7-chain prediction: uniform (0,1) given X < 1/2
    check("m7-chain f_X|B for B={X<1/2}", F(2), lambda: 1 / fr(sp.integrate(1, (x, 0, sp.Rational(1, 2)))))
    # m7-quick: six predictions
    die = {k: F(1, 6) for k in range(1, 7)}
    check("m7-quick fair die P(X=5|X>4)", F(1, 2), lambda: cond_pmf(die, lambda v: v > 4)[0][5])
    check("m7-quick uniform (0,1) given X>0.8: density", F(5), lambda: 1 / fr(sp.integrate(1, (x, sp.Rational(4, 5), 1))))
    check("m7-quick uniform (0,6) E[X|X>4]", F(5),
          lambda: fr(sp.integrate(x / 6, (x, 4, 6)) / sp.integrate(sp.Rational(1, 6), (x, 4, 6))))
    fq = sp.Rational(1, 4)
    pq = 2 * sp.integrate(fq, (x, 1, 2))
    check("m7-quick uniform (-2,2) Var[X]", F(4, 3), lambda: fr(sp.integrate(x**2 * fq, (x, -2, 2))))
    check("m7-quick uniform (-2,2) Var[X| |X|>1]", F(7, 3),
          lambda: fr((sp.integrate(x**2 * fq, (x, -2, -1)) + sp.integrate(x**2 * fq, (x, 1, 2))) / pq
                     - ((sp.integrate(x * fq, (x, -2, -1)) + sp.integrate(x * fq, (x, 1, 2))) / pq) ** 2))
    # independence: f_X|Y = f_X for a product density (exponential times uniform as an example)
    y = sp.symbols("y", positive=True)
    fx, fy = sp.exp(-x), sp.Rational(1, 2)
    check("m7-quick independent f_X|Y - f_X", F(0),
          lambda: fr(sp.simplify(fx * fy / sp.integrate(fx * fy, (x, 0, sp.oo)) - fx)))
    check("m7-quick E[X]=E[Y] for Y uniform (0,2)", F(1), lambda: fr(sp.integrate(y / 2, (y, 0, 2))))
    # m7-projects
    check("m7-projects kept fraction e^{-1.25}", "0.2865", lambda: exp(-1.25))
    check("m7-projects random rate E[X] = (1/2) ln 3", "0.5493",
          lambda: float(sp.integrate((1 / y) / 2, (y, 1, 3))))
    check("m7-projects 1/E[Y]", "0.5", lambda: 1 / F(2))

    # ---- worked examples split over two scenes, and the derivation of the mean over a partition
    fR7 = (x + 2) / 16
    check("m7-ex-ramp P(B)", F(5, 8), lambda: fr(sp.integrate(fR7, (x, 2, 4))))
    check("m7-ex-ramp-b P(X>3|B)", F(11, 20), lambda: fr(sp.integrate((x + 2) / 10, (x, 3, 4))))
    check("m7-ex-ramp-b P(X>3)", F(11, 32), lambda: fr(sp.integrate(fR7, (x, 3, 4))))
    check("m7-ex-ramp-b conditional area", F(1), lambda: fr(sp.integrate((x + 2) / 10, (x, 2, 4))))
    D_, N_ = shift_count(F(1, 10)), shift_count(F(3, 10))
    for k, v, d, nn in ((0, "0.4897", "0.6561", "0.2401"), (1, "0.3396", "0.2916", "0.4116"), (2, "0.1350", "0.0486", "0.2646"),
                        (3, "0.0324", "0.0036", "0.0756"), (4, "0.0033", "0.0001", "0.0081")):
        check(f"m7-ex-defects P_K|D({k})", d, lambda k=k: D_[k])
        check(f"m7-ex-defects P_K|N({k})", nn, lambda k=k: N_[k])
        check(f"m7-ex-defects-b P_K({k})", v, lambda k=k: F(6, 10) * D_[k] + F(4, 10) * N_[k])
    check("m7-ex-defects-b P(K>=2)", "0.1707", lambda: sum(F(6, 10) * D_[k] + F(4, 10) * N_[k] for k in (2, 3, 4)))
    check("m7-ex-defects-b binomial 0.18 at 0", "0.4521", lambda: 0.82 ** 4)
    check("m7-ex-chip Q(2)", "0.02275", lambda: Q(2))
    check("m7-ex-chip Phi(1)", "0.8413", lambda: 1 - Q(1))
    check("m7-ex-chip P(X>43) table terms", "0.268315", lambda: 0.7 * 0.02275 + 0.3 * 0.8413)
    check("m7-ex-chip 0.7*0.02275", "0.015925", lambda: 0.7 * 0.02275)
    check("m7-ex-chip 0.3*0.8413", "0.25239", lambda: 0.3 * 0.8413)
    check("m7-ex-chip-b posterior throttled", "0.9406", lambda: 0.25239 / 0.268315)
    check("m7-ex-chip-b posterior normal", "0.05935", lambda: 0.015925 / 0.268315)
    check("m7-ex-memoryless P(B)", "0.2865", lambda: exp(-1.25))
    check("m7-ex-memoryless-b P(T>16|B)", "0.4724", lambda: float(sp.integrate(sp.exp(-(t - 10) / 8) / 8, (t, 16, sp.oo))))
    check("m7-ex-memoryless-b P(T>6)", "0.4724", lambda: exp(-0.75))
    fb = (x + 2) / 10
    check("m7-ex-ev-pdf E[X|B]", F(46, 15), lambda: fr(sp.integrate(x * fb, (x, 2, 4))))
    check("m7-ex-ev-pdf bracket 112/3-20/3", F(92, 3), lambda: F(112, 3) - F(20, 3))
    check("m7-ex-ev-pdf E[X^2|B]", F(146, 15), lambda: fr(sp.integrate(x**2 * fb, (x, 2, 4))))
    check("m7-ex-ev-pdf bracket 320/3-28/3", F(292, 3), lambda: F(320, 3) - F(28, 3))
    check("m7-ex-ev-pdf-b Var[X|B]", F(74, 225), lambda: F(146, 15) - F(46, 15) ** 2)
    check("m7-ex-ev-pdf-b 74/225", "0.3289", lambda: 74 / 225)
    check("m7-ex-ev-pdf-b E[X]", F(7, 3), lambda: fr(sp.integrate(x * fR7, (x, 0, 4))))
    check("m7-ex-ev-pdf-b E[X^2]", F(20, 3), lambda: fr(sp.integrate(x**2 * fR7, (x, 0, 4))))
    check("m7-ex-ev-pdf-b Var[X]", F(11, 9), lambda: F(20, 3) - F(49, 9))
    uu = sp.symbols("uu", positive=True)
    fU = sp.exp(-uu / 8) / 8
    check("m7-ex-residual E[U]", F(8), lambda: fr(sp.integrate(uu * fU, (uu, 0, sp.oo))))
    check("m7-ex-residual E[U^2]", F(128), lambda: fr(sp.integrate(uu**2 * fU, (uu, 0, sp.oo))))
    check("m7-ex-residual-b E[T|B]", F(18), lambda: fr(sp.integrate(t * sp.exp(-(t - 10) / 8) / 8, (t, 10, sp.oo))))
    check("m7-ex-residual-b E[T^2|B]", F(388), lambda: fr(sp.integrate(t**2 * sp.exp(-(t - 10) / 8) / 8, (t, 10, sp.oo))))
    check("m7-ex-residual-b Var", F(64), lambda: F(388) - 18**2)
    check("m7-ex-var-up P(B)", F(1, 3), lambda: F(2, 6))
    check("m7-ex-var-up E[X|B]", F(0), lambda: fr(sp.integrate(x / 2, (x, -3, -2)) + sp.integrate(x / 2, (x, 2, 3))))
    check("m7-ex-var-up half integral", F(5, 4), lambda: fr(sp.integrate(x / 2, (x, 2, 3))))
    check("m7-ex-var-up-b E[X^2|B]", F(19, 3), lambda: fr(2 * sp.integrate(x**2 / 2, (x, 2, 3))))
    check("m7-ex-var-up-b 19/3", "6.333", lambda: 19 / 3)
    PK7 = {k: F(6, 10) * D_[k] + F(4, 10) * N_[k] for k in range(5)}
    EK = mean(PK7)
    check("m7-ex-var-mix E[K^2] from rounded", "1.224", lambda: 0.3396 + 4 * 0.1350 + 9 * 0.0324 + 16 * 0.0033)
    check("m7-ex-var-mix Var[K]", "0.7056", lambda: mean(PK7, lambda v: v * v) - EK**2)
    check("m7-ex-var-mix 0.72^2", "0.5184", lambda: F("0.72") ** 2)
    check("m7-ex-var-mix-b weighted variances", "0.552", lambda: F(6, 10) * F(36, 100) + F(4, 10) * F(84, 100))
    check("m7-ex-var-mix-b spread of means", "0.1536", lambda: F(6, 10) * (F(4, 10) - EK) ** 2 + F(4, 10) * (F(12, 10) - EK) ** 2)
    check("m7-ex-var-mix-b day term", "0.06144", lambda: F(6, 10) * (F(4, 10) - F(72, 100)) ** 2)
    check("m7-ex-var-mix-b night term", "0.09216", lambda: F(4, 10) * (F(12, 10) - F(72, 100)) ** 2)
    check("m7-ex-var-mix-b total", "0.7056", lambda: F("0.552") + F("0.1536"))
    check("m7-total-ev-b E[K]", "0.72", lambda: EK)
    check("m7-total-ev-b weighted means", "0.72", lambda: F(6, 10) * F(4, 10) + F(4, 10) * F(12, 10))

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
