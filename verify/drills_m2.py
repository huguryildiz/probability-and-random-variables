"""Re-derives every number stated in the Module 2 practice solutions.

Each entry of CHECKS reaches a stated number by a route the worked solution
does not take. A tree question is rebuilt as a weighted sample space of
whole paths and the events are summed over it. A counting question lists
its outcomes with itertools and counts them, or, where the list is too
long, multiplies a without-replacement tree. An independent-trials question
lists every sequence of trials with its probability. A yes/no conclusion
is a 1/0 entry. Where a solution states a rounded decimal, the re-derived
value must round to exactly the digits the question prints.

Run from verify/:  ../.venv/bin/python drills_m2.py
"""

import math
import sys
from fractions import Fraction as F
from itertools import combinations, permutations, product

JS_FILE = "93_drill_m2.js"  # the question data these checks are tied to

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


def seqs(probs, n):
    """Every sequence of n independent trials with its probability; probs is {symbol: p}."""
    out = []
    for s in product(list(probs), repeat=n):
        p = F(1)
        for x in s:
            p *= probs[x]
        out.append((s, p))
    return out


# ── D2-01 four short parts ───────────────────────────────────────────────────
pairs10 = list(product(range(1, 11), repeat=2))
chk("D2-01 (a) P(max <= 7)", F(49, 100), lambda: F(sum(max(s) <= 7 for s in pairs10), 100))
chk("D2-01 (a) P(max >= 8)", F(51, 100), lambda: F(sum(max(s) >= 8 for s in pairs10), 100))
chk("D2-01 (check) pairs with a number >= 8", 51, lambda: sum(max(s) >= 8 for s in pairs10))
# every first roll and, after 1-3, every second roll, as weighted paths
S01 = []
for a in range(1, 7):
    if a <= 3:
        S01 += [((a, b), F(1, 36)) for b in range(1, 7)]
    else:
        S01.append(((a,), F(1, 6)))
SUM6 = lambda s: sum(s) >= 6
TWO = lambda s: len(s) == 2
chk("D2-01 (b) P(sum >= 6)", F(5, 12), lambda: wsum(S01, SUM6))
chk("D2-01 (b) P(sum >= 6 with two rolls) = 9/36", F(9, 36), lambda: wsum(S01, lambda s: SUM6(s) and TWO(s)))
chk("D2-01 (b) P(first roll 6) = 6/36", F(6, 36), lambda: wsum(S01, lambda s: s == (6,)))
chk("D2-01 (c) P(two rolls | sum >= 6)", F(3, 5), lambda: wcond(S01, TWO, SUM6))
chk("D2-01 (d) ln 0.01 / ln 0.85", 28.34, lambda: math.log(0.01) / math.log(0.85))
chk("D2-01 (d) smallest n", 29, lambda: next(n for n in range(1, 200) if 1 - D("0.85") ** n >= D("0.99")))
chk("D2-01 (check) 0.85^28", 0.01056, lambda: D("0.85") ** 28)
chk("D2-01 (check) 0.85^29", 0.008977, lambda: D("0.85") ** 29)

# ── D2-02 two landings ───────────────────────────────────────────────────────
S02 = [(("S", "S"), F(3, 5) * F(5, 6)), (("S", "F"), F(3, 5) * F(1, 6)),
       (("F", "S"), F(2, 5) * F(1, 3)), (("F", "F"), F(2, 5) * F(2, 3))]
ONE = lambda s: s.count("S") == 1
chk("D2-02 (a) P(S1 S2)", F(15, 30), lambda: wsum(S02, lambda s: s == ("S", "S")))
chk("D2-02 (a) P(S1 F2)", F(3, 30), lambda: wsum(S02, lambda s: s == ("S", "F")))
chk("D2-02 (a) P(F1 S2)", F(4, 30), lambda: wsum(S02, lambda s: s == ("F", "S")))
chk("D2-02 (a) P(F1 F2)", F(8, 30), lambda: wsum(S02, lambda s: s == ("F", "F")))
chk("D2-02 (b) P(exactly one)", F(7, 30), lambda: wsum(S02, ONE))
chk("D2-02 (c) P(S2)", F(19, 30), lambda: wsum(S02, lambda s: s[1] == "S"))
chk("D2-02 (c) P(S1) P(S2)", F(19, 50), lambda: wsum(S02, lambda s: s[0] == "S") * wsum(S02, lambda s: s[1] == "S"))
chk("D2-02 (c) P(S1 cap S2)", F(1, 2), lambda: wsum(S02, lambda s: s == ("S", "S")))
chk("D2-02 (d) P(S1 | exactly one)", F(3, 7), lambda: wcond(S02, lambda s: s[0] == "S", ONE))
chk("D2-02 (check) P(F2)", F(11, 30), lambda: wsum(S02, lambda s: s[1] == "F"))

# ── D2-03 three bit generators ───────────────────────────────────────────────
# generator g in {b, f1, f2}, each 1/3, then two bits independent given g
p1 = {"b": F(4, 5), "f1": F(1, 2), "f2": F(1, 2)}
S03 = [((g, x, y), F(1, 3) * (p1[g] if x else 1 - p1[g]) * (p1[g] if y else 1 - p1[g]))
       for g in p1 for x in (0, 1) for y in (0, 1)]
GB = lambda s: s[0] == "b"
chk("D2-03 (a) P(G_b cap 1)", F(4, 15), lambda: wsum(S03, lambda s: GB(s) and s[1]))
chk("D2-03 (a) P(G_b cap 0)", F(1, 15), lambda: wsum(S03, lambda s: GB(s) and not s[1]))
chk("D2-03 (a) P(fair cap 1)", F(5, 15), lambda: wsum(S03, lambda s: not GB(s) and s[1]))
chk("D2-03 (a) P(1)", F(3, 5), lambda: wsum(S03, lambda s: s[1] == 1))
chk("D2-03 (b) P(G_b | 1)", F(4, 9), lambda: wcond(S03, GB, lambda s: s[1] == 1))
chk("D2-03 (c) P(0)", F(6, 15), lambda: wsum(S03, lambda s: s[1] == 0))
chk("D2-03 (c) P(G_b | 0)", F(1, 6), lambda: wcond(S03, GB, lambda s: s[1] == 0))
chk("D2-03 (d) P(11 | G_b)", F(16, 25), lambda: wcond(S03, lambda s: s[1] and s[2], GB))
chk("D2-03 (d) P(G_b cap 11)", F(16, 75), lambda: wsum(S03, lambda s: GB(s) and s[1] and s[2]))
chk("D2-03 (d) P(fair cap 11)", F(1, 6), lambda: wsum(S03, lambda s: not GB(s) and s[1] and s[2]))
chk("D2-03 (d) P(G_b | 11)", F(32, 57), lambda: wcond(S03, GB, lambda s: s[1] and s[2]))

# ── D2-04 chip test, counted as an integer population ────────────────────────
N04 = 2000 * 10 ** 5                       # every rate below is a whole number of chips
DEF = N04 // 2000
pos_d, pos_g = DEF * 98 // 100, (N04 - DEF) * 2 // 100
pp_d, pp_g = DEF * 98 * 98 // 10 ** 4, (N04 - DEF) * 2 * 2 // 10 ** 4
chk("D2-04 P(D)", 0.0005, lambda: F(DEF, N04))
chk("D2-04 (a) P(- | D)", 0.02, lambda: F(DEF - pos_d, DEF))
chk("D2-04 (b) P(D cap +)", 0.00049, lambda: F(pos_d, N04))
chk("D2-04 (b) P(D^c cap +)", 0.01999, lambda: F(pos_g, N04))
chk("D2-04 (b) P(+)", 0.02048, lambda: F(pos_d + pos_g, N04))
chk("D2-04 (c) P(D | +)", 0.02393, lambda: F(pos_d, pos_d + pos_g))
chk("D2-04 (d) P(D cap ++)", 0.0004802, lambda: F(pp_d, N04))
chk("D2-04 (d) P(D^c cap ++)", 0.0003998, lambda: F(pp_g, N04))
chk("D2-04 (d) P(++)", 0.00088, lambda: F(pp_d + pp_g, N04))
chk("D2-04 (d) P(D | ++)", 0.5457, lambda: F(pp_d, pp_d + pp_g))
chk("D2-04 (check) defective in 100000", 50, lambda: 100000 // 2000)
chk("D2-04 (check) defective positives", 49, lambda: 50 * 98 // 100)
chk("D2-04 (check) good in 100000", 99950, lambda: 100000 - 50)
chk("D2-04 (check) good positives", 1999, lambda: 99950 * 2 // 100)
chk("D2-04 (check) positives", 2048, lambda: 49 + 1999)
chk("D2-04 (c) false to true positives, about 41 to 1", 41, lambda: round(F(1999, 49)))
chk("D2-04 (fig) P(D^c cap -)", 0.97951, lambda: F(N04 - DEF - pos_g, N04))
chk("D2-04 (fig) P(D cap -)", 0.00001, lambda: F(DEF - pos_d, N04))

# ── D2-05 bonded pairs ───────────────────────────────────────────────────────
S05 = [((1, 1), F(5, 8) * F(7, 8)), ((1, 0), F(5, 8) * F(1, 8)),
       ((0, 1), F(3, 8) * F(1, 2)), ((0, 0), F(3, 8) * F(1, 2))]
chk("D2-05 (a) P(G1 G2)", F(35, 64), lambda: wsum(S05, lambda s: s == (1, 1)))
chk("D2-05 (a) P(G1 G2^c)", F(5, 64), lambda: wsum(S05, lambda s: s == (1, 0)))
chk("D2-05 (a) P(G1^c G2)", F(12, 64), lambda: wsum(S05, lambda s: s == (0, 1)))
chk("D2-05 (a) P(exactly one)", F(17, 64), lambda: wsum(S05, lambda s: sum(s) == 1))
chk("D2-05 (b) P(both bad)", F(3, 16), lambda: wsum(S05, lambda s: s == (0, 0)))
chk("D2-05 (c) P(G2)", F(47, 64), lambda: wsum(S05, lambda s: s[1] == 1))
chk("D2-05 (d) P(G1 cap G2) in 512ths", F(280, 512), lambda: wsum(S05, lambda s: s == (1, 1)))
chk("D2-05 (d) P(G1) P(G2)", F(235, 512), lambda: wsum(S05, lambda s: s[0]) * wsum(S05, lambda s: s[1]))
chk("D2-05 (check) P(G2 | G1)", F(7, 8), lambda: wcond(S05, lambda s: s[1], lambda s: s[0]))
chk("D2-05 (err) independent both bad", F(9, 64), lambda: wsum(S05, lambda s: not s[0]) ** 2)

# ── D2-06 weather station, the tree rebuilt from the givens ──────────────────
pf06 = {"forgot": D("0.75"), "swap": D("0.1")}                # P(fail | colleague)
S06 = [((c, f), (D("0.25") if c == "forgot" else D("0.75")) * (pf06[c] if f == "fail" else 1 - pf06[c]))
       for c in pf06 for f in ("fail", "ok")]
FG = lambda s: s[0] == "forgot"
FL = lambda s: s[1] == "fail"
chk("D2-06 model P(forgot)", 0.25, lambda: wsum(S06, FG))
chk("D2-06 (a) leaf forgot, failed", 0.1875, lambda: wsum(S06, lambda s: FG(s) and FL(s)))
chk("D2-06 (a) leaf forgot, working", 0.0625, lambda: wsum(S06, lambda s: FG(s) and not FL(s)))
chk("D2-06 (a) leaf swapped, failed", 0.075, lambda: wsum(S06, lambda s: not FG(s) and FL(s)))
chk("D2-06 (a) leaf swapped, working", 0.675, lambda: wsum(S06, lambda s: not FG(s) and not FL(s)))
chk("D2-06 (a) P(F^c)", 0.7375, lambda: wsum(S06, lambda s: not FL(s)))
chk("D2-06 (b) P(F)", 0.2625, lambda: wsum(S06, FL))
chk("D2-06 (b) P(forgot | F)", F(5, 7), lambda: wcond(S06, FG, FL))
chk("D2-06 (b) P(forgot | F) decimal", 0.7143, lambda: wcond(S06, FG, FL))
chk("D2-06 (c) P(F | forgot)", 0.75, lambda: wcond(S06, FL, FG))
chk("D2-06 (c) P(F | swapped)", 0.1, lambda: wcond(S06, FL, lambda s: not FG(s)))
chk("D2-06 (c) P(F^c | swapped)", 0.9, lambda: wcond(S06, lambda s: not FL(s), lambda s: not FG(s)))
# the check's 80 months: expected counts under the same tree
chk("D2-06 (check) forgotten months", 20, lambda: 80 * wsum(S06, FG))
chk("D2-06 (check) failures after forgetting", 15, lambda: 80 * wsum(S06, lambda s: FG(s) and FL(s)))
chk("D2-06 (check) months with a swap", 60, lambda: 80 * wsum(S06, lambda s: not FG(s)))
chk("D2-06 (check) failures after a swap", 6, lambda: 80 * wsum(S06, lambda s: not FG(s) and FL(s)))
chk("D2-06 (check) failures", 21, lambda: 80 * wsum(S06, FL))

# ── D2-07 accept-or-retest, every path of four tests then truncated ──────────
def run07(tests):
    """The path the rule follows on four test results (1 pass), and whether it accepts."""
    if tests[0]:
        return (tests[0],), True
    path, passes, fails = [0], 0, 0
    for t in tests[1:]:
        path.append(t)
        passes += t
        fails += 1 - t
        if passes == 2:
            return tuple(path), True
        if fails == 2:
            return tuple(path), False
    raise AssertionError("three retests always decide")


S07 = {}
for t in product((1, 0), repeat=4):
    p = F(1)
    for x in t:
        p *= F(2, 3) if x else F(1, 3)
    path, acc = run07(t)
    S07[(path, acc)] = S07.get((path, acc), F(0)) + p
L07 = [(k, v) for k, v in S07.items()]
leaf = lambda path: S07[[k for k in S07 if k[0] == path][0]]
chk("D2-07 (a) leaf P1", F(54, 81), lambda: leaf((1,)))
chk("D2-07 (a) leaf F1 P2 P3", F(12, 81), lambda: leaf((0, 1, 1)))
chk("D2-07 (a) leaf F1 P2 F3 P4", F(4, 81), lambda: leaf((0, 1, 0, 1)))
chk("D2-07 (a) leaf F1 P2 F3 F4", F(2, 81), lambda: leaf((0, 1, 0, 0)))
chk("D2-07 (a) leaf F1 F2 P3 P4", F(4, 81), lambda: leaf((0, 0, 1, 1)))
chk("D2-07 (a) leaf F1 F2 F3", F(3, 81), lambda: leaf((0, 0, 0)))
chk("D2-07 (a) leaves in units of 1/81", 81, lambda: sum(81 * v for v in S07.values()))
P3 = lambda k: len(k[0]) >= 3 and k[0][2] == 1
F3 = lambda k: len(k[0]) >= 3 and k[0][2] == 0
P2 = lambda k: len(k[0]) >= 2 and k[0][1] == 1
chk("D2-07 (b) P(P3)", F(2, 9), lambda: wsum(L07, P3))
chk("D2-07 (b) P(F3)", F(1, 9), lambda: wsum(L07, F3))
chk("D2-07 (b) P(P3) + P(F3)", F(1, 3), lambda: wsum(L07, lambda k: P3(k) or F3(k)))
chk("D2-07 (b) P(no test 3)", F(2, 3), lambda: wsum(L07, lambda k: len(k[0]) < 3))
chk("D2-07 (c) P(A)", F(74, 81), lambda: wsum(L07, lambda k: k[1]))
chk("D2-07 (c) P(P1 | A)", F(27, 37), lambda: wcond(L07, lambda k: k[0] == (1,), lambda k: k[1]))
chk("D2-07 (d) P(P2)", F(2, 9), lambda: wsum(L07, P2))
chk("D2-07 (d) P(P2 cap P3)", F(4, 27), lambda: wsum(L07, lambda k: P2(k) and P3(k)))
chk("D2-07 (d) P(P2) P(P3)", F(4, 81), lambda: wsum(L07, P2) * wsum(L07, P3))
chk("D2-07 (check) P(reject)", F(7, 81), lambda: wsum(L07, lambda k: not k[1]))

# ── D2-08 two sensors in random order ────────────────────────────────────────
pf = {"A": F(1, 3), "B": F(5, 6)}
S08 = []
for order in (("A", "B"), ("B", "A")):
    for h1, h2 in product((1, 0), repeat=2):
        p = F(1, 2)
        for s, h in zip(order, (h1, h2)):
            p *= pf[s] if h else 1 - pf[s]
        S08.append(((order[0], h1, h2), p))
H1 = lambda s: s[1] == 1
H2 = lambda s: s[2] == 1
chk("D2-08 (a) P(H1)", F(7, 12), lambda: wsum(S08, H1))
chk("D2-08 (a) P(A1 cap H1)", F(1, 6), lambda: wsum(S08, lambda s: s[0] == "A" and H1(s)))
chk("D2-08 (a) P(A1^c cap H1)", F(5, 12), lambda: wsum(S08, lambda s: s[0] == "B" and H1(s)))
chk("D2-08 (a) P(H2)", F(7, 12), lambda: wsum(S08, H2))
chk("D2-08 (b) P(H1 cap H2)", F(5, 18), lambda: wsum(S08, lambda s: H1(s) and H2(s)))
chk("D2-08 (c) P(H1) P(H2)", F(49, 144), lambda: wsum(S08, H1) * wsum(S08, H2))
chk("D2-08 (c) P(H1 cap H2) in 144ths", F(40, 144), lambda: wsum(S08, lambda s: H1(s) and H2(s)))
chk("D2-08 (d) P(A1 | H1)", F(2, 7), lambda: wcond(S08, lambda s: s[0] == "A", H1))
chk("D2-08 (fig) leaf A1 H1^c H2", F(10, 36), lambda: wsum(S08, lambda s: s == ("A", 0, 1)))

# ── D2-09 gearbox screen: full product space, the test drawn even without an alarm ──
# every (crack, alarm, test) triple with its probability; R needs an alarm and a positive test
pA09 = {1: D("0.95"), 0: D("0.04")}                      # P(alarm | crack state)
pT09 = {1: D("0.98"), 0: D("0.03")}                      # P(positive | crack state)
S09 = [((d, a, t), (D("0.002") if d else D("0.998"))
        * (pA09[d] if a else 1 - pA09[d]) * (pT09[d] if t else 1 - pT09[d]))
       for d in (1, 0) for a in (1, 0) for t in (1, 0)]
CR09 = lambda s: s[0] == 1                               # cracked
AL09 = lambda s: s[1] == 1                               # alarm
RP09 = lambda s: s[1] == 1 and s[2] == 1                 # replaced
chk("D2-09 (a) P(D cap A)", 0.0019, lambda: wsum(S09, lambda s: CR09(s) and AL09(s)))
chk("D2-09 (a) P(D^c)", 0.998, lambda: wsum(S09, lambda s: not CR09(s)))
chk("D2-09 (a) P(D^c cap A)", 0.03992, lambda: wsum(S09, lambda s: not CR09(s) and AL09(s)))
chk("D2-09 (a) P(A)", 0.04182, lambda: wsum(S09, AL09))
chk("D2-09 (a) P(D | A)", 0.04543, lambda: wcond(S09, CR09, AL09))
chk("D2-09 (b) P(R | D)", 0.931, lambda: wcond(S09, RP09, CR09))
chk("D2-09 (b) P(R | D^c)", 0.0012, lambda: wcond(S09, RP09, lambda s: not CR09(s)))
chk("D2-09 (c) P(D cap R)", 0.001862, lambda: wsum(S09, lambda s: CR09(s) and RP09(s)))
chk("D2-09 (c) P(D^c cap R)", 0.0011976, lambda: wsum(S09, lambda s: not CR09(s) and RP09(s)))
chk("D2-09 (c) P(R)", 0.0030596, lambda: wsum(S09, RP09))
chk("D2-09 (d) P(D^c | R)", 0.3914, lambda: wcond(S09, lambda s: not CR09(s), RP09))
chk("D2-09 (d) sound to cracked", 499, lambda: wsum(S09, lambda s: not CR09(s)) / wsum(S09, CR09))
# the check's ten million gearboxes, as expected whole counts
N09 = 10 ** 7
chk("D2-09 (check) cracked", 20000, lambda: N09 * wsum(S09, CR09))
chk("D2-09 (check) cracked and replaced", 18620, lambda: N09 * wsum(S09, lambda s: CR09(s) and RP09(s)))
chk("D2-09 (check) sound", 9980000, lambda: N09 * wsum(S09, lambda s: not CR09(s)))
chk("D2-09 (check) sound and replaced", 11976, lambda: N09 * wsum(S09, lambda s: not CR09(s) and RP09(s)))
chk("D2-09 (check) replacements", 30596, lambda: N09 * wsum(S09, RP09))
chk("D2-09 (check) not needed, as a ratio of counts", F(11976, 30596),
    lambda: F(N09 * wsum(S09, lambda s: not CR09(s) and RP09(s))) / F(N09 * wsum(S09, RP09)))
# figure leaves: cracked with an alarm and a negative test, no alarm, and the sound ones
chk("D2-09 (fig) leaf D, A, -", 0.000038, lambda: wsum(S09, lambda s: s == (1, 1, 0)))
chk("D2-09 (fig) leaf D, A^c", 0.0001, lambda: wsum(S09, lambda s: CR09(s) and not AL09(s)))
chk("D2-09 (fig) leaf D^c, A, -", 0.0387224, lambda: wsum(S09, lambda s: s == (0, 1, 0)))
chk("D2-09 (fig) leaf D^c, A^c", 0.95808, lambda: wsum(S09, lambda s: not CR09(s) and not AL09(s)))
chk("D2-09 (fig) P(A^c | D)", 0.05, lambda: wcond(S09, lambda s: not AL09(s), CR09))
chk("D2-09 (fig) P(A^c | D^c)", 0.96, lambda: wcond(S09, lambda s: not AL09(s), lambda s: not CR09(s)))
chk("D2-09 (fig) P(- | D)", 0.02, lambda: wcond(S09, lambda s: s[2] == 0, CR09))
chk("D2-09 (err) false-positive rate of the test", 0.03, lambda: wcond(S09, lambda s: s[2] == 1, lambda s: not CR09(s)))

# ── D2-10 spool declaration: spool and two test results as one space ───────────
pP10 = {"A": F(1, 5), "B": F(2, 3)}                      # P(pass | spool)
S10 = [((sp, t1, t2), F(1, 2) * (pP10[sp] if t1 else 1 - pP10[sp]) * (pP10[sp] if t2 else 1 - pP10[sp]))
       for sp in pP10 for t1 in (1, 0) for t2 in (1, 0)]
dec1 = lambda s: "B" if s[1] else "A"                    # one-length rule
dec2 = lambda s: "B" if s[1] or s[2] else "A"            # two-length rule
OK1 = lambda s: dec1(s) == s[0]
chk("D2-10 (a) leaf A, T", F(3, 30), lambda: wsum(S10, lambda s: s[0] == "A" and s[1]))
chk("D2-10 (a) leaf A, T^c", F(12, 30), lambda: wsum(S10, lambda s: s[0] == "A" and not s[1]))
chk("D2-10 (a) leaf B, T", F(10, 30), lambda: wsum(S10, lambda s: s[0] == "B" and s[1]))
chk("D2-10 (a) leaf B, T^c", F(5, 30), lambda: wsum(S10, lambda s: s[0] == "B" and not s[1]))
chk("D2-10 (a) 30 P(A cap T)", 3, lambda: 30 * wsum(S10, lambda s: s[0] == "A" and s[1] == 1))
chk("D2-10 (a) 30 P(A cap T^c)", 12, lambda: 30 * wsum(S10, lambda s: s[0] == "A" and s[1] == 0))
chk("D2-10 (a) 30 P(B cap T)", 10, lambda: 30 * wsum(S10, lambda s: s[0] == "B" and s[1] == 1))
chk("D2-10 (a) 30 P(B cap T^c)", 5, lambda: 30 * wsum(S10, lambda s: s[0] == "B" and s[1] == 0))
chk("D2-10 (a) P(T^c | A)", F(4, 5), lambda: wcond(S10, lambda s: s[1] == 0, lambda s: s[0] == "A"))
chk("D2-10 (a) P(T)", F(13, 30), lambda: wsum(S10, lambda s: s[1] == 1))
chk("D2-10 (b) P(C)", F(11, 15), lambda: wsum(S10, OK1))
chk("D2-10 (b) P(C) in 30ths", F(22, 30), lambda: wsum(S10, OK1))
chk("D2-10 (c) P(T^c)", F(17, 30), lambda: wsum(S10, lambda s: s[1] == 0))
chk("D2-10 (c) P(C | T)", F(10, 13), lambda: wcond(S10, OK1, lambda s: s[1] == 1))
chk("D2-10 (c) P(C | T^c)", F(12, 17), lambda: wcond(S10, OK1, lambda s: s[1] == 0))
chk("D2-10 (d) correct with spool B", F(4, 9), lambda: wsum(S10, lambda s: s[0] == "B" and dec2(s) == "B"))
chk("D2-10 (d) correct with spool A", F(8, 25), lambda: wsum(S10, lambda s: s[0] == "A" and dec2(s) == "A"))
chk("D2-10 (d) P(C), two lengths", F(172, 225), lambda: wsum(S10, lambda s: dec2(s) == s[0]))
chk("D2-10 (d) P(C), two lengths, decimal", 0.7644, lambda: wsum(S10, lambda s: dec2(s) == s[0]))
chk("D2-10 (d) P(C), one length, in 225ths", F(165, 225), lambda: wsum(S10, OK1))
chk("D2-10 (d) P(C), one length, decimal", 0.7333, lambda: wsum(S10, OK1))
chk("D2-10 (d) two-length rule better", 1, lambda: int(wsum(S10, lambda s: dec2(s) == s[0]) > wsum(S10, OK1)))
chk("D2-10 (check) P(wrong)", F(8, 30), lambda: wsum(S10, lambda s: not OK1(s)))
chk("D2-10 (err) P(T | B)", F(2, 3), lambda: wcond(S10, lambda s: s[1] == 1, lambda s: s[0] == "B"))

# ── D2-11 keypad codes, every code listed ────────────────────────────────────
KEYS = list(range(10)) + ["*", "#"]
codes = list(product(KEYS, repeat=5))
distinct = sum(1 for c in codes if len(set(c)) == 5)
nohash = sum(1 for c in codes if "#" not in c)
chk("D2-11 (a) |S|", 248832, lambda: len(codes))
chk("D2-11 (a) codes with five different keys", 95040, lambda: distinct)
chk("D2-11 (a) P(five different)", F(55, 144), lambda: F(distinct, len(codes)))
chk("D2-11 (a) P(five different) decimal", 0.3819, lambda: F(distinct, len(codes)))
chk("D2-11 (b) codes without #", 161051, lambda: nohash)
chk("D2-11 (b) P(at least one #)", F(87781, 248832), lambda: F(len(codes) - nohash, len(codes)))
chk("D2-11 (b) P(at least one #) decimal", 0.3528, lambda: F(len(codes) - nohash, len(codes)))
fit_c = [c for c in codes if c.count(0) == 2 and len(set(x for x in c if x != 0)) == 3]
fit_d = [c for c in codes if sorted(map(str, c)) == sorted(["0", "0", "*", "#", "5"])]
chk("D2-11 (c) codes that fit", 9900, lambda: len(fit_c))
chk("D2-11 (c) P(one guess opens)", F(1, 9900), lambda: F(1, len(fit_c)))
chk("D2-11 (c) positions of the two 0s", 10, lambda: len(list(combinations(range(5), 2))))
chk("D2-11 (d) codes that fit", 60, lambda: len(fit_d))
# three different guesses: list every ordered triple of guesses, count those that hit the code
chk("D2-11 (d) P(open within three)", F(1, 20),
    lambda: F(sum(1 for g in permutations(range(60), 3) if 0 in g), math.perm(60, 3)))
chk("D2-11 (d) P(open within three) as 3/60", F(3, 60),
    lambda: F(sum(1 for g in permutations(range(60), 3) if 0 in g), math.perm(60, 3)))
chk("D2-11 (check) P(shut after three)", F(57, 60),
    lambda: F(sum(1 for g in permutations(range(60), 3) if 0 not in g), math.perm(60, 3)))
chk("D2-11 (err) 5/12", F(5, 12), lambda: 5 * F(1, 12))

# ── D2-12 review panels, every set of six people listed ──────────────────────
staff = ["m"] * 10 + ["e"] * 8 + ["c"] * 5 + ["h"] * 4
G10 = lambda c: [staff[i] for i in c]
panels = [c for c in combinations(range(27), 6)
          if (lambda g: (g.count("m") == 2 and g.count("e") == 0) or (g.count("e") == 2 and g.count("m") == 0))(G10(c))]
mech = sum(1 for c in panels if G10(c).count("m") == 2)
elec = len(panels) - mech
civil1 = [c for c in panels if G10(c).count("c") == 1]
chk("D2-12 (a) mechanical pairs", 45, lambda: len(list(combinations(range(10), 2))))
chk("D2-12 (a) other four from civil and chemical", 126, lambda: len(list(combinations(range(9), 4))))
chk("D2-12 (a) electrical pairs", 28, lambda: len(list(combinations(range(8), 2))))
chk("D2-12 (a) mechanical-case panels", 5670, lambda: mech)
chk("D2-12 (a) electrical-case panels", 3528, lambda: elec)
chk("D2-12 (a) panels", 9198, lambda: len(panels))
chk("D2-12 (b) P(two mechanical)", F(45, 73), lambda: F(mech, len(panels)))
chk("D2-12 (c) one civil, three chemical", 20, lambda: len(list(combinations(range(5), 1))) * len(list(combinations(range(4), 3))))
chk("D2-12 (c) mechanical case with one civil", 900, lambda: sum(1 for c in civil1 if G10(c).count("m") == 2))
chk("D2-12 (c) electrical case with one civil", 560, lambda: sum(1 for c in civil1 if G10(c).count("e") == 2))
chk("D2-12 (c) panels with one civil", 1460, lambda: len(civil1))
chk("D2-12 (c) P(one civil)", F(10, 63), lambda: F(len(civil1), len(panels)))
chk("D2-12 (d) orders of six people", 720, lambda: len(list(permutations(range(6)))))
chk("D2-12 (d) ordered panels", 6622560, lambda: len(panels) * len(list(permutations(range(6)))))
chk("D2-12 (fig) mechanical case, not one civil", 4770, lambda: mech - sum(1 for c in civil1 if G10(c).count("m") == 2))
chk("D2-12 (fig) electrical case, not one civil", 2968, lambda: elec - sum(1 for c in civil1 if G10(c).count("e") == 2))
chk("D2-12 (err) engineers who are not mechanical", 17, lambda: sum(1 for x in staff if x != "m"))

# ── D2-13 36-card hands, every hand listed ───────────────────────────────────
deck = [(r, s) for r in range(9) for s in range(4)]
hands = list(combinations(range(36), 5))
def ranks(h):
    """The sorted list of rank multiplicities of a hand."""
    c = {}
    for i in h:
        c[deck[i][0]] = c.get(deck[i][0], 0) + 1
    return sorted(c.values())
four = sum(1 for h in hands if ranks(h) == [1, 4])
full = sum(1 for h in hands if ranks(h) == [2, 3])
chk("D2-13 (a) hands", 376992, lambda: len(hands))
chk("D2-13 (b) four of a kind", 288, lambda: four)
chk("D2-13 (b) fifth card choices", 32, lambda: 36 - 4)
chk("D2-13 (b) P(four of a kind)", F(1, 1309), lambda: F(four, len(hands)))
chk("D2-13 (c) full houses", 1728, lambda: full)
chk("D2-13 (c) P(full house)", F(6, 1309), lambda: F(full, len(hands)))
chk("D2-13 (c) full house over four of a kind", 6, lambda: F(full, four))
chk("D2-13 (d) ordered four-of-a-kind deals", 34560, lambda: four * len(list(permutations(range(5)))))
chk("D2-13 (d) student value", F(120, 1309), lambda: F(four * 120, len(hands)))
chk("D2-13 (d) student value decimal", 0.09167, lambda: F(four * 120, len(hands)))
chk("D2-13 (d) (36)_5", 45239040, lambda: math.prod(range(32, 37)))
chk("D2-13 (err) fifth card by rank only", 72, lambda: 9 * 8)

# ── D2-14 candy packs, every colour sequence listed once ─────────────────────
# colours 0..5, with 0 red and 4 blue
n12 = {"all": 0, "rb": 0, "nored": 0, "same": 0}
for t in product(range(6), repeat=8):
    n12["all"] += 1
    n12["rb"] += all(x in (0, 4) for x in t)
    n12["nored"] += 0 not in t
    n12["same"] += len(set(t)) == 1
chk("D2-14 (a) sequences", 1679616, lambda: n12["all"])
chk("D2-14 (b) red or blue only, sequences", 256, lambda: n12["rb"])
chk("D2-14 (b) P(red or blue only)", F(1, 6561), lambda: F(n12["rb"], n12["all"]))
chk("D2-14 (c) no red, sequences", 390625, lambda: n12["nored"])
chk("D2-14 (c) P(no red)", 0.2326, lambda: F(n12["nored"], n12["all"]))
chk("D2-14 (d) P(all one colour)", F(1, 279936), lambda: F(n12["same"], n12["all"]))
chk("D2-14 (d) first three different, sequences of three", 120, lambda: sum(1 for t in product(range(6), repeat=3) if len(set(t)) == 3))
chk("D2-14 (d) P(first three different)", F(5, 9), lambda: F(sum(1 for t in product(range(6), repeat=3) if len(set(t)) == 3), 216))
chk("D2-14 (err) mixtures of four red and four blue", 70, lambda: sum(1 for t in product("rb", repeat=8) if t.count("r") == 4))

# ── D2-15 capacitors, every set of four listed ───────────────────────────────
caps = [r for r in range(4) for _ in range(4)]
sets13 = list(combinations(range(16), 4))
def pattern(c):
    """The sorted multiplicities of ratings in a set, largest first, zeros dropped."""
    return tuple(sorted((v for v in (sum(caps[i] == r for i in c) for r in range(4)) if v), reverse=True))
cnt13 = {}
for c in sets13:
    cnt13[pattern(c)] = cnt13.get(pattern(c), 0) + 1
chk("D2-15 sets", 1820, lambda: len(sets13))
chk("D2-15 (a) P(all alike)", F(1, 455), lambda: F(cnt13[(4,)], len(sets13)))
chk("D2-15 (a) all alike sets", 4, lambda: cnt13[(4,)])
chk("D2-15 (b) all different sets", 256, lambda: cnt13[(1, 1, 1, 1)])
chk("D2-15 (b) P(all different)", F(64, 455), lambda: F(cnt13[(1, 1, 1, 1)], len(sets13)))
chk("D2-15 (c) two and two sets", 216, lambda: cnt13[(2, 2)])
chk("D2-15 (c) P(two and two)", F(54, 455), lambda: F(cnt13[(2, 2)], len(sets13)))
chk("D2-15 (c) pairs of capacitors of one rating, squared", 36, lambda: math.comb(4, 2) ** 2)
chk("D2-15 (d) tree product", F(384, 2730),
    lambda: F(sum(1 for o in permutations(range(16), 4) if len({caps[i] for i in o}) == 4), math.perm(16, 4)))
chk("D2-15 (check) three and one sets", 192, lambda: cnt13[(3, 1)])
chk("D2-15 (check) two, one and one sets", 1152, lambda: cnt13[(2, 1, 1)])
chk("D2-15 (err) four of one named rating", F(1, 1820),
    lambda: F(sum(1 for c in sets13 if all(caps[i] == 0 for i in c)), len(sets13)))

# ── D2-16 six-card hands: without-replacement trees and smaller lists ────────
def tree_all(good, total, k):
    """P(all k cards drawn without replacement come from `good` of `total`), as a product."""
    p = F(1)
    for j in range(k):
        p *= F(good - j, total - j)
    return p
chk("D2-16 hands", 20358520, lambda: F(1) / tree_all(6, 52, 6))
chk("D2-16 (a) red hands", 230230, lambda: sum(1 for _ in combinations(range(26), 6)))
chk("D2-16 (a) P(R)", F(253, 22372), lambda: tree_all(26, 52, 6))
chk("D2-16 (a) P(R) decimal", 0.01131, lambda: tree_all(26, 52, 6))
chk("D2-16 (b) face hands", 924, lambda: sum(1 for _ in combinations(range(12), 6)))
chk("D2-16 (b) P(F)", F(33, 727090), lambda: tree_all(12, 52, 6))
# face cards: 6 red, 6 black; list the 924 face hands and count the all-red ones
chk("D2-16 (c) P(R | F)", F(1, 924), lambda: F(sum(1 for h in combinations(range(12), 6) if all(i < 6 for i in h)), 924))
chk("D2-16 (c) P(R | F) decimal", 0.001082, lambda: F(1, sum(1 for _ in combinations(range(12), 6))))
chk("D2-16 (d) R and F independent", 0, lambda: int(tree_all(6, 52, 6) == tree_all(26, 52, 6) * tree_all(12, 52, 6)))

# ── D2-17 sensor tags ────────────────────────────────────────────────────────
tags = list(product((0, 1), repeat=7))
three = [t for t in tags if sum(t) == 3]
chk("D2-17 (a) tags", 128, lambda: len(tags))
chk("D2-17 (b) tags with three 1s", 35, lambda: len(three))
chk("D2-17 (b) ordered choices of three positions", 210, lambda: len(list(permutations(range(7), 3))))
chk("D2-17 (b) orders of three positions", 6, lambda: len(list(permutations(range(3)))))
chk("D2-17 (c) three-1 tags starting with 1", 15, lambda: sum(1 for t in three if t[0] == 1))
chk("D2-17 (c) P(first bit 1)", F(3, 7), lambda: F(sum(1 for t in three if t[0] == 1), len(three)))
chk("D2-17 (d) ternary tags", 210, lambda: sum(1 for t in product((0, 1, 2), repeat=7) if (t.count(0), t.count(1), t.count(2)) == (3, 2, 2)))
chk("D2-17 (d) 7!", 5040, lambda: len(list(permutations(range(7)))))
chk("D2-17 (d) 3! 2! 2!", 24, lambda: 6 * 2 * 2)

# ── D2-18 shift crews, every crew listed ─────────────────────────────────────
ENG, TEC = [f"E{i}" for i in range(1, 11)], [f"T{i}" for i in range(1, 7)]
crews_a = [(st, sup, sb) for st in permutations(ENG, 4) for sup in TEC for sb in ENG if sb not in st]
chk("D2-18 (a) station assignments", 5040, lambda: len(list(permutations(ENG, 4))))
chk("D2-18 (a) crews", 181440, lambda: len(crews_a))
chk("D2-18 (b) crews", 332640, lambda: sum(1 for st in permutations(ENG, 4) for sup in TEC
                                           for sb in ENG + TEC if sb not in st and sb != sup))
chk("D2-18 (c) assignments without E1", 3024, lambda: len(list(permutations(ENG[1:], 4))))
chk("D2-18 (c) P(E1 at a station)", F(2, 5), lambda: F(sum(1 for c in crews_a if "E1" in c[0]), len(crews_a)))
chk("D2-18 (d) P(E1 standby)", F(1, 10), lambda: F(sum(1 for c in crews_a if c[2] == "E1"), len(crews_a)))
chk("D2-18 (d) P(E1 in crew)", F(1, 2), lambda: F(sum(1 for c in crews_a if "E1" in c[0] or c[2] == "E1"), len(crews_a)))
chk("D2-18 (b) people not yet chosen", 11, lambda: 16 - 5)
chk("D2-18 (err) unordered stations", 210, lambda: len(list(combinations(ENG, 4))))

# ── D2-19 flight crews, every crew listed ────────────────────────────────────
NAV, MEC = [f"N{i}" for i in range(5)], [f"M{i}" for i in range(4)]
crews17 = set()
for pil in ("P1", "P2"):
    for nav in combinations(NAV + ["X"], 2):
        for mec in combinations(MEC + ["X"], 2):
            if not set(nav) & set(mec):
                crews17.add((pil, nav, mec))
student = [(pil, nav, mec) for pil in ("P1", "P2") for nav in combinations(NAV + ["X"], 2) for mec in combinations(MEC + ["X"], 2)]
chk("D2-19 (a) crews without X", 120, lambda: sum(1 for c in crews17 if "X" not in c[1] + c[2]))
chk("D2-19 (b) X as navigator", 60, lambda: sum(1 for c in crews17 if "X" in c[1]))
chk("D2-19 (b) X as mechanic", 80, lambda: sum(1 for c in crews17 if "X" in c[2]))
chk("D2-19 (b) crews", 260, lambda: len(crews17))
chk("D2-19 (c) student selections", 300, lambda: len(student))
chk("D2-19 (c) selections naming X twice", 40, lambda: sum(1 for c in student if "X" in c[1] and "X" in c[2]))
chk("D2-19 (d) crews with X", 140, lambda: sum(1 for c in crews17 if "X" in c[1] + c[2]))
chk("D2-19 (d) P(X in crew)", F(7, 13), lambda: F(sum(1 for c in crews17 if "X" in c[1] + c[2]), len(crews17)))

# ── D2-20 scratch cards: every set of star positions listed ────────────────────
star3 = list(combinations(range(10), 3))                 # all star sets on a row of 10
scr3, scr4 = set(range(3)), set(range(4))                # the boxes she scratches
hits20 = lambda st, scr: len(set(st) & scr)              # stars among the scratched boxes
chk("D2-20 (a) star sets", 120, lambda: len(star3))
chk("D2-20 (a) P(win)", F(1, 120), lambda: F(sum(1 for st in star3 if hits20(st, scr3) == 3), len(star3)))
# (b) the winning probability for each row length, from the listed star sets
win20 = lambda n: F(1, sum(1 for _ in combinations(range(n), 3)))
chk("D2-20 (b) star sets needed, 1/0.005", 200, lambda: 1 / D("0.005"))
chk("D2-20 (b) star sets on 11 boxes", 165, lambda: sum(1 for _ in combinations(range(11), 3)))
chk("D2-20 (b) star sets on 12 boxes", 220, lambda: sum(1 for _ in combinations(range(12), 3)))
chk("D2-20 (b) smallest n", 12, lambda: next(n for n in range(3, 40) if win20(n) <= D("0.005")))
chk("D2-20 (b) P(win) with 12 boxes", F(1, 220), lambda: win20(12))
chk("D2-20 (b) P(win) with 12 boxes, decimal", 0.004545, lambda: win20(12))
chk("D2-20 (c) star sets inside the four", 4, lambda: sum(1 for st in star3 if hits20(st, scr4) == 3))
chk("D2-20 (c) P(win)", F(1, 30), lambda: F(sum(1 for st in star3 if hits20(st, scr4) == 3), len(star3)))
chk("D2-20 (d) star sets with two among the four", 36, lambda: sum(1 for st in star3 if hits20(st, scr4) == 2))
chk("D2-20 (d) ways to place two stars in the four", 6, lambda: len(list(combinations(range(4), 2))))
chk("D2-20 (d) P(two stars)", F(3, 10), lambda: F(sum(1 for st in star3 if hits20(st, scr4) == 2), len(star3)))
chk("D2-20 (fig) star sets with none among the four", 20, lambda: sum(1 for st in star3 if hits20(st, scr4) == 0))
chk("D2-20 (fig) star sets with one among the four", 60, lambda: sum(1 for st in star3 if hits20(st, scr4) == 1))
# the check's other count: stars fixed at boxes 0, 1, 2, scratched sets of four listed
scrsets = list(combinations(range(10), 4))
chk("D2-20 (check) scratched sets", 210, lambda: len(scrsets))
chk("D2-20 (check) sets with all three stars", 7, lambda: sum(1 for c in scrsets if len(set(c) & {0, 1, 2}) == 3))
chk("D2-20 (check) sets with exactly two stars", 63, lambda: sum(1 for c in scrsets if len(set(c) & {0, 1, 2}) == 2))
chk("D2-20 (check) P(win), other count", F(7, 210), lambda: F(sum(1 for c in scrsets if len(set(c) & {0, 1, 2}) == 3), len(scrsets)))
chk("D2-20 (check) P(two), other count", F(63, 210), lambda: F(sum(1 for c in scrsets if len(set(c) & {0, 1, 2}) == 2), len(scrsets)))
# ordered scratches of three boxes, every order listed
chk("D2-20 (check) tree, ordered scratches", F(1, 120),
    lambda: F(sum(1 for o in permutations(range(10), 3) if set(o) == {0, 1, 2}), math.perm(10, 3)))
chk("D2-20 (err) with replacement", 0.027, lambda: wsum(seqs({1: F(3, 10), 0: F(7, 10)}, 3), all))

# ── D2-21 six-bit code words, every word listed ──────────────────────────────
W18 = seqs({1: F(1, 3), 0: F(2, 3)}, 6)
K18 = lambda k: wsum(W18, lambda s: sum(s) == k)
chk("D2-21 (a) P(001010)", F(16, 729), lambda: wsum(W18, lambda s: s == (0, 0, 1, 0, 1, 0)))
chk("D2-21 (b) words with three 1s", 20, lambda: sum(1 for s, _ in W18 if sum(s) == 3))
chk("D2-21 (b) one word with three 1s", F(8, 729), lambda: wsum(W18, lambda s: s == (1, 1, 1, 0, 0, 0)))
chk("D2-21 (b) P(K=3)", F(160, 729), lambda: K18(3))
chk("D2-21 (c) P(K=0)", F(64, 729), lambda: K18(0))
chk("D2-21 (c) P(K>=1)", F(665, 729), lambda: 1 - K18(0))
chk("D2-21 (d) 729 P(K=1)", 192, lambda: 729 * K18(1))
chk("D2-21 (d) 729 P(K=2)", 240, lambda: 729 * K18(2))
chk("D2-21 (d) 729 P(K=4)", 60, lambda: 729 * K18(4))
chk("D2-21 (d) 729 P(K=5)", 12, lambda: 729 * K18(5))
chk("D2-21 (d) P(K=2)", F(80, 243), lambda: K18(2))
chk("D2-21 (d) most likely k", 2, lambda: max(range(7), key=K18))
chk("D2-21 (d) np", 2, lambda: 6 * F(1, 3))

# ── D2-22 titles, every 8-season record listed ───────────────────────────────
W19 = seqs({1: F(1, 4), 0: F(3, 4)}, 8)
chk("D2-22 model p", F(1, 4), lambda: F(9, 36))
chk("D2-22 (a) five titles in a row", F(1, 1024), lambda: wsum(seqs({1: F(1, 4), 0: F(3, 4)}, 5), lambda s: all(s)))
chk("D2-22 (b) 65536 P(K=7)", 24, lambda: 65536 * wsum(W19, lambda s: sum(s) == 7))
chk("D2-22 (b) P(K>=7)", F(25, 65536), lambda: wsum(W19, lambda s: sum(s) >= 7))
chk("D2-22 (b) P(K>=7) decimal", 0.0003815, lambda: wsum(W19, lambda s: sum(s) >= 7))
chk("D2-22 (c) P(K=0)", F(6561, 65536), lambda: wsum(W19, lambda s: sum(s) == 0))
chk("D2-22 (c) P(K=0) decimal", 0.1001, lambda: wsum(W19, lambda s: sum(s) == 0))
chk("D2-22 (check) P(K<=6)", F(65511, 65536), lambda: wsum(W19, lambda s: sum(s) <= 6))
chk("D2-22 (err) one sequence of seven wins", F(3, 65536), lambda: wsum(W19, lambda s: s == (1,) * 7 + (0,)))

# ── D2-23 bus mornings, every 6-morning record listed ────────────────────────
W20 = seqs({"E": F(1, 4), "O": F(5, 8), "L": F(1, 8)}, 6)
cnt = lambda s, c: s.count(c)
chk("D2-23 (a) P(EOOLOE)", F(125, 65536), lambda: wsum(W20, lambda s: "".join(s) == "EOOLOE"))
chk("D2-23 (b) multinomial coefficient", 60, lambda: sum(1 for s, _ in W20 if (cnt(s, "E"), cnt(s, "O"), cnt(s, "L")) == (2, 3, 1)))
chk("D2-23 (b) P(2,3,1)", F(1875, 16384), lambda: wsum(W20, lambda s: (cnt(s, "E"), cnt(s, "O"), cnt(s, "L")) == (2, 3, 1)))
chk("D2-23 (b) P(2,3,1) in 65536ths", F(7500, 65536), lambda: wsum(W20, lambda s: (cnt(s, "E"), cnt(s, "O"), cnt(s, "L")) == (2, 3, 1)))
chk("D2-23 (b) P(2,3,1) decimal", 0.1144, lambda: wsum(W20, lambda s: (cnt(s, "E"), cnt(s, "O"), cnt(s, "L")) == (2, 3, 1)))
chk("D2-23 (c) P(N_L=1)", F(50421, 131072), lambda: wsum(W20, lambda s: cnt(s, "L") == 1))
chk("D2-23 (c) P(N_L=1) decimal", 0.3847, lambda: wsum(W20, lambda s: cnt(s, "L") == 1))
for k, v in zip(range(4), (15625, 37500, 9000, 160)):
    chk(f"D2-23 (d) 262144 P(N_E=N_L={k})", v, (lambda k=k: 262144 * wsum(W20, lambda s: cnt(s, "E") == k == cnt(s, "L"))))
chk("D2-23 (d) multinomial 6!/(1!1!4!)", 30, lambda: sum(1 for s, _ in W20 if (cnt(s, "E"), cnt(s, "L")) == (1, 1)))
chk("D2-23 (d) k=1 term per 131072", F(625, 131072), lambda: wsum(W20, lambda s: "".join(s) == "ELOOOO"))
chk("D2-23 (d) P(N_E=N_L)", F(62285, 262144), lambda: wsum(W20, lambda s: cnt(s, "E") == cnt(s, "L")))
chk("D2-23 (d) P(N_E=N_L) decimal", 0.2376, lambda: wsum(W20, lambda s: cnt(s, "E") == cnt(s, "L")))
chk("D2-23 (check) places for the late morning", 6, lambda: len(list(combinations(range(6), 1))))
chk("D2-23 (check) places for two early among five", 10, lambda: len(list(combinations(range(5), 2))))
chk("D2-23 (err) places of the early mornings", 15, lambda: len(list(combinations(range(6), 2))))

# ── D2-24 best of three, every game record of three games listed ─────────────
def series(p):
    """Every record of three games (1 = H wins), truncated when a team has two."""
    host_H = (True, False, True)
    out = {}
    for g in product((1, 0), repeat=3):
        pr = F(1)
        for w, h in zip(g, host_H):
            q = p if h else 1 - p
            pr *= q if w else 1 - q
        played = 2 if g[0] == g[1] else 3
        key = g[:played]
        out[key] = out.get(key, F(0)) + pr
    return out
s21 = series(F(2, 3))
PH = lambda s: sum(v for k, v in s.items() if sum(k) == 2)
chk("D2-24 (a) P(H)", F(16, 27), lambda: PH(s21))
chk("D2-24 (a) leaf WW", F(6, 27), lambda: s21[(1, 1)])
chk("D2-24 (a) leaf WLW", F(8, 27), lambda: s21[(1, 0, 1)])
chk("D2-24 (a) leaf LWW", F(2, 27), lambda: s21[(0, 1, 1)])
chk("D2-24 (b) P(three games)", F(5, 9), lambda: sum(v for k, v in s21.items() if len(k) == 3))
# (c) the polynomial at many exact points, and its sign for p > 1/2
chk("D2-24 (c) P(H) = 2p - 3p^2 + 2p^3 at 40 points", 1,
    lambda: int(all(PH(series(F(i, 41))) == 2 * F(i, 41) - 3 * F(i, 41) ** 2 + 2 * F(i, 41) ** 3 for i in range(1, 41))))
chk("D2-24 (c) P(H) < p for 1/2 < p < 1", 1, lambda: int(all(PH(series(F(i, 100))) < F(i, 100) for i in range(51, 100))))
# the endpoint p = 1, where the host always wins and P(H) = p
chk("D2-24 (c) P(H) at p = 1", 1, lambda: PH(series(F(1))))
chk("D2-24 (err) binomial answer", F(20, 27), lambda: wsum(seqs({1: F(2, 3), 0: F(1, 3)}, 3), lambda s: sum(s) >= 2))
chk("D2-24 (fig) leaf LWL", F(1, 27), lambda: s21[(0, 1, 0)])
chk("D2-24 (fig) leaf WLL", F(4, 27), lambda: s21[(1, 0, 0)])

# ── D2-25 two batches: every sensor, or pair of sensors, listed ──────────────
pc = [F(1, 2)] * 4 + [F(3, 4)] * 6
chk("D2-25 (a) P(K)", F(13, 20), lambda: sum(pc, F(0)) / 10)
pairs22 = list(permutations(range(10), 2))
pK1K2 = sum((pc[i] * pc[j] for i, j in pairs22), F(0)) / len(pairs22)
chk("D2-25 (b) P(batches 1,1)", F(2, 15), lambda: F(sum(1 for i, j in pairs22 if i < 4 and j < 4), len(pairs22)))
chk("D2-25 (b) P(mixed batches)", F(8, 15), lambda: F(sum(1 for i, j in pairs22 if (i < 4) != (j < 4)), len(pairs22)))
chk("D2-25 (b) P(batches 2,2)", F(1, 3), lambda: F(sum(1 for i, j in pairs22 if i >= 4 and j >= 4), len(pairs22)))
chk("D2-25 (b) P(K1 cap K2)", F(101, 240), lambda: pK1K2)
chk("D2-25 (b) P(K1 cap K2) decimal", 0.4208, lambda: pK1K2)
chk("D2-25 (b) P(K1) P(K2)", F(169, 400), lambda: (sum(pc, F(0)) / 10) ** 2)
chk("D2-25 (b) P(K1) P(K2) decimal", 0.4225, lambda: (sum(pc, F(0)) / 10) ** 2)
def pM(m, sensors=range(10)):
    """P(M = m) for a random sensor read 8 times, by listing every 8-reading record."""
    tot = F(0)
    for i in sensors:
        tot += wsum(seqs({1: pc[i], 0: 1 - pc[i]}, 8), lambda s: s.count(0) == m)
    return tot / len(sensors)
chk("D2-25 (c) P(M=2)", F(18893, 81920), lambda: pM(2))
chk("D2-25 (c) P(M=2) decimal", 0.2306, lambda: pM(2))
chk("D2-25 (check) P(M=2 | batch 1)", 0.109375, lambda: pM(2, [0]))
chk("D2-25 (check) P(M=2 | batch 1) exact", F(28, 256), lambda: pM(2, [0]))
chk("D2-25 (check) P(M=2 | batch 2)", 0.311462, lambda: pM(2, [9]))
chk("D2-25 (check) 65536 P(M=2 | batch 2) / 28", 729, lambda: 65536 * pM(2, [9]) / 28)
chk("D2-25 (fig) binomial p = 1 - 13/20", 0.35, lambda: 1 - sum(pc, F(0)) / 10)
# (d) two readings of one random sensor, every sensor and 2-reading record listed
inc1 = sum((wsum(seqs({1: q, 0: 1 - q}, 2), lambda s: s[0] == 0) for q in pc), F(0)) / 10
inc12 = sum((wsum(seqs({1: q, 0: 1 - q}, 2), lambda s: s == (0, 0)) for q in pc), F(0)) / 10
chk("D2-25 (d) P(a reading incorrect)", F(7, 20), lambda: inc1)
chk("D2-25 (d) P(a reading incorrect) decimal", 0.35, lambda: inc1)
chk("D2-25 (d) P(2nd incorrect | 1st incorrect)", F(11, 28), lambda: inc12 / inc1)
chk("D2-25 (d) P(2nd incorrect | 1st incorrect) decimal", 0.3929, lambda: inc12 / inc1)

# ── D2-26 lens pairs ─────────────────────────────────────────────────────────
pair = [((1, 1), F(2, 3) * F(3, 4)), ((1, 0), F(2, 3) * F(1, 4)), ((0, 1), F(1, 3) * F(1, 4)), ((0, 0), F(1, 3) * F(3, 4))]
bad = wsum(pair, lambda s: s == (0, 0))
chk("D2-26 (a) P(pair all bad)", F(1, 4), lambda: bad)
chk("D2-26 (b) three pairs, no good lens", F(1, 64),
    lambda: sum((math.prod(p for _, p in t) for t in product(pair, repeat=3) if all(s == (0, 0) for s, _ in t)), F(0)))
chk("D2-26 (c) ln 1000 / ln 4", 4.983, lambda: math.log(1000) / math.log(4))
chk("D2-26 (c) smallest n", 5, lambda: next(n for n in range(1, 50) if 1 - bad ** n >= D("0.999")))
chk("D2-26 (d) P(second bad)", F(5, 12), lambda: wsum(pair, lambda s: s[1] == 0))
chk("D2-26 (d) product", F(5, 36), lambda: wsum(pair, lambda s: s[0] == 0) * wsum(pair, lambda s: s[1] == 0))
chk("D2-26 (check) (1/4)^4", F(1, 256), lambda: bad ** 4)
chk("D2-26 (check) (1/4)^4 decimal", 0.003906, lambda: bad ** 4)
chk("D2-26 (check) (1/4)^5", F(1, 1024), lambda: bad ** 5)
chk("D2-26 (check) (1/4)^5 decimal", 0.0009766, lambda: bad ** 5)
chk("D2-26 (fig) leaf G1 G2", F(6, 12), lambda: wsum(pair, lambda s: s == (1, 1)))
chk("D2-26 (fig) leaf G1 G2^c", F(2, 12), lambda: wsum(pair, lambda s: s == (1, 0)))
chk("D2-26 (fig) leaf G1^c G2", F(1, 12), lambda: wsum(pair, lambda s: s == (0, 1)))

# ── D2-27 wheel spins, every 8-spin record listed ────────────────────────────
W24 = seqs({"r": F(9, 20), "g": F(9, 20), "b": F(1, 10)}, 8)
chk("D2-27 (a) multinomial coefficient", 280, lambda: sum(1 for s, _ in W24 if (s.count("r"), s.count("g"), s.count("b")) == (4, 3, 1)))
chk("D2-27 (a) P(4 red, 3 green, 1 black)", 0.1046, lambda: wsum(W24, lambda s: (s.count("r"), s.count("g"), s.count("b")) == (4, 3, 1)))
chk("D2-27 (b) P(G=4)", 0.2627, lambda: wsum(W24, lambda s: s.count("g") == 4))
# (c) the coin and the wheel together, one spin
spin = [((c, w), F(1, 2) * pw) for c in "rg" for w, pw in (("r", F(9, 20)), ("g", F(9, 20)), ("b", F(1, 10)))]
chk("D2-27 (c) p", F(9, 20), lambda: wsum(spin, lambda s: s[0] == s[1]))
chk("D2-27 (d) P(W>=5)", 0.2604, lambda: wsum(seqs({1: F(9, 20), 0: F(11, 20)}, 8), lambda s: sum(s) >= 5))
chk("D2-27 (check) places for 4 reds", 70, lambda: len(list(combinations(range(8), 4))))
chk("D2-27 (check) places for 3 greens among 4", 4, lambda: len(list(combinations(range(4), 3))))

# ── D2-28 satellite lock, sequences up to a long horizon ─────────────────────
pC = lambda n: F(5, 6) ** (n - 1) * F(1, 6)
chk("D2-28 (a) P(C1)", F(1, 6), lambda: wsum(seqs({1: F(1, 6), 0: F(5, 6)}, 1), lambda s: s == (1,)))
chk("D2-28 (a) P(C2)", F(5, 36), lambda: wsum(seqs({1: F(1, 6), 0: F(5, 6)}, 2), lambda s: s == (0, 1)))
chk("D2-28 (b) sum of P(C_n), 400 terms", 1, lambda: sum(float(pC(n)) for n in range(1, 401)))
chk("D2-28 (c) P(even), 400 terms", F(5, 11), lambda: sum(float(pC(n)) for n in range(2, 401, 2)))
chk("D2-28 (c) ratio of the even terms", F(25, 36), lambda: pC(4) / pC(2))
chk("D2-28 (d) P(more than 4)", F(625, 1296), lambda: wsum(seqs({1: F(1, 6), 0: F(5, 6)}, 4), lambda s: not any(s)))
chk("D2-28 (d) P(more than 4) decimal", 0.4823, lambda: wsum(seqs({1: F(1, 6), 0: F(5, 6)}, 4), lambda s: not any(s)))
chk("D2-28 (check) P(within 4)", F(671, 1296), lambda: wsum(seqs({1: F(1, 6), 0: F(5, 6)}, 4), lambda s: any(s)))
chk("D2-28 (check) 216 (1 + 5/6 + 25/36 + 125/216)", 671, lambda: 216 * sum(F(5, 6) ** j for j in range(4)))

# ── D2-29 lost frames, every 8-frame record listed (1 = lost) ──────────────────
W29 = seqs({1: D("0.1"), 0: D("0.9")}, 8)
K29 = lambda s: sum(s) == 2                              # exactly two lost
chk("D2-29 (a) P(L1 | L2)", 0.1, lambda: wcond(W29, lambda s: s[0], lambda s: s[1]))
chk("D2-29 (a) P(L1 cap L2^c)", 0.09, lambda: wsum(W29, lambda s: s[0] and not s[1]))
chk("D2-29 (a) P(L2^c)", 0.9, lambda: wsum(W29, lambda s: not s[1]))
chk("D2-29 (b) records with two losses", 28, lambda: sum(1 for s, _ in W29 if K29(s)))
chk("D2-29 (b) 0.1^2", 0.01, lambda: D("0.1") ** 2)
chk("D2-29 (b) 0.9^6", 0.531441, lambda: wsum(seqs({1: D("0.1"), 0: D("0.9")}, 6), lambda s: not any(s)))
chk("D2-29 (b) P(K=2)", 0.1488, lambda: wsum(W29, K29))
chk("D2-29 (c) P(L1 | K=2)", F(1, 4), lambda: wcond(W29, lambda s: s[0], K29))
chk("D2-29 (c) P(L1 | K=2) in 28ths", F(7, 28), lambda: wcond(W29, lambda s: s[0], K29))
chk("D2-29 (c) pairs of lost frames holding frame 1", 7, lambda: sum(1 for c in combinations(range(8), 2) if 0 in c))
chk("D2-29 (d) P(L1 | L2 cap K=2)", F(1, 7), lambda: wcond(W29, lambda s: s[0], lambda s: s[1] and K29(s)))
chk("D2-29 (err) unconditional P(L1)", 0.1, lambda: wsum(W29, lambda s: s[0]))

# ── D2-30 sensor drops, every record of up to 9 drops listed (1 = works) ───────
rec30 = lambda n: seqs({1: D("0.6"), 0: D("0.4")}, n)
P30 = lambda n, ev: wsum(rec30(n), ev)                   # P(event) over n drops
chk("D2-30 (a) P(K4=2)", 0.3456, lambda: P30(4, lambda s: sum(s) == 2))
chk("D2-30 (a) orders of two working in four", 6, lambda: sum(1 for s, _ in rec30(4) if sum(s) == 2))
chk("D2-30 (a) 0.6^2", 0.36, lambda: P30(2, all))
chk("D2-30 (a) 0.4^2", 0.16, lambda: P30(2, lambda s: not any(s)))
chk("D2-30 (a) P(a sensor fails)", 0.4, lambda: P30(1, lambda s: not any(s)))
chk("D2-30 (a) P(K4=0)", 0.0256, lambda: P30(4, lambda s: sum(s) == 0))
chk("D2-30 (a) P(K4=1)", 0.1536, lambda: P30(4, lambda s: sum(s) == 1))
chk("D2-30 (a) P(K4>=2)", 0.8208, lambda: P30(4, lambda s: sum(s) >= 2))
chk("D2-30 (b) P(K6<=1)", 0.04096, lambda: P30(6, lambda s: sum(s) <= 1))
chk("D2-30 (b) P(K7<=1)", 0.01884, lambda: P30(7, lambda s: sum(s) <= 1))
chk("D2-30 (b) P(K8<=1)", 0.00852, lambda: P30(8, lambda s: sum(s) <= 1))
chk("D2-30 (b) smallest n", 8, lambda: next(n for n in range(2, 10) if P30(n, lambda s: sum(s) >= 2) >= D("0.99")))
chk("D2-30 (b) P(K8>=2)", 0.9915, lambda: P30(8, lambda s: sum(s) >= 2))
# (c), (d): the drop on which the second working sensor arrives, read off each 9-drop record
def second30(s):
    """The drop number of the second working sensor in a record, or None."""
    seen = 0
    for i, x in enumerate(s, 1):
        seen += x
        if seen == 2:
            return i
    return None
chk("D2-30 (c) P(exactly 4 drops)", 0.1728, lambda: P30(9, lambda s: second30(s) == 4))
chk("D2-30 (d) P(more than 4 drops)", 0.1792, lambda: P30(9, lambda s: second30(s) is None or second30(s) > 4))
chk("D2-30 (check) P(second on drop 2)", 0.36, lambda: P30(9, lambda s: second30(s) == 2))
chk("D2-30 (check) P(second on drop 3)", 0.288, lambda: P30(9, lambda s: second30(s) == 3))
chk("D2-30 (check) P(K7>=2)", 0.9812, lambda: P30(7, lambda s: sum(s) >= 2))
chk("D2-30 (err) ln 0.01 / ln 0.4", 5.026, lambda: math.log(0.01) / math.log(0.4))
chk("D2-30 (err) n by the at-least-one rule", 6, lambda: next(n for n in range(1, 20) if P30(n, any) >= D("0.99")))
chk("D2-30 (err) P(K6>=2)", 0.959, lambda: P30(6, lambda s: sum(s) >= 2))

# ── values the questions state in words, not as a number ─────────────────────
# A yes/no conclusion coded 1/0, a count the solution only implies, or a
# value used by the figure or the check that the text writes another way.
NOT_PRINTED = {
    "D2-07 (a) leaves in units of 1/81",
    "D2-10 (d) two-length rule better",
    "D2-12 (fig) mechanical case, not one civil", "D2-12 (fig) electrical case, not one civil",
    "D2-16 (d) R and F independent",
    "D2-24 (c) P(H) = 2p - 3p^2 + 2p^3 at 40 points", "D2-24 (c) P(H) < p for 1/2 < p < 1",
    "D2-25 (fig) binomial p = 1 - 13/20",
    "D2-28 (b) sum of P(C_n), 400 terms",
    # printed only as the numerator or denominator of a fraction, which the
    # runner reads as the fraction itself
    "D2-12 (c) panels with one civil", "D2-13 (d) ordered four-of-a-kind deals",
    "D2-14 (d) first three different, sequences of three", "D2-17 (d) 7!", "D2-17 (d) 3! 2! 2!",
    "D2-25 (check) 65536 P(M=2 | batch 2) / 28", "D2-28 (check) 216 (1 + 5/6 + 25/36 + 125/216)",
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
