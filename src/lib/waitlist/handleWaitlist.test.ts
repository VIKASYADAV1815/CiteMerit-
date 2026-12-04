import { describe, expect, it, vi } from "vitest";
import { handleWaitlist } from "./handleWaitlist";

const config = { url: "https://db.example.com/", key: "sb_publishable_test" };
const reply = (status: number) => vi.fn(async () => new Response(null, { status }));
const valid = { email: " Founder@Startup.io ", productUrl: "startup.io", problem: "" };

describe("handleWaitlist", () => {
  it("stores a valid signup with a cleaned email", async () => {
    const send = reply(201);
    const result = await handleWaitlist(valid, config, send);

    expect(result).toEqual({
      status: 200,
      body: { ok: true },
      joined: { email: "founder@startup.io", productUrl: "startup.io", problem: "" },
    });
    const [url, init] = send.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("https://db.example.com/rest/v1/waitlist");
    expect(JSON.parse(init.body as string)).toEqual({
      email: "founder@startup.io",
      product_url: "startup.io",
      problem: null,
    });
  });

  it("does not send Authorization for a publishable key", async () => {
    const send = reply(201);
    await handleWaitlist(valid, config, send);
    const headers = (send.mock.calls[0] as unknown as [string, RequestInit])[1].headers as Record<string, string>;
    expect(headers.Authorization).toBeUndefined();
  });

  it("sends Authorization for a legacy JWT anon key", async () => {
    const send = reply(201);
    await handleWaitlist(valid, { ...config, key: "eyJabc" }, send);
    const headers = (send.mock.calls[0] as unknown as [string, RequestInit])[1].headers as Record<string, string>;
    expect(headers.Authorization).toBe("Bearer eyJabc");
  });

  it("answers the same way for an email that already signed up, and marks no new signup", async () => {
    expect(await handleWaitlist(valid, config, reply(409))).toEqual({ status: 200, body: { ok: true } });
  });

  it("quietly accepts and drops bot submissions", async () => {
    const send = reply(201);
    const result = await handleWaitlist({ ...valid, company: "Bot Inc" }, config, send);
    expect(result.body.ok).toBe(true);
    expect(result.joined).toBeUndefined();
    expect(send).not.toHaveBeenCalled();
  });

  it.each([
    [{ ...valid, email: "not-an-email" }, "valid email"],
    [{ ...valid, productUrl: "" }, "product website"],
    [{ ...valid, problem: "x".repeat(1001) }, "1000 characters"],
  ])("rejects bad input", async (input, message) => {
    const send = reply(201);
    const result = await handleWaitlist(input, config, send);
    expect(result.status).toBe(400);
    expect(result.body.error).toContain(message);
    expect(send).not.toHaveBeenCalled();
  });

  it("reports when storage is not configured", async () => {
    expect((await handleWaitlist(valid, {}, reply(201))).status).toBe(503);
  });

  it("reports a storage failure without leaking details", async () => {
    const quiet = vi.spyOn(console, "error").mockImplementation(() => {});
    const result = await handleWaitlist(valid, config, reply(500));
    expect(result).toEqual({ status: 502, body: { ok: false, error: "Something went wrong on our side. Please try again." } });
    quiet.mockRestore();
  });
});
