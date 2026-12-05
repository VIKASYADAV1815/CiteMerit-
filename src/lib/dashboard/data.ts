import "server-only";
import { ensureWeeklyActions, type ActionRow } from "@/lib/actions/weekly";
import { loadBrandReport, type BrandReport } from "@/lib/analysis/loadReport";
import type { ReadinessItem } from "@/lib/readiness/check";
import { createAdminClient, createAuthClient } from "@/lib/supabase/server";
import { buildTrend, type Trend } from "@/lib/weekly/trend";
import { limitsForPlan, type Plan } from "@/lib/billing/plans";

/*
 * Everything the dashboard pages read. All reads use the signed-in user's client, so Row Level
 * Security keeps them to their own workspace. Only the weekly plan is created with the server
 * client, the same way the actions API does it.
 */

export interface DashboardBrand {
  id: string;
  workspaceId: string;
  name: string;
  domain: string;
  summary: string | null;
  category: string | null;
  audience: string | null;
}

export type DashboardContext =
  | { state: "not_configured" }
  | { state: "signed_out" }
  | { state: "ready"; email: string; workspaceName: string | null; brand: DashboardBrand | null };

export async function getDashboardContext(): Promise<DashboardContext> {
  let db;
  try {
    db = await createAuthClient();
  } catch {
    return { state: "not_configured" };
  }
  const { data } = await db.auth.getUser();
  if (!data.user) return { state: "signed_out" };

  const { data: member } = await db
    .from("workspace_members")
    .select("workspace_id, workspaces(name)")
    .eq("user_id", data.user.id)
    .order("created_at")
    .limit(1)
    .maybeSingle();
  const workspaceName = (member?.workspaces as { name?: string } | null)?.name ?? null;

  const { data: brand } = member
    ? await db
        .from("brands")
        .select("id, workspace_id, name, domain, summary, category, audience")
        .eq("workspace_id", member.workspace_id)
        .order("created_at")
        .limit(1)
        .maybeSingle()
    : { data: null };

  return {
    state: "ready",
    email: data.user.email ?? "",
    workspaceName,
    brand: brand
      ? {
          id: brand.id,
          workspaceId: brand.workspace_id,
          name: brand.name,
          domain: brand.domain,
          summary: brand.summary,
          category: brand.category,
          audience: brand.audience,
        }
      : null,
  };
}

export interface ScanStatus {
  id: string;
  status: string;
  createdAt: string;
  finishedAt: string | null;
  error: string | null;
  tasks: { queued: number; running: number; done: number; failed: number };
}

export async function loadLatestScan(brandId: string): Promise<ScanStatus | null> {
  const db = await createAuthClient();
  const { data: scan } = await db
    .from("scans")
    .select("id, status, created_at, finished_at, error")
    .eq("brand_id", brandId)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (!scan) return null;
  const { data: tasks } = await db.from("scan_tasks").select("status").eq("scan_id", scan.id);
  const counts = { queued: 0, running: 0, done: 0, failed: 0 };
  for (const t of tasks ?? []) counts[t.status as keyof typeof counts] += 1;
  return { id: scan.id, status: scan.status, createdAt: scan.created_at, finishedAt: scan.finished_at, error: scan.error, tasks: counts };
}

export async function loadReport(brandId: string): Promise<BrandReport | null> {
  return loadBrandReport(await createAuthClient(), brandId);
}

export interface ReadinessSnapshot {
  score: number | null;
  previousScore: number | null;
  checkedAt: string;
  items: ReadinessItem[];
}

export async function loadReadiness(brandId: string): Promise<ReadinessSnapshot | null> {
  const db = await createAuthClient();
  const { data } = await db
    .from("readiness_checks")
    .select("score, results, checked_at")
    .eq("brand_id", brandId)
    .order("checked_at", { ascending: false })
    .limit(2);
  const [latest, previous] = data ?? [];
  if (!latest) return null;
  return {
    score: latest.score,
    previousScore: previous?.score ?? null,
    checkedAt: latest.checked_at,
    items: ((latest.results as { items?: ReadinessItem[] } | null)?.items ?? []) as ReadinessItem[],
  };
}

/* The last 12 finished scans and the actions marked done since, for the trend chart.
   Counts per scan use head requests, so no answer rows are downloaded. */
export async function loadTrend(brandId: string): Promise<Trend | null> {
  const db = await createAuthClient();
  const { data: scans } = await db
    .from("scans")
    .select("id, created_at, finished_at")
    .eq("brand_id", brandId)
    .eq("status", "done")
    .order("created_at", { ascending: false })
    .limit(12);
  if (!scans?.length) return null;

  /* One query for every scan's answers (not one pair of count queries per scan — that was up
     to 24 separate round trips competing for the same connection pool slots). */
  const { data: answerRows } = await db
    .from("answers")
    .select("scan_id, brand_named")
    .in(
      "scan_id",
      scans.map((s) => s.id)
    );
  const counts = new Map<string, { answers: number; named: number }>();
  for (const row of answerRows ?? []) {
    const bucket = counts.get(row.scan_id) ?? { answers: 0, named: 0 };
    bucket.answers += 1;
    if (row.brand_named) bucket.named += 1;
    counts.set(row.scan_id, bucket);
  }
  const counted = scans.map((scan) => {
    const bucket = counts.get(scan.id) ?? { answers: 0, named: 0 };
    return { id: scan.id, at: scan.finished_at ?? scan.created_at, answers: bucket.answers, named: bucket.named };
  });
  const oldest = scans[scans.length - 1].created_at;
  const { data: done } = await db
    .from("actions")
    .select("title, done_at")
    .eq("brand_id", brandId)
    .eq("status", "done")
    .gte("done_at", oldest)
    .order("done_at");
  return buildTrend(counted, (done ?? []).map((a) => ({ title: a.title, doneAt: a.done_at })));
}

export interface BillingInfo {
  plan: string | null;
  limits: Plan["limits"];
  nextBillingDate: string | null;
  cancelAtPeriodEnd: boolean;
  hasCustomer: boolean;
}

export async function loadBilling(workspaceId: string): Promise<BillingInfo> {
  const db = await createAuthClient();
  const [{ data: workspace }, { data: sub }] = await Promise.all([
    db.from("workspaces").select("plan").eq("id", workspaceId).maybeSingle(),
    db.from("subscriptions").select("customer_id, next_billing_date, cancel_at_period_end").eq("workspace_id", workspaceId).maybeSingle(),
  ]);
  return {
    plan: workspace?.plan ?? null,
    limits: limitsForPlan(workspace?.plan),
    nextBillingDate: sub?.next_billing_date ?? null,
    cancelAtPeriodEnd: sub?.cancel_at_period_end ?? false,
    hasCustomer: !!sub?.customer_id,
  };
}

/* Whether the Monday email is on for this workspace (on by default) */
export async function loadWeeklyEmail(workspaceId: string): Promise<boolean> {
  const db = await createAuthClient();
  const { data } = await db.from("workspaces").select("weekly_email").eq("id", workspaceId).maybeSingle();
  return data?.weekly_email !== false;
}

export async function loadWeeklyActions(brand: DashboardBrand): Promise<ActionRow[]> {
  try {
    return await ensureWeeklyActions(createAdminClient(), { id: brand.id, workspaceId: brand.workspaceId, name: brand.name });
  } catch (error) {
    console.error("weekly actions failed", error instanceof Error ? error.message : error);
    return [];
  }
}

export interface AnswerView {
  id: string;
  engine: string;
  model: string | null;
  prompt: string;
  runIndex: number;
  named: boolean;
  position: number | null;
  text: string;
}

export async function loadAnswers(scanId: string): Promise<AnswerView[]> {
  const db = await createAuthClient();
  const { data } = await db
    .from("answers")
    .select("id, engine, model, prompt_text, run_index, brand_named, brand_position, answer_text")
    .eq("scan_id", scanId)
    .order("prompt_text")
    .order("engine")
    .order("run_index")
    .limit(200);
  return (data ?? []).map((a) => ({
    id: a.id,
    engine: a.engine,
    model: a.model,
    prompt: a.prompt_text,
    runIndex: a.run_index,
    named: a.brand_named,
    position: a.brand_position,
    text: a.answer_text,
  }));
}

export interface DraftView {
  id: string;
  kind: string;
  title: string;
  body: string;
  status: string;
  updatedAt: string;
}

export async function loadDrafts(brandId: string): Promise<DraftView[]> {
  const db = await createAuthClient();
  const { data } = await db
    .from("drafts")
    .select("id, kind, title, body, status, updated_at")
    .eq("brand_id", brandId)
    .neq("status", "discarded")
    .order("updated_at", { ascending: false })
    .limit(100);
  return (data ?? []).map((d) => ({ id: d.id, kind: d.kind, title: d.title, body: d.body, status: d.status, updatedAt: d.updated_at }));
}

export async function loadSetup(brandId: string) {
  const db = await createAuthClient();
  const [competitors, prompts] = await Promise.all([
    db.from("competitors").select("id, name, domain").eq("brand_id", brandId).order("created_at"),
    db.from("prompts").select("id, text, intent, active").eq("brand_id", brandId).order("created_at"),
  ]);
  return { competitors: competitors.data ?? [], prompts: prompts.data ?? [] };
}
