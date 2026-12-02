'use strict';
/* Agenda en línea de las páginas «Consulta individual: Psicología» (spectrumpro.cl/psicologia, función
   «agendar-psicologia») y «Mentorías» (spectrumpro.cl/mentorias, función «agendar-mentorias»; la función
   se elige con data-funcion en [data-agenda]). Un calendario por mes con los días que tienen horas, las
   horas de cada día y el formulario para reservar. Al reservar, la función guarda la cita y avisa por
   correo al equipo y a la familia.
   Si el formulario tiene un campo «mentoria», la agenda muestra las horas de la mentoría elegida
   (se puede preseleccionar con ?mentoria=dibujo|videojuegos|edicion).
   Se carga después de sitio.js. */
(() => {
  const cfg = window.SPECTRUMPRO_CONFIG || {};
  const base = String(cfg.supabaseUrl || '').replace(/\/$/, '');
  const enVistaPrevia = new URLSearchParams(location.search).has('vista-previa');
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const esCorreo = v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
  const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  const CORTOS = ['Lu', 'Ma', 'Mi', 'Ju', 'Vi', 'Sá', 'Do'];
  const fecha = iso => { const [a, m, d] = iso.split('-').map(Number); return new Date(a, m - 1, d); };
  const fechaTexto = iso => { const d = fecha(iso); return `${DIAS[d.getDay()]} ${d.getDate()} de ${MESES[d.getMonth()]}`; };
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

  const raiz = document.querySelector('[data-agenda]');
  if (!raiz) return;
  const FUNCION = base + '/functions/v1/' + (raiz.dataset.funcion || 'agendar-psicologia');
  const $dias = raiz.querySelector('[data-dias]');
  const $horas = raiz.querySelector('[data-horas]');
  const $mes = raiz.querySelector('[data-titulo-mes]');
  const $nav = raiz.querySelectorAll('[data-mes]');
  const form = raiz.querySelector('[data-form-psi]');
  const $eleccion = document.getElementById('eleccion-psi');
  const msj = form.querySelector('.mensaje');
  const btn = form.querySelector('button[type="submit"]');
  const decir = (txt, error = false) => { msj.textContent = txt; msj.classList.toggle('error', error); msj.hidden = !txt; };
  const $mentoria = form.elements.mentoria || null;
  if ($mentoria) {
    const pedida = new URLSearchParams(location.search).get('mentoria');
    if (pedida && [...$mentoria.options].some(o => o.value === pedida)) $mentoria.value = pedida;
  }
  const extra = () => ($mentoria ? { mentoria: $mentoria.value } : {});

  let porDia = new Map();      // 'AAAA-MM-DD' → [{ hora, fin, libre }]
  let meses = [];              // ['AAAA-MM', …] con horas
  let mesActual = 0;
  let diaElegido = '', horaElegida = '';

  async function llamar(cuerpo) {
    if (!base) throw new Error('La agenda aún no está conectada. Escríbenos a contacto@spectrumpro.cl.');
    const ctrl = new AbortController(); const t = setTimeout(() => ctrl.abort(), 15000);
    try {
      const r = await fetch(FUNCION, {
        method: 'POST', signal: ctrl.signal,
        headers: { 'Content-Type': 'application/json', apikey: cfg.supabaseAnonKey || '' },
        body: JSON.stringify(cuerpo),
      });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) { const e = new Error(d.error || 'No pudimos procesar tu solicitud. Inténtalo de nuevo en unos minutos.'); e.ocupada = !!d.ocupada; e.estado = r.status; throw e; }
      return d;
    } catch (e) {
      if (e.name === 'AbortError' || e instanceof TypeError) throw new Error('No hay conexión con el servidor. Revisa tu internet e inténtalo de nuevo.');
      throw e;
    } finally { clearTimeout(t); }
  }

  let turno = 0;   // si se cambia de mentoría mientras carga, solo cuenta la última respuesta
  async function cargar() {
    const n = ++turno;
    try {
      $nav.forEach(b => { b.disabled = false; });
      const { horas } = await llamar({ accion: 'disponibles', ...extra() });
      if (n !== turno) return;
      porDia = new Map();
      for (const h of horas || []) { if (!porDia.has(h.fecha)) porDia.set(h.fecha, []); porDia.get(h.fecha).push(h); }
      const hoy = iso(new Date()).slice(0, 7);
      meses = [...new Set([hoy, ...[...porDia.keys()].map(f => f.slice(0, 7))])].sort();
      if (diaElegido && !(porDia.get(diaElegido) || []).some(h => h.libre)) { diaElegido = ''; horaElegida = ''; }
      if (!diaElegido) {
        // Abre el primer mes que tenga horas libres.
        const primero = [...porDia].find(([, hs]) => hs.some(h => h.libre));
        mesActual = Math.max(0, primero ? meses.indexOf(primero[0].slice(0, 7)) : 0);
      }
      pintarMes(); pintarHoras(); pintarEleccion();
    } catch (e) {
      if (n !== turno) return;
      $dias.innerHTML = `<p class="cargando-psi error">${esc(e.message)}</p>`;
      $mes.textContent = 'Agenda';
      $nav.forEach(b => { b.disabled = true; });
    }
  }

  function pintarMes() {
    const [a, m] = meses[mesActual].split('-').map(Number);
    $mes.textContent = `${MESES[m - 1].charAt(0).toUpperCase() + MESES[m - 1].slice(1)} ${a}`;
    $nav[0].disabled = mesActual === 0;
    $nav[1].disabled = mesActual >= meses.length - 1;
    const primero = new Date(a, m - 1, 1);
    const vacios = (primero.getDay() + 6) % 7;   // la semana parte el lunes
    const total = new Date(a, m, 0).getDate();
    let html = CORTOS.map(d => `<span class="cab-dia" aria-hidden="true">${d}</span>`).join('');
    html += '<span></span>'.repeat(vacios);
    for (let d = 1; d <= total; d++) {
      const f = iso(new Date(a, m - 1, d));
      const hs = porDia.get(f) || [];
      const libres = hs.filter(h => h.libre).length;
      if (!libres) { html += `<span class="dia-psi${hs.length ? ' lleno' : ''}" aria-hidden="true">${d}</span>`; continue; }
      const sel = f === diaElegido;
      html += `<button type="button" class="dia-psi libre${sel ? ' elegido' : ''}" data-fecha="${f}" aria-pressed="${sel}" aria-label="${esc(fechaTexto(f))}, ${libres} ${libres === 1 ? 'hora libre' : 'horas libres'}">${d}</button>`;
    }
    $dias.innerHTML = html;
    if (![...porDia.values()].some(hs => hs.some(h => h.libre))) {
      $horas.innerHTML = '<p class="nota-psi">Por ahora no quedan horas libres. Escríbenos y te avisamos cuando se abran nuevas.</p>';
    }
  }

  function pintarHoras() {
    if (!diaElegido) {
      if ([...porDia.values()].some(hs => hs.some(h => h.libre))) $horas.innerHTML = '<p class="nota-psi">Elige un día marcado para ver sus horas.</p>';
      return;
    }
    const hs = porDia.get(diaElegido) || [];
    $horas.innerHTML = `<h4>${esc(fechaTexto(diaElegido).replace(/^./, c => c.toUpperCase()))}</h4><div class="lista-horas">${hs.map(h => h.libre
      ? `<button type="button" class="hora-psi${h.hora === horaElegida ? ' elegida' : ''}" data-hora="${h.hora}" aria-pressed="${h.hora === horaElegida}">${h.hora} – ${h.fin}</button>`
      : `<span class="hora-psi ocupada" aria-label="${h.hora}, ocupada">${h.hora} · ocupada</span>`).join('')}</div>`;
  }

  function pintarEleccion() {
    const h = (porDia.get(diaElegido) || []).find(x => x.hora === horaElegida);
    $eleccion.classList.toggle('lista', !!h);
    $eleccion.textContent = h ? `Tu hora: ${fechaTexto(diaElegido)}, de ${h.hora} a ${h.fin} hrs.` : 'Primero elige un día y una hora en la agenda.';
  }

  $nav.forEach(b => b.addEventListener('click', () => {
    mesActual = Math.min(meses.length - 1, Math.max(0, mesActual + Number(b.dataset.mes)));
    pintarMes();
  }));
  $dias.addEventListener('click', ev => {
    const b = ev.target.closest('button[data-fecha]');
    if (!b) return;
    diaElegido = b.dataset.fecha; horaElegida = '';
    pintarMes(); pintarHoras(); pintarEleccion();
    $horas.querySelector('button')?.focus();
  });
  $horas.addEventListener('click', ev => {
    const b = ev.target.closest('button[data-hora]');
    if (!b) return;
    horaElegida = b.dataset.hora;
    pintarHoras(); pintarEleccion(); decir('');
    if (matchMedia('(max-width: 860px)').matches) form.scrollIntoView({ behavior: 'smooth', block: 'start' });
    form.elements.apoderado.focus({ preventScroll: true });
  });

  form.addEventListener('submit', async ev => {
    ev.preventDefault();
    const f = form.elements;
    const email = f.email.value.trim().toLowerCase();
    if (enVistaPrevia) return decir('Vista previa: la agenda no reserva nada.');
    if (!diaElegido || !horaElegida) { $dias.querySelector('button')?.focus(); return decir('Elige primero un día y una hora en la agenda.', true); }
    if (f.apoderado.value.trim().length < 2) { f.apoderado.focus(); return decir('Escribe tu nombre.', true); }
    if (!esCorreo(email)) { f.email.focus(); return decir('Revisa tu correo: parece que le falta algo.', true); }
    if (f.telefono.value.replace(/\D/g, '').length < 8) { f.telefono.focus(); return decir('Escribe un teléfono de contacto.', true); }
    if (!f.acepto.checked) { f.acepto.focus(); return decir('Marca la casilla para aceptar el uso de tus datos.', true); }
    btn.disabled = true; const txt = btn.textContent; btn.textContent = 'Reservando…'; decir('');
    try {
      const r = await llamar({
        accion: 'agendar', ...extra(), modalidad: f.modalidad?.value || 'presencial', fecha: diaElegido, hora: horaElegida, email,
        apoderado: f.apoderado.value.trim(), telefono: f.telefono.value.trim(),
        participante: f.participante.value.trim(), edad: f.edad.value.trim(), motivo: f.motivo.value.trim(), web: f.web.value,
      });
      const elegida = $mentoria?.value;
      form.reset();
      if ($mentoria) $mentoria.value = elegida;
      diaElegido = ''; horaElegida = '';
      decir(`¡Listo! Tu hora quedó reservada para el ${r.cuando || ''}. Te enviamos la confirmación a ${email} (si no llega en unos minutos, revisa spam o promociones).` +
        (r.avisado === false ? ' Por favor escríbenos también por WhatsApp para confirmarla.' : ''));
      await cargar();
    } catch (e) {
      decir(e.message, true);
      if (e.ocupada || e.estado === 409) { horaElegida = ''; await cargar(); }
    } finally { btn.disabled = false; btn.textContent = txt; }
  });

  if ($mentoria) $mentoria.addEventListener('change', () => {
    diaElegido = ''; horaElegida = ''; decir('');
    $dias.innerHTML = '<p class="cargando-psi">Cargando la agenda…</p>'; $horas.innerHTML = '';
    pintarEleccion(); cargar();
  });

  cargar();
})();
