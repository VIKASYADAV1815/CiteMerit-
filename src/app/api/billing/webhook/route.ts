import type { NextRequest } from "next/server";
import { applyDodoEvent } from "@/lib/billing/applyEvent";
import { SUBSCRIPTION_EVENTS, verifyDodoWebhook, type DodoWebhookBody } from "@/lib/billing/webhook";
import { createAdminClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

/* Dodo Payments webhook. Verifies the Standard Webhooks signature against the raw body, then
   updates the workspace's plan for subscription events. Everything else is accepted and ignored. */
export async function POST(request: NextRequest) {
  const rawBody = await request.text();
  const headers = {
    id: request.headers.get("webhook-id"),
    signature: request.headers.get("webhook-signature"),
    timestamp: request.headers.get("webhook-timestamp"),
  };
  if (!verifyDodoWebhook(rawBody, headers, process.env.DODO_WEBHOOK_SECRET)) {
    return Response.json({ error: "invalid signature" }, { status: 401 });
  }

  const body = JSON.parse(rawBody) as DodoWebhookBody;
  if (!SUBSCRIPTION_EVENTS.has(body.type)) return Response.json({ ok: true, ignored: body.type });

  try {
    const outcome = await applyDodoEvent(createAdminClient(), headers.id!, body);
    return Response.json({ ok: true, outcome });
  } catch (error) {
    console.error("billing webhook failed", error instanceof Error ? error.message : error);
    return Response.json({ error: "could not apply event" }, { status: 500 });
  }
}
