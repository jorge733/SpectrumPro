# Pista original para el reel «El mapa del rol» (24 s, 110 BPM, Fa mayor: Fa–Rem–Sib–Do): marimba y pizzicato
# saltarines, pasitos (golpes suaves) mientras la cámara viaja entre estaciones y una campanita al llegar a cada una;
# cierre con acorde abierto. Hecha desde cero con numpy. Uso: python3 musica-mapa.py salida.wav
import sys, wave, numpy as np
SR = 48000; DUR = 24.0; N = int(SR * DUR); B = 60 / 110; D = 2.9; TC = 20.3; rng = np.random.default_rng(3)
L = np.zeros(N); R = np.zeros(N)
def at(t): return int(t * SR)
def add(s, t, g=1., pan=0.):
    i = at(t); j = min(N, i + len(s))
    if j > i: s = s[:j - i] * g; L[i:j] += s * (1 - max(0, pan)); R[i:j] += s * (1 + min(0, pan))
def f(m): return 440 * 2 ** ((m - 69) / 12)
def marimba(m, d=.6):
    n = at(d); t = np.arange(n) / SR; fr = f(m)
    return (np.sin(2 * np.pi * fr * t) * np.exp(-t * 7) + .35 * np.sin(2 * np.pi * fr * 4 * t) * np.exp(-t * 30)) * np.minimum(1, t / .002)
def pizz(m, d=.4):
    n = at(d); t = np.arange(n) / SR; ph = 2 * np.pi * f(m) * t
    return (np.sin(ph) + .5 * np.sin(2 * ph) + .25 * np.sin(3 * ph)) * np.exp(-t * 11) * np.minimum(1, t / .004)
def campana(m, d=1.4):
    n = at(d); t = np.arange(n) / SR; return sum(a * np.sin(2 * np.pi * f(m) * r * t) * np.exp(-t * e) for r, a, e in ((1, 1, 3), (2.76, .4, 6), (5.4, .2, 10)))
def paso():
    n = at(.08); return np.convolve(rng.standard_normal(n), np.ones(30) / 30, 'same') * np.exp(-np.arange(n) / SR * 50)
def caja(): n = at(.06); return np.diff(rng.standard_normal(n), prepend=0) * np.exp(-np.arange(n) / SR * 70)
AC = [(41, [65, 69, 72]), (38, [62, 65, 69]), (46, [62, 65, 70]), (48, [64, 67, 72])]
for c in range(int(TC / (4 * B)) + 1):
    t0 = c * 4 * B; b, tr = AC[c % 4]
    for k in range(8):
        t = t0 + k * B / 2
        if t >= TC: break
        add(marimba(tr[[0, 1, 2, 1, 2, 0, 1, 2][k]] + (12 if k in (2, 6) else 0)), t, .16 if t > .1 else .1, -.25 + .07 * k)
        if k % 2 == 0: add(pizz(b + (7 if k == 4 else 0)), t, .3)
        if t >= D: add(caja(), t + B / 4, .05, .3)
MEL = [(0, 77, 1), (1, 76, .5), (1.5, 74, .5), (2, 72, 1), (3, 69, 1), (4, 70, 1), (5, 72, 1), (6, 74, 2),
       (8, 72, 1), (9, 74, .5), (9.5, 76, .5), (10, 77, 1), (11, 76, 1), (12, 74, 1), (13, 72, 1), (14, 72, 2)]
for t0 in np.arange(D, TC - .2, 16 * B):
    for x, m, d in MEL:
        if t0 + x * B < TC - .1: add(marimba(m + 12, .5), t0 + x * B, .1, .2)
for i in range(1, 7):                                       # viaje entre estaciones
    for j in range(6): add(paso(), i * D - .8 + j * .13, .35, -.3 if j % 2 else .3)
    add(campana(84 if i < 6 else 89), i * D - .1, .07)
for k, m in enumerate([53, 60, 65, 69, 72, 77]): add(marimba(m, 2.0), TC + k * .06, .2)
add(campana(89, 2.5), TC + .4, .08); add(pizz(41, 1.2), TC, .35)
fin = np.minimum(1, (N - np.arange(N)) / (SR * 1.0)); L *= fin; R *= fin
m = max(np.abs(L).max(), np.abs(R).max()); L = np.tanh(L / m * 1.2) * .85; R = np.tanh(R / m * 1.2) * .85
w = wave.open(sys.argv[1], 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
w.writeframes((np.stack([L, R], 1) * 32767).astype(np.int16).tobytes()); w.close()
