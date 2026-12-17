# Reel «Taller de Preparación Física y Habilidades Sociales» (marzo)

- `reel-preparacion-fisica.mp4`: 20 s, 1080x1920, 30 fps, música original (`musica.py`, 120 BPM).
  Barras tipo video de Paco (roja «Preparación Física» + cuadro fucsia, amarilla «y Habilidades Sociales») y logo negro.
  Escenas de 2 s con íconos propios: ¡Menos pantallas, / más encuentro! / Caminata activa / Juegos cooperativos /
  Picnic saludable / Cuerpo y mente. Cierre (12 s): Todos los martes · 9:00 a 10:45 hrs. · Para jóvenes neurodivergentes ·
  ¡Partimos en marzo! · Inscríbete · link en la bio.
- `portada-reel.png`, `caption.md`.
- Armar: `node reel.js c`, `python3 musica.py m.wav`, y
  `ffmpeg -framerate 30 -i c/%04d.png -i m.wav -c:v libx264 -crf 18 -pix_fmt yuv420p -c:a aac -shortest -movflags +faststart reel-preparacion-fisica.mp4`.

## Versión con fotos del taller
- `reel-preparacion-fisica-fotos.mp4`: 38 s, 10 imágenes a pantalla completa (`fotos/01–10.jpg`), 3 s cada una con paneo
  vertical y fundido, una etiqueta por imagen, barras tipo Paco y logo negro; cierre en blanco a los 30 s.
  Música original `musica-fotos.py` (acústica: guitarra Karplus-Strong, bajo, palmas, shaker y silbido; 80 BPM, un compás por imagen).
- `fotos/02.jpg` (zapatillas caminando), `fotos/06.jpg` (juego de la cuerda) y `fotos/10.jpg` (cartas en un picnic) son imágenes generadas con IA
  en Canva para ilustrar el texto; las demás son fotos reales del taller.
- Armar: `node reel-fotos.js c`, `python3 musica-fotos.py m.wav`, y ffmpeg igual que arriba. Portada: `portada-reel-fotos.png`.
