# Genera manuales/manual-videos-con-claude-whatsapp.pdf
# Versión para leer en el celular (enviar por WhatsApp) del manual
# «Hago mis videos con Claude». La versión imprimible tamaño carta la genera
# generar_manual_videos.py.
#
# Diferencias con la versión imprimible:
#   - páginas angostas con forma de pantalla de celular y letra más grande;
#   - sin casillas, renglones ni hojas para fotocopiar (no se escribe a mano);
#   - tablas convertidas en tarjetas una debajo de otra;
#   - las referencias son a «Partes», no a números de página;
#   - el enlace a claude.ai/code se puede tocar.
#
# Uso:  python3 manuales/generar_manual_videos_whatsapp.py

import os

from reportlab.lib.colors import HexColor, white
from reportlab.lib.enums import TA_CENTER
from reportlab.lib.styles import ParagraphStyle
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen import canvas as rl_canvas
from reportlab.platypus import (
    Flowable, KeepTogether, PageBreak, Paragraph, SimpleDocTemplate, Spacer,
    Table, TableStyle,
)

AQUI = os.path.dirname(os.path.abspath(__file__))
SALIDA = os.path.join(AQUI, "manual-videos-con-claude-whatsapp.pdf")

FUENTES = "/usr/share/fonts/truetype/dejavu"
pdfmetrics.registerFont(TTFont("Texto", os.path.join(FUENTES, "DejaVuSans.ttf")))
pdfmetrics.registerFont(TTFont("Negrita", os.path.join(FUENTES, "DejaVuSans-Bold.ttf")))
pdfmetrics.registerFont(TTFont("Mono", os.path.join(FUENTES, "DejaVuSansMono.ttf")))
pdfmetrics.registerFontFamily("Texto", normal="Texto", bold="Negrita",
                              italic="Texto", boldItalic="Negrita")

AMARILLO = HexColor("#f8dd40")
ROSADO = HexColor("#e55dbe")
CELESTE = HexColor("#30b4e7")
VERDE = HexColor("#11b351")
ROJO = HexColor("#f6364b")
MORADO = HexColor("#8d5dc5")
GRAFITO = HexColor("#21221c")
GRIS = HexColor("#6b6b66")
LINEA = HexColor("#d6d6d0")
FONDO = HexColor("#fbfaf6")

SUAVE = {
    "amarillo": HexColor("#fef8d9"),
    "celeste": HexColor("#e3f4fb"),
    "verde": HexColor("#e1f6e9"),
    "morado": HexColor("#eee6f7"),
    "rosado": HexColor("#fbe7f5"),
    "gris": HexColor("#f0efea"),
}

# Proporción 9:16, como la pantalla de un celular.
ANCHO, ALTO = 360, 640
MARGEN = 22
UTIL = ANCHO - 2 * MARGEN

ENLACE = '<a href="https://claude.ai/code" color="#8d5dc5"><u>claude.ai/code</u></a>'

cuerpo = ParagraphStyle("cuerpo", fontName="Texto", fontSize=14, leading=20.5,
                        textColor=GRAFITO, spaceAfter=8)
chico = ParagraphStyle("chico", parent=cuerpo, fontSize=12.5, leading=18, spaceAfter=6)
subtitulo = ParagraphStyle("sub", fontName="Negrita", fontSize=15.5, leading=20,
                           textColor=GRAFITO, spaceBefore=6, spaceAfter=6)
paso_estilo = ParagraphStyle("paso", parent=cuerpo, spaceAfter=0)
celda = ParagraphStyle("celda", parent=cuerpo, fontSize=13.5, leading=19.5, spaceAfter=0)
mono = ParagraphStyle("mono", fontName="Mono", fontSize=12.5, leading=18.5,
                      textColor=GRAFITO)


def P(texto, estilo=cuerpo):
    return Paragraph(texto, estilo)


class Numero(Flowable):
    def __init__(self, n, color, r=13):
        super().__init__()
        self.n, self.color, self.r = n, color, r
        self.width = self.height = 2 * r

    def draw(self):
        c = self.canv
        c.setFillColor(self.color)
        c.circle(self.r, self.r, self.r, stroke=0, fill=1)
        c.setFillColor(GRAFITO if self.color == AMARILLO else white)
        c.setFont("Negrita", 13)
        c.drawCentredString(self.r, self.r - 4.5, str(self.n))


class Parte(Flowable):
    """Banda de color con la parte y el título (puede ir en dos líneas)."""

    def __init__(self, etiqueta, texto, color, oscuro=False):
        super().__init__()
        self.etiqueta, self.color, self.oscuro = etiqueta, color, oscuro
        self.lineas = texto.split("\n")
        self.width = UTIL
        self.height = 46 + 24 * len(self.lineas)

    def draw(self):
        c = self.canv
        c.setFillColor(self.color)
        c.roundRect(0, 0, self.width, self.height, 12, stroke=0, fill=1)
        c.setFillColor(GRAFITO if self.oscuro else white)
        c.setFont("Negrita", 11)
        c.drawString(16, self.height - 24, self.etiqueta.upper())
        c.setFont("Negrita", 20)
        y = self.height - 50
        for linea in self.lineas:
            c.drawString(16, y, linea)
            y -= 24


class Pantalla(Flowable):
    """Dibujo simple de Claude con el cuadro para escribir."""

    def __init__(self):
        super().__init__()
        self.width, self.height = UTIL, 176

    def draw(self):
        c = self.canv
        w, h = self.width, self.height
        c.setStrokeColor(GRAFITO)
        c.setLineWidth(1.5)
        c.setFillColor(white)
        c.roundRect(0, 0, w, h, 10, stroke=1, fill=1)
        c.setFillColor(SUAVE["gris"])
        c.roundRect(0, h - 28, w, 28, 10, stroke=0, fill=1)
        c.rect(0, h - 28, w, 12, stroke=0, fill=1)
        c.line(0, h - 28, w, h - 28)
        c.setFillColor(white)
        c.setStrokeColor(LINEA)
        c.roundRect(40, h - 21, w - 80, 15, 7, stroke=1, fill=1)
        c.setFillColor(GRIS)
        c.setFont("Texto", 9.5)
        c.drawCentredString(w / 2, h - 17, "claude.ai/code")
        c.setFillColor(SUAVE["celeste"])
        c.setStrokeColor(CELESTE)
        c.roundRect(16, h - 62, 186, 24, 12, stroke=1, fill=1)
        c.setFillColor(GRAFITO)
        c.setFont("Negrita", 11)
        c.drawString(30, h - 54, "Repositorio: SpectrumPro")
        c.setStrokeColor(MORADO)
        c.setLineWidth(2.5)
        c.setFillColor(white)
        c.roundRect(14, 14, w - 28, 72, 12, stroke=1, fill=1)
        c.setFillColor(MORADO)
        c.setFont("Negrita", 10.5)
        c.drawString(18, 92, "Cuadro para escribir")
        c.setFillColor(GRAFITO)
        c.setFont("Texto", 12)
        c.drawString(28, 62, "Escribe aquí tu pedido…")
        c.setStrokeColor(GRAFITO)
        c.setLineWidth(1.4)
        c.circle(36, 32, 10, stroke=1, fill=0)
        c.line(31, 32, 41, 32)
        c.line(36, 27, 36, 37)
        c.setFillColor(GRAFITO)
        c.circle(w - 36, 32, 11, stroke=0, fill=1)
        c.setStrokeColor(white)
        c.setLineWidth(2)
        c.line(w - 36, 26, w - 36, 38)
        c.line(w - 41, 33, w - 36, 38)
        c.line(w - 31, 33, w - 36, 38)
        c.setFillColor(GRIS)
        c.setFont("Texto", 9.5)
        c.drawString(52, 28, "← adjuntar")
        c.drawRightString(w - 52, 28, "enviar →")


def recuadro(tipo, titulo_txt, cuerpo_txt):
    colores = {
        "calma": (VERDE, SUAVE["verde"]),
        "importante": (AMARILLO, SUAVE["amarillo"]),
        "pausa": (CELESTE, SUAVE["celeste"]),
        "distinto": (MORADO, SUAVE["morado"]),
    }
    borde, fondo = colores[tipo]
    contenido = [P(f"<b>{titulo_txt}</b>", celda)]
    for linea in ([cuerpo_txt] if isinstance(cuerpo_txt, str) else cuerpo_txt):
        contenido += [Spacer(1, 4), P(linea, celda)]
    t = Table([[contenido]], colWidths=[UTIL])
    t.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, -1), fondo),
        ("LINEBEFORE", (0, 0), (0, -1), 6, borde),
        ("LEFTPADDING", (0, 0), (-1, -1), 13),
        ("RIGHTPADDING", (0, 0), (-1, -1), 11),
        ("TOPPADDING", (0, 0), (-1, -1), 9),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 11),
    ]))
    return KeepTogether([Spacer(1, 4), t, Spacer(1, 8)])


def pasos(lista, color, inicio=1):
    filas = [[Numero(i, color), P(texto, paso_estilo)]
             for i, texto in enumerate(lista, start=inicio)]
    t = Table(filas, colWidths=[38, UTIL - 38])
    t.setStyle(TableStyle([
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("TOPPADDING", (0, 0), (-1, -1), 8),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 8),
        ("LEFTPADDING", (0, 0), (-1, -1), 0),
        ("RIGHTPADDING", (0, 0), (-1, -1), 0),
        ("LINEBELOW", (0, 0), (-1, -2), 0.6, LINEA),
    ]))
    return t


def vinetas(lista):
    filas = [[P("•", celda), P(x, celda)] for x in lista]
    t = Table(filas, colWidths=[16, UTIL - 16])
    t.setStyle(TableStyle([
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("LEFTPADDING", (0, 0), (-1, -1), 0),
        ("RIGHTPADDING", (0, 0), (-1, -1), 0),
        ("TOPPADDING", (0, 0), (-1, -1), 3),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 3),
    ]))
    return t


def pedido(texto, color=MORADO):
    """Texto para copiar, con saltos de línea naturales (se ajusta al ancho)."""
    contenido = [P(l if l else "&nbsp;", mono) for l in texto]
    t = Table([[contenido]], colWidths=[UTIL])
    t.setStyle(TableStyle([
        ("BOX", (0, 0), (-1, -1), 1.5, color),
        ("BACKGROUND", (0, 0), (-1, -1), white),
        ("LEFTPADDING", (0, 0), (-1, -1), 11),
        ("RIGHTPADDING", (0, 0), (-1, -1), 11),
        ("TOPPADDING", (0, 0), (-1, -1), 9),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 11),
    ]))
    return t


def tarjetas(pares, color, fondo):
    """Lista de tarjetas: arriba en negrita, abajo la explicación."""
    salida = []
    for arriba, abajo in pares:
        t = Table([[[P(f"<b>{arriba}</b>", celda), Spacer(1, 3), P(abajo, celda)]]],
                  colWidths=[UTIL])
        t.setStyle(TableStyle([
            ("BACKGROUND", (0, 0), (-1, -1), fondo),
            ("LINEABOVE", (0, 0), (-1, 0), 3, color),
            ("LEFTPADDING", (0, 0), (-1, -1), 12),
            ("RIGHTPADDING", (0, 0), (-1, -1), 12),
            ("TOPPADDING", (0, 0), (-1, -1), 8),
            ("BOTTOMPADDING", (0, 0), (-1, -1), 10),
        ]))
        salida += [KeepTogether([t]), Spacer(1, 7)]
    return salida


def pregunta(n, texto, opciones):
    return KeepTogether([
        P(f"<b>{n}.  {texto}</b>", ParagraphStyle("preg", parent=cuerpo,
                                                  spaceBefore=4, spaceAfter=1)),
        P(opciones, ParagraphStyle("op", parent=chico, leftIndent=18, textColor=GRIS)),
    ])


class CanvasNumerado(rl_canvas.Canvas):
    def __init__(self, *a, **k):
        super().__init__(*a, **k)
        self._paginas = []

    def showPage(self):
        self._paginas.append(dict(self.__dict__))
        self._startPage()

    def save(self):
        total = len(self._paginas)
        for estado in self._paginas:
            self.__dict__.update(estado)
            if self._pageNumber > 1:
                self.setFont("Texto", 9.5)
                self.setFillColor(GRIS)
                self.drawCentredString(ANCHO / 2, 14, f"Página {self._pageNumber} de {total}")
            super().showPage()
        super().save()


def fondo(c, doc):
    c.saveState()
    c.setFillColor(FONDO)
    c.rect(0, 0, ANCHO, ALTO, stroke=0, fill=1)
    c.restoreState()


def portada(c, doc):
    fondo(c, doc)
    c.saveState()
    franjas = (AMARILLO, ROSADO, CELESTE, VERDE, ROJO, MORADO)
    ancho_f = ANCHO / len(franjas)
    for i, col in enumerate(franjas):
        c.setFillColor(col)
        c.rect(i * ancho_f, ALTO - 14, ancho_f, 14, stroke=0, fill=1)
        c.rect(i * ancho_f, 0, ancho_f, 14, stroke=0, fill=1)
    cx, cy = ANCHO / 2, 318
    w, h = 230, 136
    c.setFillColor(SUAVE["celeste"])
    c.setStrokeColor(GRAFITO)
    c.setLineWidth(3)
    c.roundRect(cx - w / 2, cy - h / 2, w, h, 16, stroke=1, fill=1)
    c.setFillColor(AMARILLO)
    c.circle(cx, cy + 6, 36, stroke=0, fill=1)
    c.setFillColor(GRAFITO)
    p = c.beginPath()
    p.moveTo(cx - 11, cy - 10)
    p.lineTo(cx - 11, cy + 22)
    p.lineTo(cx + 18, cy + 6)
    p.close()
    c.drawPath(p, stroke=0, fill=1)
    c.setLineWidth(3)
    c.line(cx - w / 2 + 18, cy - h / 2 + 16, cx + w / 2 - 18, cy - h / 2 + 16)
    c.setStrokeColor(ROSADO)
    c.setLineWidth(6)
    c.line(cx - w / 2 + 18, cy - h / 2 + 16, cx - w / 2 + 80, cy - h / 2 + 16)
    c.restoreState()


def contenido():
    h = []

    # ---------------------------------------------------------------- portada
    h.append(Spacer(1, 40))
    h.append(P("SPECTRUMPRO", ParagraphStyle("m", fontName="Negrita", fontSize=12,
                                             leading=15, alignment=TA_CENTER, textColor=GRIS)))
    h.append(Spacer(1, 8))
    h.append(P("Hago mis videos<br/>con Claude",
               ParagraphStyle("t", fontName="Negrita", fontSize=31, leading=36,
                              alignment=TA_CENTER, textColor=GRAFITO)))
    h.append(Spacer(1, 8))
    h.append(P("Manual paso a paso, para ir con calma y a tu ritmo",
               ParagraphStyle("s", fontName="Texto", fontSize=14.5, leading=19,
                              alignment=TA_CENTER, textColor=GRAFITO)))
    h.append(Spacer(1, 232))
    h.append(P("Para leer en el celular.<br/><b>Desliza hacia abajo</b> para pasar de página.",
               ParagraphStyle("c", fontName="Texto", fontSize=13.5, leading=19,
                              alignment=TA_CENTER, textColor=GRAFITO)))
    h.append(PageBreak())

    # ---------------------------------------------------------------- cómo leerlo
    h.append(Parte("Antes de todo", "Cómo leer este manual", GRAFITO))
    h.append(Spacer(1, 10))
    h.append(pasos([
        "Lee <b>una página a la vez</b>. Desliza hacia abajo para ver la siguiente.",
        "Si la letra se ve chica, <b>agranda con dos dedos</b>.",
        "Puedes <b>parar cuando quieras</b>. Este manual queda guardado en tu WhatsApp.",
        "Si algo no sale igual que aquí, <b>está bien</b>. La parte «Si algo sale "
        "distinto», casi al final, explica qué hacer.",
        "Pedir un video <b>no cambia</b> la plataforma ni el sitio web de SpectrumPro.",
    ], GRAFITO))
    h.append(PageBreak())

    h.append(Parte("Antes de todo", "Los recuadros de colores", GRAFITO))
    h.append(Spacer(1, 10))
    h.append(P("Cada color significa siempre lo mismo:"))
    h.append(recuadro("calma", "Verde: consejo de calma",
                      "Una idea para sentirte con tranquilidad."))
    h.append(recuadro("importante", "Amarillo: importante", "Algo que hay que recordar."))
    h.append(recuadro("pausa", "Celeste: pausa", "Un buen momento para descansar un poco."))
    h.append(recuadro("distinto", "Morado: si algo sale distinto",
                      "Qué hacer cuando algo no sale como esperabas."))
    h.append(PageBreak())

    # ---------------------------------------------------------------- pausas
    h.append(Parte("Antes de todo", "Mi plan de pausas", CELESTE))
    h.append(Spacer(1, 10))
    h.append(P("Aprender algo nuevo cansa. Es normal y le pasa a todas las personas."))
    h.append(P("Señales de que necesito una pausa", subtitulo))
    h.append(vinetas([
        "Leo la misma frase muchas veces y no la entiendo.",
        "Siento calor, tensión o ganas de apretar las manos.",
        "Me dan ganas de cerrar todo.",
        "Los sonidos o la luz me molestan más que antes.",
    ]))
    h.append(PageBreak())
    h.append(Parte("Antes de todo", "Qué hago en mi pausa", CELESTE))
    h.append(Spacer(1, 10))
    h.append(pasos([
        "Dejo todo como está. <b>Claude espera</b>; no se pierde nada.",
        "Me levanto y tomo agua.",
        "Respiro lento 4 veces: entra el aire contando hasta 4, sale el aire contando hasta 4.",
        "Hago algo que me guste por 5 o 10 minutos.",
        "Vuelvo y sigo en el paso donde quedé.",
    ], CELESTE))
    h.append(PageBreak())

    # ---------------------------------------------------------------- palabras
    palabras = [
        ("Claude", "Un asistente de inteligencia artificial. Lee lo que escribes y te "
                   "responde. También puede hacer tareas, como armar un video."),
        ("Repositorio", "Una carpeta en internet con todos los archivos de un proyecto. "
                        "El nuestro se llama SpectrumPro."),
        ("Pedido", "El mensaje que le escribes a Claude para decirle qué quieres."),
        ("Adjuntar", "Agregar un archivo (una foto o un video) a tu mensaje."),
        ("Vertical", "Video alto, como los de Instagram o TikTok."),
        ("Horizontal", "Video ancho, como los de YouTube o la tele."),
        ("MP4", "El tipo de archivo de video más común. Se abre en casi todos los "
                "computadores y celulares."),
        ("Descargar", "Guardar el archivo en tu computador o en tu celular."),
    ]
    h.append(Parte("Antes de todo", "Palabras que vas a ver", MORADO))
    h.append(Spacer(1, 10))
    h += tarjetas(palabras[:4], MORADO, SUAVE["morado"])
    h.append(PageBreak())
    h.append(Parte("Antes de todo", "Palabras que vas a ver", MORADO))
    h.append(Spacer(1, 10))
    h += tarjetas(palabras[4:], MORADO, SUAVE["morado"])
    h.append(recuadro("calma", "No tienes que memorizarlas.",
                      "Vuelve a estas páginas cuando quieras."))
    h.append(PageBreak())

    # ---------------------------------------------------------------- qué puede
    h.append(Parte("Antes de todo", "Lo que Claude SÍ puede", VERDE))
    h.append(Spacer(1, 10))
    h.append(vinetas([
        "Hacer un video con <b>textos</b> que aparecen y se mueven.",
        "Usar los <b>colores</b> y el <b>logo</b> de SpectrumPro.",
        "Juntar <b>tus fotos</b> en un video, una después de otra.",
        "<b>Cortar</b> un video tuyo para dejar solo una parte.",
        "Poner un <b>título</b> o <b>subtítulos</b> encima de tu video.",
        "Dejar el video <b>vertical</b>, <b>horizontal</b> o <b>cuadrado</b>.",
        "Cambiar cosas cuando se lo pides.",
    ]))
    h.append(PageBreak())
    h.append(Parte("Antes de todo", "Lo que Claude NO puede", GRIS))
    h.append(Spacer(1, 10))
    h.append(vinetas([
        "Grabar con una cámara. Las fotos y los videos los traes tú.",
        "Hacer videos realistas de personas que no existen.",
        "Adivinar lo que imaginas. Hay que <b>escribirlo</b>.",
        "Buscar música en internet. Si quieres música, la subes tú (con permiso).",
    ]))
    h.append(Spacer(1, 6))
    h.append(recuadro("importante", "Empieza con videos cortos.",
                      "Un buen primer video dura entre <b>10 y 30 segundos</b>. "
                      "Se hace más rápido y es más fácil de cambiar."))
    h.append(PageBreak())

    # ---------------------------------------------------------------- necesito
    h.append(Parte("Antes de todo", "Lo que necesito", AMARILLO, oscuro=True))
    h.append(Spacer(1, 10))
    h.append(vinetas([
        "Un computador, tablet o celular con internet.",
        "Mi cuenta para entrar a Claude.",
        "Permiso para usar el repositorio <b>SpectrumPro</b>. Lo da la persona a cargo.",
        "Fotos o videos míos, si quiero usarlos (opcional).",
        "Audífonos, si quiero escuchar sin molestar.",
        "Unos 30 a 45 minutos tranquilos.",
        "Un cuaderno o las notas del celular para anotar mi idea.",
    ]))
    h.append(Spacer(1, 4))
    h.append(recuadro("calma", "La primera vez, con compañía.",
                      "Pide a un adulto del equipo que te acompañe la primera vez."))
    h.append(PageBreak())

    # ---------------------------------------------------------------- parte 1
    h.append(Parte("Parte 1 de 8", "Abro Claude", ROSADO))
    h.append(Spacer(1, 8))
    h.append(pasos([
        f"Abre el navegador de internet y entra a {ENLACE}. "
        "(También puedes tocar ese enlace.)",
        "Si te pide entrar, sigue los pasos. Tu contraseña <b>nunca</b> se escribe "
        "en el chat con Claude.",
        "Elige el repositorio <b>SpectrumPro</b>.",
        "Busca el <b>cuadro para escribir</b>. Ahí van tus pedidos.",
    ], ROSADO))
    h.append(PageBreak())
    h.append(Parte("Parte 1 de 8", "Así se ve, más o menos", ROSADO))
    h.append(Spacer(1, 12))
    h.append(Pantalla())
    h.append(Spacer(1, 12))
    h.append(recuadro("distinto", "Si tu pantalla se ve un poco diferente:",
                      "Las páginas cambian con el tiempo. Busca palabras parecidas o pide "
                      "ayuda a un adulto. Es normal."))
    h.append(PageBreak())

    # ---------------------------------------------------------------- parte 2
    h.append(Parte("Parte 2 de 8", "Preparo mi idea", AMARILLO, oscuro=True))
    h.append(Spacer(1, 8))
    h.append(P("Anota tus respuestas en un cuaderno o en las notas del celular. "
               "Si no sabes una, escribe <b>«Claude elige»</b>.", chico))
    h.append(pregunta(1, "¿De qué trata mi video?", "Con tus palabras."))
    h.append(pregunta(2, "¿Cuánto dura?", "10, 15, 30 o 60 segundos."))
    h.append(pregunta(3, "¿Qué forma tiene?", "Vertical (alto), horizontal (ancho) o cuadrado."))
    h.append(pregunta(4, "¿Qué textos aparecen?", "Las palabras exactas, en orden."))
    h.append(PageBreak())
    h.append(Parte("Parte 2 de 8", "Preparo mi idea", AMARILLO, oscuro=True))
    h.append(Spacer(1, 8))
    h.append(pregunta(5, "¿Qué colores quiero?",
                      "Amarillo, rosado, celeste, verde, rojo o morado."))
    h.append(pregunta(6, "¿Uso fotos o videos míos?", "No, o sí y cuántos."))
    h.append(pregunta(7, "¿Lleva sonido?",
                      "Sin sonido, el sonido de mi video o música que yo subo."))
    h.append(pregunta(8, "¿Lleva el logo de SpectrumPro?", "Sí o no."))
    h.append(PageBreak())

    # ---------------------------------------------------------------- parte 3
    h.append(Parte("Parte 3 de 8", "Escribo mi pedido", MORADO))
    h.append(Spacer(1, 8))
    h.append(P("Copia este modelo y cambia lo que está en <b>[corchetes]</b> "
               "por tus respuestas:", chico))
    h.append(pedido([
        "Hola Claude. Quiero hacer un video.",
        "Tema: [de qué trata]",
        "Duración: [segundos]",
        "Forma: [vertical / horizontal / cuadrado]",
        "Textos, en orden: [texto 1], [texto 2]",
        "Colores: [colores]",
        "Archivos: [mis fotos adjuntas / ninguno]",
        "Sonido: [sin sonido / el de mi video]",
        "Guárdalo en MP4 y muéstramelo cuando esté listo. Solo quiero el video: "
        "no cambies nada más del repositorio.",
    ]))
    h.append(PageBreak())
    h.append(Parte("Parte 3 de 8", "Consejos para escribir", MORADO))
    h.append(Spacer(1, 10))
    h.append(recuadro("calma", "El modelo también viene en el mensaje de WhatsApp.",
                      "Mantén el dedo sobre el mensaje, elige <b>Copiar</b> y pégalo en "
                      "el cuadro de Claude. Después cambia los [corchetes]."))
    h.append(recuadro("importante", "En el computador, para escribir en varias líneas:",
                      "<b>Enter</b> envía el mensaje. <b>Shift + Enter</b> baja a la línea "
                      "siguiente sin enviar. Si se envía antes de tiempo, no pasa nada: "
                      "escribe el resto en otro mensaje."))
    h.append(PageBreak())

    ejemplos = [
        ("Ejemplo A. Un video solo con textos", [
            "Hola Claude. Quiero hacer un video vertical de 15 segundos. Fondo celeste. "
            "Que aparezcan estos textos, uno después de otro, en letras grandes: "
            "«Hola», «Soy Tomás», «Me gusta dibujar». Al final, el logo de SpectrumPro. "
            "Guárdalo en MP4. Solo quiero el video."]),
        ("Ejemplo B. Mis fotos en un video", [
            "Hola Claude. Te adjunto 4 fotos de mis dibujos. Haz un video horizontal de "
            "20 segundos. Cada foto se ve 5 segundos. Al principio, el título "
            "«Mis dibujos 2026» en amarillo. Sin sonido. Guárdalo en MP4."]),
        ("Ejemplo C. Cortar mi video y ponerle título", [
            "Hola Claude. Te adjunto un video mío. Deja solo desde el segundo 10 hasta "
            "el 40. Ponle arriba el título «Taller de cine» y déjalo vertical. Con el "
            "sonido del video. Guárdalo en MP4."]),
    ]
    for titulo_ej, texto in ejemplos:
        h.append(Parte("Parte 3 de 8", "Un ejemplo de pedido", MORADO))
        h.append(Spacer(1, 10))
        h.append(P(f"<b>{titulo_ej}</b>", subtitulo))
        h.append(pedido(texto))
        h.append(PageBreak())

    # ---------------------------------------------------------------- parte 4
    h.append(Parte("Parte 4 de 8", "Adjunto fotos o videos", VERDE))
    h.append(Spacer(1, 6))
    h.append(P("Solo si usas fotos o videos tuyos. Si no, sigue con la Parte 5.", chico))
    h.append(pasos([
        "Junto al cuadro para escribir, toca el botón para <b>adjuntar</b>. "
        "Suele verse como un <b>+</b> o como un clip.",
        "Elige tus fotos o tu video.",
        "Espera hasta que aparezcan en tu mensaje.",
        "En tu pedido, di qué hacer con cada archivo y en qué orden.",
    ], VERDE))
    h.append(PageBreak())
    h.append(Parte("Parte 4 de 8", "Antes de adjuntar", VERDE))
    h.append(Spacer(1, 10))
    h.append(recuadro("importante", "Revisa:", [
        "•  Fotos y videos con <b>otras personas</b>: solo si esas personas dieron permiso.",
        "•  La música tiene que ser tuya o tener permiso.",
    ]))
    h.append(recuadro("distinto", "Si un video no se sube:",
                      "Puede ser muy pesado. Prueba con uno más corto, o pide ayuda "
                      "a un adulto para achicarlo."))
    h.append(PageBreak())

    # ---------------------------------------------------------------- parte 5
    h.append(Parte("Parte 5 de 8", "Envío y espero", CELESTE))
    h.append(Spacer(1, 8))
    h.append(pasos([
        "Lee tu pedido una vez más. Revisa que los textos estén bien escritos.",
        "Toca el botón de <b>enviar</b> (la flecha).",
        "Claude empieza a trabajar. Vas a ver palabras raras, como "
        "<font name='Mono'>ffmpeg</font>. <b>Es normal.</b> No necesitas entenderlas.",
        "Espera. Puede tardar entre <b>1 y 10 minutos</b>.",
        "Si Claude te pregunta algo y no sabes qué responder, escribe: "
        "<b>«Elige tú la opción más simple»</b>.",
    ], CELESTE))
    h.append(PageBreak())
    h.append(Parte("Parte 5 de 8", "Mientras espero", CELESTE))
    h.append(Spacer(1, 10))
    h.append(recuadro("pausa", "Respira, estírate o toma agua.",
                      f"Si la página se cierra, vuelve a entrar a {ENLACE}: tu conversación "
                      "sigue ahí."))
    h.append(recuadro("distinto", "Si Claude pregunta por «GitHub», «ramas» o «pull request»:",
                      "Responde: <b>«No, solo quiero el video. No cambies nada del "
                      "repositorio.»</b>"))
    h.append(PageBreak())

    # ---------------------------------------------------------------- parte 6
    h.append(Parte("Parte 6 de 8", "Miro mi video", ROSADO))
    h.append(Spacer(1, 8))
    h.append(pasos([
        "Cuando esté listo, Claude te avisa y te muestra el archivo. Su nombre termina "
        "en <b>.mp4</b>.",
        "Toca el archivo para abrirlo.",
        "Mira el video <b>entero, una vez</b>, sin pausar.",
        "Míralo <b>otra vez</b>. Anota qué te gusta y qué quieres cambiar.",
    ], ROSADO))
    h.append(recuadro("calma", "El primer video casi nunca sale perfecto.",
                      "No es un error tuyo. Así funciona para todas las personas."))
    h.append(PageBreak())

    # ---------------------------------------------------------------- parte 7
    h.append(Parte("Parte 7 de 8", "Pido cambios", MORADO))
    h.append(Spacer(1, 8))
    h.append(P("Pide <b>uno o dos cambios a la vez</b>. Frases que sirven:", chico))
    frases = [
        ("Letras más grandes", "«Haz el texto más grande.»"),
        ("Otro color", "«Cambia el fondo a verde.»"),
        ("Que algo dure más", "«Deja el título 3 segundos en vez de 1.»"),
        ("Otro orden", "«Pon la foto 2 antes de la foto 1.»"),
    ]
    h += tarjetas(frases, MORADO, SUAVE["morado"])
    h.append(PageBreak())
    h.append(Parte("Parte 7 de 8", "Pido cambios", MORADO))
    h.append(Spacer(1, 10))
    h += tarjetas([
        ("Más calma", "«Haz que todo se mueva más lento.»"),
        ("Sin sonido", "«Quita el sonido.»"),
        ("Arreglar una palabra", "«En el segundo 5 dice “Hloa”. Cámbialo por “Hola”.»"),
        ("Terminar", "«Está perfecto. Ya no quiero más cambios.»"),
    ], MORADO, SUAVE["morado"])
    h.append(PageBreak())
    h.append(Parte("Parte 7 de 8", "Dos consejos", MORADO))
    h.append(Spacer(1, 10))
    h.append(recuadro("importante", "Di el segundo exacto.",
                      "«En el segundo 5…» ayuda a Claude a encontrar lo que quieres cambiar."))
    h.append(recuadro("pausa", "Si llevas 5 cambios y aún no te gusta:",
                      "Haz una pausa. Puedes seguir mañana en la misma conversación."))
    h.append(PageBreak())

    # ---------------------------------------------------------------- parte 8
    h.append(Parte("Parte 8 de 8", "Descargo y guardo", VERDE))
    h.append(Spacer(1, 8))
    h.append(pasos([
        "Abre el video que Claude te mostró.",
        "Toca <b>Descargar</b>. Suele ser una flecha hacia abajo.",
        "En el celular queda en <b>Descargas</b> o en tu galería. En el computador, "
        "guárdalo en una carpeta como <b>Mis videos</b>.",
        "Ponle un nombre claro: fecha y tema. Por ejemplo: "
        "<font name='Mono'>2026-12-04-dibujos.mp4</font>",
        "Ábrelo otra vez para revisar que funciona. ¡Terminaste!",
    ], VERDE))
    h.append(PageBreak())
    h.append(Parte("Parte 8 de 8", "Para recordar", VERDE))
    h.append(Spacer(1, 10))
    h.append(recuadro("importante", "Descarga el video el mismo día.",
                      "La conversación queda guardada, pero el archivo puede borrarse "
                      "después de un tiempo."))
    h.append(recuadro("distinto", "Si no encuentras el botón Descargar:",
                      "Escribe a Claude: <b>«¿Cómo descargo el video?»</b>"))
    h.append(recuadro("importante", "Para publicar en las redes de SpectrumPro:",
                      "Muestra tu video a un adulto del equipo antes."))
    h.append(PageBreak())

    # ---------------------------------------------------------------- ayuda
    problemas = [
        ("Claude dice que no puede hacer algo.",
         "Escribo: «¿Qué puedes hacer en vez de eso?»"),
        ("Aparece un mensaje de error.",
         "Escribo: «Hubo un error. ¿Puedes intentarlo otra vez?»"),
        ("El video no se abre en mi celular.",
         "Escribo: «Guárdalo en un MP4 que funcione en celulares.»"),
        ("Claude tarda más de 15 minutos.",
         "Hago una pausa. Después escribo: «¿Cómo vas?»"),
        ("El video no se parece a lo que imaginé.",
         "Explico una sola diferencia a la vez: «El fondo es rosado, yo quería celeste.»"),
        ("Claude habla de GitHub, ramas o código.",
         "Escribo: «Solo quiero el video. No cambies nada del repositorio.»"),
        ("No encuentro un botón.",
         "Pido ayuda a un adulto y le muestro esta página."),
        ("Siento frustración o cansancio.",
         "Paro y sigo mi plan de pausas. Puedo seguir otro día."),
    ]
    for i in range(0, len(problemas), 4):
        h.append(Parte("Ayuda", "Si algo sale distinto", MORADO))
        h.append(Spacer(1, 10))
        h += tarjetas(problemas[i:i + 4], MORADO, SUAVE["morado"])
        if i + 4 >= len(problemas):
            h.append(recuadro("calma", "Pedir ayuda es parte de aprender.",
                              "Todas las personas lo hacen."))
        h.append(PageBreak())

    # ---------------------------------------------------------------- reglas
    h.append(Parte("Ayuda", "Reglas para cuidarnos", AMARILLO, oscuro=True))
    h.append(Spacer(1, 8))
    h.append(pasos([
        "<b>No escribo</b> en el chat mi contraseña, mi RUT, mi dirección ni mi teléfono.",
        "Uso fotos y videos de otras personas solo con su permiso.",
        "No uso música ni videos de internet sin permiso.",
        "<b>Reviso</b> que los textos del video estén bien escritos.",
        "Antes de publicar, le muestro el video a un adulto del equipo.",
        "Si algo me incomoda, paro y hablo con un adulto.",
    ], AMARILLO))
    h.append(PageBreak())

    # ---------------------------------------------------------------- resumen
    h.append(Parte("Resumen", "Los 8 pasos", GRAFITO))
    h.append(Spacer(1, 8))
    h.append(pasos([
        f"<b>Abro Claude</b> en {ENLACE}.",
        "<b>Preparo mi idea</b> con las 8 preguntas.",
        "<b>Escribo mi pedido</b> con el modelo.",
        "<b>Adjunto</b> mis fotos o videos, si uso.",
        "<b>Envío y espero</b> con calma.",
        "<b>Miro mi video</b> dos veces.",
        "<b>Pido cambios</b>, uno o dos a la vez.",
        "<b>Descargo y guardo</b> el mismo día.",
    ], GRAFITO))
    h.append(recuadro("pausa", "Recuerda:", "Puedes parar después de cualquier paso."))
    return h


def construir():
    doc = SimpleDocTemplate(
        SALIDA, pagesize=(ANCHO, ALTO),
        leftMargin=MARGEN, rightMargin=MARGEN, topMargin=22, bottomMargin=30,
        title="Hago mis videos con Claude (para celular)",
        author="SpectrumPro",
        subject="Manual paso a paso para hacer videos con Claude",
    )
    doc.build(contenido(), onFirstPage=portada, onLaterPages=fondo,
              canvasmaker=CanvasNumerado)
    print("Listo:", SALIDA)


if __name__ == "__main__":
    construir()
