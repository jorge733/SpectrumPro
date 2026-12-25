# Video de títeres de Navidad para Instagram

Video original: 854×480 (16:9), 4 min 47 s, con subtítulos abajo.

- `navidad-ig-feed-4x5.mp4` (1080×1350): para publicación del feed. El video entero va al centro y el espacio de arriba y abajo se rellena con el mismo video difuminado, así no se corta nada (ni los subtítulos).
- `navidad-ig-reel-9x16.mp4` (1080×1920): mismo criterio, para reel o story. Ojo: Instagram acepta reels de hasta 3 min; con 4:47 se sube como video del feed.
- `portada-4x5.png` y `portada-9x16.png`: portadas hechas con cuadros del propio video, barras Spectrum y logo (`node portada.js primer-plano.png plano-abierto.png .`).

Los .mp4 no se guardan en el repositorio por su peso (74 y 90 MB). Comando usado (4:5; para 9:16 cambiar 1350 por 1920):
`ffmpeg -i original.mp4 -filter_complex "[0:v]split[a][b];[a]scale=1080:1350:force_original_aspect_ratio=increase,crop=1080:1350,boxblur=30:3,eq=brightness=-0.12[bg];[b]scale=1080:-2:flags=lanczos[fg];[bg][fg]overlay=(W-w)/2:(H-h)/2,setsar=1" -c:v libx264 -preset slow -crf 22 -maxrate 3M -bufsize 6M -pix_fmt yuv420p -c:a aac -b:a 160k -movflags +faststart salida.mp4`

Link para ver el video (página privada en claude.ai hasta que se comparta): https://claude.ai/artifact/61uMucGExmV54viZyCvcha

## Versión reel (menos de 3 min)

`navidad-reel-3min-9x16.mp4` (1080×1920, 2:56, con créditos): corte del corto para subirlo como reel. Se mantiene la historia
completa (Santa@21 y el duende, Nicolás y los renos despedidos, la búsqueda de Rodrigo en el bar, el limón y el cocodrilo,
la moraleja y el cierre con el saludo de Spectrum Pro). Se sacaron: «dale like y suscríbete», los chistes de economía
de Nicolás (dólar, Uber, código de descuento), «maltrato animal», parte de la historia de Rodrigo en el bar,
«¿es normal que se mueva tanto?», «esa noche volé con un limón y un cocodrilo» y el plano de la chimenea antes de los créditos. Los créditos con los nombres sí van. Los cortes van entre frases, con un fundido de audio corto.
Tramos usados (segundos del original): 0–14,4 · 22,9–44,7 · 89,6–101 · 105,6–120,5 · 125,8–140,4 · 147,3–154,5 ·
163,4–174,2 · 177,9–185,5 · 188,2–196,9 · 200,3–221,9 · 223,6–232,9 · 246,4–265,9 · 269,9–284,2.
