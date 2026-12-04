import type { NextRequest } from "next/server";
import { runAndSaveReadiness } from "@/lib/readiness/save";
import { createAdminClient, createAuthClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const UUID = /^[0-9a-f-]{36}$/i;

async function memberBrand(id: string) {
  const db = await createAuthClient();
  const { data } = await db.auth.getUser();
  if (!data.user) return { db, user: null, brand: null };
  /* RLS: only a member of the brand's workspace gets the row */
  const { data: brand } = await db.from("brands").select("id, workspace_id, domain").eq("id", id).maybeSingle();
  return { db, user: data.user, brand };
}

/* Latest AI-readiness result for the brand, plus the one before it to show the change */
export async function GET(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!UUID.test(id)) return Response.json({ error: "Not found." }, { status: 404 });
  try {
    const { db, user, brand } = await memberBrand(id);
    if (!user) return Response.json({ error: "Sign in first." }, { status: 401 });
    if (!brand) return Response.json({ error: "Not found." }, { status: 404 });
    const { data } = await db
      .from("readiness_checks")
      .select("score, results, checked_at")
      .eq("brand_id", id)
      .order("checked_at", { ascending: false })
      .limit(2);
    const [latest, previous] = data ?? [];
    return Response.json(
      { latest: latest ?? null, previousScore: previous?.score ?? null },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    console.error("readiness read failed", error instanceof Error ? error.message : error);
    return Response.json({ error: "Could not load the check." }, { status: 500 });
  }
}

/* Runs the check now. Limited to one run every 10 minutes per brand, since it reads the live site. */
export async function POST(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!UUID.test(id)) return Response.json({ error: "Not found." }, { status: 404 });
  try {
    const { db, user, brand } = await memberBrand(id);
    if (!user) return Response.json({ error: "Sign in first." }, { status: 401 });
    if (!brand) return Response.json({ error: "Not found." }, { status: 404 });

    const { data: recent } = await db
      .from("readiness_checks")
      .select("checked_at")
      .eq("brand_id", id)
      .gte("checked_at", new Date(Date.now() - 10 * 60_000).toISOString())
      .limit(1)
      .maybeSingle();
    if (recent) return Response.json({ error: "Checked in the last 10 minutes. Try again a little later." }, { status: 429 });

    const result = await runAndSaveReadiness(createAdminClient(), { id: brand.id, workspaceId: brand.workspace_id, domain: brand.domain });
    return Response.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    console.error("readiness run failed", message);
    if (message.includes("public website")) return Response.json({ error: message }, { status: 400 });
    return Response.json({ error: "Could not run the check." }, { status: 500 });
  }
}
