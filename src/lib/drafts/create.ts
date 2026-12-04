import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { polishDraft } from "./ai";
import { comparisonPage, outreachEmail, reply, type BrandFacts, type Draft, type DraftKind } from "./templates";

/*
 * Creates a draft for a brand. Reads go through the user's client (RLS keeps them to their own
 * workspace); the insert uses the server client because drafts are created by the server.
 */

export interface DraftRequest {
  kind: DraftKind;
  actionId?: string;
  sourceId?: string;
  rival?: string;
}

export class DraftError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
  }
}

const UUID = /^[0-9a-f-]{36}$/i;

export function parseDraftRequest(raw: unknown): DraftRequest | null {
  const data = (raw ?? {}) as Record<string, unknown>;
  const kind = (["comparison_page", "outreach_email", "reply"] as const).find((k) => k === data.kind);
  if (!kind) return null;
  const id = (v: unknown) => (typeof v === "string" && UUID.test(v) ? v : undefined);
  const rival = typeof data.rival === "string" ? data.rival.trim().slice(0, 80) : undefined;
  return { kind, actionId: id(data.actionId), sourceId: id(data.sourceId), rival: rival || undefined };
}

export function withChecklist(draft: Draft): string {
  return `${draft.body}\n\n---\nBefore you send or publish:\n${draft.checklist.map((c) => `- ${c}`).join("\n")}`;
}

export async function createDraft(
  db: SupabaseClient,
  admin: SupabaseClient,
  brandId: string,
  request: DraftRequest,
  ai: { key?: string; model?: string } = { key: process.env.OPENAI_API_KEY, model: process.env.OPENAI_MODEL }
) {
  const { data: brand } = await db
    .from("brands")
    .select("id, workspace_id, name, domain, summary, category, audience")
    .eq("id", brandId)
    .maybeSingle();
  if (!brand) throw new DraftError("Brand not found.", 404);
  const facts: BrandFacts = {
    name: brand.name,
    domain: brand.domain,
    summary: brand.summary ?? "",
    category: brand.category ?? "",
    audience: brand.audience ?? "",
  };

  let sourceId = request.sourceId;
  let actionId: string | null = null;
  if (request.actionId) {
    const { data: action } = await db.from("actions").select("id, source_id, brand_id").eq("id", request.actionId).maybeSingle();
    if (!action || action.brand_id !== brandId) throw new DraftError("Action not found.", 404);
    actionId = action.id;
    sourceId = sourceId ?? action.source_id ?? undefined;
  }

  let draft: Draft;
  if (request.kind === "comparison_page") {
    const { data: rivals } = await db.from("competitors").select("name, domain").eq("brand_id", brandId);
    const rival = (rivals ?? []).find((r) => r.name.toLowerCase() === (request.rival ?? "").toLowerCase());
    if (!rival) throw new DraftError("Pick one of your competitors for the comparison.", 400);
    draft = comparisonPage(facts, { name: rival.name, domain: rival.domain ?? "" });
  } else {
    if (!sourceId) throw new DraftError("Pick the page this is about.", 400);
    const { data: source } = await db
      .from("sources")
      .select("id, url, resolved_url, host, title, competitors_listed, workspace_id")
      .eq("id", sourceId)
      .maybeSingle();
    if (!source || source.workspace_id !== brand.workspace_id) throw new DraftError("Page not found.", 404);
    const page = { url: source.resolved_url ?? source.url, host: source.host, title: source.title, rivalsListed: source.competitors_listed ?? [] };
    draft = request.kind === "outreach_email" ? outreachEmail(facts, page) : reply(facts, page);
  }

  if (ai.key && ai.model) {
    try {
      draft = await polishDraft(draft, { brand: facts }, { key: ai.key, model: ai.model });
    } catch (error) {
      console.error("draft polish failed, using template", error instanceof Error ? error.message : error);
    }
  }

  const { data, error } = await admin
    .from("drafts")
    .insert({
      workspace_id: brand.workspace_id,
      brand_id: brandId,
      action_id: actionId,
      kind: draft.kind,
      title: draft.title.slice(0, 200),
      body: withChecklist(draft).slice(0, 50_000),
    })
    .select("id, kind, title, body, status, action_id, created_at, updated_at")
    .single();
  if (error) throw new Error(`save draft: ${error.message}`);
  return data;
}
