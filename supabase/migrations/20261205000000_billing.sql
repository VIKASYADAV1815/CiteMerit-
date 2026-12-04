-- Payments (Dodo Payments). The webhook writes with the server key; members can only read.

-- 'none' = no active plan: the dashboard opens but scans and new websites are blocked
alter table public.workspaces drop constraint if exists workspaces_plan_check;
alter table public.workspaces
  add constraint workspaces_plan_check check (plan in ('none', 'invite', 'starter', 'pro'));

create table if not exists public.subscriptions (
  workspace_id uuid primary key references public.workspaces (id) on delete cascade,
  provider text not null default 'dodo',
  customer_id text,
  subscription_id text unique,
  product_id text,
  plan text check (plan in ('starter', 'pro')),
  status text not null,
  next_billing_date timestamptz,
  cancel_at_period_end boolean not null default false,
  updated_at timestamptz not null default now()
);

-- Webhook ids already handled, so a retried delivery is not applied twice
create table if not exists public.billing_events (
  id text primary key,
  type text not null,
  received_at timestamptz not null default now()
);

alter table public.subscriptions enable row level security;
alter table public.billing_events enable row level security;

revoke all on public.subscriptions, public.billing_events from anon, authenticated;
grant select on public.subscriptions to authenticated;

drop policy if exists "members read" on public.subscriptions;
create policy "members read" on public.subscriptions for select to authenticated
  using (private.is_member(workspace_id));
