-- =====================================================================
-- Asaaz Herbal — database schema
-- Run this whole file once in Supabase → SQL Editor → New query → Run.
-- It is safe to run again (it only creates what is missing).
-- =====================================================================

create extension if not exists pgcrypto;

-- ---------- Profiles (one per login; role = customer | admin) ----------
create table if not exists public.profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  full_name   text check (char_length(full_name) <= 120),
  phone       text check (char_length(phone) <= 30),
  role        text not null default 'customer' check (role in ('customer','admin')),
  created_at  timestamptz not null default now()
);

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, left(coalesce(new.raw_user_meta_data->>'full_name', ''), 120))
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

-- ---------- Products (text fields hold {"en": "...", "ur": "...", "ar": "..."}) ----------
create table if not exists public.products (
  id            uuid primary key default gen_random_uuid(),
  slug          text not null unique check (slug ~ '^[a-z0-9-]{2,80}$'),
  name          jsonb not null default '{}'::jsonb,
  tagline       jsonb not null default '{}'::jsonb,
  description   jsonb not null default '{}'::jsonb,
  ingredients   jsonb not null default '{}'::jsonb,
  usage         jsonb not null default '{}'::jsonb,
  price         numeric(10,2) check (price is null or price >= 0),
  compare_price numeric(10,2) check (compare_price is null or compare_price >= 0),
  images        text[] not null default '{}',
  video_url     text,
  video_start   numeric(8,2) check (video_start is null or video_start >= 0),
  video_end     numeric(8,2) check (video_end is null or video_end >= 0),
  net_weight    text,
  is_published  boolean not null default true,
  sort          int not null default 0,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

-- ---------- Unique QR codes, one per physical pack ----------
create table if not exists public.code_batches (
  id          uuid primary key default gen_random_uuid(),
  product_id  uuid not null references public.products(id) on delete cascade,
  quantity    int not null check (quantity between 1 and 1000),
  note        text check (char_length(note) <= 200),
  created_at  timestamptz not null default now()
);

create table if not exists public.product_codes (
  id                 uuid primary key default gen_random_uuid(),
  code               text not null unique check (code ~ '^[A-Z0-9]{10,16}$'),
  product_id         uuid not null references public.products(id) on delete cascade,
  batch_id           uuid references public.code_batches(id) on delete set null,
  status             text not null default 'active' check (status in ('active','sold','blocked')),
  sold_at            timestamptz,
  verify_count       int not null default 0,
  first_verified_at  timestamptz,
  last_verified_at   timestamptz,
  created_at         timestamptz not null default now()
);
create index if not exists product_codes_product_idx on public.product_codes(product_id, status);

create table if not exists public.verifications (
  id          bigint generated always as identity primary key,
  code_id     uuid not null references public.product_codes(id) on delete cascade,
  user_id     uuid references auth.users(id) on delete set null,
  created_at  timestamptz not null default now()
);
create index if not exists verifications_user_idx on public.verifications(user_id, created_at desc);

-- ---------- Orders (cash on delivery requests) ----------
create table if not exists public.orders (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid references auth.users(id) on delete set null,
  product_id  uuid references public.products(id) on delete set null,
  quantity    int not null check (quantity between 1 and 50),
  name        text not null check (char_length(name) between 2 and 120),
  phone       text not null check (char_length(phone) between 7 and 30),
  city        text not null check (char_length(city) between 2 and 80),
  address     text not null check (char_length(address) between 5 and 400),
  note        text check (char_length(note) <= 500),
  status      text not null default 'new' check (status in ('new','confirmed','shipped','delivered','cancelled')),
  created_at  timestamptz not null default now()
);
create index if not exists orders_user_idx on public.orders(user_id, created_at desc);

-- ---------- Site settings (banner text, phone numbers, logo) ----------
create table if not exists public.site_settings (
  id    int primary key default 1 check (id = 1),
  data  jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
insert into public.site_settings (id, data) values (1, '{}'::jsonb) on conflict (id) do nothing;

-- ---------- Server-only secrets (Google Drive token). No policies = no access from browsers. ----------
create table if not exists public.app_secrets (
  key    text primary key,
  value  text not null,
  updated_at timestamptz not null default now()
);

-- ---------- Sold counts per product ----------
create or replace view public.product_stats with (security_invoker = true) as
select p.id as product_id,
       count(c.id)                                   as total_codes,
       count(c.id) filter (where c.status = 'sold')  as sold,
       count(c.id) filter (where c.verify_count > 0) as verified
from public.products p
left join public.product_codes c on c.product_id = p.id
group by p.id;

-- =====================================================================
-- Table access (newer Supabase projects grant nothing by default).
-- These grants only open the door; Row Level Security below decides which rows each person sees.
-- =====================================================================
grant usage on schema public to anon, authenticated, service_role;
grant all on all tables in schema public to service_role;
grant usage, select on all sequences in schema public to service_role, authenticated;

grant select on public.products, public.site_settings to anon, authenticated;
grant insert, update, delete on public.products to authenticated;
grant select, insert, update, delete on public.code_batches, public.product_codes to authenticated;
grant select on public.verifications to authenticated;
grant select, update on public.orders to authenticated;
grant update on public.site_settings to authenticated;
grant select on public.profiles to authenticated;
-- app_secrets: no grants for anon/authenticated at all (server only).
revoke all on public.app_secrets from anon, authenticated;

-- =====================================================================
-- Row Level Security
-- =====================================================================
alter table public.profiles      enable row level security;
alter table public.products      enable row level security;
alter table public.code_batches  enable row level security;
alter table public.product_codes enable row level security;
alter table public.verifications enable row level security;
alter table public.orders        enable row level security;
alter table public.site_settings enable row level security;
alter table public.app_secrets   enable row level security;

-- profiles: you see/edit your own; admins see all. Nobody can change their own role.
drop policy if exists "profiles self read" on public.profiles;
create policy "profiles self read" on public.profiles for select using (id = auth.uid() or public.is_admin());
drop policy if exists "profiles self update" on public.profiles;
create policy "profiles self update" on public.profiles for update using (id = auth.uid()) with check (id = auth.uid());
revoke update on public.profiles from anon, authenticated;
grant update (full_name, phone) on public.profiles to authenticated;

-- products: everyone reads published; admins do everything.
drop policy if exists "products public read" on public.products;
create policy "products public read" on public.products for select using (is_published or public.is_admin());
drop policy if exists "products admin write" on public.products;
create policy "products admin write" on public.products for all using (public.is_admin()) with check (public.is_admin());

-- codes & batches: admins only (customers verify through the verify_code function).
drop policy if exists "batches admin" on public.code_batches;
create policy "batches admin" on public.code_batches for all using (public.is_admin()) with check (public.is_admin());
drop policy if exists "codes admin" on public.product_codes;
create policy "codes admin" on public.product_codes for all using (public.is_admin()) with check (public.is_admin());

-- verifications: you see your own; admins see all. Inserts only through verify_code.
drop policy if exists "verifications read" on public.verifications;
create policy "verifications read" on public.verifications for select using (user_id = auth.uid() or public.is_admin());

-- orders: you see your own; admins see and update all. Inserts go through the server (validated + rate limited).
drop policy if exists "orders read" on public.orders;
create policy "orders read" on public.orders for select using (user_id = auth.uid() or public.is_admin());
drop policy if exists "orders admin update" on public.orders;
create policy "orders admin update" on public.orders for update using (public.is_admin()) with check (public.is_admin());

-- settings: everyone reads; admins write.
drop policy if exists "settings read" on public.site_settings;
create policy "settings read" on public.site_settings for select using (true);
drop policy if exists "settings admin" on public.site_settings;
create policy "settings admin" on public.site_settings for update using (public.is_admin()) with check (public.is_admin());

-- product_stats view follows the codes policy (admins only see real counts).
grant select on public.product_stats to authenticated;

-- =====================================================================
-- Functions used by the website
-- =====================================================================

-- Customer scans a QR code: returns the product, marks the pack as sold on first scan,
-- and counts scans so copied codes show a warning.
create or replace function public.verify_code(p_code text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  c public.product_codes%rowtype;
  p public.products%rowtype;
begin
  if p_code is null or p_code !~ '^[A-Z0-9]{10,16}$' then
    return jsonb_build_object('ok', false, 'reason', 'invalid');
  end if;

  update public.product_codes
     set verify_count      = verify_count + 1,
         first_verified_at = coalesce(first_verified_at, now()),
         last_verified_at  = now(),
         status            = case when status = 'active' then 'sold' else status end,
         sold_at           = case when status = 'active' then now() else sold_at end
   where code = p_code and status <> 'blocked'
  returning * into c;

  if not found then
    return jsonb_build_object('ok', false, 'reason', 'not_found');
  end if;

  insert into public.verifications (code_id, user_id) values (c.id, auth.uid());
  select * into p from public.products where id = c.product_id;

  return jsonb_build_object(
    'ok', true,
    'code', c.code,
    'verify_count', c.verify_count,
    'first_verified_at', c.first_verified_at,
    'product', jsonb_build_object('slug', p.slug, 'name', p.name, 'image', p.images[1])
  );
end $$;
revoke all on function public.verify_code(text) from public;
grant execute on function public.verify_code(text) to anon, authenticated;

-- Admin scans a pack at the counter to mark it sold.
create or replace function public.mark_code_sold(p_code text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare c public.product_codes%rowtype;
begin
  if not public.is_admin() then
    raise exception 'not allowed';
  end if;
  update public.product_codes
     set status = 'sold', sold_at = coalesce(sold_at, now())
   where code = p_code and status <> 'blocked'
  returning * into c;
  if not found then
    return jsonb_build_object('ok', false, 'reason', 'not_found');
  end if;
  return jsonb_build_object('ok', true, 'code', c.code, 'product_id', c.product_id, 'sold_at', c.sold_at);
end $$;
revoke all on function public.mark_code_sold(text) from public;
grant execute on function public.mark_code_sold(text) to authenticated;

-- =====================================================================
-- Shop: cart orders, payment receipts, reviews, contact messages (safe to run again)
-- =====================================================================
alter table public.products add column if not exists featured boolean not null default false;
alter table public.products add column if not exists sold_out boolean not null default false;
alter table public.products add column if not exists options  text[]  not null default '{}';

alter table public.orders add column if not exists items    jsonb not null default '[]'::jsonb;
alter table public.orders add column if not exists zone     text check (zone in ('pickup','local','other'));
alter table public.orders add column if not exists subtotal numeric(12,2);
alter table public.orders add column if not exists shipping numeric(12,2);
alter table public.orders add column if not exists total    numeric(12,2);
alter table public.orders add column if not exists payment_method text not null default 'cod' check (payment_method in ('cod','transfer'));
alter table public.orders add column if not exists payment_status text not null default 'cod'
  check (payment_status in ('cod','awaiting_verification','verified','rejected'));
alter table public.orders add column if not exists payment_proof_path text unique;
-- Pick-up orders have no address, so these may be empty now.
alter table public.orders drop constraint if exists orders_city_check;
alter table public.orders drop constraint if exists orders_address_check;
alter table public.orders alter column city drop not null;
alter table public.orders alter column address drop not null;
alter table public.orders drop constraint if exists orders_city_len;
alter table public.orders add constraint orders_city_len check (city is null or char_length(city) <= 80);
alter table public.orders drop constraint if exists orders_address_len;
alter table public.orders add constraint orders_address_len check (address is null or char_length(address) <= 400);
create index if not exists orders_status_idx on public.orders(status, created_at desc);

-- Private bucket for payment receipts. No storage policies = only the server (service role) can read or write.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('payment-proofs', 'payment-proofs', false, 5242880, array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

-- The browser never decides the price: every order line is rebuilt here from the products table.
create or replace function public.prepare_order()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  it jsonb; p public.products%rowtype; q int; opt text;
  lines jsonb := '[]'::jsonb; sub numeric := 0; units int := 0; first_product uuid;
  fees jsonb; fee numeric;
begin
  if new.items is null or jsonb_typeof(new.items) <> 'array'
     or jsonb_array_length(new.items) = 0 or jsonb_array_length(new.items) > 20 then
    raise exception 'order has no items';
  end if;

  for it in select value from jsonb_array_elements(new.items) loop
    begin
      q := (it->>'quantity')::int;
    exception when others then
      raise exception 'bad quantity';
    end;
    if q is null or q < 1 or q > 20 then raise exception 'bad quantity'; end if;
    if coalesce(it->>'product_id', '') !~ '^[0-9a-f-]{36}$' then raise exception 'unknown product'; end if;
    select * into p from public.products where id = (it->>'product_id')::uuid and is_published;
    if not found then raise exception 'unknown product'; end if;
    if p.sold_out then raise exception 'sold out: %', p.slug; end if;
    if p.price is null then raise exception 'no price: %', p.slug; end if;
    opt := nullif(btrim(coalesce(it->>'option', '')), '');
    if coalesce(array_length(p.options, 1), 0) > 0 then
      if opt is null or not (opt = any(p.options)) then raise exception 'choose an option: %', p.slug; end if;
    else
      opt := null;
    end if;
    lines := lines || jsonb_build_object(
      'product_id', p.id, 'slug', p.slug, 'name', p.name, 'image', p.images[1],
      'option', opt, 'quantity', q, 'price', p.price, 'line_total', p.price * q);
    sub := sub + p.price * q;
    units := units + q;
    first_product := coalesce(first_product, p.id);
  end loop;

  select coalesce(data->'delivery', '{}'::jsonb) into fees from public.site_settings where id = 1;
  fee := case new.zone
           when 'pickup' then 0
           when 'local'  then coalesce((fees->>'local')::numeric, 200)
           when 'other'  then coalesce((fees->>'other')::numeric, 300)
         end;
  if fee is null then raise exception 'bad delivery zone'; end if;
  if new.zone <> 'pickup' and (coalesce(btrim(new.address), '') = '' or coalesce(btrim(new.city), '') = '') then
    raise exception 'address required';
  end if;
  if new.zone = 'pickup' then new.address := null; end if;

  new.items := lines;
  new.subtotal := sub;
  new.shipping := fee;
  new.total := sub + fee;
  new.quantity := least(units, 50);
  new.product_id := first_product;
  new.status := 'new';
  new.created_at := now();

  if new.payment_method = 'transfer' then
    if new.payment_proof_path is null or not exists (
      select 1 from storage.objects where bucket_id = 'payment-proofs' and name = new.payment_proof_path) then
      raise exception 'receipt missing';
    end if;
    new.payment_status := 'awaiting_verification';
  elsif new.payment_method = 'cod' then
    new.payment_status := 'cod';
    new.payment_proof_path := null;
  else
    raise exception 'bad payment method';
  end if;
  return new;
end $$;
revoke all on function public.prepare_order() from public;
drop trigger if exists prepare_order on public.orders;
create trigger prepare_order before insert on public.orders for each row execute function public.prepare_order();

grant delete on public.orders to authenticated;
drop policy if exists "orders admin delete" on public.orders;
create policy "orders admin delete" on public.orders for delete using (public.is_admin());

-- Reviews: everyone reads, the website server inserts (rate limited), admins delete.
create table if not exists public.reviews (
  id          uuid primary key default gen_random_uuid(),
  product_id  uuid not null references public.products(id) on delete cascade,
  name        text not null check (char_length(name) between 2 and 60),
  rating      int  not null check (rating between 1 and 5),
  comment     text not null check (char_length(comment) between 3 and 1000),
  created_at  timestamptz not null default now()
);
create index if not exists reviews_product_idx on public.reviews(product_id, created_at desc);
alter table public.reviews enable row level security;
grant select on public.reviews to anon, authenticated;
grant delete on public.reviews to authenticated;
grant all on public.reviews to service_role;
drop policy if exists "reviews read" on public.reviews;
create policy "reviews read" on public.reviews for select using (true);
drop policy if exists "reviews admin delete" on public.reviews;
create policy "reviews admin delete" on public.reviews for delete using (public.is_admin());

-- ============================================================
-- One admin only, buyer reviews with photos and video (same as supabase/reviews-media.sql; safe to run again)

-- 1. The site can only ever have ONE admin. The database refuses a second one.
create unique index if not exists profiles_only_one_admin on public.profiles (role) where role = 'admin';

-- 2. Reviews belong to a buyer's account and can carry up to 3 photos and 1 video.
alter table public.reviews add column if not exists user_id uuid references auth.users(id) on delete set null;
alter table public.reviews add column if not exists images text[] not null default '{}';
alter table public.reviews add column if not exists video text;
-- Reviews the admin pins are shown on the home page.
alter table public.reviews add column if not exists pinned boolean not null default false;
create unique index if not exists reviews_one_per_account on public.reviews (user_id, product_id);

-- The limit is per account, over all of its reviews together.
create or replace function public.check_review_media()
returns trigger language plpgsql security definer set search_path = '' as $$
declare photos int; videos int;
begin
  if new.user_id is null then return new; end if;
  perform pg_advisory_xact_lock(hashtextextended(new.user_id::text, 0));
  select coalesce(sum(cardinality(r.images)), 0), count(r.video) into photos, videos
    from public.reviews r where r.user_id = new.user_id and r.id <> new.id;
  if photos + cardinality(new.images) > 3 or videos + (new.video is not null)::int > 1 then
    raise exception 'review media limit';
  end if;
  return new;
end $$;
drop trigger if exists reviews_media_limit on public.reviews;
create trigger reviews_media_limit before insert or update of user_id, images, video on public.reviews
  for each row execute function public.check_review_media();

-- Visitors can read reviews, but not which account wrote them.
revoke select on public.reviews from anon, authenticated;
grant select (id, product_id, name, rating, comment, created_at, images, video, pinned) on public.reviews to anon, authenticated;

-- 3. Storage for review photos and videos. Anyone can view; only the website server can add or delete.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('review-media', 'review-media', true, 41943040, array['image/jpeg','image/webp','video/mp4','video/webm','video/quicktime'])
on conflict (id) do update set public = true, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

notify pgrst, 'reload schema';

-- Contact form messages: the website server inserts, only admins read and delete.
create table if not exists public.messages (
  id          uuid primary key default gen_random_uuid(),
  name        text not null check (char_length(name) between 2 and 120),
  phone       text check (char_length(phone) <= 30),
  email       text check (char_length(email) <= 200),
  message     text not null check (char_length(message) between 3 and 2000),
  created_at  timestamptz not null default now()
);
alter table public.messages enable row level security;
grant select, delete on public.messages to authenticated;
grant all on public.messages to service_role;
drop policy if exists "messages admin" on public.messages;
drop policy if exists "messages admin read" on public.messages;
create policy "messages admin read" on public.messages for select using (public.is_admin());
drop policy if exists "messages admin delete" on public.messages;
create policy "messages admin delete" on public.messages for delete using (public.is_admin());

-- =====================================================================
-- After you sign up on the website with the owner's email, make that account admin:
--   update public.profiles set role = 'admin'
--   where id = (select id from auth.users where email = 'OWNER_EMAIL_HERE');
-- =====================================================================
