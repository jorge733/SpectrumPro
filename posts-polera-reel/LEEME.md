# Reel de poleras SpectrumPro

- `reel-poleras-spectrumpro.mp4`: el reel final (1080x1920, 12 s, con música).
- `musica.py`: genera la música original (120 BPM). `python3 musica.py musica.wav`
- `textos.js`: genera las capas de texto. `node textos.js <carpeta>`
- `reel.py`: tiñe la polera, estampa el logo y arma los cuadros. Necesita opencv-python-headless y numpy.
  `python3 reel.py fuente/polera-blanca.jpg fuente/mascara.png ../assets/icono-512.png <textos> <cuadros>`
- Unir: `ffmpeg -framerate 30 -i <cuadros>/%04d.jpg -i musica.wav -c:v libx264 -pix_fmt yuv420p -c:a aac -shortest reel.mp4`

Foto base: THOR, «Ringflash Tshirt Blank Template» (CC BY 2.0, Wikimedia Commons). Hay que dar el crédito al publicar.
