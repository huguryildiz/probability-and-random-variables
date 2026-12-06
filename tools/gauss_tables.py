#!/usr/bin/env python3
"""Print the standard normal tables of Appendix A.4 as JavaScript data.

Phi(z) = P(Z <= z) for z = 0.00 to 2.99 on the 0.01 grid, four decimals below
z = 2 and five decimals from z = 2. Q(z) = P(Z > z) for z = 3.00 to 4.99, to
three significant figures. Both come from math.erfc. The output is pasted
into notes/src/ca.js; verify/verify_notes.py re-derives every entry with
scipy.special.ndtr.

Run: .venv/bin/python tools/gauss_tables.py
"""
import math


def phi(z):
    """Standard normal CDF through the complementary error function."""
    return 0.5 * math.erfc(-z / math.sqrt(2))


def q(z):
    """Standard normal tail P(Z > z), computed directly so no digits cancel."""
    return 0.5 * math.erfc(z / math.sqrt(2))


def sig3(v):
    """Three significant figures in e-notation, such as 1.35e-3."""
    m, e = f"{v:.2e}".split("e")
    return f"{m}e{int(e)}"


def main():
    # Phi rows: row r holds z = r/10 + c/100 for the ten columns c = 0..9
    print("const PHI = [")
    for r in range(30):
        dec = 4 if r < 20 else 5              # five decimals from z = 2
        cells = [f"{phi((10 * r + c) / 100):.{dec}f}" for c in range(10)]
        print(f" '{' '.join(cells)}'" + ("," if r < 29 else ""))
    print("];")
    # Q rows: row r holds z = 3 + r/10 + c/100
    print("const QZ = [")
    for r in range(20):
        cells = [sig3(q((300 + 10 * r + c) / 100)) for c in range(10)]
        print(f" '{' '.join(cells)}'" + ("," if r < 19 else ""))
    print("];")


if __name__ == "__main__":
    main()
