# Arma el reel «Corto de Títeres de Navidad · ¡Parte mañana!» (1080x1920, 30 fps, 20 s):
# 13 s de montaje rápido (un corte por beat, 120 BPM) con las mejores tomas del corto de títeres, recortadas en vertical
# sin los subtítulos originales, más los textos de capas.js, y 7 s de cierre animado. Música: musica.py.
# Uso: python3 armar.py <video-original> <capas> <musica.wav> <salida.mp4>
import sys, subprocess
SRC, CAP, MUS, OUT = sys.argv[1:5]
W, H = 534, 950                     # recorte 9:16 de la parte de arriba (los subtítulos quedan fuera)
TOMAS = [  # (segundo del original, duración, centro x)
    (50.2, 1, 900), (2.4, 1, 560), (42.2, 1, 790),       # gancho
    (36.0, 1, 750), (44.0, 1, 760),                       # inventa personajes
    (31.0, 1, 900), (40.2, 1, 860),                       # construye mundos
    (18.6, 1, 960), (46.0, 1, 1050),                      # graba tu historia
    (53.0, .5, 900), (60.0, .5, 1125), (61.0, .5, 1275), (58.0, .5, 900),   # ráfaga
    (62.0, 2, 825),                                       # título del taller
]
f = []
for i, (t, d, cx) in enumerate(TOMAS):
    x = max(0, min(1920 - W, cx - W // 2))
    f.append(f'[0:v]trim={t}:{t + d},setpts=PTS-STARTPTS,crop={W}:{H}:{x}:0,scale=1080:1920:flags=lanczos,fps=30,setsar=1,'
             f'eq=contrast=1.05:saturation=1.15[s{i}]')
f.append(''.join(f'[s{i}]' for i in range(len(TOMAS))) + f'concat=n={len(TOMAS)}:v=1:a=0[mon]')
TXT = [('logo', 0, 13), ('t1', .15, 3), ('t2', 3, 5), ('t3', 5, 7), ('t4', 7, 9), ('t5', 11, 13)]
prev = 'mon'
for k, (n, a, b) in enumerate(TXT):
    f.append(f'[{prev}][{k + 1}:v]overlay=0:0:enable=\'between(t,{a},{b - .001})\'[o{k}]'); prev = f'o{k}'
n = len(TXT) + 1
f.append(f'[{n}:v]fps=30,setsar=1[cie];[{prev}][cie]concat=n=2:v=1:a=0,format=yuv420p[v]')
cmd = ['ffmpeg', '-nostdin', '-loglevel', 'error', '-y', '-i', SRC]
for nme, _, _ in TXT: cmd += ['-i', f'{CAP}/{nme}.png']
cmd += ['-framerate', '30', '-i', f'{CAP}/cierre/%04d.png', '-i', MUS, '-filter_complex', ';'.join(f),
        '-map', '[v]', '-map', f'{n + 1}:a', '-c:v', 'libx264', '-preset', 'slow', '-crf', '17', '-c:a', 'aac', '-b:a', '192k',
        '-shortest', '-movflags', '+faststart', OUT]
subprocess.run(cmd, check=True); print('ok', OUT)
