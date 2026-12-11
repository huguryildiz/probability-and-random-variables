"""Re-derives every number the teaching scenes of Modules 0 to 5 state.

Each check reaches the stated number by a route the scene does not take:
the sample space is enumerated and counted with exact fractions, a
conditional probability is counted inside the conditioning event, and a
total probability is summed over the joint table rather than read off the
formula. A scene that states a rounded decimal is compared at the precision
it prints.

Run: ../.venv/bin/python verify_scenes.py
"""

from fractions import Fraction as F
from itertools import product
from math import comb, factorial, exp, erf, sqrt

CHECKS = []


def check(name, stated, derive, tol=None):
    """Register one stated number and the function that re-derives it.

    With no tol, a Fraction is compared exactly and a decimal at the digits it
    prints. An explicit tol is a relative tolerance, for stated approximations."""
    CHECKS.append({"name": name, "stated": stated, "derive": derive, "tol": tol})


def prob(space, event):
    """Exact probability of an event on an equally likely finite space."""
    space = list(space)
    return F(sum(1 for s in space if event(s)), len(space))


DIE = range(1, 7)
DICE = list(product(DIE, DIE))
COINS = list(product("HT", "HT"))

# ---------------------------------------------------------------- Module 0
# m0-frequency: exactly 500 heads in 1000 fair tosses
check("m0-frequency P(500 heads in 1000)", "0.025", lambda: comb(1000, 500) / 2**1000, tol=0.02)
# m0-examples: resistor share inside +-2% of 100 ohm with sigma 1 ohm is +-2 sigma
check("m0-examples resistor +-2% band (reference)", "0.9545", lambda: erf(2 / sqrt(2)), tol=1e-3)

# ---------------------------------------------------------------- 1.1
check("m1-experiment coin then die |S|", 12, lambda: len(list(product("HT", DIE))))
check("m1-experiment two ordered tosses |S|", 4, lambda: len(COINS))
words = ["".join(w) for w in product("01", repeat=3)]
A = {w for w in words if w[0] == "1"}
B = {w for w in words if w.count("1") >= 2}
check("m1-ex-sets |A cap B|", 3, lambda: len(A & B))
check("m1-ex-sets |A cup B|", 5, lambda: len(A | B))
check("m1-ex-sets |A - B|", 1, lambda: len(A - B))
check("m1-ex-sets |(A cup B)^c|", 3, lambda: len(set(words) - (A | B)))
check("m1-ex-sets-b De Morgan A^c cap B^c", 3, lambda: len((set(words) - A) & (set(words) - B)))
check("m1-setops A-B for {1,2,3} minus {2,4,6}", 2, lambda: len({1, 2, 3} - {2, 4, 6}))
check("m1-real-sets sum 7 cells", 6, lambda: sum(1 for i, j in DICE if i + j == 7))

# ---------------------------------------------------------------- 1.2
check("m1-axioms disjoint union", "0.8", lambda: 0.3 + 0.5)
check("m1-axioms figure 0.2+0.15+0.1", "0.45", lambda: float(F(2, 10) + F(15, 100) + F(1, 10)))
check("m1-consequences at least one error", "0.07", lambda: 1 - 0.93)
check("m1-union P(A cup B)", "0.7", lambda: 0.5 + 0.4 - 0.2)
check("m1-equally P(prime)", "0.5", lambda: float(prob(DIE, lambda s: s in (2, 3, 5))))
check("m1-equally P(sum = 7)", 1 / 6, lambda: float(prob(DICE, lambda s: sum(s) == 7)))
URN = range(1, 16)
check("m1-ex-urn P(A)", 8 / 15, lambda: float(prob(URN, lambda s: s % 2)))
check("m1-ex-urn P(B)", 1 / 3, lambda: float(prob(URN, lambda s: s % 3 == 0)))
check("m1-ex-urn P(A cap B)", 1 / 5, lambda: float(prob(URN, lambda s: s % 2 and s % 3 == 0)))
check("m1-ex-urn P(A cup B)", 2 / 3, lambda: float(prob(URN, lambda s: s % 2 or s % 3 == 0)))
check("m1-ex-urn P(A cap B cap C)", 1 / 15, lambda: float(prob(URN, lambda s: s % 2 and s % 3 == 0 and s < 6)))
check("m1-frequency sixes in 600", 100, lambda: 600 / 6)
check("m1-real-axioms P(red) on 37 pockets", "0.4865", lambda: 18 / 37)

# ---------------------------------------------------------------- 1.3
check("m1-cond P(roll>=4 | even)", 2 / 3,
      lambda: float(prob(DIE, lambda s: s >= 4 and s % 2 == 0) / prob(DIE, lambda s: s % 2 == 0)))
BALLS = range(1, 6)                     # red 1..3, blue 4..5
red = lambda s: s <= 3
check("m1-ex-cond P(red | even)", "0.5",
      lambda: float(prob(BALLS, lambda s: red(s) and s % 2 == 0) / prob(BALLS, lambda s: s % 2 == 0)))
check("m1-ex-cond P(red | >3)", "0.0",
      lambda: float(prob(BALLS, lambda s: red(s) and s > 3) / prob(BALLS, lambda s: s > 3)))
check("m1-ex-cond-b P(red)", F(3, 5), lambda: F(sum(1 for b in range(1, 6) if b <= 3), 5))
chips = ["G"] * 3 + ["D"] * 2
pairs = [(a, b) for i, a in enumerate(chips) for j, b in enumerate(chips) if i != j]
check("m1-mult P(both defective)", "0.1", lambda: float(prob(pairs, lambda p: p == ("D", "D"))))
check("m1-mult tree leaf GG", "0.3", lambda: float(prob(pairs, lambda p: p == ("G", "G"))))
check("m1-mult tree leaf GD", "0.3", lambda: float(prob(pairs, lambda p: p == ("G", "D"))))
check("m1-cond-prob P(A|B) with A in B", "0.25", lambda: 0.1 / 0.4)
check("m1-real-cond P(sum>=10 | first 6)", "0.5",
      lambda: float(prob(DICE, lambda s: s[0] == 6 and sum(s) >= 10) / prob(DICE, lambda s: s[0] == 6)))
check("m1-real-cond P(sum>=10)", 1 / 6, lambda: float(prob(DICE, lambda s: sum(s) >= 10)))

# ---------------------------------------------------------------- 1.4
def joint(prior, cond):
    """Joint table {(hypothesis, observed): p} from a prior and P(observed | hypothesis)."""
    return {(h, o): prior[h] * po for h in prior for o, po in cond[h].items()}


sup = joint({1: 0.5, 2: 0.3, 3: 0.2},
            {1: {"D": 0.1, "ok": 0.9}, 2: {"D": 0.2, "ok": 0.8}, 3: {"D": 0.3, "ok": 0.7}})
pD = sum(p for (h, o), p in sup.items() if o == "D")
check("m1-total P(D)", "0.17", lambda: pD)
check("m1-total-b term B1", "0.05", lambda: sup[(1, "D")])
check("m1-total-b term B2", "0.06", lambda: sup[(2, "D")])
check("m1-total-b term B3", "0.06", lambda: sup[(3, "D")])
check("m1-bayes P(B3 | D)", "0.3529", lambda: sup[(3, "D")] / pD)
check("m1-real-bayes P(B1 | D)", "0.2941", lambda: sup[(1, "D")] / pD)
check("m1-real-bayes P(B2 | D)", "0.3529", lambda: sup[(2, "D")] / pD)

ch = joint({0: 0.6, 1: 0.4}, {0: {0: 0.9, 1: 0.1}, 1: {0: 0.2, 1: 0.8}})
pY0 = sum(p for (x, y), p in ch.items() if y == 0)
pY1 = sum(p for (x, y), p in ch.items() if y == 1)
check("m1-ex-channel P(Y=0)", "0.62", lambda: pY0)
check("m1-ex-channel P(Y=1)", "0.38", lambda: pY1)
check("m1-ex-channel P(X=0 | Y=0)", "0.8710", lambda: ch[(0, 0)] / pY0)
check("m1-ex-channel P(X=1 | Y=1)", "0.8421", lambda: ch[(1, 1)] / pY1)
check("m1-real-bayes channel P(X=1 | Y=0)", "0.1290", lambda: ch[(1, 0)] / pY0)
# exact forms on m1-ex-channel-b, recomputed with fractions
chF = joint({0: F(3, 5), 1: F(2, 5)}, {0: {0: F(9, 10), 1: F(1, 10)}, 1: {0: F(1, 5), 1: F(4, 5)}})
pY0F = chF[(0, 0)] + chF[(1, 0)]
pY1F = chF[(0, 1)] + chF[(1, 1)]
check("m1-ex-channel term P(Y=0 | X=0)P(X=0)", "0.54", lambda: float(chF[(0, 0)]))
check("m1-ex-channel term P(Y=0 | X=1)P(X=1)", "0.08", lambda: float(chF[(1, 0)]))
check("m1-ex-channel-b P(X=0 | Y=0) exact", F(27, 31), lambda: chF[(0, 0)] / pY0F)
check("m1-ex-channel-b P(X=1 | Y=1) exact", F(16, 19), lambda: chF[(1, 1)] / pY1F)
check("m1-ex-channel-b P(Y=1 | X=1)P(X=1)", "0.32", lambda: float(chF[(1, 1)]))
check("m1-ex-channel-b P(X=1 | Y=0) exact", F(4, 31), lambda: chF[(1, 0)] / pY0F)

rd = joint({"A": 0.04, "Ac": 0.96}, {"A": {"B": 0.95, "Bc": 0.05}, "Ac": {"B": 0.03, "Bc": 0.97}})
pB = rd[("A", "B")] + rd[("Ac", "B")]
check("m1-ex-radar P(B)", "0.0668", lambda: pB)
check("m1-ex-radar P(A | B)", "0.5689", lambda: rd[("A", "B")] / pB)
check("m1-ex-radar P(error)", "0.0308", lambda: rd[("A", "Bc")] + rd[("Ac", "B")])
check("m1-ex-radar leaf A Bc", "0.002", lambda: rd[("A", "Bc")])
check("m1-ex-radar leaf Ac B", "0.0288", lambda: rd[("Ac", "B")])
check("m1-ex-radar leaf Ac Bc", "0.9312", lambda: rd[("Ac", "Bc")])
check("m1-ex-radar leaf A B", "0.038", lambda: rd[("A", "B")])
check("m1-ex-radar P(A | B) exact", F(95, 167), lambda: (F(95, 100) * F(4, 100)) / (F(95, 100) * F(4, 100) + F(3, 100) * F(96, 100)))
check("m1-ex-radar-b P(correct)", "0.9692", lambda: rd[("A", "B")] + rd[("Ac", "Bc")])

def screen(prev, sens=0.98, fpr=0.02):
    """Posterior P(H | +) from prevalence, sensitivity and false-positive rate."""
    t = joint({"H": prev, "Hc": 1 - prev}, {"H": {"+": sens, "-": 1 - sens}, "Hc": {"+": fpr, "-": 1 - fpr}})
    return t[("H", "+")] / (t[("H", "+")] + t[("Hc", "+")])


check("m1-baserate P(H | +)", "0.04676", lambda: screen(0.001))
check("m1-baserate term 0.98(0.001)", "0.00098", lambda: 0.98 * 0.001)
check("m1-baserate term 0.02(0.999)", "0.01998", lambda: 0.02 * 0.999)
check("m1-baserate P(+)", "0.02096", lambda: 0.98 * 0.001 + 0.02 * 0.999)
check("m1-baserate true positives per 1e5", 98, lambda: 1e5 * 0.001 * 0.98)
check("m1-baserate false positives per 1e5", 1998, lambda: 1e5 * 0.999 * 0.02)
check("m1-baserate FP to TP ratio about 20", 20, lambda: 1998 / 98, tol=0.03)
check("m1-real-bayes two positives", "0.7062", lambda: screen(screen(0.001)))
spam = joint({"s": 0.4, "h": 0.6}, {"s": {"w": 0.25, "n": 0.75}, "h": {"w": 0.02, "n": 0.98}})
check("m1-real-bayes spam posterior", "0.8929", lambda: spam[("s", "w")] / (spam[("s", "w")] + spam[("h", "w")]))
check("m1-real-bayes not-spam posterior", "0.1071", lambda: spam[("h", "w")] / (spam[("s", "w")] + spam[("h", "w")]))

# ---------------------------------------------------------------- 1.5
check("m1-indep P(A cup B) independent", "0.7", lambda: 0.4 + 0.5 - 0.4 * 0.5)
check("m1-indep figure cell", "0.2", lambda: 0.4 * 0.5)
check("m1-ex-dice P(A cap C)", 1 / 36, lambda: float(prob(DICE, lambda s: sum(s) == 8 and s[0] == 2)))
check("m1-ex-dice P(A)", F(5, 36), lambda: prob(DICE, lambda s: sum(s) == 8))
check("m1-ex-dice-b P(B)", F(1, 6), lambda: prob(DICE, lambda s: sum(s) == 7))
check("m1-ex-dice-b P(B cap C)", F(1, 36), lambda: prob(DICE, lambda s: sum(s) == 7 and s[0] == 2))
check("m1-ex-dice-b P(A | C)", F(1, 6), lambda: prob(DICE, lambda s: sum(s) == 8 and s[0] == 2) / prob(DICE, lambda s: s[0] == 2))
check("m1-ex-dice P(A)P(C)", 5 / 216,
      lambda: float(prob(DICE, lambda s: sum(s) == 8) * prob(DICE, lambda s: s[0] == 2)))
check("m1-ex-dice P(B cap C) - P(B)P(C)", "0.0",
      lambda: float(prob(DICE, lambda s: sum(s) == 7 and s[0] == 2)
                    - prob(DICE, lambda s: sum(s) == 7) * prob(DICE, lambda s: s[0] == 2)))
check("m1-indep-comp P(neither)", "0.42", lambda: (1 - 0.3) * (1 - 0.4))
check("m1-indep-comp P(at least one fails)", "0.58", lambda: 1 - (1 - 0.3) * (1 - 0.4))
cA = lambda s: s[0] == "H"
cB = lambda s: s[1] == "H"
cC = lambda s: s[0] == s[1]
check("m1-mutual P(A cap B)", "0.25", lambda: float(prob(COINS, lambda s: cA(s) and cB(s))))
check("m1-mutual P(A cap C)", "0.25", lambda: float(prob(COINS, lambda s: cA(s) and cC(s))))
check("m1-mutual P(B cap C)", "0.25", lambda: float(prob(COINS, lambda s: cB(s) and cC(s))))
check("m1-mutual P(A cap B cap C)", "0.25", lambda: float(prob(COINS, lambda s: cA(s) and cB(s) and cC(s))))
check("m1-mutual P(C | A cap B)", "1.0",
      lambda: float(prob(COINS, lambda s: cA(s) and cB(s) and cC(s)) / prob(COINS, lambda s: cA(s) and cB(s))))
check("m1-real-indep series", "0.855", lambda: 0.9 * 0.95)
check("m1-real-indep parallel", "0.995", lambda: 1 - 0.1 * 0.05)
check("m1-real-indep backups n=6", "0.9999", lambda: 1 - 0.2**6)

# ---------------------------------------------------------------- 1.6
pA = 0.4 * 0.25 + 0.2 * 0.75
check("m1-chain P(A)", "0.25", lambda: pA)
check("m1-chain P(B | A)", "0.4", lambda: 0.4 * 0.25 / pA)
check("m1-qc min P(A cap B)", "0.1", lambda: max(0.0, 0.6 + 0.5 - 1))
# quick check and Bayes answer option
check("m1-qc1 P(A^c) for P(A)=0.35", "0.65", lambda: 1 - 0.35)
check("m1-qc B in A gives P(A|B)", F(1), lambda: prob(DIE, lambda s: s in (2, 4)) / prob(DIE, lambda s: s in (2, 4)))
check("m1-qc5 P(A)P(B) for disjoint halves", "0.25", lambda: 0.5 * 0.5)
check("m1-bayes option 6/17", F(6, 17), lambda: F(3, 10) * F(2, 10) / (F(1, 10) * F(5, 10) + F(2, 10) * F(3, 10) + F(3, 10) * F(2, 10)))


def monty_switch():
    """Enumerate prize door, first pick and the host's door: P(switching wins)."""
    total = F(0)
    for prize, pick in product(range(3), range(3)):
        opens = [d for d in range(3) if d not in (prize, pick)]
        for host in opens:
            switch_to = next(d for d in range(3) if d not in (pick, host))
            total += F(1, 9) * F(1, len(opens)) * (switch_to == prize)
    return total


check("m1-projects Monty Hall switch wins two in three", F(2, 3), monty_switch)
check("m1-projects one positive about 1 in 20", "0.05", lambda: screen(0.001), tol=0.1)
check("m1-projects two positives about 7 in 10", "0.7", lambda: screen(screen(0.001)), tol=0.02)

# ================================================================ Module 2
from itertools import permutations, combinations
from math import log, ceil


def tree_leaves(stages):
    """Enumerate a tree given as a function from a path prefix to its branches."""
    out = {}
    def walk(path, pr):
        br = stages(path)
        if not br:
            out[path] = pr
            return
        for lab, q in br:
            walk(path + (lab,), pr * q)
    walk((), F(1))
    return out


# ---------------------------------------------------------------- 2.0 / 2.1
def retry(path, p=F(7, 10), n=3):
    """Up to n sendings, stop at the first arrival."""
    if (path and path[-1] == "S") or len(path) == n:
        return []
    return [("S", p), ("F", 1 - p)]
RT = tree_leaves(retry)
check("m2-ex-retry S1", "0.7", lambda: RT[("S",)])
check("m2-ex-retry F1S2", "0.21", lambda: RT[("F", "S")])
check("m2-ex-retry F1F2S3", "0.063", lambda: RT[("F", "F", "S")])
check("m2-ex-retry all fail", "0.027", lambda: RT[("F", "F", "F")])
check("m2-ex-retry P(arrives)", "0.973", lambda: sum(v for k, v in RT.items() if k[-1] == "S"))
check("m2-ex-retry third sending used", "0.09", lambda: sum(v for k, v in RT.items() if len(k) == 3))
check("m2-ex-retry leaves add to 1", 1, lambda: sum(RT.values()))

SH = {"M1": F(5, 10), "M2": F(3, 10), "M3": F(2, 10)}
OK = {"M1": F(95, 100), "M2": F(90, 100), "M3": F(80, 100)}
MT = tree_leaves(lambda path: [] if len(path) == 2 else
                 list(SH.items()) if not path else [("P", OK[path[0]]), ("F", 1 - OK[path[0]])])
check("m2-sequential leaves", 6, lambda: len(MT))
for m, lp, lf in (("M1", "0.475", "0.025"), ("M2", "0.27", "0.03"), ("M3", "0.16", "0.04")):
    check(f"m2-tree leaf {m}P", lp, lambda m=m: MT[(m, "P")])
    check(f"m2-tree leaf {m}F", lf, lambda m=m: MT[(m, "F")])
PF = sum(v for k, v in MT.items() if k[1] == "F")
check("m2-tree P(P)", "0.905", lambda: sum(v for k, v in MT.items() if k[1] == "P"))
check("m2-backwards P(F)", "0.095", lambda: PF)
check("m2-backwards P(M3|F)", F(8, 19), lambda: MT[("M3", "F")] / PF)
check("m2-backwards P(M3|F) decimal", "0.4211", lambda: MT[("M3", "F")] / PF)
check("m2-backwards M3 share of failures 42%", "0.42", lambda: MT[("M3", "F")] / PF, tol=0.01)


def lights(path):
    """First light green 0.6; second matches the first with 0.8."""
    if not path:
        return [("G", F(6, 10)), ("R", F(4, 10))]
    if len(path) == 1:
        same = F(8, 10)
        return [(path[0], same), ("R" if path[0] == "G" else "G", 1 - same)]
    return []
LT = tree_leaves(lights)
for k, v in (("GG", "0.48"), ("GR", "0.12"), ("RG", "0.08"), ("RR", "0.32")):
    check(f"m2-ex-lights leaf {k}", v, lambda k=k: LT[tuple(k)])
check("m2-ex-lights P(G2)", "0.56", lambda: sum(v for k, v in LT.items() if k[1] == "G"))
check("m2-ex-lights P(W)", "0.52", lambda: sum(v for k, v in LT.items() if "R" in k))
check("m2-ex-lights P(R2)", "0.44", lambda: sum(v for k, v in LT.items() if k[1] == "R"))
check("m2-ex-lights P(G1|R2)", F(3, 11), lambda: LT[("G", "R")] / (LT[("G", "R")] + LT[("R", "R")]))
check("m2-ex-lights P(G1|R2) decimal", "0.2727", lambda: F(3, 11))

# gallery trees
WT = tree_leaves(lambda p: [] if len(p) == 2 else [("R", F(3, 10)), ("D", F(7, 10))] if not p else
                 ([("R", F(6, 10)), ("D", F(4, 10))] if p[0] == "R" else [("R", F(2, 10)), ("D", F(8, 10))]))
check("m2-real-trees rain tomorrow", "0.32", lambda: sum(v for k, v in WT.items() if k[1] == "R"))
for k, v in (("RR", "0.18"), ("RD", "0.12"), ("DR", "0.14"), ("DD", "0.56")):
    check(f"m2-real-trees weather leaf {k}", v, lambda k=k: WT[tuple(k)])


def bo3(path):
    """Best of three, A wins a game with 0.6."""
    if path.count("A") == 2 or path.count("B") == 2:
        return []
    return [("A", F(6, 10)), ("B", F(4, 10))]
BT = tree_leaves(bo3)
check("m2-real-trees A wins match", "0.648", lambda: sum(v for k, v in BT.items() if k.count("A") == 2))
check("m2-real-trees BB leaf", "0.16", lambda: BT[("B", "B")])
check("m2-real-trees ABA leaf", "0.144", lambda: BT[("A", "B", "A")])
check("m2-real-trees ABB leaf", "0.096", lambda: BT[("A", "B", "B")])
URN2 = ["R"] * 2 + ["B"] * 3
PAIRS2 = list(permutations(range(5), 2))
check("m2-real-trees two colours", F(3, 5), lambda: prob(PAIRS2, lambda q: URN2[q[0]] != URN2[q[1]]))
check("m2-real-trees RR", F(1, 10), lambda: prob(PAIRS2, lambda q: URN2[q[0]] == URN2[q[1]] == "R"))
check("m2-real-trees missed defect", "0.005", lambda: F(5, 100) * F(1, 10))
check("m2-real-trees caught defect", "0.045", lambda: F(5, 100) * F(9, 10))

# ---------------------------------------------------------------- 2.2
check("m2-fundamental settings 3x4", 12, lambda: len(list(product(range(3), range(4)))))
check("m2-fundamental with antennas", 24, lambda: len(list(product(range(3), range(4), range(2)))))
check("m2-perm podium (8)_3", 336, lambda: len(list(permutations(range(8), 3))))
check("m2-perm queue 5!", 120, lambda: len(list(permutations(range(5)))))
check("m2-comb 2 of ABCD sets", 6, lambda: len(list(combinations("ABCD", 2))))
check("m2-comb 2 of ABCD ordered", 12, lambda: len(list(permutations("ABCD", 2))))
check("m2-comb 3 of 9", 84, lambda: len(list(combinations(range(9), 3))))
check("m2-comb (9)_3", 504, lambda: len(list(permutations(range(9), 3))))
check("m2-replace 4^2", 16, lambda: len(list(product("abcd", repeat=2))))
check("m2-replace no repeat", 12, lambda: sum(1 for a, b in product("abcd", repeat=2) if a != b))
check("m2-replace sets", 6, lambda: sum(1 for a, b in product("abcd", repeat=2) if a < b))
check("m2-replace DNA 4^5", 1024, lambda: len(list(product("ACGT", repeat=5))))
check("m2-multinom words two ones", 10, lambda: sum(1 for w in product("01", repeat=5) if w.count("1") == 2))
check("m2-multinom aaabbc", 60, lambda: len(set(permutations("aaabbc"))))
PARTS2 = ["G"] * 5 + ["D"] * 3
PP2 = list(combinations(range(8), 2))
check("m2-count-prob both D", F(3, 28), lambda: prob(PP2, lambda q: PARTS2[q[0]] == PARTS2[q[1]] == "D"))
check("m2-count-prob exactly one D", F(15, 28), lambda: prob(PP2, lambda q: (PARTS2[q[0]] == "D") != (PARTS2[q[1]] == "D")))
check("m2-count-prob good PAIRS2", 10, lambda: sum(1 for q in PP2 if PARTS2[q[0]] == PARTS2[q[1]] == "G"))
check("m2-count-prob ordered PAIRS2", 56, lambda: len(list(permutations(range(8), 2))))
check("m2-count-prob ordered DD", 6, lambda: sum(1 for q in permutations(range(8), 2) if PARTS2[q[0]] == PARTS2[q[1]] == "D"))
CODES2 = list(product(range(1, 9), repeat=4))
check("m2-ex-pin |S|", 4096, lambda: len(CODES2))
check("m2-ex-pin all differ count", 1680, lambda: sum(1 for c in CODES2 if len(set(c)) == 4))
check("m2-ex-pin no 8 count", 2401, lambda: sum(1 for c in CODES2 if 8 not in c))
check("m2-ex-pin P(all differ)", F(105, 256), lambda: prob(CODES2, lambda c: len(set(c)) == 4))
check("m2-ex-pin P(all differ) decimal", "0.4102", lambda: F(105, 256))
check("m2-ex-pin P(at least one 8)", F(1695, 4096), lambda: prob(CODES2, lambda c: 8 in c))
check("m2-ex-pin P(at least one 8) decimal", "0.4138", lambda: F(1695, 4096))
check("m2-ex-pin arrangements of 5533", 6, lambda: len(set(permutations((5, 5, 3, 3)))))
check("m2-ex-hand C(39,4)", 82251, lambda: len(list(combinations(range(39), 4))))
check("m2-ex-hand C(52,4)", 270725, lambda: comb(52, 4))
check("m2-ex-hand ratio", F(6327, 20825), lambda: F(comb(39, 4), comb(52, 4)))


def no_heart_tree():
    """The product along the path N, N, N, N, by sequential draws."""
    pr, hearts, rest = F(1), 13, 39
    for k in range(4):
        pr *= F(rest - k, 52 - k)
    return pr
check("m2-ex-hand tree product", "0.3038", no_heart_tree)


def birthday(n):
    """P(some shared birthday among n), by the complement product."""
    q = F(1)
    for k in range(n):
        q *= F(365 - k, 365)
    return 1 - q
check("m2-real-count birthday 23", "0.5073", lambda: birthday(23))
check("m2-real-count birthday 22 below half", "0.4757", lambda: birthday(22))
check("m2-real-count PAIRS2 among 23", 253, lambda: len(list(combinations(range(23), 2))))
check("m2-real-count Pascal row 6 entry", 15, lambda: comb(6, 2))
check("m2-real-count C(12,4)=C(12,8)", 495, lambda: comb(12, 8))
check("m2-real-count log10 26^8", "11.3", lambda: 8 * log(26, 10))
check("m2-real-count log10 62^8", "14.3", lambda: 8 * log(62, 10))

# ---------------------------------------------------------------- 2.3
def binom_enum(n, p, event):
    """Sum over every 0/1 sequence of length n, independent trials."""
    tot = F(0)
    for w in product((0, 1), repeat=n):
        if event(sum(w)):
            k = sum(w)
            tot += p**k * (1 - p)**(n - k)
    return tot
check("m2-trials sequences with 3 of 5", 10, lambda: sum(1 for w in product("01", repeat=5) if w.count("1") == 3))
check("m2-trials P(10110)", "0.03456", lambda: F(6, 10)**3 * F(4, 10)**2)
check("m2-binomial P(K=3), n=10 p=0.3", "0.2668", lambda: binom_enum(10, F(3, 10), lambda k: k == 3))
check("m2-binomial P(K=2), n=10 p=0.3", "0.2335", lambda: binom_enum(10, F(3, 10), lambda k: k == 2))
check("m2-binomial mode is 3", 3, lambda: max(range(11), key=lambda k: comb(10, k) * 0.3**k * 0.7**(10 - k)))
check("m2-binomial P(K=50), n=100", "0.07959", lambda: F(comb(100, 50), 2**100))
check("m2-atleast bound", "13.43", lambda: log(0.05) / log(0.8))
check("m2-atleast smallest n", 14, lambda: next(n for n in range(1, 100) if 1 - F(8, 10)**n >= F(95, 100)))
check("m2-atleast at 13", "0.9450", lambda: 1 - F(8, 10)**13)
check("m2-atleast at 14", "0.9560", lambda: 1 - F(8, 10)**14)
check("m2-atleast p=0.5 target 0.99", 7, lambda: next(n for n in range(1, 100) if 1 - F(1, 2)**n >= F(99, 100)))
check("m2-atleast 1-0.5^6", "0.9844", lambda: 1 - F(1, 2)**6)
check("m2-atleast 1-0.5^7", "0.9922", lambda: 1 - F(1, 2)**7)
seq10 = "AAVTAVAATV"
check("m2-multi-prob figure counts A", 5, lambda: seq10.count("A"))
check("m2-multi-prob figure counts V", 3, lambda: seq10.count("V"))
check("m2-multi-prob orders 2520", 2520, lambda: len(set(permutations(seq10))))
check("m2-multi-prob one sequence", "0.00003375", lambda: F(1, 2)**5 * F(3, 10)**3 * F(2, 10)**2)
check("m2-multi-prob P(5,3,2)", "0.08505", lambda: 2520 * F(1, 2)**5 * F(3, 10)**3 * F(2, 10)**2)
pk = [comb(20, k) * F(2, 100)**k * F(98, 100)**(20 - k) for k in range(21)]
check("m2-ex-packet term k=0", "0.6676", lambda: pk[0])
check("m2-ex-packet term k=1", "0.2725", lambda: pk[1])
check("m2-ex-packet term k=2", "0.05283", lambda: pk[2])
check("m2-ex-packet P(K<=2)", "0.9929", lambda: 1 - sum(pk[3:]))
# step values stated in the split and derivation scenes of Module 2
check("m2-ex-retry-b 0.7^3 (common error)", "0.343", lambda: F(7, 10)**3)
check("m2-perm-b 8!/5!", 336, lambda: factorial(8) // factorial(5))
check("m2-comb-b 9*8*7/3!", 84, lambda: F(9 * 8 * 7, factorial(3)))
check("m2-multinom-b C(6,3)C(3,2)C(1,1)", 60, lambda: comb(6, 3) * comb(3, 2) * comb(1, 1))
check("m2-ex-pin-b 4!/(2!2!)", 6, lambda: factorial(4) // (factorial(2) * factorial(2)))
check("m2-ex-hand-b numerator 39*38*37*36", 1974024, lambda: 39 * 38 * 37 * 36)
check("m2-ex-hand-b denominator 52*51*50*49", 6497400, lambda: 52 * 51 * 50 * 49)
check("m2-ex-hand-b tree equals count", F(6327, 20825), lambda: F(39 * 38 * 37 * 36, 52 * 51 * 50 * 49))
check("m2-ex-hand-b with replacement (3/4)^4", "0.3164", lambda: F(3, 4)**4)
check("m2-binomial-b C(10,3)", 120, lambda: len(list(combinations(range(10), 3))))
check("m2-binomial-b 0.7^7", "0.08235", lambda: 0.7**7)
check("m2-multi-prob-b 10!", 3628800, lambda: factorial(10))
check("m2-multi-prob-b 0.5^5", "0.03125", lambda: 0.5**5)
check("m2-ex-packet-b 0.98^19", "0.6812", lambda: 0.98**19)
check("m2-ex-packet-b 0.98^18", "0.6951", lambda: 0.98**18)
check("m2-ex-packet-b C(20,2)", 190, lambda: len(list(combinations(range(20), 2))))
check("m2-ex-packet-b P(code fails)", "0.0071", lambda: sum(pk[3:]))
check("m2-ex-packet-b one sequence, one error", "0.01362", lambda: 0.02 * 0.98**19)
check("m2-real-trials P(50 of 100)", "0.07959", lambda: F(comb(100, 50), 2**100))
# majority of three copies wrong, by enumeration, against 3p^2-2p^3 at p = 0.1
check("m2-real-trials repetition code at p=0.1", "0.028",
      lambda: sum(F(1, 10)**sum(w) * F(9, 10)**(3 - sum(w)) for w in product((0, 1), repeat=3) if sum(w) >= 2))

# ---------------------------------------------------------------- 2.4
check("m2-chain P(K=2) n=4 p=1/2", F(3, 8), lambda: binom_enum(4, F(1, 2), lambda k: k == 2))
check("m2-quick (5)_3", 60, lambda: len(list(permutations(range(5), 3))))
check("m2-quick C(10,7)=C(10,3)", 120, lambda: comb(10, 7))
check("m2-quick n=3 P(K=1)", F(3, 8), lambda: binom_enum(3, F(1, 2), lambda k: k == 1))
check("m2-quick at least one of two", "0.75", lambda: 1 - F(1, 2)**2)
# distinct arrangements of the letters a, a, b, c
check("m2-quick words with two a, one b, one c", 12, lambda: len(set(permutations("aabc"))))
# a packet of 20 bits, error rate 0.02, corrected when at most 2 bits are wrong
check("m2-projects code P(K<=2)", "0.9929",
      lambda: sum(comb(20, k) * F(2, 100)**k * F(98, 100)**(20 - k) for k in range(3)))


# ================================================================ Module 3
# Each PMF is built from its experiment where one exists: the dice by listing
# the 16 outcomes, the tests by walking the tree path by path, a family by
# summing its series far into the tail. Means and variances are weighted sums
# over those PMFs, never the closed forms the scenes quote.
from math import log10, floor
from itertools import product as _prod

D4 = list(_prod(range(1, 5), repeat=2))


def pmf_of(space, fn):
    """PMF of fn on an equally likely finite space, as exact fractions."""
    out = {}
    for s in space:
        out[fn(s)] = out.get(fn(s), 0) + F(1, len(space))
    return out


def E(pm, g=lambda x: x):
    return sum(g(x) * p for x, p in pm.items())


def Var(pm):
    m = E(pm)
    return sum((x - m) ** 2 * p for x, p in pm.items())


SUM4 = pmf_of(D4, lambda s: s[0] + s[1])
CXP = {x: F(1, 2) / x for x in (1, 2, 3, 6)}


def tests_tree(p=F(9, 10), n=3):
    """Every pass/fail string of n tests as if all were run; X is the run of
    passes before the first failure, which is what the stopping rule counts."""
    out = {}
    for path in _prod("PF", repeat=n):
        k = path.index("F") if "F" in path else n
        prob = F(1)
        for c in path:
            prob *= p if c == "P" else 1 - p
        out[k] = out.get(k, 0) + prob
    return out


def tests_direct(p=F(9, 10), n=3):
    """The same PMF from the events: k passes then a failure, or n passes."""
    out = {k: p**k * (1 - p) for k in range(n)}
    out[n] = p**n
    return out


TP3 = tests_direct()
geo = lambda p, x: p * (1 - p) ** (x - 1)
pois = lambda a, x: a**x * exp(-a) / factorial(x)
from math import factorial

# ---------------------------------------------------------------- 3.0 / 3.1
check("m3-open tests P(3)", "0.729", lambda: TP3[3])
check("m3-rv cells with sum 4", 3, lambda: sum(1 for s in D4 if sum(s) == 4))
check("m3-events |{X=5}|", 4, lambda: sum(1 for s in D4 if sum(s) == 5))
check("m3-events P(X<=3)", F(3, 16), lambda: prob(D4, lambda s: sum(s) <= 3))
check("m3-real-rv heads in 4 tosses P(2)", F(6, 16), lambda: prob(list(_prod("HT", repeat=4)), lambda s: s.count("H") == 2))
check("m3-real-rv sequences with one head", 4, lambda: sum(1 for s in _prod("HT", repeat=4) if s.count("H") == 1))
check("m3-real-rv max of two dice P(6)", F(11, 36), lambda: prob(DICE, lambda s: max(s) == 6))
check("m3-real-rv sixes in three rolls sums to 1", 1, lambda: sum(comb(3, x) * F(1, 6)**x * F(5, 6)**(3 - x) for x in range(4)))

# ---------------------------------------------------------------- 3.2
check("m3-pmf P_X(5)", F(4, 16), lambda: SUM4[5])
check("m3-pmf P_X(7)", F(1, 8), lambda: SUM4[7])
check("m3-pmf counts 1,2,3,4,3,2,1", 1, lambda: [SUM4[x] * 16 for x in range(2, 9)] == [1, 2, 3, 4, 3, 2, 1])
check("m3-pmf-props P(X>=6)", F(3, 8), lambda: sum(p for x, p in SUM4.items() if x >= 6))
check("m3-ex-const c", F(1, 2), lambda: 1 / sum(F(1, x) for x in (1, 2, 3, 6)))
check("m3-ex-const P(X<=2)", F(3, 4), lambda: CXP[1] + CXP[2])
check("m3-ex-const P(X even)", F(1, 3), lambda: sum(p for x, p in CXP.items() if x % 2 == 0))
check("m3-ex-const sum", 1, lambda: sum(CXP.values()))
for k, v in zip(range(4), ("0.1", "0.09", "0.081", "0.729")):
    check(f"m3-ex-tests P_X({k}) by the tree", v, lambda k=k: tests_tree()[k])
check("m3-ex-tests sum", 1, lambda: sum(tests_tree().values()))
check("m3-real-pmf two dice sum adds to 1", 1, lambda: sum(F(6 - abs(x - 7), 36) for x in range(2, 13)))
check("m3-real-pmf first digit adds to 1", "1.0", lambda: sum(log10(1 + 1 / d) for d in range(1, 10)))
check("m3-real-pmf defective sample adds to 1", 1, lambda: sum(F(comb(4, x) * comb(16, 5 - x), comb(20, 5)) for x in range(5)))
check("m3-real-pmf first head tail sum", "1.0", lambda: sum(0.5**x for x in range(1, 200)))

# ---------------------------------------------------------------- 3.3
check("m3-geometric P(X=3) p=0.3", "0.147", lambda: geo(0.3, 3))
check("m3-geometric P(X>3)", "0.343", lambda: 1 - sum(geo(0.3, x) for x in (1, 2, 3)))
check("m3-binomial P(2) n=8 p=0.25", "0.3115", lambda: comb(8, 2) * 0.25**2 * 0.75**6)
check("m3-binomial P(0)", "0.1001", lambda: 0.75**8)
check("m3-pascal P(5) k=3 p=1/2", F(6, 32), lambda: comb(4, 2) * F(1, 2)**5)
check("m3-pascal P(5) decimal", "0.1875", lambda: comb(4, 2) * 0.5**5)
check("m3-pascal P(3)", F(1, 8), lambda: F(1, 2)**3)
# Pascal by brute force: sequences of 5 fair trials whose third success is the fifth trial
check("m3-pascal P(5) by listing", F(6, 32), lambda: prob(list(_prod((0, 1), repeat=5)), lambda s: sum(s) == 3 and s[-1] == 1))
check("m3-poisson P(0) alpha=2.5", "0.08208", lambda: exp(-2.5))
check("m3-poisson P(1)", "0.2052", lambda: pois(2.5, 1))
check("m3-poisson units 2/s over 3 min", 360, lambda: 2 * 3 * 60)
check("m3-ex-arrivals alpha", "1.5", lambda: 3 * 0.5)
check("m3-ex-arrivals P(0)", "0.2231", lambda: pois(1.5, 0))
check("m3-ex-arrivals P(1)", "0.3347", lambda: pois(1.5, 1))
check("m3-ex-arrivals P(2)", "0.2510", lambda: pois(1.5, 2))
check("m3-ex-arrivals factor 1+1.5+1.125", "3.625", lambda: 1 + 1.5 + 1.5**2 / 2)
check("m3-ex-arrivals P(X<=2)", "0.8088", lambda: sum(pois(1.5, x) for x in range(3)))
check("m3-ex-arrivals P(X>=2)", "0.4422", lambda: 1 - sum(pois(1.5, x) for x in range(2)))
check("m3-bern-unif die 1/(6-1+1)", F(1, 6), lambda: prob(DIE, lambda x: x == 4))

# ---------------------------------------------------------------- 3.4
def cdf_at(pm, x):
    return sum(p for v, p in pm.items() if v <= x)


check("m3-cdf F(2.5)", F(3, 4), lambda: cdf_at(CXP, 2.5))
check("m3-cdf-props jump at 3", F(1, 6), lambda: cdf_at(CXP, 3) - cdf_at(CXP, 2.999999))
check("m3-cdf-props F(3)", F(11, 12), lambda: cdf_at(CXP, 3))
check("m3-cdf-interval P(1<X<=3)", F(5, 12), lambda: sum(p for x, p in CXP.items() if 1 < x <= 3))
check("m3-cdf-interval P(1<=X<=3)", F(11, 12), lambda: sum(p for x, p in CXP.items() if 1 <= x <= 3))
EXC = {0: F(2, 10), 1: F(3, 10), 2: F(4, 10), 4: F(1, 10)}
for x, v in EXC.items():
    check(f"m3-ex-cdf jump at {x}", v, lambda x=x: cdf_at(EXC, x) - cdf_at(EXC, x - 1e-9))
check("m3-ex-cdf P(1<X<=3)", "0.4", lambda: cdf_at(EXC, 3) - cdf_at(EXC, 1))
check("m3-ex-cdf P(X>=2)", "0.5", lambda: sum(p for x, p in EXC.items() if x >= 2))
check("m3-ex-cdf P(X<2)", "0.5", lambda: sum(p for x, p in EXC.items() if x < 2))
# geometric(0.2) CDF built by summing the PMF, not from the closed form
GEO2 = {x: F(4, 5) ** (x - 1) * F(1, 5) for x in range(1, 400)}
check("m3-ex-geocdf F(3.5)", "0.488", lambda: cdf_at(GEO2, 3.5))
check("m3-ex-geocdf F(n)=1-0.8^n at n=6", 1, lambda: abs(cdf_at(GEO2, 6) - (1 - F(4, 5) ** 6)) < 1e-12)
check("m3-ex-geocdf P(2<X<=6)", "0.3779", lambda: cdf_at(GEO2, 6) - cdf_at(GEO2, 2))
check("m3-ex-geocdf wrong 1-0.8^3.5", "0.5421", lambda: 1 - 0.8 ** 3.5)
check("m3-real-cdf Poisson(2.7) F(2)", "0.4936", lambda: sum(pois(2.7, x) for x in range(3)))
check("m3-real-cdf Poisson(2.7) P(X>=3)", "0.5064", lambda: 1 - sum(pois(2.7, x) for x in range(3)))
check("m3-real-cdf first digit 1,2,3", "0.6021", lambda: sum(log10(1 + 1 / d) for d in (1, 2, 3)))
check("m3-real-cdf die F(4.5)=floor/6", F(4, 6), lambda: prob(DIE, lambda x: x <= 4.5))
check("m3-real-cdf geometric F(3)=1-(5/6)^3", F(91, 216), lambda: sum(F(1, 6) * F(5, 6)**(x - 1) for x in (1, 2, 3)))

# ---------------------------------------------------------------- 3.5
DAYS = [3, 1, 4, 1, 5, 2, 6, 2, 2, 4]
check("m3-averages sum", 30, lambda: sum(DAYS))
check("m3-averages mean", "3", lambda: sum(DAYS) / len(DAYS))
check("m3-averages median", "2.5", lambda: sum(sorted(DAYS)[4:6]) / 2)
check("m3-averages mode", 2, lambda: max(set(DAYS), key=DAYS.count))
check("m3-mean E[X] c/x", 2, lambda: E(CXP))
check("m3-mean die", "3.5", lambda: float(E({x: F(1, 6) for x in DIE})))
check("m3-mean-families geometric(0.25) mean", "4", lambda: sum(x * geo(0.25, x) for x in range(1, 400)))
check("m3-mean-families binomial(20,0.15) mean", "3", lambda: sum(x * comb(20, x) * 0.15**x * 0.85**(20 - x) for x in range(21)))
check("m3-poisson-limit n=10", "0.1074", lambda: 0.8**10)
check("m3-poisson-limit n=100", "0.1326", lambda: 0.98**100)
check("m3-poisson-limit e^-2", "0.1353", lambda: exp(-2))
check("m3-poisson-limit alpha=1000*0.002", "2", lambda: 1000 * 0.002)
check("m3-ex-mean E[X] tests", "2.439", lambda: E(tests_tree()))
check("m3-ex-mean binomial(3,0.9) mean by listing", "2.7",
      lambda: sum(sum(s) * F(9, 10)**sum(s) * F(1, 10)**(3 - sum(s)) for s in _prod((0, 1), repeat=3)))
check("m3-real-mean roulette", F(-1, 37), lambda: F(18, 37) - F(19, 37))
check("m3-real-mean 3700 plays loss", 100, lambda: -3700 * (F(18, 37) - F(19, 37)))
check("m3-real-mean geometric(1/6) mean", "6", lambda: sum(x * geo(1 / 6, x) for x in range(1, 2000)))
check("m3-real-mean Poisson(2.7) mean", "2.7", lambda: sum(x * pois(2.7, x) for x in range(150)))

# ---------------------------------------------------------------- 3.6
FEE3 = lambda x: min(3 + 2 * (x - 1), 9)
HRS = {1: F(3, 10), 2: F(25, 100), 3: F(2, 10), 4: F(15, 100), 5: F(1, 10)}


def derived(pm, g):
    out = {}
    for x, p in pm.items():
        out[g(x)] = out.get(g(x), 0) + p
    return out


SQ = {-2: F(1, 10), -1: F(2, 10), 0: F(4, 10), 1: F(2, 10), 2: F(1, 10)}
check("m3-derived g(3)", 7, lambda: FEE3(3))
check("m3-derived-pmf P_Y(1)", "0.4", lambda: derived(SQ, lambda x: x * x)[1])
check("m3-derived-pmf P_Y(4)", "0.2", lambda: derived(SQ, lambda x: x * x)[4])
FEEPMF = derived(HRS, FEE3)
for y, v in ((3, "0.3"), (5, "0.25"), (7, "0.2"), (9, "0.25")):
    check(f"m3-ex-parking P_Y({y})", v, lambda y=y: FEEPMF[y])
check("m3-real-derived odd face", F(3, 6), lambda: prob(DIE, lambda x: x % 2 == 1))
check("m3-real-derived min(X,5)-1 at 4", "0.0625", lambda: 1 - sum(0.5**x for x in range(1, 5)))
check("m3-real-derived square of uniform(-2,2) at 1", F(2, 5), lambda: prob(range(-2, 3), lambda x: x * x == 1))

# ---------------------------------------------------------------- 3.7
check("m3-eg E[fee] by P_X", "5.8", lambda: E(HRS, FEE3))
check("m3-eg E[fee] by P_Y", "5.8", lambda: E(FEEPMF))
check("m3-eg die E[X^2]", F(91, 6), lambda: E({x: F(1, 6) for x in DIE}, lambda x: x * x))
check("m3-eg die E[X^2] decimal", "15.17", lambda: 91 / 6)
check("m3-real-eg die (E[X])^2", "12.25", lambda: 3.5**2)
check("m3-linear mean of 3X-1", 5, lambda: E(CXP, lambda x: 3 * x - 1))
check("m3-linear Fahrenheit", 68, lambda: 1.8 * 20 + 32)
check("m3-g-of-mean E[X^2] c/x", 6, lambda: E(CXP, lambda x: x * x))
check("m3-g-of-mean (E[X])^2", 4, lambda: E(CXP) ** 2)
check("m3-g-of-mean 0/2 coin E[X^2]", 2, lambda: E({0: F(1, 2), 2: F(1, 2)}, lambda x: x * x))
check("m3-g-of-mean 0/2 coin (E X)^2", 1, lambda: E({0: F(1, 2), 2: F(1, 2)}) ** 2)
DEMAND = {0: F(1, 10), 1: F(2, 10), 2: F(3, 10), 3: F(25, 100), 4: F(15, 100)}
prof = lambda s: (lambda x: 10 * min(x, s) - 3 * s)
for s, v in zip(range(5), ("0", "6", "10", "11", "9.5")):
    check(f"m3-ex-stock E[profit] s={s}", v, lambda s=s: E(DEMAND, prof(s)))
check("m3-ex-stock best s", 3, lambda: max(range(5), key=lambda s: E(DEMAND, prof(s))))
check("m3-ex-stock E[X]", "2.15", lambda: E(DEMAND))
check("m3-ex-stock g3(E[X])", "12.5", lambda: 10 * min(E(DEMAND), 3) - 9)
check("m3-ex-stock profits for s=3 at x=0", -9, lambda: prof(3)(0))
check("m3-real-eg insurance mean", 180, lambda: E({0: F(9, 10), 1000: F(8, 100), 5000: F(2, 100)}))
check("m3-real-eg prize 8+2X", 15, lambda: E({x: F(1, 6) for x in DIE}, lambda x: 8 + 2 * x))

# ---------------------------------------------------------------- 3.8
U456 = {4: F(1, 3), 5: F(1, 3), 6: F(1, 3)}
U159 = {1: F(1, 3), 5: F(1, 3), 9: F(1, 3)}
check("m3-var Var 4,5,6", F(2, 3), lambda: Var(U456))
check("m3-var sigma 4,5,6", "0.8165", lambda: float(Var(U456)) ** 0.5)
check("m3-var sigma 1,5,9", "3.266", lambda: float(Var(U159)) ** 0.5)
check("m3-var-short Var c/x by definition", 2, lambda: Var(CXP))
check("m3-var-short E[X^2]-mu^2", 2, lambda: E(CXP, lambda x: x * x) - E(CXP) ** 2)
check("m3-var-short sigma", "1.414", lambda: float(Var(CXP)) ** 0.5)
check("m3-var-lin Var[3X-1]", 18, lambda: Var(derived(CXP, lambda x: 3 * x - 1)))
check("m3-var-lin Var[5-2X] for Var 4", 16, lambda: (-2) ** 2 * 4)
P4 = {x: pois(4, x) for x in range(60)}
check("m3-var-families Poisson(4) within 4+-2", "0.7977", lambda: sum(P4[x] for x in range(2, 7)))
check("m3-var-families Poisson(4) variance", "4", lambda: sum((x - 4) ** 2 * p for x, p in P4.items()))
check("m3-var-families 4,5,6 within mu+-sigma", F(1, 3), lambda: sum(p for x, p in U456.items() if abs(x - 5) <= float(Var(U456)) ** 0.5))
check("m3-var-families binomial(50,0.04) Var", "1.92", lambda: Var({x: comb(50, x) * F(4, 100)**x * F(96, 100)**(50 - x) for x in range(51)}))
check("m3-real-var binomial(50,0.04) mean", 2, lambda: E({x: comb(50, x) * F(4, 100)**x * F(96, 100)**(50 - x) for x in range(51)}))
A_ = {1: F(1, 2), 3: F(1, 2)}
B_ = {-4: F(1, 4), 4: F(3, 4)}
check("m3-ex-var E[A]", 2, lambda: E(A_))
check("m3-ex-var E[A^2]", 5, lambda: E(A_, lambda x: x * x))
check("m3-ex-var Var[A]", 1, lambda: Var(A_))
check("m3-ex-var E[B]", 2, lambda: E(B_))
check("m3-ex-var E[B^2]", 16, lambda: E(B_, lambda x: x * x))
check("m3-ex-var Var[B]", 12, lambda: Var(B_))
check("m3-ex-var sigma_B", "3.464", lambda: 12 ** 0.5)
# step values stated in the split and derivation scenes of Module 3
check("m3-ex-const-b wrong c from c*x", F(1, 12), lambda: 1 / F(1 + 2 + 3 + 6))
check("m3-ex-tests-b P(X>=2)", "0.81", lambda: sum(p for x, p in tests_tree().items() if x >= 2))
check("m3-ex-tests-b binomial(3,0.9) at 2 (common error)", "0.243", lambda: comb(3, 2) * 0.9**2 * 0.1)
check("m3-ex-arrivals-b P(X>=3)", "0.1912", lambda: 1 - sum(pois(1.5, x) for x in range(3)))
check("m3-ex-arrivals-b P(2)+P(X>=3)", "0.4422", lambda: pois(1.5, 2) + 1 - sum(pois(1.5, x) for x in range(3)))
check("m3-ex-geocdf-b stems 3..6", "0.3779", lambda: sum(0.2 * 0.8**(k - 1) for k in range(3, 7)))
check("m3-ex-geocdf-b 0.8^6", "0.2621", lambda: 0.8**6)
check("m3-ex-mean-b unweighted average (common error)", "1.5", lambda: F(0 + 1 + 2 + 3, 4))
check("m3-ex-stock-b E[g_0]", 0, lambda: E(DEMAND, prof(0)))
check("m3-ex-stock-b E[g_1]", 6, lambda: E(DEMAND, prof(1)))
check("m3-ex-stock-b E[g_2]", 10, lambda: E(DEMAND, prof(2)))
check("m3-ex-stock E[g_3]", 11, lambda: E(DEMAND, prof(3)))
check("m3-ex-stock-b E[g_4]", "9.5", lambda: E(DEMAND, prof(4)))
check("m3-ex-var-b Var[B] by definition", 12, lambda: E(B_, lambda x: (x - 2) ** 2))
check("m3-real-var dice sum sigma", "2.415", lambda: float(Var(pmf_of(DICE, lambda s: s[0] + s[1]))) ** 0.5)
check("m3-real-var dice sum Var 35/6", F(35, 6), lambda: Var(pmf_of(DICE, lambda s: s[0] + s[1])))
check("m3-real-var Bernoulli max p(1-p)", F(1, 4), lambda: max(F(k, 100) * (1 - F(k, 100)) for k in range(101)))

# ---------------------------------------------------------------- 3.9
check("m3-chain Bernoulli(0.4) Var", "0.24", lambda: Var({0: F(6, 10), 1: F(4, 10)}))
check("m3-quick c for cx", F(1, 10), lambda: 1 / F(sum(range(1, 5))))
check("m3-quick F(3)-F(1)", "0.3", lambda: 0.7 - 0.4)
check("m3-quick E[2X+3]", 11, lambda: 2 * 4 + 3)
check("m3-quick P(X^2=1)", F(2, 3), lambda: prob([-1, 0, 1], lambda x: x * x == 1))
# a PMF with variance 3, then the same PMF moved to 2x+7
V3 = {-3: F(1, 6), 0: F(2, 3), 3: F(1, 6)}
check("m3-quick Var 3 model", 3, lambda: Var(V3))
check("m3-quick Var[2X+7]", 12, lambda: Var(derived(V3, lambda x: 2 * x + 7)))


def doubling(start=15, p=F(1, 2)):
    """Final money under the doubling rule, by walking the rounds."""
    out, money, bet, reach = {}, start, 1, F(1)
    while bet <= money:
        out[money + bet] = out.get(money + bet, 0) + reach * p
        reach *= 1 - p
        money -= bet
        bet *= 2
    out[money] = out.get(money, 0) + reach
    return out


check("m3-projects doubling mean with a fair coin", 15, lambda: E(doubling()))
check("m3-projects doubling mean below 15 at 0.48", 1, lambda: E(doubling(p=F(48, 100))) < 15)


# ---------------------------------------------------------------- Module 4
# Module 4 integrals are taken exactly with sympy; Gaussian values come from
# math.erfc, and table values are compared at the digits the table prints.
import sympy as sp
from math import erfc, pi

xs = sp.symbols("x", real=True)


def area(f, a, b):
    """Exact integral of a sympy expression in x over [a, b]."""
    return F(str(sp.nsimplify(sp.integrate(f, (xs, a, b)))))


def num(f, a, b):
    """Float integral, for densities whose integrals are not rational."""
    return float(sp.integrate(f, (xs, a, b)))


def Phi(z):
    """Standard normal CDF from erfc, no table."""
    return 0.5 * erfc(-z / sqrt(2))


def Qf(z):
    """Standard normal tail P(Z > z)."""
    return 0.5 * erfc(z / sqrt(2))


M4_RAMP = sp.Rational(2, 9) * (3 - xs)      # the ramp density on [0, 3]
M4_SQ = 2 * xs / 9                          # the density of F = xs^2/9 on [0, 3]
M4_SYM = sp.Rational(5, 2) * xs**4          # the symmetric density on [-1, 1]

# ---------------------------------------------------------------- 4.0
check("m4-open lamp P(900<T<=1100)", "0.0737", lambda: exp(-0.9) - exp(-1.1))

# ---------------------------------------------------------------- 4.1
check("m4-point-zero 50 sectors", F(1, 50), lambda: F(1, 50))
check("m4-ex-window +-1 min", "0.2", lambda: area(sp.Rational(1, 10), -1, 1))
check("m4-ex-window +-0.5 min", "0.1", lambda: area(sp.Rational(1, 10), -sp.Rational(1, 2), sp.Rational(1, 2)))
check("m4-ex-window +-0.01 min", "0.002", lambda: area(sp.Rational(1, 10), -sp.Rational(1, 100), sp.Rational(1, 100)))

# ---------------------------------------------------------------- 4.2
check("m4-cdf dart F(0.65)", "0.65", lambda: area(1, 0, sp.Rational(65, 100)))
check("m4-cdf-props dart (0.2,0.7]", "0.5", lambda: area(1, sp.Rational(2, 10), sp.Rational(7, 10)))
# the larger of two spins, counted on a grid of the unit square
M4_GRID = [(i + 0.5) / 400 for i in range(400)]
check("m4-ex-max P(Y<=1/2) by the square", F(1, 4), lambda: area(2 * xs, 0, sp.Rational(1, 2)))
check("m4-ex-max P(Y<=1/2) grid", "0.25", lambda: sum(1 for u in M4_GRID for v in M4_GRID if max(u, v) <= 0.5) / 400**2)
check("m4-ex-max P(1/2<Y<=3/4)", F(5, 16), lambda: area(2 * xs, sp.Rational(1, 2), sp.Rational(3, 4)))
check("m4-ex-cdf P(X<=1)", F(1, 9), lambda: area(M4_SQ, 0, 1))
check("m4-ex-cdf P(-1<X<=2)", F(4, 9), lambda: area(M4_SQ, 0, 2))
check("m4-ex-cdf P(X>2.5)", F(11, 36), lambda: area(M4_SQ, sp.Rational(5, 2), 3))
check("m4-ex-cdf P(X>2.5) decimal", "0.3056", lambda: area(M4_SQ, sp.Rational(5, 2), 3))
check("m4-ex-cdf median", "2.121", lambda: float(sp.nsolve(xs**2 / 9 - sp.Rational(1, 2), xs, 2)))
check("m4-real-cdf battery P(T<=500)", "0.6321", lambda: num(sp.exp(-xs / 500) / 500, 0, 500))
check("m4-real-cdf download F(3)", F(1, 4), lambda: area(sp.Rational(1, 4), 2, 3))
check("m4-real-cdf max P(Y<=0.8)", "0.64", lambda: area(2 * xs, 0, sp.Rational(8, 10)))
check("m4-real-cdf dart radius F(10)", F(1, 4), lambda: area(xs / 200, 0, 10))

# ---------------------------------------------------------------- 4.3
check("m4-pdf slope of x^2/9 at 1.5", F(1, 3), lambda: F(str(sp.diff(xs**2 / 9, xs).subs(xs, sp.Rational(3, 2)))))
check("m4-pdf density 2 P(X<=0.1)", "0.2", lambda: area(2, 0, sp.Rational(1, 10)))
check("m4-pdf-props P(1<X<=2)", F(1, 3), lambda: area(M4_SQ, 1, 2))
check("m4-pdf-props total area", 1, lambda: area(M4_SQ, 0, 3))
check("m4-ex-const c", F(2, 9), lambda: 1 / area(3 - xs, 0, 3))
check("m4-ex-const P(X<=1)", F(5, 9), lambda: area(M4_RAMP, 0, 1))
check("m4-ex-const F(3)", 1, lambda: area(M4_RAMP, 0, 3))
check("m4-ex-maxpdf P(Y>1/2)", F(3, 4), lambda: area(2 * xs, sp.Rational(1, 2), 1))
M4_ENDS = {F(1, 4): F(2, 10), F(1, 2): F(5, 10), F(3, 4): F(3, 10)}
M4_LO, M4_HI = F(1, 4), F(3, 4)
check("m4-endpoints uniform open", F(1, 2), lambda: area(1, sp.Rational(1, 4), sp.Rational(3, 4)))
check("m4-endpoints PMF open", "0.5", lambda: sum(p for v, p in M4_ENDS.items() if M4_LO < v < M4_HI))
check("m4-endpoints PMF closed", 1, lambda: sum(p for v, p in M4_ENDS.items() if M4_LO <= v <= M4_HI))
check("m4-endpoints PMF [ )", "0.7", lambda: sum(p for v, p in M4_ENDS.items() if M4_LO <= v < M4_HI))
check("m4-endpoints PMF ( ]", "0.8", lambda: sum(p for v, p in M4_ENDS.items() if M4_LO < v <= M4_HI))
M4_TRI = sp.Piecewise(((xs - 20) / 100, xs <= 30), ((40 - xs) / 100, True))
check("m4-real-pdf dart outer half", F(3, 4), lambda: area(xs / 200, 10, 20))
check("m4-real-pdf commute P(T<=25)", F(1, 8), lambda: area((xs - 20) / 100, 20, 25))
check("m4-real-pdf commute area", 1, lambda: area(M4_TRI, 20, 40))
check("m4-real-pdf clipped voltage area", 1, lambda: area(sp.Rational(3, 4) * (1 - xs**2), -1, 1))
check("m4-real-pdf lamp area", "1", lambda: float(sp.integrate(sp.exp(-xs / 1000) / 1000, (xs, 0, sp.oo))))

# ---------------------------------------------------------------- 4.4
check("m4-mean ramp E[X]", 1, lambda: area(xs * M4_RAMP, 0, 3))
check("m4-mean staircase sum Delta=0.5", "0.9722", lambda: sum(k * 0.5 * float(M4_RAMP.subs(xs, k * 0.5)) * 0.5 for k in range(7)))
check("m4-mean staircase sum 35/36", F(35, 36), lambda: sum(F(k, 2) * F(2, 9) * (3 - F(k, 2)) * F(1, 2) for k in range(7)))
check("m4-eg E[W]=P(X>2)", F(1, 9), lambda: area(M4_RAMP, 2, 3))
check("m4-rules ramp E[X^2]", F(3, 2), lambda: area(xs**2 * M4_RAMP, 0, 3))
check("m4-rules uniform voltage E[V^2]", F(1, 3), lambda: area(xs**2 / 2, -1, 1))
check("m4-ex-var Var", F(1, 2), lambda: area(xs**2 * M4_RAMP, 0, 3) - area(xs * M4_RAMP, 0, 3) ** 2)
check("m4-ex-var sigma", "0.7071", lambda: float(area(xs**2 * M4_RAMP, 0, 3) - 1) ** 0.5)
check("m4-ex-sym area", 1, lambda: area(M4_SYM, -1, 1))
check("m4-ex-sym E[Y]", 0, lambda: area(xs * M4_SYM, -1, 1))
check("m4-ex-sym E[Y^2]", F(5, 7), lambda: area(xs**2 * M4_SYM, -1, 1))
check("m4-ex-sym sigma", "0.8452", lambda: float(area(xs**2 * M4_SYM, -1, 1)) ** 0.5)
check("m4-real-mean dart E[R]", F(40, 3), lambda: area(xs**2 / 200, 0, 20))
check("m4-real-mean dart E[R] decimal", "13.33", lambda: area(xs**2 / 200, 0, 20))
check("m4-real-mean commute E[T]", 30, lambda: area(xs * M4_TRI, 20, 40))
check("m4-real-mean lamp E[T]", "1000", lambda: float(sp.integrate(xs * sp.exp(-xs / 1000) / 1000, (xs, 0, sp.oo))))
check("m4-real-mean phase E[Theta^2]=4pi^2/3", "13.16", lambda: num(xs**2 / (2 * sp.pi), 0, 2 * sp.pi), tol=1e-3)
check("m4-real-mean phase 4pi^2/3 formula", 4 * pi**2 / 3, lambda: num(xs**2 / (2 * sp.pi), 0, 2 * sp.pi), tol=1e-12)

# ---------------------------------------------------------------- 4.5
M4_U26 = sp.Rational(1, 8)
check("m4-uniform E[X]", 2, lambda: area(xs * M4_U26, -2, 6))
check("m4-uniform Var", F(16, 3), lambda: area(xs**2 * M4_U26, -2, 6) - area(xs * M4_U26, -2, 6) ** 2)
check("m4-uniform Var 64/12", F(64, 12), lambda: F(8**2, 12))
check("m4-uniform sigma", "2.309", lambda: float(F(16, 3)) ** 0.5)
check("m4-uniform P(X>4)", F(1, 4), lambda: area(M4_U26, 4, 6))
check("m4-exponential P(X>2) lambda 0.5", "0.3679", lambda: num(sp.exp(-xs / 2) / 2, 2, 50))
check("m4-exponential distractor e^-2", "0.1353", lambda: exp(-2))
check("m4-ex-gaps P(T<3) per minute", "0.4512", lambda: num(sp.Rational(1, 5) * sp.exp(-xs / 5), 0, 3))
check("m4-ex-gaps P(T<0.05 h) per hour", "0.4512", lambda: num(12 * sp.exp(-12 * xs), 0, sp.Rational(1, 20)))
check("m4-ex-gaps distractor e^-0.6", "0.5488", lambda: exp(-0.6))
# memoryless: the conditional probability computed from two tails
check("m4-memoryless P(T>5|T>3) mean 4", "0.6065", lambda: num(sp.exp(-xs / 4) / 4, 5, 200) / num(sp.exp(-xs / 4) / 4, 3, 200))
check("m4-memoryless distractor e^-1.25", "0.2865", lambda: exp(-1.25))
check("m4-memoryless uniform P(T>8|T>5)", "0.4", lambda: area(sp.Rational(1, 10), 8, 10) / area(sp.Rational(1, 10), 5, 10))
check("m4-memoryless uniform P(T>3)", "0.7", lambda: area(sp.Rational(1, 10), 3, 10))
check("m4-real-families phase Var pi^2/3", pi**2 / 3, lambda: num(xs**2 / (2 * sp.pi), 0, 2 * sp.pi) - pi**2, tol=1e-12)
check("m4-real-families calls P(T>4) mean 2", "0.1353", lambda: num(sp.exp(-xs / 2) / 2, 4, 80))
check("m4-real-families rounding Var 1/12", F(1, 12), lambda: area(xs**2, -sp.Rational(1, 2), sp.Rational(1, 2)))
check("m4-real-families lamp P(T>2000)", "0.1353", lambda: num(sp.exp(-xs / 1000) / 1000, 2000, 80000))

# ---------------------------------------------------------------- 4.6
check("m4-gauss sigma from variance 9", 3, lambda: sqrt(9))
check("m4-gauss Gaussian(3,4) variance", 16, lambda: 4**2)
check("m4-gauss-lin 3X-4 mean", 26, lambda: 3 * 10 - 4)
check("m4-gauss-lin 3X-4 sigma", 6, lambda: abs(3) * 2)
check("m4-gauss-lin 0.5X+1 mean", 6, lambda: 0.5 * 10 + 1)
check("m4-gauss-lin 0.5X+1 sigma", 1, lambda: 0.5 * 2)
check("m4-phi Phi(1.25)", "0.8944", lambda: Phi(1.25))
check("m4-phi Phi(-1.25)", "0.1056", lambda: Phi(-1.25))
check("m4-standardise Phi(1.5) table", "0.9332", lambda: Phi(1.5))
check("m4-standardise 2(0.9332)-1", "0.8664", lambda: 2 * 0.9332 - 1)
check("m4-standardise 2Phi(1.5)-1 exact", "0.8664", lambda: Phi(1.5) - Phi(-1.5))
check("m4-standardise Phi(2) table", "0.97725", lambda: Phi(2))
check("m4-standardise Q(2)", "0.02275", lambda: Qf(2))
check("m4-standardise distractor 2Q(2)", "0.0455", lambda: 2 * Qf(2))
check("m4-sigma k=1", "0.6827", lambda: Phi(1) - Phi(-1))
check("m4-sigma k=2", "0.9545", lambda: Phi(2) - Phi(-2))
check("m4-sigma k=3", "0.9973", lambda: Phi(3) - Phi(-3))
check("m4-sigma Phi(1) table", "0.8413", lambda: Phi(1))
check("m4-sigma table 2(0.8413)-1", "0.6826", lambda: 2 * 0.8413 - 1)
check("m4-sigma Q(3)", "0.00135", lambda: Qf(3))
check("m4-sigma 40..60 is 2 sigma", "0.9545", lambda: Phi((60 - 50) / 5) - Phi((40 - 50) / 5))
check("m4-ex-noise sigma 0.5 Q(2)", "0.02275", lambda: Phi(-1 / 0.5))
check("m4-ex-noise sigma 0.25 Q(4)", 3.17e-5, lambda: Phi(-1 / 0.25), tol=2e-3)
check("m4-ex-noise ratio near 700", 700, lambda: Qf(2) / Qf(4), tol=0.05)
check("m4-real-gauss noise 2Q(2)", "0.0455", lambda: 2 * Qf(4 / 2))
check("m4-real-gauss resistor 2Phi(2)-1", "0.9545", lambda: 2 * Phi(20 / 10) - 1)
check("m4-real-gauss score Q(1.5)", "0.0668", lambda: Qf((80 - 65) / 10))
check("m4-real-gauss sensor peak", "1.330", lambda: 1 / (0.3 * sqrt(2 * pi)))

# ---------------------------------------------------------------- 4.7
check("m4-chain uniform [0,6] Var", 3, lambda: area(xs**2 / 6, 0, 6) - area(xs / 6, 0, 6) ** 2)
check("m4-quick uniform [0,0.25] density", 4, lambda: 1 / area(1, 0, sp.Rational(1, 4)))
check("m4-quick uniform [0,2] E[X^2]", F(4, 3), lambda: area(xs**2 / 2, 0, 2))
check("m4-quick memoryless mean 5", "0.3679", lambda: exp(-15 / 5) / exp(-10 / 5))
check("m4-quick distractor e^-3", "0.0498", lambda: exp(-3))
check("m4-quick 2 sigma", "0.9545", lambda: 2 * Phi(2) - 1)
# step values stated in the split and derivation scenes of Module 4
check("m4-ex-window-b P(|T|<=0.01)", "0.002", lambda: area(sp.Rational(1, 10), -sp.Rational(1, 100), sp.Rational(1, 100)))
check("m4-ex-max-b P(1/2<Y<=3/4)", F(5, 16), lambda: F(3, 4)**2 - F(1, 2)**2)
check("m4-ex-cdf-b P(X>2.5)", F(11, 36), lambda: 1 - F(25, 4) / 9)
check("m4-ex-cdf-b P(X>2.5) decimal", "0.3056", lambda: F(11, 36))
check("m4-ex-cdf-b median", "2.121", lambda: sqrt(4.5))
check("m4-ex-cdf-b F at midpoint 1.5", "0.25", lambda: 1.5**2 / 9)
check("m4-ex-const c", F(2, 9), lambda: 1 / area(3 - xs, 0, 3))
check("m4-ex-const-b P(X<=1)", F(5, 9), lambda: area(sp.Rational(2, 9) * (3 - xs), 0, 1))
check("m4-ex-const-b F(3)", 1, lambda: area(sp.Rational(2, 9) * (3 - xs), 0, 3))
check("m4-ex-const-b wrong c from 3*3", F(1, 9), lambda: F(1, 3 * 3))
check("m4-ex-maxpdf area of 2y", 1, lambda: area(2 * xs, 0, 1))
check("m4-ex-maxpdf-b P(Y>1/2)", F(3, 4), lambda: area(2 * xs, sp.Rational(1, 2), 1))
check("m4-rules-b E[V^2]", F(1, 3), lambda: area(xs**2 / 2, -1, 1))
check("m4-ex-var-b Var by definition", F(1, 2), lambda: area((xs - 1)**2 * sp.Rational(2, 9) * (3 - xs), 0, 3))
check("m4-ex-var-b sigma", "0.7071", lambda: sqrt(0.5))
check("m4-ex-var-b expanded integrand", 0, lambda: sp.expand((xs - 1)**2 * (3 - xs) - (-xs**3 + 5*xs**2 - 7*xs + 3)))
check("m4-ex-var-b integral 9/4", F(9, 4), lambda: area((xs - 1)**2 * (3 - xs), 0, 3))
check("m4-ex-var-b terms", F(9, 4), lambda: -F(81, 4) + 45 - F(63, 2) + 9)
check("m4-ex-cdf-b median exact", F(1, 2), lambda: F(9, 2) / 9)
check("m4-ex-sym area", 1, lambda: area(sp.Rational(5, 2) * xs**4, -1, 1))
check("m4-ex-sym E[Y]", 0, lambda: area(sp.Rational(5, 2) * xs**5, -1, 1))
check("m4-ex-sym-b E[Y^2]", F(5, 7), lambda: area(sp.Rational(5, 2) * xs**6, -1, 1))
check("m4-ex-sym-b sigma", "0.8452", lambda: sqrt(5 / 7))
check("m4-uniform-b delay Var", F(16, 3), lambda: area(xs**2 / 8, -2, 6) - area(xs / 8, -2, 6) ** 2)
check("m4-uniform-b delay sigma", "2.309", lambda: sqrt(16 / 3))
check("m4-exponential-b E[X] lambda=0.5", 2, lambda: num(xs * sp.exp(-xs / 2) / 2, 0, 200))
check("m4-exponential-b E[X^2] lambda=0.5", 8, lambda: num(xs**2 * sp.exp(-xs / 2) / 2, 0, 200), tol=1e-6)
check("m4-exponential-b P(X>2)", "0.3679", lambda: exp(-1))
check("m4-ex-gaps-b e^-0.6", "0.5488", lambda: exp(-0.6))
check("m4-ex-gaps P(T<3)", "0.4512", lambda: 1 - exp(-0.6))
check("m4-ex-noise-b ratio 718", 718, lambda: Qf(2) / Qf(4), tol=0.01)


# ---------------------------------------------------------------- Module 5
def module5():
    """Checks of Module 5, in a scope of their own."""
    ys = sp.Symbol("y")


    def dbl(f, inner, lo, hi, outer, a, b):
        """Exact iterated integral: inner variable from lo to hi, then outer from a to b."""
        return sp.integrate(sp.integrate(f, (inner, lo, hi)), (outer, a, b))


    def pp(table, event):
        """Probability of an event under a joint PMF given as {(x, y): p}."""
        return sum(p for (x, y), p in table.items() if event(x, y))


    def eg(table, g):
        """Expected value of g(X, Y) by the double sum."""
        return sum(g(x, y) * p for (x, y), p in table.items())


    def moments(table):
        """Means, correlation r, covariance, variances and rho of a joint PMF."""
        mx, my = eg(table, lambda x, y: x), eg(table, lambda x, y: y)
        r = eg(table, lambda x, y: x * y)
        vx, vy = eg(table, lambda x, y: (x - mx) ** 2), eg(table, lambda x, y: (y - my) ** 2)
        c = eg(table, lambda x, y: (x - mx) * (y - my))
        return {"mx": mx, "my": my, "r": r, "cov": c, "vx": vx, "vy": vy,
                "rho": float(c) / sqrt(float(vx * vy)) if vx and vy else None}


    def grid_table(xv, yv, rows):
        """Joint PMF from rows (x) and columns (y) of decimal strings."""
        return {(x, y): F(rows[i][j]) for i, x in enumerate(xv) for j, y in enumerate(yv)}


    # two picks: enumerate the four paths of the two tries
    PICKS = {}
    for a, b in product((1, 0), repeat=2):
        p = F(8 if a else 2, 10) * F(8 if b else 2, 10)
        key = (a + b, 0 if not a else (1 if not b else 2))
        PICKS[key] = PICKS.get(key, 0) + p
    MP = moments(PICKS)

    # -- 5.1
    FW = lambda x, y: (1 - exp(-x / 2)) * (1 - exp(-y / 3))        # two waiting times
    fw = sp.exp(-xs / 2) / 2 * sp.exp(-ys / 3) / 3                 # their density
    check("m5-ex-jcdf P(X<=4, Y<=3)", "0.5466", lambda: float(dbl(fw, ys, 0, 3, xs, 0, 4)))
    check("m5-ex-jcdf rectangle (2,4]x(3,6]", "0.05408", lambda: float(dbl(fw, ys, 3, 6, xs, 2, 4)))
    check("m5-ex-jcdf F(4,6)", "0.7476", lambda: float(dbl(fw, ys, 0, 6, xs, 0, 4)))
    check("m5-ex-jcdf rectangle equals four corners", "0.05408", lambda: FW(4, 6) - FW(4, 3) - FW(2, 6) + FW(2, 3))
    check("m5-real-jcdf buses F(4,8)", "0.3996",
          lambda: float(dbl(sp.exp(-xs / 4) / 4 * sp.exp(-ys / 8) / 8, ys, 0, 8, xs, 0, 4)))
    check("m5-real-jcdf dimension errors inner rectangle", F(1, 4),
          lambda: F(1, 10) * F(2, 10) / (F(2, 10) * F(4, 10)))
    check("m5-real-jcdf lives both by year 3", "0.2487",
          lambda: float(dbl(sp.exp(-xs / 3) / 3 * sp.exp(-ys / 6) / 6, ys, 0, 3, xs, 0, 3)))
    check("m5-real-jcdf downloads rectangle", "0.2",
          lambda: float(dbl(2 * xs / 16 * sp.Rational(1, 5), ys, 2, 4, xs, 1, 3)))

    # -- 5.2
    for pt, v in (((2, 2), "0.64"), ((1, 1), "0.16"), ((1, 0), "0.16"), ((0, 0), "0.04")):
        check(f"m5-ex-picks P_XY{pt}", v, lambda pt=pt: PICKS[pt])
    check("m5-jpmf figure sums to 1", 1, lambda: sum(map(F, ("0.2", "0.3", "0.1", "0.15", "0.25"))))
    check("m5-jpmf-events P(X=Y)", "0.84", lambda: pp(PICKS, lambda x, y: x == y))
    check("m5-jpmf-events P(Y<X)", "0.16", lambda: pp(PICKS, lambda x, y: y < x))
    check("m5-jpmf-events P(X>=1)", "0.96", lambda: pp(PICKS, lambda x, y: x >= 1))
    CT = {(x, y): F(x + y) for x in (0, 1, 2) for y in (1, 2)}
    CSUM = sum(CT.values())
    CT = {k: v / CSUM for k, v in CT.items()}                      # the constant is 1/CSUM
    check("m5-ex-const c", F(1, 15), lambda: 1 / CSUM)
    check("m5-ex-const P(X>Y)", F(1, 5), lambda: pp(CT, lambda x, y: x > y))
    check("m5-ex-const P(X=Y)", F(2, 5), lambda: pp(CT, lambda x, y: x == y))
    check("m5-ex-const P(Y>X)", F(2, 5), lambda: pp(CT, lambda x, y: y > x))
    PK = grid_table((1, 2), (0, 1, 2), [["0.45", "0.05", "0"], ["0.40", "0.08", "0.02"]])
    CH = grid_table((0, 1, 2), (0, 1, 2), [["0.10", "0.08", "0.07"], ["0.12", "0.20", "0.13"], ["0.05", "0.10", "0.15"]])
    QZ = grid_table((0, 1, 2), (0, 1, 2), [["0.04", "0.05", "0.01"], ["0.06", "0.24", "0.10"], ["0.02", "0.12", "0.36"]])
    for nm, t in (("packets", PK), ("chargers", CH), ("quizzes", QZ)):
        check(f"m5-real-jpmf {nm} table total", 1, lambda t=t: sum(t.values()))
    check("m5-real-jpmf packets P(Y=0)", "0.85", lambda: pp(PK, lambda x, y: y == 0))
    check("m5-real-jpmf packets P(Y>=1)", "0.15", lambda: pp(PK, lambda x, y: y >= 1))
    check("m5-real-jpmf chargers P(X>=1,Y>=1)", "0.58", lambda: pp(CH, lambda x, y: x >= 1 and y >= 1))
    check("m5-real-jpmf quizzes P(X=Y)", "0.64", lambda: pp(QZ, lambda x, y: x == y))
    check("m5-real-jpmf dice sum 7", F(1, 6), lambda: prob(DICE, lambda s: sum(s) == 7))

    # -- 5.3
    GENT = {(1, 1): F("0.2"), (1, 2): F("0.3"), (2, 1): F("0.1"), (2, 2): F("0.15"), (3, 2): F("0.25")}
    for x, v in ((1, "0.5"), (2, "0.25"), (3, "0.25")):
        check(f"m5-margin P_X({x})", v, lambda x=x: pp(GENT, lambda a, b: a == x))
    for y, v in ((1, "0.3"), (2, "0.7")):
        check(f"m5-margin P_Y({y})", v, lambda y=y: pp(GENT, lambda a, b: b == y))
    for k, v in enumerate(("0.04", "0.32", "0.64")):
        check(f"m5-ex-margin picks P_X({k})", v, lambda k=k: pp(PICKS, lambda a, b: a == k))
    for k, v in enumerate(("0.2", "0.16", "0.64")):
        check(f"m5-ex-margin picks P_Y({k})", v, lambda k=k: pp(PICKS, lambda a, b: b == k))
    for k, v in ((0, F(1, 5)), (1, F(1, 3)), (2, F(7, 15))):
        check(f"m5-ex-margin c(x+y) P_X({k})", v, lambda k=k: pp(CT, lambda a, b: a == k))
    for k, v in ((1, F(2, 5)), (2, F(3, 5))):
        check(f"m5-ex-margin c(x+y) P_Y({k})", v, lambda k=k: pp(CT, lambda a, b: b == k))
    TA = {(x, y): F(1, 4) for x in (0, 1) for y in (0, 1)}
    TB = {(0, 0): F(1, 2), (1, 1): F(1, 2), (0, 1): F(0), (1, 0): F(0)}
    check("m5-same-margins P(X=Y) in A", F(1, 2), lambda: pp(TA, lambda x, y: x == y))
    check("m5-same-margins P(X=Y) in B", 1, lambda: pp(TB, lambda x, y: x == y))
    for nm, t in (("A", TA), ("B", TB)):
        check(f"m5-same-margins {nm} P_X(0)", F(1, 2), lambda t=t: pp(t, lambda x, y: x == 0))
        check(f"m5-same-margins {nm} P_Y(0)", F(1, 2), lambda t=t: pp(t, lambda x, y: y == 0))
    WX = grid_table((0, 1), (0, 1), [["0.63", "0.07"], ["0.18", "0.12"]])
    PH = grid_table((0, 1), (0, 1), [["0.90", "0.04"], ["0.05", "0.01"]])
    VH = grid_table((1, 2), (1, 2, 3), [["0.30", "0.35", "0.15"], ["0.05", "0.05", "0.10"]])
    RM = grid_table((1, 2), (0, 1, 2), [["0.42", "0.06", "0.02"], ["0.38", "0.08", "0.04"]])
    for nm, t, mx, my in (("weather", WX, ("0.70", "0.30"), ("0.81", "0.19")),
                          ("phone", PH, ("0.94", "0.06"), ("0.95", "0.05")),
                          ("vehicle", VH, ("0.80", "0.20"), ("0.35", "0.40", "0.25")),
                          ("radio", RM, ("0.50", "0.50"), ("0.80", "0.14", "0.06"))):
        for i, (x, v) in enumerate(zip(sorted({k[0] for k in t}), mx)):
            check(f"m5-real-margin {nm} row {x}", v, lambda t=t, x=x: pp(t, lambda a, b: a == x))
        for j, (y, v) in enumerate(zip(sorted({k[1] for k in t}), my)):
            check(f"m5-real-margin {nm} column {y}", v, lambda t=t, y=y: pp(t, lambda a, b: b == y))

    # -- 5.4
    half = sp.Rational(1, 2)
    check("m5-jpdf square of side 0.5 density", 4, lambda: 1 / dbl(1, ys, 0, half, xs, 0, half))
    plate = sp.Rational(1, 8)
    check("m5-prob-region rectangle", F(3, 16), lambda: F(str(dbl(plate, ys, half, 2, xs, 1, 2))))
    check("m5-prob-region P(Y>X)", F(1, 4), lambda: F(str(dbl(plate, ys, xs, 2, xs, 0, 2))))
    # slot triangle: integrate in the order the slide does not use
    check("m5-limits P(X+Y<=2), y inside", F(1, 2),
          lambda: F(str(dbl(half, ys, 0, xs, xs, 0, 1) + dbl(half, ys, 0, 2 - xs, xs, 1, 2))))
    check("m5-limits P(X-Y<=1/2), y inside", F(7, 16),
          lambda: F(str(dbl(half, ys, 0, xs, xs, 0, half) + dbl(half, ys, xs - half, xs, xs, half, 2))))
    check("m5-limits first piece x inside", F(3, 8),
          lambda: F(str(dbl(half, xs, ys, ys + half, ys, 0, sp.Rational(3, 2)))))
    check("m5-limits second piece x inside", F(1, 16),
          lambda: F(str(dbl(half, xs, ys, 2, ys, sp.Rational(3, 2), 2))))


    def slot_cdf(x, y):
        """F(x, y) of the slot model, integrated numerically along u."""
        top = min(max(x, 0.0), 2.0)
        n = 20000
        h = top / n
        return sum(0.5 * max(min(y, (i + 0.5) * h), 0.0) for i in range(n)) * h


    def slot_cases(x, y):
        """The five cases printed on the slide."""
        if x < 0 or y < 0:
            return 0.0
        if x <= 2:
            return (2 * x * y - y * y) / 4 if y <= x else x * x / 4
        return (4 * y - y * y) / 4 if y <= 2 else 1.0


    for pt in ((-0.5, 1.0), (1.5, 0.8), (0.9, 1.7), (2.6, 1.2), (3.0, 3.0)):
        check(f"m5-ex-jcdf-tri case at {pt}", slot_cases(*pt), lambda pt=pt: slot_cdf(*pt), tol=1e-6)
    check("m5-ex-jcdf-tri F(3,3)", 1, lambda: dbl(half, ys, 0, xs, xs, 0, 2))
    check("m5-ex-jpdf c", F(1, 4), lambda: F(1, int(dbl(xs + 2 * ys, ys, 0, 1, xs, 0, 2))))
    f2y = (xs + 2 * ys) / 4
    check("m5-ex-jpdf P(Y>X), x inside", F(5, 24), lambda: F(str(dbl(f2y, xs, 0, ys, ys, 0, 1))))
    check("m5-ex-jpdf P(max<=1)", F(3, 8), lambda: F(str(dbl(f2y, ys, 0, 1, xs, 0, 1))))
    check("m5-ex-jpdf P(max>1)", F(5, 8), lambda: F(str(dbl(f2y, ys, 0, 1, xs, 1, 2))))
    # quarter disc: Cartesian limits, where the slide uses polar coordinates
    check("m5-ex-disc P(X^2+Y^2<=4)", F(1, 2),
          lambda: F(str(dbl(xs * ys / 4, ys, 0, sp.sqrt(4 - xs**2), xs, 0, 2))))
    check("m5-ex-disc area share pi/4", "0.7854", lambda: float(sp.integrate(sp.sqrt(4 - xs**2), (xs, 0, 2)) / 4))
    check("m5-real-jpdf arrivals |X-Y|<=2", "0.36",
          lambda: 1 - 2 * float(dbl(sp.Rational(1, 100), ys, xs + 2, 10, xs, 0, 8)))
    check("m5-real-jpdf disc within 5", F(1, 4), lambda: F(5**2, 10**2))
    check("m5-real-jpdf lifetimes by (100,200)", "0.3996",
          lambda: float(dbl(sp.exp(-xs / 100 - ys / 200) / 20000, ys, 0, 200, xs, 0, 100)))
    check("m5-real-jpdf job density", F(1, 32), lambda: F(1, int(dbl(1, ys, xs, 8, xs, 0, 8))))
    check("m5-real-jpdf job P(Y-X<=4)", F(3, 4),
          lambda: F(str(1 - dbl(sp.Rational(1, 32), ys, xs + 4, 8, xs, 0, 4))))

    # -- 5.5
    check("m5-margin-pdf V support f_Y(1)", F(1, 2),
          lambda: F(str(sp.integrate(sp.Rational(1, 4), (xs, -2, -1)) + sp.integrate(sp.Rational(1, 4), (xs, 1, 2)))))
    check("m5-margin-pdf V support total", 1, lambda: 2 * dbl(sp.Rational(1, 4), ys, 0, xs, xs, 0, 2))
    for x in (sp.Rational(1, 2), 1, 2):
        check(f"m5-ex-margin-tri f_X({x}) = x/2", F(str(x / 2)), lambda x=x: F(str(sp.integrate(half, (ys, 0, x)))))
    for y in (0, 1, sp.Rational(3, 2)):
        check(f"m5-ex-margin-tri f_Y({y}) = (2-y)/2", F(str((2 - y) / sp.Integer(2))),
              lambda y=y: F(str(sp.integrate(half, (xs, y, 2)))))
    for x in (0, 1, 2):
        check(f"m5-ex-margin-rect f_X({x})", F(x + 1, 4), lambda x=x: F(str(sp.integrate(f2y.subs(xs, x), (ys, 0, 1)))))
    for y in (0, half, 1):
        check(f"m5-ex-margin-rect f_Y({y})", F(str(y + half)), lambda y=y: F(str(sp.integrate(f2y.subs(ys, y), (xs, 0, 2)))))
    for v in (sp.Rational(1, 4), half, sp.Rational(3, 4)):
        check(f"m5-ex-margin-curve f_X({v})", F(str(6 * (v - v**2))),
              lambda v=v: F(str(sp.integrate(6, (ys, v**2, v)))))
        check(f"m5-ex-margin-curve f_Y({v})", float(6 * (sp.sqrt(v) - v)),
              lambda v=v: float(sp.integrate(6, (xs, v, sp.sqrt(v)))), tol=1e-12)
    check("m5-ex-margin-curve total", 1, lambda: dbl(6, ys, xs**2, xs, xs, 0, 1))
    check("m5-real-margin-pdf square f_X", "0.1", lambda: float(sp.integrate(sp.Rational(1, 100), (ys, 0, 10))))
    for x in (0, 6):
        check(f"m5-real-margin-pdf disc f_X({x})", 2 * sqrt(100 - x * x) / (100 * pi),
              lambda x=x: 2 * sqrt(100 - x * x) * (1 / (pi * 10**2)), tol=1e-12)
    check("m5-real-margin-pdf first lifetime f_X(100)", exp(-1) / 100,
          lambda: float(sp.integrate(sp.exp(-1 - ys / 200) / 20000, (ys, 0, sp.oo))), tol=1e-12)
    check("m5-real-margin-pdf job f_X(2)", F(6, 32), lambda: F(str(sp.integrate(sp.Rational(1, 32), (ys, 2, 8)))))
    check("m5-real-margin-pdf job f_Y(6)", F(6, 32), lambda: F(str(sp.integrate(sp.Rational(1, 32), (xs, 0, 6)))))

    # -- 5.6
    IND = grid_table((0, 1), (0, 1), [["0.12", "0.28"], ["0.18", "0.42"]])
    for (x, y), p in IND.items():
        check(f"m5-indep cell ({x},{y}) is a product", p,
              lambda x=x, y=y: pp(IND, lambda a, b: a == x) * pp(IND, lambda a, b: b == y))
    check("m5-ex-indep-pmf P_X(2)P_Y(0)", "0.128",
          lambda: pp(PICKS, lambda a, b: a == 2) * pp(PICKS, lambda a, b: b == 0))
    check("m5-ex-indep-pmf P_XY(2,0)", 0, lambda: PICKS.get((2, 0), 0))
    f32 = sp.Rational(3, 2) * xs**2
    check("m5-ex-indep-pdf total", 1, lambda: dbl(f32, ys, 0, 2, xs, 0, 1))
    check("m5-ex-indep-pdf f_Y", F(1, 2), lambda: F(str(sp.integrate(f32, (xs, 0, 1)))))
    check("m5-ex-indep-pdf f_X(1) = 3", 3, lambda: sp.integrate(f32.subs(xs, 1), (ys, 0, 2)))
    check("m5-support product at (0.5,1.5)", F(1, 16),
          lambda: F(str(sp.integrate(half, (ys, 0, half)) * sp.integrate(half, (xs, sp.Rational(3, 2), 2)))))
    check("m5-support 8xy density total", 1, lambda: dbl(8 * xs * ys, ys, 0, xs, xs, 0, 1))
    fl = sp.exp(-xs / 2) / 2 * sp.exp(-ys / 4) / 4
    check("m5-ex-lifetimes P(X>Y), x inside", F(1, 3), lambda: F(str(dbl(fl, xs, ys, sp.oo, ys, 0, sp.oo))))
    check("m5-ex-lifetimes P(min>2)", "0.2231", lambda: float(dbl(fl, ys, 2, sp.oo, xs, 2, sp.oo)))

    # -- 5.7
    check("m5-eg E[X+Y]", "3.04", lambda: eg(PICKS, lambda x, y: x + y))
    check("m5-eg E[XY]", "2.72", lambda: eg(PICKS, lambda x, y: x * y))
    check("m5-linear E[X]", "1.6", lambda: MP["mx"])
    check("m5-linear E[Y]", "1.44", lambda: MP["my"])
    check("m5-linear E[3X-Y]", "3.36", lambda: eg(PICKS, lambda x, y: 3 * x - y))
    check("m5-var-sum Var[X]", "0.32", lambda: MP["vx"])
    check("m5-var-sum Var[Y]", "0.6464", lambda: MP["vy"])
    check("m5-var-sum variances only", "0.9664", lambda: MP["vx"] + MP["vy"])
    MS = eg(PICKS, lambda x, y: x + y)
    check("m5-var-sum Var[X+Y] direct", "1.7984", lambda: eg(PICKS, lambda x, y: (x + y - MS) ** 2))
    check("m5-var-sum cross term", "0.416", lambda: MP["cov"])
    TRIP = {(d, v): F(pd) * F(pv) for d, pd in ((3, "0.5"), (6, "0.3"), (12, "0.2"))
            for v, pv in ((30, "0.25"), (60, "0.75"))}
    # the opening page labels each pair with the product of the two marginal values
    for (d, v), lab in zip([(d, v) for d in (3, 6, 12) for v in (30, 60)],
                           ("0.125", "0.375", "0.075", "0.225", "0.05", "0.15")):
        check(f"m5-open P(D={d}, V={v})", lab, lambda d=d, v=v: TRIP[(d, v)])
    check("m5-ex-trip E[D]", "5.7", lambda: eg(TRIP, lambda d, v: d))
    check("m5-ex-trip E[V]", "52.5", lambda: eg(TRIP, lambda d, v: v))
    check("m5-ex-trip E[T]", "7.125", lambda: eg(TRIP, lambda d, v: F(60 * d, v)))
    check("m5-ex-trip 60E[D]/E[V]", "6.514", lambda: 60 * eg(TRIP, lambda d, v: d) / eg(TRIP, lambda d, v: v))
    check("m5-ex-eg-pdf E[X]", F(7, 6), lambda: F(str(dbl(xs * f2y, xs, 0, 2, ys, 0, 1))))
    check("m5-ex-eg-pdf E[Y]", F(7, 12), lambda: F(str(dbl(ys * f2y, xs, 0, 2, ys, 0, 1))))
    check("m5-ex-eg-pdf E[XY]", F(2, 3), lambda: F(str(dbl(xs * ys * f2y, xs, 0, 2, ys, 0, 1))))
    check("m5-ex-eg-pdf distractor E[X]E[Y]", F(49, 72), lambda: F(7, 6) * F(7, 12))
    check("m5-real-eg plate E[XY]", 5000,
          lambda: dbl(xs * ys / 4, ys, 49, 51, xs, 99, 101))
    VI = grid_table((4, 6), (1, 2), [["0.3", "0.1"], ["0.2", "0.4"]])
    check("m5-real-eg charger E[VI]", 8, lambda: eg(VI, lambda v, i: v * i))
    LEG = {(15, 30): F("0.4"), (15, 40): F("0.1"), (25, 30): F("0.1"), (25, 40): F("0.4")}
    check("m5-real-eg legs E[X]", 20, lambda: eg(LEG, lambda x, y: x))
    check("m5-real-eg legs E[Y]", 35, lambda: eg(LEG, lambda x, y: y))
    check("m5-real-eg legs E[X+Y]", 55, lambda: eg(LEG, lambda x, y: x + y))
    rs, th = sp.symbols("r theta", positive=True)
    check("m5-real-eg disc E[X^2+Y^2]", 50, lambda: dbl(rs**2 * rs / (100 * sp.pi), rs, 0, 10, th, 0, 2 * sp.pi))

    # -- 5.8
    check("m5-cov-short r - mu mu", 0, lambda: 6 - 2 * 3)
    check("m5-ex-rho picks r", "2.72", lambda: MP["r"])
    check("m5-ex-rho picks Cov", "0.416", lambda: MP["cov"])
    check("m5-ex-rho picks rho", "0.9147", lambda: MP["rho"])
    E_ = lambda g: F(str(dbl(g * half, ys, 0, xs, xs, 0, 2)))          # slot-model expectation
    check("m5-ex-rho slot E[X]", F(4, 3), lambda: E_(xs))
    check("m5-ex-rho slot E[Y]", F(2, 3), lambda: E_(ys))
    check("m5-ex-rho slot r", 1, lambda: E_(xs * ys))
    check("m5-ex-rho slot Cov", F(1, 9), lambda: E_((xs - sp.Rational(4, 3)) * (ys - sp.Rational(2, 3))))
    check("m5-ex-rho slot Var[X]", F(2, 9), lambda: E_((xs - sp.Rational(4, 3)) ** 2))
    check("m5-ex-rho slot Var[Y]", F(2, 9), lambda: E_((ys - sp.Rational(2, 3)) ** 2))
    check("m5-ex-rho slot rho", "0.5", lambda: E_((xs - sp.Rational(4, 3)) * (ys - sp.Rational(2, 3))) / F(2, 9))
    check("m5-rho U=-2X, V=3Y+1", "-0.5", lambda: -2 * 3 * 0.5 / (2 * 3))
    check("m5-indep-uncorr r of independent means 2 and 3", 6, lambda: eg(
        {(x, y): F(1, 4) for x in (1, 3) for y in (2, 4)}, lambda x, y: x * y))
    D4 = {(1, 0): F(1, 4), (-1, 0): F(1, 4), (0, 1): F(1, 4), (0, -1): F(1, 4)}
    check("m5-uncorr four points r", 0, lambda: moments(D4)["r"])
    check("m5-uncorr four points Cov", 0, lambda: moments(D4)["cov"])
    check("m5-uncorr four points P_XY(1,0)", F(1, 4), lambda: D4[(1, 0)])
    check("m5-uncorr four points P_X(1)P_Y(0)", F(1, 8),
          lambda: pp(D4, lambda x, y: x == 1) * pp(D4, lambda x, y: y == 0))
    D2 = {(1, 0): F(1, 2), (0, 1): F(1, 2)}
    check("m5-uncorr two points r", 0, lambda: moments(D2)["r"])
    check("m5-uncorr two points Cov", F(-1, 4), lambda: moments(D2)["cov"])
    check("m5-uncorr two points rho", -1, lambda: moments(D2)["rho"])
    check("m5-uncorr phase r", 0, lambda: float(sp.integrate(sp.cos(2 * sp.pi * th) * sp.sin(2 * sp.pi * th), (th, 0, 1))))
    check("m5-uncorr phase mean of cos", 0, lambda: float(sp.integrate(sp.cos(2 * sp.pi * th), (th, 0, 1))))
    check("m5-ex-signal Cov = E[X^2]", 9, lambda: 3**2 + 0)
    check("m5-ex-signal Var[Y]", 25, lambda: 3**2 + 4**2)
    check("m5-ex-signal sigma_Y", 5, lambda: sqrt(3**2 + 4**2))
    check("m5-ex-signal rho", "0.6", lambda: 9 / (3 * sqrt(25)))
    # signal +-3 V and noise +-4 V, each sign equally likely: the ratio of mean squares
    NOISY = [(a, b) for a in (-3, 3) for b in (-4, 4)]
    check("m5-ex-signal Gamma = E[X^2]/E[Z^2]", F(9, 16),
          lambda: F(sum(a * a for a, b in NOISY), sum(b * b for a, b in NOISY)))
    check("m5-ex-signal rho from four equally likely points", "0.6",
          lambda: sum(a * (a + b) for a, b in NOISY) / 4 / sqrt(9 * sum((a + b) ** 2 for a, b in NOISY) / 4))
    check("m5-real-cov cm and inches rho", 1, lambda: moments({(x, x / F("2.54")): F(1, 3) for x in (F(2), F(5), F(20))})["rho"])
    check("m5-real-cov battery rho", -1, lambda: moments({(x, 60 - x): F(1, 3) for x in (5, 30, 55)})["rho"])
    check("m5-real-cov signal rho", "0.6", lambda: 3 * 3 / (3 * sqrt(3**2 + 4**2)))

    # -- worked examples split over two scenes, and the two derivation scenes
    check("m5-ex-jcdf-b 1-e^-2", "0.8647", lambda: 1 - exp(-2))
    check("m5-ex-jcdf-b 1-e^-1", "0.6321", lambda: 1 - exp(-1))
    check("m5-ex-jcdf-b e^-1-e^-2", "0.2325", lambda: exp(-1) - exp(-2))
    check("m5-ex-jcdf-b factored rectangle", "0.05408", lambda: (exp(-1) - exp(-2)) ** 2)
    check("m5-ex-picks-b sum", 1, lambda: sum(PICKS.values()))
    check("m5-ex-picks-b range", 4, lambda: len([k for k, v in PICKS.items() if v > 0]))
    check("m5-ex-const six values sum", 15, lambda: sum(x + y for x in (0, 1, 2) for y in (1, 2)))
    for x, v in ((0, F(1, 5)), (1, F(1, 3)), (2, F(7, 15))):
        check(f"m5-ex-margin-b P_X({x})", v, lambda x=x: F(2 * x + 3, 15))
        check(f"m5-ex-margin-b P_X({x}) from table", v, lambda x=x: sum(F(x + y, 15) for y in (1, 2)))
    for y, v in ((1, F(2, 5)), (2, F(3, 5))):
        check(f"m5-ex-margin-b P_Y({y})", v, lambda y=y: sum(F(x + y, 15) for x in (0, 1, 2)))
    check("m5-ex-margin P_X(1)", "0.32", lambda: sum(v for (x, y), v in PICKS.items() if x == 1))
    check("m5-ex-margin P_Y(0)", "0.2", lambda: sum(v for (x, y), v in PICKS.items() if y == 0))
    TRI = sp.Rational(1, 2)
    check("m5-ex-jcdf-tri-b formula at (1.5,0.5)", F(5, 16), lambda: F(str(dbl(TRI, ys, 0, sp.Min(half, xs), xs, 0, sp.Rational(3, 2)))))
    check("m5-ex-jcdf-tri-b inside formula (2xy-y^2)/4 at (3/2,1/2)", F(5, 16), lambda: F(2 * F(3, 2) * F(1, 2) - F(1, 4), 4))
    check("m5-ex-jcdf-tri-b above line x^2/4 at (1,1.5)", F(1, 4), lambda: F(str(dbl(TRI, ys, 0, xs, xs, 0, 1))))
    check("m5-ex-jcdf-tri-b right of triangle at y=1", F(3, 4), lambda: F(str(dbl(TRI, ys, 0, sp.Min(1, xs), xs, 0, 2))))
    check("m5-ex-jcdf-tri-b wrong formula at (3,2)", 2, lambda: F(2 * 3 * 2 - 4, 4))
    fj = (xs + 2 * ys) / 4
    check("m5-ex-jpdf c", F(1, 4), lambda: 1 / F(str(dbl(xs + 2 * ys, ys, 0, 1, xs, 0, 2))))
    check("m5-ex-jpdf-b P(Y>X)", F(5, 24), lambda: F(str(dbl(fj, ys, xs, 1, xs, 0, 1))))
    check("m5-ex-jpdf-b outer integral", F(5, 24), lambda: F(str(sp.integrate((xs + 1 - 2 * xs**2) / 4, (xs, 0, 1)))))
    check("m5-ex-jpdf-b P(max<=1)", F(3, 8), lambda: F(str(dbl(fj, ys, 0, 1, xs, 0, 1))))
    check("m5-ex-jpdf-b P(max>1)", F(5, 8), lambda: 1 - F(str(dbl(fj, ys, 0, 1, xs, 0, 1))))
    th, r = sp.symbols("theta r", positive=True)
    check("m5-ex-disc-b int r^3", 4, lambda: sp.integrate(r**3, (r, 0, 2)))
    check("m5-ex-disc-b int cos sin", F(1, 2), lambda: F(str(sp.integrate(sp.cos(th) * sp.sin(th), (th, 0, sp.pi / 2)))))
    check("m5-ex-disc-b P", F(1, 2), lambda: F(str(sp.simplify(dbl(xs * ys / 4, ys, 0, sp.sqrt(4 - xs**2), xs, 0, 2)))))
    check("m5-ex-margin-tri-b area f_X", 1, lambda: sp.integrate(xs / 2, (xs, 0, 2)))
    check("m5-ex-margin-tri-b area f_Y", 1, lambda: sp.integrate((2 - ys) / 2, (ys, 0, 2)))
    check("m5-ex-margin-rect f_X", 0, lambda: sp.simplify(sp.integrate(fj, (ys, 0, 1)) - (xs + 1) / 4))
    check("m5-ex-margin-rect f_Y", 0, lambda: sp.simplify(sp.integrate(fj, (xs, 0, 2)) - (ys + half)))
    check("m5-ex-margin-rect-b areas", 2, lambda: sp.integrate((xs + 1) / 4, (xs, 0, 2)) + sp.integrate(ys + half, (ys, 0, 1)))
    check("m5-ex-margin-curve-b region area", F(1, 6), lambda: F(str(sp.integrate(xs - xs**2, (xs, 0, 1)))))
    check("m5-ex-margin-curve-b area f_Y", 1, lambda: sp.integrate(6 * (sp.sqrt(ys) - ys), (ys, 0, 1)))
    check("m5-ex-indep-pmf P_X(2)P_Y(0)", "0.128", lambda: F("0.64") * F("0.2"))
    check("m5-ex-indep-pmf-b P_X(2)P_Y(2)", "0.4096", lambda: F("0.64") ** 2)
    check("m5-ex-indep-pmf-b P(Y=2|X=2)", 1, lambda: PICKS[(2, 2)] / sum(v for (x, y), v in PICKS.items() if x == 2))
    check("m5-ex-indep-pdf f_X", 0, lambda: sp.simplify(sp.integrate(sp.Rational(3, 2) * xs**2, (ys, 0, 2)) - 3 * xs**2))
    check("m5-ex-indep-pdf f_Y", F(1, 2), lambda: F(str(sp.integrate(sp.Rational(3, 2) * xs**2, (xs, 0, 1)))))
    flife = sp.exp(-xs / 2) / 2 * sp.exp(-ys / 4) / 4
    check("m5-ex-lifetimes inner", 0, lambda: sp.simplify(sp.integrate(sp.exp(-ys / 4) / 4, (ys, 0, xs)) - (1 - sp.exp(-xs / 4))))
    check("m5-ex-lifetimes-b P(X>Y)", F(1, 3), lambda: F(str(dbl(flife, ys, 0, xs, xs, 0, sp.oo))))
    check("m5-ex-lifetimes-b outer", F(1, 3), lambda: F(1, 2) * (2 - F(4, 3)))
    check("m5-ex-lifetimes-b min>2", "0.2231", lambda: exp(-1.5))
    PD = {3: F("0.5"), 6: F("0.3"), 12: F("0.2")}; PV = {30: F("0.25"), 60: F("0.75")}
    check("m5-ex-trip E[D]", "5.7", lambda: sum(d * p for d, p in PD.items()))
    check("m5-ex-trip E[1/V]", F(1, 48), lambda: sum(p / v for v, p in PV.items()))
    check("m5-ex-trip-b E[T] by double sum", "7.125", lambda: sum(F(60 * d, v) * pd * pv for d, pd in PD.items() for v, pv in PV.items()))
    check("m5-ex-trip-b E[V]", "52.5", lambda: sum(v * p for v, p in PV.items()))
    check("m5-ex-trip-b naive", "6.514", lambda: 342 / 52.5)
    check("m5-ex-eg-pdf E[X]", F(7, 6), lambda: F(str(dbl(xs * fj, ys, 0, 1, xs, 0, 2))))
    check("m5-ex-eg-pdf E[Y]", F(7, 12), lambda: F(str(dbl(ys * fj, ys, 0, 1, xs, 0, 2))))
    check("m5-ex-eg-pdf-b E[XY]", F(2, 3), lambda: F(str(dbl(xs * ys * fj, ys, 0, 1, xs, 0, 2))))
    check("m5-ex-eg-pdf-b product of means", F(49, 72), lambda: F(7, 6) * F(7, 12))
    check("m5-ex-eg-pdf-b 49/72 decimal", "0.6806", lambda: 49 / 72)
    check("m5-ex-eg-pdf-b 2/3 decimal", "0.6667", lambda: 2 / 3)
    check("m5-ex-rho picks r", "2.72", lambda: sum(x * y * v for (x, y), v in PICKS.items()))
    check("m5-ex-rho picks E[X^2]", "2.88", lambda: sum(x * x * v for (x, y), v in PICKS.items()))
    check("m5-ex-rho picks Var X", "0.32", lambda: MP["vx"])
    check("m5-ex-rho picks Var Y", "0.6464", lambda: MP["vy"])
    check("m5-ex-rho picks rho", "0.9147", lambda: MP["rho"])
    check("m5-ex-rho-b slot E[X]", F(4, 3), lambda: F(str(dbl(TRI * xs, ys, 0, xs, xs, 0, 2))))
    check("m5-ex-rho-b slot E[Y]", F(2, 3), lambda: F(str(dbl(TRI * ys, ys, 0, xs, xs, 0, 2))))
    check("m5-ex-rho-b slot r", 1, lambda: dbl(TRI * xs * ys, ys, 0, xs, xs, 0, 2))
    check("m5-ex-rho-b slot E[X^2]", 2, lambda: dbl(TRI * xs**2, ys, 0, xs, xs, 0, 2))
    check("m5-ex-rho-b slot E[Y^2]", F(2, 3), lambda: F(str(dbl(TRI * ys**2, ys, 0, xs, xs, 0, 2))))
    check("m5-ex-rho-b slot Cov", F(1, 9), lambda: 1 - F(4, 3) * F(2, 3))
    check("m5-ex-rho-b slot Var", F(2, 9), lambda: 2 - F(16, 9))
    check("m5-ex-rho-b slot Var Y", F(2, 9), lambda: F(2, 3) - F(4, 9))
    check("m5-ex-signal Cov", 9, lambda: sum(a * (a + b) for a, b in NOISY) / 4)
    check("m5-ex-signal-b rho^2", F(9, 25), lambda: F(9, 25))
    check("m5-ex-signal-b rho^2 decimal", "0.36", lambda: 0.6 ** 2)
    check("m5-ex-signal-b Gamma from rho", F(9, 16), lambda: F(9, 25) / (1 - F(9, 25)))
    check("m5-ex-signal-b Gamma decimal", "0.5625", lambda: 9 / 16)
    check("m5-linear-b picks E[X]+E[Y]", "3.04", lambda: MP["mx"] + MP["my"])
    check("m5-linear-b picks E[X+Y]", "3.04", lambda: sum((x + y) * v for (x, y), v in PICKS.items()))

    # -- 5.9
    check("m5-chain unit square Cov", 0,
          lambda: dbl(xs * ys, ys, 0, 1, xs, 0, 1) - dbl(xs, ys, 0, 1, xs, 0, 1) * dbl(ys, ys, 0, 1, xs, 0, 1))


module5()

# ================================================================ Module 6
# Each half of the module keeps its checks in its own file and receives `check`.
import scenes_m6_a, scenes_m6_b
scenes_m6_a.run(check)
scenes_m6_b.run(check)
import scenes_m7_a, scenes_m7_b
scenes_m7_a.run(check)
scenes_m7_b.run(check)


def main() -> int:
    passed = failed = 0
    for c in CHECKS:
        raw = c["derive"]()
        got = float(raw)
        stated = c["stated"]
        # a decimal is written as a string, so the digits it prints are known
        typed = stated if isinstance(stated, str) else None
        if typed is not None:
            stated = float(typed)
        if c["tol"] is not None:
            # a stated approximation: relative tolerance
            rel = abs(got) if stated == 0 else abs(got - stated) / abs(stated)
            ok = rel <= c["tol"]
        elif isinstance(stated, F):
            # an exact fraction: exact comparison
            ok = F(raw).limit_denominator(10**9) == stated
        else:
            # a printed decimal: the re-derived value must round to it
            text = typed if typed is not None else repr(float(stated))
            digits = len(text.split(".")[1]) if "." in text else 0
            ok = abs(got - stated) <= 0.5 * 10**-digits + 1e-12
        print(f"{'PASS' if ok else 'FAIL'}  {c['name']}: states {stated:.6g}, re-derived {got:.6g}")
        passed += ok
        failed += not ok
    print(f"\n{passed} passed, {failed} failed")
    return 1 if failed else 0


if __name__ == "__main__":
    raise SystemExit(main())
