# Pista original pop electrónica para el reel de fotos de la Muestra (76,8 s, 100 BPM: un cambio de foto por compás):
# bombo a negras, acordes «supersaw» con bombeo, sub-bajo, palmas, hi-hats y pluck. Subida antes de la foto grupal final
# (72 s) y golpe al entrar. Hecha desde cero con numpy (adaptada de la pista del reel de Títeres): sin derechos de terceros.
# Uso: python3 musica.py salida.wav
import sys, wave, numpy as np
SR = 44100; DUR = 76.8; B = .6; N = int(SR * DUR); rng = np.random.default_rng(7)
L = np.zeros(N); R = np.zeros(N)
def at(t): return int(t * SR)
def add(s, t, g=1., pan=0.):
    i = at(t); j = min(N, i + len(s)); s = s[:j - i] * g
    L[i:j] += s * (1 - max(0, pan)); R[i:j] += s * (1 + min(0, pan))
def nota(m): return 440 * 2 ** ((m - 69) / 12)
def env(n, a, d): t = np.arange(n) / SR; return np.minimum(1, t / a) * np.exp(-t / d)
def saw(f, n, det=0.):
    t = np.arange(n) / SR; ph = rng.random(); return 2 * ((t * f * (1 + det) + ph) % 1) - 1
def lowpass(x, a):
    y = np.empty_like(x); v = 0.; a = np.broadcast_to(a, x.shape)
    for i in range(len(x)): v += a[i] * (x[i] - v); y[i] = v
    return y
def bombo():
    n = at(.35); t = np.arange(n) / SR; f = 45 + 140 * np.exp(-t * 40)
    return np.tanh(2 * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 7))
def palma():
    n = at(.25); x = rng.standard_normal(n); e = np.zeros(n)
    for k in range(3): e[at(k * .01):] += np.exp(-np.arange(n - at(k * .01)) / SR / (.008 if k < 2 else .07))
    return np.diff(x, prepend=0) * e * .5
def hat(d=.04): n = at(d); return np.diff(rng.standard_normal(n), prepend=0) * env(n, .001, d / 4) * .25
def cascabel():
    n = at(.15); x = np.zeros(n)
    for f in (5200, 6900, 8400): x += np.sin(2 * np.pi * f * np.arange(n) / SR + rng.random() * 6)
    return x * env(n, .002, .04) * rng.random(n) * .4
# Progresión moderna: Fa – Do – Rem – Sib (un acorde cada 2 s)
AC = [(41, [65, 69, 72]), (36, [64, 67, 72]), (38, [65, 69, 74]), (34, [65, 70, 74])]
def acorde(t): return AC[int(t / (4 * B)) % 4]
def pad(t0, t1, g, corte=.08):
    t = t0
    while t < t1 - 1e-6:
        b, tri = acorde(t); n = at(min(4 * B, t1 - t)); x = np.zeros(n)
        for m in tri + [tri[0] + 12]:
            for d in (-.006, 0, .006): x += saw(nota(m), n, d)
        x = lowpass(x / 12, corte) * np.minimum(1, np.arange(n) / at(.01)) * np.minimum(1, (n - np.arange(n)) / at(.02))
        add(x, t, g, -.3); add(x, t, g * .9, .3); t += 4 * B
def sub(t0, t1, g=.5):
    t = t0
    while t < t1 - 1e-6:
        b, _ = acorde(t); n = at(B * .95)
        add(np.sin(2 * np.pi * nota(b + 12) * np.arange(n) / SR) * env(n, .005, .4), t + B / 2, g); t += B
def pluck(t0, t1, g=.18):
    PAT = [0, 2, 1, 2, 0, 2, 1, 3]; t = t0; k = 0
    while t < t1 - 1e-6:
        _, tri = acorde(t); m = (tri + [tri[0] + 12])[PAT[k % 8]] + 12; n = at(.2)
        x = lowpass(saw(nota(m), n) + saw(nota(m), n, .004), .3) * env(n, .002, .06)
        add(x, t, g, .4 if k % 2 else -.4); t += B / 2; k += 1
def ritmo(t0, t1, kick=True, clap=True, hats=True, jingle=True):
    t = t0; k = 0
    while t < t1 - 1e-6:
        if kick and k % 2 == 0: add(bombo(), t, .9)
        if clap and k % 4 == 2: add(palma(), t, .55)
        if hats: add(hat(), t + B / 4, .9, .2); add(hat(.02), t, .4, -.2)
        if jingle: add(cascabel(), t, .5, .5); add(cascabel(), t + B / 4, .35, -.5)
        t += B / 2; k += 1
def bombeo(t0, t1, prof=.75):           # sidechain: baja el volumen tras cada bombo
    for t in np.arange(t0, t1, B):
        i = at(t); j = min(N, at(t + B)); x = np.arange(j - i) / SR
        g = 1 - prof * np.exp(-x / .09); yield i, j, g

# Pad y bombeo se mezclan aparte
pad(0, 69.6, .5, .05); pad(69.6, 72, .5, .12); pad(72, DUR, .55, .1)
for i, j, g in bombeo(4.8, DUR): L[i:j] *= g; R[i:j] *= g
pL, pR = L.copy(), R.copy(); L[:] = 0; R[:] = 0
# 0–4,8 s intro · 4,8–69,6 s groove (pluck desde 14,4 s, pausa de bombo 38,4–43,2 s) · 69,6–72 s subida · 72 s golpe y final
ritmo(0, 4.8, kick=False, clap=False, jingle=False)
ritmo(4.8, 38.4, jingle=False); ritmo(38.4, 43.2, kick=False, jingle=False); ritmo(43.2, 69.6, jingle=False)
sub(4.8, 38.4); sub(43.2, 69.6); pluck(14.4, 38.4, .12); pluck(43.2, 69.6, .14)
for k in range(16): add(palma(), 69.6 + k * B / 4, .12 + .02 * k)
n = at(2.4); add(lowpass(rng.standard_normal(n), .05 + .4 * np.arange(n) / n) * np.linspace(0, .5, n), 69.6, 1)
add(bombo(), 72, 1.2); add(lowpass(rng.standard_normal(at(1.5)), .2) * env(at(1.5), .002, .4), 72, .5)
ritmo(72, 75.6, jingle=False); sub(72, 75.6); pluck(72, 75.6, .18)
L += pL; R += pR
fin = np.minimum(1, (N - np.arange(N)) / (SR * 1.5)); L *= fin; R *= fin
m = max(np.abs(L).max(), np.abs(R).max()); L = np.tanh(L / m * 1.5) * .85; R = np.tanh(R / m * 1.5) * .85
w = wave.open(sys.argv[1], 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
w.writeframes((np.stack([L, R], 1) * 32767).astype(np.int16).tobytes()); w.close()
