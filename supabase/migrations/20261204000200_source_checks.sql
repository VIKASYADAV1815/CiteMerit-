-- Source gap checks: each cited page is opened to see whether it lists the brand and its rivals.

alter table public.sources
  add column if not exists resolved_url text check (char_length(resolved_url) <= 2048),
  add column if not exists check_error text check (char_length(check_error) <= 300),
  add column if not exists checking_at timestamptz;

create index if not exists sources_check_queue_idx on public.sources (last_checked_at nulls first, created_at);

-- Claims pages that were never checked or were checked more than 7 days ago. A claim older than
-- 5 minutes (a crashed worker) is claimed again. Server only.
create or replace function public.claim_sources(max_sources integer)
returns table (id uuid, workspace_id uuid, url text)
language sql
security definer
set search_path = ''
as $$
  update public.sources s
  set checking_at = now()
  where s.id in (
    select q.id from public.sources q
    where (q.last_checked_at is null or q.last_checked_at < now() - interval '7 days')
      and (q.checking_at is null or q.checking_at < now() - interval '5 minutes')
    order by q.last_checked_at nulls first, q.created_at
    limit greatest(1, least(max_sources, 20))
    for update skip locked
  )
  returning s.id, s.workspace_id, s.url;
$$;

revoke all on function public.claim_sources(integer) from public, anon, authenticated;
grant execute on function public.claim_sources(integer) to service_role;
