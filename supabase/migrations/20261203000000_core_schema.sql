-- CiteMerit core schema: workspaces, brands, scans, sources, actions and drafts.
-- Run once in Supabase: SQL Editor > New query > paste this whole file > Run.
-- Safe to read before running: it only creates new tables. It does not touch public.waitlist.
--
-- Access model
-- * Every row belongs to a workspace. Signed-in users see only workspaces they are members of.
-- * Users may edit their own setup and work (brands, competitors, prompts, actions, drafts).
-- * Scan results, costs and invites are written only by the server (service role), so nobody
--   can fake an AI answer or a bill. The public anon key gets nothing here.

create schema if not exists private;

-- ---------------------------------------------------------------------------
-- Helpers
-- ---------------------------------------------------------------------------

create or replace function private.touch_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- Workspaces and members
-- ---------------------------------------------------------------------------

create table public.workspaces (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 80),
  owner_id uuid not null references auth.users (id) on delete cascade,
  plan text not null default 'invite' check (plan in ('invite', 'starter', 'pro')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.workspace_members (
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  role text not null default 'member' check (role in ('owner', 'member')),
  created_at timestamptz not null default now(),
  primary key (workspace_id, user_id)
);

create index workspace_members_user_idx on public.workspace_members (user_id);

-- Security definer so the policies below can check membership without recursing into RLS.
-- It lives in the private schema, which the API does not expose.
create or replace function private.is_member(ws uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.workspace_members m
    where m.workspace_id = ws and m.user_id = (select auth.uid())
  );
$$;

create or replace function private.is_owner(ws uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.workspace_members m
    where m.workspace_id = ws and m.user_id = (select auth.uid()) and m.role = 'owner'
  );
$$;

revoke all on function private.is_member(uuid) from public;
revoke all on function private.is_owner(uuid) from public;
grant usage on schema private to authenticated;
grant execute on function private.is_member(uuid) to authenticated;
grant execute on function private.is_owner(uuid) to authenticated;

-- ---------------------------------------------------------------------------
-- Invite list (login allowlist, Phase 2). Server only.
-- ---------------------------------------------------------------------------

create table public.invites (
  email text primary key check (email = lower(email) and char_length(email) <= 254),
  note text check (char_length(note) <= 200),
  invited_at timestamptz not null default now(),
  accepted_at timestamptz
);

-- ---------------------------------------------------------------------------
-- Brand setup (user editable)
-- ---------------------------------------------------------------------------

create table public.brands (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 80),
  domain text not null check (char_length(domain) between 3 and 253),
  aliases text[] not null default '{}',
  summary text check (char_length(summary) <= 2000),
  category text check (char_length(category) <= 120),
  audience text check (char_length(audience) <= 500),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (workspace_id, domain),
  unique (id, workspace_id)
);

create table public.competitors (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null,
  brand_id uuid not null,
  name text not null check (char_length(name) between 1 and 80),
  domain text check (char_length(domain) <= 253),
  aliases text[] not null default '{}',
  created_at timestamptz not null default now(),
  foreign key (brand_id, workspace_id) references public.brands (id, workspace_id) on delete cascade,
  unique (brand_id, name),
  unique (id, workspace_id)
);

create table public.prompts (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null,
  brand_id uuid not null,
  text text not null check (char_length(text) between 3 and 500),
  intent text check (intent in ('discovery', 'comparison', 'alternative', 'buyer')),
  active boolean not null default true,
  created_at timestamptz not null default now(),
  foreign key (brand_id, workspace_id) references public.brands (id, workspace_id) on delete cascade,
  unique (brand_id, text),
  unique (id, workspace_id)
);

-- ---------------------------------------------------------------------------
-- Scans and results (server written)
-- ---------------------------------------------------------------------------

create table public.scans (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null,
  brand_id uuid not null,
  status text not null default 'queued' check (status in ('queued', 'running', 'done', 'failed')),
  trigger text not null default 'manual' check (trigger in ('manual', 'onboarding', 'scheduled')),
  engines text[] not null default '{}',
  runs_per_prompt smallint not null default 3 check (runs_per_prompt between 1 and 10),
  error text,
  cost_usd numeric(10, 4) not null default 0,
  created_at timestamptz not null default now(),
  started_at timestamptz,
  finished_at timestamptz,
  foreign key (brand_id, workspace_id) references public.brands (id, workspace_id) on delete cascade,
  unique (id, workspace_id)
);

create index scans_brand_created_idx on public.scans (brand_id, created_at desc);

-- One AI answer: one prompt, one engine, one run.
create table public.answers (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null,
  scan_id uuid not null,
  prompt_id uuid,
  prompt_text text not null,
  engine text not null check (engine in ('openai', 'gemini', 'perplexity', 'manual')),
  model text,
  run_index smallint not null default 1,
  answer_text text not null,
  brand_named boolean not null,
  brand_position smallint,
  input_tokens integer not null default 0,
  output_tokens integer not null default 0,
  search_calls integer not null default 0,
  cost_usd numeric(10, 4) not null default 0,
  created_at timestamptz not null default now(),
  foreign key (scan_id, workspace_id) references public.scans (id, workspace_id) on delete cascade,
  foreign key (prompt_id) references public.prompts (id) on delete set null,
  unique (scan_id, prompt_text, engine, run_index),
  unique (id, workspace_id)
);

create index answers_scan_idx on public.answers (scan_id);

-- Every brand or competitor named in an answer, with its order of appearance.
create table public.mentions (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null,
  answer_id uuid not null,
  competitor_id uuid references public.competitors (id) on delete set null,
  name text not null,
  is_brand boolean not null,
  position smallint,
  foreign key (answer_id, workspace_id) references public.answers (id, workspace_id) on delete cascade
);

create index mentions_answer_idx on public.mentions (answer_id);

-- A page an AI answer cited. One row per URL per workspace, checked for who it lists.
create table public.sources (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  url text not null check (char_length(url) <= 2048),
  host text not null,
  title text,
  brand_listed boolean,
  competitors_listed text[] not null default '{}',
  last_checked_at timestamptz,
  created_at timestamptz not null default now(),
  unique (workspace_id, url),
  unique (id, workspace_id)
);

create table public.citations (
  workspace_id uuid not null,
  answer_id uuid not null,
  source_id uuid not null,
  position smallint,
  primary key (answer_id, source_id),
  foreign key (answer_id, workspace_id) references public.answers (id, workspace_id) on delete cascade,
  foreign key (source_id, workspace_id) references public.sources (id, workspace_id) on delete cascade
);

create index citations_source_idx on public.citations (source_id);

create table public.readiness_checks (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null,
  brand_id uuid not null,
  score smallint check (score between 0 and 100),
  results jsonb not null default '[]',
  checked_at timestamptz not null default now(),
  foreign key (brand_id, workspace_id) references public.brands (id, workspace_id) on delete cascade
);

create table public.reports (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null,
  brand_id uuid not null,
  scan_id uuid,
  kind text not null check (kind in ('audit', 'weekly')),
  summary jsonb not null default '{}',
  created_at timestamptz not null default now(),
  foreign key (brand_id, workspace_id) references public.brands (id, workspace_id) on delete cascade,
  foreign key (scan_id) references public.scans (id) on delete set null
);

create table public.usage_events (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  scan_id uuid references public.scans (id) on delete set null,
  kind text not null check (kind in ('ai_answer', 'page_fetch', 'draft', 'email')),
  provider text,
  model text,
  input_tokens integer not null default 0,
  output_tokens integer not null default 0,
  search_calls integer not null default 0,
  cost_usd numeric(10, 4) not null default 0,
  created_at timestamptz not null default now()
);

create index usage_events_workspace_created_idx on public.usage_events (workspace_id, created_at desc);

-- ---------------------------------------------------------------------------
-- Work (user editable status and text)
-- ---------------------------------------------------------------------------

create table public.actions (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null,
  brand_id uuid not null,
  week_of date not null,
  title text not null check (char_length(title) between 1 and 200),
  why text not null check (char_length(why) <= 2000),
  steps text check (char_length(steps) <= 4000),
  effort text check (effort in ('small', 'medium', 'large')),
  priority smallint not null default 2 check (priority between 1 and 3),
  status text not null default 'todo' check (status in ('todo', 'doing', 'done', 'skipped')),
  source_id uuid references public.sources (id) on delete set null,
  done_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  foreign key (brand_id, workspace_id) references public.brands (id, workspace_id) on delete cascade,
  unique (id, workspace_id)
);

create index actions_brand_week_idx on public.actions (brand_id, week_of desc);

create table public.drafts (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null,
  brand_id uuid not null,
  action_id uuid,
  kind text not null check (kind in ('comparison_page', 'outreach_email', 'reply')),
  title text not null check (char_length(title) between 1 and 200),
  body text not null check (char_length(body) <= 50000),
  status text not null default 'draft' check (status in ('draft', 'sent', 'published', 'discarded')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  foreign key (brand_id, workspace_id) references public.brands (id, workspace_id) on delete cascade,
  foreign key (action_id, workspace_id) references public.actions (id, workspace_id) on delete cascade
);

create trigger workspaces_touch before update on public.workspaces
  for each row execute function private.touch_updated_at();
create trigger brands_touch before update on public.brands
  for each row execute function private.touch_updated_at();
create trigger actions_touch before update on public.actions
  for each row execute function private.touch_updated_at();
create trigger drafts_touch before update on public.drafts
  for each row execute function private.touch_updated_at();

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------

alter table public.workspaces enable row level security;
alter table public.workspace_members enable row level security;
alter table public.invites enable row level security;
alter table public.brands enable row level security;
alter table public.competitors enable row level security;
alter table public.prompts enable row level security;
alter table public.scans enable row level security;
alter table public.answers enable row level security;
alter table public.mentions enable row level security;
alter table public.sources enable row level security;
alter table public.citations enable row level security;
alter table public.readiness_checks enable row level security;
alter table public.reports enable row level security;
alter table public.usage_events enable row level security;
alter table public.actions enable row level security;
alter table public.drafts enable row level security;

-- Nothing here is for the public anon key.
revoke all on
  public.workspaces, public.workspace_members, public.invites, public.brands,
  public.competitors, public.prompts, public.scans, public.answers, public.mentions,
  public.sources, public.citations, public.readiness_checks, public.reports,
  public.usage_events, public.actions, public.drafts
from anon;

-- Signed-in users start from nothing and get only what is granted below.
revoke all on
  public.workspaces, public.workspace_members, public.invites, public.brands,
  public.competitors, public.prompts, public.scans, public.answers, public.mentions,
  public.sources, public.citations, public.readiness_checks, public.reports,
  public.usage_events, public.actions, public.drafts
from authenticated;

-- Read: members see their workspace's rows.
grant select on
  public.workspaces, public.workspace_members, public.brands, public.competitors,
  public.prompts, public.scans, public.answers, public.mentions, public.sources,
  public.citations, public.readiness_checks, public.reports, public.usage_events,
  public.actions, public.drafts
to authenticated;

create policy "members read" on public.workspaces for select to authenticated
  using ((select private.is_member(id)));
create policy "members read" on public.workspace_members for select to authenticated
  using ((select private.is_member(workspace_id)));
create policy "members read" on public.brands for select to authenticated
  using ((select private.is_member(workspace_id)));
create policy "members read" on public.competitors for select to authenticated
  using ((select private.is_member(workspace_id)));
create policy "members read" on public.prompts for select to authenticated
  using ((select private.is_member(workspace_id)));
create policy "members read" on public.scans for select to authenticated
  using ((select private.is_member(workspace_id)));
create policy "members read" on public.answers for select to authenticated
  using ((select private.is_member(workspace_id)));
create policy "members read" on public.mentions for select to authenticated
  using ((select private.is_member(workspace_id)));
create policy "members read" on public.sources for select to authenticated
  using ((select private.is_member(workspace_id)));
create policy "members read" on public.citations for select to authenticated
  using ((select private.is_member(workspace_id)));
create policy "members read" on public.readiness_checks for select to authenticated
  using ((select private.is_member(workspace_id)));
create policy "members read" on public.reports for select to authenticated
  using ((select private.is_member(workspace_id)));
create policy "members read" on public.usage_events for select to authenticated
  using ((select private.is_member(workspace_id)));
create policy "members read" on public.actions for select to authenticated
  using ((select private.is_member(workspace_id)));
create policy "members read" on public.drafts for select to authenticated
  using ((select private.is_member(workspace_id)));

-- Owners may rename their workspace. Plan and owner change only on the server.
grant update (name) on public.workspaces to authenticated;
create policy "owner renames" on public.workspaces for update to authenticated
  using ((select private.is_owner(id)))
  with check ((select private.is_owner(id)));

-- Members edit their setup.
grant insert, delete on public.brands, public.competitors, public.prompts to authenticated;
grant update (name, domain, aliases, summary, category, audience) on public.brands to authenticated;
grant update (name, domain, aliases) on public.competitors to authenticated;
grant update (text, intent, active) on public.prompts to authenticated;

create policy "members insert" on public.brands for insert to authenticated
  with check ((select private.is_member(workspace_id)));
create policy "members update" on public.brands for update to authenticated
  using ((select private.is_member(workspace_id)))
  with check ((select private.is_member(workspace_id)));
create policy "members delete" on public.brands for delete to authenticated
  using ((select private.is_member(workspace_id)));

create policy "members insert" on public.competitors for insert to authenticated
  with check ((select private.is_member(workspace_id)));
create policy "members update" on public.competitors for update to authenticated
  using ((select private.is_member(workspace_id)))
  with check ((select private.is_member(workspace_id)));
create policy "members delete" on public.competitors for delete to authenticated
  using ((select private.is_member(workspace_id)));

create policy "members insert" on public.prompts for insert to authenticated
  with check ((select private.is_member(workspace_id)));
create policy "members update" on public.prompts for update to authenticated
  using ((select private.is_member(workspace_id)))
  with check ((select private.is_member(workspace_id)));
create policy "members delete" on public.prompts for delete to authenticated
  using ((select private.is_member(workspace_id)));

-- Members move their actions along and edit or discard drafts. Creating them is the server's job.
grant update (status, done_at) on public.actions to authenticated;
grant update (title, body, status) on public.drafts to authenticated;

create policy "members update" on public.actions for update to authenticated
  using ((select private.is_member(workspace_id)))
  with check ((select private.is_member(workspace_id)));
create policy "members update" on public.drafts for update to authenticated
  using ((select private.is_member(workspace_id)))
  with check ((select private.is_member(workspace_id)));
