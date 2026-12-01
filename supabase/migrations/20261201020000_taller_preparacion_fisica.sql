-- FormaPro: nuevo módulo «Preparación Física y Habilidades Sociales» en Talleres semestrales
-- (área Formación general, la de FormaPro). El sitio web ya lo publica como módulo; aquí se
-- agrega a la plataforma para poder inscribir participantes y tomar asistencia.
-- Queda sin horario: dirección lo completa desde Talleres. Se puede ejecutar más de una vez.

insert into public.talleres (nombre, temporada, area, dias, encargado, objetivo, color, activo, orden)
select 'Preparación Física y Habilidades Sociales', 'semestral', 'Formación general', '{}', 'Gabriela Banderas',
       'Fortalecer el autocuidado físico y mental, reducir el tiempo frente a pantallas y potenciar el vínculo social presencial mediante una caminata activa, juegos cooperativos y picnic saludable en plazas cercanas a Spectrum.',
       '#3F8F5A', true,
       coalesce((select max(orden) from public.talleres where area = 'Formación general' and temporada = 'semestral'), 0) + 1
on conflict do nothing;
