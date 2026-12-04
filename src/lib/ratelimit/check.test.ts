import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { clientIp, withinRateLimit } from "./check";

describe("clientIp", () => {
  it("reads the first address from x-forwarded-for, and falls back when absent", () => {
    expect(clientIp(new Headers({ "x-forwarded-for": "1.2.3.4, 5.6.7.8" }))).toBe("1.2.3.4");
    expect(clientIp(new Headers())).toBe("unknown");
    expect(clientIp(new Headers({ "x-forwarded-for": "  " }))).toBe("unknown");
  });
});

describe("withinRateLimit", () => {
  const admin = (result: { data?: boolean; error?: { message: string } }) => ({ rpc: vi.fn().mockResolvedValue(result) }) as never;

  it("passes the rule through to the RPC and returns its answer", async () => {
    const db = admin({ data: false });
    expect(await withinRateLimit(db, "login", "a@b.io", { limit: 5, windowSeconds: 60 })).toBe(false);
    expect((db as { rpc: ReturnType<typeof vi.fn> }).rpc).toHaveBeenCalledWith("check_rate_limit", {
      p_bucket: "login",
      p_key: "a@b.io",
      p_limit: 5,
      p_window_seconds: 60,
    });
  });

  it("fails open when the check itself errors", async () => {
    const db = admin({ error: { message: "network down" } });
    expect(await withinRateLimit(db, "login", "a@b.io", { limit: 5, windowSeconds: 60 })).toBe(true);
  });

  it("fails open when given a client factory that throws (e.g. a missing key)", async () => {
    const factory = () => {
      throw new Error("SUPABASE_SECRET_KEY is not set");
    };
    expect(await withinRateLimit(factory, "waitlist", "1.2.3.4", { limit: 5, windowSeconds: 60 })).toBe(true);
  });

  it("accepts a client factory and calls it lazily", async () => {
    const rpc = vi.fn().mockResolvedValue({ data: true });
    const factory = vi.fn(() => ({ rpc }) as never);
    expect(await withinRateLimit(factory, "waitlist", "1.2.3.4", { limit: 5, windowSeconds: 60 })).toBe(true);
    expect(factory).toHaveBeenCalledTimes(1);
  });
});
