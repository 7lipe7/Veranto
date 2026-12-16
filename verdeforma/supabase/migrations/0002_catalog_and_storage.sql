-- ============================================================
-- VerdeForma — migração 0002_catalog_and_storage
-- Catálogo de plantas e bucket privado para fotografias.
-- ============================================================

-- BLOCO 1 — plants (catálogo, com owner_id para isolamento por usuário)
create table public.plants (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users (id) on delete cascade,
  name text not null,
  scientific_name text,
  category text not null check (
    category in (
      'arvores', 'palmeiras', 'arbustos', 'ornamentais',
      'tropicais', 'forracoes', 'flores', 'vasos', 'pedras', 'caminhos'
    )
  ),
  image_path text,
  sunlight text,
  mature_size text,
  description text,
  created_at timestamptz not null default now()
);

alter table public.plants enable row level security;

-- Leitura: usuário vê apenas suas próprias plantas
create policy "plants: leitura do dono"
  on public.plants for select
  to authenticated
  using (owner_id = auth.uid());

-- INSERT: usuário pode criar apenas plantas próprias
create policy "plants: insert do dono"
  on public.plants for insert
  to authenticated
  with check (owner_id = auth.uid());

-- UPDATE: usuário pode editar apenas plantas próprias
create policy "plants: update do dono"
  on public.plants for update
  to authenticated
  using (owner_id = auth.uid())
  with check (owner_id = auth.uid());

-- DELETE: usuário pode excluir apenas plantas próprias
create policy "plants: delete do dono"
  on public.plants for delete
  to authenticated
  using (owner_id = auth.uid());

-- BLOCO 2 — sementes de exemplo (atribuídas a um owner_id placeholder será substituído em seed)
-- Nota: sementes de exemplo devem ser inseridas com um owner_id válido no seed, não aqui.

-- BLOCO 3 — bucket privado de fotografias
insert into storage.buckets (id, name, public)
values ('project-photos', 'project-photos', false)
on conflict (id) do nothing;

-- BLOCO 4 — policies do bucket (cada usuário acessa só sua pasta)
create policy "fotos: select do dono"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'project-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "fotos: insert do dono"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'project-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "fotos: update do dono"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'project-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "fotos: delete do dono"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'project-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );