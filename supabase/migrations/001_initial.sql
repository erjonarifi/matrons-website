-- =========================================================
-- Matrons — Initial Database Migration
-- =========================================================

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- =========================================================
-- profiles
-- =========================================================
create table public.profiles (
  id uuid references auth.users on delete cascade not null primary key,
  full_name text not null default '',
  role text not null default 'client' check (role in ('client', 'admin')),
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Public profiles are viewable by everyone."
  on public.profiles for select using (true);

create policy "Users can insert their own profile."
  on public.profiles for insert with check (auth.uid() = id);

create policy "Users can update own profile."
  on public.profiles for update using (auth.uid() = id);

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', ''));
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- =========================================================
-- collections
-- =========================================================
create table public.collections (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  slug text not null unique,
  description text,
  cover_image_url text,
  display_order integer not null default 0,
  is_visible boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.collections enable row level security;

create policy "Visible collections are viewable by everyone."
  on public.collections for select using (is_visible = true);

create policy "Admins can do anything on collections."
  on public.collections for all using (
    exists (
      select 1 from public.profiles
      where id = auth.uid() and role = 'admin'
    )
  );

-- =========================================================
-- filter_categories
-- =========================================================
create table public.filter_categories (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  display_order integer not null default 0,
  created_at timestamptz not null default now()
);

alter table public.filter_categories enable row level security;

create policy "Filter categories are viewable by everyone."
  on public.filter_categories for select using (true);

create policy "Admins can manage filter categories."
  on public.filter_categories for all using (
    exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
  );

-- =========================================================
-- filter_options
-- =========================================================
create table public.filter_options (
  id uuid primary key default uuid_generate_v4(),
  category_id uuid references public.filter_categories on delete cascade not null,
  value text not null,
  display_order integer not null default 0
);

alter table public.filter_options enable row level security;

create policy "Filter options are viewable by everyone."
  on public.filter_options for select using (true);

create policy "Admins can manage filter options."
  on public.filter_options for all using (
    exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
  );

-- =========================================================
-- dresses
-- =========================================================
create table public.dresses (
  id uuid primary key default uuid_generate_v4(),
  title text not null,
  collection_id uuid references public.collections on delete set null,
  cover_image_url text,
  cover_cloudinary_id text,
  is_featured boolean not null default false,
  is_visible boolean not null default true,
  display_order integer not null default 0,
  instagram_url text,
  content_blocks jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

alter table public.dresses enable row level security;

create policy "Visible dresses are viewable by everyone."
  on public.dresses for select using (is_visible = true);

create policy "Admins can do anything on dresses."
  on public.dresses for all using (
    exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
  );

-- =========================================================
-- dress_images
-- =========================================================
create table public.dress_images (
  id uuid primary key default uuid_generate_v4(),
  dress_id uuid references public.dresses on delete cascade not null,
  image_url text not null,
  cloudinary_public_id text not null,
  display_order integer not null default 0
);

alter table public.dress_images enable row level security;

create policy "Dress images are viewable by everyone."
  on public.dress_images for select using (true);

create policy "Admins can manage dress images."
  on public.dress_images for all using (
    exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
  );

-- =========================================================
-- dress_filter_options (many-to-many)
-- =========================================================
create table public.dress_filter_options (
  dress_id uuid references public.dresses on delete cascade not null,
  filter_option_id uuid references public.filter_options on delete cascade not null,
  primary key (dress_id, filter_option_id)
);

alter table public.dress_filter_options enable row level security;

create policy "Dress filter options are viewable by everyone."
  on public.dress_filter_options for select using (true);

create policy "Admins can manage dress filter options."
  on public.dress_filter_options for all using (
    exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
  );

-- =========================================================
-- saved_dresses
-- =========================================================
create table public.saved_dresses (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references public.profiles on delete cascade not null,
  dress_id uuid references public.dresses on delete cascade not null,
  created_at timestamptz not null default now(),
  unique (user_id, dress_id)
);

alter table public.saved_dresses enable row level security;

create policy "Users can view own saved dresses."
  on public.saved_dresses for select using (auth.uid() = user_id);

create policy "Users can insert own saved dresses."
  on public.saved_dresses for insert with check (auth.uid() = user_id);

create policy "Users can delete own saved dresses."
  on public.saved_dresses for delete using (auth.uid() = user_id);

-- =========================================================
-- settings (single row)
-- =========================================================
create table public.settings (
  id integer primary key default 1 check (id = 1),
  data jsonb not null default '{
    "instagram_profile_url": "",
    "homepage_headline": "Elegancë pa kohë",
    "homepage_subtitle": "Zbuloni koleksionin tonë të fustaneve luksoze",
    "about_text": ""
  }'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.settings enable row level security;

create policy "Settings are viewable by everyone."
  on public.settings for select using (true);

create policy "Admins can update settings."
  on public.settings for update using (
    exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
  );

-- Seed default settings row
insert into public.settings (id) values (1);

-- =========================================================
-- Indexes for performance
-- =========================================================
create index on public.dresses (collection_id);
create index on public.dresses (is_visible, display_order);
create index on public.dresses (is_featured, is_visible);
create index on public.dress_images (dress_id, display_order);
create index on public.filter_options (category_id, display_order);
create index on public.dress_filter_options (dress_id);
create index on public.dress_filter_options (filter_option_id);
create index on public.saved_dresses (user_id);
create index on public.saved_dresses (dress_id);
