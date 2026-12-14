'use strict';
/* Revisteros en el navegador:
   · Visor que amplía las imágenes de los artículos.
   · Contenido editado en la plataforma del equipo (gestionspectrumpro.cl, sección «Revisteros»): se lee de
     Supabase (función revista_publica) y, si la página publicada muestra otra cosa, se vuelve a pintar con
     /revisteros/revista.js. Así un cambio se ve en el sitio apenas se guarda, sin volver a generar nada.
     Los tomos y artículos nuevos, que aún no tienen página estática, llegan a /revisteros/plantilla.
   · Vista previa: la plataforma abre la página en un marco con ?vista-previa y le envía el borrador. */
(() => {
  /* ---------- Visor de imágenes ---------- */
  if (typeof HTMLDialogElement === 'function') {
    let visor = null;
    const abrir = img => {
      if (!visor) {
        visor = document.createElement('dialog');
        visor.className = 'rv-visor';
        visor.innerHTML = '<button type="button" aria-label="Cerrar imagen">✕</button><figure><img alt=""><figcaption></figcaption></figure>';
        visor.querySelector('button').addEventListener('click', () => visor.close());
        visor.addEventListener('click', e => { if (e.target !== visor.querySelector('img')) visor.close(); });
        visor.addEventListener('close', () => document.documentElement.classList.remove('sin-scroll'));
        document.body.append(visor);
      }
      const im = visor.querySelector('img');
      im.src = img.currentSrc || img.src;
      im.alt = img.alt;
      visor.querySelector('figcaption').textContent = img.alt;
      document.documentElement.classList.add('sin-scroll');
      visor.showModal();
    };
    document.addEventListener('click', e => {
      const b = e.target.closest('.rv-ampliar');
      if (b) abrir(b.querySelector('img'));
    });
  }

  /* ---------- Video del autor desde «El equipo de este tomo»: se abre en grande ---------- */
  if (typeof HTMLDialogElement === 'function') {
    let visorVideo = null;
    document.addEventListener('click', e => {
      const a = e.target.closest('.rv-autor-play');
      if (!a) return;
      e.preventDefault();
      if (!visorVideo) {
        visorVideo = document.createElement('dialog');
        visorVideo.className = 'rv-visor';
        visorVideo.innerHTML = '<button type="button" aria-label="Cerrar video">✕</button><figure><video controls playsinline></video><figcaption></figcaption></figure>';
        visorVideo.querySelector('button').addEventListener('click', () => visorVideo.close());
        visorVideo.addEventListener('click', e => { if (e.target === visorVideo || e.target.tagName === 'FIGURE') visorVideo.close(); });
        visorVideo.addEventListener('close', () => {
          const v = visorVideo.querySelector('video'); v.pause(); v.removeAttribute('src'); v.load();
          document.documentElement.classList.remove('sin-scroll');
        });
        document.body.append(visorVideo);
      }
      const v = visorVideo.querySelector('video');
      v.poster = a.dataset.poster || '';
      v.src = a.getAttribute('href');
      visorVideo.querySelector('figcaption').textContent = (a.getAttribute('aria-label') || '').replace(/^Ver el video de /, '');
      document.documentElement.classList.add('sin-scroll');
      visorVideo.showModal();
      v.play().catch(() => {});
    });
  }

  /* ---------- Video del autor: se reproduce dentro de su foto ---------- */
  document.addEventListener('click', e => {
    const a = e.target.closest('.rv-autor-video');
    if (!a || a.classList.contains('reproduciendo')) return;
    e.preventDefault();
    const v = document.createElement('video');
    v.src = a.getAttribute('href');
    v.poster = a.dataset.poster || '';
    v.controls = true; v.playsInline = true; v.autoplay = true;
    v.setAttribute('aria-label', a.getAttribute('aria-label') || 'Video');
    a.classList.add('reproduciendo');
    a.removeAttribute('href');
    a.replaceChildren(v);
    v.play().catch(() => {});
  });

  /* ---------- Compartir: «Compartir…» (menú del teléfono) y «Copiar enlace» ----------
     Los botones vienen ocultos en el HTML y se muestran solo si el navegador puede hacerlo.
     Se vuelve a llamar cada vez que la página se pinta de nuevo con lo de la plataforma. */
  const puedeCompartir = typeof navigator.share === 'function';
  const puedeCopiar = !!(navigator.clipboard && window.isSecureContext);
  function activarCompartir() {
    document.querySelectorAll('.rv-compartir [data-compartir]').forEach(b => { b.hidden = !puedeCompartir; });
    document.querySelectorAll('.rv-compartir [data-copiar]').forEach(b => { b.hidden = !puedeCopiar; });
  }
  activarCompartir();
  const avisar = (caja, txt) => {
    const a = caja.querySelector('.rv-compartir-aviso'); if (!a) return;
    a.textContent = txt; clearTimeout(a._t); a._t = setTimeout(() => { a.textContent = ''; }, 3500);
  };
  document.addEventListener('click', async e => {
    const b = e.target.closest('.rv-compartir [data-compartir], .rv-compartir [data-copiar]');
    if (!b) return;
    const caja = b.closest('.rv-compartir'), { url, titulo, texto } = caja.dataset;
    if (b.hasAttribute('data-compartir')) {
      try { await navigator.share({ title: titulo, text: texto, url }); }
      catch (err) { if (err && err.name !== 'AbortError') avisar(caja, 'No se pudo abrir el menú para compartir. Prueba con los otros botones.'); }
      return;
    }
    try { await navigator.clipboard.writeText(url); avisar(caja, '¡Enlace copiado! Pégalo donde quieras compartirlo.'); }
    catch { avisar(caja, 'No se pudo copiar. El enlace es: ' + url); }
  });

  /* ---------- Contenido de la plataforma ---------- */
  const R = window.Revista;
  const ruta = R && R.leerRuta(location.pathname);
  if (!ruta) return;
  const cuerpo = document.body, main = document.getElementById('contenido');
  const plantilla = cuerpo.hasAttribute('data-plantilla');
  const estaticos = (cuerpo.dataset.estaticos || '').split(',').filter(Boolean).map(Number);
  const ORIGENES = /^https:\/\/(www\.)?gestionspectrumpro\.cl$|^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;
  const enPrevia = window.parent !== window && new URLSearchParams(location.search).has('vista-previa');
  const CLAVE = 'spectrumpro:revisteros:v1';

  let publicados = null;      // Map tomo → datos (null = oculto en la plataforma)
  let borrador = null;        // { tomo, datos, visible } enviado por la plataforma en la vista previa
  const estaticosCache = {};
  const estatico = n => (estaticosCache[n] ??= fetch(`/revisteros/datos/tomo-${n}.json`).then(r => r.ok ? r.json() : null).catch(() => null));

  async function datosDe(n) {
    if (borrador && borrador.tomo === n) return borrador.visible === false && !enPrevia ? null : borrador.datos;
    if (publicados && publicados.has(n)) return publicados.get(n);
    return estaticos.includes(n) ? await estatico(n) : null;
  }
  async function tomosParaPintar() {
    const nums = new Set([...estaticos, ...(publicados ? publicados.keys() : []), ...(borrador ? [borrador.tomo] : [])]);
    // Un artículo solo necesita su tomo; el revistero y los tomos necesitan todos (estante y «tomo anterior»).
    const lista = ruta.tipo === 'articulo' ? [ruta.tomo] : [...nums];
    return (await Promise.all(lista.map(async n => { const d = await datosDe(n); return d ? { ...d, tomo: n } : null; }))).filter(Boolean);
  }

  function aplicar(p) {
    const h = R.huella(p.main);
    if (h === cuerpo.dataset.huella) return;
    main.innerHTML = p.main;
    cuerpo.dataset.huella = h;
    document.title = p.titulo;
    const desc = document.querySelector('meta[name="description"]');
    if (desc) desc.setAttribute('content', p.descripcion || '');
    cuerpo.classList.remove('rv-pag-revistero', 'rv-pag-tomo', 'rv-pag-articulo');
    cuerpo.classList.add(...p.clase.split(' '));
    if (p.estilo) cuerpo.setAttribute('style', p.estilo); else cuerpo.removeAttribute('style');
    activarCompartir();
    if (location.hash) { const el = document.getElementById(decodeURIComponent(location.hash.slice(1))); if (el) el.scrollIntoView(); }
  }
  async function pintar() {
    const tomos = await tomosParaPintar();
    let p = R.pagina(location.pathname, tomos);
    if (!p) {
      // Lo que no existe (o está oculto) solo se reemplaza cuando la plataforma ya respondió.
      if (!publicados && !borrador && !plantilla) return;
      p = ruta.tipo === 'articulo' && tomos.some(t => t.tomo === ruta.tomo)
        ? R.noEncontrado(`Este artículo ya no está en el Tomo ${ruta.tomo}. Puedes buscarlo en el sumario.`, `/revisteros/tomo-${ruta.tomo}#sumario`, `Ver el sumario del Tomo ${ruta.tomo}`)
        : R.noEncontrado('Este tomo de Revisteros no está disponible por ahora.');
      if (!enPrevia && !plantilla) { const m = document.createElement('meta'); m.name = 'robots'; m.content = 'noindex'; document.head.append(m); }
    }
    aplicar(p);
  }

  function leerFilas(filas) {
    publicados = new Map((filas || []).map(f => [Number(f.tomo), f.visible && f.datos ? f.datos : null]));
  }
  async function desdeSupabase() {
    const cfg = window.SPECTRUMPRO_CONFIG || {};
    if (!cfg.supabaseUrl || !cfg.supabaseAnonKey) throw new Error('sin configuración');
    const ctrl = new AbortController(); const t = setTimeout(() => ctrl.abort(), 8000);
    try {
      const r = await fetch(cfg.supabaseUrl.replace(/\/$/, '') + '/rest/v1/rpc/revista_publica', {
        method: 'POST', headers: { apikey: cfg.supabaseAnonKey, 'Content-Type': 'application/json' }, body: '{}', signal: ctrl.signal });
      if (!r.ok) throw new Error('Supabase ' + r.status);
      return await r.json();
    } finally { clearTimeout(t); }
  }

  if (enPrevia) {
    window.addEventListener('message', e => {
      if (!ORIGENES.test(e.origin) || !e.data || e.data.tipo !== 'revista-vista-previa' || !e.data.datos) return;
      borrador = { tomo: Number(e.data.tomo), datos: e.data.datos, visible: e.data.visible !== false };
      pintar();
    });
    window.parent.postMessage({ tipo: 'revista-lista', ruta: location.pathname }, '*');
  }

  (async () => {
    // Primero la última copia guardada en este navegador (se ve al instante), luego lo de Supabase.
    try { const c = JSON.parse(localStorage.getItem(CLAVE)); if (c && Array.isArray(c.filas)) { leerFilas(c.filas); await pintar(); } } catch { /* sin copia */ }
    try {
      const filas = await desdeSupabase();
      leerFilas(filas);
      try { localStorage.setItem(CLAVE, JSON.stringify({ t: Date.now(), filas })); } catch { /* sin espacio */ }
    } catch {
      if (plantilla && !publicados && !borrador) {
        main.innerHTML = R.noEncontrado('No pudimos abrir la revista en este momento. Revisa tu conexión y vuelve a intentarlo.', location.pathname, 'Volver a intentar').main;
        return;
      }
      if (!publicados) return;   // sin conexión: queda la página publicada
    }
    await pintar();
  })();
})();
