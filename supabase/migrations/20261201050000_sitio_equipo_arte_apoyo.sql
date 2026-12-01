-- Equipo del sitio web reagrupado (diciembre 2026).
-- Los grupos pasan a ser: Equipo, Arte y apoyo y En formación (en ese orden).
--   · «Dirección», «Encargados de área» y «Terapeutas y talleristas» se juntan en «Equipo».
--   · Laura Quintana, Vicente Bernal y Paula Jiménez quedan en «Arte y apoyo».
--   · «En formación» no cambia.
-- Requiere 20261201020000_sitio_equipo_grupos.sql. Se puede ejecutar más de una vez.

update public.sitio_elementos set lista = 'Arte y apoyo'
where tipo = 'equipo' and titulo in ('Laura Quintana', 'Vicente Bernal', 'Paula Jiménez');

update public.sitio_elementos set lista = 'Equipo'
where tipo = 'equipo'
  and titulo not in ('Laura Quintana', 'Vicente Bernal', 'Paula Jiménez')
  and lista in ('Dirección', 'Encargados de área', 'Terapeutas y talleristas');
