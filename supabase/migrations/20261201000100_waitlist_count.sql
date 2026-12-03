-- Run once in Supabase: SQL Editor > New query > paste > Run
-- Returns only how many people joined. The public key still cannot read any row.
-- Test signups using @example.com are not counted.
create or replace function public.waitlist_count()
returns integer
language sql
stable
security definer
set search_path = ''
as $$
  select count(*)::integer
  from public.waitlist
  where email not like '%@example.com';
$$;

revoke all on function public.waitlist_count() from public;
grant execute on function public.waitlist_count() to anon;
