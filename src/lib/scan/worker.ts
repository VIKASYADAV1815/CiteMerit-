import "server-only";
import { timingSafeEqual } from "node:crypto";
import { createAdminClient } from "@/lib/supabase/server";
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

export async function runWorkerPass(budgetMs: number) {
  return processQueue(supabaseScanRepo(createAdminClient()), enabledEngines(), { budgetMs });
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
