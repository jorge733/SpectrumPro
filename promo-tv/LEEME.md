# Video en bucle para TV (spectrumpro.cl)

`spectrumpro-tv-bucle.mp4` — 1920×1080, 30 fps, H.264, 1 min 42 s, sin sonido útil (pista muda).
Pensado para TV de 32": textos grandes y códigos QR de ~300 px.
Empieza con el póster de la Muestra Audiovisual y termina fundiendo a rojo, así que al repetirse
(modo «repetir» / loop del reproductor o de la TV por USB) el corte es limpio.

Orden: póster · sitio web (spectrumpro.cl) · ¡Vota por Monty! · Nosotros · Formación · Arte y Apoyo ·
Productora · Revisteros · Comunidad · Tienda · Colabora · Contacto · ¡Vota por Monty! (cierre).
Cada sección tiene su QR (spectrumpro.cl/<sección>); los de Monty llevan a https://www.santiago2027.org/es/mascotas.
Una franja «¡Vota por Monty!» permanece abajo en todas las secciones.

## Regenerar (cambiar textos, tiempos o enlaces)
Los textos y enlaces están en `fuente/build.mjs`, los estilos en `fuente/style.css`.
```
cd fuente && npm i && node build.mjs && node render.mjs 30 frames
ffmpeg -framerate 30 -i frames/f%05d.jpg -c:v libx264 -crf 17 -pix_fmt yuv420p -movflags +faststart salida.mp4
```
