import { after, type NextRequest } from "next/server";
import { isWorkerRequest, kickWorker, runWorkerPass } from "@/lib/scan/worker";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

/* Processes queued scan tasks for up to ~40 seconds, then hands over to a fresh run if work is left.
   Called by Vercel Cron (GET, daily safety net) and by the app itself (POST). */
async function handle(request: NextRequest) {
  if (!isWorkerRequest(request.headers.get("authorization"))) {
    return Response.json({ error: "unauthorised" }, { status: 401 });
  }
  try {
    const result = await runWorkerPass(40_000);
    if (result.queued > 0) after(() => kickWorker(request.nextUrl.origin));
    return Response.json(result);
  } catch (error) {
    console.error("scan worker failed", error instanceof Error ? error.message : error);
    return Response.json({ error: "worker failed" }, { status: 500 });
  }
}

export const GET = handle;
export const POST = handle;
