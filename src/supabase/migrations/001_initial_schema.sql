-- ============================================================================
-- WishBloom Initial Database Schema, Indexes, Triggers & Row Level Security
-- ============================================================================

create extension if not exists "pgcrypto";

-- 1. Profiles table (linked to Supabase Auth users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  display_name text not null default '',
  created_at timestamptz not null default now()
);

-- 2. Birthday Pages table
create table if not exists public.birthday_pages (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id) on delete cascade,
  slug text not null unique,
  birthday_person_name text not null check (char_length(birthday_person_name) between 1 and 120),
  birthday_date date not null,
  age integer check (age is null or (age >= 0 and age <= 150)),
  description text not null default '' check (char_length(description) <= 1000),
  profile_image text,
  cover_image text,
  theme text not null default 'pastel-dreams' check (
    theme in (
      'pastel-dreams',
      'elegant-gold',
      'midnight-celebration',
      'romantic-bloom',
      'minimal-elegance',
      'party-pop'
    )
  ),
  page_settings jsonb not null default '{
    "headline": "",
    "personalMessage": "",
    "accentColor": "#D6B779",
    "countdownEnabled": true,
    "anonymousWishesEnabled": true,
    "photoUploadsEnabled": true,
    "requireApproval": true,
    "publicGallery": true,
    "submissionsEnabled": true,
    "backgroundMusic": "none"
  }'::jsonb,
  visibility text not null default 'public' check (visibility in ('public', 'unlisted', 'private')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. Birthday Wishes table
create table if not exists public.birthday_wishes (
  id uuid primary key default gen_random_uuid(),
  birthday_page_id uuid not null references public.birthday_pages(id) on delete cascade,
  contributor_name text not null check (char_length(contributor_name) between 1 and 100),
  relationship text check (relationship is null or char_length(relationship) <= 80),
  message text not null check (char_length(message) between 2 and 3000),
  anonymous boolean not null default false,
  moderation_status text not null default 'pending' check (moderation_status in ('pending', 'approved', 'rejected')),
  created_at timestamptz not null default now()
);

-- 4. Birthday Photos table
create table if not exists public.birthday_photos (
  id uuid primary key default gen_random_uuid(),
  birthday_page_id uuid not null references public.birthday_pages(id) on delete cascade,
  wish_id uuid references public.birthday_wishes(id) on delete cascade,
  storage_path text not null,
  contributor_name text not null default 'Guest' check (char_length(contributor_name) <= 100),
  moderation_status text not null default 'pending' check (moderation_status in ('pending', 'approved', 'rejected')),
  created_at timestamptz not null default now()
);

-- 5. Page Analytics table (privacy-preserving aggregate events only)
create table if not exists public.page_analytics (
  id uuid primary key default gen_random_uuid(),
  birthday_page_id uuid not null references public.birthday_pages(id) on delete cascade,
  event_type text not null check (event_type in ('page_view', 'wish_submitted', 'share_click')),
  created_at timestamptz not null default now()
);

-- ============================================================================
-- Indexes
-- ============================================================================
create index if not exists idx_birthday_pages_owner_id on public.birthday_pages(owner_id);
create index if not exists idx_birthday_pages_slug on public.birthday_pages(slug);
create index if not exists idx_birthday_wishes_page_status on public.birthday_wishes(birthday_page_id, moderation_status, created_at desc);
create index if not exists idx_birthday_photos_page_status on public.birthday_photos(birthday_page_id, moderation_status, created_at desc);
create index if not exists idx_birthday_photos_wish_id on public.birthday_photos(wish_id);
create index if not exists idx_page_analytics_page_id on public.page_analytics(birthday_page_id, created_at desc);

-- ============================================================================
-- Triggers
-- ============================================================================
create or replace function public.handle_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_birthday_pages_updated_at on public.birthday_pages;
create trigger set_birthday_pages_updated_at
  before update on public.birthday_pages
  for each row execute function public.handle_updated_at();

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, display_name)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data ->> 'display_name', split_part(coalesce(new.email, ''), '@', 1))
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ============================================================================
-- Row Level Security (RLS)
-- ============================================================================
alter table public.profiles enable row level security;
alter table public.birthday_pages enable row level security;
alter table public.birthday_wishes enable row level security;
alter table public.birthday_photos enable row level security;
alter table public.page_analytics enable row level security;

-- Profiles: strictly owner-only
create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Birthday Pages: owner full CRUD; public read only for non-private pages
create policy "Owners can manage own birthday pages"
  on public.birthday_pages for all
  using (auth.uid() = owner_id)
  with check (auth.uid() = owner_id);

create policy "Public can view published birthday pages"
  on public.birthday_pages for select
  using (visibility in ('public', 'unlisted'));

-- Birthday Wishes: owner full CRUD; public read approved on visible pages
create policy "Owners can manage wishes on their pages"
  on public.birthday_wishes for all
  using (
    exists (
      select 1 from public.birthday_pages bp
      where bp.id = birthday_wishes.birthday_page_id
        and bp.owner_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.birthday_pages bp
      where bp.id = birthday_wishes.birthday_page_id
        and bp.owner_id = auth.uid()
    )
  );

create policy "Public can read approved wishes on visible pages"
  on public.birthday_wishes for select
  using (
    moderation_status = 'approved'
    and exists (
      select 1 from public.birthday_pages bp
      where bp.id = birthday_wishes.birthday_page_id
        and bp.visibility in ('public', 'unlisted')
    )
  );

-- Birthday Photos: owner full CRUD; public read approved on visible pages with publicGallery
create policy "Owners can manage photos on their pages"
  on public.birthday_photos for all
  using (
    exists (
      select 1 from public.birthday_pages bp
      where bp.id = birthday_photos.birthday_page_id
        and bp.owner_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.birthday_pages bp
      where bp.id = birthday_photos.birthday_page_id
        and bp.owner_id = auth.uid()
    )
  );

create policy "Public can read approved photos on visible pages"
  on public.birthday_photos for select
  using (
    moderation_status = 'approved'
    and exists (
      select 1 from public.birthday_pages bp
      where bp.id = birthday_photos.birthday_page_id
        and bp.visibility in ('public', 'unlisted')
        and coalesce((bp.page_settings ->> 'publicGallery')::boolean, true) = true
    )
  );

-- Page Analytics: owner can read analytics for their pages
create policy "Owners can view analytics for own pages"
  on public.page_analytics for select
  using (
    exists (
      select 1 from public.birthday_pages bp
      where bp.id = page_analytics.birthday_page_id
        and bp.owner_id = auth.uid()
    )
  );

-- ============================================================================
-- Private Storage Bucket for Birthday Memories
-- ============================================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'birthday-memories',
  'birthday-memories',
  false,
  8388608,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do nothing;

-- Only authenticated owners can directly access storage objects via RLS;
-- public image serving happens securely via server-side signed URLs / API proxy
-- strictly after checking moderation_status = 'approved' and page visibility.
create policy "Authenticated users can upload page assets"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'birthday-memories');

create policy "Owners can read and delete own storage objects"
  on storage.objects for all
  to authenticated
  using (bucket_id = 'birthday-memories' and owner = auth.uid());
