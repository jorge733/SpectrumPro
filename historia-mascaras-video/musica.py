# Música de fondo suave para la historia (24 s, 84 BPM): kalimba en arpegios y un colchón cálido, sin percusión.
# Original, generada por código (sin derechos de terceros).  Uso: python3 musica.py salida.wav
import sys, wave, numpy as np
SR = 44100; DUR = 24.5; B = 60 / 84; N = int(SR * DUR); mix = np.zeros(N)
def at(t): return int(t * SR)
def add(s, t, g):
    i = at(t)
    if i >= N: return
    j = min(N, i + len(s)); mix[i:j] += g * s[:j - i]
def nota(m): return 440 * 2 ** ((m - 69) / 12)
def kalimba(m, d=1.6):
    t = np.arange(at(d)) / SR; f = nota(m)
    x = np.sin(2 * np.pi * f * t) + .3 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t * 20) + .12 * np.sin(4 * np.pi * f * t)
    return x * np.minimum(1, t / .003) * np.exp(-t * 2.8)
def colchon(ms, d):
    t = np.arange(at(d)) / SR; x = sum(np.sin(2 * np.pi * nota(m) * t) + .5 * np.sin(2 * np.pi * nota(m) * 1.003 * t) for m in ms)
    return x * np.minimum(1, t / .8) * np.minimum(1, (d - t) / .8)
# Re mayor: I – vi – IV – V, un acorde por compás
ACORDES = [[62, 66, 69], [59, 62, 66], [55, 59, 62], [57, 61, 64]]
PAT = [0, 1, 2, 1, 2, 1, 0, 2]
t, c = 0., 0
while t < DUR - 1:
    ac = ACORDES[c % 4]
    add(colchon([m - 12 for m in ac], 4 * B + .8), t, .05)
    for k, i in enumerate(PAT): add(kalimba(ac[i] + 12), t + k * B / 2, .16 if k % 2 else .22)
    t += 4 * B; c += 1
mix /= np.max(np.abs(mix)) * 1.1
mix *= np.minimum(1, np.arange(N) / at(1.5)) * np.minimum(1, (N - np.arange(N)) / at(2.5))
with wave.open(sys.argv[1], 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.stack([mix, mix], 1) * 32767).astype('<i2').tobytes())
print('ok')
