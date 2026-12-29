-- Espacio para las fotos de las fichas. "public" permite verlas con su dirección, sin sesión.
-- El panel las achica antes de subirlas, por eso alcanza con 2 MB.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('fotos', 'fotos', true, 2 * 1024 * 1024, array['image/jpeg']);

-- Subir, listar y borrar: solo administradores. RLS ya está activo en storage.objects.
create policy fotos_admin on storage.objects for all to authenticated
  using (bucket_id = 'fotos' and public.is_admin())
  with check (bucket_id = 'fotos' and public.is_admin());

-- Se muestra junto a la foto y deja registro de quién la autorizó.
alter table public.experience_photos
  alter column credit set not null,
  add constraint credit_not_empty check (char_length(trim(credit)) > 0),
  add constraint alt_not_empty check (char_length(trim(alt)) > 0);
