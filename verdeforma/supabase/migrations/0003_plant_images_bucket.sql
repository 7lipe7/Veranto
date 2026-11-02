-- ============================================================
-- VerdeForma — migração 0003_plant_images_bucket
-- Bucket público para imagens do catálogo de plantas
-- + Policies de INSERT/DELETE para tabela plants (RLS).
-- ============================================================

-- BLOCO 1 — bucket de imagens de plantas (público para leitura)
insert into storage.buckets (id, name, public)
values ('plant-images', 'plant-images', true)
on conflict (id) do nothing;

-- BLOCO 2 — policies do bucket (leitura pública, upload/delete apenas autenticados)

-- Leitura pública (qualquer pessoa pode ver as imagens das plantas)
create policy "plant-images: leitura pública"
  on storage.objects for select
  to public
  using (bucket_id = 'plant-images');

-- Upload apenas para usuários autenticados
create policy "plant-images: insert autenticados"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'plant-images');

-- Delete apenas para usuários autenticados (usar USING, não WHERE)
create policy "plant-images: delete autenticados"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'plant-images');

-- BLOCO 3 — policies de INSERT/DELETE para tabela plants
-- INSERT: qualquer usuário autenticado pode cadastrar plantas
create policy "plants: insert para autenticados"
  on public.plants for insert
  to authenticated
  with check (true);

-- DELETE: qualquer usuário autenticado pode excluir plantas
create policy "plants: delete para autenticados"
  on public.plants for delete
  to authenticated
  using (true);

-- UPDATE: qualquer usuário autenticado pode atualizar plantas
create policy "plants: update para autenticados"
  on public.plants for update
  to authenticated
  using (true)
  with check (true);