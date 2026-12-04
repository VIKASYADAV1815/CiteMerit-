import type { NextRequest } from "next/server";
import { loadBrandReport } from "@/lib/analysis/loadReport";
import { createAuthClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

const UUID = /^[0-9a-f-]{36}$/i;

/* The brand's report from its latest finished scan, or ?scan=<id>. Members only (RLS). */
export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const scanId = request.nextUrl.searchParams.get("scan") ?? undefined;
  if (!UUID.test(id) || (scanId && !UUID.test(scanId))) return Response.json({ error: "Not found." }, { status: 404 });

  try {
    const db = await createAuthClient();
    const { data } = await db.auth.getUser();
    if (!data.user) return Response.json({ error: "Sign in first." }, { status: 401 });

    const report = await loadBrandReport(db, id, scanId);
    if (!report) return Response.json({ error: "Not found." }, { status: 404 });
    return Response.json(report, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("brand report failed", error instanceof Error ? error.message : error);
    return Response.json({ error: "Could not load the report." }, { status: 500 });
  }
}
