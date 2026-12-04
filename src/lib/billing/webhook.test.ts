import { createHmac } from "node:crypto";
import { describe, expect, it } from "vitest";
import { verifyDodoWebhook } from "./webhook";

const SECRET = "whsec_" + Buffer.from("test-signing-key").toString("base64");

function sign(id: string, timestamp: string, body: string, secret = SECRET) {
  const key = secret.startsWith("whsec_") ? Buffer.from(secret.slice(6), "base64") : Buffer.from(secret);
  const sig = createHmac("sha256", key).update(`${id}.${timestamp}.${body}`).digest("base64");
  return `v1,${sig}`;
}

describe("verifyDodoWebhook", () => {
  const body = JSON.stringify({ type: "subscription.active" });
  const id = "msg_1";

  it("accepts a correctly signed, fresh webhook", () => {
    const timestamp = String(Math.floor(Date.now() / 1000));
    const headers = { id, timestamp, signature: sign(id, timestamp, body) };
    expect(verifyDodoWebhook(body, headers, SECRET)).toBe(true);
  });

  it("accepts a match among several space-separated signatures", () => {
    const timestamp = String(Math.floor(Date.now() / 1000));
    const headers = { id, timestamp, signature: `v0,garbage ${sign(id, timestamp, body)}` };
    expect(verifyDodoWebhook(body, headers, SECRET)).toBe(true);
  });

  it("rejects a tampered body, wrong secret, missing headers, or a stale timestamp", () => {
    const timestamp = String(Math.floor(Date.now() / 1000));
    const headers = { id, timestamp, signature: sign(id, timestamp, body) };
    expect(verifyDodoWebhook(body + "x", headers, SECRET)).toBe(false);
    expect(verifyDodoWebhook(body, headers, "whsec_" + Buffer.from("other").toString("base64"))).toBe(false);
    expect(verifyDodoWebhook(body, { id, timestamp, signature: null }, SECRET)).toBe(false);
    expect(verifyDodoWebhook(body, headers, undefined)).toBe(false);
    const old = String(Math.floor(Date.now() / 1000) - 3600);
    expect(verifyDodoWebhook(body, { id, timestamp: old, signature: sign(id, old, body) }, SECRET)).toBe(false);
  });
});
