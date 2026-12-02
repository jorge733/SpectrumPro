'use strict';
/* SpectrumPro · Inventario (todo el equipo)
   Los aparatos de la productora (cámaras, lentes, audio, luces…) y quién los ocupa.
   · Equipos: una tarjeta por aparato con su estado (Disponible, En uso, Atrasado, En reparación),
     quién lo tiene, para qué y hasta cuándo. Botones «Lo ocupo ahora», «Reservar» y «Lo devolví».
   · Calendario: semana a semana, las reservas de cada aparato.
   · Historial: quién usó cada aparato, cuándo y cómo lo devolvió.
   Cualquier persona activa reserva a su nombre (varios aparatos a la vez) y devuelve o cancela lo suyo.
   Dirección y el rol Equipo además agregan, editan y quitan aparatos, y pueden devolver o cancelar
   reservas de otras personas. La base de datos impide dos reservas que se crucen (ver
   supabase/migrations/20261202000000_inventario.sql).
   El Panel muestra la tarjeta «Inventario hoy» (window.SPTarjetaInventario).
   Usa las utilidades globales de app.js ($, esc, toast, confirmar, conCarga, reducirFoto…). */

(() => {

const { finEfectivo } = window.SPInventario;
const CATS = {
  camaras: 'Cámaras', lentes: 'Lentes', audio: 'Audio', iluminacion: 'Iluminación',
  soportes: 'Trípodes y estabilizadores', monitoreo: 'Monitoreo y proyección', computacion: 'Computación', accesorios: 'Accesorios',
};
const ICONOS = {
  camaras: 'M17 10.5V7a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-3.5l4 4v-11z',
  lentes: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20m0 3.5a6.5 6.5 0 1 1 0 13 6.5 6.5 0 0 1 0-13M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6',
  audio: 'M12 14a3 3 0 0 0 3-3V5a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3m5.3-3c0 3-2.5 5.1-5.3 5.1S6.7 14 6.7 11H5c0 3.4 2.7 6.2 6 6.7V21h2v-3.3c3.3-.5 6-3.3 6-6.7z',
  iluminacion: 'M9 21c0 .6.4 1 1 1h4c.6 0 1-.4 1-1v-1H9zm3-19a7 7 0 0 0-4 12.7V17c0 .6.4 1 1 1h6c.6 0 1-.4 1-1v-2.3A7 7 0 0 0 12 2',
  soportes: 'M10 2h4v5h-1l6 15h-2.2L13 12.5V22h-2v-9.5L7.2 22H5l6-15h-1z',
  monitoreo: 'M21 3H3a2 2 0 0 0-2 2v12c0 1.1.9 2 2 2h5v2h8v-2h5a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2m0 14H3V5h18z',
  computacion: 'M20 18a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v10c0 1.1.9 2 2 2H0v2h24v-2zM4 6h16v10H4z',
  accesorios: 'M15.7 4H14V2h-4v2H8.3C7.6 4 7 4.6 7 5.3v15.4c0 .7.6 1.3 1.3 1.3h7.4c.7 0 1.3-.6 1.3-1.3V5.3C17 4.6 16.4 4 15.7 4',
};
const icono = cat => `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" d="${ICONOS[cat] || ICONOS.accesorios}"/></svg>`;
const ESTADOS_INV = {
  disponible: ['Disponible', 'chip-ok'], uso: ['En uso', 'chip-warn'], atrasado: ['Sin devolver', 'chip-bad'], reparacion: ['En reparación', 'chip-neutro'],
};

ui.tabInv ??= 'equipos';
ui.catInv ??= '';
ui.estadoInv ??= '';
ui.semanaInv ??= null;

const edita = () => ['admin', 'equipo'].includes(rol());
const yoId = () => S.perfil?.id;
const mia = r => r.perfil_id === yoId();
const gestiona = r => mia(r) || edita();
const equipo = id => S.inventario?.equipos.find(e => e.id === id);
const reservas = () => S.inventario?.reservas || [];
const reserva = id => reservas().find(r => r.id === id);
const t = s => new Date(s).getTime();
// En uso: ya empezó y no se ha devuelto (aunque se haya pasado la hora: «Sin devolver»).
const activa = (r, ahora = Date.now()) => !r.devuelto_en && t(r.inicio) <= ahora;
const atrasada = (r, ahora = Date.now()) => activa(r, ahora) && t(r.fin) < ahora;
const futura = (r, ahora = Date.now()) => !r.devuelto_en && t(r.inicio) > ahora;
const ordenEquipos = lista => [...lista].sort((a, b) => Object.keys(CATS).indexOf(a.categoria) - Object.keys(CATS).indexOf(b.categoria) || a.nombre.localeCompare(b.nombre, 'es', { numeric: true }));

function situacion(e, ahora = Date.now()) {
  const rs = reservas().filter(r => r.equipo_id === e.id);
  const uso = rs.find(r => activa(r, ahora));
  const proxima = rs.filter(r => futura(r, ahora)).sort((a, b) => t(a.inicio) - t(b.inicio))[0] || null;
  const ultima = rs.filter(r => r.devuelto_en).sort((a, b) => t(b.devuelto_en) - t(a.devuelto_en))[0] || null;
  const estado = e.estado === 'reparacion' ? 'reparacion' : uso ? (atrasada(uso, ahora) ? 'atrasado' : 'uso') : 'disponible';
  return { estado, uso, proxima, falla: ultima?.falla && !uso ? ultima : null };
}

/* ---------- fechas ---------- */
const dos = n => String(n).padStart(2, '0');
const horaDe = d => `${dos(d.getHours())}:${dos(d.getMinutes())}`;
const diaDe = s => { const d = new Date(s); d.setHours(0, 0, 0, 0); return d; };
const localISO = d => `${iso(d)}T${horaDe(d)}`;
function diaTxt(d) {
  const dif = Math.round((diaDe(d) - hoy()) / 864e5);
  if (dif === 0) return 'hoy';
  if (dif === 1) return 'mañana';
  if (dif === -1) return 'ayer';
  return `${DIAS_CORTOS[d.getDay()].toLowerCase()} ${d.getDate()} ${MESES[d.getMonth()].slice(0, 3)}${d.getFullYear() !== hoy().getFullYear() ? ' ' + d.getFullYear() : ''}`;
}
const cuando = s => { const d = new Date(s); return `${diaTxt(d)} ${horaDe(d)}`; };
function rango(r) {
  const a = new Date(r.inicio), b = new Date(r.fin);
  return iso(a) === iso(b) ? `${diaTxt(a)} ${horaDe(a)} – ${horaDe(b)}` : `${cuando(r.inicio)} → ${cuando(r.fin)}`;
}
const redondear = (d, min = 30) => new Date(Math.ceil(d.getTime() / (min * 6e4)) * min * 6e4);
const lunesDe = d => { const x = new Date(d); x.setHours(0, 0, 0, 0); x.setDate(x.getDate() - (x.getDay() + 6) % 7); return x; };

/* =====================================================================
   Carga
   ===================================================================== */
let cargando = null;
function cargar() {
  cargando ??= D.inventario()
    .then(d => { S.inventario = { ...d, cargado: Date.now() }; S.inventarioError = null; })
    .catch(e => { S.inventarioError = e.message; throw e; })
    .finally(() => { cargando = null; });
  return cargando;
}
async function recargar(avisar = false) {
  try {
    await cargar();
    if (['inventario', 'panel'].includes(vistaActual()) && !$$('#dlg-reserva, #dlg-equipo, #dlg-equipo-form, #dlg-devolver').some(d => d.open)) render();
    if (avisar) toast('Inventario actualizado');
  } catch (e) { if (avisar) toast(e.message, 'error'); }
}

/* =====================================================================
   Vista
   ===================================================================== */
async function vistaInventario(el) {
  const cab = `
    <header class="cabecera">
      <div><p class="eyebrow">Productora y equipo</p><h1>Inventario</h1><p>Qué aparato está libre, quién lo tiene y para cuándo está reservado. Reserva a tu nombre y avisa cuando lo devuelvas.</p></div>
      <div class="controles">
        ${S.inventario ? '<button type="button" class="btn btn-sec" data-inv-actualizar title="Traer las reservas más recientes">↻ Actualizar</button>' : ''}
        ${S.inventario && edita() ? '<button type="button" class="btn btn-sec" data-inv-nuevo-equipo>+ Nuevo aparato</button>' : ''}
        ${S.inventario ? '<button type="button" class="btn" data-inv-reservar>Reservar</button>' : ''}
      </div>
    </header>`;
  if (!S.inventario) {
    el.innerHTML = cab + `<section class="tarjeta" aria-busy="true">
      <p class="nota-suave"><span class="giro giro-peq" aria-hidden="true"></span> Cargando el inventario…</p>${esqueletoLineas(4)}</section>`;
    try { await cargar(); }
    catch (e) {
      if (vistaActual() !== 'inventario') return;
      el.innerHTML = cab + `<section class="tarjeta"><p class="aviso-error">${esc(e.message)}</p></section>`;
      return;
    }
    if (vistaActual() === 'inventario') render();
    return;
  }
  if (Date.now() - (S.inventario.cargado || 0) > 60e3 && !cargando) recargar();

  const ahora = Date.now();
  const sit = S.inventario.equipos.map(e => situacion(e, ahora));
  const n = k => sit.filter(s => s.estado === k).length;
  const semana = reservas().filter(r => futura(r, ahora) && t(r.inicio) < ahora + 7 * 864e5).length;
  const tabs = { equipos: ['Equipos', S.inventario.equipos.length], calendario: ['Calendario', ''], historial: ['Historial', ''] };
  if (!tabs[ui.tabInv]) ui.tabInv = 'equipos';
  el.innerHTML = cab + `
    <section class="kpis" aria-label="Indicadores">
      <div class="kpi"><span class="kpi-valor">${n('disponible')}</span><span class="kpi-etq">Disponibles ahora</span></div>
      <div class="kpi"><span class="kpi-valor">${n('uso') + n('atrasado')}</span><span class="kpi-etq">En uso ahora${n('atrasado') ? ` · <b class="txt-alerta">${n('atrasado')} sin devolver</b>` : ''}</span></div>
      <div class="kpi"><span class="kpi-valor">${semana}</span><span class="kpi-etq">Reservas en los próximos 7 días</span></div>
      <div class="kpi"><span class="kpi-valor">${n('reparacion')}</span><span class="kpi-etq">En reparación</span></div>
    </section>
    ${tarjetaMias()}
    <div class="pestanas" role="tablist" aria-label="Inventario">
      ${Object.entries(tabs).map(([k, [x, c]]) => `<button type="button" role="tab" data-tab-inv="${k}" aria-pressed="${ui.tabInv === k}" aria-selected="${ui.tabInv === k}">${x}${c !== '' ? ` <small>${c}</small>` : ''}</button>`).join('')}
    </div>
    <div class="pila">${{ calendario: panelCalendario, historial: panelHistorial }[ui.tabInv]?.() ?? panelEquipos()}</div>`;
}

// «Lo que tienes tú»: lo que la persona tiene ahora y lo que tiene reservado.
function tarjetaMias() {
  const ahora = Date.now();
  const mias = reservas().filter(r => mia(r) && !r.devuelto_en && t(r.fin) > ahora - 30 * 864e5 && (activa(r, ahora) || futura(r, ahora)))
    .sort((a, b) => t(a.inicio) - t(b.inicio));
  if (!mias.length) return '';
  const enUso = mias.filter(r => activa(r, ahora));
  return `<section class="tarjeta inv-mias">
    <h2><span>Lo que tienes tú</span>${enUso.length > 1 ? `<button type="button" class="btn btn-peq" data-inv-devolver="${enUso.map(r => r.id).join(',')}">Devolví todo (${enUso.length})</button>` : ''}</h2>
    <ul class="lista">${mias.map(r => filaReserva(r, { conEquipo: true })).join('')}</ul>
  </section>`;
}

function filaReserva(r, { conEquipo = false, conPersona = !conEquipo } = {}) {
  const e = equipo(r.equipo_id), ahora = Date.now();
  const chip = atrasada(r, ahora) ? '<span class="chip chip-bad">Sin devolver</span>' : activa(r, ahora) ? '<span class="chip chip-warn">En uso</span>' : futura(r, ahora) ? '<span class="chip chip-info">Reservado</span>' : '';
  const acciones = !gestiona(r) || r.devuelto_en ? '' : activa(r, ahora)
    ? `<button type="button" class="btn btn-peq" data-inv-devolver="${r.id}">${mia(r) ? 'Lo devolví' : 'Marcar devuelto'}</button>${mia(r) ? `<button type="button" class="btn btn-sec btn-peq" data-inv-editar-reserva="${r.id}">Extender</button>` : ''}`
    : `<button type="button" class="btn btn-sec btn-peq" data-inv-editar-reserva="${r.id}">Cambiar</button><button type="button" class="btn btn-sec btn-peq" data-inv-cancelar="${r.id}">Cancelar</button>`;
  return `<li>
    ${conEquipo && e ? `<span class="inv-icono inv-icono-peq" data-cat="${e.categoria}">${icono(e.categoria)}</span>` : ''}
    <div class="txt">
      <b ${conEquipo && e ? `class="fila-click" data-inv-equipo="${e.id}"` : ''}>${conEquipo ? esc(e?.nombre || 'Aparato eliminado') : esc(rango(r))}</b>
      <small>${conEquipo ? esc(rango(r)) + ' · ' : ''}${conPersona ? `${esc(r.nombre || 'Sin nombre')}${mia(r) ? ' (tú)' : ''} · ` : ''}${esc(r.motivo)}${r.lugar ? ' · ' + esc(r.lugar) : ''}</small>
    </div>
    <span class="chips">${chip}</span>
    ${acciones ? `<span class="acciones-fila">${acciones}</span>` : ''}
  </li>`;
}

/* ---------- Equipos ---------- */
function filtrosCategoria() {
  const hay = new Set(S.inventario.equipos.map(e => e.categoria));
  return `<div class="pestanas pestanas-chicas inv-cats" role="group" aria-label="Filtrar por tipo">
    <button type="button" data-cat-inv="" aria-pressed="${!ui.catInv}">Todos</button>
    ${Object.entries(CATS).filter(([k]) => hay.has(k)).map(([k, x]) => `<button type="button" data-cat-inv="${k}" aria-pressed="${ui.catInv === k}">${x}</button>`).join('')}
  </div>`;
}
function panelEquipos() {
  const ahora = Date.now();
  if (ui.catInv && !S.inventario.equipos.some(e => e.categoria === ui.catInv)) ui.catInv = '';
  const lista = ordenEquipos(S.inventario.equipos).filter(e => !ui.catInv || e.categoria === ui.catInv)
    .map(e => ({ e, s: situacion(e, ahora) }))
    .filter(({ s }) => !ui.estadoInv || (ui.estadoInv === 'uso' ? ['uso', 'atrasado'].includes(s.estado) : s.estado === ui.estadoInv));
  const grupos = Object.keys(CATS).map(k => [k, lista.filter(x => x.e.categoria === k)]).filter(([, xs]) => xs.length);
  const estados = { '': 'Todos', disponible: 'Disponibles', uso: 'En uso', reparacion: 'En reparación' };
  return `<section class="tarjeta">
    <h2><span>Equipos</span><small>${lista.length} ${lista.length === 1 ? 'aparato' : 'aparatos'}</small></h2>
    ${filtrosCategoria()}
    <div class="controles inv-filtros">
      <div class="pestanas pestanas-chicas" role="group" aria-label="Filtrar por estado">
        ${Object.entries(estados).map(([k, x]) => `<button type="button" data-estado-inv="${k}" aria-pressed="${ui.estadoInv === k}">${x}</button>`).join('')}
      </div>
      ${S.inventario.equipos.length > 6 ? buscador('inventario', 'Buscar aparato, marca o quién lo tiene') : ''}
    </div>
    ${grupos.length ? `<div data-filtrable="inventario">${grupos.map(([k, xs]) => `
      <div class="inv-grupo" data-grupo>
        <h3 class="subtitulo-lista">${esc(CATS[k])}</h3>
        <ul class="inv-grid">${xs.map(({ e, s }) => tarjetaEquipo(e, s)).join('')}</ul>
      </div>`).join('')}${sinResultados('Ningún aparato coincide con la búsqueda.')}</div>`
      : `<p class="vacio">${S.inventario.equipos.length ? 'No hay aparatos en este grupo.' : edita() ? 'Aún no hay aparatos. Agrega el primero con «Nuevo aparato».' : 'Aún no hay aparatos en el inventario.'}</p>`}
  </section>`;
}
function tarjetaEquipo(e, s) {
  const [etq, clase] = ESTADOS_INV[s.estado];
  let detalle = '';
  if (s.uso) detalle = `<p class="inv-quien">Lo tiene <b>${esc(s.uso.nombre || 'alguien')}${mia(s.uso) ? ' (tú)' : ''}</b> · ${esc(s.uso.motivo)}${s.uso.lugar ? ' · ' + esc(s.uso.lugar) : ''}</p>
    <p class="inv-cuando ${s.estado === 'atrasado' ? 'txt-alerta' : ''}">${s.estado === 'atrasado' ? 'Debía devolverlo' : 'Lo devuelve'} ${esc(cuando(s.uso.fin))}</p>`;
  else if (s.estado === 'reparacion') detalle = `<p class="inv-cuando">${esc(e.notas || 'Fuera de uso hasta que lo reparen.')}</p>`;
  if (!s.uso && s.proxima && s.estado !== 'reparacion') detalle += `<p class="inv-cuando">Próxima reserva: ${esc(cuando(s.proxima.inicio))} · ${esc(s.proxima.nombre)}${mia(s.proxima) ? ' (tú)' : ''}</p>`;
  if (s.falla) detalle += `<p class="inv-cuando txt-alerta">⚠ Al devolverlo avisaron una falla${s.falla.nota_devolucion ? ': ' + esc(s.falla.nota_devolucion) : ''}</p>`;
  const acciones = s.estado === 'reparacion' ? ''
    : s.uso && mia(s.uso) ? `<button type="button" class="btn btn-peq" data-inv-devolver="${s.uso.id}">Lo devolví</button>`
    : s.uso ? `<button type="button" class="btn btn-sec btn-peq" data-inv-reservar="${e.id}">Reservar</button>`
    : `<button type="button" class="btn btn-peq" data-inv-ocupar="${e.id}">Lo ocupo ahora</button><button type="button" class="btn btn-sec btn-peq" data-inv-reservar="${e.id}">Reservar</button>`;
  return `<li class="inv-card inv-${s.estado}" ${qAttr(e.nombre, e.marca, e.serie, CATS[e.categoria], etq, s.uso?.nombre, s.uso?.motivo)}>
    <button type="button" class="inv-abrir" data-inv-equipo="${e.id}" aria-label="Ver ${esc(e.nombre)}">
      ${e.imagen ? `<img class="inv-foto" src="${esc(e.imagen)}" alt="" loading="lazy">` : `<span class="inv-icono" data-cat="${e.categoria}">${icono(e.categoria)}</span>`}
      <span class="inv-nombre"><b>${esc(e.nombre)}</b>${e.marca ? `<small>${esc(e.marca)}</small>` : ''}</span>
    </button>
    <span class="chip ${clase}">${etq}</span>
    ${detalle}
    ${acciones ? `<div class="inv-acciones">${acciones}</div>` : ''}
  </li>`;
}

/* ---------- Calendario ---------- */
function panelCalendario() {
  const lunes = ui.semanaInv ? deISO(ui.semanaInv) : lunesDe(hoy());
  const dias = Array.from({ length: 7 }, (_, i) => sumarDias(lunes, i));
  const desde = lunes.getTime(), hasta = sumarDias(lunes, 7).getTime();
  const lista = ordenEquipos(S.inventario.equipos).filter(e => !ui.catInv || e.categoria === ui.catInv);
  const ahora = Date.now();
  // Lo que no se ha devuelto sigue ocupando el aparato hasta ahora.
  const finVisible = r => activa(r, ahora) ? Math.max(t(r.fin), ahora) : t(finEfectivo(r));
  const enSemana = reservas().filter(r => t(r.inicio) < hasta && finVisible(r) > desde);
  const bloque = (r, d) => {
    const ini = d.getTime(), fin = sumarDias(d, 1).getTime();
    if (!(t(r.inicio) < fin && finVisible(r) > ini)) return '';
    const a = t(r.inicio) > ini ? horaDe(new Date(r.inicio)) : '', b = finVisible(r) < fin ? horaDe(new Date(finVisible(r))) : '';
    const horas = a && b ? `${a}–${b}` : a ? `desde ${a}` : b ? `hasta ${b}` : 'todo el día';
    const clase = atrasada(r, ahora) ? 'inv-b-atrasado' : r.devuelto_en || finVisible(r) < ahora ? 'inv-b-pasado' : mia(r) ? 'inv-b-mio' : '';
    return `<button type="button" class="inv-bloque ${clase}" data-inv-equipo="${r.equipo_id}" title="${esc(`${r.nombre}: ${r.motivo} (${rango(r)})`)}"><b>${esc(horas)}</b><span>${esc((r.nombre || '').split(' ')[0])}${mia(r) ? ' (tú)' : ''}</span></button>`;
  };
  const fin = dias[6];
  const titulo = lunes.getMonth() === fin.getMonth()
    ? `${lunes.getDate()} al ${fin.getDate()} de ${MESES[fin.getMonth()]}`
    : `${lunes.getDate()} de ${MESES[lunes.getMonth()]} al ${fin.getDate()} de ${MESES[fin.getMonth()]}`;
  return `<section class="tarjeta">
    <h2><span>Semana del ${esc(titulo)}</span>
      <span class="controles">
        <button type="button" class="btn btn-sec btn-peq" data-semana-inv="-7" aria-label="Semana anterior">←</button>
        <button type="button" class="btn btn-sec btn-peq" data-semana-inv="0">Esta semana</button>
        <button type="button" class="btn btn-sec btn-peq" data-semana-inv="7" aria-label="Semana siguiente">→</button>
      </span></h2>
    ${filtrosCategoria()}
    <p class="nota-suave">Toca un espacio libre (+) para reservar ese día. <span class="inv-leyenda"><i class="inv-b-mio"></i> tus reservas <i></i> de otras personas <i class="inv-b-atrasado"></i> sin devolver</span></p>
    ${lista.length ? `<div class="tabla-scroll"><table class="tabla inv-cal">
      <thead><tr><th scope="col">Aparato</th>${dias.map(d => `<th scope="col" class="${iso(d) === iso(hoy()) ? 'inv-hoy' : ''}">${DIAS_CORTOS[d.getDay()]} ${d.getDate()}</th>`).join('')}</tr></thead>
      <tbody>${lista.map(e => {
        const rs = enSemana.filter(r => r.equipo_id === e.id).sort((a, b) => t(a.inicio) - t(b.inicio));
        return `<tr class="${e.estado === 'reparacion' ? 'inv-fila-rep' : ''}">
          <th scope="row"><button type="button" class="enlace-texto" data-inv-equipo="${e.id}">${esc(e.nombre)}</button>${e.estado === 'reparacion' ? '<small>En reparación</small>' : ''}</th>
          ${dias.map(d => {
            const bs = rs.map(r => bloque(r, d)).join('');
            const pasado = sumarDias(d, 1).getTime() <= ahora;
            return `<td class="${iso(d) === iso(hoy()) ? 'inv-hoy' : ''}">${bs}${e.estado !== 'reparacion' && !pasado ? `<button type="button" class="inv-mas" data-inv-reservar="${e.id}" data-dia="${iso(d)}" aria-label="Reservar ${esc(e.nombre)} el ${esc(fechaLarga(d))}">+</button>` : ''}</td>`;
          }).join('')}
        </tr>`;
      }).join('')}</tbody></table></div>` : '<p class="vacio">No hay aparatos en este grupo.</p>'}
  </section>`;
}

/* ---------- Historial ---------- */
function panelHistorial() {
  const ahora = Date.now();
  const lista = reservas().filter(r => t(r.inicio) <= ahora).sort((a, b) => t(b.inicio) - t(a.inicio));
  return `<section class="tarjeta">
    <h2><span>Historial de uso</span><button type="button" class="btn btn-sec btn-peq" data-inv-csv ${lista.length ? '' : 'disabled'}>Descargar CSV</button></h2>
    <p class="nota-suave">Quién usó cada aparato en el último año, para qué y cómo lo devolvió.</p>
    ${lista.length > 6 ? buscador('inv-historial', 'Buscar aparato, persona o motivo') : ''}
    ${lista.length ? `<div data-filtrable="inv-historial"><div class="tabla-scroll"><table class="tabla">
      <thead><tr><th>Aparato</th><th>Quién</th><th>Para qué</th><th>Desde</th><th>Devuelto</th><th>Cómo quedó</th></tr></thead>
      <tbody>${lista.map(r => {
        const e = equipo(r.equipo_id);
        return `<tr ${qAttr(e?.nombre, r.nombre, r.motivo, r.lugar, r.nota_devolucion)}>
          <td><button type="button" class="enlace-texto" data-inv-equipo="${r.equipo_id}">${esc(e?.nombre || 'Aparato eliminado')}</button></td>
          <td>${esc(r.nombre)}</td><td>${esc(r.motivo)}${r.lugar ? `<br><small class="muted">${esc(r.lugar)}</small>` : ''}</td>
          <td class="nowrap">${esc(cuando(r.inicio))}</td>
          <td class="nowrap">${r.devuelto_en ? esc(cuando(r.devuelto_en)) + (t(r.devuelto_en) > t(r.fin) + 15 * 6e4 ? ' <span class="chip chip-warn">Con atraso</span>' : '') : atrasada(r, ahora) ? '<span class="chip chip-bad">Sin devolver</span>' : '<span class="chip chip-warn">En uso</span>'}</td>
          <td>${r.falla ? '<span class="chip chip-bad">Falla</span> ' : ''}${esc(r.nota_devolucion)}</td>
        </tr>`;
      }).join('')}</tbody></table></div>${sinResultados('Nada coincide con la búsqueda.')}</div>` : '<p class="vacio">Todavía no hay usos registrados.</p>'}
  </section>`;
}
function historialCsv() {
  const filas = [['Aparato', 'Categoría', 'Quién', 'Para qué', 'Dónde', 'Desde', 'Hasta (reservado)', 'Devuelto', 'Falla', 'Cómo quedó']];
  for (const r of reservas().filter(x => t(x.inicio) <= Date.now()).sort((a, b) => t(b.inicio) - t(a.inicio))) {
    const e = equipo(r.equipo_id);
    const f = s => s ? `${iso(new Date(s))} ${horaDe(new Date(s))}` : '';
    filas.push([e?.nombre || '', CATS[e?.categoria] || '', r.nombre, r.motivo, r.lugar, f(r.inicio), f(r.fin), f(r.devuelto_en), r.falla ? 'Sí' : '', r.nota_devolucion]);
  }
  descargar(`inventario-historial-${iso(hoy())}.csv`, csv(filas), 'text/csv;charset=utf-8');
}

/* =====================================================================
   Ficha de un aparato
   ===================================================================== */
function abrirEquipo(id) {
  const e = equipo(id);
  if (!e) return;
  const s = situacion(e), ahora = Date.now();
  const rs = reservas().filter(r => r.equipo_id === id);
  const proximas = rs.filter(r => activa(r, ahora) || futura(r, ahora)).sort((a, b) => t(a.inicio) - t(b.inicio));
  const pasadas = rs.filter(r => !activa(r, ahora) && !futura(r, ahora)).sort((a, b) => t(b.inicio) - t(a.inicio)).slice(0, 8);
  const [etq, clase] = ESTADOS_INV[s.estado];
  const fila = (x, v) => v ? `<div class="inv-dato"><dt>${x}</dt><dd>${esc(v)}</dd></div>` : '';
  const dlg = $('#dlg-equipo');
  dlg.innerHTML = `
    <header class="dlg-cab"><h2 id="equipo-titulo">${esc(e.nombre)}</h2><button type="button" class="cerrar" data-cerrar aria-label="Cerrar">×</button></header>
    <div class="dlg-cuerpo">
      <div class="inv-ficha">
        ${e.imagen ? `<img class="inv-foto-grande" src="${esc(e.imagen)}" alt="">` : `<span class="inv-icono inv-icono-grande" data-cat="${e.categoria}">${icono(e.categoria)}</span>`}
        <div>
          <p><span class="chip ${clase}">${etq}</span> <span class="muted">${esc(CATS[e.categoria] || '')}</span></p>
          <dl class="inv-datos">${fila('Marca y modelo', e.marca)}${fila('N° de serie', e.serie)}${fila('Incluye', e.incluye)}${fila(e.estado === 'reparacion' ? 'Reparación' : 'Notas', e.notas)}</dl>
        </div>
      </div>
      ${s.falla ? `<p class="aviso-error">⚠ ${esc(s.falla.nombre)} avisó una falla al devolverlo (${esc(cuando(s.falla.devuelto_en))})${s.falla.nota_devolucion ? ': ' + esc(s.falla.nota_devolucion) : '.'}${edita() ? ' Si hay que repararlo, edita el aparato y márcalo «En reparación».' : ''}</p>` : ''}
      <section>
        <h3 class="subtitulo-lista">Ahora y próximas reservas</h3>
        ${proximas.length ? `<ul class="lista">${proximas.map(r => filaReserva(r)).join('')}</ul>` : '<p class="vacio">No tiene reservas pendientes.</p>'}
      </section>
      <section>
        <h3 class="subtitulo-lista">Últimos usos</h3>
        ${pasadas.length ? `<ul class="lista">${pasadas.map(r => `<li><div class="txt"><b>${esc(rango(r))}</b><small>${esc(r.nombre)} · ${esc(r.motivo)}${r.devuelto_en ? ' · devuelto ' + esc(cuando(r.devuelto_en)) : ''}${r.nota_devolucion ? ' · «' + esc(r.nota_devolucion) + '»' : ''}</small></div>${r.falla ? '<span class="chips"><span class="chip chip-bad">Falla</span></span>' : ''}</li>`).join('')}</ul>` : '<p class="vacio">Todavía no se ha usado.</p>'}
      </section>
    </div>
    <footer class="dlg-pie">
      ${edita() ? `<button type="button" class="btn btn-sec" data-inv-editar-equipo="${e.id}">Editar aparato</button>` : ''}
      <button type="button" class="btn btn-sec" data-cerrar>Cerrar</button>
      ${e.estado === 'reparacion' ? '' : `<button type="button" class="btn" data-inv-reservar="${e.id}">Reservar</button>`}
    </footer>`;
  dlg.showModal();
}

/* =====================================================================
   Reservar (uno o varios aparatos)
   ===================================================================== */
let reservando = null;   // { id: reserva que se cambia o null, modo: 'ahora' | 'futuro', equipos: [ids] }
function abrirReserva({ equipos = [], modo = 'futuro', dia = null, id = null } = {}) {
  const previa = id ? reserva(id) : null;
  const ahora = new Date();
  if (previa) { modo = activa(previa) ? 'ahora' : 'futuro'; equipos = [previa.equipo_id]; }
  reservando = { id, modo, equipos: [...equipos] };
  let ini, fin;
  if (previa) { ini = new Date(previa.inicio); fin = new Date(previa.fin); }
  else if (modo === 'ahora') { ini = ahora; fin = new Date(hoy()); fin.setHours(18, 0, 0, 0); if (fin - ahora < 60 * 6e4) fin = redondear(new Date(ahora.getTime() + 2 * 36e5)); }
  else {
    const d = dia ? deISO(dia) : sumarDias(hoy(), 1);
    ini = new Date(d); ini.setHours(10, 0, 0, 0);
    if (ini < ahora) ini = redondear(ahora);
    fin = new Date(ini.getTime() + 3 * 36e5);
  }
  const operativos = ordenEquipos(S.inventario.equipos).filter(e => e.estado !== 'reparacion' || reservando.equipos.includes(e.id));
  const motivos = [...new Set([...S.talleres.filter(x => x.activo).map(x => `Taller de ${x.nombre}`), ...reservas().map(r => r.motivo)])].slice(0, 60);
  const dlg = $('#dlg-reserva');
  dlg.innerHTML = `<form id="form-reserva" novalidate>
    <header class="dlg-cab"><h2 id="reserva-titulo">${previa ? (modo === 'ahora' ? 'Extender el uso' : 'Cambiar la reserva') : modo === 'ahora' ? 'Lo ocupo ahora' : 'Reservar'}</h2><button type="button" class="cerrar" data-cerrar aria-label="Cerrar">×</button></header>
    <div class="dlg-cuerpo">
      ${previa ? `<p><b>${esc(equipo(previa.equipo_id)?.nombre)}</b></p>` : `
      <div class="pestanas pestanas-chicas" role="group" aria-label="Cuándo">
        <button type="button" data-rs-modo="ahora" aria-pressed="${modo === 'ahora'}">Ahora</button>
        <button type="button" data-rs-modo="futuro" aria-pressed="${modo === 'futuro'}">Más adelante</button>
      </div>`}
      <div class="campos">
        <label ${modo === 'ahora' ? 'hidden' : ''}>Desde *<input type="datetime-local" id="rs-inicio" step="900" value="${localISO(ini)}" ${previa && modo === 'ahora' ? 'disabled' : ''}></label>
        <label>${modo === 'ahora' ? 'Lo devuelvo *' : 'Hasta *'}<input type="datetime-local" id="rs-fin" step="900" value="${localISO(fin)}"></label>
        <label class="ancho">Para qué *<input id="rs-motivo" maxlength="160" list="rs-motivos" value="${esc(previa?.motivo || '')}" placeholder="Ej: Taller de Animación Digital, rodaje de la Muestra…" autocomplete="off"></label>
        <label class="ancho">Dónde va a estar <small class="muted">· opcional</small><input id="rs-lugar" maxlength="120" value="${esc(previa?.lugar || '')}" placeholder="Ej: Sala 2, rodaje en exterior…" autocomplete="off"></label>
      </div>
      <datalist id="rs-motivos">${motivos.map(m => `<option value="${esc(m)}">`).join('')}</datalist>
      ${previa ? '' : `<fieldset>
        <legend>Aparatos * <small class="muted" id="rs-cuenta"></small></legend>
        <div class="checks inv-checks" id="rs-equipos">${Object.keys(CATS).map(k => {
          const xs = operativos.filter(e => e.categoria === k);
          return xs.length ? `<div data-grupo><p class="inv-checks-cat">${esc(CATS[k])}</p>${xs.map(e => `<label><input type="checkbox" value="${e.id}" ${reservando.equipos.includes(e.id) ? 'checked' : ''}> <span>${esc(e.nombre)}</span><small class="inv-libre" data-libre="${e.id}"></small></label>`).join('')}</div>` : '';
        }).join('')}</div>
      </fieldset>`}
      <div id="rs-choques" class="aviso-error" role="alert" hidden></div>
      <p id="reserva-error" class="aviso-error" role="alert" hidden></p>
    </div>
    <footer class="dlg-pie">
      <button type="button" class="btn btn-sec" data-cerrar>Cancelar</button>
      <button type="submit" class="btn">${previa ? 'Guardar cambios' : modo === 'ahora' ? 'Lo ocupo' : 'Reservar'}</button>
    </footer>
  </form>`;
  if (!previa) filtroChecks($('#rs-equipos'), 'rs-equipos', 'Buscar aparato', 10);
  dlg.showModal();
  revisarReserva();
  (previa ? $('#rs-fin') : $('#rs-motivo')).focus();
}
function leerReserva() {
  const previa = reservando.id ? reserva(reservando.id) : null;
  const ahora = new Date();
  const inicio = reservando.modo === 'ahora' ? (previa ? new Date(previa.inicio) : ahora) : new Date($('#rs-inicio').value);
  const fin = new Date($('#rs-fin').value);
  const equipos = previa ? [previa.equipo_id] : $$('#rs-equipos input:checked').map(i => i.value);
  return { inicio, fin, equipos, motivo: $('#rs-motivo').value.trim(), lugar: $('#rs-lugar').value.trim() };
}
// Reservas que chocan con el horario elegido. Lo no devuelto ocupa el aparato al menos hasta ahora.
function choques(equipoId, inicio, fin) {
  const ahora = Date.now();
  return reservas().filter(r => {
    if (r.equipo_id !== equipoId || r.id === reservando?.id) return false;
    const f = activa(r, ahora) ? Math.max(t(r.fin), ahora) : t(finEfectivo(r));
    return t(r.inicio) < fin.getTime() && f > inicio.getTime();
  });
}
function revisarReserva() {
  if (!reservando || !$('#form-reserva')) return;
  const { inicio, fin, equipos } = leerReserva();
  const valido = !isNaN(inicio) && !isNaN(fin) && fin > inicio;
  // Marca en la lista qué aparatos están ocupados en ese horario.
  $$('[data-libre]').forEach(s => {
    const cs = valido ? choques(s.dataset.libre, inicio, fin) : [];
    s.textContent = cs.length ? `Ocupado (${cs[0].nombre})` : '';
    s.closest('label').classList.toggle('inv-ocupado', !!cs.length);
  });
  if ($('#rs-cuenta')) $('#rs-cuenta').textContent = equipos.length ? `· ${equipos.length} ${equipos.length === 1 ? 'elegido' : 'elegidos'}` : '';
  const caja = $('#rs-choques');
  const msjs = valido ? equipos.flatMap(id => choques(id, inicio, fin).map(r => `${equipo(id)?.nombre}: ${r.nombre} lo tiene ${activa(r) ? `y ${atrasada(r) ? 'debía devolverlo' : 'lo devuelve'} ${cuando(r.fin)}` : rango(r)} (${r.motivo}).`)) : [];
  caja.innerHTML = msjs.length ? `<b>Ya está ocupado en ese horario:</b><ul>${msjs.map(m => `<li>${esc(m)}</li>`).join('')}</ul>` : '';
  caja.hidden = !msjs.length;
  return msjs.length;
}
async function guardarReserva(btn) {
  const err = $('#reserva-error');
  const mostrar = m => { err.textContent = m; err.hidden = false; };
  err.hidden = true;
  const { inicio, fin, equipos, motivo, lugar } = leerReserva();
  if (!equipos.length) return mostrar('Elige al menos un aparato.');
  if (isNaN(inicio) || isNaN(fin)) return mostrar('Revisa las fechas y horas.');
  if (fin <= inicio) return mostrar(reservando.modo === 'ahora' ? 'La hora de devolución debe ser más tarde que ahora.' : 'La hora «Hasta» debe ser posterior a «Desde».');
  if (fin - inicio > 62 * 864e5) return mostrar('Una reserva puede durar como máximo 62 días.');
  if (!reservando.id && reservando.modo === 'futuro' && inicio < Date.now() - 5 * 6e4) return mostrar('«Desde» ya pasó. Si lo vas a ocupar ahora, elige «Ahora».');
  if (!motivo) { $('#rs-motivo').focus(); return mostrar('Escribe para qué lo necesitas.'); }
  if (revisarReserva()) return mostrar('Elige otro horario o quita los aparatos que ya están ocupados.');
  const datos = { inicio, fin, motivo, lugar };
  botonOcupado(btn, true);
  const fallidos = [];
  try {
    await conCarga(async () => {
      if (reservando.id) { await D.cambiarReserva(reservando.id, datos); return; }
      for (const id of equipos) {
        try { await D.reservarEquipo({ ...datos, equipo_id: id }); }
        catch (e) { fallidos.push(`${equipo(id)?.nombre}: ${e.message}`); }
      }
    });
  } catch (e) { botonOcupado(btn, false); return mostrar(e.message); }
  await cargar().catch(() => { });
  botonOcupado(btn, false);
  const hechos = equipos.length - fallidos.length;
  if (fallidos.length) {
    revisarReserva();
    return mostrar(`${hechos ? `Se ${reservando.modo === 'ahora' ? 'registraron' : 'reservaron'} ${hechos}, pero no se pudo con: ` : 'No se pudo: '}${fallidos.join(' · ')}`);
  }
  const modo = reservando.modo, cambio = !!reservando.id;
  $('#dlg-reserva').close();
  toast(cambio ? 'Cambios guardados' : modo === 'ahora' ? `Listo: ${equipos.length === 1 ? 'el aparato queda' : `los ${equipos.length} aparatos quedan`} a tu nombre` : `Reserva${equipos.length > 1 ? `s (${equipos.length})` : ''} guardada${equipos.length > 1 ? 's' : ''}`);
  render();
}

/* =====================================================================
   Devolver
   ===================================================================== */
let devolviendo = [];
function abrirDevolver(ids) {
  devolviendo = ids.map(reserva).filter(Boolean);
  if (!devolviendo.length) return;
  const ajenas = devolviendo.filter(r => !mia(r));
  $('#devolver-titulo').textContent = ajenas.length ? 'Marcar como devuelto' : devolviendo.length > 1 ? `Devolver ${devolviendo.length} aparatos` : '¿Lo devolviste?';
  $('#devolver-que').innerHTML = devolviendo.map(r => `<li><b>${esc(equipo(r.equipo_id)?.nombre)}</b>${mia(r) ? '' : ` <small class="muted">· lo tenía ${esc(r.nombre)}</small>`}</li>`).join('');
  $('#form-devolver').reset();
  $('#devolver-error').hidden = true;
  $('#dlg-devolver').showModal();
}

/* =====================================================================
   Tipo automático: al escribir el nombre (y la marca) se elige solo el tipo.
   Manda la palabra que aparece primero («Batería de cámara» → Accesorios,
   «Monitor para cámara» → Monitoreo). Las marcas solo deciden si no hay
   ninguna palabra genérica («Sony FX3» → Cámaras, «Canon 50 mm» → Lentes).
   ===================================================================== */
const PALABRAS_TIPO = {
  audio: ['microfono', 'mic', 'lavalier', 'corbatero', 'solapa', 'shotgun', 'boom', 'pertiga', 'cana', 'grabadora', 'audifono', 'auricular', 'headphone', 'mixer', 'mezcladora', 'consola', 'interfaz de audio', 'parlante', 'altavoz', 'antiviento', 'peluche', 'zoom h\\d'],
  lentes: ['lente', 'objetivo', 'teleobjetivo', 'gran angular', 'ojo de pez', 'lens', '\\d+(?:-\\d+)?\\s?mm\\b'],
  accesorios: ['bateria', 'cargador', 'tarjeta', 'memoria', 'cable', 'claqueta', 'filtro', 'adaptador', 'estuche', 'bolso', 'maleta', 'mochila', 'kit de limpieza', 'pinza', 'cinta', 'gaffer', 'alargador', 'extension', 'zapatilla electrica', 'power bank', 'pila'],
  iluminacion: ['luz', 'luces', 'led', 'foco', 'softbox', 'reflector', 'rebotador', 'difusor', 'panel', 'flash', 'ring light', 'aro de luz', 'tubo', 'fresnel', 'pie de luz', 'banderola', 'gelatina'],
  soportes: ['tripode', 'tripie', 'monopie', 'gimbal', 'estabilizador', 'slider', 'steadicam', 'rig', 'jib', 'grua', 'dolly', 'cabezal', 'brazo articulado', 'ventosa', 'soporte'],
  monitoreo: ['monitor', 'proyector', 'teleprompter', 'pantalla', 'croma', 'chroma', 'televisor', 'tele', 'tv', 'telon', 'transmisor de video', 'capturadora', 'switcher'],
  computacion: ['notebook', 'laptop', 'computador', 'pc', 'imac', 'macbook', 'mac mini', 'ipad', 'tablet', 'disco', 'ssd', 'hdd', 'pendrive', 'mouse', 'teclado', 'router'],
  camaras: ['camara', 'filmadora', 'videocamara', 'camcorder', 'dron', 'drone', 'webcam', 'mirrorless', 'reflex', 'dslr', 'gopro', 'cam'],
};
const MARCAS_TIPO = {
  camaras: ['sony', 'canon', 'nikon', 'panasonic', 'lumix', 'fujifilm', 'fuji', 'blackmagic', 'bmpcc', 'red', 'arri', 'dji', 'insta360', 'osmo'],
  audio: ['rode', 'sennheiser', 'shure', 'tascam', 'deity', 'saramonic', 'hollyland', 'boya', 'audio-technica'],
  iluminacion: ['aputure', 'godox', 'nanlite', 'amaran', 'neewer', 'falcon eyes'],
  soportes: ['manfrotto', 'benro', 'sachtler', 'zhiyun', 'ronin'],
  monitoreo: ['atomos', 'feelworld', 'smallhd', 'epson', 'benq'],
  computacion: ['apple', 'lenovo', 'dell', 'asus', 'samsung t7', 'sandisk extreme portable', 'lacie'],
};
const regla = lista => new RegExp(`(?:^|[^a-z0-9])(${lista.join('|')})(?:es|s)?(?=$|[^a-z0-9])`);
const REGLAS_TIPO = Object.entries(PALABRAS_TIPO).map(([k, xs]) => [k, regla(xs)]);
const REGLAS_MARCA = Object.entries(MARCAS_TIPO).map(([k, xs]) => [k, regla(xs)]);
function tipoSugerido(nombre, marca = '') {
  const elegir = (texto, reglas) => {
    let mejor = null;
    for (const [k, re] of reglas) {
      const m = re.exec(texto);
      if (m && (!mejor || m.index < mejor.i)) mejor = { k, i: m.index };
    }
    return mejor?.k || '';
  };
  const n = sinTildes(nombre), todo = `${n} ${sinTildes(marca)}`;
  return elegir(n, REGLAS_TIPO) || elegir(todo, REGLAS_TIPO) || elegir(todo, REGLAS_MARCA);
}
window.SPTipoSugerido = tipoSugerido;   // para probarlo desde la consola

let tipoManual = false, tipoInicial = 'camaras';
function aplicarTipo() {
  const nota = $('#eq-tipo-auto');
  if (tipoManual) { nota.textContent = ''; return; }
  const k = tipoSugerido($('#eq-nombre').value, $('#eq-marca').value);
  $('#eq-categoria').value = k || tipoInicial;
  nota.textContent = k ? '· elegido según el nombre' : $('#eq-nombre').value.trim() ? '· no lo reconocí: elígelo tú' : '· se elige solo según el nombre';
}
$('#eq-nombre').addEventListener('input', aplicarTipo);
$('#eq-marca').addEventListener('input', aplicarTipo);
$('#eq-categoria').addEventListener('change', () => { tipoManual = true; aplicarTipo(); });

/* =====================================================================
   Agregar y editar aparatos (Dirección y rol Equipo)
   ===================================================================== */
let editandoEquipo = null, fotoEquipo = null, quitarFoto = false;
function verFotoEquipo(src) {
  const img = $('#eq-foto-vista');
  img.hidden = !src; $('#eq-foto-vacia').hidden = !!src;
  if (src) img.src = src; else img.removeAttribute('src');
  $('#eq-foto-quitar').hidden = !src;
}
function abrirFormEquipo(id = null) {
  if (!edita()) return;
  const e = id ? equipo(id) : null;
  editandoEquipo = id; fotoEquipo = null; quitarFoto = false;
  $('#form-equipo').reset();
  $('#equipo-error').hidden = true;
  $('#equipo-form-titulo').textContent = e ? `Editar ${e.nombre}` : 'Nuevo aparato';
  $('#eq-nombre').value = e?.nombre || '';
  $('#eq-categoria').value = e?.categoria || ui.catInv || 'camaras';
  $('#eq-estado').value = e?.estado || 'operativo';
  $('#eq-marca').value = e?.marca || '';
  $('#eq-serie').value = e?.serie || '';
  $('#eq-incluye').value = e?.incluye || '';
  $('#eq-notas').value = e?.notas || '';
  $('#eq-eliminar').hidden = !e;
  // En un aparato nuevo el tipo se elige solo; en uno existente se respeta el que tiene.
  tipoManual = !!e;
  tipoInicial = $('#eq-categoria').value;
  aplicarTipo();
  verFotoEquipo(e?.imagen || '');
  $('#dlg-equipo').close();
  $('#dlg-equipo-form').showModal();
  $('#eq-nombre').focus();
}
$('#eq-foto').addEventListener('change', async ev => {
  const f = ev.target.files[0];
  if (!f) return;
  const err = $('#equipo-error'); err.hidden = true;
  try { fotoEquipo = await reducirFoto(f, 900); quitarFoto = false; verFotoEquipo(URL.createObjectURL(fotoEquipo)); }
  catch (e) { fotoEquipo = null; err.textContent = e.message; err.hidden = false; }
  ev.target.value = '';
});
$('#eq-foto-quitar').addEventListener('click', () => { fotoEquipo = null; quitarFoto = true; verFotoEquipo(''); });
$('#form-equipo').addEventListener('submit', async ev => {
  ev.preventDefault();
  const previo = editandoEquipo ? equipo(editandoEquipo) : null;
  const e = {
    id: editandoEquipo || undefined,
    nombre: $('#eq-nombre').value.trim(), categoria: $('#eq-categoria').value, estado: $('#eq-estado').value,
    marca: $('#eq-marca').value.trim(), serie: $('#eq-serie').value.trim(),
    incluye: $('#eq-incluye').value.trim(), notas: $('#eq-notas').value.trim(),
    imagen: quitarFoto ? '' : previo?.imagen || '',
  };
  const err = $('#equipo-error');
  const mostrar = m => { err.textContent = m; err.hidden = false; };
  err.hidden = true;
  if (!e.nombre) { $('#eq-nombre').focus(); return mostrar('Escribe el nombre del aparato.'); }
  const btn = ev.submitter;
  botonOcupado(btn, true, fotoEquipo ? 'Subiendo foto…' : 'Guardando…');
  try {
    await conCarga(async () => {
      if (fotoEquipo) e.imagen = await D.subirFotoEquipo(fotoEquipo);
      await D.guardarEquipo(e);
      if (previo?.imagen && previo.imagen !== e.imagen) await D.borrarFotoEquipo(previo.imagen).catch(() => { });
    });
    await cargar().catch(() => { });
    $('#dlg-equipo-form').close();
    toast(previo ? 'Aparato actualizado' : 'Aparato agregado al inventario');
    render();
  } catch (x) { mostrar(x.message); }
  finally { botonOcupado(btn, false); }
});
$('#eq-eliminar').addEventListener('click', async () => {
  const e = equipo(editandoEquipo);
  if (!e) return;
  $('#dlg-equipo-form').close();
  const pend = reservas().filter(r => r.equipo_id === e.id && (activa(r) || futura(r))).length;
  if (!await confirmar(`¿Quitar ${e.nombre} del inventario?`, `Se borran también su historial de uso${pend ? ` y ${pend} ${pend === 1 ? 'reserva pendiente' : 'reservas pendientes'}` : ''}. No se puede deshacer. Si solo está en el servicio técnico, mejor márcalo «En reparación».`, 'Quitar aparato')) { abrirFormEquipo(e.id); return; }
  try {
    await intentar(() => D.eliminarEquipo(e.id), 'Aparato quitado del inventario');
    D.borrarFotoEquipo(e.imagen).catch(() => { });
    S.inventario.equipos = S.inventario.equipos.filter(x => x.id !== e.id);
    S.inventario.reservas = S.inventario.reservas.filter(x => x.equipo_id !== e.id);
    render();
  } catch { /* ya avisado */ }
});

/* =====================================================================
   Eventos
   ===================================================================== */
document.addEventListener('click', async ev => {
  const x = ev.target.closest?.('[data-inv-actualizar], [data-tab-inv], [data-cat-inv], [data-estado-inv], [data-semana-inv], [data-inv-equipo], [data-inv-reservar], [data-inv-ocupar], [data-inv-devolver], [data-inv-cancelar], [data-inv-editar-reserva], [data-inv-nuevo-equipo], [data-inv-editar-equipo], [data-inv-csv], [data-rs-modo]');
  if (!x || !S.inventario) return;
  const d = x.dataset;
  if (d.invActualizar !== undefined) return recargar(true);
  if (d.tabInv) { ui.tabInv = d.tabInv; return render(); }
  if (d.catInv !== undefined) { ui.catInv = d.catInv; return render(); }
  if (d.estadoInv !== undefined) { ui.estadoInv = d.estadoInv; return render(); }
  if (d.semanaInv !== undefined) {
    const n = Number(d.semanaInv);
    ui.semanaInv = n ? iso(sumarDias(ui.semanaInv ? deISO(ui.semanaInv) : lunesDe(hoy()), n)) : null;
    return render();
  }
  if (d.invCsv !== undefined) return historialCsv();
  if (d.invNuevoEquipo !== undefined) return abrirFormEquipo();
  if (d.invEditarEquipo) return abrirFormEquipo(d.invEditarEquipo);
  if (d.rsModo) {
    const elegidos = $$('#rs-equipos input:checked').map(i => i.value);
    const motivo = $('#rs-motivo').value, lugar = $('#rs-lugar').value;
    abrirReserva({ equipos: elegidos, modo: d.rsModo });
    $('#rs-motivo').value = motivo; $('#rs-lugar').value = lugar;
    return;
  }
  if (d.invReservar !== undefined || d.invOcupar) {
    $('#dlg-equipo').close();
    return abrirReserva({ equipos: [d.invOcupar || d.invReservar].filter(Boolean), modo: d.invOcupar ? 'ahora' : 'futuro', dia: d.dia || null });
  }
  if (d.invEditarReserva) { $('#dlg-equipo').close(); return abrirReserva({ id: d.invEditarReserva }); }
  if (d.invDevolver) { $('#dlg-equipo').close(); return abrirDevolver(d.invDevolver.split(',')); }
  if (d.invCancelar) {
    const r = reserva(d.invCancelar);
    if (!r) return;
    $('#dlg-equipo').close();
    if (!await confirmar(`¿Cancelar la reserva de ${equipo(r.equipo_id)?.nombre}?`, `${mia(r) ? 'Tu reserva' : `La reserva de ${r.nombre}`} para ${rango(r)} (${r.motivo}) se borra y el aparato queda libre en ese horario.`, 'Cancelar reserva')) return;
    try {
      await intentar(() => D.cancelarReserva(r.id), 'Reserva cancelada');
      S.inventario.reservas = S.inventario.reservas.filter(y => y.id !== r.id);
      render();
    } catch { /* ya avisado */ }
    return;
  }
  if (d.invEquipo) {
    if (x.closest('#dlg-equipo')) return;
    return abrirEquipo(d.invEquipo);
  }
});
document.addEventListener('input', ev => { if (ev.target.closest?.('#form-reserva') && ev.target.type !== 'search') revisarReserva(); });
document.addEventListener('change', ev => { if (ev.target.closest?.('#form-reserva')) revisarReserva(); });
document.addEventListener('submit', ev => {
  if (ev.target.id !== 'form-reserva') return;
  ev.preventDefault();
  guardarReserva(ev.submitter);
});
$('#form-devolver').addEventListener('submit', async ev => {
  ev.preventDefault();
  const nota = $('#dv-nota').value.trim(), falla = $('#dv-falla').checked;
  const err = $('#devolver-error');
  err.hidden = true;
  if (falla && !nota) { err.textContent = 'Cuenta brevemente qué falla o qué falta, para que se pueda revisar.'; err.hidden = false; $('#dv-nota').focus(); return; }
  const btn = ev.submitter;
  botonOcupado(btn, true);
  try {
    await conCarga(() => Promise.all(devolviendo.map(r => D.devolverEquipo(r.id, nota, falla))));
    await cargar().catch(() => { });
    $('#dlg-devolver').close();
    toast(devolviendo.length > 1 ? `${devolviendo.length} aparatos devueltos` : 'Aparato devuelto: ya está disponible');
    render();
  } catch (e) { err.textContent = e.message; err.hidden = false; }
  finally { botonOcupado(btn, false); }
});
$('#dlg-reserva').addEventListener('close', () => { reservando = null; });

/* =====================================================================
   Tarjeta del Panel: «Inventario hoy»
   ===================================================================== */
window.SPTarjetaInventario = () => {
  if (!S.inventario) {
    if (S.inventarioError) return '';
    if (!cargando) cargar().then(() => { if (vistaActual() === 'panel') render(); }).catch(() => { if (vistaActual() === 'panel') render(); });
    return `<section class="tarjeta" aria-busy="true"><h2>Inventario hoy</h2>${esqueletoLineas(3)}</section>`;
  }
  const ahora = Date.now(), finHoy = sumarDias(hoy(), 1).getTime();
  const enUso = reservas().filter(r => activa(r, ahora));
  const hoyMas = reservas().filter(r => futura(r, ahora) && t(r.inicio) < finHoy);
  const lista = [...enUso.sort((a, b) => Number(atrasada(b, ahora)) - Number(atrasada(a, ahora)) || Number(mia(b)) - Number(mia(a)) || t(a.fin) - t(b.fin)), ...hoyMas.sort((a, b) => t(a.inicio) - t(b.inicio))];
  const sinDevolver = enUso.filter(r => atrasada(r, ahora)).length;
  const fila = r => {
    const e = equipo(r.equipo_id);
    const txt = activa(r, ahora) ? `${r.nombre}${mia(r) ? ' (tú)' : ''} · ${atrasada(r, ahora) ? 'debía devolverlo' : 'hasta'} ${cuando(r.fin)}` : `Reservado ${rango(r)} · ${r.nombre}${mia(r) ? ' (tú)' : ''}`;
    return `<li class="fila-click" data-inv-equipo="${r.equipo_id}">
      <span class="inv-icono inv-icono-peq" data-cat="${e?.categoria}">${icono(e?.categoria)}</span>
      <div class="txt"><b>${esc(e?.nombre || '')}</b><small>${esc(txt)} · ${esc(r.motivo)}</small></div>
      ${atrasada(r, ahora) ? '<span class="chip chip-bad">Sin devolver</span>' : activa(r, ahora) ? '<span class="chip chip-warn">En uso</span>' : '<span class="chip chip-info">Hoy</span>'}
    </li>`;
  };
  return `<section class="tarjeta">
    <h2><span>Inventario hoy</span><small>${sinDevolver ? `<span class="txt-alerta">${sinDevolver} sin devolver</span> · ` : ''}<a class="enlace-texto" href="#inventario">Ver todo</a></small></h2>
    ${lista.length ? `<ul class="lista">${lista.slice(0, 7).map(fila).join('')}</ul>${lista.length > 7 ? `<p class="nota-suave">Y ${lista.length - 7} más en Inventario.</p>` : ''}`
      : '<p class="vacio">Todos los aparatos están disponibles y no hay reservas para hoy.</p>'}
  </section>`;
};

VISTAS.inventario = vistaInventario;
})();
