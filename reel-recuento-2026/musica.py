# Pista original para el reel «Recuento 2026: no eran paseos» (33 s, 80 BPM), estilo acústico luminoso:
# guitarra sola en el gancho, la banda entra con golpe en «Spoiler» (3 s), obturador en cada lugar, «tic» en cada
# aprendizaje, subida a «¡Y pasarlo increíble!» (25,5 s) y se abre en el cierre (28,5 s). Hecha desde cero con numpy: sin derechos de terceros.
# Uso: python3 musica.py salida.wav
import sys, wave, numpy as np
SR = 44100; DUR = 34.5; FIN = 28.5; B = .75; N = int(SR * DUR); rng = np.random.default_rng(11)
L = np.zeros(N); R = np.zeros(N)
def at(t): return int(t * SR)
def add(s, t, g=1., pan=0.):
    i = at(t); j = min(N, i + len(s));
    if j <= i: return
    s = s[:j - i] * g; L[i:j] += s * (1 - max(0, pan)); R[i:j] += s * (1 + min(0, pan))
def nota(m): return 440 * 2 ** ((m - 69) / 12)
def env(n, a, d): t = np.arange(n) / SR; return np.minimum(1, t / a) * np.exp(-t / d)
def cuerda(f, dur=1.2, brillo=.5):          # Karplus-Strong
    n = at(dur); p = max(2, int(SR / f)); buf = rng.uniform(-1, 1, p) * brillo + rng.uniform(-1, 1, p) * (1 - brillo) * .3
    out = np.empty(n); k = 0
    for i in range(n):
        out[i] = buf[k]; nk = (k + 1) % p; buf[k] = .996 * .5 * (buf[k] + buf[nk]); k = nk
    return out
# Do – Sol – Lam – Fa (un acorde por compás)
AC = [(48, [52, 55, 60, 64, 67]), (43, [50, 55, 59, 62, 67]), (45, [52, 57, 60, 64, 69]), (41, [53, 57, 60, 65, 69])]
def acorde(t): return AC[int(t / 3) % 4]
cache = {}
def cuerda_c(m, d):
    if (m, d) not in cache: cache[(m, d)] = cuerda(nota(m), 1.4, .6 if d else .4)
    return cache[(m, d)]
def rasgueo(t, abajo, g):
    _, tri = acorde(t); notas = tri if abajo else tri[::-1][:4]
    for k, m in enumerate(notas): add(cuerda_c(m, abajo), t + k * .012, g * (1 if abajo else .6), -.25 + .1 * k)
PATRON = [(0, 1), (1, 1), (1.5, 0), (2.5, 0), (3, 1), (3.5, 0), (4, 1), (5, 1), (5.5, 0)]   # en corcheas (de 8 por compás)
def guitarra(t0, t1, g=.32):
    for c in np.arange(t0, t1 - 1e-6, 3):
        for x, ab in PATRON:
            t = c + x * B / 2
            if t < t1: rasgueo(t, ab, g)
def bajo(t0, t1, g=.55):
    for c in np.arange(t0, t1 - 1e-6, 3):
        b, _ = acorde(c)
        for x, dm in ((0, 0), (1.5, 0), (2.25, 7)):
            n = at(.6); s = np.sin(2 * np.pi * nota(b + dm) * np.arange(n) / SR); s += .3 * np.sin(4 * np.pi * nota(b + dm) * np.arange(n) / SR)
            add(s * env(n, .01, .25), c + x, g)
def palma():
    n = at(.25); x = rng.standard_normal(n); e = np.zeros(n)
    for k in range(3): e[at(k * .01):] += np.exp(-np.arange(n - at(k * .01)) / SR / (.008 if k < 2 else .07))
    return np.diff(x, prepend=0) * e * .5
def shaker(g=.18): n = at(.07); return np.diff(rng.standard_normal(n), prepend=0) * env(n, .015, .025) * g
def bombo():
    n = at(.3); t = np.arange(n) / SR; f = 50 + 110 * np.exp(-t * 35)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 9)
def ritmo(t0, t1, palmas=True):
    for t in np.arange(t0, t1 - 1e-6, B / 4): add(shaker(.22 if int(round((t - t0) / (B / 4))) % 2 else .12), t, 1, .3)
    for t in np.arange(t0, t1 - 1e-6, B): add(bombo(), t, .55 if int(round((t - t0) / B)) % 2 == 0 else .3)
    if palmas:
        for t in np.arange(t0 + B, t1 - 1e-6, 2 * B): add(palma(), t, .45, -.2)
def silbido(t0, frases, g=.16):            # melodía silbada: (tiempo relativo en corcheas, nota, duración en corcheas)
    for x, m, d in frases:
        n = at(d * B / 2); tt = np.arange(n) / SR; f = nota(m) * (1 + .006 * np.sin(2 * np.pi * 5.5 * tt) * np.minimum(1, tt / .15))
        s = np.sin(2 * np.pi * np.cumsum(f) / SR) + rng.standard_normal(n) * .03
        add(s * np.minimum(1, tt / .03) * np.minimum(1, (n - np.arange(n)) / at(.06)), t0 + x * B / 2, g, .2)
MEL = [(0, 76, 2), (2, 79, 2), (4, 81, 1), (5, 79, 3), (8, 74, 2), (10, 79, 2), (12, 76, 4),
       (16, 72, 2), (18, 76, 2), (20, 79, 1), (21, 81, 3), (24, 77, 2), (26, 76, 2), (28, 74, 4)]
T_SP, T_N1, T_N2 = 4 * B, 6 * B, 24 * B; P1, P2 = 2 * B, 2 * B
def tic(f=1800):
    n = at(.08); t = np.arange(n) / SR; return (np.sin(2 * np.pi * f * t) + .5 * np.sin(2 * np.pi * f * 2.01 * t)) * np.exp(-t * 60)
def obturador():
    n = at(.09); x = np.diff(rng.standard_normal(n), prepend=0); e = np.zeros(n); e[:at(.012)] = 1; e[at(.05):at(.062)] = .8
    return x * e * .6
guitarra(0, T_SP, .3)
n = at(.8); add(np.convolve(rng.standard_normal(n), np.ones(40) / 40, 'same') * np.linspace(0, .5, n) ** 2, T_SP - .8, 1)
add(bombo(), T_SP, 1.2); add(palma(), T_SP, .6)
guitarra(T_SP, DUR - 1.5, .3); ritmo(T_N1, FIN - .75); bajo(T_SP, FIN)
silbido(T_N1, MEL); silbido(19.5, MEL[:7])
for i in range(9): add(obturador(), T_N1 + i * P1, .7, .3 if i % 2 else -.3)
for i in range(4): add(tic(2000 + 120 * i), 19.5 + i * P2, .55, .3 if i % 2 else -.3)
n = at(1.5); add(np.convolve(rng.standard_normal(n), np.ones(40) / 40, 'same') * np.linspace(0, .5, n) ** 2, 25.5 - 1.5, 1)
add(bombo(), 25.5, 1.1)
for i in range(4): add(obturador(), 25.5 + i * B, .6)
tc = 25.7
for k in range(14): add(palma(), tc + k * .045 + rng.random() * .02, .25, rng.uniform(-.6, .6))
n = at(1.5); add(np.convolve(rng.standard_normal(n), np.ones(40) / 40, 'same') * np.linspace(0, .5, n) ** 2, FIN - 1.5, 1)
for k in range(4): add(palma(), FIN - .75 + k * B / 4, .25 + .08 * k)
add(bombo(), FIN, 1.1)
ritmo(FIN, DUR - 1.5); bajo(FIN, DUR - 1.5, .6); silbido(FIN, MEL[:7], .18)
for k in range(5): rasgueo(DUR - 1.5 + k * .01, 1, .35)
fin = np.minimum(1, (N - np.arange(N)) / (SR * 1.0)); L *= fin; R *= fin
m = max(np.abs(L).max(), np.abs(R).max()); L = np.tanh(L / m * 1.4) * .85; R = np.tanh(R / m * 1.4) * .85
w = wave.open(sys.argv[1], 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
w.writeframes((np.stack([L, R], 1) * 32767).astype(np.int16).tobytes()); w.close()
