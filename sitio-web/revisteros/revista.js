/* Revisteros · arma las páginas de la revista a partir de los datos de cada tomo.
   El mismo archivo lo usan:
   · herramientas/revisteros.mjs, que genera las páginas estáticas del sitio (las que lee Google);
   · /revisteros/revisteros.js, que en el navegador vuelve a pintar la página con lo editado en la plataforma;
   · la plataforma del equipo (gestionspectrumpro.cl, sección «Revisteros»), para revisar los datos.
   Datos de un tomo: ver sitio-web/revisteros/datos/tomo-4.json. */
(function (raiz) {
'use strict';

const DOMINIO = 'https://spectrumpro.cl';
const AVE = '/revisteros/img/pajaro-revisteros.webp';
const COLORES = ['var(--c5)', 'var(--c4)', 'var(--c3)', 'var(--c2)', 'var(--c1)', 'var(--c6)'];
const SUAVES = ['var(--p5)', 'var(--p4)', 'var(--p3)', 'var(--p2)', 'var(--p1)', 'var(--p6)'];

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const dos = n => String(n).padStart(2, '0');
const palabras = a => (a.bloques || []).reduce((n, b) => n + (b.x ? String(b.x).split(/\s+/).length : 0) + (b.items ? b.items.join(' ').split(/\s+/).length : 0), 0);
const minutos = a => Math.max(1, Math.round(palabras(a) / 200));
function recorte(t, max = 170) {
  t = String(t || '');
  if (t.length <= max) return t;
  const c = t.slice(0, max); return c.slice(0, c.lastIndexOf(' ')).replace(/[,;:.\s]+$/, '') + '…';
}
const bajada = a => recorte(((a.bloques || []).find(b => b.t === 'p') || { x: '' }).x);
const portadaDe = a => (a.bloques || []).find(b => b.t === 'img' && b.src);
const absoluta = src => /^https?:/.test(src || '') ? src : DOMINIO + (src || '');
const corto = t => String(t).replace(/^Acerca de |^Estudios de |^Nuestras /, '').replace(/^./, c => c.toUpperCase());
// Enlaces escritos en el texto («elbiografo.cl/cine» o «https://…») se vuelven clicables.
const enlazar = t => esc(t).replace(/\b(https?:\/\/[^\s<]+[^\s<.,;:!?)])|\b((?:[a-z0-9-]+\.)+(?:cl|com|org|net)(?:\/[^\s<]*[^\s<.,;:!?)])?)/gi,
  (m, url, dom) => `<a href="${url || 'https://' + dom}" target="_blank" rel="noopener">${m}</a>`);
// Huella corta del HTML: si la página publicada ya muestra lo mismo, el navegador no la vuelve a pintar.
function huella(s) { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36); }

/* ---------- El tomo armado como revista ----------
   Orden de lectura: las secciones en el orden de los datos y al final la sección destacada («A Fondo»).
   Las páginas se cuentan como en una revista impresa: portada, sumario, editorial, equipo, una apertura
   por sección y cada artículo ocupa páginas según su largo y sus imágenes. */
function armar(T0) {
  const T = JSON.parse(JSON.stringify(T0));
  T.portada = T.portada || {}; T.editorial = T.editorial || { titulo: '', parrafos: [], firma: '' };
  T.secciones = T.secciones || []; T.autores = T.autores || []; T.articulos = T.articulos || []; T.juegos = T.juegos || [];
  T.ruta = `/revisteros/tomo-${T.tomo}`;
  T.nombre = `Revisteros Tomo ${T.tomo}`;
  T.autor = id => T.autores.find(p => p.id === id) || { id, nombre: 'Equipo Revisteros', imagen: AVE, w: 700, h: 744 };
  const secciones = [...T.secciones];
  if (T.articulos.some(a => a.seccion === 'a-fondo') && !secciones.some(s => s.id === 'a-fondo'))
    secciones.push({ id: 'a-fondo', titulo: (T.a_fondo || {}).titulo || 'A Fondo', texto: (T.a_fondo || {}).texto || '', destacada: true });
  secciones.forEach((s, i) => { s.n = i + 1; s.color = COLORES[i % COLORES.length]; s.suave = SUAVES[i % SUAVES.length]; s.articulos = T.articulos.filter(a => a.seccion === s.id); });
  let pag = 7; // 1 portada · 2-3 sumario · 4-5 editorial · 6 equipo
  const orden = [];
  for (const s of secciones) {
    if (!s.articulos.length) continue;
    s.pag = pag; if (!s.destacada) pag++;          // página de apertura de la sección
    for (const a of s.articulos) {
      const imgs = (a.bloques || []).filter(b => b.t === 'img').length;
      const largo = Math.max(2, Math.round(palabras(a) / 500 + imgs / 8));
      Object.assign(a, { sec: s, pag, pagFin: pag + largo - 1, ruta: `${T.ruta}/${a.slug}` });
      pag += largo; orden.push(a);
    }
  }
  return Object.assign(T, { secs: secciones.filter(s => s.articulos.length), orden, pagJuegos: pag, paginas: pag + 1, porSlug: Object.fromEntries(orden.map(a => [a.slug, a])) });
}
const imagenOg = T => absoluta((T.portada.logo || T.portada.imagen || {}).src || AVE);
const ordenar = tomos => [...tomos].sort((a, b) => b.tomo - a.tomo);

const migas = items => ({ '@type': 'BreadcrumbList', itemListElement: items.map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item: DOMINIO + item })) });
const rutaMigas = items => `<nav class="rv-migas" aria-label="Estás en">${items.map(([t, h], i) => i === items.length - 1 ? `<span aria-current="page">${esc(t)}</span>` : `<a href="${h}">${esc(t)}</a>`).join('<span aria-hidden="true">/</span>')}</nav>`;
// Cabezal de página de revista: nombre y tomo a la izquierda, sección y número de página a la derecha.
const folio = (T, centro, pag) => `<p class="rv-folio" aria-hidden="true"><span>Revisteros · Tomo ${T.tomo}</span><span>${esc(centro)}</span><span>${typeof pag === 'number' ? 'Pág. ' + dos(pag) : esc(pag)}</span></p>`;
const img = (i, extra = '', lazy = true) => i && i.src ? `<img${extra} src="${esc(i.src)}" alt="${esc(i.alt || '')}"${i.w ? ` width="${i.w}" height="${i.h}"` : ''}${lazy ? ' loading="lazy"' : ''}>` : '';

// Botones para compartir una página. Funcionan sin JavaScript (enlaces normales); «Compartir…» (el menú del
// teléfono, que incluye Instagram) y «Copiar enlace» los activa /revisteros/revisteros.js donde el navegador los permite.
const ICONOS = {
  nativo: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15V3M7 8l5-5 5 5"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/></svg>',
  wa: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3Z"/></svg>',
  fb: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M13.5 22v-8.2h2.8l.4-3.3h-3.2V8.4c0-.9.3-1.6 1.6-1.6h1.7V3.9a23 23 0 0 0-2.5-.1c-2.5 0-4.2 1.5-4.2 4.3v2.4H7.3v3.3h2.8V22h3.4Z"/></svg>',
  x: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M18.9 1.2h3.7l-8 9.1L24 22.8h-7.4l-5.8-7.6-6.6 7.6H.5l8.6-9.8L0 1.2h7.6l5.2 6.9 6.1-6.9Zm-1.3 19.5h2L6.5 3.2H4.3l13.3 17.5Z"/></svg>',
  correo: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>',
  copiar: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1"/><path d="M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1"/></svg>'
};
function compartir(ruta, titulo, texto, pregunta) {
  const url = DOMINIO + ruta, u = encodeURIComponent(url), msj = encodeURIComponent(`${texto} ${url}`);
  const enlace = (clase, href, icono, nombre, etiqueta) => `<a class="rv-c ${clase}" href="${esc(href)}" target="_blank" rel="noopener" aria-label="${esc(etiqueta)}">${ICONOS[icono]}<span>${nombre}</span></a>`;
  return `<div class="rv-compartir" data-url="${esc(url)}" data-titulo="${esc(titulo)}" data-texto="${esc(texto)}">
      <p class="eyebrow">${esc(pregunta)}</p>
      <div class="rv-compartir-botones">
        <button type="button" class="rv-c nativo" data-compartir hidden>${ICONOS.nativo}<span>Compartir…</span></button>
        ${enlace('wa', `https://wa.me/?text=${msj}`, 'wa', 'WhatsApp', 'Compartir por WhatsApp')}
        ${enlace('fb', `https://www.facebook.com/sharer/sharer.php?u=${u}`, 'fb', 'Facebook', 'Compartir en Facebook')}
        ${enlace('x', `https://x.com/intent/post?text=${encodeURIComponent(texto)}&url=${u}`, 'x', 'X', 'Compartir en X')}
        <a class="rv-c correo" href="${esc(`mailto:?subject=${encodeURIComponent(titulo)}&body=${msj}`)}" aria-label="Enviar por correo">${ICONOS.correo}<span>Correo</span></a>
        <button type="button" class="rv-c copiar" data-copiar hidden>${ICONOS.copiar}<span>Copiar enlace</span></button>
      </div>
      <p class="rv-compartir-aviso" role="status" aria-live="polite"></p>
    </div>`;
}

/* ---------- Piezas ---------- */
function tapa(T, { chica = false, enlace = true } = {}) {
  // La portada del tomo, armada con HTML para que el texto se lea y se adapte a cualquier tamaño.
  const P = T.portada, lls = (P.llamados || []).map(l => ({ ...l, a: T.porSlug[l.slug] })).filter(l => l.a && l.linea);
  // El titular grande de la portada es la frase del editorial; debajo van hasta 3 titulares que llevan a sus artículos.
  // (Si el tomo no tiene frase en el editorial, el primer titular pasa a ser el grande.)
  const frase = T.editorial && String(T.editorial.titulo || '').trim();
  const resto = (frase ? lls : lls.slice(1)).slice(0, 3);
  const grande = frase ? esc(frase) : lls[0] ? `<small>${esc(lls[0].a.sec.titulo)}</small>${esc(lls[0].linea)}` : '';
  const dentro = `<span class="rv-tapa-in"><span class="rv-tapa-sup"><span>Tomo ${T.tomo}</span><span>${esc(T.anio)}</span><span>Gratis</span></span>
      <span class="rv-tapa-cabecera">Revisteros</span>
      <span class="rv-tapa-lema">Cine · Series · Videojuegos · Animación</span>
      <span class="rv-tapa-foto">${img({ ...(P.imagen || { src: AVE, w: 700, h: 744 }), alt: '' }, '', chica)}</span>
      <img class="rv-tapa-ave" src="${AVE}" alt="" width="700" height="744"${chica ? ' loading="lazy"' : ''}>
      ${grande ? `<span class="rv-tapa-principal${frase ? ' frase' : ''}">${grande}</span>` : ''}
      <span class="rv-tapa-llamados">${resto.map(l => `<span><small>Pág. ${dos(l.a.pag)}</small>${esc(l.linea)}</span>`).join('')}</span>
      <span class="rv-tapa-pie"><span>${T.orden.length} artículos · ${T.autores.length} autores · ${T.juegos.length} juegos</span><span class="rv-tapa-barras"></span></span></span>`;
  const attrs = `class="rv-tapa${chica ? ' chica' : ''}" style="--tapa:${esc(P.color || '#fadd41')}"`;
  return enlace
    ? `<a ${attrs} href="${T.ruta}" aria-label="Abrir Revisteros Tomo ${T.tomo}, ${esc(T.anio)}">${dentro}</a>`
    : `<div ${attrs} role="img" aria-label="Portada de Revisteros Tomo ${T.tomo}, ${esc(T.anio)}">${dentro}</div>`;
}
const firma = (T, a, chico = false) => {
  const p = T.autor(a.autor);
  return `<span class="rv-firma${chico ? ' chico' : ''}"><img src="${esc(p.imagen)}" alt="" width="${chico ? 32 : 44}" height="${chico ? 32 : 44}" loading="lazy"><span><b>${esc(p.nombre)}</b> · ${minutos(a)} min de lectura</span></span>`;
};
function tarjeta(T, a, { grande = false, mostrarSec = false } = {}) {
  const i = portadaDe(a);
  return `<a class="rv-articulo${grande ? ' grande' : ''}" style="--kc:${a.sec.color}" href="${a.ruta}">
      <span class="rv-foto">${img({ ...i, alt: '' })}<span class="rv-pag">Pág. ${dos(a.pag)}</span></span>
      <span class="rv-cuerpo">${mostrarSec ? `<span class="rv-sec">${esc(a.sec.titulo)}</span>` : ''}<h3>${esc(a.titulo)}</h3><p>${esc(recorte(bajada(a), grande ? 230 : 120))}</p>${firma(T, a, true)}</span>
    </a>`;
}
function figura(b, galeria) {
  const alt = b.pie || '';
  return `<figure class="rv-fig"><button type="button" class="rv-ampliar" aria-label="Ampliar imagen${alt ? ': ' + esc(alt) : ''}"><img src="${esc(b.src)}" alt="${esc(alt)}"${b.w ? ` width="${b.w}" height="${b.h}"` : ''} loading="lazy"${galeria || !b.w ? '' : ` style="max-width:min(100%,${b.w}px)"`}></button>${b.pie ? `<figcaption>${esc(b.pie)}</figcaption>` : ''}</figure>`;
}
function cuerpo(a) {
  // La primera imagen ya va como portada arriba del título: no se repite en el texto.
  const out = []; const portada = portadaDe(a); const bs = (a.bloques || []).filter(b => b !== portada);
  for (let i = 0; i < bs.length;) {
    const b = bs[i];
    if (b.t === 'img') {
      const g = []; while (i < bs.length && bs[i].t === 'img') { if (bs[i].src) g.push(bs[i]); i++; }
      if (!g.length) continue;
      if (g.length === 1) out.push(`<div class="rv-solo">${figura(g[0])}</div>`);
      else {
        const conPie = g.filter(x => x.pie).length >= g.length / 2;
        out.push(`<div class="rv-galeria${conPie ? ' fichas' : ''}${g.length === 2 ? ' dos' : ''}">${g.map(x => figura(x, true)).join('')}</div>`);
      }
      continue;
    }
    if (b.t === 'yt') {
      const g = []; while (i < bs.length && bs[i].t === 'yt') { if (bs[i].id) g.push(bs[i]); i++; }
      if (g.length) out.push(`<div class="rv-videos">${g.map(v => `<a class="video" href="https://www.youtube.com/watch?v=${esc(v.id)}" target="_blank" rel="noopener"><img src="https://i.ytimg.com/vi/${esc(v.id)}/hqdefault.jpg" alt="" loading="lazy" width="480" height="360"><span class="play"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg></span><span class="pie"><b>${esc(v.titulo || 'Video')}</b><span>Ver en YouTube</span></span></a>`).join('')}</div>`);
      continue;
    }
    if (b.t === 'dato') {
      const g = []; while (i < bs.length && bs[i].t === 'dato') { if (bs[i].x) g.push(bs[i]); i++; }
      if (g.length) out.push(`<p class="rv-datos">${g.map(d => { const [k, ...v] = String(d.x).split(':'); return `<span${/Calificación|Nota/i.test(k) ? ' class="nota"' : ''}><b>${esc(k)}</b> ${esc(v.join(':').trim())}</span>`; }).join('')}</p>`);
      continue;
    }
    i++;
    if (b.t === 'p' && b.x) out.push(`<p>${esc(b.x)}</p>`);
    else if (b.t === 'h2' && b.x) out.push(`<h2>${esc(b.x)}</h2>`);
    else if (b.t === 'h3' && b.x) out.push(`<h3>${esc(b.x)}</h3>`);
    else if (b.t === 'lista' && (b.items || []).length) out.push(`<ul>${b.items.map(t => `<li>${enlazar(t)}</li>`).join('')}</ul>`);
    else if (b.t === 'enlace' && b.url) out.push(`<p><a class="btn borde" href="${esc(b.url)}" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>${esc(b.titulo || 'Abrir')}</a></p>`);
  }
  return out.join('\n      ');
}

/* ---------- Artículo ---------- */
function paginaArticulo(T, slug) {
  const idx = T.orden.findIndex(x => x.slug === slug), a = T.orden[idx];
  if (!a) return null;
  const sec = a.sec, p = T.autor(a.autor), portada = portadaDe(a);
  const ant = T.orden[idx - 1], sig = T.orden[idx + 1];
  const otros = T.orden.filter(x => x.autor === a.autor && x !== a);
  const despues = [...T.orden.slice(idx + 1), ...T.orden.slice(0, idx)];
  const sigue = despues.filter(x => x.sec === sec).concat(despues.filter(x => x.sec !== sec)).slice(0, 3);
  const desc = bajada(a);
  const imagen = portada ? absoluta(portada.src) : imagenOg(T);
  const ld = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'Article', '@id': DOMINIO + a.ruta + '#articulo', headline: a.titulo, description: desc, inLanguage: 'es-CL', image: imagen,
      author: { '@type': 'Person', name: p.nombre }, isPartOf: { '@type': 'PublicationIssue', issueNumber: String(T.tomo), name: T.nombre, url: DOMINIO + T.ruta },
      pageStart: String(a.pag), pageEnd: String(a.pagFin),
      publisher: { '@id': DOMINIO + '/#organizacion' }, mainEntityOfPage: DOMINIO + a.ruta, wordCount: palabras(a) },
    migas([['Inicio', '/'], ['Revisteros', '/revisteros'], [`Tomo ${T.tomo}`, T.ruta], [a.titulo, a.ruta]]) ] };
  const paso = (x, txt, clase) => x
    ? `<a class="${clase}" href="${x.ruta}"><span>${txt} · pág. ${dos(x.pag)}</span><b>${esc(x.titulo)}</b></a>`
    : `<a class="${clase}" href="${T.ruta}#sumario"><span>${txt}</span><b>Volver al sumario del Tomo ${T.tomo}</b></a>`;
  const main = `
<section class="cabeza">
  <div class="wrap">
    ${rutaMigas([['Revisteros', '/revisteros'], [`Tomo ${T.tomo}`, T.ruta], [sec.titulo, `${T.ruta}#${sec.id}`]])}
    <div class="caja">
    <div>
      <p class="eyebrow">${esc(sec.titulo)} · Págs. ${dos(a.pag)}–${dos(a.pagFin)}</p>
      <h1 class="rv-titulo">${esc(a.titulo)}</h1>
      ${firma(T, a)}
    </div>
    ${portada ? img({ ...portada, alt: '' }, ' class="rv-pegatina"', false) : ''}
  </div></div>
</section>

<article class="banda rv-lectura">
  <div class="wrap">
    ${folio(T, sec.titulo, a.pag)}
    <div class="rv-texto">
      ${cuerpo(a)}
    </div>
    <p class="rv-fin-marca" aria-hidden="true"><span></span></p>
    ${compartir(a.ruta, a.titulo, `«${a.titulo}», de ${p.nombre}, en ${T.nombre}, la revista audiovisual de SpectrumPro:`, '¿Te gustó? Compártelo')}
  </div>
</article>

<section class="banda papel-2 rv-fin">
  <div class="wrap">
    <div class="rv-autor">
      ${fotoAutor(p)}
      <div>
        <p class="eyebrow">Escrito por</p>
        <h2 class="titulo-seccion">${esc(p.nombre)}</h2>
        ${p.descripcion ? `<p class="intro">${esc(p.descripcion)}</p>${otros.length ? '\n        ' : ''}` : ''}${otros.length ? `<p class="intro">También escribió en el Tomo ${T.tomo}:</p><ul class="rv-otros">${otros.map(o => `<li><a class="enlace-flecha" href="${o.ruta}">${esc(o.titulo)} <span aria-hidden="true">→</span></a></li>`).join('')}</ul>` : p.descripcion ? '' : `<p class="intro">Parte del equipo que escribe Revisteros, la revista audiovisual de SpectrumPro.</p>`}
      </div>
    </div>
    <nav class="rv-pasos" aria-label="Pasar de página">
      ${paso(ant, '← Página anterior', 'ant')}
      ${paso(sig, 'Página siguiente →', 'sig')}
    </nav>
    ${sigue.length ? `<div class="cab rv-cab-sigue"><div><p class="eyebrow">Sigue leyendo</p><h2 class="titulo-seccion">Más del Tomo ${T.tomo}</h2></div><a class="btn oscuro" href="${T.ruta}#sumario">Ver el sumario <span class="flecha" aria-hidden="true">→</span></a></div>
    <div class="rv-grilla">
      ${sigue.map(x => tarjeta(T, x, { mostrarSec: true })).join('\n      ')}
    </div>` : ''}
  </div>
</section>
`;
  return { titulo: `${a.titulo} · Revisteros Tomo ${T.tomo} · SpectrumPro`, descripcion: desc, ruta: a.ruta, imagen, tipo: 'article', ld,
    clase: 'p-revisteros rv-pag-articulo', estilo: `--kk:${sec.color};--k:${sec.suave}`, main };
}

// Foto del autor al final del artículo. Si la persona tiene video («video» en sus datos), la foto lleva
// un botón de reproducir y el video se ve dentro del mismo marco (revisteros.js); sin JS, el enlace lo abre.
function fotoAutor(p) {
  const foto = `<img src="${esc(p.imagen)}" alt="${p.imagen === AVE ? 'Ilustración del pájaro de SpectrumPro' : 'Foto de ' + esc(p.nombre)}"${p.w ? ` width="${p.w}" height="${p.h}"` : ''} loading="lazy">`;
  if (!p.video) return foto;
  return `<a class="rv-autor-video" href="${esc(p.video)}" data-poster="${esc(p.imagen)}" aria-label="Ver el video de ${esc(p.nombre)}">${foto}<span class="rv-play" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg></span><span class="rv-video-etq">Mira su video</span></a>`;
}

/* ---------- El tomo ---------- */
function paginaTomo(T, tomos) {
  const A = T.orden, fondo = T.secs.find(s => s.destacada);
  const lista = ordenar(tomos || [T]), idx = lista.findIndex(t => t.tomo === T.tomo), nuevo = lista[idx - 1], viejo = lista[idx + 1];
  const ld = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'PublicationIssue', '@id': DOMINIO + T.ruta + '#tomo', name: T.nombre, issueNumber: String(T.tomo), datePublished: String(T.anio), inLanguage: 'es-CL',
      url: DOMINIO + T.ruta, image: imagenOg(T), numberOfPages: T.paginas, publisher: { '@id': DOMINIO + '/#organizacion' },
      isPartOf: { '@type': 'Periodical', name: 'Revisteros', url: DOMINIO + '/revisteros' },
      hasPart: A.map(a => ({ '@type': 'Article', headline: a.titulo, url: DOMINIO + a.ruta, pageStart: String(a.pag), author: { '@type': 'Person', name: T.autor(a.autor).nombre } })) },
    migas([['Inicio', '/'], ['Revisteros', '/revisteros'], [`Tomo ${T.tomo}`, T.ruta]]) ] };
  const E = T.editorial, tituloEd = String(E.titulo || 'Editorial').split(' y ')[0];

  const entrada = (pag, titulo, href, extra = '') => `<li><a href="${href}"><span class="rv-num-pag">${dos(pag)}</span><span class="rv-sum-titulo">${esc(titulo)}${extra}</span></a></li>`;
  const sumario = `<ol class="rv-sumario" role="list">
        <li class="rv-sum-grupo" style="--kc:var(--tinta)"><p class="rv-sum-sec"><span>00</span>Para empezar</p><ol role="list">
          ${entrada(4, 'Editorial: ' + tituloEd, '#editorial', E.firma ? `<small>${esc(E.firma)}</small>` : '')}
          ${T.autores.length ? entrada(6, 'El equipo de este tomo', '#autores', `<small>${T.autores.length} autores</small>`) : ''}
        </ol></li>
        ${T.secs.map(s => `<li class="rv-sum-grupo" style="--kc:${s.color}"><p class="rv-sum-sec"><span>${dos(s.n)}</span><a href="#${esc(s.id)}">${esc(s.titulo)}</a></p><ol role="list">
          ${s.articulos.map(a => entrada(a.pag, a.titulo, a.ruta, `<small>${esc(T.autor(a.autor).nombre)}</small>`)).join('\n          ')}
        </ol></li>`).join('\n        ')}
        ${T.juegos.length ? `<li class="rv-sum-grupo" style="--kc:var(--c6)"><p class="rv-sum-sec"><span>${dos(T.secs.length + 1)}</span><a href="#juegos">Juegos y trivias</a></p><ol role="list">
          ${entrada(T.pagJuegos, T.juegos.map(j => j.titulo).join(', '), '#juegos')}
        </ol></li>` : ''}
      </ol>`;

  const secciones = T.secs.filter(s => !s.destacada).map((s, si) => {
    const [prim, ...resto] = s.articulos, n = s.articulos.length;
    const collage = s.collage && s.collage.src;
    return `<section class="banda${si % 2 ? '' : ' papel-2'} rv-seccion" id="${esc(s.id)}" style="--kk:${s.color};--k:${s.suave}">
  <div class="wrap">
    ${folio(T, s.titulo, s.pag)}
    <div class="rv-apertura${collage ? '' : ' sin-collage'}">
      <div class="rv-apertura-texto">
        <span class="rv-sec-num" aria-hidden="true">${dos(s.n)}</span>
        <p class="eyebrow">Sección ${s.n} · ${n} ${n === 1 ? 'artículo' : 'artículos'} · págs. ${dos(s.pag)}–${dos(s.articulos[n - 1].pagFin)}</p>
        <h2 class="titulo-seccion">${esc(s.titulo)}</h2>
        ${s.texto ? `<p class="intro">${esc(s.texto)}</p>` : ''}
      </div>
      ${collage ? `<figure class="rv-collage"><button type="button" class="rv-ampliar" aria-label="Ampliar el collage de ${esc(s.titulo)}">${img({ ...s.collage, alt: `Collage de la sección ${s.titulo}, hecho por el equipo de Revisteros` })}</button><figcaption>Collage de la sección</figcaption></figure>` : ''}
    </div>
    <div class="rv-grilla cols-${n === 2 ? 2 : Math.min(3, Math.max(2, n - 1))}">
      ${n === 2 ? s.articulos.map(a => tarjeta(T, a)).join('\n      ') : tarjeta(T, prim, { grande: true }) + '\n      ' + resto.map(a => tarjeta(T, a)).join('\n      ')}
    </div>
  </div>
</section>`;
  }).join('\n');

  const fa = fondo && fondo.articulos[0], fimg = fa && portadaDe(fa);
  const primero = A[0];
  const main = `
<section class="rv-tomo-cabeza">
  <div class="wrap">
    ${rutaMigas([['Revisteros', '/revisteros'], [`Tomo ${T.tomo}`, T.ruta]])}
    <div class="rv-tomo-caja">
      ${tapa(T, { enlace: false })}
      <div class="rv-tomo-info">
        <p class="eyebrow">Revista audiovisual juvenil · ${esc(T.anio)}</p>
        <h1>Revisteros <span>Tomo ${T.tomo}</span></h1>
        ${E.titulo ? `<p class="intro">${esc(E.titulo)}. Una revista escrita por jóvenes de SpectrumPro.</p>` : ''}
        <ul class="rv-cifras" role="list"><li><b>${A.length}</b> artículos</li><li><b>${T.secs.length}</b> secciones</li><li><b>${T.autores.length}</b> autores</li><li><b>${T.paginas}</b> páginas</li></ul>
        <div class="acciones">${primero ? `<a class="btn oscuro" href="${primero.ruta}">Empezar a leer <span class="flecha" aria-hidden="true">→</span></a>` : ''}<a class="btn borde" href="#sumario">Ver el sumario</a></div>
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
        <img src="${AVE}" alt="" width="700" height="744" loading="lazy">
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
      <h2 class="titulo-seccion">${esc(tituloEd)}</h2>
      ${img({ ...E.imagen, alt: (E.imagen && E.imagen.alt) || 'Collage de fotos del equipo de SpectrumPro' }, ' class="rv-foto-editorial"')}
    </div>
    <div class="parrafos intro rv-editorial">
      ${(E.parrafos || []).map(t => `<p>${esc(t)}</p>`).join('\n      ')}
      ${E.firma ? `<p class="rv-firma-editorial">— ${esc(E.firma)}</p>` : ''}
    </div>
    </div>
  </div>
</section>

${T.autores.length ? `<section class="banda" id="autores">
  <div class="wrap">
    ${folio(T, 'Quienes escriben', 6)}
    <div class="cab"><div><p class="eyebrow">Quienes escriben</p><h2 class="titulo-seccion">El equipo de este tomo</h2></div></div>
    <ul class="rv-autores" role="list">
      ${T.autores.map((p, i) => { const suyos = A.filter(a => a.autor === p.id), n = suyos.length; return `<li style="--kc:${COLORES[i % COLORES.length]}"><a href="${suyos.length ? suyos[0].ruta : '#sumario'}"><img src="${esc(p.imagen)}" alt=""${p.w ? ` width="${p.w}" height="${p.h}"` : ''} loading="lazy"><b>${esc(p.nombre)}</b><span>${n} ${n === 1 ? 'artículo' : 'artículos'}${n ? ` · desde pág. ${dos(suyos[0].pag)}` : ''}</span></a>${p.video ? `<a class="rv-autor-play" href="${esc(p.video)}" data-poster="${esc(p.imagen)}" aria-label="Ver el video de ${esc(p.nombre)}" title="Ver su video"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg></a>` : ''}</li>`; }).join('\n      ')}
    </ul>
  </div>
</section>` : ''}

${secciones}

${fa ? `<section class="banda" id="${esc(fondo.id)}">
  <div class="wrap">
    ${folio(T, fondo.titulo, fa.pag)}
    <a class="llamado-caja rv-fondo" href="${fa.ruta}">
      <span class="circulo a" aria-hidden="true"></span><span class="circulo b" aria-hidden="true"></span>
      <div><p class="eyebrow">Sección ${fondo.n} · ${esc(fondo.titulo)} · págs. ${dos(fa.pag)}–${dos(fa.pagFin)}</p><h2>${esc(fa.titulo)}</h2><p class="intro">${esc(fondo.texto)} ${minutos(fa)} minutos de lectura.</p>
        <span class="btn claro">Leer el reportaje <span class="flecha" aria-hidden="true">→</span></span></div>
      ${fimg ? img({ ...fimg, alt: '' }, ' class="rv-pegatina"') : ''}
    </a>
  </div>
</section>` : ''}

<section class="banda papel-2" id="juegos">
  <div class="wrap">
    ${T.juegos.length ? `${folio(T, 'Juegos y trivias', T.pagJuegos)}
    <div class="cab"><div><p class="eyebrow">Juegos y trivias</p><h2 class="titulo-seccion">Juega con Revisteros</h2><p class="intro">Desafíos y entretenciones para poner a prueba lo que sabes y pasarlo bien. Se abren en otra pestaña.</p></div></div>
    <div class="rv-juegos">
      ${T.juegos.map((j, i) => `<a style="--k:${SUAVES[(i + 3) % SUAVES.length]};--kc:${COLORES[(i + 3) % COLORES.length]}" href="${esc(j.url)}" target="_blank" rel="noopener"><span class="rv-num" aria-hidden="true">${i + 1}</span><h3>${esc(j.titulo)}</h3><p>${esc(j.texto)}</p><span class="enlace-flecha">Jugar <span aria-hidden="true">↗</span></span></a>`).join('\n      ')}
    </div>` : ''}
    ${compartir(T.ruta, T.nombre, `${T.nombre}: cine, series, animación y videojuegos escritos por jóvenes de SpectrumPro.`, `Comparte el Tomo ${T.tomo}`)}
    <nav class="rv-pasos rv-otros-tomos" aria-label="Otros tomos">
      ${nuevo ? `<a class="ant" href="${nuevo.ruta}"><span>← Tomo más nuevo</span><b>${esc(nuevo.nombre)} · ${esc(nuevo.anio)}</b></a>` : `<a class="ant" href="/revisteros"><span>← Revistero</span><b>Todos los tomos de Revisteros</b></a>`}
      ${viejo ? `<a class="sig" href="${viejo.ruta}"><span>Tomo anterior →</span><b>${esc(viejo.nombre)} · ${esc(viejo.anio)}</b></a>` : `<a class="sig" href="#sumario"><span>Volver arriba ↑</span><b>Sumario del Tomo ${T.tomo}</b></a>`}
    </nav>
  </div>
</section>
`;
  return { titulo: `${T.nombre} (${T.anio}) · Revista audiovisual juvenil · SpectrumPro`, descripcion: `${T.nombre}, ${T.anio}: ${A.length} artículos sobre cine, series, videojuegos y animación escritos por jóvenes de SpectrumPro, más juegos y trivias.`,
    ruta: T.ruta, imagen: imagenOg(T), tipo: 'website', ld, clase: 'p-revisteros rv-pag-tomo', estilo: '', main };
}

/* ---------- El revistero: todos los tomos ---------- */
function paginaRevistero(tomos) {
  const lista = ordenar(tomos), T = lista[0];
  const totalArt = lista.reduce((n, t) => n + t.orden.length, 0);
  const ld = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'Periodical', '@id': DOMINIO + '/revisteros#revista', name: 'Revisteros', inLanguage: 'es-CL', url: DOMINIO + '/revisteros', image: T ? imagenOg(T) : absoluta(AVE), publisher: { '@id': DOMINIO + '/#organizacion' },
      hasPart: lista.map(t => ({ '@type': 'PublicationIssue', name: t.nombre, issueNumber: String(t.tomo), datePublished: String(t.anio), url: DOMINIO + t.ruta })) },
    migas([['Inicio', '/'], ['Revisteros', '/revisteros']]) ] };
  const main = `
<section class="cabeza">
  <div class="wrap"><div class="caja">
    <div>
      <p class="eyebrow">Revista audiovisual juvenil de SpectrumPro</p>
      <h1>Revisteros</h1>
      <p class="intro">Análisis y crítica de cine, series, documentales y videojuegos, escritos por jóvenes que aprenden el oficio de redactar. Aquí están todos los tomos, ordenados del más nuevo al más antiguo.</p>
      <ul class="rv-cifras" role="list"><li><b>${lista.length}</b> ${lista.length === 1 ? 'tomo publicado' : 'tomos publicados'}</li><li><b>${totalArt}</b> artículos</li></ul>
    </div>
    <img class="rv-pegatina rv-ave" src="${AVE}" alt="" width="700" height="744">
  </div></div>
</section>
${T ? `
<section class="banda" id="ultimo">
  <div class="wrap">
    <div class="rv-ultimo">
      ${tapa(T)}
      <div class="rv-ultimo-info">
        <p class="eyebrow">Último número · ${esc(T.anio)}</p>
        <h2 class="titulo-seccion">Tomo ${T.tomo}</h2>
        ${T.editorial.titulo ? `<p class="intro">${esc(T.editorial.titulo)}.</p>` : ''}
        <p class="rv-ultimo-sub">En este tomo</p>
        <ul class="rv-ultimo-secs" role="list">
          ${T.secs.map(s => `<li style="--kc:${s.color}"><a href="${T.ruta}#${esc(s.id)}"><span>${dos(s.n)}</span><b>${esc(s.titulo)}</b><small>${s.articulos.length} · pág. ${dos(s.pag)}</small></a></li>`).join('\n          ')}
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
      ${lista.map(t => `<li>${tapa(t, { chica: true })}<p><b>Tomo ${t.tomo}</b> · ${esc(t.anio)}<br><span>${t.orden.length} artículos · ${t.paginas} páginas</span></p></li>`).join('\n      ')}
    </ol>
  </div>
</section>
` : ''}`;
  return { titulo: 'Revisteros · Revista audiovisual juvenil · SpectrumPro', descripcion: `Revisteros, la revista audiovisual juvenil de SpectrumPro: todos los tomos, con artículos sobre cine, series, videojuegos y animación escritos por jóvenes.${T ? ` Último número: Tomo ${T.tomo} (${T.anio}).` : ''}`,
    ruta: '/revisteros', imagen: T ? imagenOg(T) : absoluta(AVE), tipo: 'website', ld, clase: 'p-revisteros rv-pag-revistero', estilo: '', main };
}

function noEncontrado(mensaje, enlace = '/revisteros', boton = 'Ver todos los tomos') {
  return { titulo: 'Revisteros · SpectrumPro', descripcion: mensaje, ruta: location.pathname, clase: 'p-revisteros rv-pag-revistero', estilo: '',
    main: `
<section class="cabeza">
  <div class="wrap"><div class="caja">
    <div>
      <p class="eyebrow">Revisteros</p>
      <h1>No encontramos esta página</h1>
      <p class="intro">${esc(mensaje)}</p>
      <div class="acciones"><a class="btn oscuro" href="${enlace}">${esc(boton)} <span class="flecha" aria-hidden="true">→</span></a></div>
    </div>
    <img class="rv-pegatina rv-ave" src="${AVE}" alt="" width="700" height="744">
  </div></div>
</section>
` };
}

// Ruta → qué página es: «/revisteros», «/revisteros/tomo-4» o «/revisteros/tomo-4/chespirito».
function leerRuta(ruta) {
  const m = String(ruta || '').replace(/\/+$/, '').match(/^\/revisteros(?:\/tomo-(\d+)(?:\/([a-z0-9-]+))?)?$/);
  if (!m) return null;
  return m[2] ? { tipo: 'articulo', tomo: +m[1], slug: m[2] } : m[1] ? { tipo: 'tomo', tomo: +m[1] } : { tipo: 'revistero' };
}
// Arma la página de una ruta con la lista de tomos (datos sin armar). Devuelve null si no existe.
function pagina(ruta, datos) {
  const r = leerRuta(ruta); if (!r) return null;
  const tomos = datos.map(armar);
  if (r.tipo === 'revistero') return paginaRevistero(tomos);
  const T = tomos.find(t => t.tomo === r.tomo);
  if (!T) return null;
  return r.tipo === 'tomo' ? paginaTomo(T, tomos) : paginaArticulo(T, r.slug);
}

const Revista = { DOMINIO, AVE, esc, slug: t => String(t || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60),
  armar, ordenar, palabras, minutos, huella, leerRuta, pagina, paginaRevistero, paginaTomo, paginaArticulo, noEncontrado };
if (typeof module === 'object' && module.exports) module.exports = Revista;
else raiz.Revista = Revista;
})(typeof window !== 'undefined' ? window : globalThis);
