import { NextResponse, type NextRequest } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { safeNext } from "@/lib/auth/magicLink";
import { workspaceDeps } from "@/lib/auth/supabaseDeps";
import { ensureWorkspace } from "@/lib/auth/workspace";
import { createAdminClient, createAuthClient } from "@/lib/supabase/server";

/* The sign-in link lands here. It carries either a token_hash (works on any device, needs the
   email template set up) or a PKCE code (must be opened in the browser that asked for it). */
export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const next = safeNext(params.get("next"));
  const fail = () => NextResponse.redirect(new URL("/login?error=link", request.url));

  try {
    const supabase = await createAuthClient();
    const tokenHash = params.get("token_hash");
    const code = params.get("code");

    const { data, error } = tokenHash
      ? await supabase.auth.verifyOtp({ token_hash: tokenHash, type: (params.get("type") ?? "email") as EmailOtpType })
      : code
        ? await supabase.auth.exchangeCodeForSession(code)
        : { data: { user: null }, error: new Error("no code") };

    if (error || !data.user?.email) return fail();

    await ensureWorkspace({ id: data.user.id, email: data.user.email }, workspaceDeps(createAdminClient()));
    return NextResponse.redirect(new URL(next, request.url));
  } catch (error) {
    console.error("sign-in callback failed", error instanceof Error ? error.message : error);
    return fail();
  }
}
