/* ==========================================================================
   Code for Module 2: programs in MATLAB and Python
   One entry a program, keyed by a short name. Each program draws one figure
   and prints the numbers the section computes, with the same wording in both
   languages, so `out` is one text for both. MATLAB uses no toolbox; Python
   uses NumPy and Matplotlib only. A program that simulates prints only exact
   values and a verdict with a wide margin, so both languages print the same.
   `title`, `what` and `try` are student text and go through md(); the code
   is plain text. Each section closes with a code page (`CODE_BANKS_M2`) that
   pages through its programs.
   verify/code_check.py runs every entry in both languages and compares what
   it prints with `out`.
   ========================================================================== */
const CODE_BANKS_M2 = {
  'm2-code-tree':   ['tree-lights', 'tree-retry', 'tree-machines'],
  'm2-code-count':  ['count-enum', 'count-words', 'count-hearts', 'count-birthday'],
  'm2-code-trials': ['trials-pmf', 'trials-sim', 'trials-atleast', 'trials-code', 'trials-multi']
};

const CODE_M2 = {

/* -------------------------------------------------------------- 2.1 ---- */
'tree-lights': {
  title:'Two coordinated traffic lights',
  what:'The first light is green with probability 0.6. Whatever colour the first light shows, the second shows the same colour with probability 0.8: $P(G_2\\mid G_1)=P(R_2\\mid R_1)=0.8$. The program multiplies along each path of the tree to get the four leaves. It adds leaves to find $P(G_2)$ and the chance of waiting at least once, and divides two of them to find $P(G_1\\mid R_2)$, the chance that the first light was green given that the second is red.',
  try:'Set $\\texttt{same}$ to 0.5, so that $P(G_2\\mid G_1)=P(R_2\\mid R_1)=0.5$ and the second light ignores the first. Predict $P(G_1\\mid R_2)$ before you run it.',
  out:'P(G1 G2) = 0.4800\nP(G1 R2) = 0.1200\nP(R1 G2) = 0.0800\nP(R1 R2) = 0.3200\nP(G2) = 0.5600\nP(wait at least once) = 1 - P(G1 G2) = 0.5200\nP(G1|R2) = P(G1 R2)/P(R2) = 3/11 = 0.2727',
  m:`% Two coordinated traffic lights: a tree with two stages
pG1  = 0.6;                        % P(first light green)
same = 0.8;                        % P(G2|G1) = P(R2|R1)
names = {'G1 G2', 'G1 R2', 'R1 G2', 'R1 R2'};   % leaves: multiply along each path
leaf = [pG1*same, pG1*(1 - same), (1 - pG1)*(1 - same), (1 - pG1)*same];
for k = 1:4
    fprintf('P(%s) = %.4f\\n', names{k}, leaf(k))
end
pG2 = leaf(1) + leaf(3);           % add the leaves in which the second light is green
pR2 = 1 - pG2;
fprintf('P(G2) = %.4f\\n', pG2)
fprintf('P(wait at least once) = 1 - P(G1 G2) = %.4f\\n', 1 - leaf(1))
a = round(100*leaf(2));  b = round(100*pR2);  g = gcd(a, b);   % in hundredths, reduced
fprintf('P(G1|R2) = P(G1 R2)/P(R2) = %d/%d = %.4f\\n', a/g, b/g, leaf(2)/pR2)

bar(leaf), grid on, ylabel('probability of the leaf')
xticklabels({'G₁G₂', 'G₁R₂', 'R₁G₂', 'R₁R₂'})`,
  py:`import math
import matplotlib.pyplot as plt

# Two coordinated traffic lights: a tree with two stages
pG1 = 0.6                          # P(first light green)
same = 0.8                         # P(G2|G1) = P(R2|R1)
names = ['G1 G2', 'G1 R2', 'R1 G2', 'R1 R2']   # leaves: multiply along each path
leaf = [pG1*same, pG1*(1 - same), (1 - pG1)*(1 - same), (1 - pG1)*same]
for name, q in zip(names, leaf):
    print(f'P({name}) = {q:.4f}')
pG2 = leaf[0] + leaf[2]            # add the leaves in which the second light is green
pR2 = 1 - pG2
print(f'P(G2) = {pG2:.4f}')
print(f'P(wait at least once) = 1 - P(G1 G2) = {1 - leaf[0]:.4f}')
a, b = round(100*leaf[1]), round(100*pR2); g = math.gcd(a, b)   # in hundredths, reduced
print(f'P(G1|R2) = P(G1 R2)/P(R2) = {a//g}/{b//g} = {leaf[1]/pR2:.4f}')

plt.bar(range(4), leaf)
plt.xticks(range(4), ['G₁G₂', 'G₁R₂', 'R₁G₂', 'R₁R₂'])
plt.ylabel('probability of the leaf'); plt.grid(True)
plt.show()`},

'tree-retry': {
  title:'Up to three attempts',
  what:'Each attempt succeeds with probability 0.7, independently, and the process stops at the first success or after three attempts. The tree has four leaves. The program prints their exact probabilities and $P(\\text{success})$. It then simulates $N$ runs with a fixed seed and plots the share of runs in each leaf beside the exact value.',
  try:'Allow four attempts, $n=4$. Predict $P(\\text{success})$ before you run it.',
  out:'P(success at attempt 1) = 0.700\nP(success at attempt 2) = 0.210\nP(success at attempt 3) = 0.063\nP(all 3 attempts fail)  = 0.027\nP(success) = 1 - (1-p)^3 = 0.973\nN = 20000 runs\nlargest |share - exact| < 0.02: true',
  m:`% Up to n attempts, each succeeding with probability p; stop at the first success
p = 0.7;                           % P(an attempt succeeds)
n = 3;                             % attempts allowed
exact = [p*(1 - p).^(0:n-1), (1 - p)^n];   % success at attempt 1..n, then all fail
for k = 1:n
    fprintf('P(success at attempt %d) = %.3f\\n', k, exact(k))
end
fprintf('P(all %d attempts fail)  = %.3f\\n', n, exact(end))
fprintf('P(success) = 1 - (1-p)^%d = %.3f\\n', n, 1 - exact(end))
rng(1);  N = 20000;
U = rand(N, n) < p;                % U(i,k) is true when attempt k of run i succeeds
[s, first] = max(U, [], 2);        % the first success in each run
first(s == 0) = n + 1;             % a run with no success ends in the last leaf
share = mean(first == (1:n+1));    % share of runs in each leaf
fprintf('N = %d runs\\n', N)
ok = max(abs(share - exact)) < 0.02;   % every leaf close to its exact value
fprintf('largest |share - exact| < 0.02: %s\\n', mat2str(ok))

bar([exact(:), share(:)]), grid on, ylabel('probability')
xticklabels([compose('attempt %d', 1:n), {'all fail'}]), legend('exact', 'simulated')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# Up to n attempts, each succeeding with probability p; stop at the first success
p, n = 0.7, 3                      # P(an attempt succeeds), attempts allowed
exact = np.append(p*(1 - p)**np.arange(n), (1 - p)**n)   # attempt 1..n, then all fail
for k in range(1, n + 1):
    print(f'P(success at attempt {k}) = {exact[k-1]:.3f}')
print(f'P(all {n} attempts fail)  = {exact[-1]:.3f}')
print(f'P(success) = 1 - (1-p)^{n} = {1 - exact[-1]:.3f}')
rng = np.random.default_rng(1); N = 20000
U = rng.random((N, n)) < p         # U[i,k] is True when attempt k+1 of run i succeeds
first = np.where(U.any(axis=1), U.argmax(axis=1), n)   # leaf of each run, from 0
share = np.bincount(first, minlength=n + 1) / N   # share of runs in each leaf
print(f'N = {N} runs')
print(f'largest |share - exact| < 0.02: {str(max(abs(share - exact)) < 0.02).lower()}')
x = np.arange(n + 1); plt.bar(x - 0.2, exact, 0.4, label='exact')
plt.bar(x + 0.2, share, 0.4, label='simulated')
plt.xticks(x, [f'attempt {k}' for k in range(1, n + 1)] + ['all fail'])
plt.ylabel('probability'); plt.legend(); plt.grid(True)
plt.show()`},

'tree-machines': {
  title:'Which machine made the faulty part?',
  what:'Machines 1, 2 and 3 make 50, 30 and 20 percent of the parts, and 5, 10 and 20 percent of their parts fail. Each path of the tree gives $P(M_i\\cap F)$. Their sum is $P(F)$, and each path divided by the sum is the posterior $P(M_i\\mid F)$. The percentages are kept as integers, so the posteriors print as exact fractions.',
  try:'Halve the failure rate of machine 3 to 10 percent. Predict which machine becomes the most likely source of a faulty part.',
  out:'P(F) = 0.0950\nP(M1|F) = 5/19 = 0.2632   prior P(M1) = 0.50\nP(M2|F) = 6/19 = 0.3158   prior P(M2) = 0.30\nP(M3|F) = 8/19 = 0.4211   prior P(M3) = 0.20',
  m:`% Three machines make a part; which machine made a faulty part?
share = [50 30 20];                % percent of the parts made by machines 1, 2, 3
fail  = [5 10 20];                 % percent of each machine's parts that fail
joint = share .* fail;             % P(Mi and F) in units of 1/10000, along each path
tot = sum(joint);                  % P(F) in the same units: add the paths
fprintf('P(F) = %.4f\\n', tot/10000)
for i = 1:3
    g = gcd(joint(i), tot);        % reduce the fraction joint/tot
    fprintf('P(M%d|F) = %d/%d = %.4f   prior P(M%d) = %.2f\\n', ...
        i, joint(i)/g, tot/g, joint(i)/tot, i, share(i)/100)
end

bar([share(:)/100, joint(:)/tot]), grid on, ylim([0 0.6]), ylabel('probability')
xticklabels({'machine 1', 'machine 2', 'machine 3'})
legend('prior P(M)', 'posterior P(M | F)', 'Location', 'northwest')`,
  py:`import math
import numpy as np
import matplotlib.pyplot as plt

# Three machines make a part; which machine made a faulty part?
share = [50, 30, 20]               # percent of the parts made by machines 1, 2, 3
fail = [5, 10, 20]                 # percent of each machine's parts that fail
joint = [s*f for s, f in zip(share, fail)]   # P(Mi and F) in units of 1/10000
tot = sum(joint)                   # P(F) in the same units: add the paths
print(f'P(F) = {tot/10000:.4f}')
for i in range(3):
    g = math.gcd(joint[i], tot)    # reduce the fraction joint/tot
    print(f'P(M{i+1}|F) = {joint[i]//g}/{tot//g} = {joint[i]/tot:.4f}   '
          f'prior P(M{i+1}) = {share[i]/100:.2f}')
x = np.arange(3)
plt.bar(x - 0.2, np.array(share)/100, 0.4, label='prior P(M)')
plt.bar(x + 0.2, np.array(joint)/tot, 0.4, label='posterior P(M | F)')
plt.xticks(x, ['machine 1', 'machine 2', 'machine 3'])
plt.ylim(0, 0.6); plt.ylabel('probability'); plt.legend(loc='upper left'); plt.grid(True)
plt.show()`},

/* -------------------------------------------------------------- 2.2 ---- */
'count-enum': {
  title:'Counting by listing every sample',
  what:'Lists every ordered sample of $k=3$ items from $n=5$ with replacement. It keeps the samples with no repeated item, and then those in increasing order; each increasing sample stands for one unordered subset. The three counts are checked against $n^k$, $n!/(n-k)!$ and $\\binom{n}{k}$.',
  try:'Set $k=5$, so that $k=n$. Predict the three counts before you run it.',
  out:'n = 5, k = 3\nordered, with replacement:    listed 125   n^k       = 125\nordered, without replacement: listed 60    n!/(n-k)! = 60\nunordered, no replacement:    listed 10    C(n,k)    = 10',
  m:`% Count the samples of k items from n by listing them all
n = 5;  k = 3;
c = cell(1, k);
[c{:}] = ndgrid(1:n);              % every ordered sample with replacement
T = reshape(cat(k + 1, c{:}), [], k);   % one sample a row
noRep = all(diff(sort(T, 2), 1, 2) > 0, 2);   % no item repeats
inc   = all(diff(T, 1, 2) > 0, 2);            % increasing: one row per subset
listed  = [size(T, 1), nnz(noRep), nnz(inc)];
formula = [n^k, factorial(n)/factorial(n - k), nchoosek(n, k)];
fprintf('n = %d, k = %d\\n', n, k)
L = {'ordered, with replacement:', 'ordered, without replacement:', ...
     'unordered, no replacement:'};   % the three kinds of sample
F = {'n^k', 'n!/(n-k)!', 'C(n,k)'};   % their formulas
for i = 1:3
    fprintf('%-29s listed %-5d %-9s = %d\\n', L{i}, listed(i), F{i}, formula(i))
end

bar(listed), hold on
plot(1:3, formula, 'x', 'MarkerSize', 14, 'LineWidth', 2), hold off
grid on, ylabel('number of samples'), legend('listed', 'formula')
xticklabels({'ordered, with repl.', 'ordered, no repl.', 'unordered'})`,
  py:`import itertools, math
import matplotlib.pyplot as plt

# Count the samples of k items from n by listing them all
n, k = 5, 3
T = list(itertools.product(range(1, n + 1), repeat=k))   # every ordered sample
noRep = [t for t in T if len(set(t)) == k]               # no item repeats
inc = [t for t in T if all(a < b for a, b in zip(t, t[1:]))]   # one per subset
listed = [len(T), len(noRep), len(inc)]
formula = [n**k, math.factorial(n) // math.factorial(n - k), math.comb(n, k)]
print(f'n = {n}, k = {k}')
print(f'ordered, with replacement:    listed {listed[0]:<5} n^k       = {formula[0]}')
print(f'ordered, without replacement: listed {listed[1]:<5} n!/(n-k)! = {formula[1]}')
print(f'unordered, no replacement:    listed {listed[2]:<5} C(n,k)    = {formula[2]}')

plt.bar(range(3), listed, label='listed')
plt.plot(range(3), formula, 'x', markersize=14, mew=2, label='formula')
plt.xticks(range(3), ['ordered, with repl.', 'ordered, no repl.', 'unordered'])
plt.ylabel('number of samples'); plt.legend(); plt.grid(True)
plt.show()`},

'count-words': {
  title:'Binary words and arrangements',
  what:'Lists every binary word of length 5 and keeps those with exactly two ones. There are $\\binom{5}{2}=10$ of them, one for each choice of the two positions. The program then lists the distinct arrangements of the letters AAABBC and compares their number with the multinomial coefficient $6!/(3!\\,2!\\,1!)$.',
  try:'Ask for words with three ones, $r=3$. Predict the count before you run it.',
  out:'words of length 5 with 2 ones:\n00011 00101 00110 01001 01010 01100 10001 10010 10100 11000\nlisted 10   C(5,2) = 10\narrangements of AAABBC: listed 60   6!/(3!2!1!) = 60',
  m:`% Binary words of length L with exactly r ones, and arrangements of AAABBC
L = 5;  r = 2;
w = dec2bin(0:2^L - 1, L);         % every word of length L, one a row
W = w(sum(w == '1', 2) == r, :);   % keep the words with r ones
fprintf('words of length %d with %d ones:\\n', L, r)
fprintf('%s\\n', strjoin(cellstr(W), ' '))
fprintf('listed %d   C(%d,%d) = %d\\n', size(W, 1), L, r, nchoosek(L, r))
A = unique(perms('AAABBC'), 'rows');   % the 720 orderings, repeats removed
fprintf('arrangements of AAABBC: listed %d   6!/(3!2!1!) = %d\\n', ...
    size(A, 1), factorial(6)/(factorial(3)*factorial(2)*factorial(1)))

imagesc(W == '1'), colormap(flipud(gray))
xlabel('position in the word'), ylabel('word'), title('dark = 1')`,
  py:`import itertools, math
import numpy as np
import matplotlib.pyplot as plt

# Binary words of length L with exactly r ones, and arrangements of AAABBC
L, r = 5, 2
W = [format(v, f'0{L}b') for v in range(2**L)]   # every word of length L
W = [s for s in W if s.count('1') == r]          # keep the words with r ones
print(f'words of length {L} with {r} ones:')
print(' '.join(W))
print(f'listed {len(W)}   C({L},{r}) = {math.comb(L, r)}')
A = set(itertools.permutations('AAABBC'))        # the 720 orderings, repeats removed
f = math.factorial
m = f(6) // (f(3)*f(2)*f(1))                     # the multinomial coefficient
print(f'arrangements of AAABBC: listed {len(A)}   6!/(3!2!1!) = {m}')

plt.imshow(np.array([[int(ch) for ch in s] for s in W]), cmap='Greys')
plt.xticks(range(L), range(1, L + 1)); plt.yticks(range(len(W)), range(1, len(W) + 1))
plt.xlabel('position in the word'); plt.ylabel('word'); plt.title('dark = 1')
plt.show()`},

'count-hearts': {
  title:'No hearts in a four-card hand',
  what:'Finds $P(\\text{no hearts})$ in a hand of 4 cards from a 52-card deck in two ways. The first is $\\binom{39}{4}/\\binom{52}{4}$. The second multiplies the chances that each card in turn avoids the hearts. A simulation with a fixed seed deals $N$ hands and plots the running share of hands without a heart.',
  try:'Deal five cards, $h=5$. Predict whether $P(\\text{no hearts})$ falls below 0.25.',
  out:'C(39,4)/C(52,4) = 82251/270725 = 6327/20825 = 0.3038\n39/52 x 38/51 x 37/50 x 36/49 = 0.3038\nN = 20000 hands\n|share - P| < 0.02 at n = N: true',
  m:`% A hand of h cards from a shuffled deck: P(no hearts)
h = 4;                             % cards in the hand
num = nchoosek(39, h);  den = nchoosek(52, h);   % hands with no heart, all hands
g = gcd(num, den);  P = num/den;
fprintf('C(39,%d)/C(52,%d) = %d/%d = %d/%d = %.4f\\n', h, h, num, den, num/g, den/g, P)
steps = sprintf('%d/%d x ', [39:-1:40-h; 52:-1:53-h]);   % card by card
fprintf('%s= %.4f\\n', steps(1:end-2), prod((39:-1:40-h) ./ (52:-1:53-h)))
rng(1);  N = 20000;
[~, deck] = sort(rand(52, N));     % each column is a shuffled deck
none = all(deck(1:h, :) > 13, 1);  % cards 1 to 13 are the hearts
share = cumsum(none) ./ (1:N);     % share of hands with no heart after n hands
fprintf('N = %d hands\\n', N)
fprintf('|share - P| < 0.02 at n = N: %s\\n', mat2str(abs(share(end) - P) < 0.02))

semilogx(1:N, share, 'LineWidth', 1.3), hold on
semilogx([1 N], [P P], '--', 'LineWidth', 1.3), hold off, grid on
ylim([0 1]), xlabel('number of hands n'), ylabel('share with no heart')
legend('running share', 'exact value')`,
  py:`import math
import numpy as np
import matplotlib.pyplot as plt

# A hand of h cards from a shuffled deck: P(no hearts)
h = 4                              # cards in the hand
num, den = math.comb(39, h), math.comb(52, h)   # hands with no heart, all hands
g = math.gcd(num, den); P = num/den
print(f'C(39,{h})/C(52,{h}) = {num}/{den} = {num//g}/{den//g} = {P:.4f}')
steps = [f'{39 - i}/{52 - i}' for i in range(h)]  # card by card
print(' x '.join(steps) + f' = {math.prod((39 - i)/(52 - i) for i in range(h)):.4f}')
rng = np.random.default_rng(1); N = 20000
deck = rng.random((N, 52)).argsort(axis=1)   # shuffled decks; hearts are 0 to 12
share = np.cumsum((deck[:, :h] >= 13).all(axis=1)) / np.arange(1, N + 1)
print(f'N = {N} hands')
print(f'|share - P| < 0.02 at n = N: {str(abs(share[-1] - P) < 0.02).lower()}')
plt.semilogx(np.arange(1, N + 1), share, linewidth=1.3, label='running share')
plt.semilogx([1, N], [P, P], '--', linewidth=1.3, label='exact value')
plt.ylim(0, 1); plt.xlabel('number of hands n'); plt.ylabel('share with no heart')
plt.legend(); plt.grid(True)
plt.show()`},

'count-birthday': {
  title:'The birthday problem',
  what:'Assumes a year of 365 days, each person equally likely to be born on any of them, and birthdays independent across people. The chance that $n$ people all have different birthdays is $\\frac{365}{365}\\cdot\\frac{364}{365}\\cdots\\frac{365-n+1}{365}$, and one minus it is the chance that at least two share one. The program plots that chance for $n=1$ to 60 and finds where it first reaches one half.',
  try:'Change the year to 100 days, $d=100$. Predict the smallest group in which a shared birthday is at least as likely as not.',
  out:'n = 23: P = 0.5073\nn = 60: P = 0.9941\nsmallest n with P >= 0.5: 23',
  m:`% Birthday problem: P(at least two of n people share a birthday)
d = 365;                           % days in the year, all equally likely
n = 1:60;                          % group sizes 1 to 60
p = 1 - cumprod((d - n + 1) / d);  % 1 - P(all n birthdays differ)
n0 = find(p >= 0.5, 1);            % smallest n with p >= 1/2
fprintf('n = 23: P = %.4f\\n', p(23))
fprintf('n = 60: P = %.4f\\n', p(60))
fprintf('smallest n with P >= 0.5: %d\\n', n0)

plot(n, p, '.-'), hold on
plot(n0, p(n0), 'o', 'MarkerSize', 10, 'LineWidth', 1.5)
yline(0.5, '--'), hold off, grid on
xlabel('number of people n'), ylabel('P(a shared birthday)')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# Birthday problem: P(at least two of n people share a birthday)
d = 365                            # days in the year, all equally likely
n = np.arange(1, 61)               # group sizes 1 to 60
p = 1 - np.cumprod((d - n + 1) / d)   # 1 - P(all n birthdays differ)
n0 = int(np.argmax(p >= 0.5)) + 1  # smallest n with p >= 1/2
print(f'n = 23: P = {p[22]:.4f}')
print(f'n = 60: P = {p[59]:.4f}')
print(f'smallest n with P >= 0.5: {n0}')

plt.plot(n, p, '.-')
plt.plot(n0, p[n0 - 1], 'o', markersize=10, mfc='none', mew=1.5)
plt.axhline(0.5, ls='--', color='0.5')
plt.xlabel('number of people n'); plt.ylabel('P(a shared birthday)'); plt.grid(True)
plt.show()`},

/* -------------------------------------------------------------- 2.3 ---- */
'trials-pmf': {
  title:'The binomial PMF',
  what:'Finds $P(K=k)=\\binom{n}{k}p^k(1-p)^{n-k}$ for $n=10$ independent trials with success probability $p=0.3$, and draws it as a stem plot. The eleven probabilities add to 1, and the most likely value is $k=3$.',
  try:'Set $p=0.5$. Predict the most likely $k$ and whether the plot becomes symmetric.',
  out:'P(K =  0) = 0.02825\nP(K =  1) = 0.1211\nP(K =  2) = 0.2335\nP(K =  3) = 0.2668\nP(K =  4) = 0.2001\nP(K =  5) = 0.1029\nP(K =  6) = 0.03676\nP(K =  7) = 0.009002\nP(K =  8) = 0.001447\nP(K =  9) = 0.0001378\nP(K = 10) = 5.905e-06\nsum = 1.0000',
  m:`% Binomial PMF: K successes in n independent trials
n = 10;                            % number of trials
p = 0.3;                           % success probability of each trial
k = 0:n;
C = arrayfun(@(j) nchoosek(n, j), k);   % binomial coefficients C(n,k)
pmf = C .* p.^k .* (1 - p).^(n - k);
fprintf('P(K = %2d) = %.4g\\n', [k; pmf])   % one line for each k, 4 significant figures
fprintf('sum = %.4f\\n', sum(pmf))

stem(k, pmf, 'filled', 'LineWidth', 1.3), grid on
xlabel('k'), ylabel('P(K = k)'), title('binomial PMF, n = 10, p = 0.3')`,
  py:`import math
import numpy as np
import matplotlib.pyplot as plt

# Binomial PMF: K successes in n independent trials
n = 10                             # number of trials
p = 0.3                            # success probability of each trial
k = np.arange(n + 1)
C = np.array([math.comb(n, j) for j in k])   # binomial coefficients C(n,k)
pmf = C * p**k * (1 - p)**(n - k)
for j, q in zip(k, pmf):           # one line for each k, 4 significant figures
    print(f'P(K = {j:2d}) = {q:.4g}')
print(f'sum = {pmf.sum():.4f}')

plt.stem(k, pmf)
plt.xlabel('k'); plt.ylabel('P(K = k)'); plt.title('binomial PMF, n = 10, p = 0.3')
plt.grid(True)
plt.show()`},

'trials-sim': {
  title:'The binomial PMF by simulation',
  what:'Repeats a set of 10 independent trials with $p=0.3$ for $N$ runs, with a fixed seed, and counts the successes $K$ in each run. The share of runs with each value of $K$ is plotted against the binomial formula, and the program checks that the largest gap is small.',
  try:'Set $N=200$. Predict whether the largest gap still stays below 0.02, then run it.',
  out:'exact P(K = 3) = 0.2668\nN = 20000 runs of 10 trials\nlargest |share - P(K=k)| < 0.02: true',
  m:`% The binomial PMF by simulation
rng(1);
n = 10;  p = 0.3;  N = 20000;
k = 0:n;
pmf = arrayfun(@(j) nchoosek(n, j), k) .* p.^k .* (1 - p).^(n - k);   % exact
K = sum(rand(N, n) < p, 2);        % successes in each run of n trials
share = mean(K == k);              % share of runs with K = k
fprintf('exact P(K = 3) = %.4f\\n', pmf(4))
fprintf('N = %d runs of %d trials\\n', N, n)
ok = max(abs(share - pmf)) < 0.02;  % every share close to the formula
fprintf('largest |share - P(K=k)| < 0.02: %s\\n', mat2str(ok))

stem(k, pmf, 'LineWidth', 1.3), hold on
plot(k, share, 'x', 'MarkerSize', 12, 'LineWidth', 1.5), hold off, grid on
xlabel('k'), ylabel('probability'), legend('formula', 'share of runs')`,
  py:`import math
import numpy as np
import matplotlib.pyplot as plt

# The binomial PMF by simulation
rng = np.random.default_rng(1)
n, p, N = 10, 0.3, 20000
k = np.arange(n + 1)
pmf = np.array([math.comb(n, j) for j in k]) * p**k * (1 - p)**(n - k)   # exact
K = (rng.random((N, n)) < p).sum(axis=1)   # successes in each run of n trials
share = np.bincount(K, minlength=n + 1) / N   # share of runs with K = k
print(f'exact P(K = 3) = {pmf[3]:.4f}')
print(f'N = {N} runs of {n} trials')
ok = np.abs(share - pmf).max() < 0.02   # every share close to the formula
print(f'largest |share - P(K=k)| < 0.02: {str(ok).lower()}')

plt.stem(k, pmf, label='formula')
plt.plot(k, share, 'x', markersize=12, mew=1.5, label='share of runs')
plt.xlabel('k'); plt.ylabel('probability'); plt.legend(); plt.grid(True)
plt.show()`},

'trials-atleast': {
  title:'How many trials make success likely?',
  what:'Each trial succeeds with probability 0.2, independently. The chance of at least one success in $n$ trials is $1-0.8^n$. The program finds the smallest $n$ for which this reaches 0.95, and checks it against $\\lceil \\ln 0.05/\\ln 0.8\\rceil$.',
  try:'Raise the target to 0.99. Predict whether the required $n$ roughly doubles.',
  out:'n = 13: 1 - 0.8^13 = 0.9450\nn = 14: 1 - 0.8^14 = 0.9560\nsmallest n with P >= 0.95: 14\nln(1 - 0.95)/ln(0.8) = 13.43, rounded up: 14',
  m:`% Smallest n with P(at least one success in n trials) >= target
q = 0.8;                           % P(a trial fails)
target = 0.95;
n = 1:25;
P = 1 - q.^n;                      % P(at least one success in n trials)
n0 = find(P >= target, 1);
fprintf('n = %d: 1 - %.1f^%d = %.4f\\n', n0 - 1, q, n0 - 1, P(n0 - 1))
fprintf('n = %d: 1 - %.1f^%d = %.4f\\n', n0, q, n0, P(n0))
fprintf('smallest n with P >= %.2f: %d\\n', target, n0)
x = log(1 - target)/log(q);        % the same answer from logarithms
fprintf('ln(1 - %.2f)/ln(%.1f) = %.2f, rounded up: %d\\n', target, q, x, ceil(x))

stem(n, P, 'LineWidth', 1.2), hold on
plot(n0, P(n0), 'o', 'MarkerSize', 12, 'LineWidth', 2)
yline(target, '--'), hold off, grid on
xlabel('number of trials n'), ylabel('P(a success)')`,
  py:`import math
import numpy as np
import matplotlib.pyplot as plt

# Smallest n with P(at least one success in n trials) >= target
q = 0.8                            # P(a trial fails)
target = 0.95
n = np.arange(1, 26)
P = 1 - q**n                       # P(at least one success in n trials)
n0 = int(np.argmax(P >= target)) + 1
print(f'n = {n0 - 1}: 1 - {q:.1f}^{n0 - 1} = {P[n0 - 2]:.4f}')
print(f'n = {n0}: 1 - {q:.1f}^{n0} = {P[n0 - 1]:.4f}')
print(f'smallest n with P >= {target:.2f}: {n0}')
x = math.log(1 - target)/math.log(q)   # the same answer from logarithms
print(f'ln(1 - {target:.2f})/ln({q:.1f}) = {x:.2f}, rounded up: {math.ceil(x)}')

plt.stem(n, P)
plt.plot(n0, P[n0 - 1], 'o', markersize=12, mfc='none', mew=2)
plt.axhline(target, ls='--', color='0.5')
plt.xlabel('number of trials n'); plt.ylabel('P(a success)'); plt.grid(True)
plt.show()`},

'trials-code': {
  title:'An error-correcting code',
  what:'A packet of 20 bits crosses a channel that flips each bit with probability 0.02, independently, so the number of wrong bits $K$ is binomial. Without a code the packet arrives correct only when $K=0$. A code that corrects up to 2 wrong bits decodes it correctly whenever $K\\le 2$.',
  try:'Let the code correct only one wrong bit, $t=1$. Predict $P(\\text{decoded correctly})$ before you run it.',
  out:'no code:          P(correct) = P(K = 0)  = 0.6676\ncorrects 2 bits:  P(correct) = P(K <= 2) = 0.9929',
  m:`% A 20-bit packet; each bit is wrong with probability p, independently
n = 20;                            % bits in the packet
p = 0.02;                          % bit error probability
t = 2;                             % the code corrects up to t wrong bits
k = 0:n;
pmf = arrayfun(@(j) nchoosek(n, j), k) .* p.^k .* (1 - p).^(n - k);   % P(K = k)
fprintf('no code:          P(correct) = P(K = 0)  = %.4f\\n', pmf(1))
fprintf('corrects %d bits:  P(correct) = P(K <= %d) = %.4f\\n', t, t, sum(pmf(1:t+1)))

stem(k, pmf, 'LineWidth', 1.2), hold on
stem(k(1:t+1), pmf(1:t+1), 'filled', 'LineWidth', 1.5), hold off
grid on, xlim([-0.5 6.5]), xlabel('number of wrong bits k'), ylabel('P(K = k)')
legend('P(K = k)', 'corrected')`,
  py:`import math
import numpy as np
import matplotlib.pyplot as plt

# A 20-bit packet; each bit is wrong with probability p, independently
n = 20                             # bits in the packet
p = 0.02                           # bit error probability
t = 2                              # the code corrects up to t wrong bits
k = np.arange(n + 1)
pmf = np.array([math.comb(n, j) for j in k]) * p**k * (1 - p)**(n - k)   # P(K = k)
print(f'no code:          P(correct) = P(K = 0)  = {pmf[0]:.4f}')
print(f'corrects {t} bits:  P(correct) = P(K <= {t}) = {pmf[:t+1].sum():.4f}')

plt.stem(k, pmf, label='P(K = k)')
plt.stem(k[:t+1], pmf[:t+1], linefmt='C1-', markerfmt='C1o', label='corrected')
plt.xlim(-0.5, 6.5); plt.xlabel('number of wrong bits k'); plt.ylabel('P(K = k)')
plt.legend(); plt.grid(True)
plt.show()`},

'trials-multi': {
  title:'A multinomial probability',
  what:'Each of 10 independent trials ends in outcome 1, 2 or 3 with probabilities 0.5, 0.3 and 0.2. The chance of exactly 5, 3 and 2 of each is $\\frac{10!}{5!\\,3!\\,2!}\\,0.5^5\\,0.3^3\\,0.2^2$. The figure shows this chance for every pair of counts $(N_1,N_2)$, with $N_3=10-N_1-N_2$.',
  try:'Ask for the counts 4, 4 and 2. Predict whether their chance is larger or smaller than that of 5, 3 and 2.',
  out:'10!/(5!3!2!) = 2520\nP(N1=5, N2=3, N3=2) = 2520 x 0.5^5 x 0.3^3 x 0.2^2 = 0.08505',
  m:`% Multinomial: n independent trials, each ending in outcome 1, 2 or 3
n = 10;
p = [0.5 0.3 0.2];                 % probabilities of outcomes 1, 2, 3
c = [5 3 2];                       % the counts asked for
mult = @(a) factorial(n) / prod(factorial(a)) * prod(p.^a);   % P(N1, N2, N3 = a)
fprintf('%d!/(%d!%d!%d!) = %d\\n', n, c, factorial(n)/prod(factorial(c)))
fprintf('P(N1=%d, N2=%d, N3=%d) = %d x %.1f^%d x %.1f^%d x %.1f^%d = %.5f\\n', ...
    c, factorial(n)/prod(factorial(c)), [p; c], mult(c))
M = nan(n + 1);                    % M(b+1, a+1) = P(N1 = a, N2 = b)
for a = 0:n
    for b = 0:n - a
        M(b + 1, a + 1) = mult([a, b, n - a - b]);
    end
end

imagesc(0:n, 0:n, M, 'AlphaData', ~isnan(M)), axis xy, colorbar, hold on
plot(c(1), c(2), 'ro', 'MarkerSize', 14, 'LineWidth', 2), hold off
xlabel('N₁'), ylabel('N₂'), title('P(N₁, N₂, N₃ = 10 - N₁ - N₂)')`,
  py:`import math
import numpy as np
import matplotlib.pyplot as plt

# Multinomial: n independent trials, each ending in outcome 1, 2 or 3
n, p = 10, [0.5, 0.3, 0.2]         # trials; probabilities of outcomes 1, 2, 3
c = [5, 3, 2]                      # the counts asked for
coef = lambda a: math.factorial(n) // math.prod(math.factorial(x) for x in a)
mult = lambda a: coef(a) * math.prod(q**x for q, x in zip(p, a))   # P(N1, N2, N3 = a)
print(f'{n}!/({c[0]}!{c[1]}!{c[2]}!) = {coef(c)}')
print(f'P(N1={c[0]}, N2={c[1]}, N3={c[2]}) = {coef(c)} x '
      + ' x '.join(f'{q:.1f}^{x}' for q, x in zip(p, c)) + f' = {mult(c):.5f}')
M = np.full((n + 1, n + 1), np.nan)   # M[b, a] = P(N1 = a, N2 = b)
for a in range(n + 1):
    for b in range(n + 1 - a):
        M[b, a] = mult([a, b, n - a - b])

plt.imshow(M, origin='lower'); plt.colorbar()
plt.plot(c[0], c[1], 'o', color='red', mfc='none', markersize=14, mew=2)
plt.xlabel('N₁'); plt.ylabel('N₂'); plt.title('P(N₁, N₂, N₃ = 10 − N₁ − N₂)')
plt.show()`}

};
