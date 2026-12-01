-- Estudio de posts: videos para reels.
-- El bucket privado «posts» ahora acepta también videos (MP4, MOV y WebM) de hasta 50 MB,
-- además de las fotos. Las políticas (solo dirección) no cambian.
-- Nota: 50 MB es además el límite de subida por archivo del plan gratuito de Supabase
-- (Project Settings → Storage → Upload file size limit). Se puede volver a ejecutar.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('posts', 'posts', false, 52428800,
        array['image/jpeg', 'image/png', 'image/webp', 'video/mp4', 'video/quicktime', 'video/webm'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;
