import type { NextRequest } from "next/server";
import { createAuthClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

const UUID = /^[0-9a-f-]{36}$/i;
const STATUSES = ["draft", "sent", "published", "discarded"] as const;

/* Edits a draft or marks it sent, published or discarded. Body: { title?, body?, status? }.
   RLS lets members change only these fields, and only in their own workspace. */
export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!UUID.test(id)) return Response.json({ error: "Not found." }, { status: 404 });
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;

  const update: Record<string, string> = {};
  if (typeof body?.title === "string") {
    const title = body.title.trim();
    if (!title || title.length > 200) return Response.json({ error: "Title must be 1 to 200 characters." }, { status: 400 });
    update.title = title;
  }
  if (typeof body?.body === "string") {
    if (body.body.length > 50_000) return Response.json({ error: "The draft is too long." }, { status: 400 });
    update.body = body.body;
  }
  if (body?.status !== undefined) {
    const status = STATUSES.find((s) => s === body.status);
    if (!status) return Response.json({ error: `status must be one of ${STATUSES.join(", ")}.` }, { status: 400 });
    update.status = status;
  }
  if (Object.keys(update).length === 0) return Response.json({ error: "Nothing to change." }, { status: 400 });

  try {
    const db = await createAuthClient();
    const { data: userData } = await db.auth.getUser();
    if (!userData.user) return Response.json({ error: "Sign in first." }, { status: 401 });
    const { data, error } = await db.from("drafts").update(update).eq("id", id).select("id, title, status, updated_at").maybeSingle();
    if (error) throw new Error(error.message);
    if (!data) return Response.json({ error: "Not found." }, { status: 404 });
    return Response.json(data);
  } catch (error) {
    console.error("update draft failed", error instanceof Error ? error.message : error);
    return Response.json({ error: "Could not update the draft." }, { status: 500 });
  }
}
