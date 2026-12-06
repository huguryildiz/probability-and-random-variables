"""Fit the coefficients of the erfc approximation used by the Module 4 laboratories.

erfc(x) is written as t * g(t) * exp(-x^2) with t = 1/(1 + p|x|) and g a
polynomial of degree 14, fitted by least squares on Chebyshev nodes in t.
Prints the coefficient list pasted into build/src/75_labs_m4.js and the worst
relative error against mpmath on [-6, 26.5].

Run: .venv/bin/python tools/erfc_fit.py
"""

import math

import mpmath as mp
import numpy as np

mp.mp.dps = 40                      # 40 digits for the reference erfc
p, deg, N = 0.5, 14, 600            # t-map constant, polynomial degree, nodes


def g_of_t(t):
    """The exact g(t) that the polynomial approximates."""
    if t == 0:
        return mp.mpf(p) / mp.sqrt(mp.pi)          # limit as x -> infinity
    x = (1 - mp.mpf(t)) / (p * mp.mpf(t))          # invert t = 1/(1 + p x)
    return (1 + p * x) * mp.exp(x * x) * mp.erfc(x)


# Chebyshev nodes on (0, 1) and the exact g there
ts = [0.5 - 0.5 * math.cos(math.pi * (k + 0.5) / N) for k in range(N)]
ys = np.array([float(g_of_t(t)) for t in ts])
T = np.array(ts)

# least squares in relative error: each row divided by the target value
A = np.vander(T, deg + 1, increasing=True) / ys[:, None]
c, *_ = np.linalg.lstsq(A, np.ones(N), rcond=None)
cs = [float(repr(float(v))) for v in c]            # round-trip to printed floats
print("[" + ", ".join(repr(v) for v in cs) + "]")


def erfc(x):
    """The approximation as the laboratory evaluates it (Horner in t)."""
    z = abs(x)
    t = 1 / (1 + p * z)
    g = 0.0
    for k in range(deg, -1, -1):
        g = g * t + cs[k]
    v = t * g * math.exp(-z * z)
    return v if x >= 0 else 2 - v                  # erfc(-x) = 2 - erfc(x)


# worst relative error over the body and the far right tail
worst = 0
for x in np.concatenate([np.linspace(-6, 6, 6001), np.linspace(6, 26.5, 4001)]):
    ref = float(mp.erfc(x))
    if ref == 0:
        continue
    worst = max(worst, abs(erfc(x) - ref) / ref)
print("worst", worst)
