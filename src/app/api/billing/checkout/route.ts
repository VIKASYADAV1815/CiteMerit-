import type { NextRequest } from "next/server";
import { createCheckout } from "@/lib/billing/dodo";
import { PLANS, planProductId, type PlanId } from "@/lib/billing/plans";
import { createAuthClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

/* Starts a Dodo checkout for the signed-in user's workspace. Body: { plan: "starter" | "pro" } */
export async function POST(request: NextRequest) {
  const body = (await request.json().catch(() => null)) as { plan?: unknown } | null;
  const plan = body?.plan as PlanId;
  if (plan !== "starter" && plan !== "pro") return Response.json({ error: "plan must be starter or pro." }, { status: 400 });

  const productId = planProductId(plan);
  if (!productId) return Response.json({ error: "Billing is not set up yet." }, { status: 503 });

  const db = await createAuthClient();
  const { data: userData } = await db.auth.getUser();
  if (!userData.user?.email) return Response.json({ error: "Sign in first." }, { status: 401 });

  const { data: member } = await db.from("workspace_members").select("workspace_id").eq("user_id", userData.user.id).limit(1).maybeSingle();
  if (!member) return Response.json({ error: "No workspace found." }, { status: 409 });

  try {
    const checkout = await createCheckout({
      productId,
      customerEmail: userData.user.email,
      returnUrl: `${request.nextUrl.origin}/dashboard/settings?billing=return`,
      metadata: { workspace_id: member.workspace_id, plan },
    });
    if (!checkout.checkout_url) return Response.json({ error: "Could not start checkout." }, { status: 502 });
    return Response.json({ url: checkout.checkout_url, label: PLANS[plan].name });
  } catch (error) {
    console.error("checkout failed", error instanceof Error ? error.message : error);
    return Response.json({ error: "Could not start checkout. Please try again." }, { status: 500 });
  }
}
