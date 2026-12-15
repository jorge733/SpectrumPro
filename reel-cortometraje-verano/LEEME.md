# Reel «Talleres de Cortometraje de Verano 1 y 2»

- `reel-cortometraje-verano.mp4`: 22 s, 1080x1920, fondo blanco, Bowlby One SC + Montserrat.
  0–12,6 s: video de la nave aterrizando (recorte cuadrado, primeros 12,6 s de `04_NAVE_LLEGA_.mp4`) en un marco, con
  «¿Te gustaría estar en las grandes ligas…» → «…y vivir todo lo de un cortometraje?» y los roles del rodaje.
  12,6–22 s: Corto 1 (4 al 8 de enero) y Corto 2 (11 al 15 de enero), lunes a viernes 10:00–13:00, viernes extendido hasta 18:00.
- `portada-reel.png`, `caption.md`.
- Armar: cuadros del video con `ffmpeg -t 12.6 -i NAVE.mp4 -vf "fps=30,crop=1080:1080:460:0,scale=920:920" v/%04d.jpg`,
  `node reel.js v c`, audio de la nave `ffmpeg -t 8.5 -i NAVE.mp4 -vn -ac 2 -ar 44100 sfx.wav`,
  música `python3 musica.py m.wav sfx.wav`, y ffmpeg a 30 fps.
