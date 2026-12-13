# Pista chiptune original (19 s, 120 BPM) para «Derriba los prejuicios»: ondas cuadradas, triangulares y ruido, sin derechos de terceros.
# Uso: python3 musica.py salida.wav
import sys, wave, numpy as np
SR = 44100; BPM = 120; B = 60 / BPM; DUR = 19.0
N = int(SR * DUR); mix = np.zeros(N); rng = np.random.default_rng(3)
def at(t): return int(t * SR)
def add(s, t, g=1.0):
    i = at(t); j = min(N, i + len(s)); mix[i:j] += g * s[:j - i]
def nota(m): return 440 * 2 ** ((m - 69) / 12)
def env(n, a=.003, d=.15):
    t = np.arange(n) / SR; return np.minimum(1, t / a) * np.exp(-t / d)
def cuadrada(f, d, duty=.5, dec=.12):
    n = at(d); t = np.arange(n) / SR; ff = f(t) if callable(f) else f
    fase = np.cumsum(np.broadcast_to(ff, t.shape)) / SR
    return (((fase % 1) < duty) * 2. - 1) * env(n, .002, dec)
def triangular(f, d):
    n = at(d); t = np.arange(n) / SR; x = 2 * np.abs(2 * ((t * f) % 1) - 1) - 1
    return x * np.minimum(1, t / .004) * np.minimum(1, (d - t) / .02)
def ruido(d, dec, color=1):
    n = at(d); x = rng.standard_normal(n)
    if color > 1: x = np.repeat(x[::color], color)[:n]   # ruido «8 bits»
    return x * env(n, .001, dec)
def bombo():
    n = at(.25); t = np.arange(n) / SR; f = 50 + 160 * np.exp(-t * 35)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 12)
def caja():
    x = ruido(.18, .05, 3) * .8; x[:at(.08)] += cuadrada(190, .08, .5, .03) * .3; return x
plato = lambda: ruido(.05, .012, 1) * .35
# La menor: i–VI–III–VII (Am, F, C, G), un acorde por compás de 2 s
ACORDES = [(45, [57, 60, 64]), (41, [57, 60, 65]), (48, [55, 60, 64]), (43, [55, 59, 62])]
def compas(t): return ACORDES[int(t / (4 * B)) % 4]
def bateria(t0, t1, caja_ok=True):
    t = t0
    while t < t1 - 1e-6:
        k = round((t - t0) / (B / 2))
        if k % 2 == 0: add(bombo(), t, 1.0)
        if caja_ok and k % 4 == 2: add(caja(), t, .7)
        add(plato(), t, .9 if k % 2 else .5)
        t += B / 2
def bajo(t0, t1):
    t = t0
    while t < t1 - 1e-6:
        r, _ = compas(t); add(triangular(nota(r if round(t / (B / 2)) % 2 == 0 else r + 12), B / 2 * .95), t, .55); t += B / 2
def arpegio(t0, t1, g=.16, oct=12):
    t = t0; k = 0
    while t < t1 - 1e-6:
        _, tri = compas(t); add(cuadrada(nota(tri[k % 3] + oct), B / 4, .25, .07), t, g); t += B / 4; k += 1
MELODIA = [69, 72, 76, 74, 72, 69, 67, 69, 65, 69, 72, 74, 72, 69, 72, 76]   # una nota por beat
def melodia(t0, t1):
    for i, m in enumerate(MELODIA):
        t = t0 + i * B / 2
        if t >= t1: break
        add(cuadrada(nota(m + 12), B / 2 * .9, .5, .16), t, .13)

# 0–2 s: gancho. Arpegio suave + un blip por palabra (0, 0,5 y 1 s) + subida y redoble
arpegio(0, 2, .07)
for t, m in ((0, 76), (.5, 79), (1.0, 84)): add(cuadrada(nota(m), .22, .5, .1), t, .35)

# 0–7,6 s: los prejuicios. Arpegio tenso y bajo; «tachón» (barrido descendente) + golpe en cada ¡FALSO!
arpegio(0, 7.6, .07); bajo(0, 7.6)
for t, m in ((0, 69), (3.5, 72)): add(cuadrada(nota(m + 12), .3, .5, .12), t, .3)   # aparece cada prejuicio
for t in (2.1, 5.6):
    add(cuadrada(lambda x: 900 * np.exp(-x * 9), .35, .5, .2), t, .3)              # tachón
    add(bombo(), t + .45, 1.2); add(ruido(.3, .08, 4), t + .45, .45)                  # sello ¡FALSO!
for k in range(8): add(caja(), 7.0 + k * B / 8, .2 + .06 * k)                         # redoble a «la verdad»
# 7,6–12,6 s: drop y melodía; blip por cada mosaico
bateria(7.6, 12.6); bajo(7.6, 12.6); arpegio(7.6, 12.6, .1); melodia(8.6, 12.6)
for t, m in ((8.6, 72), (9.2, 76), (9.8, 79), (10.4, 84)): add(cuadrada(nota(m + 12), .15, .25, .06), t, .3)
# 12,6–19 s: cierre «LEVEL UP!» y loop final
for i, m in enumerate((72, 76, 79, 84, 88, 91)): add(cuadrada(nota(m), .12, .5, .08), 12.6 + i * .06, .3)
bateria(12.9, 18.0); bajo(12.9, 18.5); arpegio(12.9, 18.5, .12)
add(bombo(), 18.0, 1); add(cuadrada(nota(81), .9, .5, .4), 18.0, .25)
mix *= np.minimum(1, (N - np.arange(N)) / (SR * .6))
mix = np.tanh(mix / np.abs(mix).max() * 1.6) * .8
w = wave.open(sys.argv[1], 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
w.writeframes((mix * 32767).astype(np.int16).tobytes()); w.close()
