# Pista original para el reel «POV: en 5 días haces tu primera película» (25 s, ~109 BPM, un compás = 2,2 s).
# Gancho con tictac y subida, groove pop con golpe y «whoosh» en cada corte de día, claqueta en el miércoles,
# obturadores y aplausos en el estreno, pausa en los créditos con impacto en «TÚ», y groove final en el afiche.
# Hecha desde cero con numpy: sin derechos de terceros.  Uso: python3 musica.py salida.wav
import sys, wave, numpy as np
from scipy.signal import lfilter
SR = 44100; DUR = 25.0; B = .55; BAR = 4 * B; N = int(SR * DUR); rng = np.random.default_rng(11)
TD, TC, TA = BAR, 6 * BAR, 8 * BAR
L = np.zeros(N); R = np.zeros(N)
def at(t): return int(t * SR)
def add(s, t, g=1., pan=0.):
    i = at(t)
    if i >= N: return
    j = min(N, i + len(s)); s = s[:j - i] * g
    L[i:j] += s * (1 - max(0, pan)); R[i:j] += s * (1 + min(0, pan))
def nota(m): return 440 * 2 ** ((m - 69) / 12)
def env(n, a, d): t = np.arange(n) / SR; return np.minimum(1, t / a) * np.exp(-t / d)
def saw(f, n, det=0.):
    t = np.arange(n) / SR; ph = rng.random(); return 2 * ((t * f * (1 + det) + ph) % 1) - 1
def lowpass(x, a):                      # filtro de un polo (coef. fijo o variable)
    if len(x) == 0: return x
    a = np.broadcast_to(np.asarray(a, float), x.shape)
    if np.all(a == a.flat[0]): return lfilter([a.flat[0]], [1, a.flat[0] - 1], x)
    y = np.empty_like(x); v = 0.
    for i, (xi, ai) in enumerate(zip(x.tolist(), a.tolist())): v += ai * (xi - v); y[i] = v
    return y
def bombo():
    n = at(.35); t = np.arange(n) / SR; f = 45 + 140 * np.exp(-t * 40)
    return np.tanh(2 * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 7))
def palma():
    n = at(.25); x = rng.standard_normal(n); e = np.zeros(n)
    for k in range(3): e[at(k * .01):] += np.exp(-np.arange(n - at(k * .01)) / SR / (.008 if k < 2 else .07))
    return np.diff(x, prepend=0) * e * .5
def hat(d=.04): n = at(d); return np.diff(rng.standard_normal(n), prepend=0) * env(n, .001, d / 4) * .25
def tic():
    n = at(.03); return np.sin(2 * np.pi * 2400 * np.arange(n) / SR) * env(n, .0005, .006)
def whoosh(d=.45):
    n = at(d); x = rng.standard_normal(n); k = np.arange(n) / n
    return lowpass(x, .02 + .4 * k ** 2) * np.sin(np.pi * k) ** 2 * .9
def impacto(d=1.2):
    n = at(d); t = np.arange(n) / SR
    return np.tanh(2.5 * np.sin(2 * np.pi * np.cumsum(38 + 90 * np.exp(-t * 18)) / SR) * np.exp(-t * 3)) + lowpass(rng.standard_normal(n), .25) * np.exp(-t * 9) * .6
def claqueta():
    n = at(.18); x = rng.standard_normal(n); t = np.arange(n) / SR
    return (np.diff(x, prepend=0) * np.exp(-t * 90) * 1.4 + np.sin(2 * np.pi * 900 * t) * np.exp(-t * 60) * .6)
def obturador():
    n = at(.09); x = np.diff(rng.standard_normal(n), prepend=0); e = np.zeros(n)
    e[:at(.012)] = 1; e[at(.05):at(.064)] = .7; return x * e * .6
def aplausos(d):
    n = at(d); x = np.zeros(n)
    for _ in range(int(d * 140)):
        i = rng.integers(0, n - at(.03)); c = palma()[:at(.03)]; x[i:i + len(c)] += c * rng.uniform(.3, 1)
    k = np.arange(n) / n; return x * np.minimum(1, k * 6) * np.minimum(1, (1 - k) * 4)
# Lam – Fa – Do – Sol, un acorde por compás
AC = [(33, [69, 72, 76]), (29, [69, 72, 77]), (36, [67, 72, 76]), (31, [67, 71, 74])]
def acorde(t): return AC[int(t / BAR) % 4]
def pad(t0, t1, g, corte=.08):
    t = t0
    while t < t1 - 1e-6:
        b, tri = acorde(t + 1e-6); d = min((np.floor(t / BAR + 1e-6) + 1) * BAR - t, t1 - t); n = at(d); x = np.zeros(n)
        for m in tri + [tri[0] - 12]:
            for dt in (-.006, 0, .006): x += saw(nota(m), n, dt)
        x = lowpass(x / 12, corte) * np.minimum(1, np.arange(n) / at(.01)) * np.minimum(1, (n - np.arange(n)) / at(.02))
        add(x, t, g, -.3); add(x, t, g * .9, .3); t += d
def bajo(t0, t1, g=.5):
    t = t0
    while t < t1 - 1e-6:
        b, _ = acorde(t + 1e-6); n = at(B / 2 * .9)
        x = lowpass(saw(nota(b + 12), n), .12) * env(n, .004, .12)
        add(x, t + B / 2, g); add(x, t + 3 * B / 4, g * .6); t += B
def pluck(t0, t1, g=.16):
    PAT = [0, 1, 2, 1, 3, 1, 2, 1]; t = t0; k = 0
    while t < t1 - 1e-6:
        _, tri = acorde(t + 1e-6); m = (tri + [tri[0] + 12])[PAT[k % 8]]; n = at(.18)
        x = lowpass(saw(nota(m), n) + saw(nota(m), n, .005), .35) * env(n, .002, .05)
        add(x, t, g, .4 if k % 2 else -.4); t += B / 2; k += 1
def ritmo(t0, t1):
    t = t0; k = 0
    while t < t1 - 1e-6:
        if k % 2 == 0: add(bombo(), t, .9)
        if k % 4 == 2: add(palma(), t, .6)
        add(hat(), t + B / 4, .9, .25); add(hat(.02), t, .35, -.25)
        t += B / 2; k += 1
def bombeo(t0, t1, prof=.7):
    for t in np.arange(t0, t1 - 1e-6, B):
        i = at(t); j = min(N, at(t + B)); x = np.arange(j - i) / SR; yield i, j, 1 - prof * np.exp(-x / .09)

# Pad aparte, con bombeo en las partes con bombo
pad(0, TD, .3, .03); pad(TD, TC, .4, .08); pad(TC, TA, .5, .05); pad(TA, DUR, .45, .1)
for i, j, g in list(bombeo(TD, TC)) + list(bombeo(TA, DUR - .6)): L[i:j] *= g; R[i:j] *= g
pL, pR = L.copy(), R.copy(); L[:] = 0; R[:] = 0
# 0–2,2 s: tictac de reloj + subida
for k in range(16): add(tic(), k * B / 4, .25 + .02 * k, .3 if k % 2 else -.3)
n = at(TD); add(lowpass(rng.standard_normal(n), .01 + .3 * (np.arange(n) / n) ** 2) * np.linspace(0, .5, n), 0)
for k in range(8): add(palma(), TD - B + k * B / 8, .1 + .05 * k)
# Días: groove + golpe y whoosh en cada corte
ritmo(TD, TC); bajo(TD, TC); pluck(TD + BAR, TC)
for k in range(5):
    tk = TD + k * BAR; add(impacto(.9), tk, .9 if k == 0 else .55); add(whoosh(), tk - .4, .5, .6 if k % 2 else -.6)
add(claqueta(), TD + 2 * BAR + 2 * B, 1.3)                                  # miércoles: ¡acción!
for k in range(4): add(obturador(), TD + 4 * BAR + 2 * B + k * B / 2, 1., .5 if k % 2 else -.5)
add(aplausos(2.6), TD + 4 * BAR + B, .8)                                     # viernes: estreno
# Créditos: pausa, bombo suave, impacto en «TÚ»
for k in range(8): add(bombo(), TC + k * B, .35)
add(whoosh(.6), TC + 2.5 - .55, .6); add(impacto(1.6), TC + 2.5, 1.1)
for k in range(8): add(palma(), TA - B + k * B / 8, .1 + .05 * k)
# Afiche: groove completo
add(impacto(1.2), TA, 1.); ritmo(TA, DUR - .6); bajo(TA, DUR - .6); pluck(TA, DUR - .6, .2)
add(impacto(1.5), DUR - .6 - 2 * B, .6)
L += pL; R += pR
fin = np.minimum(1, (N - np.arange(N)) / (SR * 1.0)); L *= fin; R *= fin
m = max(np.abs(L).max(), np.abs(R).max()); L = np.tanh(L / m * 1.6) * .85; R = np.tanh(R / m * 1.6) * .85
w = wave.open(sys.argv[1], 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
w.writeframes((np.stack([L, R], 1) * 32767).astype(np.int16).tobytes()); w.close()
