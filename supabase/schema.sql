-- Schema reference applied to Supabase project "dom-w-piekielku" (zavijtfjojpqcuuifjky)

create table if not exists public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  note text,
  created_at timestamptz not null default now()
);

alter table public.admins enable row level security;
revoke all on table public.admins from anon, authenticated;
grant select on table public.admins to authenticated;

create policy "Admins can read own membership"
  on public.admins for select to authenticated
  using ((select auth.uid()) = user_id);

-- To grant admin access after creating a user in Supabase Auth:
-- insert into public.admins (user_id, note) values ('<USER_UUID>', 'Imię');

create or replace function public.set_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table if not exists public.site_content (
  id text primary key check (id = 'main'),
  data jsonb not null,
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users(id) on delete set null
);

create index if not exists site_content_updated_by_idx
  on public.site_content (updated_by);

alter table public.site_content enable row level security;
revoke all on table public.site_content from anon, authenticated;
grant select on table public.site_content to anon, authenticated;
grant insert, update on table public.site_content to authenticated;

create policy "Public can read site content"
  on public.site_content for select to anon, authenticated using (true);
create policy "Admins can insert site content"
  on public.site_content for insert to authenticated
  with check (exists (select 1 from public.admins where user_id = (select auth.uid())));
create policy "Admins can update site content"
  on public.site_content for update to authenticated
  using (exists (select 1 from public.admins where user_id = (select auth.uid())))
  with check (exists (select 1 from public.admins where user_id = (select auth.uid())));

create trigger site_content_set_updated_at
  before update on public.site_content
  for each row execute function public.set_updated_at();

create table if not exists public.gallery_overrides (
  id text primary key,
  hidden boolean not null default false,
  caption text,
  sort_order integer,
  folder text,
  updated_at timestamptz not null default now()
);

alter table public.gallery_overrides enable row level security;
revoke all on table public.gallery_overrides from anon, authenticated;
grant select on table public.gallery_overrides to anon, authenticated;
grant insert, update, delete on table public.gallery_overrides to authenticated;

create policy "Public can read gallery overrides"
  on public.gallery_overrides for select to anon, authenticated using (true);
create policy "Admins can insert gallery overrides"
  on public.gallery_overrides for insert to authenticated
  with check (exists (select 1 from public.admins where user_id = (select auth.uid())));
create policy "Admins can update gallery overrides"
  on public.gallery_overrides for update to authenticated
  using (exists (select 1 from public.admins where user_id = (select auth.uid())))
  with check (exists (select 1 from public.admins where user_id = (select auth.uid())));
create policy "Admins can delete gallery overrides"
  on public.gallery_overrides for delete to authenticated
  using (exists (select 1 from public.admins where user_id = (select auth.uid())));

create trigger gallery_overrides_set_updated_at
  before update on public.gallery_overrides
  for each row execute function public.set_updated_at();

create table if not exists public.gallery_extra_images (
  id text primary key,
  url text not null,
  storage_path text,
  folder text not null,
  caption text,
  sort_order integer not null default 1000,
  created_at timestamptz not null default now()
);

alter table public.gallery_extra_images enable row level security;
revoke all on table public.gallery_extra_images from anon, authenticated;
grant select on table public.gallery_extra_images to anon, authenticated;
grant insert, update, delete on table public.gallery_extra_images to authenticated;

create policy "Public can read gallery extra images"
  on public.gallery_extra_images for select to anon, authenticated using (true);
create policy "Admins can insert gallery extra images"
  on public.gallery_extra_images for insert to authenticated
  with check (exists (select 1 from public.admins where user_id = (select auth.uid())));
create policy "Admins can update gallery extra images"
  on public.gallery_extra_images for update to authenticated
  using (exists (select 1 from public.admins where user_id = (select auth.uid())))
  with check (exists (select 1 from public.admins where user_id = (select auth.uid())));
create policy "Admins can delete gallery extra images"
  on public.gallery_extra_images for delete to authenticated
  using (exists (select 1 from public.admins where user_id = (select auth.uid())));

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('gallery', 'gallery', true, 10485760, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

create policy "Admins can select gallery storage objects"
  on storage.objects for select to authenticated
  using (bucket_id = 'gallery' and exists (select 1 from public.admins where user_id = (select auth.uid())));
create policy "Admins can upload gallery storage objects"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'gallery' and exists (select 1 from public.admins where user_id = (select auth.uid())));
create policy "Admins can update gallery storage objects"
  on storage.objects for update to authenticated
  using (bucket_id = 'gallery' and exists (select 1 from public.admins where user_id = (select auth.uid())))
  with check (bucket_id = 'gallery' and exists (select 1 from public.admins where user_id = (select auth.uid())));
create policy "Admins can delete gallery storage objects"
  on storage.objects for delete to authenticated
  using (bucket_id = 'gallery' and exists (select 1 from public.admins where user_id = (select auth.uid())));
