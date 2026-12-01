-- Josue Lacomas (En formación) recibe la misma presentación que Sebastián Ramírez.
-- Solo la escribe si Josue aún no tiene una, así no pisa lo editado en la plataforma.
-- Requiere 20261201020000_sitio_equipo_grupos.sql. Se puede ejecutar más de una vez.

update public.sitio_elementos j set texto = s.texto
from public.sitio_elementos s
where j.tipo = 'equipo' and j.titulo = 'Josue Lacomas'
  and s.tipo = 'equipo' and s.titulo = 'Sebastián Ramírez'
  and coalesce(j.texto, '') = '';
