# Reel de la tienda

`reel-tienda-spectrumpro.mp4`: reel vertical (1080×1920, 27 s, sin música) con los 8 productos de la tienda. `reel-tienda-portada.jpg` es la portada.

Para cambiar textos, colores o tiempos, edita `reel.html` (lista `P`) y vuelve a generar el video:

```bash
node render.js full
ffmpeg -framerate 30 -i frames/f%04d.jpg -c:v libx264 -pix_fmt yuv420p -crf 18 reel-tienda-spectrumpro.mp4
```

(`node render.js` sin argumentos saca capturas de prueba `test_*.png`.)
