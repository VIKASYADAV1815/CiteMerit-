/* Invite-only sign-in. Only emails on the invite list get a link, but every request gets the
   same answer, so nobody can use this form to find out who is invited. */

export interface MagicLinkDeps {
  isInvited: (email: string) => Promise<boolean>;
  /* Creates the auth user if it does not exist yet. Public sign-ups stay off in Supabase. */
  ensureUser: (email: string) => Promise<void>;
  sendLink: (email: string, redirectTo: string) => Promise<void>;
}

export interface MagicLinkResult {
  ok: boolean;
  message: string;
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const SENT_MESSAGE =
  "If this email is on the invite list, a sign-in link is on its way. Open it in this browser.";

export function normaliseEmail(input: unknown): string | null {
  const email = typeof input === "string" ? input.trim().toLowerCase() : "";
  return EMAIL.test(email) && email.length <= 254 ? email : null;
}

/* Only same-site paths are allowed after sign-in, so the link cannot send people elsewhere */
export function safeNext(input: unknown, fallback = "/dashboard"): string {
  const next = typeof input === "string" ? input : "";
  return next.startsWith("/") && !next.startsWith("//") && !next.includes("\\") ? next : fallback;
}

export async function requestMagicLink(
  input: unknown,
  origin: string,
  deps: MagicLinkDeps
): Promise<MagicLinkResult> {
  const email = normaliseEmail(input);
  if (!email) return { ok: false, message: "Please enter a valid email address." };

  try {
    if (await deps.isInvited(email)) {
      await deps.ensureUser(email);
      await deps.sendLink(email, `${origin.replace(/\/+$/, "")}/auth/callback?next=/dashboard`);
    }
  } catch (error) {
    console.error("sign-in link failed", error instanceof Error ? error.message : error);
    return { ok: false, message: "We could not send the link right now. Please try again in a few minutes." };
  }
  return { ok: true, message: SENT_MESSAGE };
}
