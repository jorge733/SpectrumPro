# Pone fotos en las plantillas de la Muestra audiovisual: recorta cada foto para llenar el espacio de arriba (sin deformarla)
# y le pone encima el marco (logo en blanco + franja del banner).
# Uso: python3 poner-fotos.py <post|historia> foto1.jpg [foto2.jpg …]   → <foto>-post.jpg / <foto>-historia.jpg
import sys, os, json
from PIL import Image, ImageOps
DIR = os.path.dirname(os.path.abspath(__file__))
tipo, fotos = sys.argv[1], sys.argv[2:]
nombre = {'post': 'marco-post-1080x1350', 'historia': 'marco-historia-1080x1920'}[tipo]
marco = Image.open(os.path.join(DIR, nombre + '.png')).convert('RGBA'); cfg = json.load(open(os.path.join(DIR, nombre + '.json')))
for f in fotos:
    foto = ImageOps.exif_transpose(Image.open(f)).convert('RGB')
    zona = ImageOps.fit(foto, (cfg['ancho'], cfg['fotoHasta']), Image.LANCZOS, centering=(.5, .4))
    lienzo = Image.new('RGBA', (cfg['ancho'], cfg['alto'])); lienzo.paste(zona, (0, 0))
    salida = os.path.splitext(f)[0] + f'-{tipo}.jpg'
    Image.alpha_composite(lienzo, marco).convert('RGB').save(salida, quality=95); print(salida)
