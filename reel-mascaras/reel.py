# Reel «Taller de Creación de Máscaras» (1080x1920, 18 s) en estilo stop motion de recortes de papel sobre cartón.
# Se anima a 12 dibujos por segundo (cada dibujo dura 2 cuadros de un video a 24 fps), con el «temblor» típico
# del stop motion: cada recorte se mueve apenas entre un dibujo y otro.
# Historia: ¿Qué dirías si nadie te juzgara? · una máscara de zorro low poly se arma pieza a pieza, se le cortan los ojos
# · se pinta con los colores de la marca · cobra vida (mueve la cabeza y las orejas) · título del taller · Vicente Bernal,
# psicólogo y arteterapeuta · fechas y «¡Inscríbete! Link en la bio».
# Uso: python3 reel.py <capas> <foto-vicente> <salida-cuadros>
import sys, os, zlib, numpy as np, cv2
CAP, FOTO, OUT = sys.argv[1:4]; os.makedirs(OUT, exist_ok=True)
W, H, PASO, DUR = 1080, 1920, 12, 18.0
def hexbgr(h): h = h.lstrip('#'); return np.array([int(h[4:6], 16), int(h[2:4], 16), int(h[0:2], 16)], np.float32)
AZ, RO, RJ, AM, VE, MO = map(hexbgr, ('#30b4e7', '#e55dbe', '#f6364b', '#f8dd40', '#11b351', '#8d5dc5'))
TINTA, PAPEL = hexbgr('#2a2118'), hexbgr('#f4eee0')
R0 = np.random.default_rng(11)
def ruido(h, w, s): return cv2.GaussianBlur(R0.random((h, w)).astype(np.float32), (0, 0), s)
def norm(x): return (x - x.min()) / (x.max() - x.min() + 1e-6)

# ---------- fondo: papel oscuro (para que el cartón resalte) ----------
fondo = np.empty((H, W, 3), np.float32); fondo[:] = hexbgr('#2a2623')
fondo *= (.9 + .2 * norm(ruido(H, W, 80)))[..., None]
fibras = cv2.filter2D(R0.random((H, W)).astype(np.float32), -1, np.ones((1, 31), np.float32) / 31)
fondo *= (.94 + .12 * norm(fibras))[..., None]
fondo += (R0.random((H, W, 1)).astype(np.float32) - .5) * 10
yy, xx = np.mgrid[:H, :W]; fondo *= (1 - .28 * (((xx - W / 2) / W) ** 2 + ((yy - H / 2) / H) ** 2) * 2)[..., None]

# ---------- recortes de papel ----------
PAD = 60
def recorte(rgb, al, papel, borde=24, semilla=0):
    """Pone papel recortado (borde irregular) detrás de un dibujo: devuelve sprite RGBA recortado + posición."""
    ys, xs = np.where(al > .05); y0, y1, x0, x1 = ys.min() - borde - PAD, ys.max() + borde + PAD, xs.min() - borde - PAD, xs.max() + borde + PAD
    y0, x0 = max(y0, 0), max(x0, 0); a = al[y0:y1, x0:x1]; c = rgb[y0:y1, x0:x1]
    k = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * borde + 1, 2 * borde + 1))
    fondo_p = cv2.GaussianBlur(cv2.dilate((a > .05).astype(np.float32), k), (0, 0), 6)
    r = np.random.default_rng(semilla); n = cv2.GaussianBlur(r.random(a.shape).astype(np.float32), (0, 0), 3)
    pa = np.clip((fondo_p - .5 + (n - .5) * .9) * 6 + .5, 0, 1); pa = cv2.GaussianBlur(pa, (0, 0), .8)
    papel_c = papel + (r.random(a.shape + (1,)).astype(np.float32) - .5) * 14
    col = papel_c * (1 - a[..., None]) + c * a[..., None]
    return np.dstack([col, np.maximum(pa, a)]), x0, y0
L = {}
for f in sorted(os.listdir(CAP)):
    im = cv2.imread(os.path.join(CAP, f), cv2.IMREAD_UNCHANGED).astype(np.float32); n = f[:-4]
    papel = {'t2': RO, 'cta': AM}.get(n, PAPEL)
    L[n] = recorte(im[..., :3], im[..., 3] / 255, papel, borde=30 if n == 'logo' else 24, semilla=zlib.crc32(n.encode()))

# foto de Vicente tipo polaroid con cinta adhesiva
foto = cv2.resize(cv2.imread(FOTO), (440, 440), interpolation=cv2.INTER_AREA).astype(np.float32)
pol = np.zeros((440 + 26 + 100 + 2 * PAD, 440 + 52 + 2 * PAD, 4), np.float32)
pol[PAD:-PAD, PAD:-PAD, :3] = hexbgr('#fbf8f1'); pol[PAD:-PAD, PAD:-PAD, 3] = 1
pol[PAD + 26:PAD + 466, PAD + 26:PAD + 466, :3] = foto
cinta = np.zeros_like(pol); cv2.rectangle(cinta, (pol.shape[1] // 2 - 90, PAD - 26), (pol.shape[1] // 2 + 90, PAD + 30), (190, 225, 240, .75), -1)
cinta = cv2.warpAffine(cinta, cv2.getRotationMatrix2D((pol.shape[1] / 2, PAD), 4, 1), (pol.shape[1], pol.shape[0]))
a = cinta[..., 3:]; pol[..., :3] = pol[..., :3] * (1 - a) + cinta[..., :3] * a; pol[..., 3] = np.maximum(pol[..., 3], a[..., 0])
L['foto'] = (pol, 540 - pol.shape[1] // 2, 700 - pol.shape[0] // 2)

def poner(fr, spr, cx, cy, z=1.0, rot=0.0, sombra=.38):
    """Pega un sprite RGBA con su centro en (cx, cy), escalado y girado, con sombra suave debajo."""
    h, w = spr.shape[:2]; M = cv2.getRotationMatrix2D((w / 2, h / 2), rot, z)
    s = cv2.warpAffine(spr, M, (w, h), flags=cv2.INTER_LINEAR)
    x0, y0 = int(round(cx - w / 2)), int(round(cy - h / 2))
    for capa, (ox, oy, k) in ((('s'), (10, 16, sombra)), (('c'), (0, 0, 1))):
        if k <= 0: continue
        xa, ya, xb, yb = max(0, x0 + ox), max(0, y0 + oy), min(W, x0 + ox + w), min(H, y0 + oy + h)
        if xa >= xb or ya >= yb: continue
        sub = s[ya - y0 - oy:yb - y0 - oy, xa - x0 - ox:xb - x0 - ox]
        if capa == 's': al = cv2.GaussianBlur(sub[..., 3], (0, 0), 9)[..., None] * k; fr[ya:yb, xa:xb] *= 1 - al
        else: al = sub[..., 3:]; fr[ya:yb, xa:xb] = fr[ya:yb, xa:xb] * (1 - al) + sub[..., :3] * al

def temblor(nombre, paso):   # el «boil» del stop motion
    r = np.random.default_rng(zlib.crc32(f'{nombre}{paso}'.encode())); return r.uniform(-2.5, 2.5), r.uniform(-2.5, 2.5), r.uniform(-.7, .7)
ENTRADA = [(1.3, 7), (1.1, 2.5), (.97, -1), (1.0, 0)]        # escala y giro extra en los primeros dibujos (cae y se asienta)
SALIDA = [0, 90, 330, 900]

# ---------- la máscara: zorro low poly de cartón ----------
# Caras triangulares de cartón que llegan volando una a una (stop motion), se le cortan los ojos, se pintan algunas
# caras con los colores de la marca y al final mueve la cabeza y las orejas.
MH, MW = 860, 740; CX = MW / 2
V = {'A': (118, 40, 60), 'B': (232, 250, 40), 'C': (58, 330, 0), 'O': (292, 255, 70), 'D': (370, 215, 60),
     'E': (250, 335, 50), 'F': (140, 415, 20), 'G': (305, 425, 40), 'H': (80, 545, 0), 'I': (228, 565, 50),
     'J': (370, 475, 90), 'K': (300, 660, 70), 'L': (185, 705, 10), 'M': (370, 835, 40), 'N': (370, 710, 120)}
CARAS = [('A', 'C', 'B'), ('A', 'B', 'O'), ('O', 'D', 'E'), ('B', 'O', 'E'), ('C', 'B', 'E'), ('C', 'E', 'F'),
         ('E', 'D', 'J'), ('E', 'J', 'G'), ('C', 'F', 'H'), ('F', 'G', 'I'), ('F', 'I', 'H'), ('G', 'J', 'I'),
         ('I', 'J', 'K'), ('J', 'N', 'K'), ('H', 'I', 'L'), ('I', 'K', 'L'), ('L', 'K', 'M'), ('K', 'N', 'M')]
def vert(n, lado, oreja=0.):
    x, y, z = V[n]
    if n == 'A': x, y = x - 16 * oreja, y + 14 * oreja     # la punta de la oreja se mueve
    return (x if lado < 0 else 2 * CX - x, y, z)
LUZ = np.array([-.45, -.6, .66]); LUZ /= np.linalg.norm(LUZ)
PINTURA = {1: RO, 2: AM, 6: AM, 9: AZ, 10: RJ, 13: MO, 17: VE}      # cara → color (se pinta en ambos lados)
T_PINTA = {1: 3.6, 2: 4.1, 6: 4.25, 9: 4.6, 10: 4.85, 13: 5.1, 17: 5.6}
ORDEN = [16, 17, 13, 14, 12, 6, 2, 7, 11, 10, 15, 3, 4, 5, 8, 9, 0, 1]        # se arma desde la barbilla hasta las orejas
T_ARMA = {c: 1.5 + k * 1.6 / len(ORDEN) for k, c in enumerate(ORDEN)}
N_BORDE = ruido(MH, MW, 2); CERDAS = norm(cv2.filter2D(R0.random((MH, MW)).astype(np.float32), -1, np.ones((1, 25), np.float32) / 25))
def almendra(cx, cy, w=70, h=34):
    t = np.linspace(0, np.pi, 30); arr = np.stack([cx + w * np.cos(t), cy - h * np.sin(t) - 6 * np.sin(t) * np.sign(cx - CX)], 1); ab = np.stack([cx - w * np.cos(t), cy + h * .7 * np.sin(t)], 1)
    return np.concatenate([arr, ab]).astype(np.int32)
OJOS = [almendra(225, 450), almendra(2 * CX - 225, 450)]
def suave(t, t0, dur=.5): return float(np.clip(np.floor((t - t0) / dur * 6) / 6, 0, 1))   # avanza a saltos (stop motion)
def mascara(t, paso):
    img = np.zeros((MH, MW, 3), np.float32); al = np.zeros((MH, MW), np.float32); pliegues = np.zeros((MH, MW), np.float32)
    oreja = 1.0 if any(0 <= t - te < .25 for te in (8.0, 8.8)) else 0.
    for ci, cara in enumerate(CARAS):
        e = int(np.floor((t - T_ARMA[ci]) * PASO))
        if e < 0: continue
        for lado in (-1, 1):
            p3 = np.array([vert(n, lado, oreja) for n in cara], np.float32)
            nrm = np.cross(p3[1] - p3[0], p3[2] - p3[0]) * np.array([1, 1, -.35]); nrm /= np.linalg.norm(nrm) + 1e-6
            if nrm[2] < 0: nrm = -nrm
            luz = .62 + .55 * max(0, float(nrm @ LUZ))
            pts = p3[:, :2].copy()
            if e < 2:                                     # llega volando: lejos, más cerca, en su lugar
                c = pts.mean(0); d = c - np.array([CX, 430]); d /= np.linalg.norm(d) + 1e-6
                pts += d * (140, 45)[e] + np.array([0, -30 if e == 0 else -8]); ang = (25, 8)[e] * lado * np.pi / 180
                R = np.array([[np.cos(ang), -np.sin(ang)], [np.sin(ang), np.cos(ang)]]); pts = (pts - c) @ R.T + c
            m = np.zeros((MH, MW), np.float32); cv2.fillPoly(m, [pts.astype(np.int32)], 1, cv2.LINE_AA)
            r = np.random.default_rng(ci * 2 + (lado > 0)); tono = hexbgr('#b3834e') * r.uniform(.94, 1.06)
            col = tono * luz
            if ci in PINTURA:                              # pintura con brocha: se revela de arriba hacia abajo
                pr = suave(t, T_PINTA[ci], .4)
                if pr > 0:
                    y0, y1 = pts[:, 1].min(), pts[:, 1].max(); lim = y0 + (y1 - y0 + 20) * pr
                    w = np.clip((lim - np.arange(MH)[:, None] + (N_BORDE - .5) * 60) / 12, 0, 1) * m
                    pint = PINTURA[ci] * (.85 + .35 * luz - .2) * (.9 + .15 * CERDAS)[..., None]
                    img[:] = img * (1 - m[..., None]) + col * m[..., None]
                    img[:] = img * (1 - w[..., None] * .95) + pint * w[..., None] * .95
                    al[:] = np.maximum(al, m); cv2.polylines(pliegues, [pts.astype(np.int32)], True, 1, 3, cv2.LINE_AA); continue
            img[:] = img * (1 - m[..., None]) + col * m[..., None]; al[:] = np.maximum(al, m)
            cv2.polylines(pliegues, [pts.astype(np.int32)], True, 1, 3, cv2.LINE_AA)
    img *= (1 + .035 * np.sin(np.arange(MH) / 14 * 2 * np.pi))[:, None, None]                 # cartón corrugado
    img[:] = img * (1 - .5 * pliegues[..., None]) + hexbgr('#e6c995') * .5 * pliegues[..., None]   # pliegues claros
    # rayas blancas en las mejillas y nariz negra
    if t >= 6.1:
        k = suave(t, 6.1, .3)
        for lado in (-1, 1):
            for j in range(3):
                x = CX + lado * (250 - 10 * j); y = 600 + 26 * j
                cv2.line(img, (int(x - lado * 50 * k), int(y)), (int(x + lado * 30 * k), int(y + 6)), (245, 245, 245), 11, cv2.LINE_AA)
    if t >= 6.5: cv2.fillPoly(img, [np.array([[CX, 735], [CX - 34, 690], [CX + 34, 690]], np.int32)], TINTA.tolist(), cv2.LINE_AA)
    for o, tc in zip(OJOS, (3.25, 3.45)):                # los ojos recortados
        if t >= tc:
            h_ = np.zeros((MH, MW), np.float32); cv2.fillPoly(h_, [o], 1, cv2.LINE_AA); h_ = cv2.GaussianBlur(h_, (0, 0), 1.2)
            rim = np.clip(cv2.dilate(h_, np.ones((9, 9), np.uint8)) - h_, 0, 1)
            img[:] = img * (1 - rim[..., None] * .7) + TINTA * rim[..., None] * .7; al = al * (1 - h_)
        elif t >= 3.0: cv2.polylines(img, [o], True, (TINTA * .8).tolist(), 3, cv2.LINE_AA)   # trazo a lápiz antes del corte
    spr = np.zeros((MH + 2 * PAD, MW + 2 * PAD, 4), np.float32); spr[PAD:-PAD, PAD:-PAD, :3] = img; spr[PAD:-PAD, PAD:-PAD, 3] = al
    return spr
def mascara_pos(t):
    """Centro, escala y giro de la máscara, a saltos de stop motion."""
    if t < 7.0: return 540, 830, 1.0, 0
    if t < 9.5:                                          # cobra vida: inclina la cabeza y da saltitos
        g = -7 if 7.8 <= t < 8.6 else (7 if 8.6 <= t < 9.2 else 0); salto = -18 if int(t * PASO) % 6 in (0, 1) else 0
        return 540, 830 + salto, 1.0, g
    if t < 10.0: p = np.floor((t - 9.5) / .5 * 4) / 4; return 540, 830 - 300 * p, 1 - .5 * p, -3 * p
    if t < 12.0: return 540, 530, .5, -3
    if t < 14.75: return None
    return 540, 420, .38, 4

# ---------- línea de tiempo de los recortes ----------
# nombre, entra, sale (None = queda), centro y, giro base
ITEMS = [('q1', .25, 1.75, -3), ('q2', .75, 1.75, 2), ('mat', 3.4, 9.5, -2), ('exp', 7.0, 9.5, 2),
         ('t1', 10.0, 12.0, -2), ('t2', 10.25, 12.0, 2), ('t3', 10.75, 12.0, -1),
         ('foto', 12.0, 14.5, -4), ('v1', 12.5, 14.5, 2), ('v2', 12.85, 14.5, -2),
         ('i1', 14.75, None, -2), ('i2', 15.1, None, 1), ('cta', 15.6, None, -3), ('logo', 16.2, None, 4)]
for paso in range(int(DUR * PASO)):
    t = paso / PASO; fr = fondo.copy()
    mp = mascara_pos(t)
    if t >= 1.5 and mp:
        cx, cy, z, g = mp; e = int((t - 1.5) * PASO); ez, eg = ENTRADA[min(e, 3)]
        if 12 * PASO > paso >= 11.75 * PASO: cx += SALIDA[min(int((t - 11.75) * PASO), 3)]
        jx, jy, jr = temblor('m', paso); poner(fr, mascara(t, paso), cx + jx, cy + jy, z * ez, g + eg + jr, .45)
    for n, t0, t1, g in ITEMS:
        if t < t0 or (t1 is not None and t >= t1): continue
        spr, x0, y0 = L[n]; cx, cy = x0 + spr.shape[1] / 2, y0 + spr.shape[0] / 2
        e = int((t - t0) * PASO); ez, eg = ENTRADA[min(e, 3)]
        if t1 is not None and t >= t1 - 3 / PASO: cx -= SALIDA[min(int((t - (t1 - 3 / PASO)) * PASO) + 1, 3)]
        jx, jy, jr = temblor(n, paso); poner(fr, spr, cx + jx, cy + jy, ez, g + eg * (1 if hash(n) % 2 else -1) + jr)
    img = np.clip(fr, 0, 255).astype(np.uint8)
    for r in (0, 1): cv2.imwrite(os.path.join(OUT, f'{2 * paso + r:04d}.png'), img, [cv2.IMWRITE_PNG_COMPRESSION, 1])
print(int(DUR * PASO) * 2, 'cuadros (24 fps)')
