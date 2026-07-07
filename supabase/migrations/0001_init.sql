create table if not exists public.generations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users (id),
  type text not null check (type in ('image', 'video', 'audio')),
  prompt text not null,
  media_url text not null,
  created_at timestamptz not null default now()
);

alter table public.generations enable row level security;

create policy "Generations are readable by everyone"
  on public.generations for select
  using (true);

insert into storage.buckets (id, name, public)
values ('generations', 'generations', true)
on conflict (id) do nothing;

create policy "Generations bucket is publicly readable"
  on storage.objects for select
  using (bucket_id = 'generations');
