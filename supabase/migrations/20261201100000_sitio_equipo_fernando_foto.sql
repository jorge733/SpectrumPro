-- Retrato de Fernando Garay (En formación): /sitio/img/eq-fernando-garay.webp
-- Solo lo pone si aún no tiene foto, así no pisa una subida desde la plataforma.
-- Requiere 20261201020000_sitio_equipo_grupos.sql. Se puede ejecutar más de una vez.

update public.sitio_elementos set imagen = '/sitio/img/eq-fernando-garay.webp'
where tipo = 'equipo' and titulo = 'Fernando Garay' and coalesce(imagen, '') = '';
