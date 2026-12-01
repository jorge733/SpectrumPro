-- Ajustes de contenido del sitio web (diciembre 2026).
-- Lleva a Supabase los cambios que se hicieron en el respaldo sitio-web/sitio/contenido.js:
--   · Correo de contacto: contacto@spectrumpro.cl.
--   · Equipo: Roberto González deja de mostrarse.
--   · FormaPro: nuevos módulos Preparación Física y Habilidades Sociales, Revisteros y
--     Taller de Cortometrajes. Cocina pasa de Arte y Apoyo a FormaPro.
--   · Arte y Apoyo: descripción y encargada de Cuentos con Vellón.
-- Requiere 20261127020000_sitio_web.sql. Se puede ejecutar más de una vez sin duplicar nada.

-- Correo
insert into public.sitio_textos (clave, valor) values ('correo', 'contacto@spectrumpro.cl')
on conflict (clave) do update set valor = excluded.valor
where public.sitio_textos.valor = 'administracion@spectrumpro.cl';

-- Equipo
update public.sitio_elementos set visible = false
where tipo = 'equipo' and titulo = 'Roberto González';

-- Arte y Apoyo: Cuentos con Vellón
update public.sitio_elementos set
  texto = 'Espacio creativo y terapéutico donde se combina el oficio artesanal del vellón con la narración audiovisual, trabajando materiales nobles y en equipo para dar vida a historias originales.',
  nota  = 'Laura Quintana, Terapeuta Ocupacional'
where tipo = 'apoyo' and titulo = 'Cuentos con Vellón' and texto = '';

-- Cocina pasa a FormaPro
update public.sitio_elementos set
  tipo = 'modulo',
  subtitulo = 'Gabriela Banderas',
  texto = 'Taller práctico para avanzar hacia la autonomía y la vida independiente a través de la cocina: planificar un menú, preparar recetas paso a paso, cuidar la higiene y el autocuidado, y colaborar en equipo para compartir lo cocinado.',
  orden = 5
where tipo = 'apoyo' and titulo = 'Habilidades para la vida diaria con Cocina';

-- Nuevos módulos de FormaPro
insert into public.sitio_elementos (tipo, titulo, subtitulo, texto, orden)
select v.tipo, v.titulo, v.subtitulo, v.texto, v.orden
from (values
  ('modulo', 'Preparación Física y Habilidades Sociales', 'Gabriela Banderas',
   'Fortalecer el autocuidado físico y mental, reducir el tiempo frente a pantallas y potenciar el vínculo social presencial mediante una caminata activa, juegos cooperativos y picnic saludable en plazas cercanas a Spectrum.', 4),
  ('modulo', 'Revisteros', 'Gabriela Banderas',
   'Un proyecto de análisis y crítica de cine, series, documentales y videojuegos que reúne reseñas, ensayos y recomendaciones donde la opinión informada se encuentra con una mirada creativa. Aquí abrimos un espacio cercano para conversar sobre la cultura audiovisual, mientras jóvenes creadores dan vida a una revista digital y aprenden el oficio de redactar.', 6),
  ('modulo', 'Taller de Cortometrajes', 'Gabriela Banderas y Gonzalo Pavez',
   'Una experiencia creativa y colaborativa guiada por una actriz y un director audiovisual, donde se recorre todo el proceso de hacer cine desde la idea hasta el rodaje. A través de la elaboración de guion, la actuación y el trabajo en equipo, las y los participantes fortalecen habilidades sociales clave como la comunicación, la escucha, la empatía y la resolución conjunta de desafíos, integrando además elementos esenciales de puesta en escena como arte escénico, vestuario, maquillaje y producción para dar vida a sus propias historias.', 7)
) as v(tipo, titulo, subtitulo, texto, orden)
where not exists (
  select 1 from public.sitio_elementos e where e.tipo = v.tipo and e.titulo = v.titulo
);
