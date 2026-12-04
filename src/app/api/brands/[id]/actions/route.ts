import type { NextRequest } from "next/server";
import { ensureWeeklyActions } from "@/lib/actions/weekly";
import { createAdminClient, createAuthClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

const UUID = /^[0-9a-f-]{36}$/i;

async function handle(request: NextRequest, params: Promise<{ id: string }>, topUp: boolean) {
  const { id } = await params;
  if (!UUID.test(id)) return Response.json({ error: "Not found." }, { status: 404 });
  try {
    const db = await createAuthClient();
    const { data } = await db.auth.getUser();
    if (!data.user) return Response.json({ error: "Sign in first." }, { status: 401 });
    /* RLS: only a member of the brand's workspace gets the row */
    const { data: brand } = await db.from("brands").select("id, workspace_id, name").eq("id", id).maybeSingle();
    if (!brand) return Response.json({ error: "Not found." }, { status: 404 });

    const actions = await ensureWeeklyActions(createAdminClient(), { id: brand.id, workspaceId: brand.workspace_id, name: brand.name }, { topUp });
    return Response.json(
      { actions, done: actions.filter((a) => a.status === "done").length },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    console.error("weekly actions failed", error instanceof Error ? error.message : error);
    return Response.json({ error: "Could not load this week's plan." }, { status: 500 });
  }
}

/* This week's top actions; the plan is created on first visit of the week */
export function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  return handle(request, params, false);
}

/* Adds new suggestions until 3 are open again (after some were done or skipped) */
export function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  return handle(request, params, true);
}
