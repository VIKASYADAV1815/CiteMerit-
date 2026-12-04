import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("@/lib/supabase/server", () => ({ createAdminClient: vi.fn() }));

import { isWorkerRequest } from "./worker";

describe("isWorkerRequest", () => {
  it("accepts only the exact bearer secret", () => {
    expect(isWorkerRequest("Bearer s3cret", "s3cret")).toBe(true);
    expect(isWorkerRequest("Bearer s3cre", "s3cret")).toBe(false);
    expect(isWorkerRequest("s3cret", "s3cret")).toBe(false);
    expect(isWorkerRequest(null, "s3cret")).toBe(false);
  });

  it("refuses everything when no secret is configured", () => {
    expect(isWorkerRequest("Bearer ", "")).toBe(false);
    expect(isWorkerRequest("Bearer undefined", undefined)).toBe(false);
  });
});
