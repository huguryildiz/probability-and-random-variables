#!/usr/bin/env python3
"""Run every code entry of the code pages (build/src/7?_code_m*.js) in MATLAB and
in Python, and compare what each prints with the entry's `out`.

Python runs in the project venv (../.venv, NumPy and Matplotlib, Agg backend);
if that venv is missing, the interpreter running this script is used. MATLAB is
found through $MATLAB or the usual macOS install path. A language that cannot
run counts as a failure, since both are required. It also checks that every
program a code page (`CODE_BANKS_M*`) lists has an entry."""
import glob, json, os, subprocess, sys, tempfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FILES = sorted(glob.glob(os.path.join(ROOT, 'build', 'src', '7?_code_m*.js')))

# the project venv's Python, else the interpreter running this script
VENV_PY = os.path.join(ROOT, '.venv', 'bin', 'python')
PY = VENV_PY if os.path.exists(VENV_PY) else sys.executable

def load(path):
    """Return (entries, banks) of one code file, read through node."""
    js = ("const fs=require('fs');const src=fs.readFileSync(process.argv[1],'utf8');"
          "const name=src.match(/const (CODE_M\\d+)/)[1];"
          "const bank=(src.match(/const (CODE_BANKS_M\\d+)/)||[])[1];"
          "console.log(JSON.stringify(eval(src+';['+name+','+(bank||'{}')+']')));")
    return json.loads(subprocess.check_output(['node', '-e', js, path]))

def matlab_bin():
    """MATLAB from $MATLAB, else the newest /Applications install."""
    if os.environ.get('MATLAB'): return os.environ['MATLAB']
    hits = sorted(glob.glob('/Applications/MATLAB_R*.app/bin/matlab'))
    return hits[-1] if hits else None

P, F = [], []
def chk(name, got, want):
    """Record and print one comparison of stdout with `out`."""
    ok = got.strip() == want.strip()
    (P if ok else F).append(name)
    print(("PASS  " if ok else "FAIL  ") + name + ("" if ok else f"\n      want: {want!r}\n      got:  {got!r}"))

ML = matlab_bin()
tmp = tempfile.mkdtemp()
for f in FILES:
    lib, banks = load(f)
    # every program a code page lists must exist
    for bank, keys in banks.items():
        for k in keys:
            if k not in lib:
                F.append(f"{bank}/{k}"); print(f"FAIL  {bank} lists {k}, which has no entry")
    for sid, e in lib.items():
        # Python, with the non-interactive backend so plt.show() returns at once
        r = subprocess.run([PY, '-c', e['py']], capture_output=True, text=True,
                           env=dict(os.environ, MPLBACKEND='Agg'))
        chk(f"{sid} · Python", r.stdout if r.returncode == 0 else r.stdout + r.stderr, e['out'])
        if not ML:
            F.append(f"{sid} · MATLAB"); print(f"FAIL  {sid} · MATLAB (MATLAB not found)"); continue
        # MATLAB, with figures kept off screen
        mf = os.path.join(tmp, 'snippet.m')
        with open(mf, 'w') as h: h.write(e['m'])
        r = subprocess.run([ML, '-batch', f"set(0,'DefaultFigureVisible','off'); run('{mf}')"],
                           capture_output=True, text=True)
        chk(f"{sid} · MATLAB", r.stdout if r.returncode == 0 else r.stdout + r.stderr, e['out'])

print(f"\n{len(P)} passed, {len(F)} failed")
sys.exit(1 if F else 0)
