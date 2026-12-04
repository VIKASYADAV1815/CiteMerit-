import { after, type NextRequest } from "next/server";
import { checkScan, loadWorkspaceUsage } from "@/lib/billing/limits";
import { RATE_LIMITS, withinRateLimit } from "@/lib/ratelimit/check";
import { enabledEngines } from "@/lib/scan/engines";
import { ScanError, startScan } from "@/lib/scan/runner";
import { supabaseScanRepo } from "@/lib/scan/supabaseRepo";
import { kickWorker } from "@/lib/scan/worker";
import { createAdminClient, createAuthClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

const STATUS: Record<ScanError["code"], number> = {
  no_brand: 404,
  no_prompts: 400,
  no_engines: 503,
  too_big: 400,
  over_limit: 429,
};

/* Starts a scan for one of the signed-in user's brands. Body: { brandId, runsPerPrompt? } */
export async function POST(request: NextRequest) {
  const body = (await request.json().catch(() => null)) as { brandId?: unknown; runsPerPrompt?: unknown } | null;
  const brandId = typeof body?.brandId === "string" ? body.brandId : "";
  if (!/^[0-9a-f-]{36}$/i.test(brandId)) return Response.json({ error: "brandId is required." }, { status: 400 });

  try {
    const auth = await createAuthClient();
    const { data: userData } = await auth.auth.getUser();
    if (!userData.user) return Response.json({ error: "Sign in first." }, { status: 401 });

    /* RLS answers "is this the user's brand?": a brand from another workspace is simply not found */
    const { data: brand } = await auth.from("brands").select("id, workspace_id").eq("id", brandId).maybeSingle();
    if (!brand) return Response.json({ error: "Brand not found." }, { status: 404 });

    const usage = await loadWorkspaceUsage(auth, brand.workspace_id);
    const scanCheck = checkScan(usage);
    if (!scanCheck.ok) return Response.json({ error: scanCheck.reason }, { status: 402 });

    const admin = createAdminClient();
    const notTooFast = await withinRateLimit(admin, "scan", brand.workspace_id, RATE_LIMITS.scanByWorkspace);
    if (!notTooFast) return Response.json({ error: "Too many scans started at once. Please wait a bit." }, { status: 429 });

    const result = await startScan(
      supabaseScanRepo(admin),
      { brandId, trigger: "manual", runsPerPrompt: typeof body?.runsPerPrompt === "number" ? body.runsPerPrompt : undefined },
      enabledEngines(),
      { monthlyLimit: Number(process.env.SCAN_MONTHLY_ANSWER_LIMIT) || 300 }
    );
    after(() => kickWorker(request.nextUrl.origin));
    return Response.json(result, { status: 202 });
  } catch (error) {
    if (error instanceof ScanError) return Response.json({ error: error.message, code: error.code }, { status: STATUS[error.code] });
    console.error("start scan failed", error instanceof Error ? error.message : error);
    return Response.json({ error: "Could not start the scan." }, { status: 500 });
  }
}
