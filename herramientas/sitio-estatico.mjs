// Deja escritas en el HTML del sitio público las listas que se editan en la plataforma
// (talleres, equipo, producciones, servicios, clientes, recursos, episodios, Cine Club…)
// y los bloques de párrafos (<div data-texto>: misión, visión, propósito, textos de Formación…).
//
// En el navegador, sitio-web/sitio/sitio.js las pinta con JavaScript dentro de cada [data-lista].
// Si el HTML trae esos contenedores vacíos, Google tiene que ejecutar JavaScript para ver el contenido
// (lo hace, pero tarde y no siempre) y otros buscadores y vistas previas no lo ven nunca. Con este
// comando el HTML ya trae el contenido; al cargar, sitio.js lo reemplaza igual con lo más reciente.
//
// Uso:
//   node herramientas/sitio-estatico.mjs              usa el respaldo sitio-web/sitio/contenido.js
//   node herramientas/sitio-estatico.mjs --supabase   usa lo publicado en la plataforma (Supabase)
//
// .github/workflows/revisteros.yml lo corre con --supabase cada pocas horas y sube lo que cambió.
// Las plantillas son las mismas de sitio.js (se leen de ese archivo), así que el HTML queda igual
// al que pinta el navegador.
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const SITIO = join(dirname(fileURLToPath(import.meta.url)), '..', 'sitio-web');
const PAGINAS = ['index.html', 'nosotros.html', 'formacion.html', 'mentorias.html', 'arte-y-apoyo.html', 'psicologia.html',
  'productora.html', 'tienda/index.html', 'comunidad.html', 'colabora.html', 'contacto.html', 'monty.html'];

/* ---------- Plantillas de sitio.js ---------- */
const codigo = readFileSync(join(SITIO, 'sitio', 'sitio.js'), 'utf8');
const desde = codigo.indexOf('  const esc ='), hasta = codigo.indexOf('  /* ---------- Pintar ---------- */');
if (desde < 0 || hasta < 0 || !codigo.includes('function htmlLista(')) { console.error('sitio.js cambió: no encuentro las plantillas ni htmlLista.'); process.exit(1); }
const { htmlLista, parrafos } = vm.runInNewContext(`${codigo.slice(desde, hasta)}\n({ htmlLista, parrafos })`, {});

/* ---------- Contenido ---------- */
const ctx = { window: {} };
vm.runInNewContext(readFileSync(join(SITIO, 'sitio', 'contenido.js'), 'utf8'), ctx);
const RESPALDO = ctx.window.SITIO_RESPALDO || { textos: {}, elementos: [] };
let datos = RESPALDO;

if (process.argv.includes('--supabase')) {
  const cfg = readFileSync(join(SITIO, 'config.js'), 'utf8');
  const url = (cfg.match(/supabaseUrl:\s*'([^']+)'/) || [])[1], clave = (cfg.match(/supabaseAnonKey:\s*'([^']+)'/) || [])[1];
  if (!url || !clave) { console.error('Falta la configuración de Supabase en sitio-web/config.js'); process.exit(1); }
  const base = url.replace(/\/$/, '') + '/rest/v1/', h = { headers: { apikey: clave } };
  const [rt, re] = await Promise.all([
    fetch(base + 'sitio_textos?select=clave,valor', h),
    fetch(base + 'sitio_elementos?select=tipo,titulo,subtitulo,texto,lista,nota,imagen,enlace,orden&visible=eq.true&order=tipo.asc,orden.asc', h),
  ]);
  if (!rt.ok || !re.ok) { console.error('Supabase respondió', rt.status, re.status); process.exit(1); }
  const textos = {};
  for (const f of await rt.json()) textos[f.clave] = f.valor;
  const elementos = await re.json();
  if (elementos.length || Object.keys(textos).length) {
    // Igual que sitio.js: mientras falte la migración de alguna lista, esa lista sale del respaldo.
    if (Number(textos.version_contenido || 0) < 4) {
      const hay = new Set(elementos.map(x => x.tipo));
      elementos.push(...RESPALDO.elementos.filter(x => !hay.has(x.tipo)));
    }
    datos = { textos, elementos };
  } else console.warn('Supabase no tiene contenido del sitio; se usa el respaldo.');
}

const porTipo = {};
for (const x of [...(datos.elementos || [])].sort((a, b) => a.orden - b.orden)) (porTipo[x.tipo] ??= []).push(x);

/* ---------- Escribir cada página ---------- */
const atributo = (tag, n) => (tag.match(new RegExp(`\\s${n}="([^"]*)"`)) || [])[1];

// Textos largos (<div data-texto>, en párrafos): lo editado en la plataforma o, si no, el respaldo.
const textos = { ...RESPALDO.textos, ...(datos.textos || {}) };

// Fin (después de la etiqueta de cierre) del elemento que abre en `inicio` con la etiqueta `nombre`.
function cierreDe(html, nombre, inicio) {
  const abre = new RegExp(`<${nombre}\\b`, 'g'), cierra = `</${nombre}>`;
  let prof = 1, i = inicio;
  while (prof > 0) {
    const c = html.indexOf(cierra, i);
    if (c < 0) throw new Error(`Sin cierre para <${nombre}> en la posición ${inicio}`);
    abre.lastIndex = i;
    const a = abre.exec(html);
    if (a && a.index < c) { prof++; i = a.index + 1; } else { prof--; i = c + cierra.length; }
  }
  return i;
}

// Igual que sitio.js: una caja [data-si-hay] se oculta si su lista quedó vacía.
function ocultarVacias(html) {
  return html.replace(/<([a-z][a-z0-9]*)\b[^>]*\sdata-si-hay\b[^>]*>/g, (tag, nombre, pos) => {
    const dentro = html.slice(pos + tag.length, cierreDe(html, nombre, pos + tag.length));
    // La primera lista de la caja (las cajas del sitio tienen una lista propia; una caja interior tiene la suya).
    const lista = dentro.match(/<([a-z][a-z0-9]*)\b[^>]*\sdata-lista="[^"]*"[^>]*>/);
    if (!lista) return tag;
    const ini = lista.index + lista[0].length;
    const vacia = !dentro.slice(ini, cierreDe(dentro, lista[1], ini)).replace(/<\/[a-z0-9]+>$/, '').trim();
    const sin = tag.replace(/\shidden(?=[\s>])/, '');
    return vacia ? sin.replace(/>$/, ' hidden>') : sin;
  });
}

// Reemplaza el contenido de cada elemento con data-lista y de cada <div data-texto> de párrafos
// (busca su etiqueta de cierre contando anidamientos).
function rellenar(html) {
  let salida = '', pos = 0, n = 0;
  const re = /<([a-z][a-z0-9]*)\b[^>]*\sdata-(?:lista="[^"]*"|texto="[a-z0-9_]+")[^>]*>/g;
  let m;
  while ((m = re.exec(html))) {
    const nombre = m[1], tag = m[0], inicio = m.index + tag.length;
    const fin = cierreDe(html, nombre, inicio) - `</${nombre}>`.length;
    let dentro;
    if (atributo(tag, 'data-lista')) dentro = htmlLista(atributo(tag, 'data-lista'), porTipo, atributo(tag, 'data-filtro'), atributo(tag, 'data-max')).html;
    else {
      // Solo bloques de párrafos: los títulos, botones y líneas ya traen su texto original en el HTML.
      const k = atributo(tag, 'data-texto');
      if (nombre !== 'div' || atributo(tag, 'data-formato')) { re.lastIndex = inicio; continue; }
      dentro = parrafos(textos[k] ?? '');
    }
    salida += html.slice(pos, inicio) + dentro;
    pos = fin;
    re.lastIndex = fin;
    n++;
  }
  return { html: ocultarVacias(salida + html.slice(pos)), n };
}

const hoy = new Date().toISOString().slice(0, 10);
const cambiadas = [];
for (const p of PAGINAS) {
  const archivo = join(SITIO, p);
  const antes = readFileSync(archivo, 'utf8');
  const { html, n } = rellenar(antes);
  if (!n) continue;
  if (html !== antes) { writeFileSync(archivo, html); cambiadas.push(p); console.log(`${p}: ${n} bloque(s) escritos.`); }
  else console.log(`${p}: sin cambios.`);
}

// Mapa del sitio: la fecha de una página cambia solo si su contenido cambió (así Google sabe qué volver a leer).
if (cambiadas.length) {
  const archivo = join(SITIO, 'sitemap.xml');
  let mapa = readFileSync(archivo, 'utf8');
  for (const p of cambiadas) {
    const ruta = p === 'index.html' ? '' : p.replace(/(\/index)?\.html$/, '');
    mapa = mapa.replace(new RegExp(`(<loc>https://spectrumpro\\.cl/${ruta}</loc><lastmod>)[^<]*`), `$1${hoy}`);
  }
  writeFileSync(archivo, mapa);
}
