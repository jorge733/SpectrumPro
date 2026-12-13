# Pista original y alegre para el reel «¡Partimos mañana!» (12 s, 120 BPM): bombo, palmas, marimba y un golpe en cada
# entrada de elementos (0,2 · 0,5 · 0,9 · 1,6 · 2,4 · 3,2 · 4,0 · 4,8 · 5,3 s, igual que generar.js). Sin derechos de terceros.
# Uso: python3 musica.py salida.wav
import sys, wave, numpy as np
SR = 44100; DUR = 12.0; B = .5; N = int(SR * DUR); mix = np.zeros(N); rng = np.random.default_rng(4)
at = lambda t: int(round(t * SR)); nota = lambda m: 440 * 2 ** ((m - 69) / 12)
def add(s, t, g=1.):
    i = at(t)
    if i >= N: return
    j = min(N, i + len(s)); mix[i:j] += g * s[:j - i]
def env(n, a, d): t = np.arange(n) / SR; return t, np.minimum(1, t / a) * np.exp(-t * d)
def bombo(): t, e = env(at(.3), .002, 10); return np.sin(2 * np.pi * np.cumsum(50 + 100 * np.exp(-t * 30)) / SR) * e
def palma():
    n = at(.18); t, e = env(n, .001, 30); x = rng.standard_normal(n); return (x - np.convolve(x, np.ones(6) / 6, 'same')) * e * .6
def marimba(m, d=.5): t, e = env(at(d), .001, 8); f = nota(m); return (np.sin(2 * np.pi * f * t) + .3 * np.sin(2 * np.pi * 4 * f * t) * np.exp(-t * 25)) * e
def pop(m): t, e = env(at(.25), .001, 18); return np.sin(2 * np.pi * nota(m) * t * (1 + .3 * np.exp(-t * 40))) * e
AC = [(48, [72, 76, 79]), (45, [72, 76, 81]), (41, [72, 77, 81]), (43, [71, 74, 79])]   # C Am F G
for c in range(6):
    raiz, tri = AC[c % 4]; t0 = c * 2
    for k, r in enumerate((0, .5, .75, 1.25, 1.5)): add(marimba(tri[k % 3]), t0 + r, .28)
    t = np.arange(at(1.9)) / SR; add(np.sin(2 * np.pi * nota(raiz - 12) * t) * np.minimum(1, (1.9 - t) / .1), t0, .35 if c else 0)
for k in range(24):
    t = k * B
    if t >= 2: add(bombo(), t, .9)
    if t >= 2 and k % 2: add(palma(), t, .45)
for t, m in zip((.2, .5, .9, 1.6, 2.4, 3.2, 4.0, 4.8, 5.3), (72, 76, 79, 84, 79, 83, 86, 88, 91)): add(pop(m), t, .35)
mix /= np.abs(mix).max() * 1.1; mix *= np.minimum(1, (N - np.arange(N)) / at(.8))
pcm = (np.stack([mix, mix], 1) * 32767).astype('<i2')
with wave.open(sys.argv[1], 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
print('ok')
