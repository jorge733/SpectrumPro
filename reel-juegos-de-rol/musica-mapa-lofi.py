# Pista lo-fi hip hop original para el reel «El mapa del rol» (24 s, 88 BPM, Rem9–Sol13–Domaj9–Lam7):
# piano eléctrico tipo Rhodes, bajo sub, batería con swing, crujido de vinilo y filtro suave.
# La batería entra en la primera estación (2,9 s); en cada viaje del mapa suena un «whoosh» y al llegar un brillo suave;
# en el cierre (20,3 s) se corta la batería y queda el acorde. Hecha desde cero con numpy: sin derechos de terceros,
# apta para promocionar pagado. Uso: python3 musica-mapa-lofi.py salida.wav
import sys, wave, numpy as np
SR = 48000; DUR = 24.0; N = int(SR * DUR); B = 60 / 88; BAR = 4 * B; D = 2.9; TC = 20.3; rng = np.random.default_rng(21)
L = np.zeros(N); R = np.zeros(N)
def at(t): return int(t * SR)
def add(s, t, g=1., pan=0.):
    i = at(t); j = min(N, i + len(s))
    if j > i: s = s[:j - i] * g; L[i:j] += s * (1 - max(0, pan)); R[i:j] += s * (1 + min(0, pan))
def f(m): return 440 * 2 ** ((m - 69) / 12)
def lp(x, fc):
    a = np.exp(-2 * np.pi * fc / SR); y = np.empty_like(x); z = 0.
    for i in range(len(x)): z = (1 - a) * x[i] + a * z; y[i] = z
    return y
def rhodes(m, d):
    n = at(d); t = np.arange(n) / SR; fr = f(m)
    mod = np.sin(2 * np.pi * fr * t) * 1.6 * np.exp(-t * 4)
    s = np.sin(2 * np.pi * fr * t + mod) * np.exp(-t * 1.1) * (1 + .12 * np.sin(2 * np.pi * 4.5 * t))
    return s * np.minimum(1, t / .004) * np.minimum(1, (n - np.arange(n)) / at(.08))
def sub(m, d):
    n = at(d); t = np.arange(n) / SR; return np.sin(2 * np.pi * f(m) * t) * np.minimum(1, t / .01) * np.exp(-t * .8) * np.minimum(1, (n - np.arange(n)) / at(.05))
def bombo():
    n = at(.35); t = np.arange(n) / SR; return np.sin(2 * np.pi * np.cumsum(45 + 80 * np.exp(-t * 30)) / SR) * np.exp(-t * 8)
def caja():
    n = at(.25); t = np.arange(n) / SR
    return lp(rng.standard_normal(n), 3500) * np.exp(-t * 18) * 1.4 + .4 * np.sin(2 * np.pi * 190 * t) * np.exp(-t * 25)
def hat(o=False):
    n = at(.12 if o else .04); x = np.diff(rng.standard_normal(n), prepend=0); return x * np.exp(-np.arange(n) / SR * (25 if o else 90))
AC = [(38, [53, 57, 60, 64]), (43, [53, 57, 59, 64]), (36, [52, 55, 59, 62]), (45, [55, 60, 64, 67])]
nb = int(DUR / BAR) + 1
for c in range(nb):
    t0 = c * BAR; b, tr = AC[c % 4]
    if t0 >= DUR - .5: break
    fin = t0 >= TC
    for hit, dur, g in ((0, 2.4 * B, .1), (2.5 * B, 1.4 * B, .07)):          # acordes de Rhodes, un poco «arrastrados»
        if t0 + hit < DUR - .3 and not (fin and hit > 0):
            for k, m in enumerate(tr): add(rhodes(m, dur if not fin else 3.5), t0 + hit + k * .012, g, -.3 + .2 * k)
    if t0 < TC:
        add(sub(b, 2 * B), t0, .32); add(sub(b, 1.4 * B), t0 + 2.5 * B, .26)
    if D - .05 <= t0 < TC or (t0 < D and t0 + BAR > D):
        sw = .07 * B                                                          # swing de las semicorcheas impares
        for x, kind in ((0, 'k'), (1.75, 'k'), (2.5, 'k'), (1, 's'), (3, 's')):
            t = t0 + x * B
            if D - .05 <= t < TC: add(bombo() if kind == 'k' else caja(), t, .55 if kind == 'k' else .3, 0 if kind == 'k' else .05)
        for h in range(8):
            t = t0 + h * B / 2 + (sw if h % 2 else 0)
            if D - .05 <= t < TC: add(hat(h == 7), t, .09 if h % 2 else .13, .25)
for i in range(1, 7):                                         # viajes del mapa y llegada a cada estación
    n = at(.8); x = lp(rng.standard_normal(n), 2500) * np.linspace(0, 1, n) ** 2
    add(x, i * D - .8, .18, -.2 if i % 2 else .2)
    n = at(1.2); t = np.arange(n) / SR; add(np.sin(2 * np.pi * f(88) * t) * np.exp(-t * 5), i * D - .05, .035, .3)
n = at(DUR); cr = np.zeros(n); idx = rng.integers(0, n, 400); cr[idx] = rng.uniform(-1, 1, 400)       # vinilo
add(lp(cr, 6000) * 2 + lp(rng.standard_normal(n), 1200) * .02, 0, .5)
L[:] = lp(L, 9000); R[:] = lp(R, 9000)
fade = np.minimum(1, (N - np.arange(N)) / (SR * 1.2)); L *= fade; R *= fade
m = max(np.abs(L).max(), np.abs(R).max()); L = np.tanh(L / m * 1.3) * .85; R = np.tanh(R / m * 1.3) * .85
w = wave.open(sys.argv[1], 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
w.writeframes((np.stack([L, R], 1) * 32767).astype(np.int16).tobytes()); w.close()
