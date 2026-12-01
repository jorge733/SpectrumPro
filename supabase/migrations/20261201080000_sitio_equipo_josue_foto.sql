-- Retrato de Josue Lacomas (En formación): /sitio/img/eq-josue-lacomas.webp
-- Solo lo pone si aún no tiene foto, así no pisa una subida desde la plataforma.
-- Requiere 20261201020000_sitio_equipo_grupos.sql. Se puede ejecutar más de una vez.

update public.sitio_elementos set imagen = '/sitio/img/eq-josue-lacomas.webp'
where tipo = 'equipo' and titulo = 'Josue Lacomas' and coalesce(imagen, '') = '';
