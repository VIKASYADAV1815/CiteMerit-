import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { checkReadiness, type ReadinessResult } from "./check";

/* Runs the check for a brand and stores it. Writes use the server client: readiness results
   are server-written, like scan results. */
export async function runAndSaveReadiness(
  admin: SupabaseClient,
  brand: { id: string; workspaceId: string; domain: string }
): Promise<ReadinessResult & { checkedAt: string }> {
  const result = await checkReadiness(brand.domain);
  const checkedAt = new Date().toISOString();
  const { error } = await admin.from("readiness_checks").insert({
    workspace_id: brand.workspaceId,
    brand_id: brand.id,
    score: result.score,
    results: { checkedUrl: result.checkedUrl, items: result.items },
    checked_at: checkedAt,
  });
  if (error) throw new Error(`save readiness: ${error.message}`);
  return { ...result, checkedAt };
}
