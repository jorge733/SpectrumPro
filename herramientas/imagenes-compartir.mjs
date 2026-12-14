// Imágenes para compartir de Revisteros (1200 × 630, JPG): la tarjeta que aparece al pegar el enlace de un
// artículo o de un tomo en WhatsApp, Facebook, X, LinkedIn, Telegram o un correo.
// Las páginas usaban la foto WebP del artículo, que algunas aplicaciones no muestran; esta tarjeta en JPG se ve en todas
// y lleva el título, la sección, el autor y la marca de la revista.
//
// La usa herramientas/revisteros.mjs al generar las páginas. Se escriben en sitio-web/revisteros/img/compartir/
// y solo se vuelven a hacer cuando cambia algo de lo que muestran (ver huellas.json en esa carpeta).
// Necesita sharp: `npm ci --prefix herramientas` (la acción de GitHub lo instala sola).
// Fuentes: herramientas/fuentes/ (Archivo Black e Inter, licencia OFL), las mismas del sitio.
import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync, rmSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..');
const SITIO = join(RAIZ, 'sitio-web');
const CARPETA = join(SITIO, 'revisteros', 'img', 'compartir');
const HUELLAS = join(CARPETA, 'huellas.json');
const FUENTES = join(RAIZ, 'herramientas', 'fuentes');
const TITULAR = join(FUENTES, 'ArchivoBlack-Regular.ttf');
const TEXTO = join(FUENTES, 'Inter.ttf');
const DISENO = 1; // súbelo al cambiar el diseño, así se rehacen todas
export const ANCHO = 1200, ALTO = 630;

const PAPEL = '#fbf7ef', TINTA = '#17151f', SUAVE = '#5d5a68';
// Los colores de las secciones, en el mismo orden que COLORES en revista.js (--c5, --c4, --c3, --c2, --c1, --c6).
const COLORES = ['#635cc7', '#31b4e7', '#00bc70', '#fadd41', '#f8384b', '#e65ebe'];
const AVE = '/revisteros/img/pajaro-revisteros.webp';

const xml = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' }[c]));
// Texto oscuro o blanco según qué se lea mejor sobre el color.
const sobre = hex => { const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)); return (r * 299 + g * 587 + b * 114) / 1000 > 150 ? TINTA : '#ffffff'; };

let sharp = null;
/** Carga sharp; si no está instalado devuelve false y las páginas siguen con las imágenes que ya existan. */
export async function disponible() {
  if (sharp) return true;
  try { sharp = (await import('sharp')).default; return true; } catch { return false; }
}

/** Ruta pública de la imagen de una página (/revisteros/tomo-4/chespirito → /revisteros/img/compartir/tomo-4/chespirito.jpg). */
export const rutaImagen = ruta => '/revisteros/img/compartir/' + (ruta.replace(/^\/revisteros\/?/, '') || 'revisteros') + '.jpg';
const archivoDe = ruta => join(SITIO, rutaImagen(ruta));

async function leerImagen(src) {
  if (!src) return null;
  try {
    if (/^https?:/.test(src)) { const r = await fetch(src); return r.ok ? Buffer.from(await r.arrayBuffer()) : null; }
    const f = join(SITIO, decodeURI(src.split('?')[0]));
    return existsSync(f) ? readFileSync(f) : null;
  } catch { return null; }
}

// Texto con las fuentes del sitio. Devuelve { input, width, height }.
async function texto(markup, { fuente, tam, ancho, color = TINTA, interlineado = 0 }) {
  const { data, info } = await sharp({ text: { text: `<span foreground="${color}">${markup}</span>`, font: `${fuente === TITULAR ? 'Archivo Black,' : 'Inter'} ${tam}`, // la coma: «Black» es parte del nombre, no el grosor
    fontfile: fuente, width: ancho, dpi: 72, rgba: true, wrap: 'word', spacing: interlineado } }).png().toBuffer({ resolveWithObject: true });
  return { input: data, width: info.width, height: info.height };
}
// El titular más grande que cabe en el cuadro.
async function titular(t, ancho, alto, { max = 70, min = 34, color = TINTA } = {}) {
  for (let tam = max; tam >= min; tam -= 4) {
    const r = await texto(xml(t), { fuente: TITULAR, tam, ancho, color, interlineado: Math.round(tam * -0.12) });
    if (r.height <= alto && r.width <= ancho) return r;
  }
  return texto(xml(t), { fuente: TITULAR, tam: min, ancho, color });
}
// Una foto recortada para llenar el cuadro, con borde de tinta y esquinas redondeadas, como las del sitio.
async function foto(buf, w, h, radio = 30, borde = 6) {
  const base = await sharp(buf).resize(w - borde * 2, h - borde * 2, { fit: 'cover', position: 'attention' }).toBuffer();
  const mascara = Buffer.from(`<svg width="${w - borde * 2}" height="${h - borde * 2}"><rect width="100%" height="100%" rx="${radio - borde}" fill="#fff"/></svg>`);
  const recortada = await sharp(base).composite([{ input: mascara, blend: 'dest-in' }]).png().toBuffer();
  const marco = Buffer.from(`<svg width="${w}" height="${h}"><rect width="100%" height="100%" rx="${radio}" fill="${TINTA}"/></svg>`);
  return sharp(marco).composite([{ input: recortada, left: borde, top: borde }]).png().toBuffer();
}

/* Tarjeta:
   ┌──────────────────────────────────┬────────────┐
   │ REVISTEROS · TOMO 4  ● Sección    │            │
   │ Titular grande                    │    foto    │
   │ Por Autor                         │  (girada)  │
   │ [ave] spectrumpro.cl/revisteros   │            │
   └──────────────────────────────────┴────────────┘  sobre una franja del color de la sección */
async function tarjeta({ antetitulo, etiqueta, color, titulo, pie, imagen }) {
  const capas = [];
  const fondo = Buffer.from(`<svg width="${ANCHO}" height="${ALTO}" xmlns="http://www.w3.org/2000/svg">
  <rect width="100%" height="100%" fill="${PAPEL}"/>
  <rect x="${ANCHO - 400}" y="0" width="400" height="${ALTO}" fill="${color}"/>
  <rect x="0" y="0" width="${ANCHO}" height="14" fill="${color}"/>
</svg>`);
  const X = 64, ANCHO_TXT = 600;
  // Antetítulo y etiqueta de la sección (píldora del color de la sección).
  const ante = await texto(`<b>${xml(antetitulo.toUpperCase())}</b>`, { fuente: TEXTO, tam: 22, ancho: ANCHO_TXT, color: SUAVE });
  capas.push({ ...ante, left: X, top: 62 });
  let y = 62 + ante.height + 22;
  if (etiqueta) {
    const et = await texto(`<b>${xml(etiqueta)}</b>`, { fuente: TEXTO, tam: 24, ancho: ANCHO_TXT - 44, color: sobre(color) });
    const pw = Math.min(et.width + 44, ANCHO_TXT), ph = et.height + 20;
    capas.push({ input: Buffer.from(`<svg width="${pw}" height="${ph}"><rect width="100%" height="100%" rx="${ph / 2}" fill="${color}" stroke="${TINTA}" stroke-width="3"/></svg>`), left: X, top: y });
    capas.push({ input: et.input, left: X + 22, top: y + 10 });
    y += ph + 26;
  }
  // Pie: ave y dirección, abajo a la izquierda.
  const ave = await leerImagen(AVE);
  const ALTO_PIE = 72, yPie = ALTO - 56 - ALTO_PIE;
  let xPie = X;
  if (ave) { const a = await sharp(ave).resize({ height: ALTO_PIE }).png().toBuffer({ resolveWithObject: true }); capas.push({ input: a.data, left: X, top: yPie }); xPie += a.info.width + 18; }
  const dir = await texto('<b>spectrumpro.cl</b>/revisteros', { fuente: TEXTO, tam: 26, ancho: 520, color: TINTA });
  capas.push({ ...dir, left: xPie, top: yPie + Math.round((ALTO_PIE - dir.height) / 2) });
  // Autor o bajada, encima del pie.
  let yFirma = yPie - 30;
  if (pie) { const f = await texto(xml(pie), { fuente: TEXTO, tam: 28, ancho: ANCHO_TXT, color: TINTA }); yFirma -= f.height; capas.push({ ...f, left: X, top: yFirma }); yFirma -= 26; }
  // Titular: ocupa el espacio que queda, centrado en alto.
  const libre = Math.max(80, yFirma - y), t = await titular(titulo, ANCHO_TXT, libre, { max: 82 });
  capas.push({ ...t, left: X, top: y + Math.max(0, Math.round((libre - t.height) / 2)) });
  // Foto girada sobre la franja de color.
  const buf = await leerImagen(imagen) || ave;
  if (buf) {
    const f = await foto(buf, 400, 500);
    const girada = await sharp(f).rotate(-4, { background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer({ resolveWithObject: true });
    // Sombra dura del color de tinta, como .rv-autor img (box-shadow 8px 8px 0).
    const sombra = await sharp(girada.data).ensureAlpha().linear([0, 0, 0, 1], [0x17, 0x15, 0x1f, 0]).png().toBuffer();
    const left = ANCHO - 460 + Math.round((400 - girada.info.width) / 2), top = Math.round((ALTO - girada.info.height) / 2);
    capas.push({ input: sombra, left: left + 12, top: top + 12 }, { input: girada.data, left, top });
  }
  return sharp(fondo).composite(capas).flatten({ background: PAPEL }).jpeg({ quality: 84, mozjpeg: true, chromaSubsampling: '4:4:4' }).toBuffer();
}

/** Datos de la tarjeta de cada página: artículos, tomos y el revistero (usa la del último tomo). */
export function tarjetas(TOMOS, autorDe = (T, a) => T.autor(a.autor).nombre) {
  const lista = [];
  for (const T of TOMOS) {
    const color = /^#[0-9a-f]{6}$/i.test(T.portada.color || '') ? T.portada.color : COLORES[0];
    const tomo = { ruta: T.ruta, alt: `Revisteros Tomo ${T.tomo}`, datos: { antetitulo: `Revisteros · Tomo ${T.tomo}${T.anio ? ' · ' + T.anio : ''}`, etiqueta: 'La revista audiovisual juvenil',
      color, titulo: T.editorial.titulo || `Revisteros Tomo ${T.tomo}`, pie: `${T.orden.length} artículos escritos por jóvenes de SpectrumPro`, imagen: (T.portada.imagen || {}).src } };
    lista.push(tomo);
    for (const a of T.orden) {
      const portada = (a.bloques || []).find(b => b.t === 'img' && b.src);
      lista.push({ ruta: a.ruta, alt: `${a.titulo} · Revisteros Tomo ${T.tomo}`, datos: { antetitulo: `Revisteros · Tomo ${T.tomo}`, etiqueta: a.sec.titulo,
        color: COLORES[(a.sec.n - 1) % COLORES.length], titulo: a.titulo, pie: `Por ${autorDe(T, a)}`, imagen: portada && portada.src } });
    }
  }
  if (TOMOS[0]) lista.push({ ruta: '/revisteros', alt: 'Revisteros, la revista audiovisual juvenil de SpectrumPro', datos: { ...lista.find(x => x.ruta === TOMOS[0].ruta).datos,
    antetitulo: 'Revisteros · SpectrumPro', titulo: 'Revisteros, la revista audiovisual juvenil', pie: 'Cine, series y videojuegos, escritos por jóvenes' } });
  return lista;
}

/** Escribe las imágenes que faltan o cambiaron y borra las que ya no se usan.
    Devuelve un Map ruta de la página → { src, w, h, alt } con las imágenes que existen. */
export async function generar(lista) {
  const hay = await disponible();
  if (hay) mkdirSync(CARPETA, { recursive: true });
  if (!hay) console.warn('Falta sharp (npm ci --prefix herramientas): no se rehacen las imágenes para compartir; se usan las que ya existen.');
  const huellas = existsSync(HUELLAS) ? JSON.parse(readFileSync(HUELLAS, 'utf8')) : {};
  const nuevas = {}, salida = new Map();
  let hechas = 0;
  for (const { ruta, alt, datos } of lista) {
    const archivo = archivoDe(ruta), clave = rutaImagen(ruta);
    const local = datos.imagen && !/^https?:/.test(datos.imagen) ? join(SITIO, decodeURI(datos.imagen)) : null;
    const h = createHash('sha1').update(JSON.stringify([DISENO, datos, local && existsSync(local) ? statSync(local).size : 0])).digest('hex').slice(0, 12);
    if (hay && (huellas[clave] !== h || !existsSync(archivo))) {
      try {
        mkdirSync(dirname(archivo), { recursive: true });
        writeFileSync(archivo, await tarjeta(datos));
        hechas++;
      } catch (e) { console.warn(`No se pudo hacer la imagen de ${ruta}:`, e.message); continue; }
    }
    if (existsSync(archivo)) { nuevas[clave] = hay ? h : huellas[clave]; salida.set(ruta, { src: clave, w: ANCHO, h: ALTO, alt }); }
  }
  if (hay) {
    // Las de páginas que ya no existen.
    for (const f of readdirSync(CARPETA, { recursive: true })) {
      const rel = '/revisteros/img/compartir/' + String(f).replace(/\\/g, '/');
      if (rel.endsWith('.jpg') && !nuevas[rel]) rmSync(join(CARPETA, String(f)));
    }
    writeFileSync(HUELLAS, JSON.stringify(Object.fromEntries(Object.entries(nuevas).sort()), null, 1) + '\n');
  }
  console.log(`Imágenes para compartir: ${salida.size} (${hechas} nuevas o cambiadas).`);
  return salida;
}
