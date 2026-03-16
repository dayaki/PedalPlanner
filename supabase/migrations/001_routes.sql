create table public.routes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  name text not null,
  description text,
  city text,
  state text,
  is_public boolean default false,
  waypoints jsonb not null,
  route_geometry jsonb,
  distance_km numeric,
  elevation_gain numeric,
  elevation_loss numeric,
  estimated_time text,
  photo_url text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table public.routes enable row level security;

-- Anyone can read public routes
create policy "Public routes are viewable by everyone"
  on public.routes for select
  using (is_public = true);

-- Authenticated users can read their own routes (public or private)
create policy "Users can view their own routes"
  on public.routes for select
  using (auth.uid() = user_id);

-- Authenticated users can insert their own routes
create policy "Users can create their own routes"
  on public.routes for insert
  with check (auth.uid() = user_id);

-- Authenticated users can update their own routes
create policy "Users can update their own routes"
  on public.routes for update
  using (auth.uid() = user_id);

-- Authenticated users can delete their own routes
create policy "Users can delete their own routes"
  on public.routes for delete
  using (auth.uid() = user_id);

-- Index for faster public route queries
create index idx_routes_public on public.routes (is_public) where is_public = true;
create index idx_routes_user_id on public.routes (user_id);

-- Storage bucket for route photos
insert into storage.buckets (id, name, public)
values ('route-photos', 'route-photos', true)
on conflict (id) do nothing;

-- Anyone can read route photos (public bucket)
create policy "Public read access for route photos"
  on storage.objects for select
  using (bucket_id = 'route-photos');

-- Authenticated users can upload route photos
create policy "Authenticated users can upload route photos"
  on storage.objects for insert
  with check (bucket_id = 'route-photos' and auth.role() = 'authenticated');

-- Users can delete their own route photos
create policy "Users can delete their own route photos"
  on storage.objects for delete
  using (bucket_id = 'route-photos' and auth.uid()::text = (storage.foldername(name))[1]);
