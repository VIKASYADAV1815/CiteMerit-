/*
 * Run this before each Phase 13 batch (yourself, then 5 people, then 20, then everyone):
 *   npm run check-config
 * Reads .env.local (or whatever is already in the environment, e.g. on Vercel) and reports
 * which keys are set, without ever printing a value. Nothing here calls any provider.
 */
import { existsSync, readFileSync } from "node:fs";

/* Minimal .env.local reader (no new dependency): only fills in a var that isn't already set, so
   real values already in the environment (e.g. on Vercel) always win. A missing file is fine —
   this is also how the check behaves when run on Vercel itself. */
if (existsSync(".env.local")) {
  for (const line of readFileSync(".env.local", "utf8").split("\n")) {
    const match = /^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/.exec(line);
    if (match && !(match[1] in process.env)) process.env[match[1]] = match[2].replace(/^["']|["']$/g, "");
  }
}

interface Check {
  name: string;
  vars: string[];
  /* "all": every var must be set. "any": at least one must be set (a choice of engines). */
  mode: "all" | "any";
  required: boolean;
  note?: string;
}

const CHECKS: Check[] = [
  { name: "Supabase (database, sign-in)", vars: ["SUPABASE_URL", "SUPABASE_ANON_KEY", "SUPABASE_SECRET_KEY"], mode: "all", required: true },
  {
    name: "At least one AI scan engine",
    vars: ["OPENAI_API_KEY", "GEMINI_API_KEY", "PERPLEXITY_API_KEY"],
    mode: "any",
    required: true,
    note: "OpenAI and Gemini also need their *_MODEL set; see .env.example",
  },
  { name: "CRON_SECRET (worker, weekly email, daily cron)", vars: ["CRON_SECRET"], mode: "all", required: true },
  { name: "Resend (waitlist and weekly emails)", vars: ["RESEND_API_KEY"], mode: "all", required: true },
  {
    name: "Dodo Payments (billing)",
    vars: ["DODO_API_KEY", "DODO_WEBHOOK_SECRET", "DODO_PRODUCT_STARTER", "DODO_PRODUCT_PRO"],
    mode: "all",
    required: true,
    note: "Without this, Settings > Billing cannot start a checkout",
  },
  { name: "ADMIN_EMAILS (so /admin opens for you)", vars: ["ADMIN_EMAILS"], mode: "all", required: false },
  { name: "WAITLIST_ALERT_TO (email you on each signup)", vars: ["WAITLIST_ALERT_TO"], mode: "all", required: false },
  { name: "Sentry error tracking", vars: ["NEXT_PUBLIC_SENTRY_DSN"], mode: "all", required: false },
];

const has = (name: string) => !!process.env[name]?.trim();

let missingRequired = 0;
console.log("CiteMerit config check\n");

for (const check of CHECKS) {
  const set = check.vars.filter(has);
  const ok = check.mode === "all" ? set.length === check.vars.length : set.length > 0;
  if (check.required && !ok) missingRequired++;

  const mark = ok ? "✓" : check.required ? "✗" : "–";
  console.log(`${mark} ${check.name}${check.required ? "" : " (optional)"}`);
  if (!ok) {
    const missing = check.vars.filter((v) => !has(v));
    console.log(`   missing: ${missing.join(", ")}`);
  }
  if (check.note) console.log(`   ${check.note}`);
}

console.log("\nPRODUCT_ACCESS =", JSON.stringify(process.env.PRODUCT_ACCESS ?? ""), process.env.PRODUCT_ACCESS === "open" ? "(product is open to anyone with no sign-in check on this deployment)" : "(locked to invited, signed-in people — the normal setting)");

if (missingRequired > 0) {
  console.log(`\n${missingRequired} required group(s) still missing. Not ready for a real Phase 13 batch yet.`);
  process.exitCode = 1;
} else {
  console.log("\nAll required keys are set. Optional ones above can wait.");
}
