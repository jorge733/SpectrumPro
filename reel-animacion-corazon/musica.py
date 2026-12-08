# Música original para el reel emotivo (37 s): piano suave en La menor (Am–F–C–G, 66 BPM), colchón de cuerdas y
# latidos de corazón en el mismo pulso que reel.py (B0 + k*P). Todo generado por código: sin derechos de terceros.
# Uso: python3 musica.py salida.wav [sin-latidos]
import sys, wave, numpy as np
SR = 44100; DUR = 37.0; N = int(SR * DUR); P = 60 / 66; B0 = .3
L_ = np.zeros(N); R_ = np.zeros(N); rng = np.random.default_rng(5)
at = lambda t: int(round(t * SR)); nota = lambda m: 440 * 2 ** ((m - 69) / 12)
def add(s, t, g=1., pan=0.):
    i = at(t)
    if i >= N: return
    j = min(N, i + len(s)); L_[i:j] += g * (1 - pan) * s[:j - i]; R_[i:j] += g * (1 + pan) * s[:j - i]
def piano(m, d=3.5):
    n = at(d); t = np.arange(n) / SR; f = nota(m); s = np.zeros(n)
    for h, a in ((1, 1), (2, .45), (3, .18), (4, .08)): s += a * np.sin(2 * np.pi * f * h * t * (1 + .0004 * h)) * np.exp(-t * (1.1 + h * .7))
    return s * np.minimum(1, t / .004)
def cuerda(m, d):
    n = at(d); t = np.arange(n) / SR; f = nota(m)
    s = sum(np.sin(2 * np.pi * f * (1 + dt) * t + ph) for dt, ph in ((0, 0), (.003, 1), (-.003, 2)))
    return s / 3 * np.minimum(1, t / 1.2) * np.minimum(1, (d - t) / 1.0)
def latido():
    s = np.zeros(at(.5))
    for d, g, f0 in ((0, 1, 62), (.27, .65, 55)):
        n = at(.2); t = np.arange(n) / SR; f = f0 + 40 * np.exp(-t * 40)
        x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 22) * np.minimum(1, t / .006); i = at(d); s[i:i + n] += g * x
    return s
ACORDES = [(45, [57, 60, 64]), (41, [57, 60, 65]), (48, [55, 60, 64]), (43, [55, 59, 62])]
BAR = 4 * P
# latidos: suaves al inicio, fuertes en el acercamiento al corazón (9,3–14 s) y en el cierre (29,6 s →)
k = 0
while True:
    t = B0 + k * P; k += 1
    if t > 35.6: break
    if 13.9 < t < 29.6: g = .35
    elif 9.0 < t <= 13.9 or t >= 29.6: g = 1.0
    else: g = .45 + .3 * t / 9
    if 'sin-latidos' not in sys.argv: add(latido(), t, g * .9)
# piano: entra a los 3 s; arpegio en negras, más notas a partir de 14 s; sube en el momento en que «lo decimos» (25,3 s)
t0 = 3.0; c = 0
while t0 < 29.6:
    raiz, tri = ACORDES[c % 4]
    add(piano(raiz - 12, 4.0), t0, .35)
    for b in range(4):
        tb = t0 + b * P
        if tb >= 29.6: break
        m = [tri[0], tri[1], tri[2], tri[1]][b] + 12
        add(piano(m), tb, .22 if tb < 14 else .27, pan=(-.3 if b % 2 else .3))
        if tb >= 14 and b % 2 == 0: add(piano(m + 12, 2.0), tb + P / 2, .09)
    if t0 >= 14: add(cuerda(tri[0], BAR + 1), t0, .10 if t0 < 25 else .16); add(cuerda(tri[2], BAR + 1), t0, .07 if t0 < 25 else .12)
    t0 += BAR; c += 1
# cierre: Fa → Do mayor, notas largas, y el último latido queda solo
add(piano(41 - 12, 5), 29.6, .35); [add(piano(m + 12, 4), 29.6 + i * .12, .2) for i, m in enumerate((57, 60, 65, 69))]
add(cuerda(57, 3.8), 29.6, .14)
add(piano(36, 6), 33.2, .4); [add(piano(m + 12, 5), 33.2 + i * .14, .22) for i, m in enumerate((55, 60, 64, 67, 72))]
add(cuerda(60, 3.8), 33.2, .14); add(cuerda(64, 3.8), 33.2, .1)
# reverberación sencilla
ir = rng.standard_normal(at(1.8)) * np.exp(-np.arange(at(1.8)) / SR / .45); ir[0] = 0; ir /= np.abs(ir).sum() / 6
def rev(x): return x + .35 * np.convolve(x, ir)[:N]
L_, R_ = rev(L_), rev(R_)
mx = max(np.abs(L_).max(), np.abs(R_).max()) * 1.12; L_ /= mx; R_ /= mx
fade = np.minimum(1, (N - np.arange(N)) / at(1.2)); L_ *= fade; R_ *= fade
pcm = (np.stack([L_, R_], 1) * 32767).astype('<i2')
with wave.open(sys.argv[1], 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
print('ok')
