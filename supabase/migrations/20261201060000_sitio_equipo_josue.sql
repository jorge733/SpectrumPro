-- Josue Lacomas (En formación) recibe el mismo cargo y la misma presentación que Sebastián Ramírez.
-- Cada campo solo se escribe si Josue aún no lo tiene, así no pisa lo editado en la plataforma.
-- Requiere 20261201020000_sitio_equipo_grupos.sql. Se puede ejecutar más de una vez.

update public.sitio_elementos j set
  subtitulo = case when coalesce(j.subtitulo, '') = '' then s.subtitulo else j.subtitulo end,
  texto     = case when coalesce(j.texto, '') = '' then s.texto else j.texto end
from public.sitio_elementos s
where j.tipo = 'equipo' and j.titulo = 'Josue Lacomas'
  and s.tipo = 'equipo' and s.titulo = 'Sebastián Ramírez';
