import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest, NextResponse } from "next/server";

const session = vi.hoisted(() => ({ user: null as null | { id: string } }));
vi.mock("@/lib/supabase/middleware", () => ({
  readSession: vi.fn(async () => ({ user: session.user, response: NextResponse.next() })),
}));

import { config, middleware } from "./middleware";

const visit = (path: string) => middleware(new NextRequest(`https://www.citemerit.com${path}`));

beforeEach(() => {
  session.user = null;
});
afterEach(() => vi.unstubAllEnvs());

describe("product lock", () => {
  it.each(["/dashboard", "/dashboard/settings", "/onboarding?domain=a.com", "/audit/a.com?instant=1"])(
    "sends a signed-out visitor from %s to the waitlist in production",
    async (path) => {
      vi.stubEnv("NODE_ENV", "production");
      vi.stubEnv("PRODUCT_ACCESS", "");
      const response = await visit(path);
      expect(response.status).toBe(307);
      expect(response.headers.get("location")).toBe("https://www.citemerit.com/?waitlist=1");
    }
  );

  it("lets a signed-in (invited) user through in production", async () => {
    vi.stubEnv("NODE_ENV", "production");
    session.user = { id: "u1" };
    expect((await visit("/dashboard")).headers.get("location")).toBeNull();
  });

  it("stays open in local development", async () => {
    vi.stubEnv("NODE_ENV", "development");
    expect((await visit("/dashboard")).headers.get("location")).toBeNull();
  });

  it("opens without sign-in only for the exact value open", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("PRODUCT_ACCESS", "true");
    expect((await visit("/dashboard")).status).toBe(307);
    vi.stubEnv("PRODUCT_ACCESS", "open");
    expect((await visit("/dashboard")).headers.get("location")).toBeNull();
  });

  it("covers every product route", () => {
    expect(config.matcher).toEqual(
      expect.arrayContaining(["/dashboard/:path*", "/onboarding/:path*", "/audit/:path*"])
    );
  });
});
