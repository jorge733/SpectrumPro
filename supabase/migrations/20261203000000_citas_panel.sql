-- Citas de Psicología y Mentorías en la plataforma (sección «Citas»).
--   · Una reserva puede tener varias horas: las filas de una misma reserva comparten «grupo».
--   · Estados: reservada, realizada, no_asistio (no llegó) y cancelada. Cancelar libera la hora en la agenda.
--   · Dirección y Terapeutas ven las citas y cambian su estado desde la plataforma. Nadie más las ve
--     (las reservas las sigue creando solo la función de la agenda, con la clave de servicio).
--   · Al cambiar el estado queda guardado quién y cuándo, y el cambio va al registro de auditoría.
-- Requiere 20261201130000_psicologia_agenda.sql y 20261202010000_mentorias_agenda.sql.
-- Ejecútala ANTES de volver a publicar las funciones agendar-psicologia y agendar-mentorias.
-- Se puede ejecutar más de una vez.

create or replace function public.gestiona_citas()
returns boolean language sql stable security definer set search_path = ''
as $$ select coalesce(public.rol_actual()::text in ('admin', 'terapeuta'), false) $$;
revoke execute on function public.gestiona_citas() from public, anon;
grant execute on function public.gestiona_citas() to authenticated;

-- Quién y cuándo cambió el estado (lo pone la base de datos, no se puede inventar).
create or replace function public.registrar_estado_cita()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  if new.estado is distinct from old.estado then
    new.estado_cambiado := now();
    new.estado_por := coalesce((select coalesce(nullif(nombre, ''), email) from public.perfiles where id = auth.uid()), 'sistema');
  end if;
  return new;
end $$;

do $$
declare t text;
begin
  foreach t in array array['psicologia_citas', 'mentorias_citas'] loop
    execute format('alter table public.%I add column if not exists grupo uuid', t);
    execute format('alter table public.%I add column if not exists estado_cambiado timestamptz', t);
    execute format('alter table public.%I add column if not exists estado_por text not null default %L', t, '');
    execute format('alter table public.%I drop constraint if exists %I', t, t || '_estado_check');
    execute format('alter table public.%I add constraint %I check (estado in (%L, %L, %L, %L))', t, t || '_estado_check', 'reservada', 'realizada', 'no_asistio', 'cancelada');
    execute format('create index if not exists %I on public.%I (grupo)', t || '_grupo', t);

    execute format('drop trigger if exists registrar_estado on public.%I', t);
    execute format('create trigger registrar_estado before update on public.%I for each row execute function public.registrar_estado_cita()', t);
    execute format('drop trigger if exists auditar_citas on public.%I', t);
    execute format('create trigger auditar_citas after update on public.%I for each row execute function public.auditar()', t);

    -- La plataforma lee las citas y solo puede cambiar el estado.
    execute format('grant select, update (estado) on public.%I to authenticated', t);
    execute format('drop policy if exists citas_ver on public.%I', t);
    execute format('create policy citas_ver on public.%I for select to authenticated using (public.gestiona_citas())', t);
    execute format('drop policy if exists citas_estado on public.%I', t);
    execute format('create policy citas_estado on public.%I for update to authenticated using (public.gestiona_citas()) with check (public.gestiona_citas())', t);
  end loop;
end $$;
