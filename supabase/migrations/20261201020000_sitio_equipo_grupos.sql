-- Equipo del sitio web dividido por grupos (diciembre 2026).
-- El campo «lista» de cada persona del equipo pasa a ser su grupo, y el sitio muestra el equipo
-- en ese orden: Dirección, Encargados de área, Terapeutas y talleristas, En formación.
-- Quienes están «En formación» comparten un mismo color de fondo en su retrato.
--   · Asigna el grupo a cada persona (solo si aún no tiene uno).
--   · Suma a Francisco Balbi, Josue Lacomas, Simón Hernández y Fernando Garay (En formación).
--   · Pedro González deja de mostrarse en el equipo y como profesor de Teatro.
-- Requiere 20261127020000_sitio_web.sql. Se puede ejecutar más de una vez sin duplicar nada.

update public.sitio_elementos e set lista = g.grupo
from (values
  ('Rosario Pavez', 'Dirección'),
  ('Gabriela Banderas', 'Dirección'),
  ('Gonzalo Pavez', 'Dirección'),
  ('Alberto Merino', 'Dirección'),
  ('Paco Pasquette', 'Encargados de área'),
  ('Alexandra Torres (Naru)', 'Encargados de área'),
  ('Carlos González', 'Encargados de área'),
  ('Bruno Díaz', 'Encargados de área'),
  ('Vicente Bernal', 'Encargados de área'),
  ('Laura Quintana', 'Terapeutas y talleristas'),
  ('Paula Jiménez', 'Terapeutas y talleristas'),
  ('Benjamín Villalobos', 'Terapeutas y talleristas'),
  ('Sebastián Ramírez', 'En formación'),
  ('Diego Pedraza', 'En formación'),
  ('Adán Rodríguez', 'En formación')
) as g(titulo, grupo)
where e.tipo = 'equipo' and e.titulo = g.titulo and coalesce(e.lista, '') = '';

insert into public.sitio_elementos (tipo, titulo, lista, orden)
select 'equipo', v.titulo, 'En formación',
       (select coalesce(max(orden), 0) from public.sitio_elementos where tipo = 'equipo') + v.n
from (values
  ('Francisco Balbi', 1),
  ('Josue Lacomas', 2),
  ('Simón Hernández', 3),
  ('Fernando Garay', 4)
) as v(titulo, n)
where not exists (
  select 1 from public.sitio_elementos e where e.tipo = 'equipo' and e.titulo = v.titulo
);

-- Pedro González
update public.sitio_elementos set visible = false
where tipo = 'equipo' and titulo = 'Pedro González';

update public.sitio_elementos set subtitulo = ''
where tipo = 'taller' and titulo = 'Teatro' and subtitulo = 'Pedro González';
