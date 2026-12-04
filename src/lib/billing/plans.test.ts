import { describe, expect, it } from "vitest";
import { isPaidPlan, limitsForPlan, planForProductId, planProductId } from "./plans";

describe("limitsForPlan", () => {
  it("gives paying plans their own limits, and everything else the free preview", () => {
    expect(limitsForPlan("starter")).toEqual({ brands: 1, prompts: 10, scansPerMonth: 4 });
    expect(limitsForPlan("pro")).toEqual({ brands: 3, prompts: 15, scansPerMonth: 20 });
    expect(limitsForPlan("none")).toEqual({ brands: 1, prompts: 3, scansPerMonth: 0 });
    expect(limitsForPlan("invite")).toEqual({ brands: 1, prompts: 3, scansPerMonth: 0 });
    expect(limitsForPlan(null)).toEqual({ brands: 1, prompts: 3, scansPerMonth: 0 });
  });
});

describe("isPaidPlan", () => {
  it("is true only for starter and pro", () => {
    expect(isPaidPlan("starter")).toBe(true);
    expect(isPaidPlan("pro")).toBe(true);
    expect(isPaidPlan("none")).toBe(false);
    expect(isPaidPlan(undefined)).toBe(false);
  });
});

describe("planProductId / planForProductId", () => {
  it("round-trips through the env vars", () => {
    const prev = { starter: process.env.DODO_PRODUCT_STARTER, pro: process.env.DODO_PRODUCT_PRO };
    process.env.DODO_PRODUCT_STARTER = "prod_starter_test";
    process.env.DODO_PRODUCT_PRO = "prod_pro_test";
    expect(planProductId("starter")).toBe("prod_starter_test");
    expect(planForProductId("prod_pro_test")).toBe("pro");
    expect(planForProductId("prod_unknown")).toBeNull();
    process.env.DODO_PRODUCT_STARTER = prev.starter;
    process.env.DODO_PRODUCT_PRO = prev.pro;
  });
});
