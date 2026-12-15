# Reel «Taller de Preparación Física y Habilidades Sociales» (marzo)

- `reel-preparacion-fisica.mp4`: 20 s, 1080x1920, 30 fps, música original (`musica.py`, 120 BPM).
  Barras tipo video de Paco (roja «Preparación Física» + cuadro fucsia, amarilla «y Habilidades Sociales») y logo negro.
  Escenas de 2 s con íconos propios: ¡Menos pantallas, / más encuentro! / Caminata activa / Juegos cooperativos /
  Picnic saludable / Cuerpo y mente. Cierre (12 s): Todos los martes · 9:00 a 10:45 hrs. · Para jóvenes neurodivergentes ·
  ¡Partimos en marzo! · Inscríbete · link en la bio.
- `portada-reel.png`, `caption.md`.
- Armar: `node reel.js c`, `python3 musica.py m.wav`, y
  `ffmpeg -framerate 30 -i c/%04d.png -i m.wav -c:v libx264 -crf 18 -pix_fmt yuv420p -c:a aac -shortest -movflags +faststart reel-preparacion-fisica.mp4`.
