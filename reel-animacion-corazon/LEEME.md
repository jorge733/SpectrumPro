# Reel «Cada dibujo tiene un corazón»

Reel vertical (1080x1920, 24 fps, 37 s) con la animación hecha a mano en el Taller de Animación Digital (SIMPLE_V1.mp4).
El personaje aparece, baja la cabeza y la levanta; la cámara se acerca a su pecho y el corazón dibujado late al ritmo
de los latidos de la música; se sienta, tiende la mano y por fin habla. Cierre: corazón relleno con el mismo lápiz rojo
de la animación que late, «Cada dibujo tiene un corazón», «Animación hecha a mano · Taller de Animación Digital» y logo.

- `reel-animacion-corazon.mp4`: con música original (piano, cuerdas y latidos; sin derechos de terceros).
- `reel-animacion-corazon-sin-musica.mp4`: sin audio.
- `portada-reel.png`: portada sugerida (el corazón en primer plano).
- `caption.md`: texto para publicar.

Cómo rehacerlo:
```
node capas.js <capas>
python3 reel.py SIMPLE_V1.mp4 <capas> <cuadros>
python3 musica.py musica.wav
ffmpeg -framerate 24 -i <cuadros>/%04d.png -i musica.wav -c:v libx264 -crf 16 -pix_fmt yuv420p -c:a aac -shortest reel-animacion-corazon.mp4
```
