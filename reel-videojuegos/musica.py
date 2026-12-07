# Pista chiptune original (16 s, 120 BPM), hecha con ondas cuadradas, triangulares y ruido: sin derechos de terceros.
# Sigue las escenas del reel: 0–2 s gancho (blips en cada palabra) · 2 s drop · 4–5,5 s barra de carga (subida) ·
# 6–10 s niveles (melodía) · 10–12 s pausa · 12–13,5 s fechas (redoble) · 13,5 s «LEVEL UP!» y final.
# Uso: python3 musica.py salida.wav
import sys, wave, numpy as np
SR = 44100; BPM = 120; B = 60 / BPM; DUR = 16.0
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
for k in range(8): add(caja(), 1.5 + k * B / 8, .25 + .07 * k)
add(cuadrada(lambda t: nota(60) * 2 ** (t / .5 * 2), .5, .5, 10), 1.5, .08)
# 2–4 s: drop
add(ruido(.6, .25, 1), 2.0, .35)
bateria(2, 4); bajo(2, 4); arpegio(2, 4)
# 4–6 s: barra de carga: bombo y una subida que termina en «ding» al 100 %
bateria(4, 6, caja_ok=False); bajo(4, 6)
add(cuadrada(lambda t: nota(57) * 2 ** (t / 1.5 * 2), 1.5, .5, 10), 4.0, .09)
for m in (84, 88, 91): add(cuadrada(nota(m), .35, .5, .2), 5.5, .14)
# 6–10 s: niveles, cada uno con su golpe; melodía arriba
bateria(6, 10); bajo(6, 10); arpegio(6, 10, .1); melodia(6, 10)
for k in range(4): add(ruido(.3, .08, 2), 6 + k, .25)
# 10–12 s: pausa: solo arpegio y notas largas
arpegio(10, 12, .12)
add(triangular(nota(45), 2.0), 10, .35)
# 12–13,5 s: fechas, bombo y redoble creciente
bateria(12, 13, caja_ok=False); bajo(12, 13.5)
for k in range(8): add(caja(), 13 + k * B / 8, .3 + .06 * k)
# 13,5 s: «LEVEL UP!» (arpegio ascendente rápido) y final con todo
for k, m in enumerate((69, 72, 76, 81, 84, 88)): add(cuadrada(nota(m), .12, .5, .08), 13.5 + k * .055, .22)
bateria(13.85, 15.5); bajo(13.85, 15.5); arpegio(13.85, 15.5); melodia(13.85, 15.5)
for m in (57, 60, 64, 69, 72): add(cuadrada(nota(m + 12), .5, .5, .3), 15.5, .1)
add(bombo(), 15.5, 1.0); add(ruido(.8, .3, 1), 15.5, .25)

mix /= np.max(np.abs(mix)) * 1.08
mix *= np.minimum(1, (N - np.arange(N)) / at(.35))
pcm = (np.stack([mix, mix], 1) * 32767).astype('<i2')
with wave.open(sys.argv[1], 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
print('ok', DUR, 's')
