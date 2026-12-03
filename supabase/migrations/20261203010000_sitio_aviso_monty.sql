-- Aviso superior de spectrumpro.cl: llamado a votar por Monty, finalista de la mascota oficial
-- de los Juegos Mundiales de Olimpiadas Especiales Santiago 2027.
-- Reemplaza el aviso que hubiera. Se cambia o se apaga en la plataforma: Sitio web → Aviso.
insert into public.sitio_textos (clave, valor) values
  ('aviso_activo', 'si'),
  ('aviso_texto', '🐒 ¡Monty es finalista para ser la mascota de Santiago 2027! Vota por Monty.'),
  ('aviso_boton', 'Votar aquí'),
  ('aviso_enlace', 'https://www.santiago2027.org/es/mascotas'),
  ('aviso_color', 'rosado')
on conflict (clave) do update set valor = excluded.valor;
