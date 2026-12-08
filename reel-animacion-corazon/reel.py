# Reel emotivo (1080x1920, 24 fps, 37 s) con la animación hecha a mano en el Taller de Animación Digital.
# - La animación (cuadrada) va al centro sobre blanco, desde el segundo 3,5 del original.
# - Cuando el personaje se queda de pie, la cámara se acerca a su pecho y el corazón dibujado late (agrandado
#   en cada latido, al mismo pulso de 66 BPM que los latidos de musica.py).
# - Frases escritas a mano arriba; cierre con un corazón relleno con el lápiz rojo de la misma animación, que late, y el logo.
# Uso: python3 reel.py <video-original> <capas> <salida-cuadros>
import sys, os, numpy as np, cv2
VID, CAP, OUT = sys.argv[1:4]; os.makedirs(OUT, exist_ok=True)
W, H, FPS, DUR = 1080, 1920, 24, 37.0
INI = 3.5                     # segundo del original en que parte el reel
P = 60 / 66; B0 = .3          # latidos: B0 + k*P (igual que musica.py)
FIN = 29.6                    # empieza el cierre (fundido de 0,5 s)
ease = lambda p: (lambda q: q * q * (3 - 2 * q))(np.clip(p, 0, 1))

cap = cv2.VideoCapture(VID); SRC = []
while True:
    ok, fr = cap.read()
    if not ok: break
    SRC.append(fr[:, 422:1498].astype(np.float32))
SW, SH = 1076, 1080; Y0 = (H - SH) // 2; X0 = (W - SW) // 2
L = {f[:-4]: cv2.imread(os.path.join(CAP, f), cv2.IMREAD_UNCHANGED).astype(np.float32) for f in os.listdir(CAP) if f.endswith('.png')}

def pulso(t):
    if t < B0: return 0.
    d = (t - B0) % P
    return np.exp(-d / .09) + (.6 * np.exp(-(d - .27) / .09) if d >= .27 else 0)

def sobre(fr, c, a=1.0):
    if a <= 0: return fr
    al = c[..., 3:] / 255 * a; return fr * (1 - al) + c[..., :3] * al

def escala(c, s, cx, cy):
    M = cv2.getRotationMatrix2D((cx, cy), 0, s); return cv2.warpAffine(c, M, (c.shape[1], c.shape[0]), flags=cv2.INTER_LINEAR)

# corazón del cierre: forma de capas/corazon.png rellena con el lápiz rojo del primer plano de la animación
roja = SRC[int(29.5 * 12)]; cz = L['corazon']; ys, xs = np.where(cz[..., 3] > 0)
y1, y2, x1, x2 = ys.min(), ys.max(), xs.min(), xs.max()
tex = cv2.resize(roja[60:60 + 700, 190:190 + 700], (x2 - x1 + 1, y2 - y1 + 1))
rojo = (cz[..., 2] > 200) & (cz[..., 1] < 80) & (cz[..., 0] < 80)
sub = cz[y1:y2 + 1, x1:x2 + 1, :3]; m = rojo[y1:y2 + 1, x1:x2 + 1]; sub[m] = tex[m]
CZX, CZY = (x1 + x2) / 2, (y1 + y2) / 2

ult = (524, 428)
def corazon_que_late(fr, ts, t):
    """Agranda el corazón dibujado en el pecho del personaje al ritmo de los latidos."""
    global ult
    zona = fr[390:480, 480:570]; b, g, r = zona[..., 0], zona[..., 1], zona[..., 2]
    ys, xs = np.where((r > 150) & (g < 100) & (b < 120))
    if len(xs) > 40: ult = (480 + xs.mean(), 390 + ys.mean())
    cx, cy = int(ult[0]), int(ult[1]); R = 34
    parche = fr[cy - R:cy + R, cx - R:cx + R].copy(); b, g, r = parche[..., 0], parche[..., 1], parche[..., 2]
    mk = ((r > 140) & (g < 120) & (b < 140)).astype(np.float32)
    mk = cv2.GaussianBlur(cv2.dilate(mk, np.ones((3, 3))), (5, 5), 0)
    s = 1 + .55 * pulso(t)
    p2 = escala(parche, s, R, R); m2 = escala(mk, s, R, R)[..., None]
    fr[cy - R:cy + R, cx - R:cx + R] = parche * (1 - m2) + p2 * m2
    return fr

def zoom(t):   # acercamiento al pecho mientras está de pie
    return 1 + 1.4 * ease((t - 9.3) / 2.7) - 1.4 * ease((t - 13.4) / .5)

TEXTOS = [('t1', .8, 6.5), ('t2', 7.0, 9.2), ('t3', 9.6, 13.8), ('t4', 14.5, 19.8), ('t5', 20.6, 24.8), ('t6', 25.3, 29.2)]
BLANCO = np.full((H, W, 3), 255, np.float32)

def animacion(t):
    ts = INI + t; i = min(len(SRC) - 1, int(ts * 12)); s = SRC[i].copy()
    if 13.0 <= ts <= 17.4: s = corazon_que_late(s, ts, t)
    z = zoom(t)
    if z > 1.001:
        cx = SW / 2 + (ult[0] - SW / 2) * (z - 1) / 1.4 * 1.0; cy = SH / 2 + (ult[1] + 40 - SH / 2) * (z - 1) / 1.4
        M = np.float32([[z, 0, SW / 2 - z * cx], [0, z, SH / 2 - z * cy]]); s = cv2.warpAffine(s, M, (SW, SH), flags=cv2.INTER_CUBIC, borderValue=(255, 255, 255))
    fr = BLANCO.copy(); fr[Y0:Y0 + SH, X0:X0 + SW] = s
    for n, a, b in TEXTOS:
        al = min(ease((t - a) / .5), 1 - ease((t - b + .5) / .5))
        fr = sobre(fr, L[n], al)
    return fr

def cierre(t):
    d = t - FIN; fr = BLANCO.copy()
    fr = sobre(fr, escala(cz, 1 + .09 * pulso(t), CZX, CZY), ease(d / .6))
    fr = sobre(fr, L['e1'], ease((d - .9) / .6)); fr = sobre(fr, L['e2'], ease((d - 2.2) / .6))
    fr = sobre(fr, L['logo'], ease((d - 3.0) / .6))
    return fr * np.minimum(1, (DUR - t) / .5) + 255 * (1 - np.minimum(1, (DUR - t) / .5))

for k in range(int(DUR * FPS)):
    t = k / FPS
    if t < FIN: fr = animacion(t)
    elif t < FIN + .5: a = ease((t - FIN) / .5); fr = animacion(t) * (1 - a) + cierre(t) * a
    else: fr = cierre(t)
    cv2.imwrite(os.path.join(OUT, f'{k:04d}.png'), np.clip(fr, 0, 255).astype(np.uint8), [cv2.IMWRITE_PNG_COMPRESSION, 1])
print(int(DUR * FPS), 'cuadros')
