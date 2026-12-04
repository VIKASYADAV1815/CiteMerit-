import "server-only";

/*
 * A thin client over the Dodo Payments REST API, plain fetch, no SDK. Test and live mode use
 * different hosts and different keys (dodo_test_... / dodo_live_...); the mode follows whichever
 * key is set, so one deploy only ever talks to one mode.
 */

function base(): string {
  return process.env.DODO_MODE === "live" ? "https://live.dodopayments.com" : "https://test.dodopayments.com";
}

async function call<T>(path: string, init: RequestInit = {}): Promise<T> {
  const key = process.env.DODO_API_KEY;
  if (!key) throw new Error("DODO_API_KEY is not set");
  const response = await fetch(`${base()}${path}`, {
    ...init,
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json", ...init.headers },
  });
  const body = await response.json().catch(() => null);
  if (!response.ok) throw new Error(`Dodo ${path}: ${response.status} ${body?.message ?? JSON.stringify(body)}`.slice(0, 500));
  return body as T;
}

export interface CheckoutSession {
  session_id: string;
  checkout_url: string | null;
}

export async function createCheckout(input: {
  productId: string;
  customerEmail: string;
  returnUrl: string;
  metadata: Record<string, string>;
}): Promise<CheckoutSession> {
  return call<CheckoutSession>("/checkouts", {
    method: "POST",
    body: JSON.stringify({
      product_cart: [{ product_id: input.productId, quantity: 1 }],
      customer: { email: input.customerEmail },
      return_url: input.returnUrl,
      metadata: input.metadata,
    }),
  });
}

export async function createPortalSession(customerId: string, returnUrl?: string): Promise<{ link: string }> {
  const query = returnUrl ? `?return_url=${encodeURIComponent(returnUrl)}` : "";
  return call<{ link: string }>(`/customers/${encodeURIComponent(customerId)}/customer-portal/session${query}`, { method: "POST" });
}

export async function cancelSubscription(subscriptionId: string): Promise<void> {
  await call(`/subscriptions/${encodeURIComponent(subscriptionId)}`, {
    method: "PATCH",
    body: JSON.stringify({ cancel_at_next_billing_date: true }),
  });
}
