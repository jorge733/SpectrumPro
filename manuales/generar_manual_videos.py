# Genera manuales/manual-videos-con-claude.pdf
# Manual paso a paso, tamaño carta e imprimible, para que jóvenes de SpectrumPro
# aprendan a hacer videos con Claude en este repositorio.
#
# Uso:  python3 manuales/generar_manual_videos.py
# Requiere reportlab y la fuente DejaVu Sans (incluida en la mayoría de los Linux).

import os

from reportlab.lib.colors import HexColor, white
from reportlab.lib.enums import TA_CENTER
from reportlab.lib.pagesizes import letter
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.units import inch
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen import canvas as rl_canvas
from reportlab.platypus import (
    Flowable, KeepTogether, PageBreak, Paragraph, SimpleDocTemplate, Spacer,
    Table, TableStyle,
)

AQUI = os.path.dirname(os.path.abspath(__file__))
SALIDA = os.path.join(AQUI, "manual-videos-con-claude.pdf")

FUENTES = "/usr/share/fonts/truetype/dejavu"
pdfmetrics.registerFont(TTFont("Texto", os.path.join(FUENTES, "DejaVuSans.ttf")))
pdfmetrics.registerFont(TTFont("Negrita", os.path.join(FUENTES, "DejaVuSans-Bold.ttf")))
pdfmetrics.registerFont(TTFont("Mono", os.path.join(FUENTES, "DejaVuSansMono.ttf")))
pdfmetrics.registerFontFamily("Texto", normal="Texto", bold="Negrita",
                              italic="Texto", boldItalic="Negrita")

# Paleta de la marca (README, «Estudio de posts») y tonos suaves para imprimir.
AMARILLO = HexColor("#f8dd40")
ROSADO = HexColor("#e55dbe")
CELESTE = HexColor("#30b4e7")
VERDE = HexColor("#11b351")
ROJO = HexColor("#f6364b")
MORADO = HexColor("#8d5dc5")
GRAFITO = HexColor("#21221c")
GRIS = HexColor("#6b6b66")
LINEA = HexColor("#c9c9c3")

SUAVE = {
    "amarillo": HexColor("#fef8d9"),
    "celeste": HexColor("#e3f4fb"),
    "verde": HexColor("#e1f6e9"),
    "morado": HexColor("#eee6f7"),
    "rosado": HexColor("#fbe7f5"),
    "gris": HexColor("#f3f3f0"),
}

ANCHO, ALTO = letter
MARGEN = 0.75 * inch
UTIL = ANCHO - 2 * MARGEN

# ---------------------------------------------------------------- estilos
cuerpo = ParagraphStyle("cuerpo", fontName="Texto", fontSize=13, leading=19.5,
                        textColor=GRAFITO, spaceAfter=8)
cuerpo_chico = ParagraphStyle("chico", parent=cuerpo, fontSize=11.5, leading=16.5,
                              spaceAfter=4)
titulo = ParagraphStyle("titulo", fontName="Negrita", fontSize=24, leading=30,
                        textColor=GRAFITO, spaceAfter=10)
subtitulo = ParagraphStyle("subtitulo", fontName="Negrita", fontSize=16, leading=21,
                           textColor=GRAFITO, spaceBefore=8, spaceAfter=8)
paso_estilo = ParagraphStyle("paso", parent=cuerpo, spaceAfter=0)
mono = ParagraphStyle("mono", fontName="Mono", fontSize=12, leading=18,
                      textColor=GRAFITO)
celda = ParagraphStyle("celda", parent=cuerpo, fontSize=12, leading=17, spaceAfter=0)
celda_neg = ParagraphStyle("celdaneg", parent=celda, fontName="Negrita")


def P(texto, estilo=cuerpo):
    return Paragraph(texto, estilo)


# ---------------------------------------------------------------- piezas
class Casilla(Flowable):
    """Cuadrado vacío para marcar con lápiz."""

    def __init__(self, lado=18):
        super().__init__()
        self.lado = lado
        self.width = self.height = lado

    def draw(self):
        self.canv.setStrokeColor(GRAFITO)
        self.canv.setLineWidth(1.6)
        self.canv.roundRect(0, 0, self.lado, self.lado, 3, stroke=1, fill=0)


class Numero(Flowable):
    """Círculo de color con el número del paso."""

    def __init__(self, n, color, r=15):
        super().__init__()
        self.n, self.color, self.r = n, color, r
        self.width = self.height = 2 * r

    def draw(self):
        c = self.canv
        c.setFillColor(self.color)
        c.circle(self.r, self.r, self.r, stroke=0, fill=1)
        c.setFillColor(GRAFITO if self.color in (AMARILLO,) else white)
        c.setFont("Negrita", 14)
        c.drawCentredString(self.r, self.r - 5, str(self.n))


class Parte(Flowable):
    """Encabezado grande de cada parte: banda de color con número y título."""

    def __init__(self, etiqueta, texto, color, oscuro=False):
        super().__init__()
        self.etiqueta, self.texto, self.color = etiqueta, texto, color
        self.oscuro = oscuro
        self.width, self.height = UTIL, 74

    def draw(self):
        c = self.canv
        c.setFillColor(self.color)
        c.roundRect(0, 0, self.width, self.height, 14, stroke=0, fill=1)
        tinta = GRAFITO if self.oscuro else white
        c.setFillColor(tinta)
        c.setFont("Negrita", 12)
        c.drawString(20, self.height - 26, self.etiqueta.upper())
        c.setFont("Negrita", 23)
        c.drawString(20, 18, self.texto)


class Lineas(Flowable):
    """Renglones para escribir a mano."""

    def __init__(self, n=2, sep=26, etiqueta=None):
        super().__init__()
        self.n, self.sep, self.etiqueta = n, sep, etiqueta
        self.width, self.height = UTIL, n * sep + 4

    def draw(self):
        c = self.canv
        c.setStrokeColor(LINEA)
        c.setLineWidth(1)
        for i in range(self.n):
            y = self.height - (i + 1) * self.sep
            c.line(0, y, self.width, y)


class Opciones(Flowable):
    """Fila de opciones con casillas (□ 10 s   □ 15 s ...)."""

    def __init__(self, opciones, muestras=None):
        super().__init__()
        self.opciones = opciones
        self.muestras = muestras
        self.width, self.height = UTIL, 26

    def draw(self):
        c = self.canv
        x = 4
        for i, op in enumerate(self.opciones):
            c.setStrokeColor(GRAFITO)
            c.setLineWidth(1.5)
            c.roundRect(x, 4, 16, 16, 3, stroke=1, fill=0)
            x += 22
            if self.muestras:
                c.setFillColor(self.muestras[i])
                c.circle(x + 7, 12, 7, stroke=0, fill=1)
                x += 18
            c.setFillColor(GRAFITO)
            c.setFont("Texto", 12.5)
            c.drawString(x, 7, op)
            x += pdfmetrics.stringWidth(op, "Texto", 12.5) + 22


class Pantalla(Flowable):
    """Dibujo simple de la pantalla de Claude con el cuadro para escribir."""

    def __init__(self, texto_cuadro, nota=True):
        super().__init__()
        self.texto = texto_cuadro
        self.nota = nota
        self.width, self.height = UTIL, 190

    def draw(self):
        c = self.canv
        w, h = self.width, self.height
        # marco de la ventana
        c.setStrokeColor(GRAFITO)
        c.setLineWidth(1.5)
        c.setFillColor(white)
        c.roundRect(0, 0, w, h, 10, stroke=1, fill=1)
        c.setFillColor(SUAVE["gris"])
        c.roundRect(0, h - 30, w, 30, 10, stroke=0, fill=1)
        c.rect(0, h - 30, w, 12, stroke=0, fill=1)
        c.line(0, h - 30, w, h - 30)
        for i, col in enumerate((ROJO, AMARILLO, VERDE)):
            c.setFillColor(col)
            c.circle(18 + i * 16, h - 15, 5, stroke=0, fill=1)
        c.setFillColor(white)
        c.setStrokeColor(LINEA)
        c.roundRect(80, h - 23, w - 160, 16, 8, stroke=1, fill=1)
        c.setFillColor(GRIS)
        c.setFont("Texto", 9.5)
        c.drawCentredString(w / 2, h - 18.5, "claude.ai/code")
        # repositorio elegido
        c.setFillColor(SUAVE["celeste"])
        c.setStrokeColor(CELESTE)
        c.roundRect(20, h - 66, 170, 24, 12, stroke=1, fill=1)
        c.setFillColor(GRAFITO)
        c.setFont("Negrita", 11)
        c.drawString(34, h - 58, "Repositorio: SpectrumPro")
        c.setFont("Texto", 10)
        c.setFillColor(GRIS)
        c.drawString(204, h - 58, "← aquí se ve el repositorio elegido")
        # cuadro para escribir
        c.setStrokeColor(MORADO)
        c.setLineWidth(2.5)
        c.setFillColor(white)
        c.roundRect(20, 18, w - 40, 72, 12, stroke=1, fill=1)
        c.setFillColor(GRAFITO)
        c.setFont("Texto", 12)
        c.drawString(36, 66, self.texto)
        # botón adjuntar y enviar
        c.setStrokeColor(GRAFITO)
        c.setLineWidth(1.4)
        c.circle(42, 34, 10, stroke=1, fill=0)
        c.line(37, 34, 47, 34)
        c.line(42, 29, 42, 39)
        c.setFillColor(GRAFITO)
        c.circle(w - 42, 34, 11, stroke=0, fill=1)
        c.setStrokeColor(white)
        c.setLineWidth(2)
        c.line(w - 42, 28, w - 42, 40)
        c.line(w - 47, 35, w - 42, 40)
        c.line(w - 37, 35, w - 42, 40)
        if self.nota:
            c.setFillColor(GRIS)
            c.setFont("Texto", 10)
            c.drawString(60, 30, "← adjuntar archivos")
            c.drawRightString(w - 60, 30, "enviar →")
            c.setFillColor(MORADO)
            c.setFont("Negrita", 10.5)
            c.drawString(26, 96, "Cuadro para escribir")


def recuadro(tipo, titulo_txt, cuerpo_txt):
    """Recuadros fijos: siempre el mismo color para el mismo tipo de aviso."""
    colores = {
        "calma": (VERDE, SUAVE["verde"]),
        "importante": (AMARILLO, SUAVE["amarillo"]),
        "pausa": (CELESTE, SUAVE["celeste"]),
        "distinto": (MORADO, SUAVE["morado"]),
    }
    borde, fondo = colores[tipo]
    contenido = [P(f"<b>{titulo_txt}</b>", celda)]
    if isinstance(cuerpo_txt, str):
        contenido.append(Spacer(1, 4))
        contenido.append(P(cuerpo_txt, celda))
    else:
        for linea in cuerpo_txt:
            contenido.append(Spacer(1, 4))
            contenido.append(P(linea, celda))
    t = Table([[contenido]], colWidths=[UTIL])
    t.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, -1), fondo),
        ("LINEBEFORE", (0, 0), (0, -1), 7, borde),
        ("LEFTPADDING", (0, 0), (-1, -1), 16),
        ("RIGHTPADDING", (0, 0), (-1, -1), 14),
        ("TOPPADDING", (0, 0), (-1, -1), 10),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 12),
    ]))
    return KeepTogether([Spacer(1, 6), t, Spacer(1, 10)])


def pasos(lista, color, inicio=1):
    """Pasos numerados, uno por fila, con su casilla para marcar."""
    filas = []
    for i, texto in enumerate(lista, start=inicio):
        filas.append([Numero(i, color), P(texto, paso_estilo), Casilla()])
    t = Table(filas, colWidths=[44, UTIL - 44 - 36, 36])
    t.setStyle(TableStyle([
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("TOPPADDING", (0, 0), (-1, -1), 9),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 9),
        ("LEFTPADDING", (0, 0), (-1, -1), 0),
        ("RIGHTPADDING", (0, 0), (-1, -1), 0),
        ("LEFTPADDING", (2, 0), (2, -1), 14),
        ("LINEBELOW", (0, 0), (-1, -2), 0.6, LINEA),
    ]))
    return t


def pedido(lineas, color=MORADO):
    """Texto para copiar en el chat, en letra de máquina dentro de un marco."""
    contenido = [P(l if l else "&nbsp;", mono) for l in lineas]
    t = Table([[contenido]], colWidths=[UTIL])
    t.setStyle(TableStyle([
        ("BOX", (0, 0), (-1, -1), 1.5, color),
        ("BACKGROUND", (0, 0), (-1, -1), white),
        ("LEFTPADDING", (0, 0), (-1, -1), 14),
        ("RIGHTPADDING", (0, 0), (-1, -1), 14),
        ("TOPPADDING", (0, 0), (-1, -1), 10),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 12),
    ]))
    return t


def tabla(encabezado, filas, anchos, color=CELESTE, alto_fila=None):
    datos = [[P(f"<b>{e}</b>", celda) for e in encabezado]]
    for f in filas:
        datos.append([P(x, celda) if isinstance(x, str) else x for x in f])
    alturas = None
    if alto_fila:
        alturas = [None] + [alto_fila] * len(filas)
    t = Table(datos, colWidths=anchos, rowHeights=alturas, repeatRows=1)
    t.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), SUAVE["celeste"] if color == CELESTE else SUAVE["morado"]),
        ("LINEBELOW", (0, 0), (-1, 0), 2, color),
        ("GRID", (0, 1), (-1, -1), 0.6, LINEA),
        ("BOX", (0, 0), (-1, -1), 0.8, LINEA),
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("LEFTPADDING", (0, 0), (-1, -1), 9),
        ("RIGHTPADDING", (0, 0), (-1, -1), 9),
        ("TOPPADDING", (0, 0), (-1, -1), 7),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 8),
    ]))
    return t


def pregunta(n, texto):
    return P(f"<b>{n}.</b>  {texto}", ParagraphStyle("preg", parent=cuerpo,
                                                     spaceBefore=6, spaceAfter=2))


# ---------------------------------------------------------------- pie de página
class CanvasNumerado(rl_canvas.Canvas):
    """Pone «Página X de Y» para saber siempre cuánto falta."""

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
                self.setStrokeColor(LINEA)
                self.setLineWidth(0.8)
                self.line(MARGEN, 0.55 * inch, ANCHO - MARGEN, 0.55 * inch)
                self.setFont("Texto", 10)
                self.setFillColor(GRIS)
                self.drawString(MARGEN, 0.36 * inch, "Hago mis videos con Claude · SpectrumPro")
                self.drawRightString(ANCHO - MARGEN, 0.36 * inch,
                                     f"Página {self._pageNumber} de {total}")
            super().showPage()
        super().save()


def portada(c, doc):
    c.saveState()
    # franjas de colores de la marca
    franjas = (AMARILLO, ROSADO, CELESTE, VERDE, ROJO, MORADO)
    ancho_f = ANCHO / len(franjas)
    for i, col in enumerate(franjas):
        c.setFillColor(col)
        c.rect(i * ancho_f, ALTO - 0.38 * inch, ancho_f, 0.38 * inch, stroke=0, fill=1)
        c.rect(i * ancho_f, 0, ancho_f, 0.38 * inch, stroke=0, fill=1)
    # dibujo de una pantalla de video con botón de reproducir
    cx, cy = ANCHO / 2, ALTO - 4.55 * inch
    w, h = 3.6 * inch, 2.1 * inch
    c.setFillColor(SUAVE["celeste"])
    c.setStrokeColor(GRAFITO)
    c.setLineWidth(3)
    c.roundRect(cx - w / 2, cy - h / 2, w, h, 18, stroke=1, fill=1)
    c.setFillColor(AMARILLO)
    c.circle(cx, cy, 0.55 * inch, stroke=0, fill=1)
    c.setFillColor(GRAFITO)
    p = c.beginPath()
    p.moveTo(cx - 0.17 * inch, cy - 0.25 * inch)
    p.lineTo(cx - 0.17 * inch, cy + 0.25 * inch)
    p.lineTo(cx + 0.27 * inch, cy)
    p.close()
    c.drawPath(p, stroke=0, fill=1)
    # barra de tiempo del video
    c.setStrokeColor(GRAFITO)
    c.setLineWidth(3)
    c.line(cx - w / 2 + 24, cy - h / 2 + 22, cx + w / 2 - 24, cy - h / 2 + 22)
    c.setStrokeColor(ROSADO)
    c.setLineWidth(6)
    c.line(cx - w / 2 + 24, cy - h / 2 + 22, cx - w / 2 + 110, cy - h / 2 + 22)
    c.restoreState()


# ---------------------------------------------------------------- contenido
def contenido():
    h = []

    # ------------------------------------------------------------ portada
    h.append(Spacer(1, 0.55 * inch))
    h.append(P("SPECTRUMPRO", ParagraphStyle("marca", fontName="Negrita", fontSize=13,
                                             leading=16, alignment=TA_CENTER,
                                             textColor=GRIS)))
    h.append(Spacer(1, 10))
    h.append(P("Hago mis videos<br/>con Claude",
               ParagraphStyle("port", fontName="Negrita", fontSize=40, leading=46,
                              alignment=TA_CENTER, textColor=GRAFITO)))
    h.append(Spacer(1, 8))
    h.append(P("Manual paso a paso, para ir con calma y a tu ritmo",
               ParagraphStyle("portsub", fontName="Texto", fontSize=16, leading=21,
                              alignment=TA_CENTER, textColor=GRAFITO)))
    h.append(Spacer(1, 2.75 * inch))
    caja = Table([[[
        P("<b>Este manual es tuyo.</b> Puedes escribir en él, marcar los pasos "
          "y leerlo las veces que quieras.", celda),
        Spacer(1, 14),
        P("Mi nombre:", celda_neg), Lineas(1, 22),
        Spacer(1, 6),
        P("Fecha en que empecé:", celda_neg), Lineas(1, 22),
    ]]], colWidths=[UTIL - 60])
    caja.setStyle(TableStyle([
        ("BOX", (0, 0), (-1, -1), 1.5, GRAFITO),
        ("LEFTPADDING", (0, 0), (-1, -1), 18), ("RIGHTPADDING", (0, 0), (-1, -1), 18),
        ("TOPPADDING", (0, 0), (-1, -1), 14), ("BOTTOMPADDING", (0, 0), (-1, -1), 14),
    ]))
    h.append(caja)
    h.append(PageBreak())

    # ------------------------------------------------------------ cómo usar
    h.append(Parte("Antes de todo", "Cómo usar este manual", GRAFITO))
    h.append(Spacer(1, 14))
    h.append(pasos([
        "Lee <b>una página a la vez</b>. No hace falta leer todo de una vez.",
        "Cada paso tiene un <b>número</b> y un <b>cuadrado</b>. Cuando termines un paso, "
        "marca el cuadrado con un ✓.",
        "Puedes <b>parar al final de cualquier parte</b> y seguir otro día. "
        "Tu conversación con Claude queda guardada.",
        "Si algo no sale igual que en el manual, <b>está bien</b>. "
        "La página 16 explica qué hacer.",
        "Pedir un video <b>no cambia</b> la plataforma ni el sitio web de SpectrumPro.",
    ], GRAFITO))
    h.append(Spacer(1, 6))
    h.append(P("Los recuadros de colores", subtitulo))
    h.append(P("Cada color significa siempre lo mismo:"))
    leyenda = []
    for borde, fondo, t1, t2 in [
            (VERDE, SUAVE["verde"], "Verde: consejo de calma", "Una idea para sentirte con tranquilidad."),
            (AMARILLO, SUAVE["amarillo"], "Amarillo: importante", "Algo que hay que recordar."),
            (CELESTE, SUAVE["celeste"], "Celeste: pausa", "Un buen momento para descansar."),
            (MORADO, SUAVE["morado"], "Morado: si algo sale distinto", "Qué hacer si algo no sale como esperabas.")]:
        c = Table([[[P(f"<b>{t1}</b>", celda), P(t2, celda)]]], colWidths=[UTIL / 2 - 8])
        c.setStyle(TableStyle([("BACKGROUND", (0, 0), (-1, -1), fondo),
                               ("LINEBEFORE", (0, 0), (0, -1), 7, borde),
                               ("LEFTPADDING", (0, 0), (-1, -1), 14),
                               ("TOPPADDING", (0, 0), (-1, -1), 8),
                               ("BOTTOMPADDING", (0, 0), (-1, -1), 10)]))
        leyenda.append(c)
    g = Table([[leyenda[0], leyenda[1]], [leyenda[2], leyenda[3]]],
              colWidths=[UTIL / 2, UTIL / 2])
    g.setStyle(TableStyle([("VALIGN", (0, 0), (-1, -1), "TOP"),
                           ("LEFTPADDING", (0, 0), (-1, -1), 0),
                           ("RIGHTPADDING", (0, 0), (-1, -1), 8),
                           ("BOTTOMPADDING", (0, 0), (-1, -1), 8)]))
    h.append(g)
    h.append(PageBreak())

    # ------------------------------------------------------------ plan de pausas
    h.append(Parte("Antes de todo", "Mi plan de pausas", CELESTE))
    h.append(Spacer(1, 14))
    h.append(P("Aprender algo nuevo cansa. Eso es normal y le pasa a todas las personas. "
               "Hacer pausas te ayuda a aprender mejor."))
    h.append(P("Señales de que necesito una pausa", subtitulo))
    h.append(P("Marca las que te pasan a ti:"))
    for s in ["Leo la misma frase muchas veces y no la entiendo.",
              "Siento calor, tensión o ganas de apretar las manos.",
              "Me dan ganas de cerrar todo.",
              "Los sonidos o la luz me molestan más que antes.",
              "Otra señal mía:"]:
        h.append(Table([[Casilla(16), P(s, paso_estilo)]], colWidths=[30, UTIL - 30],
                       style=[("VALIGN", (0, 0), (-1, -1), "TOP"),
                              ("LEFTPADDING", (0, 0), (-1, -1), 0),
                              ("BOTTOMPADDING", (0, 0), (-1, -1), 6)]))
    h.append(Lineas(1, 18))
    h.append(P("Qué hago en mi pausa", subtitulo))
    h.append(pasos([
        "Dejo el computador como está. <b>Claude espera</b>; no se pierde nada.",
        "Me levanto y tomo agua.",
        "Respiro lento 4 veces: entra el aire contando hasta 4, sale el aire contando hasta 4.",
        "Hago algo que me guste por 5 o 10 minutos.",
        "Vuelvo y sigo en el paso donde quedé. (Por eso marcamos los cuadrados.)",
    ], CELESTE))
    h.append(PageBreak())

    # ------------------------------------------------------------ palabras
    h.append(Parte("Antes de todo", "Palabras que vas a ver", MORADO))
    h.append(Spacer(1, 14))
    h.append(tabla(["Palabra", "Qué significa"], [
        ["<b>Claude</b>", "Un asistente de inteligencia artificial. Lee lo que escribes y te "
                          "responde. También puede hacer tareas en un computador, como armar un video."],
        ["<b>Repositorio</b>", "Una carpeta en internet con todos los archivos de un proyecto. "
                               "El nuestro se llama <b>SpectrumPro</b>."],
        ["<b>Pedido</b>", "El mensaje que tú le escribes a Claude para decirle qué quieres."],
        ["<b>Adjuntar</b>", "Agregar un archivo (una foto o un video) a tu mensaje."],
        ["<b>Vertical</b>", "Video alto, como los de Instagram o TikTok."],
        ["<b>Horizontal</b>", "Video ancho, como los de YouTube o la tele."],
        ["<b>MP4</b>", "El tipo de archivo de video más común. Se abre en casi todos los "
                       "computadores y celulares."],
        ["<b>Descargar</b>", "Guardar el archivo en tu computador o en tu celular."],
        ["<b>Sesión</b>", "Una conversación con Claude. Puedes usar una sesión nueva para "
                          "cada video."],
    ], [1.6 * inch, UTIL - 1.6 * inch], color=MORADO))
    h.append(Spacer(1, 8))
    h.append(recuadro("calma", "No tienes que memorizar estas palabras.",
                      "Vuelve a esta página cuando quieras."))
    h.append(PageBreak())

    # ------------------------------------------------------------ qué puede hacer
    h.append(Parte("Antes de todo", "Qué puede hacer Claude", VERDE))
    h.append(Spacer(1, 14))
    h.append(P("Saber esto antes ayuda a que no haya sorpresas."))
    puede = [
        "Hacer un video con <b>textos</b> que aparecen y se mueven.",
        "Usar los <b>colores</b> y el <b>logo</b> de SpectrumPro.",
        "Juntar <b>tus fotos</b> en un video, una después de otra.",
        "<b>Cortar</b> un video tuyo para dejar solo una parte.",
        "Poner un <b>título</b> o <b>subtítulos</b> encima de tu video.",
        "Dejar el video <b>vertical</b>, <b>horizontal</b> o <b>cuadrado</b>.",
        "Cambiar cosas cuando se lo pides: tamaño, color, velocidad, orden.",
    ]
    no_puede = [
        "Grabar con una cámara. Las fotos y los videos los traes tú.",
        "Hacer videos realistas de personas que no existen.",
        "Adivinar lo que imaginas. Hay que <b>escribirlo</b>.",
        "Buscar música en internet. Si quieres música, la subes tú (con permiso).",
    ]
    t = Table([[
        [P("<b>Claude SÍ puede</b>", celda)] + [P("•  " + x, celda) for x in puede],
        [P("<b>Claude NO puede</b>", celda)] + [P("•  " + x, celda) for x in no_puede],
    ]], colWidths=[UTIL / 2, UTIL / 2])
    t.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (0, 0), SUAVE["verde"]),
        ("BACKGROUND", (1, 0), (1, 0), SUAVE["gris"]),
        ("LINEABOVE", (0, 0), (0, 0), 5, VERDE),
        ("LINEABOVE", (1, 0), (1, 0), 5, GRIS),
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("LEFTPADDING", (0, 0), (-1, -1), 12), ("RIGHTPADDING", (0, 0), (-1, -1), 12),
        ("TOPPADDING", (0, 0), (-1, -1), 12), ("BOTTOMPADDING", (0, 0), (-1, -1), 12),
    ]))
    h.append(t)
    h.append(Spacer(1, 10))
    h.append(recuadro("importante", "Empieza con videos cortos.",
                      "Un buen primer video dura entre <b>10 y 30 segundos</b>. "
                      "Los videos cortos se hacen más rápido y son más fáciles de cambiar."))
    h.append(PageBreak())

    # ------------------------------------------------------------ preparar
    h.append(Parte("Antes de todo", "Lo que necesito", AMARILLO, oscuro=True))
    h.append(Spacer(1, 14))
    h.append(P("Marca cada cosa cuando la tengas lista:"))
    h.append(pasos([
        "Un computador o tablet con internet.",
        "Mi cuenta para entrar a Claude. La primera vez, un adulto de SpectrumPro me ayuda.",
        "Permiso para usar el repositorio <b>SpectrumPro</b>. Lo da la persona a cargo.",
        "Fotos o videos míos, si quiero usarlos. (Esto es opcional.)",
        "Audífonos, si quiero escuchar sin molestar a otras personas.",
        "Unos 30 a 45 minutos tranquilos.",
        "Este manual y un lápiz.",
    ], AMARILLO))
    h.append(Spacer(1, 6))
    h.append(recuadro("calma", "La primera vez, con compañía.",
                      "Pide a un adulto del equipo que se siente contigo la primera vez. "
                      "Después lo puedes hacer solo o sola, cuando te sientas con seguridad."))
    h.append(PageBreak())

    # ------------------------------------------------------------ parte 1
    h.append(Parte("Parte 1 de 8", "Abro Claude", ROSADO))
    h.append(Spacer(1, 12))
    h.append(pasos([
        "Abre el navegador de internet (Chrome, Edge, Safari o Firefox).",
        "Arriba, en la barra de direcciones, escribe <b>claude.ai/code</b> "
        "y aprieta la tecla <b>Enter</b>.",
        "Si te pide entrar, escribe tu correo y sigue los pasos. "
        "Tu contraseña <b>nunca</b> se escribe en el chat con Claude.",
        "Busca dónde se elige el repositorio y elige <b>SpectrumPro</b>.",
        "Busca el <b>cuadro para escribir</b>. Ahí van tus pedidos.",
    ], ROSADO))
    h.append(Spacer(1, 10))
    h.append(P("Así se ve, más o menos:", cuerpo_chico))
    h.append(Pantalla("Escribe aquí tu pedido…"))
    h.append(Spacer(1, 8))
    h.append(recuadro("distinto", "Si tu pantalla se ve un poco diferente:",
                      "Las páginas cambian con el tiempo. Busca palabras parecidas, "
                      "o muestra esta página a un adulto y pide ayuda. Es normal."))
    h.append(PageBreak())

    # ------------------------------------------------------------ parte 2
    h.append(Parte("Parte 2 de 8", "Preparo mi idea", AMARILLO, oscuro=True))
    h.append(Spacer(1, 8))
    h.append(P("Responde con lápiz. Si no sabes una respuesta, escribe "
               "<b>«Claude elige»</b>. Eso también está bien.", cuerpo_chico))
    h.append(pregunta(1, "¿De qué trata mi video?"))
    h.append(Lineas(2, 24))
    h.append(pregunta(2, "¿Cuánto dura?"))
    h.append(Opciones(["10 segundos", "15 segundos", "30 segundos", "60 segundos"]))
    h.append(pregunta(3, "¿Qué forma tiene?"))
    h.append(Opciones(["Vertical (alto)", "Horizontal (ancho)", "Cuadrado"]))
    h.append(pregunta(4, "¿Qué textos aparecen? Escribe las palabras exactas, en orden."))
    h.append(Lineas(3, 24))
    h.append(pregunta(5, "¿Qué colores quiero?"))
    h.append(Opciones(["Amarillo", "Rosado", "Celeste"], muestras=[AMARILLO, ROSADO, CELESTE]))
    h.append(Opciones(["Verde", "Rojo", "Morado"], muestras=[VERDE, ROJO, MORADO]))
    h.append(pregunta(6, "¿Uso fotos o videos míos?"))
    h.append(Opciones(["No", "Sí. ¿Cuántos?  ______"]))
    h.append(pregunta(7, "¿Lleva sonido?"))
    h.append(Opciones(["Sin sonido", "El sonido de mi video", "Música que yo subo"]))
    h.append(pregunta(8, "¿Lleva el logo de SpectrumPro?"))
    h.append(Opciones(["Sí", "No"]))
    h.append(PageBreak())

    # ------------------------------------------------------------ parte 3
    h.append(Parte("Parte 3 de 8", "Escribo mi pedido", MORADO))
    h.append(Spacer(1, 12))
    h.append(P("Un buen pedido tiene <b>las respuestas de la Parte 2</b>, una en cada línea. "
               "Puedes copiar este modelo y cambiar lo que está en <b>[corchetes]</b>:"))
    h.append(pedido([
        "Hola Claude. Quiero hacer un video.",
        "Tema: [de qué trata]",
        "Duración: [cuántos segundos]",
        "Forma: [vertical / horizontal / cuadrado]",
        "Textos, en orden: [texto 1], [texto 2]",
        "Colores: [colores]",
        "Archivos: [mis fotos adjuntas / ninguno]",
        "Sonido: [sin sonido / el de mi video]",
        "",
        "Guárdalo en MP4 y muéstramelo cuando esté",
        "listo. Solo quiero el video: no cambies nada",
        "más del repositorio.",
    ]))
    h.append(Spacer(1, 10))
    h.append(recuadro("importante", "Para escribir en varias líneas:",
                      "Si aprietas <b>Enter</b>, el mensaje se envía. Para bajar a la línea "
                      "siguiente sin enviar, aprieta <b>Shift</b> y <b>Enter</b> al mismo tiempo. "
                      "Si se envía antes de tiempo, no pasa nada: escribe el resto en un mensaje nuevo."))
    h.append(recuadro("calma", "Escríbelo primero en papel.",
                      "Usa la hoja de la página 18. Después lo copias con calma."))
    h.append(PageBreak())

    # ------------------------------------------------------------ ejemplos
    h.append(Parte("Parte 3 de 8", "Tres ejemplos de pedidos", MORADO))
    h.append(Spacer(1, 12))
    h.append(P("<b>Ejemplo A.</b> Un video solo con textos:", subtitulo))
    h.append(pedido([
        "Hola Claude. Quiero hacer un video vertical de",
        "15 segundos. Fondo celeste. Que aparezcan estos",
        "textos, uno después de otro, en letras grandes:",
        "«Hola», «Soy Tomás», «Me gusta dibujar».",
        "Al final, el logo de SpectrumPro.",
        "Guárdalo en MP4. Solo quiero el video.",
    ]))
    h.append(Spacer(1, 6))
    h.append(P("<b>Ejemplo B.</b> Mis fotos en un video:", subtitulo))
    h.append(pedido([
        "Hola Claude. Te adjunto 4 fotos de mis dibujos.",
        "Haz un video horizontal de 20 segundos.",
        "Cada foto se ve 5 segundos. Al principio, el",
        "título «Mis dibujos 2026» en amarillo.",
        "Sin sonido. Guárdalo en MP4.",
    ]))
    h.append(Spacer(1, 6))
    h.append(P("<b>Ejemplo C.</b> Cortar mi video y ponerle título:", subtitulo))
    h.append(pedido([
        "Hola Claude. Te adjunto un video mío.",
        "Deja solo desde el segundo 10 hasta el 40.",
        "Ponle arriba el título «Taller de cine» y",
        "déjalo vertical. Con el sonido del video.",
        "Guárdalo en MP4.",
    ]))
    h.append(PageBreak())

    # ------------------------------------------------------------ parte 4
    h.append(Parte("Parte 4 de 8", "Adjunto fotos o videos", VERDE))
    h.append(Spacer(1, 8))
    h.append(P("Haz esta parte <b>solo si usas fotos o videos tuyos</b>. "
               "Si no, salta a la Parte 5.", cuerpo_chico))
    h.append(pasos([
        "Junto al cuadro para escribir, busca el botón para <b>adjuntar</b>. "
        "Suele verse como un <b>+</b> o como un clip.",
        "Haz clic. Se abre una ventana con tus carpetas.",
        "Elige tus fotos o tu video y haz clic en <b>Abrir</b>.",
        "Espera hasta que los archivos aparezcan en tu mensaje.",
        "En tu pedido, di qué hacer con cada archivo y en qué orden. "
        "Por ejemplo: «Primero la foto del gato, después la del perro».",
    ], VERDE))
    h.append(Spacer(1, 4))
    h.append(recuadro("importante", "Antes de adjuntar, revisa:", [
        "•  Las fotos y los videos con <b>otras personas</b> se usan solo si esas personas "
        "dieron permiso.",
        "•  La música tiene que ser tuya o tener permiso para usarla.",
    ]))
    h.append(recuadro("distinto", "Si un video no se sube:",
                      "Puede ser muy pesado. Prueba con un video más corto, "
                      "o pide ayuda a un adulto para achicarlo."))
    h.append(PageBreak())

    # ------------------------------------------------------------ parte 5
    h.append(Parte("Parte 5 de 8", "Envío y espero", CELESTE))
    h.append(Spacer(1, 12))
    h.append(pasos([
        "Lee tu pedido una vez más. Revisa que los textos estén bien escritos.",
        "Aprieta <b>Enter</b> o el botón de <b>enviar</b> (la flecha).",
        "Claude empieza a trabajar. Vas a ver mensajes y palabras raras, como "
        "<font name='Mono'>ffmpeg</font> o <font name='Mono'>python</font>. "
        "<b>Es normal.</b> No necesitas entenderlas.",
        "Espera. Puede tardar entre <b>1 y 10 minutos</b>.",
        "Si Claude te hace una pregunta, respóndela con palabras simples. "
        "Si no sabes qué responder, escribe: <b>«Elige tú la opción más simple»</b>.",
    ], CELESTE))
    h.append(Spacer(1, 6))
    h.append(recuadro("pausa", "Mientras esperas:", [
        "Respira lento, estira los brazos o toma agua.",
        "Puedes dejar la página abierta. Si se cierra, vuelve a entrar a "
        "<b>claude.ai/code</b>: tu conversación sigue ahí.",
    ]))
    h.append(recuadro("distinto", "Si Claude pregunta por «GitHub», «ramas» o «pull request»:",
                      "Responde: <b>«No, solo quiero el video. No cambies nada del repositorio.»</b>"))
    h.append(PageBreak())

    # ------------------------------------------------------------ parte 6
    h.append(Parte("Parte 6 de 8", "Miro mi video", ROSADO))
    h.append(Spacer(1, 12))
    h.append(pasos([
        "Cuando el video esté listo, Claude te avisa y te muestra el archivo. "
        "Su nombre termina en <b>.mp4</b>.",
        "Haz clic en el archivo para abrirlo.",
        "Mira el video <b>entero, una vez</b>, sin pausar.",
        "Míralo <b>otra vez</b> y anota abajo qué te gusta y qué quieres cambiar.",
    ], ROSADO))
    h.append(Spacer(1, 8))
    h.append(tabla(["Lo que me gusta", "Lo que quiero cambiar"],
                   [["", ""], ["", ""], ["", ""]],
                   [UTIL / 2, UTIL / 2], alto_fila=34))
    h.append(Spacer(1, 8))
    h.append(recuadro("calma", "El primer video casi nunca sale perfecto.",
                      "Eso no es un error tuyo. Así funciona para todas las personas, "
                      "también para quienes hacen videos de trabajo."))
    h.append(PageBreak())

    # ------------------------------------------------------------ parte 7
    h.append(Parte("Parte 7 de 8", "Pido cambios", MORADO))
    h.append(Spacer(1, 12))
    h.append(P("Pide <b>uno o dos cambios a la vez</b>. Así es más fácil ver si quedó bien. "
               "Estas frases sirven; cópialas o cámbialas:"))
    h.append(tabla(["Si quiero…", "Escribo…"], [
        ["Letras más grandes", "«Haz el texto más grande.»"],
        ["Otro color", "«Cambia el fondo a verde.»"],
        ["Que algo dure más", "«Deja el título 3 segundos en vez de 1.»"],
        ["Otro orden", "«Pon la foto 2 antes de la foto 1.»"],
        ["Más calma", "«Haz que todo se mueva más lento.»"],
        ["Sin sonido", "«Quita el sonido.»"],
        ["Arreglar una palabra", "«En el segundo 5 dice “Hloa”. Cámbialo por “Hola”.»"],
        ["Terminar", "«Está perfecto. Ya no quiero más cambios.»"],
    ], [2.1 * inch, UTIL - 2.1 * inch], color=MORADO))
    h.append(Spacer(1, 6))
    h.append(recuadro("importante", "Di el segundo exacto.",
                      "Decir «en el segundo 5» ayuda a Claude a encontrar lo que quieres cambiar."))
    h.append(recuadro("pausa", "Si llevas 5 cambios y aún no te gusta:",
                      "Haz una pausa. Puedes seguir mañana en la misma conversación."))
    h.append(PageBreak())

    # ------------------------------------------------------------ parte 8
    h.append(Parte("Parte 8 de 8", "Descargo y guardo", VERDE))
    h.append(Spacer(1, 12))
    h.append(pasos([
        "Abre el archivo del video que Claude te mostró.",
        "Busca el botón <b>Descargar</b>. Suele ser una flecha hacia abajo.",
        "Guárdalo en una carpeta fácil de encontrar, por ejemplo <b>Mis videos</b>.",
        "Ponle un nombre claro, con la fecha y el tema. Por ejemplo: "
        "<font name='Mono'>2026-12-04-mis-dibujos.mp4</font>",
        "Abre el video desde tu carpeta para revisar que funciona.",
        "Anota tu video en la página 19. ¡Terminaste!",
    ], VERDE))
    h.append(Spacer(1, 6))
    h.append(recuadro("importante", "Descarga el video el mismo día.",
                      "Claude trabaja en un computador en internet que se limpia después "
                      "de un tiempo. La conversación queda, pero el archivo puede borrarse."))
    h.append(recuadro("distinto", "Si no encuentras el botón Descargar:",
                      "Escribe a Claude: <b>«¿Cómo descargo el video?»</b>. "
                      "Claude te lo explica."))
    h.append(recuadro("importante", "Para publicar en las redes de SpectrumPro:",
                      "Muestra tu video a un adulto del equipo antes. Juntos deciden dónde publicarlo."))
    h.append(PageBreak())

    # ------------------------------------------------------------ si algo sale distinto
    h.append(Parte("Ayuda", "Si algo sale distinto", MORADO))
    h.append(Spacer(1, 12))
    h.append(P("Busca lo que te pasa en la columna de la izquierda:"))
    h.append(tabla(["Lo que pasa", "Lo que puedo hacer"], [
        ["Claude dice que no puede hacer algo.",
         "Escribo: «¿Qué puedes hacer en vez de eso?»"],
        ["Aparece un mensaje de error.",
         "Escribo: «Hubo un error. ¿Puedes intentarlo otra vez?»"],
        ["El video no se abre en mi celular.",
         "Escribo: «Guárdalo en un MP4 que funcione en celulares.»"],
        ["Claude tarda más de 15 minutos.",
         "Hago una pausa. Después escribo: «¿Cómo vas?»"],
        ["El video no se parece a lo que imaginé.",
         "Explico <b>una sola diferencia</b> a la vez. Por ejemplo: «El fondo es rosado, "
         "yo quería celeste.»"],
        ["Claude habla de GitHub, ramas o código.",
         "Escribo: «Solo quiero el video. No cambies nada del repositorio.»"],
        ["No encuentro un botón.",
         "Pido ayuda a un adulto y le muestro esta página del manual."],
        ["Siento frustración o cansancio.",
         "Paro. Sigo mi plan de pausas (página 3). Puedo seguir otro día."],
    ], [2.6 * inch, UTIL - 2.6 * inch], color=MORADO))
    h.append(Spacer(1, 8))
    h.append(recuadro("calma", "Pedir ayuda es parte de aprender.",
                      "Las personas que hacen videos de trabajo también piden ayuda todo el tiempo."))
    h.append(PageBreak())

    # ------------------------------------------------------------ reglas
    h.append(Parte("Ayuda", "Reglas para cuidarnos", AMARILLO, oscuro=True))
    h.append(Spacer(1, 12))
    h.append(pasos([
        "<b>No escribo</b> en el chat mi contraseña, mi RUT, mi dirección ni mi teléfono.",
        "Uso fotos y videos de <b>otras personas</b> solo si me dieron permiso.",
        "No uso música ni videos de internet si no tengo permiso.",
        "Claude a veces se equivoca. <b>Reviso</b> que los textos del video estén bien escritos.",
        "Antes de publicar en las redes de SpectrumPro, le muestro el video a un adulto del equipo.",
        "Si algo me incomoda o no entiendo algo, paro y hablo con un adulto.",
    ], AMARILLO))
    h.append(Spacer(1, 10))
    h.append(recuadro("calma", "Estas reglas son las mismas para todo el equipo.",
                      "También las siguen las personas adultas de SpectrumPro."))
    h.append(PageBreak())

    # ------------------------------------------------------------ hoja de pedido
    h.append(Parte("Hoja para fotocopiar", "Mi pedido para Claude", ROSADO))
    h.append(Spacer(1, 10))
    h.append(P("Llena esta hoja antes de escribirle a Claude. Después copia cada línea.",
               cuerpo_chico))
    for etiqueta, n in [("Tema: de qué trata mi video", 2),
                        ("Duración (segundos)", 1),
                        ("Forma: vertical, horizontal o cuadrado", 1),
                        ("Textos, en orden (palabras exactas)", 3),
                        ("Colores", 1),
                        ("Archivos que adjunto y en qué orden", 2),
                        ("Sonido", 1)]:
        h.append(P(f"<b>{etiqueta}:</b>", ParagraphStyle("et", parent=celda, spaceBefore=6)))
        h.append(Lineas(n, 24))
    h.append(Spacer(1, 8))
    h.append(P("<b>Siempre termino con:</b> «Guárdalo en MP4 y muéstramelo cuando esté listo. "
               "Solo quiero el video: no cambies nada más del repositorio.»", cuerpo_chico))
    h.append(PageBreak())

    # ------------------------------------------------------------ registro
    h.append(Parte("Hoja para fotocopiar", "Mis videos", VERDE))
    h.append(Spacer(1, 12))
    h.append(P("Cada vez que termines un video, anótalo aquí."))
    h.append(tabla(["Fecha", "Nombre del video", "Algo que aprendí", "✓"],
                   [["", "", "", ""] for _ in range(9)],
                   [1.05 * inch, 2.15 * inch, UTIL - 1.05 * inch - 2.15 * inch - 0.45 * inch,
                    0.45 * inch], color=CELESTE, alto_fila=46))
    h.append(Spacer(1, 10))
    h.append(recuadro("calma", "Cada video te enseña algo nuevo.",
                      "No importa si es corto o simple. Lo importante es que es tuyo."))
    h.append(PageBreak())

    # ------------------------------------------------------------ resumen
    h.append(Parte("Resumen", "Los 8 pasos en una página", GRAFITO))
    h.append(Spacer(1, 12))
    h.append(P("Cuando ya conozcas el manual, puedes usar solo esta página.", cuerpo_chico))
    h.append(pasos([
        "<b>Abro Claude:</b> claude.ai/code, repositorio SpectrumPro. (Parte 1)",
        "<b>Preparo mi idea</b> con las 8 preguntas. (Parte 2)",
        "<b>Escribo mi pedido</b> en la hoja de la página 18. (Parte 3)",
        "<b>Adjunto</b> mis fotos o videos, si uso. (Parte 4)",
        "<b>Envío y espero</b> con calma, de 1 a 10 minutos. (Parte 5)",
        "<b>Miro mi video</b> dos veces y anoto. (Parte 6)",
        "<b>Pido cambios</b>, uno o dos a la vez. (Parte 7)",
        "<b>Descargo y guardo</b> el video el mismo día. (Parte 8)",
    ], GRAFITO))
    h.append(Spacer(1, 10))
    h.append(recuadro("pausa", "Recuerda:",
                      "Puedes parar después de cualquier paso. Claude espera."))
    return h


def construir():
    doc = SimpleDocTemplate(
        SALIDA, pagesize=letter,
        leftMargin=MARGEN, rightMargin=MARGEN,
        topMargin=0.7 * inch, bottomMargin=0.8 * inch,
        title="Hago mis videos con Claude",
        author="SpectrumPro",
        subject="Manual paso a paso para hacer videos con Claude",
    )
    doc.build(contenido(), onFirstPage=portada, canvasmaker=CanvasNumerado)
    print("Listo:", SALIDA)


if __name__ == "__main__":
    construir()
