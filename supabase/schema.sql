-- G'splay — Supabase schema for the projects table.
-- Run in the Supabase SQL editor, then connect the app either through
-- Settings → Connect Supabase, or with VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY.

create extension if not exists "pgcrypto";

create table if not exists public.projects (
  id          text primary key,
  user_id     uuid not null references auth.users (id) on delete cascade,
  title       text not null,
  category    text not null check (category in ('Webs','APP','Figma Prototypes','Services','Certifications')),
  summary     text not null default '',
  description text not null default '',
  url         text not null default '',
  thumbnail   text not null default '',
  tags        text[] not null default '{}',
  is_sample   boolean not null default false,
  created_at  timestamptz not null default now()
);

create index if not exists projects_created_at_idx on public.projects (created_at desc);
create index if not exists projects_user_id_idx    on public.projects (user_id);

alter table public.projects enable row level security;

-- Anyone can read the showcase: select * order by created_at desc.
drop policy if exists "public read projects" on public.projects;
create policy "public read projects" on public.projects
  for select using (true);

-- A signed-in user may only insert rows stamped with their own id.
drop policy if exists "owner insert projects" on public.projects;
create policy "owner insert projects" on public.projects
  for insert with check (auth.uid() = user_id);

-- Edits and deletes are restricted to the row owner.
drop policy if exists "owner update projects" on public.projects;
create policy "owner update projects" on public.projects
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "owner delete projects" on public.projects;
create policy "owner delete projects" on public.projects
  for delete using (auth.uid() = user_id);