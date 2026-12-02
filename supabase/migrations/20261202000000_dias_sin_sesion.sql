-- Feriados y sesiones canceladas.
--
-- Una fila sin taller (taller_id null) es un día sin talleres para todo SpectrumPro: feriado,
-- vacaciones o cierre. Una fila con taller cancela solo esa sesión.
-- · Todo el equipo activo los ve (así el panel y el horario muestran que ese día no hay sesión).
-- · Los días sin talleres los marca solo dirección.
-- · Una sesión la cancelan dirección, terapeutas y quienes están a cargo de ese taller.
-- Se puede ejecutar más de una vez sin duplicar nada.

create table if not exists public.dias_sin_sesion (
  id         uuid primary key default gen_random_uuid(),
  fecha      date not null,
  taller_id  uuid references public.talleres (id) on delete cascade,
  motivo     text not null,
  creado_por uuid default auth.uid() references public.perfiles (id) on delete set null,
  creado     timestamptz not null default now(),

  constraint dias_sin_sesion_motivo_largo check (char_length(trim(motivo)) between 1 and 80)
);
-- Un mismo día no se marca dos veces (ni como feriado ni para el mismo taller).
create unique index if not exists dias_sin_sesion_unico
  on public.dias_sin_sesion (fecha, coalesce(taller_id, '00000000-0000-0000-0000-000000000000'::uuid));
create index if not exists dias_sin_sesion_taller on public.dias_sin_sesion (taller_id);

create or replace function public.puede_marcar_sin_sesion(p_taller uuid)
returns boolean language sql stable security definer set search_path = ''
as $$
  select case when p_taller is null then public.es_admin()
              else public.ve_todo() or public.es_equipo_de(p_taller) end
$$;

alter table public.dias_sin_sesion enable row level security;

drop policy if exists dias_sin_sesion_ver on public.dias_sin_sesion;
create policy dias_sin_sesion_ver on public.dias_sin_sesion for select to authenticated
  using (public.rol_actual() is not null);
drop policy if exists dias_sin_sesion_crear on public.dias_sin_sesion;
create policy dias_sin_sesion_crear on public.dias_sin_sesion for insert to authenticated
  with check (public.puede_marcar_sin_sesion(taller_id));
drop policy if exists dias_sin_sesion_editar on public.dias_sin_sesion;
create policy dias_sin_sesion_editar on public.dias_sin_sesion for update to authenticated
  using (public.puede_marcar_sin_sesion(taller_id)) with check (public.puede_marcar_sin_sesion(taller_id));
drop policy if exists dias_sin_sesion_borrar on public.dias_sin_sesion;
create policy dias_sin_sesion_borrar on public.dias_sin_sesion for delete to authenticated
  using (public.puede_marcar_sin_sesion(taller_id));

-- Auditoría propia: public.auditar() arma el registro con taller_id y un feriado no tiene taller
-- (quedaría null y la tabla auditoria no lo acepta).
create or replace function public.auditar_dias_sin_sesion()
returns trigger language plpgsql security definer set search_path = ''
as $$
declare
  v_fila public.dias_sin_sesion := coalesce(new, old);
  v_taller text := (select nombre from public.talleres where id = v_fila.taller_id);
begin
  insert into public.auditoria (actor, actor_nombre, accion, tabla, registro, detalle)
  values (
    auth.uid(),
    coalesce((select nullif(nombre, '') from public.perfiles where id = auth.uid()),
             (select email from public.perfiles where id = auth.uid()), 'sistema'),
    lower(tg_op), tg_table_name,
    v_fila.fecha::text || coalesce(' / ' || v_fila.taller_id::text, ''),
    jsonb_build_object('fecha', v_fila.fecha, 'estado', v_fila.motivo)
      || case when v_taller is not null then jsonb_build_object('taller', v_taller) else '{}'::jsonb end);
  return coalesce(new, old);
end $$;

drop trigger if exists auditar_dias_sin_sesion on public.dias_sin_sesion;
create trigger auditar_dias_sin_sesion after insert or update or delete on public.dias_sin_sesion
  for each row execute function public.auditar_dias_sin_sesion();

-- Feriados de Chile que quedan de 2026 y los de 2027 (con los traslados a lunes de la ley 19.668).
-- Revísalos en la plataforma: una ley nueva puede agregar o mover alguno.
insert into public.dias_sin_sesion (fecha, motivo) values
  ('2026-12-08', 'Inmaculada Concepción'),
  ('2026-12-25', 'Navidad'),
  ('2027-01-01', 'Año Nuevo'),
  ('2027-03-26', 'Viernes Santo'),
  ('2027-03-27', 'Sábado Santo'),
  ('2027-05-01', 'Día del Trabajo'),
  ('2027-05-21', 'Día de las Glorias Navales'),
  ('2027-06-21', 'Día de los Pueblos Indígenas'),
  ('2027-06-28', 'San Pedro y San Pablo'),
  ('2027-07-16', 'Virgen del Carmen'),
  ('2027-08-15', 'Asunción de la Virgen'),
  ('2027-09-18', 'Independencia Nacional'),
  ('2027-09-19', 'Glorias del Ejército'),
  ('2027-10-11', 'Encuentro de Dos Mundos'),
  ('2027-10-31', 'Día de las Iglesias Evangélicas'),
  ('2027-11-01', 'Todos los Santos'),
  ('2027-12-08', 'Inmaculada Concepción'),
  ('2027-12-25', 'Navidad')
on conflict do nothing;
