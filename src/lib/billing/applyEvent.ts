import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { planForProductId } from "./plans";
import type { DodoWebhookBody } from "./webhook";

/*
 * Applies one subscription webhook to the database. Idempotent: billing_events.id (the
 * webhook-id) is inserted first, so a retried delivery is rejected by the primary key before it
 * touches subscriptions or workspaces.
 */

const ACTIVE_STATUSES = new Set(["active", "renewed"]);

export async function applyDodoEvent(admin: SupabaseClient, eventId: string, body: DodoWebhookBody): Promise<"applied" | "duplicate"> {
  const { error: dupeError } = await admin.from("billing_events").insert({ id: eventId, type: body.type });
  if (dupeError) return "duplicate"; /* primary key violation: already handled */

  const sub = body.data;
  const metadata = sub.metadata ?? {};
  let workspaceId = metadata.workspace_id as string | undefined;
  if (!workspaceId) {
    const { data: existing } = await admin.from("subscriptions").select("workspace_id").eq("subscription_id", sub.subscription_id).maybeSingle();
    workspaceId = existing?.workspace_id;
  }
  if (!workspaceId) {
    console.error("billing webhook: no workspace for subscription", sub.subscription_id);
    return "applied";
  }

  const plan = planForProductId(sub.product_id);
  const status = body.type === "subscription.cancelled" || body.type === "subscription.expired" ? "cancelled" : sub.status;
  const live = ACTIVE_STATUSES.has(status) || status === "active";

  const { error: subError } = await admin.from("subscriptions").upsert(
    {
      workspace_id: workspaceId,
      customer_id: sub.customer.customer_id,
      subscription_id: sub.subscription_id,
      product_id: sub.product_id,
      plan,
      status,
      next_billing_date: sub.next_billing_date,
      cancel_at_period_end: sub.cancel_at_next_billing_date,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "workspace_id" }
  );
  if (subError) throw new Error(`save subscription: ${subError.message}`);

  const { error: wsError } = await admin
    .from("workspaces")
    .update({ plan: live && plan ? plan : "none" })
    .eq("id", workspaceId);
  if (wsError) throw new Error(`update workspace plan: ${wsError.message}`);

  return "applied";
}
