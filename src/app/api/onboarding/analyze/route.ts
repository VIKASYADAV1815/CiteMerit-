import type { NextRequest } from "next/server";
import { readSite } from "@/lib/onboarding/fetchSite";
import { suggestSetup, type Suggestion } from "@/lib/onboarding/suggest";
import { createAuthClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

/* Reads the founder's site and suggests a starting setup. Body: { domain } */
export async function POST(request: NextRequest) {
  const body = (await request.json().catch(() => null)) as { domain?: unknown } | null;
  const domain = typeof body?.domain === "string" ? body.domain : "";

  try {
    const auth = await createAuthClient();
    const { data } = await auth.auth.getUser();
    if (!data.user) return Response.json({ error: "Sign in first." }, { status: 401 });
  } catch {
    return Response.json({ error: "Sign-in is not available yet." }, { status: 503 });
  }

  let site;
  try {
    site = await readSite(domain);
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : "Could not read that site." }, { status: 400 });
  }

  const key = process.env.OPENAI_API_KEY;
  const model = process.env.OPENAI_MODEL;
  let suggestion: Suggestion | null = null;
  let note = "";
  if (!key || !model) {
    note = "AI suggestions are not switched on yet, so fill in your competitors and buyer questions yourself.";
  } else {
    try {
      suggestion = await suggestSetup(site, { key, model });
    } catch (error) {
      console.error("onboarding suggestion failed", error instanceof Error ? error.message : error);
      note = "We could not get AI suggestions just now. Fill them in yourself or try again.";
    }
  }

  return Response.json({
    domain: site.domain,
    pages: site.pages.map((p) => ({ url: p.url, title: p.title })),
    skipped: site.skipped,
    title: site.pages[0]?.title ?? "",
    suggestion,
    note,
  });
}
