-- Run once in Supabase: SQL Editor > New query > paste > Run
create table if not exists public.waitlist (
  id uuid primary key default gen_random_uuid(),
  email text not null unique check (char_length(email) <= 254),
  product_url text not null check (char_length(product_url) <= 300),
  problem text check (char_length(problem) <= 1000),
  created_at timestamptz not null default now()
);

-- Row Level Security: the public key may only add rows. It cannot read, change or delete them.
alter table public.waitlist enable row level security;

grant insert on public.waitlist to anon;

drop policy if exists "waitlist insert only" on public.waitlist;
create policy "waitlist insert only"
  on public.waitlist for insert to anon
  with check (true);
