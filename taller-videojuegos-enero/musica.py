# Pista chiptune original para el reel del Taller de Videojuegos (16,25 s, 144 BPM, La menor: Lam–Fa–Do–Sol).
# Arpegio de onda cuadrada, bajo triangular, batería de ruido, melodía desde 2,8 s y sonido de moneda en cada moneda
# que junta el personaje (mismos tiempos que reel.js). Hecha desde cero con numpy. Uso: python3 musica.py salida.wav
import sys, wave, numpy as np
V = 1.2                                                    # velocidad, igual que en reel.js
SR = 48000; DUR = 19.5 / V; N = int(SR * DUR); B = .5 / V; rng = np.random.default_rng(7)
L = np.zeros(N); R = np.zeros(N)
def at(t): return int(t * SR)
def add(s, t, g=1., pan=0.):
    i = at(t); j = min(N, i + len(s))
    if j > i: s = s[:j - i] * g; L[i:j] += s * (1 - max(0, pan)); R[i:j] += s * (1 + min(0, pan))
def f(m): return 440 * 2 ** ((m - 69) / 12)
def cuad(m, d, duty=.5, dec=8.):
    n = at(d); t = np.arange(n) / SR; x = np.where((t * f(m)) % 1 < duty, 1., -1.)
    return x * np.exp(-t * dec) * np.minimum(1, (n - np.arange(n)) / at(.01))
def tri(m, d):
    n = at(d); t = np.arange(n) / SR; p = (t * f(m)) % 1; return (4 * np.abs(p - .5) - 1) * np.minimum(1, (n - np.arange(n)) / at(.02))
def ruido(d, dec): n = at(d); return rng.uniform(-1, 1, n) * np.exp(-np.arange(n) / SR * dec)
def bombo(): n = at(.18); t = np.arange(n) / SR; return np.sin(2 * np.pi * np.cumsum(60 + 140 * np.exp(-t * 40)) / SR) * np.exp(-t * 14)
AC = [(45, [57, 60, 64]), (41, [57, 60, 65]), (48, [55, 60, 64]), (43, [55, 59, 62])]
FIN = 16.4 / V
for c in range(int(DUR * V / 2) + 1):
    t0 = c * 2 / V; b, tr = AC[c % 4]
    if t0 >= DUR: break
    for k in range(16):                                    # arpegio en semicorcheas
        t = t0 + k * B / 4
        if t < DUR - .6: add(cuad(tr[k % 3] + (12 if k % 6 >= 3 else 0), .12, .25, 18), t, .07 if t < 2.8 / V else .055, .3)
    for k in range(8):                                     # bajo en corcheas
        t = t0 + k * B / 2
        if 2.8 / V <= t < FIN or (t < 2.8 / V and k % 2 == 0): add(tri(b + (12 if k % 2 else 0), .22), t, .32)
    if 2.8 / V <= t0 < FIN:
        for k in range(4):
            add(bombo(), t0 + k * B, .5 if k % 2 == 0 else .0)
            if k % 2: add(ruido(.15, 25), t0 + k * B, .18, -.1)
        for k in range(8): add(ruido(.04, 120), t0 + k * B / 2 + B / 4, .07, -.3)
A = [(0, 76, 2), (2, 79, 1), (3, 81, 1), (4, 79, 2), (6, 76, 2), (8, 72, 2), (10, 74, 1), (11, 76, 1), (12, 74, 4)]
Bm = [(0, 76, 2), (2, 79, 1), (3, 81, 1), (4, 84, 2), (6, 83, 2), (8, 79, 2), (10, 81, 1), (11, 79, 1), (12, 76, 4)]
for i, t0 in enumerate(np.arange(3.0 / V, FIN - .1, 4 / V)):         # melodía (frases de 2 compases)
    for x, m, d in (A if i % 2 == 0 else Bm): add(cuad(m, d * B / 2 * .95, .5, 3), t0 + x * B / 2, .09, -.15)
add(bombo(), 2.8 / V, .8); add(ruido(.5, 6), 2.8 / V, .12)
P = 6.5 / V
for l in range(3):                                          # monedas
    for u in (.35, .55, .75):
        t = l * P + u * P
        if t < DUR: add(cuad(83, .07, .5, 2), t, .13, .2); add(cuad(88, .25, .5, 9), t + .07, .13, .2)
for k, m in enumerate([69, 72, 76, 81]): add(cuad(m, 1.6 if k == 3 else .12, .5, 2.5), FIN + k * .1, .11)
add(tri(33, 1.8), FIN, .3)
fin = np.minimum(1, (N - np.arange(N)) / (SR * .8)); L *= fin; R *= fin
m = max(np.abs(L).max(), np.abs(R).max()); L = L / m * .9; R = R / m * .9
w = wave.open(sys.argv[1], 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
w.writeframes((np.stack([L, R], 1) * 32767).astype(np.int16).tobytes()); w.close()
