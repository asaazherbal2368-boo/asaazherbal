-- Run once in Supabase → SQL Editor. Safe to run again. Nothing is deleted.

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
