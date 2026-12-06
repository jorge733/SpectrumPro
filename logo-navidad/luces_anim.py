# Video vertical (1080x1920, 30 fps) para historia o reel del diseño «luces sobre fondo negro», con las luces brillando.
# 0–1,6 s las luces se encienden una a una · 1,6–5 s titilan alternadas · 5–7 s corre una luz por la guirnalda
# · 7–10 s laten todas juntas. Nieve cayendo suave.
# Uso: python3 luces_anim.py <capas> <salida-cuadros> [reel]
#   reel: encendido lento (4 s), 14 s en total y todo un poco más arriba (abajo Instagram pone el texto del reel)
import sys, os, numpy as np, cv2
CAP, OUT = sys.argv[1:3]; os.makedirs(OUT, exist_ok=True); REEL = len(sys.argv) > 3 and sys.argv[3] == 'reel'
W, H, FPS = 1080, 1920, 30
# tiempos: encendido, fin del titileo, fin de la luz que corre, duración
T_ENC, FADE, T_TIT, T_COR, DUR = (4.0, .45, 8.0, 10.2, 14.0) if REEL else (1.4, .12, 5.0, 7.0, 10.0)
SUBIR = 110 if REEL else 0
rng = np.random.default_rng(12)
lg = cv2.imread(os.path.join(CAP, 'logo-color.png'), cv2.IMREAD_UNCHANGED).astype(np.float32)
COL = lg[..., :3]; A = lg[..., 3] / 255; LH, LW = A.shape
ESC = 860 / LW; LX, LY = (W - 860) // 2, 430 - SUBIR
def hexbgr(h): h = h.lstrip('#'); return np.array([int(h[4:6], 16), int(h[2:4], 16), int(h[0:2], 16)], np.float32)
COLORES = [hexbgr(c) for c in ('#f8dd40', '#e55dbe', '#30b4e7', '#11b351', '#f6364b', '#ffffff')]
ease = lambda p: 1 - (1 - min(max(p, 0), 1)) ** 3

# --- fondo fijo: degradado negro, letras con sombra, cables y portalámparas ---
t = np.linspace(0, 1, H)[:, None, None]; base = hexbgr('#121212') * (1 - t) + hexbgr('#050505') * t + np.zeros((H, W, 3), np.float32)
arte = COL.copy(); al = A.copy(); cable = np.zeros((LH, LW), np.float32); focos = []
filas = [(0, 470), (500, 960), (990, 1557)]
for i, (y0, y1) in enumerate(filas):
    yc = y0 + 70; xs = np.arange(0, LW); ys = yc + 55 * np.sin(np.pi * ((xs / LW * 2) % 1))
    cv2.polylines(cable, [np.stack([xs, ys], 1).astype(np.int32)], False, 1, 7, cv2.LINE_AA)
    for j, x in enumerate(range(60, LW, 120)):
        y = int(yc + 55 * np.sin(np.pi * ((x / LW * 2) % 1)))
        cv2.rectangle(arte, (x - 12, y + 2), (x + 12, y + 12), (60, 60, 60), -1); cv2.rectangle(al, (x - 12, y + 2), (x + 12, y + 12), 1, -1)
        focos.append((LX + x * ESC, LY + (y + 34) * ESC, COLORES[(j + i) % len(COLORES)], i, j))
arte = arte * (1 - cable[..., None]) + hexbgr('#0f3d22') * cable[..., None]; al = np.maximum(al, cable)
MG = 200
def margen(x): return cv2.copyMakeBorder(x, MG, MG, MG, MG, cv2.BORDER_CONSTANT, value=0)
tam = (round((LW + 2 * MG) * ESC), round((LH + 2 * MG) * ESC))
ar, a = cv2.resize(margen(arte), tam, interpolation=cv2.INTER_AREA), cv2.resize(margen(al), tam, interpolation=cv2.INTER_AREA)
x0, y0 = LX - round(MG * ESC), LY - round(MG * ESC)
def poner(f, rgb, alfa, x, y):
    h, w = alfa.shape; xa, ya, xb, yb = max(0, x), max(0, y), min(W, x + w), min(H, y + h)
    al_ = alfa[ya - y:yb - y, xa - x:xb - x, None]; c = rgb[ya - y:yb - y, xa - x:xb - x] if rgb.ndim == 3 else rgb
    f[ya:yb, xa:xb] = f[ya:yb, xa:xb] * (1 - al_) + c * al_
poner(base, np.zeros(a.shape + (3,), np.float32), cv2.GaussianBlur(a, (0, 0), 12) * .5, x0, y0 + 16)
poner(base, ar, a, x0, y0)
tx = cv2.imread(os.path.join(CAP, 'texto-claro.png'), cv2.IMREAD_UNCHANGED).astype(np.float32)
poner(base, tx[..., :3], tx[..., 3] / 255, 0, 1320 - SUBIR)

# --- brillo de cada foco en el tiempo ---
N = len(focos); orden = np.argsort([f[3] * 100 + f[4] for f in focos])   # orden a lo largo de las guirnaldas
pos = np.empty(N, int); pos[orden] = np.arange(N)
fase = rng.uniform(0, 1, N); periodo = rng.choice([1.0, 2.0, 4 / 3], N)
def brillo(k, t):
    enc = ease((t - pos[k] * T_ENC / N) / FADE)                               # encendido uno a uno
    if t < T_ENC + FADE: return enc
    tw = .5 + .5 * np.cos(2 * np.pi * (t / periodo[k] + fase[k]))            # titileo
    alterno = .5 + .5 * np.cos(np.pi * (2 * t + (focos[k][4] % 2)))           # pares e impares se turnan
    if t < T_TIT: return .35 + .65 * (.6 * alterno + .4 * tw)
    if t < T_COR:                                                             # una luz que corre
        d = (pos[k] - (t - T_TIT) * N / 1.6) % N; correr = np.exp(-(min(d, N - d) / 2.2) ** 2)
        return .3 + .7 * max(correr, .25 * tw)
    juntos = .5 + .5 * np.cos(2 * np.pi * (t - T_COR) / 1.0)                      # laten todas juntas
    return .45 + .55 * (.75 * juntos + .25 * tw)

# sprites de resplandor
def gauss(s, r): y, x = np.mgrid[-r:r + 1, -r:r + 1]; return np.exp(-(x * x + y * y) / (2 * s * s)).astype(np.float32)
G1, G2 = gauss(9, 40), gauss(30, 110)
def sumar(f, spr, cx, cy, rgb):
    r = spr.shape[0] // 2; x, y = int(round(cx)) - r, int(round(cy)) - r; h = w = spr.shape[0]
    xa, ya, xb, yb = max(0, x), max(0, y), min(W, x + w), min(H, y + h)
    f[ya:yb, xa:xb] += spr[ya - y:yb - y, xa - x:xb - x, None] * rgb
# nieve
NV = 170; nx, ny = rng.uniform(0, W, NV), rng.uniform(0, H, NV); nv = rng.uniform(35, 110, NV); nr = rng.uniform(1.5, 5, NV); nf = rng.uniform(0, 6.28, NV)
for n in range(int(DUR * FPS)):
    t = n / FPS; f = base.copy()
    capa = np.zeros((H, W), np.float32)
    for k in range(NV):
        x = (nx[k] + 18 * np.sin(t * .8 + nf[k])) % W; y = (ny[k] + nv[k] * t) % H
        cv2.circle(capa, (int(x), int(y)), int(round(nr[k])), .8, -1, cv2.LINE_AA)
    f = f * (1 - capa[..., None]) + 255 * capa[..., None]
    halo = np.zeros((H, W, 3), np.float32)
    for k, (cx, cy, c, i, j) in enumerate(focos):
        b = float(np.clip(brillo(k, t), 0, 1))
        sumar(halo, G2, cx, cy, c * .55 * b); sumar(halo, G1, cx, cy, c * .9 * b)
        cuerpo = c * (.28 + .72 * b) + 255 * .35 * b * b
        cv2.ellipse(f, (int(cx * 4), int(cy * 4)), (int(11 * 4), int(16 * 4)), 0, 0, 360, np.clip(cuerpo, 0, 255).tolist(), -1, cv2.LINE_AA, 2)
        cv2.ellipse(f, (int(cx * 4), int(cy * 4 + 12)), (int(4 * 4), int(6 * 4)), 0, 0, 360, np.clip(cuerpo * .4 + 255 * .6 * b, 0, 255).tolist(), -1, cv2.LINE_AA, 2)
    f = f + halo
    if t > DUR - .4: f = f * ((DUR - t) / .4)
    cv2.imwrite(os.path.join(OUT, f'{n:04d}.png'), np.clip(f, 0, 255).astype(np.uint8), [cv2.IMWRITE_PNG_COMPRESSION, 1])
print(int(DUR * FPS), 'cuadros,', N, 'luces')
