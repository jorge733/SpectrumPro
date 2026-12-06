# Logo SpectrumPro navideño (historias 1080x1920)

1. `1-nevado.png`: letras de colores con nieve encima, cielo de noche con copos.
2. `2-baston-de-caramelo.png`: cada letra a rayas de su color y blanco, como bastón de caramelo.
3. `3-verde-con-gorro.png`: letras verdes peludas con gorro de Santa, sobre rojo (inspirado en los colores del Grinch, sin usar el personaje, que tiene derechos de autor).
4. `4-luces.png`: guirnaldas de luces de colores sobre las letras.
5. `5-galleta-de-jengibre.png`: letras de galleta de jengibre con glaseado y chispitas.

Cómo se arman: `node capas.js <carpeta>` (logo y texto) y `python3 arte.py <carpeta> <salida>`.

Variantes elegidas:
- `3b-peludo-colores-con-gorro.png`: letras peludas con los colores del logo y gorro de Santa, fondo verde muy oscuro.
- `4b-luces-fondo-negro.png`: luces sobre las letras, fondo negro.
- `historia-luces-animadas.mp4`: el diseño de luces sobre negro animado (10 s, sin música): las luces se encienden una a una, titilan, corre una luz por la guirnalda y al final laten juntas. `python3 luces_anim.py <capas> <cuadros>`.
- `reel-luces-animadas.mp4`: versión para reel (14 s, sin música): las luces se encienden lento (unos 4 s) y todo va un poco más arriba para que no lo tape el texto del reel. `python3 luces_anim.py <capas> <cuadros> reel`.
- `reel-gorro-animado.mp4`: reel del diseño 3b (10 s, sin música): el gorro cae girando y se pone en la «S» con rebote, anillo de luz y destellos con los colores de la marca; el pompón se balancea y el gorro se mece. `python3 gorro_anim.py <capas> <cuadros>` (reutiliza `peludo()` de `arte.py`).
