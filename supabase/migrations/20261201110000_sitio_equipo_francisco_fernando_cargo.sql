-- Cargo y presentación de Francisco Balbi (Cocinero) y Fernando Garay (Animador Digital), ambos En formación.
-- Cada campo solo se escribe si la persona aún no lo tiene, así no pisa lo editado en la plataforma.
-- Requiere 20261201020000_sitio_equipo_grupos.sql. Se puede ejecutar más de una vez.

update public.sitio_elementos e set
  subtitulo = case when coalesce(e.subtitulo, '') = '' then v.subtitulo else e.subtitulo end,
  texto     = case when coalesce(e.texto, '') = ''
                     -- versión anterior de la presentación de Francisco, por si ya se ejecutó
                     or e.texto = 'Prepara las colaciones y comidas de talleres, rodajes y actividades, cuidando la higiene, la presentación y el trabajo en equipo en la cocina. Capacitado por SpectrumPro.'
                   then v.texto else e.texto end
from (values
  ('Francisco Balbi', 'Cocinero',
   'Prepara las colaciones y comidas de talleres, rodajes y eventos, cuidando la higiene, la presentación y el trabajo en equipo en la cocina. Capacitado por SpectrumPro.'),
  ('Fernando Garay', 'Animador Digital',
   'Da vida a personajes e ideas con animación digital: dibuja, anima cuadro a cuadro y suma movimiento a las piezas audiovisuales. Capacitado por SpectrumPro.')
) as v(titulo, subtitulo, texto)
where e.tipo = 'equipo' and e.titulo = v.titulo;
