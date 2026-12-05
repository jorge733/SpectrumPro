# Reel de recuento: Referentes Culturales 2026 (salidas) — modelo

- `reel-referentes-2026-modelo.mp4`: el modelo, con casilleros «FOTO NN» donde van las fotos.
- `pauta-fotos.md`: qué foto buscar para cada casillero y cuánto dura en pantalla.
- `caption.txt`: texto sugerido para publicar.
- `guion.json`: orden, duración (en beats de 128 BPM), etiquetas, cifras y textos.
- `fotos/`: aquí van las fotos reales como `01.jpg`, `02.jpg`… (las que falten salen como casillero).

Cómo se arma:
1. `python3 musica.py <musica.wav>`: música original (128 BPM, 26 s), sin derechos de terceros.
2. `node capas.js <capas>`: casilleros, placas y textos (tipografía Bowlby One SC, la más parecida al logo; logo a color desde `sitio-web/assets/logo.svg`).
3. `python3 reel.py <capas> <cuadros>`: monta el reel al ritmo de la música.
4. `ffmpeg -framerate 30 -i <cuadros>/%04d.png -i <musica.wav> -c:v libx264 -preset slower -crf 14 -profile:v high -x264-params aq-mode=3 -pix_fmt yuv420p -c:a aac -b:a 256k -af loudnorm=I=-14:TP=-1.5 -shortest -movflags +faststart reel.mp4`
