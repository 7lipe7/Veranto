-- ============================================================
-- VerdeForma — migração 0003_plant_images_bucket
-- Bucket privado para imagens do catálogo de plantas
-- + Policies de INSERT/DELETE para tabela plants (RLS).
-- ============================================================

-- BLOCO 1 — bucket de imagens de plantas (privado, leitura apenas autenticados)
insert into storage.buckets (id, name, public)
values ('plant-images', 'plant-images', false)
on conflict (id) do nothing;

-- BLOCO 2 — policies do bucket (leitura restrita a autenticados, upload/delete apenas autenticados)

-- Leitura restrita a usuários autenticados
create policy "plant-images: leitura autenticados"
  on storage.objects for select
  to authenticated
  using (bucket_id = 'plant-images');

-- Upload apenas para usuários autenticados
create policy "plant-images: insert autenticados"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'plant-images');

-- Atualização apenas para usuários autenticados
create policy "plant-images: update autenticados"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'plant-images');

-- Delete apenas para usuários autenticados (usar USING, não WHERE)
create policy "plant-images: delete autenticados"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'plant-images');

-- BLOCO 3 — policies de INSERT/DELETE para tabela plants (restritas ao dono)
-- INSERT: usuário autenticado pode cadastrar apenas plantas próprias
create policy "plants: insert do dono"
  on public.plants for insert
  to authenticated
  with check (owner_id = auth.uid());

-- DELETE: usuário autenticado pode excluir apenas plantas próprias
create policy "plants: delete do dono"
  on public.plants for delete
  to authenticated
  using (owner_id = auth.uid());

-- UPDATE: usuário autenticado pode atualizar apenas plantas próprias
create policy "plants: update do dono"
  on public.plants for update
  to authenticated
  using (owner_id = auth.uid())
  with check (owner_id = auth.uid());