-- Scan work queue. A scan is split into one task per (prompt, engine, run). A worker claims
-- tasks in small batches, so long scans survive serverless time limits and retries.

create table public.scan_tasks (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null,
  scan_id uuid not null,
  prompt_id uuid references public.prompts (id) on delete set null,
  prompt_text text not null,
  engine text not null check (engine in ('openai', 'gemini', 'perplexity')),
  run_index smallint not null default 1,
  status text not null default 'queued' check (status in ('queued', 'running', 'done', 'failed')),
  attempts smallint not null default 0,
  last_error text,
  locked_at timestamptz,
  created_at timestamptz not null default now(),
  finished_at timestamptz,
  foreign key (scan_id, workspace_id) references public.scans (id, workspace_id) on delete cascade,
  unique (scan_id, prompt_text, engine, run_index)
);

create index scan_tasks_queue_idx on public.scan_tasks (status, created_at);
create index scan_tasks_scan_idx on public.scan_tasks (scan_id);

alter table public.scan_tasks enable row level security;
revoke all on public.scan_tasks from anon, authenticated;

-- Members may watch progress. Only the server writes.
grant select on public.scan_tasks to authenticated;
create policy "members read" on public.scan_tasks for select to authenticated
  using ((select private.is_member(workspace_id)));

-- Claims up to max_tasks queued tasks for one worker. Tasks stuck in "running" for more than
-- 5 minutes (a crashed worker) are picked up again. SKIP LOCKED keeps two workers apart.
create or replace function public.claim_scan_tasks(max_tasks integer)
returns setof public.scan_tasks
language sql
security definer
set search_path = ''
as $$
  update public.scan_tasks t
  set status = 'running', attempts = t.attempts + 1, locked_at = now()
  where t.id in (
    select q.id from public.scan_tasks q
    where q.status = 'queued'
       or (q.status = 'running' and q.locked_at < now() - interval '5 minutes')
    order by q.created_at
    limit greatest(1, least(max_tasks, 50))
    for update skip locked
  )
  returning t.*;
$$;

revoke all on function public.claim_scan_tasks(integer) from public, anon, authenticated;
grant execute on function public.claim_scan_tasks(integer) to service_role;
