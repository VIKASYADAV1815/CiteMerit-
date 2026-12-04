import type { NextRequest } from "next/server";
import { createAuthClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

/* Switches the weekly email on or off. Body: { on: boolean }. Row Level Security allows only the
   workspace owner to change it, so a member's request changes nothing. */
export async function PATCH(request: NextRequest) {
  const body = (await request.json().catch(() => null)) as { on?: unknown } | null;
  if (typeof body?.on !== "boolean") return Response.json({ error: "on must be true or false." }, { status: 400 });

  const auth = await createAuthClient();
  const { data: userData } = await auth.auth.getUser();
  if (!userData.user) return Response.json({ error: "Sign in first." }, { status: 401 });

  const { data, error } = await auth
    .from("workspaces")
    .update({ weekly_email: body.on })
    .eq("owner_id", userData.user.id)
    .select("id");
  if (error) return Response.json({ error: "Could not save." }, { status: 500 });
  if (!data?.length) return Response.json({ error: "Only the workspace owner can change this." }, { status: 403 });
  return Response.json({ on: body.on });
}
