# Diseños navideños del logo SpectrumPro usando solo sus letras, en formato historia (1080x1920).
#   1 nevado      · letras de colores con nieve encima, noche con copos
#   2 caramelo    · letras a rayas de bastón de caramelo (cada letra con su color y blanco)
#   3 verde       · letras verdes peludas con gorro de Santa (inspirado en los colores del Grinch, sin el personaje)
#   4 luces       · guirnaldas de luces de colores sobre las letras
#   5 jengibre    · letras de galleta de jengibre con glaseado
# Uso: python3 arte.py <capas> <salida>
import sys, os, numpy as np, cv2
CAP, OUT = sys.argv[1:3]; os.makedirs(OUT, exist_ok=True)
W, H = 1080, 1920
rng = np.random.default_rng(2026)
lg = cv2.imread(os.path.join(CAP, 'logo-color.png'), cv2.IMREAD_UNCHANGED).astype(np.float32)
COL = lg[..., :3]; A = lg[..., 3] / 255          # colores originales y silueta (1600 px de ancho)
LH, LW = A.shape
M = (A > .5).astype(np.uint8)
def hexbgr(h): h = h.lstrip('#'); return np.array([int(h[4:6], 16), int(h[2:4], 16), int(h[0:2], 16)], np.float32)
def lleno(color, h=LH, w=LW): x = np.zeros((h, w, 3), np.float32); x[:] = hexbgr(color); return x

# ---------- utilidades ----------
def bordes_superiores(mask, despeje=22):
    """Píxeles del borde superior de las letras con 'cielo' encima (sin letra en los 'despeje' px de arriba)."""
    m = mask.astype(bool); up = np.zeros_like(m); up[1:] = m[:-1]
    borde = m & ~up
    acc = np.zeros_like(m)
    for k in range(1, despeje + 1):
        sh = np.zeros_like(m); sh[k:] = m[:-k]; acc |= sh
    return borde & ~acc
def nieve(mask, grosor=34, gotas=22):
    """Máscara de nieve sobre los bordes superiores, con montículos y gotas que caen."""
    ys, xs = np.where(bordes_superiores(mask))
    S = np.zeros(mask.shape, np.float32)
    ruido = cv2.GaussianBlur(rng.random(LW).astype(np.float32)[None], (0, 0), 12)[0]; ruido = (ruido - ruido.min()) / (np.ptp(ruido) + 1e-6)
    for x, y in zip(xs, ys):
        t = grosor * (.55 + .7 * ruido[x])
        S[max(0, int(y - t * .8)):int(y + t * .45), x] = 1
    S = cv2.GaussianBlur(S, (0, 0), 7); S = (S > .45).astype(np.float32)
    # gotas colgando dentro de las letras
    idx = rng.choice(len(xs), size=min(gotas, len(xs)), replace=False) if len(xs) else []
    for i in idx:
        x, y = xs[i], ys[i]; largo = int(rng.uniform(25, 70)); r = int(rng.uniform(9, 15))
        cv2.line(S, (int(x), int(y)), (int(x), int(y + largo)), 1, r * 2); cv2.circle(S, (int(x), int(y + largo)), r + 3, 1, -1)
    S = cv2.GaussianBlur(S, (0, 0), 2.5)
    return np.clip(S * (cv2.GaussianBlur(cv2.dilate(mask.astype(np.float32), np.ones((61, 61))), (0, 0), 3) > .5), 0, 1)
def poner(fondo, rgb, alfa, x0, y0):
    """Pega rgb con su alfa en (x0, y0), recortando lo que quede fuera del cuadro."""
    h, w = alfa.shape; FH, FW = fondo.shape[:2]
    rgb = np.broadcast_to(rgb, (h, w, 3)) if rgb.ndim == 3 else rgb
    xa, ya, xb, yb = max(0, x0), max(0, y0), min(FW, x0 + w), min(FH, y0 + h)
    if xa >= xb or ya >= yb: return
    a = alfa[ya - y0:yb - y0, xa - x0:xb - x0, None]; c = rgb[ya - y0:yb - y0, xa - x0:xb - x0]
    fondo[ya:yb, xa:xb] = fondo[ya:yb, xa:xb] * (1 - a) + c * a
def sombra(fondo, alfa, x0, y0, dx=0, dy=18, blur=22, fuerza=.45):
    s = cv2.GaussianBlur(alfa, (0, 0), blur) * fuerza; poner(fondo, np.zeros(alfa.shape + (3,), np.float32), s, x0 + dx, y0 + dy)
def copos(fondo, n=260, color=(255, 255, 255), rmin=2, rmax=9, alfa=.85):
    capa = np.zeros((H, W), np.float32)
    for _ in range(n):
        x, y, r = rng.integers(0, W), rng.integers(0, H), rng.uniform(rmin, rmax)
        cv2.circle(capa, (int(x), int(y)), int(r), float(rng.uniform(.4, 1)), -1, cv2.LINE_AA)
    capa = cv2.GaussianBlur(capa, (0, 0), 1.2) * alfa; poner(fondo, np.array(color, np.float32)[None, None], capa, 0, 0)
def degradado(c1, c2):
    t = np.linspace(0, 1, H)[:, None, None]; return hexbgr(c1) * (1 - t) + hexbgr(c2) * t + np.zeros((H, W, 3), np.float32)
ESC = 860 / LW; LX = (W - 860) // 2; LY = 430
def reducir(img): return cv2.resize(img, (860, round(LH * ESC)), interpolation=cv2.INTER_AREA)
MG = 320   # margen (px del lienzo grande) alrededor del logo para sombras y adornos
def margen(x): return cv2.copyMakeBorder(x, MG, MG, MG, MG, cv2.BORDER_CONSTANT, value=0)
def colocar(f, arte, al, dy=0, sdy=18, fuerza=.45, sm=True):
    """Pone el arte (tamaño del logo + MG por lado, o del logo) en la historia, con sombra."""
    if al.shape == A.shape: arte, al = margen(arte), margen(al)
    tam = (round(al.shape[1] * ESC), round(al.shape[0] * ESC))
    ar, a = cv2.resize(arte, tam, interpolation=cv2.INTER_AREA), cv2.resize(al, tam, interpolation=cv2.INTER_AREA)
    x0, y0 = LX - round(MG * ESC), LY - round(MG * ESC) + dy
    if sm: sombra(f, a, x0, y0, dy=sdy, fuerza=fuerza)
    poner(f, ar, a, x0, y0)
TXT = {n: cv2.imread(os.path.join(CAP, n + '.png'), cv2.IMREAD_UNCHANGED).astype(np.float32) for n in ('texto-claro', 'texto-oscuro')}
def texto(fondo, cual='texto-claro', y=1320):
    t = TXT[cual]; poner(fondo, t[..., :3], t[..., 3] / 255, 0, y)
def guardar(n, fondo): cv2.imwrite(os.path.join(OUT, n + '.png'), np.clip(fondo, 0, 255).astype(np.uint8)); print(n)

# ---------- 1. Nevado ----------
def nevado():
    f = degradado('#0b1a3d', '#1e3c7d'); copos(f, 320)
    S = nieve(M)
    letras = COL.copy()
    blanco = lleno('#ffffff') * (1 - .12 * np.clip(cv2.GaussianBlur(S, (0, 0), 6) - S, 0, 1)[..., None])
    sombra_nieve = np.clip(np.roll(S, 6, 0) - S, 0, 1) * A                      # sombra azulada bajo la nieve
    letras = letras * (1 - .25 * sombra_nieve[..., None])
    arte = letras * (1 - S[..., None]) + blanco * S[..., None]; al = np.maximum(A, S)
    colocar(f, arte, al)
    texto(f); guardar('1-nevado', f)

# ---------- 2. Bastón de caramelo ----------
def caramelo():
    f = lleno('#0e6b3d', H, W); copos(f, 140, rmin=3, rmax=7, alfa=.25)
    yy, xx = np.mgrid[0:LH, 0:LW]; ray = ((xx + yy) // 46) % 2 == 0
    arte = np.where(ray[..., None], COL, lleno('#ffffff'))
    # brillo y borde
    brillo = np.clip(cv2.GaussianBlur(A, (0, 0), 10) - cv2.GaussianBlur(np.roll(A, 14, 0), (0, 0), 10), 0, 1)
    arte = arte + 60 * brillo[..., None]
    borde = np.clip(cv2.dilate(A, np.ones((15, 15))) - A, 0, 1)
    al = np.clip(A + borde, 0, 1); arte = arte * A[..., None] + lleno('#ffffff') * borde[..., None]
    colocar(f, arte, al, sdy=22, fuerza=.5)
    texto(f); guardar('2-baston-de-caramelo', f)

# ---------- 3. Verde peludo con gorro (estilo Grinch, sin el personaje) ----------
def gorro(img, al, cx, cy, s=1.0, giro=-18):
    """Gorro de Santa dibujado sobre la capa (cx, cy: centro del borde de piel)."""
    hh, ww = al.shape; capa = np.zeros((hh + 600, ww + 600, 4), np.float32); ox, oy = 300, 300
    rojo, blanco = (40, 30, 210, 255), (250, 250, 250, 255)
    cuerpo = np.array([[-190, 0], [190, 0], [120, -170], [30, -300], [-80, -330], [-150, -260], [-180, -120]], np.float32) * s
    punta = np.array([[-80, -330], [-150, -260], [-230, -230], [-290, -160], [-260, -150], [-200, -200], [-130, -230]], np.float32) * s
    for poly in (cuerpo, punta):
        cv2.fillPoly(capa, [(poly + [cx + ox, cy + oy]).astype(np.int32)], rojo, cv2.LINE_AA)
    for k in range(-5, 6):   # borde de piel
        cv2.circle(capa, (int(cx + ox + k * 38 * s), int(cy + oy + 10 * s + (8 if k % 2 else -6) * s)), int(48 * s), blanco, -1, cv2.LINE_AA)
    cv2.circle(capa, (int(cx + ox - 280 * s), int(cy + oy - 140 * s)), int(58 * s), blanco, -1, cv2.LINE_AA)   # pompón
    R = cv2.getRotationMatrix2D((cx + ox, cy + oy), giro, 1.0); capa = cv2.warpAffine(capa, R, (capa.shape[1], capa.shape[0]))
    capa = capa[oy:oy + hh, ox:ox + ww]; a = capa[..., 3:] / 255
    # sombreado suave del gorro
    img[:] = img * (1 - a) + capa[..., :3] * a; al[:] = np.maximum(al, a[..., 0])
def peludo(colores=False):
    """Letras peludas (sin gorro) a la escala del logo: devuelve (arte, alfa)."""
    n1 = cv2.GaussianBlur(rng.random((LH, LW)).astype(np.float32), (0, 0), 1.6)
    piel = cv2.GaussianBlur(A, (0, 0), 6) + (n1 - .5) * .9
    al = np.clip((piel - .5) * 6 + .5, 0, 1)
    n2 = rng.random((LH, LW)).astype(np.float32)
    k = np.zeros((25, 25), np.float32); cv2.line(k, (3, 21), (21, 3), 1, 1); k /= k.sum()
    pelos = cv2.filter2D(n2, -1, k); pelos = (pelos - pelos.mean()) / (pelos.std() + 1e-6)
    base = cv2.dilate(COL, np.ones((25, 25), np.uint8)) if colores else lleno('#4fb83b')   # colores del logo (extendidos al borde peludo)
    luz = np.clip(cv2.GaussianBlur(A, (0, 0), 18), 0, 1)[..., None]
    arte = base * (.75 + .25 * luz) + 26 * pelos[..., None]
    return arte * (1 - .35 * (1 - luz)), al
def verde(colores=False, fondo=('#c8102e', '#8e0b22'), nombre='3-verde-con-gorro'):
    f = degradado(*fondo); copos(f, 220, alfa=.55)
    arte, al = peludo(colores)
    arte, al = margen(arte), margen(al)
    gorro(arte, al, cx=MG + 250, cy=MG + 55, s=1.15, giro=-12)
    colocar(f, arte, al, dy=70, sdy=20, fuerza=.5)
    texto(f, y=1350); guardar(nombre, f)

# ---------- 4. Luces ----------
def luces(fondo=('#141432', '#24204f'), nombre='4-luces'):
    f = degradado(*fondo); copos(f, 120, rmin=1, rmax=3, alfa=.6)
    arte = COL.copy(); al = A.copy()
    filas = [(0, 470), (500, 960), (990, 1557)]          # filas de letras (SPEC / TRUM / PRO)
    colores = ['#f8dd40', '#e55dbe', '#30b4e7', '#11b351', '#f6364b', '#ffffff']
    brillo = np.zeros((LH, LW, 3), np.float32); cable = np.zeros((LH, LW), np.float32)
    for i, (y0, y1) in enumerate(filas):
        yc = y0 + 70; xs = np.arange(0, LW)
        ys = yc + 55 * np.sin(np.pi * ((xs / LW * 2) % 1)) ** 1      # dos arcos por fila
        pts = np.stack([xs, ys], 1).astype(np.int32)
        cv2.polylines(cable, [pts], False, 1, 7, cv2.LINE_AA)
        for j, x in enumerate(range(60, LW, 120)):
            y = int(yc + 55 * np.sin(np.pi * ((x / LW * 2) % 1))); c = hexbgr(colores[(j + i) % len(colores)])
            cv2.ellipse(arte, (x, y + 34), (20, 30), 0, 0, 360, c.tolist(), -1, cv2.LINE_AA)
            cv2.ellipse(al, (x, y + 34), (20, 30), 0, 0, 360, 1, -1, cv2.LINE_AA)
            cv2.rectangle(arte, (x - 12, y + 2), (x + 12, y + 12), (60, 60, 60), -1); cv2.rectangle(al, (x - 12, y + 2), (x + 12, y + 12), 1, -1)
            cv2.circle(brillo, (x, y + 34), 60, c.tolist(), -1)
    arte = arte * (1 - cable[..., None]) + lleno('#0f3d22') * cable[..., None]; al = np.maximum(al, cable)
    halo = cv2.GaussianBlur(brillo, (0, 0), 26) * .9
    hal = cv2.resize(margen(halo), (round((LW + 2 * MG) * ESC), round((LH + 2 * MG) * ESC)), interpolation=cv2.INTER_AREA)
    fy, fx = LY - round(MG * ESC), LX - round(MG * ESC)
    def sumar(k):
        xa, ya = max(0, fx), max(0, fy); xb, yb = min(W, fx + hal.shape[1]), min(H, fy + hal.shape[0])
        f[ya:yb, xa:xb] += hal[ya - fy:yb - fy, xa - fx:xb - fx] * k
    sumar(.8); colocar(f, arte, al, sdy=16, fuerza=.5); sumar(.35)
    texto(f); guardar(nombre, f)

# ---------- 5. Galleta de jengibre ----------
def jengibre():
    f = lleno('#f6ead7', H, W)
    for _ in range(170):   # chispitas de colores
        c = hexbgr(['#f8dd40', '#e55dbe', '#30b4e7', '#11b351', '#f6364b', '#8d5dc5'][rng.integers(0, 6)])
        x, y, ang = int(rng.integers(0, W)), int(rng.integers(0, H)), float(rng.uniform(0, 180))
        cv2.ellipse(f, (x, y), (13, 4), ang, 0, 360, c.tolist(), -1, cv2.LINE_AA)
    n = cv2.GaussianBlur(rng.random((LH, LW)).astype(np.float32), (0, 0), 3)
    horno = np.clip(cv2.GaussianBlur(A, (0, 0), 14), 0, 1)[..., None]
    arte = lleno('#b8662e') * (.82 + .25 * horno) + 40 * (n[..., None] - .5)
    ero = cv2.erode(M, np.ones((40, 40), np.uint8))
    cont, _ = cv2.findContours(ero, cv2.RETR_LIST, cv2.CHAIN_APPROX_NONE)
    glas = np.zeros((LH, LW), np.float32)
    for c in cont:
        if len(c) < 40: continue
        pts = c[:, 0, :].astype(np.float32); k = np.arange(len(pts))
        nrm = np.roll(pts, -3, 0) - np.roll(pts, 3, 0); nrm = np.stack([-nrm[:, 1], nrm[:, 0]], 1); nrm /= (np.linalg.norm(nrm, axis=1, keepdims=True) + 1e-6)
        ond = pts + nrm * (7 * np.sin(k / 9))[:, None]            # glaseado en zigzag suave
        cv2.polylines(glas, [ond.astype(np.int32)], True, 1, 11, cv2.LINE_AA)
    arte = arte * (1 - glas[..., None]) + lleno('#ffffff') * glas[..., None]
    colocar(f, arte, A.copy(), fuerza=.35)
    texto(f, 'texto-oscuro'); guardar('5-galleta-de-jengibre', f)

if __name__ == '__main__':
  for fn in (nevado, caramelo, verde, luces, jengibre): fn()
  # variantes elegidas: peludo con los colores del logo (fondo verde muy oscuro) y luces sobre negro
  verde(colores=True, fondo=('#123524', '#07170f'), nombre='3b-peludo-colores-con-gorro')
  luces(fondo=('#121212', '#050505'), nombre='4b-luces-fondo-negro')
