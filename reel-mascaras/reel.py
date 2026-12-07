# Reel «Taller de Creación de Máscaras», versión moderna (1080x1920, 24 fps, 16 s, 120 BPM).
# Ocho máscaras de cartón recortado (gato, oso, búho, robot, sol, cíclope, zorro, luchador) se intercalan al ritmo de
# la música como cortes de stop motion, sobre fondos de cartón (kraft, gris, oscuro) y papeles lisos de la marca.
# Los movimientos van a 12 dibujos por segundo con el «temblor» del stop motion.
# 0 s ¿Quién eres hoy? (cambios rápidos) · 2 s Corta. Pliega. Pega. Pinta. · 6 s título · 8 s Arteterapia / Cartón y papel /
# Sin juicios · 10 s Guía: Vicente Bernal · 12 s grilla de máscaras y fechas · 13,5 s ¡Inscríbete! Link en la bio.
# Uso: python3 reel.py <capas> <salida-cuadros>
import sys, os, zlib, numpy as np, cv2
CAP, OUT = sys.argv[1:3]; os.makedirs(OUT, exist_ok=True)
W, H, FPS, PASO, DUR, B = 1080, 1920, 24, 12, 16.0, .5
def hx(h): h = h.lstrip('#'); return np.array([int(h[4:6], 16), int(h[2:4], 16), int(h[0:2], 16)], np.float32)
AZ, RO, RJ, AM, VE, MO = map(hx, ('#30b4e7', '#e55dbe', '#f6364b', '#f8dd40', '#11b351', '#8d5dc5'))
K1, K2, K3, G1, BL, TN = map(hx, ('#b5844f', '#d3a46c', '#8a5d33', '#a39e94', '#efe9dc', '#1d1a16'))
R0 = np.random.default_rng(4)
def ruido(h, w, s): return cv2.GaussianBlur(R0.random((h, w)).astype(np.float32), (0, 0), s)
def norm(x): return (x - x.min()) / (x.max() - x.min() + 1e-6)

# ---------- fondos de cartón y papel ----------
def textura(c, rayas=0., motas=0., grano=10.):
    f = np.empty((H, W, 3), np.float32); f[:] = c
    f *= (.93 + .14 * norm(ruido(H, W, 70)))[..., None]
    if rayas: f *= (1 + rayas * np.sin(np.arange(W) / 22 * 2 * np.pi))[None, :, None]        # cartón corrugado
    if motas:
        m = (R0.random((H, W)) < motas).astype(np.float32); f *= (1 - .25 * cv2.GaussianBlur(m, (0, 0), .8))[..., None]
    f += (R0.random((H, W, 1)).astype(np.float32) - .5) * grano; return f
FONDOS = {'kraft': textura(hx('#c99f69'), .035), 'gris': textura(hx('#a8a49b'), 0, .02), 'oscuro': textura(hx('#2a2623'), .03, 0, 8),
          'am': textura(AM, 0, 0, 6), 'az': textura(AZ, 0, 0, 6), 'ro': textura(RO, 0, 0, 6), 've': textura(VE, 0, 0, 6)}
TINTA = {'oscuro': 'b'}                     # texto blanco solo sobre fondo oscuro

# ---------- máscaras de cartón recortado ----------
S = 700
def lienzo(): return np.zeros((S, S, 3), np.float32), np.zeros((S, S), np.float32)
def forma(tipo, *a):
    m = np.zeros((S, S), np.float32)
    if tipo == 'p': cv2.fillPoly(m, [np.array(a[0], np.int32)], 1, cv2.LINE_AA)
    elif tipo == 'e': cv2.ellipse(m, (int(a[0][0]), int(a[0][1])), (int(a[1][0]), int(a[1][1])), a[2] if len(a) > 2 else 0, 0, 360, 1, -1, cv2.LINE_AA)
    elif tipo == 'c': cv2.circle(m, (int(a[0][0]), int(a[0][1])), int(a[1]), 1, -1, cv2.LINE_AA)
    elif tipo == 'r':
        (x0, y0), (x1, y1), r = a[0], a[1], (a[2] if len(a) > 2 else 0)
        cv2.rectangle(m, (x0 + r, y0), (x1 - r, y1), 1, -1); cv2.rectangle(m, (x0, y0 + r), (x1, y1 - r), 1, -1)
        for cx, cy in ((x0 + r, y0 + r), (x1 - r, y0 + r), (x0 + r, y1 - r), (x1 - r, y1 - r)):
            if r: cv2.circle(m, (cx, cy), r, 1, -1, cv2.LINE_AA)
    elif tipo == 'l': cv2.polylines(m, [np.array(a[0], np.int32)], False, 1, a[1], cv2.LINE_AA)
    return m
def espejo(pts): return [(S - x, y) for x, y in pts]
def pieza(img, al, m, color, carton=True, sem=0):
    """Pega una pieza recortada encima, con sombra sobre lo de abajo, textura y canto claro."""
    som = cv2.GaussianBlur(np.roll(m, (12, 7), (0, 1)), (0, 0), 6) * .42 * al
    img *= (1 - som)[..., None]
    r = np.random.default_rng(sem); ang = r.uniform(0, np.pi)
    yy, xx = np.mgrid[:S, :S]; ondas = np.sin((xx * np.cos(ang) + yy * np.sin(ang)) / 13 * 2 * np.pi)
    tex = color * ((1 + (.04 if carton else .012) * ondas) * (.95 + .1 * norm(ruido(S, S, 12))))[..., None]
    tex += (r.random((S, S, 1)).astype(np.float32) - .5) * (14 if carton else 6)
    canto = np.clip(m - cv2.erode(m, np.ones((7, 7), np.uint8)), 0, 1)
    tex = tex * (1 - .45 * canto[..., None]) + np.minimum(color * 1.3 + 30, 255) * .45 * canto[..., None]
    img[:] = img * (1 - m[..., None]) + tex * m[..., None]; al[:] = np.maximum(al, m)
def cortar(img, al, m):
    """Recorta un agujero (ojos): borde oscuro alrededor y transparente adentro."""
    borde = np.clip(cv2.dilate(m, np.ones((11, 11), np.uint8)) - m, 0, 1)
    img *= (1 - .45 * borde)[..., None]; al *= 1 - m
def almendra(cx, cy, w, h, g=0):
    t = np.linspace(0, np.pi, 24); arr = np.stack([w * np.cos(t), -h * np.sin(t)], 1); ab = np.stack([-w * np.cos(t), h * .75 * np.sin(t)], 1)
    p = np.concatenate([arr, ab]); c, s = np.cos(np.radians(g)), np.sin(np.radians(g)); return (p @ np.array([[c, s], [-s, c]]) + [cx, cy]).tolist()

def gato():
    img, al = lienzo(); oreja = [(150, 70), (110, 330), (300, 225)]; dentro = [(165, 125), (140, 300), (265, 235)]
    for o in (oreja, espejo(oreja)): pieza(img, al, forma('p', o), K1, sem=1)
    for o in (dentro, espejo(dentro)): pieza(img, al, forma('p', o), RO, False, 2)
    pieza(img, al, forma('e', (350, 400), (255, 225)), K1, sem=3)
    pieza(img, al, forma('e', (350, 505), (120, 72)), K2, sem=4); pieza(img, al, forma('p', [(315, 455), (385, 455), (350, 500)]), RO, False, 5)
    for j in range(3):
        pieza(img, al, forma('r', (90, 480 + 26 * j), (240, 490 + 26 * j)), BL, False, 6 + j)
        pieza(img, al, forma('r', (460, 480 + 26 * j), (610, 490 + 26 * j)), BL, False, 9 + j)
    for g, x in ((-10, 260), (10, 440)): cortar(img, al, forma('p', almendra(x, 370, 62, 36, g)))
    return img, al
def oso():
    img, al = lienzo()
    for x in (175, 525): pieza(img, al, forma('c', (x, 170), 85), K3, sem=1); pieza(img, al, forma('c', (x, 170), 48), RO, False, 2)
    pieza(img, al, forma('c', (350, 390), 255), K3, sem=3)
    pieza(img, al, forma('e', (350, 490), (130, 95)), K2, sem=4); pieza(img, al, forma('e', (350, 450), (46, 32)), TN, False, 5)
    pieza(img, al, forma('l', [(320, 520), (350, 545), (380, 520)], 10), TN, False, 6)
    for x in (265, 435): cortar(img, al, forma('c', (x, 345), 38))
    return img, al
def buho():
    img, al = lienzo(); copete = [(150, 120), (190, 260), (270, 190)]
    for o in (copete, espejo(copete)): pieza(img, al, forma('p', o), K3, sem=1)
    pieza(img, al, forma('e', (350, 400), (245, 270)), G1, sem=2)
    for x in (255, 445): pieza(img, al, forma('c', (x, 360), 108), AM, False, 3); pieza(img, al, forma('c', (x, 360), 72), K2, sem=4)
    pieza(img, al, forma('p', [(320, 440), (380, 440), (350, 520)]), RJ, False, 5)
    for j, x in enumerate((270, 350, 430)): pieza(img, al, forma('l', [(x - 30, 570), (x, 600), (x + 30, 570)], 14), BL, False, 6 + j)
    for x in (255, 445): cortar(img, al, forma('c', (x, 360), 42))
    return img, al
def robot():
    img, al = lienzo()
    pieza(img, al, forma('r', (335, 40), (365, 150)), K3, sem=1); pieza(img, al, forma('c', (350, 45), 32), RJ, False, 2)
    pieza(img, al, forma('r', (120, 140), (580, 610), 40), G1, sem=3)
    for x in (85, 615): pieza(img, al, forma('c', (x, 380), 45), K1, sem=4)
    for x0 in (185, 395): pieza(img, al, forma('r', (x0, 270), (x0 + 120, 380), 18), AZ, False, 5)
    pieza(img, al, forma('r', (215, 450), (485, 540), 14), K3, sem=6)
    for j in range(5): pieza(img, al, forma('r', (235 + j * 52, 465), (255 + j * 52, 525), 6), AM, False, 7 + j)
    for c in ((165, 175), (535, 175), (165, 575), (535, 575)): pieza(img, al, forma('c', c, 14), K2, sem=12)
    for x0 in (205, 415): cortar(img, al, forma('r', (x0, 295), (x0 + 80, 355), 12))
    return img, al
def sol():
    img, al = lienzo()
    for k in range(12):
        a = k * np.pi / 6; b = np.pi / 14
        pts = [(350 + 330 * np.cos(a), 350 + 330 * np.sin(a)), (350 + 215 * np.cos(a - b), 350 + 215 * np.sin(a - b)), (350 + 215 * np.cos(a + b), 350 + 215 * np.sin(a + b))]
        pieza(img, al, forma('p', pts), K1 if k % 2 else K2, sem=k)
    pieza(img, al, forma('c', (350, 350), 225), AM, False, 20)
    for x in (255, 445): pieza(img, al, forma('c', (x, 420), 32), RO, False, 21)
    pieza(img, al, forma('l', [(270, 440), (350, 495), (430, 440)], 18), RJ, False, 22)
    for g, x in ((-8, 270), (8, 430)): cortar(img, al, forma('p', almendra(x, 330, 55, 30, g)))
    return img, al
def ciclope():
    img, al = lienzo(); cuerno = [(205, 165), (165, 20), (285, 125)]
    for o in (cuerno, espejo(cuerno)): pieza(img, al, forma('p', o), BL, False, 1)
    pieza(img, al, forma('e', (350, 390), (255, 280)), VE, False, 2)
    for c, r in (((215, 520), 30), ((480, 250), 24), ((500, 520), 20), ((200, 280), 18)): pieza(img, al, forma('c', c, r), MO, False, 3)
    pieza(img, al, forma('c', (350, 320), 108), BL, False, 4); pieza(img, al, forma('c', (350, 320), 78), K2, sem=5)
    pieza(img, al, forma('e', (350, 530), (135, 58)), TN, False, 6)
    pieza(img, al, forma('p', [(225, 490), (475, 490)] + [(470 - k * 41, 490 + (42 if k % 2 == 0 else 0)) for k in range(7)]), BL, False, 7)
    cortar(img, al, forma('c', (350, 320), 44))
    return img, al
def zorro():
    img, al = lienzo()
    cabeza = [(350, 640), (165, 430), (120, 140), (270, 300), (350, 280), (430, 300), (580, 140), (535, 430)]
    pieza(img, al, forma('p', cabeza), K1, sem=1); oreja = [(150, 200), (175, 370), (250, 310)]; meji = [(350, 640), (185, 445), (300, 480)]
    for o in (oreja, espejo(oreja)): pieza(img, al, forma('p', o), K3, sem=2)
    for o in (meji, espejo(meji)): pieza(img, al, forma('p', o), BL, False, 3)
    pieza(img, al, forma('p', [(350, 300), (395, 360), (350, 430), (305, 360)]), AZ, False, 4)
    pieza(img, al, forma('e', (350, 615), (34, 24)), TN, False, 5)
    for g, x in ((-18, 265), (18, 435)): cortar(img, al, forma('p', almendra(x, 410, 62, 30, g)))
    return img, al
def luchador():
    img, al = lienzo()
    pieza(img, al, forma('e', (350, 380), (235, 300)), RO, False, 1)
    pieza(img, al, forma('p', [(350, 85), (395, 200), (350, 330), (305, 200)]), AM, False, 2)
    for lado in (1, -1):
        p = [(350 + lado * 20, 330), (350 + lado * 200, 260), (350 + lado * 225, 420), (350 + lado * 90, 440)]
        pieza(img, al, forma('p', p), BL, False, 3)
        pieza(img, al, forma('l', [(350 + lado * 40, 520), (350 + lado * 150, 600)], 16), AZ, False, 4)
    pieza(img, al, forma('e', (350, 560), (70, 45)), K2, sem=5)
    for g, x in ((-12, 255), (12, 445)): cortar(img, al, forma('p', almendra(x, 370, 62, 34, g)))
    cortar(img, al, forma('e', (350, 560), (40, 20)))
    return img, al
MASCARAS = []
for fn in (gato, robot, sol, buho, zorro, ciclope, oso, luchador):
    img, al = fn(); MASCARAS.append(np.dstack([img, al]))

def poner(fr, spr, cx, cy, z=1.0, rot=0.0):
    pad = 80; spr = cv2.copyMakeBorder(spr, pad, pad, pad, pad, cv2.BORDER_CONSTANT, value=0)
    h, w = spr.shape[:2]; M = cv2.getRotationMatrix2D((w / 2, h / 2), rot, z)
    s = cv2.warpAffine(spr, M, (w, h), flags=cv2.INTER_AREA if z < 1 else cv2.INTER_LINEAR)
    x0, y0 = int(round(cx - w / 2)), int(round(cy - h / 2))
    for ox, oy, k in ((14, 22, .45), (0, 0, 1)):
        xa, ya, xb, yb = max(0, x0 + ox), max(0, y0 + oy), min(W, x0 + ox + w), min(H, y0 + oy + h)
        if xa >= xb or ya >= yb: continue
        sub = s[ya - y0 - oy:yb - y0 - oy, xa - x0 - ox:xb - x0 - ox]
        if k < 1: a = cv2.GaussianBlur(sub[..., 3], (0, 0), 12)[..., None] * k; fr[ya:yb, xa:xb] *= 1 - a
        else: a = sub[..., 3:]; fr[ya:yb, xa:xb] = fr[ya:yb, xa:xb] * (1 - a) + sub[..., :3] * a
def temblor(n, paso):
    r = np.random.default_rng(zlib.crc32(f'{n}{paso}'.encode())); return r.uniform(-3, 3), r.uniform(-3, 3), r.uniform(-.8, .8)
def mascara(fr, i, t, t0, cx, cy, z, paso, clave):
    """Máscara i que apareció en t0: entra con un golpe de stop motion (grande → normal) y tiembla."""
    e = int(round((t - t0) * PASO)); ez = (1.12, 1.03, 1.0)[min(e, 2)]
    g = np.random.default_rng(int(t0 * 100) + 7).uniform(-5, 5)
    jx, jy, jr = temblor(clave, paso); poner(fr, MASCARAS[i % 8], cx + jx, cy + jy, z * ez, g + jr)
TXT = {f[:-4]: cv2.imread(os.path.join(CAP, f), cv2.IMREAD_UNCHANGED).astype(np.float32) for f in os.listdir(CAP) if f.endswith('.png')}
def texto(fr, n, fondo, t, t0, paso):
    if t < t0 - 1e-6: return
    c = TXT['logo'] if n == 'logo' else TXT[f"{n}_{TINTA.get(fondo, 'n')}"]
    e = int(round((t - t0) * PASO)); jx, jy, _ = temblor(n, paso); dy = (40, 12, 0)[min(e, 2)] + jy
    c = cv2.warpAffine(c, np.float32([[1, 0, jx * .6], [0, 1, dy]]), (W, H))
    a = c[..., 3:] / 255; fr[:] = fr * (1 - a) + c[..., :3] * a

# ---------- línea de tiempo ----------
FONDO_DROP = ['am', 'kraft', 'az', 'gris', 'ro', 'kraft', 've', 'oscuro']
for paso in range(int(DUR * PASO)):
    t = paso / PASO
    if t < 2:                                   # cambios rápidos (cada 1/4 s) + ¿Quién eres hoy?
        k = int(t / .25 + 1e-6); fondo = 'kraft'; fr = FONDOS[fondo].copy()
        mascara(fr, k, t, k * .25, 540, 950, 1.0, paso, 'm'); texto(fr, 'hk', fondo, t, .25, paso)
    elif t < 6:                                 # un fondo y una máscara por beat; una palabra cada 2 beats
        k = int((t - 2) / B + 1e-6); fondo = FONDO_DROP[k]; fr = FONDOS[fondo].copy()
        mascara(fr, k + 3, t, 2 + k * B, 540, 980, 1.05, paso, 'm'); texto(fr, f'w{k // 2 + 1}', fondo, t, 2 + (k // 2) * 2 * B, paso)
    elif t < 12:                                # título, arteterapia y guía; las máscaras siguen cambiando arriba
        k = int((t - 6) / B + 1e-6); fondo = ('oscuro', 'kraft', 'gris')[min(int((t - 6) / 2 + 1e-6), 2)]; fr = FONDOS[fondo].copy()
        mascara(fr, k, t, 6 + k * B, 540, 600, .8, paso, 'm')
        if t < 8: texto(fr, 't1', fondo, t, 6, paso); texto(fr, 't2', fondo, t, 6.25, paso)
        elif t < 10:
            for n, t0 in (('a1', 8), ('a2', 8.5), ('a3', 9)): texto(fr, n, fondo, t, t0, paso)
        else:
            for n, t0 in (('v1', 10), ('v2', 10.25), ('v3', 10.75)): texto(fr, n, fondo, t, t0, paso)
    elif t < 13.5:                              # grilla de máscaras + fechas
        fondo = 'am'; fr = FONDOS[fondo].copy()
        for j, (cx, cy) in enumerate(((300, 470), (780, 470), (300, 900), (780, 900))):
            t0 = 12 + j * .25
            if t >= t0 - 1e-6: mascara(fr, j * 2 + 1, t, t0, cx, cy, .58, paso, f'g{j}')
        texto(fr, 'd1', fondo, t, 12.75, paso); texto(fr, 'd2', fondo, t, 13.0, paso)
    else:                                       # llamado a la acción
        fondo = 'kraft'; fr = FONDOS[fondo].copy(); k = min(int((t - 13.5) / (2 * B) + 1e-6), 2)
        mascara(fr, (0, 6, 4)[k], t, 13.5 + k * 2 * B, 540, 700, .75, paso, 'm')
        texto(fr, 'logo', fondo, t, 13.5, paso); texto(fr, 'c1', fondo, t, 13.75, paso); texto(fr, 'c2', fondo, t, 14.25, paso)
    img = np.clip(fr, 0, 255).astype(np.uint8)
    for r in (0, 1): cv2.imwrite(os.path.join(OUT, f'{2 * paso + r:04d}.png'), img, [cv2.IMWRITE_PNG_COMPRESSION, 1])
print(int(DUR * PASO) * 2, 'cuadros (24 fps)')
