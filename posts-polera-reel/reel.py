# Reel de poleras SpectrumPro: la polera cambia de color al ritmo de la música (120 BPM, un cambio por beat).
# Uso: python3 reel.py <foto-polera.jpg> <mascara.png> <logo-color.png> <capas-texto-dir> <salida-frames-dir>
import sys, os, numpy as np, cv2
foto, mascara, logo_p, textos, out = sys.argv[1:6]
W, H, FPS = 1080, 1920, 30
img = cv2.imread(foto).astype(np.float32)
m = cv2.imread(mascara, 0).astype(np.float32) / 255
# encuadre 9:16 (la foto es 1280x1933)
s = H / img.shape[0]; img = cv2.resize(img, None, fx=s, fy=s, interpolation=cv2.INTER_CUBIC); m = cv2.resize(m, None, fx=s, fy=s)
x0 = (img.shape[1] - W) // 2; img = img[:H, x0:x0 + W]; m = m[:H, x0:x0 + W]
L = cv2.cvtColor(img.astype(np.uint8), cv2.COLOR_BGR2GRAY).astype(np.float32)
ref = np.percentile(L[m > .5], 92); sh = np.clip(L / ref, 0, 1.15)          # sombreado de la tela
det = (L - cv2.GaussianBlur(L, (0, 0), 18)) / 255                             # pliegues finos
refb = np.percentile(L[m < .5], 60); shb = np.clip(L / refb, 0, 1.0)         # sombreado del fondo (colgador)
# logo a color: fondo blanco -> transparente, con base blanca de estampado
lg = cv2.imread(logo_p).astype(np.float32)
a = np.clip((lg.max(2) - lg.min(2)) / 70, 0, 1)
a = cv2.GaussianBlur(a, (3, 3), 0)
base = cv2.GaussianBlur(cv2.dilate((a > .3).astype(np.uint8), np.ones((11, 11), np.uint8)).astype(np.float32), (3, 3), 0)
ys, xs = np.where(base > 0); lg, a, base = [z[ys.min():ys.max() + 1, xs.min():xs.max() + 1] for z in (lg, a, base)]
LW = 400; k = LW / lg.shape[1]; lg, a, base = [cv2.resize(z, None, fx=k, fy=k, interpolation=cv2.INTER_AREA) for z in (lg, a, base)]
LX = W // 2 - LW // 2 + 6; LY = 640
def hexbgr(h): h = h.lstrip('#'); return np.array([int(h[4:6], 16), int(h[2:4], 16), int(h[0:2], 16)], np.float32)
def polera(color, fondo):
    c = hexbgr(color); f = hexbgr(fondo)
    shirt = c * sh[..., None] + det[..., None] * (90 if c.mean() < 90 else 160)
    if color == '#ffffff': shirt = img.copy()
    bg = f * shb[..., None]
    fr = shirt * m[..., None] + bg * (1 - m[..., None])
    # estampado: base blanca + logo, con el sombreado de la tela
    hh, ww = a.shape; sl = (slice(LY, LY + hh), slice(LX, LX + ww)); s2 = np.clip(sh[sl], .55, 1.05)[..., None] ** .7
    fr[sl] = fr[sl] * (1 - base[..., None]) + 245 * s2 * base[..., None]
    fr[sl] = fr[sl] * (1 - a[..., None]) + lg * s2 * a[..., None]
    return np.clip(fr, 0, 255)
# colores de polera y fondo pastel
COLORES = [('#ffffff', '#ffe9c7'), ('#1d1d22', '#dbf1fb'), ('#f8384b', '#fdf3c4'), ('#635cc7', '#fde0e2'),
           ('#00bc70', '#e7e4fd'), ('#31b4e7', '#fbe2f4'), ('#e65ebe', '#d5f4e6'), ('#fadd41', '#e7e4fd'),
           ('#9a9ca3', '#fde0e2'), ('#1d1d22', '#fadd41')]
cache = {}
def get(i):
    if i not in cache: cache[i] = polera(*COLORES[i])
    return cache[i]
capa = {n: cv2.imread(os.path.join(textos, n + '.png'), cv2.IMREAD_UNCHANGED) for n in ('t-intro', 't-colores', 't-final')}
def sobre(fr, rgba, alpha=1.0, dy=0):
    if alpha <= 0: return fr
    c = rgba.astype(np.float32); al = c[..., 3:] / 255 * alpha
    if dy: c = np.roll(c, int(dy), 0); al = np.roll(al, int(dy), 0)
    return fr * (1 - al) + c[..., :3] * al
def zoom(fr, z):
    if abs(z - 1) < 1e-3: return fr
    M = cv2.getRotationMatrix2D((W / 2, H * .45), 0, z); return cv2.warpAffine(fr, M, (W, H), borderMode=cv2.BORDER_REFLECT)
ease = lambda p: 1 - (1 - min(max(p, 0), 1)) ** 3
os.makedirs(out, exist_ok=True)
DUR = 12.0; BEAT = .5; N = int(DUR * FPS)
for n in range(N):
    t = n / FPS
    if t < 2: i, tb = 0, t                          # intro: polera blanca
    elif t < 8.5: i, tb = 1 + int((t - 2) / BEAT) % 8, (t - 2) % BEAT   # un color por beat
    else: i, tb = 9, t - 8.5                        # final: polera negra sobre amarillo
    fr = get(i)
    if t < 2: z = 1.08 - .08 * ease(t / 2)          # acercamiento suave de entrada
    else: z = 1 + .045 * (1 - ease(tb / .25))       # golpe de zoom en cada cambio
    fr = zoom(fr, z)
    if t < 2.2: fr = sobre(fr, capa['t-intro'], ease((t - .25) / .4) * (1 - ease((t - 1.9) / .3)), 40 * (1 - ease((t - .25) / .4)))
    elif t < 8.5: fr = sobre(fr, capa['t-colores'], ease((t - 2.1) / .3))
    else: fr = sobre(fr, capa['t-final'], ease((t - 8.7) / .4), 50 * (1 - ease((t - 8.7) / .4)))
    if t < .2: fr = fr * (t / .2)
    cv2.imwrite(os.path.join(out, f'{n:04d}.jpg'), fr.astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 93])
print(N, 'frames')
