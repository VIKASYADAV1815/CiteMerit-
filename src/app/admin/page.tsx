import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Card, CardTitle, formatDate, Pill } from "@/components/dashboard/ui";
import { loadAdminOverview } from "@/lib/admin/data";
import { isAdminEmail } from "@/lib/admin/isAdmin";
import { createAdminClient, createAuthClient } from "@/lib/supabase/server";

export const metadata: Metadata = { robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

/* Founder-only. Middleware already keeps everyone else out; this check is the same rule applied
   again, in case the middleware matcher ever drifts. */
export default async function AdminPage() {
  const auth = await createAuthClient();
  const { data: userData } = await auth.auth.getUser();
  if (!isAdminEmail(userData.user?.email)) redirect("/");

  const overview = await loadAdminOverview(createAdminClient());
  const plans = { starter: "Starter", pro: "Pro", none: "No plan", invite: "No plan" } as const;

  return (
    <div className="mx-auto max-w-[1000px] space-y-4 p-6">
      <h1 className="m-0 text-[22px] font-medium tracking-[-0.02em] text-[#141416]">Admin</h1>

      <Card>
        <CardTitle title="Waitlist" hint={`${overview.waitlistTotal} people waiting (test signups excluded)`} />
        {overview.waitlistRecent.length === 0 ? (
          <p className="m-0 text-[12.5px] text-black/45">No signups yet.</p>
        ) : (
          <ul className="m-0 list-none space-y-2 p-0">
            {overview.waitlistRecent.map((w) => (
              <li key={w.email} className="rounded-[10px] bg-[#f7f8fa] px-3 py-2 text-[12.5px]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-medium text-[#141416]">{w.email}</span>
                  <span className="text-black/40">{formatDate(w.createdAt)}</span>
                </div>
                <div className="mt-0.5 text-black/55">{w.productUrl}</div>
                {w.problem && <div className="mt-0.5 text-black/45">{w.problem}</div>}
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card>
        <CardTitle title="Invites" hint={`${overview.invites.length} invited`} />
        <ul className="m-0 list-none space-y-1.5 p-0 text-[12.5px]">
          {overview.invites.map((i) => (
            <li key={i.email} className="flex flex-wrap items-center justify-between gap-2 border-t border-black/[0.06] py-1.5 first:border-0 first:pt-0">
              <span className="text-[#141416]">
                {i.email}
                {i.note && <span className="ml-2 text-black/40">{i.note}</span>}
              </span>
              <Pill tone={i.acceptedAt ? "green" : "neutral"}>{i.acceptedAt ? `Signed in ${formatDate(i.acceptedAt)}` : "Not signed in yet"}</Pill>
            </li>
          ))}
        </ul>
      </Card>

      <Card>
        <CardTitle
          title="Usage this month, by workspace"
          hint="Scans and AI answers run; usage_events has no dollar cost yet, so none is shown here."
        />
        {overview.workspaces.length === 0 ? (
          <p className="m-0 text-[12.5px] text-black/45">No workspaces yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] border-collapse text-[12.5px]">
              <thead>
                <tr className="text-left text-black/40">
                  <th className="pb-2 font-medium">Workspace</th>
                  <th className="pb-2 font-medium">Plan</th>
                  <th className="pb-2 font-medium">Scans</th>
                  <th className="pb-2 font-medium">Answers</th>
                  <th className="pb-2 font-medium">Tokens (in / out)</th>
                  <th className="pb-2 font-medium">Search calls</th>
                </tr>
              </thead>
              <tbody>
                {overview.workspaces.map((w) => (
                  <tr key={w.id} className="border-t border-black/[0.06]">
                    <td className="py-2 font-medium text-[#141416]">{w.domain ?? w.name}</td>
                    <td className="py-2">
                      <Pill tone={w.plan === "starter" || w.plan === "pro" ? "green" : "neutral"}>{plans[(w.plan as keyof typeof plans) ?? "none"] ?? w.plan}</Pill>
                    </td>
                    <td className="py-2 tabular-nums">{w.scansThisMonth}</td>
                    <td className="py-2 tabular-nums">{w.answersThisMonth}</td>
                    <td className="py-2 tabular-nums">
                      {w.inputTokensThisMonth.toLocaleString()} / {w.outputTokensThisMonth.toLocaleString()}
                    </td>
                    <td className="py-2 tabular-nums">{w.searchCallsThisMonth}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
