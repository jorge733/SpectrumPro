# Reel vertical (1080x1920, 30 fps, sin música) del diseño 3b: letras peludas con los colores del logo
# sobre verde muy oscuro, y el gorro de Santa que llega volando y se pone en la «S».
# 0–0,7 s aparece el logo · 1–2,5 s el gorro cae girando en arco · 2,5 s aterriza en la S: se aplasta y rebota,
# el logo da un saltito, sale un anillo de luz y una lluvia de destellos con los colores de la marca
# · el pompón se balancea como péndulo de verdad · 3,2 s aparece «¡Felices fiestas!» · después el gorro se mece
# suave, la nieve cae y titilan destellos sobre las letras · se funde a negro al final.
# Todo va más arriba que en la imagen fija: abajo Instagram pone el texto del reel.
# Uso: python3 gorro_anim.py <capas> <salida-cuadros>
import sys, os, numpy as np, cv2
import arte                                   # reutiliza las letras peludas, el degradado y los textos
from arte import W, H, ESC, LX, MG, LH, LW, hexbgr, poner
CAP, OUT = sys.argv[1:3]; os.makedirs(OUT, exist_ok=True)
FPS, DUR = 30, 10.0
LY = 380                                      # el logo arriba (la imagen fija usa 500)
T_POP, T0, T1, T_TXT = .7, 1.0, 2.5, 3.2      # aparece el logo · el gorro cae de T0 a T1 · aparece el texto
rng = np.random.default_rng(7)
ease = lambda p: 1 - (1 - np.clip(p, 0, 1)) ** 3
def back(p, k=1.9): p = np.clip(p, 0, 1) - 1; return 1 + (k + 1) * p ** 3 + k * p ** 2

# --- capas fijas ---
fondo = arte.degradado('#123524', '#07170f')
ar, al = arte.peludo(True); ar, al = arte.margen(ar), arte.margen(al)
tam = (round(al.shape[1] * ESC), round(al.shape[0] * ESC))
ar, al = cv2.resize(ar, tam, interpolation=cv2.INTER_AREA), cv2.resize(al, tam, interpolation=cv2.INTER_AREA)
x0, y0 = LX - round(MG * ESC), LY - round(MG * ESC)
LET = np.zeros((H, W, 3), np.float32); poner(LET, ar * al[..., None], np.ones_like(al), x0, y0)   # color premultiplicado
LA3 = np.zeros((H, W, 3), np.float32); poner(LA3, np.ones((1, 1, 3), np.float32), al, x0, y0); LA = LA3[..., 0]
SOM = np.roll(cv2.GaussianBlur(LA, (0, 0), 20), 20, axis=0) * .5
CENTRO = (W / 2, LY + LH * ESC / 2)
tx = arte.TXT['texto-claro']; TY = 1230
TXT = np.zeros((H, W, 4), np.float32); TXT[TY:TY + tx.shape[0]] = tx; TXT[..., :3] *= TXT[..., 3:] / 255; TXT[..., 3] /= 255

# --- el gorro: mismo dibujo que arte.gorro, a 3x y reducido; pivote en el centro del borde de piel ---
S = 1.15; SS = 3; k = S * ESC * SS; PX, PY = 700, 780
spr = np.zeros((950, 1250, 4), np.float32)
cuerpo = np.array([[-190, 0], [190, 0], [120, -170], [30, -300], [-80, -330], [-150, -260], [-180, -120]], np.float32)
punta = np.array([[-80, -330], [-150, -260], [-230, -230], [-290, -160], [-260, -150], [-200, -200], [-130, -230]], np.float32)
for poly in (cuerpo, punta): cv2.fillPoly(spr, [(poly * k + [PX, PY]).astype(np.int32)], (40, 30, 210, 255), cv2.LINE_AA)
gx = np.linspace(-1, 1, spr.shape[1])[None, :, None]   # un poco de volumen: más oscuro a la izquierda
spr[..., :3] *= np.clip(.86 + .16 * gx, 0, 1.1)
for j in range(-5, 6):
    cv2.circle(spr, (int(PX + j * 38 * k), int(PY + 10 * k + (8 if j % 2 else -6) * k)), int(48 * k), (250, 250, 250, 255), -1, cv2.LINE_AA)
spr = cv2.resize(spr, (spr.shape[1] // SS, spr.shape[0] // SS), interpolation=cv2.INTER_AREA)
spr[..., :3] *= spr[..., 3:] / 255; spr[..., 3] /= 255; PX, PY = PX / SS, PY / SS
REPOSO = (LX + 250 * ESC, LY + 55 * ESC); GIRO = -12
PUNTA = np.array([-275, -155], np.float32) * S * ESC   # de aquí cuelga el pompón (px del cuadro, ejes del gorro)
# pompón algo peludo
RP = int(58 * S * ESC); n = 2 * RP + 12
pom = np.zeros((n, n), np.float32); cv2.circle(pom, (n // 2, n // 2), RP, 1, -1, cv2.LINE_AA)
pom = np.clip(cv2.GaussianBlur(pom, (0, 0), 1.5) + (rng.random((n, n)) - .5) * .5 * cv2.GaussianBlur(pom, (0, 0), 3), 0, 1)
yy, xx = np.mgrid[:n, :n] - n / 2; POMC = (255 - 40 * np.clip((xx + yy) / (2 * RP), 0, 1))[..., None] * np.ones(3)

def gorro_en(t):
    """Posición, giro y escala del gorro en el tiempo t."""
    if t < T1:
        p = np.clip((t - T0) / (T1 - T0), 0, 1)
        x = REPOSO[0] + 330 * (1 - ease(p)); y = -260 + (REPOSO[1] + 260) * p * p   # arco: frena en x, acelera al caer
        return x, y, GIRO + 540 * (1 - p) ** 2, 1 - .07 * p * p, 1 + .1 * p * p
    u = t - T1; d = np.exp(-6.5 * u) * np.cos(17 * u)
    meneo = 3.2 * np.sin(2 * np.pi * (t - 3.4) / 2.8) * np.clip((t - 3.4) / 1.2, 0, 1) if t > 3.4 else 0
    return REPOSO[0], REPOSO[1], GIRO + meneo + 4 * np.exp(-5 * u) * np.sin(13 * u), 1 + .2 * d, 1 - .24 * d
def afin(x, y, ang, sx, sy):
    R = cv2.getRotationMatrix2D((0, 0), ang, 1)[:, :2]; A = R @ np.diag([sx, sy])
    return np.hstack([A, (np.array([x, y]) - A @ [PX, PY])[:, None]]), A

# pompón: péndulo de verdad, empujado por el movimiento de la punta del gorro
def punta_en(t): x, y, ang, sx, sy = gorro_en(t); _, A = afin(x, y, ang, sx, sy); return np.array([x, y]) + A @ PUNTA
L, G, ROCE = 34.0, 2600.0, 2.4; fi, w = -.3, 0.0; FI = []; dt = 1 / FPS / 12
for nf in range(int(DUR * FPS)):
    FI.append(fi)
    for s_ in range(12):
        t = nf / FPS + s_ * dt; h = 1e-3
        acc = (punta_en(t + h) - 2 * punta_en(t) + punta_en(t - h)) / h / h
        w += (-(G * np.sin(fi) + acc[0] * np.cos(fi) - acc[1] * np.sin(fi)) / L - ROCE * w) * dt; fi += w * dt

# --- brillos ---
def gauss(s, r): y, x = np.mgrid[-r:r + 1, -r:r + 1]; return np.exp(-(x * x + y * y) / (2 * s * s)).astype(np.float32)
GL = {r: gauss(r / 3, r) for r in (18, 30, 60)}
def sumar(f, spr_, cx, cy, rgb):
    r = spr_.shape[0] // 2; x, y = int(round(cx)) - r, int(round(cy)) - r; m = spr_.shape[0]
    xa, ya, xb, yb = max(0, x), max(0, y), min(W, x + m), min(H, y + m)
    if xa < xb and ya < yb: f[ya:yb, xa:xb] += spr_[ya - y:yb - y, xa - x:xb - x, None] * rgb
def estrella(f, cx, cy, tam, rgb, b):
    for dx, dy in ((1, 0), (0, 1), (.5, .5), (.5, -.5)):
        largo = tam * (1 if dx * dy == 0 else .45)
        cv2.line(f, (int((cx - dx * largo) * 16), int((cy - dy * largo) * 16)), (int((cx + dx * largo) * 16), int((cy + dy * largo) * 16)),
                 (rgb * b).tolist(), 3, cv2.LINE_AA, 4)
    sumar(f, GL[18], cx, cy, rgb * b * .9)
MARCA = [hexbgr(c) for c in ('#f8dd40', '#e55dbe', '#30b4e7', '#11b351', '#f6364b', '#8d5dc5', '#ffffff', '#ffffff')]
NP = 22; ang_p = rng.uniform(np.radians(-175), np.radians(-5), NP); vel = rng.uniform(450, 1000, NP)
vida = rng.uniform(.8, 1.4, NP); tam_p = rng.uniform(14, 30, NP); col_p = [MARCA[i % len(MARCA)] for i in range(NP)]
ys, xs = np.nonzero(LA > .9); elegidos = rng.choice(len(xs), 16, replace=False)
TW = [(3.4 + i * .38 + rng.uniform(0, .2), xs[e], ys[e], MARCA[i % len(MARCA)]) for i, e in enumerate(elegidos)]
# nieve
NV = 130; nx, ny = rng.uniform(0, W, NV), rng.uniform(0, H, NV); nvv = rng.uniform(30, 100, NV); nr = rng.uniform(1.5, 4.5, NV); nfa = rng.uniform(0, 6.28, NV)

for nf in range(int(DUR * FPS)):
    t = nf / FPS; f = fondo.copy()
    capa = np.zeros((H, W), np.float32)
    for i in range(NV):
        cv2.circle(capa, (int((nx[i] + 18 * np.sin(t * .8 + nfa[i])) % W), int((ny[i] + nvv[i] * t) % H)), int(round(nr[i])), .55, -1, cv2.LINE_AA)
    f += (255 - f) * capa[..., None]
    # letras: aparecen con rebote y dan un saltito cuando aterriza el gorro
    u = t - T1; salto = 10 * np.exp(-6 * u) * np.sin(15 * u) if u > 0 else 0
    esc_l, a_l = .85 + .15 * back(t / T_POP), ease(t / (T_POP * .6))
    if esc_l != 1 or salto:
        M = cv2.getRotationMatrix2D(CENTRO, 0, esc_l); M[1, 2] += salto
        let, la, som = (cv2.warpAffine(c, M, (W, H), flags=cv2.INTER_LINEAR) for c in (LET, LA, SOM))
    else: let, la, som = LET, LA, SOM
    f = f * (1 - a_l * som[..., None]); f = f * (1 - a_l * la[..., None]) + a_l * let
    # gorro con su sombra
    if t >= T0:
        x, y, ang, sx, sy = gorro_en(t); M, A = afin(x, y, ang, sx, sy)
        g = cv2.warpAffine(spr, M, (W, H), flags=cv2.INTER_LINEAR)
        cerca = np.exp(-max(REPOSO[1] - y, 0) / 250)
        sg = np.roll(cv2.GaussianBlur(g[..., 3], (0, 0), 9), (14, 6), axis=(0, 1)) * .45 * cerca
        f = f * (1 - sg[..., None]); f = f * (1 - g[..., 3:]) + g[..., :3]
        cx, cy = np.array([x, y]) + A @ PUNTA + L * np.array([np.sin(FI[nf]), np.cos(FI[nf])])
        poner(f, POMC, pom, int(cx - n / 2), int(cy - n / 2))
    luz = np.zeros((H, W, 3), np.float32)
    if u > 0:   # aterrizaje: anillo de luz + lluvia de destellos
        if u < .55:
            cv2.circle(luz, (int(REPOSO[0] * 16), int(REPOSO[1] * 16)), int((50 + 700 * ease(u / .55)) * 16), (255 * .6 * (1 - u / .55),) * 3, 7, cv2.LINE_AA, 4)
            sumar(luz, GL[60], *REPOSO, np.full(3, 255 * .8 * (1 - u / .55) ** 2))
        for i in range(NP):
            if u < vida[i]:
                px = REPOSO[0] + vel[i] * np.cos(ang_p[i]) * u; py = REPOSO[1] - 40 + vel[i] * np.sin(ang_p[i]) * u + 700 * u * u
                b = (1 - u / vida[i]) ** 1.3 * (.75 + .25 * np.cos(30 * u + i))
                estrella(luz, px, py, tam_p[i], col_p[i], b)
    for (t0, tx_, ty_, c) in TW:   # destellos que titilan sobre las letras
        v = (t - t0) / .7
        if 0 < v < 1: estrella(luz, tx_, ty_, 26 * np.sin(np.pi * v), c * .5 + 127, np.sin(np.pi * v))
    f += luz
    if t >= T_TXT:   # «¡Felices fiestas!» aparece con rebote
        p = (t - T_TXT) / .6; M = cv2.getRotationMatrix2D((W / 2, TY + 150), 0, .6 + .4 * back(p))
        tt = cv2.warpAffine(TXT, M, (W, H)) if p < 1 else TXT; a_t = ease(p / .5)
        f = f * (1 - a_t * tt[..., 3:]) + a_t * tt[..., :3]
    if t > DUR - .4: f = f * ((DUR - t) / .4)
    cv2.imwrite(os.path.join(OUT, f'{nf:04d}.png'), np.clip(f, 0, 255).astype(np.uint8), [cv2.IMWRITE_PNG_COMPRESSION, 1])
print(int(DUR * FPS), 'cuadros')
