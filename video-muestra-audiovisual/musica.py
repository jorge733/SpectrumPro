# Música de fondo original y suave para el video de la Muestra (piano y colchón de cuerdas, Do mayor I–V–vi–IV, 72 BPM).
# Generada por código: sin derechos de terceros.  Uso: python3 musica.py salida.wav <duración-en-segundos>
import sys, wave, numpy as np
SR = 44100; DUR = float(sys.argv[2]); N = int(SR * DUR); P = 60 / 72
L_ = np.zeros(N); R_ = np.zeros(N); rng = np.random.default_rng(8)
at = lambda t: int(round(t * SR)); nota = lambda m: 440 * 2 ** ((m - 69) / 12)
def add(s, t, g=1., pan=0.):
    i = at(t)
    if i >= N: return
    j = min(N, i + len(s)); L_[i:j] += g * (1 - pan) * s[:j - i]; R_[i:j] += g * (1 + pan) * s[:j - i]
def piano(m, d=3.0):
    n = at(d); t = np.arange(n) / SR; f = nota(m); s = np.zeros(n)
    for h, a in ((1, 1), (2, .4), (3, .15), (4, .06)): s += a * np.sin(2 * np.pi * f * h * t) * np.exp(-t * (1.3 + h * .8))
    return s * np.minimum(1, t / .005)
def cuerda(m, d):
    n = at(d); t = np.arange(n) / SR; f = nota(m)
    s = sum(np.sin(2 * np.pi * f * (1 + dt) * t + ph) for dt, ph in ((0, 0), (.003, 1), (-.003, 2))) / 3
    return s * np.minimum(1, t / 1.5) * np.minimum(1, np.maximum(0, d - t) / 1.2)
ACORDES = [(48, [60, 64, 67]), (43, [59, 62, 67]), (45, [60, 64, 69]), (41, [60, 65, 69])]   # C G Am F
BAR = 4 * P; t0 = 0; c = 0
while t0 < DUR:
    raiz, tri = ACORDES[c % 4]
    add(piano(raiz - 12, 4), t0, .3); add(cuerda(tri[0], BAR + 1.2), t0, .09); add(cuerda(tri[2], BAR + 1.2), t0, .07)
    for b, m in enumerate([tri[0], tri[1], tri[2], tri[1], tri[2] + 5 if c % 2 else tri[1], tri[2], tri[1], tri[0]]):
        add(piano(m + 12, 2.2), t0 + b * P / 2, .16 if b % 2 == 0 else .1, pan=(.25 if b % 2 else -.25))
    t0 += BAR; c += 1
ir = rng.standard_normal(at(2.0)) * np.exp(-np.arange(at(2.0)) / SR / .5); ir[0] = 0; ir /= np.abs(ir).sum() / 6
L_ = L_ + .35 * np.convolve(L_, ir)[:N]; R_ = R_ + .35 * np.convolve(R_, ir)[:N]
mx = max(np.abs(L_).max(), np.abs(R_).max()) * 1.12; L_ /= mx; R_ /= mx
k = np.arange(N); env = np.minimum(1, k / at(2.5)) * np.minimum(1, (N - k) / at(3.5)); L_ *= env; R_ *= env
pcm = (np.stack([L_, R_], 1) * 32767).astype('<i2')
with wave.open(sys.argv[1], 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
print('ok')
