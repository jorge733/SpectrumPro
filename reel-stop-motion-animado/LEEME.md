# Reel animado «Esto no se grabó» (Taller de Stop Motion)

Reel 1080×1920 de 20 s: Pipiripiolo (el dibujo de la web, `sitio-web/sitio/img/ta-pipiripiolo.webp`), animado como recorte de papel en estilo stop motion (12 cuadros por segundo, con un leve temblor
por cuadro) sobre una mesa, frente a una cámara, con un contador de fotos que llega a 138. Textos: «Esto no se grabó» → «Son fotos.
Muchas fotos» → «Mueves la figura un poquito… y foto» → «12 fotos = 1 segundo de animación». Después vienen las barras Spectrum
del taller (4, 5, 11 y 12 de enero · lunes y martes · 10:00 a 12:00) y el cierre con logo, «¡Inscríbete!», link en la bio y WhatsApp.
No tiene destellos ni parpadeos fuertes.

- `reel-stop-motion-animado.mp4`, `portada.png`, `caption.md`.
- `reel.js`: `node reel.js carpeta` genera los cuadros PNG. Después se unen con ffmpeg (30 fps, CRF 16, `-tune animation`).
- `musica.py`: pista original hecha con numpy, con un clic de obturador por corchea mientras sube el contador. Sin derechos de terceros.
- Sin fotos ni imágenes de IA: Pipiripiolo es el dibujo de Spectrum; la cámara y la mesa están dibujadas en SVG/CSS.
