/* ==========================================================================
   Code for Module 4: programs in MATLAB and Python
   One entry a program, keyed by a short name. Each program draws one figure
   and prints the numbers the section computes, with the same wording in both
   languages, so `out` is one text for both. MATLAB uses no toolbox; Python
   uses NumPy and Matplotlib only. The standard normal CDF is written out as
   Phi(z) = 0.5*erfc(-z/sqrt(2)), and integrals use trapz (MATLAB) and
   np.trapezoid (Python). A program that simulates prints the theoretical value
   and a verdict with a stated tolerance, because the two languages draw
   different random numbers. `title`, `what` and `try` are student text and go
   through md(); the code is plain text. Each section closes with a code page
   (`CODE_BANKS_M4`) that pages through its programs.
   verify/code_check.py runs every entry in both languages and compares what
   it prints with `out`.
   ========================================================================== */
const CODE_BANKS_M4 = {
  'm4-code-cont':     ['sectors', 'window', 'ties'],
  'm4-code-cdf':      ['maxspins', 'intervals', 'median'],
  'm4-code-pdf':      ['normalise', 'slope', 'strip'],
  'm4-code-mean':     ['staircase', 'gofmean', 'variance'],
  'm4-code-families': ['moments', 'units', 'memory'],
  'm4-code-gauss':    ['phi', 'resistor', 'sigma']
};

const CODE_M4 = {

/* -------------------------------------------------------------- 4.1 ---- */
'sectors': {
  title:'A point loses its probability',
  what:'A dart lands on a board cut into $n$ equal sectors, with no place preferred. The sector that holds a chosen point has probability $1/n$. The program doubles $n$ from 4 to 256 and prints this probability, which falls toward 0.',
  try:'Run $n$ up to 4096. Predict the probability of the sector, then ask whether a sector is a single point.',
  out:'n =   4: P(sector) = 0.25\nn =   8: P(sector) = 0.125\nn =  16: P(sector) = 0.0625\nn =  32: P(sector) = 0.03125\nn =  64: P(sector) = 0.01562\nn = 128: P(sector) = 0.007812\nn = 256: P(sector) = 0.003906\nP(X = x) is at most 1/n for every n, so it is 0',
  m:`% Sectors of a board: the sector holding a fixed point has probability 1/n
n = 2.^(2:8);                      % number of sectors: 4, 8, ..., 256
p = 1 ./ n;                        % equal sectors, no place preferred
fprintf('n = %3d: P(sector) = %.4g\\n', [n; p])   % one line for each n
disp('P(X = x) is at most 1/n for every n, so it is 0')

loglog(n, p, 'o-', 'LineWidth', 1.3), grid on
xlabel('number of sectors n'), ylabel('P(sector)')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# Sectors of a board: the sector holding a fixed point has probability 1/n
n = 2 ** np.arange(2, 9)           # number of sectors: 4, 8, ..., 256
p = 1 / n                          # equal sectors, no place preferred
for ni, pi in zip(n, p):
    print(f'n = {ni:3d}: P(sector) = {pi:.4g}')   # one line for each n
print('P(X = x) is at most 1/n for every n, so it is 0')

plt.loglog(n, p, 'o-'); plt.grid(True)
plt.xlabel('number of sectors n'); plt.ylabel('P(sector)')
plt.show()`},

'window': {
  title:'Windows around 8:00',
  what:'A bus arrives at a time spread evenly over the ten minutes from 7:55 to 8:05. Then $T$, in minutes from 8:00, is uniform on $[-5,5]$. A window of half width $h$ has probability $2h/10$. The program prints it for shrinking windows and for the single moment 8:00.',
  try:'Add the half width $h=0.0001$ to the list. Predict the probability, then say what happens as $h\\to0$.',
  out:'within +-1 min of 8:00: P = 0.2\nwithin +-0.5 min of 8:00: P = 0.1\nwithin +-0.01 min of 8:00: P = 0.002\nexactly 8:00: P = 0',
  m:`% Uniform arrival on [-5, 5] minutes around 8:00: windows of half width h
h = [1 0.5 0.01 0];                % half widths in minutes; 0 is the single moment
p = 2*h / 10;                      % length of the window over length of the range
for i = 1:3
    fprintf('within +-%g min of 8:00: P = %.4g\\n', h(i), p(i))
end
fprintf('exactly 8:00: P = %g\\n', p(4))

semilogx(h(1:3), p(1:3), 'o-', 'LineWidth', 1.3), grid on
xlabel('half width h (min)'), ylabel('P(|T| <= h)')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# Uniform arrival on [-5, 5] minutes around 8:00: windows of half width h
h = np.array([1, 0.5, 0.01, 0])    # half widths in minutes; 0 is the single moment
p = 2 * h / 10                     # length of the window over length of the range
for hi, pi in zip(h[:3], p[:3]):
    print(f'within +-{hi:g} min of 8:00: P = {pi:.4g}')
print(f'exactly 8:00: P = {p[3]:g}')

plt.semilogx(h[:3], p[:3], 'o-'); plt.grid(True)
plt.xlabel('half width h (min)'); plt.ylabel('P(|T| <= h)')
plt.show()`},

'ties': {
  title:'Counting samples at one value',
  what:'The program draws $N$ arrival times that are uniform on $[-5,5]$ minutes and counts the draws equal to 8:00 exactly. It also counts the draws within 0.01 minute of 8:00, which has probability 0.002. One run shows the pattern and does not prove $P(T=0)=0$.',
  try:'Change the seed and the sample size. The count at 8:00 stays 0, while the count in the window moves around $200$.',
  out:'N = 100000 draws\nsamples equal to 8:00: 0\nwindow share is 0.002 (tolerance 0.001): true\none finite run illustrates P(T = 0) = 0 and does not prove it',
  m:`% Draw uniform times on [-5, 5] minutes; count the draws at exactly 8:00
rng(1);  N = 100000;               % seed and number of draws
T = -5 + 10*rand(N, 1);            % arrival times, minutes from 8:00
fprintf('N = %d draws\\n', N)
fprintf('samples equal to 8:00: %d\\n', sum(T == 0))
share = mean(abs(T) <= 0.01);      % share of draws inside the narrow window
ok = abs(share - 0.002) < 0.001;   % theory 2*0.01/10 = 0.002
fprintf('window share is 0.002 (tolerance 0.001): %s\\n', mat2str(ok))
disp('one finite run illustrates P(T = 0) = 0 and does not prove it')

histogram(T, 50), xlabel('minutes from 8:00'), ylabel('draws')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# Draw uniform times on [-5, 5] minutes; count the draws at exactly 8:00
rng = np.random.default_rng(1); N = 100000   # seed and number of draws
T = -5 + 10 * rng.random(N)        # arrival times, minutes from 8:00
print(f'N = {N} draws')
print(f'samples equal to 8:00: {np.sum(T == 0)}')
share = np.mean(np.abs(T) <= 0.01) # share of draws inside the narrow window
ok = abs(share - 0.002) < 0.001    # theory 2*0.01/10 = 0.002
print(f'window share is 0.002 (tolerance 0.001): {str(ok).lower()}')
print('one finite run illustrates P(T = 0) = 0 and does not prove it')

plt.hist(T, 50); plt.xlabel('minutes from 8:00'); plt.ylabel('draws')
plt.show()`},

/* -------------------------------------------------------------- 4.2 ---- */
'maxspins': {
  title:'The larger of two spins',
  what:'Two spins are independent and uniform on $[0,1]$, and $Y$ is the larger one. Then $Y\\le y$ exactly when both spins are at most $y$, so $F_Y(y)=y^2$. The program simulates $N$ pairs with a fixed seed and checks the share of runs with $Y\\le y$ against $y^2$.',
  try:'Use the smaller of the two spins in place of the larger. Predict its CDF before you run it. Hint: the smaller is above $y$ only if both are.',
  out:'y = 0.25: y^2 = 0.0625\ny = 0.50: y^2 = 0.25\ny = 0.75: y^2 = 0.5625\nN = 100000 pairs\nlargest |share - y^2| < 0.01: true',
  m:`% Larger of two uniform spins: simulated CDF against F(y) = y^2
rng(1);  N = 100000;               % seed and number of pairs
Y = max(rand(N, 1), rand(N, 1));   % the larger spin of each pair
y = [0.25 0.5 0.75];               % points where the CDF is checked
F = y.^2;                          % F_Y(y) = P(both spins <= y)
fprintf('y = %.2f: y^2 = %.4g\\n', [y; F])
share = mean(Y <= y);              % share of runs with Y <= y
fprintf('N = %d pairs\\n', N)
ok = max(abs(share - F)) < 0.01;   % every share close to y^2
fprintf('largest |share - y^2| < 0.01: %s\\n', mat2str(ok))

u = linspace(0, 1, 101);
plot(u, u.^2, y, share, 'x', 'LineWidth', 1.3), grid on
xlabel('y'), ylabel('F_Y(y)'), legend('y^2', 'share of runs', 'Location', 'northwest')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# Larger of two uniform spins: simulated CDF against F(y) = y^2
rng = np.random.default_rng(1); N = 100000   # seed and number of pairs
Y = np.maximum(rng.random(N), rng.random(N)) # the larger spin of each pair
y = np.array([0.25, 0.5, 0.75])    # points where the CDF is checked
F = y**2                           # F_Y(y) = P(both spins <= y)
for yi, Fi in zip(y, F):
    print(f'y = {yi:.2f}: y^2 = {Fi:.4g}')
share = (Y[:, None] <= y).mean(axis=0)   # share of runs with Y <= y
print(f'N = {N} pairs')
ok = np.abs(share - F).max() < 0.01      # every share close to y^2
print(f'largest |share - y^2| < 0.01: {str(ok).lower()}')

u = np.linspace(0, 1, 101)
plt.plot(u, u**2, label='y^2'); plt.plot(y, share, 'x', label='share of runs')
plt.grid(True); plt.xlabel('y'); plt.ylabel('F_Y(y)'); plt.legend(loc='upper left')
plt.show()`},

'intervals': {
  title:'Interval probabilities from the CDF',
  what:'The CDF $F(x)=x^2/9$ on $[0,3]$ gives $P(a<X\\le b)=F(b)-F(a)$. The program evaluates the four interval forms $(a,b]$, $[a,b]$, $[a,b)$ and $(a,b)$ with the left limit $F(x^-)$ for a closed end. A continuous CDF has no jumps, so the four agree.',
  try:'Move the interval to $a=-1$, $b=1$. Predict $P(a<X\\le b)$ before you run it. Hint: $F(-1)=0$.',
  out:'P(1 < X <= 2) = 0.3333\nP(1 <= X <= 2) = 0.3333\nP(1 <= X < 2) = 0.3333\nP(1 < X < 2) = 0.3333\nP(X > 2) = 0.5556',
  m:`% CDF F(x) = x^2/9 on [0, 3]: interval probabilities and their endpoint forms
F = @(x) min(max(x, 0), 3).^2 / 9; % 0 below 0, 1 above 3
Fm = @(x) F(x - 1e-12);            % left limit F(x-): F just below x
a = 1;  b = 2;                     % ends of the interval
fprintf('P(1 < X <= 2) = %.4g\\n', F(b) - F(a))
fprintf('P(1 <= X <= 2) = %.4g\\n', F(b) - Fm(a))   % closed at a: use F(a-)
fprintf('P(1 <= X < 2) = %.4g\\n', Fm(b) - Fm(a))
fprintf('P(1 < X < 2) = %.4g\\n', Fm(b) - F(a))
fprintf('P(X > 2) = %.4g\\n', 1 - F(2))

x = linspace(-1, 4, 501);
plot(x, F(x), 'LineWidth', 1.3), hold on
plot([a b], F([a b]), 'o'), hold off, grid on, xlabel('x'), ylabel('F(x)')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# CDF F(x) = x^2/9 on [0, 3]: interval probabilities and their endpoint forms
F = lambda x: np.clip(x, 0, 3)**2 / 9   # 0 below 0, 1 above 3
Fm = lambda x: F(x - 1e-12)        # left limit F(x-): F just below x
a, b = 1, 2                        # ends of the interval
print(f'P(1 < X <= 2) = {F(b) - F(a):.4g}')
print(f'P(1 <= X <= 2) = {F(b) - Fm(a):.4g}')   # closed at a: use F(a-)
print(f'P(1 <= X < 2) = {Fm(b) - Fm(a):.4g}')
print(f'P(1 < X < 2) = {Fm(b) - F(a):.4g}')
print(f'P(X > 2) = {1 - F(2):.4g}')

x = np.linspace(-1, 4, 501)
plt.plot(x, F(x)); plt.plot([a, b], F(np.array([a, b])), 'o')
plt.grid(True); plt.xlabel('x'); plt.ylabel('F(x)')
plt.show()`},

'median': {
  title:'The median by bisection',
  what:'The median $m$ solves $F(m)=1/2$. For $F(x)=x^2/9$ on $[0,3]$ this gives $m=3/\\sqrt2$. The program halves an interval that holds the root, keeping the half where $F-\\tfrac12$ changes sign, and compares the result with the formula.',
  try:'Find the quantile with $F(m)=0.9$ in place of the median. Change the target and compare with $3\\sqrt{0.9}$.',
  out:'median by bisection = 2.121\nformula 3/sqrt(2)       = 2.121\nF(median) = 0.5\n|bisection - formula| < 1e-9: true',
  m:`% Median of F(x) = x^2/9 on [0, 3]: bisection on F(m) = 1/2
F = @(x) x.^2 / 9;                 % the CDF inside the support
lo = 0;  hi = 3;                   % an interval holding the root
for k = 1:40                       % each step halves the interval
    mid = (lo + hi) / 2;
    if F(mid) < 0.5, lo = mid; else, hi = mid; end   % keep the half with the root
end
m = (lo + hi) / 2;
fprintf('median by bisection = %.4g\\n', m)
fprintf('formula 3/sqrt(2)       = %.4g\\n', 3/sqrt(2))
fprintf('F(median) = %.4g\\n', F(m))
fprintf('|bisection - formula| < 1e-9: %s\\n', mat2str(abs(m - 3/sqrt(2)) < 1e-9))

x = linspace(0, 3, 301);
plot(x, F(x), [0 m m], [0.5 0.5 0], '--', 'LineWidth', 1.3), grid on
xlabel('x'), ylabel('F(x)')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# Median of F(x) = x^2/9 on [0, 3]: bisection on F(m) = 1/2
F = lambda x: x**2 / 9             # the CDF inside the support
lo, hi = 0, 3                      # an interval holding the root
for k in range(40):                # each step halves the interval
    mid = (lo + hi) / 2
    if F(mid) < 0.5: lo = mid      # keep the half with the root
    else: hi = mid
m = (lo + hi) / 2
print(f'median by bisection = {m:.4g}')
print(f'formula 3/sqrt(2)       = {3 / np.sqrt(2):.4g}')
print(f'F(median) = {F(m):.4g}')
print(f'|bisection - formula| < 1e-9: {str(abs(m - 3 / np.sqrt(2)) < 1e-9).lower()}')

x = np.linspace(0, 3, 301)
plt.plot(x, F(x)); plt.plot([0, m, m], [0.5, 0.5, 0], '--')
plt.grid(True); plt.xlabel('x'); plt.ylabel('F(x)')
plt.show()`},

/* -------------------------------------------------------------- 4.3 ---- */
'normalise': {
  title:'The constant of a PDF',
  what:'A PDF has the shape $c(3-x)$ on $[0,3]$ and is 0 elsewhere. The area under it must be 1, so $c$ is 1 divided by the area under $3-x$. The program finds this area with the trapezoid rule on a fine grid and compares $c$ with $2/9$.',
  try:'Change the shape to $c\\,x$ on $[0,3]$. Predict $c$, then check it against the program.',
  out:'area under 3-x = 4.5\nc = 1/area = 0.2222\n2/9 = 0.2222\narea under c(3-x) = 1',
  m:`% Normalise the PDF shape c(3-x) on [0, 3] with the trapezoid rule
x = linspace(0, 3, 3001);          % grid on the support
g = 3 - x;                         % the shape without the constant
A = trapz(x, g);                   % area under the shape
c = 1 / A;                         % the constant that makes the area 1
fprintf('area under 3-x = %.4g\\n', A)
fprintf('c = 1/area = %.4g\\n', c)
fprintf('2/9 = %.4g\\n', 2/9)
fprintf('area under c(3-x) = %.4g\\n', trapz(x, c*g))

area(x, c*g, 'FaceAlpha', 0.3), grid on, xlabel('x'), ylabel('f_X(x)')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# Normalise the PDF shape c(3-x) on [0, 3] with the trapezoid rule
x = np.linspace(0, 3, 3001)        # grid on the support
g = 3 - x                          # the shape without the constant
A = np.trapezoid(g, x)             # area under the shape
c = 1 / A                          # the constant that makes the area 1
print(f'area under 3-x = {A:.4g}')
print(f'c = 1/area = {c:.4g}')
print(f'2/9 = {2 / 9:.4g}')
print(f'area under c(3-x) = {np.trapezoid(c * g, x):.4g}')

plt.fill_between(x, c * g, alpha=0.3); plt.plot(x, c * g)
plt.grid(True); plt.xlabel('x'); plt.ylabel('f_X(x)')
plt.show()`},

'slope': {
  title:'The PDF as the slope of the CDF',
  what:'The ramp PDF $f_X(x)=\\tfrac29(3-x)$ on $[0,3]$ has the CDF $F_X(x)=(6x-x^2)/9$. The PDF is the slope of the CDF, so a difference quotient $\\big(F(x+h)-F(x)\\big)/h$ with a small $h$ recovers it. The program compares it with the formula at three points.',
  try:'Use $h=0.5$. Predict whether the quotient is above or below the exact slope at $x=1$, then run it.',
  out:'x = 0.5: quotient 0.5556, f = 0.5556\nx = 1.0: quotient 0.4444, f = 0.4444\nx = 2.0: quotient 0.2222, f = 0.2222\nlargest |quotient - f| < 1e-4: true',
  m:`% The PDF from the CDF: the slope of F(x) = (6x - x^2)/9 on [0, 3]
F = @(x) (6*x - x.^2) / 9;         % the CDF of the ramp PDF
f = @(x) 2*(3 - x) / 9;            % its PDF, for comparison
h = 1e-5;                          % a small step
x = [0.5 1 2];                     % points where the slope is read
q = (F(x + h) - F(x)) / h;         % difference quotient
fprintf('x = %.1f: quotient %.4g, f = %.4g\\n', [x; q; f(x)])
fprintf('largest |quotient - f| < 1e-4: %s\\n', mat2str(max(abs(q - f(x))) < 1e-4))

t = linspace(0, 3, 301);
plot(t, F(t), t, f(t), 'LineWidth', 1.3), grid on
xlabel('x'), legend('F_X(x)', 'f_X(x)')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# The PDF from the CDF: the slope of F(x) = (6x - x^2)/9 on [0, 3]
F = lambda x: (6 * x - x**2) / 9   # the CDF of the ramp PDF
f = lambda x: 2 * (3 - x) / 9      # its PDF, for comparison
h = 1e-5                           # a small step
x = np.array([0.5, 1, 2])          # points where the slope is read
q = (F(x + h) - F(x)) / h          # difference quotient
for xi, qi, fi in zip(x, q, f(x)):
    print(f'x = {xi:.1f}: quotient {qi:.4g}, f = {fi:.4g}')
print(f'largest |quotient - f| < 1e-4: {str(np.abs(q - f(x)).max() < 1e-4).lower()}')

t = np.linspace(0, 3, 301)
plt.plot(t, F(t), label='F_X(x)'); plt.plot(t, f(t), label='f_X(x)')
plt.grid(True); plt.xlabel('x'); plt.legend()
plt.show()`},

'strip': {
  title:'Probability of a thin strip',
  what:'For the ramp PDF, the probability $P(x<X\\le x+\\Delta)$ is the area of a thin strip under the curve. For a small $\\Delta$ it is close to the rectangle $f_X(x)\\Delta$. The program prints both at $x=1$ for shrinking $\\Delta$, and their ratio, which tends to 1.',
  try:'Move the strip to $x=2.9$ with $\\Delta=0.5$. The strip passes the end of the support, so predict what the ratio does.',
  out:'delta = 0.5: P = 0.1944, f*delta = 0.2222, ratio = 0.875\ndelta = 0.1: P = 0.04333, f*delta = 0.04444, ratio = 0.975\ndelta = 0.01: P = 0.004433, f*delta = 0.004444, ratio = 0.9975\ndelta = 0.001: P = 0.0004443, f*delta = 0.0004444, ratio = 0.99975',
  m:`% Strip probability P(x < X <= x+d) for the ramp PDF against f(x)*d at x = 1
c = @(x) min(max(x, 0), 3);        % clip to the support [0, 3]
F = @(x) (6*c(x) - c(x).^2) / 9;   % CDF: 0 below 0, 1 above 3
f = @(x) 2*(3 - x) / 9;            % the PDF on [0, 3]
x = 1;  d = [0.5 0.1 0.01 0.001];  % strip start and shrinking widths
P = F(x + d) - F(x);               % exact strip probability from the CDF
R = f(x) * d;                      % rectangle of height f(x) and width d
fprintf('delta = %g: P = %.4g, f*delta = %.4g, ratio = %.6g\\n', [d; P; R; P ./ R])

loglog(d, P, 'o-', d, R, 'x--', 'LineWidth', 1.3), grid on
xlabel('\\Delta'), legend('P(x < X <= x+\\Delta)', 'f_X(x)\\Delta')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# Strip probability P(x < X <= x+d) for the ramp PDF against f(x)*d at x = 1
c = lambda x: np.clip(x, 0, 3)     # clip to the support [0, 3]
F = lambda x: (6 * c(x) - c(x)**2) / 9   # CDF: 0 below 0, 1 above 3
f = lambda x: 2 * (3 - x) / 9      # the PDF
x, d = 1, np.array([0.5, 0.1, 0.01, 0.001])   # strip start and shrinking widths
P = F(x + d) - F(x)                # exact strip probability from the CDF
R = f(x) * d                       # rectangle of height f(x) and width d
for di, Pi, Ri in zip(d, P, R):
    print(f'delta = {di:g}: P = {Pi:.4g}, f*delta = {Ri:.4g}, ratio = {Pi / Ri:.6g}')

plt.loglog(d, P, 'o-', label='P(x < X <= x+Δ)'); plt.loglog(d, R, 'x--', label='f_X(x)Δ')
plt.grid(True); plt.xlabel('Δ'); plt.legend()
plt.show()`},

/* -------------------------------------------------------------- 4.4 ---- */
'staircase': {
  title:'The expected value as a staircase sum',
  what:'The ramp PDF $\\tfrac29(3-x)$ on $[0,3]$ has $E[X]=1$. A staircase of width $\\Delta=0.5$ replaces the integral by the sum $\\sum_k k\\Delta\\,f(k\\Delta)\\,\\Delta$. The program prints this sum, which is $0.9722$, then the sum for smaller $\\Delta$ and the integral.',
  try:'Use the left end of each step, $(k-1)\\Delta$, in place of $k\\Delta$. Predict whether the sum for $\\Delta=0.5$ moves above or below 1.',
  out:'Delta = 0.5: sum = 0.9722\nDelta = 0.1: sum = 0.9989\nDelta = 0.01: sum = 1\nintegral by trapz: E[X] = 1',
  m:`% E[X] for the ramp PDF f(x) = (2/9)(3-x): staircase sums and the integral
f = @(x) 2*(3 - x) / 9;            % PDF on [0, 3]
for d = [0.5 0.1 0.01]             % step widths
    x = d:d:3;                     % right ends k*Delta of the steps
    s = sum(x .* f(x) * d);        % sum of k*Delta * f(k*Delta) * Delta
    fprintf('Delta = %g: sum = %.4g\\n', d, s)
end
t = linspace(0, 3, 3001);
fprintf('integral by trapz: E[X] = %.4g\\n', trapz(t, t .* f(t)))

plot(t, f(t), 'LineWidth', 1.3), hold on
stairs(0:0.5:3, f(0:0.5:3)), hold off, grid on, xlabel('x'), ylabel('f_X(x)')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# E[X] for the ramp PDF f(x) = (2/9)(3-x): staircase sums and the integral
f = lambda x: 2 * (3 - x) / 9      # PDF on [0, 3]
for d in [0.5, 0.1, 0.01]:         # step widths
    x = np.arange(1, round(3 / d) + 1) * d   # right ends k*Delta of the steps
    s = np.sum(x * f(x) * d)       # sum of k*Delta * f(k*Delta) * Delta
    print(f'Delta = {d:g}: sum = {s:.4g}')
t = np.linspace(0, 3, 3001)
print(f'integral by trapz: E[X] = {np.trapezoid(t * f(t), t):.4g}')

plt.plot(t, f(t)); plt.step(np.arange(0, 3.5, 0.5), f(np.arange(0, 3.5, 0.5)), where='post')
plt.grid(True); plt.xlabel('x'); plt.ylabel('f_X(x)')
plt.show()`},

'gofmean': {
  title:'The mean of $X^2$ is not the square of the mean',
  what:'For the ramp PDF, $E[g(X)]=\\int g(x)f_X(x)\\,dx$ with $g(x)=x^2$ gives $E[X^2]=3/2$. The square of the mean is $(E[X])^2=1$. The program computes both by the trapezoid rule and shows that $E[g(X)]\\ne g(E[X])$.',
  try:'Use $g(x)=2x+1$. Predict whether $E[g(X)]$ and $g(E[X])$ now agree, then run it.',
  out:'E[X]       = 1\nE[X^2]     = 1.5\n(E[X])^2   = 1\nE[X^2] > (E[X])^2: true',
  m:`% E[X^2] against (E[X])^2 for the ramp PDF f(x) = (2/9)(3-x)
x = linspace(0, 3, 3001);          % grid on the support
f = 2*(3 - x) / 9;                 % the PDF
EX = trapz(x, x .* f);             % E[X]
EX2 = trapz(x, x.^2 .* f);         % E[g(X)] with g(x) = x^2
fprintf('E[X]       = %.4g\\n', EX)
fprintf('E[X^2]     = %.4g\\n', EX2)
fprintf('(E[X])^2   = %.4g\\n', EX^2)
fprintf('E[X^2] > (E[X])^2: %s\\n', mat2str(EX2 > EX^2))

plot(x, x .* f, x, x.^2 .* f, 'LineWidth', 1.3), grid on
xlabel('x'), legend('x f_X(x)', 'x^2 f_X(x)')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# E[X^2] against (E[X])^2 for the ramp PDF f(x) = (2/9)(3-x)
x = np.linspace(0, 3, 3001)        # grid on the support
f = 2 * (3 - x) / 9                # the PDF
EX = np.trapezoid(x * f, x)        # E[X]
EX2 = np.trapezoid(x**2 * f, x)    # E[g(X)] with g(x) = x^2
print(f'E[X]       = {EX:.4g}')
print(f'E[X^2]     = {EX2:.4g}')
print(f'(E[X])^2   = {EX**2:.4g}')
print(f'E[X^2] > (E[X])^2: {str(EX2 > EX**2).lower()}')

plt.plot(x, x * f, label='x f_X(x)'); plt.plot(x, x**2 * f, label='x^2 f_X(x)')
plt.grid(True); plt.xlabel('x'); plt.legend()
plt.show()`},

'variance': {
  title:'The variance two ways',
  what:'The variance is $E[(X-\\mu)^2]$ by definition and $E[X^2]-\\mu^2$ by the shortcut. For the ramp PDF both give $1/2$. The program computes each by the trapezoid rule, prints the standard deviation, and checks that the two agree within $10^{-6}$.',
  try:'Shrink the grid to 31 points. Predict which of the two ways loses more accuracy.',
  out:'mean mu            = 1\nvariance, definition = 0.5\nvariance, shortcut   = 0.5\nstandard deviation   = 0.7071\ntwo ways agree within 1e-6: true',
  m:`% Variance of the ramp PDF f(x) = (2/9)(3-x): definition and shortcut
x = linspace(0, 3, 3001);          % grid on the support
f = 2*(3 - x) / 9;                 % the PDF
mu = trapz(x, x .* f);             % the mean
v1 = trapz(x, (x - mu).^2 .* f);   % definition: E[(X - mu)^2]
v2 = trapz(x, x.^2 .* f) - mu^2;   % shortcut: E[X^2] - mu^2
fprintf('mean mu            = %.4g\\n', mu)
fprintf('variance, definition = %.4g\\n', v1)
fprintf('variance, shortcut   = %.4g\\n', v2)
fprintf('standard deviation   = %.4g\\n', sqrt(v1))
fprintf('two ways agree within 1e-6: %s\\n', mat2str(abs(v1 - v2) < 1e-6))

plot(x, (x - mu).^2 .* f, 'LineWidth', 1.3), grid on
xlabel('x'), ylabel('(x - \\mu)^2 f_X(x)')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# Variance of the ramp PDF f(x) = (2/9)(3-x): definition and shortcut
x = np.linspace(0, 3, 3001)        # grid on the support
f = 2 * (3 - x) / 9                # the PDF
mu = np.trapezoid(x * f, x)        # the mean
v1 = np.trapezoid((x - mu)**2 * f, x)    # definition: E[(X - mu)^2]
v2 = np.trapezoid(x**2 * f, x) - mu**2   # shortcut: E[X^2] - mu^2
print(f'mean mu            = {mu:.4g}')
print(f'variance, definition = {v1:.4g}')
print(f'variance, shortcut   = {v2:.4g}')
print(f'standard deviation   = {np.sqrt(v1):.4g}')
print(f'two ways agree within 1e-6: {str(abs(v1 - v2) < 1e-6).lower()}')

plt.plot(x, (x - mu)**2 * f); plt.grid(True)
plt.xlabel('x'); plt.ylabel('(x - μ)^2 f_X(x)')
plt.show()`},

/* -------------------------------------------------------------- 4.5 ---- */
'moments': {
  title:'Means and variances by simulation',
  what:'A uniform variable on $[-2,6]$ has $E[X]=(a+b)/2=2$ and $\\operatorname{Var}[X]=(b-a)^2/12=16/3$. An exponential variable with rate $\\lambda=0.2$ per minute has $E[X]=1/\\lambda=5$ and $\\operatorname{Var}[X]=1/\\lambda^2=25$. The program draws $N$ values of each and checks the sample moments against the formulas.',
  try:'Set $\\lambda=0.5$. Predict the mean and variance, then check the printed formulas.',
  out:'uniform on [-2, 6]: E = 2, Var = 5.333\nexponential, rate 0.2: E = 5, Var = 25\nN = 200000 draws\nall four sample values within 3% of theory: true',
  m:`% Uniform on [-2, 6] and exponential with rate 0.2: formulas against a simulation
rng(1);  N = 200000;               % seed and number of draws
a = -2;  b = 6;  lam = 0.2;        % uniform ends and exponential rate
fprintf('uniform on [-2, 6]: E = %.4g, Var = %.4g\\n', (a+b)/2, (b-a)^2/12)
fprintf('exponential, rate 0.2: E = %.4g, Var = %.4g\\n', 1/lam, 1/lam^2)
U = a + (b - a)*rand(N, 1);        % uniform draws
X = -log(rand(N, 1)) / lam;        % exponential draws by inverting the CDF
sim = [mean(U) var(U) mean(X) var(X)];   % the four sample moments
thy = [(a+b)/2 (b-a)^2/12 1/lam 1/lam^2];
fprintf('N = %d draws\\n', N)
ok = all(abs(sim ./ thy - 1) < 0.03);    % relative error under 3%
fprintf('all four sample values within 3%% of theory: %s\\n', mat2str(ok))

histogram(X, 60, 'Normalization', 'pdf'), hold on
t = linspace(0, 40, 400);  plot(t, lam*exp(-lam*t), 'LineWidth', 1.3), hold off
xlabel('x'), ylabel('density')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# Uniform on [-2, 6] and exponential with rate 0.2: formulas against a simulation
rng = np.random.default_rng(1); N = 200000   # seed and number of draws
a, b, lam = -2, 6, 0.2             # uniform ends and exponential rate
print(f'uniform on [-2, 6]: E = {(a + b) / 2:.4g}, Var = {(b - a)**2 / 12:.4g}')
print(f'exponential, rate 0.2: E = {1 / lam:.4g}, Var = {1 / lam**2:.4g}')
U = a + (b - a) * rng.random(N)    # uniform draws
X = -np.log(1 - rng.random(N)) / lam     # exponential draws by inverting the CDF
sim = np.array([U.mean(), U.var(ddof=1), X.mean(), X.var(ddof=1)])   # sample moments
thy = np.array([(a + b) / 2, (b - a)**2 / 12, 1 / lam, 1 / lam**2])
print(f'N = {N} draws')
ok = np.all(np.abs(sim / thy - 1) < 0.03)    # relative error under 3%
print(f'all four sample values within 3% of theory: {str(ok).lower()}')

plt.hist(X, 60, density=True)
t = np.linspace(0, 40, 400); plt.plot(t, lam * np.exp(-lam * t))
plt.xlabel('x'); plt.ylabel('density')
plt.show()`},

'units': {
  title:'Rate and time in the same unit',
  what:'Buses leave gaps $T$ that are exponential with rate $\\lambda=0.2$ per minute. The chance that a gap is at most 3 minutes is $1-e^{-0.6}$. In hours the rate is $12$ per hour and the time is $0.05$ h, which gives the same number. Mixing the units gives a wrong answer.',
  try:'Ask for a gap of at most 10 minutes. Predict the probability, then compute it in hours.',
  out:'in minutes: 1 - exp(-0.2*3)    = 0.4512\nin hours:   1 - exp(-12*0.05)  = 0.4512\nmixed units: 1 - exp(-0.2*0.05) = 0.00995\nminutes and hours agree within 1e-12: true',
  m:`% Exponential gap with rate 0.2 per minute: P(T <= 3 min) in minutes and in hours
lamMin = 0.2;  tMin = 3;           % rate per minute, time in minutes
lamH = lamMin * 60;  tH = tMin / 60;   % the same rate per hour, the same time in hours
p1 = 1 - exp(-lamMin * tMin);      % both in minutes
p2 = 1 - exp(-lamH * tH);          % both in hours
p3 = 1 - exp(-lamMin * tH);        % wrong: minutes rate with an hours time
fprintf('in minutes: 1 - exp(-0.2*3)    = %.4g\\n', p1)
fprintf('in hours:   1 - exp(-12*0.05)  = %.4g\\n', p2)
fprintf('mixed units: 1 - exp(-0.2*0.05) = %.4g\\n', p3)
fprintf('minutes and hours agree within 1e-12: %s\\n', mat2str(abs(p1 - p2) < 1e-12))

t = linspace(0, 20, 201);          % time in minutes
plot(t, 1 - exp(-lamMin*t), tMin, p1, 'o', 'LineWidth', 1.3), grid on
xlabel('t (min)'), ylabel('P(T <= t)')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# Exponential gap with rate 0.2 per minute: P(T <= 3 min) in minutes and in hours
lam_min, t_min = 0.2, 3            # rate per minute, time in minutes
lam_h, t_h = lam_min * 60, t_min / 60   # the same rate per hour, the same time in hours
p1 = 1 - np.exp(-lam_min * t_min)  # both in minutes
p2 = 1 - np.exp(-lam_h * t_h)      # both in hours
p3 = 1 - np.exp(-lam_min * t_h)    # wrong: minutes rate with an hours time
print(f'in minutes: 1 - exp(-0.2*3)    = {p1:.4g}')
print(f'in hours:   1 - exp(-12*0.05)  = {p2:.4g}')
print(f'mixed units: 1 - exp(-0.2*0.05) = {p3:.4g}')
print(f'minutes and hours agree within 1e-12: {str(abs(p1 - p2) < 1e-12).lower()}')

t = np.linspace(0, 20, 201)        # time in minutes
plt.plot(t, 1 - np.exp(-lam_min * t)); plt.plot(t_min, p1, 'o')
plt.grid(True); plt.xlabel('t (min)'); plt.ylabel('P(T <= t)')
plt.show()`},

'memory': {
  title:'The memoryless check',
  what:'A battery lasts $T$ years, exponential with mean 4 years, so $\\lambda=0.25$. After 3 years it still works. The chance that it lasts 2 more years is $P(T>5\\mid T>3)$, and the memoryless property says this equals $P(T>2)=e^{-0.5}$. The program checks it on simulated lifetimes.',
  try:'Replace the lifetimes by uniform values on $[0,8]$ years. Predict whether the two shares still agree.',
  out:'P(T > 2) = exp(-0.5) = 0.6065\nN = 400000 lifetimes\nP(T > 5 | T > 3) close to 0.6065 (tolerance 0.01): true\nP(T > 2) close to 0.6065 (tolerance 0.01): true',
  m:`% Memoryless check: P(T > 5 | T > 3) against P(T > 2) for exponential T, mean 4
rng(1);  N = 400000;  lam = 0.25;  % seed, number of lifetimes, rate per year
T = -log(rand(N, 1)) / lam;        % lifetimes in years
t = 3;  h = 2;                     % time already survived, extra time asked
theory = exp(-lam * h);            % P(T > h)
fprintf('P(T > 2) = exp(-0.5) = %.4g\\n', theory)
fprintf('N = %d lifetimes\\n', N)
alive = T(T > t);                  % the batteries that survive t years
cond = mean(alive > t + h);        % share of those that last h more years
fprintf('P(T > 5 | T > 3) close to %.4g (tolerance 0.01): %s\\n', theory, mat2str(abs(cond - theory) < 0.01))
fprintf('P(T > 2) close to %.4g (tolerance 0.01): %s\\n', theory, mat2str(abs(mean(T > h) - theory) < 0.01))

histogram(T, 60, 'Normalization', 'pdf'), xlabel('lifetime (years)'), ylabel('density')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# Memoryless check: P(T > 5 | T > 3) against P(T > 2) for exponential T, mean 4
rng = np.random.default_rng(1); N = 400000; lam = 0.25   # seed, lifetimes, rate per year
T = -np.log(1 - rng.random(N)) / lam     # lifetimes in years
t, h = 3, 2                        # time already survived, extra time asked
theory = np.exp(-lam * h)          # P(T > h)
print(f'P(T > 2) = exp(-0.5) = {theory:.4g}')
print(f'N = {N} lifetimes')
alive = T[T > t]                   # the batteries that survive t years
cond = np.mean(alive > t + h)      # share of those that last h more years
print(f'P(T > 5 | T > 3) close to {theory:.4g} (tolerance 0.01): {str(abs(cond - theory) < 0.01).lower()}')
print(f'P(T > 2) close to {theory:.4g} (tolerance 0.01): {str(abs(np.mean(T > h) - theory) < 0.01).lower()}')

plt.hist(T, 60, density=True); plt.xlabel('lifetime (years)'); plt.ylabel('density')
plt.show()`},

/* -------------------------------------------------------------- 4.6 ---- */
'phi': {
  title:'The standard normal CDF without a table',
  what:'The standard normal CDF is $\\Phi(z)=\\tfrac12\\operatorname{erfc}(-z/\\sqrt2)$, with the built-in complementary error function. The program evaluates it at four values of $z$. It prints each next to the table entry, with four decimals below $z=2$ and five from $z=2$, so the formula and the table can be seen to agree.',
  try:'Add $z=-1.25$. Predict $\\Phi(-1.25)$ from the table entry for $1.25$ and the symmetry $\\Phi(-z)=1-\\Phi(z)$.',
  out:'z = 0.50: Phi = 0.6915, table 0.6915\nz = 1.00: Phi = 0.8413, table 0.8413\nz = 1.25: Phi = 0.8944, table 0.8944\nz = 2.00: Phi = 0.97725, table 0.97725\nagree within 1e-4: true',
  m:`% Phi(z) through erfc against four entries of the standard normal table
Phi = @(z) 0.5 * erfc(-z / sqrt(2));   % standard normal CDF, no toolbox
z = [0.5 1 1.25 2];                % table arguments
tab = [0.6915 0.8413 0.8944 0.97725];  % table entries as printed
for k = 1:4
    dec = 4 + (z(k) >= 2);         % five decimals from z = 2
    fprintf('z = %.2f: Phi = %.*f, table %.*f\\n', z(k), dec, Phi(z(k)), dec, tab(k))
end
fprintf('agree within 1e-4: %s\\n', mat2str(max(abs(Phi(z) - tab)) < 1e-4))

u = linspace(-4, 4, 401);
plot(u, Phi(u), z, tab, 'o', 'LineWidth', 1.3), grid on
xlabel('z'), ylabel('Phi(z)')`,
  py:`import math
import numpy as np
import matplotlib.pyplot as plt

# Phi(z) through erfc against four entries of the standard normal table
Phi = lambda z: 0.5 * np.vectorize(math.erfc)(-np.asarray(z) / math.sqrt(2))   # standard normal CDF
z = np.array([0.5, 1, 1.25, 2])    # table arguments
tab = np.array([0.6915, 0.8413, 0.8944, 0.97725])   # table entries as printed
for zi, pi, ti in zip(z, Phi(z), tab):
    dec = 4 + (zi >= 2)            # five decimals from z = 2
    print(f'z = {zi:.2f}: Phi = {pi:.{dec}f}, table {ti:.{dec}f}')
print(f'agree within 1e-4: {str(np.abs(Phi(z) - tab).max() < 1e-4).lower()}')

u = np.linspace(-4, 4, 401)
plt.plot(u, Phi(u)); plt.plot(z, tab, 'o')
plt.grid(True); plt.xlabel('z'); plt.ylabel('Φ(z)')
plt.show()`},

'resistor': {
  title:'A resistor by Phi and by simulation',
  what:'A resistor has resistance $R$, Gaussian with mean 100 and standard deviation 2 ohms. Then $P(97<R\\le103)=\\Phi(1.5)-\\Phi(-1.5)$ and $P(R\\le102.5)=\\Phi(1.25)$. The program computes both from $\\Phi$, then simulates $N$ resistors with a fixed seed and checks the shares.',
  try:'Ask for $P(R>103)$. Predict it from the first answer and the symmetry of the density about 100.',
  out:'P(97 < R <= 103) = Phi(1.5) - Phi(-1.5) = 0.8664\nP(R <= 102.5)    = Phi(1.25)            = 0.8944\nN = 200000 resistors\nboth shares within 0.005 of theory: true',
  m:`% Gaussian resistance, mean 100, sigma 2: probabilities by Phi and by simulation
Phi = @(z) 0.5 * erfc(-z / sqrt(2));   % standard normal CDF, no toolbox
mu = 100;  s = 2;                  % mean and standard deviation in ohms
p1 = Phi((103 - mu)/s) - Phi((97 - mu)/s);   % P(97 < R <= 103) after standardising
p2 = Phi((102.5 - mu)/s);          % P(R <= 102.5)
fprintf('P(97 < R <= 103) = Phi(1.5) - Phi(-1.5) = %.4g\\n', p1)
fprintf('P(R <= 102.5)    = Phi(1.25)            = %.4g\\n', p2)
rng(1);  N = 200000;               % seed and number of resistors
R = mu + s * randn(N, 1);          % simulated resistances
q1 = mean(R > 97 & R <= 103);  q2 = mean(R <= 102.5);
fprintf('N = %d resistors\\n', N)
fprintf('both shares within 0.005 of theory: %s\\n', mat2str(abs(q1 - p1) < 0.005 && abs(q2 - p2) < 0.005))

histogram(R, 60, 'Normalization', 'pdf'), hold on
t = linspace(90, 110, 400);  plot(t, exp(-(t-mu).^2/(2*s^2)) / (s*sqrt(2*pi)), 'LineWidth', 1.3), hold off
xlabel('R (ohm)'), ylabel('density')`,
  py:`import math
import numpy as np
import matplotlib.pyplot as plt

# Gaussian resistance, mean 100, sigma 2: probabilities by Phi and by simulation
Phi = lambda z: 0.5 * math.erfc(-z / math.sqrt(2))   # standard normal CDF, no toolbox
mu, s = 100, 2                     # mean and standard deviation in ohms
p1 = Phi((103 - mu) / s) - Phi((97 - mu) / s)   # P(97 < R <= 103) after standardising
p2 = Phi((102.5 - mu) / s)         # P(R <= 102.5)
print(f'P(97 < R <= 103) = Phi(1.5) - Phi(-1.5) = {p1:.4g}')
print(f'P(R <= 102.5)    = Phi(1.25)            = {p2:.4g}')
rng = np.random.default_rng(1); N = 200000   # seed and number of resistors
R = mu + s * rng.standard_normal(N)     # simulated resistances
q1 = np.mean((R > 97) & (R <= 103)); q2 = np.mean(R <= 102.5)
print(f'N = {N} resistors')
print(f'both shares within 0.005 of theory: {str(abs(q1 - p1) < 0.005 and abs(q2 - p2) < 0.005).lower()}')

plt.hist(R, 60, density=True)
t = np.linspace(90, 110, 400); plt.plot(t, np.exp(-(t - mu)**2 / (2 * s**2)) / (s * np.sqrt(2 * np.pi)))
plt.xlabel('R (ohm)'); plt.ylabel('density')
plt.show()`},

'sigma': {
  title:'One, two and three sigma',
  what:'For a Gaussian variable, the probability of lying within $k$ standard deviations of the mean is $2\\Phi(k)-1$, whatever the mean and $\\sigma$. The program prints it for $k=1,2,3$. It also prints the tail $Q(z)=P(Z>z)$ at $z=2$, which equals $1-\\Phi(2)$.',
  try:'Print the share outside $k=2.5$ sigma. Predict whether it falls between the shares for $k=2$ and $k=3$.',
  out:'within 1 sigma: 0.6827\nwithin 2 sigma: 0.9545\nwithin 3 sigma: 0.9973\nQ(2) = P(Z > 2) = 0.02275\nQ(2) equals 1 - Phi(2) within 1e-12: true',
  m:`% Sigma shares of a Gaussian and the tail Q(z) = P(Z > z)
Phi = @(z) 0.5 * erfc(-z / sqrt(2));   % standard normal CDF, no toolbox
Q = @(z) 0.5 * erfc(z / sqrt(2));  % tail Q(z) = P(Z > z)
k = 1:3;
fprintf('within %d sigma: %.4g\\n', [k; 2*Phi(k) - 1])   % P(|X - mu| <= k sigma)
fprintf('Q(2) = P(Z > 2) = %.4g\\n', Q(2))
fprintf('Q(2) equals 1 - Phi(2) within 1e-12: %s\\n', mat2str(abs(Q(2) - (1 - Phi(2))) < 1e-12))

z = linspace(-4, 4, 401);  g = exp(-z.^2/2) / sqrt(2*pi);
plot(z, g, 'LineWidth', 1.3), hold on
zz = linspace(2, 4, 101);  area(zz, exp(-zz.^2/2) / sqrt(2*pi)), hold off   % shaded Q(2)
grid on, xlabel('z'), ylabel('f_Z(z)')`,
  py:`import math
import numpy as np
import matplotlib.pyplot as plt

# Sigma shares of a Gaussian and the tail Q(z) = P(Z > z)
Phi = lambda z: 0.5 * math.erfc(-z / math.sqrt(2))   # standard normal CDF, no toolbox
Q = lambda z: 0.5 * math.erfc(z / math.sqrt(2))      # tail Q(z) = P(Z > z)
for k in (1, 2, 3):
    print(f'within {k} sigma: {2 * Phi(k) - 1:.4g}')   # P(|X - mu| <= k sigma)
print(f'Q(2) = P(Z > 2) = {Q(2):.4g}')
print(f'Q(2) equals 1 - Phi(2) within 1e-12: {str(abs(Q(2) - (1 - Phi(2))) < 1e-12).lower()}')

z = np.linspace(-4, 4, 401); g = np.exp(-z**2 / 2) / np.sqrt(2 * np.pi)
plt.plot(z, g)
zz = np.linspace(2, 4, 101); plt.fill_between(zz, np.exp(-zz**2 / 2) / np.sqrt(2 * np.pi))   # shaded Q(2)
plt.grid(True); plt.xlabel('z'); plt.ylabel('f_Z(z)')
plt.show()`}

};
