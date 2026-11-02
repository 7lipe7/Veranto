-- ============================================================
-- VerdeForma — migração 0003_plant_images_bucket
-- Bucket público para imagens do catálogo de plantas.
-- ============================================================

-- BLOCO 1 — bucket de imagens de plantas (público para leitura)
insert into storage.buckets (id, name, public)
values ('plant-images', 'plant-images', true)
on conflict (id) do nothing;

-- BLOCO 2 — policies do bucket (leitura pública, upload apenas autenticados)
create policy "plant-images: leitura pública"
  on storage.objects for select
  to public
  using (bucket_id = 'plant-images');

create policy "plant-images: insert autenticados"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'plant-images');

create policy "plant-images: delete autenticados"
  on storage.objects for delete
  to authenticated
  where bucket_id = 'plant-images';