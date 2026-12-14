/* Formulario de inscripción (spectrumpro.cl/inscripcion).
   Copia del formulario que estaba en inscripcion-spectrum.netlify.app, con el diseño del sitio.
   Usa el mismo backend: la aplicación web de Google Apps Script que entrega el catálogo,
   revisa si la persona ya tiene ficha y guarda la solicitud. Las acciones que se le piden
   (catalogo, detallePrograma, verificarParticipante, solicitud) y los datos que se envían
   son los mismos que antes, así que la planilla y los correos siguen igual. */
(function () {
  'use strict';

  /* URL de la aplicación web de Apps Script (la que termina en /exec). */
  var URL_APPS_SCRIPT = 'https://script.google.com/macros/s/AKfycbxSSrs0PD-v3QGQlGMKMgltV8ANBZsAoRFYEA6KBeLGu3QWCUMudgIoDVwFdywjE_I4/exec';
  var EDAD_MINIMA = 13;
  var CORREO_CONSULTAS = 'administracion@spectrumpro.cl';

  var $ = function (id) { return document.getElementById(id); };
  var seleccionadas = [];
  var catalogoClienteCompleto = [];
  var preciosSesionActuales = { Taller: 30000, Formapro: 25000, ProyectoPrimero: 30000, ProyectoAdicional: 20000 };
  var vistaActual = 'lista';
  var esParticipanteNuevo = false;
  var ultimoNombreVerificado = '';

  function esc(t) {
    return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function formatoCLP(monto) {
    return '$' + Math.round(Number(monto) || 0).toLocaleString('es-CL');
  }

  // Precio por sesión de la actividad si está cargado en «Clasificar productos»
  // (PrecioSesionManual); si no, el precio genérico de la categoría.
  function precioSesionManualDe(a) {
    var manual = Number(a && a.precioSesionManual);
    return manual > 0 ? manual : 0;
  }
  function estimarPrecioSesion(a) {
    var manual = precioSesionManualDe(a);
    if (manual) return manual;
    if (a && a.categoria === 'Formapro') return preciosSesionActuales.Formapro;
    return preciosSesionActuales.Taller;
  }
  // Agrega el total del paquete solo cuando calza exacto con el precio por sesión.
  function textoPrecioActividad(a) {
    var porSesion = estimarPrecioSesion(a);
    var manual = precioSesionManualDe(a);
    var total = Number(a && a.valorUnitario);
    var txt = formatoCLP(porSesion) + '/sesión';
    if (manual && total > 0 && total !== manual && total % manual === 0) txt += ' · ' + formatoCLP(total) + ' en total';
    return txt;
  }

  /* Se envía como texto plano para que el navegador no haga la verificación previa
     (preflight), que Apps Script no soporta. */
  function llamarBackend(datos) {
    return fetch(URL_APPS_SCRIPT, { method: 'POST', body: JSON.stringify(datos) })
      .then(function (r) { return r.json(); });
  }

  var DESCRIPCIONES_PROGRAMA = {
    SpectrumPro: 'Actividades artísticas y de formación técnica para jóvenes de 13 años en adelante, orientadas a facilitar la socialización, desarrollar intereses y eventualmente explorar rutas laborales.',
    ArteApoyo: 'Actividades de naturaleza y objetivos terapéuticos (psicología y terapia ocupacional) a partir del arte.',
    Empresas: 'Productos audiovisuales, campañas y capacitaciones con sello inclusivo.'
  };

  var DETALLE_COMPLETO_PROGRAMA = {
    SpectrumPro:
      '<p>Actividades dirigidas por artistas y técnicos, para jóvenes neurodivergentes desde los 13 años, en torno a disciplinas artísticas, técnicas y creativas, en ambientes que favorecen la socialización.</p>' +
      '<p><b>Contempla:</b></p>' +
      '<ul>' +
      '<li><b>Talleres</b> — sin requisitos previos.</li>' +
      '<li><b>Módulos Formapro</b> — formación artística y creativa (debes inscribir al menos 3).</li>' +
      '<li><b>Proyectos</b> de producción con fines laborales — requiere competencias básicas demostradas en entrevista o audición.</li>' +
      '</ul>',
    ArteApoyo:
      '<p>Actividades dirigidas por terapeutas profesionales (psicólogos/as, terapeutas ocupacionales, etc.) con foco terapéutico explícito a partir del arte.</p>' +
      '<p><b>Busca promover y fortalecer:</b></p>' +
      '<ul>' +
      '<li>Habilidades sociales y comunicativas</li>' +
      '<li>Integración sensorial</li>' +
      '<li>Auto-comprensión y autoestima</li>' +
      '</ul>' +
      '<p>Todo mediante talleres artísticos individuales o en grupos pequeños.</p>',
    Empresas:
      '<p>Servicios para empresas y emprendedores:</p>' +
      '<ul>' +
      '<li>Videos corporativos</li>' +
      '<li>Videos para redes sociales</li>' +
      '<li>Cobertura de eventos</li>' +
      '<li>Videopodcast</li>' +
      '<li>Campañas multiplataforma (video, gráfica, videojuego, cómic, animación, etc.)</li>' +
      '</ul>' +
      '<p>Para procesos de onboarding, capacitación o difusión de mensajes complejos, con sello inclusivo y alta calidad artística que facilita la recepción del mensaje por trabajadores y clientes.</p>'
  };

  var NOMBRES_PROGRAMA = { SpectrumPro: 'SpectrumPro', ArteApoyo: 'Arte y Apoyo Spectrum', Empresas: 'Spectrum Empresas' };

  /* ---------- Diálogos ---------- */
  function abrirDialogo(id) {
    var d = $(id);
    if (typeof d.showModal === 'function') { if (!d.open) d.showModal(); } else d.setAttribute('open', '');
  }
  document.querySelectorAll('.dialogo-insc').forEach(function (d) {
    d.addEventListener('click', function (ev) {
      if (ev.target === d || ev.target.closest('[data-cerrar]')) {
        if (typeof d.close === 'function') d.close(); else d.removeAttribute('open');
      }
    });
  });

  function mostrarDetalleCompleto() {
    var programa = $('programa').value;
    if (!programa || !DETALLE_COMPLETO_PROGRAMA[programa]) return;
    $('modalInfoPrograma_titulo').textContent = NOMBRES_PROGRAMA[programa];
    $('modalInfoPrograma_cuerpo').innerHTML = DETALLE_COMPLETO_PROGRAMA[programa];
  }

  /* ---------- Catálogo ---------- */
  function cargarActividades() {
    var programa = $('programa').value;
    $('listaFiltrable').innerHTML = '';
    $('vistaHorario').innerHTML = '';
    $('buscadorCliente').hidden = true;
    $('buscadorCliente').value = '';
    $('botonVistaHorario').hidden = true;
    $('bloqueEmpresa').hidden = programa !== 'Empresas';
    var desc = $('descripcionPrograma'), boton = $('botonVerDetalle');
    if (programa && DESCRIPCIONES_PROGRAMA[programa]) {
      desc.hidden = false;
      desc.textContent = DESCRIPCIONES_PROGRAMA[programa];
      boton.hidden = false;
      mostrarDetalleCompleto();
    } else {
      desc.hidden = true;
      boton.hidden = true;
    }
    seleccionadas = [];
    catalogoClienteCompleto = [];
    actualizarResumenSeleccion();
    mostrarAvisoActividades(programa);
    if (programa === 'Empresas') mostrarBloqueFicha(false);
    else if (programa && ultimoNombreVerificado) $('bloqueFichaNueva').hidden = !esParticipanteNuevo;
    if (!programa || programa === 'Empresas') return;

    $('listaFiltrable').innerHTML = '<p class="nota-insc">Cargando actividades…</p>';

    llamarBackend({ accion: 'catalogo', programa: programa })
      .then(function (res) {
        if (res.error) throw new Error(res.error);
        if ($('programa').value !== programa) return; // cambió de programa mientras cargaba
        preciosSesionActuales = res.precios || preciosSesionActuales;
        catalogoClienteCompleto = res.actividades || [];
        $('buscadorCliente').hidden = catalogoClienteCompleto.length <= 8;
        $('botonVistaHorario').hidden = catalogoClienteCompleto.length === 0;
        renderizarActividadesCliente(catalogoClienteCompleto);
        renderizarVistaHorario(catalogoClienteCompleto);
      })
      .catch(function (err) {
        $('listaFiltrable').innerHTML = '<p class="error-insc">No pudimos cargar las actividades. Revisa tu conexión e intenta de nuevo. (' + esc(err.message) + ')</p>';
      });
  }

  function alternarVista() {
    vistaActual = vistaActual === 'lista' ? 'horario' : 'lista';
    $('listaFiltrable').hidden = vistaActual !== 'lista';
    $('vistaHorario').hidden = vistaActual !== 'horario';
    $('botonVistaHorario').textContent = vistaActual === 'lista' ? 'Ver como horario' : 'Ver como lista';
  }

  /** Interpreta textos tipo «Martes, 9.00-10.45» en {dia, hora, horaFin}. */
  function parsearDiaHora(texto) {
    if (!texto) return null;
    var DIAS_MAP = { lunes: 'Lunes', martes: 'Martes', miercoles: 'Miércoles', jueves: 'Jueves', viernes: 'Viernes', sabado: 'Sábado' };
    var sinAcentos = String(texto).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
    var dia = null;
    for (var k in DIAS_MAP) { if (sinAcentos.indexOf(k) > -1) { dia = DIAS_MAP[k]; break; } }
    if (!dia) return null;
    var tiempos = [], re = /(\d{1,2})[:.](\d{2})/g, m;
    while ((m = re.exec(texto)) !== null) tiempos.push(m[1].padStart(2, '0') + ':' + m[2]);
    if (tiempos.length === 0) {
      var h = String(texto).match(/(\d{1,2})/);
      if (!h) return null;
      tiempos.push(h[1].padStart(2, '0') + ':00');
    }
    return { dia: dia, hora: tiempos[0], horaFin: tiempos[1] || null };
  }

  function horaAMinutos(hhmm) {
    var p = hhmm.split(':');
    return Number(p[0]) * 60 + Number(p[1]);
  }

  function estaSeleccionada(a) { return seleccionadas.indexOf(a.id) > -1; }

  function renderizarVistaHorario(lista) {
    var DIAS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
    var cont = $('vistaHorario');
    var horasSet = {}, parseadas = [], sinHorario = [];

    lista.forEach(function (a) {
      var ph = parsearDiaHora(a.diaHora);
      if (!ph || DIAS.indexOf(ph.dia) === -1) { sinHorario.push(a); return; }
      horasSet[ph.hora] = true;
      parseadas.push({ a: a, dia: ph.dia, ini: horaAMinutos(ph.hora), fin: ph.horaFin ? horaAMinutos(ph.horaFin) : null });
    });

    var horas = Object.keys(horasSet).sort();
    if (horas.length === 0) { cont.innerHTML = '<p class="nota-insc">No hay horarios reconocibles para mostrar como grilla.</p>'; return; }

    var html = '<table class="tabla-horario"><thead><tr><th scope="col">Hora</th>';
    DIAS.forEach(function (d) { html += '<th scope="col">' + d + '</th>'; });
    html += '</tr></thead><tbody>';

    horas.forEach(function (h) {
      var minutosFila = horaAMinutos(h);
      html += '<tr><th scope="row" class="celda-hora">' + h + '</th>';
      DIAS.forEach(function (d) {
        // Aparece si empieza en esta fila o si la fila cae dentro de su rango
        // (módulos dobles como Cortometraje o Referentes).
        var items = parseadas.filter(function (p) {
          if (p.dia !== d) return false;
          if (p.ini === minutosFila) return true;
          return p.fin !== null && minutosFila > p.ini && minutosFila < p.fin;
        });
        html += '<td>';
        items.forEach(function (p) {
          var a = p.a, sel = estaSeleccionada(a);
          html += '<button type="button" class="pildora-actividad' + (sel ? ' seleccionada' : '') + (a.sinCupo ? ' sin-cupo' : '') +
            '" data-id="' + esc(a.id) + '" aria-pressed="' + sel + '">' + esc(a.nombre) +
            (p.ini !== minutosFila ? ' <span class="continua">(continúa)</span>' : '') +
            (a.sinCupo ? '<span class="marca-sincupo">SIN CUPOS</span>' : '') + '</button>';
        });
        html += '</td>';
      });
      html += '</tr>';
    });
    html += '</tbody></table>';

    if (sinHorario.length > 0) {
      html += '<p class="nota-insc">Sin horario reconocible (usa la vista de lista para verlas): ' + sinHorario.map(function (a) { return esc(a.nombre); }).join(', ') + '</p>';
    }
    cont.innerHTML = html;
    cont.querySelectorAll('.pildora-actividad').forEach(function (el) {
      el.addEventListener('click', function () { alternarSeleccion(el.getAttribute('data-id')); });
    });
  }

  // data-id llega como texto; recupera el ID real del catálogo (puede ser número).
  function alternarSeleccion(idTexto) {
    var item = catalogoClienteCompleto.filter(function (a) { return String(a.id) === String(idTexto); })[0];
    if (!item) return;
    var idx = seleccionadas.indexOf(item.id);
    if (idx > -1) seleccionadas.splice(idx, 1); else seleccionadas.push(item.id);
    renderizarVistaHorario(catalogoClienteCompleto);
    renderizarActividadesCliente(filtrarPorBusqueda());
  }

  function mostrarAvisoActividades(programa) {
    var aviso = $('avisoActividades');
    if (!programa || programa === 'Empresas') { aviso.hidden = true; return; }
    aviso.hidden = false;
    aviso.innerHTML =
      'Señala las actividades de tu interés. La cotización incluirá descuentos según la modalidad de pago y la cantidad de actividades. ' +
      'Ten en consideración que para inscribir <b>módulos Formapro</b> debes inscribir al menos <b>3 módulos</b> de dicho programa. ' +
      'Los <b>módulos dobles</b> (como Cortometraje o Referentes) cuentan como 2, así que también puedes inscribir un módulo doble + 1 módulo adicional. ' +
      'Si inscribes <b>Proyectos</b>, el ingreso requiere audición o entrevista.<br><br>' +
      'Las actividades marcadas <b>SIN CUPOS</b> ya completaron sus vacantes, pero igual puedes seleccionarlas: quedarás en <b>lista de espera</b> y te avisaremos si se libera un lugar.';
  }

  function renderizarActividadesCliente(lista) {
    var cont = $('listaFiltrable');
    if (lista.length === 0) {
      cont.innerHTML = catalogoClienteCompleto.length
        ? '<p class="nota-insc">Ninguna actividad coincide con la búsqueda.</p>'
        : '<p class="nota-insc">Aún no hay actividades cargadas para este programa.</p>';
      actualizarResumenSeleccion();
      return;
    }
    cont.innerHTML = '';
    var ul = document.createElement('ul');
    ul.className = 'lista-insc';
    lista.forEach(function (a) {
      var sel = estaSeleccionada(a);
      var li = document.createElement('li');
      li.className = 'actividad-item' + (sel ? ' seleccionada' : '') + (a.sinCupo ? ' sin-cupo' : '');
      li.innerHTML =
        '<button type="button" class="elegir-actividad" aria-pressed="' + sel + '">' +
          '<span class="marca" aria-hidden="true"></span>' +
          '<span class="txt"><strong>' + esc(a.nombre) + '</strong>' +
          '<small>' + esc(a.diaHora || '') + ' — ' + esc(textoPrecioActividad(a)) + '</small>' +
          (a.sinCupo ? '<span class="etiqueta-sincupo">SIN CUPOS · lista de espera</span>' : '') + '</span>' +
        '</button>' +
        '<button type="button" class="enlace-insc ver-programa">Ver programa</button>';
      li.querySelector('.elegir-actividad').addEventListener('click', function () { alternarSeleccion(a.id); });
      li.querySelector('.ver-programa').addEventListener('click', function () { abrirDetallePrograma(a); });
      ul.appendChild(li);
    });
    cont.appendChild(ul);
    actualizarResumenSeleccion();
  }

  function itemsSeleccionadosObjetos() {
    return catalogoClienteCompleto.filter(estaSeleccionada);
  }

  function pesoFormaproDe(items) {
    return items.filter(function (a) { return a.categoria === 'Formapro'; })
      .reduce(function (acc, a) { return acc + (Number(a.peso) || 1); }, 0);
  }

  function actualizarResumenSeleccion() {
    var items = itemsSeleccionadosObjetos();
    var pesoFormapro = pesoFormaproDe(items);
    var tieneProyecto = items.some(function (a) { return a.categoria === 'Proyecto'; });
    var sinCupo = items.filter(function (a) { return a.sinCupo; });
    var aviso = $('avisoSeleccion');
    var textos = [];
    if (pesoFormapro > 0 && pesoFormapro < 3) {
      textos.push('⚠️ Llevas ' + pesoFormapro + ' de 3 módulos Formapro requeridos como mínimo (los módulos dobles, como Cortometraje o Referentes, cuentan como 2). Agrega al menos ' + (3 - pesoFormapro) + ' módulo(s) más.');
    }
    if (tieneProyecto) {
      textos.push('ℹ️ Seleccionaste un Proyecto: para inscribirte serás invitado/a a una audición o entrevista con el/la profesor/a.');
    }
    if (sinCupo.length > 0) {
      textos.push('📋 ' + (sinCupo.length === 1
        ? 'La actividad <b>' + esc(sinCupo[0].nombre) + '</b> no tiene cupos disponibles'
        : 'Estas actividades no tienen cupos disponibles: <b>' + sinCupo.map(function (a) { return esc(a.nombre); }).join(', ') + '</b>') +
        '. Puedes enviar igual tu solicitud y quedarás en lista de espera; te contactaremos si se libera un lugar o si abrimos un grupo nuevo.');
    }
    if (textos.length === 0) { aviso.hidden = true; return; }
    aviso.hidden = false;
    aviso.innerHTML = textos.join('<br>');
  }

  function filtrarPorBusqueda() {
    var texto = $('buscadorCliente').value.toLowerCase().trim();
    if (!texto) return catalogoClienteCompleto;
    return catalogoClienteCompleto.filter(function (a) { return String(a.nombre).toLowerCase().indexOf(texto) > -1; });
  }

  function abrirDetallePrograma(a) {
    var cuerpo = $('modalDetalleActividad_cuerpo');
    $('modalDetalleActividad_titulo').textContent = a.nombre;
    cuerpo.innerHTML = '<p class="nota-insc">Cargando detalle…</p>';
    abrirDialogo('modalDetalleActividad');

    var avisoCupo = a.sinCupo
      ? '<p class="aviso-insc alerta">Esta actividad <b>no tiene cupos disponibles</b> por ahora. Puedes incluirla igual en tu solicitud: quedarás en lista de espera.</p>'
      : '';

    llamarBackend({ accion: 'detallePrograma', nombre: a.nombre, idProducto: a.id })
      .then(function (d) {
        if (d.error) {
          cuerpo.innerHTML = avisoCupo + '<p>Este programa aún no tiene descripción detallada. Consúltanos por correo si necesitas más información.</p>';
          return;
        }
        var bloque = function (t, v) { return '<p><b>' + t + '</b><br>' + esc(v || '-').replace(/\n/g, '<br>') + '</p>'; };
        cuerpo.innerHTML = avisoCupo +
          bloque('Descripción', d.descripcion) +
          bloque('Objetivos', d.objetivos) +
          bloque('Resultados esperados', d.resultadosEsperados) +
          bloque('Docente', d.docente) +
          '<p><b>Vigencia</b><br>' + esc(d.fechaInicio || '-') + ' — ' + esc(d.fechaFin || '-') + '</p>';
      })
      .catch(function () {
        cuerpo.innerHTML = avisoCupo + '<p class="error-insc">No pudimos cargar el detalle. Revisa tu conexión e intenta de nuevo.</p>';
      });
  }

  /* ---------- Primera inscripción ---------- */
  /** Pregunta si la persona ya tiene ficha en Trayectorias. Si es nueva, muestra las preguntas
   *  adicionales. Ante cualquier error las muestra igual: mejor pedir datos de más que perderlos. */
  function verificarParticipanteNuevo() {
    var nombre = $('nombre').value.trim();
    if (!nombre || nombre.length < 4) return;
    if (nombre === ultimoNombreVerificado) return;
    ultimoNombreVerificado = nombre;
    llamarBackend({ accion: 'verificarParticipante', nombre: nombre })
      .then(function (res) { mostrarBloqueFicha(res && res.esNuevo !== false); })
      .catch(function () { mostrarBloqueFicha(true); });
  }

  function mostrarBloqueFicha(mostrar) {
    esParticipanteNuevo = !!mostrar;
    $('bloqueFichaNueva').hidden = !mostrar || $('programa').value === 'Empresas';
  }

  function calcularEdad(fechaNacStr) {
    if (!fechaNacStr) return null;
    var p = fechaNacStr.split('-');
    var nac = new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
    var hoy = new Date();
    var edad = hoy.getFullYear() - nac.getFullYear();
    var m = hoy.getMonth() - nac.getMonth();
    if (m < 0 || (m === 0 && hoy.getDate() < nac.getDate())) edad--;
    return edad;
  }

  function validarEdad() {
    var aviso = $('avisoEdad');
    var edad = calcularEdad($('fichaFechaNac').value);
    if (edad === null) { aviso.hidden = true; return true; }
    if (edad < EDAD_MINIMA) {
      aviso.hidden = false;
      aviso.innerHTML = 'Según esa fecha, la edad sería de ' + edad + ' años. Nuestros programas son para jóvenes de <b>' + EDAD_MINIMA +
        ' años en adelante</b>. Si crees que hay un error, revisa la fecha; si necesitas consultarnos, escríbenos a <a href="mailto:' + CORREO_CONSULTAS + '">' + CORREO_CONSULTAS + '</a>';
      return false;
    }
    aviso.hidden = true;
    return true;
  }

  /* ---------- Envío ---------- */
  function enviarSolicitud() {
    var nombre = $('nombre').value.trim();
    var correo = $('correo').value.trim();
    var programa = $('programa').value;
    var errorMsg = $('errorMsg');
    var falla = function (t) { errorMsg.textContent = t; };

    if (!nombre || !correo || !programa) return falla('Completa nombre, correo y programa.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) return falla('Revisa el correo: parece que le falta algo.');
    if (programa !== 'Empresas' && seleccionadas.length === 0) return falla('Selecciona al menos una actividad.');

    if (programa !== 'Empresas') {
      var items = itemsSeleccionadosObjetos();
      var peso = pesoFormaproDe(items);
      if (peso > 0 && peso < 3) {
        return falla('Debes completar al menos 3 módulos Formapro para poder inscribirte (los módulos dobles, como Cortometraje o Referentes, cuentan como 2). Agrega más módulos antes de enviar.');
      }
      // Sin cupos: no bloquea el envío, pero se confirma una vez.
      var sinCupo = items.filter(function (a) { return a.sinCupo; });
      if (sinCupo.length > 0) {
        var listado = sinCupo.map(function (a) { return '• ' + a.nombre; }).join('\n');
        if (!confirm('Las siguientes actividades no tienen cupos disponibles:\n\n' + listado +
          '\n\nSi continúas, tu solicitud queda en LISTA DE ESPERA para ellas y te contactaremos si se libera un lugar.\n\n¿Enviar de todas formas?')) return;
      }
    }

    errorMsg.textContent = '';
    var datos = {
      accion: 'solicitud',
      nombre: nombre,
      contacto: $('contacto').value.trim(),
      correo: correo,
      telefono: $('telefono').value.trim(),
      programa: programa,
      actividadesIds: seleccionadas,
      notaEmpresa: $('notaEmpresa').value.trim()
    };

    // Ficha de primera inscripción (solo si el bloque está visible).
    if (esParticipanteNuevo && programa !== 'Empresas') {
      var fechaNac = $('fichaFechaNac').value;
      if (!fechaNac) return falla('Ingresa tu fecha de nacimiento.');
      if (!validarEdad()) return falla('La edad no cumple el mínimo requerido para nuestros programas.');
      var autoReg = $('fichaAutoRegulacion').value;
      if (!autoReg) return falla('Responde la pregunta sobre auto-regulación.');
      datos.ficha = {
        fechaNacimiento: fechaNac,
        edad: calcularEdad(fechaNac),
        intereses: $('fichaIntereses').value.trim(),
        apoyosNecesarios: $('fichaApoyos').value.trim(),
        sensibilidadSensorial: $('fichaSensorial').value.trim(),
        autoRegulacion: autoReg,
        alergias: $('fichaAlergias').value.trim()
      };
    }

    var boton = $('botonEnviarSolicitud');
    boton.disabled = true;
    boton.textContent = 'Enviando tu solicitud, espera un momento…';

    llamarBackend(datos)
      .then(function (res) {
        if (res.error) throw new Error(res.error);
        var partes = String(res.resultado || '').split('|');
        if (partes[0] !== 'EXITO') throw new Error(partes[1] || 'respuesta inesperada');
        $('mensajeExito').textContent = partes[1] || 'Recibimos tu solicitud.';
        $('pantallaForm').hidden = true;
        var exito = $('pantallaExito');
        exito.hidden = false;
        exito.scrollIntoView({ block: 'center' });
        exito.focus({ preventScroll: true });
      })
      .catch(function () {
        falla('No pudimos enviar tu solicitud. Revisa tu conexión e intenta de nuevo.');
        boton.disabled = false;
        boton.textContent = 'Enviar solicitud';
      });
  }

  /* ---------- Eventos ---------- */
  $('nombre').addEventListener('blur', verificarParticipanteNuevo);
  $('programa').addEventListener('change', cargarActividades);
  $('botonVerDetalle').addEventListener('click', function () { mostrarDetalleCompleto(); abrirDialogo('modalInfoPrograma'); });
  $('buscadorCliente').addEventListener('input', function () { renderizarActividadesCliente(filtrarPorBusqueda()); });
  $('botonVistaHorario').addEventListener('click', alternarVista);
  $('fichaFechaNac').addEventListener('change', validarEdad);
  $('botonEnviarSolicitud').addEventListener('click', enviarSolicitud);

  // Enlaces como /inscripcion?programa=ArteApoyo dejan elegido el programa.
  var pre = new URLSearchParams(location.search).get('programa');
  if (pre && DESCRIPCIONES_PROGRAMA[pre]) { $('programa').value = pre; cargarActividades(); }
})();
