/* ==========================================================================
   Code for Module 3: programs in MATLAB and Python
   One entry a program, keyed by a short name. Each program draws one figure
   and prints the numbers the section computes, with the same wording in both
   languages, so `out` is one text for both. MATLAB uses no toolbox; Python
   uses NumPy and Matplotlib only. A program that simulates prints only exact
   values and a verdict with a wide margin, so both languages print the same.
   `title`, `what` and `try` are student text and go through md(); the code
   is plain text. Each section closes with a code page (`CODE_BANKS_M3`) that
   pages through its programs.
   verify/code_check.py runs every entry in both languages and compares what
   it prints with `out`.
   ========================================================================== */
const CODE_BANKS_M3 = {
  'm3-code-rv':       ['rv-table', 'rv-event', 'rv-functions'],
  'm3-code-pmf':      ['pmf-dice', 'pmf-const', 'pmf-tests'],
  'm3-code-families': ['fam-pmfs', 'fam-poisson', 'fam-limit'],
  'm3-code-cdf':      ['cdf-cumsum', 'cdf-back', 'cdf-geometric'],
  'm3-code-mean':     ['mean-sum', 'mean-running', 'mean-families'],
  'm3-code-derived':  ['der-group', 'der-parking', 'der-unique'],
  'm3-code-eg':       ['eg-two-ways', 'eg-square', 'eg-bakery'],
  'm3-code-var':      ['var-two-ways', 'var-linear', 'var-families']
};

const CODE_M3 = {

/* -------------------------------------------------------------- 3.1 ---- */
'rv-table': {
  title:'A random variable as a table',
  what:'Two fair four-sided dice give 16 outcomes $(d_1,d_2)$. The random variable $X=d_1+d_2$ assigns a number to each outcome, so the program tabulates it: one row for each value of the first die, one column for each value of the second. The distinct entries are the range $S_X$.',
  try:'Use $X=d_1\\cdot d_2$, the product, in place of the sum. Predict how many different values $X$ takes before you run it.',
  out:'X = d1 + d2 (row: first die, column: second die)\n2 3 4 5\n3 4 5 6\n4 5 6 7\n5 6 7 8\nrange S_X = 2 3 4 5 6 7 8\n16 outcomes, 7 values of X',
  m:`% Two four-sided dice: tabulate X = d1 + d2 over the 16 outcomes
d = 1:4;                           % faces of one die
X = d' + d;                        % X(i,j): first die i, second die j
disp('X = d1 + d2 (row: first die, column: second die)')
fprintf('%d %d %d %d\\n', X')       % one row of the table a line
S = unique(X);                     % the range S_X: the distinct values of X
fprintf('range S_X = %s\\n', strtrim(sprintf('%d ', S)))
fprintf('%d outcomes, %d values of X\\n', numel(X), numel(S))

imagesc(d, d, X), colorbar, axis equal tight
xlabel('second die'), ylabel('first die'), title('X = d1 + d2')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# Two four-sided dice: tabulate X = d1 + d2 over the 16 outcomes
d = np.arange(1, 5)                # faces of one die
X = d[:, None] + d                 # X[i,j]: first die i+1, second die j+1
print('X = d1 + d2 (row: first die, column: second die)')
for row in X:
    print(*row)                    # one row of the table a line
S = np.unique(X)                   # the range S_X: the distinct values of X
print('range S_X =', *S)
print(f'{X.size} outcomes, {S.size} values of X')

plt.imshow(X, extent=[0.5, 4.5, 4.5, 0.5]); plt.colorbar()
plt.xticks(d); plt.yticks(d); plt.xlabel('second die'); plt.ylabel('first die')
plt.title('X = d1 + d2')
plt.show()`},

'rv-event': {
  title:'Events of a random variable',
  what:'The event $\\{X=5\\}$ is the set of outcomes $s$ with $X(s)=5$, and $\\{X\\le3\\}$ is the set with $X(s)\\le3$. The program lists the outcomes of each event, counts them, and divides by 16 because the 16 outcomes are equally likely.',
  try:'Ask for the event $\\{X\\ge7\\}$ in place of $\\{X\\le3\\}$. Predict its count before you run it.',
  out:'{X = 5}: (1,4) (2,3) (3,2) (4,1)\ncount 4, P = 4/16 = 0.2500\n{X <= 3}: (1,1) (1,2) (2,1)\ncount 3, P = 3/16 = 0.1875',
  m:`% Events of X = d1 + d2 as sets of outcomes of two four-sided dice
d1 = repelem(1:4, 4);  d2 = repmat(1:4, 1, 4);   % the 16 outcomes (d1, d2), in order
X = d1 + d2;                       % the value of X at each outcome
names = {'{X = 5}', '{X <= 3}'};
ev = {X == 5, X <= 3};             % which outcomes lie in each event
for i = 1:2
    k = find(ev{i});               % the outcomes of the event
    fprintf('%s: %s\\n', names{i}, strtrim(sprintf('(%d,%d) ', [d1(k); d2(k)])))
    fprintf('count %d, P = %d/16 = %.4f\\n', numel(k), numel(k), numel(k)/16)
end

plot(d1, d2, 'o'), hold on
plot(d1(ev{1}), d2(ev{1}), 's', 'MarkerSize', 14), plot(d1(ev{2}), d2(ev{2}), 'x', 'MarkerSize', 14), hold off
grid on, xlabel('first die'), ylabel('second die'), legend('outcome', names{:})`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# Events of X = d1 + d2 as sets of outcomes of two four-sided dice
d1, d2 = np.repeat(range(1, 5), 4), np.tile(range(1, 5), 4)   # the 16 outcomes, in order
X = d1 + d2                        # the value of X at each outcome
names = ['{X = 5}', '{X <= 3}']
ev = [X == 5, X <= 3]              # which outcomes lie in each event
for name, e in zip(names, ev):
    pairs = ' '.join(f'({a},{b})' for a, b in zip(d1[e], d2[e]))   # the outcomes
    print(f'{name}: {pairs}')
    print(f'count {e.sum()}, P = {e.sum()}/16 = {e.sum()/16:.4f}')

plt.plot(d1, d2, 'o', label='outcome')
plt.plot(d1[ev[0]], d2[ev[0]], 's', markersize=14, mfc='none', label=names[0])
plt.plot(d1[ev[1]], d2[ev[1]], 'x', markersize=14, label=names[1])
plt.grid(True); plt.xlabel('first die'); plt.ylabel('second die'); plt.legend()
plt.show()`},

'rv-functions': {
  title:'Three functions of the dice',
  what:'Each function of the two dice is a random variable with its own range. The program lists the range of the larger value, of the smaller value, and of the absolute difference, and plots how many of the 16 outcomes give each value.',
  try:'Use six-sided dice: let each die take the values 1 to 6. Predict the three ranges before you run it.',
  out:'max(d1,d2)  range: 1 2 3 4\nmin(d1,d2)  range: 1 2 3 4\n|d1 - d2|   range: 0 1 2 3',
  m:`% Functions of the two dice: the range of max, min and |difference|
d1 = repelem(1:4, 4);  d2 = repmat(1:4, 1, 4);   % the 16 outcomes
names = {'max(d1,d2)', 'min(d1,d2)', '|d1 - d2|'};
V = [max(d1, d2); min(d1, d2); abs(d1 - d2)];    % one function a row
for i = 1:3
    fprintf('%-10s  range: %s\\n', names{i}, strtrim(sprintf('%d ', unique(V(i, :)))))
end
vals = 0:4;                        % count the outcomes that give each value
cnt = [sum(V(1,:)' == vals); sum(V(2,:)' == vals); sum(V(3,:)' == vals)];

bar(vals, cnt'), grid on, legend(names)
xlabel('value'), ylabel('number of outcomes out of 16')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# Functions of the two dice: the range of max, min and |difference|
d1, d2 = np.repeat(range(1, 5), 4), np.tile(range(1, 5), 4)   # the 16 outcomes
names = ['max(d1,d2)', 'min(d1,d2)', '|d1 - d2|']
V = [np.maximum(d1, d2), np.minimum(d1, d2), abs(d1 - d2)]    # one function each
for name, v in zip(names, V):
    print(f'{name:<10}  range: ' + ' '.join(str(u) for u in np.unique(v)))
vals = np.arange(5)                # count the outcomes that give each value
cnt = [(v[:, None] == vals).sum(axis=0) for v in V]

for i, c in enumerate(cnt):
    plt.bar(vals + 0.27*(i - 1), c, 0.27, label=names[i])
plt.grid(True); plt.legend()
plt.xlabel('value'); plt.ylabel('number of outcomes out of 16')
plt.show()`},

/* -------------------------------------------------------------- 3.2 ---- */
'pmf-dice': {
  title:'The PMF of the dice sum by enumeration',
  what:'Lists the 16 equally likely outcomes of two four-sided dice, counts how many give each sum $x$, and divides by 16. The counts $1,2,3,4,3,2,1$ over 16 are the PMF $P_X(x)$, and they add to 16 over 16.',
  try:'Set $n=6$ for six-sided dice. Predict the most likely sum and its probability before you run it.',
  out:'P_X(2) = 1/16\nP_X(3) = 2/16\nP_X(4) = 3/16\nP_X(5) = 4/16\nP_X(6) = 3/16\nP_X(7) = 2/16\nP_X(8) = 1/16\nsum = 16/16 = 1',
  m:`% PMF of X = d1 + d2 for two n-sided dice, by enumeration
n = 4;                             % faces of each die
d = 1:n;
X = d' + d;                        % the sum at each of the n^2 equally likely outcomes
x = 2:2*n;                         % the range S_X
cnt = sum(X(:) == x);              % number of outcomes with each sum
fprintf('P_X(%d) = %d/%d\\n', [x; cnt; n^2*ones(size(x))])
fprintf('sum = %d/%d = %d\\n', sum(cnt), n^2, sum(cnt)/n^2)

stem(x, cnt/n^2, 'filled', 'LineWidth', 1.3), grid on
xlabel('x'), ylabel('P_X(x)')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# PMF of X = d1 + d2 for two n-sided dice, by enumeration
n = 4                              # faces of each die
d = np.arange(1, n + 1)
X = d[:, None] + d                 # the sum at each of the n^2 equally likely outcomes
x = np.arange(2, 2*n + 1)          # the range S_X
cnt = (X.reshape(-1, 1) == x).sum(axis=0)   # number of outcomes with each sum
for xi, c in zip(x, cnt):
    print(f'P_X({xi}) = {c}/{n**2}')
print(f'sum = {cnt.sum()}/{n**2} = {cnt.sum() // n**2}')

plt.stem(x, cnt/n**2)
plt.grid(True); plt.xlabel('x'); plt.ylabel('P_X(x)')
plt.show()`},

'pmf-const': {
  title:'Finding the constant of a PMF',
  what:'A PMF has the form $P_X(x)=c/x$ on $\\{1,2,3,6\\}$. The probabilities must add to 1, so $c=1/\\sum(1/x)$. With $c$ known, the program adds stems to find $P(X\\le2)$ and $P(X\\text{ is even})$ as exact fractions.',
  try:'Use the values $\\{1,2,4\\}$ and compute $c$ only. Predict $c$ before you run it.',
  out:'c = 1/2 = 0.5000, sum of the PMF = 1.0000\nP(X <= 2) = 3/4 = 0.7500\nP(X even) = 1/3 = 0.3333',
  m:`% Find c so that P_X(x) = c/x on {1,2,3,6} adds to 1, then two events
x = [1 2 3 6];                     % the range S_X
s = sum(1 ./ x);                   % c times s must equal 1
c = 1/s;
p = c ./ x;                        % the PMF
fprintf('c = 1/%g = %.4f, sum of the PMF = %.4f\\n', s, c, sum(p))
q = round(12*p);                   % the PMF in twelfths: 6 3 2 1
ev = {x <= 2, mod(x, 2) == 0};     % the events {X <= 2} and {X even}
names = {'X <= 2', 'X even'};
for i = 1:2
    a = sum(q(ev{i}));  g = gcd(a, 12);     % the probability a/12, reduced
    fprintf('P(%s) = %d/%d = %.4f\\n', names{i}, a/g, 12/g, sum(p(ev{i})))
end

stem(x, p, 'filled', 'LineWidth', 1.3), grid on, xlabel('x'), ylabel('P_X(x)')`,
  py:`import math
import numpy as np
import matplotlib.pyplot as plt

# Find c so that P_X(x) = c/x on {1,2,3,6} adds to 1, then two events
x = np.array([1, 2, 3, 6])         # the range S_X
s = (1 / x).sum()                  # c times s must equal 1
c = 1 / s
p = c / x                          # the PMF
print(f'c = 1/{s:g} = {c:.4f}, sum of the PMF = {p.sum():.4f}')
q = np.round(12*p).astype(int)     # the PMF in twelfths: 6 3 2 1
ev = [x <= 2, x % 2 == 0]          # the events {X <= 2} and {X even}
names = ['X <= 2', 'X even']
for name, e in zip(names, ev):
    a = q[e].sum(); g = math.gcd(a, 12)     # the probability a/12, reduced
    print(f'P({name}) = {a // g}/{12 // g} = {p[e].sum():.4f}')

plt.stem(x, p)
plt.grid(True); plt.xlabel('x'); plt.ylabel('P_X(x)')
plt.show()`},

'pmf-tests': {
  title:'Tests until a failure',
  what:'A part is tested at most 3 times and each test is passed with probability 0.9, independently. $X$ is the number of tests passed, so $P_X(x)=0.9^x(0.1)$ for $x=0,1,2$ and $P_X(3)=0.9^3$. The program prints this PMF, then simulates $N$ parts with a fixed seed and checks that the shares agree with it.',
  try:'Set $p=0.5$. Predict which value of $X$ becomes most likely, then check the printed PMF.',
  out:'P_X(0) = 0.1000\nP_X(1) = 0.0900\nP_X(2) = 0.0810\nP_X(3) = 0.7290\nsum = 1.0000\nN = 20000 runs\nlargest |share - P_X| < 0.02: true',
  m:`% Tests until a failure: the PMF by formula, then a check by simulation
p = 0.9;  n = 3;                   % P(a test is passed), tests at most
x = 0:n;                           % X = number of tests passed
P = [p.^(0:n-1) * (1 - p), p^n];   % P_X(x) = p^x (1-p) for x < n, P_X(n) = p^n
fprintf('P_X(%d) = %.4f\\n', [x; P])
fprintf('sum = %.4f\\n', sum(P))
rng(1);  N = 20000;
U = rand(N, n) < p;                % U(i,k): run i passes test k
X = sum(cumprod(U, 2), 2);         % tests passed before the first failure
share = mean(X == x);              % share of runs with each value of X
fprintf('N = %d runs\\n', N)
ok = max(abs(share - P)) < 0.02;   % every share close to the formula
fprintf('largest |share - P_X| < 0.02: %s\\n', mat2str(ok))

stem(x, P, 'LineWidth', 1.3), hold on
plot(x, share, 'x', 'MarkerSize', 12, 'LineWidth', 1.5), hold off, grid on
xlabel('x'), ylabel('probability'), legend('formula', 'share of runs')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# Tests until a failure: the PMF by formula, then a check by simulation
p, n = 0.9, 3                      # P(a test is passed), tests at most
x = np.arange(n + 1)               # X = number of tests passed
P = np.append(p**x[:-1] * (1 - p), p**n)   # P_X(x) = p^x (1-p) for x < n, P_X(n) = p^n
print(*[f'P_X({xi}) = {q:.4f}' for xi, q in zip(x, P)], sep='\\n')   # one line each
print(f'sum = {P.sum():.4f}')
rng = np.random.default_rng(1); N = 20000
U = rng.random((N, n)) < p         # U[i,k]: run i passes test k+1
X = np.cumprod(U, axis=1).sum(axis=1)   # tests passed before the first failure
share = np.bincount(X, minlength=n + 1) / N   # share of runs with each value of X
print(f'N = {N} runs')
ok = np.abs(share - P).max() < 0.02   # every share close to the formula
print(f'largest |share - P_X| < 0.02: {str(ok).lower()}')

plt.stem(x, P, label='formula')
plt.plot(x, share, 'x', markersize=12, mew=1.5, label='share of runs')
plt.grid(True); plt.xlabel('x'); plt.ylabel('probability'); plt.legend()
plt.show()`},

/* -------------------------------------------------------------- 3.3 ---- */
'fam-pmfs': {
  title:'The six families side by side',
  what:'Each family has a PMF formula and a list of values. A finite family adds to 1. An infinite family is cut off at a chosen value, and the program prints the probability left beyond the cutoff, which is not added back.',
  try:'Change the Poisson parameter to $\\alpha=5$ and keep the cutoff 10. Predict whether the tail beyond 10 grows or shrinks.',
  out:'Bernoulli         sum over 0..1 = 1.0000\ngeometric         sum over 1..20 = 0.999963, tail beyond 20 = 3.656e-05\nbinomial          sum over 0..8 = 1.0000\nPascal            sum over 3..20 = 0.999799, tail beyond 20 = 0.0002012\ndiscrete uniform  sum over 3..8 = 1.0000\nPoisson           sum over 0..10 = 0.999938, tail beyond 10 = 6.163e-05',
  m:`% The six families at chosen parameters; the infinite ones are cut off
pB = 0.3;  pG = 0.4;  n = 8;  pN = 0.25;  r = 3;  pP = 0.5;  k = 3;  l = 8;  alpha = 2.5;
names = {'Bernoulli', 'geometric', 'binomial', 'Pascal', 'discrete uniform', 'Poisson'};
fin = [1 0 1 0 1 0];               % 1 for a finite range
xs = {0:1, 1:20, 0:n, r:20, k:l, 0:10};     % the values of each family
P = {[1-pB, pB], pG*(1-pG).^(xs{2}-1), ...
     arrayfun(@(j) nchoosek(n, j), xs{3}) .* pN.^xs{3} .* (1-pN).^(n-xs{3}), ...
     arrayfun(@(j) nchoosek(j-1, r-1), xs{4}) .* pP.^r .* (1-pP).^(xs{4}-r), ...
     ones(1, l-k+1)/(l-k+1), exp(-alpha)*alpha.^xs{6}./factorial(xs{6})};
for i = 1:6
    t = sum(P{i});  e = xs{i}(end);          % total probability up to the last value
    if fin(i), fprintf('%-17s sum over %d..%d = %.4f\\n', names{i}, xs{i}(1), e, t)
    else, fprintf('%-17s sum over %d..%d = %.6f, tail beyond %d = %.4g\\n', names{i}, xs{i}(1), e, t, e, 1 - t), end
    subplot(2, 3, i), stem(xs{i}, P{i}, 'filled'), title(names{i})
end`,
  py:`import math
import numpy as np
import matplotlib.pyplot as plt

# The six families at chosen parameters; the infinite ones are cut off
pB, pG, n, pN, r, pP, k, l, alpha = 0.3, 0.4, 8, 0.25, 3, 0.5, 3, 8, 2.5
names = ['Bernoulli', 'geometric', 'binomial', 'Pascal', 'discrete uniform', 'Poisson']
fin = [1, 0, 1, 0, 1, 0]           # 1 for a finite range
xs = [np.arange(0, 2), np.arange(1, 21), np.arange(0, n + 1), np.arange(r, 21),
      np.arange(k, l + 1), np.arange(0, 11)]      # the values of each family
P = [np.array([1 - pB, pB]), pG*(1 - pG)**(xs[1] - 1),
     np.array([math.comb(n, j) for j in xs[2]]) * pN**xs[2] * (1 - pN)**(n - xs[2]),
     np.array([math.comb(j - 1, r - 1) for j in xs[3]]) * pP**r * (1 - pP)**(xs[3] - r),
     np.ones(l - k + 1) / (l - k + 1),
     np.exp(-alpha) * alpha**xs[5] / np.array([math.factorial(j) for j in xs[5]], dtype=float)]
for i in range(6):
    t, e = P[i].sum(), xs[i][-1]   # total probability up to the last value
    tail = '' if fin[i] else f', tail beyond {e} = {1 - t:.4g}'
    print(f'{names[i]:<17} sum over {xs[i][0]}..{e} = ' + (f'{t:.4f}' if fin[i] else f'{t:.6f}') + tail)
    plt.subplot(2, 3, i + 1); plt.stem(xs[i], P[i]); plt.title(names[i])
plt.show()`},

'fam-poisson': {
  title:'Requests at a server',
  what:'Requests reach a server at a rate of 3 a second, so the count $X$ in half a second is Poisson with $\\alpha=\\lambda T=3\\times0.5=1.5$. The program finds $P(X=0)$, $P(X\\le2)$ and $P(X\\ge2)$, using the complement for the last one.',
  try:'Use a longer window, $T=1$. Predict $P(X=0)$ before you run it.',
  out:'alpha = lambda T = 3 x 0.5 = 1.5\nP(X = 0)  = 0.2231\nP(X <= 2) = 0.8088\nP(X >= 2) = 0.4422',
  m:`% Poisson requests: rate lam a second over a window of T seconds, alpha = lam*T
lam = 3;  T = 0.5;
alpha = lam*T;
x = 0:30;                          % enough terms: the tail beyond 30 is negligible
P = exp(-alpha) * alpha.^x ./ factorial(x);   % Poisson PMF
fprintf('alpha = lambda T = %g x %g = %g\\n', lam, T, alpha)
fprintf('P(X = 0)  = %.4f\\n', P(1))
fprintf('P(X <= 2) = %.4f\\n', sum(P(x <= 2)))
fprintf('P(X >= 2) = %.4f\\n', 1 - P(1) - P(2))   % the complement of {X <= 1}

stem(x(1:9), P(1:9), 'LineWidth', 1.3), hold on
stem(x(1:3), P(1:3), 'filled', 'LineWidth', 1.5), hold off, grid on
xlabel('x'), ylabel('P_X(x)'), legend('P_X(x)', '\\{X <= 2\\}')`,
  py:`import math
import numpy as np
import matplotlib.pyplot as plt

# Poisson requests: rate lam a second over a window of T seconds, alpha = lam*T
lam, T = 3, 0.5
alpha = lam*T
x = np.arange(31)                  # enough terms: the tail beyond 30 is negligible
P = np.exp(-alpha) * alpha**x / np.array([math.factorial(j) for j in x], dtype=float)
print(f'alpha = lambda T = {lam:g} x {T:g} = {alpha:g}')
print(f'P(X = 0)  = {P[0]:.4f}')
print(f'P(X <= 2) = {P[x <= 2].sum():.4f}')
print(f'P(X >= 2) = {1 - P[0] - P[1]:.4f}')   # the complement of {X <= 1}

plt.stem(x[:9], P[:9], label='P_X(x)')
plt.stem(x[:3], P[:3], linefmt='C1-', markerfmt='C1o', label='{X <= 2}')
plt.grid(True); plt.xlabel('x'); plt.ylabel('P_X(x)'); plt.legend()
plt.show()`},

'fam-limit': {
  title:'Binomial against Poisson',
  what:'A binomial $(n,2/n)$ has mean 2 for every $n$. As $n$ grows its PMF approaches the Poisson $(2)$ PMF. The program prints $P(X=0)$ for $n=10$, $100$ and $1000$ and the largest gap between the two PMFs over $x=0,\\dots,20$.',
  try:'Use the mean $\\alpha=8$ in place of 2. Predict whether the gap at $n=10$ gets larger or smaller.',
  out:'Poisson (2): P(X = 0) = 0.1353\nn =   10: binomial P(X = 0) = 0.1074, largest |difference| = 0.03132\nn =  100: binomial P(X = 0) = 0.1326, largest |difference| = 0.002743\nn = 1000: binomial P(X = 0) = 0.1351, largest |difference| = 0.000271',
  m:`% Binomial (n, alpha/n) against Poisson (alpha) as n grows
alpha = 2;  x = 0:20;              % compare the PMFs on 0..20
Pois = exp(-alpha) * alpha.^x ./ factorial(x);
fprintf('Poisson (%g): P(X = 0) = %.4f\\n', alpha, Pois(1))
stem(x, Pois, 'filled'), hold on
for n = [10 100 1000]
    p = alpha/n;
    ratio = (n - x(1:end-1)) ./ x(2:end) * p/(1 - p);   % P(x+1)/P(x) of the binomial
    B = (1 - p)^n * cumprod([1, ratio]);                % the binomial PMF by recursion
    fprintf('n = %4d: binomial P(X = 0) = %.4f, largest |difference| = %.4g\\n', ...
        n, B(1), max(abs(B - Pois)))
    plot(x, B, 'o')
end
hold off, grid on, xlabel('x'), ylabel('probability')
legend('Poisson (2)', 'n = 10', 'n = 100', 'n = 1000')`,
  py:`import math
import numpy as np
import matplotlib.pyplot as plt

# Binomial (n, alpha/n) against Poisson (alpha) as n grows
alpha = 2; x = np.arange(21)       # compare the PMFs on 0..20
Pois = np.exp(-alpha) * alpha**x / np.array([math.factorial(j) for j in x], dtype=float)
print(f'Poisson ({alpha}): P(X = 0) = {Pois[0]:.4f}')
plt.stem(x, Pois, label='Poisson (2)')
for n in [10, 100, 1000]:
    p = alpha/n
    ratio = (n - x[:-1]) / x[1:] * p/(1 - p)        # P(x+1)/P(x) of the binomial
    B = (1 - p)**n * np.cumprod(np.append(1, ratio))   # the binomial PMF by recursion
    print(f'n = {n:4d}: binomial P(X = 0) = {B[0]:.4f}, '
          f'largest |difference| = {np.abs(B - Pois).max():.4g}')
    plt.plot(x, B, 'o', label=f'n = {n}')
plt.grid(True); plt.xlabel('x'); plt.ylabel('probability'); plt.legend()
plt.show()`},

/* -------------------------------------------------------------- 3.4 ---- */
'cdf-cumsum': {
  title:'The CDF as a running sum',
  what:'The CDF at the values of $X$ is the cumulative sum of the PMF. For any real $t$, $F_X(t)$ adds the stems at or below $t$, so it is flat between values. The program evaluates it at $2.5$ and finds $P(1<X\\le3)=F_X(3)-F_X(1)$.',
  try:'Ask for $P(1\\le X\\le3)$. Predict the value first, then change the code to compute it.',
  out:'x      = 1 2 3 6\nF_X(x) = 0.5000 0.7500 0.9167 1.0000\nF_X(2.5) = 0.7500, the same as F_X(2) = 0.7500\nP(1 < X <= 3) = F_X(3) - F_X(1) = 0.9167 - 0.5000 = 0.4167',
  m:`% The CDF of P_X(x) = c/x on {1,2,3,6} as a running sum
x = [1 2 3 6];
p = 0.5 ./ x;                      % the PMF, with c = 1/2
F = cumsum(p);                     % F_X at the values of X
Fx = @(t) sum(p(x <= t));          % F_X(t) at any real t
fprintf('x      = %s\\n', strtrim(sprintf('%d ', x)))
fprintf('F_X(x) = %s\\n', strtrim(sprintf('%.4f ', F)))
fprintf('F_X(2.5) = %.4f, the same as F_X(2) = %.4f\\n', Fx(2.5), Fx(2))
fprintf('P(1 < X <= 3) = F_X(3) - F_X(1) = %.4f - %.4f = %.4f\\n', ...
    Fx(3), Fx(1), Fx(3) - Fx(1))

stairs([0 x 8], [0 F F(end)], 'LineWidth', 1.5), grid on
xlabel('x'), ylabel('F_X(x)'), ylim([0 1.05])`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# The CDF of P_X(x) = c/x on {1,2,3,6} as a running sum
x = np.array([1, 2, 3, 6])
p = 0.5 / x                        # the PMF, with c = 1/2
F = np.cumsum(p)                   # F_X at the values of X
Fx = lambda t: p[x <= t].sum()     # F_X(t) at any real t
print('x      =', *x)
print('F_X(x) =', *[f'{v:.4f}' for v in F])
print(f'F_X(2.5) = {Fx(2.5):.4f}, the same as F_X(2) = {Fx(2):.4f}')
print(f'P(1 < X <= 3) = F_X(3) - F_X(1) = {Fx(3):.4f} - {Fx(1):.4f} = {Fx(3) - Fx(1):.4f}')

plt.step([0, *x, 8], [0, *F, F[-1]], where='post', linewidth=1.5)
plt.grid(True); plt.xlabel('x'); plt.ylabel('F_X(x)'); plt.ylim(0, 1.05)
plt.show()`},

'cdf-back': {
  title:'From a CDF back to a PMF',
  what:'A CDF jumps to $0.2$, $0.5$, $0.9$ and $1$ at $x=0,1,2,4$. Each jump is a probability, so the PMF is the difference of consecutive CDF values. The program then finds three probabilities from the CDF alone. The left limit $F_X(2^-)$ is the value just below $2$.',
  try:'Move the last jump to $x=5$. Predict which of the printed numbers change.',
  out:'x      = 0 1 2 4\nP_X(x) = 0.2000 0.3000 0.4000 0.1000\nP(1 < X <= 3) = F(3) - F(1) = 0.4000\nP(X >= 2) = 1 - F(1) = 0.5000\nP(X < 2) = F(2-) = 0.5000',
  m:`% From a CDF back to a PMF: the CDF jumps at 0, 1, 2 and 4
x = [0 1 2 4];
F = [0.2 0.5 0.9 1];               % F_X at the jump points
P = diff([0 F]);                   % each jump is a probability
fprintf('x      = %s\\n', strtrim(sprintf('%d ', x)))
fprintf('P_X(x) = %s\\n', strtrim(sprintf('%.4f ', P)))
Fx = @(t) max([0, F(x <= t)]);     % F_X(t) at any real t
fprintf('P(1 < X <= 3) = F(3) - F(1) = %.4f\\n', Fx(3) - Fx(1))
fprintf('P(X >= 2) = 1 - F(1) = %.4f\\n', 1 - Fx(1))
fprintf('P(X < 2) = F(2-) = %.4f\\n', Fx(2 - 1e-9))   % just below 2

stairs([-1 x 6], [0 F 1], 'LineWidth', 1.5), hold on
stem(x, P, 'filled'), hold off, grid on
xlabel('x'), ylabel('F_X(x) and P_X(x)'), legend('F_X', 'P_X')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# From a CDF back to a PMF: the CDF jumps at 0, 1, 2 and 4
x = np.array([0, 1, 2, 4])
F = np.array([0.2, 0.5, 0.9, 1])   # F_X at the jump points
P = np.diff(np.append(0, F))       # each jump is a probability
print('x      =', *x)
print('P_X(x) =', *[f'{v:.4f}' for v in P])
Fx = lambda t: max([0, *F[x <= t]])    # F_X(t) at any real t
print(f'P(1 < X <= 3) = F(3) - F(1) = {Fx(3) - Fx(1):.4f}')
print(f'P(X >= 2) = 1 - F(1) = {1 - Fx(1):.4f}')
print(f'P(X < 2) = F(2-) = {Fx(2 - 1e-9):.4f}')   # just below 2

plt.step([-1, *x, 6], [0, *F, 1], where='post', linewidth=1.5, label='F_X')
plt.stem(x, P, linefmt='C1-', markerfmt='C1o', label='P_X')
plt.grid(True); plt.xlabel('x'); plt.ylabel('F_X(x) and P_X(x)'); plt.legend()
plt.show()`},

'cdf-geometric': {
  title:'The geometric CDF in closed form',
  what:'For a geometric $(p)$ variable, $P(X>k)=(1-p)^k$, so $F_X(x)=1-(1-p)^{\\lfloor x\\rfloor}$ for $x\\ge0$. The program compares this formula with a cumulative sum of the PMF at non-integer values of $x$.',
  try:'Set $p=0.5$. Predict $F_X(2.5)$ before you run it.',
  out:'geometric (p = 0.3): the CDF at non-integer x\n     x   formula   cumulative sum\n   0.5    0.0000    0.0000\n   1.0    0.3000    0.3000\n   2.5    0.5100    0.5100\n   4.7    0.7599    0.7599\n  10.2    0.9718    0.9718\nlargest difference < 1e-12: true',
  m:`% The geometric (p) CDF: formula against a cumulative sum of the PMF
p = 0.3;                           % success probability
x = [0.5 1 2.5 4.7 10.2];          % non-integer values included
F = 1 - (1 - p).^floor(x);         % the formula, 0 for x < 1
pmf = p * (1 - p).^(0:59);         % P_X(1), ..., P_X(60)
Fs = arrayfun(@(t) sum(pmf((1:60) <= t)), x);   % add the stems at or below x
fprintf('geometric (p = %.1f): the CDF at non-integer x\\n', p)
disp('     x   formula   cumulative sum')
fprintf('%6.1f %9.4f %9.4f\\n', [x; F; Fs])
fprintf('largest difference < 1e-12: %s\\n', mat2str(max(abs(F - Fs)) < 1e-12))

t = 0:0.01:12;
stairs(t, 1 - (1 - p).^floor(t)), hold on, plot(x, Fs, 'o'), hold off, grid on
xlabel('x'), ylabel('F_X(x)'), legend('formula', 'cumulative sum')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# The geometric (p) CDF: formula against a cumulative sum of the PMF
p = 0.3                            # success probability
x = np.array([0.5, 1, 2.5, 4.7, 10.2])   # non-integer values included
F = 1 - (1 - p)**np.floor(x)       # the formula, 0 for x < 1
k = np.arange(1, 61)
pmf = p * (1 - p)**(k - 1)         # P_X(1), ..., P_X(60)
Fs = np.array([pmf[k <= t].sum() for t in x])   # add the stems at or below x
print(f'geometric (p = {p:.1f}): the CDF at non-integer x')
print('     x   formula   cumulative sum')
for a, b, c in zip(x, F, Fs):
    print(f'{a:6.1f} {b:9.4f} {c:9.4f}')
print(f'largest difference < 1e-12: {str(np.abs(F - Fs).max() < 1e-12).lower()}')

t = np.arange(0, 12.01, 0.01)
plt.step(t, 1 - (1 - p)**np.floor(t), where='post', label='formula')
plt.plot(x, Fs, 'o', label='cumulative sum')
plt.grid(True); plt.xlabel('x'); plt.ylabel('F_X(x)'); plt.legend()
plt.show()`},

/* -------------------------------------------------------------- 3.5 ---- */
'mean-sum': {
  title:'The expected value as a sum',
  what:'The expected value is $E[X]=\\sum_x xP_X(x)$, each value weighted by its probability. For $P_X(x)=c/x$ every term $xP_X(x)$ equals $c=1/2$, so the sum is $4\\cdot\\tfrac12=2$. The program also sums the PMF of the tests until a failure.',
  try:'Change the values to $\\{1,2,3,4\\}$ and find the new $c$ first. Predict whether the mean goes up or down.',
  out:'c/x on 1, 2, 3, 6: terms x P_X(x) = 0.5 0.5 0.5 0.5\nc/x on 1, 2, 3, 6: E[X] = 2\ntests until a failure: E[X] = 2.439',
  m:`% Expected value E[X] = sum of x P_X(x) for two PMFs
x1 = [1 2 3 6];  P1 = 0.5 ./ x1;   % c/x with c = 1/2
x2 = 0:3;  P2 = [0.1 0.09 0.081 0.729];   % tests until a failure
fprintf('c/x on 1, 2, 3, 6: terms x P_X(x) = %s\\n', strtrim(sprintf('%g ', x1 .* P1)))
fprintf('c/x on 1, 2, 3, 6: E[X] = %g\\n', sum(x1 .* P1))
fprintf('tests until a failure: E[X] = %g\\n', sum(x2 .* P2))

stem(x1, P1, 'filled', 'LineWidth', 1.3), hold on
stem(x2, P2, 'LineWidth', 1.3)
xline(sum(x1 .* P1), '--'), xline(sum(x2 .* P2), ':'), hold off, grid on
xlabel('x'), ylabel('P_X(x)'), legend('c/x', 'tests', 'mean of c/x', 'mean of tests')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# Expected value E[X] = sum of x P_X(x) for two PMFs
x1 = np.array([1, 2, 3, 6]); P1 = 0.5 / x1   # c/x with c = 1/2
x2 = np.arange(4); P2 = np.array([0.1, 0.09, 0.081, 0.729])   # tests until a failure
print('c/x on 1, 2, 3, 6: terms x P_X(x) =', *[f'{v:g}' for v in x1 * P1])
print(f'c/x on 1, 2, 3, 6: E[X] = {(x1 * P1).sum():g}')
print(f'tests until a failure: E[X] = {(x2 * P2).sum():g}')

plt.stem(x1, P1, label='c/x')
plt.stem(x2, P2, linefmt='C1-', markerfmt='C1o', label='tests')
plt.axvline((x1 * P1).sum(), ls='--', color='C0', label='mean of c/x')
plt.axvline((x2 * P2).sum(), ls=':', color='C1', label='mean of tests')
plt.grid(True); plt.xlabel('x'); plt.ylabel('P_X(x)'); plt.legend()
plt.show()`},

'mean-running': {
  title:'The sample mean settles at E[X]',
  what:'Draws a large number of values of $X$ from $P_X(x)=c/x$ with a fixed seed, and plots the average of the first $n$ draws against $n$. The average wanders at first and then settles near $E[X]=2$. Only the exact mean and a verdict with a wide margin are printed.',
  try:'Set $N=200$. Predict whether the final average still lies within 0.1 of 2, then run it.',
  out:'E[X] = 2\nN = 20000 draws\n|running mean - E[X]| < 0.1 at n = N: true',
  m:`% Running sample mean of draws from P_X(x) = c/x, against E[X]
x = [1 2 3 6];  p = 0.5 ./ x;
mu = sum(x .* p);                  % E[X]
rng(1);  N = 20000;
idx = 1 + sum(rand(N, 1) > cumsum(p(1:end-1)), 2);   % inverse CDF: the value of each draw
X = x(idx);                        % N draws of X
avg = cumsum(X(:)) ./ (1:N)';      % sample mean after n draws, N-by-1
fprintf('E[X] = %g\\n', mu)
fprintf('N = %d draws\\n', N)
fprintf('|running mean - E[X]| < 0.1 at n = N: %s\\n', mat2str(abs(avg(end) - mu) < 0.1))

semilogx(1:N, avg, 'LineWidth', 1.2), hold on
semilogx([1 N], [mu mu], '--', 'LineWidth', 1.3), hold off, grid on
xlabel('number of draws n'), ylabel('sample mean'), legend('running mean', 'E[X]')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# Running sample mean of draws from P_X(x) = c/x, against E[X]
x = np.array([1, 2, 3, 6]); p = 0.5 / x
mu = (x * p).sum()                 # E[X]
rng = np.random.default_rng(1); N = 20000
idx = (rng.random((N, 1)) > np.cumsum(p[:-1])).sum(axis=1)   # inverse CDF: the value of each draw
X = x[idx]                         # N draws of X
avg = np.cumsum(X) / np.arange(1, N + 1)   # sample mean after n draws
print(f'E[X] = {mu:g}')
print(f'N = {N} draws')
print(f'|running mean - E[X]| < 0.1 at n = N: {str(abs(avg[-1] - mu) < 0.1).lower()}')

plt.semilogx(np.arange(1, N + 1), avg, linewidth=1.2, label='running mean')
plt.semilogx([1, N], [mu, mu], '--', linewidth=1.3, label='E[X]')
plt.grid(True); plt.xlabel('number of draws n'); plt.ylabel('sample mean'); plt.legend()
plt.show()`},

'mean-families': {
  title:'Family means by a truncated sum',
  what:'Each family has a mean formula: $p$, $1/p$, $np$, $k/p$, $(k+l)/2$ and $\\alpha$. The program sums $xP_X(x)$ numerically over the values, cutting the infinite families far out, and prints it beside the formula.',
  try:'Set the geometric parameter to $0.1$. Predict the mean, then check that the cutoff 300 is still far enough out.',
  out:'Bernoulli: p               sum x P_X(x) = 0.3000   formula 0.3000\ngeometric: 1/p             sum x P_X(x) = 2.5000   formula 2.5000\nbinomial: np               sum x P_X(x) = 2.0000   formula 2.0000\nPascal: k/p                sum x P_X(x) = 6.0000   formula 6.0000\ndiscrete uniform: (k+l)/2  sum x P_X(x) = 5.5000   formula 5.5000\nPoisson: alpha             sum x P_X(x) = 2.5000   formula 2.5000\nlargest |sum - formula| < 1e-9: true',
  m:`% Family means: the sum of x P_X(x) against the formulas
pB = 0.3;  pG = 0.4;  n = 8;  pN = 0.25;  r = 3;  pP = 0.5;  k = 3;  l = 8;  alpha = 2.5;
comb = @(a, b) arrayfun(@nchoosek, a, b);    % C(a,b), elementwise
fam = {'Bernoulli: p',  0:1,    @(x) pB.^x .* (1-pB).^(1-x),  pB;      % name, values, PMF, mean formula
       'geometric: 1/p',  1:300,  @(x) pG*(1-pG).^(x-1),  1/pG;
       'binomial: np',  0:n,    @(x) comb(n+0*x, x) .* pN.^x .* (1-pN).^(n-x),  n*pN;
       'Pascal: k/p',  r:300,  @(x) comb(x-1, r-1+0*x) .* pP.^r .* (1-pP).^(x-r),  r/pP;
       'discrete uniform: (k+l)/2',  k:l,  @(x) ones(size(x))/(l-k+1),  (k+l)/2;
       'Poisson: alpha',  0:60,  @(x) exp(-alpha + x*log(alpha) - gammaln(x+1)),  alpha};
E = zeros(1, 6);
for i = 1:6
    x = fam{i,2};  E(i) = sum(x .* fam{i,3}(x));        % the truncated sum
    fprintf('%-26s sum x P_X(x) = %.4f   formula %.4f\\n', fam{i,1}, E(i), fam{i,4})
end
fprintf('largest |sum - formula| < 1e-9: %s\\n', mat2str(max(abs(E - [fam{:,4}])) < 1e-9))
bar(E), hold on, plot(1:6, [fam{:,4}], 'ro'), hold off, grid on
xlabel('family, in the order printed'), ylabel('mean')`,
  py:`import math
import numpy as np
import matplotlib.pyplot as plt

# Family means: the sum of x P_X(x) against the formulas
pB, pG, n, pN, r, pP, k, l, alpha = 0.3, 0.4, 8, 0.25, 3, 0.5, 3, 8, 2.5
comb, lg, A = np.vectorize(math.comb), np.vectorize(math.lgamma), np.arange   # C(a,b), ln(a!)
fam = [('Bernoulli: p', A(2), lambda x: np.where(x == 1, pB, 1 - pB), pB),     # name, values, PMF, mean formula
       ('geometric: 1/p', A(1, 301), lambda x: pG*(1 - pG)**(x - 1), 1/pG),
       ('binomial: np', A(n + 1), lambda x: comb(n, x) * pN**x * (1 - pN)**(n - x), n*pN),
       ('Pascal: k/p', A(r, 301), lambda x: comb(x - 1, r - 1) * pP**r * (1 - pP)**(x - r), r/pP),
       ('discrete uniform: (k+l)/2', A(k, l + 1), lambda x: np.ones(x.size)/(l - k + 1), (k + l)/2),
       ('Poisson: alpha', A(61), lambda x: np.exp(-alpha + x*np.log(alpha) - lg(x + 1)), alpha)]
E = []
for name, x, f, v in fam:
    E.append((x * f(x)).sum())     # the truncated sum
    print(f'{name:<26} sum x P_X(x) = {E[-1]:.4f}   formula {v:.4f}')
print(f'largest |sum - formula| < 1e-9: {str(np.abs(np.array(E) - [row[3] for row in fam]).max() < 1e-9).lower()}')
plt.bar(range(6), E); plt.plot(range(6), [row[3] for row in fam], 'ro')
plt.grid(True); plt.xlabel('family, in the order printed'); plt.ylabel('mean')
plt.show()`},

/* -------------------------------------------------------------- 3.6 ---- */
'der-group': {
  title:'Grouping values to get the PMF of Y',
  what:'$X$ takes the values $-2,\\dots,2$ with probabilities $0.1,0.2,0.4,0.2,0.1$, and $Y=X^2$. Several values of $x$ can give the same $y$. The program adds the probabilities of the $x$ that give each $y$, which is the PMF of $Y$.',
  try:'Use $Y=X^3$ in place of $X^2$. Predict how many values $Y$ takes, and whether any probabilities are added.',
  out:'P_Y(0) = 0.4000   from x = 0\nP_Y(1) = 0.4000   from x = -1 1\nP_Y(4) = 0.2000   from x = -2 2\nsum = 1.0000',
  m:`% Y = X^2: the PMF of Y by grouping the values of X that give each y
x = -2:2;  P = [0.1 0.2 0.4 0.2 0.1];     % the PMF of X
y = x.^2;                          % the value of Y at each x
Sy = unique(y);                    % the range S_Y
PY = arrayfun(@(v) sum(P(y == v)), Sy);   % add P_X(x) over the x with Y = v
for i = 1:numel(Sy)
    fprintf('P_Y(%d) = %.4f   from x = %s\\n', Sy(i), PY(i), strtrim(sprintf('%d ', x(y == Sy(i)))))
end
fprintf('sum = %.4f\\n', sum(PY))

stem(x, P, 'LineWidth', 1.3), hold on
stem(Sy, PY, 'filled', 'LineWidth', 1.3), hold off, grid on
xlabel('value'), ylabel('probability'), legend('P_X', 'P_Y')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# Y = X^2: the PMF of Y by grouping the values of X that give each y
x = np.arange(-2, 3); P = np.array([0.1, 0.2, 0.4, 0.2, 0.1])   # the PMF of X
y = x**2                           # the value of Y at each x
Sy = np.unique(y)                  # the range S_Y
PY = np.array([P[y == v].sum() for v in Sy])   # add P_X(x) over the x with Y = v
for v, q in zip(Sy, PY):
    print(f'P_Y({v}) = {q:.4f}   from x = ' + ' '.join(str(u) for u in x[y == v]))
print(f'sum = {PY.sum():.4f}')

plt.stem(x, P, label='P_X')
plt.stem(Sy, PY, linefmt='C1-', markerfmt='C1o', label='P_Y')
plt.grid(True); plt.xlabel('value'); plt.ylabel('probability'); plt.legend()
plt.show()`},

'der-parking': {
  title:'The parking fee',
  what:'A garage charges 3 for the first hour and 2 for each further hour, at most 9. The hours parked $X=1,\\dots,5$ have PMF $0.3,0.25,0.2,0.15,0.1$. The fee $Y=g(X)$ is the same for 4 and 5 hours, so the program adds those two probabilities.',
  try:'Raise the cap to 11. Predict the new range $S_Y$ and $P_Y(9)$ before you run it.',
  out:'hours x:  1 2 3 4 5\nfee g(x): 3 5 7 9 9\nP_Y(3) = 0.3000\nP_Y(5) = 0.2500\nP_Y(7) = 0.2000\nP_Y(9) = 0.2500\nsum = 1.0000',
  m:`% Parking fee Y = g(X): 3 for the first hour, 2 for each further hour, at most 9
h = 1:5;  P = [0.3 0.25 0.2 0.15 0.1];    % hours parked and their PMF
fee = min(3 + 2*(h - 1), 9);       % the fee g(x) at each number of hours
fprintf('hours x:  %s\\n', strtrim(sprintf('%d ', h)))
fprintf('fee g(x): %s\\n', strtrim(sprintf('%d ', fee)))
Sy = unique(fee);                  % the range S_Y
PY = arrayfun(@(v) sum(P(fee == v)), Sy);   % add the PMF over the hours with the same fee
fprintf('P_Y(%d) = %.4f\\n', [Sy; PY])
fprintf('sum = %.4f\\n', sum(PY))

stem(Sy, PY, 'filled', 'LineWidth', 1.5), grid on
xlabel('fee y'), ylabel('P_Y(y)')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# Parking fee Y = g(X): 3 for the first hour, 2 for each further hour, at most 9
h = np.arange(1, 6); P = np.array([0.3, 0.25, 0.2, 0.15, 0.1])   # hours parked, their PMF
fee = np.minimum(3 + 2*(h - 1), 9)   # the fee g(x) at each number of hours
print('hours x: ', *h)
print('fee g(x):', *fee)
Sy = np.unique(fee)                # the range S_Y
PY = np.array([P[fee == v].sum() for v in Sy])   # add the PMF over the hours with the same fee
for v, q in zip(Sy, PY):
    print(f'P_Y({v}) = {q:.4f}')
print(f'sum = {PY.sum():.4f}')

plt.stem(Sy, PY)
plt.grid(True); plt.xlabel('fee y'); plt.ylabel('P_Y(y)')
plt.show()`},

'der-unique': {
  title:'A grouping routine for any function',
  what:'This routine finds the PMF of $Y=g(X)$ for any function $g$ and any PMF of $X$. It labels each value of $Y$ with a group number, then adds the probabilities in each group. Here $g(x)=|x-1|$ and $X$ takes the values $-1,\\dots,3$.',
  try:'Change $g$ to $g(x)=\\min(x,1)$. Predict $S_Y$ and $P_Y(1)$ before you run it.',
  out:'y   P_Y(y)   x that give y\n0   0.2000   1\n1   0.5500   0 2\n2   0.2500   -1 3\nsum = 1.0000',
  m:`% General grouping: the PMF of Y = g(X) for any g and any PMF of X
x = -1:3;  P = [0.1 0.3 0.2 0.25 0.15];   % the PMF of X
g = @(t) abs(t - 1);               % the function Y = g(X)
y = g(x);                          % the value of Y at each x
[Sy, ~, j] = unique(y);            % Sy: the range; j: the group of each x
PY = accumarray(j(:), P(:))';      % add the probabilities that share a group
disp('y   P_Y(y)   x that give y')
for i = 1:numel(Sy)
    fprintf('%d   %.4f   %s\\n', Sy(i), PY(i), strtrim(sprintf('%d ', x(j == i))))
end
fprintf('sum = %.4f\\n', sum(PY))

stem(x, P, 'LineWidth', 1.3), hold on
stem(Sy, PY, 'filled', 'LineWidth', 1.3), hold off, grid on
xlabel('value'), ylabel('probability'), legend('P_X', 'P_Y')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# General grouping: the PMF of Y = g(X) for any g and any PMF of X
x = np.arange(-1, 4); P = np.array([0.1, 0.3, 0.2, 0.25, 0.15])   # the PMF of X
g = lambda t: abs(t - 1)           # the function Y = g(X)
y = g(x)                           # the value of Y at each x
Sy, j = np.unique(y, return_inverse=True)   # Sy: the range; j: the group of each x
PY = np.bincount(j, weights=P)     # add the probabilities that share a group
print('y   P_Y(y)   x that give y')
for i, v in enumerate(Sy):
    print(f'{v}   {PY[i]:.4f}   ' + ' '.join(str(u) for u in x[j == i]))
print(f'sum = {PY.sum():.4f}')

plt.stem(x, P, label='P_X')
plt.stem(Sy, PY, linefmt='C1-', markerfmt='C1o', label='P_Y')
plt.grid(True); plt.xlabel('value'); plt.ylabel('probability'); plt.legend()
plt.show()`},

/* -------------------------------------------------------------- 3.7 ---- */
'eg-two-ways': {
  title:'E[g(X)] with and without the PMF of Y',
  what:'For the parking fee $Y=g(X)$, the expected fee is $\\sum_x g(x)P_X(x)$ directly, or $\\sum_y yP_Y(y)$ after grouping. Both give 5.8. The first way needs no PMF of $Y$. The bars show the terms $g(x)P_X(x)$.',
  try:'Raise the cap from 9 to 11. Predict the new $E[Y]$ before you run it, then check that both ways still agree.',
  out:'E[Y] = sum g(x) P_X(x) = 5.8000\nE[Y] = sum y P_Y(y)    = 5.8000',
  m:`% E[Y] for the parking fee Y = g(X), without and with the PMF of Y
h = 1:5;  P = [0.3 0.25 0.2 0.15 0.1];    % hours parked and their PMF
fee = min(3 + 2*(h - 1), 9);       % Y = g(X)
Sy = unique(fee);                  % the range S_Y
PY = arrayfun(@(v) sum(P(fee == v)), Sy);   % the PMF of Y, by grouping
fprintf('E[Y] = sum g(x) P_X(x) = %.4f\\n', sum(fee .* P))   % no PMF of Y needed
fprintf('E[Y] = sum y P_Y(y)    = %.4f\\n', sum(Sy .* PY))

bar(h, fee .* P), hold on
yline(sum(fee .* P), '--'), hold off, grid on
xlabel('hours x'), ylabel('g(x) P_X(x)')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# E[Y] for the parking fee Y = g(X), without and with the PMF of Y
h = np.arange(1, 6); P = np.array([0.3, 0.25, 0.2, 0.15, 0.1])   # hours parked, their PMF
fee = np.minimum(3 + 2*(h - 1), 9)   # Y = g(X)
Sy = np.unique(fee)                # the range S_Y
PY = np.array([P[fee == v].sum() for v in Sy])   # the PMF of Y, by grouping
print(f'E[Y] = sum g(x) P_X(x) = {(fee * P).sum():.4f}')   # no PMF of Y needed
print(f'E[Y] = sum y P_Y(y)    = {(Sy * PY).sum():.4f}')

plt.bar(h, fee * P)
plt.axhline((fee * P).sum(), ls='--', color='0.5')
plt.grid(True); plt.xlabel('hours x'); plt.ylabel('g(x) P_X(x)')
plt.show()`},

'eg-square': {
  title:'E[X^2] is not the square of E[X]',
  what:'With $g(x)=x^2$, $E[X^2]$ and $(E[X])^2$ are different numbers. For $P_X(x)=c/x$ they are 6 and 4. For a fair six-sided die they are $91/6$ and $12.25$. The gap between them is the variance.',
  try:'Use a die with faces $1,\\dots,4$. Predict $E[X^2]$ and $(E[X])^2$ before you run it. Which one is larger?',
  out:'c/x: E[X^2] = 6.0000, (E[X])^2 = 4.0000\ndie: E[X^2] = 91/6 = 15.1667, (E[X])^2 = 12.2500',
  m:`% E[X^2] against (E[X])^2
x = [1 2 3 6];  p = 0.5 ./ x;      % c/x on {1,2,3,6}
a = [sum(x.^2 .* p), sum(x .* p)^2];   % E[X^2] and (E[X])^2
fprintf('c/x: E[X^2] = %.4f, (E[X])^2 = %.4f\\n', a)
d = 1:6;                           % a fair die: each face has probability 1/6
b = [sum(d.^2)/6, (sum(d)/6)^2];
fprintf('die: E[X^2] = %d/6 = %.4f, (E[X])^2 = %.4f\\n', sum(d.^2), b)

bar([a; b]), grid on, xticklabels({'c/x', 'die'})
ylabel('value'), legend('E[X^2]', '(E[X])^2', 'Location', 'northwest')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# E[X^2] against (E[X])^2
x = np.array([1, 2, 3, 6]); p = 0.5 / x   # c/x on {1,2,3,6}
a = [(x**2 * p).sum(), (x * p).sum()**2]  # E[X^2] and (E[X])^2
print(f'c/x: E[X^2] = {a[0]:.4f}, (E[X])^2 = {a[1]:.4f}')
d = np.arange(1, 7)                # a fair die: each face has probability 1/6
b = [(d**2).sum()/6, (d.sum()/6)**2]
print(f'die: E[X^2] = {(d**2).sum()}/6 = {b[0]:.4f}, (E[X])^2 = {b[1]:.4f}')

plt.bar([0 - 0.2, 1 - 0.2], [a[0], b[0]], 0.4, label='E[X^2]')
plt.bar([0 + 0.2, 1 + 0.2], [a[1], b[1]], 0.4, label='(E[X])^2')
plt.xticks([0, 1], ['c/x', 'die']); plt.grid(True); plt.ylabel('value'); plt.legend(loc='upper left')
plt.show()`},

'eg-bakery': {
  title:'How many loaves to bake?',
  what:'A bakery sells a loaf for 10 and pays 3 to make it. It bakes $s$ loaves before it knows the demand $X$, which has PMF $0.1,0.2,0.3,0.25,0.15$ on $0,\\dots,4$. The profit is $g_s(X)=10\\min(X,s)-3s$. The program finds the expected profit for each $s$ and compares $E[g_3(X)]$ with $g_3(E[X])$.',
  try:'Raise the cost of a loaf to 5. Predict whether the best $s$ moves up or down.',
  out:'s = 0: E[profit] = 0\ns = 1: E[profit] = 6\ns = 2: E[profit] = 10\ns = 3: E[profit] = 11\ns = 4: E[profit] = 9.5\nbest s = 3 with E[profit] = 11\nE[X] = 2.15, g_3(E[X]) = 12.5, but E[g_3(X)] = 11',
  m:`% Bakery: expected profit for each number s of loaves baked
price = 10;  cost = 3;             % selling price and cost of a loaf
d = 0:4;  P = [0.1 0.2 0.3 0.25 0.15];    % demand X and its PMF
s = 0:4;                           % loaves baked
G = price*min(d', s) - cost*s;     % G(i,j): profit when the demand is d(i) and s(j) are baked
E = P * G;                         % expected profit for each s, sum of g_s(x) P_X(x)
fprintf('s = %d: E[profit] = %g\\n', [s; E])
[best, i] = max(E);
fprintf('best s = %d with E[profit] = %g\\n', s(i), best)
mu = sum(d .* P);                  % E[X]
fprintf('E[X] = %g, g_3(E[X]) = %g, but E[g_3(X)] = %g\\n', mu, price*min(mu, 3) - cost*3, E(4))

bar(s, E), grid on
xlabel('loaves baked s'), ylabel('expected profit')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# Bakery: expected profit for each number s of loaves baked
price, cost = 10, 3                # selling price and cost of a loaf
d = np.arange(5); P = np.array([0.1, 0.2, 0.3, 0.25, 0.15])   # demand X and its PMF
s = np.arange(5)                   # loaves baked
G = price*np.minimum(d[:, None], s) - cost*s   # G[i,j]: profit when the demand is d[i], s[j] baked
E = P @ G                          # expected profit for each s, sum of g_s(x) P_X(x)
for si, e in zip(s, E):
    print(f's = {si}: E[profit] = {e:g}')
i = E.argmax()
print(f'best s = {s[i]} with E[profit] = {E[i]:g}')
mu = (d * P).sum()                 # E[X]
print(f'E[X] = {mu:g}, g_3(E[X]) = {price*min(mu, 3) - cost*3:g}, but E[g_3(X)] = {E[3]:g}')

plt.bar(s, E)
plt.grid(True); plt.xlabel('loaves baked s'); plt.ylabel('expected profit')
plt.show()`},

/* -------------------------------------------------------------- 3.8 ---- */
'var-two-ways': {
  title:'The variance in two ways',
  what:'For $P_X(x)=c/x$ on $\\{1,2,3,6\\}$ the mean is 2. The variance is the expected squared distance from the mean, $E[(X-\\mu_X)^2]$. The shortcut $E[X^2]-\\mu_X^2$ gives the same number with fewer subtractions. The standard deviation is the square root.',
  try:'Use the values $\\{2,4,6,12\\}$, which are twice as large. Predict $\\operatorname{Var}[X]$ before you run it. Keep $P_X$ as it is.',
  out:'E[X] = 2\nVar[X] = E[(X - mu)^2] = 2\nVar[X] = E[X^2] - mu^2 = 6 - 4 = 2\nsigma = 1.4142',
  m:`% Variance of P_X(x) = c/x on {1,2,3,6}: by the definition and by the shortcut
x = [1 2 3 6];  p = 0.5 ./ x;
mu = sum(x .* p);                  % E[X]
v1 = sum((x - mu).^2 .* p);        % Var[X] = E[(X - mu)^2]
m2 = sum(x.^2 .* p);               % E[X^2]
fprintf('E[X] = %g\\n', mu)
fprintf('Var[X] = E[(X - mu)^2] = %g\\n', v1)
fprintf('Var[X] = E[X^2] - mu^2 = %g - %g = %g\\n', m2, mu^2, m2 - mu^2)
fprintf('sigma = %.4f\\n', sqrt(v1))

stem(x, p, 'filled', 'LineWidth', 1.3), hold on
plot([mu - sqrt(v1), mu + sqrt(v1)], [0.3 0.3], 'LineWidth', 3), hold off, grid on
xlabel('x'), ylabel('P_X(x)'), legend('P_X', 'mu ± sigma')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# Variance of P_X(x) = c/x on {1,2,3,6}: by the definition and by the shortcut
x = np.array([1, 2, 3, 6]); p = 0.5 / x
mu = (x * p).sum()                 # E[X]
v1 = ((x - mu)**2 * p).sum()       # Var[X] = E[(X - mu)^2]
m2 = (x**2 * p).sum()              # E[X^2]
print(f'E[X] = {mu:g}')
print(f'Var[X] = E[(X - mu)^2] = {v1:g}')
print(f'Var[X] = E[X^2] - mu^2 = {m2:g} - {mu**2:g} = {m2 - mu**2:g}')
print(f'sigma = {np.sqrt(v1):.4f}')

plt.stem(x, p, label='P_X')
plt.plot([mu - np.sqrt(v1), mu + np.sqrt(v1)], [0.3, 0.3], linewidth=3, label='mu ± sigma')
plt.grid(True); plt.xlabel('x'); plt.ylabel('P_X(x)'); plt.legend()
plt.show()`},

'var-linear': {
  title:'The variance of aX + b',
  what:'Shifting a random variable by $b$ does not change its spread, and scaling it by $a$ multiplies the variance by $a^2$. The program takes $Y=3X-1$, finds $\\operatorname{Var}[Y]$ from the PMF of $Y$ directly, and finds it again as $9\\operatorname{Var}[X]$.',
  try:'Use $a=-3$. Predict $\\operatorname{Var}[Y]$ and whether the sign of $a$ matters.',
  out:'Y = aX + b takes the values 2 5 8 17\nE[Y] = 5\nVar[X] = 2\nVar[Y] from the PMF of Y = 18\na^2 Var[X] = 18',
  m:`% Var[aX + b] from the PMF of Y and as a^2 Var[X]
x = [1 2 3 6];  p = 0.5 ./ x;      % the PMF of X
a = 3;  b = -1;                    % Y = aX + b
y = a*x + b;                       % Y takes these values, with the same probabilities
muY = sum(y .* p);                 % E[Y]
vX = sum((x - sum(x .* p)).^2 .* p);   % Var[X]
fprintf('Y = aX + b takes the values %s\\n', strtrim(sprintf('%d ', y)))
fprintf('E[Y] = %g\\n', muY)
fprintf('Var[X] = %g\\n', vX)
fprintf('Var[Y] from the PMF of Y = %g\\n', sum((y - muY).^2 .* p))
fprintf('a^2 Var[X] = %g\\n', a^2 * vX)

stem(x, p, 'LineWidth', 1.3), hold on
stem(y, p, 'filled', 'LineWidth', 1.3), hold off, grid on
xlabel('value'), ylabel('probability'), legend('X', 'Y = aX + b')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# Var[aX + b] from the PMF of Y and as a^2 Var[X]
x = np.array([1, 2, 3, 6]); p = 0.5 / x   # the PMF of X
a, b = 3, -1                       # Y = aX + b
y = a*x + b                        # Y takes these values, with the same probabilities
muY = (y * p).sum()                # E[Y]
vX = ((x - (x * p).sum())**2 * p).sum()   # Var[X]
print('Y = aX + b takes the values', *y)
print(f'E[Y] = {muY:g}')
print(f'Var[X] = {vX:g}')
print(f'Var[Y] from the PMF of Y = {((y - muY)**2 * p).sum():g}')
print(f'a^2 Var[X] = {a**2 * vX:g}')

plt.stem(x, p, label='X')
plt.stem(y, p, linefmt='C1-', markerfmt='C1o', label='Y = aX + b')
plt.grid(True); plt.xlabel('value'); plt.ylabel('probability'); plt.legend()
plt.show()`},

'var-families': {
  title:'Family variances and two investments',
  what:'Each family has a variance formula. The program computes $\\operatorname{Var}[X]$ numerically from the PMF, cutting the infinite families far out, and prints it beside the formula. The last two rows are the returns $A$ and $B$ of two investments, checked against $E[X^2]-\\mu^2$.',
  try:'Set the Poisson parameter to $\\alpha=4$. Predict the Poisson variance, then check the printed line.',
  out:'Bernoulli: p(1-p)                  E = 0.3   Var numeric 0.2100   formula 0.2100\ngeometric: (1-p)/p^2               E = 2.5   Var numeric 3.7500   formula 3.7500\nbinomial: np(1-p)                  E = 2   Var numeric 1.5000   formula 1.5000\nPascal: k(1-p)/p^2                 E = 6   Var numeric 6.0000   formula 6.0000\ndiscrete uniform: (l-k)(l-k+2)/12  E = 5.5   Var numeric 2.9167   formula 2.9167\nPoisson: alpha                     E = 2.5   Var numeric 2.5000   formula 2.5000\nplan A: E[A^2] - 4                 E = 2   Var numeric 1.0000   formula 1.0000\nplan B: E[B^2] - 4                 E = 2   Var numeric 12.0000   formula 12.0000',
  m:`% Family variances by a truncated sum, and the two investments
pB = 0.3;  pG = 0.4;  n = 8;  pN = 0.25;  r = 3;  pP = 0.5;  k = 3;  l = 8;  alpha = 2.5;
comb = @(a, b) arrayfun(@nchoosek, a, b);    % C(a,b), elementwise
fam = {'Bernoulli: p(1-p)',  0:1,  @(x) pB.^x .* (1-pB).^(1-x),  pB*(1-pB);   % name, values, PMF, formula
       'geometric: (1-p)/p^2',  1:300,  @(x) pG*(1-pG).^(x-1),  (1-pG)/pG^2;
       'binomial: np(1-p)',  0:n,  @(x) comb(n+0*x, x) .* pN.^x .* (1-pN).^(n-x),  n*pN*(1-pN);
       'Pascal: k(1-p)/p^2',  r:300,  @(x) comb(x-1, r-1+0*x) .* pP.^r .* (1-pP).^(x-r),  r*(1-pP)/pP^2;
       'discrete uniform: (l-k)(l-k+2)/12',  k:l,  @(x) ones(size(x))/(l-k+1),  (l-k)*(l-k+2)/12;
       'Poisson: alpha',  0:60,  @(x) exp(-alpha + x*log(alpha) - gammaln(x+1)),  alpha;
       'plan A: E[A^2] - 4',  [1 3],  @(x) [0.5 0.5],  5 - 4;
       'plan B: E[B^2] - 4',  [-4 4],  @(x) [0.25 0.75],  16 - 4};
U = zeros(1, 8);
for i = 1:8
    x = fam{i,2};  P = fam{i,3}(x);  m = sum(x .* P);  U(i) = sum((x - m).^2 .* P);   % mean, Var[X]
    fprintf('%-34s E = %g   Var numeric %.4f   formula %.4f\\n', fam{i,1}, m, U(i), fam{i,4})
end
bar(U), hold on, plot(1:8, [fam{:,4}], 'ro'), hold off, grid on
xlabel('PMF, in the order printed'), ylabel('variance')`,
  py:`import math, numpy as np
import matplotlib.pyplot as plt

# Family variances by a truncated sum, and the two investments
pB, pG, n, pN, r, pP, k, l, alpha = 0.3, 0.4, 8, 0.25, 3, 0.5, 3, 8, 2.5
comb, lg, A = np.vectorize(math.comb), np.vectorize(math.lgamma), np.arange   # C(a,b), ln(a!)
fam = [('Bernoulli: p(1-p)', A(2), lambda x: np.where(x == 1, pB, 1 - pB), pB*(1 - pB)),   # name, values, PMF, formula
       ('geometric: (1-p)/p^2', A(1, 301), lambda x: pG*(1 - pG)**(x - 1), (1 - pG)/pG**2),
       ('binomial: np(1-p)', A(n + 1), lambda x: comb(n, x) * pN**x * (1 - pN)**(n - x), n*pN*(1 - pN)),
       ('Pascal: k(1-p)/p^2', A(r, 301), lambda x: comb(x - 1, r - 1) * pP**r * (1 - pP)**(x - r), r*(1 - pP)/pP**2),
       ('discrete uniform: (l-k)(l-k+2)/12', A(k, l + 1), lambda x: np.ones(x.size)/(l - k + 1), (l - k)*(l - k + 2)/12),
       ('Poisson: alpha', A(61), lambda x: np.exp(-alpha + x*np.log(alpha) - lg(x + 1)), alpha),
       ('plan A: E[A^2] - 4', np.array([1, 3]), lambda x: np.array([0.5, 0.5]), 5 - 4),
       ('plan B: E[B^2] - 4', np.array([-4, 4]), lambda x: np.array([0.25, 0.75]), 16 - 4)]
U = []
for name, x, f, v in fam:
    P = f(x); m = (x * P).sum(); U.append(((x - m)**2 * P).sum())   # mean, Var[X]
    print(f'{name:<34} E = {m:g}   Var numeric {U[-1]:.4f}   formula {v:.4f}')
plt.bar(range(8), U); plt.plot(range(8), [row[3] for row in fam], 'ro')
plt.grid(True); plt.xlabel('PMF, in the order printed'); plt.ylabel('variance')
plt.show()`}
};
