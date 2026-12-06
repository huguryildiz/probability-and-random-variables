"""Re-derives every number a worked practice-question solution states.

A worked solution ends with a step that checks its own answer. That step is
where a wrong answer is most likely to survive, because a solution that
miscalculates in the middle usually miscalculates in the check as well and
agrees with itself. Each entry reaches the same number by a route the
solution does not take: the sample space listed outcome by outcome and
counted with exact fractions, a joint table rebuilt from the given numbers,
or an integer population that is counted.

The checks live one module to a file, `drills_m1.py`, `drills_m2.py`, ...,
each a `CHECKS` list of dicts {name, raw, text, derive} with its own
`JS_FILE`. Each file also runs on its own through `numeric_checks` here. This
runner collects them, so the gate stays one command.

A stated value is compared at the precision the question prints it with. A
Fraction or an integer must equal the re-derived value exactly. A decimal
passes only if the re-derived value rounds to exactly the printed digits: it
must lie within half a unit of the last printed digit. The printed digits are
the most the question shows for that value, so a typed 0.3 printed as 0.30 is
held to two decimals. A true 0.2668 therefore fails a stated 0.2667. A
decimal printed with fewer than 4 significant figures must be exact.

The runner also ties each stated value to the question as it is shipped. It
loads the module's question file from `build/src/` in node, takes the
statement, parts, solution, common error and figure source of each question,
and reads every number printed there as an exact rational: TeX fractions,
`a/b`, decimals and integers. A check passes this step only if its stated
value is one of those numbers, compared exactly. A decimal is compared at the
digits the question prints, so 0.30 matches 0.3 but 0.3182 never matches 7/22.
A check with `text` False states a value the question never prints and is
counted as exempt.

Adding a check is adding a dict to the module's CHECKS. The runner does not
change.
"""

import importlib
import json
import re
import subprocess
import sys
from decimal import Decimal
from fractions import Fraction
from pathlib import Path

# Module 1 only for now; each later module appends its file here.
MODULES = ["drills_m1", "drills_m2", "drills_m3", "drills_m4", "drills_m5", "drills_m6", "drills_m7"]

# Question files live here, relative to this script.
SRC = Path(__file__).resolve().parent.parent / "build" / "src"

# Loads one question file with the globals it expects stubbed, and prints the
# printed text of each question as JSON {id: text}.
NODE_DUMP = r"""
const fs = require('fs'), vm = require('vm');
const any = new Proxy({}, { get: () => any, apply: () => '' });
const ctx = { CONTENT: { DRILL: [], DRILLTYPES: {} }, PLOT: { COL: any } };
ctx.window = ctx;
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(process.argv[1], 'utf8'), ctx);
const out = {};
for (const q of ctx.CONTENT.DRILL)
  out[q.id] = [q.stem, ...(q.parts || []), q.sol, q.err, String(q.figSol || '')].join('\n');
process.stdout.write(JSON.stringify(out));
"""


def question_texts(js_file):
    """{question id: printed text} for one question file, read through node."""
    res = subprocess.run(["node", "-e", NODE_DUMP, str(SRC / js_file)],
                         capture_output=True, text=True, check=True)
    return json.loads(res.stdout)


def clean(text):
    """A question's text with subscripts, exponents and point weights removed."""
    t = re.sub(r"\\+", "\\\\", text)                          # figure source doubles backslashes
    t = re.sub(r"_\{[^}]*\}|_\w", "", t)                      # drop subscripts: A_2, G_{5}
    t = re.sub(r"\^\{[^}]*\}|\^\w", "", t)                    # drop exponents: A^{c}, 10^3
    return re.sub(r"\[\d+ pts\]", " ", t)                     # drop point weights: [6 pts]


def printed_decimals(text):
    """{value: most decimal places} over every decimal printed in a question."""
    out = {}
    for tok in re.findall(r"(?<![\d.])\d+\.\d+(?![\d.])", clean(text)):
        v = Fraction(Decimal(tok))                            # the printed value, exactly
        out[v] = max(out.get(v, 0), len(tok.split(".")[1]))   # keep the longest printing
    return out


def printed_numbers(text):
    """Every number printed in a question, as an exact Fraction."""
    t = clean(text)
    nums = set()

    def take(m):
        """Records one integer fraction and blanks it, so its digits are not read again."""
        nums.add(Fraction(int(m.group(1)), int(m.group(2))))
        return " "

    # \frac{a}{b}, \tfrac{a}{b}, \dfrac{a}{b}, and the bare-digit form \tfrac35
    t = re.sub(r"\\[td]?frac\{(\d+)\}\{(\d+)\}", take, t)
    t = re.sub(r"\\[td]?frac(\d)(\d)", take, t)
    # inline a/b with integer parts, then with decimal parts (those stay printed values)
    t = re.sub(r"(?<![\d.])(\d+)/([1-9]\d*)(?![\d.])", take, t)
    for a, b in re.findall(r"(?<![\d.])(\d+(?:\.\d+)?)/(\d+(?:\.\d+)?)(?![\d.])", t):
        if Decimal(b) != 0:
            nums.add(Fraction(Decimal(a)) / Fraction(Decimal(b)))
    # decimals and integers as whole tokens, never a piece of a longer number
    for tok in re.findall(r"(?<![\d.])\d+(?:\.\d+)?(?![\d.])", t):
        nums.add(Fraction(Decimal(tok)))
    return nums


def as_exact(raw):
    """A stated value as an exact Fraction; a float at the digits it was typed with."""
    if isinstance(raw, float):
        return Fraction(Decimal(repr(raw)))
    return Fraction(raw)


def places(raw):
    """Decimal places of a float as typed: 0.2306 -> 4, 2.488e-05 -> 8."""
    return max(0, -Decimal(repr(raw)).as_tuple().exponent)


def compare(raw, got, shown=None):
    """(ok, how far off, allowed) for a stated value against its re-derivation.

    A Fraction or int must match exactly. A float must round to its printed
    digits: within half a unit of the last one, `shown` places if the question
    prints it with more digits than typed. A float printed with fewer than 4
    significant figures is taken as exact, since a rounded value is printed
    with 4. A float re-derivation of an exact value is allowed a relative
    1e-12 for its binary rounding.
    """
    if isinstance(raw, float):
        want = Fraction(Decimal(repr(raw)))                   # the decimal as typed, exactly
        d = max(places(raw), shown or 0)                      # digits the question prints
        off = abs(Fraction(got) - want)
        if len(str(int(abs(want) * 10 ** d))) < 4:            # under 4 significant figures: exact only
            return off <= abs(want) * Fraction(1, 10 ** 12), off, Fraction(0)
        half = Fraction(1, 2 * 10 ** d)                       # half a unit of the last digit
        return off <= half * (1 + Fraction(1, 10 ** 9)), off, half   # tiny epsilon for float noise
    want = Fraction(raw)
    if isinstance(got, float):                                # an exact value reached in floats
        off = abs(Fraction(got) - want)
        return off <= abs(want) * Fraction(1, 10 ** 12), off, Fraction(0)
    off = abs(Fraction(got) - want)
    return off == 0, off, Fraction(0)


def numeric_checks(mod, texts=None):
    """Runs the independent re-derivations of one module at printed precision."""
    passed = failed = 0
    texts = texts or {}
    decs = {qid: printed_decimals(t) for qid, t in texts.items()}   # printed digits per question
    for c in mod.CHECKS:
        raw = c["raw"]
        try:
            got = c["derive"]()
            if not isinstance(got, (int, Fraction, float)):   # numpy scalars and the like
                got = float(got)
        except Exception as exc:                          # a check that cannot run has failed
            print(f"FAIL  {c['name']}: re-derivation raised {type(exc).__name__}: {exc}")
            failed += 1
            continue
        qid = c["name"].split()[0]
        shown = None
        if isinstance(raw, float):                        # digits the question prints for it
            shown = decs.get(qid, {}).get(Fraction(Decimal(repr(raw))))
        ok, off, half = compare(raw, got, shown)
        rule = f"within {float(half):.1e}" if half else "exact"
        print(f"{'PASS' if ok else 'FAIL'}  {c['name']}: solution states {raw}, "
              f"re-derived {float(got):.10g}, off by {float(off):.2e} ({rule})")
        passed += ok
        failed += not ok
    return passed, failed


def load_texts(mod):
    """The printed text of a module's questions, or None with the failure printed."""
    js_file = getattr(mod, "JS_FILE", None)
    if js_file is None:                                   # a module with no question file fails
        print(f"FAIL  {mod.__name__}: no JS_FILE names its question data")
        return None
    try:
        return question_texts(js_file)
    except Exception as exc:                              # node missing or the file broken
        print(f"FAIL  {js_file}: could not load the questions: {exc}")
        return None


def text_checks(mod, texts):
    """Ties each stated value to the number printed in the shipped question."""
    passed = failed = exempt = 0
    js_file = getattr(mod, "JS_FILE", None)
    if texts is None:                                     # the questions could not be loaded
        return 0, 1, 0
    nums = {qid: printed_numbers(t) for qid, t in texts.items()}
    for c in mod.CHECKS:
        if not c.get("text", True):                       # a value the question never prints
            exempt += 1
            continue
        qid = c["name"].split()[0]                        # "D1-16 (b) ..." -> "D1-16"
        want = as_exact(c["raw"])
        ok = qid in nums and want in nums[qid]
        shown = c["raw"] if isinstance(c["raw"], float) else want   # a decimal as typed
        print(f"{'PASS' if ok else 'FAIL'}  text {c['name']}: {shown} "
              f"{'is printed in' if ok else 'is NOT printed in'} {qid} of {js_file}")
        passed += ok
        failed += not ok
    return passed, failed, exempt


def main() -> int:
    passed = failed = exempt = 0
    for name in MODULES:
        mod = importlib.import_module(name)              # load one module's checks
        texts = load_texts(mod)                          # printed question text, read once
        p, f = numeric_checks(mod, texts)
        tp, tf, te = text_checks(mod, texts)
        sp, sf = mod.sign_checks(texts) if hasattr(mod, "sign_checks") else (0, 0)   # signed results
        passed += p + tp + sp
        failed += f + tf + sf
        exempt += te
        print(f"{name}: {p} re-derivations passed, {f} failed; "
              f"{tp} stated values found in the question text, {tf} not found, {te} exempt")
    print(f"{passed} passed, {failed} failed")
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
