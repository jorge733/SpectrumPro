// Genera la revista Revisteros dentro del sitio público (spectrumpro.cl/revisteros).
// Contenido: herramientas/revisteros/revista.json · Imágenes: sitio-web/revisteros/img/
// Cabecera y pie se copian de sitio-web/psicologia.html, así la revista se ve igual que el resto del sitio.
// Uso: node herramientas/revisteros.mjs
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..');
const SITIO = join(RAIZ, 'sitio-web');
const DOMINIO = 'https://spectrumpro.cl';
const R = JSON.parse(readFileSync(join(RAIZ, 'herramientas/revisteros/revista.json'), 'utf8'));

const base = readFileSync(join(SITIO, 'psicologia.html'), 'utf8');
const cabecera = base.slice(base.indexOf('<a class="saltar"'), base.indexOf('</header>') + 9);
const pie = base.slice(base.indexOf('<footer class="pie-sitio">'), base.indexOf('</footer>') + 9);

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const palabras = a => a.bloques.reduce((n, b) => n + (b.x ? b.x.split(/\s+/).length : 0), 0);
const minutos = a => Math.max(1, Math.round(palabras(a) / 200));
function recorte(t, max = 170) {
  if (t.length <= max) return t;
  const c = t.slice(0, max); return c.slice(0, c.lastIndexOf(' ')).replace(/[,;:.\s]+$/, '') + '…';
}
const bajada = a => recorte((a.bloques.find(b => b.t === 'p') || { x: '' }).x);
const portadaDe = a => a.bloques.find(b => b.t === 'img');
const seccionDe = id => R.secciones.find(s => s.id === id) || { id, titulo: id === 'a-fondo' ? 'A Fondo' : id };
const autor = id => R.autores[id];
const delAutor = id => R.articulos.filter(a => a.autor === id);
const COLORES = ['var(--c5)', 'var(--c4)', 'var(--c3)', 'var(--c2)', 'var(--c1)', 'var(--c6)'];
const SUAVES = ['var(--p5)', 'var(--p4)', 'var(--p3)', 'var(--p2)', 'var(--p1)', 'var(--p6)'];
const COLLAGE = { personajes: 'seccion-personajes', videojuegos: 'seccion-videojuegos', animacion: 'seccion-animacion', reportajes: 'seccion-reportajes', peliculas: 'seccion-peliculas' };
const IMG_OG = `${DOMINIO}/revisteros/img/revisteros-tomo-4.webp`;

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

/* ---------- Piezas ---------- */
const firma = (a, chico = false) => {
  const p = autor(a.autor);
  return `<span class="rv-firma${chico ? ' chico' : ''}"><img src="${p.imagen}" alt="" width="${chico ? 32 : 44}" height="${chico ? 32 : 44}" loading="lazy"><span><b>${esc(p.nombre)}</b> · ${minutos(a)} min de lectura</span></span>`;
};
function tarjeta(a, i = 0) {
  const img = portadaDe(a);
  return `<a class="rv-articulo" style="--i:${i % 3};--kc:${COLORES[i % COLORES.length]}" href="/revisteros/${a.slug}">
      <span class="rv-foto">${img ? `<img src="${img.src}" alt="" width="${img.w}" height="${img.h}" loading="lazy">` : ''}</span>
      <span class="rv-cuerpo"><span class="rv-sec">${esc(seccionDe(a.seccion).titulo)}</span><h3>${esc(a.titulo)}</h3><p>${esc(recorte(bajada(a), 120))}</p>${firma(a, true)}</span>
    </a>`;
}
function figura(b, galeria) {
  const alt = b.pie || '';
  return `<figure class="rv-fig"><button type="button" class="rv-ampliar" aria-label="Ampliar imagen${alt ? ': ' + esc(alt) : ''}"><img src="${b.src}" alt="${esc(alt)}" width="${b.w}" height="${b.h}" loading="lazy"${galeria ? '' : ` style="max-width:min(100%,${b.w}px)"`}></button>${b.pie ? `<figcaption>${esc(b.pie)}</figcaption>` : ''}</figure>`;
}
function cuerpo(a) {
  // La primera imagen ya va como portada arriba del título: no se repite en el texto.
  const out = []; const tapa = portadaDe(a); const bs = a.bloques.filter(b => b !== tapa);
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
function articulo(a, idx) {
  const sec = seccionDe(a.seccion), p = autor(a.autor), img = portadaDe(a);
  const ruta = `/revisteros/${a.slug}`;
  const todos = R.articulos;
  const ant = todos[(idx - 1 + todos.length) % todos.length], sig = todos[(idx + 1) % todos.length];
  const otros = delAutor(a.autor).filter(x => x !== a);
  const sigue = [...todos.slice(idx + 1), ...todos.slice(0, idx)].filter(x => x.seccion === a.seccion).concat([...todos.slice(idx + 1), ...todos.slice(0, idx)].filter(x => x.seccion !== a.seccion)).slice(0, 3);
  const desc = bajada(a);
  const ld = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'Article', '@id': DOMINIO + ruta + '#articulo', headline: a.titulo, description: desc, inLanguage: 'es-CL', image: img ? DOMINIO + img.src : IMG_OG,
      author: { '@type': 'Person', name: p.nombre }, isPartOf: { '@type': 'PublicationIssue', issueNumber: String(R.tomo), name: `Revisteros Tomo ${R.tomo}`, url: DOMINIO + '/revisteros' },
      publisher: { '@id': DOMINIO + '/#organizacion' }, mainEntityOfPage: DOMINIO + ruta, wordCount: palabras(a) },
    migas([['Inicio', '/'], ['Revisteros', '/revisteros'], [a.titulo, ruta]]) ] };
  return `${cabeza({ titulo: `${a.titulo} · Revisteros · SpectrumPro`, descripcion: desc, ruta, imagen: img ? DOMINIO + img.src : IMG_OG, tipo: 'article', ld })}
<body class="p-revisteros rv-pag-articulo" data-pagina="revisteros">
${cabecera}
<main id="contenido">
<section class="cabeza">
  <div class="wrap"><div class="caja">
    <div>
      <p class="eyebrow"><a class="rv-volver" href="/revisteros#${sec.id}">Revisteros · ${esc(sec.titulo)}</a></p>
      <h1 class="rv-titulo">${esc(a.titulo)}</h1>
      ${firma(a)}
    </div>
    ${img ? `<img class="rv-pegatina" src="${img.src}" alt="" width="${img.w}" height="${img.h}">` : ''}
  </div></div>
</section>

<article class="banda rv-lectura">
  <div class="wrap">
    <div class="rv-texto">
      ${cuerpo(a)}
    </div>
  </div>
</article>

<section class="banda papel-2 rv-fin">
  <div class="wrap">
    <div class="rv-autor">
      <img src="${p.imagen}" alt="Ilustración del pájaro de SpectrumPro con un cartel que dice ${esc(p.nombre)}" width="${p.w}" height="${p.h}" loading="lazy">
      <div>
        <p class="eyebrow">Escrito por</p>
        <h2 class="titulo-seccion">${esc(p.nombre)}</h2>
        ${otros.length ? `<p class="intro">También escribió en este tomo:</p><ul class="rv-otros">${otros.map(o => `<li><a class="enlace-flecha" href="/revisteros/${o.slug}">${esc(o.titulo)} <span aria-hidden="true">→</span></a></li>`).join('')}</ul>` : `<p class="intro">Parte del equipo que escribe Revisteros, la revista audiovisual de SpectrumPro.</p>`}
      </div>
    </div>
    <nav class="rv-pasos" aria-label="Artículos anterior y siguiente">
      <a href="/revisteros/${ant.slug}"><span>← Anterior</span><b>${esc(ant.titulo)}</b></a>
      <a href="/revisteros/${sig.slug}"><span>Siguiente →</span><b>${esc(sig.titulo)}</b></a>
    </nav>
    <div class="cab rv-cab-sigue"><div><p class="eyebrow">Sigue leyendo</p><h2 class="titulo-seccion">Más de Revisteros</h2></div><a class="btn oscuro" href="/revisteros">Ver toda la revista <span class="flecha" aria-hidden="true">→</span></a></div>
    <div class="rv-grilla">
      ${sigue.map(tarjeta).join('\n      ')}
    </div>
  </div>
</section>
${cierre}`;
}

/* ---------- Portada de la revista ---------- */
function portada() {
  const A = R.articulos, autores = Object.entries(R.autores);
  const fondo = A.find(a => a.seccion === 'a-fondo');
  const ld = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'PublicationIssue', '@id': DOMINIO + '/revisteros#tomo', name: `Revisteros Tomo ${R.tomo}`, issueNumber: String(R.tomo), datePublished: String(R.anio), inLanguage: 'es-CL',
      url: DOMINIO + '/revisteros', image: IMG_OG, publisher: { '@id': DOMINIO + '/#organizacion' },
      hasPart: A.map(a => ({ '@type': 'Article', headline: a.titulo, url: `${DOMINIO}/revisteros/${a.slug}`, author: { '@type': 'Person', name: autor(a.autor).nombre } })) },
    migas([['Inicio', '/'], ['Revisteros', '/revisteros']]) ] };
  const secciones = R.secciones.map((s, si) => {
    const arts = A.filter(a => a.seccion === s.id);
    const n = arts.length;
    return `<section class="banda${si % 2 ? ' papel-2' : ''} rv-seccion" id="${s.id}" style="--kk:${COLORES[si % COLORES.length]}">
  <div class="wrap">
    <div class="cab"><div><p class="eyebrow">${n} ${n === 1 ? 'artículo' : 'artículos'}</p><h2 class="titulo-seccion">${esc(s.titulo)}</h2><p class="intro">${esc(s.texto)}</p></div>${COLLAGE[s.id] ? `<img class="rv-collage" src="/revisteros/img/${COLLAGE[s.id]}.webp" alt="" width="240" height="310" loading="lazy">` : ''}</div>
    <div class="rv-grilla">
      ${arts.map(tarjeta).join('\n      ')}
    </div>
  </div>
</section>`;
  }).join('\n');
  const fimg = portadaDe(fondo);
  return `${cabeza({ titulo: `Revisteros Tomo ${R.tomo} · Revista audiovisual juvenil · SpectrumPro`, descripcion: `Revisteros Tomo ${R.tomo}: ${A.length} artículos sobre cine, series, videojuegos y animación escritos por jóvenes de SpectrumPro, más juegos y trivias.`, ruta: '/revisteros', imagen: IMG_OG, ld })}
<body class="p-revisteros rv-pag-portada" data-pagina="revisteros">
${cabecera}
<main id="contenido">
<section class="cabeza">
  <div class="wrap"><div class="caja">
    <div>
      <p class="eyebrow">Revista audiovisual juvenil · Tomo ${R.tomo} · ${R.anio}</p>
      <h1>Revisteros</h1>
      <p class="intro">${esc(R.editorial.titulo)}. Una revista escrita por jóvenes de SpectrumPro.</p>
      <ul class="rv-cifras" role="list"><li><b>${A.length}</b> artículos</li><li><b>${autores.length}</b> autores</li><li><b>${R.juegos.length}</b> juegos</li></ul>
      <nav class="indice" aria-label="Secciones de la revista">
        <a href="#editorial">Editorial</a>${R.secciones.map(s => `<a href="#${s.id}">${esc(s.titulo.replace(/^Acerca de |^Estudios de |^Nuestras /, '').replace(/^./, c => c.toUpperCase()))}</a>`).join('')}<a href="#a-fondo">A Fondo</a><a href="#juegos">Juegos</a>
      </nav>
    </div>
    <img class="rv-pegatina rv-logo" src="/revisteros/img/revisteros-tomo-4.webp" alt="Logo de Revisteros, Tomo 4, 2026" width="1280" height="423">
  </div></div>
</section>

<section class="banda" id="editorial">
  <div class="wrap dos-col">
    <div>
      <p class="eyebrow">Editorial</p>
      <h2 class="titulo-seccion">Muchas miradas, distintas voces</h2>
      <img class="rv-foto-editorial" src="/revisteros/img/collage-equipo.webp" alt="Collage de fotos del equipo de SpectrumPro" width="1100" height="1424" loading="lazy">
    </div>
    <div class="parrafos intro rv-editorial">
      ${R.editorial.parrafos.map(t => `<p>${esc(t)}</p>`).join('\n      ')}
      <p class="rv-firma-editorial">— ${esc(R.editorial.firma)}</p>
    </div>
  </div>
</section>

<section class="banda papel-2" id="autores">
  <div class="wrap">
    <div class="cab"><div><p class="eyebrow">Quienes escriben</p><h2 class="titulo-seccion">El equipo de este tomo</h2></div></div>
    <ul class="rv-autores" role="list">
      ${autores.map(([id, p], i) => { const n = delAutor(id).length; return `<li style="--i:${i % 6};--kc:${COLORES[i % COLORES.length]}"><a href="/revisteros/${delAutor(id)[0].slug}"><img src="${p.imagen}" alt="" width="${p.w}" height="${p.h}" loading="lazy"><b>${esc(p.nombre)}</b><span>${n} ${n === 1 ? 'artículo' : 'artículos'}</span></a></li>`; }).join('\n      ')}
    </ul>
  </div>
</section>

${secciones}

<section class="banda" id="a-fondo">
  <div class="wrap">
    <a class="llamado-caja rv-fondo" href="/revisteros/${fondo.slug}">
      <span class="circulo a" aria-hidden="true"></span><span class="circulo b" aria-hidden="true"></span>
      <div><p class="eyebrow">Nueva sección · A Fondo</p><h2>${esc(fondo.titulo)}</h2><p class="intro">${esc(R.a_fondo.texto)} ${minutos(fondo)} minutos de lectura, de Atari a Sega y Nintendo.</p>
        <span class="btn claro">Leer el reportaje <span class="flecha" aria-hidden="true">→</span></span></div>
      ${fimg ? `<img class="rv-pegatina" src="${fimg.src}" alt="" width="${fimg.w}" height="${fimg.h}" loading="lazy">` : ''}
    </a>
  </div>
</section>

<section class="banda papel-2" id="juegos">
  <div class="wrap">
    <div class="cab"><div><p class="eyebrow">Juegos y trivias</p><h2 class="titulo-seccion">Juega con Revisteros</h2><p class="intro">Desafíos y entretenciones para poner a prueba lo que sabes y pasarlo bien. Se abren en otra pestaña.</p></div></div>
    <div class="rv-juegos">
      ${R.juegos.map((j, i) => `<a style="--i:${i};--k:${SUAVES[(i + 3) % SUAVES.length]};--kc:${COLORES[(i + 3) % COLORES.length]}" href="${esc(j.url)}" target="_blank" rel="noopener"><span class="rv-num" aria-hidden="true">${i + 1}</span><h3>${esc(j.titulo)}</h3><p>${esc(j.texto)}</p><span class="enlace-flecha">Jugar <span aria-hidden="true">↗</span></span></a>`).join('\n      ')}
    </div>
  </div>
</section>
${cierre}`;
}

mkdirSync(join(SITIO, 'revisteros'), { recursive: true });
writeFileSync(join(SITIO, 'revisteros/index.html'), portada());
R.articulos.forEach((a, i) => writeFileSync(join(SITIO, `revisteros/${a.slug}.html`), articulo(a, i)));

// Mapa del sitio: reemplaza las entradas de la revista.
const mapaRuta = join(SITIO, 'sitemap.xml');
const hoy = new Date().toISOString().slice(0, 10);
let mapa = readFileSync(mapaRuta, 'utf8').split('\n').filter(l => !l.includes('/revisteros')).join('\n');
const entradas = [`  <url><loc>${DOMINIO}/revisteros</loc><lastmod>${hoy}</lastmod><priority>0.7</priority></url>`,
  ...R.articulos.map(a => `  <url><loc>${DOMINIO}/revisteros/${a.slug}</loc><lastmod>${hoy}</lastmod><priority>0.5</priority></url>`)];
mapa = mapa.replace('</urlset>', entradas.join('\n') + '\n</urlset>');
writeFileSync(mapaRuta, mapa);
console.log(`Revisteros: portada y ${R.articulos.length} artículos generados.`);
