import type { NextRequest } from "next/server";
import { createDraft, DraftError, parseDraftRequest } from "@/lib/drafts/create";
import { createAdminClient, createAuthClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const UUID = /^[0-9a-f-]{36}$/i;

/* The brand's drafts, newest first (members only, RLS) */
export async function GET(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!UUID.test(id)) return Response.json({ error: "Not found." }, { status: 404 });
  try {
    const db = await createAuthClient();
    const { data: userData } = await db.auth.getUser();
    if (!userData.user) return Response.json({ error: "Sign in first." }, { status: 401 });
    const { data, error } = await db
      .from("drafts")
      .select("id, kind, title, body, status, action_id, created_at, updated_at")
      .eq("brand_id", id)
      .neq("status", "discarded")
      .order("updated_at", { ascending: false })
      .limit(100);
    if (error) throw new Error(error.message);
    return Response.json({ drafts: data ?? [] }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("list drafts failed", error instanceof Error ? error.message : error);
    return Response.json({ error: "Could not load drafts." }, { status: 500 });
  }
}

/* Creates a draft. Body: { kind: "comparison_page" | "outreach_email" | "reply", actionId?, sourceId?, rival? } */
export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!UUID.test(id)) return Response.json({ error: "Not found." }, { status: 404 });
  const draftRequest = parseDraftRequest(await request.json().catch(() => null));
  if (!draftRequest) return Response.json({ error: "kind must be comparison_page, outreach_email or reply." }, { status: 400 });

  try {
    const db = await createAuthClient();
    const { data: userData } = await db.auth.getUser();
    if (!userData.user) return Response.json({ error: "Sign in first." }, { status: 401 });

    /* A small limit, since drafts can use the AI */
    const { count } = await db
      .from("drafts")
      .select("id", { count: "exact", head: true })
      .eq("brand_id", id)
      .gte("created_at", new Date(Date.now() - 3_600_000).toISOString());
    if ((count ?? 0) >= 20) return Response.json({ error: "Twenty drafts an hour is the limit. Try again later." }, { status: 429 });

    const draft = await createDraft(db, createAdminClient(), id, draftRequest);
    return Response.json(draft, { status: 201 });
  } catch (error) {
    if (error instanceof DraftError) return Response.json({ error: error.message }, { status: error.status });
    console.error("create draft failed", error instanceof Error ? error.message : error);
    return Response.json({ error: "Could not create the draft." }, { status: 500 });
  }
}
