-- ============================================================
-- VerdeForma — migração 0002_catalog_and_storage
-- Catálogo de plantas e bucket privado para fotografias.
-- ============================================================

-- BLOCO 1 — plants (catálogo, somente leitura pelo app)
create table public.plants (
  id uuid primary key default gen_random_uuid(),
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

create policy "plants: leitura para autenticados"
  on public.plants for select
  to authenticated
  using (true);

-- BLOCO 2 — sementes de exemplo
insert into public.plants
  (name, scientific_name, category, sunlight, mature_size, description)
values
  ('Ipê-amarelo', 'Handroanthus albus', 'arvores',
   'sol pleno', '6 a 12 m', 'Árvore brasileira de floração espetacular no fim do inverno.'),
  ('Coqueiro-rosa', 'Dypsis lutescens', 'palmeiras',
   'sol pleno', '6 a 9 m', 'Palmeira em cacho, muito usada em jardins tropicais.'),
  ('Costela-de-adão', 'Monstera deliciosa', 'tropicais',
   'meia-sombra', '2 a 3 m', 'Folhagem grande e recortada, clássica em varandas.'),
  ('Azaléia', 'Rhododendron simsii', 'flores',
   'meia-sombra', '0,5 a 1,5 m', 'Arbusto de floração colorida para canteiros e vasos.'),
  ('Vaso de barro', null, 'vasos',
   'n/a', 'n/a', 'Vaso tradicional de barro, diversos tamanhos.'),
  ('Pedra de rio', null, 'pedras',
   'n/a', 'n/a', 'Seimento arredondado para delimitação e decoração.');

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