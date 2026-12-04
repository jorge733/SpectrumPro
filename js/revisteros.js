'use strict';
/* SpectrumPro · Revisteros (dirección y rol Equipo)
   Edita toda la revista audiovisual de spectrumpro.cl/revisteros, tomo por tomo:
   · Portada (año, color, foto, titulares), editorial, secciones (con su collage), autores, juegos y
     artículos, cada uno armado con bloques (párrafo, subtítulo, imagen, video, dato, lista, botón).
   · Tomos nuevos: se crean aquí, quedan ocultos hasta que se marquen «Mostrar en el sitio».
   Los cambios se juntan en un borrador por tomo (queda guardado en este navegador) y se publican
   todos juntos con «Guardar y publicar»: se guardan en Supabase (tabla revista_tomos) y el sitio
   los muestra apenas se abre la página. Un tomo que nunca se ha guardado aquí se ve tal como viene
   en el sitio (sitio-web/revisteros/datos/tomo-<n>.json).
   La vista previa abre la revista en un panel y le envía el borrador sin publicarlo.
   Usa las utilidades globales de app.js ($, esc, toast, confirmar, conCarga…) y
   sitio-web/revisteros/revista.js (window.Revista), el mismo que arma las páginas del sitio. */

(() => {

const SITIO_URL = 'https://spectrumpro.cl';
const DATOS_SITIO = 'sitio-web/revisteros/datos/';
const CLAVE_BORRADOR = 'spectrumpro:revisteros:borrador';
const R = () => window.Revista;
const urlImagen = u => /^\/(revisteros|sitio|tienda|assets)\//.test(u || '') ? SITIO_URL + u : (u || '');
const fechaDe = s => { if (!s) return ''; const d = new Date(s); return `${d.getDate()} ${MESES[d.getMonth()].slice(0, 3)} ${d.getFullYear()}`; };
const ytId = u => (String(u || '').match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/) || [])[1] || (/^[\w-]{11}$/.test(String(u || '').trim()) ? String(u).trim() : '');
const slugDe = t => R().slug(t);
const copia = x => JSON.parse(JSON.stringify(x));

const COLORES_TAPA = { '#fadd41': 'Amarillo', '#31b4e7': 'Celeste', '#00bc70': 'Verde', '#e65ebe': 'Rosado', '#f8384b': 'Rojo', '#b9b4f5': 'Lila', '#f6a04d': 'Naranjo' };
const BLOQUES = {
  p: ['Párrafo', '¶'], h2: ['Subtítulo', 'H'], h3: ['Subtítulo pequeño', 'h'], img: ['Imagen', '🖼'],
  yt: ['Video de YouTube', '▶'], dato: ['Dato (ficha)', 'ℹ'], lista: ['Lista', '•'], enlace: ['Botón con enlace', '↗'],
};
const TABS = { portada: 'Portada', editorial: 'Editorial', secciones: 'Secciones', autores: 'Autores', articulos: 'Artículos', juegos: 'Juegos' };

ui.rv ??= { tomo: null, tab: 'articulos', articulo: null };
// Borradores por tomo: { [tomo]: { datos, visible } }. Se guardan en este navegador para no perderlos.
let borradores = {};
try { borradores = JSON.parse(localStorage.getItem(CLAVE_BORRADOR)) || {}; } catch { borradores = {}; }
const guardarBorradores = () => { try { localStorage.setItem(CLAVE_BORRADOR, JSON.stringify(borradores)); } catch { toast('El borrador es muy grande para guardarlo en este navegador: publícalo pronto.', 'error'); } };

/* ---------- datos ----------
   S.revista = { filas: { [tomo]: { visible, actualizado, datos } }, estaticos: { [tomo]: datos } } */
async function cargar() {
  const [filas, estaticos] = await Promise.all([D.revista(), cargarEstaticos()]);
  S.revista = { filas: Object.fromEntries(filas.map(f => [f.tomo, f])), estaticos };
}
async function cargarEstaticos() {
  const out = {};
  try {
    const nums = await (await fetch(DATOS_SITIO + 'indice.json', { cache: 'no-cache' })).json();
    await Promise.all(nums.map(async n => { try { out[n] = await (await fetch(`${DATOS_SITIO}tomo-${n}.json`, { cache: 'no-cache' })).json(); } catch { /* sin archivo */ } }));
  } catch { /* sin índice: solo lo de Supabase */ }
  return out;
}
const numeros = () => [...new Set([...Object.keys(S.revista.filas), ...Object.keys(S.revista.estaticos), ...Object.keys(borradores)].map(Number))].sort((a, b) => b - a);
const fila = n => S.revista.filas[n];
const publicado = n => fila(n) ? fila(n).datos : S.revista.estaticos[n] || null;
const visiblePublicado = n => fila(n) ? fila(n).visible : !!S.revista.estaticos[n];
const enBorrador = n => !!borradores[n];
const datos = (n = ui.rv.tomo) => borradores[n]?.datos || publicado(n);
const visible = (n = ui.rv.tomo) => borradores[n] ? borradores[n].visible : visiblePublicado(n);
const armado = (n = ui.rv.tomo) => R().armar({ ...datos(n), tomo: n });
// Toda edición pasa por aquí: copia lo publicado al borrador la primera vez.
function editar(fn, { pintar = false } = {}) {
  const n = ui.rv.tomo;
  if (!borradores[n]) borradores[n] = { datos: copia(publicado(n)), visible: visiblePublicado(n) };
  fn(borradores[n].datos, borradores[n]);
  guardarBorradores();
  if (pintar) render(); else actualizarBarra();
  enviarPrevia();
}
// Rutas tipo «secciones.2.texto» dentro de los datos del tomo.
function leer(obj, ruta) { return ruta.split('.').reduce((o, k) => o == null ? o : o[k], obj); }
function poner(obj, ruta, v) {
  const ks = ruta.split('.'), ult = ks.pop();
  const dest = ks.reduce((o, k, i) => (o[k] ??= /^\d+$/.test(ks[i + 1] ?? ult) ? [] : {}), obj);
  dest[ult] = v;
}

/* =====================================================================
   Vista
   ===================================================================== */
async function vistaRevisteros(el) {
  if (!puede.sitio()) { location.hash = 'panel'; return; }
  const cab = `
    <header class="cabecera">
      <div><p class="eyebrow">Dirección y equipo</p><h1>Revisteros</h1><p>La revista audiovisual de spectrumpro.cl, tomo por tomo: portada, editorial, secciones, autores, artículos y juegos. Lo que publiques aquí se ve en el sitio apenas se guarda.</p></div>
      <div class="controles">
        <button type="button" class="btn btn-sec" data-rv-previa>Vista previa en vivo</button>
        <a class="btn btn-sec" href="${SITIO_URL}/revisteros" target="_blank" rel="noopener">Abrir la revista ↗</a>
        ${S.revista ? '<button type="button" class="btn" data-rv-nuevo-tomo>+ Nuevo tomo</button>' : ''}
      </div>
    </header>`;
  if (!window.Revista) { el.innerHTML = cab + '<section class="tarjeta"><p class="aviso-error">No se encontró sitio-web/revisteros/revista.js. Recarga la página.</p></section>'; return; }
  if (!S.revista) {
    el.innerHTML = cab + `<section class="tarjeta" aria-busy="true"><p class="nota-suave"><span class="giro giro-peq" aria-hidden="true"></span> Cargando los tomos de la revista…</p>${esqueletoLineas(4)}</section>`;
    try { await cargar(); }
    catch (e) { if (vistaActual() === 'revisteros') el.innerHTML = cab + `<section class="tarjeta"><p class="aviso-error">${esc(e.message)}</p></section>`; return; }
    if (vistaActual() === 'revisteros') render();
    return;
  }
  const nums = numeros();
  if (!nums.length) {
    el.innerHTML = cab + '<section class="tarjeta"><p class="vacio">Aún no hay tomos. Crea el primero con «+ Nuevo tomo».</p></section>';
    return;
  }
  if (!nums.includes(ui.rv.tomo)) { ui.rv.tomo = nums[0]; ui.rv.articulo = null; }
  if (!TABS[ui.rv.tab]) ui.rv.tab = 'articulos';
  const T = armado(), n = ui.rv.tomo;
  const estado = t => !visible(t) ? '<span class="chip chip-neutro">Oculto</span>' : '<span class="chip chip-ok">En el sitio</span>';
  const cuenta = { secciones: (datos().secciones || []).length, autores: (datos().autores || []).length, articulos: (datos().articulos || []).length, juegos: (datos().juegos || []).length };
  el.innerHTML = cab + `
    <section class="tarjeta rv-tomos">
      <div class="paginas-sitio" role="group" aria-label="Tomos">
        ${nums.map(t => `<button type="button" data-rv-tomo="${t}" aria-pressed="${t === n}">Tomo ${t}${datos(t)?.anio ? ` · ${esc(datos(t).anio)}` : ''}${enBorrador(t) ? ' <span class="punto-cambios" title="Cambios sin guardar">•</span>' : ''}${visible(t) ? '' : ' <small>(oculto)</small>'}</button>`).join('')}
      </div>
      <div class="rv-tomo-resumen">
        <div><h2>Tomo ${n} <small>${esc(datos().anio || '')}</small></h2>
          <p class="nota-suave">${T.orden.length} artículos · ${T.secs.length} secciones · ${T.autores.length} autores · ${T.paginas} páginas ·
            ${fila(n) ? `guardado en la plataforma el ${esc(fechaDe(fila(n).actualizado))}` : borradores[n] && !publicado(n) ? 'tomo nuevo, aún sin guardar' : 'tal como está en el sitio (nadie lo ha editado aquí)'}</p></div>
        <span class="chips">${estado(n)}${enBorrador(n) ? '<span class="chip chip-warn">Sin guardar</span>' : ''}</span>
        <label class="check-suelto"><input type="checkbox" data-rv-visible ${visible() ? 'checked' : ''}> Mostrar en el sitio</label>
        <a class="enlace-texto" href="${SITIO_URL}/revisteros/tomo-${n}" target="_blank" rel="noopener">Ver en el sitio ↗</a>
        ${fila(n) || (borradores[n] && !publicado(n)) ? `<button type="button" class="enlace-texto peligro" data-rv-eliminar-tomo>${S.revista.estaticos[n] ? 'Volver a la versión del sitio' : 'Eliminar tomo'}</button>` : ''}
      </div>
    </section>
    <div class="pestanas pestanas-sitio" role="tablist" aria-label="Partes del tomo">
      ${Object.entries(TABS).map(([k, t]) => `<button type="button" role="tab" data-rv-tab="${k}" aria-pressed="${ui.rv.tab === k}" aria-selected="${ui.rv.tab === k}">${t}${cuenta[k] != null ? ` <small>${cuenta[k]}</small>` : ''}</button>`).join('')}
    </div>
    <div class="pila rv-editor">${{ portada: panelPortada, editorial: panelEditorial, secciones: panelSecciones, autores: panelAutores, articulos: ui.rv.articulo != null ? panelArticulo : panelArticulos, juegos: panelJuegos }[ui.rv.tab](T)}</div>
    ${barraGuardar()}`;
  enviarPrevia();
}

function barraGuardar() {
  const n = ui.rv.tomo, hay = enBorrador(n);
  return `<div class="barra-guardar" ${hay ? '' : 'hidden'} role="region" aria-label="Cambios sin guardar">
    <span>Cambios sin guardar en el <b>Tomo ${n}</b></span>
    <button type="button" class="btn btn-sec" data-rv-descartar>Descartar</button>
    <button type="button" class="btn" data-rv-guardar>Guardar y publicar</button>
  </div>`;
}
function actualizarBarra() {
  const b = $('.barra-guardar'); if (b && vistaActual() === 'revisteros') b.outerHTML = barraGuardar();
  const p = $(`[data-rv-tomo="${ui.rv.tomo}"]`);
  if (p && !p.querySelector('.punto-cambios')) p.insertAdjacentHTML('beforeend', ' <span class="punto-cambios" title="Cambios sin guardar">•</span>');
}

/* ---------- piezas de formulario ----------
   data-rv-campo="ruta" escribe en el borrador mientras se teclea. */
const v = ruta => leer(datos(), ruta) ?? '';
function campo(ruta, etiqueta, { tipo = 'linea', ayuda = '', max = 300, filas = 3, ancho = false, ph = '' } = {}) {
  const val = v(ruta);
  const attrs = `data-rv-campo="${ruta}" maxlength="${max}" placeholder="${esc(ph)}"`;
  return `<label class="${ancho || tipo === 'texto' ? 'ancho' : ''}">${esc(etiqueta)}
    ${tipo === 'texto' ? `<textarea ${attrs} rows="${filas}">${esc(val)}</textarea>` : `<input ${attrs} value="${esc(val)}" autocomplete="off"${tipo === 'url' ? ' type="url"' : ''}>`}
    ${ayuda ? `<small class="muted campo-ayuda">${esc(ayuda)}</small>` : ''}</label>`;
}
// Imagen guardada como { src, w, h } en «ruta»; con plano=true se guarda como imagen/w/h dentro del objeto (autores).
function campoImagen(ruta, etiqueta, { ayuda = '', plano = false, quitar = true } = {}) {
  const o = leer(datos(), ruta) || {};
  const src = plano ? o.imagen : o.src;
  return `<div class="campo-imagen ancho rv-campo-imagen">
    <span>${esc(etiqueta)}</span>
    <div class="foto-producto">
      <div class="foto-marco">${src ? `<img src="${esc(urlImagen(src))}" alt="" loading="lazy">` : '<span>Sin imagen</span>'}</div>
      <div class="foto-acciones">
        <label class="btn btn-sec btn-peq">Subir imagen<input type="file" accept="image/jpeg,image/png,image/webp" class="solo-lector" data-rv-subir="${ruta}"${plano ? ' data-plano' : ''}></label>
        <button type="button" class="btn btn-sec btn-peq" data-rv-galeria="${ruta}"${plano ? ' data-plano' : ''}>Elegir de la galería</button>
        ${quitar && src ? `<button type="button" class="btn btn-sec btn-peq" data-rv-quitar-imagen="${ruta}"${plano ? ' data-plano' : ''}>Quitar</button>` : ''}
        ${ayuda ? `<small class="muted">${esc(ayuda)}</small>` : ''}
      </div>
    </div>
  </div>`;
}
const mover = (tipo, i, total, etq) => `<span class="mover">
  <button type="button" data-rv-mover="${tipo}" data-i="${i}" data-dir="-1" aria-label="Subir ${esc(etq)}" ${i === 0 ? 'disabled' : ''}>↑</button>
  <button type="button" data-rv-mover="${tipo}" data-i="${i}" data-dir="1" aria-label="Bajar ${esc(etq)}" ${i === total - 1 ? 'disabled' : ''}>↓</button>
  <button type="button" data-rv-quitar="${tipo}" data-i="${i}" aria-label="Eliminar ${esc(etq)}" title="Eliminar">✕</button></span>`;

/* ---------- Portada ---------- */
function panelPortada(T) {
  const d = datos(), color = (d.portada || {}).color || '#fadd41';
  const llamados = (d.portada || {}).llamados || [];
  const opcionesArt = sel => `<option value="">Elige un artículo…</option>` + T.orden.map(a => `<option value="${esc(a.slug)}" ${a.slug === sel ? 'selected' : ''}>${esc(a.titulo)} (pág. ${a.pag})</option>`).join('');
  return `<section class="tarjeta">
    <h2><span>Portada del tomo</span><small>Así se ve en el revistero y arriba del tomo</small></h2>
    <div class="rv-portada-edicion">
      <div class="rv-muestra-tapa"><div class="rv-tapa-mini" style="--tapa:${esc(color)}"><b>REVISTEROS</b><span>Tomo ${ui.rv.tomo} · ${esc(d.anio || '')}</span>${d.portada?.imagen?.src ? `<img src="${esc(urlImagen(d.portada.imagen.src))}" alt="">` : '<i>Sin foto</i>'}<em>${esc(d.editorial?.titulo || llamados[0]?.linea || 'Frase del editorial')}</em></div></div>
      <div class="campos">
        <p class="nota-suave">La frase grande de la portada es el <b>título del editorial</b> (pestaña Editorial).</p>
        ${campo('anio', 'Año', { max: 20, ayuda: 'Aparece en la portada y en el estante. Ej: 2026' })}
        <label>Color de la portada
          <span class="rv-colores">${Object.entries(COLORES_TAPA).map(([c, nom]) => `<button type="button" data-rv-color="${c}" style="--c:${c}" aria-label="${nom}" title="${nom}" aria-pressed="${c.toLowerCase() === color.toLowerCase()}"></button>`).join('')}
          <input type="color" data-rv-color-libre value="${esc(/^#[0-9a-f]{6}$/i.test(color) ? color : '#fadd41')}" aria-label="Otro color" title="Otro color"></span></label>
        ${campoImagen('portada.imagen', 'Foto de la portada', { ayuda: 'Va al centro de la portada. Mejor vertical (de la parte de arriba se ve más).' })}
        ${campoImagen('portada.logo', 'Imagen para compartir (opcional)', { ayuda: 'La que aparece al compartir el enlace en WhatsApp o redes. Si no hay, se usa la foto de la portada.' })}
      </div>
    </div>
  </section>
  <section class="tarjeta">
    <h2><span>Titulares de la portada</span><small>${llamados.length} de 3</small></h2>
    <p class="nota-suave">Van abajo de la frase del editorial, con su número de página. Escribe una frase corta para cada uno.</p>
    <ul class="lista rv-filas">${llamados.map((l, i) => `<li class="rv-fila">
      <span class="rv-num-fila">${i + 1}</span>
      <div class="campos">
        <label>Artículo<select data-rv-campo="portada.llamados.${i}.slug">${opcionesArt(l.slug)}</select></label>
        ${campo(`portada.llamados.${i}.linea`, 'Titular', { max: 90, ph: 'Frase corta para la portada' })}
      </div>
      ${mover('llamados', i, llamados.length, l.linea || 'titular')}
    </li>`).join('')}</ul>
    ${llamados.length < 3 ? '<button type="button" class="btn btn-sec" data-rv-agregar="llamados">+ Agregar titular</button>' : ''}
  </section>`;
}

/* ---------- Editorial ---------- */
function panelEditorial() {
  const e = datos().editorial || {};
  return `<section class="tarjeta">
    <h2><span>Editorial</span><small>Págs. 04–05 del tomo</small></h2>
    <div class="campos">
      ${campo('editorial.titulo', 'Título', { ancho: true, max: 200, ayuda: 'Se usa también como bajada del tomo. Lo que va antes de « y » se muestra como título grande.' })}
      <label class="ancho">Texto
        <textarea data-rv-parrafos="editorial.parrafos" rows="12" maxlength="12000">${esc((e.parrafos || []).join('\n\n'))}</textarea>
        <small class="muted campo-ayuda">Deja una línea en blanco entre párrafos. El primero empieza con letra grande.</small></label>
      ${campo('editorial.firma', 'Firma', { max: 80, ph: 'Ej: La Gabi' })}
      ${campoImagen('editorial.imagen', 'Imagen del editorial', { ayuda: 'Va al lado del texto. Por ejemplo, un collage del equipo.' })}
    </div>
  </section>`;
}

/* ---------- Secciones ---------- */
function panelSecciones(T) {
  const ss = datos().secciones || [];
  const nArt = id => (datos().articulos || []).filter(a => a.seccion === id).length;
  return `<section class="tarjeta">
    <h2><span>Secciones</span><small>En este orden aparecen en el sumario y en el tomo</small></h2>
    <p class="nota-suave">Cada sección abre con su número grande, su título, su texto y (si tiene) su collage. Las secciones sin artículos no se muestran en el sitio.</p>
    <ul class="lista rv-filas">${ss.map((s, i) => `<li class="rv-fila" id="rv-sec-${esc(s.id)}">
      <span class="rv-num-fila">${String(i + 1).padStart(2, '0')}</span>
      <div class="campos">
        ${campo(`secciones.${i}.titulo`, 'Título *', { max: 80 })}
        <p class="nota-suave rv-dato-fila">${nArt(s.id)} ${nArt(s.id) === 1 ? 'artículo' : 'artículos'}${T.secs.find(x => x.id === s.id) ? ` · desde la pág. ${T.secs.find(x => x.id === s.id).pag}` : ''}</p>
        ${campo(`secciones.${i}.texto`, 'Texto de la sección', { tipo: 'texto', filas: 2, max: 400 })}
        ${campoImagen(`secciones.${i}.collage`, 'Collage (opcional)', { ayuda: 'Imagen vertical que acompaña la apertura de la sección.' })}
      </div>
      ${mover('secciones', i, ss.length, s.titulo)}
    </li>`).join('')}</ul>
    <button type="button" class="btn btn-sec" data-rv-agregar="secciones">+ Nueva sección</button>
  </section>
  <section class="tarjeta">
    <h2><span>Sección destacada</span><small>Va al final del tomo, con un recuadro de color</small></h2>
    <p class="nota-suave">Para el reportaje largo del tomo («A Fondo»). Se usa si algún artículo está en esta sección.</p>
    <div class="campos">
      ${campo('a_fondo.titulo', 'Nombre', { max: 60, ph: 'A Fondo' })}
      ${campo('a_fondo.texto', 'Texto', { tipo: 'texto', filas: 2, max: 400 })}
    </div>
  </section>`;
}

/* ---------- Autores ---------- */
function panelAutores() {
  const as = datos().autores || [];
  const nArt = id => (datos().articulos || []).filter(a => a.autor === id).length;
  return `<section class="tarjeta">
    <h2><span>Autores</span><small>${as.length} en este tomo</small></h2>
    <p class="nota-suave">Quienes escriben en el tomo. Su imagen aparece en la firma de cada artículo y en «El equipo de este tomo».</p>
    <ul class="lista rv-filas">${as.map((p, i) => `<li class="rv-fila">
      <div class="campos">
        ${campo(`autores.${i}.nombre`, 'Nombre *', { max: 80 })}
        <p class="nota-suave rv-dato-fila">${nArt(p.id)} ${nArt(p.id) === 1 ? 'artículo' : 'artículos'}</p>
        ${campoImagen(`autores.${i}`, 'Imagen', { plano: true, quitar: false, ayuda: 'Una foto de la persona, mejor vertical (por ejemplo 420 × 525).' })}
        ${campo(`autores.${i}.descripcion`, 'Descripción (opcional)', { tipo: 'texto', filas: 2, max: 300, ayuda: 'Va bajo su nombre al final de sus artículos. Si queda vacía, dice «Parte del equipo que escribe Revisteros…».' })}
        ${campo(`autores.${i}.video`, 'Video (opcional)', { tipo: 'url', max: 300, ancho: true, ph: '/revisteros/video/nombre.mp4', ayuda: 'Dirección de un video MP4 de la persona. Al final de sus artículos, su foto lleva un botón para verlo ahí mismo.' })}
      </div>
      ${mover('autores', i, as.length, p.nombre)}
    </li>`).join('')}</ul>
    <button type="button" class="btn btn-sec" data-rv-agregar="autores">+ Nueva persona</button>
  </section>`;
}

/* ---------- Juegos ---------- */
function panelJuegos() {
  const js = datos().juegos || [];
  return `<section class="tarjeta">
    <h2><span>Juegos y trivias</span><small>Al final del tomo; se abren en otra pestaña</small></h2>
    <ul class="lista rv-filas">${js.map((j, i) => `<li class="rv-fila">
      <span class="rv-num-fila">${i + 1}</span>
      <div class="campos">
        ${campo(`juegos.${i}.titulo`, 'Nombre *', { max: 60 })}
        ${campo(`juegos.${i}.url`, 'Enlace *', { tipo: 'url', max: 500, ph: 'https://…' })}
        ${campo(`juegos.${i}.texto`, 'Descripción', { ancho: true, max: 200 })}
      </div>
      ${mover('juegos', i, js.length, j.titulo)}
    </li>`).join('')}</ul>
    <button type="button" class="btn btn-sec" data-rv-agregar="juegos">+ Nuevo juego</button>
  </section>`;
}

/* ---------- Artículos ---------- */
function panelArticulos(T) {
  const d = datos(), arts = d.articulos || [];
  const secciones = [...(d.secciones || []), { id: 'a-fondo', titulo: (d.a_fondo || {}).titulo || 'A Fondo' }];
  const sueltos = arts.filter(a => !secciones.some(s => s.id === a.seccion));
  const fila = a => {
    const i = arts.indexOf(a), x = T.porSlug[a.slug], img = (a.bloques || []).find(b => b.t === 'img' && b.src);
    const hermanos = arts.filter(o => o.seccion === a.seccion), j = hermanos.indexOf(a);
    return `<li class="fila-click" data-rv-abrir="${i}" ${qAttr(a.titulo, T.autor(a.autor).nombre)}>
      ${img ? `<img class="miniatura" src="${esc(urlImagen(img.src))}" alt="" loading="lazy">` : '<span class="miniatura vacia">Sin foto</span>'}
      <div class="txt"><b>${esc(a.titulo || 'Sin título')}</b><small>${esc(T.autor(a.autor).nombre)}${x ? ` · pág. ${x.pag}` : ''} · ${R().minutos(a)} min</small></div>
      <span class="mover">
        <button type="button" data-rv-mover-art="${i}" data-dir="-1" aria-label="Subir ${esc(a.titulo)}" ${j === 0 ? 'disabled' : ''}>↑</button>
        <button type="button" data-rv-mover-art="${i}" data-dir="1" aria-label="Bajar ${esc(a.titulo)}" ${j === hermanos.length - 1 ? 'disabled' : ''}>↓</button>
      </span>
    </li>`;
  };
  return `<section class="tarjeta">
    <h2><span>Artículos</span><small>${arts.length} · ordenados como en el sumario</small></h2>
    <div class="controles-lista">
      <p class="nota-suave">Toca un artículo para editarlo. Con las flechas cambias su orden dentro de la sección.</p>
      <button type="button" class="btn" data-rv-nuevo-articulo>+ Nuevo artículo</button>
    </div>
    ${arts.length > 6 ? buscador('rv-articulos', 'Buscar un artículo o autor') : ''}
    <div data-filtrable="rv-articulos">
    ${secciones.map(s => { const lista = arts.filter(a => a.seccion === s.id); return lista.length ? `<h3 class="eyebrow rv-grupo">${esc(s.titulo)}</h3><ul class="lista productos">${lista.map(fila).join('')}</ul>` : ''; }).join('')}
    ${sueltos.length ? `<h3 class="eyebrow rv-grupo">Sin sección (no se ven en el sitio)</h3><ul class="lista productos">${sueltos.map(fila).join('')}</ul>` : ''}
    ${sinResultados('Ningún artículo coincide.')}
    </div>
    ${arts.length ? '' : '<p class="vacio">Este tomo aún no tiene artículos. Crea el primero con «+ Nuevo artículo».</p>'}
  </section>`;
}

function panelArticulo(T) {
  const d = datos(), i = ui.rv.articulo, a = (d.articulos || [])[i];
  if (!a) { ui.rv.articulo = null; return panelArticulos(T); }
  const base = `articulos.${i}`, x = T.porSlug[a.slug];
  const secciones = [...(d.secciones || []), { id: 'a-fondo', titulo: `${(d.a_fondo || {}).titulo || 'A Fondo'} (destacada, al final)` }];
  const bloques = a.bloques || [];
  const primeraImg = bloques.findIndex(b => b.t === 'img' && b.src);
  return `<section class="tarjeta">
    <div class="rv-art-cab">
      <button type="button" class="enlace-texto" data-rv-volver>← Todos los artículos</button>
      ${x ? `<span class="nota-suave">Págs. ${x.pag}–${x.pagFin} · ${R().minutos(a)} min de lectura</span>` : ''}
      ${publicado(ui.rv.tomo)?.articulos?.some(o => o.slug === a.slug) ? `<a class="enlace-texto" href="${SITIO_URL}/revisteros/tomo-${ui.rv.tomo}/${esc(a.slug)}" target="_blank" rel="noopener">Ver en el sitio ↗</a>` : ''}
    </div>
    <div class="campos">
      ${campo(`${base}.titulo`, 'Título *', { ancho: true, max: 200 })}
      <label>Sección<select data-rv-campo="${base}.seccion">${secciones.map(s => `<option value="${esc(s.id)}" ${s.id === a.seccion ? 'selected' : ''}>${esc(s.titulo)}</option>`).join('')}</select></label>
      <label>Autor<select data-rv-campo="${base}.autor">${(d.autores || []).map(p => `<option value="${esc(p.id)}" ${p.id === a.autor ? 'selected' : ''}>${esc(p.nombre)}</option>`).join('')}</select></label>
      <label class="ancho">Dirección del artículo
        <span class="rv-direccion"><span>spectrumpro.cl/revisteros/tomo-${ui.rv.tomo}/</span><input data-rv-slug="${i}" value="${esc(a.slug)}" maxlength="60" autocomplete="off" placeholder="se crea sola con el título"></span>
        <small class="muted campo-ayuda">Solo minúsculas, números y guiones. Si el artículo ya está publicado y la cambias, los enlaces que se hayan compartido dejan de funcionar.</small></label>
    </div>
  </section>
  <section class="tarjeta">
    <h2><span>Contenido</span><small>${bloques.length} bloques</small></h2>
    <p class="nota-suave">El artículo se arma con bloques, de arriba hacia abajo. La primera imagen es la portada del artículo (va arriba, junto al título). Si pegas un texto largo con líneas en blanco en un párrafo, se separa solo en varios párrafos.</p>
    <ol class="rv-bloques">${bloques.map((b, j) => bloque(b, `${base}.bloques.${j}`, j, bloques.length, j === primeraImg)).join('')}</ol>
    <div class="rv-agregar-bloque" role="group" aria-label="Agregar un bloque al final">
      <span class="nota-suave">Agregar al final:</span>
      ${Object.entries(BLOQUES).map(([t, [n, ico]]) => `<button type="button" class="btn btn-sec btn-peq" data-rv-bloque-nuevo="${t}"><span aria-hidden="true">${ico}</span> ${n}</button>`).join('')}
    </div>
  </section>
  <section class="tarjeta rv-zona-peligro">
    <button type="button" class="btn btn-sec" data-rv-eliminar-articulo>Eliminar este artículo</button>
  </section>`;
}
function bloque(b, ruta, j, total, esPortada) {
  const [nombre, ico] = BLOQUES[b.t] || ['Bloque', '?'];
  let cuerpo = '';
  if (b.t === 'p') cuerpo = `<textarea data-rv-campo="${ruta}.x" data-rv-parrafo="${j}" rows="${Math.min(14, Math.max(3, Math.ceil(String(b.x || '').length / 90)))}" maxlength="8000" aria-label="Párrafo">${esc(b.x || '')}</textarea>`;
  else if (b.t === 'h2' || b.t === 'h3') cuerpo = `<input data-rv-campo="${ruta}.x" value="${esc(b.x || '')}" maxlength="200" aria-label="${nombre}" autocomplete="off">`;
  else if (b.t === 'img') cuerpo = `${campoImagen(ruta, esPortada ? 'Imagen (portada del artículo)' : 'Imagen', { quitar: false })}${campo(`${ruta}.pie`, 'Pie de foto (opcional)', { ancho: true, max: 200 })}`;
  else if (b.t === 'yt') cuerpo = `<div class="campos"><label>Enlace o código del video<input data-rv-yt="${ruta}" value="${esc(b.id ? 'https://youtu.be/' + b.id : '')}" placeholder="https://youtu.be/…" autocomplete="off"></label>${campo(`${ruta}.titulo`, 'Título del video', { max: 160 })}</div>`;
  else if (b.t === 'dato') { const [k, ...r] = String(b.x || '').split(':'); cuerpo = `<div class="campos"><label>Dato<input data-rv-dato="${ruta}" data-parte="k" value="${esc(k)}" placeholder="Ej: Fecha de estreno" maxlength="60" autocomplete="off"></label><label>Valor<input data-rv-dato="${ruta}" data-parte="v" value="${esc(r.join(':').trim())}" placeholder="Ej: 2 de octubre de 1998" maxlength="200" autocomplete="off"></label></div><small class="muted">Los datos seguidos se muestran juntos, como una ficha. Si el dato es «Calificación» se destaca.</small>`; }
  else if (b.t === 'lista') cuerpo = `<textarea data-rv-lista="${ruta}" rows="${Math.max(3, (b.items || []).length + 1)}" maxlength="4000" aria-label="Lista">${esc((b.items || []).join('\n'))}</textarea><small class="muted">Un punto por línea. Las direcciones web (ej: elbiografo.cl/cine) se vuelven enlaces.</small>`;
  else if (b.t === 'enlace') cuerpo = `<div class="campos">${campo(`${ruta}.titulo`, 'Texto del botón', { max: 80, ph: 'Ver la entrevista' })}${campo(`${ruta}.url`, 'Enlace', { tipo: 'url', max: 500, ph: 'https://…' })}</div>`;
  return `<li class="rv-bloque rv-bloque-${b.t}" id="rv-bloque-${j}">
    <div class="rv-bloque-cab"><span class="rv-bloque-tipo"><span aria-hidden="true">${ico}</span> ${nombre}</span>
      <span class="mover">
        <button type="button" data-rv-bloque-mover="${j}" data-dir="-1" aria-label="Subir bloque" ${j === 0 ? 'disabled' : ''}>↑</button>
        <button type="button" data-rv-bloque-mover="${j}" data-dir="1" aria-label="Bajar bloque" ${j === total - 1 ? 'disabled' : ''}>↓</button>
        <button type="button" data-rv-bloque-insertar="${j}" aria-label="Agregar un bloque debajo" title="Agregar un bloque debajo">＋</button>
        <button type="button" data-rv-bloque-quitar="${j}" aria-label="Eliminar bloque" title="Eliminar bloque">✕</button>
      </span></div>
    ${cuerpo}
  </li>`;
}

/* =====================================================================
   Edición
   ===================================================================== */
function nuevoElemento(tipo, d) {
  if (tipo === 'llamados') { const usados = new Set((d.portada.llamados || []).map(l => l.slug)); const a = (d.articulos || []).find(x => !usados.has(x.slug)); return { slug: a ? a.slug : '', linea: a ? a.titulo : '' }; }
  if (tipo === 'secciones') return { id: '', titulo: '', texto: '' };
  if (tipo === 'autores') return { id: '', nombre: '', imagen: R().AVE, w: 700, h: 744 };
  if (tipo === 'juegos') return { titulo: '', texto: '', url: '' };
  return {};
}
const listaDe = (d, tipo) => tipo === 'llamados' ? ((d.portada ??= {}).llamados ??= []) : (d[tipo] ??= []);
const unico = (base, usados) => { let s = base || 'nuevo', k = 2; while (usados.has(s)) s = `${base}-${k++}`; return s; };

async function quitarElemento(tipo, i) {
  const d = datos(), el = listaDe(d, tipo)[i];
  if (tipo === 'secciones' && (d.articulos || []).some(a => a.seccion === el.id)) { toast('Esta sección tiene artículos. Muévelos a otra sección o elimínalos antes.', 'error'); return; }
  if (tipo === 'autores' && (d.articulos || []).some(a => a.autor === el.id)) { toast('Esta persona firma artículos del tomo. Cambia su autor o elimínalos antes.', 'error'); return; }
  const nombre = { secciones: 'la sección', autores: 'a esta persona', juegos: 'el juego', llamados: 'el titular' }[tipo];
  if (tipo !== 'llamados' && !(await confirmar(`¿Eliminar ${nombre}?`, 'Se quita del borrador. No se publica hasta que guardes.', 'Eliminar'))) return;
  editar(d => listaDe(d, tipo).splice(i, 1), { pintar: true });
}
function moverEn(lista, i, dir) { const j = i + dir; if (j < 0 || j >= lista.length) return; [lista[i], lista[j]] = [lista[j], lista[i]]; }

// Imagen: medir, reducir (manteniendo la transparencia) y subir al bucket «sitio».
function medir(src) {
  return new Promise(res => { const im = new Image(); im.onload = () => res({ w: im.naturalWidth, h: im.naturalHeight }); im.onerror = () => res({ w: 0, h: 0 }); im.src = urlImagen(src); });
}
function prepararFoto(archivo, max = 1600) {
  return new Promise((res, rej) => {
    if (!/^image\/(jpeg|png|webp)$/.test(archivo.type)) { rej(new Error('Usa una imagen JPG, PNG o WebP.')); return; }
    const url = URL.createObjectURL(archivo);
    const img = new Image();
    img.onload = () => {
      const k = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
      const c = document.createElement('canvas');
      c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
      const g = c.getContext('2d'), transparente = archivo.type !== 'image/jpeg';
      if (!transparente) { g.fillStyle = '#ffffff'; g.fillRect(0, 0, c.width, c.height); }
      g.drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      c.toBlob(b => b ? (b.size > 3 * 1048576 ? rej(new Error('La imagen sigue siendo muy pesada. Prueba con una más pequeña.')) : res({ blob: b, w: c.width, h: c.height })) : rej(new Error('No se pudo procesar la imagen.')),
        transparente ? 'image/webp' : 'image/jpeg', 0.86);
    };
    img.onerror = () => { URL.revokeObjectURL(url); rej(new Error('No se pudo leer la imagen. Prueba con un JPG o PNG.')); };
    img.src = url;
  });
}
function ponerImagen(ruta, plano, { src, w, h }) {
  editar(d => {
    if (plano) { const o = leer(d, ruta); Object.assign(o, { imagen: src, w, h }); }
    else { const prev = leer(d, ruta); poner(d, ruta, { ...(prev && typeof prev === 'object' ? prev : {}), src, w, h }); }
  }, { pintar: true });
}
async function abrirGaleria(alElegir) {
  let dlg = $('#dlg-rv-galeria');
  if (!dlg) { dlg = document.createElement('dialog'); dlg.id = 'dlg-rv-galeria'; dlg.className = 'dialogo dialogo-ancho'; dlg.setAttribute('aria-labelledby', 'rv-galeria-titulo'); document.body.append(dlg); }
  // Imágenes de la revista: todas las que usan los tomos.
  const propias = new Set();
  const juntar = o => { if (!o || typeof o !== 'object') return; for (const [k, x] of Object.entries(o)) { if ((k === 'src' || k === 'imagen') && typeof x === 'string' && x) propias.add(x); else juntar(x); } };
  numeros().forEach(n => juntar(datos(n)));
  const pintarG = subidas => {
    const grupo = (titulo, lista) => lista.length ? `<h3 class="eyebrow">${esc(titulo)}</h3><div class="galeria-sitio">${lista.map(u => `<button type="button" data-rv-galeria-url="${esc(u)}" title="${esc(u.split('/').pop())}"><img src="${esc(urlImagen(u))}" alt="" loading="lazy"></button>`).join('')}</div>` : '';
    dlg.innerHTML = `<header class="dlg-cab"><h2 id="rv-galeria-titulo">Elegir una imagen</h2><button type="button" class="cerrar" data-cerrar aria-label="Cerrar">×</button></header>
      <div class="dlg-cuerpo">
        ${subidas == null ? '<p class="nota-suave"><span class="giro giro-peq" aria-hidden="true"></span> Buscando las imágenes subidas…</p>' : grupo('Subidas desde la plataforma', subidas.filter(u => !propias.has(u)))}
        ${grupo('Imágenes de la revista', [...propias])}
      </div>`;
  };
  abrirGaleria.alElegir = alElegir;
  pintarG(null);
  dlg.showModal();
  try { pintarG(await D.fotosSitio()); } catch { pintarG([]); }
}

/* ---------- validar y guardar ---------- */
function preparar(d0) {
  const d = copia(d0), errores = [];
  d.anio = String(d.anio ?? '').trim();
  if (!d.anio) errores.push('Falta el año del tomo (pestaña Portada).');
  const idsSec = new Set();
  (d.secciones || []).forEach((s, i) => {
    s.titulo = String(s.titulo || '').trim(); s.texto = String(s.texto || '').trim();
    if (!s.titulo) errores.push(`La sección ${i + 1} no tiene título.`);
    if (!s.id) s.id = unico(slugDe(s.titulo) || 'seccion', new Set([...idsSec, 'a-fondo', 'sumario', 'editorial', 'autores', 'juegos']));
    idsSec.add(s.id);
    if (!s.collage || !s.collage.src) delete s.collage;
  });
  const idsAut = new Set();
  (d.autores || []).forEach((p, i) => {
    p.nombre = String(p.nombre || '').trim();
    if (!p.nombre) errores.push(`La persona ${i + 1} de Autores no tiene nombre.`);
    p.video = String(p.video || '').trim(); if (!p.video) delete p.video;
    p.descripcion = String(p.descripcion || '').trim(); if (!p.descripcion) delete p.descripcion;
    if (!p.id) p.id = unico(slugDe(p.nombre) || 'autor', idsAut);
    idsAut.add(p.id);
  });
  const slugs = new Set();
  (d.articulos || []).forEach((a, i) => {
    a.titulo = String(a.titulo || '').trim();
    const n = `«${a.titulo || 'Artículo ' + (i + 1)}»`;
    if (!a.titulo) errores.push(`El artículo ${i + 1} no tiene título.`);
    a.slug = slugDe(a.slug || a.titulo);
    if (!a.slug) a.slug = 'articulo';
    if (slugs.has(a.slug)) errores.push(`Dos artículos tienen la misma dirección (${a.slug}). Cambia la de ${n}.`);
    slugs.add(a.slug);
    if (!idsSec.has(a.seccion) && a.seccion !== 'a-fondo') errores.push(`${n} no tiene una sección válida.`);
    if (!idsAut.has(a.autor)) errores.push(`${n} no tiene autor.`);
    a.bloques = (a.bloques || []).filter(b => b.t === 'img' ? b.src : b.t === 'yt' ? b.id : b.t === 'lista' ? (b.items || []).length : b.t === 'enlace' ? b.url : String(b.x || '').trim());
    for (const b of a.bloques) {
      if (b.x != null) b.x = String(b.x).trim();
      if (b.t === 'enlace' && !/^https?:\/\//.test(b.url)) errores.push(`${n}: el enlace del botón «${b.titulo || ''}» debe empezar con https://`);
    }
    if (!a.bloques.some(b => b.t === 'p')) errores.push(`${n} no tiene ningún párrafo.`);
  });
  (d.juegos || []).forEach((j, i) => {
    j.titulo = String(j.titulo || '').trim(); j.url = String(j.url || '').trim();
    if (!j.titulo) errores.push(`El juego ${i + 1} no tiene nombre.`);
    if (!/^https?:\/\//.test(j.url)) errores.push(`El enlace del juego «${j.titulo || i + 1}» debe empezar con https://`);
  });
  if (d.portada) d.portada.llamados = (d.portada.llamados || []).filter(l => l.slug && String(l.linea || '').trim() && slugs.has(l.slug)).slice(0, 3);
  if (d.portada && (!d.portada.logo || !d.portada.logo.src)) delete d.portada.logo;
  return { datos: d, errores };
}
async function guardar(btn) {
  const n = ui.rv.tomo, b = borradores[n];
  if (!b) return;
  const { datos: d, errores } = preparar(b.datos);
  if (errores.length) { toast(errores[0] + (errores.length > 1 ? ` (y ${errores.length - 1} más)` : ''), 'error'); return; }
  d.tomo = n;
  if (b.visible && !(d.articulos || []).length) { toast('Un tomo sin artículos no se puede mostrar en el sitio. Desmarca «Mostrar en el sitio» o agrega un artículo.', 'error'); return; }
  try {
    botonOcupado(btn, true, 'Publicando…');
    const r = await D.guardarTomoRevista(n, d, b.visible);
    S.revista.filas[n] = { tomo: n, visible: b.visible, actualizado: r?.actualizado || new Date().toISOString(), datos: d };
    delete borradores[n]; guardarBorradores();
    toast(b.visible ? `Tomo ${n} publicado en spectrumpro.cl` : `Tomo ${n} guardado (oculto en el sitio)`);
    render();
  } catch (e) { toast(e.message, 'error'); botonOcupado(btn, false); }
}

/* =====================================================================
   Vista previa en vivo
   ===================================================================== */
let previa = null, previaLista = false, previaRuta = '', previaEspera = null;
function rutaPrevia() {
  const n = ui.rv.tomo, base = `/revisteros/tomo-${n}`;
  if (ui.rv.tab === 'articulos' && ui.rv.articulo != null) { const a = datos().articulos?.[ui.rv.articulo]; if (a?.slug) return `${base}/${a.slug}`; }
  return base + ({ editorial: '#editorial', autores: '#autores', juegos: '#juegos', secciones: '#sumario' }[ui.rv.tab] || '');
}
function abrirPrevia() {
  if (!previa) {
    previa = document.createElement('dialog');
    previa.className = 'panel-previa';
    previa.setAttribute('aria-label', 'Vista previa de la revista');
    previa.innerHTML = `<header>
        <b>Vista previa</b><span class="nota-suave">Muestra el borrador del tomo sin publicarlo. Nadie más lo ve.</span>
        <div class="seg" role="group" aria-label="Tamaño">
          <button type="button" data-rv-previa-ancho="" aria-pressed="true">Computador</button><button type="button" data-rv-previa-ancho="390" aria-pressed="false">Celular</button>
        </div>
        <button type="button" class="cerrar" data-rv-previa-cerrar aria-label="Cerrar vista previa">×</button>
      </header>
      <div class="previa-marco"><iframe title="Vista previa de Revisteros" referrerpolicy="no-referrer"></iframe></div>`;
    document.body.append(previa);
    previa.addEventListener('close', () => document.body.classList.remove('con-previa'));
  }
  previaRuta = '';
  document.body.classList.add('con-previa');
  previa.show();
  enviarPrevia();
}
function enviarPrevia() {
  if (!previa?.open || !S.revista || vistaActual() !== 'revisteros') return;
  const r = rutaPrevia(), destino = r.split('#')[0];
  const iframe = previa.querySelector('iframe');
  if (destino !== previaRuta) {
    previaRuta = destino; previaLista = false;
    iframe.src = `${SITIO_URL}${destino}?vista-previa=1${r.includes('#') ? '#' + r.split('#')[1] : ''}`;
    return;   // al cargar, la página avisa con «revista-lista» y ahí se le envía el borrador
  }
  clearTimeout(previaEspera);
  previaEspera = setTimeout(() => {
    if (!previaLista) return;
    const { datos: d } = preparar(datos());
    iframe.contentWindow.postMessage({ tipo: 'revista-vista-previa', tomo: ui.rv.tomo, datos: { ...d, tomo: ui.rv.tomo }, visible: visible() }, SITIO_URL);
  }, 250);
}
window.addEventListener('message', e => {
  if (e.origin !== SITIO_URL || e.data?.tipo !== 'revista-lista' || !previa) return;
  previaLista = true;
  previaRuta = String(e.data.ruta || '').replace(/\/+$/, '') || previaRuta;
  enviarPrevia();
});

/* =====================================================================
   Eventos
   ===================================================================== */
const enRevisteros = () => vistaActual() === 'revisteros' && S.revista;
document.addEventListener('input', ev => {
  if (!enRevisteros()) return;
  const t = ev.target;
  if (t.matches('[data-rv-campo]')) editar(d => poner(d, t.dataset.rvCampo, t.value));
  else if (t.matches('[data-rv-parrafos]')) editar(d => poner(d, t.dataset.rvParrafos, t.value.replace(/\r/g, '').split(/\n\s*\n/).map(p => p.replace(/\s*\n\s*/g, ' ').trim()).filter(Boolean)));
  else if (t.matches('[data-rv-lista]')) editar(d => poner(d, t.dataset.rvLista + '.items', t.value.replace(/\r/g, '').split('\n').map(x => x.trim()).filter(Boolean)));
  else if (t.matches('[data-rv-yt]')) editar(d => poner(d, t.dataset.rvYt + '.id', ytId(t.value)));
  else if (t.matches('[data-rv-dato]')) {
    const caja = t.closest('.rv-bloque'), k = caja.querySelector('[data-parte="k"]').value.replace(/:/g, '').trim(), val = caja.querySelector('[data-parte="v"]').value.trim();
    editar(d => poner(d, t.dataset.rvDato + '.x', k ? `${k}: ${val}` : val));
  }
  else if (t.matches('[data-rv-slug]')) editar(d => { d.articulos[+t.dataset.rvSlug].slug = t.value.toLowerCase().replace(/[^a-z0-9-]/g, '-'); });
  else if (t.matches('[data-rv-color-libre]')) editar(d => { (d.portada ??= {}).color = t.value; });
});
document.addEventListener('change', async ev => {
  if (!enRevisteros()) return;
  const t = ev.target;
  if (t.matches('[data-rv-visible]')) { editar((d, b) => { b.visible = t.checked; }, { pintar: true }); return; }
  if (t.matches('select[data-rv-campo]') || t.matches('[data-rv-color-libre]')) { render(); return; }
  // Un párrafo pegado con líneas en blanco se separa en varios párrafos.
  if (t.matches('[data-rv-parrafo]') && /\n\s*\n/.test(t.value)) {
    const j = +t.dataset.rvParrafo, partes = t.value.replace(/\r/g, '').split(/\n\s*\n/).map(x => x.trim()).filter(Boolean);
    editar(d => d.articulos[ui.rv.articulo].bloques.splice(j, 1, ...partes.map(x => ({ t: 'p', x }))), { pintar: true });
    toast(`Separado en ${partes.length} párrafos`);
    return;
  }
  if (t.matches('[data-rv-subir]')) {
    const f = t.files[0]; t.value = '';
    if (!f) return;
    try {
      const { blob, w, h } = await prepararFoto(f);
      const src = await conCarga(() => D.subirFotoSitio(blob), 'Subiendo imagen…');
      ponerImagen(t.dataset.rvSubir, t.hasAttribute('data-plano'), { src, w, h });
    } catch (e) { toast(e.message, 'error'); }
  }
});
document.addEventListener('click', async ev => {
  const t = ev.target;
  let x;
  if ((x = t.closest('[data-rv-galeria-url]'))) {
    const src = x.dataset.rvGaleriaUrl, fn = abrirGaleria.alElegir;
    x.closest('dialog').close();
    if (fn) fn({ src, ...(await medir(src)) });
    return;
  }
  if (t.closest('[data-rv-previa-cerrar]')) { previa.close(); return; }
  if ((x = t.closest('[data-rv-previa-ancho]'))) {
    $$('[data-rv-previa-ancho]', previa).forEach(b => b.setAttribute('aria-pressed', String(b === x)));
    previa.querySelector('.previa-marco').style.setProperty('--ancho', x.dataset.rvPreviaAncho ? x.dataset.rvPreviaAncho + 'px' : '100%');
    previa.classList.toggle('celular', !!x.dataset.rvPreviaAncho);
    return;
  }
  if (!enRevisteros()) return;
  const D_ = datos();
  if ((x = t.closest('[data-rv-tomo]'))) { ui.rv.tomo = +x.dataset.rvTomo; ui.rv.articulo = null; render(); return; }
  if ((x = t.closest('[data-rv-tab]'))) { ui.rv.tab = x.dataset.rvTab; ui.rv.articulo = null; render(); window.scrollTo(0, 0); return; }
  if (t.closest('[data-rv-previa]')) { abrirPrevia(); return; }
  if (t.closest('[data-rv-guardar]')) { guardar(t.closest('[data-rv-guardar]')); return; }
  if (t.closest('[data-rv-descartar]')) {
    if (!(await confirmar('¿Descartar los cambios?', `Se pierden los cambios sin guardar del Tomo ${ui.rv.tomo}.`, 'Descartar'))) return;
    delete borradores[ui.rv.tomo]; guardarBorradores(); ui.rv.articulo = null; render(); return;
  }
  if ((x = t.closest('[data-rv-color]'))) { editar(d => { (d.portada ??= {}).color = x.dataset.rvColor; }, { pintar: true }); return; }
  if ((x = t.closest('[data-rv-galeria]'))) { const ruta = x.dataset.rvGaleria, plano = x.hasAttribute('data-plano'); abrirGaleria(img => ponerImagen(ruta, plano, img)); return; }
  if ((x = t.closest('[data-rv-quitar-imagen]'))) { const ruta = x.dataset.rvQuitarImagen; editar(d => poner(d, ruta, null), { pintar: true }); return; }
  if ((x = t.closest('[data-rv-agregar]'))) {
    const tipo = x.dataset.rvAgregar;
    editar(d => listaDe(d, tipo).push(nuevoElemento(tipo, d)), { pintar: true });
    const filas = $$('.rv-filas > li'); if (filas.length) { const u = filas[filas.length - 1]; u.scrollIntoView({ behavior: 'smooth', block: 'center' }); u.querySelector('input,textarea,select')?.focus({ preventScroll: true }); }
    return;
  }
  if ((x = t.closest('[data-rv-mover]'))) { editar(d => moverEn(listaDe(d, x.dataset.rvMover), +x.dataset.i, +x.dataset.dir), { pintar: true }); return; }
  if ((x = t.closest('[data-rv-quitar]'))) { quitarElemento(x.dataset.rvQuitar, +x.dataset.i); return; }
  // Artículos
  if ((x = t.closest('[data-rv-mover-art]'))) {
    ev.stopPropagation();
    const i = +x.dataset.rvMoverArt, dir = +x.dataset.dir;
    editar(d => {
      const arts = d.articulos, a = arts[i];
      const hermanos = arts.map((o, k) => [o, k]).filter(([o]) => o.seccion === a.seccion);
      const pos = hermanos.findIndex(([, k]) => k === i), otro = hermanos[pos + dir];
      if (otro) [arts[i], arts[otro[1]]] = [arts[otro[1]], arts[i]];
    }, { pintar: true });
    return;
  }
  if ((x = t.closest('[data-rv-abrir]'))) { ui.rv.articulo = +x.dataset.rvAbrir; render(); window.scrollTo(0, 0); return; }
  if (t.closest('[data-rv-volver]')) { ui.rv.articulo = null; render(); return; }
  if (t.closest('[data-rv-nuevo-articulo]')) {
    if (!(D_.autores || []).length) { toast('Primero agrega al menos una persona en «Autores».', 'error'); ui.rv.tab = 'autores'; render(); return; }
    editar(d => {
      d.articulos ??= [];
      const sec = (d.secciones || [])[0]?.id || 'a-fondo';
      d.articulos.push({ slug: '', seccion: sec, titulo: '', autor: d.autores[0].id, bloques: [{ t: 'img', src: '', w: 0, h: 0 }, { t: 'p', x: '' }] });
      ui.rv.articulo = d.articulos.length - 1;
    }, { pintar: true });
    window.scrollTo(0, 0);
    $('[data-rv-campo$=".titulo"]')?.focus();
    return;
  }
  if (t.closest('[data-rv-eliminar-articulo]')) {
    const a = D_.articulos[ui.rv.articulo];
    if (!(await confirmar('¿Eliminar este artículo?', `«${a.titulo || 'Sin título'}» se quita del Tomo ${ui.rv.tomo} al guardar.`, 'Eliminar'))) return;
    editar(d => { const [q] = d.articulos.splice(ui.rv.articulo, 1); if (d.portada?.llamados) d.portada.llamados = d.portada.llamados.filter(l => l.slug !== q.slug); });
    ui.rv.articulo = null; render(); return;
  }
  if ((x = t.closest('[data-rv-bloque-nuevo]')) || (x = t.closest('[data-rv-bloque-insertar]'))) {
    if (x.dataset.rvBloqueInsertar != null) { elegirBloque(+x.dataset.rvBloqueInsertar + 1); return; }
    agregarBloque(x.dataset.rvBloqueNuevo); return;
  }
  if ((x = t.closest('[data-rv-bloque-mover]'))) { editar(d => moverEn(d.articulos[ui.rv.articulo].bloques, +x.dataset.rvBloqueMover, +x.dataset.dir), { pintar: true }); document.getElementById('rv-bloque-' + (+x.dataset.rvBloqueMover + +x.dataset.dir))?.scrollIntoView({ block: 'center' }); return; }
  if ((x = t.closest('[data-rv-bloque-quitar]'))) {
    const j = +x.dataset.rvBloqueQuitar, b = D_.articulos[ui.rv.articulo].bloques[j];
    const lleno = b.x || b.src || b.id || (b.items || []).length || b.url;
    if (lleno && !(await confirmar('¿Eliminar este bloque?', `Se quita el bloque «${BLOQUES[b.t]?.[0] || ''}» del artículo.`, 'Eliminar'))) return;
    editar(d => d.articulos[ui.rv.articulo].bloques.splice(j, 1), { pintar: true }); return;
  }
  if (t.closest('[data-rv-nuevo-tomo]')) { nuevoTomo(); return; }
  if (t.closest('[data-rv-eliminar-tomo]')) { eliminarTomo(); return; }
});
const bloqueVacio = tipo => ({ p: { t: 'p', x: '' }, h2: { t: 'h2', x: '' }, h3: { t: 'h3', x: '' }, img: { t: 'img', src: '', w: 0, h: 0, pie: '' }, yt: { t: 'yt', id: '', titulo: '' }, dato: { t: 'dato', x: '' }, lista: { t: 'lista', items: [] }, enlace: { t: 'enlace', titulo: '', url: '' } }[tipo]);
function agregarBloque(tipo, pos = null) {
  let j;
  editar(d => { const bs = d.articulos[ui.rv.articulo].bloques ??= []; j = pos == null ? bs.length : pos; bs.splice(j, 0, bloqueVacio(tipo)); }, { pintar: true });
  const el = document.getElementById('rv-bloque-' + j);
  if (el) { el.scrollIntoView({ behavior: 'smooth', block: 'center' }); el.querySelector('textarea,input:not([type=file])')?.focus({ preventScroll: true }); }
}
function elegirBloque(pos) {
  let dlg = $('#dlg-rv-bloque');
  if (!dlg) { dlg = document.createElement('dialog'); dlg.id = 'dlg-rv-bloque'; dlg.className = 'dialogo'; dlg.setAttribute('aria-labelledby', 'rv-bloque-titulo'); document.body.append(dlg); }
  dlg.innerHTML = `<header class="dlg-cab"><h2 id="rv-bloque-titulo">Agregar un bloque</h2><button type="button" class="cerrar" data-cerrar aria-label="Cerrar">×</button></header>
    <div class="dlg-cuerpo rv-elegir-bloque">${Object.entries(BLOQUES).map(([t, [n, ico]]) => `<button type="button" class="btn btn-sec" data-rv-bloque-tipo="${t}"><span aria-hidden="true">${ico}</span> ${n}</button>`).join('')}</div>`;
  dlg.onclick = e => { const b = e.target.closest('[data-rv-bloque-tipo]'); if (b) { dlg.close(); agregarBloque(b.dataset.rvBloqueTipo, pos); } };
  dlg.showModal();
}

/* ---------- tomos ---------- */
async function nuevoTomo() {
  const nums = numeros(), sig = (nums[0] || 0) + 1;
  let dlg = $('#dlg-rv-tomo');
  if (!dlg) { dlg = document.createElement('dialog'); dlg.id = 'dlg-rv-tomo'; dlg.className = 'dialogo'; dlg.setAttribute('aria-labelledby', 'rv-tomo-titulo'); document.body.append(dlg); }
  const base = nums.length ? nums[0] : null;
  dlg.innerHTML = `<form method="dialog" id="form-rv-tomo">
    <header class="dlg-cab"><h2 id="rv-tomo-titulo">Nuevo tomo</h2><button type="button" class="cerrar" data-cerrar aria-label="Cerrar">×</button></header>
    <div class="dlg-cuerpo"><div class="campos">
      <label>Número del tomo<input name="tomo" type="number" min="1" max="999" value="${sig}" required></label>
      <label>Año<input name="anio" value="${new Date().getFullYear()}" maxlength="20" required></label>
      ${base ? `<label class="check-suelto ancho"><input type="checkbox" name="copiar" checked> Partir con las secciones y los autores del Tomo ${base}</label>` : ''}
    </div>
    <p class="nota-suave">El tomo nuevo queda <b>oculto</b> en el sitio mientras lo armas. Puedes revisarlo con la vista previa y, cuando esté listo, marcar «Mostrar en el sitio» y publicarlo.</p></div>
    <footer class="dlg-pie"><button type="button" class="btn btn-sec" data-cerrar>Cancelar</button><button type="submit" class="btn">Crear tomo</button></footer>
  </form>`;
  dlg.querySelector('form').onsubmit = e => {
    e.preventDefault();
    const f = e.target.elements, n = Math.round(+f.tomo.value);
    if (!(n >= 1 && n <= 999)) { toast('Escribe un número de tomo entre 1 y 999.', 'error'); return; }
    if (nums.includes(n)) { toast(`El Tomo ${n} ya existe.`, 'error'); return; }
    const b = base && f.copiar?.checked ? datos(base) : null;
    borradores[n] = { visible: false, datos: {
      tomo: n, anio: f.anio.value.trim(),
      portada: { color: Object.keys(COLORES_TAPA)[n % Object.keys(COLORES_TAPA).length], imagen: null, llamados: [] },
      editorial: { titulo: '', parrafos: [], firma: b?.editorial?.firma || '' },
      secciones: b ? copia(b.secciones || []).map(s => { delete s.collage; return s; }) : [],
      a_fondo: copia(b?.a_fondo || { titulo: 'A Fondo', texto: '' }),
      autores: b ? copia(b.autores || []) : [], articulos: [], juegos: b ? copia(b.juegos || []) : [],
    } };
    guardarBorradores();
    dlg.close();
    Object.assign(ui.rv, { tomo: n, tab: 'portada', articulo: null });
    render();
    toast(`Tomo ${n} creado como borrador. Publícalo con «Guardar y publicar».`);
  };
  dlg.showModal();
}
async function eliminarTomo() {
  const n = ui.rv.tomo, estatico = !!S.revista.estaticos[n];
  const ok = await confirmar(estatico ? `¿Volver el Tomo ${n} a la versión del sitio?` : `¿Eliminar el Tomo ${n}?`,
    estatico ? 'Se borra lo guardado en la plataforma y el tomo vuelve a verse como venía en el sitio. Los cambios hechos aquí se pierden.'
      : 'Se borra el tomo completo, con todos sus artículos. No se puede deshacer.', estatico ? 'Volver a la versión del sitio' : 'Eliminar tomo');
  if (!ok) return;
  try {
    if (fila(n)) await conCarga(() => D.eliminarTomoRevista(n), 'Eliminando…');
    delete S.revista.filas[n]; delete borradores[n]; guardarBorradores();
    ui.rv.articulo = null;
    toast(estatico ? `El Tomo ${n} volvió a la versión del sitio` : `Tomo ${n} eliminado`);
    render();
  } catch (e) { toast(e.message, 'error'); }
}

window.addEventListener('beforeunload', ev => { if (Object.keys(borradores).length && vistaActual() === 'revisteros') { ev.preventDefault(); ev.returnValue = ''; } });

VISTAS.revisteros = vistaRevisteros;
})();
