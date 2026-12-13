# Reel «Derriba los prejuicios» — Taller de Videojuegos

- `reel-videojuegos-prejuicios.mp4`: reel final, 19 s, 1080x1920, con música.
- `reel-videojuegos-prejuicios-sin-musica.mp4`: misma versión sin audio (para usar música de la biblioteca de Instagram).
- `portada-reel.png`: portada (último cuadro).
- `caption.md`: texto para la publicación.
- `reel.js`: genera los cuadros (`node reel.js carpeta`); `musica.py`: pista chiptune original.

Armado: `ffmpeg -framerate 30 -i carpeta/%04d.png -i musica.wav -c:v libx264 -crf 17 -pix_fmt yuv420p -c:a aac -shortest -movflags +faststart reel-videojuegos-prejuicios.mp4`
