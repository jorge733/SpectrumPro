# Máscara de cartón/papel maché con volumen real: un relieve de rostro (frente, cejas, nariz, pómulos, labios, mentón)
# sombreado con luz, textura de fibras y tiras de papel encoladas, ojos recortados y canto del cartón.
# Uso: python3 mascara3d.py salida.png
import sys, numpy as np, cv2
W, H = 800, 1000; rng = np.random.default_rng(3)
x = np.linspace(-1.25, 1.25, W)[None, :].repeat(H, 0); y = np.linspace(-1.5, 1.6, H)[:, None].repeat(W, 1)
def g(cx, cy, sx, sy, a): return a * np.exp(-((x - cx) / sx) ** 2 - ((y - cy) / sy) ** 2)
base = np.sqrt(np.clip(1 - (x / 1.02) ** 2 - (y / 1.42) ** 2, 0, None)) * .55
z = base.copy()
for s in (1, -1):
    z += g(s * .36, -.42, .28, .09, .07)          # cejas
    z += g(s * .36, -.17, .2, .13, -.1)           # cuencas de los ojos
    z += g(s * .5, .28, .26, .22, .07)            # pómulos
    z += g(s * .13, .38, .07, .06, .05)           # aletas de la nariz
    z += g(s * .32, .7, .12, .12, -.03)           # comisuras
nariz = np.clip((y + .3) / .68, 0, 1) / (1 + np.exp((y - .36) / .035)) * np.exp(-(x / (.06 + .07 * np.clip((y + .3) / .68, 0, 1))) ** 2) * .22
z += cv2.GaussianBlur(nariz.astype(np.float32), (0, 0), 6)
z += g(0, .37, .09, .06, .06)                     # punta de la nariz
z += g(0, .6, .2, .05, .045) + g(0, .78, .17, .06, .05) - g(0, .69, .2, .012, .03)   # labios
z += g(0, 1.05, .3, .18, .06) + g(0, -.85, .55, .3, .05)                             # mentón y frente
z = cv2.GaussianBlur(z.astype(np.float32), (0, 0), 4)
# silueta: óvalo del rostro; ojos almendrados recortados
sil = ((x / (1.0 - .28 * np.clip(y / 1.35, 0, 1) ** 2)) ** 2 + (np.where(y < 0, y / 1.38, y / 1.35)) ** 2 < 1).astype(np.float32)
ojos = np.zeros((H, W), np.float32)
for s in (1, -1):
    cx, cy = int((s * .36 + 1.25) / 2.5 * W), int((-.17 + 1.5) / 3.1 * H)
    t = np.linspace(0, 2 * np.pi, 60); px = cx + 68 * np.cos(t) + s * 10 * np.sin(2 * t); py = cy + 24 * np.sin(t) * (1 + .3 * (np.sin(t) > 0)) - s * 0 + 6 * np.cos(t) * s
    cv2.fillPoly(ojos, [np.stack([px, py], 1).astype(np.int32)], 1)
ojos = cv2.GaussianBlur(ojos, (0, 0), 1.2)
# normales e iluminación
dzx = np.gradient(z, axis=1) * W / 2.5; dzy = np.gradient(z, axis=0) * H / 3.1
n = np.dstack([-dzx, -dzy, np.ones_like(z)]); n /= np.linalg.norm(n, axis=2, keepdims=True)
L = np.array([-.5, -.65, .75]); L /= np.linalg.norm(L)
lam = np.clip((n * L).sum(2), 0, 1)
hv = L + [0, 0, 1]; hv /= np.linalg.norm(hv); spec = np.clip((n * hv).sum(2), 0, 1) ** 30 * .12
ao = np.clip(1 - 1.8 * (cv2.GaussianBlur(z, (0, 0), 25) - z), .72, 1)            # oclusión en hendiduras
# textura: fibras + tiras de papel encolado (papel maché sobre cartón)
fibra = cv2.GaussianBlur(rng.random((H, W)).astype(np.float32), (0, 0), .8)
tiras = np.zeros((H, W), np.float32)
for _ in range(70):
    c = (rng.uniform(0, W), rng.uniform(0, H)); w_, h_ = rng.uniform(90, 220), rng.uniform(30, 60); a = rng.uniform(0, 180)
    box = cv2.boxPoints((c, (w_, h_), a)).astype(np.int32); m = np.zeros((H, W), np.float32); cv2.fillPoly(m, [box], 1)
    tiras += m * rng.uniform(-.05, .05); borde = m - cv2.erode(m, np.ones((3, 3), np.uint8)); tiras -= borde * .05
tiras = cv2.GaussianBlur(tiras, (0, 0), .7)
alb = np.array([118, 172, 222], np.float32)                                       # kraft (BGR)
sh = (.32 + .78 * lam) * ao
img = alb * sh[..., None] * (1 + tiras + .1 * (fibra - .5))[..., None] + 255 * spec[..., None]
# canto de cartón visible dentro de los ojos y en el borde (grosor hacia abajo-derecha)
al = sil * (1 - ojos)
grosor = np.clip(np.roll(np.roll(al, 7, 0), 5, 1) - al, 0, 1)
rayas = .8 + .2 * np.sin(np.arange(W) / 2.2)[None, :]
canto = np.array([60, 105, 150], np.float32) * rayas[..., None]
interior = np.clip(cv2.dilate(ojos, np.ones((9, 9), np.uint8)) - ojos, 0, 1) * sil
img = img * (1 - .45 * interior[..., None])
alfa = np.clip(al + grosor * sil.max(), 0, 1)
img = np.where(grosor[..., None] > 0, img * (1 - grosor[..., None]) + canto * grosor[..., None], img)
out = np.dstack([np.clip(img, 0, 255), alfa * 255]).astype(np.uint8)
ys, xs = np.where(alfa > 0); out = out[ys.min() - 4:ys.max() + 5, xs.min() - 4:xs.max() + 5]
cv2.imwrite(sys.argv[1], out); print(out.shape)
