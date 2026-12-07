# Reel «Creación de videojuegos»

Reel vertical (1080x1920, 30 fps, 16 s) con estética gamer retro para promocionar el Taller de Creación de Videojuegos para jóvenes neurodivergentes.

- `reel-videojuegos.mp4`: con música chiptune original (sin derechos de terceros).
- `reel-videojuegos-sin-musica.mp4`: para ponerle un audio en tendencia desde Instagram.
- `portada-reel.png`: portada sugerida («¿Y si creas el tuyo?»).
- `caption.md`: texto para publicar.

Escenas: gancho «¿Te gustan los videojuegos?» · drop «¿Y si creas el tuyo?» · barra de carga · 4 niveles (diseña tu nivel, crea pixel art, programa tu juego, juega en equipo) · «Para jóvenes neurodivergentes» · fechas · «LEVEL UP!» · logo, «¡Inscríbete!» y «Link en la bio».

Cómo rehacerlo:
```
node capas.js <capas>
python3 musica.py musica.wav
python3 reel.py <capas> <cuadros>
ffmpeg -framerate 30 -i <cuadros>/%04d.png -i musica.wav -c:v libx264 -crf 14 -pix_fmt yuv420p -c:a aac -shortest reel-videojuegos.mp4
```
