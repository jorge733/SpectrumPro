-- Arte y Apoyo › Arte Terapia: tres talleres con su horario.
--   · «Laboratorio Creativo» pasa a llamarse «Laboratorio Creativo (Plástico)», 11:00 a 12:45 hrs.
--   · Nuevo «Laboratorio Creativo (Vocal)», martes de 11:00 a 12:45 hrs.
--   · Nuevo «Jumanji», miércoles de 11:00 a 12:45 hrs, con Paula Jiménez y Vicente Bernal.
-- El horario va en la columna «lista» (en la plataforma: Sitio web → Arte y Apoyo → Días y horario).
-- Se puede ejecutar más de una vez sin duplicar nada ni pisar lo editado.

update public.sitio_elementos set
  titulo = 'Laboratorio Creativo (Plástico)',
  lista  = case when coalesce(lista, '') = '' then '11:00 a 12:45 hrs' else lista end
where tipo = 'apoyo' and titulo = 'Laboratorio Creativo';

update public.sitio_elementos set orden = orden + 2
where tipo = 'apoyo' and subtitulo = 'Arte Terapia' and orden > 1
  and not exists (select 1 from public.sitio_elementos e where e.tipo = 'apoyo' and e.titulo = 'Laboratorio Creativo (Vocal)');

insert into public.sitio_elementos (tipo, titulo, subtitulo, texto, lista, nota, orden)
select v.tipo, v.titulo, v.subtitulo, v.texto, v.lista, v.nota, v.orden
from (values
  ('apoyo', 'Laboratorio Creativo (Vocal)', 'Arte Terapia',
   'Un espacio semanal de exploración y creación a través de la voz, para descubrir los intereses y talentos de cada participante en un entorno respetuoso.',
   'Martes, 11:00 a 12:45 hrs', '', 2),
  ('apoyo', 'Jumanji', 'Arte Terapia', '', 'Miércoles, 11:00 a 12:45 hrs', 'Paula Jiménez y Vicente Bernal', 3)
) as v(tipo, titulo, subtitulo, texto, lista, nota, orden)
where not exists (
  select 1 from public.sitio_elementos e where e.tipo = v.tipo and e.titulo = v.titulo
);
