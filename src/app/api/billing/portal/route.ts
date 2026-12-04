import type { NextRequest } from "next/server";
import { createPortalSession } from "@/lib/billing/dodo";
import { createAuthClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

/* Opens Dodo's hosted billing portal for the signed-in user's workspace, to change card,
   cancel, or see invoices. */
export async function POST(request: NextRequest) {
  const db = await createAuthClient();
  const { data: userData } = await db.auth.getUser();
  if (!userData.user) return Response.json({ error: "Sign in first." }, { status: 401 });

  const { data: member } = await db.from("workspace_members").select("workspace_id").eq("user_id", userData.user.id).limit(1).maybeSingle();
  if (!member) return Response.json({ error: "No workspace found." }, { status: 409 });

  const { data: sub } = await db.from("subscriptions").select("customer_id").eq("workspace_id", member.workspace_id).maybeSingle();
  if (!sub?.customer_id) return Response.json({ error: "No subscription yet." }, { status: 404 });

  try {
    const session = await createPortalSession(sub.customer_id, `${request.nextUrl.origin}/dashboard/settings`);
    return Response.json({ url: session.link });
  } catch (error) {
    console.error("billing portal failed", error instanceof Error ? error.message : error);
    return Response.json({ error: "Could not open billing. Please try again." }, { status: 500 });
  }
}
