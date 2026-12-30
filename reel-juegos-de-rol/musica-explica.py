# Pista original de aventura para el reel explicativo del Taller de Juegos de Rol (25 s, 100 BPM, Re menor: Rem–Sib–Fa–Do).
# Dados que ruedan (0–1,6 s) y campanada de «¡Crítico!», luego arpa (Karplus-Strong), bajo, colchón, tambores y una
# melodía de flauta; sube antes del cierre (14,4 s) y termina en un acorde que queda sonando. Hecha desde cero con numpy.
# Uso: python3 musica.py salida.wav
import sys, wave, numpy as np
SR = 48000; DUR = 25.0; N = int(SR * DUR); B = .6; rng = np.random.default_rng(5)
L = np.zeros(N); R = np.zeros(N)
def at(t): return int(t * SR)
def add(s, t, g=1., pan=0.):
    i = at(t); j = min(N, i + len(s))
    if j > i: s = s[:j - i] * g; L[i:j] += s * (1 - max(0, pan)); R[i:j] += s * (1 + min(0, pan))
def f(m): return 440 * 2 ** ((m - 69) / 12)
def env(n, a, d): t = np.arange(n) / SR; return np.minimum(1, t / a) * np.exp(-t / d)
cache = {}
def arpa(m, d=1.6):
    if m not in cache:
        n = at(d); p = max(2, int(SR / f(m))); buf = rng.uniform(-1, 1, p); out = np.empty(n); k = 0
        for i in range(n): out[i] = buf[k]; nk = (k + 1) % p; buf[k] = .995 * .5 * (buf[k] + buf[nk]); k = nk
        cache[m] = out
    return cache[m]
def seno(m, d, a=.02, dec=1.): n = at(d); t = np.arange(n) / SR; return np.sin(2 * np.pi * f(m) * t) * env(n, a, dec) * np.minimum(1, (n - np.arange(n)) / at(.05))
def flauta(m, d):
    n = at(d); t = np.arange(n) / SR; fr = f(m) * (1 + .005 * np.sin(2 * np.pi * 5 * t) * np.minimum(1, t / .2))
    ph = 2 * np.pi * np.cumsum(fr) / SR; s = np.sin(ph) + .25 * np.sin(2 * ph) + rng.standard_normal(n) * .02
    return s * np.minimum(1, t / .06) * np.minimum(1, (n - np.arange(n)) / at(.08))
def tambor(fr=90, d=.5): n = at(d); t = np.arange(n) / SR; return np.sin(2 * np.pi * np.cumsum(fr * (1 + .8 * np.exp(-t * 30))) / SR) * np.exp(-t * 7)
def clic(): n = at(.03); return np.diff(rng.standard_normal(n), prepend=0) * np.exp(-np.arange(n) / SR * 200)
AC = [(38, [50, 53, 57, 62]), (34, [50, 53, 58, 62]), (41, [48, 53, 57, 60]), (36, [48, 52, 55, 60])]
T0, FIN = 2.5, 21.6
# dados rodando y crítico
for k in range(30):
    t = rng.uniform(0, 1.55) * (1 - .3 * rng.random()); add(clic(), t, .5 * (1 - t / 2), rng.uniform(-.5, .5))
for k, m in enumerate([74, 81, 86]): add(seno(m, 2.2, .005, .6), 1.6 + k * .06, .16)
add(tambor(70, .9), 1.6, .6)
for k in range(24):                                          # segunda tirada (10,2–11,4 s) y campanada del 20
    t = 10.2 + rng.uniform(0, 1.15); add(clic(), t, .45, rng.uniform(-.5, .5))
for k, m in enumerate([74, 81, 86]): add(seno(m, 2.2, .005, .6), 11.4 + k * .06, .16)
# banda
for c in range(20):
    t0 = T0 + c * 4 * B
    if t0 >= FIN: break
    b, tr = AC[c % 4]
    add(seno(b, 4 * B, .05, 3) + .4 * seno(b + 12, 4 * B, .05, 3), t0, .3)                     # bajo
    for m in tr: add(seno(m, 4 * B, .4, 4), t0, .035, .2)                                       # colchón
    for k in range(8): add(arpa(tr[[0, 1, 2, 3, 2, 1, 2, 3][k]] + 12), t0 + k * B / 2, .14, -.3 + .08 * k)
    for x, fr, g in ((0, 80, .55), (1.5, 110, .3), (2, 80, .45), (3, 130, .3), (3.5, 110, .25)):
        if t0 + x * B < FIN: add(tambor(fr), t0 + x * B, g)
MEL = [(0, 74, 1.5), (1.5, 72, .5), (2, 69, 1), (3, 70, 1), (4, 69, 2), (6, 65, 1), (7, 67, 1),
       (8, 69, 1.5), (9.5, 70, .5), (10, 72, 1), (11, 74, 1), (12, 72, 3), (15, 69, 1)]
for t0 in (T0 + 4 * B * 2, T0 + 4 * B * 2 + 16 * B, T0 + 4 * B * 2 + 32 * B):
    for x, m, d in MEL:
        if t0 + x * B < FIN - .1: add(flauta(m + 12, d * B * .95), t0 + x * B, .07, .15)
n = at(1.2); add(np.convolve(rng.standard_normal(n), np.ones(60) / 60, 'same') * np.linspace(0, .5, n) ** 2, FIN - 1.2, 1)
add(tambor(60, 1.2), FIN, .9)
for k, m in enumerate([50, 57, 62, 65, 69, 74]): add(arpa(m, 2.6), FIN + k * .05, .2, -.3 + .12 * k)
add(seno(38, 2.6, .05, 1.5), FIN, .35)
fin = np.minimum(1, (N - np.arange(N)) / (SR * .9)); L *= fin; R *= fin
m = max(np.abs(L).max(), np.abs(R).max()); L = np.tanh(L / m * 1.3) * .85; R = np.tanh(R / m * 1.3) * .85
w = wave.open(sys.argv[1], 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
w.writeframes((np.stack([L, R], 1) * 32767).astype(np.int16).tobytes()); w.close()
