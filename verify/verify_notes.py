"""Re-derives the numbers the lecture notes state that no scene states.

The notes write back the steps a slide leaves out, so they print intermediate
values and a few new results: the leaves of a tree added up, the parts of a
Bayes denominator, the natural-frequency counts of the screening test, and
the wrong answers each common error names. The numbers the notes share with
the scenes are checked in verify_scenes.py and are not repeated here.

Where it can, a check enumerates a sample space with exact fractions or
sums a joint table rather than evaluating the formula the notes print. A few
one-line results (a wrong sum a common error names, a complement) can only be
recomputed the way the notes compute them, and are checked that way.

Run: ../.venv/bin/python verify_notes.py
"""

from fractions import Fraction as F
from itertools import combinations, permutations, product
from math import comb, exp, factorial, log

CHECKS = []


def check(name, stated, derive, tol=None):
    """Register one stated number and the function that re-derives it."""
    CHECKS.append({"name": name, "stated": stated, "derive": derive, "tol": tol})


def prob(space, event):
    """Exact probability of an event on an equally likely finite space."""
    space = list(space)
    return F(sum(1 for s in space if event(s)), len(space))


DIE = range(1, 7)
DICE = list(product(DIE, DIE))
URN = range(1, 16)

# ---------------------------------------------------------------- opening
# P(sum 7) before and after the first die is known to be 2
check("c1 opening P(sum 7)", 1 / 6, lambda: float(prob(DICE, lambda s: sum(s) == 7)))
check("c1 opening P(sum 7 | first 2)", 1 / 6,
      lambda: float(prob(DICE, lambda s: sum(s) == 7 and s[0] == 2) / prob(DICE, lambda s: s[0] == 2)))

# ---------------------------------------------------------------- 1.1
# Example 1.1: the words in neither event, counted as A^c cap B^c
words = ["".join(w) for w in product("01", repeat=3)]
check("c1 ex-sets |S|", 8, lambda: len(words))
check("c1 ex-sets |A^c cap B^c|", 3,
      lambda: sum(1 for w in words if w[0] == "0" and w.count("1") <= 1))

# ---------------------------------------------------------------- 1.2
# Example 1.2: event sizes and the wrong sum the common error names
check("c1 ex-urn |A|", 8, lambda: sum(1 for s in URN if s % 2))
check("c1 ex-urn |B|", 5, lambda: sum(1 for s in URN if s % 3 == 0))
check("c1 ex-urn |A cup B| listed", 10, lambda: sum(1 for s in URN if s % 2 or s % 3 == 0))
check("c1 ex-urn wrong sum 13/15", 13 / 15,
      lambda: float(prob(URN, lambda s: s % 2) + prob(URN, lambda s: s % 3 == 0)))
check("c1 union common error sum", 0.9, lambda: 0.5 + 0.4)

# ---------------------------------------------------------------- 1.3
check("c1 cond P(roll >= 4) before", 0.5, lambda: float(prob(DIE, lambda s: s >= 4)))
check("c1 ex-cond P(red)", 3 / 5, lambda: float(prob(range(1, 6), lambda s: s <= 3)))
check("c1 mult wrong product 4/25", 4 / 25, lambda: float(F(2, 5) * F(2, 5)))

# ---------------------------------------------------------------- 1.4
# The supplier table summed cell by cell, and the unweighted average
sup = {(1, "D"): F(5, 10) * F(1, 10), (2, "D"): F(3, 10) * F(2, 10), (3, "D"): F(2, 10) * F(3, 10)}
check("c1 total P(D cap B1)", 0.05, lambda: float(sup[(1, "D")]))
check("c1 total P(D cap B2)", 0.06, lambda: float(sup[(2, "D")]))
check("c1 total P(D cap B3)", 0.06, lambda: float(sup[(3, "D")]))
check("c1 total unweighted average", 0.2, lambda: float((F(1, 10) + F(2, 10) + F(3, 10)) / 3))
check("c1 bayes P(B3 | D) exact 6/17", 6 / 17, lambda: float(sup[(3, "D")] / sum(sup.values())))

# Example 1.4: the joint table of the binary channel
ch = {(0, 0): F(6, 10) * F(9, 10), (0, 1): F(6, 10) * F(1, 10),
      (1, 0): F(4, 10) * F(2, 10), (1, 1): F(4, 10) * F(8, 10)}
check("c1 channel P(X=0, Y=0)", 0.54, lambda: float(ch[(0, 0)]))
check("c1 channel P(X=1, Y=0)", 0.08, lambda: float(ch[(1, 0)]))
check("c1 channel P(X=1, Y=1)", 0.32, lambda: float(ch[(1, 1)]))
check("c1 channel P(X=1 | Y=0)", 0.1290, lambda: float(ch[(1, 0)] / (ch[(0, 0)] + ch[(1, 0)])))
check("c1 channel printed posteriors 0.8710 + 0.1290", 1.0, lambda: 0.8710 + 0.1290, tol=1e-9)

# Example 1.5: the four leaves of the radar tree add to one
rd = {("A", "B"): F(4, 100) * F(95, 100), ("A", "Bc"): F(4, 100) * F(5, 100),
      ("Ac", "B"): F(96, 100) * F(3, 100), ("Ac", "Bc"): F(96, 100) * F(97, 100)}
check("c1 radar leaf A cap B", 0.038, lambda: float(rd[("A", "B")]))
check("c1 radar leaves add to 1", 1.0, lambda: float(sum(rd.values())))
check("c1 radar false alarms share of errors", 0.0288 / 0.0308,
      lambda: float(rd[("Ac", "B")] / (rd[("A", "Bc")] + rd[("Ac", "B")])))

# The screening test: the parts of the Bayes denominator and the head counts
tp = F(98, 100) * F(1, 1000)
fp = F(2, 100) * F(999, 1000)
check("c1 baserate numerator", 0.00098, lambda: float(tp))
check("c1 baserate denominator", 0.02096, lambda: float(tp + fp))
check("c1 baserate people with H per 1e5", 100, lambda: 100000 * F(1, 1000))
check("c1 baserate people without H per 1e5", 99900, lambda: 100000 * F(999, 1000))
check("c1 baserate positives per 1e5", 2096, lambda: float(100000 * (tp + fp)))
check("c1 baserate 98/2096", 0.04676, lambda: 98 / 2096)

# ---------------------------------------------------------------- 1.5
check("c1 indep-disjoint P(A | B)", 0.0, lambda: 0.0 / 0.2)
check("c1 ex-dice P(A)", 5 / 36, lambda: float(prob(DICE, lambda s: sum(s) == 8)))
check("c1 ex-dice P(C)", 1 / 6, lambda: float(prob(DICE, lambda s: s[0] == 2)))
check("c1 indep-comp wrong product", 0.12, lambda: 0.3 * 0.4)
check("c1 mutual P(A)P(B)P(C)", 1 / 8, lambda: 0.5**3)

# ---------------------------------------------------------------- 1.6
check("c1 chain second term", 0.15, lambda: 0.2 * 0.75)
check("c1 chain numerator", 0.1, lambda: 0.4 * 0.25)
check("c1 quick |S| ordered pair", 36, lambda: len(DICE))
check("c1 quick complement", 0.65, lambda: 1 - 0.35)

# ================================================================ Chapter 2

def seq_prob(seq, p):
    """Probability of one 0/1 sequence of independent trials."""
    out = F(1)
    for b in seq:
        out *= p if b == "1" else 1 - p
    return out


def binom_enum(n, p, keep):
    """Sum of seq_prob over every 0/1 sequence whose count of ones passes keep."""
    return sum(seq_prob(s, p) for s in product("01", repeat=n) if keep(s.count("1")))


# ---------------------------------------------------------------- 2.1
check("c2 sequential wrong sum 3+2", 5, lambda: 3 + 2)
check("c2 ex-retry two leaves after F1F2", 0.09, lambda: float(F(3, 10) ** 2 * F(7, 10) + F(3, 10) ** 3))

# ---------------------------------------------------------------- 2.2
check("c2 perm wrong 5^5", 3125, lambda: len(list(product(range(5), repeat=5))))
check("c2 comb orders per set 3!", 6, lambda: len(list(permutations(range(3)))))
check("c2 replace wrong 5!", 120, lambda: len(list(permutations(range(5)))))
check("c2 replace (4)_2 no repeat", 12, lambda: len(list(permutations("abcd", 2))))
# placing the a's, then the b's, in a length-6 sequence
check("c2 multinom place a's C(6,3)", 20, lambda: len(list(combinations(range(6), 3))))
check("c2 multinom place b's C(3,2)", 3, lambda: len(list(combinations(range(3), 2))))
check("c2 multinom wrong 6!", 720, lambda: len(list(permutations(range(6)))))
check("c2 multinom repeats 3!2!1!", 12, lambda: factorial(3) * factorial(2) * factorial(1))
PARTS = ["G"] * 5 + ["D"] * 3
check("c2 count-prob exactly one D pairs", 15,
      lambda: sum(1 for q in combinations(range(8), 2) if (PARTS[q[0]] == "D") != (PARTS[q[1]] == "D")))
check("c2 count-prob ordered both D", 3 / 28,
      lambda: float(prob(permutations(range(8), 2), lambda q: PARTS[q[0]] == PARTS[q[1]] == "D")))
check("c2 ex-pin 4! orders", 24, lambda: len(list(permutations(range(4)))))
check("c2 ex-pin wrong 1/24", 1 / 24, lambda: 1 / len(list(permutations(range(4)))))
check("c2 ex-hand wrong (3/4)^4", 0.3164, lambda: float(F(39, 52) ** 4))
check("c2 ex-hand tree equals count", 1.0,
      lambda: float(F(39 * 38 * 37 * 36, 52 * 51 * 50 * 49) / F(comb(39, 4), comb(52, 4))), tol=1e-12)

# ---------------------------------------------------------------- 2.3
check("c2 trials P(10110)", 0.03456, lambda: float(seq_prob("10110", F(6, 10))))
check("c2 binomial C(10,3)", 120, lambda: sum(1 for s in product("01", repeat=10) if s.count("1") == 3))
check("c2 binomial 0.3^3", 0.027, lambda: 0.3**3)
check("c2 binomial 0.7^7", 0.08235, lambda: 0.7**7)
check("c2 binomial P(K=3) by enumeration", 0.2668, lambda: float(binom_enum(10, F(3, 10), lambda k: k == 3)))
check("c2 atleast bound ln(0.01)/ln(0.5)", 6.644, lambda: log(0.01) / log(0.5))
check("c2 atleast wrong sum 10 x 0.2", 2, lambda: 10 * 0.2)
check("c2 multi 0.5^5", 0.03125, lambda: 0.5**5)
check("c2 multi 0.2^2", 0.04, lambda: 0.2**2)
check("c2 multi one sequence", 0.00003375, lambda: float(F(1, 2) ** 5 * F(3, 10) ** 3 * F(2, 10) ** 2))
check("c2 ex-packet C(20,2)", 190, lambda: len(list(combinations(range(20), 2))))
PC = binom_enum(20, F(2, 100), lambda k: k <= 2)
check("c2 ex-packet P(code fails)", 0.007069, lambda: float(1 - PC))
check("c2 ex-packet fails in fewer than 1 of 100", 1, lambda: float(1 - PC < F(1, 100)), tol=0)
check("c2 ex-packet no code fails about 1/3", 1 / 3, lambda: float(1 - F(98, 100) ** 20), tol=0.01)
check("c2 ex-packet wrong term 0.02(0.98)^19", 0.01362, lambda: float(F(2, 100) * F(98, 100) ** 19))

# ---------------------------------------------------------------- 2.4
check("c2 chain one sequence 1/16", 1 / 16, lambda: float(seq_prob("1100", F(1, 2))))
check("c2 chain sequences with two", 6, lambda: sum(1 for s in product("01", repeat=4) if s.count("1") == 2))
check("c2 quick words with two a, one b, one c", 12, lambda: len(set(permutations("aabc"))))
check("c2 project code P(K<=2)", 0.9929, lambda: float(sum(comb(20, k) * F(2, 100)**k * F(98, 100)**(20 - k) for k in range(3))))

# ================================================================ Chapter 3


def pmf_of(space, rv):
    """Exact PMF of a random variable on an equally likely finite space."""
    space = list(space)
    out = {}
    for s in space:
        out[rv(s)] = out.get(rv(s), 0) + F(1, len(space))
    return out


def ev(pmf, g=lambda x: x):
    """Expected value of g(X) from a PMF given as {value: probability}."""
    return sum(g(x) * p for x, p in pmf.items())


def var(pmf):
    """Variance by the definition, the expected squared deviation."""
    mu = ev(pmf)
    return ev(pmf, lambda x: (x - mu) ** 2)


def poisson(a, x):
    """Poisson PMF by its series terms, for the checks that need decimals."""
    return a ** x * exp(-a) / factorial(x)


D4 = list(product(range(1, 5), repeat=2))
SUM4 = pmf_of(D4, sum)
# P_X(x) = 1/(2x) on {1, 2, 3, 6}, built from c found by the sum rule
CXP = {x: F(1, 2 * x) for x in (1, 2, 3, 6)}


def tests_pmf():
    """The tests: every full sequence of three independent tests, X = passes before the first failure."""
    out = {}
    for seq in product("PF", repeat=3):
        pr = F(1)
        for t in seq:
            pr *= F(9, 10) if t == "P" else F(1, 10)
        x = 3 if "F" not in seq else seq.index("F")
        out[x] = out.get(x, 0) + pr
    return out


TPMF = tests_pmf()
EX_T = ev(TPMF)
EX2_T = ev(TPMF, lambda x: x * x)

# ---------------------------------------------------------------- opening and 3.9 chain
check("c3 opening sigma of the tests", 1.013, lambda: float(var(TPMF)) ** 0.5)
check("c3 chain E[X^2] term 4(0.081)", 0.324, lambda: float(4 * TPMF[2]))
check("c3 chain E[X^2] term 9(0.729)", 6.561, lambda: float(9 * TPMF[3]))
check("c3 chain E[X^2]", 6.975, lambda: float(EX2_T))
check("c3 chain 2.439^2", 5.948721, lambda: float(EX_T ** 2), tol=1e-12)
check("c3 chain Var[X]", 1.026279, lambda: float(var(TPMF)), tol=1e-12)

# ---------------------------------------------------------------- 3.1
check("c3 rv |S| four-sided dice", 16, lambda: len(D4))
check("c3 rv wrong unordered count for sum 4", 2, lambda: len({tuple(sorted(s)) for s in D4 if sum(s) == 4}))
check("c3 events P(X=5) = 1/4", 0.25, lambda: float(SUM4[5]))

# ---------------------------------------------------------------- 3.2
check("c3 pmf formula (4-|x-5|)/16 matches the grid", 1,
      lambda: float(all(SUM4[x] == F(4 - abs(x - 5), 16) for x in range(2, 9))), tol=0)
check("c3 pmf wrong 1/7", 1 / 7, lambda: 1 / len(SUM4), tol=1e-12)
check("c3 pmf-props wrong 3/16 (values in B)", 3 / 16, lambda: sum(1 for x in SUM4 if x >= 6) / 16, tol=1e-12)
check("c3 pmf-props cells in B", 6, lambda: sum(1 for s in D4 if sum(s) >= 6))
check("c3 ex-const 1+1/2+1/3+1/6 = 2", 2, lambda: float(sum(F(1, x) for x in (1, 2, 3, 6))))
check("c3 ex-const P(X even)", 1 / 3, lambda: float(CXP[2] + CXP[6]), tol=1e-12)
check("c3 ex-const wrong c from the values", 1 / 12, lambda: float(1 / F(1 + 2 + 3 + 6)), tol=1e-12)
check("c3 ex-tests PMF adds to 1", 1, lambda: float(sum(TPMF.values())))
check("c3 ex-tests wrong 0.9^3(0.1)", 0.0729, lambda: float(F(9, 10) ** 3 * F(1, 10)))

# ---------------------------------------------------------------- 3.3
check("c3 uniform die P = 1/6", 1 / 6, lambda: float(pmf_of(range(1, 7), lambda s: s)[4]), tol=1e-12)
check("c3 uniform wrong count l-k gives 1/5", 0.2, lambda: 1 / (6 - 1))
check("c3 geometric stems add to 1", 1, lambda: sum(0.3 * 0.7 ** (x - 1) for x in range(1, 400)), tol=1e-12)
check("c3 binomial C(8,2)", 28, lambda: len(list(combinations(range(8), 2))))
check("c3 binomial 0.25^2", 0.0625, lambda: 0.25**2)
check("c3 binomial 0.75^6", 0.1780, lambda: 0.75**6)
check("c3 binomial wrong one sequence 0.01112", 0.01112,
      lambda: float(seq_prob("11000000", F(1, 4))))
check("c3 pascal C(4,2) sequences", 6, lambda: sum(1 for s in product("01", repeat=4) if s.count("1") == 2))
check("c3 pascal wrong C(5,3)/32", 10 / 32, lambda: comb(5, 3) / 32, tol=1e-12)
check("c3 poisson stems add to 1 (alpha 2.5)", 1, lambda: sum(poisson(2.5, x) for x in range(80)), tol=1e-12)
check("c3 ex-arrivals 1.5^2/2", 1.125, lambda: 1.5**2 / 2)
check("c3 ex-arrivals check 0.8088 + 0.4422", 1.2510, lambda: 0.8088 + 0.4422)
check("c3 ex-arrivals check 1 + P_X(2)", 1.2510, lambda: 1 + poisson(1.5, 2))
check("c3 ex-arrivals wrong 1 - P(X<=2)", 0.1912, lambda: 1 - sum(poisson(1.5, x) for x in range(3)))

# ---------------------------------------------------------------- 3.4
CDFC = lambda t: sum(p for x, p in CXP.items() if x <= t)
check("c3 cdf F on [1,2)", 0.5, lambda: float(CDFC(1.5)))
check("c3 cdf F on [2,3)", 0.75, lambda: float(CDFC(2.5)))
check("c3 cdf F on [3,6)", 11 / 12, lambda: float(CDFC(4)), tol=1e-12)
check("c3 cdf F at 6", 1, lambda: float(CDFC(6)))
check("c3 cdf wrong F(2.5) = 0 is P(X = 2.5)", 0, lambda: float(CXP.get(2.5, 0)), tol=0)
check("c3 ex-cdf wrong P(X<2) = F(2)", 0.9, lambda: 0.2 + 0.3 + 0.4)

# ---------------------------------------------------------------- 3.5
DATA = [3, 1, 4, 1, 5, 2, 6, 2, 2, 4]
check("c3 averages wrong median = fifth sorted value", 2, lambda: sorted(DATA)[4])
check("c3 averages mode count of 2", 3, lambda: DATA.count(2))
check("c3 limit 0.998^1000", 0.1351, lambda: 0.998**1000)
check("c3 ex-mean wrong unweighted average", 1.5, lambda: sum(TPMF) / len(TPMF))

# ---------------------------------------------------------------- 3.6
HOURS = {1: F(3, 10), 2: F(25, 100), 3: F(2, 10), 4: F(15, 100), 5: F(1, 10)}
check("c3 derived wrong g(5) without the cap", 11, lambda: 3 + 2 * (5 - 1))
check("c3 parking wrong P_Y(11)", 0.1, lambda: float(HOURS[5]))

# ---------------------------------------------------------------- 3.7
FEE = lambda x: min(3 + 2 * (x - 1), 9)
FEEPMF = {}
for _x, _p in HOURS.items():
    FEEPMF[FEE(_x)] = FEEPMF.get(FEE(_x), 0) + _p
check("c3 eg term 9(0.15)", 1.35, lambda: float(9 * HOURS[4]))
check("c3 eg E[Y] from P_Y", 5.8, lambda: float(ev(FEEPMF)))
check("c3 eg wrong weight by P_Y(g(x))", 8.05, lambda: float(sum(FEE(x) * FEEPMF[FEE(x)] for x in HOURS)))
check("c3 linear wrong E[3X-1] = 3E[X]", 6, lambda: float(3 * ev(CXP)))
DEMAND = {0: F(1, 10), 1: F(2, 10), 2: F(3, 10), 3: F(25, 100), 4: F(15, 100)}
profit = lambda s: (lambda x: 10 * min(x, s) - 3 * s)
check("c3 ex-stock g1 profits -3 and 7", 1, lambda: float((profit(1)(0), profit(1)(1), profit(1)(4)) == (-3, 7, 7)), tol=0)
check("c3 ex-stock P(X>=1)", 0.9, lambda: float(sum(p for x, p in DEMAND.items() if x >= 1)))
check("c3 ex-stock g2 profits -6, 4, 14", 1, lambda: float([profit(2)(x) for x in range(3)] == [-6, 4, 14]), tol=0)
check("c3 ex-stock P(X>=2)", 0.7, lambda: float(sum(p for x, p in DEMAND.items() if x >= 2)))
check("c3 ex-stock g4 profits -12..28", 1, lambda: float([profit(4)(x) for x in range(5)] == [-12, -2, 8, 18, 28]), tol=0)

# ---------------------------------------------------------------- 3.8
check("c3 var right PMF 32/3", 32 / 3, lambda: float(var({1: F(1, 3), 5: F(1, 3), 9: F(1, 3)})), tol=1e-12)
check("c3 var best guess: MSE = Var + (mu - g)^2 at g = 3", 1,
      lambda: float(ev(CXP, lambda x: (x - 3) ** 2) == var(CXP) + (ev(CXP) - 3) ** 2), tol=0)
check("c3 var-short by definition (6+0+2+16)/12", 2, lambda: float(var(CXP)))
check("c3 var-short wrong E[X^2] - E[X]", 4, lambda: float(ev(CXP, lambda x: x * x) - ev(CXP)))
check("c3 var-lin sigma of 3X-1", 4.243, lambda: float(var({3 * x - 1: p for x, p in CXP.items()})) ** 0.5)
check("c3 var-lin wrong 3Var[X]-1", 5, lambda: float(3 * var(CXP) - 1))
check("c3 var-families Poisson E[X(X-1)] = alpha^2 (alpha 4)", 16,
      lambda: sum(x * (x - 1) * poisson(4, x) for x in range(120)), tol=1e-9)
check("c3 ex-var Var[B] by definition", 12, lambda: float(var({-4: F(1, 4), 4: F(3, 4)})))
# geometric (0.2) CDF example: intermediate values and the stem-sum check
check("c3 ex-geocdf 0.8^3", 0.512, lambda: 0.8 ** 3, tol=1e-12)
check("c3 ex-geocdf 0.8^2", 0.64, lambda: 0.8 ** 2, tol=1e-12)
check("c3 ex-geocdf 0.8^6 to 4 s.f.", 0.2621, lambda: round(0.8 ** 6, 4), tol=1e-12)
check("c3 ex-geocdf stems 3..6 sum", 0.3779, lambda: round(sum(0.2 * 0.8 ** (k - 1) for k in range(3, 7)), 4), tol=1e-12)

# ---------------------------------------------------------------- appendix A.3: the family table
def fam_check(name, pmf, mean, variance):
    """Register the stated mean and variance of one family against sums over its PMF."""
    check(f"cA family {name} mean", mean, lambda: sum(x * p for x, p in pmf.items()), tol=1e-9)
    check(f"cA family {name} variance", variance,
          lambda: sum((x - mean) ** 2 * p for x, p in pmf.items()), tol=1e-9)


_p, _n, _k, _l, _a = 0.3, 7, 3, 9, 2.5
fam_check("Bernoulli", {0: 1 - _p, 1: _p}, _p, _p * (1 - _p))
fam_check("geometric", {x: _p * (1 - _p) ** (x - 1) for x in range(1, 600)}, 1 / _p, (1 - _p) / _p**2)
fam_check("binomial", {x: comb(_n, x) * _p**x * (1 - _p) ** (_n - x) for x in range(_n + 1)}, _n * _p, _n * _p * (1 - _p))
fam_check("Pascal", {x: comb(x - 1, _k - 1) * _p**_k * (1 - _p) ** (x - _k) for x in range(_k, 900)}, _k / _p, _k * (1 - _p) / _p**2)
fam_check("uniform", {x: 1 / (_l - _k + 1) for x in range(_k, _l + 1)}, (_k + _l) / 2, (_l - _k) * (_l - _k + 2) / 12)
fam_check("Poisson", {x: poisson(_a, x) for x in range(120)}, _a, _a)

# ================================================================ Chapter 4
# Integrals are taken numerically with scipy quad, never from the
# antiderivative the notes print; Phi and Q come from scipy ndtr, never from
# the erfc the table script uses.
import math
import re
from pathlib import Path

from scipy.integrate import quad
from scipy.special import ndtr

INF = math.inf


def area(f, a, b):
    """Numerical integral of f from a to b."""
    return quad(f, a, b, limit=200)[0]


RAMP = lambda x: 2 * (3 - x) / 9 if 0 <= x <= 3 else 0.0   # the ramp density of Example 4.4
SQ = lambda x: 2 * x / 9 if 0 <= x <= 3 else 0.0            # the density of F = x^2/9
EXPD = lambda lam: (lambda x: lam * math.exp(-lam * x) if x >= 0 else 0.0)

# ---------------------------------------------------------------- 4.2
# Example 4.3: the median solves F(a) = 1/2, found by bisection on the CDF
def _median_sq():
    lo, hi = 0.0, 3.0
    for _ in range(200):
        mid = (lo + hi) / 2
        lo, hi = (mid, hi) if area(SQ, 0, mid) < 0.5 else (lo, mid)
    return lo


check("c4 ex-cdf median squared a^2 = 4.5", 4.5, lambda: _median_sq() ** 2, tol=1e-9)
check("c4 ex-cdf wrong F(-1) = 1/9 gives 1/3", 1 / 3, lambda: float(F(4, 9) - F(1, 9)), tol=1e-12)

# ---------------------------------------------------------------- 4.3
check("c4 pdf strip f(1.5) x 0.1", 0.03333, lambda: SQ(1.5) * 0.1)
check("c4 pdf strip exact P(1.5<X<=1.6)", 0.03444, lambda: area(SQ, 1.5, 1.6))
check("c4 pdf-props wrong height f(2) = 4/9", 4 / 9, lambda: SQ(2), tol=1e-12)
check("c4 ex-const total area of the ramp F(3) = 1", 1, lambda: area(RAMP, 0, 3), tol=1e-9)
check("c4 ex-const wrong c = 1/3 makes the peak 3c = 1", 1, lambda: 3 * (1 / 3), tol=1e-12)
check("c4 ex-maxpdf area of 2y = 1", 1, lambda: area(lambda y: 2 * y, 0, 1), tol=1e-9)
ENDS = {F(1, 4): F(2, 10), F(1, 2): F(5, 10), F(3, 4): F(3, 10)}
check("c4 endpoints wrong F(3/4) - F(1/4) = 0.8", 0.8,
      lambda: float(sum(p for x, p in ENDS.items() if x <= F(3, 4)) - sum(p for x, p in ENDS.items() if x <= F(1, 4))), tol=1e-12)

# ---------------------------------------------------------------- 4.4
check("c4 eg wrong g(E[X]) = g(1) = 0", 0, lambda: float(area(lambda x: x * RAMP(x), 0, 3) > 2), tol=0)
UV = lambda v: 0.5 if -1 <= v <= 1 else 0.0                  # a voltage spread evenly over [-1, 1]
check("c4 rules Var[V] = 1/3", 1 / 3,
      lambda: area(lambda v: v * v * UV(v), -1, 1) - area(lambda v: v * UV(v), -1, 1) ** 2, tol=1e-9)
check("c4 rules Var[2V+1] = 4/3", 4 / 3,
      lambda: area(lambda v: ((2 * v + 1) - 1) ** 2 * UV(v), -1, 1), tol=1e-9)
check("c4 rules wrong 2Var[V]+1 = 5/3", 5 / 3, lambda: 2 * area(lambda v: v * v * UV(v), -1, 1) + 1, tol=1e-9)
check("c4 ex-sym area of 5y^4/2 = 1", 1, lambda: area(lambda y: 2.5 * y**4, -1, 1), tol=1e-9)

# ---------------------------------------------------------------- 4.5
UD = lambda x: 1 / 8 if -2 <= x <= 6 else 0.0                # the uniform delay on [-2, 6]
check("c4 uniform delay E[X^2] = (4-12+36)/3", 28 / 3, lambda: area(lambda x: x * x * UD(x), -2, 6), tol=1e-9)
check("c4 uniform delay Var = E[X^2] - 4 = 16/3", 16 / 3,
      lambda: area(lambda x: x * x * UD(x), -2, 6) - area(lambda x: x * UD(x), -2, 6) ** 2, tol=1e-9)
check("c4 uniform wrong (b-a)/12 = 8/12", 8 / 12, lambda: (6 - (-2)) / 12, tol=1e-12)
check("c4 exponential E[X] = 2 at lambda 0.5", 2, lambda: area(lambda x: x * EXPD(0.5)(x), 0, INF), tol=1e-9)
check("c4 exponential E[X^2] = 2/lambda^2 = 8 at lambda 0.5", 8, lambda: area(lambda x: x * x * EXPD(0.5)(x), 0, INF), tol=1e-9)
check("c4 ex-gaps mean gap 1/lambda = 5 min", 5, lambda: area(lambda t: t * EXPD(0.2)(t), 0, INF), tol=1e-9)
check("c4 memoryless wrong P(T>5) = e^{-5/4}", 0.2865, lambda: area(EXPD(0.25), 5, INF))

# ---------------------------------------------------------------- 4.6
STD = lambda z: math.exp(-z * z / 2) / math.sqrt(2 * math.pi)   # the standard normal density
check("c4 gauss integral of e^{-z^2/2} = sqrt(2 pi)", math.sqrt(2 * math.pi),
      lambda: area(lambda z: math.exp(-z * z / 2), -INF, INF), tol=1e-9)
check("c4 gauss E[Z^2] = 1 by parts", 1, lambda: area(lambda z: z * z * STD(z), -INF, INF), tol=1e-9)
check("c4 gauss peak at sigma 0.5", 0.7979, lambda: max(STD(z / 0.5) / 0.5 for z in [i / 1000 for i in range(-500, 501)]))
check("c4 standardise wrong divisor variance 3/4", 0.75, lambda: (103 - 100) / 4)
check("c4 sigma wrong uniform share within mu +- sigma", 0.5774,
      lambda: area(UD, 2 - math.sqrt(16 / 3), 2 + math.sqrt(16 / 3)))

# ---------------------------------------------------------------- appendix A.4: the lookup tables
# The tables are parsed out of ca.js as printed, and every entry is checked
# against scipy ndtr to within half a unit of its last printed digit.
_CA = (Path(__file__).resolve().parent.parent / "notes" / "src" / "ca.js").read_text(encoding="utf-8")


def _rows(name):
    """The rows of one table constant in ca.js, each split into its entries."""
    body = re.search(r"const " + name + r" = \[(.*?)\];", _CA, re.S).group(1)
    return [r.split() for r in re.findall(r"'([^']*)'", body)]


PHI_T = _rows("PHI")
Q_T = _rows("QZ")
phi_at = lambda z: float(PHI_T[int(round(z * 100)) // 10][int(round(z * 100)) % 10])
q_at = lambda z: float(Q_T[(int(round(z * 100)) - 300) // 10][(int(round(z * 100)) - 300) % 10])


def _phi_ok():
    """Count Phi entries with the right number of decimals and within half a unit of ndtr."""
    good = 0
    for r, row in enumerate(PHI_T):
        for c, s in enumerate(row):
            dec = 4 if r < 20 else 5
            z = (10 * r + c) / 100
            if len(s.split(".")[1]) == dec and abs(float(s) - ndtr(z)) <= 0.5 * 10**-dec + 1e-12:
                good += 1
            else:
                print(f"      Phi table entry z={z:.2f}: {s} against {ndtr(z):.7f}")
    return good


def _q_ok():
    """Count Q entries with three significant figures and within half a unit of ndtr(-z)."""
    good = 0
    for r, row in enumerate(Q_T):
        for c, s in enumerate(row):
            z = (300 + 10 * r + c) / 100
            m, e = s.split("e")
            exact = ndtr(-z)
            if len(m.replace(".", "")) == 3 and abs(float(s) - exact) <= 0.5 * 10 ** (int(e) - 2) * (1 + 1e-9):
                good += 1
            else:
                print(f"      Q table entry z={z:.2f}: {s} against {exact:.4e}")
    return good


check("cA Phi table is 30 rows of 10", 300, lambda: sum(len(r) for r in PHI_T) if len(PHI_T) == 30 else 0, tol=0)
check("cA Q table is 20 rows of 10", 200, lambda: sum(len(r) for r in Q_T) if len(Q_T) == 20 else 0, tol=0)
check("cA Phi entries correctly rounded (4 decimals below z=2, 5 from z=2)", 300, _phi_ok, tol=0)
check("cA Q entries correctly rounded to 3 significant figures", 200, _q_ok, tol=0)

# the table values the notes quote are the table entries themselves
check("c4 table Phi(1.00) = 0.8413", 0.8413, lambda: phi_at(1.00), tol=0)
check("c4 table Phi(1.25) = 0.8944", 0.8944, lambda: phi_at(1.25), tol=0)
check("c4 table Phi(1.50) = 0.9332", 0.9332, lambda: phi_at(1.50), tol=0)
check("c4 table Phi(2.00) = 0.97725", 0.97725, lambda: phi_at(2.00), tol=0)
check("c4 table Q(3.00) = 0.00135", 0.00135, lambda: q_at(3.00), tol=0)
check("c4 table Q(4.00) = 3.17e-5", 3.17e-5, lambda: q_at(4.00), tol=0)
check("c4 table 1 - Phi(1.25) = 0.1056", 0.1056, lambda: 1 - phi_at(1.25), tol=1e-9)
check("c4 table Q(1.5) = 1 - Phi(1.5) = 0.0668", 0.0668, lambda: 1 - phi_at(1.50), tol=1e-9)
check("c4 table 1 - Phi(2) = 0.02275", 0.02275, lambda: 1 - phi_at(2.00), tol=1e-9)
check("c4 table 2Q(2) = 0.0455", 0.0455, lambda: 2 * (1 - phi_at(2.00)), tol=1e-9)
check("c4 table 2Phi(1.5) - 1 = 0.8664", 0.8664, lambda: 2 * phi_at(1.50) - 1, tol=1e-9)
check("c4 table 2(0.8413) - 1 = 0.6826", 0.6826, lambda: 2 * phi_at(1.00) - 1, tol=1e-9)
check("c4 table 2Phi(2) - 1 = 0.9545", 0.9545, lambda: 2 * phi_at(2.00) - 1, tol=1e-9)
check("c4 table 2(1 - Q(3)) - 1 = 0.9973", 0.9973, lambda: 2 * (1 - q_at(3.00)) - 1, tol=1e-9)
check("c4 table 0.6826 within the table rounding of 2Phi(1)-1", 1,
      lambda: float(abs((2 * ndtr(1) - 1) - 0.6826) <= 2 * 0.5e-4), tol=0)
check("c4 noise factor Q(2)/Q(4) from the tables", 718, lambda: (1 - phi_at(2.00)) / q_at(4.00), tol=1e-3)

# ---------------------------------------------------------------- appendix A.4: the family table
def cfam_check(name, f, lo, hi, mean, variance):
    """Register the stated mean and variance of one continuous family against quad."""
    check(f"cA family {name} area", 1, lambda: area(f, lo, hi), tol=1e-9)
    check(f"cA family {name} mean", mean, lambda: area(lambda x: x * f(x), lo, hi), tol=1e-9)
    check(f"cA family {name} variance", variance, lambda: area(lambda x: (x - mean) ** 2 * f(x), lo, hi), tol=1e-9)


_ua, _ub, _lam, _mu, _sg = -2.0, 6.0, 0.5, 1.0, 2.0
cfam_check("uniform", lambda x: 1 / (_ub - _ua), _ua, _ub, (_ua + _ub) / 2, (_ub - _ua) ** 2 / 12)
cfam_check("exponential", EXPD(_lam), 0, INF, 1 / _lam, 1 / _lam**2)
cfam_check("Gaussian", lambda x: STD((x - _mu) / _sg) / _sg, -INF, INF, _mu, _sg**2)
check("cA family uniform CDF (x-a)/(b-a) at x=1", 3 / 8, lambda: area(lambda x: 1 / (_ub - _ua), _ua, 1.0), tol=1e-9)
check("cA family exponential CDF 1-e^{-lambda x} at x=3", 1 - math.exp(-1.5), lambda: area(EXPD(_lam), 0, 3), tol=1e-9)
check("cA family Gaussian CDF Phi((x-mu)/sigma) at x=4", float(ndtr(1.5)),
      lambda: area(lambda x: STD((x - _mu) / _sg) / _sg, -INF, 4), tol=1e-9)


# ================================================================ Chapter 5
# PMF numbers are re-derived by enumerating the joint table with fractions;
# density numbers by scipy dblquad over the region, never from the
# antiderivative the notes print. The numbers the notes share with the slides
# are checked in verify_scenes.py.
from scipy.integrate import dblquad

D2 = 1e-9   # relative tolerance for a numerical double integral


def dq(f, xa, xb, ya, yb):
    """Double integral of f(x, y) for x in [xa, xb] and y from ya(x) to yb(x)."""
    lo = ya if callable(ya) else (lambda x, v=ya: v)
    hi = yb if callable(yb) else (lambda x, v=yb: v)
    return dblquad(lambda y, x: f(x, y), xa, xb, lo, hi, epsabs=1e-12, epsrel=1e-12)[0]


def pe(table, event):
    """Exact probability of an event on a joint PMF given as {(x, y): p}."""
    return sum((p for (x, y), p in table.items() if event(x, y)), F(0))


def mx(table, x0):
    """Marginal P_X(x0), summed over the table."""
    return pe(table, lambda x, y: x == x0)


def my(table, y0):
    """Marginal P_Y(y0), summed over the table."""
    return pe(table, lambda x, y: y == y0)


def e5(table, g):
    """Exact E[g(X, Y)] over a joint PMF."""
    return sum((g(x, y) * p for (x, y), p in table.items()), F(0))


# the two picks, built from the four tree paths of two tries with p = 4/5
_p5 = F(4, 5)
PICK5 = {}
for _a, _b in product((1, 0), repeat=2):
    _x = _a + _b                               # successes
    _y = 0 if _a == 0 else (1 if _b == 0 else 2)   # successes before the first failure
    PICK5[(_x, _y)] = PICK5.get((_x, _y), F(0)) + (_p5 if _a else 1 - _p5) * (_p5 if _b else 1 - _p5)
# the delivery: distance and speed chosen independently
DIST = {3: F(1, 2), 6: F(3, 10), 12: F(1, 5)}
SPEED = {30: F(1, 4), 60: F(3, 4)}
TRIP = {(d, v): DIST[d] * SPEED[v] for d in DIST for v in SPEED}

# ---------------------------------------------------------------- opening
for (_d, _v), _val in {(3, 30): 0.125, (3, 60): 0.375, (6, 30): 0.075, (6, 60): 0.225, (12, 30): 0.05, (12, 60): 0.15}.items():
    check(f"c5 opening P(D={_d}, V={_v})", _val, lambda k=(_d, _v): float(TRIP[k]))
check("c5 opening the six probabilities add to 1", 1, lambda: float(sum(TRIP.values())))

# ---------------------------------------------------------------- 5.1
_Fbox = lambda x, y: min(max(x / 4, 0), 1) * min(max(y / 2, 0), 1)
check("c5 jcdf-props P(X<=1) = F(1, inf) of the box CDF", 1 / 4, lambda: _Fbox(1, 1e9), tol=1e-12)
_Fxy = lambda x, y: min(max(x, 0), 1) * min(max(y, 0), 1)
check("c5 rect example (0.2,0.6]x(0.5,1] of F = xy", 0.2,
      lambda: dq(lambda x, y: 1.0, 0.2, 0.6, 0.5, 1.0), tol=D2)
_fw = lambda x, y: math.exp(-x / 2) / 2 * math.exp(-y / 3) / 3    # density of the waiting times
check("c5 ex-jcdf 1 - e^{-2}", 0.8647, lambda: area(EXPD(0.5), 0, 4))
check("c5 ex-jcdf 1 - e^{-1}", 0.6321, lambda: area(EXPD(1 / 3), 0, 3))
check("c5 ex-jcdf corner F(2,6)", 0.5466, lambda: dq(_fw, 0, 2, 0, 6))
check("c5 ex-jcdf corner F(2,3)", 0.3996, lambda: dq(_fw, 0, 2, 0, 3))
check("c5 ex-jcdf e^{-1} - e^{-2}", 0.2325, lambda: area(EXPD(0.5), 2, 4))
check("c5 ex-jcdf rounded corners 0.7476-0.5466-0.5466+0.3996 = 0.0540", 0.054, lambda: 0.7476 - 0.5466 - 0.5466 + 0.3996, tol=1e-9)
check("c5 ex-jcdf wrong F(4,6) - F(2,3)", 0.3481, lambda: dq(_fw, 0, 4, 0, 6) - dq(_fw, 0, 2, 0, 3))

# ---------------------------------------------------------------- 5.2
GEN5 = {(1, 1): F(2, 10), (1, 2): F(3, 10), (2, 1): F(1, 10), (2, 2): F(15, 100), (3, 2): F(25, 100)}
check("c5 jpmf P_XY(3,1) = 0", 0, lambda: float(GEN5.get((3, 1), 0)), tol=0)
check("c5 ex-picks wrong merged entry X=1", 0.32, lambda: float(mx(PICK5, 1)))
check("c5 jpmf-events P(X+Y<=1)", 0.2, lambda: float(pe(PICK5, lambda x, y: x + y <= 1)))
check("c5 jpmf-events wrong Y<=X off the line", 0.32, lambda: float(pe(PICK5, lambda x, y: y <= x and x == 1)))
CT5 = {(x, y): F(x + y, 15) for x in (0, 1, 2) for y in (1, 2)}
check("c5 ex-const the events cover all six points", 1,
      lambda: float(pe(CT5, lambda x, y: x > y) + pe(CT5, lambda x, y: x == y) + pe(CT5, lambda x, y: y > x)))

# ---------------------------------------------------------------- 5.3
check("c5 ex-margin wrong index gives P_Y(1)", 0.16, lambda: float(my(PICK5, 1)))
check("c5 ex-margin c(x+y) numerators 3, 5, 7 over 15", 15, lambda: float(sum(mx(CT5, x) for x in (0, 1, 2)) * 15))
_T8 = {(0, 0): F(3, 8), (1, 1): F(3, 8), (0, 1): F(1, 8), (1, 0): F(1, 8)}
check("c5 same-margins t = 1/8 gives P(X=Y)", 3 / 4, lambda: float(pe(_T8, lambda x, y: x == y)), tol=1e-12)
check("c5 same-margins t = 1/8 keeps P_X(0) = 1/2", 1 / 2, lambda: float(mx(_T8, 0)), tol=1e-12)
check("c5 same-margins t = 1/8 keeps P_Y(0) = 1/2", 1 / 2, lambda: float(my(_T8, 0)), tol=1e-12)

# ---------------------------------------------------------------- 5.4
check("c5 jpdf quarter square of the side-0.5 square", 0.25, lambda: dq(lambda x, y: 4.0, 0, 0.25, 0, 0.25), tol=D2)
check("c5 prob-region plate c = 1/8", 1 / 8, lambda: 1 / dq(lambda x, y: 1.0, 0, 4, 0, 2), tol=D2)
check("c5 prob-region P(X>3)", 1 / 4, lambda: dq(lambda x, y: 1 / 8, 3, 4, 0, 2), tol=D2)
check("c5 prob-region wrong constant limits for Y>X", 1 / 2, lambda: dq(lambda x, y: 1 / 8, 0, 2, 0, 2), tol=D2)
_slot = lambda x, y: 0.5 if 0 <= y <= x <= 2 else 0.0
check("c5 limits slot total", 1, lambda: dq(_slot, 0, 2, 0, lambda x: x), tol=D2)
check("c5 limits X+Y<=2 piece x in [0,1]", 1 / 4, lambda: dq(_slot, 0, 1, 0, lambda x: x), tol=D2)
check("c5 limits X+Y<=2 piece x in [1,2]", 1 / 4, lambda: dq(_slot, 1, 2, 0, lambda x: 2 - x), tol=D2)
check("c5 limits wrong upper limit y+1/2 for all y", 1 / 2,
      lambda: dblquad(lambda x, y: 0.5, 0, 2, lambda y: y, lambda y: y + 0.5)[0], tol=D2)
# the joint CDF by cases, integrated over the support below and left of the point
_Fslot = lambda x, y: dq(_slot, 0, min(x, 2), 0, lambda u: min(u, y)) if x > 0 and y > 0 else 0.0
check("c5 ex-jcdf-tri F(1,0.5)", 3 / 16, lambda: _Fslot(1, 0.5), tol=D2)
check("c5 ex-jcdf-tri F(1.5,1.8)", 9 / 16, lambda: _Fslot(1.5, 1.8), tol=D2)
check("c5 ex-jcdf-tri F(3,1)", 3 / 4, lambda: _Fslot(3, 1), tol=D2)
check("c5 ex-jcdf-tri wrong inside formula at (3,3)", 9 / 4, lambda: (2 * 3 * 3 - 3 * 3) / 4, tol=1e-12)
# mixed second difference of F at an inside point recovers the density
check("c5 ex-jcdf-tri d2F/dxdy inside = 1/2", 1 / 2,
      lambda: (_Fslot(1.6, 0.6) - _Fslot(1.6, 0.5) - _Fslot(1.5, 0.6) + _Fslot(1.5, 0.5)) / 0.01, tol=1e-6)
_fr = lambda x, y: (x + 2 * y) if 0 <= x <= 2 and 0 <= y <= 1 else 0.0
check("c5 ex-jpdf volume of x+2y", 4, lambda: dq(_fr, 0, 2, 0, 1), tol=D2)
check("c5 ex-jpdf inner bracket gives 5/6", 5 / 6, lambda: dq(_fr, 0, 1, lambda x: x, 1), tol=D2)
check("c5 ex-jpdf integral of (x+1) on [0,1]", 3 / 2, lambda: area(lambda x: x + 1, 0, 1), tol=1e-9)
check("c5 ex-disc total volume of xy/4", 1, lambda: dq(lambda x, y: x * y / 4, 0, 2, 0, 2), tol=D2)
check("c5 ex-disc int r^3 on [0,2]", 4, lambda: area(lambda r: r**3, 0, 2), tol=1e-9)
check("c5 ex-disc int cos sin on [0,pi/2]", 1 / 2, lambda: area(lambda t: math.cos(t) * math.sin(t), 0, math.pi / 2), tol=1e-9)
check("c5 ex-disc corner area share 1 - pi/4", 0.2146,
      lambda: dq(lambda x, y: 1.0, 0, 2, lambda x: math.sqrt(max(0.0, 4 - x * x)), 2) / 4)
check("c5 ex-disc corner probability", 1 / 2,
      lambda: dq(lambda x, y: x * y / 4, 0, 2, lambda x: math.sqrt(max(0.0, 4 - x * x)), 2), tol=1e-8)

# ---------------------------------------------------------------- 5.5
_fV = lambda x, y: 0.25 if 0 <= y <= abs(x) <= 2 else 0.0
for _y in (0.3, 1.2):
    check(f"c5 margin-pdf V support f_Y({_y}) = (2-y)/2", (2 - _y) / 2,
          lambda y=_y: area(lambda x: _fV(x, y), -2, -y) + area(lambda x: _fV(x, y), y, 2), tol=1e-9)
check("c5 margin-pdf wrong one piece f_Y(1)", 1 / 4, lambda: area(lambda x: _fV(x, 1), 1, 2), tol=1e-9)
check("c5 margin-pdf wrong one piece total", 1 / 2, lambda: dq(_fV, 0, 2, 0, lambda x: x), tol=D2)
check("c5 ex-margin-rect f_X(2)", 3 / 4, lambda: area(lambda y: _fr(2, y) / 4, 0, 1), tol=1e-9)
check("c5 ex-margin-rect f_X(0)", 1 / 4, lambda: area(lambda y: _fr(0, y) / 4, 0, 1), tol=1e-9)
check("c5 ex-margin-curve f_X(1/2)", 3 / 2, lambda: area(lambda y: 6.0, 0.25, 0.5), tol=1e-9)
check("c5 ex-margin-curve f_Y(1/4)", 3 / 2, lambda: area(lambda x: 6.0, 0.25, 0.5), tol=1e-9)

# ---------------------------------------------------------------- 5.6
check("c5 ex-indep-pmf P_X(0)P_Y(0)", 0.008, lambda: float(mx(PICK5, 0) * my(PICK5, 0)))
check("c5 ex-indep-pmf P_X(2)P_Y(2)", 0.4096, lambda: float(mx(PICK5, 2) * my(PICK5, 2)))
_fi = lambda x, y: 1.5 * x * x if 0 <= x <= 1 and 0 <= y <= 2 else 0.0
check("c5 ex-indep-pdf P(X<=1/2)", 1 / 8, lambda: dq(_fi, 0, 0.5, 0, 2), tol=D2)
check("c5 ex-indep-pdf P(X<=1/2, Y<=1)", 1 / 16, lambda: dq(_fi, 0, 0.5, 0, 1), tol=D2)
_fl = lambda x, y: math.exp(-x / 2 - y / 4) / 8
check("c5 ex-lifetimes inner integral at x = 1.3", 0.5 * (math.exp(-0.65) - math.exp(-0.975)),
      lambda: area(lambda y: _fl(1.3, y), 0, 1.3), tol=1e-9)
check("c5 ex-lifetimes P(Y>X)", 2 / 3, lambda: dq(_fl, 0, 60, lambda x: x, 120), tol=1e-7)

# ---------------------------------------------------------------- 5.7
check("c5 var-sum E[X^2]", 2.88, lambda: float(e5(PICK5, lambda x, y: x * x)))
check("c5 var-sum E[Y^2]", 2.72, lambda: float(e5(PICK5, lambda x, y: y * y)))
check("c5 var-sum E[(X+Y)^2]", 11.04, lambda: float(e5(PICK5, lambda x, y: (x + y) ** 2)))
check("c5 var-sum twice the cross term", 0.832,
      lambda: float(2 * e5(PICK5, lambda x, y: (x - e5(PICK5, lambda a, b: a)) * (y - e5(PICK5, lambda a, b: b)))))
check("c5 ex-trip E[1/V]", 1 / 48, lambda: float(sum(p / v for v, p in SPEED.items())), tol=1e-12)
check("c5 ex-trip E[T] from the six times", 7.125, lambda: float(e5(TRIP, lambda d, v: F(60 * d, v))))
for (_d, _v), _t in {(3, 30): 6, (3, 60): 3, (6, 30): 12, (6, 60): 6, (12, 30): 24, (12, 60): 12}.items():
    check(f"c5 ex-trip time 60d/v at ({_d},{_v})", _t, lambda d=_d, v=_v: 60 * d / v)
check("c5 ex-trip weighted terms 0.75+1.125+0.9+1.35+1.2+1.8", 7.125, lambda: 0.75 + 1.125 + 0.9 + 1.35 + 1.2 + 1.8)
check("c5 ex-trip 1/E[V] = 1/52.5 below E[1/V]", 1, lambda: float(1 / 52.5 < 1 / 48), tol=0)
check("c5 ex-eg-pdf int (x^2+x) on [0,2] = 14/3", 14 / 3, lambda: area(lambda x: x * x + x, 0, 2), tol=1e-9)
check("c5 ex-eg-pdf E[XY] in 72nds", 48 / 72, lambda: dq(lambda x, y: x * y * _fr(x, y) / 4, 0, 2, 0, 1), tol=D2)

# ---------------------------------------------------------------- 5.8
for (_pt, _val) in {((0, 0)): 0.09216, ((1, 0)): 0.13824, ((1, 1)): 0.04224, ((2, 2)): 0.14336}.items():
    check(f"c5 cov term at {_pt}", _val,
          lambda pt=_pt: float((pt[0] - F(8, 5)) * (pt[1] - F(36, 25)) * PICK5[pt]))
check("c5 ex-rho sqrt(0.32 x 0.6464)", 0.4548, lambda: math.sqrt(0.32 * 0.6464))
check("c5 ex-rho slot E[X^2]", 2, lambda: dq(lambda x, y: x * x * _slot(x, y), 0, 2, 0, lambda x: x), tol=D2)
check("c5 ex-rho slot E[Y^2]", 2 / 3, lambda: dq(lambda x, y: y * y * _slot(x, y), 0, 2, 0, lambda x: x), tol=D2)
_four = {(1, 0): F(1, 4), (-1, 0): F(1, 4), (0, 1): F(1, 4), (0, -1): F(1, 4)}
check("c5 uncorr four points P_X(1)", 1 / 4, lambda: float(mx(_four, 1)), tol=1e-12)
check("c5 uncorr four points P_Y(0)", 1 / 2, lambda: float(my(_four, 0)), tol=1e-12)
_two = {(1, 0): F(1, 2), (0, 1): F(1, 2)}
check("c5 uncorr two points Var[X]", 1 / 4, lambda: float(e5(_two, lambda x, y: x * x) - e5(_two, lambda x, y: x) ** 2), tol=1e-12)
check("c5 uncorr two points Y = 1 - X at both points", 1, lambda: float(all(y == 1 - x for x, y in _two)), tol=0)
# the phase: P(cos > 0.9) by quadrature over theta, and both above 0.9 impossible
_pc = lambda: area(lambda t: 1.0 if math.cos(2 * math.pi * t) > 0.9 else 0.0, 0, 1)
check("c5 uncorr phase P(X>0.9)", 0.1436, _pc)
check("c5 uncorr phase P(X>0.9)^2", 0.02061, lambda: _pc() ** 2)
check("c5 uncorr phase P(X>0.9, Y>0.9) = 0", 0,
      lambda: area(lambda t: 1.0 if math.cos(2 * math.pi * t) > 0.9 and math.sin(2 * math.pi * t) > 0.9 else 0.0, 0, 1), tol=0)
check("c5 ex-signal rho^2", 0.36, lambda: (9 / math.sqrt(9 * 25)) ** 2)
check("c5 ex-signal 1 - rho^2", 0.64, lambda: 1 - (9 / math.sqrt(9 * 25)) ** 2)
check("c5 ex-signal wrong sigma_Y = 7 gives rho", 0.4286, lambda: 9 / (3 * 7))

# ---------------------------------------------------------------- 5.9
check("c5 chain unit square r = E[XY]", 1 / 4, lambda: dq(lambda x, y: x * y, 0, 1, 0, 1), tol=D2)


# ================================================================ Chapter 6
# PMF numbers are re-derived by enumerating the cells with fractions; CDF and
# density numbers by quad or dblquad over the event, and a density as a
# central difference of a CDF integrated that way, never from the closed form
# the notes print. The numbers the notes share with the slides are checked in
# scenes_m6_a.py and scenes_m6_b.py.
DH = 1e-4   # half step of a central difference


def pmf_w(table, g):
    """PMF of W = g(X, Y) as {w: P_W(w)}, accumulated cell by cell."""
    out = {}
    for (x, y), p in table.items():
        out[g(x, y)] = out.get(g(x, y), F(0)) + p
    return out


def slope(Fw, w):
    """Central difference of a CDF at w."""
    return (Fw(w + DH) - Fw(w - DH)) / (2 * DH)


# the small table of the rule, x in the rows and y in the columns
_t2 = [["0.10", "0.05", "0.15"], ["0.10", "0.20", "0.10"], ["0.05", "0.15", "0.10"]]
T6 = {(x, y): F(_t2[x][y]) for x in range(3) for y in range(3)}
# the bakery: boxes sold in the rows, price 5 or 10 euros in the columns
_bk = [["0.08", "0.12"], ["0.15", "0.10"], ["0.20", "0.15"], ["0.12", "0.08"]]
BAKE6 = {(x, y): F(_bk[x][j]) for x in range(4) for j, y in enumerate((5, 10))}

# ---------------------------------------------------------------- 6.1
_sum6 = pmf_w(T6, lambda x, y: x + y)
for _w, _p in {0: 0.10, 1: 0.15, 3: 0.25, 4: 0.10}.items():
    check(f"c6 pmf2 P_W({_w}) for X+Y", _p, lambda w=_w: float(_sum6[w]))
check("c6 pmf2 the PMF of X+Y adds to 1", 1, lambda: float(sum(_sum6.values())))
_rev = pmf_w(BAKE6, lambda x, y: x * y)
for _w, _t in {5: 0.75, 10: 3, 15: 1.8, 20: 3, 30: 2.4}.items():
    check(f"c6 ex-merge term w P_W(w) at w={_w}", _t, lambda w=_w: float(w * _rev[w]))
check("c6 ex-merge E[W] over the eight cells", 10.95, lambda: float(e5(BAKE6, lambda x, y: x * y)))
check("c6 ex-picks (E[X+Y])^2", 9.2416, lambda: float(e5(PICK5, lambda x, y: x + y) ** 2))
_D4 = {(x, y): F(1, 16) for x in range(1, 5) for y in range(1, 5)}
for _m in range(1, 5):
    check(f"c6 ex-minmax cells with max = {_m} is 2m-1", 2 * _m - 1,
          lambda m=_m: sum(1 for (x, y) in _D4 if max(x, y) == m))
    check(f"c6 ex-minmax cells with min = {_m} is 9-2m", 9 - 2 * _m,
          lambda m=_m: sum(1 for (x, y) in _D4 if min(x, y) == m))
check("c6 ex-minmax numerator of E[max] over 16", 50, lambda: float(16 * e5(_D4, lambda x, y: max(x, y))))
check("c6 ex-minmax numerator of E[min] over 16", 30, lambda: float(16 * e5(_D4, lambda x, y: min(x, y))))
check("c6 ex-minmax E[X] of one draw", 2.5, lambda: float(e5(_D4, lambda x, y: x)))

# ---------------------------------------------------------------- 6.2
_fu2 = lambda x: 0.5 if 0 <= x <= 2 else 0.0          # X uniform on (0, 2) hours
check("c6 cdf-method F_W(0) = P(X <= 0)", 0, lambda: area(_fu2, -1, 0), tol=0)
check("c6 cdf-method F_W(120) = P(X <= 2)", 1, lambda: area(_fu2, 0, 2), tol=1e-12)
# the Gaussian scaling rule: a slope of P(aX <= w) from ndtr against the stated density
_ga, _gm, _gs = -2.0, 1.0, 3.0
_Fg = lambda w: 1 - ndtr((w / _ga - _gm) / _gs)    # a < 0: P(aX <= w) = P(X >= w/a)
for _w in (-4.0, 0.7, 3.0):
    check(f"c6 scale Gaussian (a mu, |a| sigma) density at w={_w}",
          math.exp(-(_w - _ga * _gm) ** 2 / (2 * _ga ** 2 * _gs ** 2)) / (abs(_ga) * _gs * math.sqrt(2 * math.pi)),
          lambda w=_w: slope(_Fg, w), tol=1e-6)
_fb = lambda x: 3 * x * x if 0 <= x <= 1 else 0.0   # the bead on a one-metre rail
check("c6 ex-scale E[X] of the bead", 3 / 4, lambda: area(lambda x: x * _fb(x), 0, 1), tol=1e-9)
for _a, _pk in {1: 3, 2: 1.5}.items():
    check(f"c6 ex-scale peak of f_W at w=a={_a}", _pk,
          lambda a=_a: slope(lambda w: area(_fb, 0, min(w / a, 1)), a - 2 * DH), tol=1e-3)
check("c6 ex-mirror area of f_W", 1, lambda: area(lambda w: 0.25 * math.exp(-(10 - w) / 4), -INF, 10), tol=1e-9)
_fs = lambda x: 0.2 if -1 <= x <= 4 else 0.0        # X uniform on (-1, 4)
check("c6 ex-square wrong F_X(sqrt(1/4))", 3 / 10, lambda: area(_fs, -1, 0.5), tol=1e-9)
check("c6 ex-square F_W(1/4) = P(-1/2 <= X <= 1/2)", 1 / 5, lambda: area(_fs, -0.5, 0.5), tol=1e-9)
check("c6 ex-square E[X^2]", 13 / 3, lambda: area(lambda x: x * x * _fs(x), -1, 4), tol=1e-9)
_fR = lambda r: 1 / 30 if 20 <= r <= 50 else 0.0    # R uniform on (20, 50) ohm
check("c6 ex-recip wrong P(R <= 24)", 2 / 15, lambda: area(_fR, 20, 24), tol=1e-9)
check("c6 ex-recip E[R]", 35, lambda: area(lambda r: r * _fR(r), 20, 50), tol=1e-9)
check("c6 ex-recip E[12/R]", 0.3665, lambda: area(lambda r: 12 / r * _fR(r), 20, 50))
check("c6 ex-recip 12/E[R]", 0.3429, lambda: 12 / area(lambda r: r * _fR(r), 20, 50))

# ---------------------------------------------------------------- 6.4
check("c6 cdf2 P(X-Y>0.7) = (2-w)^2/4", (2 - 0.7) ** 2 / 4,
      lambda: dq(_slot, 0.7, 2, 0, lambda x: x - 0.7), tol=D2)
check("c6 cdf2 E[X] of the slot model", 4 / 3, lambda: dq(lambda x, y: x * _slot(x, y), 0, 2, 0, lambda x: x), tol=D2)
check("c6 cdf2 E[Y] of the slot model", 2 / 3, lambda: dq(lambda x, y: y * _slot(x, y), 0, 2, 0, lambda x: x), tol=D2)
# split along y = x so each piece is smooth: max = x below the line, y above it
check("c6 ex-max integral of max(x,y) on [0,2]^2", 16 / 3,
      lambda: dq(lambda x, y: x, 0, 2, 0, lambda x: x) + dq(lambda x, y: y, 0, 2, lambda x: x, 2), tol=D2)
check("c6 ex-max integral of x on [2,4]x[0,2]", 12, lambda: dq(lambda x, y: x, 2, 4, 0, 2), tol=D2)
check("c6 ex-max E[max] from the joint density", 13 / 6, lambda: dq(lambda x, y: max(x, y) / 8, 0, 4, 0, 2), tol=1e-7)
_Fmax = lambda w: dq(lambda x, y: 1 / 8, 0, min(w, 4), 0, min(w, 2))
check("c6 ex-max f_W just below 2", 1 / 2, lambda: slope(_Fmax, 2 - 2 * DH), tol=1e-3)
check("c6 ex-max f_W just above 2", 1 / 4, lambda: slope(_Fmax, 2 + 2 * DH), tol=1e-6)
check("c6 ex-max wrong w^2/8 at w=4", 2, lambda: dq(lambda x, y: 1 / 8, 0, 4, 0, 4), tol=D2)
check("c6 ex-ratio inner integral at x=0.3, w=2", 1 - math.exp(-0.9),
      lambda: area(lambda y: 1.5 * math.exp(-1.5 * y), 0, 2 * 0.3), tol=1e-9)
# f_W(w) = int x f_X(x) f_Y(wx) dx, a route that does not use the CDF
# the integrand lives where x is of order 1/(4 + 1.5w), so the range is cut there
_fratio = lambda w: area(lambda x: x * 4 * math.exp(-4 * x) * 1.5 * math.exp(-1.5 * w * x), 0, 60 / (4 + 1.5 * w))
check("c6 ex-ratio w f_W(w) close to 8/(3w) at w=1e4", 1, lambda: 1e4 * _fratio(1e4) / (8 / 3e4), tol=1e-3)
check("c6 ex-prod P(W>6) = (2 - 6 ln(4/3))/8", 0.03424, lambda: dq(lambda x, y: 1 / 8, 3, 4, lambda x: 6 / x, 2))

# ---------------------------------------------------------------- 6.5
_Fsq = lambda w: dq(lambda x, y: 1.0, 0, min(max(w, 0), 1), 0, lambda x: min(1, max(0, w - x)))
check("c6 sum unit square f_W(0.4) = w", 0.4, lambda: slope(_Fsq, 0.4), tol=1e-6)
check("c6 sum unit square f_W(1.3) = 2-w", 0.7, lambda: slope(_Fsq, 1.3), tol=1e-6)
_fd = lambda x, y: 1.2 * (x + y * y) if 0 <= x <= 1 and 0 <= y <= 1 else 0.0
_fd2 = lambda w: (3 * w * w - 2 * w ** 3 + 4) / 5
# G(w) = w^3 - w^4/2 + 4w has G(0) = 0, so G(w) is 5 times the integral of the second piece from 0
check("c6 ex-sum-dep antiderivative w^3 - w^4/2 + 4w at 1.5", 6.84375, lambda: 5 * area(_fd2, 0, 1.5), tol=1e-12)
check("c6 ex-sum-dep antiderivative at 2", 8, lambda: 5 * area(_fd2, 0, 2), tol=1e-12)
check("c6 ex-sum-dep antiderivative at 1", 4.5, lambda: 5 * area(_fd2, 0, 1), tol=1e-12)
check("c6 ex-sum-dep P(1 <= W <= 2)", 7 / 10, lambda: dq(_fd, 0, 1, lambda x: 1 - x, 1), tol=D2)
check("c6 ex-sum-dep f_X(0) f_Y(0)", 0.24, lambda: area(lambda y: _fd(0, y), 0, 1) * area(lambda x: _fd(x, 0), 0, 1))
check("c6 conv dice P_W(4)", 1 / 12, lambda: float(prob(DICE, lambda s: s[0] + s[1] == 4)), tol=1e-12)
check("c6 ex-conv-unif wrong w/2 on [0,3] has area 9/4", 9 / 4, lambda: area(lambda w: w / 2, 0, 3), tol=1e-9)
check("c6 ex-conv-unif tail 0.25/4", 1 / 16,
      lambda: dq(lambda x, y: 0.5, 1.5, 2, lambda x: 2.5 - x, 1), tol=D2)
_PXc = {0: F(1, 2), 1: F(3, 10), 2: F(1, 5)}
_PYc = {0: F(3, 5), 1: F(2, 5)}
check("c6 ex-conv-pmf E[X^2]", 1.1, lambda: float(sum(k * k * p for k, p in _PXc.items())))
check("c6 ex-conv-pmf E[X]^2", 0.49, lambda: float(sum(k * p for k, p in _PXc.items()) ** 2))
check("c6 ex-conv-pmf E[Y]^2", 0.16, lambda: float(sum(k * p for k, p in _PYc.items()) ** 2))
check("c6 ex-exp-sum wrong rate-5 model P(W>2) = e^{-10}", 4.540e-5, lambda: area(EXPD(5), 2, 60), tol=1e-3)

# ---------------------------------------------------------------- appendix A.6
_l6, _m6, _w6 = 0.7, 1.3, 0.9
check("cA min of two exponentials P(min>w) = e^{-(lambda+mu)w}", math.exp(-(_l6 + _m6) * _w6),
      lambda: area(EXPD(_l6), _w6, 60) * area(EXPD(_m6), _w6, 60), tol=1e-9)


# ================================================================ Chapter 7
# PMF numbers are re-derived by enumerating outcomes or joint cells with
# fractions; density numbers by quad or dblquad over the event, never from the
# antiderivative the notes print. Each worked example also has its headline
# result recomputed here, although the scene checks (scenes_m7_a.py and
# scenes_m7_b.py) cover those too.


def binom_pmf(n, p):
    """Binomial PMF as a list, by enumerating the 2^n outcome strings."""
    out = [F(0)] * (n + 1)
    for s in product((0, 1), repeat=n):
        out[sum(s)] += math.prod(p if b else 1 - p for b in s)
    return out


def cond_mean(f, lo, hi, g=lambda x: x):
    """E[g(X) | lo < X < hi] for a density f, as a ratio of two integrals."""
    return area(lambda x: g(x) * f(x), lo, hi) / area(f, lo, hi)


# ---------------------------------------------------------------- 7.1
REC7 = {1: F(30, 100), 2: F(25, 100), 3: F(20, 100), 4: F(12, 100), 5: F(8, 100), 6: F(5, 100)}
_PB7 = sum(p for x, p in REC7.items() if x >= 3)
check("c7 event P(B) record sizes", 0.45, lambda: float(_PB7))
check("c7 event P_X|B(3) = 4/9", 4 / 9, lambda: float(REC7[3] / _PB7), tol=1e-12)
check("c7 event F_X|B(4) = 32/45", 32 / 45, lambda: float((REC7[3] + REC7[4]) / _PB7), tol=1e-12)
check("c7 event F_X|B(5) = 8/9", 8 / 9, lambda: float((REC7[3] + REC7[4] + REC7[5]) / _PB7), tol=1e-12)
_ramp7 = lambda x: (x + 2) / 16 if 0 <= x <= 4 else 0.0     # the packet length density
check("c7 ex-ramp P(B) = 5/8", 5 / 8, lambda: area(_ramp7, 2, 4), tol=1e-12)
for _x in (2.5, 3.0, 3.6):
    check(f"c7 ex-ramp F_X|B({_x}) = ((x+2)^2-16)/20", ((_x + 2) ** 2 - 16) / 20,
          lambda x=_x: area(_ramp7, 2, x) / area(_ramp7, 2, 4), tol=1e-10)
check("c7 ex-ramp F_X|B(3) = 9/20", 9 / 20, lambda: area(_ramp7, 2, 3) / area(_ramp7, 2, 4), tol=1e-10)
check("c7 ex-ramp P(X>3|B) = 11/20", 11 / 20, lambda: area(_ramp7, 3, 4) / area(_ramp7, 2, 4), tol=1e-10)
check("c7 ex-ramp P(X>3) = 11/32", 11 / 32, lambda: area(_ramp7, 3, 4), tol=1e-10)
DAY7, NIGHT7 = binom_pmf(4, F(1, 10)), binom_pmf(4, F(3, 10))
for _k, _v in enumerate((0.6561, 0.2916, 0.0486, 0.0036, 0.0001)):
    check(f"c7 ex-defects P_K|D({_k})", _v, lambda k=_k: float(DAY7[k]))
for _k, _v in enumerate((0.2401, 0.4116, 0.2646, 0.0756, 0.0081)):
    check(f"c7 ex-defects P_K|N({_k})", _v, lambda k=_k: float(NIGHT7[k]))
PK7 = [F(6, 10) * d + F(4, 10) * n for d, n in zip(DAY7, NIGHT7)]
for _k, _v in enumerate((0.4897, 0.3396, 0.1350, 0.0324, 0.0033)):
    check(f"c7 ex-defects P_K({_k})", _v, lambda k=_k: float(PK7[k]))
check("c7 ex-defects P(K>=2)", 0.1707, lambda: float(PK7[2] + PK7[3] + PK7[4]))
check("c7 ex-defects binomial (4,0.18) P(K=0) = 0.82^4", 0.4521, lambda: float(binom_pmf(4, F(18, 100))[0]))
_Q2, _P1 = 0.02275, 0.8413                                   # table values Q(2.00) and Phi(1.00)
check("c7 ex-chip Q(2.00) from ndtr", _Q2, lambda: 1 - ndtr(2.0))
check("c7 ex-chip Phi(1.00) from ndtr", _P1, lambda: ndtr(1.0))
check("c7 ex-chip Q(1.00) the wrong tail", 0.1587, lambda: 1 - ndtr(1.0))
check("c7 ex-chip normal term 0.7 Q(2)", 0.015925, lambda: 0.7 * _Q2, tol=1e-12)
check("c7 ex-chip throttled term 0.3 Phi(1)", 0.25239, lambda: 0.3 * _P1, tol=1e-12)
check("c7 ex-chip P(X>43) by quad of the mixture density", 0.2683,
      lambda: area(lambda x: 0.7 * STD((x - 35) / 4) / 4 + 0.3 * STD((x - 47) / 4) / 4, 43, INF))
check("c7 ex-chip P(throttled | X>43)", 0.9406, lambda: 0.3 * _P1 / (0.7 * _Q2 + 0.3 * _P1))
check("c7 ex-chip P(normal | X>43)", 0.05935, lambda: 0.7 * _Q2 / (0.7 * _Q2 + 0.3 * _P1))
check("c7 ex-chip mixture density 2 sigma^2 = 32", 32, lambda: 2 * 4 ** 2)
_g8 = EXPD(1 / 8)                                             # the packet gap, mean 8 ms
check("c7 ex-memoryless P(B) = e^{-1.25}", 0.2865, lambda: area(_g8, 10, INF))
for _t in (12.0, 16.0, 30.0):
    check(f"c7 ex-memoryless F_T|B({_t}) = 1 - e^{{-(t-10)/8}}", 1 - math.exp(-(_t - 10) / 8),
          lambda t=_t: area(_g8, 10, t) / area(_g8, 10, INF), tol=1e-9)
check("c7 ex-memoryless P(T>16|B)", 0.4724, lambda: area(_g8, 16, INF) / area(_g8, 10, INF))
check("c7 ex-memoryless P(T>6)", 0.4724, lambda: area(_g8, 6, INF))

# ---------------------------------------------------------------- 7.2
_inB = {x: p for x, p in REC7.items() if x >= 3}
check("c7 ev-def sum of x P_X(x) over B", 1.78, lambda: float(sum(x * p for x, p in _inB.items())))
check("c7 ev-def sum of x^2 P_X(x) over B", 7.52, lambda: float(sum(x * x * p for x, p in _inB.items())))
_EB7 = sum(x * p for x, p in _inB.items()) / _PB7
_E2B7 = sum(x * x * p for x, p in _inB.items()) / _PB7
check("c7 ev-def E[X|B] = 178/45", 178 / 45, lambda: float(_EB7), tol=1e-12)
check("c7 ev-def Var[X|B] = 2156/2025", 2156 / 2025, lambda: float(_E2B7 - _EB7 ** 2), tol=1e-12)
check("c7 ev-def E[X^2]", 8.82, lambda: float(sum(x * x * p for x, p in REC7.items())))
check("c7 ev-def Var[X]", 2.164, lambda: float(sum(x * x * p for x, p in REC7.items()) - sum(x * p for x, p in REC7.items()) ** 2))
check("c7 ev-def wrong variance 7.52 - E[X|B]^2", -8.126,
      lambda: float(sum(x * x * p for x, p in _inB.items()) - _EB7 ** 2))
check("c7 ex-ev-pdf bracket at 4: 112/3", 112 / 3, lambda: area(lambda x: x * (x + 2), 0, 4), tol=1e-10)
check("c7 ex-ev-pdf bracket at 2: 20/3", 20 / 3, lambda: area(lambda x: x * (x + 2), 0, 2), tol=1e-10)
check("c7 ex-ev-pdf bracket at 4: 320/3", 320 / 3, lambda: area(lambda x: x * x * (x + 2), 0, 4), tol=1e-10)
check("c7 ex-ev-pdf bracket at 2: 28/3", 28 / 3, lambda: area(lambda x: x * x * (x + 2), 0, 2), tol=1e-10)
check("c7 ex-ev-pdf E[X|B] = 46/15", 46 / 15, lambda: cond_mean(_ramp7, 2, 4), tol=1e-10)
check("c7 ex-ev-pdf E[X^2|B] = 146/15", 146 / 15, lambda: cond_mean(_ramp7, 2, 4, lambda x: x * x), tol=1e-10)
check("c7 ex-ev-pdf Var numerator 2190 - 2116 over 225", 74 / 225,
      lambda: cond_mean(_ramp7, 2, 4, lambda x: x * x) - cond_mean(_ramp7, 2, 4) ** 2, tol=1e-9)
check("c7 ex-ev-pdf E[X^2] = 20/3", 20 / 3, lambda: area(lambda x: x * x * _ramp7(x), 0, 4), tol=1e-10)
check("c7 ex-ev-pdf Var[X] = 11/9 ~ 1.222", 1.222,
      lambda: area(lambda x: x * x * _ramp7(x), 0, 4) - area(lambda x: x * _ramp7(x), 0, 4) ** 2)
check("c7 ex-ev-pdf wrong undivided integral 23/12", 23 / 12, lambda: area(lambda x: x * _ramp7(x), 2, 4), tol=1e-10)
check("c7 ex-ev-pdf wrong undivided integral decimal", 1.917, lambda: area(lambda x: x * _ramp7(x), 2, 4))
check("c7 total-ev E[K] from the conditional means", 0.72,
      lambda: float(F(6, 10) * sum(k * p for k, p in enumerate(DAY7)) + F(4, 10) * sum(k * p for k, p in enumerate(NIGHT7))))
check("c7 total-ev E[K] from the rounded P_K", 0.72, lambda: 0.3396 + 2 * 0.1350 + 3 * 0.0324 + 4 * 0.0033, tol=1e-9)
_U8 = EXPD(1 / 8)
check("c7 ex-residual E[U^2] = 128", 128, lambda: area(lambda u: u * u * _U8(u), 0, INF), tol=1e-9)
check("c7 ex-residual E[T|B] = 18", 18, lambda: area(lambda t: t * _g8(t), 10, INF) / area(_g8, 10, INF), tol=1e-9)
check("c7 ex-residual E[T^2|B] = 388", 388, lambda: area(lambda t: t * t * _g8(t), 10, INF) / area(_g8, 10, INF), tol=1e-9)
_u3 = lambda x: 1 / 6 if -3 <= x <= 3 else 0.0
check("c7 ex-var-up Var[X] = 3", 3, lambda: area(lambda x: x * x * _u3(x), -3, 3), tol=1e-10)
check("c7 ex-var-up P(B) = 1/3", 1 / 3, lambda: area(_u3, -3, -2) + area(_u3, 2, 3), tol=1e-10)
check("c7 ex-var-up E[X^2|B] = 19/3", 19 / 3,
      lambda: (area(lambda x: x * x * _u3(x), -3, -2) + area(lambda x: x * x * _u3(x), 2, 3)) / (1 / 3), tol=1e-10)
check("c7 ex-var-up decimal", 6.333, lambda: 19 / 3)
_EK7 = sum(k * p for k, p in enumerate(PK7))
check("c7 ex-var-mix E[K^2] from P_K", 1.224, lambda: float(sum(k * k * p for k, p in enumerate(PK7))))
check("c7 ex-var-mix (E[K])^2", 0.5184, lambda: float(_EK7 ** 2))
check("c7 ex-var-mix Var[K]", 0.7056, lambda: float(sum(k * k * p for k, p in enumerate(PK7)) - _EK7 ** 2))
check("c7 ex-var-mix weighted conditional variances", 0.552,
      lambda: float(F(6, 10) * 4 * F(1, 10) * F(9, 10) + F(4, 10) * 4 * F(3, 10) * F(7, 10)))
check("c7 ex-var-mix E[K^2|D]", 0.52, lambda: float(sum(k * k * p for k, p in enumerate(DAY7))))
check("c7 ex-var-mix E[K^2|N]", 2.28, lambda: float(sum(k * k * p for k, p in enumerate(NIGHT7))))

# ---------------------------------------------------------------- 7.3
_tab7 = [[10, 4, 1], [3, 12, 5], [1, 4, 10]]
TAB7 = {(x, y): F(_tab7[x - 1][y - 1], 50) for x in (1, 2, 3) for y in (1, 2, 3)}
_PBt = pe(TAB7, lambda x, y: y > x)
_cB = {k: p / _PBt for k, p in TAB7.items() if k[1] > k[0]}
check("c7 ex-table P(B)", 1 / 5, lambda: float(_PBt), tol=1e-12)
check("c7 ex-table E[W|B]", 4.1, lambda: float(e5(_cB, lambda x, y: x * y)))
check("c7 ex-table E[W^2|B]", 20.5, lambda: float(e5(_cB, lambda x, y: (x * y) ** 2)))
check("c7 ex-table 4.1^2", 16.81, lambda: float(e5(_cB, lambda x, y: x * y) ** 2))
check("c7 ex-table Var[W|B]", 3.69, lambda: float(e5(_cB, lambda x, y: (x * y) ** 2) - e5(_cB, lambda x, y: x * y) ** 2))
check("c7 ex-table 50 E[XY] = 222", 222, lambda: float(50 * e5(TAB7, lambda x, y: x * y)))
check("c7 ex-table E[XY]", 4.44, lambda: float(e5(TAB7, lambda x, y: x * y)))
check("c7 ex-table wrong 4/50 / 10 = 4/500", 4 / 500, lambda: float(TAB7[(1, 2)] / 10), tol=1e-12)
_f54 = lambda x, y: x * y / 4                                 # the Chapter 5 model on [0,2]^2
_PBd = dq(_f54, 0, 2, lambda x: 2 - x, 2)
check("c7 ex-xy4 inner integral of y at x=0.7", (4 * 0.7 - 0.49) / 2, lambda: area(lambda y: y, 2 - 0.7, 2), tol=1e-10)
check("c7 ex-xy4 bracket 4x^3/3 - x^4/4 at 2", 20 / 3, lambda: area(lambda x: 4 * x * x - x ** 3, 0, 2), tol=1e-10)
check("c7 ex-xy4 P(B) = 5/6", 5 / 6, lambda: _PBd, tol=D2)
check("c7 ex-xy4 integral of 4x^3 - x^4 on [0,2]", 48 / 5, lambda: area(lambda x: 4 * x ** 3 - x ** 4, 0, 2), tol=1e-10)
check("c7 ex-xy4 E[X|B] = 36/25", 36 / 25, lambda: dq(lambda x, y: x * _f54(x, y), 0, 2, lambda x: 2 - x, 2) / _PBd, tol=D2)
check("c7 ex-xy4 E[Y|B] = 36/25", 36 / 25, lambda: dq(lambda x, y: y * _f54(x, y), 0, 2, lambda x: 2 - x, 2) / _PBd, tol=D2)
check("c7 ex-xy4 inner integral of y^2 at x=0.7", (12 * 0.7 - 6 * 0.49 + 0.343) / 3, lambda: area(lambda y: y * y, 2 - 0.7, 2), tol=1e-10)
check("c7 ex-xy4 48 - 192/5 + 64/6 over 10", 152 / 75, lambda: (48 - 192 / 5 + 64 / 6) / 10, tol=1e-12)
check("c7 ex-xy4 E[XY|B] = 152/75", 152 / 75, lambda: dq(lambda x, y: x * y * _f54(x, y), 0, 2, lambda x: 2 - x, 2) / _PBd, tol=D2)
check("c7 ex-xy4 E[XY|B] decimal", 2.027, lambda: dq(lambda x, y: x * y * _f54(x, y), 0, 2, lambda x: 2 - x, 2) / _PBd)
check("c7 dep E[X|B]E[Y|B] decimal", 2.074,
      lambda: (dq(lambda x, y: x * _f54(x, y), 0, 2, lambda x: 2 - x, 2) / _PBd) ** 2)
check("c7 dep Cov(X,Y|B) = -88/1875", -88 / 1875,
      lambda: dq(lambda x, y: x * y * _f54(x, y), 0, 2, lambda x: 2 - x, 2) / _PBd
      - (dq(lambda x, y: x * _f54(x, y), 0, 2, lambda x: 2 - x, 2) / _PBd) ** 2, tol=1e-7)
check("c7 dep Cov decimal", -0.04693,
      lambda: dq(lambda x, y: x * y * _f54(x, y), 0, 2, lambda x: 2 - x, 2) / _PBd
      - (dq(lambda x, y: x * _f54(x, y), 0, 2, lambda x: 2 - x, 2) / _PBd) ** 2)
_PB1 = dq(_f54, 1, 2, 0, 2)
check("c7 dep P(X>1) = 3/4", 3 / 4, lambda: _PB1, tol=D2)
check("c7 dep E[X|X>1] = 14/9", 14 / 9, lambda: dq(lambda x, y: x * _f54(x, y), 1, 2, 0, 2) / _PB1, tol=D2)
check("c7 dep E[XY|X>1] = 56/27", 56 / 27, lambda: dq(lambda x, y: x * y * _f54(x, y), 1, 2, 0, 2) / _PB1, tol=D2)

# ---------------------------------------------------------------- 7.4
_PY7 = {y: my(TAB7, y) for y in (1, 2, 3)}
for _y, _v in {1: 0.28, 2: 0.4, 3: 0.32}.items():
    check(f"c7 by-rv P_Y({_y})", _v, lambda y=_y: float(_PY7[y]))
for _y, _vals in {1: (5 / 7, 3 / 14, 1 / 14), 2: (1 / 5, 3 / 5, 1 / 5), 3: (1 / 16, 5 / 16, 5 / 8)}.items():
    for _x, _v in zip((1, 2, 3), _vals):
        check(f"c7 by-rv P_X|Y({_x}|{_y})", _v, lambda x=_x, y=_y: float(TAB7[(x, y)] / _PY7[y]), tol=1e-12)
for _x, _v in {1: 0.3, 2: 0.4, 3: 0.3}.items():
    check(f"c7 indep P_X({_x})", _v, lambda x=_x: float(mx(TAB7, x)))
_fsl = lambda x, y: 0.8 * (1 + x * y)                         # the slice model on the unit square
check("c7 ex-slice f_Y(1/4) = 9/10", 0.9, lambda: area(lambda x: _fsl(x, 0.25), 0, 1), tol=1e-12)
check("c7 ex-slice f_Y has area 1", 1, lambda: dq(_fsl, 0, 1, 0, 1), tol=D2)
check("c7 ex-slice (4/5)/(9/10) = 8/9", 8 / 9, lambda: 0.8 / 0.9, tol=1e-12)
check("c7 ex-slice f_X|Y(1/2 | 1/4) = 1", 1, lambda: _fsl(0.5, 0.25) / area(lambda x: _fsl(x, 0.25), 0, 1), tol=1e-12)
_fm = lambda x, y: math.exp(-(x + y) / 6) / 18 if 0 < x < y else 0.0   # first and second failure
check("c7 ex-machines f_X(2) = (1/3) e^{-2/3}", math.exp(-2 / 3) / 3, lambda: area(lambda y: _fm(2, y), 2, INF), tol=1e-9)
check("c7 ex-machines joint has area 1", 1, lambda: dq(_fm, 0, 80, lambda x: x, 120), tol=1e-7)
check("c7 ex-machines f_Y(9) = (1/3) e^{-9/6}(1 - e^{-9/6})", math.exp(-1.5) * (1 - math.exp(-1.5)) / 3,
      lambda: area(lambda x: _fm(x, 9), 0, 9), tol=1e-9)
check("c7 ex-machines P(Y > x+6 | X=x) at x=2", 0.3679,
      lambda: area(lambda y: _fm(2, y), 8, INF) / area(lambda y: _fm(2, y), 2, INF))
check("c7 ex-machines P(X<6 | Y=12)", 0.7311, lambda: area(lambda x: _fm(x, 12), 0, 6) / area(lambda x: _fm(x, 12), 0, 12))
_fxw = lambda x, w: 1 / 8 if 0 < x < 4 and x < w < x + 2 else 0.0   # signal and reading
for _w, _v in {1.0: 1 / 8, 3.0: 1 / 4, 5.0: 1 / 8}.items():
    check(f"c7 ex-noise f_W({_w})", _v, lambda w=_w: area(lambda x: _fxw(x, w), 0, 4), tol=1e-9)
check("c7 ex-noise area of f_W on (0,2)", 1 / 4, lambda: dq(lambda w, x: 1 / 8, 0, 2, lambda w: max(0, w - 2), lambda w: min(4, w)), tol=1e-9)
check("c7 ex-noise area of f_W on (2,4)", 1 / 2, lambda: dq(lambda w, x: 1 / 8, 2, 4, lambda w: max(0, w - 2), lambda w: min(4, w)), tol=1e-9)
for _w, _v in {1.0: 1, 3.0: 0.5, 5.0: 1}.items():
    check(f"c7 ex-noise f_X|W(x|{_w}) height", _v,
          lambda w=_w: _fxw((max(0, w - 2) + min(4, w)) / 2, w) / area(lambda x: _fxw(x, w), 0, 4), tol=1e-9)

# ---------------------------------------------------------------- 7.5
_EXY7 = {y: sum(x * TAB7[(x, y)] for x in (1, 2, 3)) / _PY7[y] for y in (1, 2, 3)}
for _y, _v in {1: 19 / 14, 2: 2, 3: 41 / 16}.items():
    check(f"c7 ev-given-rv E[X|Y={_y}]", _v, lambda y=_y: float(_EXY7[y]), tol=1e-12)
check("c7 iterated weighted mean of the table", 2, lambda: float(sum(_EXY7[y] * _PY7[y] for y in (1, 2, 3))), tol=1e-12)
check("c7 iterated E[X] from the marginal", 2, lambda: float(e5(TAB7, lambda x, y: x)), tol=1e-12)
check("c7 iterated 19/50 is the first term", 19 / 50, lambda: float(_EXY7[1] * _PY7[1]), tol=1e-12)
check("c7 iterated 41/50 is the last term", 41 / 50, lambda: float(_EXY7[3] * _PY7[3]), tol=1e-12)
check("c7 iterated unweighted average", 1.973, lambda: float(sum(_EXY7.values()) / 3))
check("c7 iterated two cases weighted", 2.0, lambda: 0.9 * 1 + 0.1 * 11, tol=1e-12)
check("c7 iterated two cases unweighted", 6, lambda: (1 + 11) / 2, tol=1e-12)
_fy = lambda y: math.exp(-(y - 0) / 6) / 6                     # the extra life, exponential of mean 6
check("c7 ex-curve E[Y|X=x] at x=4", 10, lambda: area(lambda u: (4 + u) * _fy(u), 0, INF), tol=1e-9)
check("c7 ex-curve Var[Y|X=x] = 36", 36, lambda: area(lambda u: u * u * _fy(u), 0, INF) - 36, tol=1e-9)
for _w in (1.0, 2.0, 3.0, 4.0, 5.0):
    _a, _b = max(0, _w - 2), min(4, _w)
    check(f"c7 ex-curve E[X|W={_w}] by quad", (_a + _b) / 2,
          lambda w=_w, a=_a, b=_b: area(lambda x: x * _fxw(x, w), a, b) / area(lambda x: _fxw(x, w), a, b), tol=1e-9)
    check(f"c7 ex-curve Var[X|W={_w}] by quad", (_b - _a) ** 2 / 12,
          lambda w=_w, a=_a, b=_b: area(lambda x: x * x * _fxw(x, w), a, b) / area(lambda x: _fxw(x, w), a, b)
          - ((a + b) / 2) ** 2, tol=1e-8)
_fX3 = lambda x: math.exp(-x / 3) / 3
check("c7 ex-iter-cont E[Y] by weighting x+6", 9, lambda: area(lambda x: (x + 6) * _fX3(x), 0, INF), tol=1e-9)
check("c7 ex-iter-cont E[Y] from f_Y", 9, lambda: area(lambda y: y * area(lambda x: _fm(x, y), 0, y), 0, 200), tol=1e-7)
_EXW = lambda w: (max(0, w - 2) + min(4, w)) / 2
_fW7 = lambda w: area(lambda x: 1 / 8, max(0, w - 2), min(4, w))   # f_W over the band at w
check("c7 ex-iter-cont piece on (0,2) = 1/6", 1 / 6, lambda: area(lambda w: _EXW(w) * _fW7(w), 0, 2), tol=1e-7)
check("c7 ex-iter-cont piece on (2,4) = 1", 1, lambda: area(lambda w: _EXW(w) * _fW7(w), 2, 4), tol=1e-7)
check("c7 ex-iter-cont piece on (4,6) = 5/6", 5 / 6, lambda: area(lambda w: _EXW(w) * _fW7(w), 4, 6), tol=1e-7)
check("c7 ex-iter-cont wrong weighting with f_Y gives 15", 15,
      lambda: area(lambda y: (y + 6) * area(lambda x: _fm(x, y), 0, y), 0, 200), tol=1e-7)
# the random rate: E[X] and E[X^2] as double integrals over the rate y and the time x
_rr = lambda y, x: 0.5 * y * math.exp(-y * x)
check("c7 ex-random-rate E[X]", 0.5493, lambda: dq(lambda y, x: x * _rr(y, x), 1, 3, 0, 60))
check("c7 ex-random-rate E[X^2] = 2/3", 2 / 3, lambda: dq(lambda y, x: x * x * _rr(y, x), 1, 3, 0, 60), tol=1e-8)
check("c7 ex-random-rate Var[X]", 0.3649,
      lambda: dq(lambda y, x: x * x * _rr(y, x), 1, 3, 0, 60) - dq(lambda y, x: x * _rr(y, x), 1, 3, 0, 60) ** 2)

# ---------------------------------------------------------------- 7.6 quick check
check("c7 quick P(X=5 | X>4) for a die", 1 / 2, lambda: float(prob(DIE, lambda s: s == 5) / prob(DIE, lambda s: s > 4)), tol=1e-12)
check("c7 quick f_X|B on (0.8,1)", 5, lambda: 1 / area(lambda x: 1.0, 0.8, 1), tol=1e-9)
check("c7 quick E[X|X>4] for a uniform (0,6)", 5, lambda: cond_mean(lambda x: 1 / 6, 4, 6), tol=1e-9)
check("c7 quick Var[X | |X|>1] for a uniform (-2,2)", 7 / 3,
      lambda: (area(lambda x: x * x / 4, -2, -1) + area(lambda x: x * x / 4, 1, 2)) / 0.5, tol=1e-9)
check("c7 quick E[X] = E[Y] for Y uniform (0,2)", 1, lambda: area(lambda y: y / 2, 0, 2), tol=1e-9)
check("c7 summary f_X|B = 2 for B = {X < 1/2}", 2, lambda: 1 / area(lambda x: 1.0, 0, 0.5), tol=1e-9)


def main() -> int:
    passed = failed = 0
    for c in CHECKS:
        got = float(c["derive"]())
        stated = c["stated"]
        if c["tol"] is None:
            # default: within half a unit of the last digit as typed; an integer must be exact
            txt = repr(stated)
            dec = len(txt.split(".")[1]) if "." in txt and "e" not in txt else 0
            ok = abs(got - stated) <= 0.5 * 10 ** -dec + 1e-12 if dec else abs(got - stated) <= 1e-9
        else:
            rel = abs(got) if stated == 0 else abs(got - stated) / abs(stated)
            ok = rel <= c["tol"]
        print(f"{'PASS' if ok else 'FAIL'}  {c['name']}: states {stated:.6g}, re-derived {got:.6g}")
        passed += ok
        failed += not ok
    print(f"\n{passed} passed, {failed} failed")
    return 1 if failed else 0


if __name__ == "__main__":
    raise SystemExit(main())
