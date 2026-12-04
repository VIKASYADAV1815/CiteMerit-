import "server-only";
import { timingSafeEqual } from "node:crypto";
import { checkPendingSources } from "@/lib/analysis/checkSources";
import { supabaseSourceRepo } from "@/lib/analysis/supabaseSourceRepo";
import { createAdminClient } from "@/lib/supabase/server";
import { sendPendingDigests } from "@/lib/weekly/job";
import { enabledEngines } from "./engines";
import { processQueue } from "./runner";
import { supabaseScanRepo } from "./supabaseRepo";

export const WORKER_PATH = "/api/scans/worker";

/* Vercel Cron and our own kicks send "Authorization: Bearer <CRON_SECRET>". */
export function isWorkerRequest(header: string | null, secret = process.env.CRON_SECRET): boolean {
  if (!secret || !header) return false;
  const expected = Buffer.from(`Bearer ${secret}`);
  const given = Buffer.from(header);
  return given.length === expected.length && timingSafeEqual(given, expected);
}

/* Scan tasks first; leftover time goes to opening cited pages for the source gap check.
   moreWork tells the caller to start another run. */
export async function runWorkerPass(budgetMs: number) {
  const started = Date.now();
  const db = createAdminClient();
  const scans = await processQueue(supabaseScanRepo(db), enabledEngines(), { budgetMs });
  const left = budgetMs - (Date.now() - started);
  const sources = left > 5_000 ? await checkPendingSources(supabaseSourceRepo(db), { budgetMs: left - 3_000 }) : { checked: 0 };
  const moreWork = scans.queued > 0 || sources.checked > 0;
  /* Weekly emails go out only once every scan and page check is finished */
  const digests = moreWork ? null : await sendPendingDigests(db);
  return { ...scans, sourcesChecked: sources.checked, digests, moreWork };
}

/* Starts another worker run. It waits only until the request is sent, not for the run. */
export async function kickWorker(origin: string) {
  const secret = process.env.CRON_SECRET;
  if (!secret) return;
  try {
    await fetch(new URL(WORKER_PATH, origin), {
      method: "POST",
      headers: { Authorization: `Bearer ${secret}` },
      signal: AbortSignal.timeout(2_000),
    });
  } catch {
    /* A timeout here is expected: the next run carries on without us waiting */
  }
}
