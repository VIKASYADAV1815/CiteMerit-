import "server-only";
import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";

function required(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is not set`);
  return value;
}

/* Acts as the signed-in visitor (their cookies, their RLS rights). Use in server components,
   server actions and route handlers. Creating one per request is intended. */
export async function createAuthClient() {
  const cookieStore = await cookies();
  return createServerClient(required("SUPABASE_URL"), required("SUPABASE_ANON_KEY"), {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll: (list) => {
        try {
          list.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch {
          /* Server components cannot set cookies. The middleware refreshes the session instead. */
        }
      },
    },
  });
}

/* Full database access that skips RLS. Server only, for invites, new workspaces and scan
   results. Never pass its data to the browser without checking who is asking. */
export function createAdminClient() {
  return createClient(required("SUPABASE_URL"), required("SUPABASE_SECRET_KEY"), {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}
