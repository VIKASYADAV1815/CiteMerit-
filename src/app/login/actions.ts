"use server";

import { headers } from "next/headers";
import { normaliseEmail, requestMagicLink, SENT_MESSAGE, type MagicLinkResult } from "@/lib/auth/magicLink";
import { magicLinkDeps } from "@/lib/auth/supabaseDeps";
import { clientIp, RATE_LIMITS, withinRateLimit } from "@/lib/ratelimit/check";
import { createAdminClient, createAuthClient } from "@/lib/supabase/server";

export async function sendSignInLink(_previous: MagicLinkResult | null, formData: FormData): Promise<MagicLinkResult> {
  const headerList = await headers();
  const host = headerList.get("x-forwarded-host") ?? headerList.get("host") ?? "www.citemerit.com";
  const protocol = headerList.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");

  let admin;
  try {
    admin = createAdminClient();
  } catch (error) {
    console.error("sign-in is not configured", error instanceof Error ? error.message : error);
    return { ok: false, message: "Sign-in is not available yet." };
  }

  /* Checked by IP and, when the address looks real, by email too, so neither a scripted flood
     nor repeated requests for one invited address can send a burst of sign-in emails. The
     response stays the same "if invited" message either way, same as requestMagicLink's own. */
  const byIp = await withinRateLimit(admin, "login", clientIp(headerList), RATE_LIMITS.loginByIp);
  const email = normaliseEmail(formData.get("email"));
  const byEmail = !email || (await withinRateLimit(admin, "login-email", email, RATE_LIMITS.loginByEmail));
  if (!byIp || !byEmail) return { ok: true, message: SENT_MESSAGE };

  const deps = magicLinkDeps(admin, await createAuthClient());
  return requestMagicLink(formData.get("email"), `${protocol}://${host}`, deps);
}
