-- Inventario: marca y modelo de los aparatos de la productora.
-- Requiere 20261202000000_inventario.sql.
-- Solo completa la marca de los aparatos que todavía no la tienen: no pisa lo editado desde la
-- plataforma. Se puede ejecutar más de una vez.

update public.inventario_equipos e
set marca = v.marca
from (values
  ('Micrófono shotgun', 'Rode NTG3B')
) as v(nombre, marca)
where e.nombre = v.nombre and e.marca = '';
