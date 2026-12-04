import type { NextRequest } from "next/server";
import { createAuthClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

const UUID = /^[0-9a-f-]{36}$/i;
const STATUSES = ["todo", "doing", "done", "skipped"] as const;

/* Moves an action along. Body: { status }. RLS lets members change only status and done_at. */
export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = (await request.json().catch(() => null)) as { status?: unknown } | null;
  const status = STATUSES.find((s) => s === body?.status);
  if (!UUID.test(id)) return Response.json({ error: "Not found." }, { status: 404 });
  if (!status) return Response.json({ error: `status must be one of ${STATUSES.join(", ")}.` }, { status: 400 });

  try {
    const db = await createAuthClient();
    const { data: userData } = await db.auth.getUser();
    if (!userData.user) return Response.json({ error: "Sign in first." }, { status: 401 });

    const { data, error } = await db
      .from("actions")
      .update({ status, done_at: status === "done" ? new Date().toISOString() : null })
      .eq("id", id)
      .select("id, status, done_at")
      .maybeSingle();
    if (error) throw new Error(error.message);
    if (!data) return Response.json({ error: "Not found." }, { status: 404 });
    return Response.json(data);
  } catch (error) {
    console.error("update action failed", error instanceof Error ? error.message : error);
    return Response.json({ error: "Could not update the action." }, { status: 500 });
  }
}
