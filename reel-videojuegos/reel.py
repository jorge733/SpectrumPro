# Anima el reel «Creación de videojuegos» (1080x1920, 30 fps, 16 s) al ritmo de musica.py (120 BPM).
# Versión limpia: un solo fondo oscuro, letras grandes que entran suaves (suben y aparecen) en cada beat,
# amarillo como único acento y un ícono pixel blanco por idea. Sin glitch, temblor ni cambios de color.
# Escenas: 0 s ¿Te gustan los videojuegos? · 2 s ¿Y si creas el tuyo? · 4 s nombre del taller · 6 s diseña / crea /
# programa / juega · 10 s para jóvenes neurodivergentes · 12 s fechas · 13,5 s logo, ¡Inscríbete! y link en la bio.
# Uso: python3 reel.py <capas> <salida-cuadros>
import sys, os, numpy as np, cv2
CAP, OUT = sys.argv[1:3]; os.makedirs(OUT, exist_ok=True)
W, H, FPS, DUR, B = 1080, 1920, 30, 16.0, .5
def hexbgr(h): h = h.lstrip('#'); return np.array([int(h[4:6], 16), int(h[2:4], 16), int(h[0:2], 16)], np.float32)
AM, OSC = hexbgr('#f8dd40'), hexbgr('#14141f')
ease = lambda p: 1 - (1 - np.clip(p, 0, 1)) ** 3

L = {f[:-4]: cv2.imread(os.path.join(CAP, f), cv2.IMREAD_UNCHANGED).astype(np.float32) for f in os.listdir(CAP) if f.endswith('.png')}
def entra(fr, n, t, t0, dur=.3, sube=70, z=1.0):
    """La capa sube y aparece suave a partir de t0."""
    p = ease((t - t0) / dur)
    if p <= 0: return fr
    c = L[n]; dy = sube * (1 - p)
    if dy > .5 or abs(z - 1) > 1e-3:
        ys, xs = np.where(c[..., 3] > 10); cx, cy = (xs.min() + xs.max()) / 2, (ys.min() + ys.max()) / 2
        M = cv2.getRotationMatrix2D((cx, cy), 0, z); M[1, 2] += dy; c = cv2.warpAffine(c, M, (W, H), flags=cv2.INTER_LINEAR)
    a = c[..., 3:] / 255 * p; return fr * (1 - a) + c[..., :3] * a

# íconos pixel en blanco
def codigo():
    f = [['.'] * 17 for _ in range(9)]
    for r in range(9):
        k = abs(r - 4); f[r][k] = f[r][k + 1] = f[r][16 - k] = f[r][15 - k] = 'W'; c = round(11 - r * 5 / 8); f[r][c] = f[r][c + 1] = 'W'
    return [''.join(x) for x in f]
ICONOS = {
    1: ["...........W..", "..........WWW.", "...........W..", "..............", ".......WWWWW..", "..WW..........",
        "..WW..........", "WWWWWW....WWWW", "WWWWWW....WWWW", "WWWWWWWWWWWWWW"],
    2: ["..WW....WW..", ".WWWW..WWWW.", "WWWWWWWWWWWW", "WWWWWWWWWWWW", "WWWWWWWWWWWW", ".WWWWWWWWWW.", "..WWWWWWWW..",
        "...WWWWWW...", "....WWWW....", ".....WW....."],
    3: codigo(),
    4: ["..WWWWWWWWWWWW..", ".WWWWWWWWWWWWWW.", "WWW.WWWWWWWW.WWW", "WW...WWWWWW.W.WW", "WWW.WWWWWWWW.WWW",
        "WWWWWWWWWWWWWWWW", "WWWWWW....WWWWWW", ".WWWW......WWWW.", "..WW........WW.."],
}
def icono(fr, mapa, cx, cy, alfa, celda=16, color=AM):
    if alfa <= 0: return
    h, w = len(mapa), len(mapa[0]); x0, y0 = int(cx - w * celda / 2), int(cy - h * celda / 2)
    for r, fila in enumerate(mapa):
        for c, ch in enumerate(fila):
            if ch != '.':
                sl = fr[y0 + r * celda:y0 + (r + 1) * celda, x0 + c * celda:x0 + (c + 1) * celda]; sl[:] = sl * (1 - alfa) + color * alfa

BASE = np.empty((H, W, 3), np.float32); BASE[:] = OSC
for k in range(int(DUR * FPS)):
    t = k / FPS; fr = BASE.copy()
    if t < 2:                                   # gancho: una palabra por beat
        for n, t0 in (('h1', 0), ('h2', .5), ('h3', 1.0)): fr = entra(fr, n, t, t0)
    elif t < 4:
        fr = entra(fr, 'y1', t, 2.0); fr = entra(fr, 'y2', t, 2.5, .35, 0, z=.85 + .15 * ease((t - 2.5) / .35))
    elif t < 6:
        fr = entra(fr, 'tt', t, 4.0, .4); fr = entra(fr, 'tm', t, 5.5)
        x = int(540 - 330 * ease((t - 4.4) / .8)), int(540 + 330 * ease((t - 4.4) / .8))   # línea amarilla que crece
        if t > 4.4: fr[1055:1063, x[0]:x[1]] = AM
    elif t < 10:                                # una idea por segundo
        i = int(t - 6) + 1; t0 = 6 + i - 1
        icono(fr, ICONOS[i], 540, 780 - 50 * (1 - ease((t - t0) / .3)), float(ease((t - t0) / .3)))
        fr = entra(fr, f'f{i}', t, t0 + .1)
    elif t < 12:
        fr = entra(fr, 'n1', t, 10.0); fr = entra(fr, 'n2', t, 10.5); fr = entra(fr, 'n3', t, 11.0)
    elif t < 13.5:
        fr = entra(fr, 'd1', t, 12.0); fr = entra(fr, 'd2', t, 12.5); fr = entra(fr, 'd3', t, 13.0)
    else:                                       # llamado a la acción
        fr = entra(fr, 'logo', t, 13.5, .4, 50); fr = entra(fr, 'cta', t, 14.0); fr = entra(fr, 'bio', t, 14.5, .35, 40)
        fr = entra(fr, 'cupos', t, 15.0)
    cv2.imwrite(os.path.join(OUT, f'{k:04d}.png'), np.clip(fr, 0, 255).astype(np.uint8), [cv2.IMWRITE_PNG_COMPRESSION, 1])
print(int(DUR * FPS), 'cuadros')
