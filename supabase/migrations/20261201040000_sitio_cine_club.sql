-- Cartelera del Cine Club en spectrumpro.cl/formacion#cineclub.
-- · sitio_elementos: lista nueva «funcion». Se edita en la plataforma, sección «Sitio web» → «Cine Club»
--   (película, fecha, hora y lugar, sinopsis, detalles, tráiler o inscripción y afiche).
-- · «subtitulo» guarda la fecha como AAAA-MM-DD: el sitio ordena las funciones por fecha y, pasado el día,
--   deja de mostrarlas. Si no hay funciones próximas, la sección se oculta sola.
-- Requiere 20261201010000_sitio_talleres_verano.sql. Se puede ejecutar más de una vez.

alter table public.sitio_elementos drop constraint if exists sitio_tipo_valido;
alter table public.sitio_elementos add constraint sitio_tipo_valido
  check (tipo in ('valor', 'equipo', 'taller', 'mentoria', 'modulo', 'apoyo', 'actividad', 'servicio', 'produccion', 'cinta', 'cliente', 'recurso', 'episodio', 'verano', 'funcion'));
