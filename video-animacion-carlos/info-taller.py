# Video del Taller de Animación Digital sin Carlos y sin audio: la animación hecha a mano completa arriba, las barras de
# colores «Taller de Animación» (con el logo negro en la amarilla) y recuadros de colores con la información del taller,
# uno tras otro. 1080x1920, 24 fps, 29,6 s.  Uso: python3 info-taller.py <capas> <salida-cuadros>
import sys, os, numpy as np, cv2
CAP, OUT = sys.argv[1:3]; os.makedirs(OUT, exist_ok=True)
D = os.path.dirname(os.path.abspath(__file__))
W, H, FPS, DUR, INI = 1080, 1920, 24, 29.6, 3.5
AY, DY = 40, -60                  # animación desde y=40; barras 60 px más arriba que en capas.js (zona segura de reels)
ease = lambda p: (lambda q: q * q * (3 - 2 * q))(np.clip(p, 0, 1))
c = cv2.VideoCapture(os.path.join(D, 'animacion-taller.mp4')); ANI = []
while True:
    ok, x = c.read()
    if not ok: break
    ANI.append(x[:, 422:1498].copy())
L = {f[:-4]: cv2.imread(os.path.join(CAP, f), cv2.IMREAD_UNCHANGED).astype(np.float32) for f in os.listdir(CAP) if f.endswith('.png')}
INFO = [(1.2, 5.0), (5.0, 9.0), (9.0, 13.0), (13.0, 17.0), (17.0, 21.0), (21.0, 25.0), (25.0, DUR + 1)]
def sobre(fr, c, a=1., dx=0, dy=0):
    if a <= 0: return fr
    if dx or dy: c = cv2.warpAffine(c, np.float32([[1, 0, dx], [0, 1, dy]]), (W, H))
    al = c[..., 3:] / 255 * a; return fr * (1 - al) + c[..., :3] * al
for k in range(int(DUR * FPS)):
    t = k / FPS; fr = np.full((H, W, 3), 255, np.float32)
    fr[AY:AY + 1080, 2:1078] = ANI[min(len(ANI) - 1, int((t + INI) * 12))]
    fr = sobre(fr, L['capa-azul'], ease((t - .3) / .4), dx=-W * (1 - ease((t - .3) / .4)), dy=DY)
    pa = ease((t - .6) / .4); dxa = W * (1 - pa)
    fr = sobre(fr, L['capa-amarilla'], pa, dx=dxa, dy=DY)
    if pa > 0:
        lg = L['logo-negro']; x, y = int(725 + dxa), 1342 + DY
        if x < W - lg.shape[1]:
            z = fr[y:y + lg.shape[0], x:x + lg.shape[1]]; al = lg[..., 3:] / 255 * pa; z[:] = z * (1 - al) + lg[..., :3] * al
    for i, (a0, a1) in enumerate(INFO):   # cada recuadro entra deslizándose desde la izquierda y se desvanece
        if a0 <= t < a1:
            p = ease((t - a0) / .35); fr = sobre(fr, L[f'info{i}'], p * (1 - ease((t - a1 + .25) / .25)), dx=-160 * (1 - p))
    fr = fr * min(1, (DUR - t) / .4) + 255 * (1 - min(1, (DUR - t) / .4))
    cv2.imwrite(os.path.join(OUT, f'{k:04d}.png'), np.clip(fr, 0, 255).astype(np.uint8), [cv2.IMWRITE_PNG_COMPRESSION, 1])
print(int(DUR * FPS), 'cuadros')
