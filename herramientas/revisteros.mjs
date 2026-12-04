// Genera Revisteros, la revista audiovisual juvenil, dentro del sitio público (spectrumpro.cl/revisteros).
// Cada tomo es un archivo herramientas/revisteros/tomo-<n>.json. Imágenes: sitio-web/revisteros/img/
//   /revisteros                    → el revistero: todos los tomos, del más nuevo al más antiguo
//   /revisteros/tomo-<n>           → el tomo como revista: portada, sumario con páginas, editorial y secciones
//   /revisteros/tomo-<n>/<artículo> → cada artículo, con su página dentro del tomo
// Cabecera y pie se copian de sitio-web/psicologia.html, así la revista se ve igual que el resto del sitio.
// Uso: node herramientas/revisteros.mjs
import { readFileSync, writeFileSync, mkdirSync, readdirSync, rmSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..');
const SITIO = join(RAIZ, 'sitio-web');
const DATOS = join(RAIZ, 'herramientas/revisteros');
const SALIDA = join(SITIO, 'revisteros');
const DOMINIO = 'https://spectrumpro.cl';

const TOMOS = readdirSync(DATOS).filter(f => /^tomo-\d+\.json$/.test(f))
  .map(f => JSON.parse(readFileSync(join(DATOS, f), 'utf8')))
  .sort((a, b) => b.tomo - a.tomo);                       // el más nuevo primero

const base = readFileSync(join(SITIO, 'psicologia.html'), 'utf8');
const cabecera = base.slice(base.indexOf('<a class="saltar"'), base.indexOf('</header>') + 9);
const pie = base.slice(base.indexOf('<footer class="pie-sitio">'), base.indexOf('</footer>') + 9);

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const palabras = a => a.bloques.reduce((n, b) => n + (b.x ? b.x.split(/\s+/).length : 0) + (b.items ? b.items.join(' ').split(/\s+/).length : 0), 0);
const minutos = a => Math.max(1, Math.round(palabras(a) / 200));
function recorte(t, max = 170) {
  if (t.length <= max) return t;
  const c = t.slice(0, max); return c.slice(0, c.lastIndexOf(' ')).replace(/[,;:.\s]+$/, '') + '…';
}
const bajada = a => recorte((a.bloques.find(b => b.t === 'p') || { x: '' }).x);
const portadaDe = a => a.bloques.find(b => b.t === 'img');
const dos = n => String(n).padStart(2, '0');
const COLORES = ['var(--c5)', 'var(--c4)', 'var(--c3)', 'var(--c2)', 'var(--c1)', 'var(--c6)'];
const SUAVES = ['var(--p5)', 'var(--p4)', 'var(--p3)', 'var(--p2)', 'var(--p1)', 'var(--p6)'];
const COLLAGE = { personajes: 'seccion-personajes', videojuegos: 'seccion-videojuegos', animacion: 'seccion-animacion', reportajes: 'seccion-reportajes', peliculas: 'seccion-peliculas' };
const corto = t => t.replace(/^Acerca de |^Estudios de |^Nuestras /, '').replace(/^./, c => c.toUpperCase());

/* ---------- El tomo armado como revista ----------
   Orden de lectura: las secciones en el orden del JSON y al final «A Fondo».
   Las páginas se cuentan como en una revista impresa: portada, sumario, editorial, equipo,
   una apertura por sección y cada artículo ocupa páginas según su largo y sus imágenes. */
function armar(T) {
  const ruta = `/revisteros/tomo-${T.tomo}`;
  const secciones = [...T.secciones];
  if (T.articulos.some(a => a.seccion === 'a-fondo') && !secciones.some(s => s.id === 'a-fondo'))
    secciones.push({ id: 'a-fondo', titulo: (T.a_fondo || {}).titulo || 'A Fondo', texto: (T.a_fondo || {}).texto || '' });
  secciones.forEach((s, i) => { s.n = i + 1; s.color = COLORES[i % COLORES.length]; s.suave = SUAVES[i % SUAVES.length]; s.articulos = T.articulos.filter(a => a.seccion === s.id); });
  let pag = 7; // 1 portada · 2-3 sumario · 4-5 editorial · 6 equipo
  const orden = [];
  for (const s of secciones) {
    if (!s.articulos.length) continue;
    s.pag = pag; if (s.id !== 'a-fondo') pag++;          // página de apertura de la sección
    for (const a of s.articulos) {
      const imgs = a.bloques.filter(b => b.t === 'img').length;
      const largo = Math.max(2, Math.round(palabras(a) / 500 + imgs / 8));
      Object.assign(a, { sec: s, pag, pagFin: pag + largo - 1, ruta: `${ruta}/${a.slug}` });
      pag += largo; orden.push(a);
    }
  }
  return Object.assign(T, { ruta, nombre: `Revisteros Tomo ${T.tomo}`, secs: secciones.filter(s => s.articulos.length), orden, pagJuegos: pag, paginas: pag + 1, porSlug: Object.fromEntries(orden.map(a => [a.slug, a])) });
}
TOMOS.forEach(armar);
const ULTIMO = TOMOS[0];
const imagenOg = T => DOMINIO + (existsSync(join(SALIDA, `img/revisteros-tomo-${T.tomo}.webp`)) ? `/revisteros/img/revisteros-tomo-${T.tomo}.webp` : T.portada.imagen);

function cabeza({ titulo, descripcion, ruta, imagen, tipo = 'website', ld }) {
  const url = DOMINIO + ruta;
  return `<!doctype html>
<html lang="es-CL">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(titulo)}</title>
<meta name="description" content="${esc(descripcion)}">
<meta name="theme-color" content="#fbf7ef">
<link rel="canonical" href="${url}">
<meta property="og:type" content="${tipo}">
<meta property="og:site_name" content="SpectrumPro">
<meta property="og:locale" content="es_CL">
<meta property="og:url" content="${url}">
<meta property="og:title" content="${esc(titulo)}">
<meta property="og:description" content="${esc(descripcion)}">
<meta property="og:image" content="${esc(imagen)}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/assets/logo.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/assets/icono-192.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo+Black&family=Inter:wght@400;500;600;700&display=swap">
<link rel="stylesheet" href="/sitio/sitio.css">
<link rel="stylesheet" href="/revisteros/revisteros.css">
<script type="application/ld+json">
${JSON.stringify(ld, null, 1)}
</script>
</head>`;
}
const cierre = `
</main>
${pie}
<script src="/config.js"></script>
<script src="/sitio/contenido.js"></script>
<script src="/sitio/sitio.js"></script>
<script src="/revisteros/revisteros.js"></script>
</body>
</html>
`;
const migas = (items) => ({ '@type': 'BreadcrumbList', itemListElement: items.map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item: DOMINIO + item })) });
const rutaMigas = (items) => `<nav class="rv-migas" aria-label="Estás en">${items.map(([t, h], i) => i === items.length - 1 ? `<span aria-current="page">${esc(t)}</span>` : `<a href="${h}">${esc(t)}</a>`).join('<span aria-hidden="true">/</span>')}</nav>`;
// Cabezal de página de revista: nombre y tomo a la izquierda, sección y número de página a la derecha.
const folio = (T, centro, pag) => `<p class="rv-folio" aria-hidden="true"><span>Revisteros · Tomo ${T.tomo}</span><span>${esc(centro)}</span><span>${typeof pag === 'number' ? 'Pág. ' + dos(pag) : esc(pag)}</span></p>`;

/* ---------- Piezas ---------- */
function tapa(T, { chica = false, enlace = true } = {}) {
  // La portada del tomo, armada con HTML para que el texto se lea y se adapte a cualquier tamaño.
  const P = T.portada, lls = (P.llamados || []).map(l => ({ ...l, a: T.porSlug[l.slug] })).filter(l => l.a);
  const [prin, ...resto] = lls;
  const dentro = `<span class="rv-tapa-in"><span class="rv-tapa-sup"><span>Tomo ${T.tomo}</span><span>${T.anio}</span><span>Gratis</span></span>
      <span class="rv-tapa-cabecera">Revisteros</span>
      <span class="rv-tapa-lema">Cine · Series · Videojuegos · Animación</span>
      <span class="rv-tapa-foto"><img src="${P.imagen}" alt="" width="${P.w}" height="${P.h}"${chica ? ' loading="lazy"' : ''}></span>
      <img class="rv-tapa-ave" src="/revisteros/img/pajaro-revisteros.webp" alt="" width="700" height="744"${chica ? ' loading="lazy"' : ''}>
      ${prin ? `<span class="rv-tapa-principal"><small>${esc(prin.a.sec.titulo)}</small>${esc(prin.linea)}</span>` : ''}
      <span class="rv-tapa-llamados">${resto.map(l => `<span><small>Pág. ${dos(l.a.pag)}</small>${esc(l.linea)}</span>`).join('')}</span>
      <span class="rv-tapa-pie"><span>${T.orden.length} artículos · ${Object.keys(T.autores).length} autores · ${T.juegos.length} juegos</span><span class="rv-tapa-barras"></span></span></span>`;
  const attrs = `class="rv-tapa${chica ? ' chica' : ''}" style="--tapa:${P.color}"`;
  return enlace
    ? `<a ${attrs} href="${T.ruta}" aria-label="Abrir Revisteros Tomo ${T.tomo}, ${T.anio}">${dentro}</a>`
    : `<div ${attrs} role="img" aria-label="Portada de Revisteros Tomo ${T.tomo}, ${T.anio}">${dentro}</div>`;
}
const firma = (T, a, chico = false) => {
  const p = T.autores[a.autor];
  return `<span class="rv-firma${chico ? ' chico' : ''}"><img src="${p.imagen}" alt="" width="${chico ? 32 : 44}" height="${chico ? 32 : 44}" loading="lazy"><span><b>${esc(p.nombre)}</b> · ${minutos(a)} min de lectura</span></span>`;
};
function tarjeta(T, a, { grande = false, mostrarSec = false } = {}) {
  const img = portadaDe(a);
  return `<a class="rv-articulo${grande ? ' grande' : ''}" style="--kc:${a.sec.color}" href="${a.ruta}">
      <span class="rv-foto">${img ? `<img src="${img.src}" alt="" width="${img.w}" height="${img.h}" loading="lazy">` : ''}<span class="rv-pag">Pág. ${dos(a.pag)}</span></span>
      <span class="rv-cuerpo">${mostrarSec ? `<span class="rv-sec">${esc(a.sec.titulo)}</span>` : ''}<h3>${esc(a.titulo)}</h3><p>${esc(recorte(bajada(a), grande ? 230 : 120))}</p>${firma(T, a, true)}</span>
    </a>`;
}
function figura(b, galeria) {
  const alt = b.pie || '';
  return `<figure class="rv-fig"><button type="button" class="rv-ampliar" aria-label="Ampliar imagen${alt ? ': ' + esc(alt) : ''}"><img src="${b.src}" alt="${esc(alt)}" width="${b.w}" height="${b.h}" loading="lazy"${galeria ? '' : ` style="max-width:min(100%,${b.w}px)"`}></button>${b.pie ? `<figcaption>${esc(b.pie)}</figcaption>` : ''}</figure>`;
}
function cuerpo(a) {
  // La primera imagen ya va como portada arriba del título: no se repite en el texto.
  const out = []; const portada = portadaDe(a); const bs = a.bloques.filter(b => b !== portada);
  for (let i = 0; i < bs.length;) {
    const b = bs[i];
    if (b.t === 'img') {
      const g = []; while (i < bs.length && bs[i].t === 'img') g.push(bs[i++]);
      if (g.length === 1) out.push(`<div class="rv-solo">${figura(g[0])}</div>`);
      else {
        const conPie = g.filter(x => x.pie).length >= g.length / 2;
        out.push(`<div class="rv-galeria${conPie ? ' fichas' : ''}${g.length === 2 ? ' dos' : ''}">${g.map(x => figura(x, true)).join('')}</div>`);
      }
      continue;
    }
    if (b.t === 'yt') {
      const g = []; while (i < bs.length && bs[i].t === 'yt') g.push(bs[i++]);
      out.push(`<div class="rv-videos">${g.map(v => `<a class="video" href="https://www.youtube.com/watch?v=${v.id}" target="_blank" rel="noopener"><img src="https://i.ytimg.com/vi/${v.id}/hqdefault.jpg" alt="" loading="lazy" width="480" height="360"><span class="play"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg></span><span class="pie"><b>${esc(v.titulo)}</b><span>Ver en YouTube</span></span></a>`).join('')}</div>`);
      continue;
    }
    if (b.t === 'dato') {
      const g = []; while (i < bs.length && bs[i].t === 'dato') g.push(bs[i++]);
      out.push(`<p class="rv-datos">${g.map(d => { const [k, ...v] = d.x.split(':'); return `<span${/Calificación/.test(k) ? ' class="nota"' : ''}><b>${esc(k)}</b> ${esc(v.join(':').trim())}</span>`; }).join('')}</p>`);
      continue;
    }
    i++;
    if (b.t === 'p') out.push(`<p>${esc(b.x)}</p>`);
    else if (b.t === 'h2') out.push(`<h2>${esc(b.x)}</h2>`);
    else if (b.t === 'h3') out.push(`<h3>${esc(b.x)}</h3>`);
    else if (b.t === 'lista') out.push(`<ul>${b.items.map(t => `<li>${esc(t).replace(/(elbiografo\.cl\/cine)/, '<a href="https://$1" target="_blank" rel="noopener">$1</a>')}</li>`).join('')}</ul>`);
    else if (b.t === 'enlace') out.push(`<p><a class="btn borde" href="${esc(b.url)}" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>${esc(b.titulo)}</a></p>`);
  }
  return out.join('\n      ');
}

/* ---------- Artículo ---------- */
function articulo(T, a, idx) {
  const sec = a.sec, p = T.autores[a.autor], img = portadaDe(a);
  const ant = T.orden[idx - 1], sig = T.orden[idx + 1];
  const otros = T.orden.filter(x => x.autor === a.autor && x !== a);
  const despues = [...T.orden.slice(idx + 1), ...T.orden.slice(0, idx)];
  const sigue = despues.filter(x => x.sec === sec).concat(despues.filter(x => x.sec !== sec)).slice(0, 3);
  const desc = bajada(a);
  const ld = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'Article', '@id': DOMINIO + a.ruta + '#articulo', headline: a.titulo, description: desc, inLanguage: 'es-CL', image: img ? DOMINIO + img.src : imagenOg(T),
      author: { '@type': 'Person', name: p.nombre }, isPartOf: { '@type': 'PublicationIssue', issueNumber: String(T.tomo), name: T.nombre, url: DOMINIO + T.ruta },
      pageStart: String(a.pag), pageEnd: String(a.pagFin),
      publisher: { '@id': DOMINIO + '/#organizacion' }, mainEntityOfPage: DOMINIO + a.ruta, wordCount: palabras(a) },
    migas([['Inicio', '/'], ['Revisteros', '/revisteros'], [`Tomo ${T.tomo}`, T.ruta], [a.titulo, a.ruta]]) ] };
  const paso = (x, txt, clase) => x
    ? `<a class="${clase}" href="${x.ruta}"><span>${txt} · pág. ${dos(x.pag)}</span><b>${esc(x.titulo)}</b></a>`
    : `<a class="${clase}" href="${T.ruta}#sumario"><span>${txt}</span><b>Volver al sumario del Tomo ${T.tomo}</b></a>`;
  return `${cabeza({ titulo: `${a.titulo} · Revisteros Tomo ${T.tomo} · SpectrumPro`, descripcion: desc, ruta: a.ruta, imagen: img ? DOMINIO + img.src : imagenOg(T), tipo: 'article', ld })}
<body class="p-revisteros rv-pag-articulo" data-pagina="revisteros" style="--kk:${sec.color};--k:${sec.suave}">
${cabecera}
<main id="contenido">
<section class="cabeza">
  <div class="wrap">
    ${rutaMigas([['Revisteros', '/revisteros'], [`Tomo ${T.tomo}`, T.ruta], [sec.titulo, `${T.ruta}#${sec.id}`]])}
    <div class="caja">
    <div>
      <p class="eyebrow">${esc(sec.titulo)} · Págs. ${dos(a.pag)}–${dos(a.pagFin)}</p>
      <h1 class="rv-titulo">${esc(a.titulo)}</h1>
      ${firma(T, a)}
    </div>
    ${img ? `<img class="rv-pegatina" src="${img.src}" alt="" width="${img.w}" height="${img.h}">` : ''}
  </div></div>
</section>

<article class="banda rv-lectura">
  <div class="wrap">
    ${folio(T, sec.titulo, a.pag)}
    <div class="rv-texto">
      ${cuerpo(a)}
    </div>
    <p class="rv-fin-marca" aria-hidden="true"><span></span></p>
  </div>
</article>

<section class="banda papel-2 rv-fin">
  <div class="wrap">
    <div class="rv-autor">
      <img src="${p.imagen}" alt="Ilustración del pájaro de SpectrumPro con un cartel que dice ${esc(p.nombre)}" width="${p.w}" height="${p.h}" loading="lazy">
      <div>
        <p class="eyebrow">Escrito por</p>
        <h2 class="titulo-seccion">${esc(p.nombre)}</h2>
        ${otros.length ? `<p class="intro">También escribió en el Tomo ${T.tomo}:</p><ul class="rv-otros">${otros.map(o => `<li><a class="enlace-flecha" href="${o.ruta}">${esc(o.titulo)} <span aria-hidden="true">→</span></a></li>`).join('')}</ul>` : `<p class="intro">Parte del equipo que escribe Revisteros, la revista audiovisual de SpectrumPro.</p>`}
      </div>
    </div>
    <nav class="rv-pasos" aria-label="Pasar de página">
      ${paso(ant, '← Página anterior', 'ant')}
      ${paso(sig, 'Página siguiente →', 'sig')}
    </nav>
    <div class="cab rv-cab-sigue"><div><p class="eyebrow">Sigue leyendo</p><h2 class="titulo-seccion">Más del Tomo ${T.tomo}</h2></div><a class="btn oscuro" href="${T.ruta}#sumario">Ver el sumario <span class="flecha" aria-hidden="true">→</span></a></div>
    <div class="rv-grilla">
      ${sigue.map(x => tarjeta(T, x, { mostrarSec: true })).join('\n      ')}
    </div>
  </div>
</section>
${cierre}`;
}

/* ---------- El tomo ---------- */
function paginaTomo(T) {
  const A = T.orden, autores = Object.entries(T.autores), fondo = T.secs.find(s => s.id === 'a-fondo');
  const idx = TOMOS.indexOf(T), nuevo = TOMOS[idx - 1], viejo = TOMOS[idx + 1];
  const ld = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'PublicationIssue', '@id': DOMINIO + T.ruta + '#tomo', name: T.nombre, issueNumber: String(T.tomo), datePublished: String(T.anio), inLanguage: 'es-CL',
      url: DOMINIO + T.ruta, image: imagenOg(T), numberOfPages: T.paginas, publisher: { '@id': DOMINIO + '/#organizacion' },
      isPartOf: { '@type': 'Periodical', name: 'Revisteros', url: DOMINIO + '/revisteros' },
      hasPart: A.map(a => ({ '@type': 'Article', headline: a.titulo, url: DOMINIO + a.ruta, pageStart: String(a.pag), author: { '@type': 'Person', name: T.autores[a.autor].nombre } })) },
    migas([['Inicio', '/'], ['Revisteros', '/revisteros'], [`Tomo ${T.tomo}`, T.ruta]]) ] };

  const entrada = (pag, titulo, href, extra = '') => `<li><a href="${href}"><span class="rv-num-pag">${dos(pag)}</span><span class="rv-sum-titulo">${esc(titulo)}${extra}</span></a></li>`;
  const sumario = `<ol class="rv-sumario" role="list">
        <li class="rv-sum-grupo" style="--kc:var(--tinta)"><p class="rv-sum-sec"><span>00</span>Para empezar</p><ol role="list">
          ${entrada(4, 'Editorial: ' + T.editorial.titulo.split(' y ')[0], '#editorial', `<small>${esc(T.editorial.firma)}</small>`)}
          ${entrada(6, 'El equipo de este tomo', '#autores', `<small>${autores.length} autores</small>`)}
        </ol></li>
        ${T.secs.map(s => `<li class="rv-sum-grupo" style="--kc:${s.color}"><p class="rv-sum-sec"><span>${dos(s.n)}</span><a href="#${s.id}">${esc(s.titulo)}</a></p><ol role="list">
          ${s.articulos.map(a => entrada(a.pag, a.titulo, a.ruta, `<small>${esc(T.autores[a.autor].nombre)}</small>`)).join('\n          ')}
        </ol></li>`).join('\n        ')}
        <li class="rv-sum-grupo" style="--kc:var(--c6)"><p class="rv-sum-sec"><span>${dos(T.secs.length + 1)}</span><a href="#juegos">Juegos y trivias</a></p><ol role="list">
          ${entrada(T.pagJuegos, T.juegos.map(j => j.titulo).join(', '), '#juegos')}
        </ol></li>
      </ol>`;

  const secciones = T.secs.filter(s => s.id !== 'a-fondo').map((s, si) => {
    const [prim, ...resto] = s.articulos, n = s.articulos.length;
    const collage = COLLAGE[s.id] && existsSync(join(SALIDA, `img/${COLLAGE[s.id]}.webp`));
    return `<section class="banda${si % 2 ? '' : ' papel-2'} rv-seccion" id="${s.id}" style="--kk:${s.color};--k:${s.suave}">
  <div class="wrap">
    ${folio(T, s.titulo, s.pag)}
    <div class="rv-apertura${collage ? '' : ' sin-collage'}">
      <div class="rv-apertura-texto">
        <span class="rv-sec-num" aria-hidden="true">${dos(s.n)}</span>
        <p class="eyebrow">Sección ${s.n} · ${n} ${n === 1 ? 'artículo' : 'artículos'} · págs. ${dos(s.pag)}–${dos(s.articulos[n - 1].pagFin)}</p>
        <h2 class="titulo-seccion">${esc(s.titulo)}</h2>
        <p class="intro">${esc(s.texto)}</p>
      </div>
      ${collage ? `<figure class="rv-collage"><button type="button" class="rv-ampliar" aria-label="Ampliar el collage de ${esc(s.titulo)}"><img src="/revisteros/img/${COLLAGE[s.id]}.webp" alt="Collage de la sección ${esc(s.titulo)}, hecho por el equipo de Revisteros" width="800" height="1036" loading="lazy"></button><figcaption>Collage de la sección</figcaption></figure>` : ''}
    </div>
    <div class="rv-grilla cols-${n === 2 ? 2 : Math.min(3, Math.max(2, n - 1))}">
      ${n === 2 ? s.articulos.map(a => tarjeta(T, a)).join('\n      ') : tarjeta(T, prim, { grande: true }) + '\n      ' + resto.map(a => tarjeta(T, a)).join('\n      ')}
    </div>
  </div>
</section>`;
  }).join('\n');

  const fa = fondo && fondo.articulos[0], fimg = fa && portadaDe(fa);
  const primero = A[0];
  return `${cabeza({ titulo: `${T.nombre} (${T.anio}) · Revista audiovisual juvenil · SpectrumPro`, descripcion: `${T.nombre}, ${T.anio}: ${A.length} artículos sobre cine, series, videojuegos y animación escritos por jóvenes de SpectrumPro, más juegos y trivias.`, ruta: T.ruta, imagen: imagenOg(T), ld })}
<body class="p-revisteros rv-pag-tomo" data-pagina="revisteros">
${cabecera}
<main id="contenido">
<section class="rv-tomo-cabeza">
  <div class="wrap">
    ${rutaMigas([['Revisteros', '/revisteros'], [`Tomo ${T.tomo}`, T.ruta]])}
    <div class="rv-tomo-caja">
      ${tapa(T, { enlace: false })}
      <div class="rv-tomo-info">
        <p class="eyebrow">Revista audiovisual juvenil · ${T.anio}</p>
        <h1>Revisteros <span>Tomo ${T.tomo}</span></h1>
        <p class="intro">${esc(T.editorial.titulo)}. Una revista escrita por jóvenes de SpectrumPro.</p>
        <ul class="rv-cifras" role="list"><li><b>${A.length}</b> artículos</li><li><b>${T.secs.length}</b> secciones</li><li><b>${autores.length}</b> autores</li><li><b>${T.paginas}</b> páginas</li></ul>
        <div class="acciones"><a class="btn oscuro" href="${primero.ruta}">Empezar a leer <span class="flecha" aria-hidden="true">→</span></a><a class="btn borde" href="#sumario">Ver el sumario</a></div>
      </div>
    </div>
  </div>
</section>

<section class="banda rv-banda-sumario" id="sumario">
  <div class="wrap">
    ${folio(T, 'Sumario', 'Págs. 02–03')}
    <div class="rv-sumario-caja">
      <div class="rv-sumario-cab">
        <p class="eyebrow">En este tomo</p>
        <h2 class="titulo-seccion">Sumario</h2>
        <p class="intro">${A.length} artículos repartidos en ${T.secs.length} secciones. Cada número es la página donde empieza el artículo: haz clic para ir directo.</p>
        <img src="/revisteros/img/pajaro-revisteros.webp" alt="" width="700" height="744" loading="lazy">
      </div>
      ${sumario}
    </div>
  </div>
</section>

<section class="banda papel-2" id="editorial">
  <div class="wrap">
    ${folio(T, 'Editorial', 4)}
    <div class="dos-col">
    <div>
      <p class="eyebrow">Editorial</p>
      <h2 class="titulo-seccion">${esc(T.editorial.titulo.split(' y ')[0])}</h2>
      ${existsSync(join(SALIDA, 'img/collage-equipo.webp')) ? `<img class="rv-foto-editorial" src="/revisteros/img/collage-equipo.webp" alt="Collage de fotos del equipo de SpectrumPro" width="1100" height="1424" loading="lazy">` : ''}
    </div>
    <div class="parrafos intro rv-editorial">
      ${T.editorial.parrafos.map(t => `<p>${esc(t)}</p>`).join('\n      ')}
      <p class="rv-firma-editorial">— ${esc(T.editorial.firma)}</p>
    </div>
    </div>
  </div>
</section>

<section class="banda" id="autores">
  <div class="wrap">
    ${folio(T, 'Quienes escriben', 6)}
    <div class="cab"><div><p class="eyebrow">Quienes escriben</p><h2 class="titulo-seccion">El equipo de este tomo</h2></div></div>
    <ul class="rv-autores" role="list">
      ${autores.map(([id, p], i) => { const suyos = A.filter(a => a.autor === id), n = suyos.length; return `<li style="--kc:${COLORES[i % COLORES.length]}"><a href="${suyos[0].ruta}"><img src="${p.imagen}" alt="" width="${p.w}" height="${p.h}" loading="lazy"><b>${esc(p.nombre)}</b><span>${n} ${n === 1 ? 'artículo' : 'artículos'} · desde pág. ${dos(suyos[0].pag)}</span></a></li>`; }).join('\n      ')}
    </ul>
  </div>
</section>

${secciones}

${fa ? `<section class="banda" id="a-fondo">
  <div class="wrap">
    ${folio(T, fondo.titulo, fa.pag)}
    <a class="llamado-caja rv-fondo" href="${fa.ruta}">
      <span class="circulo a" aria-hidden="true"></span><span class="circulo b" aria-hidden="true"></span>
      <div><p class="eyebrow">Sección ${fondo.n} · ${esc(fondo.titulo)} · págs. ${dos(fa.pag)}–${dos(fa.pagFin)}</p><h2>${esc(fa.titulo)}</h2><p class="intro">${esc(fondo.texto)} ${minutos(fa)} minutos de lectura.</p>
        <span class="btn claro">Leer el reportaje <span class="flecha" aria-hidden="true">→</span></span></div>
      ${fimg ? `<img class="rv-pegatina" src="${fimg.src}" alt="" width="${fimg.w}" height="${fimg.h}" loading="lazy">` : ''}
    </a>
  </div>
</section>` : ''}

<section class="banda papel-2" id="juegos">
  <div class="wrap">
    ${folio(T, 'Juegos y trivias', T.pagJuegos)}
    <div class="cab"><div><p class="eyebrow">Juegos y trivias</p><h2 class="titulo-seccion">Juega con Revisteros</h2><p class="intro">Desafíos y entretenciones para poner a prueba lo que sabes y pasarlo bien. Se abren en otra pestaña.</p></div></div>
    <div class="rv-juegos">
      ${T.juegos.map((j, i) => `<a style="--k:${SUAVES[(i + 3) % SUAVES.length]};--kc:${COLORES[(i + 3) % COLORES.length]}" href="${esc(j.url)}" target="_blank" rel="noopener"><span class="rv-num" aria-hidden="true">${i + 1}</span><h3>${esc(j.titulo)}</h3><p>${esc(j.texto)}</p><span class="enlace-flecha">Jugar <span aria-hidden="true">↗</span></span></a>`).join('\n      ')}
    </div>
    <nav class="rv-pasos rv-otros-tomos" aria-label="Otros tomos">
      ${nuevo ? `<a class="ant" href="${nuevo.ruta}"><span>← Tomo más nuevo</span><b>${esc(nuevo.nombre)} · ${nuevo.anio}</b></a>` : `<a class="ant" href="/revisteros"><span>← Revistero</span><b>Todos los tomos de Revisteros</b></a>`}
      ${viejo ? `<a class="sig" href="${viejo.ruta}"><span>Tomo anterior →</span><b>${esc(viejo.nombre)} · ${viejo.anio}</b></a>` : `<a class="sig" href="#sumario"><span>Volver arriba ↑</span><b>Sumario del Tomo ${T.tomo}</b></a>`}
    </nav>
  </div>
</section>
${cierre}`;
}

/* ---------- El revistero: todos los tomos ---------- */
function revistero() {
  const T = ULTIMO;
  const ld = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'Periodical', '@id': DOMINIO + '/revisteros#revista', name: 'Revisteros', inLanguage: 'es-CL', url: DOMINIO + '/revisteros', image: imagenOg(T), publisher: { '@id': DOMINIO + '/#organizacion' },
      hasPart: TOMOS.map(t => ({ '@type': 'PublicationIssue', name: t.nombre, issueNumber: String(t.tomo), datePublished: String(t.anio), url: DOMINIO + t.ruta })) },
    migas([['Inicio', '/'], ['Revisteros', '/revisteros']]) ] };
  const totalArt = TOMOS.reduce((n, t) => n + t.orden.length, 0);
  return `${cabeza({ titulo: 'Revisteros · Revista audiovisual juvenil · SpectrumPro', descripcion: `Revisteros, la revista audiovisual juvenil de SpectrumPro: todos los tomos, con artículos sobre cine, series, videojuegos y animación escritos por jóvenes. Último número: Tomo ${T.tomo} (${T.anio}).`, ruta: '/revisteros', imagen: imagenOg(T), ld })}
<body class="p-revisteros rv-pag-revistero" data-pagina="revisteros">
${cabecera}
<main id="contenido">
<section class="cabeza">
  <div class="wrap"><div class="caja">
    <div>
      <p class="eyebrow">Revista audiovisual juvenil de SpectrumPro</p>
      <h1>Revisteros</h1>
      <p class="intro">Análisis y crítica de cine, series, documentales y videojuegos, escritos por jóvenes que aprenden el oficio de redactar. Aquí están todos los tomos, ordenados del más nuevo al más antiguo.</p>
      <ul class="rv-cifras" role="list"><li><b>${TOMOS.length}</b> ${TOMOS.length === 1 ? 'tomo publicado' : 'tomos publicados'}</li><li><b>${totalArt}</b> artículos</li></ul>
    </div>
    <img class="rv-pegatina rv-ave" src="/revisteros/img/pajaro-revisteros.webp" alt="" width="700" height="744">
  </div></div>
</section>

<section class="banda" id="ultimo">
  <div class="wrap">
    <div class="rv-ultimo">
      ${tapa(T)}
      <div class="rv-ultimo-info">
        <p class="eyebrow">Último número · ${T.anio}</p>
        <h2 class="titulo-seccion">Tomo ${T.tomo}</h2>
        <p class="intro">${esc(T.editorial.titulo)}.</p>
        <p class="rv-ultimo-sub">En este tomo</p>
        <ul class="rv-ultimo-secs" role="list">
          ${T.secs.map(s => `<li style="--kc:${s.color}"><a href="${T.ruta}#${s.id}"><span>${dos(s.n)}</span><b>${esc(s.titulo)}</b><small>${s.articulos.length} · pág. ${dos(s.pag)}</small></a></li>`).join('\n          ')}
        </ul>
        <div class="acciones"><a class="btn oscuro" href="${T.ruta}">Abrir el Tomo ${T.tomo} <span class="flecha" aria-hidden="true">→</span></a><a class="btn borde" href="${T.ruta}#sumario">Ver el sumario</a></div>
      </div>
    </div>
  </div>
</section>

<section class="banda papel-2" id="tomos">
  <div class="wrap">
    <div class="cab"><div><p class="eyebrow">Hemeroteca</p><h2 class="titulo-seccion">Todos los tomos</h2><p class="intro">Cada tomo es una revista completa, con su portada, su sumario y sus secciones. Elige uno para hojearlo.</p></div></div>
    <ol class="rv-estante" role="list" reversed>
      ${TOMOS.map(t => `<li>${tapa(t, { chica: true })}<p><b>Tomo ${t.tomo}</b> · ${t.anio}<br><span>${t.orden.length} artículos · ${t.paginas} páginas</span></p></li>`).join('\n      ')}
    </ol>
  </div>
</section>
${cierre}`;
}

/* ---------- Escribir ---------- */
mkdirSync(SALIDA, { recursive: true });
// Borra las páginas generadas antes (artículos sueltos y tomos) para que no queden huérfanas.
for (const f of readdirSync(SALIDA, { withFileTypes: true })) {
  if (f.isFile() && f.name.endsWith('.html')) rmSync(join(SALIDA, f.name));
  if (f.isDirectory() && /^tomo-\d+$/.test(f.name)) rmSync(join(SALIDA, f.name), { recursive: true });
}
writeFileSync(join(SALIDA, 'index.html'), revistero());
for (const T of TOMOS) {
  const dir = join(SALIDA, `tomo-${T.tomo}`);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'index.html'), paginaTomo(T));
  T.orden.forEach((a, i) => writeFileSync(join(dir, `${a.slug}.html`), articulo(T, a, i)));
}

// Mapa del sitio: reemplaza las entradas de la revista.
const mapaRuta = join(SITIO, 'sitemap.xml');
const hoy = new Date().toISOString().slice(0, 10);
let mapa = readFileSync(mapaRuta, 'utf8').split('\n').filter(l => !l.includes('/revisteros')).join('\n');
const entradas = [`  <url><loc>${DOMINIO}/revisteros</loc><lastmod>${hoy}</lastmod><priority>0.7</priority></url>`,
  ...TOMOS.flatMap(T => [`  <url><loc>${DOMINIO}${T.ruta}</loc><lastmod>${hoy}</lastmod><priority>0.7</priority></url>`,
    ...T.orden.map(a => `  <url><loc>${DOMINIO}${a.ruta}</loc><lastmod>${hoy}</lastmod><priority>0.5</priority></url>`)])];
mapa = mapa.replace('</urlset>', entradas.join('\n') + '\n</urlset>');
writeFileSync(mapaRuta, mapa);

// Enlaces antiguos: el Tomo 4 se publicó primero con sus artículos en /revisteros/<artículo>.
// Se redirigen a su nueva dirección dentro del tomo para que no se rompan los enlaces compartidos.
const vercelRuta = join(SITIO, 'vercel.json');
const vercel = JSON.parse(readFileSync(vercelRuta, 'utf8'));
const T4 = TOMOS.find(t => t.tomo === 4);
vercel.redirects = vercel.redirects.filter(r => !/^\/revisteros\/[^/]+\/?$/.test(r.source) || /^\/revisteros\/tomo-/.test(r.source));
if (T4) for (const a of T4.orden) for (const s of [`/revisteros/${a.slug}`, `/revisteros/${a.slug}/`])
  vercel.redirects.push({ source: s, destination: a.ruta, permanent: true });
writeFileSync(vercelRuta, JSON.stringify(vercel, null, 2) + '\n');

console.log(TOMOS.map(T => `Tomo ${T.tomo}: ${T.orden.length} artículos, ${T.paginas} páginas`).join(' · ') + ' · revistero generado.');
