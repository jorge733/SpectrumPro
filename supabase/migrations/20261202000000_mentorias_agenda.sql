-- Formación › Mentorías (https://spectrumpro.cl/mentorias).
-- Agenda para que las familias reserven una hora de mentoría individual. La usa la función «agendar-mentorias»
-- (con la clave de servicio): el público no lee ni escribe estas tablas directamente.
--   · mentorias_horarios: horas de atención por día de la semana (1 = lunes … 7 = domingo).
--       mentoria vacía = la hora sirve para todas las mentorías; con valor (dibujo, videojuegos, edicion)
--       = solo para esa mentoría.
--   · mentorias_bloqueos: días sin atención (vacaciones, feriados).
--   · mentorias_citas:    horas reservadas. Una misma mentoría no puede tener dos reservas activas a la misma
--                         fecha y hora (mentorías distintas sí pueden coincidir, porque son mentores distintos).
-- Se puede ejecutar más de una vez.

create table if not exists public.mentorias_horarios (
  id        bigint generated always as identity primary key,
  mentoria  text not null default '' check (mentoria in ('', 'dibujo', 'videojuegos', 'edicion')),
  dia       smallint not null check (dia between 1 and 7),
  hora      time not null,
  duracion  smallint not null default 60 check (duracion between 15 and 240),   -- minutos
  activo    boolean not null default true,
  unique (mentoria, dia, hora)
);

create table if not exists public.mentorias_bloqueos (
  fecha   date primary key,
  motivo  text not null default ''
);

create table if not exists public.mentorias_citas (
  id           uuid primary key default gen_random_uuid(),
  mentoria     text not null check (mentoria in ('dibujo', 'videojuegos', 'edicion')),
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
create unique index if not exists mentorias_citas_hora_unica on public.mentorias_citas (mentoria, fecha, hora) where estado = 'reservada';
create index if not exists mentorias_citas_fecha on public.mentorias_citas (fecha);

alter table public.mentorias_horarios enable row level security;
alter table public.mentorias_bloqueos enable row level security;
alter table public.mentorias_citas    enable row level security;
revoke all on public.mentorias_horarios, public.mentorias_bloqueos, public.mentorias_citas from anon, authenticated;
grant all on public.mentorias_horarios, public.mentorias_bloqueos, public.mentorias_citas to service_role;

-- Horario inicial (bloques de 1 hora). Ajústalo en Table Editor › mentorias_horarios.
--   · Dibujo Digital o Análogo (Naru):  lunes a miércoles, 11:00 a 13:00 y 15:00 a 19:00.
--   · Videojuegos y Animación 3D (Bruno): martes y jueves, 11:00 a 13:00 y 15:00 a 19:00.
--   · Edición de Videos e IA (Gonzalo):   provisorio, lunes a viernes 15:00, 16:00 y 17:00.
-- Quita el horario provisorio común (mentoria vacía) de la primera versión de esta migración.
delete from public.mentorias_horarios
 where mentoria = '' and dia between 1 and 5 and hora in ('15:00', '16:00', '17:00');

insert into public.mentorias_horarios (mentoria, dia, hora)
select m.mentoria, d.dia, h.hora::time
  from (values ('dibujo', array[1, 2, 3]), ('videojuegos', array[2, 4])) as m(mentoria, dias)
  cross join lateral unnest(m.dias) as d(dia)
  cross join (values ('11:00'), ('12:00'), ('15:00'), ('16:00'), ('17:00'), ('18:00')) as h(hora)
union all
select 'edicion', d.dia, h.hora::time
  from generate_series(1, 5) as d(dia)
  cross join (values ('15:00'), ('16:00'), ('17:00')) as h(hora)
on conflict (mentoria, dia, hora) do nothing;
