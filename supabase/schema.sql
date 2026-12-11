create extension if not exists pgcrypto;

create table if not exists public.workspaces (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null unique references auth.users(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 60),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  is_pro boolean not null default false,
  pro_expires_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.testimonials (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  rating smallint not null check (rating between 1 and 5),
  customer_name text not null check (char_length(customer_name) between 1 and 80),
  customer_role text,
  company text,
  content text not null check (char_length(content) between 12 and 1000),
  avatar_path text,
  status text not null default 'pending' check (status in ('pending','approved','hidden')),
  created_at timestamptz not null default now()
);

create index if not exists testimonials_workspace_created_idx
on public.testimonials(workspace_id, created_at desc);

alter table public.workspaces enable row level security;
alter table public.testimonials enable row level security;

drop policy if exists "workspace owner can read own workspace" on public.workspaces;
create policy "workspace owner can read own workspace"
on public.workspaces for select to authenticated
using (owner_id = auth.uid());

drop policy if exists "owner can read workspace testimonials" on public.testimonials;
create policy "owner can read workspace testimonials"
on public.testimonials for select to authenticated
using (exists(select 1 from public.workspaces w where w.id=workspace_id and w.owner_id=auth.uid()));

drop policy if exists "owner can update workspace testimonials" on public.testimonials;
create policy "owner can update workspace testimonials"
on public.testimonials for update to authenticated
using (exists(select 1 from public.workspaces w where w.id=workspace_id and w.owner_id=auth.uid()))
with check (exists(select 1 from public.workspaces w where w.id=workspace_id and w.owner_id=auth.uid()));

drop policy if exists "public can submit pending testimonials" on public.testimonials;
create policy "public can submit pending testimonials"
on public.testimonials for insert to anon, authenticated
with check (
  status='pending'
  and exists(select 1 from public.workspaces w where w.id=workspace_id)
);

create or replace function public.get_public_workspace_by_slug(requested_slug text)
returns table(id uuid, name text, slug text)
language sql
security definer
set search_path = public
stable
as $$
  select w.id, w.name, w.slug
  from public.workspaces w
  where w.slug = requested_slug
  limit 1;
$$;
revoke all on function public.get_public_workspace_by_slug(text) from public;
grant execute on function public.get_public_workspace_by_slug(text) to anon, authenticated;

create or replace function public.create_workspace_for_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  base_slug text;
  final_slug text;
  counter integer := 0;
  workspace_name text;
begin
  workspace_name := coalesce(nullif(trim(new.raw_user_meta_data->>'workspace_name'), ''), 'Mon espace');
  base_slug := trim(both '-' from regexp_replace(lower(unaccent(workspace_name)), '[^a-z0-9]+', '-', 'g'));
  if base_slug = '' then base_slug := 'mon-espace'; end if;
  final_slug := left(base_slug, 36);
  while exists(select 1 from public.workspaces where slug=final_slug) loop
    counter := counter + 1;
    final_slug := left(base_slug, 30) || '-' || counter::text;
  end loop;
  insert into public.workspaces(owner_id,name,slug) values(new.id,workspace_name,final_slug)
  on conflict(owner_id) do nothing;
  return new;
end;
$$;

create extension if not exists unaccent;
drop trigger if exists on_auth_user_created_workspace on auth.users;
create trigger on_auth_user_created_workspace
after insert on auth.users
for each row execute procedure public.create_workspace_for_new_user();

create or replace function public.protect_workspace_entitlement()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if (new.is_pro is distinct from old.is_pro)
     or (new.pro_expires_at is distinct from old.pro_expires_at) then
    raise exception 'Les paramètres d’abonnement ne peuvent pas être modifiés directement.';
  end if;
  return new;
end;
$$;
drop trigger if exists protect_workspace_entitlement on public.workspaces;
create trigger protect_workspace_entitlement
before update on public.workspaces
for each row execute procedure public.protect_workspace_entitlement();

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('avatars','avatars',true,524288,'image/webp')
on conflict(id) do update set public=true, file_size_limit=524288, allowed_mime_types=array['image/webp'];

drop policy if exists "public can upload webp avatars" on storage.objects;
create policy "public can upload webp avatars"
on storage.objects for insert to anon, authenticated
with check (bucket_id='avatars' and name like 'public/%' and lower(storage.extension(name))='webp');

drop policy if exists "avatars are publicly readable" on storage.objects;
create policy "avatars are publicly readable"
on storage.objects for select to anon, authenticated
using (bucket_id='avatars');
