import { createHmac, timingSafeEqual } from "node:crypto";

/*
 * Dodo webhooks follow the Standard Webhooks spec: HMAC-SHA256 over "id.timestamp.body" (the
 * raw, unparsed body), with the secret given as "whsec_<base64>". Signature header holds one or
 * more space-separated "v1,<base64>" entries; any match is accepted.
 */

const MAX_AGE_SECONDS = 5 * 60;

export interface WebhookHeaders {
  id: string | null;
  signature: string | null;
  timestamp: string | null;
}

export function verifyDodoWebhook(rawBody: string, headers: WebhookHeaders, secret: string | undefined): boolean {
  if (!secret || !headers.id || !headers.signature || !headers.timestamp) return false;
  const timestamp = Number(headers.timestamp);
  if (!Number.isFinite(timestamp) || Math.abs(Date.now() / 1000 - timestamp) > MAX_AGE_SECONDS) return false;

  const key = secret.startsWith("whsec_") ? Buffer.from(secret.slice("whsec_".length), "base64") : Buffer.from(secret);
  const expected = createHmac("sha256", key).update(`${headers.id}.${headers.timestamp}.${rawBody}`).digest("base64");
  const expectedBuf = Buffer.from(expected);

  return headers.signature.split(" ").some((entry) => {
    const [version, value] = entry.split(",");
    if (version !== "v1" || !value) return false;
    const given = Buffer.from(value);
    return given.length === expectedBuf.length && timingSafeEqual(given, expectedBuf);
  });
}

/* Subscription events we act on; the rest (payment.*, dispute, refund, ...) are only logged */
export const SUBSCRIPTION_EVENTS = new Set([
  "subscription.active",
  "subscription.renewed",
  "subscription.plan_changed",
  "subscription.on_hold",
  "subscription.past_due",
  "subscription.paused",
  "subscription.unpaused",
  "subscription.cancelled",
  "subscription.failed",
  "subscription.expired",
]);

export interface DodoSubscriptionData {
  subscription_id: string;
  product_id: string;
  status: string;
  next_billing_date: string | null;
  cancel_at_next_billing_date: boolean;
  customer: { customer_id: string; email: string };
  metadata?: Record<string, string>;
}

export interface DodoWebhookBody {
  type: string;
  business_id: string;
  timestamp: string;
  data: DodoSubscriptionData & { payload_type: string };
}
