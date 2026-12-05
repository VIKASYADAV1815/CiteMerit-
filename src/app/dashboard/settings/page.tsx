import Link from "next/link";
import { withBrand } from "@/components/dashboard/Gate";
import { ApiButton, BillingButton, DeleteAccountButton } from "@/components/dashboard/Interactive";
import { Card, CardTitle, formatDate, Pill } from "@/components/dashboard/ui";
import { isPaidPlan, maxAnswersPerMonth, PLANS } from "@/lib/billing/plans";
import { loadBilling, loadReadiness, loadSetup, loadWeeklyEmail } from "@/lib/dashboard/data";

export const dynamic = "force-dynamic";

const TONE = { pass: "green", warn: "amber", fail: "red", unknown: "neutral" } as const;

export default function SettingsPage() {
  return withBrand(async (brand, email) => {
    const [setup, readiness, weeklyEmail, billing] = await Promise.all([
      loadSetup(brand.id),
      loadReadiness(brand.id),
      loadWeeklyEmail(brand.workspaceId),
      loadBilling(brand.workspaceId),
    ]);
    const editHref = `/onboarding?domain=${encodeURIComponent(brand.domain)}`;

    return (
      <div className="space-y-4">
        <Card>
          <CardTitle
            title="Billing"
            hint={
              billing.plan === "starter" || billing.plan === "pro"
                ? `${PLANS[billing.plan].name} plan, $${PLANS[billing.plan].priceUsd}/month${billing.nextBillingDate ? ` · ${billing.cancelAtPeriodEnd ? "ends" : "renews"} ${formatDate(billing.nextBillingDate)}` : ""}`
                : "No plan yet: scans and new websites are off. Pick a plan to start."
            }
          />
          <dl className="m-0 mb-3 grid grid-cols-[150px_1fr] gap-x-3 gap-y-2 text-[12.5px]">
            <dt className="text-black/45 dark:text-white/45">Websites</dt>
            <dd className="m-0 text-[#141416] dark:text-white">Up to {billing.limits.brands}</dd>
            <dt className="text-black/45 dark:text-white/45">Buyer questions</dt>
            <dd className="m-0 text-[#141416] dark:text-white">Up to {billing.limits.prompts}</dd>
            <dt className="text-black/45 dark:text-white/45">Scans per month</dt>
            <dd className="m-0 text-[#141416] dark:text-white">{billing.limits.scansPerMonth || "None on this plan"}</dd>
            {isPaidPlan(billing.plan) && (
              <>
                <dt className="text-black/45 dark:text-white/45">AI answers checked</dt>
                <dd className="m-0 text-[#141416] dark:text-white">Up to {maxAnswersPerMonth(billing.plan).toLocaleString()} a month</dd>
              </>
            )}
          </dl>
          <div className="flex flex-wrap gap-2">
            {Object.values(PLANS).map((p) => (
              <BillingButton
                key={p.id}
                url="/api/billing/checkout"
                body={{ plan: p.id }}
                label={billing.plan === p.id ? `Current: ${p.name}` : `${billing.plan && billing.plan !== "none" ? "Switch to" : "Pick"} ${p.name} ($${p.priceUsd}/mo)`}
                busyLabel="Opening checkout"
                primary={billing.plan !== p.id}
              />
            ))}
            {billing.hasCustomer && <BillingButton url="/api/billing/portal" label="Manage billing" busyLabel="Opening" />}
          </div>
        </Card>

        <div className="grid gap-4 lg:grid-cols-2">
          <Card>
            <CardTitle
              title="Your product"
              right={
                <Link href={editHref} className="text-[12px] font-medium text-[#E85D26] no-underline">
                  Edit setup
                </Link>
              }
            />
            <dl className="m-0 grid grid-cols-[110px_1fr] gap-x-3 gap-y-2 text-[12.5px]">
              <dt className="text-black/45 dark:text-white/45">Name</dt>
              <dd className="m-0 font-medium text-[#141416] dark:text-white">{brand.name}</dd>
              <dt className="text-black/45 dark:text-white/45">Website</dt>
              <dd className="m-0 text-[#141416] dark:text-white">{brand.domain}</dd>
              <dt className="text-black/45 dark:text-white/45">Category</dt>
              <dd className="m-0 text-[#141416] dark:text-white">{brand.category || "–"}</dd>
              <dt className="text-black/45 dark:text-white/45">What it does</dt>
              <dd className="m-0 text-[#141416] dark:text-white">{brand.summary || "–"}</dd>
            </dl>
          </Card>
          <Card>
            <CardTitle title="Account" />
            <dl className="m-0 grid grid-cols-[110px_1fr] gap-x-3 gap-y-2 text-[12.5px]">
              <dt className="text-black/45 dark:text-white/45">Signed in as</dt>
              <dd className="m-0 text-[#141416] dark:text-white">{email}</dd>
              <dt className="text-black/45 dark:text-white/45">Weekly email</dt>
              <dd className="m-0 flex flex-wrap items-center gap-2 text-[#141416] dark:text-white">
                <span>{weeklyEmail ? "On, every Monday after the weekly scan" : "Off"}</span>
                <ApiButton url="/api/workspace/weekly-email" method="PATCH" body={{ on: !weeklyEmail }} label={weeklyEmail ? "Turn off" : "Turn on"} busyLabel="Saving" />
              </dd>
            </dl>
            <form action="/auth/signout" method="post" className="mt-4">
              <button type="submit" className="rounded-[9px] bg-[#f2f3f6] px-2.5 py-1.5 text-[11.5px] font-medium text-[#141416] dark:text-white hover:bg-[#e8e9ee]">
                Sign out
              </button>
            </form>
          </Card>
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          <Card>
            <CardTitle title="Competitors" hint={`${setup.competitors.length} tracked`} />
            <div className="flex flex-wrap gap-1.5">
              {setup.competitors.length ? (
                setup.competitors.map((c) => <Pill key={c.id}>{c.name}</Pill>)
              ) : (
                <span className="text-[12.5px] text-black/45 dark:text-white/45">None yet.</span>
              )}
            </div>
          </Card>
          <Card>
            <CardTitle title="Buyer questions" hint={`${setup.prompts.filter((p) => p.active).length} active`} />
            <ul className="m-0 list-none space-y-1.5 p-0 text-[12.5px] text-[#141416] dark:text-white">
              {setup.prompts.map((p) => (
                <li key={p.id} className={p.active ? "" : "text-black/35 line-through dark:text-white/35"}>
                  {p.text}
                </li>
              ))}
            </ul>
          </Card>
        </div>

        <Card>
          <CardTitle
            title={`AI-readiness check${readiness?.score !== undefined && readiness?.score !== null ? `: ${readiness.score}/100` : ""}`}
            hint={readiness ? `Checked ${formatDate(readiness.checkedAt)}. It reads ${brand.domain} the way AI search crawlers do.` : `Not run yet for ${brand.domain}.`}
            right={<ApiButton url={`/api/brands/${brand.id}/readiness`} label="Run check" busyLabel="Checking" primary />}
          />
          {readiness && (
            <ul className="m-0 list-none space-y-2 p-0">
              {readiness.items.map((item) => (
                <li key={item.id} className="rounded-[12px] bg-[#f7f8fa] px-3.5 py-2.5 dark:bg-white/[0.03]">
                  <div className="flex flex-wrap items-center gap-2">
                    <Pill tone={TONE[item.status]}>{item.status}</Pill>
                    <span className="text-[12.5px] font-medium text-[#141416] dark:text-white">{item.label}</span>
                  </div>
                  <p className="m-0 mt-1 text-[12px] font-light leading-[1.5] text-black/55 dark:text-white/55">{item.detail}</p>
                  {item.fix && <p className="m-0 mt-1 text-[12px] leading-[1.5] text-[#141416] dark:text-white">Fix: {item.fix}</p>}
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card>
          <CardTitle title="Delete account" hint="Removes your website, scans, actions, drafts and sign-in for good. This cannot be undone." />
          <DeleteAccountButton confirmWith={brand.domain} />
        </Card>
      </div>
    );
  });
}
