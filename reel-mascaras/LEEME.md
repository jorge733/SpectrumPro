# Reel «Taller de Creación de Máscaras»

Reel vertical (1080x1920, 24 fps, 16 s, 120 BPM), estilo moderno en stop motion: ocho máscaras de cartón recortado (gato, robot, sol, búho, zorro, cíclope, oso y luchador) se intercalan al ritmo de la música sobre fondos de cartón kraft, gris y oscuro, y papeles lisos de los colores de la marca. Textos: ¿Quién eres hoy? · Corta. Pliega. Pega. Pinta. · Taller de Creación de máscaras · Arteterapia / Cartón y papel / Sin juicios · Guía: Vicente Bernal, psicólogo y arteterapeuta (solo texto, sin foto) · 14 y 21 de diciembre · ¡Inscríbete! Link en la bio.

- `reel-mascaras.mp4`: con música original (bombo, palmas, marimba y un golpe de cartón en cada cambio de máscara).
- `reel-mascaras-sin-musica.mp4`: sin audio.
- `portada-reel.png`, `caption.md`.

Cómo rehacerlo:
```
node capas.js <capas>
python3 musica.py musica.wav
python3 reel.py <capas> <cuadros>
ffmpeg -framerate 24 -i <cuadros>/%04d.png -i musica.wav -c:v libx264 -crf 14 -pix_fmt yuv420p -c:a aac -shortest reel-mascaras.mp4
```
