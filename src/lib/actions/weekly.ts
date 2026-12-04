import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { loadBrandReport } from "@/lib/analysis/loadReport";
import type { ReadinessItem } from "@/lib/readiness/check";
import { planWeek, weekOf } from "./plan";

/* Creates this week's plan once per brand and week, from the latest scan and readiness check.
   Uses the server client: actions are written by the server; members only change their status. */

export interface ActionRow {
  id: string;
  week_of: string;
  title: string;
  why: string;
  steps: string | null;
  effort: string | null;
  priority: number;
  status: string;
  source_id: string | null;
  done_at: string | null;
}

const COLUMNS = "id, week_of, title, why, steps, effort, priority, status, source_id, done_at";

export async function ensureWeeklyActions(
  admin: SupabaseClient,
  brand: { id: string; workspaceId: string; name: string },
  { now = new Date(), topUp = false }: { now?: Date; topUp?: boolean } = {}
): Promise<ActionRow[]> {
  const week = weekOf(now);
  const thisWeek = async () => {
    const { data, error } = await admin.from("actions").select(COLUMNS).eq("brand_id", brand.id).eq("week_of", week).order("priority").order("created_at");
    if (error) throw new Error(`load actions: ${error.message}`);
    return (data ?? []) as ActionRow[];
  };

  const existing = await thisWeek();
  const open = existing.filter((a) => a.status === "todo" || a.status === "doing").length;
  const want = existing.length === 0 ? 3 : topUp ? 3 - open : 0;
  if (want <= 0) return existing;

  const since = new Date(now.getTime() - 56 * 86_400_000).toISOString().slice(0, 10);
  const { data: recent, error: recentError } = await admin.from("actions").select("title").eq("brand_id", brand.id).gte("week_of", since);
  if (recentError) throw new Error(`recent actions: ${recentError.message}`);

  const report = await loadBrandReport(admin, brand.id);
  const { data: readiness } = await admin
    .from("readiness_checks")
    .select("results")
    .eq("brand_id", brand.id)
    .order("checked_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  const items = ((readiness?.results as { items?: ReadinessItem[] } | null)?.items ?? null) as ReadinessItem[] | null;

  const plan = planWeek({
    brandName: brand.name,
    summary: report?.summary ?? null,
    readiness: items,
    recentTitles: (recent ?? []).map((r) => r.title as string),
    limit: want,
  });
  if (plan.length === 0) return existing;

  const { error } = await admin.from("actions").insert(
    plan.map((a) => ({
      workspace_id: brand.workspaceId,
      brand_id: brand.id,
      week_of: week,
      title: a.title.slice(0, 200),
      why: a.why.slice(0, 2000),
      steps: a.steps.slice(0, 4000),
      effort: a.effort,
      priority: a.priority,
      source_id: a.sourceId,
    }))
  );
  if (error) throw new Error(`save actions: ${error.message}`);
  return thisWeek();
}
