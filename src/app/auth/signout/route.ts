import { NextResponse, type NextRequest } from "next/server";
import { createAuthClient } from "@/lib/supabase/server";

/* POST only, so a link or image on another site cannot sign someone out */
export async function POST(request: NextRequest) {
  try {
    const supabase = await createAuthClient();
    await supabase.auth.signOut();
  } catch (error) {
    console.error("sign-out failed", error instanceof Error ? error.message : error);
  }
  return NextResponse.redirect(new URL("/", request.url), 303);
}
