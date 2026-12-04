// Genera las páginas estáticas de Revisteros, la revista audiovisual juvenil (spectrumpro.cl/revisteros).
//   /revisteros                     → el revistero: todos los tomos, del más nuevo al más antiguo
//   /revisteros/tomo-<n>            → el tomo como revista: portada, sumario con páginas, editorial y secciones
//   /revisteros/tomo-<n>/<artículo> → cada artículo, con sus páginas dentro del tomo
//
// El contenido se edita en la plataforma del equipo (gestionspectrumpro.cl, sección «Revisteros») y se
// guarda en Supabase (tabla revista_tomos). El sitio muestra al instante lo editado: /revisteros/revisteros.js
// vuelve a pintar la página en el navegador. Estas páginas estáticas son la versión que lee Google y la que
// se ve si Supabase no responde; conviene regenerarlas de vez en cuando con lo publicado en la plataforma.
//
// Uso:
//   node herramientas/revisteros.mjs              usa sitio-web/revisteros/datos/tomo-<n>.json
//   node herramientas/revisteros.mjs --supabase   antes trae de Supabase los tomos publicados y actualiza esos JSON
//
// Las páginas se arman con sitio-web/revisteros/revista.js (el mismo archivo que usa el navegador).
// Cabecera y pie se copian de sitio-web/psicologia.html, así la revista se ve igual que el resto del sitio.
import { readFileSync, writeFileSync, mkdirSync, readdirSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..');
const SITIO = join(RAIZ, 'sitio-web');
const SALIDA = join(SITIO, 'revisteros');
const DATOS = join(SALIDA, 'datos');
const Revista = createRequire(import.meta.url)(join(SALIDA, 'revista.js'));
const { esc, DOMINIO } = Revista;

/* ---------- Traer lo publicado en la plataforma ---------- */
if (process.argv.includes('--supabase')) {
  const cfg = readFileSync(join(SITIO, 'config.js'), 'utf8');
  const url = (cfg.match(/supabaseUrl:\s*'([^']+)'/) || [])[1], clave = (cfg.match(/supabaseAnonKey:\s*'([^']+)'/) || [])[1];
  if (!url || !clave) { console.error('Falta la configuración de Supabase en sitio-web/config.js'); process.exit(1); }
  const r = await fetch(url.replace(/\/$/, '') + '/rest/v1/rpc/revista_publica', { method: 'POST', headers: { apikey: clave, 'Content-Type': 'application/json' }, body: '{}' });
  if (!r.ok) { console.error('Supabase respondió', r.status, await r.text()); process.exit(1); }
  for (const f of await r.json()) {
    const archivo = join(DATOS, `tomo-${f.tomo}.json`);
    if (f.visible && f.datos) { writeFileSync(archivo, JSON.stringify({ ...f.datos, tomo: f.tomo }, null, 1) + '\n'); console.log(`Tomo ${f.tomo}: traído de la plataforma.`); }
    else { rmSync(archivo, { force: true }); console.log(`Tomo ${f.tomo}: oculto en la plataforma, no se publica.`); }
  }
}

const DATOS_TOMOS = readdirSync(DATOS).filter(f => /^tomo-\d+\.json$/.test(f)).map(f => JSON.parse(readFileSync(join(DATOS, f), 'utf8')));
const TOMOS = Revista.ordenar(DATOS_TOMOS.map(Revista.armar));

const base = readFileSync(join(SITIO, 'psicologia.html'), 'utf8');
const cabecera = base.slice(base.indexOf('<a class="saltar"'), base.indexOf('</header>') + 9);
const pie = base.slice(base.indexOf('<footer class="pie-sitio">'), base.indexOf('</footer>') + 9);
const estaticos = TOMOS.map(t => t.tomo).join(',');

function documento(p, { indexar = true, plantilla = false } = {}) {
  const url = DOMINIO + p.ruta;
  return `<!doctype html>
<html lang="es-CL">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(p.titulo)}</title>
<meta name="description" content="${esc(p.descripcion)}">
${indexar ? '' : '<meta name="robots" content="noindex">\n'}<meta name="theme-color" content="#fbf7ef">
<link rel="canonical" href="${url}">
<meta property="og:type" content="${p.tipo}">
<meta property="og:site_name" content="SpectrumPro">
<meta property="og:locale" content="es_CL">
<meta property="og:url" content="${url}">
<meta property="og:title" content="${esc(p.titulo)}">
<meta property="og:description" content="${esc(p.descripcion)}">
<meta property="og:image" content="${esc(p.imagen)}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/assets/logo.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/assets/icono-192.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo+Black&family=Inter:wght@400;500;600;700&display=swap">
<link rel="stylesheet" href="/sitio/sitio.css">
<link rel="stylesheet" href="/revisteros/revisteros.css">
${p.ld ? `<script type="application/ld+json">
${JSON.stringify(p.ld, null, 1)}
</script>\n` : ''}</head>
<body class="${p.clase}" data-pagina="revisteros" data-huella="${plantilla ? '' : Revista.huella(p.main)}" data-estaticos="${estaticos}"${plantilla ? ' data-plantilla' : ''}${p.estilo ? ` style="${p.estilo}"` : ''}>
${cabecera}
<main id="contenido">${p.main}</main>
${pie}
<script src="/config.js"></script>
<script src="/sitio/contenido.js"></script>
<script src="/sitio/sitio.js"></script>
<script src="/revisteros/revista.js"></script>
<script src="/revisteros/revisteros.js"></script>
</body>
</html>
`;
}

/* ---------- Escribir ---------- */
mkdirSync(SALIDA, { recursive: true });
// Borra las páginas generadas antes (tomos y artículos) para que no queden huérfanas.
for (const f of readdirSync(SALIDA, { withFileTypes: true })) {
  if (f.isFile() && f.name.endsWith('.html')) rmSync(join(SALIDA, f.name));
  if (f.isDirectory() && /^tomo-\d+$/.test(f.name)) rmSync(join(SALIDA, f.name), { recursive: true });
}
// Índice de los tomos que traen datos en el sitio (lo usan la plataforma y revisteros.js).
writeFileSync(join(DATOS, 'indice.json'), JSON.stringify(TOMOS.map(t => t.tomo)) + '\n');
writeFileSync(join(SALIDA, 'index.html'), documento(Revista.paginaRevistero(TOMOS)));
for (const T of TOMOS) {
  const dir = join(SALIDA, `tomo-${T.tomo}`);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'index.html'), documento(Revista.paginaTomo(T, TOMOS)));
  for (const a of T.orden) writeFileSync(join(dir, `${a.slug}.html`), documento(Revista.paginaArticulo(T, a.slug)));
}
// Plantilla para los tomos y artículos que se crean en la plataforma y aún no tienen página estática:
// Vercel la sirve en su dirección (ver «rewrites» en vercel.json) y revisteros.js la pinta con los datos de Supabase.
writeFileSync(join(SALIDA, 'plantilla.html'), documento({ titulo: 'Revisteros · Revista audiovisual juvenil · SpectrumPro', descripcion: 'Revisteros, la revista audiovisual juvenil de SpectrumPro.',
  ruta: '/revisteros', imagen: DOMINIO + Revista.AVE, tipo: 'website', clase: 'p-revisteros rv-pag-revistero', estilo: '',
  main: `\n<section class="cabeza"><div class="wrap"><div class="caja"><div><p class="eyebrow">Revisteros</p><h1>Abriendo la revista…</h1><p class="intro">Un momento, estamos buscando esta página.</p></div></div></div></section>\n` },
  { indexar: false, plantilla: true }));

// Mapa del sitio: reemplaza las entradas de la revista.
const mapaRuta = join(SITIO, 'sitemap.xml');
const hoy = new Date().toISOString().slice(0, 10);
let mapa = readFileSync(mapaRuta, 'utf8').split('\n').filter(l => !l.includes('/revisteros')).join('\n');
const entradas = [`  <url><loc>${DOMINIO}/revisteros</loc><lastmod>${hoy}</lastmod><priority>0.7</priority></url>`,
  ...TOMOS.flatMap(T => [`  <url><loc>${DOMINIO}${T.ruta}</loc><lastmod>${hoy}</lastmod><priority>0.7</priority></url>`,
    ...T.orden.map(a => `  <url><loc>${DOMINIO}${a.ruta}</loc><lastmod>${hoy}</lastmod><priority>0.5</priority></url>`)])];
mapa = mapa.replace('</urlset>', entradas.join('\n') + '\n</urlset>');
writeFileSync(mapaRuta, mapa);

// vercel.json: los enlaces antiguos del Tomo 4 (/revisteros/<artículo>) llevan a su dirección dentro del tomo,
// y los tomos o artículos sin página estática se sirven con la plantilla.
const vercelRuta = join(SITIO, 'vercel.json');
const vercel = JSON.parse(readFileSync(vercelRuta, 'utf8'));
const T4 = TOMOS.find(t => t.tomo === 4);
vercel.redirects = vercel.redirects.filter(r => !/^\/revisteros\/[^/]+\/?$/.test(r.source) || /^\/revisteros\/tomo-/.test(r.source));
if (T4) for (const a of T4.orden) for (const s of [`/revisteros/${a.slug}`, `/revisteros/${a.slug}/`])
  vercel.redirects.push({ source: s, destination: a.ruta, permanent: true });
vercel.rewrites = [...(vercel.rewrites || []).filter(r => !r.source.startsWith('/revisteros/')),
  { source: '/revisteros/tomo-:n', destination: '/revisteros/plantilla' },
  { source: '/revisteros/tomo-:n/:articulo', destination: '/revisteros/plantilla' }];
writeFileSync(vercelRuta, JSON.stringify(vercel, null, 2) + '\n');

console.log(TOMOS.map(T => `Tomo ${T.tomo}: ${T.orden.length} artículos, ${T.paginas} páginas`).join(' · ') + ' · revistero generado.');
