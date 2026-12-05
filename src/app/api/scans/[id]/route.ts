import { after, type NextRequest } from "next/server";
import { createAuthClient } from "@/lib/supabase/server";
import { kickWorker } from "@/lib/scan/worker";

const STALL_MS = 90_000;

export const dynamic = "force-dynamic";

/* Progress of one scan, for its workspace members only (RLS) */
export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) return Response.json({ error: "Not found." }, { status: 404 });

  try {
    const auth = await createAuthClient();
    const { data: userData } = await auth.auth.getUser();
    if (!userData.user) return Response.json({ error: "Sign in first." }, { status: 401 });

    const { data: scan } = await auth
      .from("scans")
      .select("id, brand_id, status, trigger, engines, runs_per_prompt, error, created_at, started_at, finished_at")
      .eq("id", id)
      .maybeSingle();
    if (!scan) return Response.json({ error: "Not found." }, { status: 404 });

    const { data: tasks } = await auth.from("scan_tasks").select("status").eq("scan_id", id);
    const counts = { queued: 0, running: 0, done: 0, failed: 0 };
    for (const task of tasks ?? []) counts[task.status as keyof typeof counts] += 1;

    /* Self-healing nudge: a scan can only be this old while work is left if the worker's own
       chain (kickWorker calling itself) broke somewhere, since nothing else resumes it until
       Vercel Cron's once-a-day safety net. Anyone polling this route for a running scan is a
       free chance to resume it without waiting for that. */
    const openSince = Date.parse(scan.started_at ?? scan.created_at);
    if ((scan.status === "queued" || scan.status === "running") && counts.queued + counts.running > 0 && Date.now() - openSince > STALL_MS) {
      after(() => kickWorker(request.nextUrl.origin));
    }

    const { count: named } = await auth
      .from("answers")
      .select("id", { count: "exact", head: true })
      .eq("scan_id", id)
      .eq("brand_named", true);
    const { count: answered } = await auth.from("answers").select("id", { count: "exact", head: true }).eq("scan_id", id);

    return Response.json(
      { scan, tasks: counts, answers: answered ?? 0, brandNamed: named ?? 0 },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    console.error("scan progress failed", error instanceof Error ? error.message : error);
    return Response.json({ error: "Could not load the scan." }, { status: 500 });
  }
}
