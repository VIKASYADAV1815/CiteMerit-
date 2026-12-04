import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";

export interface RateLimitRule {
  limit: number;
  windowSeconds: number;
}

/* A per-route abuse guard, not a billing control (plan limits already cover cost). Checked with
   the admin client; the Postgres function does the counting atomically, so two requests racing
   each other cannot both slip through. If the check itself fails for any reason — including the
   admin client not being configured yet — the request is let through: a rate-limiter problem
   should never be the reason someone cannot sign in or join the waitlist. Accepts either a ready
   client or a factory, so a route whose client can itself throw (a missing key) is covered too. */
export async function withinRateLimit(
  admin: SupabaseClient | (() => SupabaseClient),
  bucket: string,
  key: string,
  rule: RateLimitRule
): Promise<boolean> {
  try {
    const client = typeof admin === "function" ? admin() : admin;
    const { data, error } = await client.rpc("check_rate_limit", {
      p_bucket: bucket,
      p_key: key,
      p_limit: rule.limit,
      p_window_seconds: rule.windowSeconds,
    });
    if (error) {
      console.error("rate limit check failed", error.message);
      return true;
    }
    return data === true;
  } catch (error) {
    console.error("rate limit check failed", error instanceof Error ? error.message : error);
    return true;
  }
}

/* The caller's address from Vercel's forwarded-for header; "unknown" shares one bucket rather
   than failing open entirely, which is rare enough locally and in tests to accept. */
export function clientIp(headerList: Headers): string {
  const forwarded = headerList.get("x-forwarded-for");
  return forwarded?.split(",")[0]?.trim() || "unknown";
}

export const RATE_LIMITS = {
  waitlistByIp: { limit: 5, windowSeconds: 10 * 60 } satisfies RateLimitRule,
  loginByIp: { limit: 8, windowSeconds: 15 * 60 } satisfies RateLimitRule,
  loginByEmail: { limit: 5, windowSeconds: 60 * 60 } satisfies RateLimitRule,
  scanByWorkspace: { limit: 10, windowSeconds: 60 * 60 } satisfies RateLimitRule,
};
