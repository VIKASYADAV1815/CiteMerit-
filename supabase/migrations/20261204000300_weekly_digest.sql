-- Weekly scan and email: an opt-out per workspace, and at most one weekly report per brand and week.

alter table public.workspaces
  add column if not exists weekly_email boolean not null default true;

-- Owners may switch the weekly email off (or on) from Settings
grant update (name, weekly_email) on public.workspaces to authenticated;

alter table public.reports
  add column if not exists week_of date,
  add column if not exists emailed_at timestamptz;

create unique index if not exists reports_one_per_week_idx
  on public.reports (brand_id, kind, week_of)
  where week_of is not null;
