/* ==========================================================================
   Code for Module 1: programs in MATLAB and Python
   One entry a program, keyed by a short name. Each program draws one figure
   and prints the number the section computes, with the same wording in both
   languages, so `out` is one text for both. MATLAB uses no toolbox; Python
   uses NumPy and Matplotlib only. A program that simulates prints only exact
   values and a verdict with a wide margin, so both languages print the same.
   `title`, `what` and `try` are student text and go through md(); the code
   is plain text. Each section closes with a code page (`CODE_BANKS_M1`) that
   pages through its programs.
   verify/code_check.py runs every entry in both languages and compares what
   it prints with `out`.
   ========================================================================== */
const CODE_BANKS_M1 = {
  'm1-code-sets':   ['sets-space', 'sets-ops', 'sets-demorgan'],
  'm1-code-axioms': ['ax-relfreq', 'ax-urn'],
  'm1-code-cond':   ['cond-enum', 'cond-sim'],
  'm1-code-bayes':  ['bayes-channel', 'bayes-screen', 'bayes-sim'],
  'm1-code-indep':  ['indep-dice', 'indep-pairwise']
};

const CODE_M1 = {

/* -------------------------------------------------------------- 1.1 ---- */
'sets-space': {
  title:'The sample space of a coin and a die',
  what:'Lists every outcome of a coin toss followed by a die roll and counts them. The figure places each outcome on a grid of coin face against die face.',
  try:'Replace the die with a four-sided die, faces 1 to 4. Predict $|S|$ before you run it.',
  out:'S = {H1, H2, H3, H4, H5, H6, T1, T2, T3, T4, T5, T6}\n|S| = 2 x 6 = 12 outcomes',
  m:`% Sample space of a coin toss followed by a die roll
coin = 'HT';  die = 1:6;           % the faces of the coin and of the die
S = {};
for c = coin                       % coin face first
    for d = die                    % then the die face
        S{end+1} = sprintf('%c%d', c, d);
    end
end
fprintf('S = {%s}\\n', strjoin(S, ', '))
fprintf('|S| = %d x %d = %d outcomes\\n', numel(coin), numel(die), numel(S))

[C, D] = meshgrid(1:numel(coin), die);   % one point per outcome, in the order of S
plot(D(:), C(:), 'o', 'MarkerSize', 12, 'LineWidth', 1.5), grid on
text(D(:) + 0.15, C(:) + 0.18, S(:))
xlim([0.5 6.8]), ylim([0.5 2.6]), yticks([1 2]), yticklabels({'H', 'T'})
xlabel('die face'), ylabel('coin face')`,
  py:`import matplotlib.pyplot as plt

# Sample space of a coin toss followed by a die roll
coin, die = 'HT', range(1, 7)      # the faces of the coin and of the die
S = [c + str(d) for c in coin for d in die]   # coin face first, then die face
print('S = {' + ', '.join(S) + '}')
print(f'|S| = {len(coin)} x {len(die)} = {len(S)} outcomes')

x = [int(s[1]) for s in S]                  # die face
y = [1 if s[0] == 'H' else 2 for s in S]    # coin face: H = 1, T = 2
plt.plot(x, y, 'o', markersize=12, mfc='none', mew=1.5)
for xi, yi, s in zip(x, y, S):
    plt.text(xi + 0.15, yi + 0.18, s)
plt.xlim(0.5, 6.8); plt.ylim(0.5, 2.6); plt.yticks([1, 2], ['H', 'T'])
plt.xlabel('die face'); plt.ylabel('coin face'); plt.grid(True)
plt.show()`},

'sets-ops': {
  title:'Events on a die as sets',
  what:'Writes two events on one die roll as sets, $A$ = even and $B$ = at least 4. It prints their union, intersection, difference and the complement of $A$. In the printout the letter u stands for $\\cup$, the letter n for $\\cap$, and ^c for the complement.',
  try:'Change $B$ to the event that the roll is at most 2. Predict $A\\cap B$ and $A-B$ before you run it.',
  out:'S     = {1, 2, 3, 4, 5, 6}\nA     = {2, 4, 6}\nB     = {4, 5, 6}\nA u B = {2, 4, 5, 6}\nA n B = {4, 6}\nA - B = {2}\nA^c   = {1, 3, 5}',
  m:`% Events on one die roll, written as sets of outcomes
S = 1:6;
A = [2 4 6];                       % the roll is even
B = [4 5 6];                       % the roll is at least 4
names = {'S', 'A', 'B', 'A u B', 'A n B', 'A - B', 'A^c'};
sets  = {S, A, B, union(A, B), intersect(A, B), setdiff(A, B), setdiff(S, A)};
M = zeros(7, 6);                   % row k marks the outcomes in set k
for k = 1:7
    fprintf('%-5s = {%s}\\n', names{k}, strjoin(string(sets{k}), ', '))
    M(k, :) = ismember(S, sets{k});
end

imagesc(M), colormap(flipud(gray))
yticks(1:7), yticklabels({'S', 'A', 'B', 'A ∪ B', 'A ∩ B', 'A - B', 'A^c'})
xlabel('outcome'), title('dark = the outcome is in the set')`,
  py:`import matplotlib.pyplot as plt

# Events on one die roll, written as sets of outcomes
S = {1, 2, 3, 4, 5, 6}
A = {2, 4, 6}                      # the roll is even
B = {4, 5, 6}                      # the roll is at least 4
names = ['S', 'A', 'B', 'A u B', 'A n B', 'A - B', 'A^c']
sets = [S, A, B, A | B, A & B, A - B, S - A]
M = []                             # row k marks the outcomes in set k
for name, E in zip(names, sets):
    print(f'{name:<5} = {{' + ', '.join(str(s) for s in sorted(E)) + '}')
    M.append([int(s in E) for s in sorted(S)])

plt.imshow(M, cmap='Greys')
plt.yticks(range(7), ['$S$', '$A$', '$B$', r'$A ∪ B$', r'$A ∩ B$', '$A-B$', '$A^c$'])
plt.xticks(range(6), range(1, 7))
plt.xlabel('outcome'); plt.title('dark = the outcome is in the set')
plt.show()`},

'sets-demorgan': {
  title:'De Morgan’s laws by computer',
  what:'Takes $S=\\{1,\\dots,10\\}$, $A$ = even numbers and $B$ = multiples of 3, and checks $(A\\cup B)^c=A^c\\cap B^c$ and $(A\\cap B)^c=A^c\\cup B^c$ by building both sides.',
  try:'Change $B$ to the multiples of 5. Predict both sides of the first law before you run it.',
  out:'(A u B)^c   = {1, 5, 7}\nA^c n B^c   = {1, 5, 7}\nfirst law holds: true\n(A n B)^c   = {1, 2, 3, 4, 5, 7, 8, 9, 10}\nA^c u B^c   = {1, 2, 3, 4, 5, 7, 8, 9, 10}\nsecond law holds: true',
  m:`% De Morgan's laws on S = {1, ..., 10}
S = 1:10;
A = S(mod(S, 2) == 0);             % even numbers
B = S(mod(S, 3) == 0);             % multiples of 3
c = @(E) setdiff(S, E);            % complement within S
show = @(name, E) fprintf('%-11s = {%s}\\n', name, strjoin(string(E), ', '));
L1 = c(union(A, B));      R1 = intersect(c(A), c(B));
L2 = c(intersect(A, B));  R2 = union(c(A), c(B));
show('(A u B)^c', L1), show('A^c n B^c', R1)
fprintf('first law holds: %s\\n', mat2str(isequal(L1, R1)))
show('(A n B)^c', L2), show('A^c u B^c', R2)
fprintf('second law holds: %s\\n', mat2str(isequal(L2, R2)))

stem(S, ismember(S, L1), 'filled', 'LineWidth', 1.3), hold on
plot(S, ismember(S, R1), 'x', 'MarkerSize', 14, 'LineWidth', 1.5), hold off
grid on, ylim([-0.1 1.3]), xlabel('outcome'), ylabel('in the set')
legend('(A ∪ B)^c', 'A^c ∩ B^c')`,
  py:`import matplotlib.pyplot as plt

# De Morgan's laws on S = {1, ..., 10}
S = set(range(1, 11))
A = {s for s in S if s % 2 == 0}   # even numbers
B = {s for s in S if s % 3 == 0}   # multiples of 3
c = lambda E: S - E                # complement within S
show = lambda name, E: print(f'{name:<11} = {{' + ', '.join(map(str, sorted(E))) + '}')
L1, R1 = c(A | B), c(A) & c(B)
L2, R2 = c(A & B), c(A) | c(B)
show('(A u B)^c', L1); show('A^c n B^c', R1)
print(f'first law holds: {str(L1 == R1).lower()}')
show('(A n B)^c', L2); show('A^c u B^c', R2)
print(f'second law holds: {str(L2 == R2).lower()}')

x = sorted(S)
plt.stem(x, [int(s in L1) for s in x], label=r'$(A ∪ B)^c$')
plt.plot(x, [int(s in R1) for s in x], 'x', markersize=14, mew=1.5, label=r'$A^c ∩ B^c$')
plt.ylim(-0.1, 1.3); plt.xlabel('outcome'); plt.ylabel('in the set')
plt.legend(); plt.grid(True)
plt.show()`},

/* -------------------------------------------------------------- 1.2 ---- */
'ax-relfreq': {
  title:'Relative frequency against probability',
  what:'Rolls a fair die $N$ times with a fixed seed and plots the running share of rolls in $A=\\{5,6\\}$ against $P(A)=1/3$. It prints $P(A)$ and whether the share after $N$ rolls lies within 0.05 of it.',
  try:'Change $A$ to the event that the roll shows a 6. Predict the level at which the curve settles, then run it.',
  out:'P(A) = |A|/|S| = 2/6 = 0.3333\nN = 2000 rolls\n|share - P(A)| < 0.05 at n = N: true',
  m:`% Relative frequency of an event A on a fair die, against P(A) = |A|/6
rng(1);
N = 2000;
A = [5 6];                         % the event: the roll is 5 or 6
x = randi(6, 1, N);                % N rolls of a fair die
hit = ismember(x, A);              % 1 when A occurs
share = cumsum(hit) ./ (1:N);      % share of rolls in A after n rolls
p = numel(A)/6;
fprintf('P(A) = |A|/|S| = %d/6 = %.4f\\n', numel(A), p)
fprintf('N = %d rolls\\n', N)
fprintf('|share - P(A)| < 0.05 at n = N: %s\\n', mat2str(abs(share(end) - p) < 0.05))

semilogx(1:N, share, 'LineWidth', 1.3), hold on
semilogx([1 N], [p p], '--', 'LineWidth', 1.3), hold off, grid on
xlabel('number of rolls n'), ylabel('share of rolls in A')
legend('running share', 'P(A)')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# Relative frequency of an event A on a fair die, against P(A) = |A|/6
rng = np.random.default_rng(1)
N = 2000
A = [5, 6]                                 # the event: the roll is 5 or 6
x = rng.integers(1, 7, N)                  # N rolls of a fair die
hit = np.isin(x, A)                        # True when A occurs
share = np.cumsum(hit) / np.arange(1, N + 1)   # share of rolls in A after n rolls
p = len(A)/6
print(f'P(A) = |A|/|S| = {len(A)}/6 = {p:.4f}')
print(f'N = {N} rolls')
print(f'|share - P(A)| < 0.05 at n = N: {str(abs(share[-1] - p) < 0.05).lower()}')

plt.semilogx(np.arange(1, N + 1), share, linewidth=1.3, label='running share')
plt.semilogx([1, N], [p, p], '--', linewidth=1.3, label='$P(A)$')
plt.xlabel('number of rolls $n$'); plt.ylabel('share of rolls in $A$')
plt.legend(); plt.grid(True)
plt.show()`},

'ax-urn': {
  title:'Counting equally likely outcomes',
  what:'Draws one ball from an urn of balls 1 to 15, with $A$ = odd and $B$ = multiple of 3. It finds $P(E)=|E|/|S|$ by counting and checks $P(A\\cup B)=P(A)+P(B)-P(A\\cap B)$ against a direct count of $A\\cup B$.',
  try:'Put balls 1 to 30 in the urn. Predict $P(A\\cup B)$ before you run it.',
  out:'|S| = 15  |A| = 8  |B| = 5  |A n B| = 3\nP(A)     = 8/15  = 0.5333\nP(B)     = 1/3   = 0.3333\nP(A n B) = 1/5   = 0.2000\nP(A) + P(B) - P(A n B) = 2/3 = 0.6667\nP(A u B) by counting   = 2/3 = 0.6667',
  m:`% An urn holds balls numbered 1 to 15; one ball is drawn at random
S = 1:15;
A = S(mod(S, 2) == 1);             % odd number
B = S(mod(S, 3) == 0);             % multiple of 3
nS = numel(S); nA = numel(A); nB = numel(B);
nAB  = numel(intersect(A, B));     % odd multiples of 3
nAuB = numel(union(A, B));         % direct count of A u B
fr = @(n) sprintf('%d/%d', n/gcd(n, nS), nS/gcd(n, nS));   % n/|S|, reduced
fprintf('|S| = %d  |A| = %d  |B| = %d  |A n B| = %d\\n', nS, nA, nB, nAB)
fprintf('P(A)     = %-5s = %.4f\\n', fr(nA), nA/nS)
fprintf('P(B)     = %-5s = %.4f\\n', fr(nB), nB/nS)
fprintf('P(A n B) = %-5s = %.4f\\n', fr(nAB), nAB/nS)
fprintf('P(A) + P(B) - P(A n B) = %s = %.4f\\n', fr(nA + nB - nAB), (nA + nB - nAB)/nS)
fprintf('P(A u B) by counting   = %s = %.4f\\n', fr(nAuB), nAuB/nS)

bar([nA nB nAB nAuB] / nS), grid on, ylabel('probability')
xticklabels({'P(A)', 'P(B)', 'P(A ∩ B)', 'P(A ∪ B)'})`,
  py:`import math
import matplotlib.pyplot as plt

# An urn holds balls numbered 1 to 15; one ball is drawn at random
S = set(range(1, 16))
A = {s for s in S if s % 2 == 1}   # odd number
B = {s for s in S if s % 3 == 0}   # multiple of 3
nS, nA, nB = len(S), len(A), len(B)
nAB, nAuB = len(A & B), len(A | B)   # odd multiples of 3; direct count of A u B
fr = lambda n: f'{n // math.gcd(n, nS)}/{nS // math.gcd(n, nS)}'   # n/|S|, reduced
print(f'|S| = {nS}  |A| = {nA}  |B| = {nB}  |A n B| = {nAB}')
print(f'P(A)     = {fr(nA):<5} = {nA/nS:.4f}')
print(f'P(B)     = {fr(nB):<5} = {nB/nS:.4f}')
print(f'P(A n B) = {fr(nAB):<5} = {nAB/nS:.4f}')
print(f'P(A) + P(B) - P(A n B) = {fr(nA + nB - nAB)} = {(nA + nB - nAB)/nS:.4f}')
print(f'P(A u B) by counting   = {fr(nAuB)} = {nAuB/nS:.4f}')

plt.bar(range(4), [nA/nS, nB/nS, nAB/nS, nAuB/nS])
plt.xticks(range(4), ['$P(A)$', '$P(B)$', r'$P(A ∩ B)$', r'$P(A ∪ B)$'])
plt.ylabel('probability'); plt.grid(True)
plt.show()`},

/* -------------------------------------------------------------- 1.3 ---- */
'cond-enum': {
  title:'Conditional probability by enumeration',
  what:'Lists the 36 equally likely pairs of two dice. Event $A$ is that the sum is at least 9, and $B$ is that the first die is at least 4. It counts $P(A\\mid B)=|A\\cap B|/|B|$ and prints $P(A)$ for comparison.',
  try:'Change $B$ to the event that the first die is at most 3. Predict $P(A\\mid B)$ before you run it.',
  out:'|B| = 18   |A n B| = 9\nP(A|B) = |A n B|/|B| = 9/18 = 0.5000\nP(A)   = |A|/36      = 10/36 = 0.2778',
  m:`% Two fair dice: A = sum is at least 9, B = first die is at least 4
[d2, d1] = meshgrid(1:6);          % all 36 equally likely pairs (d1, d2)
A = (d1 + d2 >= 9);
B = (d1 >= 4);
nB = nnz(B); nAB = nnz(A & B);
fprintf('|B| = %d   |A n B| = %d\\n', nB, nAB)
fprintf('P(A|B) = |A n B|/|B| = %d/%d = %.4f\\n', nAB, nB, nAB/nB)
fprintf('P(A)   = |A|/36      = %d/36 = %.4f\\n', nnz(A), nnz(A)/36)

plot(d1(:), d2(:), '.', 'MarkerSize', 14, 'Color', [0.7 0.7 0.7]), hold on
plot(d1(B), d2(B), 'o', 'MarkerSize', 10, 'LineWidth', 1.2)
plot(d1(A & B), d2(A & B), 'o', 'MarkerSize', 10, 'MarkerFaceColor', [0.85 0.33 0.1])
hold off, grid on, axis([0.5 6.5 0.5 6.5])
xlabel('first die'), ylabel('second die'), legend('all pairs', 'B', 'A ∩ B')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# Two fair dice: A = sum is at least 9, B = first die is at least 4
d1, d2 = np.meshgrid(np.arange(1, 7), np.arange(1, 7), indexing='ij')   # all 36 pairs
A = (d1 + d2 >= 9)
B = (d1 >= 4)
nB, nAB = B.sum(), (A & B).sum()
print(f'|B| = {nB}   |A n B| = {nAB}')
print(f'P(A|B) = |A n B|/|B| = {nAB}/{nB} = {nAB/nB:.4f}')
print(f'P(A)   = |A|/36      = {A.sum()}/36 = {A.sum()/36:.4f}')

plt.plot(d1.ravel(), d2.ravel(), '.', color='0.7', markersize=14, label='all pairs')
plt.plot(d1[B], d2[B], 'o', mfc='none', markersize=10, mew=1.2, label='$B$')
plt.plot(d1[A & B], d2[A & B], 'o', markersize=10, label=r'$A ∩ B$')
plt.axis([0.5, 6.5, 0.5, 6.5]); plt.xlabel('first die'); plt.ylabel('second die')
plt.legend(); plt.grid(True)
plt.show()`},

'cond-sim': {
  title:'Conditional probability by simulation',
  what:'Rolls two dice $N$ times with a fixed seed and keeps only the trials in which $B$ occurs. The share of those trials in which $A$ also occurs estimates $P(A\\mid B)$. The figure plots that running share against the exact value 1/2.',
  try:'Set $N=200$. Predict whether the estimate after $N$ trials still lies within 0.03 of 1/2, then run it.',
  out:'exact P(A|B) = 9/18 = 0.5000\nN = 20000 trials\n|estimate - P(A|B)| < 0.03 at n = N: true',
  m:`% P(A|B) by simulation: A = sum is at least 9, B = first die is at least 4
rng(1);
N = 20000;
d1 = randi(6, 1, N);  d2 = randi(6, 1, N);   % N rolls of two dice
A = (d1 + d2 >= 9);  B = (d1 >= 4);
nB = cumsum(B);  nB(nB == 0) = NaN;          % no estimate before B first occurs
est = cumsum(A & B) ./ nB;                   % estimate after n trials; NaN is not drawn
pAB = 9/18;                                  % exact value, by enumeration
fprintf('exact P(A|B) = 9/18 = %.4f\\n', pAB)
fprintf('N = %d trials\\n', N)
fprintf('|estimate - P(A|B)| < 0.03 at n = N: %s\\n', mat2str(abs(est(end) - pAB) < 0.03))

semilogx(1:N, est, 'LineWidth', 1.3), hold on
semilogx([1 N], [pAB pAB], '--', 'LineWidth', 1.3), hold off, grid on
ylim([0 1]), xlabel('number of trials n'), ylabel('estimate of P(A | B)')
legend('share of B-trials with A', 'exact value')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# P(A|B) by simulation: A = sum is at least 9, B = first die is at least 4
rng = np.random.default_rng(1)
N = 20000
d1 = rng.integers(1, 7, N); d2 = rng.integers(1, 7, N)  # N rolls of two dice
A = (d1 + d2 >= 9); B = (d1 >= 4)
nB = np.cumsum(B).astype(float); nB[nB == 0] = np.nan  # no estimate before B first occurs
est = np.cumsum(A & B) / nB                            # estimate after n trials; NaN is not drawn
pAB = 9/18                                             # exact value, by enumeration
print(f'exact P(A|B) = 9/18 = {pAB:.4f}')
print(f'N = {N} trials')
print(f'|estimate - P(A|B)| < 0.03 at n = N: {str(abs(est[-1] - pAB) < 0.03).lower()}')

plt.semilogx(np.arange(1, N + 1), est, linewidth=1.3, label='share of $B$-trials with $A$')
plt.semilogx([1, N], [pAB, pAB], '--', linewidth=1.3, label='exact value')
plt.ylim(0, 1); plt.xlabel('number of trials $n$'); plt.ylabel(r'estimate of $P(A | B)$')
plt.legend(); plt.grid(True)
plt.show()`},

/* -------------------------------------------------------------- 1.4 ---- */
'bayes-channel': {
  title:'Bayes’ rule on a binary channel',
  what:'A binary channel sends $X=0$ with probability 0.6 and flips 0 to 1 with probability 0.1 and 1 to 0 with probability 0.2. It finds $P(Y=0)$ by total probability and the two posteriors by Bayes’ rule.',
  try:'Set $P(X=0)=0.5$. Predict whether $P(X=0\\mid Y=0)$ rises or falls, then run it.',
  out:'P(Y=0)     = 0.6200\nP(Y=1)     = 0.3800\nP(X=0|Y=0) = 0.8710\nP(X=1|Y=1) = 0.8421',
  m:`% Binary channel: input X, output Y
p0  = 0.6;                         % P(X=0)
e01 = 0.1;                         % P(Y=1 | X=0)
e10 = 0.2;                         % P(Y=0 | X=1)
pY0 = p0*(1 - e01) + (1 - p0)*e10; % total probability
pY1 = 1 - pY0;
q00 = p0*(1 - e01) / pY0;          % Bayes: P(X=0 | Y=0)
q11 = (1 - p0)*(1 - e10) / pY1;    % Bayes: P(X=1 | Y=1)
fprintf('P(Y=0)     = %.4f\\n', pY0)
fprintf('P(Y=1)     = %.4f\\n', pY1)
fprintf('P(X=0|Y=0) = %.4f\\n', q00)
fprintf('P(X=1|Y=1) = %.4f\\n', q11)

bar([p0, q00, 1 - q11]), grid on, ylim([0 1]), ylabel('probability')
xticklabels({'P(X=0)', 'P(X=0 | Y=0)', 'P(X=0 | Y=1)'})
title('belief that X = 0, before and after Y is seen')`,
  py:`import matplotlib.pyplot as plt

# Binary channel: input X, output Y
p0 = 0.6                           # P(X=0)
e01 = 0.1                          # P(Y=1 | X=0)
e10 = 0.2                          # P(Y=0 | X=1)
pY0 = p0*(1 - e01) + (1 - p0)*e10  # total probability
pY1 = 1 - pY0
q00 = p0*(1 - e01) / pY0           # Bayes: P(X=0 | Y=0)
q11 = (1 - p0)*(1 - e10) / pY1     # Bayes: P(X=1 | Y=1)
print(f'P(Y=0)     = {pY0:.4f}')
print(f'P(Y=1)     = {pY1:.4f}')
print(f'P(X=0|Y=0) = {q00:.4f}')
print(f'P(X=1|Y=1) = {q11:.4f}')

plt.bar(range(3), [p0, q00, 1 - q11])
plt.xticks(range(3), ['$P(X=0)$', r'$P(X=0 | Y=0)$', r'$P(X=0 | Y=1)$'])
plt.ylim(0, 1); plt.ylabel('probability'); plt.grid(True)
plt.title('belief that $X=0$, before and after $Y$ is seen')
plt.show()`},

'bayes-screen': {
  title:'A screening test for a rare condition',
  what:'A test with sensitivity 0.98 and false-positive rate 0.02 screens for a condition $H$ of prevalence 0.001. It prints $P(+)$ and $P(H\\mid +)$, and plots $P(H\\mid +)$ against the prevalence on a log axis.',
  try:'Halve the false-positive rate to 0.01. Predict whether $P(H\\mid +)$ roughly doubles, then run it.',
  out:'P(+)   = 0.02096\nP(H|+) = 0.04676',
  m:`% Screening test for a rare condition H
prev = 0.001;                      % P(H), the prevalence
sens = 0.98;                       % P(+ | H), the sensitivity
fpr  = 0.02;                       % P(+ | H^c), the false-positive rate
pPos = sens*prev + fpr*(1 - prev); % total probability of a positive
post = sens*prev / pPos;           % Bayes: P(H | +)
fprintf('P(+)   = %.5f\\n', pPos)
fprintf('P(H|+) = %.5f\\n', post)

p = logspace(-4, -1, 200);         % prevalence from 1e-4 to 0.1
semilogx(p, sens*p ./ (sens*p + fpr*(1 - p)), 'LineWidth', 1.3), hold on
semilogx(prev, post, 'o', 'MarkerSize', 8, 'LineWidth', 1.5), hold off, grid on
xlabel('prevalence P(H)'), ylabel('P(H | +)')
legend('posterior', 'prevalence 0.001', 'Location', 'northwest')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# Screening test for a rare condition H
prev = 0.001                       # P(H), the prevalence
sens = 0.98                        # P(+ | H), the sensitivity
fpr = 0.02                         # P(+ | H^c), the false-positive rate
pPos = sens*prev + fpr*(1 - prev)  # total probability of a positive
post = sens*prev / pPos            # Bayes: P(H | +)
print(f'P(+)   = {pPos:.5f}')
print(f'P(H|+) = {post:.5f}')

p = np.logspace(-4, -1, 200)       # prevalence from 1e-4 to 0.1
plt.semilogx(p, sens*p / (sens*p + fpr*(1 - p)), linewidth=1.3, label='posterior')
plt.semilogx(prev, post, 'o', markersize=8, mfc='none', mew=1.5, label='prevalence 0.001')
plt.xlabel('prevalence $P(H)$'); plt.ylabel(r'$P(H | +)$')
plt.legend(loc='upper left'); plt.grid(True)
plt.show()`},

'bayes-sim': {
  title:'The screening test, simulated',
  what:'Simulates the screening test on $N$ people with a fixed seed. Among those who test positive, the share who have $H$ estimates $P(H\\mid +)$. The figure plots that running share against the exact posterior.',
  try:'Set the prevalence to 0.01. Predict the level at which the curve settles, then run it.',
  out:'exact P(H|+) = 0.04676\nN = 500000 people\n|estimate - P(H|+)| < 0.01 at n = N: true',
  m:`% The screening test simulated on N people
rng(1);
N = 500000;
prev = 0.001; sens = 0.98; fpr = 0.02;
H   = rand(1, N) < prev;                                   % who has the condition
pos = (H & rand(1, N) < sens) | (~H & rand(1, N) < fpr);   % who tests positive
nPos = cumsum(pos);  nPos(nPos == 0) = NaN;                % no estimate before the first positive
est = cumsum(H & pos) ./ nPos;                             % share of positives with H; NaN is not drawn
post = sens*prev / (sens*prev + fpr*(1 - prev));           % exact, by Bayes' rule
fprintf('exact P(H|+) = %.5f\\n', post)
fprintf('N = %d people\\n', N)
fprintf('|estimate - P(H|+)| < 0.01 at n = N: %s\\n', mat2str(abs(est(end) - post) < 0.01))

k = unique(round(logspace(1, log10(N), 400)));             % points to plot
semilogx(k, est(k), 'LineWidth', 1.3), hold on
semilogx([k(1) N], [post post], '--', 'LineWidth', 1.3), hold off, grid on
xlabel('number of people tested n'), ylabel('estimate of P(H | +)')
legend('share of positives with H', 'exact posterior')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# The screening test simulated on N people
rng = np.random.default_rng(1)
N = 500000
prev, sens, fpr = 0.001, 0.98, 0.02
H = rng.random(N) < prev                                       # who has the condition
pos = (H & (rng.random(N) < sens)) | (~H & (rng.random(N) < fpr))   # who tests positive
nPos = pos.cumsum(); est = np.cumsum(H & pos) / np.where(nPos > 0, nPos, np.nan)   # share of positives with H; NaN before the first positive is not drawn
post = sens*prev / (sens*prev + fpr*(1 - prev))                # exact, by Bayes' rule
print(f'exact P(H|+) = {post:.5f}')
print(f'N = {N} people')
print(f'|estimate - P(H|+)| < 0.01 at n = N: {str(abs(est[-1] - post) < 0.01).lower()}')

k = np.unique(np.round(np.logspace(1, np.log10(N), 400)).astype(int))   # points to plot
plt.semilogx(k, est[k - 1], linewidth=1.3, label='share of positives with $H$')
plt.semilogx([k[0], N], [post, post], '--', linewidth=1.3, label='exact posterior')
plt.xlabel('number of people tested $n$'); plt.ylabel(r'estimate of $P(H | +)$')
plt.legend(); plt.grid(True)
plt.show()`},

/* -------------------------------------------------------------- 1.5 ---- */
'indep-dice': {
  title:'Testing independence on two dice',
  what:'Takes $A$ = the sum is 8, $B$ = the sum is 7 and $C$ = the first die shows 2. It counts the 36 pairs to compare $P(A\\cap C)$ with $P(A)P(C)$ and $P(B\\cap C)$ with $P(B)P(C)$.',
  try:'Change $C$ to the event that the first die shows 6. Predict which of the two pairs is independent, then run it.',
  out:'P(A n C) = 1/36   P(A)P(C) = 5/216   dependent\nP(B n C) = 1/36   P(B)P(C) = 1/36    independent',
  m:`% Two fair dice: A = sum is 8, B = sum is 7, C = first die shows 2
[d2, d1] = meshgrid(1:6);          % all 36 equally likely pairs (d1, d2)
A = (d1 + d2 == 8);  B = (d1 + d2 == 7);  C = (d1 == 2);
fr = @(n, d) sprintf('%d/%d', n/gcd(n, d), d/gcd(n, d));   % n/d as a reduced fraction
names = {'A', 'B'};  E = {A, B};
P = zeros(2, 2);
for k = 1:2
    nEC  = nnz(E{k} & C);          % P(E n C) = nEC/36
    nEnC = nnz(E{k})*nnz(C);       % P(E)P(C) = nEnC/1296
    if 36*nEC == nEnC, verdict = 'independent'; else, verdict = 'dependent'; end
    fprintf('P(%s n C) = %-4s   P(%s)P(C) = %-5s   %s\\n', ...
        names{k}, fr(nEC, 36), names{k}, fr(nEnC, 1296), verdict)
    P(k, :) = [nEC/36, nEnC/1296];
end

bar(P), grid on, ylabel('probability')
xticklabels({'A and C', 'B and C'}), legend('P(E ∩ C)', 'P(E) P(C)')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# Two fair dice: A = sum is 8, B = sum is 7, C = first die shows 2
d1, d2 = np.meshgrid(np.arange(1, 7), np.arange(1, 7), indexing='ij')   # all 36 pairs
A = (d1 + d2 == 8); B = (d1 + d2 == 7); C = (d1 == 2)
fr = lambda n, d: f'{n // np.gcd(n, d)}/{d // np.gcd(n, d)}'   # n/d, reduced
P = []
for name, E in [('A', A), ('B', B)]:
    nEC = int((E & C).sum())       # P(E n C) = nEC/36
    nEnC = int(E.sum() * C.sum())  # P(E)P(C) = nEnC/1296
    verdict = 'independent' if 36*nEC == nEnC else 'dependent'
    print(f'P({name} n C) = {fr(nEC, 36):<4}   P({name})P(C) = {fr(nEnC, 1296):<5}   {verdict}')
    P.append([nEC/36, nEnC/1296])
P = np.array(P); x = np.arange(2)
plt.bar(x - 0.2, P[:, 0], 0.4, label=r'$P(E ∩ C)$')
plt.bar(x + 0.2, P[:, 1], 0.4, label='$P(E)P(C)$')
plt.xticks(x, ['$A$ and $C$', '$B$ and $C$'])
plt.ylabel('probability'); plt.legend(); plt.grid(True)
plt.show()`},

'indep-pairwise': {
  title:'Pairwise but not mutually independent',
  what:'Tosses two fair coins, with $A$ = the first is heads, $B$ = the second is heads and $C$ = both show the same face. Each pair passes the product test, but the triple fails it: $P(A\\cap B\\cap C)=1/4$ while $P(A)P(B)P(C)=1/8$.',
  try:'Change $C$ to the event that at least one coin shows heads. Predict whether $A$ and $C$ are still independent, then run it.',
  out:'S = {HH, HT, TH, TT}\nP(A) = 0.5000\nP(B) = 0.5000\nP(C) = 0.5000\nP(A n B) = 0.2500   P(A)P(B) = 0.2500\nP(A n C) = 0.2500   P(A)P(C) = 0.2500\nP(B n C) = 0.2500   P(B)P(C) = 0.2500\nP(A n B n C) = 0.2500   P(A)P(B)P(C) = 0.1250',
  m:`% Two fair coins: A = first is heads, B = second is heads, C = both the same
S = {'HH', 'HT', 'TH', 'TT'};      % four equally likely outcomes
A = logical([1 1 0 0]);            % indicator of each event over S
B = logical([1 0 1 0]);
C = logical([1 0 0 1]);
P = @(E) mean(E);                  % P(E) = |E|/4
fprintf('S = {%s}\\n', strjoin(S, ', '))
fprintf('P(A) = %.4f\\nP(B) = %.4f\\nP(C) = %.4f\\n', P(A), P(B), P(C))
fprintf('P(A n B) = %.4f   P(A)P(B) = %.4f\\n', P(A & B), P(A)*P(B))
fprintf('P(A n C) = %.4f   P(A)P(C) = %.4f\\n', P(A & C), P(A)*P(C))
fprintf('P(B n C) = %.4f   P(B)P(C) = %.4f\\n', P(B & C), P(B)*P(C))
fprintf('P(A n B n C) = %.4f   P(A)P(B)P(C) = %.4f\\n', P(A & B & C), P(A)*P(B)*P(C))

bar([P(A & B) P(A)*P(B); P(A & C) P(A)*P(C); P(B & C) P(B)*P(C); ...
     P(A & B & C) P(A)*P(B)*P(C)])
grid on, ylabel('probability'), xticklabels({'A, B', 'A, C', 'B, C', 'A, B, C'})
legend('intersection', 'product')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# Two fair coins: A = first is heads, B = second is heads, C = both the same
S = ['HH', 'HT', 'TH', 'TT']       # four equally likely outcomes
A = np.array([1, 1, 0, 0], bool)   # indicator of each event over S
B = np.array([1, 0, 1, 0], bool)
C = np.array([1, 0, 0, 1], bool)
P = lambda E: E.mean()             # P(E) = |E|/4
print('S = {' + ', '.join(S) + '}')
print(f'P(A) = {P(A):.4f}\\nP(B) = {P(B):.4f}\\nP(C) = {P(C):.4f}')
print(f'P(A n B) = {P(A & B):.4f}   P(A)P(B) = {P(A)*P(B):.4f}')
print(f'P(A n C) = {P(A & C):.4f}   P(A)P(C) = {P(A)*P(C):.4f}')
print(f'P(B n C) = {P(B & C):.4f}   P(B)P(C) = {P(B)*P(C):.4f}')
print(f'P(A n B n C) = {P(A & B & C):.4f}   P(A)P(B)P(C) = {P(A)*P(B)*P(C):.4f}')
x = np.arange(4)
plt.bar(x - 0.2, [P(A & B), P(A & C), P(B & C), P(A & B & C)], 0.4, label='intersection')
plt.bar(x + 0.2, [P(A)*P(B), P(A)*P(C), P(B)*P(C), P(A)*P(B)*P(C)], 0.4, label='product')
plt.xticks(x, ['$A, B$', '$A, C$', '$B, C$', '$A, B, C$'])
plt.ylabel('probability'); plt.legend(); plt.grid(True)
plt.show()`}

};
