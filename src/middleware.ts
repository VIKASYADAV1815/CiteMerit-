import { NextResponse, type NextRequest } from "next/server";
import { readSession } from "@/lib/supabase/middleware";

/*
 * Product lock: the app pages open only for signed-in people. Accounts exist only for emails
 * on the invite list (public sign-ups are off in Supabase and the server creates users after
 * checking the list), so signed in means invited. Everyone else goes to the home page with
 * the waitlist popup open.
 * Open without sign-in only in local development (npm run dev) or with PRODUCT_ACCESS=open.
 */
function productIsOpen() {
  return process.env.NODE_ENV !== "production" || process.env.PRODUCT_ACCESS === "open";
}

function toWaitlist(request: NextRequest) {
  const url = request.nextUrl.clone();
  url.pathname = "/";
  url.search = "?waitlist=1";
  url.hash = "";
  return NextResponse.redirect(url, 307);
}

export async function middleware(request: NextRequest) {
  if (productIsOpen()) return NextResponse.next();

  const { user, response } = await readSession(request);
  return user ? response : toWaitlist(request);
}

export const config = {
  matcher: [
    "/dashboard",
    "/dashboard/:path*",
    "/onboarding",
    "/onboarding/:path*",
    "/audit",
    "/audit/:path*",
  ],
};
