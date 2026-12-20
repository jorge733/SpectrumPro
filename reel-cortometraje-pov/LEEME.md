# Reel «POV: en 5 días haces tu primera película» — Taller de Cortometraje (11 al 15 de enero)

- `reel-cortometraje-pov.mp4`: 25 s, 1080x1920, 30 fps. Formato de tendencia: gancho «POV», visor de cámara
  (REC, código de tiempo, batería), un día por corte al ritmo (Lunes guión → Viernes estreno) con las barras
  rojo/amarillo de la marca, créditos «Dirigida por: TÚ» y cierre tipo afiche con fechas, horario, teléfono y web.
- Ilustraciones (cuaderno, cámara, claqueta, edición, sala de cine) dibujadas en SVG dentro de `reel.js`: originales.
- Música `musica.py`: original, sintetizada con numpy (sin derechos de terceros).
- `portada-reel.png`, `caption.md`.
- Armar: `python3 musica.py m.wav`, `node reel.js cuadros`, y
  `ffmpeg -framerate 30 -i cuadros/%04d.png -i m.wav -c:v libx264 -crf 18 -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart reel-cortometraje-pov.mp4`.
  Vista previa de cuadros sueltos: `node reel.js carpeta 1.5,3.5,16.5` (segundos).
