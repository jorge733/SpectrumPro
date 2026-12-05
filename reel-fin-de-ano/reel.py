# Arma el reel de recuento (Referentes Culturales: salidas) al ritmo de la música (128 BPM).
# Cada foto sale de fotos/NN.jpg (o .jpeg/.png); si no está, usa el casillero de ejemplo «FOTO NN».
# Uso: python3 reel.py <capas> <salida-cuadros>
import sys, os, json, glob, numpy as np, cv2
CAPAS, OUT = sys.argv[1:3]; DIR = os.path.dirname(os.path.abspath(__file__))
G = json.load(open(os.path.join(DIR, 'guion.json'), encoding='utf-8'))
W, H, FPS, DUR = 1080, 1920, 30, G['duracion']; BEAT = 60 / G['bpm']
ease = lambda p: 1 - (1 - min(max(p, 0), 1)) ** 3
def capa(n): return cv2.imread(os.path.join(CAPAS, n + '.png'), cv2.IMREAD_UNCHANGED).astype(np.float32)
def foto(n):
    for ext in ('jpg', 'jpeg', 'png', 'JPG', 'JPEG', 'PNG'):
        f = os.path.join(DIR, 'fotos', f'{n:02d}.{ext}')
        if os.path.exists(f):
            im = cv2.imread(f).astype(np.float32); h, w = im.shape[:2]; k = max(W * 1.12 / w, H * 1.12 / h)   # margen para el zoom
            im = cv2.resize(im, (round(w * k), round(h * k)), interpolation=cv2.INTER_AREA if k < 1 else cv2.INTER_LANCZOS4)
            y0 = (im.shape[0] - round(H * 1.12)) // 2; x0 = (im.shape[1] - round(W * 1.12)) // 2
            return cv2.resize(im[y0:y0 + round(H * 1.12), x0:x0 + round(W * 1.12)], (W, H), interpolation=cv2.INTER_AREA)
    c = capa(f'foto-{n:02d}'); return c[..., :3]
def es_real(n): return any(os.path.exists(os.path.join(DIR, 'fotos', f'{n:02d}.{e}')) for e in ('jpg', 'jpeg', 'png', 'JPG', 'JPEG', 'PNG'))
def transformar(im, z=1.0, rot=0.0, dx=0, dy=0, cx=W / 2, cy=H / 2, borde=cv2.BORDER_REFLECT):
    if abs(z - 1) < 1e-4 and not rot and not dx and not dy: return im
    M = cv2.getRotationMatrix2D((cx, cy), rot, z); M[0, 2] += dx; M[1, 2] += dy
    return cv2.warpAffine(im, M, (W, H), flags=cv2.INTER_LANCZOS4, borderMode=borde)
def sobre(fr, rgba, alpha=1.0, **kw):
    if alpha <= 0: return fr
    c = transformar(rgba, borde=cv2.BORDER_CONSTANT, **kw) if kw else rgba
    a = c[..., 3:] / 255 * alpha; return fr * (1 - a) + c[..., :3] * a
# línea de tiempo: fotos 1–21, cifras, foto 22 hasta el final
tramos = []; t = 0.0
for f in G['fotos']:
    if f['seccion'] == 'cierre': continue
    d = f['beats'] * BEAT; tramos.append(('foto', f, t, d)); t += d
for i, c in enumerate(G['cifras']): tramos.append(('cifra', i + 1, t, 2 * BEAT)); t += 2 * BEAT
T_CIERRE = t; tramos.append(('foto', G['fotos'][-1], t, DUR - t))
cache = {}
def base(n):
    if n not in cache: cache[n] = foto(n)
    return cache[n]
L = {n: capa(n) for n in ['placa-amar', 'intro', 'intro-placa', 'intro-logo', 'cierre-titulo', 'cierre-placa', 'logo']}
for f in G['fotos']:
    if f['etiqueta']: L[f'placa-{f["n"]:02d}'] = capa(f'placa-{f["n"]:02d}')
CIF = {i + 1: capa(f'cifra-{i + 1}') for i in range(len(G['cifras']))}
def degradado(top=.45, bottom=.55):
    y = np.linspace(0, 1, H)[:, None, None]; return np.clip(top * (1 - y / .35), 0, 1) + np.clip(bottom * (y - .55) / .45, 0, 1)
GRAD = degradado(); GRAD_FUERTE = degradado(.6, .6) + .12
os.makedirs(OUT, exist_ok=True); N = int(DUR * FPS)
for k in range(N):
    t = k / FPS
    tipo, x, t0, d = next(tr for tr in reversed(tramos) if t >= tr[2]); tl = t - t0; p = tl / d
    if tipo == 'cifra':
        fr = CIF[x][..., :3].copy()
        z = 1 + .18 * (1 - ease(tl / .22))                       # golpe al entrar cada cifra
        fr = transformar(fr, z)
    else:
        f = x; sec = f['seccion']; im = base(f['n']); g = 1.0 if es_real(f['n']) else 0.0   # degradado solo sobre fotos reales (casilleros lisos)
        if sec == 'intro':   # acercamiento lento + golpe en cada 2 beats
            z = 1.12 - .08 * ease(p) + .03 * (1 - ease((tl % (2 * BEAT)) / .25))
            fr = transformar(im, z) * (1 - GRAD * g)
        elif sec == 'año':   # Ken Burns alternando dirección + golpe de zoom en el corte
            dirr = 1 if f['n'] % 2 else -1
            z = 1.04 + .05 * p + .06 * (1 - ease(tl / .2)); fr = transformar(im, z, dx=dirr * 30 * (p - .5)); fr = fr * (1 - GRAD * .7 * g)
        elif sec == 'rapido':  # cortes rápidos con giro alternado
            rot = 2.5 if f['n'] % 2 else -2.5
            fr = transformar(im, 1.10 + .10 * (1 - ease(tl / .15)), rot=rot * (1 - ease(tl / .3)))
        else:                # cierre
            fr = transformar(im, 1.10 - .08 * ease(tl / 4)); fr = fr * (1 - np.clip(GRAD_FUERTE * ease(tl / .6), 0, .8) * g)
    # textos
    if tipo == 'foto' and x['seccion'] == 'intro':
        e = ease((t - .15) / .35); fr = sobre(fr, L['intro-logo'], e, dy=-40 * (1 - e))
        e = ease((t - .45) / .3); fr = sobre(fr, L['intro'], e, z=1 + .5 * (1 - e), cy=650)
        e1 = ease((t - 1.4) / .4); e2 = ease((t - 1.55) / .4)
        fr = sobre(fr, L['intro-placa'], 1, dx=-W * (1 - e1)); fr = sobre(fr, L['placa-amar'], 1, dx=W * (1 - e2))
    elif tipo == 'foto' and x['seccion'] == 'año':
        ta = tramos[1][2]; e2 = ease((t - ta) / .4); fr = sobre(fr, L['placa-amar'], 1, dx=W * (1 - e2))
        # la placa entra deslizándose al cambiar de lugar; si la foto anterior es del mismo lugar, queda fija
        inicio = t0
        for tr in reversed(tramos[:tramos.index(next(tr for tr in tramos if tr[1] is x))]):
            if tr[0] == 'foto' and tr[1]['etiqueta'] == x['etiqueta']: inicio = tr[2]
            else: break
        e1 = ease((t - inicio) / .35); fr = sobre(fr, L[f'placa-{x["n"]:02d}'], 1, dx=-W * (1 - e1))
    elif tipo == 'foto' and x['seccion'] == 'cierre':
        e = ease((tl - .2) / .5); fr = sobre(fr, L['cierre-titulo'], e, dy=60 * (1 - e))
        e = ease((tl - .8) / .45); fr = sobre(fr, L['logo'], e, z=.6 + .4 * e if e < 1 else 1, cy=1060)
        e1 = ease((tl - 1.5) / .4); e2 = ease((tl - 1.65) / .4)
        fr = sobre(fr, L['cierre-placa'], 1, dx=-W * (1 - e1)); fr = sobre(fr, L['placa-amar'], 1, dx=W * (1 - e2))
    # destellos blancos al empezar el drop y las cifras
    for tf in (next(tr[2] for tr in tramos if tr[0] == 'foto' and tr[1]['seccion'] == 'rapido'), next(tr[2] for tr in tramos if tr[0] == 'cifra')):
        if 0 <= t - tf < .15: fr = fr + (255 - fr) * (1 - (t - tf) / .15) * .8
    if t < .25: fr = fr * (t / .25)
    if t > DUR - .6: fr = fr * max(0, (DUR - t) / .6) ** .5
    cv2.imwrite(os.path.join(OUT, f'{k:04d}.png'), np.clip(fr, 0, 255).astype(np.uint8), [cv2.IMWRITE_PNG_COMPRESSION, 1])
print(N, 'cuadros; cierre en', round(T_CIERRE, 2), 's')
