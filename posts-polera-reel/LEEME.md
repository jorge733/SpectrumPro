# Reel de poleras SpectrumPro

- `reel-poleras-spectrumpro.mp4`: el reel final (1080x1920, 12 s, con música).
- `musica.py`: genera la música original (120 BPM). `python3 musica.py musica.wav`
- `logo.js`: pasa el logo de la web (`sitio-web/assets/logo.svg`) a PNG de un color, como el estampado de las poleras de la tienda. `node logo.js <salida.png>`
- `textos.js`: genera las placas de texto con la gráfica del reel de Paco Pasquette (barra azul + cuadro fucsia + barra amarilla). `node textos.js <carpeta>`
- `reel.py`: tiñe la polera, estampa el logo en blanco (negro en poleras claras), cierra con la polera blanca de la tienda: logo a color chico en el pecho y grande en la espalda y arma los cuadros. Necesita opencv-python-headless y numpy.
  `python3 reel.py fuente/polera-blanca.jpg fuente/mascara.png <logo.png> <textos> <cuadros> ../assets/icono-512.png`
- Unir en alta calidad: `ffmpeg -framerate 30 -i <cuadros>/%04d.png -i musica.wav -c:v libx264 -preset slower -crf 12 -profile:v high -x264-params aq-mode=3 -pix_fmt yuv420p -c:a aac -b:a 256k -af loudnorm=I=-14:TP=-1.5 -shortest -movflags +faststart reel.mp4`

Foto base: THOR, «Ringflash Tshirt Blank Template» (CC BY 2.0, Wikimedia Commons). Hay que dar el crédito al publicar.
