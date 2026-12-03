-- Tighten the waitlist table to exactly what the website needs.
-- Supabase's default privileges also gave the anon and authenticated roles TRUNCATE,
-- REFERENCES, TRIGGER and more on public.waitlist. Row Level Security does not cover
-- TRUNCATE, so keep only INSERT for anon (the signup form) and nothing for authenticated.
-- The count still works through public.waitlist_count(), which runs as its owner.

revoke all on public.waitlist from anon, authenticated;
grant insert on public.waitlist to anon;
