import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { weekOf } from "@/lib/actions/plan";
import { checkScan, loadWorkspaceUsage } from "@/lib/billing/limits";
import { ensureWeeklyActions } from "@/lib/actions/weekly";
import { loadBrandReport } from "@/lib/analysis/loadReport";
import { sendEmail } from "@/lib/email/send";
import { runAndSaveReadiness } from "@/lib/readiness/save";
import { enabledEngines } from "@/lib/scan/engines";
import { ScanError, startScan } from "@/lib/scan/runner";
import { supabaseScanRepo } from "@/lib/scan/supabaseRepo";
import { compareWeeks } from "./compare";
import { weeklyDigest } from "./digest";
import { unsubscribeUrl } from "./unsubscribe";

/*
 * The weekly loop. Monday: start a scheduled scan (and a fresh readiness check) for every brand
 * that has not had one this week. Once a scheduled scan is finished and the queue is empty, the
 * worker sends the owner one email per brand and week. The reports row is the "sent" record.
 */

interface BrandRow {
  id: string;
  workspace_id: string;
  name: string;
  domain: string;
}

export async function startWeeklyScans(admin: SupabaseClient, now = new Date()) {
  const week = weekOf(now);
  const { data: brands, error } = await admin.from("brands").select("id, workspace_id, name, domain");
  if (error) throw new Error(`load brands: ${error.message}`);

  const result = { started: 0, skipped: 0, failed: 0 };
  for (const brand of (brands ?? []) as BrandRow[]) {
    const { data: already } = await admin
      .from("scans")
      .select("id")
      .eq("brand_id", brand.id)
      .eq("trigger", "scheduled")
      .gte("created_at", `${week}T00:00:00Z`)
      .limit(1)
      .maybeSingle();
    if (already) {
      result.skipped++;
      continue;
    }
    /* Only paying workspaces get the automatic weekly scan; others can still run one from the dashboard
       if their plan allows it, and see a clear "pick a plan" message there. */
    const usage = await loadWorkspaceUsage(admin, brand.workspace_id, now);
    if (!checkScan(usage).ok) {
      result.skipped++;
      continue;
    }
    try {
      await runAndSaveReadiness(admin, { id: brand.id, workspaceId: brand.workspace_id, domain: brand.domain }).catch((e) =>
        console.error("weekly readiness failed", brand.domain, e instanceof Error ? e.message : e)
      );
      await startScan(
        supabaseScanRepo(admin),
        { brandId: brand.id, trigger: "scheduled" },
        enabledEngines(),
        { monthlyLimit: Number(process.env.SCAN_MONTHLY_ANSWER_LIMIT) || 300, now }
      );
      result.started++;
    } catch (e) {
      result.failed++;
      if (!(e instanceof ScanError)) console.error("weekly scan failed", brand.domain, e instanceof Error ? e.message : e);
    }
  }
  return result;
}

/* Runs when the scan queue is empty, so every scheduled scan of the week is complete */
export async function sendPendingDigests(admin: SupabaseClient, { now = new Date(), secret = process.env.CRON_SECRET } = {}) {
  const result = { sent: 0, skipped: 0, failed: 0 };
  if (!secret) return result; /* no secret, no signed unsubscribe link, so no email */

  const week = weekOf(now);
  const { data: scans, error } = await admin
    .from("scans")
    .select("id, brand_id, workspace_id, created_at")
    .eq("trigger", "scheduled")
    .eq("status", "done")
    .gte("created_at", `${week}T00:00:00Z`);
  if (error) throw new Error(`load weekly scans: ${error.message}`);

  for (const scan of scans ?? []) {
    try {
      const outcome = await sendDigest(admin, scan, week, secret, now);
      result[outcome]++;
    } catch (e) {
      result.failed++;
      console.error("weekly digest failed", scan.brand_id, e instanceof Error ? e.message : e);
    }
  }
  return result;
}

async function sendDigest(
  admin: SupabaseClient,
  scan: { id: string; brand_id: string; workspace_id: string; created_at: string },
  week: string,
  secret: string,
  now: Date
): Promise<"sent" | "skipped"> {
  const { data: workspace } = await admin.from("workspaces").select("id, owner_id, weekly_email").eq("id", scan.workspace_id).maybeSingle();
  if (!workspace?.weekly_email) return "skipped";

  /* Claim the week. The unique index makes a second worker's insert fail, so one email per week. */
  const { data: existing } = await admin
    .from("reports")
    .select("id, emailed_at, created_at")
    .eq("brand_id", scan.brand_id)
    .eq("kind", "weekly")
    .eq("week_of", week)
    .maybeSingle();
  if (existing?.emailed_at) return "skipped";
  /* A claim without a send is retried after 30 minutes (the send failed or the run was cut off) */
  if (existing && now.getTime() - new Date(existing.created_at).getTime() < 30 * 60_000) return "skipped";

  const current = await loadBrandReport(admin, scan.brand_id, scan.id);
  if (!current?.summary) return "skipped";

  const { data: previousScan } = await admin
    .from("scans")
    .select("id")
    .eq("brand_id", scan.brand_id)
    .eq("status", "done")
    .lt("created_at", scan.created_at)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  const previous = previousScan ? await loadBrandReport(admin, scan.brand_id, previousScan.id) : null;

  const { data: checks } = await admin
    .from("readiness_checks")
    .select("score")
    .eq("brand_id", scan.brand_id)
    .order("checked_at", { ascending: false })
    .limit(2);
  const comparison = compareWeeks({
    previous: previous?.summary ?? null,
    current: current.summary,
    readinessAfter: checks?.[0]?.score ?? null,
    readinessBefore: checks?.[1]?.score ?? null,
  });

  const actions = await ensureWeeklyActions(
    admin,
    { id: scan.brand_id, workspaceId: scan.workspace_id, name: current.brand.name },
    { now }
  );
  const open = actions.filter((a) => a.status === "todo" || a.status === "doing");

  let reportId = existing?.id as string | undefined;
  const summary = { scanId: scan.id, answers: current.summary.answers, named: current.summary.named, comparison };
  if (!reportId) {
    const { data: claimed, error } = await admin
      .from("reports")
      .insert({ workspace_id: scan.workspace_id, brand_id: scan.brand_id, scan_id: scan.id, kind: "weekly", week_of: week, summary })
      .select("id")
      .single();
    if (error) return "skipped"; /* another run claimed it first */
    reportId = claimed.id;
  } else {
    await admin.from("reports").update({ created_at: now.toISOString(), summary }).eq("id", reportId);
  }

  const { data: owner } = await admin.auth.admin.getUserById(workspace.owner_id);
  const to = owner?.user?.email;
  if (!to) return "skipped";

  const stopUrl = unsubscribeUrl(workspace.id, secret);
  const sent = await sendEmail(
    to,
    weeklyDigest({
      brandName: current.brand.name,
      answers: current.summary.answers,
      named: current.summary.named,
      comparison,
      actions: open.map((a) => ({ title: a.title, why: a.why })),
      unsubscribeUrl: stopUrl,
    }),
    /* Lets Gmail and others show their own one-click "Unsubscribe" next to the sender */
    { headers: { "List-Unsubscribe": `<${stopUrl}>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" } }
  );
  if (!sent) throw new Error("email provider refused the message");
  await admin.from("reports").update({ emailed_at: new Date().toISOString() }).eq("id", reportId);
  return "sent";
}
