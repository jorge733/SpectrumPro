# Reel «Recuento 2026: no eran paseos» (ejemplo con fotos)

Reel vertical 1080×1920, 34,5 s, estilo live action en tendencia: fotos a pantalla completa con cortes al pulso,
zoom de golpe y destello de obturador en cada corte, y solo barras estilo gráficas Spectrum (roja con cuadro magenta
y amarilla desplazada). Logo Spectrum chico durante todo el video y grande en el cierre.

- `reel-recuento-2026.mp4`: video final con música.
- `portada-reel.png`: portada «Spoiler: NO ERAN PASEOS».
- `reel.js`: genera los cuadros (`node reel.js carpeta`); los textos y las fotos están en la lista `S`.
- `musica.py`: pista original hecha desde cero con numpy (`python3 musica.py m.wav`); sin derechos de terceros.
- `fotos/`: fotos propias de SpectrumPro. `video/inicio.mp4`: video de inicio (se usa sin su audio).
- Render: `ffmpeg -i video/inicio.mp4 -vf fps=30 -q:v 2 vf/%04d.jpg` y luego `VID=vf node reel.js carpeta`.

**Fotos reales de cada salida:** video caminando (inicio), Museo Violeta Parra (105), Planetario (109),
Palacio Cousiño (110), expo Víctor Castillo «La jaula invisible» (112), Bellas Artes (113), Museo del Sonido (111) y ciudad/parque/plato del Museo del Sonido para el cierre (106, 107, 108).
**Aún de reemplazo** (fotos del evento CCLM/Cineteca): Taller de Referentes, Museo San Francisco,
los 4 aprendizajes y el montaje «¡Y pasarlo increíble!». Para cambiarlas: archivo en `fotos/` y número en la lista `S`.
Se dejaron fuera las fotos con credenciales donde se leen nombre y RUT (88, 89, 90 y 99). No hay imágenes hechas con IA.

Estructura: gancho (0–3 s) → «Spoiler» (3 s) → 9 lugares (4,5–18 s) → «Pero en realidad aprendimos a…» →
4 aprendizajes: moverse, pagar, comprar, conversar (19,5–25,5 s) → «¡Y pasarlo increíble!» (25,5–28,5 s) → cierre con logo (28,5–34,5 s).
