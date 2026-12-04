import { matchesConfirmation } from "@/lib/account/delete";
import { createAdminClient, createAuthClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

/*
 * Permanently deletes the signed-in person's workspace and account. Every invited person gets
 * their own workspace (src/lib/auth/workspace.ts), so this never affects anyone else's data.
 * Body: { confirmDomain: string }, which must match their own website's domain, typed back.
 */
export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as { confirmDomain?: unknown } | null;

  const auth = await createAuthClient();
  const { data: userData } = await auth.auth.getUser();
  if (!userData.user) return Response.json({ error: "Sign in first." }, { status: 401 });

  const { data: brand } = await auth.from("brands").select("domain").order("created_at").limit(1).maybeSingle();
  if (!matchesConfirmation(body?.confirmDomain, brand?.domain ?? "")) {
    return Response.json({ error: "Type your website's domain exactly to confirm." }, { status: 400 });
  }

  const admin = createAdminClient();
  const { error } = await admin.from("workspaces").delete().eq("owner_id", userData.user.id);
  if (error) {
    console.error("account delete failed", error.message);
    return Response.json({ error: "Could not delete your account. Please try again." }, { status: 500 });
  }

  const { error: userError } = await admin.auth.admin.deleteUser(userData.user.id);
  if (userError) console.error("deleting the auth user failed", userError.message);
  await auth.auth.signOut().catch(() => undefined);

  return Response.json({ ok: true });
}
