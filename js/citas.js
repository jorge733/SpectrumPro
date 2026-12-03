'use strict';
/* SpectrumPro · Citas (Dirección y Terapeutas)
   Las horas que las familias reservan en spectrumpro.cl/psicologia (Vicente Bernal) y
   spectrumpro.cl/mentorias (Naru, Bruno y Gonzalo). Las crean las funciones agendar-psicologia y
   agendar-mentorias; aquí se ven y se les cambia el estado:
     Reservada → Realizada · No asistió · Cancelada (cancelar libera la hora en la agenda del sitio).
   Una reserva puede tener varias horas (comparten «grupo»): se cambian una por una o todas juntas.
   · Pestañas: Próximas, Por marcar (horas que ya pasaron y siguen como «Reservada») e Historial.
   · El Panel muestra la tarjeta «Citas» con las de hoy y las que faltan por marcar (window.SPTarjetaCitas).
   Tablas y permisos: supabase/migrations/20261203000000_citas_panel.sql.
   Usa las utilidades globales de app.js ($, esc, toast, confirmar, conCarga, buscador…). */

(() => {

const MENTORIAS = {
  dibujo: ['Dibujo Digital o Análogo', 'Naru'],
  videojuegos: ['Videojuegos y Animación 3D', 'Bruno Díaz'],
  edicion: ['Edición de Videos e IA', 'Gonzalo Pavez'],
};
const ESTADOS = {
  reservada: ['Reservada', 'chip-info'],
  realizada: ['Realizada', 'chip-ok'],
  no_asistio: ['No asistió', 'chip-bad'],
  cancelada: ['Cancelada', 'chip-neutro'],
};
const FILTROS = { '': 'Todas', psicologia: 'Psicología', dibujo: 'Dibujo · Naru', videojuegos: 'Videojuegos · Bruno', edicion: 'Edición · Gonzalo' };

ui.tabCitas ??= 'proximas';
ui.tipoCitas ??= '';

const citas = () => S.citas || [];
const cita = id => citas().find(c => c.id === id);
const servicio = c => c.tipo === 'psicologia' ? 'Psicología · Vicente Bernal'
  : MENTORIAS[c.mentoria] ? `Mentoría ${MENTORIAS[c.mentoria][0]} · ${MENTORIAS[c.mentoria][1]}` : 'Mentoría';
const servicioCorto = c => c.tipo === 'psicologia' ? 'Psicología' : MENTORIAS[c.mentoria]?.[0] || 'Mentoría';
const hh = h => String(h || '').slice(0, 5);
const inicio = c => { const [a, m, d] = c.fecha.split('-').map(Number), [h, mi] = hh(c.hora).split(':').map(Number); return new Date(a, m - 1, d, h, mi); };
const fin = c => new Date(inicio(c).getTime() + (c.duracion || 60) * 6e4);
const horaFin = c => { const f = fin(c); return `${String(f.getHours()).padStart(2, '0')}:${String(f.getMinutes()).padStart(2, '0')}`; };
const quien = c => c.participante || c.apoderado;
// Las horas de la misma reserva (incluida esta), en orden.
const reserva = c => c.grupo ? citas().filter(x => x.grupo === c.grupo && x.tipo === c.tipo).sort((a, b) => inicio(a) - inicio(b)) : [c];
const pasaFiltro = c => !ui.tipoCitas || (ui.tipoCitas === 'psicologia' ? c.tipo === 'psicologia' : c.tipo === 'mentorias' && c.mentoria === ui.tipoCitas);
// Próximas: reservadas que no han terminado. Por marcar: reservadas que ya terminaron.
const proxima = (c, ahora = Date.now()) => c.estado === 'reservada' && fin(c).getTime() > ahora;
const porMarcar = (c, ahora = Date.now()) => c.estado === 'reservada' && fin(c).getTime() <= ahora;
function diaTxt(fecha) {
  const d = inicio({ fecha, hora: '00:00' }), dif = Math.round((d - hoy()) / 864e5);
  const base = `${DIAS[d.getDay()]} ${d.getDate()} de ${MESES[d.getMonth()]}${d.getFullYear() !== hoy().getFullYear() ? ' de ' + d.getFullYear() : ''}`;
  return dif === 0 ? `Hoy · ${base}` : dif === 1 ? `Mañana · ${base}` : dif === -1 ? `Ayer · ${base}` : base.replace(/^./, x => x.toUpperCase());
}

/* =====================================================================
   Carga
   ===================================================================== */
let cargando = null;
function cargar() {
  cargando ??= D.citas()
    .then(d => { S.citas = d; S.citasCargadas = Date.now(); S.citasError = null; })
    .catch(e => { S.citasError = e.message; throw e; })
    .finally(() => { cargando = null; });
  return cargando;
}
async function recargar(avisar = false) {
  try {
    await cargar();
    if (['citas', 'panel'].includes(vistaActual()) && !$('#dlg-cita').open) render();
    if (avisar) toast('Citas actualizadas');
  } catch (e) { if (avisar) toast(e.message, 'error'); }
}

/* =====================================================================
   Vista
   ===================================================================== */
async function vistaCitas(el) {
  const cab = `
    <header class="cabecera">
      <div><p class="eyebrow">Psicología y Mentorías</p><h1>Citas</h1><p>Las horas que reservan las familias en spectrumpro.cl. Marca cada una como realizada, no asistió o cancelada.</p></div>
      <div class="controles">${S.citas ? '<button type="button" class="btn btn-sec" data-citas-actualizar title="Traer las reservas más recientes">↻ Actualizar</button>' : ''}</div>
    </header>`;
  if (!S.citas) {
    el.innerHTML = cab + `<section class="tarjeta" aria-busy="true"><p class="nota-suave"><span class="giro giro-peq" aria-hidden="true"></span> Cargando las citas…</p>${esqueletoLineas(4)}</section>`;
    try { await cargar(); }
    catch (e) {
      if (vistaActual() !== 'citas') return;
      el.innerHTML = cab + `<section class="tarjeta"><p class="aviso-error">${esc(e.message)}</p></section>`;
      return;
    }
    if (vistaActual() === 'citas') render();
    return;
  }
  if (Date.now() - (S.citasCargadas || 0) > 60e3 && !cargando) recargar();

  const ahora = Date.now(), finHoy = sumarDias(hoy(), 1).getTime();
  const lista = citas().filter(pasaFiltro);
  const deHoy = lista.filter(c => c.estado !== 'cancelada' && inicio(c) >= hoy() && inicio(c).getTime() < finHoy).length;
  const proximas = lista.filter(c => proxima(c, ahora));
  const pendientes = lista.filter(c => porMarcar(c, ahora));
  const historial = lista.filter(c => c.estado !== 'reservada');
  const semana = proximas.filter(c => inicio(c).getTime() < ahora + 7 * 864e5).length;
  const tabs = { proximas: ['Próximas', proximas.length], pormarcar: ['Por marcar', pendientes.length], historial: ['Historial', historial.length] };
  if (!tabs[ui.tabCitas]) ui.tabCitas = 'proximas';
  const elegidas = { proximas, pormarcar: pendientes, historial }[ui.tabCitas];
  el.innerHTML = cab + `
    <section class="kpis" aria-label="Indicadores">
      <div class="kpi"><span class="kpi-valor">${deHoy}</span><span class="kpi-etq">Citas hoy</span></div>
      <div class="kpi"><span class="kpi-valor">${semana}</span><span class="kpi-etq">En los próximos 7 días</span></div>
      <div class="kpi"><span class="kpi-valor">${pendientes.length}</span><span class="kpi-etq">${pendientes.length ? '<b class="txt-alerta">Por marcar</b>' : 'Por marcar'}</span></div>
    </section>
    <div class="pestanas pestanas-chicas" role="group" aria-label="Filtrar por servicio">
      ${Object.entries(FILTROS).map(([k, x]) => `<button type="button" data-tipo-citas="${k}" aria-pressed="${ui.tipoCitas === k}">${x}</button>`).join('')}
    </div>
    <div class="pestanas" role="tablist" aria-label="Citas">
      ${Object.entries(tabs).map(([k, [x, n]]) => `<button type="button" role="tab" data-tab-citas="${k}" aria-pressed="${ui.tabCitas === k}" aria-selected="${ui.tabCitas === k}">${x} <small>${n}</small></button>`).join('')}
    </div>
    <div class="pila">${panelLista(elegidas)}</div>`;
}

function panelLista(lista) {
  const desc = ui.tabCitas === 'historial';
  const orden = [...lista].sort((a, b) => desc ? inicio(b) - inicio(a) : inicio(a) - inicio(b));
  const titulo = { proximas: 'Próximas citas', pormarcar: 'Ya pasaron: ¿se hicieron?', historial: 'Historial' }[ui.tabCitas];
  const nota = { proximas: 'Si la familia avisa que no puede venir, márcala como cancelada: la hora vuelve a quedar libre en la agenda.',
    pormarcar: 'Estas horas ya pasaron y siguen como «Reservada». Marca si la cita se hizo o si la familia no llegó.',
    historial: 'Citas realizadas, en que la familia no llegó o canceladas, de los últimos 6 meses.' }[ui.tabCitas];
  const vacio = { proximas: 'No hay citas reservadas por delante.', pormarcar: 'Todo al día: no hay citas pasadas sin marcar.', historial: 'Todavía no hay citas en el historial.' }[ui.tabCitas];
  if (!orden.length) return `<section class="tarjeta"><h2>${titulo}</h2><p class="vacio">${vacio}</p></section>`;
  const dias = [...new Set(orden.map(c => c.fecha))];
  return `<section class="tarjeta citas-lista">
    <h2><span>${titulo}</span><small>${orden.length} ${orden.length === 1 ? 'hora' : 'horas'}</small></h2>
    <p class="nota-suave">${nota}</p>
    ${orden.length > 6 ? buscador('citas', 'Buscar familia, joven, correo o teléfono') : ''}
    <div data-filtrable="citas">
      ${dias.map(f => `<div data-grupo>
        <h3 class="subtitulo-lista">${esc(diaTxt(f))}</h3>
        <ul class="lista">${orden.filter(c => c.fecha === f).map(c => filaCita(c)).join('')}</ul>
      </div>`).join('')}
      ${sinResultados('Ninguna cita coincide con la búsqueda.')}
    </div>
  </section>`;
}

function selectorEstado(c) {
  return `<select class="cita-estado estado-${esc(c.estado)}" data-cita-estado="${c.id}" aria-label="Estado de la cita de ${esc(quien(c))}, ${esc(hh(c.hora))}">
    ${Object.entries(ESTADOS).map(([k, [x]]) => `<option value="${k}" ${c.estado === k ? 'selected' : ''}>${x}</option>`).join('')}
  </select>`;
}

function filaCita(c, { conFecha = false } = {}) {
  const r = reserva(c), pos = r.indexOf(c) + 1;
  return `<li class="cita" ${qAttr(c.apoderado, c.participante, c.email, c.telefono, servicio(c), c.motivo)}>
    <span class="cita-hora"><b>${esc(hh(c.hora))}</b><small>${esc(horaFin(c))}</small></span>
    <div class="txt fila-click" data-cita="${c.id}" role="button" tabindex="0" aria-label="Ver la cita de ${esc(quien(c))}">
      <b>${esc(quien(c))}${c.participante && c.edad ? ` <span class="muted">(${esc(c.edad)})</span>` : ''}</b>
      <small>${conFecha ? esc(diaTxt(c.fecha)) + ' · ' : ''}${esc(servicioCorto(c))}${c.modalidad === 'online' ? ' · Online' : ''}${r.length > 1 ? ` · hora ${pos} de ${r.length}` : ''}${c.participante ? ' · ' + esc(c.apoderado) : ''}</small>
    </div>
    ${selectorEstado(c)}
  </li>`;
}

/* =====================================================================
   Detalle de una cita
   ===================================================================== */
let abierta = null;
function abrirCita(id) {
  const c = cita(id);
  if (!c) return;
  abierta = id;
  const r = reserva(c);
  const dato = (x, v, html = '') => v ? `<div class="inv-dato"><dt>${x}</dt><dd>${html || esc(v)}</dd></div>` : '';
  const tel = String(c.telefono || '').replace(/[^\d+]/g, '');
  const wa = tel.replace(/\D/g, '');
  const estadosRes = new Set(r.map(x => x.estado));
  const dlg = $('#dlg-cita');
  dlg.innerHTML = `
    <header class="dlg-cab"><h2 id="cita-titulo">${esc(quien(c))}</h2><button type="button" class="cerrar" data-cerrar aria-label="Cerrar">×</button></header>
    <div class="dlg-cuerpo">
      <p class="muted">${esc(servicio(c))}</p>
      <dl class="inv-datos">
        ${dato('Apoderada/o', c.apoderado)}
        ${dato('Correo', c.email, `<a href="mailto:${esc(c.email)}">${esc(c.email)}</a>`)}
        ${dato('Teléfono', c.telefono, `<a href="tel:${esc(tel)}">${esc(c.telefono)}</a>${wa.length >= 8 ? ` · <a href="https://wa.me/${esc(wa)}" target="_blank" rel="noopener">WhatsApp</a>` : ''}`)}
        ${dato('Joven', c.participante ? c.participante + (c.edad ? ` (${c.edad} años)` : '') : '')}
        ${dato('Modalidad', c.modalidad === 'online' ? 'Online (videollamada)' : 'Presencial')}
        ${dato(c.tipo === 'psicologia' ? 'Motivo de consulta' : 'Intereses o comentarios', c.motivo)}
        ${dato('Reservada el', c.creado ? `${diaTxt(iso(new Date(c.creado))).replace(/^Hoy · |^Ayer · /, '')}` : '')}
      </dl>
      <section>
        <h3 class="subtitulo-lista">${r.length > 1 ? `Las ${r.length} horas de esta reserva` : 'Hora'}</h3>
        <ul class="lista cita-horas">${r.map(x => `<li>
          <div class="txt"><b>${esc(diaTxt(x.fecha))}, ${esc(hh(x.hora))} a ${esc(horaFin(x))}</b>
            <small>${x.estado_por && x.estado !== 'reservada' ? `${esc(ESTADOS[x.estado]?.[0] || x.estado)} por ${esc(x.estado_por)}` : x.estado_por ? `Vuelta a reservada por ${esc(x.estado_por)}` : 'Reservada desde la página'}</small></div>
          ${selectorEstado(x)}
        </li>`).join('')}</ul>
      </section>
      ${r.length > 1 ? `<section>
        <h3 class="subtitulo-lista">Toda la reserva</h3>
        <div class="acciones-fila cita-todas">
          ${['realizada', 'no_asistio', 'cancelada', 'reservada'].filter(k => !(estadosRes.size === 1 && estadosRes.has(k)))
            .map(k => `<button type="button" class="btn btn-sec btn-peq" data-cita-todas="${k}">${{ realizada: 'Todas realizadas', no_asistio: 'No asistió a ninguna', cancelada: 'Cancelar todas', reservada: 'Volver todas a reservada' }[k]}</button>`).join('')}
        </div>
      </section>` : ''}
      <p class="nota-suave">Cambiar el estado no le avisa a la familia: si cancelas, escríbele para contarle.</p>
    </div>
    <footer class="dlg-pie"><button type="button" class="btn btn-sec" data-cerrar>Cerrar</button></footer>`;
  dlg.showModal();
}

/* =====================================================================
   Cambiar el estado
   ===================================================================== */
async function cambiarEstado(ids, estado, select = null) {
  const lista = ids.map(cita).filter(c => c && c.estado !== estado);
  const volver = () => { if (select) select.value = cita(select.dataset.citaEstado)?.estado || select.value; };
  if (!lista.length) return;
  if (estado === 'cancelada') {
    const n = lista.length;
    const ok = await confirmar(n > 1 ? `¿Cancelar ${n} horas?` : '¿Cancelar la hora?',
      `${n > 1 ? 'Las horas vuelven' : 'La hora vuelve'} a quedar libre${n > 1 ? 's' : ''} en la agenda de spectrumpro.cl para otra familia. No se le avisa a la familia automáticamente.`, n > 1 ? 'Cancelar horas' : 'Cancelar hora');
    if (!ok) { volver(); return; }
  }
  const tipo = lista[0].tipo;
  try {
    await conCarga(() => D.cambiarEstadoCita(tipo, lista.map(c => c.id), estado));
    await cargar().catch(() => { });
    toast(lista.length > 1 ? `${lista.length} horas: ${ESTADOS[estado][0].toLowerCase()}` : `Cita marcada como ${ESTADOS[estado][0].toLowerCase()}`);
  } catch (e) {
    toast(e.message, 'error');
    volver();
    await cargar().catch(() => { });
  }
  if ($('#dlg-cita').open && abierta) abrirCita(abierta);
  if (['citas', 'panel'].includes(vistaActual())) render();
}

document.addEventListener('change', ev => {
  const s = ev.target.closest?.('select[data-cita-estado]');
  if (s) cambiarEstado([s.dataset.citaEstado], s.value, s);
});
document.addEventListener('click', ev => {
  const el = sel => ev.target.closest(sel);
  let x;
  if ((x = el('[data-cita]'))) { abrirCita(x.dataset.cita); return; }
  if ((x = el('[data-cita-todas]'))) { const c = cita(abierta); if (c) cambiarEstado(reserva(c).map(r => r.id), x.dataset.citaTodas); return; }
  if ((x = el('[data-tab-citas]'))) { ui.tabCitas = x.dataset.tabCitas; render(); return; }
  if ((x = el('[data-tipo-citas]'))) { ui.tipoCitas = x.dataset.tipoCitas; render(); return; }
  if (el('[data-citas-actualizar]')) { conCarga(() => recargar(true), 'Actualizando…'); }
});
document.addEventListener('keydown', ev => {
  const x = ev.target.closest?.('[data-cita]');
  if (x && (ev.key === 'Enter' || ev.key === ' ')) { ev.preventDefault(); abrirCita(x.dataset.cita); }
});
$('#dlg-cita').addEventListener('close', () => { abierta = null; });

/* =====================================================================
   Tarjeta del Panel: las citas de hoy y las que faltan por marcar
   ===================================================================== */
window.SPTarjetaCitas = () => {
  if (!puede.citas()) return '';
  if (!S.citas) {
    if (S.citasError) return '';
    if (!cargando) cargar().then(() => { if (vistaActual() === 'panel') render(); }).catch(() => { if (vistaActual() === 'panel') render(); });
    return `<section class="tarjeta" aria-busy="true"><h2>Citas</h2>${esqueletoLineas(3)}</section>`;
  }
  const ahora = Date.now(), finHoy = sumarDias(hoy(), 1).getTime();
  const pendientes = citas().filter(c => porMarcar(c, ahora)).sort((a, b) => inicio(a) - inicio(b));
  const hoyLista = citas().filter(c => proxima(c, ahora) && inicio(c).getTime() < finHoy).sort((a, b) => inicio(a) - inicio(b));
  const siguiente = hoyLista.length ? null : citas().filter(c => proxima(c, ahora)).sort((a, b) => inicio(a) - inicio(b))[0];
  return `<section class="tarjeta citas-panel">
    <h2><span>Citas</span><small>${pendientes.length ? `<span class="txt-alerta">${pendientes.length} por marcar</span> · ` : ''}<a class="enlace-texto" href="#citas">Ver todas</a></small></h2>
    <h3 class="subtitulo-lista">Hoy</h3>
    ${hoyLista.length ? `<ul class="lista">${hoyLista.map(c => filaCita(c)).join('')}</ul>`
      : `<p class="vacio">No hay citas hoy.${siguiente ? ` La próxima: ${esc(diaTxt(siguiente.fecha).replace(/^Mañana · .*/, 'mañana'))} a las ${esc(hh(siguiente.hora))} (${esc(servicioCorto(siguiente))}).` : ''}</p>`}
    ${pendientes.length ? `<h3 class="subtitulo-lista">Por marcar</h3>
      <ul class="lista">${pendientes.slice(0, 5).map(c => filaCita(c, { conFecha: true })).join('')}</ul>
      ${pendientes.length > 5 ? `<p class="nota-suave">Y ${pendientes.length - 5} más en <a class="enlace-texto" href="#citas">Citas</a>.</p>` : ''}` : ''}
  </section>`;
};

VISTAS.citas = vistaCitas;
})();
