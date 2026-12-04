import { createHmac, timingSafeEqual } from "node:crypto";

/* Signed one-click unsubscribe links for the weekly email. The signature proves the link came
   from us, so nobody can switch off someone else's email by guessing an id. */

const sign = (workspaceId: string, secret: string) =>
  createHmac("sha256", secret).update(`weekly-email:${workspaceId}`).digest("base64url");

export function unsubscribeUrl(workspaceId: string, secret: string, site = "https://www.citemerit.com"): string {
  return `${site}/api/email/unsubscribe?w=${encodeURIComponent(workspaceId)}&t=${sign(workspaceId, secret)}`;
}

export function verifyUnsubscribe(workspaceId: string, token: string, secret: string | undefined): boolean {
  if (!secret || !workspaceId || !token) return false;
  const expected = Buffer.from(sign(workspaceId, secret));
  const given = Buffer.from(token);
  return given.length === expected.length && timingSafeEqual(given, expected);
}
