# Anima el reel «Creación de videojuegos» (1080x1920, 30 fps, 16 s) al ritmo de musica.py (120 BPM).
# Escenas: 0 s gancho (¿Te gustan los videojuegos?) · 2 s drop (¿Y si creas el tuyo?) · 4 s barra de carga
# · 6 s cuatro niveles, uno por segundo, con su ícono pixel · 10 s para jóvenes neurodivergentes · 12 s fechas
# · 13,5 s LEVEL UP! · 14 s logo e «¡Inscríbete! Link en la bio».
# Efectos de tendencia: golpes de texto al beat, temblor, glitch RGB, destellos, transiciones pixeladas, líneas de CRT.
# Uso: python3 reel.py <capas> <salida-cuadros>
import sys, os, numpy as np, cv2
CAP, OUT = sys.argv[1:3]; os.makedirs(OUT, exist_ok=True)
W, H, FPS, DUR, B = 1080, 1920, 30, 16.0, .5
rng = np.random.default_rng(5)
def hexbgr(h): h = h.lstrip('#'); return np.array([int(h[4:6], 16), int(h[2:4], 16), int(h[0:2], 16)], np.float32)
AZ, RO, RJ, AM, VE, MO, OSC = map(hexbgr, ('#30b4e7', '#e55dbe', '#f6364b', '#f8dd40', '#11b351', '#8d5dc5', '#14141f'))
MARCA = [AZ, RO, RJ, AM, VE, MO]
ease = lambda p: 1 - (1 - np.clip(p, 0, 1)) ** 3
def back(p, s=2.2): p = np.clip(p, 0, 1) - 1; return 1 + (s + 1) * p ** 3 + s * p ** 2

L = {f[:-4]: cv2.imread(os.path.join(CAP, f), cv2.IMREAD_UNCHANGED).astype(np.float32) for f in os.listdir(CAP) if f.endswith('.png')}
def centro(a): ys, xs = np.where(a[..., 3] > 10); return (xs.min() + xs.max()) / 2, (ys.min() + ys.max()) / 2
C = {n: centro(a) for n, a in L.items()}
def sobre(fr, n, alfa=1.0, z=1.0, dx=0, dy=0, rot=0, recorte=None):
    if alfa <= 0 or z <= .01: return fr
    c = L[n]
    if abs(z - 1) > 1e-3 or dx or dy or rot:
        M = cv2.getRotationMatrix2D(C[n], rot, z); M[0, 2] += dx; M[1, 2] += dy
        c = cv2.warpAffine(c, M, (W, H), flags=cv2.INTER_LINEAR)
    a = c[..., 3:] / 255 * alfa
    if recorte is not None: a = a.copy(); a[:, int(recorte):] = 0   # revela de izquierda a derecha
    return fr * (1 - a) + c[..., :3] * a
def golpe(t, t0, dur=.16):   # entra grande y «golpea» la pantalla
    p = (t - t0) / dur; return (1.9 - .9 * ease(p)) if p < 1 else 1.0
def latido(t, t0, f=.035): return 1 + f * (1 - ease(((t - t0) % B) / .2)) if t >= t0 else 1

# fondo con grilla de pixeles que se desplaza
def fondo(c, t, grilla=.10):
    f = np.empty((H, W, 3), np.float32); f[:] = c
    off = int(t * 90) % 60
    f[off::60] *= 1 - grilla; f[:, ::60] *= 1 - grilla
    return f

# íconos en pixel art (cada carácter es un pixel; '.' transparente)
PAL = {'W': np.array([255, 255, 255], np.float32), 'Y': AM, 'K': OSC, 'R': RJ, 'G': VE, 'B': AZ}
def tono_codigo():
    filas = [['.'] * 17 for _ in range(9)]
    for r in range(9):
        k = abs(r - 4); filas[r][k] = filas[r][k + 1] = 'W'; filas[r][16 - k] = filas[r][15 - k] = 'W'
        c = round(11 - r * 5 / 8); filas[r][c] = filas[r][c + 1] = 'Y'
    return [''.join(f) for f in filas]
ICONOS = {
    1: ["...........Y..", "..........YYY.", "...........Y..", "..............", ".......WWWWW..", "..KK..........",
        "..KK..........", "WWWWWW....WWWW", "WWWWWW....WWWW", "WWWWWWWWWWWWWW"],
    2: ["..YY....YY..", ".YYYY..YYYY.", "YYWYYYYYYYYY", "YWYYYYYYYYYY", "YYYYYYYYYYYY", ".YYYYYYYYYY.", "..YYYYYYYY..",
        "...YYYYYY...", "....YYYY....", ".....YY....."],
    3: tono_codigo(),
    4: ["..WWWWWWWWWWWW..", ".WWWWWWWWWWWWWW.", "WWWKWWWWWWWWRWWW", "WWKKKWWWWWWRWGWW", "WWWKWWWWWWWWBWWW",
        "WWWWWWWWWWWWWWWW", "WWWWWW....WWWWWW", ".WWWW......WWWW.", "..WW........WW.."],
}
def pintar_icono(fr, mapa, cx, cy, celda=22):
    h, w = len(mapa), len(mapa[0]); x0, y0 = int(cx - w * celda / 2), int(cy - h * celda / 2)
    for sombra in (True, False):
        for r, fila in enumerate(mapa):
            for c, ch in enumerate(fila):
                if ch == '.': continue
                x, y = x0 + c * celda + (10 if sombra else 0), y0 + r * celda + (10 if sombra else 0)
                if sombra: fr[y:y + celda, x:x + celda] *= .65
                else: fr[y:y + celda, x:x + celda] = PAL[ch]
# confeti pixelado y partículas
def confeti(fr, t, t0, n=60, semilla=1):
    if t < t0: return
    r = np.random.default_rng(semilla); xs = r.uniform(40, W - 40, n); v = r.uniform(380, 900, n); t_ = r.uniform(0, 1.2, n)
    tam = r.integers(14, 28, n); col = r.integers(0, 6, n); osc = r.uniform(0, 6.28, n)
    for i in range(n):
        u = t - t0 - t_[i]
        if u < 0: continue
        y = int(-40 + v[i] * u); x = int(xs[i] + 30 * np.sin(4 * u + osc[i]))
        if 0 <= y < H - tam[i] and 0 <= x < W - tam[i]: fr[y:y + tam[i], x:x + tam[i]] = MARCA[col[i]]
def estallido(fr, t, t0, cx, cy, n=26, semilla=2):
    u = t - t0
    if not 0 <= u < 1.0: return
    r = np.random.default_rng(semilla); a = r.uniform(0, 6.28, n); v = r.uniform(500, 1300, n); tam = r.integers(14, 30, n); col = r.integers(0, 6, n)
    for i in range(n):
        x = int(cx + np.cos(a[i]) * v[i] * u); y = int(cy + np.sin(a[i]) * v[i] * u + 900 * u * u); s = int(tam[i] * (1 - u))
        if s > 2 and 0 <= y < H - s and 0 <= x < W - s: fr[y:y + s, x:x + s] = MARCA[col[i]]

GOLPES = [0, .5, 1.0, 2.0, 2.5, 4.0, 5.5, 6, 7, 8, 9, 10.5, 12, 12.5, 13.5, 14.0, 14.25, 14.5]
CORTES = [2, 4, 6, 7, 8, 9, 10, 12, 13.5, 14]
DESTELLOS = [2, 5.5, 13.5]
CRT = np.ones((H, 1, 1), np.float32); CRT[::4] = .86

for k in range(int(DUR * FPS)):
    t = k / FPS
    if t < 2:                                   # 1. gancho
        fr = fondo(OSC, t)
        z = 1 + .12 * ease((t - 1.5) / .5)
        fr = sobre(fr, 'h1', 1, golpe(t, 0) * z, rot=-3)
        if t >= .5: fr = sobre(fr, 'h2', 1, golpe(t, .5) * z)
        if t >= 1.0: fr = sobre(fr, 'h3', 1, golpe(t, 1.0) * z, rot=2 * np.sin(t * 9))
    elif t < 4:                                 # 2. drop
        fr = fondo(MO, t, .14)
        fr = sobre(fr, 'y1', 1, golpe(t, 2.0) * latido(t, 2.5, .02), dy=-20 * ease((t - 2.5) / .2))
        if t >= 2.5: fr = sobre(fr, 'y2', 1, golpe(t, 2.5, .2) * latido(t, 3.0, .06), rot=-4)
        estallido(fr, t, 2.5, 540, 960, semilla=3)
    elif t < 6:                                 # 3. barra de carga
        fr = fondo(OSC, t)
        fr = sobre(fr, 'carga', ease((t - 4) / .2), (1 if int(t * 4) % 2 or t > 5.5 else .98))
        x0, x1, y0, y1 = 120, 960, 900, 990; cv2.rectangle(fr, (x0 - 12, y0 - 12), (x1 + 12, y1 + 12), (255, 255, 255), 8)
        p = np.clip((t - 4.2) / 1.3, 0, 1); p = np.floor(p * 20 + (rng.random() < .5) * (p < 1)) / 20 if p < 1 else 1   # avanza a saltos
        n = int(p * 20); w = (x1 - x0) / 20
        for i in range(n): fr[y0:y1, int(x0 + i * w + 4):int(x0 + (i + 1) * w - 4)] = MARCA[i % 6]
        if t >= 5.5: fr = sobre(fr, 'pct', 1, golpe(t, 5.5)); estallido(fr, t, 5.5, 540, 945, semilla=4)
    elif t < 10:                                # 4. niveles
        i = int(t - 6) + 1; t0 = 6 + i - 1
        fr = fondo([AZ, RO, VE, MO][i - 1], t, .12)
        fr = sobre(fr, f'l{i}', 1, dx=-W * (1 - ease((t - t0 - .05) / .2)))
        pintar_icono(fr, ICONOS[i], 540, 800 - 18 * abs(np.sin((t - t0) * np.pi / B)) - 60 * (1 - ease((t - t0) / .2)))
        fr = sobre(fr, f'f{i}', 1, golpe(t, t0) * latido(t, t0 + B, .03), rot=(-3, 3, -2, 2)[i - 1])
    elif t < 12:                                # 5. para quién
        fr = fondo(OSC, t)
        for j in range(14):   # cuadritos de colores que suben
            x = (97 * j * 7 + 40) % (W - 60); y = int(H - ((t - 10) * (220 + 37 * j) + j * 131) % (H + 80)); s = 18 + (j * 5) % 16
            if 0 <= y < H - s: fr[y:y + s, x:x + s] = MARCA[j % 6] * .9
        fr = sobre(fr, 'n1', ease((t - 10) / .25), dy=120 * (1 - ease((t - 10) / .3)))
        if t >= 10.5: fr = sobre(fr, 'n2', 1, golpe(t, 10.5) * latido(t, 11, .02))
        fr = sobre(fr, 'n3', ease((t - 11.0) / .3), dy=40 * (1 - ease((t - 11) / .3)))
    elif t < 13.5:                              # 6. fechas
        fr = fondo(AZ, t, .12)
        fr = sobre(fr, 'd0', 1, recorte=W * np.clip((t - 12) / .5, 0, 1))
        fr = sobre(fr, 'd1', 1, golpe(t, 12.0) * latido(t, 12.5, .015))
        if t >= 12.5: fr = sobre(fr, 'd2', 1, golpe(t, 12.5) * latido(t, 13, .015))
        fr = sobre(fr, 'd3', ease((t - 13) / .25))
    elif t < 14:                                # 7a. LEVEL UP!
        fr = fondo(OSC, t)
        ang = (t - 13.5) * 2
        for j in range(12):   # rayos de colores girando
            a0 = ang + j * np.pi / 6; pts = np.array([[540, 820], [540 + 1600 * np.cos(a0), 820 + 1600 * np.sin(a0)], [540 + 1600 * np.cos(a0 + .22), 820 + 1600 * np.sin(a0 + .22)]], np.int32)
            cv2.fillPoly(fr, [pts], (MARCA[j % 6] * .55).tolist())
        fr = sobre(fr, 'lu', 1, golpe(t, 13.5, .2) * (1 + .08 * np.sin((t - 13.5) * 30)))
        estallido(fr, t, 13.55, 540, 820, 34, semilla=6)
    else:                                       # 7b. llamado a la acción
        fr = fondo(OSC, t)
        confeti(fr, t, 14.0, 70)
        fr = sobre(fr, 'logo', 1, back((t - 14.0) / .3) * latido(t, 14.5, .02))
        if t >= 14.25: fr = sobre(fr, 'cta', 1, golpe(t, 14.25) * latido(t, 14.75, .03), rot=-2)
        if t >= 14.5: fr = sobre(fr, 'bio', 1, back((t - 14.5) / .3) * latido(t, 15, .06))
        if t >= 14.75 and int(t * 4) % 2 == 0: fr = sobre(fr, 'start')
        fr = sobre(fr, 'cupos', ease((t - 15) / .3))
    # --- efectos de golpe: temblor y glitch RGB ---
    g = max([np.exp(-(t - h) / .1) for h in GOLPES if t >= h] + [0])
    if g > .04:
        dx, dy = (rng.normal(0, 16 * g, 2)).astype(int)
        fr = np.roll(fr, (dy, dx), (0, 1))
        s = int(22 * g)
        if s: fr[..., 2] = np.roll(fr[..., 2], s, 1); fr[..., 0] = np.roll(fr[..., 0], -s, 1)
        for _ in range(int(4 * g)):   # franjas desplazadas
            y = rng.integers(0, H - 80); h_ = rng.integers(10, 70); fr[y:y + h_] = np.roll(fr[y:y + h_], int(rng.normal(0, 60 * g)), 1)
    for h in DESTELLOS:
        if 0 <= t - h < .12: fr = fr + (255 - fr) * (1 - (t - h) / .12) * .85
    for c in CORTES:   # transición pixelada en cada cambio de escena
        if abs(t - c) < .07:
            b = 54 if abs(t - c) < .035 else 27
            fr = cv2.resize(cv2.resize(fr, (W // b, H // b), interpolation=cv2.INTER_AREA), (W, H), interpolation=cv2.INTER_NEAREST)
    fr = fr * CRT
    cv2.imwrite(os.path.join(OUT, f'{k:04d}.png'), np.clip(fr, 0, 255).astype(np.uint8), [cv2.IMWRITE_PNG_COMPRESSION, 1])
print(int(DUR * FPS), 'cuadros')
