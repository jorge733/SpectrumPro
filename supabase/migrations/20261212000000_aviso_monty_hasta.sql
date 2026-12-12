-- El aviso superior puede tener fecha de término (aviso_hasta, AAAA-MM-DD, hora de Chile).
-- El aviso para votar por Monty se muestra hasta el 17 de diciembre de 2026 inclusive.
-- Se cambia en la plataforma: Sitio web → Aviso → Mostrar hasta el.
insert into public.sitio_textos (clave, valor) values ('aviso_hasta', '2026-12-17')
on conflict (clave) do update set valor = excluded.valor;
