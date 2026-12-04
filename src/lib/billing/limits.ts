import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { limitsForPlan } from "./plans";

export interface WorkspaceUsage {
  plan: string | null;
  brands: number;
  scansThisMonth: number;
}

function monthStartIso(now = new Date()): string {
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1)).toISOString();
}

export async function loadWorkspaceUsage(db: SupabaseClient, workspaceId: string, now = new Date()): Promise<WorkspaceUsage> {
  const [workspace, brands, scans] = await Promise.all([
    db.from("workspaces").select("plan").eq("id", workspaceId).maybeSingle(),
    db.from("brands").select("id", { count: "exact", head: true }).eq("workspace_id", workspaceId),
    db.from("scans").select("id", { count: "exact", head: true }).eq("workspace_id", workspaceId).gte("created_at", monthStartIso(now)),
  ]);
  return { plan: workspace.data?.plan ?? null, brands: brands.count ?? 0, scansThisMonth: scans.count ?? 0 };
}

export interface LimitCheck {
  ok: boolean;
  reason?: string;
}

/* Checked before a workspace's first website is created, or any beyond its plan's limit */
export function checkNewBrand(usage: WorkspaceUsage): LimitCheck {
  const limits = limitsForPlan(usage.plan);
  if (usage.brands < limits.brands) return { ok: true };
  return { ok: false, reason: `Your plan allows ${limits.brands} website${limits.brands === 1 ? "" : "s"}. Pick a plan to add another.` };
}

/* Checked whenever buyer questions are saved, so a plan downgrade is enforced the next time too */
export function checkPromptCount(usage: WorkspaceUsage, count: number): LimitCheck {
  const limits = limitsForPlan(usage.plan);
  if (count <= limits.prompts) return { ok: true };
  return { ok: false, reason: `Your plan allows ${limits.prompts} buyer questions. Remove some, or pick a bigger plan.` };
}

/* Checked before starting a scan: manual, onboarding, or the Monday scheduled one */
export function checkScan(usage: WorkspaceUsage): LimitCheck {
  const limits = limitsForPlan(usage.plan);
  if (usage.scansThisMonth < limits.scansPerMonth) return { ok: true };
  return {
    ok: false,
    reason: limits.scansPerMonth === 0 ? "Pick a plan to run scans." : `Your plan allows ${limits.scansPerMonth} scans a month. Pick a bigger plan for more.`,
  };
}
