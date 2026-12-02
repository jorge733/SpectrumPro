-- Inventario: los aparatos de la productora (cámaras, lentes, audio, luces…) y quién los ocupa.
--
--   · inventario_equipos:  el catálogo. Lo ve todo el equipo activo; lo editan Dirección y el rol Equipo.
--   · inventario_reservas: cada uso de un aparato, ahora («Lo ocupo») o a futuro (reserva).
--       - Cualquier persona activa reserva a su nombre; solo cambia, devuelve o cancela lo suyo.
--         Dirección y el rol Equipo pueden además devolver o cancelar las de otras personas.
--       - La base de datos impide que un mismo aparato tenga dos reservas que se crucen.
--       - Al devolver antes de tiempo, el resto del horario queda libre para otra persona.
--   · Fotos: bucket público «inventario» (las suben Dirección y el rol Equipo).
-- Requiere 20261120000000_spectrumpro.sql y 20261124040000_rol_equipo.sql.
-- Se puede ejecutar más de una vez sin duplicar nada.

create extension if not exists btree_gist;

-- ¿Quien está conectado puede editar el catálogo del inventario?
create or replace function public.edita_inventario()
returns boolean language sql stable security definer set search_path = ''
as $$ select coalesce(public.rol_actual()::text in ('admin', 'equipo'), false) $$;
revoke execute on function public.edita_inventario() from public, anon;
grant execute on function public.edita_inventario() to authenticated;

-- ---------------------------------------------------------------------------
-- Aparatos
-- ---------------------------------------------------------------------------
create table if not exists public.inventario_equipos (
  id           uuid primary key default gen_random_uuid(),
  nombre       text not null,
  categoria    text not null default 'accesorios',
  marca        text not null default '',     -- marca y modelo
  serie        text not null default '',     -- número de serie o código interno
  incluye      text not null default '',     -- accesorios que van con el aparato
  notas        text not null default '',     -- cuidados, estado, dónde se guarda
  imagen       text not null default '',     -- URL de la foto (bucket «inventario»)
  estado       text not null default 'operativo',
  creado       timestamptz not null default now(),
  actualizado  timestamptz not null default now(),

  constraint inventario_nombre_largo    check (char_length(trim(nombre)) between 1 and 80),
  constraint inventario_categoria_valida check (categoria in ('camaras', 'lentes', 'audio', 'iluminacion', 'soportes', 'monitoreo', 'computacion', 'accesorios')),
  constraint inventario_marca_largo     check (char_length(marca) <= 80),
  constraint inventario_serie_largo     check (char_length(serie) <= 60),
  constraint inventario_incluye_largo   check (char_length(incluye) <= 300),
  constraint inventario_notas_largo     check (char_length(notas) <= 500),
  constraint inventario_imagen_largo    check (char_length(imagen) <= 500),
  constraint inventario_estado_valido   check (estado in ('operativo', 'reparacion'))
);
create index if not exists inventario_equipos_categoria on public.inventario_equipos (categoria, nombre);

drop trigger if exists tocar_inventario_equipos on public.inventario_equipos;
create trigger tocar_inventario_equipos before update on public.inventario_equipos
  for each row execute function public.tocar_actualizado();

-- ---------------------------------------------------------------------------
-- Usos y reservas
-- ---------------------------------------------------------------------------
create table if not exists public.inventario_reservas (
  id              uuid primary key default gen_random_uuid(),
  equipo_id       uuid not null references public.inventario_equipos (id) on delete cascade,
  perfil_id       uuid references public.perfiles (id) on delete set null,
  nombre          text not null default '',   -- nombre de quien reserva (queda aunque se borre la cuenta)
  inicio          timestamptz not null,
  fin             timestamptz not null,
  motivo          text not null default '',   -- para qué: taller, rodaje, producción…
  lugar           text not null default '',   -- dónde va a estar el aparato
  devuelto_en     timestamptz,                -- null = todavía no se devuelve
  nota_devolucion text not null default '',   -- cómo quedó el aparato al devolverlo
  falla           boolean not null default false,  -- al devolverlo se avisó una falla o que falta algo
  creado          timestamptz not null default now(),

  constraint inventario_reserva_orden   check (fin > inicio),
  constraint inventario_reserva_largo   check (fin - inicio <= interval '62 days'),
  constraint inventario_devuelto_valido check (devuelto_en is null or devuelto_en >= inicio),
  constraint inventario_motivo_largo    check (char_length(trim(motivo)) between 1 and 160),
  constraint inventario_lugar_largo     check (char_length(lugar) <= 120),
  constraint inventario_nota_largo      check (char_length(nota_devolucion) <= 500),
  -- Un aparato no puede estar reservado dos veces a la misma hora. Si se devolvió antes de tiempo,
  -- cuenta solo hasta la devolución.
  constraint inventario_sin_choque exclude using gist (
    equipo_id with =,
    tstzrange(inicio, least(coalesce(devuelto_en, fin), fin), '[)') with &&
  )
);
create index if not exists inventario_reservas_fin on public.inventario_reservas (fin desc);
create index if not exists inventario_reservas_perfil on public.inventario_reservas (perfil_id);
create index if not exists inventario_reservas_equipo on public.inventario_reservas (equipo_id, inicio);

-- Quien reserva es siempre la persona conectada (no se puede reservar a nombre de otra) y su nombre
-- queda guardado. No se reserva un aparato en reparación. Al devolver, manda la hora del servidor.
create or replace function public.preparar_reserva_inventario()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    new.perfil_id := coalesce(auth.uid(), new.perfil_id);
    new.nombre := coalesce((select coalesce(nullif(nombre, ''), email) from public.perfiles where id = new.perfil_id), new.nombre, '');
    new.devuelto_en := null;
    new.nota_devolucion := '';
    new.falla := false;
    if (select estado from public.inventario_equipos where id = new.equipo_id) = 'reparacion' then
      raise exception 'inventario_en_reparacion';
    end if;
  else
    new.equipo_id := old.equipo_id;
    new.perfil_id := old.perfil_id;
    new.nombre := old.nombre;
    new.creado := old.creado;
    if new.devuelto_en is not null and old.devuelto_en is null then
      new.devuelto_en := greatest(now(), new.inicio);
    end if;
  end if;
  return new;
end $$;

drop trigger if exists preparar_inventario_reservas on public.inventario_reservas;
create trigger preparar_inventario_reservas before insert or update on public.inventario_reservas
  for each row execute function public.preparar_reserva_inventario();

-- ---------------------------------------------------------------------------
-- Auditoría
-- ---------------------------------------------------------------------------
-- La misma función de la migración base, con el nombre del aparato en el detalle.
create or replace function public.auditar()
returns trigger language plpgsql security definer set search_path = ''
as $$
declare
  v_old jsonb := case when tg_op <> 'INSERT' then to_jsonb(old) end;
  v_new jsonb := case when tg_op <> 'DELETE' then to_jsonb(new) end;
  v_fila jsonb := coalesce(v_new, v_old);
  v_detalle jsonb := '{}';
  v_campos text[];
  v_registro text;
begin
  -- Identificador legible del registro afectado.
  v_registro := coalesce(v_fila ->> 'id', v_fila ->> 'alumno_id', '') ||
                case when v_fila ? 'taller_id' and tg_table_name <> 'talleres' then ' / ' || (v_fila ->> 'taller_id') else '' end;

  if tg_op = 'UPDATE' then
    select array_agg(k order by k) into v_campos
    from jsonb_object_keys(v_new) k
    where k not in ('actualizado') and v_new -> k is distinct from v_old -> k;
    if v_campos is null then return new; end if;   -- nada cambió de verdad
    v_detalle := jsonb_build_object('campos', v_campos);
  end if;

  -- Contexto útil sin copiar datos sensibles al registro de auditoría.
  if tg_table_name = 'alumnos' then
    v_detalle := v_detalle || jsonb_build_object('alumno', (v_fila ->> 'nombre') || ' ' || (v_fila ->> 'apellidos'));
  elsif tg_table_name = 'asistencia' then
    v_detalle := v_detalle || jsonb_build_object('fecha', v_fila ->> 'fecha', 'estado', v_fila ->> 'estado');
  elsif tg_table_name = 'talleres' then
    v_detalle := v_detalle || jsonb_build_object('taller', v_fila ->> 'nombre');
  elsif tg_table_name = 'inventario_equipos' then
    v_detalle := v_detalle || jsonb_build_object('equipo', v_fila ->> 'nombre');
  elsif tg_table_name = 'inventario_reservas' then
    v_detalle := v_detalle || jsonb_build_object(
      'equipo', (select nombre from public.inventario_equipos where id = (v_fila ->> 'equipo_id')::uuid),
      'motivo', v_fila ->> 'motivo');
  elsif tg_table_name = 'perfiles' then
    v_detalle := v_detalle || jsonb_build_object('email', v_fila ->> 'email', 'rol', v_fila ->> 'rol', 'activo', v_fila ->> 'activo');
  end if;

  insert into public.auditoria (actor, actor_nombre, accion, tabla, registro, detalle)
  values (
    auth.uid(),
    coalesce((select nullif(nombre, '') from public.perfiles where id = auth.uid()),
             (select email from public.perfiles where id = auth.uid()), 'sistema'),
    lower(tg_op), tg_table_name, v_registro, v_detalle);
  return coalesce(new, old);
end $$;

drop trigger if exists auditar_inventario_equipos on public.inventario_equipos;
create trigger auditar_inventario_equipos after insert or update or delete on public.inventario_equipos
  for each row execute function public.auditar();
drop trigger if exists auditar_inventario_reservas on public.inventario_reservas;
create trigger auditar_inventario_reservas after insert or update or delete on public.inventario_reservas
  for each row execute function public.auditar();

-- ---------------------------------------------------------------------------
-- Permisos
-- ---------------------------------------------------------------------------
alter table public.inventario_equipos  enable row level security;
alter table public.inventario_reservas enable row level security;
revoke all on public.inventario_equipos, public.inventario_reservas from anon;
grant select, insert, update, delete on public.inventario_equipos, public.inventario_reservas to authenticated;

drop policy if exists inventario_equipos_ver on public.inventario_equipos;
create policy inventario_equipos_ver on public.inventario_equipos for select to authenticated
  using (public.rol_actual() is not null);
drop policy if exists inventario_equipos_editar on public.inventario_equipos;
create policy inventario_equipos_editar on public.inventario_equipos for all to authenticated
  using (public.edita_inventario()) with check (public.edita_inventario());

drop policy if exists inventario_reservas_ver on public.inventario_reservas;
create policy inventario_reservas_ver on public.inventario_reservas for select to authenticated
  using (public.rol_actual() is not null);
drop policy if exists inventario_reservas_crear on public.inventario_reservas;
create policy inventario_reservas_crear on public.inventario_reservas for insert to authenticated
  with check (public.rol_actual() is not null and perfil_id = auth.uid());
drop policy if exists inventario_reservas_cambiar on public.inventario_reservas;
create policy inventario_reservas_cambiar on public.inventario_reservas for update to authenticated
  using (public.rol_actual() is not null and (perfil_id = auth.uid() or public.edita_inventario()))
  with check (public.rol_actual() is not null and (perfil_id = auth.uid() or public.edita_inventario()));
drop policy if exists inventario_reservas_borrar on public.inventario_reservas;
create policy inventario_reservas_borrar on public.inventario_reservas for delete to authenticated
  using (public.rol_actual() is not null and (perfil_id = auth.uid() or public.edita_inventario()));

-- ---------------------------------------------------------------------------
-- Fotos (bucket público «inventario», máx. 3 MB)
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('inventario', 'inventario', true, 3145728, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set public = true, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists inventario_fotos_subir on storage.objects;
create policy inventario_fotos_subir on storage.objects for insert to authenticated
  with check (bucket_id = 'inventario' and public.edita_inventario());
drop policy if exists inventario_fotos_cambiar on storage.objects;
create policy inventario_fotos_cambiar on storage.objects for update to authenticated
  using (bucket_id = 'inventario' and public.edita_inventario()) with check (bucket_id = 'inventario' and public.edita_inventario());
drop policy if exists inventario_fotos_borrar on storage.objects;
create policy inventario_fotos_borrar on storage.objects for delete to authenticated
  using (bucket_id = 'inventario' and public.edita_inventario());

-- ---------------------------------------------------------------------------
-- Aparatos iniciales: lo típico de una productora audiovisual. Se cargan solo si el inventario
-- está vacío; después se ajustan desde la plataforma (marca, modelo, número de serie, fotos).
-- ---------------------------------------------------------------------------
insert into public.inventario_equipos (nombre, categoria, incluye)
select v.nombre, v.categoria, v.incluye
from (values
  ('Cámara de cine principal',                'camaras',     '2 baterías, cargador y tarjeta de memoria'),
  ('Cámara mirrorless secundaria',            'camaras',     'Batería, cargador y tarjeta de memoria'),
  ('Cámara de acción',                        'camaras',     'Carcasa sumergible, soportes y 2 baterías'),
  ('Dron con cámara',                         'camaras',     'Control remoto, 3 baterías y hélices de repuesto'),
  ('Lente zoom 24-70 mm',                     'lentes',      'Tapas y parasol'),
  ('Lente gran angular 16-35 mm',             'lentes',      'Tapas y parasol'),
  ('Lente fijo 50 mm',                        'lentes',      'Tapas'),
  ('Lente teleobjetivo 70-200 mm',            'lentes',      'Tapas, parasol y collar de trípode'),
  ('Micrófono shotgun',                       'audio',       'Antiviento, cable XLR y suspensión'),
  ('Kit de micrófonos inalámbricos (lavalier)', 'audio',     '2 transmisores, receptor y cables'),
  ('Grabadora de audio de campo',             'audio',       'Pilas y tarjeta de memoria'),
  ('Pértiga (boom)',                          'audio',       ''),
  ('Audífonos de monitoreo',                  'audio',       ''),
  ('Panel LED bicolor 1',                     'iluminacion', 'Fuente, batería y soporte'),
  ('Panel LED bicolor 2',                     'iluminacion', 'Fuente, batería y soporte'),
  ('Foco LED COB con softbox',                'iluminacion', 'Softbox, grilla y pie de luz'),
  ('Kit de luces de tres puntos',             'iluminacion', '3 luces, 3 pies y bolso'),
  ('Reflector 5 en 1',                        'iluminacion', 'Funda'),
  ('Trípode de video con cabezal fluido',     'soportes',    'Zapata y bolso'),
  ('Trípode fotográfico',                     'soportes',    ''),
  ('Gimbal estabilizador',                    'soportes',    'Cargador y placa de montaje'),
  ('Slider de cámara',                        'soportes',    'Bolso'),
  ('Monitor de campo 7"',                     'monitoreo',   'Batería, cable HDMI y parasol'),
  ('Teleprompter',                            'monitoreo',   'Soporte para tablet o celular'),
  ('Proyector',                               'monitoreo',   'Cable HDMI y control remoto'),
  ('Pantalla verde (croma) con soportes',     'monitoreo',   '2 soportes, barra y pinzas'),
  ('Notebook de edición',                     'computacion', 'Cargador y mouse'),
  ('Disco SSD externo 1 TB',                  'computacion', 'Cable USB-C'),
  ('Kit de tarjetas de memoria',              'accesorios',  'Estuche y lector de tarjetas'),
  ('Kit de baterías y cargadores',            'accesorios',  ''),
  ('Claqueta',                                'accesorios',  'Plumón')
) as v(nombre, categoria, incluye)
where not exists (select 1 from public.inventario_equipos);
