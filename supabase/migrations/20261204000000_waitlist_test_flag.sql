-- Team and test signups stay on the waitlist (so the welcome email can be tested end to end)
-- but never count towards the public "founders waiting" number.

alter table public.waitlist add column if not exists is_test boolean not null default false;

-- The public key may fill in only what the form sends, so nobody can mark themselves as a test.
revoke insert on public.waitlist from anon;
grant insert (email, product_url, problem) on public.waitlist to anon;

create or replace function public.waitlist_count()
returns integer
language sql
stable
security definer
set search_path = ''
as $$
  select count(*)::integer
  from public.waitlist
  where not is_test
    and email not like '%@example.com';
$$;
