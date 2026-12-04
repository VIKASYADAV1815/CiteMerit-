import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { applyDodoEvent } from "./applyEvent";
import type { DodoWebhookBody } from "./webhook";

const prevEnv = { starter: process.env.DODO_PRODUCT_STARTER, pro: process.env.DODO_PRODUCT_PRO };
beforeAll(() => {
  process.env.DODO_PRODUCT_STARTER = "prod_starter";
  process.env.DODO_PRODUCT_PRO = "prod_pro";
});
afterAll(() => {
  process.env.DODO_PRODUCT_STARTER = prevEnv.starter;
  process.env.DODO_PRODUCT_PRO = prevEnv.pro;
});

function fakeAdmin(opts: { duplicate?: boolean; existingWorkspaceId?: string } = {}) {
  const calls: { table: string; op: string; payload?: unknown }[] = [];
  const db = {
    from(table: string) {
      return {
        insert: (payload: unknown) => {
          calls.push({ table, op: "insert", payload });
          return opts.duplicate ? Promise.resolve({ error: { message: "duplicate key" } }) : Promise.resolve({ error: null });
        },
        upsert: (payload: unknown) => {
          calls.push({ table, op: "upsert", payload });
          return Promise.resolve({ error: null });
        },
        update(payload: unknown) {
          calls.push({ table, op: "update", payload });
          return { eq: () => Promise.resolve({ error: null }) };
        },
        select() {
          return {
            eq: () => ({
              maybeSingle: () => Promise.resolve({ data: opts.existingWorkspaceId ? { workspace_id: opts.existingWorkspaceId } : null }),
            }),
          };
        },
      };
    },
  };
  return { db, calls };
}

const body = (over: Partial<DodoWebhookBody["data"]> = {}, type = "subscription.active"): DodoWebhookBody => ({
  type,
  business_id: "biz_1",
  timestamp: new Date().toISOString(),
  data: {
    payload_type: "Subscription",
    subscription_id: "sub_1",
    product_id: "prod_starter",
    status: "active",
    next_billing_date: "2027-01-01T00:00:00Z",
    cancel_at_next_billing_date: false,
    customer: { customer_id: "cus_1", email: "a@b.io" },
    metadata: { workspace_id: "ws_1" },
    ...over,
  },
});

describe("applyDodoEvent", () => {
  it("writes the subscription and sets the workspace plan from the product id", async () => {
    const { db, calls } = fakeAdmin();
    const outcome = await applyDodoEvent(db as never, "evt_1", body());
    expect(outcome).toBe("applied");
    const upsert = calls.find((c) => c.table === "subscriptions" && c.op === "upsert")!.payload as Record<string, unknown>;
    expect(upsert).toMatchObject({ workspace_id: "ws_1", plan: "starter", status: "active" });
    const update = calls.find((c) => c.table === "workspaces")!.payload as Record<string, unknown>;
    expect(update).toEqual({ plan: "starter" });
  });

  it("is idempotent: a repeated webhook-id changes nothing", async () => {
    const { db, calls } = fakeAdmin({ duplicate: true });
    const outcome = await applyDodoEvent(db as never, "evt_1", body());
    expect(outcome).toBe("duplicate");
    expect(calls.some((c) => c.table === "subscriptions")).toBe(false);
    expect(calls.some((c) => c.table === "workspaces")).toBe(false);
  });

  it("falls back to the subscription's existing workspace when metadata is missing", async () => {
    const { db, calls } = fakeAdmin({ existingWorkspaceId: "ws_2" });
    await applyDodoEvent(db as never, "evt_2", body({ metadata: undefined }));
    const upsert = calls.find((c) => c.table === "subscriptions" && c.op === "upsert")!.payload as Record<string, unknown>;
    expect(upsert.workspace_id).toBe("ws_2");
  });

  it("sets the workspace plan to none on cancellation or expiry", async () => {
    for (const type of ["subscription.cancelled", "subscription.expired"]) {
      const { db, calls } = fakeAdmin();
      await applyDodoEvent(db as never, `evt_${type}`, body({}, type));
      const update = calls.find((c) => c.table === "workspaces")!.payload as Record<string, unknown>;
      expect(update).toEqual({ plan: "none" });
    }
  });

  it("does nothing destructive when no workspace can be found at all", async () => {
    const { db, calls } = fakeAdmin();
    const outcome = await applyDodoEvent(db as never, "evt_3", body({ metadata: undefined }));
    expect(outcome).toBe("applied");
    expect(calls.some((c) => c.table === "subscriptions" || c.table === "workspaces")).toBe(false);
  });
});
