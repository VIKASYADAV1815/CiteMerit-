import { after, type NextRequest } from "next/server";
import { createAdminClient } from "@/lib/supabase/server";
import { isWorkerRequest, kickWorker, runWorkerPass } from "@/lib/scan/worker";
import { startWeeklyScans } from "@/lib/weekly/job";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

/* The one Vercel Cron job (the Hobby plan allows one run a day). On Mondays it starts the weekly
   scans; every day it works the queue, which also sends weekly emails once scans are finished. */
export async function GET(request: NextRequest) {
  if (!isWorkerRequest(request.headers.get("authorization"))) {
    return Response.json({ error: "unauthorised" }, { status: 401 });
  }
  try {
    const now = new Date();
    const weekly = now.getUTCDay() === 1 ? await startWeeklyScans(createAdminClient(), now) : null;
    const result = await runWorkerPass(25_000);
    if (result.moreWork) after(() => kickWorker(request.nextUrl.origin));
    return Response.json({ weekly, ...result });
  } catch (error) {
    console.error("daily cron failed", error instanceof Error ? error.message : error);
    return Response.json({ error: "daily cron failed" }, { status: 500 });
  }
}
