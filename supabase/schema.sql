-- SEYON admin: tables, access rules and photo storage.
-- Run once in a new Supabase project (SQL Editor → New query → paste → Run).
-- Anyone may read what the site shows; only accounts listed in `admins` may change anything.

-- Who may edit. Add the owner after creating their login (Authentication → Users → Add user):
--   insert into public.admins (user_id) select id from auth.users where email = 'owner@example.com';
create table public.admins (
  user_id uuid primary key references auth.users on delete cascade
);
alter table public.admins enable row level security; -- no policies: not readable or writable through the API

create function public.is_admin() returns boolean
language sql stable security definer set search_path = ''
as $$ select exists (select 1 from public.admins where user_id = auth.uid()) $$;

-- Pieces in the gallery, shown in `position` order (smallest first)
create table public.products (
  id text primary key,
  name text not null check (length(trim(name)) between 1 and 120),
  category text not null check (length(category) between 1 and 60),
  image text,
  more_images text[] not null default '{}' check (cardinality(more_images) <= 7), -- back, sleeve, worn: shown after `image`
  image_alt text,
  focus text,
  description text check (length(description) <= 600),
  price text check (length(price) <= 40),
  whatsapp_message text,
  position integer not null default 0,
  hidden boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.products enable row level security;
create policy "Visible pieces are public" on public.products
  for select to anon, authenticated using (not hidden);
create policy "Admins see hidden pieces" on public.products
  for select to authenticated using ((select public.is_admin()));
create policy "Admins add pieces" on public.products
  for insert to authenticated with check ((select public.is_admin()));
create policy "Admins edit pieces" on public.products
  for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "Admins delete pieces" on public.products
  for delete to authenticated using ((select public.is_admin()));

-- Shop details: one row (id 1) holding the contact block and store photo as JSON
create table public.settings (
  id integer primary key check (id = 1),
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.settings enable row level security;
create policy "Shop details are public" on public.settings for select using (true);
create policy "Admins edit shop details" on public.settings
  for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

-- Supabase gives anon and authenticated every privilege on new tables; keep only what the access rules need
revoke all on public.admins, public.products, public.settings from anon, authenticated;
grant select on public.products, public.settings to anon, authenticated;
grant insert, update, delete on public.products to authenticated;
grant update on public.settings to authenticated;
revoke execute on function public.is_admin() from public, anon; -- signed-in only
grant execute on function public.is_admin() to authenticated;

-- Photos: public to view; only admins upload, replace or remove. 5 MB cap (the admin compresses to ~200 KB).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('photos', 'photos', true, 5242880, array['image/webp', 'image/jpeg']);
create policy "Admins see photo files" on storage.objects
  for select to authenticated using (bucket_id = 'photos' and (select public.is_admin()));
create policy "Admins upload photos" on storage.objects
  for insert to authenticated with check (bucket_id = 'photos' and (select public.is_admin()));
create policy "Admins remove photos" on storage.objects
  for delete to authenticated using (bucket_id = 'photos' and (select public.is_admin()));
