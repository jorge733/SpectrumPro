# Pista original para el reel de Títeres (20 s, 120 BPM): divertida y rápida, con bajo saltarín, marimba, palmas,
# un golpe en cada corte del montaje (armar.py) y un final más tranquilo bajo el cierre. Sin derechos de terceros.
# Uso: python3 musica.py salida.wav
import sys, wave, numpy as np
SR = 44100; DUR = 20.0; B = .5; N = int(SR * DUR); mix = np.zeros(N); rng = np.random.default_rng(12)
at = lambda t: int(round(t * SR)); nota = lambda m: 440 * 2 ** ((m - 69) / 12)
def add(s, t, g=1.):
    i = at(t)
    if i >= N: return
    j = min(N, i + len(s)); mix[i:j] += g * s[:j - i]
def env(n, a, d): t = np.arange(n) / SR; return t, np.minimum(1, t / a) * np.exp(-t * d)
def bombo(): t, e = env(at(.3), .002, 10); return np.sin(2 * np.pi * np.cumsum(50 + 110 * np.exp(-t * 32)) / SR) * e
def palma():
    n = at(.18); t, e = env(n, .001, 30); x = rng.standard_normal(n); return (x - np.convolve(x, np.ones(6) / 6, 'same')) * e * .6
def hat(): n = at(.05); t, e = env(n, .001, 80); x = rng.standard_normal(n); return (x - np.convolve(x, np.ones(3) / 3, 'same')) * e * .4
def marimba(m, d=.45): t, e = env(at(d), .001, 9); f = nota(m); return (np.sin(2 * np.pi * f * t) + .3 * np.sin(2 * np.pi * 4 * f * t) * np.exp(-t * 25)) * e
def bajo(m, d=.22): t = np.arange(at(d)) / SR; return np.sign(np.sin(2 * np.pi * nota(m) * t)) * .5 * np.exp(-t * 7) * np.minimum(1, t / .003)
def boing(m): t, e = env(at(.3), .001, 10); return np.sin(2 * np.pi * np.cumsum(nota(m) * (1 + .6 * np.exp(-t * 18))) / SR) * e
AC = [(48, [72, 76, 79]), (45, [72, 76, 81]), (41, [72, 77, 81]), (43, [71, 74, 79])]   # Do La- Fa Sol
for c in range(10):
    raiz, tri = AC[c % 4]; t0 = c * 2
    for k in range(8):
        t = t0 + k * .25
        if t < 13 and k % 2 == 0: add(bajo(raiz - 12 + (12 if k % 4 == 2 else 0)), t, .35)
    for k, r in enumerate((0, .5, .75, 1.25, 1.5, 1.75)):
        add(marimba(tri[k % 3] + (12 if t0 >= 13 and k == 5 else 0)), t0 + r, .26 if t0 < 13 else .2)
for k in range(40):
    t = k * B
    if t < 12.5:
        add(bombo(), t, .9); add(hat(), t + .25, .5)
        if k % 2: add(palma(), t, .45)
    elif t >= 13 and k % 2 == 0: add(bombo(), t, .5)
CORTES = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 9.5, 10, 10.5, 11]
for i, t in enumerate(CORTES): add(boing(60 + (i * 5) % 12), t, .22)
for k in range(8): add(palma(), 12 + k * .125, .2 + .05 * k)       # redoble hacia el cierre
add(bombo(), 13, 1.1)
mix /= np.abs(mix).max() * 1.1; mix *= np.minimum(1, (N - np.arange(N)) / at(1.2))
pcm = (np.stack([mix, mix], 1) * 32767).astype('<i2')
with wave.open(sys.argv[1], 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
print('ok')
