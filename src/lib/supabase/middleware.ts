import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

/* Reads the visitor's session from cookies, refreshes it when needed, and returns the
   response that carries any refreshed cookies. user is null when nobody is signed in. */
export async function readSession(request: NextRequest) {
  let response = NextResponse.next({ request });
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_ANON_KEY;
  if (!url || !key) return { user: null, response };

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (list) => {
        list.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        list.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });

  try {
    /* getUser asks Supabase Auth, so a forged or expired cookie never counts as signed in */
    const { data } = await supabase.auth.getUser();
    return { user: data.user, response };
  } catch {
    return { user: null, response };
  }
}
