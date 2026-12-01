-- Retrato de Francisco Balbi (En formación): /sitio/img/eq-francisco-balbi.webp
-- Solo lo pone si aún no tiene foto, así no pisa una subida desde la plataforma.
-- Requiere 20261201020000_sitio_equipo_grupos.sql. Se puede ejecutar más de una vez.

update public.sitio_elementos set imagen = '/sitio/img/eq-francisco-balbi.webp'
where tipo = 'equipo' and titulo = 'Francisco Balbi' and coalesce(imagen, '') = '';
