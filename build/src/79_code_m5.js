/* ==========================================================================
   Code for Module 5: programs in MATLAB and Python
   One entry a program, keyed by a short name. Each program draws one figure
   and prints the numbers the section computes, with the same wording in both
   languages, so `out` is one text for both. MATLAB uses no toolbox; Python
   uses NumPy and Matplotlib only. Integrals use trapz (MATLAB) and
   np.trapezoid (Python), with inner limits that follow the outer variable.
   Means of products are written out, with no covariance routine. A program
   that simulates prints the theoretical value and a verdict with a stated
   tolerance, because the two languages draw different random numbers. Each
   tolerance is at least six standard errors wide. `title`, `what` and `try`
   are student text and go through md(); the code is plain text. Each section
   closes with a code page (`CODE_BANKS_M5`) that pages through its programs.
   A joint PMF table has x in the rows and y in the columns.
   verify/code_check.py runs every entry in both languages and compares what
   it prints with `out`.
   ========================================================================== */
const CODE_BANKS_M5 = {
  'm5-code-jcdf':   ['jcdf-corner', 'jcdf-sim', 'jcdf-check'],
  'm5-code-jpmf':   ['jpmf-table', 'jpmf-events', 'jpmf-sim'],
  'm5-code-margin': ['marg-sums', 'marg-const', 'marg-same'],
  'm5-code-jpdf':   ['jpdf-norm', 'jpdf-region', 'jpdf-disc'],
  'm5-code-mpdf':   ['mpdf-slice', 'mpdf-curve', 'mpdf-area'],
  'm5-code-indep':  ['indep-product', 'indep-support', 'indep-life'],
  'm5-code-eg':     ['eg2-trip', 'eg2-linear', 'eg2-varsum'],
  'm5-code-cov':    ['cov-table', 'cov-noise', 'cov-circle']
};

const CODE_M5 = {

/* -------------------------------------------------------------- 5.1 ---- */
'jcdf-corner': {
  title:'A rectangle from four corners',
  what:'Two waiting times in minutes have $F_{X,Y}(x,y)=(1-e^{-x/2})(1-e^{-y/3})$ for $x,y\\ge0$. The program combines the four corner values of $(2,4]\\times(3,6]$ with signs $+,-,-,+$. It also prints $F_{X,Y}(4,6)-F_{X,Y}(2,3)$, which is not the rectangle probability.',
  try:'Widen the rectangle to $(1,4]\\times(3,6]$. Predict whether the probability grows, then run it.',
  out:'F(4,6) = 0.7476\nF(4,3) = 0.5466\nF(2,6) = 0.5466\nF(2,3) = 0.3996\nP(2 < X <= 4, 3 < Y <= 6) = 0.05408\nF(4,6) - F(2,3) = 0.3481, not the rectangle',
  m:`% Rectangle probability from four values of a joint CDF, times in minutes
F = @(x,y) (1 - exp(-max(x,0)/2)) .* (1 - exp(-max(y,0)/3));
x1 = 2;  x2 = 4;                   % edges of the rectangle in x
y1 = 3;  y2 = 6;                   % edges of the rectangle in y
cx = [x2 x2 x1 x1];  cy = [y2 y1 y2 y1];   % the four corners
fprintf('F(%g,%g) = %.4g\\n', [cx; cy; F(cx,cy)])
P = F(x2,y2) - F(x2,y1) - F(x1,y2) + F(x1,y1);   % signs + - - +
fprintf('P(%g < X <= %g, %g < Y <= %g) = %.4g\\n', x1, x2, y1, y2, P)
D = F(x2,y2) - F(x1,y1);           % two corners only
fprintf('F(%g,%g) - F(%g,%g) = %.4g, not the rectangle\\n', x2, y2, x1, y1, D)

x = linspace(0, 8, 401);           % F along the two horizontal edges
plot(x, F(x,y1), x, F(x,y2), cx, F(cx,cy), 'ko', 'LineWidth', 1.3), grid on
xlabel('x (min)'), ylabel('F(x,y)')
legend('y = 3', 'y = 6', 'corners', 'Location', 'southeast')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# Rectangle probability from four values of a joint CDF, times in minutes
F = lambda x, y: (1 - np.exp(-np.maximum(x, 0)/2)) * (1 - np.exp(-np.maximum(y, 0)/3))
x1, x2 = 2, 4                      # edges of the rectangle in x
y1, y2 = 3, 6                      # edges of the rectangle in y
cx, cy = [x2, x2, x1, x1], [y2, y1, y2, y1]   # the four corners
for a, b in zip(cx, cy):
    print(f'F({a},{b}) = {F(a, b):.4g}')
P = F(x2, y2) - F(x2, y1) - F(x1, y2) + F(x1, y1)   # signs + - - +
print(f'P({x1} < X <= {x2}, {y1} < Y <= {y2}) = {P:.4g}')
D = F(x2, y2) - F(x1, y1)          # two corners only
print(f'F({x2},{y2}) - F({x1},{y1}) = {D:.4g}, not the rectangle')

x = np.linspace(0, 8, 401)         # F along the two horizontal edges
plt.plot(x, F(x, y1), label='y = 3'); plt.plot(x, F(x, y2), label='y = 6')
plt.plot(cx, F(np.array(cx), np.array(cy)), 'ko', label='corners')
plt.grid(True); plt.xlabel('x (min)'); plt.ylabel('F(x,y)'); plt.legend()
plt.show()`},

'jcdf-sim': {
  title:'Waiting times by simulation',
  what:'The recipe $X=-2\\ln U$, $Y=-3\\ln V$ turns two separate random numbers $U,V$ in $(0,1)$ into waiting times. This pair has the joint CDF $(1-e^{-x/2})(1-e^{-y/3})$. The program draws $N$ pairs and compares the share with $X\\le4$, $Y\\le3$ with $F_{X,Y}(4,3)$.',
  try:'Count the pairs in $(2,4]\\times(3,6]$ in place of the quadrant. Predict the share, and set F to that value.',
  out:'F(4,3) = 0.5466\nN = 100000 pairs\nshare is within 0.01 of F(4,3): true',
  m:`% Waiting times from two separate random numbers, checked against F(4,3)
rng(1);  N = 100000;               % seed and number of pairs
U = rand(N, 1);  V = rand(N, 1);   % two random numbers for each pair
X = -2*log(U);  Y = -3*log(V);     % waiting times in minutes
F = (1 - exp(-4/2)) * (1 - exp(-3/3));     % joint CDF at (4, 3)
share = mean(X <= 4 & Y <= 3);     % share of pairs in the quadrant
fprintf('F(4,3) = %.4g\\n', F)
fprintf('N = %d pairs\\n', N)
ok = abs(share - F) < 0.01;        % more than 6 standard errors
fprintf('share is within 0.01 of F(4,3): %s\\n', mat2str(ok))

plot(X(1:2000), Y(1:2000), '.'), hold on   % the first 2000 pairs
plot([0 4 4], [3 3 0], 'k', 'LineWidth', 1.3), hold off
axis([0 12 0 12]), grid on, xlabel('x (min)'), ylabel('y (min)')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# Waiting times from two separate random numbers, checked against F(4,3)
rng = np.random.default_rng(1); N = 100000   # seed and number of pairs
U = 1 - rng.random(N)              # two random numbers in (0, 1]
V = 1 - rng.random(N)              # for each pair
X, Y = -2*np.log(U), -3*np.log(V)  # waiting times in minutes
F = (1 - np.exp(-4/2)) * (1 - np.exp(-3/3))  # joint CDF at (4, 3)
share = np.mean((X <= 4) & (Y <= 3))         # share of pairs in the quadrant
print(f'F(4,3) = {F:.4g}')
print(f'N = {N} pairs')
ok = abs(share - F) < 0.01         # more than 6 standard errors
print(f'share is within 0.01 of F(4,3): {str(ok).lower()}')

plt.plot(X[:2000], Y[:2000], '.')  # the first 2000 pairs
plt.plot([0, 4, 4], [3, 3, 0], 'k')
plt.axis([0, 12, 0, 12]); plt.grid(True)
plt.xlabel('x (min)'); plt.ylabel('y (min)')
plt.show()`},

'jcdf-check': {
  title:'A function that is not a joint CDF',
  what:'Let $G(x,y)=1-e^{-(x/2+y/3)}$ for $x,y\\ge0$, and $0$ otherwise. It never decreases in $x$ or in $y$, and it tends to $1$. The program forms the four-corner combination on $(2,4]\\times(3,6]$ and gets a negative number. So $G$ is not a joint CDF.',
  try:'Use the square $(-1,1]\\times(-1,1]$. Predict the sign of the combination. Then say why one positive value proves nothing.',
  out:'G(4,6) = 0.9817\nG(4,3) = 0.9502\nG(2,6) = 0.9502\nG(2,3) = 0.8647\nfour-corner combination = -0.05408\na probability cannot be negative: G is not a joint CDF',
  m:`% A function that rises from 0 toward 1 and is not a joint CDF
G = @(x,y) (x >= 0 & y >= 0) .* (1 - exp(-(x/2 + y/3))) + 0;   % +0: no -0
x1 = 2;  x2 = 4;  y1 = 3;  y2 = 6;         % the rectangle
cx = [x2 x2 x1 x1];  cy = [y2 y1 y2 y1];   % its four corners
fprintf('G(%g,%g) = %.4g\\n', [cx; cy; G(cx,cy)])
C = G(x2,y2) - G(x2,y1) - G(x1,y2) + G(x1,y1);   % signs + - - +
fprintf('four-corner combination = %.4g\\n', C)
if C < 0
    disp('a probability cannot be negative: G is not a joint CDF')
else
    disp('this rectangle alone shows no fault')
end

x = linspace(0, 8, 401);   % for a joint CDF this difference never falls
plot(x, G(x,y2) - G(x,y1), 'LineWidth', 1.3), grid on
xlabel('x'), ylabel('G(x,y2) - G(x,y1)')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# A function that rises from 0 toward 1 and is not a joint CDF
G = lambda x, y: ((x >= 0) & (y >= 0)) * (1 - np.exp(-(x/2 + y/3))) + 0.0   # no -0
x1, x2, y1, y2 = 2, 4, 3, 6        # the rectangle
for a, b in [(x2, y2), (x2, y1), (x1, y2), (x1, y1)]:
    print(f'G({a},{b}) = {G(a, b):.4g}')
C = G(x2, y2) - G(x2, y1) - G(x1, y2) + G(x1, y1)   # signs + - - +
print(f'four-corner combination = {C:.4g}')
if C < 0:
    print('a probability cannot be negative: G is not a joint CDF')
else:
    print('this rectangle alone shows no fault')

x = np.linspace(0, 8, 401)         # for a joint CDF this difference never falls
plt.plot(x, G(x, y2) - G(x, y1)); plt.grid(True)
plt.xlabel('x'); plt.ylabel('G(x,y2) - G(x,y1)')
plt.show()`},

/* -------------------------------------------------------------- 5.2 ---- */
'jpmf-table': {
  title:'The joint PMF of two picks',
  what:'A robot arm tries two picks, each with success probability $0.8$, and one try does not affect the other. $X$ counts the successes, and $Y$ counts those before the first failure. The program adds each path product of the tree to its cell and prints the table.',
  try:'Set $p=0.5$. Predict the four probabilities before you run it.',
  out:'rows x = 0,1,2 and columns y = 0,1,2\nx = 0:  0.04     0     0\nx = 1:  0.16  0.16     0\nx = 2:     0     0  0.64\nsum of all cells = 1',
  m:`% Joint PMF of two picks: add each path product of the tree to its cell
p = 0.8;                           % success probability of one try
P = zeros(3, 3);                   % rows x = 0,1,2 and columns y = 0,1,2
for a = 0:1                        % first try: 1 success, 0 failure
    for b = 0:1                    % second try
        w = (a*p + (1-a)*(1-p)) * (b*p + (1-b)*(1-p));   % path product
        x = a + b;                 % successes
        y = a + a*b;               % successes before the first failure
        P(x+1, y+1) = P(x+1, y+1) + w;
    end
end
disp('rows x = 0,1,2 and columns y = 0,1,2')
for x = 0:2
    fprintf('x = %d:%6.4g%6.4g%6.4g\\n', x, P(x+1,:))
end
fprintf('sum of all cells = %.4g\\n', sum(P(:)))

imagesc(0:2, 0:2, P), axis xy, colorbar
xlabel('y'), ylabel('x'), title('P_{X,Y}(x,y)')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# Joint PMF of two picks: add each path product of the tree to its cell
p = 0.8                            # success probability of one try
P = np.zeros((3, 3))               # rows x = 0,1,2 and columns y = 0,1,2
for a in (0, 1):                   # first try: 1 success, 0 failure
    for b in (0, 1):               # second try
        w = (a*p + (1-a)*(1-p)) * (b*p + (1-b)*(1-p))   # path product
        x, y = a + b, a + a*b      # successes, successes before a failure
        P[x, y] += w
print('rows x = 0,1,2 and columns y = 0,1,2')
for x in range(3):
    print(f'x = {x}:' + ''.join(f'{v:6.4g}' for v in P[x]))
print(f'sum of all cells = {P.sum():.4g}')

plt.imshow(P, origin='lower'); plt.colorbar()
plt.xlabel('y'); plt.ylabel('x'); plt.title('joint PMF')
plt.show()`},

'jpmf-events': {
  title:'Events as masks on the table',
  what:'An event about the pair is a set of points. The program keeps the joint PMF of the two picks as a table. A logical mask marks the points of each event. The program adds the probabilities under the mask.',
  try:'Add the event $X-Y=1$ to the list. Predict its probability from the table first.',
  out:'P(X = Y) = 0.84\nP(Y < X) = 0.16\nP(X + Y <= 2) = 0.36\nP(X >= 1) = 0.96',
  m:`% Events on a joint PMF: add the probabilities of the points in the event
P = [0.04 0 0; 0.16 0.16 0; 0 0 0.64];     % rows x = 0..2, columns y = 0..2
[y, x] = meshgrid(0:2, 0:2);       % x and y value of every cell
masks = {x == y, y < x, x + y <= 2, x >= 1};     % one mask for each event
names = {'X = Y', 'Y < X', 'X + Y <= 2', 'X >= 1'};
for k = 1:numel(names)
    A = masks{k};                  % true at the points of the event
    fprintf('P(%s) = %.4g\\n', names{k}, sum(P(A)))
end

in = P > 0;                        % points of the range
scatter(x(in), y(in), 900*P(in) + 20, 'filled'), hold on
plot([0 2], [0 2], '--'), hold off % the line y = x
axis([-0.5 2.5 -0.5 2.5]), grid on
xlabel('x'), ylabel('y')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# Events on a joint PMF: add the probabilities of the points in the event
P = np.array([[0.04, 0, 0], [0.16, 0.16, 0], [0, 0, 0.64]])  # rows x, columns y
x, y = np.meshgrid(np.arange(3), np.arange(3), indexing='ij')
masks = [x == y, y < x, x + y <= 2, x >= 1]  # one mask for each event
names = ['X = Y', 'Y < X', 'X + Y <= 2', 'X >= 1']
for name, A in zip(names, masks):  # A is true at the points of the event
    print(f'P({name}) = {P[A].sum():.4g}')

inside = P > 0                     # points of the range
plt.scatter(x[inside], y[inside], 900*P[inside] + 20)
plt.plot([0, 2], [0, 2], '--')     # the line y = x
plt.axis([-0.5, 2.5, -0.5, 2.5]); plt.grid(True)
plt.xlabel('x'); plt.ylabel('y')
plt.show()`},

'jpmf-sim': {
  title:'Simulated picks against the PMF',
  what:'The program simulates $N$ runs of the two picks and records the pair $(X,Y)$ of each run. The share of runs at a point is close to $P_{X,Y}(x,y)$. The program checks all four points of the range.',
  try:'Use $N=100$ and a few seeds. Predict whether the shares stay within $0.01$ of the joint PMF.',
  out:'P(0,0) = 0.04\nP(1,0) = 0.16\nP(1,1) = 0.16\nP(2,2) = 0.64\nN = 100000 runs\nall four shares within 0.01 of the joint PMF: true',
  m:`% Simulated picks: the share of each point against the joint PMF
rng(1);  N = 100000;  p = 0.8;     % seed, runs, success probability
a = rand(N, 1) < p;                % true when the first try succeeds
b = rand(N, 1) < p;                % true when the second try succeeds
X = a + b;                         % successes
Y = a + (a & b);                   % successes before the first failure
pts = [0 0; 1 0; 1 1; 2 2];        % the range of the pair
P = [0.04 0.16 0.16 0.64];         % its joint PMF
share = zeros(1, 4);
for k = 1:4
    share(k) = mean(X == pts(k,1) & Y == pts(k,2));
    fprintf('P(%d,%d) = %.4g\\n', pts(k,1), pts(k,2), P(k))
end
fprintf('N = %d runs\\n', N)
ok = max(abs(share - P)) < 0.01;   % more than 6 standard errors
fprintf('all four shares within 0.01 of the joint PMF: %s\\n', mat2str(ok))

bar([P(:) share(:)]), grid on, legend('joint PMF', 'share', 'Location', 'northwest')
set(gca, 'XTickLabel', {'(0,0)', '(1,0)', '(1,1)', '(2,2)'}), ylabel('probability')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# Simulated picks: the share of each point against the joint PMF
rng = np.random.default_rng(1); N = 100000; p = 0.8   # seed, runs, success
a = rng.random(N) < p              # true when the first try succeeds
b = rng.random(N) < p              # true when the second try succeeds
X = a.astype(int) + b              # successes
Y = a.astype(int) + (a & b)        # successes before the first failure
pts = [(0, 0), (1, 0), (1, 1), (2, 2)]       # the range of the pair
P = np.array([0.04, 0.16, 0.16, 0.64])       # its joint PMF
share = np.array([np.mean((X == x) & (Y == y)) for x, y in pts])
for (x, y), q in zip(pts, P):
    print(f'P({x},{y}) = {q:.4g}')
print(f'N = {N} runs')
ok = np.abs(share - P).max() < 0.01          # more than 6 standard errors
print(f'all four shares within 0.01 of the joint PMF: {str(ok).lower()}')
k = np.arange(4)
plt.bar(k-0.2, P, 0.4, label='joint PMF'); plt.bar(k+0.2, share, 0.4, label='share')
plt.xticks(k, [str(t) for t in pts]); plt.ylabel('probability'); plt.legend()
plt.show()`},

/* -------------------------------------------------------------- 5.3 ---- */
'marg-sums': {
  title:'Row sums and column sums',
  what:'The marginal PMF $P_X(x)$ adds the joint PMF over every $y$, so it is a row sum. $P_Y(y)$ is a column sum. The program takes both from the table of the two picks and draws them as stems.',
  try:'Move $0.1$ from the cell $(2,2)$ to the cell $(0,2)$. Predict which marginal values change.',
  out:'P_X(0,1,2) = 0.04 0.32 0.64\nP_Y(0,1,2) = 0.2 0.16 0.64\nsum of P_X = 1, sum of P_Y = 1',
  m:`% Marginal PMFs of the two picks: row sums and column sums of the table
P = [0.04 0    0
     0.16 0.16 0
     0    0    0.64];              % rows x = 0..2, columns y = 0..2
PX = sum(P, 2);                    % add along each row: PMF of X
PY = sum(P, 1);                    % add down each column: PMF of Y
fprintf('P_X(0,1,2) = %.4g %.4g %.4g\\n', PX)
fprintf('P_Y(0,1,2) = %.4g %.4g %.4g\\n', PY)
fprintf('sum of P_X = %.4g, sum of P_Y = %.4g\\n', sum(PX), sum(PY))

subplot(1,2,1), stem(0:2, PX, 'filled'), axis([-0.5 2.5 0 0.8])
xlabel('x'), ylabel('P_X(x)')
subplot(1,2,2), stem(0:2, PY, 'filled'), axis([-0.5 2.5 0 0.8])
xlabel('y'), ylabel('P_Y(y)')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# Marginal PMFs of the two picks: row sums and column sums of the table
P = np.array([[0.04, 0,    0],
              [0.16, 0.16, 0],
              [0,    0,    0.64]]) # rows x = 0..2, columns y = 0..2
PX = P.sum(axis=1)                 # add along each row: PMF of X
PY = P.sum(axis=0)                 # add down each column: PMF of Y
print('P_X(0,1,2) =', ' '.join(f'{v:.4g}' for v in PX))
print('P_Y(0,1,2) =', ' '.join(f'{v:.4g}' for v in PY))
print(f'sum of P_X = {PX.sum():.4g}, sum of P_Y = {PY.sum():.4g}')

for k, (M, name) in enumerate([(PX, 'x'), (PY, 'y')]):
    plt.subplot(1, 2, k + 1); plt.stem(range(3), M)
    plt.ylim(0, 0.8); plt.xlabel(name); plt.title('marginal PMF of ' + name.upper())
plt.show()`},

'marg-const': {
  title:'Constant and marginals of a PMF',
  what:'The joint PMF $c(x+y)$ lives on $x\\in\\{0,1,2\\}$ and $y\\in\\{1,2\\}$. The program adds $x+y$ over the six points and takes $c$ as one over that sum. Then it prints both marginal PMFs.',
  try:'Change the weights to $x\\,y$ in place of $x+y$. Predict $P_X(0)$ before you run it.',
  out:'sum of x + y over six points = 15\nc = 1/sum = 0.06667\nP_X(0,1,2) = 0.2 0.3333 0.4667\nP_Y(1,2) = 0.4 0.6',
  m:`% Constant of the joint PMF c(x+y), then both marginal PMFs
x = 0:2;  y = 1:2;                 % ranges of X and Y
[Yg, Xg] = meshgrid(y, x);         % rows follow x, columns follow y
W = Xg + Yg;                       % the weight x + y of each point
s = sum(W(:));                     % total weight
c = 1 / s;                         % makes the probabilities add to 1
P = c * W;                         % the joint PMF
fprintf('sum of x + y over six points = %g\\n', s)
fprintf('c = 1/sum = %.4g\\n', c)
fprintf('P_X(0,1,2) = %.4g %.4g %.4g\\n', sum(P, 2))
fprintf('P_Y(1,2) = %.4g %.4g\\n', sum(P, 1))

bar(x, P, 'stacked'), grid on       % height of a bar is P_X(x)
legend('y = 1', 'y = 2', 'Location', 'northwest')
xlabel('x'), ylabel('P_X(x), split by y')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# Constant of the joint PMF c(x+y), then both marginal PMFs
x, y = np.arange(3), np.arange(1, 3)         # ranges of X and Y
Xg, Yg = np.meshgrid(x, y, indexing='ij')    # rows follow x, columns follow y
W = Xg + Yg                        # the weight x + y of each point
s = W.sum()                        # total weight
c = 1 / s                          # makes the probabilities add to 1
P = c * W                          # the joint PMF
print(f'sum of x + y over six points = {s}')
print(f'c = 1/sum = {c:.4g}')
print('P_X(0,1,2) =', ' '.join(f'{v:.4g}' for v in P.sum(axis=1)))
print('P_Y(1,2) =', ' '.join(f'{v:.4g}' for v in P.sum(axis=0)))

plt.bar(x, P[:, 0], label='y = 1')           # height of a bar is P_X(x)
plt.bar(x, P[:, 1], bottom=P[:, 0], label='y = 2')
plt.xticks(x); plt.xlabel('x'); plt.ylabel('P_X(x), split by y'); plt.legend()
plt.show()`},

'marg-same': {
  title:'Two tables, one pair of marginals',
  what:'Two joint PMFs live on $\\{0,1\\}^2$. Table A gives $1/4$ to each point. Table B gives $1/2$ to $(0,0)$ and to $(1,1)$. The program prints their marginals, which agree, and $P(X=Y)$, which does not.',
  try:'Make a third table: $0.4$ on each point with $x=y$ and $0.1$ on each other point. Predict its marginals.',
  out:'A: P_X = 0.5 0.5, P_Y = 0.5 0.5, P(X = Y) = 0.5\nB: P_X = 0.5 0.5, P_Y = 0.5 0.5, P(X = Y) = 1\nsame marginals: true\nsame joint PMF: false',
  m:`% Two joint PMFs on {0,1} x {0,1} with the same marginals
A = [0.25 0.25; 0.25 0.25];        % rows x = 0,1 and columns y = 0,1
B = [0.5 0; 0 0.5];                % all probability on x = y
T = {A, B};  name = 'AB';
for k = 1:2
    P = T{k};
    fprintf('%s: P_X = %.4g %.4g, ', name(k), sum(P, 2))
    fprintf('P_Y = %.4g %.4g, P(X = Y) = %.4g\\n', sum(P, 1), sum(diag(P)))
end
same = isequal(sum(A,2), sum(B,2)) && isequal(sum(A,1), sum(B,1));
fprintf('same marginals: %s\\n', mat2str(same))
fprintf('same joint PMF: %s\\n', mat2str(isequal(A, B)))

subplot(1,2,1), imagesc(0:1, 0:1, A, [0 0.5]), axis square, axis xy
title('A'), xlabel('y'), ylabel('x')
subplot(1,2,2), imagesc(0:1, 0:1, B, [0 0.5]), axis square, axis xy
title('B'), xlabel('y'), ylabel('x')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# Two joint PMFs on {0,1} x {0,1} with the same marginals
A = np.array([[0.25, 0.25], [0.25, 0.25]])   # rows x = 0,1 and columns y = 0,1
B = np.array([[0.5, 0], [0, 0.5]])           # all probability on x = y
for name, P in [('A', A), ('B', B)]:
    PX, PY = P.sum(axis=1), P.sum(axis=0)
    print(f'{name}: P_X = {PX[0]:.4g} {PX[1]:.4g}, ', end='')
    print(f'P_Y = {PY[0]:.4g} {PY[1]:.4g}, P(X = Y) = {np.trace(P):.4g}')
same = all(np.array_equal(A.sum(axis=k), B.sum(axis=k)) for k in (0, 1))
print(f'same marginals: {str(same).lower()}')
print(f'same joint PMF: {str(np.array_equal(A, B)).lower()}')

for k, (name, P) in enumerate([('A', A), ('B', B)]):
    plt.subplot(1, 2, k + 1); plt.imshow(P, vmin=0, vmax=0.5, origin='lower')
    plt.title(name); plt.xlabel('y'); plt.ylabel('x')
    plt.xticks([0, 1]); plt.yticks([0, 1])
plt.show()`},

/* -------------------------------------------------------------- 5.4 ---- */
'jpdf-norm': {
  title:'The constant of a joint PDF',
  what:'A joint PDF has the shape $c(x+2y)$ on $0\\le x\\le2$, $0\\le y\\le1$. Its double integral must equal $1$. The program applies the trapezoid rule twice, first in $y$ and then in $x$. It takes $c$ as one over the result.',
  try:'Change the shape to $c\\,x\\,y$ on the same rectangle. Predict $c$, then run it.',
  out:'double integral of x + 2y = 4\nc = 1/integral = 0.25\ntotal probability with this c = 1',
  m:`% Constant of the joint PDF c(x+2y): the trapezoid rule used twice
x = linspace(0, 2, 201);           % grid in x
y = linspace(0, 1, 101);           % grid in y
[Xg, Yg] = meshgrid(x, y);         % columns follow x, rows follow y
g = Xg + 2*Yg;                     % the shape without the constant
inner = trapz(y, g, 1);            % integrate over y at every x
I = trapz(x, inner);               % then integrate over x
c = 1 / I;                         % the constant that makes the total 1
fprintf('double integral of x + 2y = %.4g\\n', I)
fprintf('c = 1/integral = %.4g\\n', c)
total = trapz(x, trapz(y, c*g, 1));
fprintf('total probability with this c = %.4g\\n', total)

contourf(x, y, c*g, 10), colorbar
xlabel('x'), ylabel('y'), title('f_{X,Y}(x,y)')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# Constant of the joint PDF c(x+2y): the trapezoid rule used twice
x = np.linspace(0, 2, 201)         # grid in x
y = np.linspace(0, 1, 101)         # grid in y
Xg, Yg = np.meshgrid(x, y)         # columns follow x, rows follow y
g = Xg + 2*Yg                      # the shape without the constant
inner = np.trapezoid(g, y, axis=0) # integrate over y at every x
I = np.trapezoid(inner, x)         # then integrate over x
c = 1 / I                          # the constant that makes the total 1
print(f'double integral of x + 2y = {I:.4g}')
print(f'c = 1/integral = {c:.4g}')
total = np.trapezoid(np.trapezoid(c*g, y, axis=0), x)
print(f'total probability with this c = {total:.4g}')

plt.contourf(x, y, c*g, 10); plt.colorbar()
plt.xlabel('x'); plt.ylabel('y'); plt.title('joint PDF')
plt.show()`},

'jpdf-region': {
  title:'Inner limits that follow x',
  what:'For $f_{X,Y}=(x+2y)/4$ on $0\\le x\\le2$, $0\\le y\\le1$, the event $Y>X$ is a triangle. At each $x$ from $0$ to $1$, $y$ runs from $x$ to $1$. The program uses these limits. For comparison, it also uses constant limits, which cover a square.',
  try:'In the first inner integral, let $y$ run from $0$ to $x$. Predict the new first number from two numbers already printed.',
  out:'P(Y > X) = 0.2083\n5/24 = 0.2083\nconstant limits 0 to 1: 0.375, which is P(max(X,Y) <= 1)\nP(max(X,Y) > 1) = 0.625',
  m:`% P(Y > X) for f = (x+2y)/4: the inner limits follow x
f = @(x,y) (x + 2*y) / 4;          % joint PDF on 0<=x<=2, 0<=y<=1
x = linspace(0, 1, 1001);          % the triangle needs x from 0 to 1
inner = zeros(size(x));  square = zeros(size(x));
for k = 1:numel(x)
    y = linspace(x(k), 1, 101);    % y from x up to 1
    inner(k) = trapz(y, f(x(k), y));
    y = linspace(0, 1, 101);       % constant limits, for comparison
    square(k) = trapz(y, f(x(k), y));
end
P = trapz(x, inner);  S = trapz(x, square);
fprintf('P(Y > X) = %.4g\\n', P)
fprintf('5/24 = %.4g\\n', 5/24)
fprintf('constant limits 0 to 1: %.4g, which is P(max(X,Y) <= 1)\\n', S)
fprintf('P(max(X,Y) > 1) = %.4g\\n', 1 - S)

fill([0 1 0], [0 1 1], 'g', 'FaceAlpha', 0.3), hold on     % the event
plot([0 2 2 0 0], [0 0 1 1 0], 'k'), hold off              % the support
axis equal, xlabel('x'), ylabel('y')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# P(Y > X) for f = (x+2y)/4: the inner limits follow x
f = lambda x, y: (x + 2*y) / 4     # joint PDF on 0<=x<=2, 0<=y<=1
x = np.linspace(0, 1, 1001)        # the triangle needs x from 0 to 1
inner, square = np.zeros_like(x), np.zeros_like(x)
for k, xk in enumerate(x):
    y = np.linspace(xk, 1, 101)    # y from x up to 1
    inner[k] = np.trapezoid(f(xk, y), y)
    y = np.linspace(0, 1, 101)     # constant limits, for comparison
    square[k] = np.trapezoid(f(xk, y), y)
P, S = np.trapezoid(inner, x), np.trapezoid(square, x)
print(f'P(Y > X) = {P:.4g}')
print(f'5/24 = {5/24:.4g}')
print(f'constant limits 0 to 1: {S:.4g}, which is P(max(X,Y) <= 1)')
print(f'P(max(X,Y) > 1) = {1 - S:.4g}')
plt.fill([0, 1, 0], [0, 1, 1], 'g', alpha=0.3)             # the event
plt.plot([0, 2, 2, 0, 0], [0, 0, 1, 1, 0], 'k')            # the support
plt.axis('equal'); plt.xlabel('x'); plt.ylabel('y')
plt.show()`},

'jpdf-disc': {
  title:'A quarter disc, two ways',
  what:'The program integrates $f_{X,Y}=xy/4$ over the quarter disc $x^2+y^2\\le4$ in $[0,2]^2$. Then it draws points evenly on the square. It keeps a point when a third random number in $(0,1)$ is below $xy/4$. The kept points have the joint PDF $xy/4$.',
  try:'Keep every point. Predict the share in the disc, and name the density that the points then have.',
  out:'integral over the quarter disc = 0.5\narea share of the disc = 0.7854\nN = 400000 points tried\nshare of kept points in the disc within 0.01 of 0.5: true',
  m:`% Quarter disc for f = xy/4 on [0,2]^2: integral and simulation
x = linspace(0, 2, 2001);  inner = zeros(size(x));
for k = 1:numel(x)
    y = linspace(0, sqrt(4 - x(k)^2), 51);   % y up to the circle
    inner(k) = trapz(y, x(k)*y/4);
end
fprintf('integral over the quarter disc = %.4g\\n', trapz(x, inner))
fprintf('area share of the disc = %.4g\\n', pi/4)
rng(1);  N = 400000;               % seed and number of points tried
u = 2*rand(N, 1);  v = 2*rand(N, 1);       % even over the square
keep = rand(N, 1) < u.*v/4;        % a third number decides
u = u(keep);  v = v(keep);         % kept points: about N/4 of them
ok = abs(mean(u.^2 + v.^2 <= 4) - 0.5) < 0.01;   % 6 standard errors
fprintf('N = %d points tried\\n', N)
fprintf('share of kept points in the disc within 0.01 of 0.5: %s\\n', mat2str(ok))

t = linspace(0, pi/2, 101);
plot(u(1:2000), v(1:2000), '.', 2*cos(t), 2*sin(t), 'k')
axis equal, axis([0 2 0 2]), xlabel('x'), ylabel('y')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# Quarter disc for f = xy/4 on [0,2]^2: integral and simulation
x = np.linspace(0, 2, 2001); inner = np.zeros_like(x)
for k, xk in enumerate(x):
    y = np.linspace(0, np.sqrt(4 - xk**2), 51)   # y up to the circle
    inner[k] = np.trapezoid(xk*y/4, y)
print(f'integral over the quarter disc = {np.trapezoid(inner, x):.4g}')
print(f'area share of the disc = {np.pi/4:.4g}')
rng = np.random.default_rng(1); N = 400000       # seed, points tried
u, v = 2*rng.random(N), 2*rng.random(N)          # even over the square
keep = rng.random(N) < u*v/4       # a third number decides
u, v = u[keep], v[keep]            # kept points: about N/4 of them
ok = abs(np.mean(u**2 + v**2 <= 4) - 0.5) < 0.01 # 6 standard errors
print(f'N = {N} points tried')
print(f'share of kept points in the disc within 0.01 of 0.5: {str(ok).lower()}')
t = np.linspace(0, np.pi/2, 101)
plt.plot(u[:2000], v[:2000], '.'); plt.plot(2*np.cos(t), 2*np.sin(t), 'k')
plt.axis('square'); plt.axis([0, 2, 0, 2]); plt.xlabel('x'); plt.ylabel('y')
plt.show()`},

/* -------------------------------------------------------------- 5.5 ---- */
'mpdf-slice': {
  title:'Vertical slices of the slot model',
  what:'The slot model has $f_{X,Y}=1/2$ on $0\\le y\\le x\\le2$. The vertical slice at $x$ runs from $y=0$ to $y=x$. The program integrates the joint PDF along four slices and compares each result with $f_X(x)=x/2$.',
  try:'Integrate horizontal slices to get $f_Y(y)$ at the same four values. Predict $f_Y(2)$ first.',
  out:'x = 0.5: f_X = 0.25, x/2 = 0.25\nx = 1.0: f_X = 0.5, x/2 = 0.5\nx = 1.5: f_X = 0.75, x/2 = 0.75\nx = 2.0: f_X = 1, x/2 = 1',
  m:`% Slot model f = 1/2 on 0<=y<=x<=2: integrate along each vertical slice
x = [0.5 1 1.5 2];                 % where the slices are taken
fX = zeros(size(x));
for k = 1:numel(x)
    y = linspace(0, x(k), 201);    % the slice runs from y = 0 to y = x
    f = 0.5 * ones(size(y));       % joint PDF along the slice
    fX(k) = trapz(y, f);
    fprintf('x = %.1f: f_X = %.4g, x/2 = %.4g\\n', x(k), fX(k), x(k)/2)
end

fill([0 2 2], [0 0 2], [0.85 0.85 0.85]), hold on     % the support
plot([x; x], [0*x; x], 'LineWidth', 2), hold off      % the four slices
axis equal, xlabel('x'), ylabel('y')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# Slot model f = 1/2 on 0<=y<=x<=2: integrate along each vertical slice
x = np.array([0.5, 1, 1.5, 2])     # where the slices are taken
fX = np.zeros_like(x)
for k, xk in enumerate(x):
    y = np.linspace(0, xk, 201)    # the slice runs from y = 0 to y = x
    f = 0.5 * np.ones_like(y)      # joint PDF along the slice
    fX[k] = np.trapezoid(f, y)
    print(f'x = {xk:.1f}: f_X = {fX[k]:.4g}, x/2 = {xk/2:.4g}')

plt.fill([0, 2, 2], [0, 0, 2], color='0.85')          # the support
plt.vlines(x, 0, x, linewidth=2)   # the four slices
plt.axis('equal'); plt.xlabel('x'); plt.ylabel('y')
plt.show()`},

'mpdf-curve': {
  title:'Both marginals between curves',
  what:'A constant joint PDF equal to $6$ lives on $x^2\\le y\\le x$. A vertical slice runs from $y=x^2$ to $y=x$. A horizontal slice runs from $x=y$ to $x=\\sqrt y$. The program integrates along both and compares with $6(x-x^2)$ and $6(\\sqrt y-y)$.',
  try:'Find the $y$ at which $f_Y$ is largest. Predict whether it is below or above $1/2$.',
  out:'f_X(0.25) = 1.125, formula 1.125\nf_X(0.50) = 1.5, formula 1.5\nf_X(0.75) = 1.125, formula 1.125\nf_Y(0.25) = 1.5, formula 1.5\nf_Y(0.50) = 1.243, formula 1.243\nf_Y(0.75) = 0.6962, formula 0.6962',
  m:`% Marginals of the constant PDF 6 on the region x^2 <= y <= x
t = [0.25 0.5 0.75];               % points where the slices are taken
for k = 1:3
    y = linspace(t(k)^2, t(k), 201);       % vertical slice at x = t
    A = trapz(y, 6*ones(size(y)));
    fprintf('f_X(%.2f) = %.4g, formula %.4g\\n', t(k), A, 6*(t(k) - t(k)^2))
end
for k = 1:3
    x = linspace(t(k), sqrt(t(k)), 201);   % horizontal slice at y = t
    A = trapz(x, 6*ones(size(x)));
    fprintf('f_Y(%.2f) = %.4g, formula %.4g\\n', t(k), A, 6*(sqrt(t(k)) - t(k)))
end

u = linspace(0, 1, 201);
plot(u, 6*(u - u.^2), u, 6*(sqrt(u) - u), 'LineWidth', 1.3), grid on
xlabel('x or y'), legend('f_X', 'f_Y')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# Marginals of the constant PDF 6 on the region x^2 <= y <= x
t = [0.25, 0.5, 0.75]              # points where the slices are taken
for tk in t:
    y = np.linspace(tk**2, tk, 201)          # vertical slice at x = t
    A = np.trapezoid(6*np.ones_like(y), y)
    print(f'f_X({tk:.2f}) = {A:.4g}, formula {6*(tk - tk**2):.4g}')
for tk in t:
    x = np.linspace(tk, np.sqrt(tk), 201)    # horizontal slice at y = t
    A = np.trapezoid(6*np.ones_like(x), x)
    print(f'f_Y({tk:.2f}) = {A:.4g}, formula {6*(np.sqrt(tk) - tk):.4g}')

u = np.linspace(0, 1, 201)
plt.plot(u, 6*(u - u**2), label='f_X'); plt.plot(u, 6*(np.sqrt(u) - u), label='f_Y')
plt.grid(True); plt.xlabel('x or y'); plt.legend()
plt.show()`},

'mpdf-area': {
  title:'The area under a marginal PDF',
  what:'Every marginal PDF is a PDF, so its area is $1$. The program takes the marginals of three joint PDFs of this module. It integrates each one by the trapezoid rule over its own range.',
  try:'Integrate $f_X$ of the slot model over $[0,1]$ only. Predict the number and say which probability it is.',
  out:'slot model: area of f_X = 1, area of f_Y = 1\n'
    + 'rectangle: area of f_X = 1, area of f_Y = 1\n'
    + 'curved region: area of f_X = 1, area of f_Y = 1',
  m:`% Each marginal PDF has area 1 over its own range
name = {'slot model', 'rectangle', 'curved region'};
fX = {@(x) x/2, @(x) (x+1)/4, @(x) 6*(x - x.^2)};
fY = {@(y) (2-y)/2, @(y) y + 0.5, @(y) 6*(sqrt(y) - y)};
bx = [2 2 1];  by = [2 1 1];       % upper ends; every range starts at 0
for k = 1:3
    x = linspace(0, bx(k), 10001);
    y = linspace(0, by(k), 10001);
    AX = trapz(x, fX{k}(x));  AY = trapz(y, fY{k}(y));
    fprintf('%s: area of f_X = %.4g, area of f_Y = %.4g\\n', name{k}, AX, AY)
    subplot(1, 3, k)
    plot(x, fX{k}(x), y, fY{k}(y), 'LineWidth', 1.3), grid on
    title(name{k}), legend('f_X', 'f_Y', 'Location', 'south')
end`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# Each marginal PDF has area 1 over its own range
name = ['slot model', 'rectangle', 'curved region']
fX = [lambda x: x/2, lambda x: (x+1)/4, lambda x: 6*(x - x**2)]
fY = [lambda y: (2-y)/2, lambda y: y + 0.5, lambda y: 6*(np.sqrt(y) - y)]
bx, by = [2, 2, 1], [2, 1, 1]      # upper ends; every range starts at 0
for k in range(3):
    x = np.linspace(0, bx[k], 10001)
    y = np.linspace(0, by[k], 10001)
    AX, AY = np.trapezoid(fX[k](x), x), np.trapezoid(fY[k](y), y)
    print(f'{name[k]}: area of f_X = {AX:.4g}, area of f_Y = {AY:.4g}')
    plt.subplot(1, 3, k + 1)
    plt.plot(x, fX[k](x), label='f_X'); plt.plot(y, fY[k](y), label='f_Y')
    plt.grid(True); plt.title(name[k]); plt.legend(loc='lower center')
plt.show()`},

/* -------------------------------------------------------------- 5.6 ---- */
'indep-product': {
  title:'Joint PDF against the product',
  what:'Independence asks for $f_{X,Y}=f_Xf_Y$ at every point. The program finds the largest gap $\\lvert f_{X,Y}-f_Xf_Y\\rvert$ on a grid, for two joint PDFs. A clear gap proves dependence. A zero gap on a grid agrees with independence, but the algebra is the proof.',
  try:'Try $x+y$ on the unit square, with $f_X=x+\\tfrac12$ and $f_Y=y+\\tfrac12$. Predict the gap at $(0,0)$.',
  out:'A: f = 1.5x^2 on [0,1] x [0,2]\nlargest gap below 1e-12: true\nB: f = (x+2y)/4 on [0,2] x [0,1]\nlargest gap = 0.125',
  m:`% Largest gap between a joint PDF and the product of its marginals
[xA, yA] = meshgrid(linspace(0, 1, 101), linspace(0, 2, 101));
fA = 1.5 * xA.^2;                  % joint PDF A
gA = (3*xA.^2) .* (0.5 + 0*yA);    % f_X times f_Y for A
[xB, yB] = meshgrid(linspace(0, 2, 101), linspace(0, 1, 101));
fB = (xB + 2*yB) / 4;              % joint PDF B
gB = ((xB + 1)/4) .* (yB + 0.5);   % f_X times f_Y for B
gapA = max(abs(fA(:) - gA(:)));  gapB = max(abs(fB(:) - gB(:)));
disp('A: f = 1.5x^2 on [0,1] x [0,2]')
fprintf('largest gap below 1e-12: %s\\n', mat2str(gapA < 1e-12))
disp('B: f = (x+2y)/4 on [0,2] x [0,1]')
fprintf('largest gap = %.4g\\n', gapB)

contourf(xB, yB, fB - gB, 10), colorbar    % the difference for B
xlabel('x'), ylabel('y'), title('B: f_{X,Y} - f_X f_Y')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# Largest gap between a joint PDF and the product of its marginals
xA, yA = np.meshgrid(np.linspace(0, 1, 101), np.linspace(0, 2, 101))
fA = 1.5 * xA**2                   # joint PDF A
gA = (3*xA**2) * (0.5 + 0*yA)      # f_X times f_Y for A
xB, yB = np.meshgrid(np.linspace(0, 2, 101), np.linspace(0, 1, 101))
fB = (xB + 2*yB) / 4               # joint PDF B
gB = ((xB + 1)/4) * (yB + 0.5)     # f_X times f_Y for B
gapA, gapB = np.abs(fA - gA).max(), np.abs(fB - gB).max()
print('A: f = 1.5x^2 on [0,1] x [0,2]')
print(f'largest gap below 1e-12: {str(gapA < 1e-12).lower()}')
print('B: f = (x+2y)/4 on [0,2] x [0,1]')
print(f'largest gap = {gapB:.4g}')

plt.contourf(xB, yB, fB - gB, 10); plt.colorbar()    # the difference for B
plt.xlabel('x'); plt.ylabel('y'); plt.title('B: joint PDF minus product')
plt.show()`},

'indep-support': {
  title:'The product outside the support',
  what:'The slot model has $f_X=x/2$ and $f_Y=(2-y)/2$, so $f_Xf_Y$ is positive inside the square $(0,2)^2$. Its joint PDF is $0$ above the line $y=x$. The program counts grid points where the product is positive and the joint PDF is $0$.',
  try:'Use $40$ cells along each side. Predict the share of grid points that are counted.',
  out:'grid points in the square: 400\npoints with f_X f_Y > 0 but f = 0: 190\nat (0.5, 1.5): f = 0, f_X f_Y = 0.0625\nX and Y are dependent',
  m:`% Slot model: points where f_X f_Y > 0 although the joint PDF is 0
n = 20;                            % grid cells along each side
t = ((1:n) - 0.5) * 2 / n;         % cell centres on (0, 2)
[x, y] = meshgrid(t, t);
f = 0.5 * (y <= x);                % joint PDF on the square
g = (x/2) .* ((2 - y)/2);          % f_X times f_Y
bad = g > 0 & f == 0;              % product positive, joint PDF zero
fprintf('grid points in the square: %d\\n', numel(x))
fprintf('points with f_X f_Y > 0 but f = 0: %d\\n', sum(bad(:)))
x0 = 0.5;  y0 = 1.5;               % one such point
f0 = 0.5*(y0 <= x0);  g0 = x0/2 * (2 - y0)/2;
fprintf('at (%g, %g): f = %g, f_X f_Y = %.4g\\n', x0, y0, f0, g0)
if any(bad(:)), disp('X and Y are dependent'), end

plot(x(f > 0), y(f > 0), '.', x(bad), y(bad), 'x'), axis equal, axis([0 2 0 2])
xlabel('x'), ylabel('y')
legend('f > 0', 'f = 0, product > 0', 'Location', 'northoutside')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# Slot model: points where f_X f_Y > 0 although the joint PDF is 0
n = 20                             # grid cells along each side
t = (np.arange(n) + 0.5) * 2 / n   # cell centres on (0, 2)
x, y = np.meshgrid(t, t)
f = 0.5 * (y <= x)                 # joint PDF on the square
g = (x/2) * ((2 - y)/2)            # f_X times f_Y
bad = (g > 0) & (f == 0)           # product positive, joint PDF zero
print(f'grid points in the square: {x.size}')
print(f'points with f_X f_Y > 0 but f = 0: {bad.sum()}')
x0, y0 = 0.5, 1.5                  # one such point
f0, g0 = 0.5*(y0 <= x0), x0/2 * (2 - y0)/2
print(f'at ({x0:g}, {y0:g}): f = {f0:g}, f_X f_Y = {g0:.4g}')
if bad.any(): print('X and Y are dependent')
plt.plot(x[f > 0], y[f > 0], '.', label='f > 0')
plt.plot(x[bad], y[bad], 'x', label='f = 0, product > 0')
plt.axis('square'); plt.axis([0, 2, 0, 2]); plt.xlabel('x'); plt.ylabel('y')
plt.legend(loc='lower center', bbox_to_anchor=(0.5, 1), ncol=2)
plt.show()`},

'indep-life': {
  title:'Comparing two lifetimes',
  what:'Two lifetimes are independent exponentials with means $2$ and $4$ years. The program integrates for $P(X>Y)$ and multiplies two tails for $P(\\min(X,Y)>2)$. Then it makes $N$ pairs as $X=-2\\ln U$, $Y=-4\\ln V$ from two independent random numbers.',
  try:'Give both parts a mean of $4$ years. Predict $P(X>Y)$ before you run it.',
  out:'by integral: P(X > Y) = 0.3333\nP(min(X,Y) > 2) = 0.2231\nN = 100000 pairs\nboth shares within 0.01 of theory: true',
  m:`% Two independent exponential lifetimes: integral and simulation
mx = 2;  my = 4;                   % mean lifetimes in years
x = linspace(0, 60, 60001);        % far into the tail of X
g = exp(-x/mx)/mx .* (1 - exp(-x/my));     % integral over y < x is done
p1 = trapz(x, g);                  % P(X > Y)
p2 = exp(-2/mx) * exp(-2/my);      % P(X > 2) P(Y > 2)
fprintf('by integral: P(X > Y) = %.4g\\n', p1)
fprintf('P(min(X,Y) > 2) = %.4g\\n', p2)
rng(1);  N = 100000;               % seed and number of pairs
X = -mx*log(rand(N, 1));  Y = -my*log(rand(N, 1));
q1 = mean(X > Y);  q2 = mean(min(X, Y) > 2);
fprintf('N = %d pairs\\n', N)
ok = abs(q1 - p1) < 0.01 && abs(q2 - p2) < 0.01;     % over 6 standard errors
fprintf('both shares within 0.01 of theory: %s\\n', mat2str(ok))

plot(X(1:2000), Y(1:2000), '.', [0 20], [0 20], 'k')     % line y = x
axis([0 20 0 20]), grid on, xlabel('x (years)'), ylabel('y (years)')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# Two independent exponential lifetimes: integral and simulation
mx, my = 2, 4                      # mean lifetimes in years
x = np.linspace(0, 60, 60001)      # far into the tail of X
g = np.exp(-x/mx)/mx * (1 - np.exp(-x/my))   # integral over y < x is done
p1 = np.trapezoid(g, x)            # P(X > Y)
p2 = np.exp(-2/mx) * np.exp(-2/my) # P(X > 2) P(Y > 2)
print(f'by integral: P(X > Y) = {p1:.4g}')
print(f'P(min(X,Y) > 2) = {p2:.4g}')
rng = np.random.default_rng(1); N = 100000   # seed and number of pairs
X, Y = -mx*np.log(1 - rng.random(N)), -my*np.log(1 - rng.random(N))
q1, q2 = np.mean(X > Y), np.mean(np.minimum(X, Y) > 2)
print(f'N = {N} pairs')
ok = abs(q1 - p1) < 0.01 and abs(q2 - p2) < 0.01     # over 6 standard errors
print(f'both shares within 0.01 of theory: {str(ok).lower()}')
plt.plot(X[:2000], Y[:2000], '.'); plt.plot([0, 20], [0, 20], 'k')     # y = x
plt.axis([0, 20, 0, 20]); plt.grid(True)
plt.xlabel('x (years)'); plt.ylabel('y (years)')
plt.show()`},

/* -------------------------------------------------------------- 5.7 ---- */
'eg2-trip': {
  title:'Expected delivery time',
  what:'A distance $D$ is $3$, $6$ or $12$ km with probabilities $0.5$, $0.3$, $0.2$. A speed $V$ is $30$ or $60$ km/h with $0.25$, $0.75$, independently of $D$. The time is $T=60D/V$ min. The program sums over all six pairs and compares with $60E[D]/E[V]$.',
  try:'Make the speed $60$ km/h for certain. Predict whether the two times then agree.',
  out:'E[D] = 5.7 km, E[V] = 52.5 km/h\nE[T] = 7.125 min\n60 E[D] / E[V] = 6.514 min\nE[g(D,V)] differs from g(E[D], E[V])',
  m:`% Delivery time T = 60 D / V minutes for a distance D and a speed V
d = [3 6 12];  pd = [0.5 0.3 0.2];         % distance in km
v = [30 60];   pv = [0.25 0.75];           % speed in km/h
[dd, vv] = meshgrid(d, v);         % all six pairs
P = pv(:) * pd;                    % joint PMF of two independent choices
T = 60 * dd ./ vv;                 % time of each pair
ED = sum(d .* pd);  EV = sum(v .* pv);
ET = sum(T(:) .* P(:));            % E[g(D,V)]
G = 60*ED/EV;                      % g(E[D], E[V])
fprintf('E[D] = %.4g km, E[V] = %.4g km/h\\n', ED, EV)
fprintf('E[T] = %.4g min\\n', ET)
fprintf('60 E[D] / E[V] = %.4g min\\n', G)
if abs(ET - G) > 1e-9
    disp('E[g(D,V)] differs from g(E[D], E[V])')
else
    disp('here the two are equal')
end

plot(d, T, 'o-', [3 12], [ET ET], 'k--', [3 12], [G G], 'k:'), grid on
xlabel('d (km)'), ylabel('time (min)')
legend('v = 30', 'v = 60', 'E[T]', 'g of means', 'Location', 'northwest')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# Delivery time T = 60 D / V minutes for a distance D and a speed V
d, pd = np.array([3, 6, 12]), np.array([0.5, 0.3, 0.2])  # distance in km
v, pv = np.array([30, 60]), np.array([0.25, 0.75])       # speed in km/h
dd, vv = np.meshgrid(d, v)         # all six pairs
P = np.outer(pv, pd)               # joint PMF of two independent choices
T = 60 * dd / vv                   # time of each pair
ED, EV = np.sum(d*pd), np.sum(v*pv)
ET, G = np.sum(T*P), 60*ED/EV      # E[g(D,V)] and g(E[D], E[V])
print(f'E[D] = {ED:.4g} km, E[V] = {EV:.4g} km/h')
print(f'E[T] = {ET:.4g} min')
print(f'60 E[D] / E[V] = {G:.4g} min')
if abs(ET - G) > 1e-9: print('E[g(D,V)] differs from g(E[D], E[V])')
else: print('here the two are equal')
plt.plot(d, T.T, 'o-', label=['v = 30', 'v = 60'])
plt.axhline(ET, color='k', linestyle='--', label='E[T]')
plt.axhline(G, color='k', linestyle=':', label='g of means')
plt.grid(True); plt.xlabel('d (km)'); plt.ylabel('time (min)'); plt.legend()
plt.show()`},

'eg2-linear': {
  title:'Linearity for a dependent pair',
  what:'The two picks are dependent. The program computes $E[X+Y]$ and $E[3X-Y]$ from the joint PMF and compares each with the same combination of $E[X]$ and $E[Y]$. For the product $XY$, the two numbers differ.',
  try:'Take $g=X^2+Y$. Predict whether $E[X^2+Y]$ equals $(E[X])^2+E[Y]$.',
  out:'E[X] = 1.6, E[Y] = 1.44\nE[X+Y] = 3.04, E[X] + E[Y] = 3.04\nE[3X-Y] = 3.36, 3 E[X] - E[Y] = 3.36\nE[XY] = 2.72, E[X] E[Y] = 2.304',
  m:`% Linearity of the expected value for the two picks
x = [0 1 1 2];                     % the four points of the range
y = [0 0 1 2];
p = [0.04 0.16 0.16 0.64];         % their probabilities
E = @(g) sum(g .* p);              % E[g(X,Y)] as a sum over the points
EX = E(x);  EY = E(y);
fprintf('E[X] = %.4g, E[Y] = %.4g\\n', EX, EY)
fprintf('E[X+Y] = %.4g, E[X] + E[Y] = %.4g\\n', E(x + y), EX + EY)
fprintf('E[3X-Y] = %.4g, 3 E[X] - E[Y] = %.4g\\n', E(3*x - y), 3*EX - EY)
fprintf('E[XY] = %.4g, E[X] E[Y] = %.4g\\n', E(x .* y), EX * EY)

stem(x + y, p, 'filled'), hold on  % values of X + Y with their probabilities
plot([1 1]*E(x + y), [0 0.7], '--'), hold off, grid on
xlabel('x + y'), ylabel('probability')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# Linearity of the expected value for the two picks
x = np.array([0, 1, 1, 2])         # the four points of the range
y = np.array([0, 0, 1, 2])
p = np.array([0.04, 0.16, 0.16, 0.64])       # their probabilities
E = lambda g: np.sum(g * p)        # E[g(X,Y)] as a sum over the points
EX, EY = E(x), E(y)
print(f'E[X] = {EX:.4g}, E[Y] = {EY:.4g}')
print(f'E[X+Y] = {E(x + y):.4g}, E[X] + E[Y] = {EX + EY:.4g}')
print(f'E[3X-Y] = {E(3*x - y):.4g}, 3 E[X] - E[Y] = {3*EX - EY:.4g}')
print(f'E[XY] = {E(x * y):.4g}, E[X] E[Y] = {EX * EY:.4g}')

plt.stem(x + y, p)                 # values of X + Y with their probabilities
plt.axvline(E(x + y), linestyle='--'); plt.grid(True)
plt.xlabel('x + y'); plt.ylabel('probability')
plt.show()`},

'eg2-varsum': {
  title:'Variance of a sum, part by part',
  what:'$\\operatorname{Var}[X+Y]$ is the two variances plus twice the cross term $E[(X-\\mu_X)(Y-\\mu_Y)]$. The program computes each part for the two picks. It also computes $\\operatorname{Var}[X+Y]$ directly from the values of $X+Y$.',
  try:'Replace $Y$ by $2-Y$. Predict the sign of the cross term, then the new $\\operatorname{Var}[X+Y]$.',
  out:'Var[X] = 0.32, Var[Y] = 0.6464\ncross term = 0.416\nVar[X] + Var[Y] = 0.9664\nwith twice the cross term: 1.7984\nVar[X+Y] directly = 1.7984',
  m:`% Variance of X + Y for the two picks, with the cross term
x = [0 1 1 2];  y = [0 0 1 2];     % the four points of the range
p = [0.04 0.16 0.16 0.64];         % their probabilities
E = @(g) sum(g .* p);              % E[g(X,Y)]
mx = E(x);  my = E(y);             % the two means
vx = E((x - mx).^2);  vy = E((y - my).^2);
ct = E((x - mx) .* (y - my));      % the cross term
vs = E((x + y - mx - my).^2);      % variance of the sum, directly
fprintf('Var[X] = %g, Var[Y] = %g\\n', vx, vy)
fprintf('cross term = %g\\n', ct)
fprintf('Var[X] + Var[Y] = %g\\n', vx + vy)
fprintf('with twice the cross term: %g\\n', vx + vy + 2*ct)
fprintf('Var[X+Y] directly = %g\\n', vs)

bar([vx + vy, 2*ct, vs]), grid on
set(gca, 'XTickLabel', {'Var X + Var Y', '2 x cross', 'Var(X+Y)'})`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# Variance of X + Y for the two picks, with the cross term
x, y = np.array([0, 1, 1, 2]), np.array([0, 0, 1, 2])    # points of the range
p = np.array([0.04, 0.16, 0.16, 0.64])       # their probabilities
E = lambda g: np.sum(g * p)        # E[g(X,Y)]
mx, my = E(x), E(y)                # the two means
vx, vy = E((x - mx)**2), E((y - my)**2)
ct = E((x - mx) * (y - my))        # the cross term
vs = E((x + y - mx - my)**2)       # variance of the sum, directly
print(f'Var[X] = {vx:g}, Var[Y] = {vy:g}')
print(f'cross term = {ct:g}')
print(f'Var[X] + Var[Y] = {vx + vy:g}')
print(f'with twice the cross term: {vx + vy + 2*ct:g}')
print(f'Var[X+Y] directly = {vs:g}')

plt.bar(['Var X + Var Y', '2 x cross', 'Var(X+Y)'], [vx + vy, 2*ct, vs])
plt.grid(True)
plt.show()`},

/* -------------------------------------------------------------- 5.8 ---- */
'cov-table': {
  title:'Correlation of the two picks',
  what:'The program computes the correlation $r_{X,Y}=E[XY]$ of the two picks. Then it finds the covariance $r_{X,Y}-\\mu_X\\mu_Y$ and the correlation coefficient $\\rho_{X,Y}$. Each mean is written as a sum over the four points.',
  try:'Replace $Y$ by $2-Y$. Predict the signs of $r_{X,Y}$, $\\operatorname{Cov}[X,Y]$ and $\\rho_{X,Y}$.',
  out:'mu_X = 1.6, mu_Y = 1.44\nr = E[XY] = 2.72\nCov = r - mu_X mu_Y = 0.416\nVar[X] = 0.32, Var[Y] = 0.6464\nrho = 0.9147',
  m:`% r, covariance and correlation coefficient of the two picks
x = [0 1 1 2];  y = [0 0 1 2];     % the four points of the range
p = [0.04 0.16 0.16 0.64];         % their probabilities
mx = sum(x .* p);  my = sum(y .* p);
r = sum(x .* y .* p);              % correlation r = E[XY]
C = r - mx*my;                     % covariance
vx = sum(x.^2 .* p) - mx^2;        % the two variances
vy = sum(y.^2 .* p) - my^2;
rho = C / sqrt(vx * vy);           % correlation coefficient
fprintf('mu_X = %.4g, mu_Y = %.4g\\n', mx, my)
fprintf('r = E[XY] = %.4g\\n', r)
fprintf('Cov = r - mu_X mu_Y = %.4g\\n', C)
fprintf('Var[X] = %.4g, Var[Y] = %.4g\\n', vx, vy)
fprintf('rho = %.4g\\n', rho)

scatter(x, y, 900*p + 20, 'filled'), hold on     % disc area follows p
plot([mx mx], [-0.5 2.5], '--', [-0.5 2.5], [my my], '--'), hold off
axis([-0.5 2.5 -0.5 2.5]), grid on, xlabel('x'), ylabel('y')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# r, covariance and correlation coefficient of the two picks
x, y = np.array([0, 1, 1, 2]), np.array([0, 0, 1, 2])    # points of the range
p = np.array([0.04, 0.16, 0.16, 0.64])       # their probabilities
mx, my = np.sum(x*p), np.sum(y*p)
r = np.sum(x*y*p)                  # correlation r = E[XY]
C = r - mx*my                      # covariance
vx = np.sum(x**2 * p) - mx**2      # the two variances
vy = np.sum(y**2 * p) - my**2
rho = C / np.sqrt(vx * vy)         # correlation coefficient
print(f'mu_X = {mx:.4g}, mu_Y = {my:.4g}')
print(f'r = E[XY] = {r:.4g}')
print(f'Cov = r - mu_X mu_Y = {C:.4g}')
print(f'Var[X] = {vx:.4g}, Var[Y] = {vy:.4g}')
print(f'rho = {rho:.4g}')
plt.scatter(x, y, 900*p + 20)      # disc area follows p
plt.axvline(mx, linestyle='--'); plt.axhline(my, linestyle='--')
plt.axis([-0.5, 2.5, -0.5, 2.5]); plt.grid(True); plt.xlabel('x'); plt.ylabel('y')
plt.show()`},

'cov-noise': {
  title:'Signal plus noise by simulation',
  what:'A signal $X$ and noise $Z$ are independent, with mean $0$ and standard deviations $3$ V and $4$ V. The program draws Gaussian values for both and forms $Y=X+Z$. It checks the sample covariance and correlation coefficient. The theory does not need the Gaussian shape.',
  try:'Set $\\sigma_Z=1$ V. Predict $\\rho_{X,Y}$, then run it.',
  out:'theory: Cov = 9, Var[Y] = 25, rho = 0.6\nsignal-to-noise ratio = rho^2/(1-rho^2) = 0.5625\nN = 200000 samples\nsample Cov within 0.25 of 9: true\nsample rho within 0.01 of 0.6: true',
  m:`% Signal plus noise Y = X + Z: sample values against theory, in volts
sx = 3;  sz = 4;                   % standard deviations of X and Z
C = sx^2;  vy = sx^2 + sz^2;       % theory: Cov[X,Y] and Var[Y]
rho = C / (sx * sqrt(vy));
fprintf('theory: Cov = %.4g, Var[Y] = %.4g, rho = %.4g\\n', C, vy, rho)
fprintf('signal-to-noise ratio = rho^2/(1-rho^2) = %.4g\\n', rho^2/(1 - rho^2))
rng(1);  N = 200000;               % seed and number of samples
X = sx*randn(N, 1);  Y = X + sz*randn(N, 1);
dx = X - mean(X);  dy = Y - mean(Y);
Cs = mean(dx .* dy);               % sample covariance, written out
rs = Cs / sqrt(mean(dx.^2) * mean(dy.^2));
fprintf('N = %d samples\\n', N)     % each tolerance is over 6 standard errors
fprintf('sample Cov within 0.25 of %.4g: %s\\n', C, mat2str(abs(Cs - C) < 0.25))
fprintf('sample rho within 0.01 of %.4g: %s\\n', rho, mat2str(abs(rs - rho) < 0.01))

plot(X(1:2000), Y(1:2000), '.'), grid on
xlabel('signal x (V)'), ylabel('observation y (V)')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# Signal plus noise Y = X + Z: sample values against theory, in volts
sx, sz = 3, 4                      # standard deviations of X and Z
C, vy = sx**2, sx**2 + sz**2       # theory: Cov[X,Y] and Var[Y]
rho = C / (sx * np.sqrt(vy))
print(f'theory: Cov = {C:.4g}, Var[Y] = {vy:.4g}, rho = {rho:.4g}')
print(f'signal-to-noise ratio = rho^2/(1-rho^2) = {rho**2/(1 - rho**2):.4g}')
rng = np.random.default_rng(1); N = 200000   # seed and number of samples
X = sx*rng.standard_normal(N); Y = X + sz*rng.standard_normal(N)
dx, dy = X - X.mean(), Y - Y.mean()
Cs = np.mean(dx * dy)              # sample covariance, written out
rs = Cs / np.sqrt(np.mean(dx**2) * np.mean(dy**2))
print(f'N = {N} samples')          # each tolerance is over 6 standard errors
print(f'sample Cov within 0.25 of {C:.4g}: {str(abs(Cs - C) < 0.25).lower()}')
print(f'sample rho within 0.01 of {rho:.4g}: {str(abs(rs - rho) < 0.01).lower()}')

plt.plot(X[:2000], Y[:2000], '.'); plt.grid(True)
plt.xlabel('signal x (V)'); plt.ylabel('observation y (V)')
plt.show()`},

'cov-circle': {
  title:'Cosine and sine of a random phase',
  what:'$\\Theta$ is uniform on $(0,1)$, $X=\\cos2\\pi\\Theta$ and $Y=\\sin2\\pi\\Theta$. In theory $r_{X,Y}=0$ and $\\operatorname{Cov}[X,Y]=0$. The program checks the sample covariance. It also checks $X^2+Y^2$, which is $1$ for every sample.',
  try:'Draw $\\Theta$ on $(0,0.25)$ only. Predict the sign of the covariance, then print the sample value.',
  out:'theory: r = 0 and Cov = 0\nN = 100000 samples\n'
    + 'sample Cov within 0.01 of 0: true\n'
    + 'X^2 + Y^2 = 1 for every sample: true\nuncorrelated, yet Y is tied to X',
  m:`% Cosine and sine of a random phase: uncorrelated and still tied
rng(1);  N = 100000;               % seed and number of samples
Th = rand(N, 1);                   % phase as a fraction of one turn
X = cos(2*pi*Th);  Y = sin(2*pi*Th);
C = mean(X .* Y) - mean(X)*mean(Y);        % sample covariance, written out
onc = max(abs(X.^2 + Y.^2 - 1)) < 1e-12;   % every point on the unit circle
disp('theory: r = 0 and Cov = 0')
fprintf('N = %d samples\\n', N)
ok = abs(C) < 0.01;                % over 8 standard errors
fprintf('sample Cov within 0.01 of 0: %s\\n', mat2str(ok))
fprintf('X^2 + Y^2 = 1 for every sample: %s\\n', mat2str(onc))
disp('uncorrelated, yet Y is tied to X')

plot(X(1:2000), Y(1:2000), '.'), axis equal, grid on
xlabel('x'), ylabel('y')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# Cosine and sine of a random phase: uncorrelated and still tied
rng = np.random.default_rng(1); N = 100000   # seed and number of samples
Th = rng.random(N)                 # phase as a fraction of one turn
X, Y = np.cos(2*np.pi*Th), np.sin(2*np.pi*Th)
C = np.mean(X * Y) - X.mean()*Y.mean()       # sample covariance, written out
onc = np.abs(X**2 + Y**2 - 1).max() < 1e-12  # every point on the unit circle
print('theory: r = 0 and Cov = 0')
print(f'N = {N} samples')
ok = abs(C) < 0.01                 # over 8 standard errors
print(f'sample Cov within 0.01 of 0: {str(ok).lower()}')
print(f'X^2 + Y^2 = 1 for every sample: {str(onc).lower()}')
print('uncorrelated, yet Y is tied to X')

plt.plot(X[:2000], Y[:2000], '.'); plt.axis('equal'); plt.grid(True)
plt.xlabel('x'); plt.ylabel('y')
plt.show()`}

};
