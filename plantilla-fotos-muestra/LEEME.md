# Plantilla de fotos — Muestra audiovisual (CCLM)

Foto arriba, franja del banner oficial de la muestra abajo y logo SpectrumPro en blanco destacado arriba a la izquierda.

- `marco-post-1080x1350.png`: capa transparente para post (la foto va en los primeros 1098 px).
- `marco-historia-1080x1920.png`: capa transparente para historia (la foto va en los primeros 1370 px; la franja queda sobre la zona segura).
- `ejemplo-post.jpg`, `ejemplo-historia.jpg`: cómo queda con una foto.

Usarla a mano: en Canva (u otra app) pon la foto de fondo y encima el PNG del marco.

Usarla automático (recorta cada foto para llenar el espacio sin deformarla):
```
python3 poner-fotos.py post foto1.jpg foto2.jpg
python3 poner-fotos.py historia foto1.jpg
```
