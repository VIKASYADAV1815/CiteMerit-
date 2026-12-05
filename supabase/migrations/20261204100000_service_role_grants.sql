-- Critical fix: service_role had no table grants at all on this project (every admin-client
-- query, e.g. invites, workspaces, scans, waitlist, failed with "permission denied"). Supabase
-- normally bootstraps this automatically; this project's setup missed it. service_role already
-- bypasses RLS (bypassrls), so granting it full access here only restores the normal, intended
-- behaviour, and does not loosen anything a real user (anon/authenticated) can reach.

grant usage on schema public to service_role;
grant all privileges on all tables in schema public to service_role;
grant all privileges on all sequences in schema public to service_role;
grant all privileges on all functions in schema public to service_role;

-- So a future table/sequence/function in this schema gets the same access without another fix.
alter default privileges in schema public grant all privileges on tables to service_role;
alter default privileges in schema public grant all privileges on sequences to service_role;
alter default privileges in schema public grant all privileges on functions to service_role;
