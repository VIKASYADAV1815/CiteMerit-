import { NextResponse, type NextRequest } from "next/server";

/*
 * Product lock: the app pages stay closed while CiteMerit is waitlist-only.
 * Every visit to them goes to the home page with the waitlist popup open.
 * Open locally (npm run dev) so the product can be built, and anywhere
 * PRODUCT_ACCESS=open is set. Once login exists, this check moves to
 * "signed in and on the invite list".
 */
function productIsOpen() {
  return (
    process.env.NODE_ENV !== "production" ||
    process.env.PRODUCT_ACCESS === "open"
  );
}

export function middleware(request: NextRequest) {
  if (productIsOpen()) return NextResponse.next();

  const url = request.nextUrl.clone();
  url.pathname = "/";
  url.search = "?waitlist=1";
  url.hash = "";
  return NextResponse.redirect(url, 307);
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
