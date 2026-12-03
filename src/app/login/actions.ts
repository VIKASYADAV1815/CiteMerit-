"use server";

import { headers } from "next/headers";
import { requestMagicLink, type MagicLinkResult } from "@/lib/auth/magicLink";
import { magicLinkDeps } from "@/lib/auth/supabaseDeps";
import { createAdminClient, createAuthClient } from "@/lib/supabase/server";

export async function sendSignInLink(_previous: MagicLinkResult | null, formData: FormData): Promise<MagicLinkResult> {
  const headerList = await headers();
  const host = headerList.get("x-forwarded-host") ?? headerList.get("host") ?? "www.citemerit.com";
  const protocol = headerList.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");

  let deps;
  try {
    deps = magicLinkDeps(createAdminClient(), await createAuthClient());
  } catch (error) {
    console.error("sign-in is not configured", error instanceof Error ? error.message : error);
    return { ok: false, message: "Sign-in is not available yet." };
  }
  return requestMagicLink(formData.get("email"), `${protocol}://${host}`, deps);
}
