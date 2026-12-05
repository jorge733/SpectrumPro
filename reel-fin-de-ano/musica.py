# Pista original para el reel de recuento: 128 BPM, 26 s (intro, groove, drop, cifras y acorde final).
# Generada por código: sin derechos de terceros. Uso: python3 musica.py salida.wav
import sys, wave, numpy as np
SR = 44100; BPM = 128; BEAT = 60 / BPM; DUR = 26.0
A = 5                      # compases de la sección «lugares» (5 lugares x 2 fotos x 2 beats)
DROP = 2 + A; CIF = DROP + 2; FIN = CIF + 3
N = int(SR * DUR); mix = np.zeros(N); rng = np.random.default_rng(26)
def at(t): return int(t * SR)
def add(sig, t, g=1.0):
    i = at(t)
    if i >= N: return
    j = min(N, i + len(sig)); mix[i:j] += g * sig[:j - i]
def env(n, a=0.005, d=0.2):
    t = np.arange(n) / SR; return np.minimum(1, t / a) * np.exp(-t / d)
def lp(x, k):
    y = np.zeros_like(x); acc = 0.0
    for i, v in enumerate(x): acc += k * (v - acc); y[i] = acc
    return y
def kick():
    n = at(0.32); t = np.arange(n) / SR; f = 48 + 120 * np.exp(-t * 32)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 10)
def clap():
    n = at(0.2); x = rng.standard_normal(n); x = x - lp(x, 0.25); return x * env(n, 0.002, 0.05) * 0.6
def hat(d=0.015):
    n = at(0.06); x = rng.standard_normal(n); x = x - lp(x, 0.6); return x * env(n, 0.001, d) * 0.35
def nota(m): return 440 * 2 ** ((m - 69) / 12)
def bajo(m, d):
    n = at(d); t = np.arange(n) / SR; x = 2 * ((t * nota(m)) % 1) - 1; x = lp(x, 0.09); return x * env(n, 0.004, d * 0.7) * 0.9
def pluck(ms, d, dec=0.3):
    n = at(d); t = np.arange(n) / SR
    x = sum(np.sin(2 * np.pi * nota(m) * t) + 0.35 * np.sin(4 * np.pi * nota(m) * t) + 0.12 * np.sin(6 * np.pi * nota(m) * t) for m in ms)
    return x / len(ms) * env(n, 0.003, dec)
def pad(ms, d):
    n = at(d); t = np.arange(n) / SR
    x = sum(np.sin(2 * np.pi * nota(m) * t + 0.4 * np.sin(2 * np.pi * 0.4 * t)) + 0.3 * np.sin(2 * np.pi * nota(m + 12) * 1.003 * t) for m in ms) / len(ms)
    a = np.minimum(1, t / 0.3) * np.minimum(1, np.maximum(0, d - t) / 0.3); return x * a * 0.3
def riser(d):
    n = at(d); x = rng.standard_normal(n); x = x - lp(x, 0.2); return x * np.linspace(0, 1, n) ** 2 * 0.3
# Re mayor: I–V–vi–IV
acordes = [(50, [62, 66, 69]), (45, [61, 64, 69]), (47, [62, 66, 71]), (43, [62, 67, 71])]
BAR = 4 * BEAT
for c in range(FIN + 1):
    t0 = c * BAR; raiz, tri = acordes[c % 4]
    if c == FIN:  # acorde final que queda sonando
        add(pluck([m + 12 for m in tri] + [tri[0] + 24], 3.0, 0.9), t0, 0.8); add(pad(tri, DUR - t0), t0, 0.7); add(kick(), t0, 0.9); continue
    add(pad(tri, BAR), t0, 0.55 if c >= 2 else 0.8)
    drop = c in (DROP, DROP + 1)
    for b in range(4):
        tb = t0 + b * BEAT
        if c == 0:   # intro: arpegio suave
            add(pluck([tri[b % 3] + 12], BEAT, 0.25), tb, 0.35); add(pluck([tri[(b + 1) % 3] + 12], BEAT, 0.25), tb + BEAT / 2, 0.25); continue
        if c == 1:   # entra el ritmo de a poco
            add(kick(), tb, 0.7); add(hat(), tb + BEAT / 2, 0.7); add(pluck([tri[b % 3] + 12], BEAT, 0.25), tb, 0.3); continue
        add(kick(), tb, 1.0)
        if b in (1, 3): add(clap(), tb, 0.85)
        for h in range(4 if drop else 2): add(hat(0.012), tb + h * BEAT / (4 if drop else 2) + (0 if drop else BEAT / 2 * (h == 0)), 0.6 if drop else 0.8)
        add(bajo(raiz if b % 2 == 0 else raiz + 12, BEAT * 0.45), tb + BEAT / 2, 0.6)
        add(bajo(raiz, BEAT * 0.4), tb, 0.35)
        if drop:   # en el drop: arpegio rápido arriba
            for s in range(4): add(pluck([tri[(b * 4 + s) % 3] + 24], BEAT / 2, 0.12), tb + s * BEAT / 4, 0.28)
        else: add(pluck([m + 12 for m in tri], BEAT, 0.25), tb + BEAT / 2, 0.3)
        if c in (CIF, CIF + 1) and b in (0, 2): add(pluck([m + 24 for m in tri], BEAT, 0.4), tb, 0.35)   # golpe en cada cifra
# subidas antes de cada sección
add(riser(BAR), 1 * BAR, 0.6); add(riser(BAR), (DROP - 1) * BAR, 0.9)
for k in range(8): add(clap(), (DROP - 1) * BAR + 2 * BEAT + k * BEAT / 4, 0.3 + k * 0.06)    # redoble antes del drop
mix /= np.max(np.abs(mix)) * 1.1
mix *= np.minimum(1, (N - np.arange(N)) / at(1.5))
st = np.stack([mix, mix], 1); pcm = (st * 32767).astype('<i2')
with wave.open(sys.argv[1], 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
