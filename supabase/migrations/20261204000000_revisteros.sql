-- Revisteros (spectrumpro.cl/revisteros) editable desde la plataforma, sección «Revisteros».
--
-- · revista_tomos: un tomo por fila. «datos» guarda el tomo completo (portada, editorial, secciones,
--   autores, artículos con sus bloques y juegos), con la misma forma que
--   sitio-web/revisteros/datos/tomo-<n>.json. «visible» publica u oculta el tomo en el sitio.
-- · Un tomo que todavía no está aquí se ve tal como viene en el sitio (sus páginas estáticas); al
--   guardarlo por primera vez en la plataforma pasa a leerse de esta tabla.
-- · El público lee con la función revista_publica(): todos los tomos, pero los ocultos sin contenido
--   (así el sitio sabe que debe esconderlos). No puede leer la tabla directamente.
-- · Dirección y el rol Equipo (puede_editar_sitio) editan todo. Cada cambio queda en la auditoría.
-- · Las imágenes se suben al bucket público «sitio» (el mismo del sitio web).
-- Requiere 20261127020000_sitio_web.sql. Se puede ejecutar más de una vez sin duplicar nada.

create table if not exists public.revista_tomos (
  tomo         integer primary key,
  id           text generated always as ('tomo-' || tomo::text) stored,   -- para la auditoría
  datos        jsonb not null,
  visible      boolean not null default true,
  creado       timestamptz not null default now(),
  actualizado  timestamptz not null default now(),

  constraint revista_tomo_numero  check (tomo between 1 and 999),
  constraint revista_datos_objeto check (jsonb_typeof(datos) = 'object'),
  constraint revista_datos_largo  check (octet_length(datos::text) <= 4000000)
);

drop trigger if exists tocar_revista_tomos on public.revista_tomos;
create trigger tocar_revista_tomos before update on public.revista_tomos
  for each row execute function public.tocar_actualizado();

alter table public.revista_tomos enable row level security;

drop policy if exists revista_tomos_editar on public.revista_tomos;
create policy revista_tomos_editar on public.revista_tomos for all to authenticated
  using (public.puede_editar_sitio()) with check (public.puede_editar_sitio());

revoke all on public.revista_tomos from anon, authenticated;
grant select, insert, update, delete on public.revista_tomos to authenticated;
grant all on public.revista_tomos to service_role;

drop trigger if exists auditar_revista_tomos on public.revista_tomos;
create trigger auditar_revista_tomos after insert or update or delete on public.revista_tomos
  for each row execute function public.auditar();

-- Lo que lee el sitio público.
create or replace function public.revista_publica()
returns table (tomo integer, visible boolean, actualizado timestamptz, datos jsonb)
language sql stable security definer set search_path = ''
as $$
  select t.tomo, t.visible, t.actualizado, case when t.visible then t.datos end
  from public.revista_tomos t
  order by t.tomo desc
$$;

revoke execute on function public.revista_publica() from public;
grant execute on function public.revista_publica() to anon, authenticated;
