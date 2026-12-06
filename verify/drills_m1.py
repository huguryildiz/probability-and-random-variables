"""Re-derives every number stated in the Module 1 practice solutions.

Each entry of CHECKS reaches a stated number by a route the worked solution
does not take. A sample space is listed outcome by outcome and the outcomes
of an event are counted with exact fractions. A Bayes question is rebuilt as
its joint table, or as an integer population that is counted. A yes/no
conclusion (independent, a partition, mutually exclusive) is a 1/0 entry.
Where a solution states a rounded decimal, the re-derived value must round
to exactly the digits the question prints.

Run from verify/:  ../.venv/bin/python drills_m1.py
"""

import sys
from fractions import Fraction as F
from itertools import product, permutations

JS_FILE = "92_drill_m1.js"  # the question data these checks are tied to

CHECKS = []


def chk(name, stated, derive):
    """Adds one check. A stated Fraction or int is compared exactly, a float
    at the digits the question prints (see verify_drills.compare).

    `raw` keeps the value as typed, so the runner can find it in the question
    text. `text` is cleared by NOT_PRINTED below for a value the question
    states in words, never as a number.
    """
    CHECKS.append({"name": name, "raw": stated, "text": True, "derive": derive})


def prob(space, event):
    """Equally likely outcomes: the share of the outcomes in the event."""
    space = list(space)
    return F(sum(1 for s in space if event(s)), len(space))


def wprob(table, event):
    """A weighted sample space {outcome: probability}: sum over the event."""
    return sum((p for s, p in table.items() if event(s)), F(0))


def cond(table, a, b):
    """P(a | b) from a weighted sample space, as a ratio of two sums."""
    return wprob(table, lambda s: a(s) and b(s)) / wprob(table, b)


def D(x):
    """An exact fraction from a decimal written as a string."""
    return F(x)


# ── D1-01 drone survey ───────────────────────────────────────────────────────
S01 = [a + m for a in "lmh" for m in "pv"]
A1 = lambda s: s[0] == "l"
A2 = lambda s: s[1] == "v"
A3 = lambda s: s[0] == "h" or s[1] == "p"
chk("D1-01 (a) outcomes in S", 6, lambda: len(S01))
chk("D1-01 (b) |A1|", 2, lambda: sum(map(A1, S01)))
chk("D1-01 (b) |A2|", 3, lambda: sum(map(A2, S01)))
chk("D1-01 (b) |A3|", 4, lambda: sum(map(A3, S01)))
chk("D1-01 (c) A1 cap A2 = {lv} (not mutually exclusive)", 1, lambda: int([s for s in S01 if A1(s) and A2(s)] == ["lv"]))
chk("D1-01 (c) |A1 cup A2 cup A3| = 6 (exhaustive)", 6, lambda: sum(A1(s) or A2(s) or A3(s) for s in S01))
chk("D1-01 (d) A1 cap A3 = {lp}", 1, lambda: int([s for s in S01 if A1(s) and A3(s)] == ["lp"]))
chk("D1-01 (d) |A2^c cap A3^c|", 0, lambda: sum((not A2(s)) and (not A3(s)) for s in S01))

# ── D1-02 three valves ───────────────────────────────────────────────────────
S02 = ["".join(t) for t in product("os", repeat=3)]
YS = lambda s: s[1] == "s"
ZO = lambda s: s[2] == "o"
C02 = lambda s: s.count("o") == 1
D02 = lambda s: s.count("s") <= 1
n02 = lambda ev: sum(1 for s in S02 if ev(s))
L02 = lambda ev: sorted(s for s in S02 if ev(s))
chk("D1-02 (a) outcomes in S", 8, lambda: len(S02))
chk("D1-02 (b) |Y_S|", 4, lambda: n02(YS))
chk("D1-02 (b) |Z_O|", 4, lambda: n02(ZO))
chk("D1-02 (b) Y_S cap Z_O = {oso, sso}", 1, lambda: int(L02(lambda s: YS(s) and ZO(s)) == ["oso", "sso"]))
chk("D1-02 (b) |Y_S cup Z_O|", 6, lambda: n02(lambda s: YS(s) or ZO(s)))
chk("D1-02 (b) union misses {oos, sos}", 1, lambda: int(L02(lambda s: not (YS(s) or ZO(s))) == ["oos", "sos"]))
chk("D1-02 (c) |C|", 3, lambda: n02(C02))
chk("D1-02 (c) |D|", 4, lambda: n02(D02))
chk("D1-02 (c) |C cap D| (mutually exclusive)", 0, lambda: n02(lambda s: C02(s) and D02(s)))
chk("D1-02 (c) |C cup D| (not exhaustive)", 7, lambda: n02(lambda s: C02(s) or D02(s)))
chk("D1-02 (d) Y_S cap D = {oso}", 1, lambda: int(L02(lambda s: YS(s) and D02(s)) == ["oso"]))
chk("D1-02 (check) |Z_O cap C|", 1, lambda: n02(lambda s: ZO(s) and C02(s)))
chk("D1-02 (d) (Z_O cup C)^c = {oos, sss}", 1, lambda: int(L02(lambda s: not (ZO(s) or C02(s))) == ["oos", "sss"]))
chk("D1-02 (d) |(Z_O cup C)^c|", 2, lambda: n02(lambda s: not (ZO(s) or C02(s))))

# ── D1-03 sensor packages (an Euler diagram) ─────────────────────────────────
# Every package type allowed by the rules: sensor T or H, display 0/1, GPS 0/1,
# with H -> display and GPS -> display.
S03 = [(sen, d, g) for sen in "TH" for d in (0, 1) for g in (0, 1)
       if not (sen == "H" and not d) and not (g and not d)]
T03 = lambda s: s[0] == "T"
H03 = lambda s: s[0] == "H"
D03 = lambda s: s[1] == 1
G03 = lambda s: s[2] == 1
same = lambda e1, e2: int(all(e1(s) == e2(s) for s in S03))
chk("D1-03 (b) T cap H empty (mutually exclusive)", 1, lambda: int(not any(T03(s) and H03(s) for s in S03)))
chk("D1-03 (b) T cup H = S (exhaustive)", 1, lambda: int(all(T03(s) or H03(s) for s in S03)))
chk("D1-03 (c) H cap D = H", 1, lambda: same(lambda s: H03(s) and D03(s), H03))
chk("D1-03 (c) H cup D = D", 1, lambda: same(lambda s: H03(s) or D03(s), D03))
chk("D1-03 (c) H cap D^c empty", 1, lambda: int(not any(H03(s) and not D03(s) for s in S03)))
chk("D1-03 (d) T cup D = S", 1, lambda: int(all(T03(s) or D03(s) for s in S03)))
chk("D1-03 (d) G cap D^c empty", 1, lambda: int(not any(G03(s) and not D03(s) for s in S03)))

# ── D1-04 twelve-sided die, De Morgan ────────────────────────────────────────
S04 = range(1, 13)
A04 = lambda s: s % 2 == 0
B04 = lambda s: s % 3 == 0
n04 = lambda ev: sum(1 for s in S04 if ev(s))
chk("D1-04 (a) |A|", 6, lambda: n04(A04))
chk("D1-04 (a) |B|", 4, lambda: n04(B04))
chk("D1-04 (a) |A cap B|", 2, lambda: n04(lambda s: A04(s) and B04(s)))
chk("D1-04 (b) |(A cap B)^c|", 10, lambda: n04(lambda s: not (A04(s) and B04(s))))
chk("D1-04 (c) |A^c cap B^c|", 4, lambda: n04(lambda s: not A04(s) and not B04(s)))
chk("D1-04 (c) outcome 2 is in (A cap B)^c but not in A^c cap B^c", 1,
    lambda: int((not (A04(2) and B04(2))) and not ((not A04(2)) and (not B04(2)))))
chk("D1-04 (d) |A^c|", 6, lambda: n04(lambda s: not A04(s)))
chk("D1-04 (d) |B^c|", 8, lambda: n04(lambda s: not B04(s)))
chk("D1-04 (d) |A^c cup B^c|", 10, lambda: n04(lambda s: not A04(s) or not B04(s)))
chk("D1-04 (d) |A cup B|", 8, lambda: n04(lambda s: A04(s) or B04(s)))

# ── D1-05 four-sided die twice ───────────────────────────────────────────────
S05 = list(product(range(1, 5), repeat=2))
E05 = lambda s: s[0] + s[1] == 5
F05 = lambda s: s[0] > s[1]
G05 = lambda s: s[0] == s[1]
H05 = lambda s: s[0] < s[1]
n05 = lambda ev: sum(1 for s in S05 if ev(s))
chk("D1-05 (a) outcomes in S", 16, lambda: len(S05))
chk("D1-05 (b) |E|", 4, lambda: n05(E05))
chk("D1-05 (b) |F|", 6, lambda: n05(F05))
chk("D1-05 (c) |E cap F|", 2, lambda: n05(lambda s: E05(s) and F05(s)))
chk("D1-05 (c) |E cup F|", 8, lambda: n05(lambda s: E05(s) or F05(s)))
chk("D1-05 (d) |G|", 4, lambda: n05(G05))
chk("D1-05 (d) |H|", 6, lambda: n05(H05))
chk("D1-05 (d) |F^c|", 10, lambda: n05(lambda s: not F05(s)))
chk("D1-05 (d) F, G, H partition S", 1,
    lambda: int(all(F05(s) + G05(s) + H05(s) == 1 for s in S05)))

# ── D1-06 temperature range partitions ───────────────────────────────────────
# A fine grid of exact points over [-20, 50], with every endpoint on it.
G06 = [F(-20) + F(k, 4) for k in range(0, 4 * 70 + 1)]
part = lambda evs: int(all(sum(e(t) for e in evs) == 1 for t in G06))
coll_i = [lambda t: t < 0, lambda t: 0 <= t < 20, lambda t: t >= 20]
coll_ii = [lambda t: t <= 10, lambda t: t >= 10]
coll_iii = [lambda t: t < -5, lambda t: -5 < t < 30, lambda t: t > 30]
A06 = lambda t: t >= 15
B06 = lambda t: t < 35
chk("D1-06 (a) collection (i) is a partition", 1, lambda: part(coll_i))
chk("D1-06 (b) collection (ii) is not a partition", 0, lambda: part(coll_ii))
chk("D1-06 (b) T = 10 lies in both events of (ii)", 2, lambda: sum(e(F(10)) for e in coll_ii))
chk("D1-06 (c) collection (iii) is not a partition", 0, lambda: part(coll_iii))
chk("D1-06 (c) T = -5 lies in no event of (iii)", 0, lambda: sum(e(F(-5)) for e in coll_iii))
chk("D1-06 (c) T = 30 lies in no event of (iii)", 0, lambda: sum(e(F(30)) for e in coll_iii))
chk("D1-06 (d) {A^c, A cap B, B^c} is a partition", 1,
    lambda: part([lambda t: not A06(t), lambda t: A06(t) and B06(t), lambda t: not B06(t)]))
chk("D1-06 (d) A cap B starts at 15", 15, lambda: min(t for t in G06 if A06(t) and B06(t)))
chk("D1-06 (d) B^c starts at 35", 35, lambda: min(t for t in G06 if not B06(t)))

# ── D1-07 forty-card deck ────────────────────────────────────────────────────
S07 = list(product(["red", "yellow", "green", "blue"], range(1, 11)))
warm = lambda c: c[0] in ("red", "yellow")
chk("D1-07 (a) warm with 3 < number < 8: count", 8, lambda: sum(1 for c in S07 if warm(c) and 3 < c[1] < 8))
chk("D1-07 (a) P", F(1, 5), lambda: prob(S07, lambda c: warm(c) and 3 < c[1] < 8))
chk("D1-07 (b) P(blue cup 10)", F(13, 40), lambda: prob(S07, lambda c: c[0] == "blue" or c[1] == 10))
chk("D1-07 (b) P(neither blue nor 10)", F(27, 40), lambda: prob(S07, lambda c: c[0] != "blue" and c[1] != 10))
chk("D1-07 (b) count of neither", 27, lambda: sum(1 for c in S07 if c[0] != "blue" and c[1] != 10))
chk("D1-07 (c) P(warm cap 5)", F(1, 20), lambda: prob(S07, lambda c: warm(c) and c[1] == 5))
chk("D1-07 (c) count warm or 5", 22, lambda: sum(1 for c in S07 if warm(c) or c[1] == 5))
chk("D1-07 (c) P(warm cup 5)", F(11, 20), lambda: prob(S07, lambda c: warm(c) or c[1] == 5))

# ── D1-08 mail classification ────────────────────────────────────────────────
# S from its two classifications; the one outcome without a given value is
# found by set difference, and its value by a search over hundredths that
# makes the four cells sum to 1 (asserted unique).
S08 = [a + b for a in "BL" for b in "NA"]
G08 = {"BN": D("0.45"), "LN": D("0.25"), "LA": D("0.15")}
(miss08,) = [s for s in S08 if s not in G08]
sol08 = [F(k, 100) for k in range(101) if sum(G08.values()) + F(k, 100) == 1]
assert miss08 == "BA" and len(sol08) == 1
T08 = dict(G08, **{miss08: sol08[0]})
chk("D1-08 (a) P(BA)", 0.15, lambda: T08["BA"])
chk("D1-08 (b) P(A)", 0.30, lambda: wprob(T08, lambda s: s[1] == "A"))
chk("D1-08 (c) P(L)", 0.40, lambda: wprob(T08, lambda s: s[0] == "L"))
chk("D1-08 (d) P(A cup L)", 0.55, lambda: wprob(T08, lambda s: s[1] == "A" or s[0] == "L"))
chk("D1-08 (d) check 1 - P(BN)", 0.55, lambda: 1 - T08["BN"])
chk("D1-08 (err) P(A) + P(L)", 0.70, lambda: wprob(T08, lambda s: s[1] == "A") + wprob(T08, lambda s: s[0] == "L"))

# ── D1-09 red and green dice ─────────────────────────────────────────────────
S2D = list(product(range(1, 7), repeat=2))
chk("D1-09 (a) P(R2 cap G5)", F(1, 36), lambda: prob(S2D, lambda s: s == (2, 5)))
chk("D1-09 (b) P(sum 8)", F(5, 36), lambda: prob(S2D, lambda s: sum(s) == 8))
chk("D1-09 (c) P(|R-G| = 2)", F(2, 9), lambda: prob(S2D, lambda s: abs(s[0] - s[1]) == 2))
chk("D1-09 (d) P(sum 8 cap |R-G| = 2)", F(1, 18), lambda: prob(S2D, lambda s: sum(s) == 8 and abs(s[0] - s[1]) == 2))
chk("D1-09 (d) P(sum 8 cup |R-G| = 2)", F(11, 36), lambda: prob(S2D, lambda s: sum(s) == 8 or abs(s[0] - s[1]) == 2))

# ── D1-10 four cases on two events ───────────────────────────────────────────
# (a): solve P(A) + P(B) = 1 with P(A) = 4 P(B) by a search over a fine grid.
chk("D1-10 (a) P(B)", F(1, 5), lambda: next(F(k, 1000) for k in range(1001) if 4 * F(k, 1000) + F(k, 1000) == 1))
# (b)-(d): a model with the stated probabilities, twenty equally likely outcomes.
S10 = range(20)
A10 = lambda s: s < 10              # P(A) = 0.5
B10 = lambda s: 7 <= s < 15         # P(B) = 0.4, overlap {7, 8, 9}
chk("D1-10 model: P(A) = 0.5", 0.5, lambda: prob(S10, A10))
chk("D1-10 model: P(B) = 0.4", 0.4, lambda: prob(S10, B10))
chk("D1-10 model: P(A cup B) = 0.75", 0.75, lambda: prob(S10, lambda s: A10(s) or B10(s)))
chk("D1-10 (b) P(A cap B)", 0.15, lambda: prob(S10, lambda s: A10(s) and B10(s)))
chk("D1-10 (c) P(A cap B^c)", 0.35, lambda: prob(S10, lambda s: A10(s) and not B10(s)))
chk("D1-10 (c) P(A^c cap B)", 0.25, lambda: prob(S10, lambda s: B10(s) and not A10(s)))
chk("D1-10 (d) P(A^c cap B^c)", 0.25, lambda: prob(S10, lambda s: not A10(s) and not B10(s)))
chk("D1-10 (d) not mutually exclusive: P(A cap B) > 0", 1, lambda: int(prob(S10, lambda s: A10(s) and B10(s)) > 0))
chk("D1-10 (err) P(A)P(B), not the intersection", 0.2, lambda: prob(S10, A10) * prob(S10, B10))

# ── D1-11 true or false on a fair die ────────────────────────────────────────
S11 = range(1, 7)
# (a) every event of the die with P(A) = 3 P(A^c) has P(A) = 3/4, never 1/4
evs = [set(c) for r in range(7) for c in __import__("itertools").combinations(S11, r)]
P11 = lambda e: F(len(e), 6)
# the die has no event with P(A) = 3/4, so solve on a 4-outcome fair model
S11a = range(4)
evs_a = [set(c) for r in range(5) for c in __import__("itertools").combinations(S11a, r)]
chk("D1-11 (a) P(A) when P(A) = 3P(A^c)", F(3, 4),
    lambda: next(F(len(e), 4) for e in evs_a if F(len(e), 4) == 3 * (1 - F(len(e), 4))))
chk("D1-11 (b) P(A cup B), A = {1,2}, B = {2,3}", F(1, 2), lambda: P11({1, 2} | {2, 3}))
chk("D1-11 (b) P(A) + P(B)", F(2, 3), lambda: P11({1, 2}) + P11({2, 3}))
chk("D1-11 (c) true on every pair of die events", 1,
    lambda: int(all((1 - P11(b)) < (1 - P11(a)) for a in evs for b in evs if P11(a) < P11(b))))
chk("D1-11 (d) P(A), A = {1}", F(1, 6), lambda: P11({1}))
chk("D1-11 (d) P(B), B = {1,2}", F(1, 3), lambda: P11({1, 2}))
chk("D1-11 (d) P(A cap B^c) = 0 for the example", 0, lambda: P11({1} - {1, 2}))

# ── D1-12 quiz score 0..20 ───────────────────────────────────────────────────
S12 = range(21)
H12 = lambda s: s >= 17
F12 = lambda s: s < 8
E12 = lambda s: s % 2 == 0
chk("D1-12 (a) P(H)", F(4, 21), lambda: prob(S12, H12))
chk("D1-12 (b) P(F)", F(8, 21), lambda: prob(S12, F12))
chk("D1-12 (c) P(H cup F)", F(4, 7), lambda: prob(S12, lambda s: H12(s) or F12(s)))
chk("D1-12 (c) P(neither)", F(3, 7), lambda: prob(S12, lambda s: not H12(s) and not F12(s)))
chk("D1-12 (d) |E|", 11, lambda: sum(map(E12, S12)))
chk("D1-12 (d) P(E cap H)", F(2, 21), lambda: prob(S12, lambda s: E12(s) and H12(s)))
chk("D1-12 (d) P(E cup H)", F(13, 21), lambda: prob(S12, lambda s: E12(s) or H12(s)))

# ── D1-13 eight-sided die, conditioning ──────────────────────────────────────
S13 = range(1, 9)
c13 = lambda a, b: prob([s for s in S13 if b(s)], a)       # count inside the conditioning set
M13 = lambda s: s % 3 == 0
chk("D1-13 (a) P(R5 | G2)", F(1, 6), lambda: c13(lambda s: s == 5, lambda s: s > 2))
chk("D1-13 (b) P(R8 | G5)", F(1, 3), lambda: c13(lambda s: s == 8, lambda s: s > 5))
chk("D1-13 (c) P(G5 | M)", F(1, 2), lambda: c13(lambda s: s > 5, M13))
chk("D1-13 (d) P(M | G5)", F(1, 3), lambda: c13(M13, lambda s: s > 5))
chk("D1-13 (d) P(M)", F(1, 4), lambda: prob(S13, M13))
chk("D1-13 (check) P(M cap G5)", F(1, 8), lambda: prob(S13, lambda s: M13(s) and s > 5))
chk("D1-13 (check) P(G5)", F(3, 8), lambda: prob(S13, lambda s: s > 5))

# ── D1-14 cards 1, 2, 5 dealt in order ───────────────────────────────────────
S14 = list(permutations([1, 2, 5]))
odd = lambda v: v % 2 == 1
c14 = lambda a, b: prob([s for s in S14 if b(s)], a)
chk("D1-14 (a) outcomes", 6, lambda: len(S14))
chk("D1-14 (a) P(E1)", F(1, 3), lambda: prob(S14, lambda s: not odd(s[0])))
chk("D1-14 (b) P(O2 | O1)", F(1, 2), lambda: c14(lambda s: odd(s[1]), lambda s: odd(s[0])))
chk("D1-14 (c) P(O1 cap O2 | O3)", 0, lambda: c14(lambda s: odd(s[0]) and odd(s[1]), lambda s: odd(s[2])))
chk("D1-14 (d) P(O2 | E1)", 1, lambda: c14(lambda s: odd(s[1]), lambda s: not odd(s[0])))
chk("D1-14 (d) P(E3 | O1)", F(1, 2), lambda: c14(lambda s: not odd(s[2]), lambda s: odd(s[0])))

# ── D1-15 two episodes ───────────────────────────────────────────────────────
# Equally likely micro-outcomes (i, j): i picks one of 5 first-episode slots,
# 3 drama and 2 comedy. j picks one of 20 second-stage slots. After a drama,
# j mod 4 splits the slots 3 drama to 1 comedy ("three times as likely");
# after a comedy, j mod 5 splits them 1 drama to 4 comedy. Events are counted.
first15 = lambda i: "D" if i < 3 else "K"
second15 = lambda i, j: ("D" if j % 4 < 3 else "K") if first15(i) == "D" else ("D" if j % 5 < 1 else "K")
S15 = [(first15(i), second15(i, j)) for i in range(5) for j in range(20)]
c15 = lambda a, b: prob([s for s in S15 if b(s)], a)       # count inside the condition
chk("D1-15 (a) P(D2 | D1)", F(3, 4), lambda: c15(lambda s: s[1] == "D", lambda s: s[0] == "D"))
chk("D1-15 (a) P(K2 | K1)", F(4, 5), lambda: c15(lambda s: s[1] == "K", lambda s: s[0] == "K"))
chk("D1-15 (b) P(D1 cap D2)", F(9, 20), lambda: prob(S15, lambda s: s == ("D", "D")))
chk("D1-15 (c) P(K1 cap K2)", F(32, 100), lambda: prob(S15, lambda s: s == ("K", "K")))
chk("D1-15 (c) P(same genre)", F(77, 100), lambda: prob(S15, lambda s: s[0] == s[1]))
chk("D1-15 (d) P(K1 cap D2)", F(8, 100), lambda: prob(S15, lambda s: s == ("K", "D")))
chk("D1-15 (d) P(D2)", F(53, 100), lambda: prob(S15, lambda s: s[1] == "D"))
chk("D1-15 (check) P(D1 cap K2)", F(15, 100), lambda: prob(S15, lambda s: s == ("D", "K")))
chk("D1-15 (check) P(K2)", F(47, 100), lambda: prob(S15, lambda s: s[1] == "K"))

# ── D1-16 delayed and corrupted packets ──────────────────────────────────────
# 100 packets in four cells (delayed?, corrupted?). Search every split of the
# counts for the one with 22 delayed, 15 corrupted and 30 delayed or corrupted.
def solve16():
    sols = []
    for dk, dn, nk in product(range(101), repeat=3):
        nn = 100 - dk - dn - nk
        if nn < 0:
            continue
        if dk + dn == 22 and dk + nk == 15 and dk + dn + nk == 30:
            sols.append({(1, 1): dk, (1, 0): dn, (0, 1): nk, (0, 0): nn})
    assert len(sols) == 1
    return {k: F(v, 100) for k, v in sols[0].items()}
T16 = solve16()
pD = wprob(T16, lambda s: s[0])                                 # P(D), for the Check line
chk("D1-16 (a) P(D cap K)", 0.07, lambda: T16[(1, 1)])
chk("D1-16 (b) P(K | D)", F(7, 22), lambda: cond(T16, lambda s: s[1], lambda s: s[0]))
chk("D1-16 (b) P(K | D) decimal", 0.3182, lambda: cond(T16, lambda s: s[1], lambda s: s[0]))
chk("D1-16 (c) P(D | K)", F(7, 15), lambda: cond(T16, lambda s: s[0], lambda s: s[1]))
chk("D1-16 (c) P(D | K) decimal", 0.4667, lambda: cond(T16, lambda s: s[0], lambda s: s[1]))
chk("D1-16 (d) P(K cap D^c)", 0.08, lambda: T16[(0, 1)])
chk("D1-16 (d) P(D^c)", 0.78, lambda: 1 - wprob(T16, lambda s: s[0]))
chk("D1-16 (d) P(K | D^c)", F(4, 39), lambda: cond(T16, lambda s: s[1], lambda s: not s[0]))
chk("D1-16 (d) P(K | D^c) decimal", 0.1026, lambda: cond(T16, lambda s: s[1], lambda s: not s[0]))
chk("D1-16 (check) P(K) by total probability", 0.15,
    lambda: cond(T16, lambda s: s[1], lambda s: s[0]) * pD + cond(T16, lambda s: s[1], lambda s: not s[0]) * (1 - pD))

# ── D1-17 five fuses, two drawn ──────────────────────────────────────────────
fuses = ["g1", "g2", "g3", "f1", "f2"]
S17 = [(a, b) for a in fuses for b in fuses if a != b]      # 20 ordered draws
bad = lambda f: f[0] == "f"
chk("D1-17 (a) P(F1)", F(2, 5), lambda: prob(S17, lambda s: bad(s[0])))
chk("D1-17 (a) P(F2 | F1)", F(1, 4), lambda: prob([s for s in S17 if bad(s[0])], lambda s: bad(s[1])))
chk("D1-17 (b) P(F1 cap F2)", F(1, 10), lambda: prob(S17, lambda s: bad(s[0]) and bad(s[1])))
chk("D1-17 (c) P(F2)", F(2, 5), lambda: prob(S17, lambda s: bad(s[1])))
chk("D1-17 (d) P(exactly one faulty)", F(3, 5), lambda: prob(S17, lambda s: bad(s[0]) != bad(s[1])))
chk("D1-17 (check) ordered draws", 20, lambda: len(S17))

# ── D1-18 a student's conditional probability ────────────────────────────────
A18 = lambda s: sum(s) == 10
B18 = lambda s: 6 in s
chk("D1-18 (a) P(A)", F(1, 12), lambda: prob(S2D, A18))
chk("D1-18 (a) P(B)", F(11, 36), lambda: prob(S2D, B18))
chk("D1-18 (b) P(A cap B)", F(1, 18), lambda: prob(S2D, lambda s: A18(s) and B18(s)))
chk("D1-18 (c) P(A | B)", F(2, 11), lambda: prob([s for s in S2D if B18(s)], A18))
chk("D1-18 (c) student's P(B | A)", F(2, 3), lambda: prob([s for s in S2D if A18(s)], B18))
chk("D1-18 (d) P(A|B)P(B)", F(1, 18), lambda: prob([s for s in S2D if B18(s)], A18) * prob(S2D, B18))
chk("D1-18 (d) P(B|A)P(A)", F(1, 18), lambda: prob([s for s in S2D if A18(s)], B18) * prob(S2D, A18))

# ── D1-19 raincoat ───────────────────────────────────────────────────────────
# an integer population of 1000 mornings, counted
N19 = 1000
rain = 400
rain_coat = rain * 7 // 10            # 280
dry = N19 - rain
dry_coat = dry * 25 // 100            # 150
chk("D1-19 (a) P(C)", 0.43, lambda: F(rain_coat + dry_coat, N19))
chk("D1-19 (a) P(R cap C)", 0.28, lambda: F(rain_coat, N19))
chk("D1-19 (a) P(R^c cap C)", 0.15, lambda: F(dry_coat, N19))
chk("D1-19 (b) P(R | C)", F(28, 43), lambda: F(rain_coat, rain_coat + dry_coat))
chk("D1-19 (b) P(R | C) decimal", 0.6512, lambda: F(rain_coat, rain_coat + dry_coat))
chk("D1-19 (c) P(R cap C^c)", 0.12, lambda: F(rain - rain_coat, N19))
chk("D1-19 (c) P(coat on a dry day or no coat on a rainy day)", 0.27, lambda: F(dry_coat + rain - rain_coat, N19))
chk("D1-19 (check) P(R^c cap C^c)", 0.45, lambda: F(dry - dry_coat, N19))

# ── D1-20 chargers from three makers ─────────────────────────────────────────
N20 = 100000
share = {1: 35000, 2: 25000, 3: 40000}
defect = {1: share[1] * 4 // 100, 2: share[2] * 6 // 100, 3: share[3] * 3 // 100}
ndef = sum(defect.values())
chk("D1-20 (a) P(M1 cap Def)", 0.014, lambda: F(defect[1], N20))
chk("D1-20 (a) P(M2 cap Def)", 0.015, lambda: F(defect[2], N20))
chk("D1-20 (a) P(M3 cap Def)", 0.012, lambda: F(defect[3], N20))
chk("D1-20 (a) P(Def)", 0.041, lambda: F(ndef, N20))
chk("D1-20 (b) P(M1 | Def)", F(14, 41), lambda: F(defect[1], ndef))
chk("D1-20 (b) P(M1 | Def) decimal", 0.3415, lambda: F(defect[1], ndef))
chk("D1-20 (b) P(M2 | Def) (figure)", 0.3659, lambda: F(defect[2], ndef))
chk("D1-20 (b) P(M3 | Def) (figure)", 0.2927, lambda: F(defect[3], ndef))
chk("D1-20 (c) P(Def^c)", 0.959, lambda: F(N20 - ndef, N20))
chk("D1-20 (c) P((M2 cup M3) cap Def^c)", 0.623,
    lambda: F(share[2] - defect[2] + share[3] - defect[3], N20))
chk("D1-20 (c) P(M2 cup M3 | Def^c)", F(89, 137),
    lambda: F(share[2] - defect[2] + share[3] - defect[3], N20 - ndef))
chk("D1-20 (c) decimal", 0.6496, lambda: F(share[2] - defect[2] + share[3] - defect[3], N20 - ndef))
chk("D1-20 (check) P(M1 | Def^c)", 0.3504, lambda: F(share[1] - defect[1], N20 - ndef))

# ── D1-21 binary channel ─────────────────────────────────────────────────────
# Equally likely micro-outcomes (i, j), each of 20 slots. The source sends 0
# on 11 of 20 slots (0.55). The channel slot j is drawn apart from i: a sent 0
# flips on 3 of 20 slots (0.15), a sent 1 on 2 of 20 (0.1). Cells are counted.
tw = lambda x: int(D(x) * 20)                  # a given probability in twentieths
assert (tw("0.55"), tw("0.15"), tw("0.1")) == (11, 3, 2)
def send21(i, j):
    x = 0 if i < tw("0.55") else 1
    flip = j < (tw("0.15") if x == 0 else tw("0.1"))
    return (x, x ^ flip)
S21 = [send21(i, j) for i in range(20) for j in range(20)]
T21 = {k: prob(S21, lambda s, k=k: s == k) for k in product((0, 1), repeat=2)}
chk("D1-21 (a) P(X=0, Y=0)", 0.4675, lambda: T21[(0, 0)])
chk("D1-21 (a) P(X=1, Y=0)", 0.045, lambda: T21[(1, 0)])
chk("D1-21 (a) P(Y=0)", 0.5125, lambda: wprob(T21, lambda s: s[1] == 0))
chk("D1-21 (b) P(Y=1)", 0.4875, lambda: wprob(T21, lambda s: s[1] == 1))
chk("D1-21 (b) P(X=1, Y=1)", 0.405, lambda: T21[(1, 1)])
chk("D1-21 (b) P(X=0, Y=1)", 0.0825, lambda: T21[(0, 1)])
chk("D1-21 (c) P(X=0 | Y=0)", F(187, 205), lambda: cond(T21, lambda s: s[0] == 0, lambda s: s[1] == 0))
chk("D1-21 (c) decimal", 0.9122, lambda: cond(T21, lambda s: s[0] == 0, lambda s: s[1] == 0))
chk("D1-21 (d) P(X=1 | Y=1)", 0.8308, lambda: cond(T21, lambda s: s[0] == 1, lambda s: s[1] == 1))
chk("D1-21 (d) P(error)", 0.1275, lambda: wprob(T21, lambda s: s[0] != s[1]))

# ── D1-22 depots and late parcels ────────────────────────────────────────────
T22 = {("L", 1): D("0.07"), ("L", 2): D("0.05"), ("L", 3): D("0.09"),
       ("T", 1): D("0.33"), ("T", 2): D("0.25"), ("T", 3): D("0.21")}
chk("D1-22 table sums to 1", 1, lambda: sum(T22.values()))
chk("D1-22 (a) P(D1)", 0.40, lambda: wprob(T22, lambda s: s[1] == 1))
chk("D1-22 (a) P(D2) (figure width)", 0.30, lambda: wprob(T22, lambda s: s[1] == 2))
chk("D1-22 (a) P(L)", 0.21, lambda: wprob(T22, lambda s: s[0] == "L"))
chk("D1-22 (b) P(D3)", 0.30, lambda: wprob(T22, lambda s: s[1] == 3))
chk("D1-22 (b) P(L | D3)", 0.3, lambda: cond(T22, lambda s: s[0] == "L", lambda s: s[1] == 3))
chk("D1-22 (b) P(L | D1) (figure height)", 0.175, lambda: cond(T22, lambda s: s[0] == "L", lambda s: s[1] == 1))
chk("D1-22 (b) P(L | D2) (figure height)", F(1, 6), lambda: cond(T22, lambda s: s[0] == "L", lambda s: s[1] == 2))
chk("D1-22 (c) P(D3 | L)", F(3, 7), lambda: cond(T22, lambda s: s[1] == 3, lambda s: s[0] == "L"))
chk("D1-22 (c) decimal", 0.4286, lambda: cond(T22, lambda s: s[1] == 3, lambda s: s[0] == "L"))
chk("D1-22 (d) P(T)", 0.79, lambda: wprob(T22, lambda s: s[0] == "T"))
chk("D1-22 (d) P((D2 cup D3) cap T)", 0.46, lambda: wprob(T22, lambda s: s[0] == "T" and s[1] in (2, 3)))
chk("D1-22 (d) P(D2 cup D3 | T)", 0.5823, lambda: cond(T22, lambda s: s[1] in (2, 3), lambda s: s[0] == "T"))
chk("D1-22 (check) P(D1 | T)", 0.4177, lambda: cond(T22, lambda s: s[1] == 1, lambda s: s[0] == "T"))

# ── D1-23 leak detector ──────────────────────────────────────────────────────
N23 = 1_000_000
leak = 30_000
leak_al = leak * 96 // 100          # 28 800
ok = N23 - leak
ok_al = ok * 6 // 100               # 58 200
chk("D1-23 (a) P(leak cap alarm)", 0.0288, lambda: F(leak_al, N23))
chk("D1-23 (a) P(no leak cap alarm)", 0.0582, lambda: F(ok_al, N23))
chk("D1-23 (a) P(alarm)", 0.087, lambda: F(leak_al + ok_al, N23))
chk("D1-23 (b) P(leak | alarm)", 0.3310, lambda: F(leak_al, leak_al + ok_al))
chk("D1-23 (b) P(no leak | alarm) (figure)", 0.6690, lambda: F(ok_al, leak_al + ok_al))
chk("D1-23 (c) P(no leak cap no alarm)", 0.9118, lambda: F(ok - ok_al, N23))
chk("D1-23 (c) P(no alarm)", 0.913, lambda: F(N23 - leak_al - ok_al, N23))
chk("D1-23 (c) P(no leak | no alarm)", 0.9987, lambda: F(ok - ok_al, N23 - leak_al - ok_al))
chk("D1-23 (d) P(leak cap no alarm)", 0.0012, lambda: F(leak - leak_al, N23))
chk("D1-23 (d) P(detector wrong)", 0.0594, lambda: F(leak - leak_al + ok_al, N23))
chk("D1-23 (check) P(leak | no alarm)", 0.001314, lambda: F(leak - leak_al, N23 - leak_al - ok_al))

# ── D1-24 grades and shifts ──────────────────────────────────────────────────
# Solve the table by brute force: every cell a multiple of 0.05, rows and
# columns matching the margins, with the two given cells.
def solve24():
    G = [D("0.5"), D("0.3"), D("0.2")]
    sols = []
    for y in product(range(0, 21), repeat=3):
        Y = [F(v, 20) for v in y]
        N = [g - v for g, v in zip(G, Y)]
        if min(N) < 0 or sum(Y) != D("0.6"):
            continue
        if Y[0] == D("0.35") and N[1] == D("0.1"):
            sols.append((Y, N))
    assert len(sols) == 1
    return sols[0]
Y24, N24 = solve24()
chk("D1-24 (a) P(Q1 cap N)", 0.15, lambda: N24[0])
chk("D1-24 (a) P(Q2 cap Y)", 0.2, lambda: Y24[1])
chk("D1-24 (b) P(Q3 cap N)", 0.15, lambda: N24[2])
chk("D1-24 (b) P(Q3 cap Y)", 0.05, lambda: Y24[2])
chk("D1-24 (b) row Y sums to 0.6", 0.6, lambda: sum(Y24))
chk("D1-24 (b) row N sums to 0.4", 0.4, lambda: sum(N24))
chk("D1-24 (c) P(Q1 | N)", 0.375, lambda: N24[0] / sum(N24))
chk("D1-24 (c) P(Q1 | Y)", F(7, 12), lambda: Y24[0] / sum(Y24))
chk("D1-24 (c) P(Q1 | Y) decimal", 0.5833, lambda: Y24[0] / sum(Y24))
chk("D1-24 (d) P(N | Q3)", 0.75, lambda: N24[2] / (N24[2] + Y24[2]))
chk("D1-24 (d) P(Q3 | Y)", F(1, 12), lambda: Y24[2] / sum(Y24))
chk("D1-24 (d) P(Q3 | N)", 0.375, lambda: N24[2] / sum(N24))
chk("D1-24 (d) total probability P(Q3)", 0.2,
    lambda: (Y24[2] / sum(Y24)) * D("0.6") + (N24[2] / sum(N24)) * D("0.4"))
chk("D1-24 (d) Y path of P(Q3)", 0.05, lambda: (Y24[2] / sum(Y24)) * D("0.6"))
chk("D1-24 (check) six entries sum to 1", 1, lambda: sum(Y24) + sum(N24))

# ── D1-25 disjoint events are not independent ────────────────────────────────
# fifteen equally likely outcomes: A = {0,1,2}, B = {3..7}
S25 = range(15)
A25 = lambda s: s < 3
B25 = lambda s: 3 <= s < 8
chk("D1-25 model P(A)", F(1, 5), lambda: prob(S25, A25))
chk("D1-25 model P(B)", F(1, 3), lambda: prob(S25, B25))
chk("D1-25 (a) P(A cap B)", 0, lambda: prob(S25, lambda s: A25(s) and B25(s)))
chk("D1-25 (a) P(A cup B)", F(8, 15), lambda: prob(S25, lambda s: A25(s) or B25(s)))
chk("D1-25 (b) P(A cap B^c)", F(1, 5), lambda: prob(S25, lambda s: A25(s) and not B25(s)))
chk("D1-25 (b) P(A cup B^c)", F(2, 3), lambda: prob(S25, lambda s: A25(s) or not B25(s)))
chk("D1-25 (c) P(A)P(B)", F(1, 15), lambda: prob(S25, A25) * prob(S25, B25))
chk("D1-25 (c) independent", 0,
    lambda: int(prob(S25, lambda s: A25(s) and B25(s)) == prob(S25, A25) * prob(S25, B25)))
chk("D1-25 (c) P(A | B)", 0, lambda: prob([s for s in S25 if B25(s)], A25))

# ── D1-26 independent C and D ────────────────────────────────────────────────
# ten equally likely columns times ten rows: C = first 6 columns, D = first 3 rows
S26 = list(product(range(10), range(10)))
C26 = lambda s: s[0] < 6
D26 = lambda s: s[1] < 3
chk("D1-26 model: C and D independent", 1,
    lambda: int(prob(S26, lambda s: C26(s) and D26(s)) == prob(S26, C26) * prob(S26, D26)))
chk("D1-26 (a) P(C cap D)", 0.18, lambda: prob(S26, lambda s: C26(s) and D26(s)))
chk("D1-26 (b) P(C cap D^c)", 0.42, lambda: prob(S26, lambda s: C26(s) and not D26(s)))
chk("D1-26 (c) P(C^c cap D^c)", 0.28, lambda: prob(S26, lambda s: not C26(s) and not D26(s)))
chk("D1-26 (d) P(C cup D)", 0.72, lambda: prob(S26, lambda s: C26(s) or D26(s)))
chk("D1-26 (d) P(C^c)P(D^c)", 0.28, lambda: prob(S26, lambda s: not C26(s)) * prob(S26, lambda s: not D26(s)))
chk("D1-26 (d) P(C^c cap D) (figure)", 0.12, lambda: prob(S26, lambda s: not C26(s) and D26(s)))

# ── D1-27 independent A and B from P(A cup B) ────────────────────────────────
# search P(B) on a grid of hundredths: P(A) + P(B) - P(A)P(B) = 0.76
pA27 = D("0.4")
pB27 = next(F(k, 100) for k in range(101) if pA27 + F(k, 100) - pA27 * F(k, 100) == D("0.76"))
S27 = list(product(range(10), range(10)))
A27 = lambda s: s[0] < 4
B27 = lambda s: s[1] < int(pB27 * 10)
chk("D1-27 (a) P(B)", 0.6, lambda: pB27)
chk("D1-27 (b) P(A cap B)", 0.24, lambda: prob(S27, lambda s: A27(s) and B27(s)))
chk("D1-27 (b) P(A cap B^c)", 0.16, lambda: prob(S27, lambda s: A27(s) and not B27(s)))
chk("D1-27 (c) P(A cup B^c)", 0.64, lambda: prob(S27, lambda s: A27(s) or not B27(s)))
chk("D1-27 (d) P(A^c cap B^c)", 0.24, lambda: prob(S27, lambda s: not A27(s) and not B27(s)))
chk("D1-27 (d) P(A^c cap B) (figure)", 0.36, lambda: prob(S27, lambda s: not A27(s) and B27(s)))
chk("D1-27 (check) model P(A cup B)", 0.76, lambda: prob(S27, lambda s: A27(s) or B27(s)))

# ── D1-28 pairwise but not mutual independence ───────────────────────────────
S28 = list(product("HT", repeat=2))
A28 = lambda s: s[0] == "H"
B28 = lambda s: s[1] == "H"
C28 = lambda s: s[0] == s[1]
chk("D1-28 (a) P(A)", F(1, 2), lambda: prob(S28, A28))
chk("D1-28 (a) P(B)", F(1, 2), lambda: prob(S28, B28))
chk("D1-28 (a) P(C)", F(1, 2), lambda: prob(S28, C28))
chk("D1-28 (b) P(A cap B)", F(1, 4), lambda: prob(S28, lambda s: A28(s) and B28(s)))
chk("D1-28 (b) P(A cap C)", F(1, 4), lambda: prob(S28, lambda s: A28(s) and C28(s)))
chk("D1-28 (b) P(B cap C)", F(1, 4), lambda: prob(S28, lambda s: B28(s) and C28(s)))
chk("D1-28 (c) P(A cap B cap C)", F(1, 4), lambda: prob(S28, lambda s: A28(s) and B28(s) and C28(s)))
chk("D1-28 (c) P(A)P(B)P(C)", F(1, 8), lambda: prob(S28, A28) * prob(S28, B28) * prob(S28, C28))
chk("D1-28 (d) P(C | A cap B)", 1, lambda: prob([s for s in S28 if A28(s) and B28(s)], C28))

# ── D1-29 tea and coffee orders ──────────────────────────────────────────────
# One order is one of four equally likely slots, three tea and one coffee
# ("three times as likely"). Independent orders: every tuple of slots is
# equally likely, so outcomes are counted on 16 pairs and 64 triples.
SLOT29 = "TTTK"
pT = prob(SLOT29, lambda d: d == "T")
pairs29 = ["".join(t) for t in product(SLOT29, repeat=2)]
triples29 = ["".join(t) for t in product(SLOT29, repeat=3)]
two = {a + b: prob(pairs29, lambda s, w=a + b: s == w) for a in "TK" for b in "TK"}
three = {w: prob(triples29, lambda s, w=w: s == w) for w in {"".join(t) for t in product("TK", repeat=3)}}
chk("D1-29 (a) P(T)", F(3, 4), lambda: pT)
chk("D1-29 (a) P(K)", F(1, 4), lambda: 1 - pT)
chk("D1-29 (b) P(TT)", F(9, 16), lambda: two["TT"])
chk("D1-29 (b) P(TK)", F(3, 16), lambda: two["TK"])
chk("D1-29 (b) P(KK)", F(1, 16), lambda: two["KK"])
chk("D1-29 (c) P(same)", F(5, 8), lambda: wprob(two, lambda s: s[0] == s[1]))
chk("D1-29 (d) P(no coffee in three)", F(27, 64), lambda: three["TTT"])
chk("D1-29 (d) P(at least one coffee)", F(37, 64), lambda: wprob(three, lambda s: "K" in s))

# ── D1-30 dice: dependent and independent pairs ──────────────────────────────
A30 = lambda s: sum(s) == 9
B30 = lambda s: sum(s) == 7
C30 = lambda s: s[0] == 5
chk("D1-30 (a) P(A)", F(1, 9), lambda: prob(S2D, A30))
chk("D1-30 (a) P(B)", F(1, 6), lambda: prob(S2D, B30))
chk("D1-30 (a) P(C)", F(1, 6), lambda: prob(S2D, C30))
chk("D1-30 (b) P(A cap C)", F(1, 36), lambda: prob(S2D, lambda s: A30(s) and C30(s)))
chk("D1-30 (b) P(A)P(C)", F(1, 54), lambda: prob(S2D, A30) * prob(S2D, C30))
chk("D1-30 (b) A and C independent", 0,
    lambda: int(prob(S2D, lambda s: A30(s) and C30(s)) == prob(S2D, A30) * prob(S2D, C30)))
chk("D1-30 (c) P(B cap C)", F(1, 36), lambda: prob(S2D, lambda s: B30(s) and C30(s)))
chk("D1-30 (c) B and C independent", 1,
    lambda: int(prob(S2D, lambda s: B30(s) and C30(s)) == prob(S2D, B30) * prob(S2D, C30)))
chk("D1-30 (d) P(C | A)", F(1, 4), lambda: prob([s for s in S2D if A30(s)], C30))
chk("D1-30 (d) P(C | B)", F(1, 6), lambda: prob([s for s in S2D if B30(s)], C30))

# ── secondary numbers: intermediate steps, complements, Check steps, errors ──
chk("D1-07 (b) P(blue)", F(10, 40), lambda: prob(S07, lambda c: c[0] == "blue"))
chk("D1-07 (b) P(10)", F(4, 40), lambda: prob(S07, lambda c: c[1] == 10))
chk("D1-07 (b) P(blue cap 10)", F(1, 40), lambda: prob(S07, lambda c: c[0] == "blue" and c[1] == 10))
chk("D1-07 (c) P(warm)", F(20, 40), lambda: prob(S07, warm))
chk("D1-07 (err) P(warm) + P(5)", F(24, 40), lambda: prob(S07, warm) + prob(S07, lambda c: c[1] == 5))
chk("D1-07 (check) not blue", 30, lambda: sum(1 for c in S07 if c[0] != "blue"))
chk("D1-09 (err) P(i - j = 2) only", F(4, 36), lambda: prob(S2D, lambda s: s[0] - s[1] == 2))
chk("D1-11 (check) P(A^c), A = {1}", F(5, 6), lambda: 1 - P11({1}))
chk("D1-11 (check) P(B^c), B = {1,2}", F(2, 3), lambda: 1 - P11({1, 2}))
chk("D1-12 one score", F(1, 21), lambda: prob(S12, lambda s: s == 0))
chk("D1-12 (d) P(E)", F(11, 21), lambda: prob(S12, E12))
chk("D1-12 (check) odd scores below 17", 8, lambda: sum(1 for s in S12 if s % 2 == 1 and s < 17))
chk("D1-12 (check) P(odd and below 17)", F(8, 21), lambda: prob(S12, lambda s: s % 2 == 1 and s < 17))
chk("D1-14 (err) P(O2) without the condition", F(2, 3), lambda: prob(S14, lambda s: odd(s[1])))
chk("D1-15 (a) P(K1)", F(2, 5), lambda: prob(S15, lambda s: s[0] == "K"))
chk("D1-15 (a) P(K2 | D1)", F(1, 4), lambda: c15(lambda s: s[1] == "K", lambda s: s[0] == "D"))
chk("D1-15 (a) P(D2 | K1)", F(1, 5), lambda: c15(lambda s: s[1] == "D", lambda s: s[0] == "K"))
chk("D1-16 (figure) P(D^c cap K^c)", 0.70, lambda: T16[(0, 0)])
chk("D1-16 (figure) P(D cap K^c)", 0.15, lambda: T16[(1, 0)])
chk("D1-17 (c) P(F2 | F1^c)", F(2, 4), lambda: prob([s for s in S17 if not bad(s[0])], lambda s: bad(s[1])))
chk("D1-17 (d) P(F2^c | F1)", F(3, 4), lambda: prob([s for s in S17 if bad(s[0])], lambda s: not bad(s[1])))
chk("D1-17 (d) P(F1 cap F2^c)", F(3, 10), lambda: prob(S17, lambda s: bad(s[0]) and not bad(s[1])))
chk("D1-17 (d) P(F1^c cap F2)", F(3, 10), lambda: prob(S17, lambda s: not bad(s[0]) and bad(s[1])))
chk("D1-17 (figure) P(F1^c cap F2^c)", F(3, 10), lambda: prob(S17, lambda s: not bad(s[0]) and not bad(s[1])))
chk("D1-17 (check) draws with both faulty", 2, lambda: sum(1 for s in S17 if bad(s[0]) and bad(s[1])))
chk("D1-17 (check) draws with one faulty", 12, lambda: sum(1 for s in S17 if bad(s[0]) != bad(s[1])))
chk("D1-19 (a) P(C | R^c)", 0.25, lambda: F(dry_coat, dry))
chk("D1-19 (a) P(R^c)", 0.6, lambda: F(dry, N19))
chk("D1-19 (c) P(C^c | R)", 0.3, lambda: F(rain - rain_coat, rain))
chk("D1-19 (check) good choices", 0.73, lambda: F(rain_coat + dry - dry_coat, N19))
chk("D1-20 (c) P(Def^c | M2)", 0.94, lambda: F(share[2] - defect[2], share[2]))
chk("D1-20 (c) P(Def^c | M3)", 0.97, lambda: F(share[3] - defect[3], share[3]))
chk("D1-20 (c) P(M2 cap Def^c)", 0.235, lambda: F(share[2] - defect[2], N20))
chk("D1-20 (c) P(M3 cap Def^c)", 0.388, lambda: F(share[3] - defect[3], N20))
chk("D1-20 (check) P(Def^c | M1)", 0.96, lambda: F(share[1] - defect[1], share[1]))
chk("D1-20 (check) P(M1 cap Def^c)", 0.336, lambda: F(share[1] - defect[1], N20))
chk("D1-21 P(X=1)", 0.45, lambda: wprob(T21, lambda s: s[0] == 1))
chk("D1-21 P(Y=0 | X=0)", 0.85, lambda: cond(T21, lambda s: s[1] == 0, lambda s: s[0] == 0))
chk("D1-21 P(Y=1 | X=1)", 0.9, lambda: cond(T21, lambda s: s[1] == 1, lambda s: s[0] == 1))
chk("D1-21 (check) P(correct)", 0.8725, lambda: wprob(T21, lambda s: s[0] == s[1]))
chk("D1-23 P(no leak)", 0.97, lambda: F(ok, N23))
chk("D1-23 (c) P(no alarm | no leak)", 0.94, lambda: F(ok - ok_al, ok))
chk("D1-23 (d) P(no alarm | leak)", 0.04, lambda: F(leak - leak_al, leak))
chk("D1-25 (figure) P(A^c cap B^c)", F(7, 15), lambda: prob(S25, lambda s: not A25(s) and not B25(s)))
chk("D1-25 (check) outcomes of A cup B^c", 10, lambda: sum(1 for s in S25 if A25(s) or not B25(s)))
chk("D1-26 (d) P(C^c)", 0.4, lambda: prob(S26, lambda s: not C26(s)))
chk("D1-26 (d) P(D^c)", 0.7, lambda: prob(S26, lambda s: not D26(s)))
chk("D1-26 (err) P(C) + P(D)", 0.9, lambda: prob(S26, C26) + prob(S26, D26))
chk("D1-27 (c) P(B^c)", 0.4, lambda: 1 - pB27)
chk("D1-27 (err) P(B) if the intersection is dropped", 0.36, lambda: D("0.76") - pA27)
chk("D1-29 (check) P(different drinks)", F(6, 16), lambda: wprob(two, lambda s: s[0] != s[1]))
chk("D1-29 (err) equally likely count of same", F(1, 2), lambda: F(sum(1 for k in two if k[0] == k[1]), len(two)))

# ── values the questions state in words, not as a number ─────────────────────
# A yes/no conclusion coded 1/0, a set identity, the size of a set the
# solution lists without counting, or a count written as a word ("six"). The runner does not look for these in the
# question text.
NOT_PRINTED = {
    "D1-01 (b) |A1|", "D1-01 (b) |A2|", "D1-01 (b) |A3|",
    "D1-01 (c) A1 cap A2 = {lv} (not mutually exclusive)", "D1-01 (d) A1 cap A3 = {lp}",
    "D1-01 (d) |A2^c cap A3^c|",
    "D1-02 (b) Y_S cap Z_O = {oso, sso}", "D1-02 (b) union misses {oos, sos}",
    "D1-02 (c) |C cap D| (mutually exclusive)", "D1-02 (d) Y_S cap D = {oso}",
    "D1-02 (d) (Z_O cup C)^c = {oos, sss}",
    "D1-03 (b) T cap H empty (mutually exclusive)", "D1-03 (b) T cup H = S (exhaustive)",
    "D1-03 (c) H cap D = H", "D1-03 (c) H cup D = D", "D1-03 (c) H cap D^c empty",
    "D1-03 (d) T cup D = S", "D1-03 (d) G cap D^c empty",
    "D1-04 (c) outcome 2 is in (A cap B)^c but not in A^c cap B^c",
    "D1-05 (d) F, G, H partition S",
    "D1-06 (a) collection (i) is a partition", "D1-06 (b) collection (ii) is not a partition",
    "D1-06 (c) collection (iii) is not a partition", "D1-06 (c) T = -5 lies in no event of (iii)",
    "D1-06 (c) T = 30 lies in no event of (iii)", "D1-06 (d) {A^c, A cap B, B^c} is a partition",
    "D1-10 (d) not mutually exclusive: P(A cap B) > 0",
    "D1-11 (c) true on every pair of die events",
    "D1-14 (a) outcomes", "D1-17 (check) draws with one faulty",
    "D1-25 (c) independent", "D1-26 model: C and D independent",
    "D1-30 (b) A and C independent", "D1-30 (c) B and C independent",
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
