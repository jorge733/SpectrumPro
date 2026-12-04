# Reel de poleras SpectrumPro: la polera cambia de color al ritmo de la música (120 BPM, un cambio por beat).
# Uso: python3 reel.py <foto-polera.jpg> <mascara.png> <logo-una-tinta.png> <capas-texto-dir> <salida-frames-dir> <icono-color.png>
import sys, os, numpy as np, cv2
foto, mascara, logo_p, textos, out, icono_p = sys.argv[1:7]
W, H, FPS = 1080, 1920, 30
img = cv2.imread(foto).astype(np.float32)
m = cv2.imread(mascara, 0).astype(np.float32) / 255
# encuadre 9:16 (la foto es 1280x1933)
m = cv2.resize(m, (img.shape[1], img.shape[0]), interpolation=cv2.INTER_CUBIC)   # la máscara sirve también para la foto en alta
s = H / img.shape[0]; it = cv2.INTER_AREA if s < 1 else cv2.INTER_LANCZOS4
img = cv2.resize(img, None, fx=s, fy=s, interpolation=it); m = np.clip(cv2.resize(m, None, fx=s, fy=s, interpolation=it), 0, 1)
x0 = (img.shape[1] - W) // 2; img = img[:H, x0:x0 + W]; m = m[:H, x0:x0 + W]
L = cv2.cvtColor(img.astype(np.uint8), cv2.COLOR_BGR2GRAY).astype(np.float32)
ref = np.percentile(L[m > .5], 92); sh = np.clip(L / ref, 0, 1.15)          # sombreado de la tela
det = (L - cv2.GaussianBlur(L, (0, 0), 18)) / 255                             # pliegues finos
refb = np.percentile(L[m < .5], 60); shb = np.clip(L / refb, 0, 1.0)         # sombreado del fondo (colgador)
# logo de una tinta (como en las poleras de la tienda): PNG transparente renderizado desde logo.svg
lg = cv2.imread(logo_p, cv2.IMREAD_UNCHANGED); la = lg[..., 3].astype(np.float32) / 255
ys, xs = np.where(la > 0); la = la[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
def logo_a(ancho):
    k = ancho / la.shape[1]; return cv2.resize(la, None, fx=k, fy=k, interpolation=cv2.INTER_AREA)
A_FRENTE = logo_a(360)
# logo a color (cierre: polera blanca como en la tienda): colores del ícono, recortados con la forma nítida del logo
def logo_color(ancho):
    a = logo_a(ancho); ic = cv2.imread(icono_p).astype(np.float32)
    tinta = (255 - ic.min(2)) > 60; ys, xs = np.where(tinta)
    ic = ic[ys.min():ys.max() + 1, xs.min():xs.max() + 1]; t = tinta[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    # extiende cada color hacia afuera para que el borde del logo no tome el blanco del fondo
    for _ in range(12):
        d = cv2.dilate(ic * t[..., None], np.ones((3, 3))); dt = cv2.dilate(t.astype(np.uint8), np.ones((3, 3))) > 0
        ic = np.where(t[..., None], ic, d); t = dt
    col = cv2.resize(ic, (a.shape[1], a.shape[0]), interpolation=cv2.INTER_CUBIC)
    return a, col
LOGO_PECHO = logo_color(112); LOGO_ESPALDA = logo_color(420)   # como la polera blanca de la tienda
def hexbgr(h): h = h.lstrip('#'); return np.array([int(h[4:6], 16), int(h[2:4], 16), int(h[0:2], 16)], np.float32)
def polera(color, fondo, modo=None):
    # modo None: logo de una tinta al frente; 'pecho': logo a color chico; 'espalda': logo a color grande
    c = hexbgr(color); f = hexbgr(fondo)
    shirt = c * sh[..., None] + det[..., None] * (90 if c.mean() < 90 else 160)
    if color == '#ffffff': shirt = img.copy()
    bg = f * shb[..., None]
    fr = shirt * m[..., None] + bg * (1 - m[..., None]); S = sh
    if modo == 'espalda': fr = fr[:, ::-1].copy(); S = sh[:, ::-1]   # la polera "gira": se ve en espejo
    # estampado de una tinta con el sombreado de la tela: blanco, o negro sobre poleras claras
    tinta = np.array([30, 28, 28], np.float32) if (0.114 * c[0] + 0.587 * c[1] + 0.299 * c[2]) > 190 else np.array([246, 246, 246], np.float32)
    if modo == 'pecho': (a, tinta), x, y = LOGO_PECHO, W // 2 + 140, 640          # pecho izquierdo de quien la usa
    elif modo == 'espalda': (a, tinta), x, y = LOGO_ESPALDA, W // 2 - 210, 570
    else: a, x, y = A_FRENTE, W // 2 - A_FRENTE.shape[1] // 2 + 48, 630
    hh, ww = a.shape
    sl = (slice(y, y + hh), slice(x, x + ww)); s2 = np.clip(S[sl], .55, 1.05)[..., None] ** .7
    fr[sl] = fr[sl] * (1 - a[..., None] * .96) + tinta * s2 * a[..., None] * .96
    return np.clip(fr, 0, 255)
# colores de polera y fondo pastel
COLORES = [('#1d1d22', '#ffe9c7'), ('#e8363f', '#fdf3c4'), ('#635cc7', '#fde0e2'), ('#00bc70', '#e7e4fd'),
           ('#31b4e7', '#fbe2f4'), ('#e65ebe', '#d5f4e6'), ('#fadd41', '#e7e4fd'), ('#9a9ca3', '#fde0e2'),
           ('#ffffff', '#dbf1fb'), ('#ffffff', '#fadd41', 'pecho'), ('#ffffff', '#fadd41', 'espalda')]
cache = {}
def get(i):
    if i not in cache: cache[i] = polera(*COLORES[i])
    return cache[i]
capa = {n: cv2.imread(os.path.join(textos, n + '.png'), cv2.IMREAD_UNCHANGED) for n in ('intro-azul', 'intro-amar', 'colores-azul', 'colores-amar', 'final-azul', 'final-amar')}
def sobre(fr, rgba, alpha=1.0, dx=0):
    if alpha <= 0: return fr
    c = rgba.astype(np.float32); dx = int(dx)
    if dx: c = np.roll(c, dx, 1); (c[:, :dx] if dx > 0 else c[:, dx:])[...] = 0
    al = c[..., 3:] / 255 * alpha
    return fr * (1 - al) + c[..., :3] * al
def placa(fr, nombre, t0, t1=None):
    # entrada como en la placa del Taller de Títeres: azul desde la izquierda, amarilla desde la derecha
    e1 = ease((t - t0) / .45); e2 = ease((t - t0 - .15) / .45)
    sal = 1 if t1 is None else 1 - ease((t - t1) / .3)
    fr = sobre(fr, capa[nombre + '-azul'], sal, -W * (1 - e1) - (W * (1 - sal)))
    return sobre(fr, capa[nombre + '-amar'], sal, W * (1 - e2) + (W * (1 - sal)))
def zoom(fr, z):
    if abs(z - 1) < 1e-3: return fr
    M = cv2.getRotationMatrix2D((W / 2, H * .45), 0, z); return cv2.warpAffine(fr, M, (W, H), flags=cv2.INTER_LANCZOS4, borderMode=cv2.BORDER_REFLECT)
ease = lambda p: 1 - (1 - min(max(p, 0), 1)) ** 3
os.makedirs(out, exist_ok=True)
DUR = 12.0; BEAT = .5; N = int(DUR * FPS)
for n in range(N):
    t = n / FPS
    if t < 2: i, tb = 0, t                          # intro: polera blanca
    elif t < 8.5: i, tb = 1 + int((t - 2) / BEAT) % 8, (t - 2) % BEAT   # un color por beat
    elif t < 10: i, tb = 9, t - 8.5                 # final: polera blanca, logo a color en el pecho
    else: i, tb = 10, t - 10                        # y la espalda con el logo grande
    fr = get(i)
    if t < 2: z = 1.08 - .08 * ease(t / 2)          # acercamiento suave de entrada
    else: z = 1 + .045 * (1 - ease(tb / .25))       # golpe de zoom en cada cambio
    fr = zoom(fr, z)
    if t < 2.0: fr = placa(fr, 'intro', .2, 1.7)
    elif t < 8.5: fr = placa(fr, 'colores', 2.1, 8.2)
    else: fr = placa(fr, 'final', 8.7)
    if t < .2: fr = fr * (t / .2)
    cv2.imwrite(os.path.join(out, f'{n:04d}.png'), np.clip(fr, 0, 255).astype(np.uint8), [cv2.IMWRITE_PNG_COMPRESSION, 1])   # PNG: sin pérdida
print(N, 'frames')
