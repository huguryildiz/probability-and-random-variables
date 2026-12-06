/* ==========================================================================
   Code for Module 7: programs in MATLAB and Python
   One entry a program, keyed by a short name. Each program draws one figure
   and prints the numbers the section computes, with the same wording in both
   languages, so `out` is one text for both. MATLAB uses no toolbox; Python
   uses NumPy and Matplotlib only. Samplers are stated recipes: uniform from
   rand, an exponential of rate lambda as -ln(1-U)/lambda, the density
   (x+2)/16 on (0,4) as -2+sqrt(4+32U), and the density x/2 on (0,2) as
   2 sqrt(U). Integrals use trapz (MATLAB) and np.trapezoid (Python).
   A conditional value from a simulation uses the kept draws only: those where
   the event holds, or where the conditioning variable falls in a thin slab.
   A program that simulates prints the theoretical value and a PASS or FAIL
   verdict with a stated tolerance, because the two languages draw different
   random numbers. Each tolerance is at least six standard errors of the kept
   sample. `title`, `what` and `try` are student text and go through md(); the
   code is plain text. Each section closes with a code page (`CODE_BANKS_M7`)
   that pages through its programs. A joint PMF table has x in the rows and y
   in the columns. verify/code_check.py runs every entry in both languages and
   compares what it prints with `out`.
   ========================================================================== */
const CODE_BANKS_M7 = {
  'm7-code-event': ['cev-table', 'cev-sim', 'cev-mix'],
  'm7-code-ev':    ['cex-sim', 'cex-var', 'cex-total'],
  'm7-code-joint': ['cj-table', 'cj-sim', 'cj-dep'],
  'm7-code-rv':    ['crv-slice', 'crv-sim', 'crv-signal'],
  'm7-code-iter':  ['cit-table', 'cit-sim', 'cit-curve']
};

const CODE_M7 = {

/* -------------------------------------------------------------- 7.1 ---- */
'cev-table': {
  title:'A record size given that it is at least 3',
  what:'A record size $X$ takes $1,\\dots,6$ with $P_X=(0.30,0.25,0.20,0.12,0.08,0.05)$. The program keeps the values in $B=\\{X\\ge3\\}$ and divides them by $P(B)$. It prints $P_{X|B}$ and the conditional CDF $F_{X|B}$.',
  try:'Use $B=\\{X\\ge4\\}$. Predict $P(B)$ and $P_{X|B}(4)$ before you run it.',
  out:'P(B) = P(X >= 3) = 0.45\nP_X|B(3) = 0.4444, F_X|B(3) = 0.4444\nP_X|B(4) = 0.2667, F_X|B(4) = 0.7111\nP_X|B(5) = 0.1778, F_X|B(5) = 0.8889\nP_X|B(6) = 0.1111, F_X|B(6) = 1\nsum of P_X|B = 1',
  m:`% Record size X on 1..6 given B = {X >= 3}: cut the PMF and divide by P(B)
x = 1:6;  PX = [0.30 0.25 0.20 0.12 0.08 0.05];   % the PMF of X
B = x >= 3;                        % the values where B holds
PB = sum(PX(B));                   % P(B) is the total of the kept part
PXB = PX(B) / PB;                  % P_X|B on the values of B
FXB = cumsum(PXB);                 % F_X|B at each kept value
fprintf('P(B) = P(X >= 3) = %.4g\\n', PB)
fprintf('P_X|B(%d) = %.4g, F_X|B(%d) = %.4g\\n', [x(B); PXB; x(B); FXB])
fprintf('sum of P_X|B = %.4g\\n', sum(PXB))

stem(x, PX, 'filled'), hold on
stem(x(B) + 0.15, PXB), hold off, grid on, axis([0.5 6.8 0 0.5])
legend('P_X', 'P_{X|B}'), xlabel('x'), ylabel('probability')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# Record size X on 1..6 given B = {X >= 3}: cut the PMF and divide by P(B)
x = np.arange(1, 7); PX = np.array([0.30, 0.25, 0.20, 0.12, 0.08, 0.05])
B = x >= 3                         # the values where B holds
PB = PX[B].sum()                   # P(B) is the total of the kept part
PXB = PX[B] / PB                   # P_X|B on the values of B
FXB = np.cumsum(PXB)               # F_X|B at each kept value
print(f'P(B) = P(X >= 3) = {PB:.4g}')
for v, p, F in zip(x[B], PXB, FXB):
    print(f'P_X|B({v}) = {p:.4g}, F_X|B({v}) = {F:.4g}')
print(f'sum of P_X|B = {PXB.sum():.4g}')

plt.stem(x, PX, label='P_X'); plt.stem(x[B] + 0.15, PXB, 'C1', label='P_X|B')
plt.grid(True); plt.axis([0.5, 6.8, 0, 0.5]); plt.legend()
plt.xlabel('x'); plt.ylabel('probability')
plt.show()`},

'cev-sim': {
  title:'A packet gap given that it is longer than 10 ms',
  what:'A gap $T$ between packets is exponential with mean $8$ ms, drawn by the recipe $-\\ln(1-U)/\\lambda$ with $\\lambda=\\tfrac18$. The program keeps only the gaps with $T>10$. Among them, the share above $16$ is close to $P(T>16\\mid T>10)=e^{-0.75}$.',
  try:'Keep the gaps with $T>20$ and count those above $26$. Predict the share before you run it.',
  out:'P(T > 10) = 0.2865, about 57301 draws kept\nP(T > 16 | T > 10) = 0.4724\nN = 200000 gaps\nkept share above 16 within 0.0126: PASS',
  m:`% Gap T between packets, exponential with mean 8 ms, given B = {T > 10}
rng(1);  N = 200000;               % seed and number of gaps
T = -log(1 - rand(N, 1)) / (1/8);  % recipe: exponential of rate 1/8
K = T(T > 10);                     % keep only the gaps where B holds
PB = exp(-10/8);  P = exp(-6/8);   % P(T > 10) and P(T > 16 | T > 10)
fprintf('P(T > 10) = %.4g, about %.0f draws kept\\n', PB, N*PB)
fprintf('P(T > 16 | T > 10) = %.4g\\n', P)
fprintf('N = %d gaps\\n', N)
ok = abs(mean(K > 16) - P) < 0.0126;     % 6 standard errors of the kept share
s = {'FAIL', 'PASS'};              % the verdict as a word
fprintf('kept share above 16 within 0.0126: %s\\n', s{ok + 1})

histogram(K, 60, 'Normalization', 'pdf'), hold on
t = linspace(10, 60, 201);         % f_T|B(t) = (1/8) e^(-(t-10)/8) for t > 10
plot(t, exp(-(t - 10)/8)/8, 'LineWidth', 1.5), hold off
grid on, xlabel('t (ms)'), ylabel('f_{T|B}(t)')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# Gap T between packets, exponential with mean 8 ms, given B = {T > 10}
rng = np.random.default_rng(1); N = 200000   # seed and number of gaps
T = -np.log(1 - rng.random(N)) / (1/8)       # recipe: exponential of rate 1/8
K = T[T > 10]                      # keep only the gaps where B holds
PB, P = np.exp(-10/8), np.exp(-6/8)          # P(T > 10) and P(T > 16 | T > 10)
print(f'P(T > 10) = {PB:.4g}, about {N*PB:.0f} draws kept')
print(f'P(T > 16 | T > 10) = {P:.4g}')
print(f'N = {N} gaps')
ok = abs(np.mean(K > 16) - P) < 0.0126       # 6 standard errors of the kept share
v = 'PASS' if ok else 'FAIL'       # the verdict as a word
print(f'kept share above 16 within 0.0126: {v}')

plt.hist(K, 60, density=True)
t = np.linspace(10, 60, 201)       # f_T|B(t) = (1/8) e^(-(t-10)/8) for t > 10
plt.plot(t, np.exp(-(t - 10)/8)/8); plt.grid(True)
plt.xlabel('t (ms)'); plt.ylabel('f_T|B(t)')
plt.show()`},

'cev-mix': {
  title:'Defect counts from two shifts',
  what:'A sample of $4$ items comes from the day shift with probability $0.6$ (defect probability $0.1$) or the night shift with $0.4$ (defect probability $0.3$). The program draws the shift once per sample, then the $4$ items. It compares the shares of $K$ with the partition theorem $P_K=0.6\\,P_{K|\\text{day}}+0.4\\,P_{K|\\text{night}}$.',
  try:'Make the night shift as good as the day shift, $0.1$. Predict whether $P_K$ becomes a binomial PMF, then run it.',
  out:'P_K(0) = 0.4897\nP_K(1) = 0.3396\nP_K(2) = 0.135\nP_K(3) = 0.0324\nP_K(4) = 0.0033\nsum of P_K = 1\nN = 200000 samples\nall five shares within 0.0068 of P_K: PASS',
  m:`% Defect count K of 4 items: day shift (0.6, p = 0.1) or night shift (0.4, p = 0.3)
rng(1);  N = 200000;               % seed and number of samples
night = rand(N, 1) < 0.4;          % the shift, drawn once per sample
p = 0.1 + 0.2*night;               % defect probability given the shift
K = sum(rand(N, 4) < p, 2);        % 4 items, independent given the shift
k = 0:4;  c = [1 4 6 4 1];        % binomial coefficients C(4, k)
b = @(q) c .* q.^k .* (1 - q).^(4 - k);           % binomial PMF given a shift
PK = 0.6*b(0.1) + 0.4*b(0.3);      % partition theorem with weights 0.6, 0.4
fprintf('P_K(%d) = %.4g\\n', [k; PK])
fprintf('sum of P_K = %.4g\\n', sum(PK))
fprintf('N = %d samples\\n', N)
share = mean(K == k);              % share of samples at each value k
ok = max(abs(share - PK)) < 0.0068;      % 6 standard errors at the largest
s = {'FAIL', 'PASS'};              % the verdict as a word
fprintf('all five shares within 0.0068 of P_K: %s\\n', s{ok + 1})

bar(k, [PK; share]'), grid on
legend('P_K', 'share'), xlabel('k (defects)'), ylabel('probability')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# Defect count K of 4 items: day shift (0.6, p = 0.1) or night shift (0.4, p = 0.3)
rng = np.random.default_rng(1); N = 200000   # seed and number of samples
night = rng.random(N) < 0.4        # the shift, drawn once per sample
p = 0.1 + 0.2*night                # defect probability given the shift
K = (rng.random((N, 4)) < p[:, None]).sum(axis=1)   # 4 items, independent
k = np.arange(5); c = np.array([1, 4, 6, 4, 1])   # C(4, k)
b = lambda q: c * q**k * (1 - q)**(4 - k)    # binomial PMF given a shift
PK = 0.6*b(0.1) + 0.4*b(0.3)       # partition theorem with weights 0.6, 0.4
for v, q in zip(k, PK):
    print(f'P_K({v}) = {q:.4g}')
print(f'sum of P_K = {PK.sum():.4g}')
print(f'N = {N} samples')
share = np.array([np.mean(K == v) for v in k])   # share at each value k
ok = np.abs(share - PK).max() < 0.0068       # 6 standard errors at the largest
print(f'all five shares within 0.0068 of P_K: {"PASS" if ok else "FAIL"}')
plt.bar(k - 0.2, PK, 0.4, label='P_K'); plt.bar(k + 0.2, share, 0.4, label='share')
plt.grid(True); plt.legend(); plt.xlabel('k (defects)'); plt.ylabel('probability')
plt.show()`},

/* -------------------------------------------------------------- 7.2 ---- */
'cex-sim': {
  title:'Conditional means from the kept draws',
  what:'A packet length $X$ in kB has density $(x+2)/16$ on $(0,4)$, drawn as $-2+\\sqrt{4+32U}$. A gap $T$ is exponential with mean $8$ ms. The program keeps the draws with $X>2$ and those with $T>10$. The mean of each kept set is close to $E[X\\mid X>2]=\\tfrac{46}{15}$ and $E[T\\mid T>10]=18$.',
  try:'Keep the gaps with $T>20$ in place of $T>10$. Predict the mean of the kept gaps before you run it.',
  out:'E[X | X > 2] = 46/15 = 3.067 kB\nE[T | T > 10] = 10 + 8 = 18 ms\nN = 200000 draws of each\nmean of kept X within 0.010 of E[X | X > 2]: PASS\nmean of kept T within 0.21 of E[T | T > 10]: PASS',
  m:`% Conditional means from kept draws: a packet length X and a packet gap T
rng(1);  N = 200000;               % seed and number of draws
X = -2 + sqrt(4 + 32*rand(N, 1));  % recipe: density (x+2)/16 on (0,4)
T = -log(1 - rand(N, 1)) / (1/8);  % exponential gap, mean 8 ms
KX = X(X > 2);  KT = T(T > 10);    % keep the draws where each event holds
fprintf('E[X | X > 2] = 46/15 = %.4g kB\\n', 46/15)
fprintf('E[T | T > 10] = 10 + 8 = 18 ms\\n')
fprintf('N = %d draws of each\\n', N)
ok1 = abs(mean(KX) - 46/15) < 0.010;     % 6 standard errors, about 5N/8 kept
ok2 = abs(mean(KT) - 18) < 0.21;         % 6 standard errors, about 0.29N kept
s = {'FAIL', 'PASS'};              % the verdict as a word
fprintf('mean of kept X within 0.010 of E[X | X > 2]: %s\\n', s{ok1 + 1})
fprintf('mean of kept T within 0.21 of E[T | T > 10]: %s\\n', s{ok2 + 1})

histogram(KX, 40, 'Normalization', 'pdf'), hold on
x = linspace(2, 4, 101);  plot(x, (x + 2)/10, 'LineWidth', 1.5), hold off
grid on, xlabel('x (kB)'), ylabel('f_{X|B}(x)')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# Conditional means from kept draws: a packet length X and a packet gap T
rng = np.random.default_rng(1); N = 200000   # seed and number of draws
X = -2 + np.sqrt(4 + 32*rng.random(N))       # recipe: density (x+2)/16 on (0,4)
T = -np.log(1 - rng.random(N)) / (1/8)       # exponential gap, mean 8 ms
KX, KT = X[X > 2], T[T > 10]       # keep the draws where each event holds
print(f'E[X | X > 2] = 46/15 = {46/15:.4g} kB')
print('E[T | T > 10] = 10 + 8 = 18 ms')
print(f'N = {N} draws of each')
ok1 = abs(KX.mean() - 46/15) < 0.010         # 6 standard errors, about 5N/8 kept
ok2 = abs(KT.mean() - 18) < 0.21             # 6 standard errors, about 0.29N kept
print(f'mean of kept X within 0.010 of E[X | X > 2]: {"PASS" if ok1 else "FAIL"}')
print(f'mean of kept T within 0.21 of E[T | T > 10]: {"PASS" if ok2 else "FAIL"}')
plt.hist(KX, 40, density=True)
x = np.linspace(2, 4, 101); plt.plot(x, (x + 2)/10); plt.grid(True)
plt.xlabel('x (kB)'); plt.ylabel('f_X|B(x)')
plt.show()`},

'cex-var': {
  title:'A conditional variance larger than the variance',
  what:'$X$ is uniform on $(-3,3)$, so $\\operatorname{Var}[X]=3$. The program keeps the draws with $|X|>2$, which lie near both ends. Their variance is close to $\\operatorname{Var}[X\\mid B]=\\tfrac{19}3$, more than twice $3$.',
  try:'Keep the draws with $|X|<1$ in place of $|X|>2$. Predict whether the variance of the kept draws is above or below $3$.',
  out:'Var[X] = 3, P(B) = P(|X| > 2) = 1/3\nE[X | B] = 0, Var[X | B] = 19/3 = 6.333\nN = 200000 draws\nvariance of kept draws within 0.034 of Var[X | B]: PASS',
  m:`% Uniform X on (-3,3) given B = {|X| > 2}: the variance goes up
rng(1);  N = 200000;               % seed and number of draws
X = -3 + 6*rand(N, 1);             % uniform on (-3, 3)
K = X(abs(X) > 2);                 % keep the draws where B holds
v = mean(K.^2) - mean(K)^2;        % variance of the kept draws
fprintf('Var[X] = 3, P(B) = P(|X| > 2) = 1/3\\n')
fprintf('E[X | B] = 0, Var[X | B] = 19/3 = %.4g\\n', 19/3)
fprintf('N = %d draws\\n', N)
ok = abs(v - 19/3) < 0.034;        % 6 standard errors, about N/3 kept
s = {'FAIL', 'PASS'};              % the verdict as a word
fprintf('variance of kept draws within 0.034 of Var[X | B]: %s\\n', s{ok + 1})

histogram(K, 60, 'Normalization', 'pdf'), grid on
xlim([-3.2 3.2]), xlabel('x'), ylabel('f_{X|B}(x)')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# Uniform X on (-3,3) given B = {|X| > 2}: the variance goes up
rng = np.random.default_rng(1); N = 200000   # seed and number of draws
X = -3 + 6*rng.random(N)           # uniform on (-3, 3)
K = X[np.abs(X) > 2]               # keep the draws where B holds
v = np.mean(K**2) - np.mean(K)**2  # variance of the kept draws
print('Var[X] = 3, P(B) = P(|X| > 2) = 1/3')
print(f'E[X | B] = 0, Var[X | B] = 19/3 = {19/3:.4g}')
print(f'N = {N} draws')
ok = abs(v - 19/3) < 0.034         # 6 standard errors, about N/3 kept
print(f'variance of kept draws within 0.034 of Var[X | B]: {"PASS" if ok else "FAIL"}')

plt.hist(K, 60, density=True); plt.grid(True)
plt.xlim(-3.2, 3.2); plt.xlabel('x'); plt.ylabel('f_X|B(x)')
plt.show()`},

'cex-total': {
  title:'The mean defect count by weights',
  what:'Given the shift, $K$ is binomial with $4$ items, so $E[K\\mid\\text{day}]=0.4$ and $E[K\\mid\\text{night}]=1.2$. The program weights them by $P(\\text{day})=0.6$ and $P(\\text{night})=0.4$. It compares the result with the mean of the simulated mixture and prints the unweighted $0.8$ beside it.',
  try:'Make the night shift probability $0.2$ in place of $0.4$. Predict $E[K]$ before you run it.',
  out:'E[K | day] = 0.4, E[K | night] = 1.2\nE[K] = 0.6(0.4) + 0.4(1.2) = 0.72\nunweighted average (0.4 + 1.2)/2 = 0.8\nN = 200000 samples\nsample mean of K within 0.012 of E[K]: PASS',
  m:`% Mean defect count E[K] by weights from the two conditional means
rng(1);  N = 200000;               % seed and number of samples
m = [4*0.1, 4*0.3];  w = [0.6 0.4];   % E[K | shift] and P(shift)
EK = sum(m .* w);                  % E[K] = sum of E[K | B_i] P(B_i)
fprintf('E[K | day] = %.4g, E[K | night] = %.4g\\n', m)
fprintf('E[K] = 0.6(0.4) + 0.4(1.2) = %.4g\\n', EK)
fprintf('unweighted average (0.4 + 1.2)/2 = %.4g\\n', mean(m))
night = rand(N, 1) < 0.4;          % the shift, drawn once per sample
K = sum(rand(N, 4) < 0.1 + 0.2*night, 2);   % 4 items given the shift
fprintf('N = %d samples\\n', N)
ok = abs(mean(K) - EK) < 0.012;    % 6 standard errors
s = {'FAIL', 'PASS'};              % the verdict as a word
fprintf('sample mean of K within 0.012 of E[K]: %s\\n', s{ok + 1})

bar([m EK mean(m)]), grid on
xticklabels({'day', 'night', 'weighted', 'unweighted'}), ylabel('mean defects')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# Mean defect count E[K] by weights from the two conditional means
rng = np.random.default_rng(1); N = 200000   # seed and number of samples
m = np.array([4*0.1, 4*0.3]); w = np.array([0.6, 0.4])   # E[K | shift], P(shift)
EK = np.sum(m * w)                 # E[K] = sum of E[K | B_i] P(B_i)
print(f'E[K | day] = {m[0]:.4g}, E[K | night] = {m[1]:.4g}')
print(f'E[K] = 0.6(0.4) + 0.4(1.2) = {EK:.4g}')
print(f'unweighted average (0.4 + 1.2)/2 = {m.mean():.4g}')
night = rng.random(N) < 0.4        # the shift, drawn once per sample
K = (rng.random((N, 4)) < (0.1 + 0.2*night)[:, None]).sum(axis=1)
print(f'N = {N} samples')
ok = abs(K.mean() - EK) < 0.012    # 6 standard errors
print(f'sample mean of K within 0.012 of E[K]: {"PASS" if ok else "FAIL"}')

plt.bar(['day', 'night', 'weighted', 'unweighted'], [m[0], m[1], EK, m.mean()])
plt.grid(True); plt.ylabel('mean defects')
plt.show()`},

/* -------------------------------------------------------------- 7.3 ---- */
'cj-table': {
  title:'A joint table given $Y>X$',
  what:'Two linked counts have a joint PMF in fiftieths on $x,y\\in\\{1,2,3\\}$. The program keeps the cells of $B=\\{Y>X\\}$ and divides them by $P(B)$. It prints the conditional table and the mean and variance of $W=XY$ given $B$.',
  try:'Use $B=\\{Y\\ge X\\}$, which adds the three diagonal cells. Predict $P(B)$ before you run it.',
  out:'P(B) = 0.2\nP_X,Y|B at (1,2), (1,3), (2,3) = 0.4, 0.1, 0.5\nE[W | B] = 4.1, E[W^2 | B] = 20.5\nVar[W | B] = 3.69\nE[W] = E[XY] = 4.44, without the condition',
  m:`% Joint PMF of two counts, x down and y across, given B = {Y > X}
P = [10 4 1; 3 12 5; 1 4 10] / 50; % rows x = 1..3, columns y = 1..3
[y, x] = meshgrid(1:3, 1:3);       % y and x of every cell
B = y > x;                         % the cells where B holds
PB = sum(P(B));                    % P(B), the total of the kept cells
C = P .* B / PB;                   % the cut table divided by P(B)
W = x .* y;                        % W = XY in every cell
EW = sum(W(:) .* C(:));  EW2 = sum(W(:).^2 .* C(:));   % moments given B
fprintf('P(B) = %.4g\\n', PB)
fprintf('P_X,Y|B at (1,2), (1,3), (2,3) = %.4g, %.4g, %.4g\\n', C(1,2), C(1,3), C(2,3))
fprintf('E[W | B] = %.4g, E[W^2 | B] = %.4g\\n', EW, EW2)
fprintf('Var[W | B] = %.4g\\n', EW2 - EW^2)
fprintf('E[W] = E[XY] = %.4g, without the condition\\n', sum(W(:) .* P(:)))

imagesc(1:3, 1:3, C), colorbar, axis square
xlabel('y'), ylabel('x'), title('P_{X,Y|B}(x,y)')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# Joint PMF of two counts, x down and y across, given B = {Y > X}
P = np.array([[10, 4, 1], [3, 12, 5], [1, 4, 10]]) / 50   # rows x = 1..3
x, y = np.meshgrid(np.arange(1, 4), np.arange(1, 4), indexing='ij')
B = y > x                          # the cells where B holds
PB = P[B].sum()                    # P(B), the total of the kept cells
C = P * B / PB                     # the cut table divided by P(B)
W = x * y                          # W = XY in every cell
EW, EW2 = np.sum(W * C), np.sum(W**2 * C)    # moments given B
print(f'P(B) = {PB:.4g}')
print(f'P_X,Y|B at (1,2), (1,3), (2,3) = {C[0,1]:.4g}, {C[0,2]:.4g}, {C[1,2]:.4g}')
print(f'E[W | B] = {EW:.4g}, E[W^2 | B] = {EW2:.4g}')
print(f'Var[W | B] = {EW2 - EW**2:.4g}')
print(f'E[W] = E[XY] = {np.sum(W * P):.4g}, without the condition')

plt.imshow(C, extent=[0.5, 3.5, 3.5, 0.5]); plt.colorbar()
plt.xlabel('y'); plt.ylabel('x'); plt.title('P_X,Y|B(x,y)')
plt.show()`},

'cj-sim': {
  title:'The density $xy/4$ given $X+Y>2$',
  what:'$X$ and $Y$ are independent, each with density $x/2$ on $(0,2)$, drawn as $2\\sqrt U$. Together they have the density $xy/4$. The program keeps the pairs with $X+Y>2$. The kept fraction is close to $P(B)=\\tfrac56$, and the mean of $XY$ over the kept pairs is close to $E[XY\\mid B]=\\tfrac{152}{75}$.',
  try:'Use $B=\\{X+Y>3\\}$. Predict whether the kept fraction is above or below one half.',
  out:'P(B) = 5/6 = 0.8333\nE[XY | B] = 152/75 = 2.027\nN = 200000 pairs\nkept fraction within 0.0051 of P(B): PASS\nmean of XY over kept pairs within 0.012 of E[XY | B]: PASS',
  m:`% Density xy/4 on [0,2]^2 given B = {X + Y > 2}
rng(1);  N = 200000;               % seed and number of pairs
X = 2*sqrt(rand(N, 1));            % recipe: density x/2 on (0,2)
Y = 2*sqrt(rand(N, 1));            % independent, the same density
B = X + Y > 2;                     % the pairs where B holds
W = X(B) .* Y(B);                  % XY over the kept pairs
fprintf('P(B) = 5/6 = %.4g\\n', 5/6)
fprintf('E[XY | B] = 152/75 = %.4g\\n', 152/75)
fprintf('N = %d pairs\\n', N)
ok1 = abs(mean(B) - 5/6) < 0.0051;       % 6 standard errors
ok2 = abs(mean(W) - 152/75) < 0.012;     % 6 standard errors, about 5N/6 kept
s = {'FAIL', 'PASS'};              % the verdict as a word
fprintf('kept fraction within 0.0051 of P(B): %s\\n', s{ok1 + 1})
fprintf('mean of XY over kept pairs within 0.012 of E[XY | B]: %s\\n', s{ok2 + 1})

k = 1:3000;                        % the first 3000 pairs, kept ones coloured
plot(X(k(~B(k))), Y(k(~B(k))), '.', X(k(B(k))), Y(k(B(k))), '.')
axis([0 2 0 2]), axis square, grid on, xlabel('x'), ylabel('y')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# Density xy/4 on [0,2]^2 given B = {X + Y > 2}
rng = np.random.default_rng(1); N = 200000   # seed and number of pairs
X = 2*np.sqrt(rng.random(N))       # recipe: density x/2 on (0,2)
Y = 2*np.sqrt(rng.random(N))       # independent, the same density
B = X + Y > 2                      # the pairs where B holds
W = X[B] * Y[B]                    # XY over the kept pairs
print(f'P(B) = 5/6 = {5/6:.4g}')
print(f'E[XY | B] = 152/75 = {152/75:.4g}')
print(f'N = {N} pairs')
ok1 = abs(B.mean() - 5/6) < 0.0051           # 6 standard errors
ok2 = abs(W.mean() - 152/75) < 0.012         # 6 standard errors, about 5N/6 kept
print(f'kept fraction within 0.0051 of P(B): {"PASS" if ok1 else "FAIL"}')
print(f'mean of XY over kept pairs within 0.012 of E[XY | B]: {"PASS" if ok2 else "FAIL"}')
b = B[:3000]                       # the first 3000 pairs, kept ones coloured
plt.plot(X[:3000][~b], Y[:3000][~b], '.', X[:3000][b], Y[:3000][b], '.')
plt.axis([0, 2, 0, 2]); plt.gca().set_aspect('equal'); plt.grid(True)
plt.xlabel('x'); plt.ylabel('y')
plt.show()`},

'cj-dep': {
  title:'An event that makes independent variables dependent',
  what:'Under $xy/4$ on $[0,2]^2$ the variables $X$ and $Y$ are independent. Given $B=\\{X+Y>2\\}$, a small $X$ forces a large $Y$. The program computes the covariance of the kept pairs, which is close to $\\operatorname{Cov}(X,Y\\mid B)=-\\tfrac{88}{1875}$, not $0$.',
  try:'Use $B=\\{X>1\\}$, an event written through $X$ alone. Predict the covariance of the kept pairs.',
  out:'E[X | B] = E[Y | B] = 36/25 = 1.44\nE[X | B] E[Y | B] = 2.074, E[XY | B] = 2.027\nCov(X, Y | B) = -88/1875 = -0.04693\nN = 200000 pairs\nkept-pair covariance within 0.0030: PASS',
  m:`% Independent X and Y (density xy/4 on [0,2]^2) given B = {X + Y > 2}
rng(1);  N = 200000;               % seed and number of pairs
X = 2*sqrt(rand(N, 1));            % recipe: density x/2 on (0,2)
Y = 2*sqrt(rand(N, 1));            % independent, the same density
B = X + Y > 2;  a = X(B);  b = Y(B);     % the kept pairs
c = mean(a .* b) - mean(a)*mean(b);      % covariance of the kept pairs
fprintf('E[X | B] = E[Y | B] = 36/25 = %.4g\\n', 36/25)
fprintf('E[X | B] E[Y | B] = %.4g, E[XY | B] = %.4g\\n', (36/25)^2, 152/75)
fprintf('Cov(X, Y | B) = -88/1875 = %.4g\\n', -88/1875)
fprintf('N = %d pairs\\n', N)
ok = abs(c - (-88/1875)) < 0.0030; % 6 standard errors
s = {'FAIL', 'PASS'};              % the verdict as a word
fprintf('kept-pair covariance within 0.0030: %s\\n', s{ok + 1})

plot(a(1:3000), b(1:3000), '.'), hold on
plot([0 2], [2 0], 'LineWidth', 1.5), hold off   % the edge x + y = 2
axis([0 2 0 2]), axis square, grid on, xlabel('x'), ylabel('y')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# Independent X and Y (density xy/4 on [0,2]^2) given B = {X + Y > 2}
rng = np.random.default_rng(1); N = 200000   # seed and number of pairs
X = 2*np.sqrt(rng.random(N))       # recipe: density x/2 on (0,2)
Y = 2*np.sqrt(rng.random(N))       # independent, the same density
B = X + Y > 2; a, b = X[B], Y[B]   # the kept pairs
c = np.mean(a * b) - a.mean()*b.mean()       # covariance of the kept pairs
print(f'E[X | B] = E[Y | B] = 36/25 = {36/25:.4g}')
print(f'E[X | B] E[Y | B] = {(36/25)**2:.4g}, E[XY | B] = {152/75:.4g}')
print(f'Cov(X, Y | B) = -88/1875 = {-88/1875:.4g}')
print(f'N = {N} pairs')
ok = abs(c - (-88/1875)) < 0.0030  # 6 standard errors
print(f'kept-pair covariance within 0.0030: {"PASS" if ok else "FAIL"}')

plt.plot(a[:3000], b[:3000], '.')
plt.plot([0, 2], [2, 0])           # the edge x + y = 2
plt.axis([0, 2, 0, 2]); plt.gca().set_aspect('equal'); plt.grid(True)
plt.xlabel('x'); plt.ylabel('y')
plt.show()`},

/* -------------------------------------------------------------- 7.4 ---- */
'crv-slice': {
  title:'A slice divided by its area',
  what:'The joint density is $\\tfrac45(1+xy)$ on the unit square. At $y=\\tfrac14$ the slice has area $f_Y(\\tfrac14)=0.9$, found by trapz. Dividing the slice by $0.9$ gives $f_{X|Y}(x\\mid\\tfrac14)=(2x+8)/9$, whose area is $1$.',
  try:'Slice at $y=1$ in place of $y=\\tfrac14$. Predict the area of the slice and $f_{X|Y}(0.5\\mid1)$.',
  out:'area of the slice = f_Y(1/4) = 0.9\narea after the division = 1\nf_X|Y(0.5 | 1/4) = 1, (2x + 8)/9 at x = 0.5 is 1\nP(X > 0.5 | Y = 1/4) = 0.5278',
  m:`% Joint density (4/5)(1 + xy) on the unit square, sliced at y = 1/4
y = 1/4;  x = linspace(0, 1, 2001);      % the slice position and an x grid
s = 4/5*(1 + x*y);                 % the slice f_X,Y(x, 1/4)
fY = trapz(x, s);                  % its area is f_Y(1/4)
c = s / fY;                        % f_X|Y(x | 1/4) = slice / area
fprintf('area of the slice = f_Y(1/4) = %.4g\\n', fY)
fprintf('area after the division = %.4g\\n', trapz(x, c))
fprintf('f_X|Y(0.5 | 1/4) = %.4g, (2x + 8)/9 at x = 0.5 is %.4g\\n', c(1001), (2*0.5 + 8)/9)
h = x >= 0.5;                      % the part of the slice with x > 0.5
fprintf('P(X > 0.5 | Y = 1/4) = %.4g\\n', trapz(x(h), c(h)))

plot(x, s, x, c, 'LineWidth', 1.5), grid on, axis([0 1 0 1.2])
legend('slice f_{X,Y}(x, 1/4)', 'f_{X|Y}(x | 1/4)', 'Location', 'southeast')
xlabel('x')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# Joint density (4/5)(1 + xy) on the unit square, sliced at y = 1/4
y = 1/4; x = np.linspace(0, 1, 2001)         # the slice position and an x grid
s = 4/5*(1 + x*y)                  # the slice f_X,Y(x, 1/4)
fY = np.trapezoid(s, x)            # its area is f_Y(1/4)
c = s / fY                         # f_X|Y(x | 1/4) = slice / area
print(f'area of the slice = f_Y(1/4) = {fY:.4g}')
print(f'area after the division = {np.trapezoid(c, x):.4g}')
print(f'f_X|Y(0.5 | 1/4) = {c[1000]:.4g}, (2x + 8)/9 at x = 0.5 is {(2*0.5 + 8)/9:.4g}')
h = x >= 0.5                       # the part of the slice with x > 0.5
print(f'P(X > 0.5 | Y = 1/4) = {np.trapezoid(c[h], x[h]):.4g}')

plt.plot(x, s, label='slice f_X,Y(x, 1/4)'); plt.plot(x, c, label='f_X|Y(x | 1/4)')
plt.grid(True); plt.axis([0, 1, 0, 1.2]); plt.legend(loc='lower right')
plt.xlabel('x')
plt.show()`},

'crv-sim': {
  title:'The second failure given the first',
  what:'Two machines have independent exponential lifetimes with mean $6$ h. $X$ is the first failure and $Y$ the second. The program keeps the pairs with $X$ in the thin slab $(3.5,4.5)$ around $x=4$. Among them, the share with $Y>X+6$ is close to $e^{-1}$, the same for every $x$.',
  try:'Move the slab to $(7.5,8.5)$. Predict the share with $Y>X+6$ before you run it.',
  out:'P(Y > x + 6 | X = x) = e^-1 = 0.3679 for every x\nslab 3.5 < X < 4.5 keeps about 35309 of N = 400000 pairs\nshare of kept pairs with Y > X + 6 within 0.016 of e^-1: PASS',
  m:`% Two machines, lifetimes exponential with mean 6 h: X first failure, Y second
rng(1);  N = 400000;               % seed and number of pairs of machines
A = -log(1 - rand(N, 1)) / (1/6);  % recipe: exponential of rate 1/6
C = -log(1 - rand(N, 1)) / (1/6);  % the other machine
X = min(A, C);  Y = max(A, C);     % first and second failure
k = X > 3.5 & X < 4.5;             % keep the pairs in the slab around x = 4
P = exp(-1);                       % P(Y > x + 6 | X = x), the same for every x
fprintf('P(Y > x + 6 | X = x) = e^-1 = %.4g for every x\\n', P)
n = N*(exp(-3.5/3) - exp(-4.5/3)); % expected kept count, f_X(x) = e^(-x/3)/3
fprintf('slab 3.5 < X < 4.5 keeps about %.0f of N = %d pairs\\n', n, N)
ok = abs(mean(Y(k) > X(k) + 6) - P) < 0.016;   % 6 standard errors
s = {'FAIL', 'PASS'};              % the verdict as a word
fprintf('share of kept pairs with Y > X + 6 within 0.016 of e^-1: %s\\n', s{ok + 1})

histogram(Y(k) - X(k), 60, 'Normalization', 'pdf'), hold on
t = linspace(0, 40, 201);  plot(t, exp(-t/6)/6, 'LineWidth', 1.5), hold off
grid on, xlabel('y - x (h)'), ylabel('density given the slab')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# Two machines, lifetimes exponential with mean 6 h: X first failure, Y second
rng = np.random.default_rng(1); N = 400000   # seed and number of pairs
A = -np.log(1 - rng.random(N)) / (1/6)       # recipe: exponential of rate 1/6
C = -np.log(1 - rng.random(N)) / (1/6)       # the other machine
X, Y = np.minimum(A, C), np.maximum(A, C)    # first and second failure
k = (X > 3.5) & (X < 4.5)          # keep the pairs in the slab around x = 4
P = np.exp(-1)                     # P(Y > x + 6 | X = x), the same for every x
print(f'P(Y > x + 6 | X = x) = e^-1 = {P:.4g} for every x')
n = N*(np.exp(-3.5/3) - np.exp(-4.5/3))      # expected kept count
print(f'slab 3.5 < X < 4.5 keeps about {n:.0f} of N = {N} pairs')
ok = abs(np.mean(Y[k] > X[k] + 6) - P) < 0.016   # 6 standard errors
v = 'PASS' if ok else 'FAIL'       # the verdict as a word
print(f'share of kept pairs with Y > X + 6 within 0.016 of e^-1: {v}')
plt.hist(Y[k] - X[k], 60, density=True)
t = np.linspace(0, 40, 201); plt.plot(t, np.exp(-t/6)/6); plt.grid(True)
plt.xlabel('y - x (h)'); plt.ylabel('density given the slab')
plt.show()`},

'crv-signal': {
  title:'The signal given a noisy reading',
  what:'A signal $X$ is uniform on $(0,4)$ and an independent noise $N$ is uniform on $(0,2)$. The reading is $W=X+N$. Given $W=3$, $X$ is uniform on $(1,3)$. The program keeps the draws with $W$ in the slab $(2.9,3.1)$, where $f_W=\\tfrac14$ is flat. The share with $X<2$ is close to $\\tfrac12$.',
  try:'Use the slab $(0.9,1.1)$ around $W=1$. Predict the interval for $X$ and the share with $X<0.5$.',
  out:'given W = 3, X is uniform on (1, 3): P(X < 2 | W = 3) = 0.5\nabout 20000 of n = 400000 kept, since f_W = 1/4 there\nkept share with X < 2 within 0.022: PASS',
  m:`% Signal X uniform on (0,4), noise N uniform on (0,2), reading W = X + N
rng(1);  n = 400000;               % seed and number of readings
X = 4*rand(n, 1);                  % the signal
N = 2*rand(n, 1);                  % the noise, independent of X
W = X + N;                         % the reading
k = W > 2.9 & W < 3.1;             % keep the draws in the slab around w = 3
fprintf('given W = 3, X is uniform on (1, 3): P(X < 2 | W = 3) = %.4g\\n', 0.5)
fprintf('about %.0f of n = %d kept, since f_W = 1/4 there\\n', n*0.2/4, n)
ok = abs(mean(X(k) < 2) - 0.5) < 0.022;  % 6 standard errors
s = {'FAIL', 'PASS'};              % the verdict as a word
fprintf('kept share with X < 2 within 0.022: %s\\n', s{ok + 1})

histogram(X(k), 40, 'Normalization', 'pdf'), hold on
plot([1 3], [0.5 0.5], 'LineWidth', 1.5), hold off   % f_X|W(x | 3) = 1/2
grid on, xlim([0 4]), xlabel('x'), ylabel('f_{X|W}(x | 3)')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# Signal X uniform on (0,4), noise N uniform on (0,2), reading W = X + N
rng = np.random.default_rng(1); n = 400000   # seed and number of readings
X = 4*rng.random(n)                # the signal
N = 2*rng.random(n)                # the noise, independent of X
W = X + N                          # the reading
k = (W > 2.9) & (W < 3.1)          # keep the draws in the slab around w = 3
print(f'given W = 3, X is uniform on (1, 3): P(X < 2 | W = 3) = {0.5:.4g}')
print(f'about {n*0.2/4:.0f} of n = {n} kept, since f_W = 1/4 there')
ok = abs(np.mean(X[k] < 2) - 0.5) < 0.022    # 6 standard errors
print(f'kept share with X < 2 within 0.022: {"PASS" if ok else "FAIL"}')

plt.hist(X[k], 40, density=True)
plt.plot([1, 3], [0.5, 0.5])       # f_X|W(x | 3) = 1/2 on (1, 3)
plt.grid(True); plt.xlim(0, 4); plt.xlabel('x'); plt.ylabel('f_X|W(x | 3)')
plt.show()`},

/* -------------------------------------------------------------- 7.5 ---- */
'cit-table': {
  title:'Conditional means from a joint table',
  what:'The joint table of two linked counts gives $E[X\\mid Y=y]$ for $y=1,2,3$, one number for each column. The program weights them by $P_Y(y)$ and recovers $E[X]=2$. The unweighted average of the three is not $E[X]$.',
  try:'Move $\\tfrac{5}{50}$ from the cell $(3,3)$ to the cell $(1,3)$. Predict which of the three conditional means changes, then run it.',
  out:'P_Y = 0.28, 0.4, 0.32\nE[X | Y = y] = 1.357, 2, 2.562\nweighted: sum of E[X | Y = y] P_Y(y) = 2\nE[X] from P_X directly = 2\nunweighted average of the three = 1.973',
  m:`% E[X | Y = y] from the joint table, then weighted back with P_Y
P = [10 4 1; 3 12 5; 1 4 10] / 50; % rows x = 1..3, columns y = 1..3
x = (1:3)';                        % the values of X, down the rows
PY = sum(P, 1);                    % column totals: P_Y(1), P_Y(2), P_Y(3)
g = sum(x .* P, 1) ./ PY;          % E[X | Y = y], one value per column
fprintf('P_Y = %.4g, %.4g, %.4g\\n', PY)
fprintf('E[X | Y = y] = %.4g, %.4g, %.4g\\n', g)
fprintf('weighted: sum of E[X | Y = y] P_Y(y) = %.4g\\n', sum(g .* PY))
fprintf('E[X] from P_X directly = %.4g\\n', sum(x .* sum(P, 2)))
fprintf('unweighted average of the three = %.4g\\n', mean(g))

bar(1:3, PY, 0.4), hold on        % the weights P_Y(y)
plot(1:3, g, 'o-', 'LineWidth', 1.5), hold off, grid on
legend('P_Y(y)', 'E[X | Y = y]', 'Location', 'northwest'), xlabel('y')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# E[X | Y = y] from the joint table, then weighted back with P_Y
P = np.array([[10, 4, 1], [3, 12, 5], [1, 4, 10]]) / 50   # rows x = 1..3
x = np.arange(1, 4)[:, None]       # the values of X, down the rows
PY = P.sum(axis=0)                 # column totals: P_Y(1), P_Y(2), P_Y(3)
g = (x * P).sum(axis=0) / PY       # E[X | Y = y], one value per column
print('P_Y = ' + ', '.join(f'{v:.4g}' for v in PY))
print('E[X | Y = y] = ' + ', '.join(f'{v:.4g}' for v in g))
print(f'weighted: sum of E[X | Y = y] P_Y(y) = {np.sum(g * PY):.4g}')
print(f'E[X] from P_X directly = {np.sum(x * P.sum(axis=1, keepdims=True)):.4g}')
print(f'unweighted average of the three = {g.mean():.4g}')

y = np.arange(1, 4)
plt.bar(y, PY, 0.4, label='P_Y(y)')          # the weights P_Y(y)
plt.plot(y, g, 'o-', label='E[X | Y = y]'); plt.grid(True)
plt.legend(loc='upper left'); plt.xlabel('y')
plt.show()`},

'cit-sim': {
  title:'A random rate',
  what:'A rate $Y$ is uniform on $(1,3)$, and given $Y=y$ the time $X$ is exponential of rate $y$, so $E[X\\mid Y=y]=1/y$. Iterated expectation gives $E[X]=E[1/Y]=\\tfrac12\\ln3$. The program checks it by simulation and prints $1/E[Y]=0.5$ beside it.',
  try:'Make $Y$ uniform on $(1,5)$. Predict whether $E[X]$ is above or below $1/E[Y]=\\tfrac13$, then run it.',
  out:'E[X | Y = y] = 1/y, so E[X] = E[1/Y] = (1/2) ln 3 = 0.5493\n1/E[Y] = 0.5, which is not E[X]\nN = 200000 draws\nsample mean of X within 0.0082 of E[X]: PASS',
  m:`% Random rate: Y uniform on (1,3); given Y = y, X is exponential of rate y
rng(1);  N = 200000;               % seed and number of draws
Y = 1 + 2*rand(N, 1);              % the rate, uniform on (1, 3)
X = -log(1 - rand(N, 1)) ./ Y;     % recipe with rate y for each draw
EX = log(3)/2;                     % E[E[X | Y]] = E[1/Y] = (1/2) ln 3
fprintf('E[X | Y = y] = 1/y, so E[X] = E[1/Y] = (1/2) ln 3 = %.4g\\n', EX)
fprintf('1/E[Y] = %.4g, which is not E[X]\\n', 1/2)
fprintf('N = %d draws\\n', N)
ok = abs(mean(X) - EX) < 0.0082;   % 6 standard errors
s = {'FAIL', 'PASS'};              % the verdict as a word
fprintf('sample mean of X within 0.0082 of E[X]: %s\\n', s{ok + 1})

y = linspace(1, 3, 101);           % the curve E[X | Y = y] = 1/y
plot(y, 1./y, 'LineWidth', 1.5), hold on
plot([1 3], [EX EX], '--', [1 3], [0.5 0.5], ':'), hold off, grid on
legend('E[X | Y = y]', 'E[X]', '1/E[Y]'), xlabel('y')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# Random rate: Y uniform on (1,3); given Y = y, X is exponential of rate y
rng = np.random.default_rng(1); N = 200000   # seed and number of draws
Y = 1 + 2*rng.random(N)            # the rate, uniform on (1, 3)
X = -np.log(1 - rng.random(N)) / Y # recipe with rate y for each draw
EX = np.log(3)/2                   # E[E[X | Y]] = E[1/Y] = (1/2) ln 3
print(f'E[X | Y = y] = 1/y, so E[X] = E[1/Y] = (1/2) ln 3 = {EX:.4g}')
print(f'1/E[Y] = {1/2:.4g}, which is not E[X]')
print(f'N = {N} draws')
ok = abs(X.mean() - EX) < 0.0082   # 6 standard errors
print(f'sample mean of X within 0.0082 of E[X]: {"PASS" if ok else "FAIL"}')

y = np.linspace(1, 3, 101)         # the curve E[X | Y = y] = 1/y
plt.plot(y, 1/y, label='E[X | Y = y]')
plt.plot([1, 3], [EX, EX], '--', label='E[X]'); plt.plot([1, 3], [0.5, 0.5], ':', label='1/E[Y]')
plt.grid(True); plt.legend(); plt.xlabel('y')
plt.show()`},

'cit-curve': {
  title:'The second failure weighted back',
  what:'For the two machines with mean $6$ h, $E[Y\\mid X=x]=x+6$ and $f_X(x)=\\tfrac13e^{-x/3}$. The program finds $E[Y]=\\int(x+6)f_X(x)\\,dx$ by trapz. It then reads $E[Y\\mid X=4]$ as the mean of $Y$ over the pairs with $X$ in the slab $(3.5,4.5)$.',
  try:'Move the slab to $(1.5,2.5)$. Predict the mean of $Y$ over the kept pairs before you run it.',
  out:'E[Y] by trapz = 9 h\nE[Y | X = 4] = 4 + 6 = 10 h\nN = 400000 pairs, slab 3.5 < X < 4.5\nslab mean of Y within 0.23: PASS',
  m:`% Two machines, mean 6 h: E[Y | X = x] = x + 6 weighted by f_X(x)
x = linspace(0, 120, 24001);       % a grid far into the tail of X
fX = exp(-x/3)/3;                  % the first failure has rate 1/3
fprintf('E[Y] by trapz = %.4g h\\n', trapz(x, (x + 6).*fX))   % integral of (x + 6) f_X(x)
rng(1);  N = 400000;               % seed and number of pairs of machines
A = -log(1 - rand(N, 1)) / (1/6);  % recipe: exponential of rate 1/6
C = -log(1 - rand(N, 1)) / (1/6);  % the other machine
X = min(A, C);  Y = max(A, C);     % first and second failure
k = X > 3.5 & X < 4.5;             % keep the pairs in the slab around x = 4
fprintf('E[Y | X = 4] = 4 + 6 = 10 h\\n')
fprintf('N = %d pairs, slab 3.5 < X < 4.5\\n', N)
ok = abs(mean(Y(k)) - 10) < 0.23;  % 6 standard errors plus the slab bias
s = {'FAIL', 'PASS'};              % the verdict as a word
fprintf('slab mean of Y within 0.23: %s\\n', s{ok + 1})

v = x <= 24;                       % the curve and the density below it
plot(x(v), x(v) + 6, x(v), 30*fX(v), 'LineWidth', 1.5), grid on
legend('E[Y | X = x]', '30 f_X(x)', 'Location', 'northwest'), xlabel('x (h)')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# Two machines, mean 6 h: E[Y | X = x] = x + 6 weighted by f_X(x)
x = np.linspace(0, 120, 24001)     # a grid far into the tail of X
fX = np.exp(-x/3)/3                # the first failure has rate 1/3
print(f'E[Y] by trapz = {np.trapezoid((x + 6)*fX, x):.4g} h')   # integral of (x + 6) f_X(x)
rng = np.random.default_rng(1); N = 400000   # seed and number of pairs
A = -np.log(1 - rng.random(N)) / (1/6)       # recipe: exponential of rate 1/6
C = -np.log(1 - rng.random(N)) / (1/6)       # the other machine
X, Y = np.minimum(A, C), np.maximum(A, C)    # first and second failure
k = (X > 3.5) & (X < 4.5)          # keep the pairs in the slab around x = 4
print('E[Y | X = 4] = 4 + 6 = 10 h')
print(f'N = {N} pairs, slab 3.5 < X < 4.5')
ok = abs(Y[k].mean() - 10) < 0.23  # 6 standard errors plus the slab bias
print(f'slab mean of Y within 0.23: {"PASS" if ok else "FAIL"}')
v = x <= 24                        # the curve and the density below it
plt.plot(x[v], x[v] + 6, label='E[Y | X = x]'); plt.plot(x[v], 30*fX[v], label='30 f_X(x)')
plt.grid(True); plt.legend(loc='upper left'); plt.xlabel('x (h)')
plt.show()`}

};
