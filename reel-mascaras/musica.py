# Pista original para el reel moderno de máscaras (16 s, 120 BPM): bombo en negras, palmas en 2 y 4, shaker,
# sub bajo y marimba, más un golpe de papel/cartón en cada cambio de máscara (sincronizado con reel.py).
# Todo generado por código: sin derechos de terceros.  Uso: python3 musica.py salida.wav
import sys, wave, numpy as np
SR = 44100; DUR = 16.0; B = .5; N = int(SR * DUR); mix = np.zeros(N); rng = np.random.default_rng(11)
def at(t): return int(round(t * SR))
def add(s, t, g=1.0):
    i = at(t); j = min(N, i + len(s))
    if i < N: mix[i:j] += g * s[:j - i]
def nota(m): return 440 * 2 ** ((m - 69) / 12)
def env(n, ataque, caida): t = np.arange(n) / SR; return t, np.minimum(1, t / ataque) * np.exp(-t * caida)
def hp(x): return x - np.convolve(x, np.ones(8) / 8, 'same')
def lp(x, k=8): return np.convolve(x, np.ones(k) / k, 'same')
def bombo():
    t, e = env(at(.35), .002, 9); f = 50 + 90 * np.exp(-t * 30); return np.sin(2 * np.pi * np.cumsum(f) / SR) * e
def palma():
    s = np.zeros(at(.25))
    for d in (0, .011, .022):
        n = at(.2); t, e = env(n, .001, 28 if d == .022 else 120); i = at(d); s[i:i + n] += hp(rng.standard_normal(n)) * e
    return s * .6
def shaker(): t, e = env(at(.07), .004, 60); return hp(hp(rng.standard_normal(len(t)))) * e * .5
def sub(m, d): t = np.arange(at(d)) / SR; return np.sin(2 * np.pi * nota(m) * t) * np.minimum(1, t / .01) * np.minimum(1, (d - t) / .05)
def marimba(m, d=.6):
    t, e = env(at(d), .001, 7); f = nota(m); return (np.sin(2 * np.pi * f * t) + .25 * np.sin(2 * np.pi * f * 4 * t) * np.exp(-t * 30)) * e
def papel(g=1.):   # golpe de cartón: ruido grave filtrado + «tump»
    t, e = env(at(.14), .001, 35); return (lp(rng.standard_normal(len(t)), 6) * 1.2 + np.sin(2 * np.pi * 120 * t) * .8) * e * g
# La menor – Fa – Do – Sol, 2 s cada acorde
ACORDES = [(45, [69, 72, 76]), (41, [69, 72, 77]), (48, [67, 72, 76]), (43, [67, 71, 74])]
RIT = [0, .75, 1.0, 1.5, 1.75]
for c in range(8):
    t0 = c * 2; raiz, tri = ACORDES[c % 4]
    for k, r in enumerate(RIT):
        if t0 + r < 15.5: add(marimba(tri[k % 3] + (12 if k == 4 else 0)), t0 + r, .3)
    if t0 >= 2 and t0 < 14: add(sub(raiz, 1.9), t0, .55)
for k in range(32):
    t = k * B
    if 2 <= t < 13.5 or t >= 14: add(bombo(), t, .9)
    if t >= 2 and k % 2 == 1 and t < 13.5: add(palma(), t, .45)
    if t >= 6 and t < 13.5: add(shaker(), t + B / 2, .35); add(shaker(), t, .2)
for t in np.arange(12.75, 13.5, .125): add(palma(), t, .2 + .3 * (t - 12.75))   # redoble antes del final
add(bombo(), 13.5, 1.1); add(sub(45, 2.4), 13.5, .6)
for m in (69, 72, 76, 81): add(marimba(m, 2.0), 13.5, .25)
# cambios de máscara (igual que reel.py)
for k in range(8): add(papel(), k * .25, .5)
for k in range(8): add(papel(), 2 + k * B, .4)
for k in range(12): add(papel(.7), 6 + k * B, .3)
for j in range(4): add(papel(), 12 + j * .25, .45)
for k in range(3): add(papel(), 13.5 + k, .4)
mix /= np.max(np.abs(mix)) * 1.1
mix *= np.minimum(1, (N - np.arange(N)) / at(.6))
pcm = (np.stack([mix, mix], 1) * 32767).astype('<i2')
with wave.open(sys.argv[1], 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
print('ok')
