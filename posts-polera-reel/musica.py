# Pista original de 12 s a 120 BPM (beat + bajo + acordes), generada por código: sin derechos de terceros.
# Uso: python3 musica.py salida.wav
import sys, wave, numpy as np
SR = 44100; BPM = 120; BEAT = 60 / BPM; DUR = 12.0
N = int(SR * DUR); mix = np.zeros(N)
rng = np.random.default_rng(7)
def at(t): return int(t * SR)
def add(sig, t, g=1.0):
    i = at(t); j = min(N, i + len(sig)); mix[i:j] += g * sig[:j - i]
def env(n, a=0.005, d=0.2):
    t = np.arange(n) / SR; return np.minimum(1, t / a) * np.exp(-t / d)
def lp(x, k):  # pasa-bajos simple
    y = np.zeros_like(x); acc = 0.0
    for i, v in enumerate(x): acc += k * (v - acc); y[i] = acc
    return y
def kick():
    n = at(0.35); t = np.arange(n) / SR; f = 45 + 110 * np.exp(-t * 30)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 9)
def clap():
    n = at(0.22); x = rng.standard_normal(n); x = x - lp(x, 0.25)
    return x * env(n, 0.002, 0.06) * 0.6
def hat():
    n = at(0.06); x = rng.standard_normal(n); x = x - lp(x, 0.6); return x * env(n, 0.001, 0.015) * 0.35
def nota(m): return 440 * 2 ** ((m - 69) / 12)
def bajo(m, d):
    n = at(d); t = np.arange(n) / SR; f = nota(m)
    x = 2 * ((t * f) % 1) - 1; x = lp(x, 0.08); return x * env(n, 0.005, d * 0.8) * 0.9
def pluck(ms, d):
    n = at(d); t = np.arange(n) / SR; x = sum(np.sin(2 * np.pi * nota(m) * t) + 0.3 * np.sin(4 * np.pi * nota(m) * t) for m in ms)
    return x / len(ms) * env(n, 0.003, 0.35)
def pad(ms, d):
    n = at(d); t = np.arange(n) / SR
    x = sum(np.sin(2 * np.pi * nota(m) * t + 0.3 * np.sin(2 * np.pi * 0.5 * t)) for m in ms) / len(ms)
    a = np.minimum(1, t / 0.4) * np.minimum(1, (d - t) / 0.4); return x * a * 0.35
# I–V–vi–IV en Do mayor, un acorde por compás (2 s)
acordes = [(48, [60, 64, 67]), (43, [59, 62, 67]), (45, [60, 64, 69]), (41, [60, 65, 69])]
compases = int(DUR / (4 * BEAT))
for c in range(compases):
    t0 = c * 4 * BEAT; raiz, tri = acordes[c % 4]
    add(pad(tri, 4 * BEAT), t0, 0.6)
    if c == 0:  # intro: solo pad y pluck suave
        for k in range(8): add(pluck([tri[k % 3] + 12], 0.4), t0 + k * BEAT / 2, 0.25)
        continue
    final = c == compases - 1
    for b in range(4):
        tb = t0 + b * BEAT
        if not (final and b > 0): add(kick(), tb, 1.0)
        if b in (1, 3) and not final: add(clap(), tb, 0.8)
        for h in (0, 1):
            if not final: add(hat(), tb + h * BEAT / 2 + BEAT / 4 * h, 0.8)
        if not final: add(bajo(raiz if b % 2 == 0 else raiz + 12, BEAT * 0.9), tb, 0.55)
        if not final: add(pluck([m + 12 for m in tri], BEAT), tb + BEAT / 2, 0.35)
    if final: add(pluck([m + 12 for m in tri] + [tri[0] + 24], 2.5), t0, 0.7)
# subida antes del drop (t=2 s)
n = at(1.0); x = rng.standard_normal(n); x = x - lp(x, 0.3); add(x * np.linspace(0, 0.25, n), 1.0)
mix /= np.max(np.abs(mix)) * 1.1
mix *= np.minimum(1, (N - np.arange(N)) / at(0.6))  # fade final
st = np.stack([mix, mix], 1); pcm = (st * 32767).astype('<i2')
with wave.open(sys.argv[1], 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
