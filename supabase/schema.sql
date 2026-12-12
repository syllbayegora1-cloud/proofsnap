create extension if not exists pgcrypto;
create extension if not exists unaccent;

create table if not exists public.workspaces (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null unique references auth.users(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 60),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  welcome_message text default 'Votre retour aide cette activité à s’améliorer et permet à d’autres personnes de faire le bon choix.',
  brand_color text not null default '#0f8a62',
  logo_url text,
  is_pro boolean not null default false,
  pro_expires_at timestamptz,
  created_at timestamptz not null default now()
);

-- Migration douce pour les espaces créés avant la v2.
alter table public.workspaces
  add column if not exists welcome_message text default 'Votre retour aide cette activité à s’améliorer et permet à d’autres personnes de faire le bon choix.',
  add column if not exists brand_color text not null default '#0f8a62',
  add column if not exists logo_url text;

alter table public.workspaces alter column welcome_message drop not null;

alter table public.workspaces drop constraint if exists workspaces_welcome_message_check;
alter table public.workspaces
  add constraint workspaces_welcome_message_check check (char_length(welcome_message) between 1 and 280);
alter table public.workspaces drop constraint if exists workspaces_brand_color_check;
alter table public.workspaces
  add constraint workspaces_brand_color_check check (brand_color ~ '^#[0-9a-fA-F]{6}$');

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

drop policy if exists "owner can update own workspace" on public.workspaces;
create policy "owner can update own workspace"
on public.workspaces for update to authenticated
using (owner_id = auth.uid())
with check (owner_id = auth.uid());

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

-- Limite de 5 témoignages pour les espaces gratuits.
create or replace function public.enforce_free_testimonial_limit()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  workspace_is_pro boolean;
  testimonial_total integer;
begin
  select is_pro into workspace_is_pro from public.workspaces where id = new.workspace_id;
  if workspace_is_pro is false then
    select count(*) into testimonial_total from public.testimonials where workspace_id = new.workspace_id;
    if testimonial_total >= 5 then
      raise exception 'Cet espace a atteint sa limite de 5 témoignages sur le plan gratuit. Passez en Pro pour continuer à collecter des avis.'
        using errcode = 'check_violation';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists enforce_free_testimonial_limit on public.testimonials;
create trigger enforce_free_testimonial_limit
before insert on public.testimonials
for each row execute procedure public.enforce_free_testimonial_limit();

-- Lecture publique de l'espace : ajout du message, de la couleur, du logo et de l'usage.
drop function if exists public.get_public_workspace_by_slug(text);
create function public.get_public_workspace_by_slug(requested_slug text)
returns table(
  id uuid,
  name text,
  slug text,
  welcome_message text,
  brand_color text,
  logo_url text,
  is_pro boolean,
  testimonial_count integer
)
language sql
security definer
set search_path = public
stable
as $$
  select
    w.id,
    w.name,
    w.slug,
    w.welcome_message,
    w.brand_color,
    w.logo_url,
    w.is_pro,
    (select count(*)::integer from public.testimonials t where t.workspace_id = w.id) as testimonial_count
  from public.workspaces w
  where w.slug = requested_slug
  limit 1;
$$;
revoke all on function public.get_public_workspace_by_slug(text) from public;
grant execute on function public.get_public_workspace_by_slug(text) to anon, authenticated;

-- Lecture publique du mur d'amour et du widget : espace + témoignages approuvés.
-- Seule source de données des pages /w/[slug] et /embed/[slug].
drop function if exists public.get_public_wall_by_slug(text);
create function public.get_public_wall_by_slug(requested_slug text)
returns table(
  id uuid,
  name text,
  slug text,
  logo_url text,
  brand_color text,
  is_pro boolean,
  testimonials jsonb
)
language sql
security definer
set search_path = public
stable
as $$
  select
    w.id,
    w.name,
    w.slug,
    w.logo_url,
    w.brand_color,
    w.is_pro,
    coalesce(
      (
        select jsonb_agg(
          jsonb_build_object(
            'id', t.id,
            'rating', t.rating,
            'customer_name', t.customer_name,
            'customer_role', t.customer_role,
            'company', t.company,
            'content', t.content,
            'avatar_path', t.avatar_path,
            'created_at', t.created_at
          )
          order by t.created_at desc
        )
        from public.testimonials t
        where t.workspace_id = w.id and t.status = 'approved'
      ),
      '[]'::jsonb
    ) as testimonials
  from public.workspaces w
  where w.slug = requested_slug
  limit 1;
$$;
revoke all on function public.get_public_wall_by_slug(text) from public;
grant execute on function public.get_public_wall_by_slug(text) to anon, authenticated;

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

-- Logos d'espaces : lecture publique, écriture réservée au propriétaire.
-- Chemin imposé : <user_id>/<workspace_id>/logo.<png|jpg|jpeg|webp>, 2 Mo max, upsert autorisé.
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('logos','logos',true,2097152,array['image/png','image/jpeg','image/webp'])
on conflict(id) do update
  set public=true,
      file_size_limit=2097152,
      allowed_mime_types=array['image/png','image/jpeg','image/webp'];

drop policy if exists "workspace owners can upload logos" on storage.objects;
create policy "workspace owners can upload logos"
on storage.objects for insert to authenticated
with check (
  bucket_id='logos'
  and (storage.foldername(name))[1] = auth.uid()::text
  and name ~ ('^' || auth.uid()::text || '/[0-9a-f-]{36}/logo\.(png|jpg|jpeg|webp)$')
);

drop policy if exists "workspace owners can update logos" on storage.objects;
create policy "workspace owners can update logos"
on storage.objects for update to authenticated
using (
  bucket_id='logos'
  and (storage.foldername(name))[1] = auth.uid()::text
  and name ~ ('^' || auth.uid()::text || '/[0-9a-f-]{36}/logo\.(png|jpg|jpeg|webp)$')
)
with check (
  bucket_id='logos'
  and (storage.foldername(name))[1] = auth.uid()::text
  and name ~ ('^' || auth.uid()::text || '/[0-9a-f-]{36}/logo\.(png|jpg|jpeg|webp)$')
);

drop policy if exists "workspace owners can delete logos" on storage.objects;
create policy "workspace owners can delete logos"
on storage.objects for delete to authenticated
using (
  bucket_id='logos'
  and (storage.foldername(name))[1] = auth.uid()::text
  and name ~ ('^' || auth.uid()::text || '/[0-9a-f-]{36}/logo\.(png|jpg|jpeg|webp)$')
);

drop policy if exists "logos are publicly readable" on storage.objects;
create policy "logos are publicly readable"
on storage.objects for select to anon, authenticated
using (bucket_id='logos');
