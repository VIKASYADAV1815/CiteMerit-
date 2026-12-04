-- Fixed-window rate limiting. Only the server calls this (service_role), never the browser:
-- waitlist signups, sign-in link requests, and manual scan starts, each keyed by IP or workspace.

create table if not exists public.rate_limits (
  bucket text not null,
  key text not null,
  window_start timestamptz not null default now(),
  count integer not null default 0,
  primary key (bucket, key)
);

alter table public.rate_limits enable row level security;
revoke all on public.rate_limits from anon, authenticated;

-- Increments the count for (bucket, key); starts a fresh window once the old one has elapsed.
-- Returns true while within the limit, false once the window's count is used up.
create or replace function public.check_rate_limit(p_bucket text, p_key text, p_limit integer, p_window_seconds integer)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_count integer;
begin
  insert into public.rate_limits as r (bucket, key, window_start, count)
  values (p_bucket, p_key, now(), 1)
  on conflict (bucket, key) do update set
    count = case when r.window_start < now() - make_interval(secs => p_window_seconds) then 1 else r.count + 1 end,
    window_start = case when r.window_start < now() - make_interval(secs => p_window_seconds) then now() else r.window_start end
  returning count into v_count;
  return v_count <= p_limit;
end;
$$;

revoke all on function public.check_rate_limit(text, text, integer, integer) from public, anon, authenticated;
grant execute on function public.check_rate_limit(text, text, integer, integer) to service_role;
