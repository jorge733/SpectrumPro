# Versión del video de Carlos con la animación del taller grande y completa, y Carlos chico en un círculo.
# 1080x1920, 24 fps, 29,6 s: animación (desde el s 3,5 del original) arriba; barras «Taller de Animación» debajo (entran
# como en el reel de Títeres), logo negro dentro de la barra amarilla, subtítulos re-dibujados y Carlos en un círculo
# en la esquina de la animación mientras habla (0–21 s). Al terminar su voz: «¡Inscríbete! Link en la bio».
# Uso: python3 animacion-grande.py <capas> <salida-cuadros>
import sys, os, numpy as np, cv2
CAP, OUT = sys.argv[1:3]; os.makedirs(OUT, exist_ok=True)
D = os.path.dirname(os.path.abspath(__file__))
W, H, FPS, DUR, INI = 1080, 1920, 24, 29.6, 3.5
ease = lambda p: (lambda q: q * q * (3 - 2 * q))(np.clip(p, 0, 1))
def leer(v, f=lambda x: x):
    c = cv2.VideoCapture(v); r = []
    while True:
        ok, x = c.read()
        if not ok: return r
        r.append(f(x))
ANI = leer(os.path.join(D, 'animacion-taller.mp4'), lambda x: x[:, 422:1498].copy())
CAR = leer(os.path.join(D, 'video-A-voz-0.12s-despues.mp4'), lambda x: cv2.resize(x[150:150 + 700, 190:190 + 700], (300, 300), interpolation=cv2.INTER_AREA))
L = {f[:-4]: cv2.imread(os.path.join(CAP, f), cv2.IMREAD_UNCHANGED).astype(np.float32) for f in os.listdir(CAP) if f.endswith('.png')}
SUBS = [(.25, 1.29), (1.29, 2.79), (2.79, 4.17), (4.17, 5.25), (5.25, 6.67), (6.67, 8.38), (8.38, 10.38), (10.38, 12.12),
        (12.12, 15.12), (15.12, 16.12), (16.12, 18.75), (19.04, 20.08), (21.2, DUR)]
AY, DY = 120, 25                  # animación desde y=120; barras 25 px más abajo que en capas.js
PR, PX, PY = 190, 855, 1010       # círculo de Carlos: radio y centro
yy, xx = np.mgrid[-PR:PR, -PR:PR]; dist = np.sqrt(xx ** 2 + yy ** 2)
M_IN = np.clip(PR - 12 - dist, 0, 1)[..., None]; M_ARO = np.clip(PR - dist, 0, 1)[..., None]
SOMBRA = cv2.GaussianBlur(np.pad(M_ARO[..., 0], 30), (0, 0), 12)[..., None] * .35

def sobre(fr, c, a=1., dx=0, dy=0):
    if a <= 0: return fr
    if dx or dy: c = cv2.warpAffine(c, np.float32([[1, 0, dx], [0, 1, dy]]), (W, H))
    al = c[..., 3:] / 255 * a; return fr * (1 - al) + c[..., :3] * al

for k in range(int(DUR * FPS)):
    t = k / FPS; fr = np.full((H, W, 3), 255, np.float32)
    fr[AY:AY + 1080, 2:1078] = ANI[min(len(ANI) - 1, int((t + INI) * 12))]
    # Carlos en un círculo (aparece con un pop, se va al terminar de hablar)
    a = min(ease((t - .1) / .35), 1 - ease((t - 20.4) / .4))
    if a > 0:
        s = .85 + .15 * ease((t - .1) / .35); r = int(PR * s)
        y0, x0 = PY - PR - 30, PX - PR - 30; zona = fr[y0:y0 + 2 * PR + 60, x0:x0 + 2 * PR + 60]; zona[:] = zona * (1 - SOMBRA * a)
        cara = cv2.resize(CAR[min(len(CAR) - 1, k)], (2 * PR - 24, 2 * PR - 24)).astype(np.float32)
        cara = np.pad(cara, ((12, 12), (12, 12), (0, 0)), constant_values=255)
        disco = np.where(M_IN > 0, cara, 255.); m = M_ARO * a
        if s < 1:
            M = cv2.getRotationMatrix2D((PR, PR), 0, s); disco = cv2.warpAffine(disco, M, (2 * PR, 2 * PR), borderValue=(255, 255, 255))
            m = cv2.warpAffine(m[..., 0], M, (2 * PR, 2 * PR))[..., None]
        z = fr[PY - PR:PY + PR, PX - PR:PX + PR]; z[:] = z * (1 - m) + disco * m
    # barras: azul desde la izquierda (0,3 s), amarilla con el logo desde la derecha (0,6 s)
    fr = sobre(fr, L['capa-azul'], ease((t - .3) / .4), dx=-W * (1 - ease((t - .3) / .4)), dy=DY)
    pa = ease((t - .6) / .4); dxa = W * (1 - pa)
    fr = sobre(fr, L['capa-amarilla'], pa, dx=dxa, dy=DY)
    if pa > 0:
        lg = L['logo-negro']; x, y = int(725 + dxa), 1342 + DY
        if x < W - lg.shape[1]:
            z = fr[y:y + lg.shape[0], x:x + lg.shape[1]]; al = lg[..., 3:] / 255 * pa; z[:] = z * (1 - al) + lg[..., :3] * al
    for i, (a0, a1) in enumerate(SUBS):
        if a0 <= t < a1: fr = sobre(fr, L[f'sub{i}'], dy=DY)
    fr = fr * min(1, (DUR - t) / .4) + 255 * (1 - min(1, (DUR - t) / .4))
    cv2.imwrite(os.path.join(OUT, f'{k:04d}.png'), np.clip(fr, 0, 255).astype(np.uint8), [cv2.IMWRITE_PNG_COMPRESSION, 1])
print(int(DUR * FPS), 'cuadros')
