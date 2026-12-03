-- Patreon: la dirección pública de la página pasa a ser patreon.com/c/spectrumpro.
-- Solo cambia el enlace si sigue siendo el original (no pisa uno editado desde la plataforma).
update public.sitio_textos
   set valor = 'https://www.patreon.com/c/spectrumpro', actualizado = now()
 where clave = 'patreon'
   and valor = 'https://www.patreon.com/cw/spectrumpro';
