# Anima el reel «Talleres de verano · Diciembre y Enero» (1080x1920, 12 s, 30 fps) al ritmo de la música (120 BPM).
# 0–2 s: el logo late al centro con cada beat · 2 s (drop): el logo sube y se arma la gráfica · luego late suave.
# Uso: python3 reel.py <capas/tema> <color-fondo-hex> <salida-cuadros>
import sys, os, numpy as np, cv2
CAP, FONDO, OUT = sys.argv[1:4]
W, H, FPS, DUR, BEAT = 1080, 1920, 30, 12.0, 0.5
ease = lambda p: 1 - (1 - min(max(p, 0), 1)) ** 3
def back(p, s=1.7):   # entrada con rebote
    p = min(max(p, 0), 1) - 1; return 1 + (s + 1) * p ** 3 + s * p ** 2
h = FONDO.lstrip('#'); bg = np.zeros((H, W, 3), np.float32); bg[:] = (int(h[4:6], 16), int(h[2:4], 16), int(h[0:2], 16))
L = {n: cv2.imread(os.path.join(CAP, n + '.png'), cv2.IMREAD_UNCHANGED).astype(np.float32) for n in ('logo', 'talleres', 'verano', 'mes1', 'mes2', 'cta', 'pie')}
def centro(a):
    ys, xs = np.where(a[..., 3] > 10); return (xs.min() + xs.max()) / 2, (ys.min() + ys.max()) / 2
C = {n: centro(a) for n, a in L.items()}
def sobre(fr, n, alpha=1.0, z=1.0, dx=0.0, dy=0.0, rot=0.0):
    if alpha <= 0 or z <= 0.01: return fr
    c = L[n]
    if abs(z - 1) > 1e-3 or dx or dy or rot:
        M = cv2.getRotationMatrix2D(C[n], rot, z); M[0, 2] += dx; M[1, 2] += dy
        c = cv2.warpAffine(c, M, (W, H), flags=cv2.INTER_LANCZOS4, borderMode=cv2.BORDER_CONSTANT)
    a = c[..., 3:] / 255 * alpha; return fr * (1 - a) + c[..., :3] * a
def pulso(t, t0=2.0, fuerza=.03):   # pequeño latido en cada beat después del drop
    if t < t0: return 1
    return 1 + fuerza * (1 - ease(((t - t0) % BEAT) / .22))
os.makedirs(OUT, exist_ok=True)
for k in range(int(DUR * FPS)):
    t = k / FPS; fr = bg.copy()
    # logo: al centro y grande en la intro (late con cada beat), sube a su lugar en el drop
    m = ease((t - 2.0) / .45)
    zi = 1.35 * (back(t / .5) if t < .5 else 1) + (.06 * (1 - ease((t % BEAT) / .2)) if t < 2 else 0)
    z = zi * (1 - m) + 1 * m
    dy = (960 - C['logo'][1]) * (1 - m)
    fr = sobre(fr, 'logo', min(1, t / .15), z=z * (pulso(t, 2.5, .015)), dy=dy)
    # título: «Talleres» golpea, «de verano» entra desde la derecha
    p = (t - 2.25) / .35; fr = sobre(fr, 'talleres', ease(p * 2), z=(1.6 - .6 * ease(p)) * pulso(t, 3.0, .012))
    p = (t - 2.6) / .4; fr = sobre(fr, 'verano', 1 if p > 0 else 0, dx=W * (1 - ease(p)), z=pulso(t, 3.0, .03))
    # meses: aparecen con rebote, uno por beat, y luego laten alternados
    for n, t0 in (('mes1', 3.0), ('mes2', 3.5)):
        p = (t - t0) / .4
        lat = 1 + (.05 * (1 - ease(((t - 4) % (2 * BEAT)) / .25)) if t > 4 and ((int((t - 4) / BEAT) % 2 == 0) == (n == 'mes1')) else 0)
        if p > 0: fr = sobre(fr, n, 1, z=back(p) * lat)
    # barra del link sube desde abajo; pie al final
    p = (t - 4.0) / .5; fr = sobre(fr, 'cta', 1 if p > 0 else 0, dy=700 * (1 - ease(p)), z=pulso(t, 4.5, .02) if t > 4.5 else 1)
    fr = sobre(fr, 'pie', ease((t - 4.6) / .5))
    cv2.imwrite(os.path.join(OUT, f'{k:04d}.png'), np.clip(fr, 0, 255).astype(np.uint8), [cv2.IMWRITE_PNG_COMPRESSION, 1])
print(int(DUR * FPS), 'cuadros')
