import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { checkNewBrand, checkPromptCount, checkScan, type WorkspaceUsage } from "./limits";

const usage = (over: Partial<WorkspaceUsage>): WorkspaceUsage => ({ plan: "starter", brands: 0, scansThisMonth: 0, ...over });

describe("checkNewBrand", () => {
  it("allows a website under the plan's limit and blocks at it", () => {
    expect(checkNewBrand(usage({ plan: "starter", brands: 0 })).ok).toBe(true);
    expect(checkNewBrand(usage({ plan: "starter", brands: 1 }))).toEqual({
      ok: false,
      reason: "Your plan allows 1 website. Pick a plan to add another.",
    });
    expect(checkNewBrand(usage({ plan: "pro", brands: 2 })).ok).toBe(true);
    expect(checkNewBrand(usage({ plan: "pro", brands: 3 })).ok).toBe(false);
    expect(checkNewBrand(usage({ plan: null, brands: 0 })).ok).toBe(true);
    expect(checkNewBrand(usage({ plan: null, brands: 1 })).ok).toBe(false);
  });
});

describe("checkPromptCount", () => {
  it("compares the submitted count against the plan's limit", () => {
    expect(checkPromptCount(usage({ plan: "starter" }), 10).ok).toBe(true);
    expect(checkPromptCount(usage({ plan: "starter" }), 11)).toEqual({
      ok: false,
      reason: "Your plan allows 10 buyer questions. Remove some, or pick a bigger plan.",
    });
    expect(checkPromptCount(usage({ plan: "pro" }), 15).ok).toBe(true);
    expect(checkPromptCount(usage({ plan: null }), 3).ok).toBe(true);
    expect(checkPromptCount(usage({ plan: null }), 4).ok).toBe(false);
  });
});

describe("checkScan", () => {
  it("blocks once this month's scans reach the plan's limit, and always on no plan", () => {
    expect(checkScan(usage({ plan: "starter", scansThisMonth: 3 })).ok).toBe(true);
    expect(checkScan(usage({ plan: "starter", scansThisMonth: 4 }))).toEqual({
      ok: false,
      reason: "Your plan allows 4 scans a month. Pick a bigger plan for more.",
    });
    expect(checkScan(usage({ plan: "none", scansThisMonth: 0 }))).toEqual({ ok: false, reason: "Pick a plan to run scans." });
    expect(checkScan(usage({ plan: null, scansThisMonth: 0 })).ok).toBe(false);
  });
});
