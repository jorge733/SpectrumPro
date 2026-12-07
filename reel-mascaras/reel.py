# Reel «Taller de Creación de Máscaras» (1080x1920, 18 s) en estilo stop motion de recortes de papel sobre cartón.
# Se anima a 12 dibujos por segundo (cada dibujo dura 2 cuadros de un video a 24 fps), con el «temblor» típico
# del stop motion: cada recorte se mueve apenas entre un dibujo y otro.
# Historia: ¿Qué dirías si nadie te juzgara? · aparece una máscara de cartón, se le cortan los ojos · se pinta con los
# colores de la marca · cambia de expresión (alegría, sorpresa, calma) · título del taller · Vicente Bernal,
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

# ---------- fondo de cartón kraft ----------
fondo = np.empty((H, W, 3), np.float32); fondo[:] = hexbgr('#c99f69')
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

# ---------- la máscara de cartón ----------
MH, MW = 860, 740; MC = (370, 440)
ym, xm = np.mgrid[:MH, :MW].astype(np.float32)
CART = np.empty((MH, MW, 3), np.float32); CART[:] = hexbgr('#b0804c')
CART *= (1 + .045 * np.sin(ym / 16 * 2 * np.pi))[..., None]                       # cartón corrugado
CART *= (.93 + .14 * norm(ruido(MH, MW, 25)))[..., None]; CART += (R0.random((MH, MW, 1)).astype(np.float32) - .5) * 12
N_BORDE = [ruido(MH, MW, 2.5) for _ in range(4)]
N_PINT = ruido(MH, MW, 1.6); CERDAS = norm(cv2.filter2D(R0.random((MH, MW)).astype(np.float32), -1, np.ones((1, 25), np.float32) / 25))
def almendra(cx, cy, w=88, h=44):
    t = np.linspace(0, np.pi, 30); arr = np.stack([cx + w * np.cos(t), cy - h * np.sin(t)], 1); ab = np.stack([cx - w * np.cos(t), cy + h * .8 * np.sin(t)], 1)
    return np.concatenate([arr, ab]).astype(np.int32)
OJOS = [almendra(240, 380), almendra(500, 380)]
def curva(p0, p1, p2, n=24):
    t = np.linspace(0, 1, n)[:, None]; return ((1 - t) ** 2 * p0 + 2 * (1 - t) * t * np.array(p1, np.float32) + t ** 2 * np.array(p2, np.float32))
BOCA = {'alegria': curva((265, 640), (370, 735), (475, 640)), 'calma': curva((285, 668), (370, 684), (455, 668)),
        'sorpresa': np.stack([370 + 42 * np.cos(np.linspace(0, 2 * np.pi, 30)), 680 + 56 * np.sin(np.linspace(0, 2 * np.pi, 30))], 1)}
CEJAS = {'alegria': [curva((165, 300), (240, 262), (315, 296)), curva((425, 296), (500, 262), (575, 300))],
         'sorpresa': [curva((165, 262), (240, 205), (315, 255)), curva((425, 255), (500, 205), (575, 262))],
         'calma': [curva((165, 300), (240, 290), (315, 300)), curva((425, 300), (500, 290), (575, 300))]}
def trazo(img, puntos, color, ancho, prog, sem, alfa_max):
    """Pincelada con borde irregular y marcas de cerdas; prog (0–1) revela el trazo a lo largo de su largo."""
    if prog <= 0: return
    p = np.asarray(puntos, np.float32); d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))]
    m = np.zeros((MH, MW), np.float32); hasta = prog * d[-1]; q = p[d <= hasta]
    if len(q) < 2: q = p[:2] if prog >= 1 else np.vstack([p[0], p[0] + (p[1] - p[0]) * min(1, hasta / max(d[1], 1e-3))])
    cv2.polylines(m, [q.astype(np.int32)], False, 1, ancho, cv2.LINE_AA)
    m = cv2.GaussianBlur(m, (0, 0), 2); n = np.roll(N_PINT, sem * 37, (0, 1))
    m = np.clip((m - .5 + (n - .5) * .7) * 5 + .5, 0, 1) * alfa_max
    m *= .82 + .18 * np.roll(CERDAS, sem * 53, 0)
    c = color * (.9 + .2 * np.roll(CERDAS, sem * 19, 1))[..., None]
    img[:] = img * (1 - m[..., None]) + c * m[..., None]
def suave(t, t0, dur=.5): return float(np.clip(np.floor((t - t0) / dur * 6) / 6, 0, 1))   # avanza a saltos (stop motion)
def mascara(t, paso):
    img = CART.copy()
    base = np.zeros((MH, MW), np.float32); cv2.ellipse(base, MC, (300, 395), 0, 0, 360, 1, -1, cv2.LINE_AA)
    base = cv2.GaussianBlur(base, (0, 0), 3); al = np.clip((base - .5 + (N_BORDE[paso % 4] - .5) * .5) * 8 + .5, 0, 1)
    # lápiz: bocetos de lo que se va a pintar
    lapiz = np.zeros((MH, MW), np.float32)
    cv2.polylines(lapiz, [curva((140, 230), (370, 120), (600, 230)).astype(np.int32), BOCA['alegria'].astype(np.int32)], False, 1, 3, cv2.LINE_AA)
    cv2.polylines(lapiz, [np.array([[370, 400], [345, 540], [385, 555]], np.int32)], False, 1, 4, cv2.LINE_AA)   # nariz
    for o in OJOS: cv2.polylines(lapiz, [o], True, 1, 3, cv2.LINE_AA)
    img[:] = img * (1 - .55 * lapiz[..., None]) + TINTA * .55 * lapiz[..., None]
    # pinceladas con los colores de la marca
    trazo(img, curva((130, 235), (370, 95), (610, 235)), AM, 70, suave(t, 3.6), 1, .95)
    for k, cx in enumerate((210, 530)):
        trazo(img, np.stack([cx + 48 * np.cos(np.linspace(0, 6.3, 30)), 540 + 40 * np.sin(np.linspace(0, 6.3, 30))], 1), RO, 34, suave(t, 4.1), 2 + k, .95)
    for k, (x0, x1) in enumerate(((235, 222), (505, 518))):
        trazo(img, [(x0, 430), (x0 + (x1 - x0) * .5, 470), (x1, 515)], AZ, 24, suave(t, 4.6), 4 + k, .95)
    for k, o in enumerate(OJOS): trazo(img, np.vstack([o, o[:1]]), MO, 22, suave(t, 5.1), 6 + k, .95)
    trazo(img, [(225, 790), (275, 750), (320, 790), (370, 750), (420, 790), (465, 750), (515, 790)], VE, 26, suave(t, 5.6), 8, .95)
    emo = 'alegria' if t < 7.8 or t >= 9.5 else ('sorpresa' if t < 8.6 else 'calma')
    trazo(img, BOCA[emo], RJ, 30, suave(t, 6.1, .4), 9, .97)
    for k, c in enumerate(CEJAS[emo]): trazo(img, c, TINTA, 20, suave(t, 6.5, .3), 10 + k, .95)
    # los ojos recortados (dejan ver el fondo) con su borde de cartón cortado
    for o, tc in zip(OJOS, (2.25, 2.75)):
        if t >= tc:
            h_ = np.zeros((MH, MW), np.float32); cv2.fillPoly(h_, [o], 1, cv2.LINE_AA); h_ = cv2.GaussianBlur(h_, (0, 0), 1.2)
            rim = np.clip(cv2.dilate(h_, np.ones((9, 9), np.uint8)) - h_, 0, 1)
            img[:] = img * (1 - rim[..., None] * .6) + hexbgr('#e2c08c') * rim[..., None] * .6; al = al * (1 - h_)
    rim = np.clip(al - cv2.erode(al, np.ones((9, 9), np.uint8)), 0, 1)       # canto del cartón, más claro
    img[:] = img * (1 - rim[..., None] * .55) + hexbgr('#dcb983') * rim[..., None] * .55
    spr = np.zeros((MH + 2 * PAD, MW + 2 * PAD, 4), np.float32); spr[PAD:-PAD, PAD:-PAD, :3] = img; spr[PAD:-PAD, PAD:-PAD, 3] = al
    return spr
def mascara_pos(t):
    """Centro, escala y giro de la máscara, a saltos de stop motion."""
    if t < 9.5: return 540, 830, 1.0, 0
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
