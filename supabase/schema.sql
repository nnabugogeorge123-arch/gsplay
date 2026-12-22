-- G'splay — Supabase schema (only needed when you switch off localStorage).
-- Run in the Supabase SQL editor, then set VITE_SUPABASE_URL and
-- VITE_SUPABASE_ANON_KEY in .env.local (and in the Vercel project env).

create table if not exists public.gsplay_projects (
  id          text primary key,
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

create table if not exists public.gsplay_certifications (
  id            text primary key,
  title         text not null,
  issuer        text not null default '',
  credential_id text not null default '',
  track         text not null default 'Other',
  issued_on     text not null default '',
  verify_url    text not null default '',
  summary       text not null default '',
  attachment    jsonb,
  is_sample     boolean not null default false,
  created_at    timestamptz not null default now()
);

create table if not exists public.gsplay_enquiries (
  id         text primary key,
  name       text not null,
  email      text not null,
  type       text not null,
  timeline   text not null,
  brief      text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.gsplay_profile (
  id          text primary key default 'self',
  name        text not null,
  initials    text not null,
  role        text not null,
  bio         text not null,
  location    text not null,
  availability text not null,
  links       jsonb not null default '[]'
);

create table if not exists public.gsplay_settings (
  id                  text primary key default 'self',
  availability_badge  boolean not null default true,
  ambient_glow        boolean not null default true,
  featured_project_id text
);

-- Public read for the showcase; writes require a signed-in owner.
alter table public.gsplay_projects      enable row level security;
alter table public.gsplay_certifications enable row level security;
alter table public.gsplay_enquiries      enable row level security;
alter table public.gsplay_profile        enable row level security;
alter table public.gsplay_settings       enable row level security;

create policy "read showcase" on public.gsplay_projects      for select using (true);
create policy "read certs"    on public.gsplay_certifications for select using (true);
create policy "read profile"  on public.gsplay_profile        for select using (true);
create policy "read settings" on public.gsplay_settings       for select using (true);

-- Anyone may submit an enquiry, but only read their own row back.
create policy "insert enquiry" on public.gsplay_enquiries for insert with check (true);

-- Owner-only writes. Replace the authUid check with your admin role once Supabase
-- Auth is wired up (src/lib/supabaseRepository.ts is the only file that changes).
create policy "owner writes projects" on public.gsplay_projects
  for all using (auth.uid() is not null) with check (auth.uid() is not null);
create policy "owner writes certs" on public.gsplay_certifications
  for all using (auth.uid() is not null) with check (auth.uid() is not null);
create policy "owner writes profile" on public.gsplay_profile
  for all using (auth.uid() is not null) with check (auth.uid() is not null);
create policy "owner writes settings" on public.gsplay_settings
  for all using (auth.uid() is not null) with check (auth.uid() is not null);
