create table public.route_comments (
  id uuid primary key default gen_random_uuid(),
  route_id uuid references public.routes(id) on delete cascade not null,
  user_id uuid references auth.users(id) on delete cascade not null,
  user_email text not null,
  body text not null,
  created_at timestamptz default now()
);

alter table public.route_comments enable row level security;

create policy "Anyone can read comments"
  on public.route_comments for select
  using (true);

create policy "Auth users can comment"
  on public.route_comments for insert
  with check (auth.uid() = user_id);

create policy "Users can delete own comments"
  on public.route_comments for delete
  using (auth.uid() = user_id);

create index idx_comments_route_id on public.route_comments (route_id);
