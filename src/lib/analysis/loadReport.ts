import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { summarizeScan, type ScanSummary } from "./summary";

/* Loads one brand's report with the signed-in user's client, so Row Level Security limits it
   to their own workspace. Uses the given scan, or the latest finished one. */

export interface BrandReport {
  brand: { id: string; name: string; domain: string };
  scan: { id: string; status: string; createdAt: string; finishedAt: string | null; error: string | null } | null;
  summary: ScanSummary | null;
}

function rows<T>(label: string, result: { data: T[] | null; error: { message: string } | null }): T[] {
  if (result.error) throw new Error(`${label}: ${result.error.message}`);
  return result.data ?? [];
}

export async function loadBrandReport(db: SupabaseClient, brandId: string, scanId?: string): Promise<BrandReport | null> {
  const { data: brand } = await db.from("brands").select("id, name, domain").eq("id", brandId).maybeSingle();
  if (!brand) return null;

  let scanQuery = db
    .from("scans")
    .select("id, status, created_at, finished_at, error")
    .eq("brand_id", brandId)
    .order("created_at", { ascending: false })
    .limit(1);
  scanQuery = scanId ? scanQuery.eq("id", scanId) : scanQuery.in("status", ["done", "failed"]);
  const { data: scan } = await scanQuery.maybeSingle();
  if (!scan) return { brand, scan: null, summary: null };

  const answers = rows(
    "answers",
    await db.from("answers").select("id, engine, prompt_text, brand_named, brand_position").eq("scan_id", scan.id)
  );
  const ids = answers.map((a) => a.id);
  const [mentions, citations] = ids.length
    ? await Promise.all([
        db.from("mentions").select("answer_id, name, is_brand").in("answer_id", ids),
        db.from("citations").select("answer_id, source_id").in("answer_id", ids),
      ])
    : [{ data: [], error: null }, { data: [], error: null }];
  const mentionRows = rows("mentions", mentions);
  const citationRows = rows("citations", citations);
  const sourceIds = [...new Set(citationRows.map((c) => c.source_id))];
  const sources = sourceIds.length
    ? rows(
        "sources",
        await db
          .from("sources")
          .select("id, url, resolved_url, host, title, brand_listed, competitors_listed, last_checked_at, check_error")
          .in("id", sourceIds)
      )
    : [];

  return {
    brand,
    scan: { id: scan.id, status: scan.status, createdAt: scan.created_at, finishedAt: scan.finished_at, error: scan.error },
    summary: summarizeScan({
      brandName: brand.name,
      answers: answers.map((a) => ({ id: a.id, engine: a.engine, promptText: a.prompt_text, brandNamed: a.brand_named, brandPosition: a.brand_position })),
      mentions: mentionRows.map((m) => ({ answerId: m.answer_id, name: m.name, isBrand: m.is_brand })),
      citations: citationRows.map((c) => ({ answerId: c.answer_id, sourceId: c.source_id })),
      sources: sources.map((s) => ({
        id: s.id,
        url: s.url,
        resolvedUrl: s.resolved_url,
        host: s.host,
        title: s.title,
        brandListed: s.brand_listed,
        competitorsListed: s.competitors_listed ?? [],
        lastCheckedAt: s.last_checked_at,
        checkError: s.check_error,
      })),
    }),
  };
}
