# Pista original para el reel de máscaras (18 s, 90 BPM): kalimba suave, bajo cálido y shaker, más sonidos
# «hechos a mano» sincronizados con el video: papel que cae, tijeras al cortar los ojos y pincel en cada trazo.
# Todo generado por código: sin derechos de terceros.  Uso: python3 musica.py salida.wav
import sys, wave, numpy as np
SR = 44100; DUR = 18.0; B = 60 / 90; N = int(SR * DUR); mix = np.zeros(N); rng = np.random.default_rng(9)
def at(t): return int(t * SR)
def add(s, t, g=1.0):
    i = at(t); j = min(N, i + len(s)); mix[i:j] += g * s[:j - i]
def nota(m): return 440 * 2 ** ((m - 69) / 12)
def lp(x, k):
    y = np.empty_like(x); a = 0.
    for i, v in enumerate(x): a += k * (v - a); y[i] = a
    return y
def kalimba(m, d=1.4):
    n = at(d); t = np.arange(n) / SR; f = nota(m)
    x = np.sin(2 * np.pi * f * t) + .35 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t * 18) + .15 * np.sin(2 * np.pi * f * 2 * t)
    return x * np.minimum(1, t / .002) * np.exp(-t * 3.2)
def bajo(m, d):
    n = at(d); t = np.arange(n) / SR; x = np.sin(2 * np.pi * nota(m) * t) + .3 * np.sin(4 * np.pi * nota(m) * t)
    return x * np.minimum(1, t / .02) * np.minimum(1, (d - t) / .1) * .8
def shaker():
    n = at(.09); x = rng.standard_normal(n); x = x - lp(x, .5); t = np.arange(n) / SR
    return x * np.minimum(1, t / .01) * np.exp(-t * 45) * .25
def papel():      # papel que cae sobre el cartón
    n = at(.16); x = rng.standard_normal(n); x = lp(x, .25); t = np.arange(n) / SR
    golpe = np.sin(2 * np.pi * 95 * t) * np.exp(-t * 40)
    return (x * np.exp(-t * 30) * .9 + golpe * .6)
def tijera():
    s = np.zeros(at(.25))
    for k, d in enumerate((0, .09)):
        n = at(.05); x = rng.standard_normal(n); x = x - lp(x, .7); t = np.arange(n) / SR
        i = at(d); s[i:i + n] += x * np.exp(-t * 90) * (1 if k else .7)
    return s
def pincel(d=.45):
    n = at(d); x = rng.standard_normal(n); x = lp(x, .35) - lp(x, .05); t = np.arange(n) / SR
    return x * np.sin(np.pi * t / d) ** 2 * 1.4
# Fa mayor — Re menor — Si♭ — Do (I–vi–IV–V), un acorde por compás de 4 beats (2,67 s)
ACORDES = [(41, [65, 69, 72]), (38, [62, 65, 69]), (46, [62, 65, 70]), (48, [64, 67, 72])]
PATRON = [0, 2, 1, 2, 0, 2, 1, 2]
t = 0.; c = 0
while t < DUR - .5:
    raiz, tri = ACORDES[c % 4]
    for k, idx in enumerate(PATRON):          # kalimba en corcheas
        tt = t + k * B / 2
        if tt < DUR - .6: add(kalimba(tri[idx] + (12 if k == 6 else 0)), tt, .22 if t < 1.5 else .3)
    if t >= 1.5: add(bajo(raiz, 4 * B * .95), t, .35)
    if t >= 3.4:
        for k in range(8): add(shaker(), t + k * B / 2 + (B / 4 if k % 2 else 0) * .1, .6 if k % 2 else .35)
    t += 4 * B; c += 1
# sonidos sincronizados con el video
for te in (.25, .75, 1.5, 3.4, 7.0, 10.0, 10.25, 10.75, 12.0, 12.5, 12.85, 14.75, 15.1, 15.6, 16.2): add(papel(), te, .55)
for te in (3.25, 3.45): add(tijera(), te, .6)
for k in range(18): add(papel()[:at(.08)], 1.5 + k * 1.6 / 18, .25)   # piezas que se pegan
for te in (3.6, 4.1, 4.6, 5.1, 5.6, 6.1, 6.5): add(pincel(), te, .45)
for te, m in ((7.8, 84), (8.6, 77), (9.5, 81)): add(kalimba(m, 1.0), te, .35)
add(kalimba(77, 2.5), 16.2, .4); add(kalimba(81, 2.5), 16.3, .35); add(kalimba(84, 2.5), 16.4, .3)
mix /= np.max(np.abs(mix)) * 1.1
mix *= np.minimum(1, (N - np.arange(N)) / at(.8))
pcm = (np.stack([mix, mix], 1) * 32767).astype('<i2')
with wave.open(sys.argv[1], 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
print('ok')
