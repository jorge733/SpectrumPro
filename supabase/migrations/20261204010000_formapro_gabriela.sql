-- FormaPro: todos los módulos los lidera Gabriela Banderas.
-- Completa la encargada en los módulos que no tenían una (no pisa lo ya escrito).
update public.sitio_elementos set subtitulo = 'Gabriela Banderas'
where tipo = 'modulo' and coalesce(subtitulo, '') = '';
