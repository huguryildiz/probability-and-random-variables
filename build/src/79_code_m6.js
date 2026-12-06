/* ==========================================================================
   Code for Module 6: programs in MATLAB and Python
   One entry a program, keyed by a short name. Each program draws one figure
   and prints the numbers the section computes, with the same wording in both
   languages, so `out` is one text for both. MATLAB uses no toolbox; Python
   uses NumPy and Matplotlib only. Samplers are stated recipes: uniform from
   rand, an exponential of rate lambda as -ln(1-U)/lambda, and the density
   3x^2 as U^(1/3). Integrals use trapz (MATLAB) and np.trapezoid (Python).
   A program that simulates prints the theoretical value and a verdict with a
   stated tolerance, because the two languages draw different random numbers.
   Each tolerance is at least six standard errors wide. `title`, `what` and
   `try` are student text and go through md(); the code is plain text. Each
   section closes with a code page (`CODE_BANKS_M6`) that pages through its
   programs. A joint PMF table has x in the rows and y in the columns.
   verify/code_check.py runs every entry in both languages and compares what
   it prints with `out`.
   ========================================================================== */
const CODE_BANKS_M6 = {
  'm6-code-pmf2': ['dp-table', 'dp-sim', 'dp-minmax'],
  'm6-code-cdf1': ['cm-scale', 'cm-square', 'cm-recip'],
  'm6-code-two':  ['mm-sim', 'mm-ratio', 'mm-prod'],
  'm6-code-sum':  ['sum-conv', 'sum-exp', 'sum-sim']
};

const CODE_M6 = {

/* -------------------------------------------------------------- 6.1 ---- */
'dp-table': {
  title:'Revenue from boxes and price',
  what:'A bakery sells $X\\in\\{0,1,2,3\\}$ boxes at a price $Y=5$ or $Y=10$ euros, and the revenue is $W=XY$. The program adds every cell of the joint table with the same $w$. It prints $P_W$, the number of cells behind each value, and $E[W]$.',
  try:'Move $0.05$ from the cell $(1,10)$ to the cell $(2,5)$. Predict which values of $P_W$ change, then run it.',
  out:'P_W(0) = 0.2, cells: 2\nP_W(5) = 0.15, cells: 1\nP_W(10) = 0.3, cells: 2\nP_W(15) = 0.12, cells: 1\nP_W(20) = 0.15, cells: 1\nP_W(30) = 0.08, cells: 1\nsum of P_W = 1\nE[W] = 10.95 euros',
  m:`% Revenue W = XY of a bakery: add the cells that give the same w
P = [0.08 0.12; 0.15 0.10; 0.20 0.15; 0.12 0.08];   % rows x = 0..3, y = 5, 10
[y, x] = meshgrid([5 10], 0:3);    % price and boxes of every cell
W = x .* y;                        % revenue of every cell
w = unique(W(:))';                 % the range of W, in order
PW = zeros(size(w));  n = PW;
for k = 1:numel(w)
    A = (W == w(k));               % the cells with this value of w
    PW(k) = sum(P(A));  n(k) = sum(A(:));
end
fprintf('P_W(%g) = %.4g, cells: %d\\n', [w; PW; n])
fprintf('sum of P_W = %.4g\\n', sum(PW))
fprintf('E[W] = %.4g euros\\n', sum(w .* PW))

stem(w, PW, 'filled'), grid on, axis([-2 32 0 0.35])
xlabel('w (euros)'), ylabel('P_W(w)')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# Revenue W = XY of a bakery: add the cells that give the same w
P = np.array([[0.08, 0.12], [0.15, 0.10], [0.20, 0.15], [0.12, 0.08]])  # x = 0..3
x, y = np.meshgrid(np.arange(4), [5, 10], indexing='ij')   # boxes and price
W = x * y                          # revenue of every cell
w = np.unique(W)                   # the range of W, in order
PW = np.array([P[W == v].sum() for v in w])   # add the cells with this w
n = [np.sum(W == v) for v in w]    # how many cells give this w
for v, q, c in zip(w, PW, n):
    print(f'P_W({v}) = {q:.4g}, cells: {c}')
print(f'sum of P_W = {PW.sum():.4g}')
print(f'E[W] = {np.sum(w * PW):.4g} euros')

plt.stem(w, PW); plt.grid(True); plt.axis([-2, 32, 0, 0.35])
plt.xlabel('w (euros)'); plt.ylabel('P_W(w)')
plt.show()`},

'dp-sim': {
  title:'The sum of two picks by simulation',
  what:'The program simulates $N$ runs of the two picks of Module 5, each a success with probability $0.8$. For each run it forms $W=X+Y$. The share of runs at each value of $w$ is close to $P_W(w)$.',
  try:'Simulate $W=X-Y$ in place of $X+Y$. Predict its range and its two probabilities before you run it.',
  out:'P_W(0) = 0.04\nP_W(1) = 0.16\nP_W(2) = 0.16\nP_W(4) = 0.64\nN = 200000 runs\nall four shares within 0.01 of P_W: true',
  m:`% Simulated picks: the share of each value of W = X + Y against P_W
rng(1);  N = 200000;  p = 0.8;     % seed, runs, success probability
a = rand(N, 1) < p;                % true when the first try succeeds
b = rand(N, 1) < p;                % true when the second try succeeds
X = a + b;                         % successes
Y = a + (a & b);                   % successes before the first failure
W = X + Y;                         % the derived variable
w = [0 1 2 4];  PW = [0.04 0.16 0.16 0.64];   % its range and PMF
share = zeros(1, 4);
for k = 1:4
    share(k) = mean(W == w(k));    % share of runs with W = w
    fprintf('P_W(%d) = %.4g\\n', w(k), PW(k))
end
fprintf('N = %d runs\\n', N)
ok = max(abs(share - PW)) < 0.01;  % more than 6 standard errors
fprintf('all four shares within 0.01 of P_W: %s\\n', mat2str(ok))

bar(w, [PW(:) share(:)]), grid on
legend('P_W', 'share', 'Location', 'northwest'), xlabel('w'), ylabel('probability')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# Simulated picks: the share of each value of W = X + Y against P_W
rng = np.random.default_rng(1); N = 200000; p = 0.8   # seed, runs, success
a = rng.random(N) < p              # true when the first try succeeds
b = rng.random(N) < p              # true when the second try succeeds
X = a.astype(int) + b              # successes
Y = a.astype(int) + (a & b)        # successes before the first failure
W = X + Y                          # the derived variable
w = np.array([0, 1, 2, 4]); PW = np.array([0.04, 0.16, 0.16, 0.64])
share = np.array([np.mean(W == v) for v in w])   # share of runs with W = w
for v, q in zip(w, PW):
    print(f'P_W({v}) = {q:.4g}')
print(f'N = {N} runs')
ok = np.abs(share - PW).max() < 0.01         # more than 6 standard errors
print(f'all four shares within 0.01 of P_W: {str(ok).lower()}')
plt.bar(w - 0.2, PW, 0.4, label='P_W'); plt.bar(w + 0.2, share, 0.4, label='share')
plt.grid(True); plt.legend(); plt.xlabel('w'); plt.ylabel('probability')
plt.show()`},

'dp-minmax': {
  title:'The larger and the smaller of two draws',
  what:'$X$ and $Y$ are independent and each uniform on $\\{1,\\dots,8\\}$, so each of the $64$ pairs has probability $\\tfrac1{64}$. The program counts the pairs for each value of $\\max(X,Y)$ and $\\min(X,Y)$. Their means add to $E[X]+E[Y]=9$.',
  try:'Use $\\{1,\\dots,4\\}$ in place of $\\{1,\\dots,8\\}$. Predict the counts for the maximum, then run it.',
  out:'pairs with max = 1..8: 1,3,5,7,9,11,13,15\npairs with min = 1..8: 15,13,11,9,7,5,3,1\nE[max] = 5.8125, E[min] = 3.1875\nE[max] + E[min] = 9 = E[X] + E[Y]',
  m:`% Larger and smaller of two independent draws, each uniform on 1..8
n = 8;  [x, y] = meshgrid(1:n, 1:n);   % all 64 equally likely pairs
M = max(x, y);  L = min(x, y);     % the larger and the smaller draw
cM = zeros(1, n);  cL = zeros(1, n);
for m = 1:n
    cM(m) = sum(M(:) == m);        % pairs with max = m
    cL(m) = sum(L(:) == m);        % pairs with min = m
end
fprintf('pairs with max = 1..%d: %s\\n', n, strjoin(string(cM), ','))
fprintf('pairs with min = 1..%d: %s\\n', n, strjoin(string(cL), ','))
EM = sum((1:n) .* cM) / n^2;       % E[max]: values times probabilities
EL = sum((1:n) .* cL) / n^2;       % E[min]
fprintf('E[max] = %g, E[min] = %g\\n', EM, EL)   % exact, no rounding needed
fprintf('E[max] + E[min] = %g = E[X] + E[Y]\\n', EM + EL)

stem(1:n, cM/n^2, 'filled'), hold on
stem(1:n, cL/n^2), hold off, grid on
legend('P_{max}', 'P_{min}'), xlabel('m'), ylabel('probability')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# Larger and smaller of two independent draws, each uniform on 1..8
n = 8
x, y = np.meshgrid(np.arange(1, n + 1), np.arange(1, n + 1))   # all 64 pairs
M, L = np.maximum(x, y), np.minimum(x, y)    # the larger and the smaller draw
m = np.arange(1, n + 1)
cM = np.array([np.sum(M == k) for k in m])   # pairs with max = k
cL = np.array([np.sum(L == k) for k in m])   # pairs with min = k
print(f'pairs with max = 1..{n}: ' + ','.join(str(c) for c in cM))
print(f'pairs with min = 1..{n}: ' + ','.join(str(c) for c in cL))
EM = np.sum(m * cM) / n**2         # E[max]: values times probabilities
EL = np.sum(m * cL) / n**2         # E[min]
print(f'E[max] = {EM:g}, E[min] = {EL:g}')   # exact, no rounding needed
print(f'E[max] + E[min] = {EM + EL:g} = E[X] + E[Y]')

plt.stem(m, cM/n**2, label='max'); plt.stem(m + 0.15, cL/n**2, 'C1', label='min')
plt.grid(True); plt.legend(); plt.xlabel('m'); plt.ylabel('probability')
plt.show()`},

/* -------------------------------------------------------------- 6.2 ---- */
'cm-scale': {
  title:'A bead on a longer rail',
  what:'A bead stops at $X$ m on a one-metre rail with $f_X(x)=3x^{2}$. The recipe $X=U^{1/3}$ gives this density. On a rail of $a=4$ m it stops at $W=4X$, and $P(W>3)=\\tfrac{37}{64}$.',
  try:'Set $a=2$. Predict $P(W>3)$ before you run it.',
  out:'P(W > 3) = 1 - F_W(3) = 0.5781\nN = 200000 beads\nshare with W > 3 within 0.0067 of P(W > 3): true',
  m:`% Bead on a rail of length a = 4 m: W = aX, with f_X(x) = 3x^2 on [0,1]
rng(1);  N = 200000;  a = 4;       % seed, number of beads, rail length
X = rand(N, 1).^(1/3);             % recipe: U^(1/3) has density 3x^2
W = a*X;                           % position on the longer rail
P = 1 - min(3/a, 1)^3;            % 1 - F_W(3); F_W = 1 above the support [0, a]
fprintf('P(W > 3) = 1 - F_W(3) = %.4g\\n', P)
fprintf('N = %d beads\\n', N)
ok = abs(mean(W > 3) - P) < 0.0067;   % 6 standard errors
fprintf('share with W > 3 within 0.0067 of P(W > 3): %s\\n', mat2str(ok))

histogram(W, 40, 'Normalization', 'pdf'), hold on
w = linspace(0, a, 201);           % f_W(w) = 3w^2/a^3 on [0, a]
plot(w, 3*w.^2/a^3, 'LineWidth', 1.5), hold off
grid on, xlabel('w (m)'), ylabel('f_W(w)')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# Bead on a rail of length a = 4 m: W = aX, with f_X(x) = 3x^2 on [0,1]
rng = np.random.default_rng(1); N = 200000; a = 4   # seed, beads, rail length
X = rng.random(N) ** (1/3)         # recipe: U^(1/3) has density 3x^2
W = a*X                            # position on the longer rail
P = 1 - min(3/a, 1)**3            # 1 - F_W(3); F_W = 1 above the support [0, a]
print(f'P(W > 3) = 1 - F_W(3) = {P:.4g}')
print(f'N = {N} beads')
ok = abs(np.mean(W > 3) - P) < 0.0067        # 6 standard errors
print(f'share with W > 3 within 0.0067 of P(W > 3): {str(ok).lower()}')

plt.hist(W, 40, density=True)
w = np.linspace(0, a, 201)         # f_W(w) = 3w^2/a^3 on [0, a]
plt.plot(w, 3*w**2/a**3); plt.grid(True)
plt.xlabel('w (m)'); plt.ylabel('f_W(w)')
plt.show()`},

'cm-square': {
  title:'The power of a signal sample',
  what:'A sample $X$ is uniform on $(-1,4)$ mV, and its power is $W=X^{2}$ in $\\mu$W. The event $\\{W\\le w\\}$ is $\\{-\\sqrt w\\le X\\le\\sqrt w\\}$. The program reads $F_W(w)$ as the length of that set inside $(-1,4)$, over $5$, and compares it with the empirical CDF.',
  try:'Replace the lower end $-1$ by $-4$. Predict $F_W(1)$, then run it.',
  out:'F_W(1) = 0.4\nF_W(4) = 0.6\nF_W(9) = 0.8\nN = 200000 samples\nempirical CDF within 0.007 at all three levels: true',
  m:`% Power W = X^2 of a sample X uniform on (-1,4) mV, in microwatts
rng(1);  N = 200000;               % seed and number of samples
X = -1 + 5*rand(N, 1);             % uniform on (-1, 4)
W = X.^2;                          % power across 1 ohm
w = [1 4 9];  s = sqrt(w);         % {W <= w} is {-s <= X <= s}
F = (min(s, 4) - max(-s, -1)) / 5; % length of that set in (-1,4), over 5
emp = zeros(size(w));
for k = 1:3
    emp(k) = mean(W <= w(k));      % empirical CDF at w(k)
    fprintf('F_W(%g) = %.4g\\n', w(k), F(k))
end
fprintf('N = %d samples\\n', N)
ok = max(abs(emp - F)) < 0.007;    % more than 6 standard errors
fprintf('empirical CDF within 0.007 at all three levels: %s\\n', mat2str(ok))

v = linspace(0, 16, 401);  sv = sqrt(v);
plot(v, (min(sv, 4) - max(-sv, -1))/5, 'LineWidth', 1.5), grid on
xlabel('w (\\muW)'), ylabel('F_W(w)')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# Power W = X^2 of a sample X uniform on (-1,4) mV, in microwatts
rng = np.random.default_rng(1); N = 200000   # seed and number of samples
X = -1 + 5*rng.random(N)           # uniform on (-1, 4)
W = X**2                           # power across 1 ohm
w = np.array([1, 4, 9]); s = np.sqrt(w)      # {W <= w} is {-s <= X <= s}
F = (np.minimum(s, 4) - np.maximum(-s, -1)) / 5   # length in (-1,4), over 5
emp = np.array([np.mean(W <= v) for v in w])      # empirical CDF
for v, q in zip(w, F):
    print(f'F_W({v}) = {q:.4g}')
print(f'N = {N} samples')
ok = np.abs(emp - F).max() < 0.007           # more than 6 standard errors
print(f'empirical CDF within 0.007 at all three levels: {str(ok).lower()}')

v = np.linspace(0, 16, 401); sv = np.sqrt(v)
plt.plot(v, (np.minimum(sv, 4) - np.maximum(-sv, -1))/5); plt.grid(True)
plt.xlabel('w (µW)'); plt.ylabel('F_W(w)')
plt.show()`},

'cm-recip': {
  title:'The current through a random resistor',
  what:'A resistor $R$ is uniform on $(20,50)\\ \\Omega$ across a $12$ V source, so $I=12/R$ A. Then $P(I>0.5)=P(R<24)$, and $E[I]=0.4\\ln2.5$ from $f_I(i)=2/(5i^{2})$. The program checks both by simulation and prints $12/E[R]$ beside $E[I]$.',
  try:'Use a $24$ V source. Predict $P(I>0.5)$ and $E[I]$ before you run it.',
  out:'P(I > 0.5) = 0.1333\nE[I] = 0.3665 A, 12/E[R] = 0.3429 A\nN = 200000 resistors\nshare with I > 0.5 within 0.005: true\nsample mean of I within 0.003 of E[I]: true',
  m:`% Current I = 12/R through a resistor R uniform on (20,50) ohm
rng(1);  N = 200000;               % seed and number of resistors
R = 20 + 30*rand(N, 1);            % uniform on (20, 50)
V = 12;  I = V ./ R;               % source in volts, current in amperes
P = min(max((2*V - 20)/30, 0), 1); % P(I > 0.5) = P(R < 2V), clipped to [0,1]
EI = V/30*log(2.5);                % E[I] from f_I(i) = V/(30 i^2)
fprintf('P(I > 0.5) = %.4g\\n', P)
fprintf('E[I] = %.4g A, %g/E[R] = %.4g A\\n', EI, V, V/35)
fprintf('N = %d resistors\\n', N)
ok1 = abs(mean(I > 0.5) - P) < 0.005;    % over 6 standard errors
ok2 = abs(mean(I) - EI) < 0.003;         % over 6 standard errors
fprintf('share with I > 0.5 within 0.005: %s\\n', mat2str(ok1))
fprintf('sample mean of I within 0.003 of E[I]: %s\\n', mat2str(ok2))

histogram(I, 40, 'Normalization', 'pdf'), hold on
i = linspace(V/50, V/20, 301);  plot(i, V./(30*i.^2), 'LineWidth', 1.5), hold off
grid on, xlabel('i (A)'), ylabel('f_I(i)')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# Current I = 12/R through a resistor R uniform on (20,50) ohm
rng = np.random.default_rng(1); N = 200000   # seed and number of resistors
R = 20 + 30*rng.random(N)          # uniform on (20, 50)
V = 12; I = V / R                  # source in volts, current in amperes
P = min(max((2*V - 20)/30, 0), 1)  # P(I > 0.5) = P(R < 2V), clipped to [0,1]
EI = V/30*np.log(2.5)              # E[I] from f_I(i) = V/(30 i^2)
print(f'P(I > 0.5) = {P:.4g}')
print(f'E[I] = {EI:.4g} A, {V}/E[R] = {V/35:.4g} A')
print(f'N = {N} resistors')
ok1 = abs(np.mean(I > 0.5) - P) < 0.005      # over 6 standard errors
ok2 = abs(np.mean(I) - EI) < 0.003           # over 6 standard errors
print(f'share with I > 0.5 within 0.005: {str(ok1).lower()}')
print(f'sample mean of I within 0.003 of E[I]: {str(ok2).lower()}')
plt.hist(I, 40, density=True)
i = np.linspace(V/50, V/20, 301); plt.plot(i, V/(30*i**2)); plt.grid(True)
plt.xlabel('i (A)'); plt.ylabel('f_I(i)')
plt.show()`},

/* -------------------------------------------------------------- 6.4 ---- */
'mm-sim': {
  title:'The minimum of two lifetimes',
  what:'Two lifetimes $X$ and $Y$ are independent exponentials with means $2$ and $4$ years. The recipe $-\\ln(1-U)/\\lambda$ draws an exponential of rate $\\lambda$. $W=\\min(X,Y)$ is exponential of rate $\\tfrac12+\\tfrac14=\\tfrac34$, so $E[W]=\\tfrac43$ years.',
  try:'Make both means $4$ years. Predict $E[W]$ and $P(W\\le2)$, then run it.',
  out:'E[W] = 1.333 years\nP(W <= 2) = 0.7769\nN = 200000 pairs\nsample mean within 0.02 of E[W]: true\nshare with W <= 2 within 0.006 of P(W <= 2): true',
  m:`% First failure W = min(X,Y) of two lifetimes, means 2 and 4 years
rng(1);  N = 200000;               % seed and number of pairs
X = -log(1 - rand(N, 1)) / (1/2);  % recipe: exponential of rate 1/2
Y = -log(1 - rand(N, 1)) / (1/4);  % exponential of rate 1/4
W = min(X, Y);                     % time to the first failure
EW = 1/(1/2 + 1/4);                % W is exponential of rate 3/4
P = 1 - exp(-3/4*2);               % P(W <= 2)
fprintf('E[W] = %.4g years\\n', EW)
fprintf('P(W <= 2) = %.4g\\n', P)
fprintf('N = %d pairs\\n', N)
ok1 = abs(mean(W) - EW) < 0.02;    % over 6 standard errors
ok2 = abs(mean(W <= 2) - P) < 0.006;     % over 6 standard errors
fprintf('sample mean within 0.02 of E[W]: %s\\n', mat2str(ok1))
fprintf('share with W <= 2 within 0.006 of P(W <= 2): %s\\n', mat2str(ok2))

histogram(W(W < 8), 60), grid on   % draws below 8 years
xlabel('w (years)'), ylabel('count')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# First failure W = min(X,Y) of two lifetimes, means 2 and 4 years
rng = np.random.default_rng(1); N = 200000   # seed and number of pairs
X = -np.log(1 - rng.random(N)) / (1/2)       # recipe: exponential of rate 1/2
Y = -np.log(1 - rng.random(N)) / (1/4)       # exponential of rate 1/4
W = np.minimum(X, Y)               # time to the first failure
EW = 1/(1/2 + 1/4)                 # W is exponential of rate 3/4
P = 1 - np.exp(-3/4*2)             # P(W <= 2)
print(f'E[W] = {EW:.4g} years')
print(f'P(W <= 2) = {P:.4g}')
print(f'N = {N} pairs')
ok1 = abs(np.mean(W) - EW) < 0.02            # over 6 standard errors
ok2 = abs(np.mean(W <= 2) - P) < 0.006       # over 6 standard errors
print(f'sample mean within 0.02 of E[W]: {str(ok1).lower()}')
print(f'share with W <= 2 within 0.006 of P(W <= 2): {str(ok2).lower()}')
plt.hist(W[W < 8], 60); plt.grid(True)  # draws below 8 years
plt.xlabel('w (years)'); plt.ylabel('count')
plt.show()`},

'mm-ratio': {
  title:'A ratio of two times',
  what:'A charge time $X$ is exponential of rate $4$ per hour, and a discharge time $Y$ of rate $\\tfrac32$ per hour, independent. $W=Y/X$ has $F_W(w)=3w/(3w+8)$. The program compares the shares with $P(W\\le1)=\\tfrac3{11}$ and $P(W>4)=\\tfrac25$.',
  try:'Give $Y$ the rate $4$ as well. Predict $P(W\\le1)$ before you run it.',
  out:'P(W <= 1) = 3/11 = 0.2727\nP(W > 4) = 0.4\nN = 200000 pairs\nshare with W <= 1 within 0.006: true\nshare with W > 4 within 0.007: true',
  m:`% Ratio W = Y/X of a discharge time and a charge time
rng(1);  N = 200000;               % seed and number of pairs
X = -log(1 - rand(N, 1)) / 4;      % charge time, rate 4 per hour
Y = -log(1 - rand(N, 1)) / 1.5;    % discharge time, rate 3/2 per hour
W = Y ./ X;                        % ratio of the two times
F = @(w) 3*w ./ (3*w + 8);         % F_W(w) for w >= 0
fprintf('P(W <= 1) = 3/11 = %.4g\\n', F(1))
fprintf('P(W > 4) = %.4g\\n', 1 - F(4))
fprintf('N = %d pairs\\n', N)
ok1 = abs(mean(W <= 1) - F(1)) < 0.006;        % over 6 standard errors
ok2 = abs(mean(W > 4) - (1 - F(4))) < 0.007;   % over 6 standard errors
fprintf('share with W <= 1 within 0.006: %s\\n', mat2str(ok1))
fprintf('share with W > 4 within 0.007: %s\\n', mat2str(ok2))

w = linspace(0, 10, 201);          % F_W against the empirical CDF
plot(w, F(w), w, mean(W(1:5000) <= w), '--', 'LineWidth', 1.3), grid on
legend('F_W(w)', 'empirical', 'Location', 'southeast')
xlabel('w'), ylabel('F_W(w)')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# Ratio W = Y/X of a discharge time and a charge time
rng = np.random.default_rng(1); N = 200000   # seed and number of pairs
X = -np.log(1 - rng.random(N)) / 4           # charge time, rate 4 per hour
Y = -np.log(1 - rng.random(N)) / 1.5         # discharge time, rate 3/2 per hour
W = Y / X                          # ratio of the two times
F = lambda w: 3*w / (3*w + 8)      # F_W(w) for w >= 0
print(f'P(W <= 1) = 3/11 = {F(1):.4g}')
print(f'P(W > 4) = {1 - F(4):.4g}')
print(f'N = {N} pairs')
ok1 = abs(np.mean(W <= 1) - F(1)) < 0.006         # over 6 standard errors
ok2 = abs(np.mean(W > 4) - (1 - F(4))) < 0.007    # over 6 standard errors
print(f'share with W <= 1 within 0.006: {str(ok1).lower()}')
print(f'share with W > 4 within 0.007: {str(ok2).lower()}')
w = np.linspace(0, 10, 201)        # F_W against the empirical CDF
plt.plot(w, F(w), label='F_W(w)')
plt.plot(w, (W[:5000, None] <= w).mean(axis=0), '--', label='empirical')
plt.grid(True); plt.legend(); plt.xlabel('w'); plt.ylabel('F_W(w)')
plt.show()`},

'mm-prod': {
  title:'The area of a plate',
  what:'A plate has length $X$ uniform on $(0,4)$ mm and width $Y$ uniform on $(0,2)$ mm, independent. Its area $W=XY$ has $F_W(w)=\\tfrac w8\\left(1-\\ln\\tfrac w8\\right)$ on $(0,8]$. The program checks $P(W>6)$ and $E[W]=E[X]E[Y]=2$ mm².',
  try:'Change the width to uniform on $(0,1)$ mm. Predict $E[W]$ and whether $P(W>6)$ is zero, then run it.',
  out:'P(W > 6) = 0.03424\nE[W] = E[X]E[Y] = 2 mm^2\nN = 200000 plates\nshare with W > 6 within 0.0025: true\nsample mean within 0.025 of E[W]: true',
  m:`% Area W = XY of a plate: X uniform on (0,4) mm, Y uniform on (0,2) mm
rng(1);  N = 200000;               % seed and number of plates
b = 2;  c = 4*b;                   % width limit b mm, largest area c mm^2
X = 4*rand(N, 1);  Y = b*rand(N, 1);   % independent length and width
W = X .* Y;                        % area in mm^2
F = @(w) min(w,c)/c .* (1 - log(min(w,c)/c));   % F_W(w), 1 for w >= c
P = 1 - F(6);                      % P(W > 6)
fprintf('P(W > 6) = %.4g\\n', P)
fprintf('E[W] = E[X]E[Y] = %g mm^2\\n', 2*b/2)
fprintf('N = %d plates\\n', N)
ok1 = abs(mean(W > 6) - P) < 0.0025;     % over 6 standard errors
ok2 = abs(mean(W) - 2*b/2) < 0.025;      % over 6 standard errors
fprintf('share with W > 6 within 0.0025: %s\\n', mat2str(ok1))
fprintf('sample mean within 0.025 of E[W]: %s\\n', mat2str(ok2))

histogram(W, 40, 'Normalization', 'pdf'), hold on
w = linspace(0.05, c, 300);  plot(w, log(c./w)/c, 'LineWidth', 1.5), hold off
grid on, xlabel('w (mm^2)'), ylabel('f_W(w)')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# Area W = XY of a plate: X uniform on (0,4) mm, Y uniform on (0,2) mm
rng = np.random.default_rng(1); N = 200000   # seed and number of plates
b = 2; c = 4*b                    # width limit b mm, largest area c mm^2
X, Y = 4*rng.random(N), b*rng.random(N)      # independent length and width
W = X * Y                          # area in mm^2
F = lambda w: min(w, c)/c * (1 - np.log(min(w, c)/c))   # F_W(w), 1 for w >= c
P = 1 - F(6)                       # P(W > 6)
print(f'P(W > 6) = {P:.4g}')
print(f'E[W] = E[X]E[Y] = {2*b/2:g} mm^2')
print(f'N = {N} plates')
ok1 = abs(np.mean(W > 6) - P) < 0.0025       # over 6 standard errors
ok2 = abs(np.mean(W) - 2*b/2) < 0.025        # over 6 standard errors
print(f'share with W > 6 within 0.0025: {str(ok1).lower()}')
print(f'sample mean within 0.025 of E[W]: {str(ok2).lower()}')
plt.hist(W, 40, density=True)
w = np.linspace(0.05, c, 300); plt.plot(w, np.log(c/w)/c); plt.grid(True)
plt.xlabel('w (mm^2)'); plt.ylabel('f_W(w)')
plt.show()`},

/* -------------------------------------------------------------- 6.5 ---- */
'sum-conv': {
  title:'A convolution sum',
  what:'$X\\in\\{0,1,2\\}$ has $P_X=(0.5,0.3,0.2)$ and $Y\\in\\{0,1\\}$ has $P_Y=(0.6,0.4)$, independent. The convolution sum $P_W(w)=\\sum_kP_X(k)P_Y(w-k)$ gives the PMF of $W=X+Y$. MATLAB\'s conv and NumPy\'s np.convolve compute it.',
  try:'Set $P_Y=(0.5,0.5)$. Predict $P_W(0)$ and $E[W]$ before you run it.',
  out:'P_W(0) = 0.3\nP_W(1) = 0.38\nP_W(2) = 0.24\nP_W(3) = 0.08\nsum of P_W = 1\nE[W] = 1.1 = E[X] + E[Y] = 0.7 + 0.4\nVar[W] = 0.85 = Var[X] + Var[Y] = 0.61 + 0.24',
  m:`% Convolution sum: PMF of W = X + Y for independent X and Y
PX = [0.5 0.3 0.2];  x = 0:2;      % P_X on 0, 1, 2
PY = [0.6 0.4];      y = 0:1;      % P_Y on 0, 1
PW = conv(PX, PY);                 % P_W(w) = sum over k of P_X(k) P_Y(w-k)
w = 0:numel(PW)-1;                 % the range 0..3
fprintf('P_W(%d) = %.4g\\n', [w; PW])
fprintf('sum of P_W = %.4g\\n', sum(PW))
m = @(v, p) sum(v .* p);           % mean from a PMF
s = @(v, p) sum(v.^2 .* p) - m(v, p)^2;  % variance from a PMF
fprintf('E[W] = %.4g = E[X] + E[Y] = %.4g + %.4g\\n', m(w,PW), m(x,PX), m(y,PY))
fprintf('Var[W] = %.4g = Var[X] + Var[Y] = %.4g + %.4g\\n', s(w,PW), s(x,PX), s(y,PY))

stem(w, PW, 'filled'), grid on, axis([-0.5 3.5 0 0.5])
xlabel('w'), ylabel('P_W(w)')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# Convolution sum: PMF of W = X + Y for independent X and Y
PX = np.array([0.5, 0.3, 0.2]); x = np.arange(3)   # P_X on 0, 1, 2
PY = np.array([0.6, 0.4]); y = np.arange(2)        # P_Y on 0, 1
PW = np.convolve(PX, PY)           # P_W(w) = sum over k of P_X(k) P_Y(w-k)
w = np.arange(len(PW))             # the range 0..3
for v, q in zip(w, PW):
    print(f'P_W({v}) = {q:.4g}')
print(f'sum of P_W = {PW.sum():.4g}')
m = lambda v, p: np.sum(v * p)     # mean from a PMF
s = lambda v, p: np.sum(v**2 * p) - m(v, p)**2     # variance from a PMF
print(f'E[W] = {m(w,PW):.4g} = E[X] + E[Y] = {m(x,PX):.4g} + {m(y,PY):.4g}')
print(f'Var[W] = {s(w,PW):.4g} = Var[X] + Var[Y] = {s(x,PX):.4g} + {s(y,PY):.4g}')

plt.stem(w, PW); plt.grid(True); plt.axis([-0.5, 3.5, 0, 0.5])
plt.xlabel('w'); plt.ylabel('P_W(w)')
plt.show()`},

'sum-exp': {
  title:'A convolution integral by the trapezoid rule',
  what:'A login $X$ has rate $1$ per hour and a lookup $Y$ rate $4$ per hour, independent. At $w=1.25$ h the product $f_X(x)f_Y(w-x)$ is zero outside $[0,w]$. The area under it is $f_W(w)$, which the program compares with $\\tfrac43(e^{-w}-e^{-4w})$.',
  try:'Set $w=0.25$. Predict whether $f_W(w)$ is larger or smaller than at $w=1.25$, then run it.',
  out:'f_W(1.25) by the trapezoid rule = 0.3730\nf_W(1.25) closed form = 0.3730',
  m:`% Convolution integral for two stages in series, at w = 1.25 h
fX = @(x) exp(-x) .* (x >= 0);     % login, rate 1 per hour
fY = @(y) 4*exp(-4*y) .* (y >= 0); % lookup, rate 4 per hour
w = 1.25;                          % the total time asked about
x = linspace(0, w, 2001);          % the product is zero outside [0, w]
g = fX(x) .* fY(w - x);            % f_X(x) f_Y(w - x)
fW = trapz(x, g);                  % area under the product curve
exact = 4/3*(exp(-w) - exp(-4*w)); % closed form of f_W(w)
fprintf('f_W(%g) by the trapezoid rule = %#.4g\\n', w, fW)
fprintf('f_W(%g) closed form = %#.4g\\n', w, exact)

plot(x, fX(x), x, fY(w - x), x, g, 'LineWidth', 1.3), grid on
legend('f_X(x)', 'f_Y(w - x)', 'product'), xlabel('x (h)')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# Convolution integral for two stages in series, at w = 1.25 h
fX = lambda x: np.exp(-x) * (x >= 0)         # login, rate 1 per hour
fY = lambda y: 4*np.exp(-4*y) * (y >= 0)     # lookup, rate 4 per hour
w = 1.25                           # the total time asked about
x = np.linspace(0, w, 2001)        # the product is zero outside [0, w]
g = fX(x) * fY(w - x)              # f_X(x) f_Y(w - x)
fW = np.trapezoid(g, x)            # area under the product curve
exact = 4/3*(np.exp(-w) - np.exp(-4*w))      # closed form of f_W(w)
print(f'f_W({w}) by the trapezoid rule = {fW:#.4g}')
print(f'f_W({w}) closed form = {exact:#.4g}')

plt.plot(x, fX(x), label='f_X(x)'); plt.plot(x, fY(w - x), label='f_Y(w - x)')
plt.plot(x, g, label='product'); plt.grid(True); plt.legend(); plt.xlabel('x (h)')
plt.show()`},

'sum-sim': {
  title:'Two stages in series by simulation',
  what:'The program draws the login $X$ (rate $1$) and the lookup $Y$ (rate $4$ per hour) with the recipe $-\\ln(1-U)/\\lambda$. It forms $W=X+Y$ and compares the shares with $F_W(w)=1-(4e^{-w}-e^{-4w})/3$.',
  try:'Compare with $1-e^{-5w}$, the CDF of an exponential with the rates added. Predict which formula the shares follow.',
  out:'E[W] = 1 + 1/4 = 1.25 h\nP(W <= 5/4) = 0.6202\nP(W > 2) = 0.1803\nN = 200000 jobs\nshare with W <= 5/4 within 0.007: true\nshare with W > 2 within 0.006: true',
  m:`% Two stages in series by simulation: W = X + Y
rng(1);  N = 200000;               % seed and number of jobs
X = -log(1 - rand(N, 1)) / 1;      % login, rate 1 per hour
Y = -log(1 - rand(N, 1)) / 4;      % lookup, rate 4 per hour
W = X + Y;                         % total time in hours
F = @(w) 1 - (4*exp(-w) - exp(-4*w))/3;  % F_W(w) for w >= 0
fprintf('E[W] = 1 + 1/4 = %.4g h\\n', 1 + 1/4)
fprintf('P(W <= 5/4) = %.4g\\n', F(5/4))
fprintf('P(W > 2) = %.4g\\n', 1 - F(2))
fprintf('N = %d jobs\\n', N)
ok1 = abs(mean(W <= 5/4) - F(5/4)) < 0.007;    % over 6 standard errors
ok2 = abs(mean(W > 2) - (1 - F(2))) < 0.006;   % over 6 standard errors
fprintf('share with W <= 5/4 within 0.007: %s\\n', mat2str(ok1))
fprintf('share with W > 2 within 0.006: %s\\n', mat2str(ok2))

histogram(W, 60, 'Normalization', 'pdf'), hold on
w = linspace(0, 6, 301);          % f_W(w) = (4/3)(e^-w - e^-4w)
plot(w, 4/3*(exp(-w) - exp(-4*w)), 'LineWidth', 1.5), hold off
grid on, xlabel('w (h)'), ylabel('f_W(w)')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# Two stages in series by simulation: W = X + Y
rng = np.random.default_rng(1); N = 200000   # seed and number of jobs
X = -np.log(1 - rng.random(N)) / 1           # login, rate 1 per hour
Y = -np.log(1 - rng.random(N)) / 4           # lookup, rate 4 per hour
W = X + Y                          # total time in hours
F = lambda w: 1 - (4*np.exp(-w) - np.exp(-4*w))/3   # F_W(w) for w >= 0
print(f'E[W] = 1 + 1/4 = {1 + 1/4:.4g} h')
print(f'P(W <= 5/4) = {F(5/4):.4g}')
print(f'P(W > 2) = {1 - F(2):.4g}')
print(f'N = {N} jobs')
ok1 = abs(np.mean(W <= 5/4) - F(5/4)) < 0.007     # over 6 standard errors
ok2 = abs(np.mean(W > 2) - (1 - F(2))) < 0.006    # over 6 standard errors
print(f'share with W <= 5/4 within 0.007: {str(ok1).lower()}')
print(f'share with W > 2 within 0.006: {str(ok2).lower()}')
plt.hist(W, 60, density=True)
w = np.linspace(0, 6, 301); plt.plot(w, 4/3*(np.exp(-w) - np.exp(-4*w)))
plt.grid(True); plt.xlabel('w (h)'); plt.ylabel('f_W(w)')
plt.show()`}

};
