/* Server-only: validates a waitlist signup and stores it in Supabase through its REST API */

export interface WaitlistConfig {
  url?: string;
  key?: string;
}

export interface WaitlistResult {
  status: number;
  body: { ok: boolean; error?: string };
  /* Server side only: set when this request added a new person, so a welcome email can go
     out once per address. Never sent to the browser. */
  joined?: { email: string; productUrl: string; problem: string };
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const fail = (status: number, error: string): WaitlistResult => ({
  status,
  body: { ok: false, error },
});

const text = (value: unknown) => (typeof value === "string" ? value.trim() : "");

export async function handleWaitlist(
  input: unknown,
  config: WaitlistConfig,
  send: typeof fetch = fetch
): Promise<WaitlistResult> {
  const data = (input ?? {}) as Record<string, unknown>;

  /* Honeypot: real visitors never see or fill this field */
  if (text(data.company)) return { status: 200, body: { ok: true } };

  const email = text(data.email).toLowerCase();
  const productUrl = text(data.productUrl);
  const problem = text(data.problem);

  if (!EMAIL.test(email) || email.length > 254) {
    return fail(400, "Please enter a valid email address.");
  }
  if (!productUrl || productUrl.length > 300) {
    return fail(400, "Please enter your product website.");
  }
  if (problem.length > 1000) {
    return fail(400, "Please keep your note under 1000 characters.");
  }

  if (!config.url || !config.key) {
    return fail(503, "The waitlist is not open yet. Please try again soon.");
  }

  const headers: Record<string, string> = {
    apikey: config.key,
    "Content-Type": "application/json",
    Prefer: "return=minimal",
  };
  /* Legacy anon keys are JWTs and also go in Authorization */
  if (config.key.startsWith("eyJ")) {
    headers.Authorization = `Bearer ${config.key}`;
  }

  try {
    const response = await send(
      `${config.url.replace(/\/+$/, "")}/rest/v1/waitlist`,
      {
        method: "POST",
        headers,
        body: JSON.stringify({
          email,
          product_url: productUrl,
          problem: problem || null,
        }),
      }
    );

    if (response.ok) {
      return { status: 200, body: { ok: true }, joined: { email, productUrl, problem } };
    }
    /* 409 = this email is already on the list. Same reply, so nobody can probe who signed up */
    if (response.status === 409) {
      return { status: 200, body: { ok: true } };
    }
    console.error("waitlist insert failed with status", response.status);
  } catch (error) {
    console.error("waitlist insert failed", error);
  }

  return fail(502, "Something went wrong on our side. Please try again.");
}
