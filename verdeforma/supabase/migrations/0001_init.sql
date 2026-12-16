-- ============================================================
-- VerdeForma — migração 0001_init
-- Estrutura inicial: profiles, projects, triggers e RLS.
-- ============================================================

-- BLOCO 1 — profiles (espelho de auth.users)
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  name text,
  account_type text not null default 'homeowner'
    check (account_type in ('homeowner', 'professional')),
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "profiles: select proprio"
  on public.profiles for select
  to authenticated
  using (auth.uid() = id);

create policy "profiles: update proprio"
  on public.profiles for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- BLOCO 2 — trigger de signup (cria o perfil automaticamente)
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'name', ''));
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- BLOCO 3 — projects
create table public.projects (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users (id) on delete cascade,
  name text not null,
  original_image_path text,
  canvas_width integer not null default 1200,
  canvas_height integer not null default 800,
  document_json jsonb not null default '{"version": 1, "elements": []}'::jsonb,
  document_version integer not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index projects_owner_updated_idx
  on public.projects (owner_id, updated_at desc);

alter table public.projects enable row level security;

create policy "projects: select do dono"
  on public.projects for select
  to authenticated
  using (owner_id = auth.uid());

create policy "projects: insert do proprio"
  on public.projects for insert
  to authenticated
  with check (owner_id = auth.uid());

create policy "projects: update do proprio"
  on public.projects for update
  to authenticated
  using (owner_id = auth.uid())
  with check (owner_id = auth.uid());

create policy "projects: delete do proprio"
  on public.projects for delete
  to authenticated
  using (owner_id = auth.uid());

-- BLOCO 4 — trigger de versão (detecta conflito offline)
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  new.document_version = old.document_version + 1;
  return new;
end;
$$;

create trigger projects_set_updated_at
  before update on public.projects
  for each row execute function public.set_updated_at();