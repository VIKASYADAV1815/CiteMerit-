/*
 * Plan catalog. Prices are a starting guess (see plan.md); change them here and nowhere else.
 * Each plan's Dodo product id comes from its own env var, so test and live mode use different
 * products without touching code.
 */

export type PlanId = "starter" | "pro";

export interface Plan {
  id: PlanId;
  name: string;
  priceUsd: number;
  limits: { brands: number; prompts: number; scansPerMonth: number };
  productIdEnv: string;
}

export const PLANS: Record<PlanId, Plan> = {
  starter: {
    id: "starter",
    name: "Starter",
    priceUsd: 39,
    limits: { brands: 1, prompts: 10, scansPerMonth: 4 },
    productIdEnv: "DODO_PRODUCT_STARTER",
  },
  pro: {
    id: "pro",
    name: "Pro",
    priceUsd: 99,
    limits: { brands: 3, prompts: 15, scansPerMonth: 20 },
    productIdEnv: "DODO_PRODUCT_PRO",
  },
};

export function planProductId(plan: PlanId): string | undefined {
  return process.env[PLANS[plan].productIdEnv];
}

export function planForProductId(productId: string): PlanId | null {
  for (const plan of Object.values(PLANS)) {
    if (planProductId(plan.id) === productId) return plan.id;
  }
  return null;
}

/* A workspace's effective limits. 'invite' (old test workspaces) and no row at all both read as
   the free preview: can look around, cannot run anything that costs money. 'none' is an expired
   or cancelled subscription, same limits. */
export function limitsForPlan(plan: string | null | undefined): Plan["limits"] {
  if (plan === "starter" || plan === "pro") return PLANS[plan].limits;
  return { brands: 1, prompts: 3, scansPerMonth: 0 };
}

export function isPaidPlan(plan: string | null | undefined): plan is PlanId {
  return plan === "starter" || plan === "pro";
}

/* Same cap as SCAN_LIMITS.maxAnswersPerScan in src/lib/scan/runner.ts (kept separate so this file
   stays import-safe from client/landing code). Used only to describe a plan's ceiling in plain
   numbers ("up to N AI answers a month"), not to enforce anything. */
const MAX_ANSWERS_PER_SCAN = 120;

export function maxAnswersPerMonth(planId: PlanId): number {
  return PLANS[planId].limits.scansPerMonth * MAX_ANSWERS_PER_SCAN;
}
