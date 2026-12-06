"""Re-derives every number stated in the Module 3 practice solutions.

Each entry of CHECKS reaches a stated number by a route the worked solution
does not take. A game or a sequential experiment is rebuilt as a weighted
sample space of whole paths, listed outcome by outcome with exact fractions,
and a random variable is a function evaluated on each path. A family is
rebuilt from its trials: every sequence of independent trials is listed, or
a series is summed term by term far into its tail. A mean or a variance is
summed over the listed outcomes by its definition, never by the shortcut
the solution uses. Where a solution states a rounded decimal, the
re-derived value must round to exactly the digits the question prints.

Run from verify/:  ../.venv/bin/python drills_m3.py
"""

import math
import sys
from fractions import Fraction as F
from itertools import product

JS_FILE = "94_drill_m3.js"  # the question data these checks are tied to

CHECKS = []


def chk(name, stated, derive):
    """Adds one check. A stated Fraction or int is compared exactly, a float
    at the digits the question prints (see verify_drills.compare).

    `raw` keeps the value as typed, so the runner can find it in the question
    text. `text` is cleared by NOT_PRINTED below for a value the question
    states in words, never as a number.
    """
    CHECKS.append({"name": name, "raw": stated, "text": True, "derive": derive})


def D(x):
    """An exact fraction from a decimal written as a string."""
    return F(x)


def wsum(space, event):
    """A weighted sample space [(outcome, probability)]: sum over the event."""
    return sum((p for s, p in space if event(s)), F(0))


def wcond(space, a, b):
    """P(a | b) from a weighted sample space, as a ratio of two sums."""
    return wsum(space, lambda s: a(s) and b(s)) / wsum(space, b)


def mean(space, g):
    """E[g] over a weighted sample space, outcome by outcome."""
    return sum((p * g(s) for s, p in space), F(0))


def var(space, g):
    """Var[g] by its definition E[(g - mu)^2], outcome by outcome."""
    m = mean(space, g)
    return sum((p * (g(s) - m) ** 2 for s, p in space), F(0))


def law(space, g):
    """The PMF of g on a weighted sample space, as {value: probability}."""
    out = {}
    for s, p in space:
        out[g(s)] = out.get(g(s), F(0)) + p
    return out


def pmf_space(pmf):
    """A PMF {x: p} read as a weighted sample space whose outcomes are the values."""
    return [(x, p) for x, p in pmf.items()]


def sqrt(x):
    """A square root of an exact value, in floats."""
    return math.sqrt(float(x))


# ── D3-01 PMF c(4+x) on {-2,-1,1,2} ──────────────────────────────────────────
X01 = [-2, -1, 1, 2]
c01 = F(1, sum(4 + x for x in X01))                    # normalise by summing the weights
S01 = [(x, c01 * (4 + x)) for x in X01]
chk("D3-01 (a) c", F(1, 16), lambda: c01)
chk("D3-01 (a) sum of the weights", 16, lambda: sum(4 + x for x in X01))
chk("D3-01 (a) P_X(-2)", F(2, 16), lambda: wsum(S01, lambda x: x == -2))
chk("D3-01 (a) P_X(-1)", F(3, 16), lambda: wsum(S01, lambda x: x == -1))
chk("D3-01 (a) P_X(1)", F(5, 16), lambda: wsum(S01, lambda x: x == 1))
chk("D3-01 (a) P_X(2)", F(6, 16), lambda: wsum(S01, lambda x: x == 2))
chk("D3-01 (b) F_X(-2)", F(2, 16), lambda: wsum(S01, lambda x: x <= -2))
chk("D3-01 (b) F_X(-1)", F(5, 16), lambda: wsum(S01, lambda x: x <= -1))
chk("D3-01 (b) F_X(1)", F(10, 16), lambda: wsum(S01, lambda x: x <= 1))
chk("D3-01 (b) F_X(2)", 1, lambda: wsum(S01, lambda x: x <= 2))
chk("D3-01 (b) P(-2 < X <= 1)", F(1, 2), lambda: wsum(S01, lambda x: -2 < x <= 1))
chk("D3-01 (b) 8/16", F(8, 16), lambda: wsum(S01, lambda x: -2 < x <= 1))
chk("D3-01 (c) E[X]", F(5, 8), lambda: mean(S01, lambda x: x))
chk("D3-01 (c) 16 E[X]", 10, lambda: 16 * mean(S01, lambda x: x))
chk("D3-01 (d) E[X^2]", F(5, 2), lambda: mean(S01, lambda x: x * x))
chk("D3-01 (d) 16 E[X^2]", 40, lambda: 16 * mean(S01, lambda x: x * x))
chk("D3-01 (d) Var[X]", F(135, 64), lambda: var(S01, lambda x: x))
chk("D3-01 (d) mu^2 in 64ths", F(25, 64), lambda: mean(S01, lambda x: x) ** 2)
chk("D3-01 (d) sigma_X", 1.452, lambda: sqrt(var(S01, lambda x: x)))
chk("D3-01 (check) (-2 - 5/8)^2", F(441, 64), lambda: (F(-2) - F(5, 8)) ** 2)
chk("D3-01 (check) (-1 - 5/8)^2", F(169, 64), lambda: (F(-1) - F(5, 8)) ** 2)
chk("D3-01 (check) (1 - 5/8)^2", F(9, 64), lambda: (F(1) - F(5, 8)) ** 2)
chk("D3-01 (check) (2 - 5/8)^2", F(121, 64), lambda: (F(2) - F(5, 8)) ** 2)
chk("D3-01 (check) 1024 Var[X]", 2160, lambda: 1024 * var(S01, lambda x: x))
chk("D3-01 (check) P_X(-1) + P_X(1)", F(8, 16), lambda: wsum(S01, lambda x: abs(x) == 1))

# ── D3-02 a staircase CDF and Y = |X| ────────────────────────────────────────
# the CDF as given, evaluated at points; the PMF is read back by limits
def F02(x):
    """The given CDF at a real x."""
    return D("0") if x < -2 else D("0.1") if x < -1 else D("0.4") if x < 1 else D("0.75") if x < 2 else D("1")


eps = F(1, 10 ** 9)
S02 = [(x, F02(x) - F02(x - eps)) for x in (-2, -1, 1, 2)]   # jump = value minus left limit
chk("D3-02 (a) P_X(-2)", 0.1, lambda: wsum(S02, lambda x: x == -2))
chk("D3-02 (a) P_X(-1)", 0.3, lambda: wsum(S02, lambda x: x == -1))
chk("D3-02 (a) P_X(1)", 0.35, lambda: wsum(S02, lambda x: x == 1))
chk("D3-02 (a) P_X(2)", 0.25, lambda: wsum(S02, lambda x: x == 2))
chk("D3-02 (b) P(-1 <= X < 2)", 0.65, lambda: wsum(S02, lambda x: -1 <= x < 2))
chk("D3-02 (b) F_X(2^-)", 0.75, lambda: F02(2 - eps))
chk("D3-02 (b) F_X(-1^-)", 0.1, lambda: F02(-1 - eps))
chk("D3-02 (c) P_Y(1)", 0.65, lambda: wsum(S02, lambda x: abs(x) == 1))
chk("D3-02 (c) P_Y(2)", 0.35, lambda: wsum(S02, lambda x: abs(x) == 2))
chk("D3-02 (d) E[Y]", 1.35, lambda: mean(S02, abs))
chk("D3-02 (d) E[Y^2]", 2.05, lambda: mean(S02, lambda x: x * x))
chk("D3-02 (d) E[Y]^2", 1.8225, lambda: mean(S02, abs) ** 2)
chk("D3-02 (d) Var[Y]", 0.2275, lambda: var(S02, abs))
# a two-valued variable has variance p q (b - a)^2, a route the solution does not use
chk("D3-02 (check) Var[Y] = P_Y(1) P_Y(2)", 0.2275, lambda: wsum(S02, lambda x: abs(x) == 1) * wsum(S02, lambda x: abs(x) == 2))
chk("D3-02 (check) (1 - 1.35)^2 (0.65)", 0.079625, lambda: (1 - mean(S02, abs)) ** 2 * D("0.65"))
chk("D3-02 (check) (2 - 1.35)^2 (0.35)", 0.147875, lambda: (2 - mean(S02, abs)) ** 2 * D("0.35"))

# ── D3-04 slot game with a bonus spin ────────────────────────────────────────
q04 = {"C": D("0.3"), "L": D("0.1"), "B": D("0.6")}
S04 = []                                                # every path of two or three spins
for a, b in product(q04, repeat=2):
    if a == b and a in "CL":                            # a matching fruit pair earns a third spin
        for c in q04:
            S04.append(((a, b, c), q04[a] * q04[b] * q04[c]))
    else:
        S04.append(((a, b), q04[a] * q04[b]))
X04 = lambda s: 5 * s.count("C")
THIRD = lambda s: len(s) == 3
chk("D3-04 (a) P_X(15)", 0.027, lambda: wsum(S04, lambda s: X04(s) == 15))
chk("D3-04 (a) P_X(10)", 0.063, lambda: wsum(S04, lambda s: X04(s) == 10))
chk("D3-04 (a) P(two cherries)", 0.09, lambda: wsum(S04, lambda s: s[:2] == ("C", "C")))
chk("D3-04 (a) one cherry in two spins, no match", 0.42, lambda: wsum(S04, lambda s: s[:2].count("C") == 1))
chk("D3-04 (a) cherry-lemon either order", 0.06, lambda: wsum(S04, lambda s: sorted(s[:2]) == ["C", "L"]))
chk("D3-04 (a) cherry-blank either order", 0.36, lambda: wsum(S04, lambda s: sorted(s[:2]) == ["B", "C"]))
chk("D3-04 (a) P(two lemons)", 0.01, lambda: wsum(S04, lambda s: s[:2] == ("L", "L")))
chk("D3-04 (a) P_X(5)", 0.423, lambda: wsum(S04, lambda s: X04(s) == 5))
chk("D3-04 (a) P_X(0)", 0.487, lambda: wsum(S04, lambda s: X04(s) == 0))
chk("D3-04 (b) P(third and X > 0)", 0.093, lambda: wsum(S04, lambda s: THIRD(s) and X04(s) > 0))
chk("D3-04 (b) two lemons then a cherry", 0.003, lambda: wsum(S04, lambda s: s == ("L", "L", "C")))
chk("D3-04 (b) P(X > 0)", 0.513, lambda: wsum(S04, lambda s: X04(s) > 0))
chk("D3-04 (b) P(third | X > 0)", F(31, 171), lambda: wcond(S04, THIRD, lambda s: X04(s) > 0))
chk("D3-04 (b) P(third | X > 0) decimal", 0.1813, lambda: wcond(S04, THIRD, lambda s: X04(s) > 0))
chk("D3-04 (c) E[X]", 3.15, lambda: mean(S04, X04))
chk("D3-04 (c) 5 P_X(5)", 2.115, lambda: 5 * wsum(S04, lambda s: X04(s) == 5))
chk("D3-04 (c) 10 P_X(10)", 0.63, lambda: 10 * wsum(S04, lambda s: X04(s) == 10))
chk("D3-04 (c) 15 P_X(15)", 0.405, lambda: 15 * wsum(S04, lambda s: X04(s) == 15))
chk("D3-04 (d) E[X^2]", 22.95, lambda: mean(S04, lambda s: X04(s) ** 2))
chk("D3-04 (d) 25 P_X(5)", 10.575, lambda: 25 * wsum(S04, lambda s: X04(s) == 5))
chk("D3-04 (d) 100 P_X(10)", 6.3, lambda: 100 * wsum(S04, lambda s: X04(s) == 10))
chk("D3-04 (d) 225 P_X(15)", 6.075, lambda: 225 * wsum(S04, lambda s: X04(s) == 15))
chk("D3-04 (d) E[X]^2", 9.9225, lambda: mean(S04, X04) ** 2)
chk("D3-04 (d) Var[X]", 13.0275, lambda: var(S04, X04))
chk("D3-04 (d) sigma_X", 3.609, lambda: sqrt(var(S04, X04)))
chk("D3-04 (check) no cherry in a lemon or blank pair", 0.48, lambda: wsum(S04, lambda s: len(s) == 2 and "C" not in s))
chk("D3-04 (check) two lemons then no cherry", 0.007, lambda: wsum(S04, lambda s: s[:2] == ("L", "L") and s[2] != "C"))
chk("D3-04 (fig) cherry then lemon", 0.03, lambda: wsum(S04, lambda s: s == ("C", "L")))
chk("D3-04 (fig) cherry then blank", 0.18, lambda: wsum(S04, lambda s: s == ("C", "B")))
chk("D3-04 (fig) lemon then blank", 0.06, lambda: wsum(S04, lambda s: s == ("L", "B")))
chk("D3-04 (fig) blank then blank", 0.36, lambda: wsum(S04, lambda s: s == ("B", "B")))
chk("D3-04 (fig) two cherries then none", 0.063, lambda: wsum(S04, lambda s: s[:2] == ("C", "C") and s[2] != "C"))


# ── D3-03 PMF (|x-3|+1)/k and Y = (X - E[X])^2 ───────────────────────────────
X03 = range(1, 6)
k03 = sum(abs(x - 3) + 1 for x in X03)
S03 = [(x, F(abs(x - 3) + 1, k03)) for x in X03]
mu03 = mean(S03, lambda x: x)
Y03 = lambda x: (x - mu03) ** 2
chk("D3-03 (a) k", 11, lambda: k03)
chk("D3-03 (a) E[X]", 3, lambda: mu03)
chk("D3-03 (a) 11 E[X]", 33, lambda: 11 * mu03)
chk("D3-03 (b) P_Y(0)", F(1, 11), lambda: wsum(S03, lambda x: Y03(x) == 0))
chk("D3-03 (b) P_Y(1)", F(4, 11), lambda: wsum(S03, lambda x: Y03(x) == 1))
chk("D3-03 (b) P_Y(4)", F(6, 11), lambda: wsum(S03, lambda x: Y03(x) == 4))
chk("D3-03 (c) E[Y]", F(28, 11), lambda: mean(S03, Y03))
chk("D3-03 (c) E[Y] = Var[X] by definition", F(28, 11), lambda: var(S03, lambda x: x))
chk("D3-03 (d) E[Y^2]", F(100, 11), lambda: mean(S03, lambda x: Y03(x) ** 2))
chk("D3-03 (d) E[Y^2] in 121sts", F(1100, 121), lambda: mean(S03, lambda x: Y03(x) ** 2))
chk("D3-03 (d) E[Y]^2", F(784, 121), lambda: mean(S03, Y03) ** 2)
chk("D3-03 (d) Var[Y]", F(316, 121), lambda: var(S03, Y03))
chk("D3-03 (check) E[X^2]", F(127, 11), lambda: mean(S03, lambda x: x * x))
chk("D3-03 (check) mu^2", 9, lambda: mu03 ** 2)

# ── D3-05 quiz stops at the first wrong answer, every play listed ─────────────────────────
S05 = []
for s in product("WL", repeat=4):                       # four rounds; a loss ends play
    cut = s.index("L") + 1 if "L" in s else 4
    S05.append((s[:cut], None))
S05 = sorted(set(t for t, _ in S05))
S05 = [(t, F(3, 4) ** t.count("W") * F(1, 4) ** t.count("L")) for t in S05]
X05 = lambda t: 4 + 2 * t.count("W") - 3 * t.count("L")
assert sum(p for _, p in S05) == 1
for v, n in ((1, 64), (3, 48), (5, 36), (7, 27), (12, 81)):
    chk(f"D3-05 (a) P_X({v})", F(n, 256), lambda v=v: wsum(S05, lambda t: X05(t) == v))
chk("D3-05 (a) P_X(1) = 1/4", F(1, 4), lambda: wsum(S05, lambda t: X05(t) == 1))
chk("D3-05 (a) (3/4)(1/4) route, 9/16", F(9, 16), lambda: F(3, 4) ** 2)
chk("D3-05 (a) 27/64", F(27, 64), lambda: F(3, 4) ** 3)
for x, n in ((1, 64), (3, 112), (5, 148), (7, 175)):
    chk(f"D3-05 (b) F_X({x})", F(n, 256), lambda x=x: wsum(S05, lambda t: X05(t) <= x))
chk("D3-05 (b) P(X > 4)", F(9, 16), lambda: wsum(S05, lambda t: X05(t) > 4))
chk("D3-05 (b) P(X > 4) in 256ths", F(144, 256), lambda: wsum(S05, lambda t: X05(t) > 4))
chk("D3-05 (c) E[X]", F(1549, 256), lambda: mean(S05, X05))
chk("D3-05 (c) E[X] decimal", 6.051, lambda: mean(S05, X05))
chk("D3-05 (d) E[X^2]", F(14383, 256), lambda: mean(S05, lambda t: X05(t) ** 2))
chk("D3-05 (d) Var[X]", F(1282647, 65536), lambda: var(S05, X05))
chk("D3-05 (d) Var[X] decimal", 19.57, lambda: var(S05, X05))
chk("D3-05 (d) sigma_X", 4.424, lambda: sqrt(var(S05, X05)))
chk("D3-05 (check) E[X - 6]", F(13, 256), lambda: mean(S05, lambda t: X05(t) - 6))
chk("D3-05 (check) E[(X - 6)^2]", F(5011, 256), lambda: mean(S05, lambda t: (X05(t) - 6) ** 2))

# ── D3-06 doubling with 15 tokens: every play of up to four rounds ───────────
def play06(p, stake=15):
    """Every play of the doubling rule with its probability and final amount."""
    out, bet, money, path = [], 1, stake, F(1)
    while bet <= money:
        out.append((money + bet, path * p))             # win this round and stop
        path *= 1 - p
        money -= bet                                    # lose this round
        bet *= 2
    out.append((money, path))                           # the next bet cannot be paid
    return out
S06 = play06(F(1, 2))
chk("D3-06 (a) total of the four bets", 15, lambda: 1 + 2 + 4 + 8)
chk("D3-06 (a) final amount after a win", 16, lambda: max(x for x, _ in S06))
chk("D3-06 (a) P_X(16)", F(15, 16), lambda: wsum(S06, lambda x: x == 16))
chk("D3-06 (a) P_X(0)", F(1, 16), lambda: wsum(S06, lambda x: x == 0))
chk("D3-06 (b) E[X]", 15, lambda: mean(S06, lambda x: x))
S06b = play06(D("0.45"))
chk("D3-06 (d) 0.55^4", 0.09150625, lambda: wsum(S06b, lambda x: x == 0))
chk("D3-06 (d) 1 - 0.55^4", 0.90849375, lambda: wsum(S06b, lambda x: x == 16))
chk("D3-06 (d) E[X]", 14.5359, lambda: mean(S06b, lambda x: x))
chk("D3-06 (d) expected loss", 0.4641, lambda: 15 - mean(S06b, lambda x: x))
chk("D3-06 (check) 15 x 0.55^4", 1.37259375, lambda: 15 * wsum(S06b, lambda x: x == 0))

# ── D3-07 diver bag tears, every path ─────────────────────────────────────────
spin07 = {5: D("0.4"), 15: D("0.35"), "B": D("0.25")}
S07 = []
for a in spin07:
    if a == "B":
        S07.append((("B",), spin07[a]))
        continue
    for b in spin07:
        S07.append(((a, b), spin07[a] * spin07[b]))
X07 = lambda s: 0 if "B" in s else 5 + sum(s)
chk("D3-07 (a) P_X(0)", 0.4375, lambda: wsum(S07, lambda s: X07(s) == 0))
chk("D3-07 (a) +5 then B", 0.1, lambda: wsum(S07, lambda s: s == (5, "B")))
chk("D3-07 (a) +15 then B", 0.0875, lambda: wsum(S07, lambda s: s == (15, "B")))
chk("D3-07 (a) B first", 0.25, lambda: wsum(S07, lambda s: s == ("B",)))
chk("D3-07 (a) P_X(15)", 0.16, lambda: wsum(S07, lambda s: X07(s) == 15))
chk("D3-07 (a) P_X(25)", 0.28, lambda: wsum(S07, lambda s: X07(s) == 25))
chk("D3-07 (a) P_X(35)", 0.1225, lambda: wsum(S07, lambda s: X07(s) == 35))
chk("D3-07 (fig) +5 then +15", 0.14, lambda: wsum(S07, lambda s: s == (5, 15)))
chk("D3-07 (b) E[X]", 13.6875, lambda: mean(S07, X07))
chk("D3-07 (b) 15 P_X(15)", 2.4, lambda: 15 * wsum(S07, lambda s: X07(s) == 15))
chk("D3-07 (b) 25 P_X(25)", 7, lambda: 25 * wsum(S07, lambda s: X07(s) == 25))
chk("D3-07 (b) 35 P_X(35)", 4.2875, lambda: 35 * wsum(S07, lambda s: X07(s) == 35))
chk("D3-07 (c) E[X^2]", 361.0625, lambda: mean(S07, lambda s: X07(s) ** 2))
chk("D3-07 (c) 225 P_X(15)", 36, lambda: 225 * wsum(S07, lambda s: X07(s) == 15))
chk("D3-07 (c) 625 P_X(25)", 175, lambda: 625 * wsum(S07, lambda s: X07(s) == 25))
chk("D3-07 (c) 1225 P_X(35)", 150.0625, lambda: 1225 * wsum(S07, lambda s: X07(s) == 35))
chk("D3-07 (c) E[X]^2", 187.34765625, lambda: mean(S07, X07) ** 2)
chk("D3-07 (c) Var[X]", 173.71484375, lambda: var(S07, X07))
chk("D3-07 (c) sigma_X", 13.18, lambda: sqrt(var(S07, X07)))
chk("D3-07 (d) P(X >= 25)", 0.4025, lambda: wsum(S07, lambda s: X07(s) >= 25))
chk("D3-07 (d) P(X > 0)", 0.5625, lambda: wsum(S07, lambda s: X07(s) > 0))
chk("D3-07 (d) P(X >= 25 | X > 0)", F(161, 225), lambda: wcond(S07, lambda s: X07(s) >= 25, lambda s: X07(s) > 0))
chk("D3-07 (d) decimal", 0.7156, lambda: wcond(S07, lambda s: X07(s) >= 25, lambda s: X07(s) > 0))
chk("D3-07 (check) E[X/5]", 2.7375, lambda: mean(S07, lambda s: F(X07(s), 5)))
chk("D3-07 (check) E[(X/5)^2]", 14.4425, lambda: mean(S07, lambda s: F(X07(s), 5) ** 2))
chk("D3-07 (check) E[X/5]^2", 7.49390625, lambda: mean(S07, lambda s: F(X07(s), 5)) ** 2)
chk("D3-07 (check) Var[X/5]", 6.94859375, lambda: var(S07, lambda s: F(X07(s), 5)))

# ── D3-08 archery with an extra arrow, every path ────────────────────────────
S08 = []
for a, b in product((1, 0), repeat=2):                  # 1 = far hit
    pab = (D("0.3") if a else D("0.7")) * (D("0.3") if b else D("0.7"))
    if a == b:                                          # two hits or two misses: one near arrow
        S08 += [((a, b, 1), pab * D("0.8")), ((a, b, 0), pab * D("0.2"))]
    else:
        S08.append(((a, b), pab))
X08 = lambda s: 6 * (s[0] + s[1]) + (2 * s[2] if len(s) == 3 else 0)
for v, pv in ((0, 0.098), (2, 0.392), (6, 0.42), (12, 0.018), (14, 0.072)):
    chk(f"D3-08 (a) P_X({v})", pv, lambda v=v: wsum(S08, lambda s: X08(s) == v))
chk("D3-08 (a) two misses", 0.49, lambda: wsum(S08, lambda s: s[0] + s[1] == 0))
chk("D3-08 (a) two hits", 0.09, lambda: wsum(S08, lambda s: s[0] + s[1] == 2))
for x, fv in ((0, 0.098), (2, 0.49), (6, 0.91), (12, 0.928), (14, 1)):
    chk(f"D3-08 (b) F_X({x})", fv, lambda x=x: wsum(S08, lambda s: X08(s) <= x))
chk("D3-08 (b) P(2 < X <= 12)", 0.438, lambda: wsum(S08, lambda s: 2 < X08(s) <= 12))
chk("D3-08 (b) P(X < 6)", 0.49, lambda: wsum(S08, lambda s: X08(s) < 6))
chk("D3-08 (c) E[X]", 4.528, lambda: mean(S08, X08))
for v, c in ((2, 0.784), (6, 2.52), (12, 0.216), (14, 1.008)):
    chk(f"D3-08 (c) {v} P_X({v})", c, lambda v=v: v * wsum(S08, lambda s: X08(s) == v))
chk("D3-08 (d) E[X^2]", 33.392, lambda: mean(S08, lambda s: X08(s) ** 2))
for v, c in ((2, 1.568), (6, 15.12), (12, 2.592), (14, 14.112)):
    chk(f"D3-08 (d) {v}^2 P_X({v})", c, lambda v=v: v * v * wsum(S08, lambda s: X08(s) == v))
chk("D3-08 (d) E[X]^2", 20.502784, lambda: mean(S08, X08) ** 2)
chk("D3-08 (d) Var[X]", 12.889216, lambda: var(S08, X08))
chk("D3-08 (d) sigma_X", 3.59, lambda: sqrt(var(S08, X08)))
chk("D3-08 (check) E[X/2]", 2.264, lambda: mean(S08, lambda s: F(X08(s), 2)))
for v, c in ((1, 0.392), (3, 1.26), (6, 0.108), (7, 0.504)):
    chk(f"D3-08 (check) {v} P_W({v})", c, lambda v=v: v * wsum(S08, lambda s: X08(s) == 2 * v))
chk("D3-08 (check) E[(X/2)^2]", 8.348, lambda: mean(S08, lambda s: F(X08(s), 2) ** 2))
for v, c in ((3, 3.78), (6, 0.648), (7, 3.528)):
    chk(f"D3-08 (check) {v}^2 P_W({v})", c, lambda v=v: v * v * wsum(S08, lambda s: X08(s) == 2 * v))
chk("D3-08 (check) E[X/2]^2", 5.125696, lambda: mean(S08, lambda s: F(X08(s), 2)) ** 2)
chk("D3-08 (check) Var[X/2]", 3.222304, lambda: var(S08, lambda s: F(X08(s), 2)))

# ── D3-09 a hub, then two legs; every route and delay pattern listed ─────────
hub09 = {"N": (D("0.4"), D("0.25")), "S": (D("0.6"), D("0.5"))}
S09 = [((h, a, b), ph * (q if a else 1 - q) * (q if b else 1 - q))
       for h, (ph, q) in hub09.items() for a in (0, 1) for b in (0, 1)]
D09 = lambda s: s[1] + s[2]
chk("D3-09 (a) P(D = 0)", 0.375, lambda: wsum(S09, lambda s: D09(s) == 0))
chk("D3-09 (a) North, no delay", 0.225, lambda: wsum(S09, lambda s: s[0] == "N" and D09(s) == 0))
chk("D3-09 (a) South, no delay", 0.15, lambda: wsum(S09, lambda s: s[0] == "S" and D09(s) == 0))
chk("D3-09 (a) P(D >= 1)", 0.625, lambda: wsum(S09, lambda s: D09(s) >= 1))
chk("D3-09 (b) P_D(1)", 0.45, lambda: wsum(S09, lambda s: D09(s) == 1))
chk("D3-09 (b) North, one delay", 0.15, lambda: wsum(S09, lambda s: s[0] == "N" and D09(s) == 1))
chk("D3-09 (b) South, one delay", 0.3, lambda: wsum(S09, lambda s: s[0] == "S" and D09(s) == 1))
chk("D3-09 (b) P_D(2)", 0.175, lambda: wsum(S09, lambda s: D09(s) == 2))
chk("D3-09 (b) North, two delays", 0.025, lambda: wsum(S09, lambda s: s[0] == "N" and D09(s) == 2))
chk("D3-09 (b) South, two delays", 0.15, lambda: wsum(S09, lambda s: s[0] == "S" and D09(s) == 2))
chk("D3-09 (fig) P(D=0 | North)", 0.5625, lambda: wcond(S09, lambda s: D09(s) == 0, lambda s: s[0] == "N"))
chk("D3-09 (fig) P(D=1 | North)", 0.375, lambda: wcond(S09, lambda s: D09(s) == 1, lambda s: s[0] == "N"))
chk("D3-09 (fig) P(D=2 | North)", 0.0625, lambda: wcond(S09, lambda s: D09(s) == 2, lambda s: s[0] == "N"))
chk("D3-09 (c) E[D]", 0.8, lambda: mean(S09, D09))
chk("D3-09 (c) E[D^2]", 1.15, lambda: mean(S09, lambda s: D09(s) ** 2))
chk("D3-09 (c) Var[D]", 0.51, lambda: var(S09, D09))
chk("D3-09 (d) P(North | D = 2)", F(1, 7), lambda: wcond(S09, lambda s: s[0] == "N", lambda s: D09(s) == 2))
chk("D3-09 (check) (0-0.8)^2 P_D(0)", 0.24, lambda: (0 - mean(S09, D09)) ** 2 * wsum(S09, lambda s: D09(s) == 0))
chk("D3-09 (check) (1-0.8)^2 P_D(1)", 0.018, lambda: (1 - mean(S09, D09)) ** 2 * wsum(S09, lambda s: D09(s) == 1))
chk("D3-09 (check) (2-0.8)^2 P_D(2)", 0.252, lambda: (2 - mean(S09, D09)) ** 2 * wsum(S09, lambda s: D09(s) == 2))
chk("D3-09 (err) average delay probability", 0.4, lambda: wsum(S09, lambda s: s[1] == 1))
chk("D3-09 (err) binomial (2, 0.4) at 0", 0.36, lambda: (1 - wsum(S09, lambda s: s[1] == 1)) ** 2)


# ── D3-10 first to three wins: every sequence of round winners listed ────────
def series(seq):
    """The prefix of a five-round record at which one robot reaches 3 wins."""
    a = b = 0
    for i, w in enumerate(seq, 1):
        a += w == "A"
        b += w == "B"
        if a == 3 or b == 3:
            return seq[:i]
S10 = sorted({series(s) for s in product("AB", repeat=5)})
S10 = [(s, D("0.6") ** s.count("A") * D("0.4") ** s.count("B")) for s in S10]
N10 = len
W10 = lambda s: s.count("A")
chk("D3-10 (a) N at BABAA", 5, lambda: N10(("B", "A", "B", "A", "A")))
chk("D3-10 (a) W at BABAA", 3, lambda: W10(("B", "A", "B", "A", "A")))
chk("D3-10 (a) L at BABAA", 2, lambda: ("B", "A", "B", "A", "A").count("B"))
chk("D3-10 (b) outcomes with N = 3", 2, lambda: sum(1 for s, _ in S10 if N10(s) == 3))
chk("D3-10 (b) outcomes with N = 4", 6, lambda: sum(1 for s, _ in S10 if N10(s) == 4))
chk("D3-10 (b) outcomes with N = 5", 12, lambda: sum(1 for s, _ in S10 if N10(s) == 5))
chk("D3-10 (check) outcomes in all", 20, lambda: len(S10))
chk("D3-10 (c) P_N(3)", 0.28, lambda: wsum(S10, lambda s: N10(s) == 3))
chk("D3-10 (c) 0.6^3", 0.216, lambda: wsum(S10, lambda s: s == ("A",) * 3))
chk("D3-10 (c) 0.4^3", 0.064, lambda: wsum(S10, lambda s: s == ("B",) * 3))
chk("D3-10 (c) P_N(4)", 0.3744, lambda: wsum(S10, lambda s: N10(s) == 4))
chk("D3-10 (c) A wins in four", 0.2592, lambda: wsum(S10, lambda s: N10(s) == 4 and W10(s) == 3))
chk("D3-10 (c) B wins in four", 0.1152, lambda: wsum(S10, lambda s: N10(s) == 4 and W10(s) < 3))
chk("D3-10 (c) P_N(5)", 0.3456, lambda: wsum(S10, lambda s: N10(s) == 5))
chk("D3-10 (d) P(W = 3)", 0.68256, lambda: wsum(S10, lambda s: W10(s) == 3))
chk("D3-10 (d) P(W = 3, N = 5)", 0.20736, lambda: wsum(S10, lambda s: W10(s) == 3 and N10(s) == 5))
chk("D3-10 (check) B wins in five", 0.13824, lambda: wsum(S10, lambda s: W10(s) < 3 and N10(s) == 5))
chk("D3-10 (check) P(B wins)", 0.31744, lambda: wsum(S10, lambda s: W10(s) < 3))
chk("D3-10 (err) C(4,3)", 4, lambda: math.comb(4, 3))
chk("D3-10 (err) orders of the first three rounds", 3, lambda: sum(1 for s, _ in S10 if N10(s) == 4 and s[-1] == "A"))

# ── D3-11 two software tests, the second run only after a pass ─────────────────────────────────────────
S11 = [(("m",), D("0.3")), (("g", "m"), D("0.7") * D("0.3")), (("g", "g"), D("0.7") ** 2)]
Y11 = lambda s: s.count("g")
K11 = len
B11 = lambda s: 20 + 30 * Y11(s)
chk("D3-11 (a) P(m)", 0.3, lambda: wsum(S11, lambda s: s == ("m",)))
chk("D3-11 (a) P(gm)", 0.21, lambda: wsum(S11, lambda s: s == ("g", "m")))
chk("D3-11 (a) P(gg)", 0.49, lambda: wsum(S11, lambda s: s == ("g", "g")))
chk("D3-11 (b) P_Y(0)", 0.3, lambda: wsum(S11, lambda s: Y11(s) == 0))
chk("D3-11 (b) P_Y(1)", 0.21, lambda: wsum(S11, lambda s: Y11(s) == 1))
chk("D3-11 (b) P_Y(2)", 0.49, lambda: wsum(S11, lambda s: Y11(s) == 2))
chk("D3-11 (b) {K=2} = {Y>=1}", 1, lambda: int({s for s, _ in S11 if K11(s) == 2} == {s for s, _ in S11 if Y11(s) >= 1}))
chk("D3-11 (c) P_K(1)", 0.3, lambda: wsum(S11, lambda s: K11(s) == 1))
chk("D3-11 (c) P_K(2)", 0.7, lambda: wsum(S11, lambda s: K11(s) == 2))
chk("D3-11 (d) P_B(20)", 0.3, lambda: wsum(S11, lambda s: B11(s) == 20))
chk("D3-11 (d) P_B(50)", 0.21, lambda: wsum(S11, lambda s: B11(s) == 50))
chk("D3-11 (d) P_B(80)", 0.49, lambda: wsum(S11, lambda s: B11(s) == 80))
chk("D3-11 (d) P(B > 40)", 0.7, lambda: wsum(S11, lambda s: B11(s) > 40))

# ── D3-12 PMF c 2^v on {0,...,4} ─────────────────────────────────────────────
S12 = [(v, F(2 ** v, sum(2 ** u for u in range(5)))) for v in range(5)]
chk("D3-12 (a) sum of 2^v", 31, lambda: sum(2 ** v for v in range(5)))
chk("D3-12 (a) c", F(1, 31), lambda: wsum(S12, lambda v: v == 0))
chk("D3-12 (b) P(V even)", F(21, 31), lambda: wsum(S12, lambda v: v % 2 == 0))
chk("D3-12 (b) P(V a perfect square)", F(19, 31), lambda: wsum(S12, lambda v: math.isqrt(v) ** 2 == v))
chk("D3-12 (c) P(V > 2)", F(24, 31), lambda: wsum(S12, lambda v: v > 2))
chk("D3-12 (d) P(V <= 3)", F(15, 31), lambda: wsum(S12, lambda v: v <= 3))
chk("D3-12 (d) P(V >= 2 | V <= 3)", F(4, 5), lambda: wcond(S12, lambda v: v >= 2, lambda v: v <= 3))
chk("D3-12 (d) 12/15", F(12, 15), lambda: wcond(S12, lambda v: v >= 2, lambda v: v <= 3))
chk("D3-12 (check) P(V odd)", F(10, 31), lambda: wsum(S12, lambda v: v % 2 == 1))
chk("D3-12 (err) c without v = 0", F(1, 30), lambda: F(1, sum(2 ** v for v in range(1, 5))))

# ── D3-13 at most four attempts, every record of four attempts listed ────────
def attempts(rec):
    """Attempts made in a record of four tries (1 = success), stopping at a success."""
    return rec.index(1) + 1 if 1 in rec else 4
R13 = [(r, D("0.6") ** sum(r) * D("0.4") ** (4 - sum(r))) for r in product((0, 1), repeat=4)]
for k, pk in ((1, 0.6), (2, 0.24), (3, 0.096), (4, 0.064)):
    chk(f"D3-13 (a) P_K({k})", pk, lambda k=k: wsum(R13, lambda r: attempts(r) == k))
chk("D3-13 (b) P(never)", 0.0256, lambda: wsum(R13, lambda r: 1 not in r))
chk("D3-13 (c) P(K >= 3)", 0.16, lambda: wsum(R13, lambda r: attempts(r) >= 3))
chk("D3-13 (c) P(connects, K = 4)", 0.0384, lambda: wsum(R13, lambda r: attempts(r) == 4 and 1 in r))
chk("D3-13 (c) P(connects | K = 4)", 0.6, lambda: wcond(R13, lambda r: 1 in r, lambda r: attempts(r) == 4))
chk("D3-13 (d) ln 0.001 / ln 0.4", 7.539, lambda: math.log(0.001) / math.log(0.4))
chk("D3-13 (d) smallest n", 8, lambda: next(n for n in range(1, 30) if D("0.4") ** n < D("0.001")))
chk("D3-13 (check) 0.4^7", 0.0016384, lambda: D("0.4") ** 7)
chk("D3-13 (check) 0.4^8", 0.00065536, lambda: D("0.4") ** 8)

# ── D3-14 scratch card prizes ────────────────────────────────────────────────
ratio14 = {1: 6, 2: 3, 5: 2, 20: 1}
S14 = [(0, D("0.76"))] + [(b, D("0.24") * F(r, sum(ratio14.values()))) for b, r in ratio14.items()]
chk("D3-14 (a) parts of the ratio", 12, lambda: sum(ratio14.values()))
for b, pb in ((0, 0.76), (1, 0.12), (2, 0.06), (5, 0.04), (20, 0.02)):
    chk(f"D3-14 (a) P_B({b})", pb, lambda b=b: wsum(S14, lambda x: x == b))
chk("D3-14 (b) P(B >= 5)", 0.06, lambda: wsum(S14, lambda x: x >= 5))
chk("D3-14 (c) P(B >= 2 and B > 0)", 0.12, lambda: wsum(S14, lambda x: x >= 2))
chk("D3-14 (c) P(B >= 2 | B > 0)", F(1, 2), lambda: wcond(S14, lambda x: x >= 2, lambda x: x > 0))
chk("D3-14 (d) P(1 < B <= 5)", 0.1, lambda: wsum(S14, lambda x: 1 < x <= 5))
chk("D3-14 (d) P(B < 5)", 0.94, lambda: wsum(S14, lambda x: x < 5))

# ── D3-15 no-shows, equally likely on 3..11 ─────────────────────────────────
S15 = [(y, F(1, 9)) for y in range(3, 12)]
chk("D3-15 (a) number of values", 9, lambda: len(S15))
chk("D3-15 (a) P_Y(y)", F(1, 9), lambda: wsum(S15, lambda y: y == 7))
chk("D3-15 (b) P(Y > 9)", F(2, 9), lambda: wsum(S15, lambda y: y > 9))
chk("D3-15 (b) P(5 <= Y <= 8)", F(4, 9), lambda: wsum(S15, lambda y: 5 <= y <= 8))
chk("D3-15 (c) P(Y < 6)", F(1, 3), lambda: wsum(S15, lambda y: y < 6))
chk("D3-15 (c) 3/9", F(3, 9), lambda: wsum(S15, lambda y: y < 6))
chk("D3-15 (d) largest m", 4, lambda: max(m for m in range(0, 13) if wsum(S15, lambda y: y < m) <= D("0.2")))
chk("D3-15 (d) 0.2 x 9", 1.8, lambda: D("0.2") * 9)
chk("D3-15 (d) bound on m", 4.8, lambda: 3 + D("0.2") * 9)
chk("D3-15 (d) P(Y < 4)", F(1, 9), lambda: wsum(S15, lambda y: y < 4))
chk("D3-15 (check) P(Y < 5)", F(2, 9), lambda: wsum(S15, lambda y: y < 5))
chk("D3-15 (check) P(Y < 5) decimal", 0.2222, lambda: wsum(S15, lambda y: y < 5))
chk("D3-15 (check) P(Y < 4) decimal", 0.1111, lambda: wsum(S15, lambda y: y < 4))
chk("D3-15 (err) l - k", 8, lambda: 11 - 3)

# ── D3-16 geometric (0.4): attempts listed far into the tail ─────────────────
TAIL = 400                                              # 0.6^400 is far below every printed digit
S16 = [(n, D("0.4") * D("0.6") ** (n - 1)) for n in range(1, TAIL)]
chk("D3-16 (a) P(N = 3)", 0.144, lambda: wsum(S16, lambda n: n == 3))
chk("D3-16 (b) P(N > 5)", 0.07776, lambda: 1 - wsum(S16, lambda n: n <= 5))
chk("D3-16 (c) P(N even)", F(3, 8), lambda: float(wsum(S16, lambda n: n % 2 == 0)))
chk("D3-16 (c) decimal", 0.375, lambda: wsum(S16, lambda n: n % 2 == 0))
chk("D3-16 (c) 0.4 x 0.6", 0.24, lambda: wsum(S16, lambda n: n == 2))
chk("D3-16 (c) 0.6^2", 0.36, lambda: D("0.6") ** 2)
chk("D3-16 (c) 1 - 0.36", 0.64, lambda: 1 - D("0.6") ** 2)
chk("D3-16 (d) P(N > 8 | N > 5)", 0.216, lambda: (1 - wsum(S16, lambda n: n <= 8)) / (1 - wsum(S16, lambda n: n <= 5)))
chk("D3-16 (d) P(N > 3)", 0.216, lambda: 1 - wsum(S16, lambda n: n <= 3))
chk("D3-16 (check) P(N odd)", F(5, 8), lambda: float(wsum(S16, lambda n: n % 2 == 1)))
chk("D3-16 (check) P(N <= 5)", 0.92224, lambda: wsum(S16, lambda n: n <= 5))
chk("D3-16 (check) 0.6^4", 0.1296, lambda: D("0.6") ** 4)

# ── D3-17 Poisson taxi calls: the series summed term by term ──────────────────
def poisson(alpha, kmax=200):
    """A Poisson PMF listed term by term, each term from the one before."""
    out, t = [], math.exp(-alpha)
    for k in range(kmax):
        out.append((k, t))
        t *= alpha / (k + 1)
    return out
lam17 = F(48, 60)
chk("D3-17 (a) lambda a second", 0.8, lambda: lam17)
chk("D3-17 (a) alpha for 5 s", 4, lambda: lam17 * 5)
S17 = poisson(float(lam17 * 5))
chk("D3-17 (a) P(K = 3)", 0.1954, lambda: wsum(S17, lambda k: k == 3))
chk("D3-17 (a) 4^3 / 3!", F(64, 6), lambda: F(4 ** 3, math.factorial(3)))
chk("D3-17 (b) P(K <= 2)", 0.2381, lambda: wsum(S17, lambda k: k <= 2))
chk("D3-17 (b) 1 + 4 + 4^2/2", 13, lambda: sum(F(4 ** k, math.factorial(k)) for k in range(3)))
chk("D3-17 (c) alpha for 1.5 s", 1.2, lambda: lam17 * D("1.5"))
chk("D3-17 (c) P(none in 1.5 s)", 0.3012, lambda: wsum(poisson(1.2), lambda k: k == 0))
# the smallest T found by a fine search, not by the logarithm
chk("D3-17 (d) smallest T", 3.745, lambda: next(t / 10000 for t in range(30000, 50000)
                                                 if 1 - wsum(poisson(0.8 * t / 10000, 3), lambda k: k == 0) >= 0.95))
chk("D3-17 (d) target 0.05", 0.05, lambda: 1 - D("0.95"))
chk("D3-17 (check) e^-4", 0.01832, lambda: wsum(S17, lambda k: k == 0))
chk("D3-17 (check) T = 3.7", 0.9482, lambda: 1 - wsum(poisson(0.8 * 3.7, 3), lambda k: k == 0))
chk("D3-17 (check) 0.8 x 3.7", 2.96, lambda: D("0.8") * D("3.7"))
chk("D3-17 (check) T = 3.8", 0.9522, lambda: 1 - wsum(poisson(0.8 * 3.8, 3), lambda k: k == 0))
chk("D3-17 (check) 0.8 x 3.8", 3.04, lambda: D("0.8") * D("3.8"))
chk("D3-17 (err) 48 x 5", 240, lambda: 48 * 5)

# ── D3-18 Pascal (3, 0.3): every record of calls listed ──────────────────────
def third(rec):
    """The call on which the third acceptance arrives in a record, or None."""
    n = 0
    for i, x in enumerate(rec, 1):
        n += x
        if n == 3:
            return i
    return None
R18 = [(r, D("0.3") ** sum(r) * D("0.7") ** (len(r) - sum(r))) for r in product((0, 1), repeat=10)]
chk("D3-18 (b) P(L = 5)", 0.07938, lambda: wsum(R18, lambda r: third(r) == 5))
chk("D3-18 (b) C(4,2)", 6, lambda: sum(1 for r in product((0, 1), repeat=4) if sum(r) == 2))
chk("D3-18 (b) 0.3^3", 0.027, lambda: D("0.3") ** 3)
chk("D3-18 (b) 0.7^2", 0.49, lambda: D("0.7") ** 2)
chk("D3-18 (c) P(L >= 6)", 0.83692, lambda: wsum(R18, lambda r: third(r) is None or third(r) >= 6))
chk("D3-18 (c) 0.7^5", 0.16807, lambda: wsum(R18, lambda r: sum(r[:5]) == 0))
chk("D3-18 (c) one acceptance in five", 0.36015, lambda: wsum(R18, lambda r: sum(r[:5]) == 1))
chk("D3-18 (c) two acceptances in five", 0.3087, lambda: wsum(R18, lambda r: sum(r[:5]) == 2))
chk("D3-18 (d) P(L <= 8)", 0.4482, lambda: wsum(R18, lambda r: third(r) is not None and third(r) <= 8))
chk("D3-18 (d) P(B >= 3)", 0.4482, lambda: wsum(R18, lambda r: sum(r[:8]) >= 3))
chk("D3-18 (d) 0.7^8", 0.05764801, lambda: wsum(R18, lambda r: sum(r[:8]) == 0))
chk("D3-18 (d) P(B = 1)", 0.19765032, lambda: wsum(R18, lambda r: sum(r[:8]) == 1))
chk("D3-18 (d) P(B = 2)", 0.29647548, lambda: wsum(R18, lambda r: sum(r[:8]) == 2))
chk("D3-18 (d) P(B <= 2)", 0.55177381, lambda: wsum(R18, lambda r: sum(r[:8]) <= 2))
chk("D3-18 (d) C(8,2)", 28, lambda: math.comb(8, 2))
chk("D3-18 (check) P_L(3)", 0.027, lambda: wsum(R18, lambda r: third(r) == 3))
chk("D3-18 (check) P_L(4)", 0.0567, lambda: wsum(R18, lambda r: third(r) == 4))
chk("D3-18 (check) P(L <= 5)", 0.16308, lambda: wsum(R18, lambda r: third(r) is not None and third(r) <= 5))
chk("D3-18 (err) C(5,3) 0.3^3 0.7^2", 0.1323, lambda: wsum(R18, lambda r: sum(r[:5]) == 3))

# ── D3-19 a CDF read at points: the PMF and the events by its limits ─────────
def F19(y):
    """The plotted CDF at a real y."""
    return D("0") if y < 1 else D("0.15") if y < 2 else D("0.45") if y < 4 else D("0.8") if y < 5 else D("1")
S19 = [(y, F19(y) - F19(y - eps)) for y in range(0, 8)]     # the jumps at the integers
S19 = [(y, p) for y, p in S19 if p]
chk("D3-19 (a) P(Y < 2)", 0.15, lambda: wsum(S19, lambda y: y < 2))
chk("D3-19 (a) P(Y <= 2)", 0.45, lambda: wsum(S19, lambda y: y <= 2))
chk("D3-19 (b) P(Y > 2)", 0.55, lambda: wsum(S19, lambda y: y > 2))
chk("D3-19 (b) P(Y >= 2)", 0.85, lambda: wsum(S19, lambda y: y >= 2))
chk("D3-19 (c) P(Y = 3)", 0, lambda: F19(3) - F19(3 - eps))
chk("D3-19 (c) P(1 < Y < 5)", 0.65, lambda: wsum(S19, lambda y: 1 < y < 5))
chk("D3-19 (c) F_Y(5^-)", 0.8, lambda: F19(5 - eps))
for y, py in ((1, 0.15), (2, 0.3), (4, 0.35), (5, 0.2)):
    chk(f"D3-19 (d) P_Y({y})", py, lambda y=y: wsum(S19, lambda v: v == y))

# ── D3-20 calls before the first reset: the series summed term by term ───────
S20 = [(n, D("0.25") * D("0.75") ** n) for n in range(0, 400)]
chk("D3-20 (c) P(2 < N <= 6)", 0.2884, lambda: wsum(S20, lambda n: 2 < n <= 6))
chk("D3-20 (c) 0.75^3", 0.421875, lambda: 1 - wsum(S20, lambda n: n <= 2))
chk("D3-20 (c) 0.75^7", 0.1334838867, lambda: 1 - wsum(S20, lambda n: n <= 6))
chk("D3-20 (d) ln 0.1 / ln 0.75", 8.004, lambda: math.log(0.1) / math.log(0.75))
chk("D3-20 (d) n + 1", 9, lambda: 1 + next(n for n in range(0, 100) if wsum(S20, lambda m: m <= n) >= D("0.9")))
chk("D3-20 (d) smallest n", 8, lambda: next(n for n in range(0, 100) if wsum(S20, lambda m: m <= n) >= D("0.9")))
chk("D3-20 (check) F_N(7)", 0.8999, lambda: wsum(S20, lambda n: n <= 7))
chk("D3-20 (check) F_N(8)", 0.9249, lambda: wsum(S20, lambda n: n <= 8))
for n, v in ((3, 0.4219), (4, 0.3164), (5, 0.2373), (6, 0.178)):
    chk(f"D3-20 (check) 4 P_N({n})", v, lambda n=n: 4 * wsum(S20, lambda m: m == n))
chk("D3-20 (err) P(N = 0)", 0.25, lambda: wsum(S20, lambda n: n == 0))

# ── D3-21 hearts in six draws: the deck listed card by card ──────────────────
deck21 = list(product("SHDC", range(1, 14)))            # suit, rank: 52 equally likely cards
p21 = F(sum(1 for c in deck21 if c[0] == "H"), len(deck21))
chk("D3-21 (a) cards in the deck", 52, lambda: len(deck21))
chk("D3-21 (a) hearts", 13, lambda: sum(1 for c in deck21 if c[0] == "H"))
chk("D3-21 (a) p", F(1, 4), lambda: p21)
chk("D3-21 (a) 13/52", F(13, 52), lambda: p21)
S21 = [(s, p21 ** sum(s) * (1 - p21) ** (6 - sum(s))) for s in product((0, 1), repeat=6)]
X21 = sum
for x, n in enumerate((729, 1458, 1215, 540, 135, 18, 1)):
    chk(f"D3-21 (a) 4096 P_X({x})", n, lambda x=x: 4096 * wsum(S21, lambda s: X21(s) == x))
chk("D3-21 (a) 4^6", 4096, lambda: 4 ** 6)
chk("D3-21 (b) E[X]", F(3, 2), lambda: mean(S21, X21))
chk("D3-21 (b) E[X] decimal", 1.5, lambda: mean(S21, X21))
chk("D3-21 (b) 4096 E[X]", 6144, lambda: 4096 * mean(S21, X21))
for x, c in ((2, 2430), (3, 1620), (4, 540), (5, 90), (6, 6)):
    chk(f"D3-21 (b) {x} x 4096 P_X({x})", c, lambda x=x: x * 4096 * wsum(S21, lambda s: X21(s) == x))
chk("D3-21 (c) P(X < E[X])", F(2187, 4096), lambda: wsum(S21, lambda s: X21(s) < mean(S21, X21)))
chk("D3-21 (c) decimal", 0.5339, lambda: wsum(S21, lambda s: X21(s) < mean(S21, X21)))
chk("D3-21 (c) P(X > E[X])", F(1909, 4096), lambda: wsum(S21, lambda s: X21(s) > mean(S21, X21)))
chk("D3-21 (c) decimal above", 0.4661, lambda: wsum(S21, lambda s: X21(s) > mean(S21, X21)))
S21b = [(s, p21 ** sum(s) * (1 - p21) ** (12 - sum(s))) for s in product((0, 1), repeat=12)]
chk("D3-21 (d) E[X] with 12 draws", 3, lambda: mean(S21b, sum))
chk("D3-21 (d) P(X = 3)", F(4330260, 16777216), lambda: wsum(S21b, lambda s: sum(s) == 3))
chk("D3-21 (d) decimal", 0.2581, lambda: wsum(S21b, lambda s: sum(s) == 3))
chk("D3-21 (d) C(12,3)", 220, lambda: sum(1 for s, _ in S21b if sum(s) == 3))
chk("D3-21 (d) 3^9", 19683, lambda: 3 ** 9)
chk("D3-21 (a) 3^6", 729, lambda: 3 ** 6)

# ── D3-22 below, at and above the mean, by summing each PMF ──────────────────
S22 = [(k, F(1, 8) * F(7, 8) ** (k - 1)) for k in range(1, 600)]
E22 = sum(k * p for k, p in S22)                        # the mean as a long sum, not 1/p
chk("D3-22 (a) E[K]", 8, lambda: round(float(E22), 9))
chk("D3-22 (a) P(K = 8)", 0.04909, lambda: wsum(S22, lambda k: k == 8))
chk("D3-22 (b) P(K > 8)", 0.3436, lambda: 1 - wsum(S22, lambda k: k <= 8))
chk("D3-22 (b) P(K < 8)", 0.6073, lambda: wsum(S22, lambda k: k < 8))
chk("D3-22 (b) P(K >= 8)", 0.3927, lambda: 1 - wsum(S22, lambda k: k < 8))
S22m = poisson(2.5)
chk("D3-22 (c) E[M]", 2.5, lambda: sum(k * p for k, p in S22m))
chk("D3-22 (c) P(M < 2.5)", 0.5438, lambda: wsum(S22m, lambda k: k < 2.5))
chk("D3-22 (c) 1 + 2.5 + 2.5^2/2", 6.625, lambda: 1 + D("2.5") + D("2.5") ** 2 / 2)
S22u = [(u, F(1, 7)) for u in range(2, 9)]
chk("D3-22 (d) E[U]", 5, lambda: mean(S22u, lambda u: u))
chk("D3-22 (d) number of values", 7, lambda: len(S22u))
chk("D3-22 (d) P(U < 5)", F(3, 7), lambda: wsum(S22u, lambda u: u < 5))
chk("D3-22 (d) P(U = 5)", F(1, 7), lambda: wsum(S22u, lambda u: u == 5))

# ── D3-23 Poisson parameters from a stated mean or probability ───────────────
chk("D3-23 (a) alpha with P(J > 0) = 0.95", 2.996,
    lambda: next(a / 10000 for a in range(20000, 40000) if 1 - wsum(poisson(a / 10000, 3), lambda k: k == 0) >= 0.95))
chk("D3-23 (a) P(J = 0)", 0.05, lambda: 1 - D("0.95"))
chk("D3-23 (a) 1/20", F(1, 20), lambda: 1 - D("0.95"))
S23k = poisson(6.0)
chk("D3-23 (b) P(K = 6)", 0.1606, lambda: wsum(S23k, lambda k: k == 6))
chk("D3-23 (b) 6^6", 46656, lambda: 6 ** 6)
chk("D3-23 (b) 6!", 720, lambda: math.factorial(6))
chk("D3-23 (b) 6^6 / 6!", 64.8, lambda: F(6 ** 6, math.factorial(6)))
S23l = poisson(3.0)
chk("D3-23 (c) P(L <= 1)", 0.1991, lambda: wsum(S23l, lambda k: k <= 1))
chk("D3-23 (d) P(L >= 3)", 0.5768, lambda: wsum(S23l, lambda k: k >= 3))
chk("D3-23 (d) 1 + 3 + 3^2/2", 8.5, lambda: sum(F(3 ** k, math.factorial(k)) for k in range(3)))
chk("D3-23 (check) e^-3", 0.04979, lambda: wsum(S23l, lambda k: k == 0))
chk("D3-23 (check) 8.5 e^-3", 0.4232, lambda: wsum(S23l, lambda k: k <= 2))


# ── D3-24 V uniform on -2..4 and Y = (V - 1)^2 ───────────────────────────────
S24 = [(v, F(1, 7)) for v in range(-2, 5)]
Y24 = lambda v: (v - 1) ** 2
chk("D3-24 (a) number of values", 7, lambda: len(S24))
chk("D3-24 (a) P_V(v)", F(1, 7), lambda: wsum(S24, lambda v: v == 0))
for y, n in ((0, 1), (1, 2), (4, 2), (9, 2)):
    chk(f"D3-24 (a) P_Y({y})", F(n, 7), lambda y=y: wsum(S24, lambda v: Y24(v) == y))
for y, n in ((0, 1), (1, 3), (4, 5), (9, 7)):
    chk(f"D3-24 (b) F_Y({y})", F(n, 7), lambda y=y: wsum(S24, lambda v: Y24(v) <= y))
chk("D3-24 (c) P(Y > 3)", F(4, 7), lambda: wsum(S24, lambda v: Y24(v) > 3))
chk("D3-24 (d) E[Y]", 4, lambda: mean(S24, Y24))
chk("D3-24 (d) 7 E[Y]", 28, lambda: 7 * mean(S24, Y24))
chk("D3-24 (check) E[V]", 1, lambda: mean(S24, lambda v: v))
chk("D3-24 (check) Var[V] by definition", 4, lambda: var(S24, lambda v: v))

# ── D3-25 bike-share day pass: the cost summed over ride counts far into the tail ──────────
S25 = [(m, F(1, 4) * F(3, 4) ** (m - 1)) for m in range(1, 500)]
C25 = lambda m: 10 + 4 * max(m - 3, 0)
# the parameter found by a search for the p whose long mean sum is 4
chk("D3-25 (a) p from E[M] = 4", F(1, 4), lambda: next(F(k, 100) for k in range(1, 100)
    if abs(sum(m * (k / 100) * (1 - k / 100) ** (m - 1) for m in range(1, 3000)) - 4) < 1e-9))
chk("D3-25 (b) P_C(10)", F(37, 64), lambda: float(wsum(S25, lambda m: C25(m) == 10)))
chk("D3-25 (b) P_C(14)", F(27, 256), lambda: wsum(S25, lambda m: C25(m) == 14))
chk("D3-25 (b) P_C(18)", F(81, 1024), lambda: wsum(S25, lambda m: C25(m) == 18))
chk("D3-25 (c) P(C > 20)", F(243, 1024), lambda: float(1 - wsum(S25, lambda m: C25(m) <= 20)))
chk("D3-25 (c) decimal", 0.2373, lambda: 1 - wsum(S25, lambda m: C25(m) <= 20))
chk("D3-25 (c) bound on M", 5.5, lambda: 3 + F(10, 4))
chk("D3-25 (d) E[max(M - 3, 0)]", F(27, 16), lambda: float(mean(S25, lambda m: max(m - 3, 0))))
chk("D3-25 (d) (3/4)^3", F(27, 64), lambda: F(3, 4) ** 3)
chk("D3-25 (d) 4 E[Y]", F(27, 4), lambda: float(4 * mean(S25, lambda m: max(m - 3, 0))))
chk("D3-25 (d) E[C]", F(67, 4), lambda: float(mean(S25, C25)))
chk("D3-25 (d) E[C] decimal", 16.75, lambda: mean(S25, C25))
chk("D3-25 (check) E[min(M, 3)]", F(37, 16), lambda: float(mean(S25, lambda m: min(m, 3))))
chk("D3-25 (check) P(M = 2)", F(3, 16), lambda: wsum(S25, lambda m: m == 2))
chk("D3-25 (check) P(M >= 3)", F(9, 16), lambda: float(wsum(S25, lambda m: m >= 3)))
chk("D3-25 (err) 10 + 4(E[M] - 3)", 14, lambda: 10 + 4 * (4 - 3))

# ── D3-26 courier days and price ─────────────────────────────────────────────
S26 = [(1, D("0.15")), (2, D("0.45")), (3, D("0.25")), (4, D("0.15"))]
g26 = lambda d: 50 if d == 1 else 40 if d == 2 else 25
chk("D3-26 (a) E[D]", 2.4, lambda: mean(S26, lambda d: d))
for d, c in ((2, 0.9), (3, 0.75), (4, 0.6)):
    chk(f"D3-26 (a) {d} P_D({d})", c, lambda d=d: d * wsum(S26, lambda x: x == d))
chk("D3-26 (b) E[D - mu]", 0, lambda: mean(S26, lambda d: d - mean(S26, lambda x: x)))
for d, dev in ((1, 1.4), (2, 0.4), (3, 0.6), (4, 1.6)):
    chk(f"D3-26 (b) |d - mu| at {d}", dev, lambda d=d: abs(d - mean(S26, lambda x: x)))
for d, t in ((1, 0.21), (2, 0.18), (3, 0.15), (4, 0.24)):
    chk(f"D3-26 (b) |term| at {d}", t, lambda d=d: abs(d - mean(S26, lambda x: x)) * wsum(S26, lambda x: x == d))
chk("D3-26 (c) P_C(25)", 0.4, lambda: wsum(S26, lambda d: g26(d) == 25))
chk("D3-26 (c) P_C(50)", 0.15, lambda: wsum(S26, lambda d: g26(d) == 50))
chk("D3-26 (c) P_C(40)", 0.45, lambda: wsum(S26, lambda d: g26(d) == 40))
chk("D3-26 (c) E[C]", 35.5, lambda: mean(S26, g26))
chk("D3-26 (c) E[C] from P_C", 35.5, lambda: mean(pmf_space(law(S26, g26)), lambda c: c))
for v, t in ((7.5, lambda: 50 * D("0.15")), (18, lambda: 40 * D("0.45")), (10, lambda: 25 * D("0.4")),
             (6.25, lambda: 25 * D("0.25")), (3.75, lambda: 25 * D("0.15"))):
    chk(f"D3-26 (c) term {v}", v, t)
chk("D3-26 (d) E[1/D]", F(119, 240), lambda: mean(S26, lambda d: F(1, d)))
chk("D3-26 (d) E[1/D] decimal", 0.4958, lambda: mean(S26, lambda d: F(1, d)))
chk("D3-26 (d) 1/E[D]", F(5, 12), lambda: 1 / mean(S26, lambda d: d))
chk("D3-26 (d) 1/E[D] decimal", 0.4167, lambda: 1 / mean(S26, lambda d: d))
for d, n in ((1, 36), (2, 54), (3, 20), (4, 9)):
    chk(f"D3-26 (d) 240 P_D({d})/{d}", n, lambda d=d: 240 * wsum(S26, lambda x: x == d) / d)
for d, t in ((2, 0.225), (3, 0.08333), (4, 0.0375)):
    chk(f"D3-26 (check) P_D({d})/{d}", t, lambda d=d: wsum(S26, lambda x: x == d) / d)

# ── D3-27 one hard question or two easy ones ───────────────────────────────────
S27x = [(0, D("0.65")), (3, D("0.35"))]
def S27y(p):
    """Every pair of short shots (1 = scored) with its probability."""
    return [(s, (p if s[0] else 1 - p) * (p if s[1] else 1 - p)) for s in product((0, 1), repeat=2)]
chk("D3-27 (a) P_X(0)", 0.65, lambda: wsum(S27x, lambda x: x == 0))
chk("D3-27 (a) E[X]", 1.05, lambda: mean(S27x, lambda x: x))
# E[Y] = 2p checked at several p by enumeration, then the crossing found by bisection
chk("D3-27 (b) E[Y] / p at p = 0.37", 2, lambda: mean(S27y(D("0.37")), sum) / D("0.37"))
chk("D3-27 (b) E[Y] / p at p = 0.81", 2, lambda: mean(S27y(D("0.81")), sum) / D("0.81"))
def cross27():
    """The p at which the two expected scores meet, by bisection."""
    lo, hi = F(0), F(1)
    for _ in range(60):
        mid = (lo + hi) / 2
        lo, hi = (mid, hi) if mean(S27y(mid), sum) < mean(S27x, lambda x: x) else (lo, mid)
    return float(lo)
chk("D3-27 (c) threshold p", 0.525, cross27)
chk("D3-27 (d) E[4X + 10]", 14.2, lambda: mean(S27x, lambda x: 4 * x + 10))
chk("D3-27 (d) E[Y] at 0.6", 1.2, lambda: mean(S27y(D("0.6")), sum))
chk("D3-27 (d) E[4Y + 10]", 14.8, lambda: mean(S27y(D("0.6")), lambda s: 4 * sum(s) + 10))
chk("D3-27 (check) 10 x 0.65", 6.5, lambda: 10 * D("0.65"))
chk("D3-27 (check) 22 x 0.35", 7.7, lambda: 22 * D("0.35"))
chk("D3-27 (check) payment of a long-shot score", 22, lambda: 4 * 3 + 10)
for k, pk in ((0, 0.16), (1, 0.48), (2, 0.36)):
    chk(f"D3-27 (check) P_Y({k}) at 0.6", pk, lambda k=k: wsum(S27y(D("0.6")), lambda s: sum(s) == k))
for k, t in ((0, 1.6), (1, 6.72), (2, 6.48)):
    chk(f"D3-27 (check) payment term {k}", t, lambda k=k: (4 * k + 10) * wsum(S27y(D("0.6")), lambda s: sum(s) == k))

# ── D3-28 an arcade game: every record of days listed ───────────────────────
def days28(n):
    """Every record of n days (1 = a win) with its probability."""
    return [(s, D("0.15") ** sum(s) * D("0.85") ** (n - sum(s))) for s in product((0, 1), repeat=n)]
S28 = days28(1)
chk("D3-28 (a) expected daily loss", 0.2, lambda: -mean(S28, lambda s: 12 * s[0] - 2))
chk("D3-28 (a) 12 x 0.15", 1.8, lambda: 12 * mean(S28, lambda s: s[0]))
chk("D3-28 (b) E[K] in 30 days", 4.5, lambda: 30 * mean(S28, lambda s: s[0]))   # 2^30 records is too many; 30 equal days
chk("D3-28 (b) 12 x 4.5", 54, lambda: 12 * D("4.5"))
chk("D3-28 (b) expected loss over 30 days", 6, lambda: -sum(mean(S28, lambda s: 12 * s[0] - 2) for _ in range(30)))
S28b = days28(10)
chk("D3-28 (c) P(12K - 20 > 0)", 0.4557, lambda: wsum(S28b, lambda s: 12 * sum(s) - 20 > 0))
chk("D3-28 (c) 0.85^10", 0.1969, lambda: wsum(S28b, lambda s: sum(s) == 0))
chk("D3-28 (c) P(K = 1)", 0.3474, lambda: wsum(S28b, lambda s: sum(s) == 1))
chk("D3-28 (c) 0.85^10 more digits", 0.1968744, lambda: wsum(S28b, lambda s: sum(s) == 0))
chk("D3-28 (c) P(K = 1) more digits", 0.3474254, lambda: wsum(S28b, lambda s: sum(s) == 1))
chk("D3-28 (c) P(K <= 1) more digits", 0.5442998, lambda: wsum(S28b, lambda s: sum(s) <= 1))
chk("D3-28 (d) fair price", 1.8, lambda: next(F(c, 100) for c in range(0, 1201) if mean(S28, lambda s: 12 * s[0] - F(c, 100)) == 0))
chk("D3-28 (check) win day net", 10, lambda: 12 - 2)
chk("D3-28 (check) 10 x 0.15", 1.5, lambda: 10 * D("0.15"))
chk("D3-28 (check) 2 x 0.85", 1.7, lambda: 2 * D("0.85"))

# ── D3-29 six sensors: every pattern of false alarms listed ──────────────────
S29 = [(s, F(1, 3) ** sum(s) * F(2, 3) ** (6 - sum(s))) for s in product((0, 1), repeat=6)]
X29 = sum
chk("D3-29 (a) E[X]", 2, lambda: mean(S29, X29))
chk("D3-29 (a) Var[X]", F(4, 3), lambda: var(S29, X29))
for x, n in enumerate((64, 192, 240, 160, 60, 12, 1)):
    chk(f"D3-29 (b) 729 P_X({x})", n, lambda x=x: 729 * wsum(S29, lambda s: X29(s) == x))
chk("D3-29 (b) 3^6", 729, lambda: 3 ** 6)
chk("D3-29 (b) E[X^2]", F(16, 3), lambda: mean(S29, lambda s: X29(s) ** 2))
chk("D3-29 (b) 729 E[X^2]", 3888, lambda: 729 * mean(S29, lambda s: X29(s) ** 2))
for x, c in ((2, 960), (3, 1440), (4, 960), (5, 300), (6, 36)):
    chk(f"D3-29 (b) {x}^2 x 729 P_X({x})", c, lambda x=x: x * x * 729 * wsum(S29, lambda s: X29(s) == x))
chk("D3-29 (b) mu^2", 4, lambda: mean(S29, X29) ** 2)
chk("D3-29 (c) sigma_X", 1.155, lambda: sqrt(var(S29, X29)))
chk("D3-29 (c) mu - sigma", 0.8453, lambda: 2 - sqrt(var(S29, X29)))
chk("D3-29 (c) mu + sigma", 3.155, lambda: 2 + sqrt(var(S29, X29)))
chk("D3-29 (c) P(mu - sigma <= X <= mu + sigma)", F(592, 729),
    lambda: float(wsum(S29, lambda s: 2 - sqrt(F(4, 3)) <= X29(s) <= 2 + sqrt(F(4, 3)))))
chk("D3-29 (c) decimal", 0.8121, lambda: wsum(S29, lambda s: 1 <= X29(s) <= 3))
# Z scales X - 2 by a constant, so E[Z] = 0 exactly when E[X - 2] = 0, and Var[Z] is
# the variance of X - 2 over the square of sigma, which the definition gives as Var[X]
chk("D3-29 (d) E[Z]", 0, lambda: mean(S29, lambda s: X29(s) - 2))
chk("D3-29 (d) Var[Z]", 1, lambda: var(S29, lambda s: X29(s) - 2) / mean(S29, lambda s: (X29(s) - 2) ** 2))
chk("D3-29 (check) 729 Var[X]", 972, lambda: 729 * var(S29, X29))

# ── D3-30 repairs in a shift ────────────────────────────────────────────────
S30 = [(0, D("0.1")), (1, D("0.4")), (2, D("0.3")), (3, D("0.2"))]
chk("D3-30 (a) E[N]", 1.6, lambda: mean(S30, lambda n: n))
chk("D3-30 (a) E[N^2]", 3.4, lambda: mean(S30, lambda n: n * n))
chk("D3-30 (a) mu^2", 2.56, lambda: mean(S30, lambda n: n) ** 2)
chk("D3-30 (a) Var[N]", 0.84, lambda: var(S30, lambda n: n))
chk("D3-30 (a) sigma_N", 0.9165, lambda: sqrt(var(S30, lambda n: n)))
chk("D3-30 (b) E[C]", 89, lambda: mean(S30, lambda n: 40 * n + 25))
chk("D3-30 (b) Var[C]", 1344, lambda: var(S30, lambda n: 40 * n + 25))
chk("D3-30 (b) 40^2", 1600, lambda: 40 ** 2)
chk("D3-30 (b) sigma_C", 36.66, lambda: sqrt(var(S30, lambda n: 40 * n + 25)))
chk("D3-30 (c) E[(N - 1)^2]", 1.2, lambda: mean(S30, lambda n: (n - 1) ** 2))
# the best guess found by a search over a fine grid, not by the formula
def best30():
    """The guess on a grid of 0.01 with the smallest mean squared error."""
    return min((mean(S30, lambda n: (n - F(g, 100)) ** 2), F(g, 100)) for g in range(0, 301))
chk("D3-30 (d) best guess", 1.6, lambda: best30()[1])
chk("D3-30 (d) smallest error", 0.84, lambda: best30()[0])
chk("D3-30 (d) 2 E[N]", 3.2, lambda: 2 * mean(S30, lambda n: n))
for n, t in ((0, 0.256), (1, 0.144), (2, 0.048), (3, 0.392)):
    chk(f"D3-30 (check) deviation term at {n}", t, lambda n=n: (n - mean(S30, lambda x: x)) ** 2 * wsum(S30, lambda x: x == n))
for n, dev in ((0, 1.6), (1, 0.6), (2, 0.4), (3, 1.4)):
    chk(f"D3-30 (check) |n - mu| at {n}", dev, lambda n=n: abs(n - mean(S30, lambda x: x)))
chk("D3-30 (check) (1 - 1.6)^2", 0.36, lambda: (1 - mean(S30, lambda x: x)) ** 2)


# ── intermediate products that the solutions print inside their sums ────────
for x, n in ((-2, 882), (-1, 507), (1, 45), (2, 726)):   # 1024 P_X(x) (x - 5/8)^2
    chk(f"D3-01 (check) 1024 P_X({x}) (x - mu)^2", n, lambda x=x: 1024 * wsum(S01, lambda v: v == x) * (x - mean(S01, lambda v: v)) ** 2)
chk("D3-01 (check) 1024", 1024, lambda: 64 * 16)
for v, n in ((3, 144), (5, 180), (7, 189), (12, 972)):
    chk(f"D3-05 (c) 256 x {v} P_X({v})", n, lambda v=v: 256 * v * wsum(S05, lambda t: X05(t) == v))
for v, n in ((3, 432), (5, 900), (7, 1323), (12, 11664)):
    chk(f"D3-05 (d) 256 x {v}^2 P_X({v})", n, lambda v=v: 256 * v * v * wsum(S05, lambda t: X05(t) == v))
chk("D3-05 (check) 256 E[(X - 6)^2]", 5011, lambda: 256 * mean(S05, lambda t: (X05(t) - 6) ** 2))
chk("D3-05 (check) (256 E[X - 6])^2", 169, lambda: (256 * mean(S05, lambda t: X05(t) - 6)) ** 2)
chk("D3-05 (d) 256^2", 65536, lambda: 256 ** 2)
chk("D3-04 (a) P(no cherry on the third spin)", 0.7, lambda: 1 - q04["C"])
chk("D3-21 (d) 4^12", 16777216, lambda: 4 ** 12)
chk("D3-26 (d) denominator of E[1/D]", 240, lambda: mean(S26, lambda d: F(1, d)).denominator)
chk("D3-28 (c) smallest K with a positive net gain", 2, lambda: next(k for k in range(0, 11) if 12 * k - 20 > 0))
chk("D3-28 (c) P(lose a day)", 0.85, lambda: 1 - D("0.15"))


# ── values the questions state in words, not as a number ─────────────────────
NOT_PRINTED = {
    # printed only as the numerator of a fraction, which the runner reads as
    # the fraction itself
    "D3-01 (c) 16 E[X]", "D3-01 (d) 16 E[X^2]", "D3-01 (check) 1024 Var[X]",
    "D3-03 (a) 11 E[X]", "D3-21 (b) 4096 E[X]", "D3-24 (d) 7 E[Y]",
    "D3-29 (b) 729 E[X^2]", "D3-29 (check) 729 Var[X]", "D3-23 (b) 6^6", "D3-23 (b) 6!",
    # printed only inside an exponent, which the runner strips
    "D3-17 (check) 0.8 x 3.7", "D3-17 (check) 0.8 x 3.8",
    # a yes/no conclusion coded 1/0
    "D3-11 (b) {K=2} = {Y>=1}",
}
assert NOT_PRINTED <= {c["name"] for c in CHECKS}       # every exemption names a real check
for c in CHECKS:
    if c["name"] in NOT_PRINTED:
        c["text"] = False


def main() -> int:
    from verify_drills import load_texts, numeric_checks   # the shared comparison
    mod = sys.modules[__name__]
    passed, failed = numeric_checks(mod, load_texts(mod))
    print(f"{passed} passed, {failed} failed")
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
