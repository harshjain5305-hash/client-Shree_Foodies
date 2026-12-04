-- Shree Foodies Cafe — Database Schema, RLS, Storage & Transactional Save RPC

create extension if not exists pgcrypto;

-- 1. Cafe settings (single-row table)
create table if not exists public.settings (
  id integer primary key default 1 check (id = 1),
  name text not null,
  tagline text not null default '',
  phone text not null default '',
  instagram text not null default '',
  banner_note text not null default '',
  footer_text text not null default '',
  updated_at timestamptz not null default now()
);

-- 2. Menu categories
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  position integer not null default 0,
  icon text not null default '🍽️',
  name_en text not null,
  name_mr text not null default '',
  note text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists idx_categories_position
  on public.categories (position);

-- 3. Menu items
create table if not exists public.items (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references public.categories(id) on delete cascade,
  position integer not null default 0,
  name_en text not null,
  name_mr text not null default '',
  price_text text not null,
  size_labels text not null default '',
  photo_url text,
  sold_out boolean not null default false,
  popular boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_items_category_position
  on public.items (category_id, position);

-- 4. Persistent rate-limiting table for admin login attempts (service-role only)
create table if not exists public.admin_rate_limits (
  ip text primary key,
  attempts integer not null default 0,
  window_started_at timestamptz not null default now(),
  locked_until timestamptz
);

-- Enable Row Level Security on all tables
alter table public.settings enable row level security;
alter table public.categories enable row level security;
alter table public.items enable row level security;
alter table public.admin_rate_limits enable row level security;

-- Public read-only policies (SELECT only; zero public writes)
drop policy if exists "Public read settings" on public.settings;
create policy "Public read settings"
  on public.settings
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Public read categories" on public.categories;
create policy "Public read categories"
  on public.categories
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Public read items" on public.items;
create policy "Public read items"
  on public.items
  for select
  to anon, authenticated
  using (true);

-- Note: admin_rate_limits has RLS enabled and NO policies,
-- so it is completely inaccessible via anon/authenticated keys.

-- 5. Transactional save RPC (invoked exclusively by service_role from Edge Function)
create or replace function public.save_menu_transaction(
  p_settings jsonb,
  p_categories jsonb,
  p_items jsonb
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  -- Upsert single settings row
  insert into public.settings (
    id, name, tagline, phone, instagram, banner_note, footer_text, updated_at
  ) values (
    1,
    coalesce(nullif(trim(p_settings->>'name'), ''), 'Shree Foodies Cafe'),
    coalesce(p_settings->>'tagline', ''),
    coalesce(p_settings->>'phone', ''),
    coalesce(p_settings->>'instagram', ''),
    coalesce(p_settings->>'banner_note', ''),
    coalesce(p_settings->>'footer_text', ''),
    now()
  )
  on conflict (id) do update set
    name        = excluded.name,
    tagline     = excluded.tagline,
    phone       = excluded.phone,
    instagram   = excluded.instagram,
    banner_note = excluded.banner_note,
    footer_text = excluded.footer_text,
    updated_at  = now();

  -- Upsert categories first so moved items never violate foreign keys
  insert into public.categories (id, position, icon, name_en, name_mr, note)
  select
    (c->>'id')::uuid,
    coalesce((c->>'position')::integer, 0),
    coalesce(nullif(c->>'icon', ''), '🍽️'),
    coalesce(nullif(trim(c->>'name_en'), ''), 'Untitled'),
    coalesce(c->>'name_mr', ''),
    coalesce(c->>'note', '')
  from jsonb_array_elements(coalesce(p_categories, '[]'::jsonb)) as c
  on conflict (id) do update set
    position = excluded.position,
    icon     = excluded.icon,
    name_en  = excluded.name_en,
    name_mr  = excluded.name_mr,
    note     = excluded.note;

  -- Upsert items
  insert into public.items (
    id, category_id, position, name_en, name_mr, price_text, size_labels, photo_url, sold_out, popular
  )
  select
    (i->>'id')::uuid,
    (i->>'category_id')::uuid,
    coalesce((i->>'position')::integer, 0),
    coalesce(nullif(trim(i->>'name_en'), ''), 'Item'),
    coalesce(i->>'name_mr', ''),
    coalesce(nullif(trim(i->>'price_text'), ''), '0'),
    coalesce(i->>'size_labels', ''),
    nullif(trim(coalesce(i->>'photo_url', '')), ''),
    coalesce((i->>'sold_out')::boolean, false),
    coalesce((i->>'popular')::boolean, false)
  from jsonb_array_elements(coalesce(p_items, '[]'::jsonb)) as i
  on conflict (id) do update set
    category_id = excluded.category_id,
    position    = excluded.position,
    name_en     = excluded.name_en,
    name_mr     = excluded.name_mr,
    price_text  = excluded.price_text,
    size_labels = excluded.size_labels,
    photo_url   = excluded.photo_url,
    sold_out    = excluded.sold_out,
    popular     = excluded.popular;

  -- Remove deleted items
  delete from public.items as target
  where not exists (
    select 1
    from jsonb_array_elements(coalesce(p_items, '[]'::jsonb)) as i
    where (i->>'id')::uuid = target.id
  );

  -- Remove deleted categories
  delete from public.categories as target
  where not exists (
    select 1
    from jsonb_array_elements(coalesce(p_categories, '[]'::jsonb)) as c
    where (c->>'id')::uuid = target.id
  );
end;
$$;

revoke all on function public.save_menu_transaction(jsonb, jsonb, jsonb) from public, anon, authenticated;
grant execute on function public.save_menu_transaction(jsonb, jsonb, jsonb) to service_role;

-- 6. Storage bucket for menu photos (public read, writes only via service_role Edge Function)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'menu-photos',
  'menu-photos',
  true,
  1048576,
  array['image/webp', 'image/jpeg', 'image/png']
)
on conflict (id) do update set
  public = true,
  file_size_limit = 1048576,
  allowed_mime_types = array['image/webp', 'image/jpeg', 'image/png'];

drop policy if exists "Public read menu-photos" on storage.objects;
create policy "Public read menu-photos"
  on storage.objects
  for select
  to anon, authenticated
  using (bucket_id = 'menu-photos');
