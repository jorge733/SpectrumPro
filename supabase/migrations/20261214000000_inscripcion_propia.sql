-- Inscripción en spectrumpro.cl: el formulario pasa de inscripcion-spectrum.netlify.app
-- a https://spectrumpro.cl/inscripcion (sitio-web/inscripcion.html).
-- Cambia todo enlace guardado que siga apuntando al formulario de Netlify
-- (el botón «Inscríbete», el aviso superior y los elementos de las listas, como el Cine Club).
-- Lo que apunte a otro lado no se toca. Se puede volver a ejecutar.
update public.sitio_textos
   set valor = '/inscripcion', actualizado = now()
 where valor ~* '^https?://inscripcion-spectrum\.netlify\.app/?$';

update public.sitio_elementos
   set enlace = '/inscripcion', actualizado = now()
 where enlace ~* '^https?://inscripcion-spectrum\.netlify\.app/?$';
