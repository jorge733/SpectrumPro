# Reel «Taller de Creación de Máscaras»

Reel vertical (1080x1920, 24 fps, 18 s) en estilo stop motion sobre papel oscuro: una máscara de zorro low poly de cartón se arma pieza a pieza, se le cortan los ojos, se pintan algunas caras con los colores de la marca y cobra vida (mueve la cabeza y las orejas). Cierra con el título del taller, Vicente Bernal (psicólogo y arteterapeuta, foto de `sitio-web/sitio/img/eq-vicente-bernal.webp`), las fechas y «¡Inscríbete! Link en la bio».

- `reel-mascaras.mp4`: con música original (kalimba) y sonidos de piezas que se pegan, tijeras y pincel.
- `reel-mascaras-sin-musica.mp4`: sin audio.
- `portada-reel.png`, `caption.md`.

Cómo rehacerlo:
```
node capas.js <capas>
python3 musica.py musica.wav
python3 reel.py <capas> ../sitio-web/sitio/img/eq-vicente-bernal.webp <cuadros>
ffmpeg -framerate 24 -i <cuadros>/%04d.png -i musica.wav -c:v libx264 -crf 14 -pix_fmt yuv420p -c:a aac -shortest reel-mascaras.mp4
```
