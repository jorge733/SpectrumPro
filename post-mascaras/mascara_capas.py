# Máscara craft de cartón en capas: el relieve de un rostro se corta en láminas de cartón apiladas (como una escultura
# de cartón cortado a mano). Cada lámina tiene su canto corrugado visible, sombra sobre la de abajo y textura de papel.
# Uso: python3 mascara_capas.py salida.png
import sys, numpy as np, cv2
W, H, N = 800, 1000, 9; rng = np.random.default_rng(5)
x = np.linspace(-1.25, 1.25, W)[None, :].repeat(H, 0); y = np.linspace(-1.5, 1.6, H)[:, None].repeat(W, 1)
def g(cx, cy, sx, sy, a): return a * np.exp(-((x - cx) / sx) ** 2 - ((y - cy) / sy) ** 2)
z = np.sqrt(np.clip(1 - (x / 1.02) ** 2 - (y / 1.42) ** 2, 0, None)) * .55
for s in (1, -1):
    z += g(s * .36, -.42, .28, .09, .07) + g(s * .36, -.17, .2, .13, -.1) + g(s * .5, .28, .26, .22, .07) + g(s * .13, .38, .07, .06, .05)
r = np.clip((y + .3) / .68, 0, 1)
z += cv2.GaussianBlur((r / (1 + np.exp((y - .36) / .035)) * np.exp(-(x / (.06 + .07 * r)) ** 2) * .22).astype(np.float32), (0, 0), 6)
z += g(0, .37, .09, .06, .06) + g(0, .6, .2, .05, .045) + g(0, .78, .17, .06, .05) + g(0, 1.05, .3, .18, .06) + g(0, -.85, .55, .3, .05)
z = cv2.GaussianBlur(z.astype(np.float32), (0, 0), 6)
sil = ((x / (1.0 - .28 * np.clip(y / 1.35, 0, 1) ** 2)) ** 2 + np.where(y < 0, y / 1.38, y / 1.35) ** 2 < 1).astype(np.float32)
ojos = np.zeros((H, W), np.float32)
for s in (1, -1):
    cx, cy = (s * .36 + 1.25) / 2.5 * W, (-.17 + 1.5) / 3.1 * H
    cv2.fillPoly(ojos, [np.array([(cx - s * 70, cy + 4), (cx - s * 25, cy - 26), (cx + s * 40, cy - 20), (cx + s * 70, cy + 6), (cx + s * 20, cy + 26), (cx - s * 40, cy + 22)], np.int32)], 1)
base = sil * (1 - ojos)
zz = np.where(base > 0, z, 0); lo, hi = np.percentile(zz[base > 0], 2), zz.max()
img = np.zeros((H, W, 3), np.float32); al = np.zeros((H, W), np.float32)
fibra = cv2.GaussianBlur(rng.random((H, W)).astype(np.float32), (0, 0), .9)
rayas = (.78 + .22 * np.sin(np.arange(H) / 2.6 * 2 * np.pi * .5))[:, None]          # corrugado del canto
for k in range(N):
    m = (base * (zz >= lo + (hi - lo) * k / N)).astype(np.float32)
    m = (cv2.GaussianBlur(m, (0, 0), 2.2) > .5).astype(np.float32)                    # corte a mano, bordes suaves
    m = cv2.GaussianBlur(m, (0, 0), .7)
    if m.sum() < 50: continue
    # sombra de la lámina sobre lo de abajo
    som = cv2.GaussianBlur(np.roll(np.roll(m, 9, 0), 7, 1), (0, 0), 7) * .45
    img *= (1 - som * al)[..., None]
    # canto de cartón (grosor), corrugado
    canto = np.clip(np.roll(np.roll(m, 6, 0), 4, 1) - m, 0, 1)
    cc = np.array([62, 104, 146], np.float32) * rayas[..., None]
    img = img * (1 - canto[..., None]) + cc * canto[..., None]; al = np.maximum(al, canto)
    # cara superior: kraft, un poco más clara a medida que sube, con fibra y leve viñeta hacia el borde
    tono = np.array([88, 138, 188], np.float32) * (.8 + .32 * k / N) + rng.uniform(-6, 6)
    dist = cv2.distanceTransform((m > .5).astype(np.uint8), cv2.DIST_L2, 5)
    luz = (1 - .12 * np.exp(-dist / 6))[..., None]
    top = tono * luz * (1 + .16 * (fibra - .5))[..., None]
    borde = np.clip(m - cv2.erode(m, np.ones((3, 3), np.uint8)), 0, 1)
    top = top * (1 - .2 * borde[..., None])
    img = img * (1 - m[..., None]) + top * m[..., None]; al = np.maximum(al, m)
out = np.dstack([np.clip(img, 0, 255), al * 255]).astype(np.uint8)
ys, xs = np.where(al > .01); out = out[ys.min() - 4:ys.max() + 5, xs.min() - 4:xs.max() + 5]
cv2.imwrite(sys.argv[1], out); print(out.shape)
