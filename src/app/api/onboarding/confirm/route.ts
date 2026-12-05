import { after, type NextRequest } from "next/server";
import { loadWorkspaceUsage, checkNewBrand, checkPromptCount, checkScan } from "@/lib/billing/limits";
import { validateSetup } from "@/lib/onboarding/setup";
import { runAndSaveReadiness } from "@/lib/readiness/save";
import { enabledEngines } from "@/lib/scan/engines";
import { ScanError, startScan } from "@/lib/scan/runner";
import { supabaseScanRepo } from "@/lib/scan/supabaseRepo";
import { kickWorker } from "@/lib/scan/worker";
import { createAdminClient, createAuthClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

/*
 * Saves the confirmed setup to the user's workspace and starts the first scan.
 * Writes go through the signed-in user's client, so Row Level Security decides what is allowed.
 * Running it again for the same domain updates the brand and replaces its competitors and questions.
 */
export async function POST(request: NextRequest) {
  const checked = validateSetup(await request.json().catch(() => null));
  if (!checked.ok) return Response.json({ error: checked.error }, { status: 400 });
  const setup = checked.value;

  try {
    const db = await createAuthClient();
    const { data: userData } = await db.auth.getUser();
    const user = userData.user;
    if (!user) return Response.json({ error: "Sign in first." }, { status: 401 });

    const { data: member } = await db
      .from("workspace_members")
      .select("workspace_id")
      .eq("user_id", user.id)
      .order("created_at")
      .limit(1)
      .maybeSingle();
    if (!member) return Response.json({ error: "No workspace found. Sign out and sign in again." }, { status: 409 });
    const workspaceId = member.workspace_id as string;

    const fields = { name: setup.name, domain: setup.domain, summary: setup.summary || null, category: setup.category || null, audience: setup.audience || null };
    /* The one brand this workspace already set up, if any — not matched by domain, so editing
       the domain (e.g. from the "Edit setup" link) updates it in place instead of silently
       creating a second brand that the UI never shows (it always picks the oldest one). */
    const { data: existing } = await db
      .from("brands")
      .select("id")
      .eq("workspace_id", workspaceId)
      .order("created_at")
      .limit(1)
      .maybeSingle();

    const usage = await loadWorkspaceUsage(db, workspaceId);
    if (!existing) {
      const brandCheck = checkNewBrand(usage);
      if (!brandCheck.ok) return Response.json({ error: brandCheck.reason }, { status: 402 });
    }
    const promptCheck = checkPromptCount(usage, setup.prompts.length);
    if (!promptCheck.ok) return Response.json({ error: promptCheck.reason }, { status: 402 });

    let brandId: string;
    if (existing) {
      brandId = existing.id;
      const { error } = await db.from("brands").update(fields).eq("id", brandId);
      if (error) throw new Error(`update brand: ${error.message}`);
      for (const table of ["competitors", "prompts"] as const) {
        const { error: clearError } = await db.from(table).delete().eq("brand_id", brandId);
        if (clearError) throw new Error(`clear ${table}: ${clearError.message}`);
      }
    } else {
      const { data: created, error } = await db
        .from("brands")
        .insert({ workspace_id: workspaceId, ...fields })
        .select("id")
        .single();
      if (error || !created) throw new Error(`create brand: ${error?.message}`);
      brandId = created.id;
    }

    if (setup.competitors.length) {
      const { error } = await db.from("competitors").insert(
        setup.competitors.map((c) => ({ workspace_id: workspaceId, brand_id: brandId, name: c.name, domain: c.domain || null }))
      );
      if (error) throw new Error(`save competitors: ${error.message}`);
    }
    const { error: promptError } = await db.from("prompts").insert(
      setup.prompts.map((p) => ({ workspace_id: workspaceId, brand_id: brandId, text: p.text, intent: p.intent }))
    );
    if (promptError) throw new Error(`save questions: ${promptError.message}`);

    /* The AI-readiness check reads the live site, so it runs after the reply */
    after(() =>
      runAndSaveReadiness(createAdminClient(), { id: brandId, workspaceId, domain: setup.domain }).then(
        () => undefined,
        (error) => console.error("readiness after onboarding failed", error instanceof Error ? error.message : error)
      )
    );

    let scan: { scanId: string; tasks: number } | null = null;
    let note = "";
    const scanCheck = checkScan(usage);
    if (!scanCheck.ok) {
      /* No plan, or this month's scans used up: setup is still saved, just no free scan from it.
         Without this, editing setup repeatedly was a way to get an unlimited number of scans on
         a plan that allows none. */
      note = scanCheck.reason ?? "Pick a plan to run scans.";
    } else {
      try {
        scan = await startScan(
          supabaseScanRepo(createAdminClient()),
          { brandId, trigger: "onboarding" },
          enabledEngines(),
          { monthlyLimit: Number(process.env.SCAN_MONTHLY_ANSWER_LIMIT) || 300 }
        );
        after(() => kickWorker(request.nextUrl.origin));
      } catch (error) {
        if (!(error instanceof ScanError)) throw error;
        note = error.message;
      }
    }

    return Response.json({ brandId, scan, note, engines: enabledEngines().map((e) => e.label) });
  } catch (error) {
    console.error("onboarding confirm failed", error instanceof Error ? error.message : error);
    return Response.json({ error: "Could not save your setup. Please try again." }, { status: 500 });
  }
}
