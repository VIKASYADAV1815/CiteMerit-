import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { SourceRepo, SourceToCheck } from "./checkSources";

/* Source checks on Supabase with the server key. A page is checked against every brand and
   competitor in its workspace (usually one brand). */
export function supabaseSourceRepo(db: SupabaseClient): SourceRepo {
  return {
    async claimSources(limit) {
      const { data, error } = await db.rpc("claim_sources", { max_sources: limit });
      if (error) throw new Error(`claim sources: ${error.message}`);
      const rows = (data ?? []) as { id: string; workspace_id: string; url: string }[];
      if (rows.length === 0) return [];

      const workspaces = [...new Set(rows.map((r) => r.workspace_id))];
      const [brands, competitors] = await Promise.all([
        db.from("brands").select("workspace_id, name, domain, aliases").in("workspace_id", workspaces),
        db.from("competitors").select("workspace_id, name, aliases").in("workspace_id", workspaces),
      ]);
      if (brands.error || competitors.error) throw new Error(`source names: ${(brands.error ?? competitors.error)?.message}`);

      return rows.map(
        (row): SourceToCheck => ({
          id: row.id,
          url: row.url,
          brands: (brands.data ?? [])
            .filter((b) => b.workspace_id === row.workspace_id)
            .map((b) => ({ name: b.name, aliases: [b.domain, ...(b.aliases ?? [])] })),
          competitors: (competitors.data ?? [])
            .filter((c) => c.workspace_id === row.workspace_id)
            .map((c) => ({ name: c.name, aliases: c.aliases ?? [] })),
        })
      );
    },

    async saveCheck(id, check) {
      const update: Record<string, unknown> = {
        resolved_url: check.resolvedUrl,
        brand_listed: check.brandListed,
        competitors_listed: check.competitorsListed,
        check_error: check.error,
        last_checked_at: new Date().toISOString(),
        checking_at: null,
      };
      if (check.title) update.title = check.title.slice(0, 300);
      const { error } = await db.from("sources").update(update).eq("id", id);
      if (error) throw new Error(`save source check: ${error.message}`);
    },
  };
}
