import { afterEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { config, middleware } from "./middleware";

const visit = (path: string) => middleware(new NextRequest(`https://www.citemerit.com${path}`));

afterEach(() => vi.unstubAllEnvs());

describe("product lock", () => {
  it.each(["/dashboard", "/dashboard/settings", "/onboarding?domain=a.com", "/audit/a.com?instant=1"])(
    "sends %s to the waitlist in production",
    (path) => {
      vi.stubEnv("NODE_ENV", "production");
      vi.stubEnv("PRODUCT_ACCESS", "");
      const response = visit(path);
      expect(response.status).toBe(307);
      expect(response.headers.get("location")).toBe("https://www.citemerit.com/?waitlist=1");
    }
  );

  it("stays open in local development", () => {
    vi.stubEnv("NODE_ENV", "development");
    expect(visit("/dashboard").headers.get("location")).toBeNull();
  });

  it("opens only for the exact value open", () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("PRODUCT_ACCESS", "true");
    expect(visit("/dashboard").status).toBe(307);
    vi.stubEnv("PRODUCT_ACCESS", "open");
    expect(visit("/dashboard").headers.get("location")).toBeNull();
  });

  it("covers every product route", () => {
    expect(config.matcher).toEqual(
      expect.arrayContaining(["/dashboard/:path*", "/onboarding/:path*", "/audit/:path*"])
    );
  });
});
