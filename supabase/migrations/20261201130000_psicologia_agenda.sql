-- Arte y Apoyo › Consulta individual: Psicología (https://spectrumpro.cl/psicologia).
-- Agenda para que las familias reserven hora con Vicente Bernal. La usa la función «agendar-psicologia»
-- (con la clave de servicio): el público no lee ni escribe estas tablas directamente.
--   · psicologia_horarios: horas de atención por día de la semana (1 = lunes … 7 = domingo).
--   · psicologia_bloqueos: días sin atención (vacaciones, feriados).
--   · psicologia_citas:    horas reservadas. No puede haber dos reservas activas a la misma fecha y hora.
-- Se puede ejecutar más de una vez.

create table if not exists public.psicologia_horarios (
  id        bigint generated always as identity primary key,
  dia       smallint not null check (dia between 1 and 7),
  hora      time not null,
  duracion  smallint not null default 60 check (duracion between 15 and 240),   -- minutos
  activo    boolean not null default true,
  unique (dia, hora)
);

create table if not exists public.psicologia_bloqueos (
  fecha   date primary key,
  motivo  text not null default ''
);

create table if not exists public.psicologia_citas (
  id           uuid primary key default gen_random_uuid(),
  fecha        date not null,
  hora         time not null,
  duracion     smallint not null default 60,
  apoderado    text not null,
  email        text not null,
  telefono     text not null default '',
  participante text not null default '',
  edad         text not null default '',
  modalidad    text not null default 'presencial' check (modalidad in ('presencial', 'online')),
  motivo       text not null default '',
  estado       text not null default 'reservada' check (estado in ('reservada', 'cancelada', 'realizada')),
  creado       timestamptz not null default now()
);
create unique index if not exists psicologia_citas_hora_unica on public.psicologia_citas (fecha, hora) where estado = 'reservada';
create index if not exists psicologia_citas_fecha on public.psicologia_citas (fecha);

alter table public.psicologia_horarios enable row level security;
alter table public.psicologia_bloqueos enable row level security;
alter table public.psicologia_citas    enable row level security;
revoke all on public.psicologia_horarios, public.psicologia_bloqueos, public.psicologia_citas from anon, authenticated;
grant all on public.psicologia_horarios, public.psicologia_bloqueos, public.psicologia_citas to service_role;

-- Horario inicial de Vicente Bernal: lunes 9:30 a 10:30 y de martes a jueves de 10:00 a 13:00 (bloques de 1 hora).
insert into public.psicologia_horarios (dia, hora) values
  (1, '09:30'),
  (2, '10:00'), (2, '11:00'), (2, '12:00'),
  (3, '10:00'), (3, '11:00'), (3, '12:00'),
  (4, '10:00'), (4, '11:00'), (4, '12:00')
on conflict (dia, hora) do nothing;
