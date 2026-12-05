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

/* Starts another worker run. It waits only until the request is sent, not for the run.
   Retries a couple of times first: this call is the only thing chaining one worker pass to the
   next (Vercel Cron is just the once-a-day safety net on the Hobby plan), so a single dropped
   request here used to silently stall a scan until the next day's cron picked it up. */
export async function kickWorker(origin: string, attempt = 1) {
  const secret = process.env.CRON_SECRET;
  if (!secret) return;
  try {
    const response = await fetch(new URL(WORKER_PATH, origin), {
      method: "POST",
      headers: { Authorization: `Bearer ${secret}` },
      signal: AbortSignal.timeout(5_000),
    });
    if (!response.ok && attempt < 3) {
      await new Promise((resolve) => setTimeout(resolve, attempt * 1_000));
      return kickWorker(origin, attempt + 1);
    }
    if (!response.ok) console.error(`kickWorker: worker responded ${response.status} after ${attempt} attempts`);
  } catch (error) {
    if (attempt < 3) {
      await new Promise((resolve) => setTimeout(resolve, attempt * 1_000));
      return kickWorker(origin, attempt + 1);
    }
    console.error("kickWorker: failed after 3 attempts", error instanceof Error ? error.message : error);
  }
}
