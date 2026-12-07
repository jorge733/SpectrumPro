# Reel craft «Taller de Creación de Máscaras»

Reel vertical (1080x1920, 24 fps, 16 s, 120 BPM) en la misma línea del post craft: fondo de cartón kraft, tiras de papel recortado, cinta de enmascarar y las fotos reales de máscaras del taller (`post-mascaras/fotos/`), que caen en stop motion al ritmo de la música.

0 s ¿Quién eres hoy? · 2 s 1. Dale forma · 4 s 2. Píntala · 6 s 3. ¡Es tuya! · 8 s Taller de Creación de máscaras + collage · 10 s Arte Terapia · 12 s fechas, horario, guía y lugar · 14 s ¡Inscríbete! link en la bio.

- `reel-mascaras-craft.mp4`: con música original (generada por código, sin derechos de terceros) y un golpe de papel en cada aparición.
- `reel-mascaras-craft-sin-musica.mp4`: sin audio, para ponerle un audio de Instagram.
- `portada-reel.png`, `caption.md`.

Cómo rehacerlo:
```
node reel.js <cuadros>
python3 musica.py musica.wav
ffmpeg -framerate 24 -i <cuadros>/%04d.png -i musica.wav -c:v libx264 -crf 14 -pix_fmt yuv420p -c:a aac -shortest reel-mascaras-craft.mp4
```
