-- Talleres de verano en spectrumpro.cl/formacion#verano (diciembre 2026 y enero 2027).
-- · sitio_elementos: lista nueva «verano». Se edita en la plataforma, sección «Sitio web» → «Talleres de verano»
--   (fechas, días y horario, objetivo, detalles e ilustración). Para ocultar un taller, se desmarca «Visible».
-- · Sin valores: el sitio invita a escribir por WhatsApp o a inscribirse.
-- · El Grupo B de Videojuegos no se publica (se abre solo cuando se llena el Grupo A).
-- · version_contenido = 4 le indica al sitio que ya puede confiar en esta lista (antes usa su respaldo, contenido.js).
-- Requiere 20261127020000_sitio_web.sql, 20261128000000_sitio_web_completo.sql y 20261129000000_comunidad.sql.
-- Se puede ejecutar más de una vez sin duplicar nada ni pisar lo editado.

alter table public.sitio_elementos drop constraint if exists sitio_tipo_valido;
alter table public.sitio_elementos add constraint sitio_tipo_valido
  check (tipo in ('valor', 'equipo', 'taller', 'mentoria', 'modulo', 'apoyo', 'actividad', 'servicio', 'produccion', 'cinta', 'cliente', 'recurso', 'episodio', 'verano'));

insert into public.sitio_elementos (tipo, titulo, subtitulo, texto, lista, nota, imagen, orden)
select * from (values
  ('verano', 'Taller de Animación Digital (8 horas)', '11, 12, 18 y 19 de diciembre', 'Programa práctico intensivo de 8 horas en total, repartidas en dos fines de semana (viernes y sábado).', '14 años o más', 'Viernes y sábado · 16:00 a 18:00', '/sitio/img/ta-3d.webp', 1),
  ('verano', 'Taller de Animación Stop Motion (8 horas)', '11, 12, 18 y 19 de diciembre', 'Programa práctico intensivo de 8 horas en total, repartidas en dos fines de semana (viernes y sábado).', '8 a 12 años', 'Viernes y sábado · 11:00 a 13:00', '/sitio/img/ta-stopmotion.webp', 2),
  ('verano', 'Taller de Creación de Videojuegos', '14, 16, 18 y 21 de diciembre', 'Diseñar y programar un nivel propio sobre una plantilla base en Construct 3, integrando arte y lógica al ritmo de cada participante para ensamblar un videojuego continuo jugado en grupo.', '', 'Lunes, miércoles y viernes · 11:00 a 13:00', '/sitio/img/ta-videojuegos.webp', 3),
  ('verano', 'Taller de Corto de Títeres de Navidad', '14, 16 y 18 de diciembre', 'Combinar el oficio teatral de confección y manipulación de títeres con el lenguaje audiovisual (cámara, iluminación y sonido) para rodar un cortometraje navideño en equipo.', '', 'Lunes, miércoles y viernes · 15:30 a 18:30', '/sitio/img/ta-titeres.webp', 4),
  ('verano', 'Taller de Creación de Máscaras', '14 y 21 de diciembre', 'Fomentar la expresión personal, la comunicación y la regulación emocional a través del arteterapia, construyendo y pintando una máscara tridimensional en cartón y papel en un entorno libre de juicios.', 'Arte Terapia', 'Lunes · 11:00 a 12:45', '/sitio/img/ta-escena.webp', 5),
  ('verano', 'Semana Intensiva: Universo Tolkien', '15 al 18 de diciembre', 'Explorar la mitología de la Tierra Media mediante el diseño artístico y manual de un juego de aventuras colectivo (tablero, fichas, dados y cartas), culminando en una partida teatralizada sin competencia.', '', 'Martes a viernes · 9:00 a 13:00', '/sitio/img/ta-rol.webp', 6),
  ('verano', 'Taller de Preparación Física y Habilidades Sociales', '15 de diciembre', 'Fortalecer el autocuidado físico y mental, reducir el tiempo frente a pantallas y potenciar el vínculo social presencial mediante una caminata activa, juegos cooperativos y picnic saludable en plazas cercanas a Spectrum.', 'Incluye colación', 'Martes · 9:00 a 13:00', '', 7),
  ('verano', 'Taller de Creación de Videojuegos', '4, 6, 8 y 11 de enero', 'Desarrollar habilidades de diseño visual en pixel art y programación lógica creando una sala propia con desafíos y sonido, para unir todas las creaciones en un único videojuego colectivo.', '', 'Lunes, miércoles y viernes · 11:00 a 12:45', '/sitio/img/ta-videojuegos.webp', 8),
  ('verano', 'Taller de Cortometraje de Verano 1', '4 al 8 de enero', 'Vivir el proceso real de producción cinematográfica asumiendo roles activos frente y detrás de cámara, fortaleciendo el trabajo colaborativo y la autonomía en set para estrenar una película original en familia.', 'Viernes: jornada extendida de 10:00 a 18:00', 'Lunes a viernes · 10:00 a 13:00', '/sitio/img/ta-pipiripiolo.webp', 9),
  ('verano', 'Taller de Cortometraje de Verano 2', '11 al 15 de enero', 'Crear y filmar un cortometraje colectivo desde la lluvia de ideas hasta el rodaje en estudio, potenciando las habilidades sociales y la creatividad grupal en un ambiente estructurado.', 'Viernes: jornada extendida de 10:00 a 18:00', 'Lunes a viernes · 10:00 a 13:00', '/sitio/img/ta-pipiripiolo.webp', 10)
) as v (tipo, titulo, subtitulo, texto, lista, nota, imagen, orden)
where not exists (select 1 from public.sitio_elementos where tipo = 'verano');

insert into public.sitio_textos (clave, valor) values ('version_contenido', '4')
on conflict (clave) do update set valor = '4'
where public.sitio_textos.valor::int < 4;
