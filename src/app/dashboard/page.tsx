import Link from "next/link";
import { Lightbulb } from "lucide-react";
import { ActionCard } from "@/components/dashboard/ActionCard";
import { TrendChart } from "@/components/dashboard/TrendChart";
import { withBrand } from "@/components/dashboard/Gate";
import { Card, CardTitle, CompetitorLogo, EmptyState, formatDate, Pill, Stat } from "@/components/dashboard/ui";
import { loadLatestScan, loadReadiness, loadReport, loadSetup, loadTrend, loadWeeklyActions } from "@/lib/dashboard/data";

export const dynamic = "force-dynamic";

export default function OverviewPage() {
  return withBrand(async (brand, email) => {
    const [report, readiness, scan, actions, trend, setup] = await Promise.all([
      loadReport(brand.id),
      loadReadiness(brand.id),
      loadLatestScan(brand.id),
      loadWeeklyActions(brand),
      loadTrend(brand.id),
      loadSetup(brand.id),
    ]);
    const s = report?.summary ?? null;
    const scanning = scan && (scan.status === "queued" || scan.status === "running");
    const domainByCompetitor = new Map(setup.competitors.filter((c) => c.domain).map((c) => [c.name, c.domain as string]));
    const firstName = (email.split("@")[0] ?? "there").replace(/[^a-zA-Z0-9]+/g, " ").trim() || "there";

    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 px-1">
          <div className="min-w-0">
            <p className="m-0 font-mono text-[10.5px] uppercase tracking-[0.06em] text-black/40 dark:text-white/40">
              {brand.name} · {brand.domain}
            </p>
            <h2 className="m-0 mt-1 text-[22px] font-medium leading-[1.15] tracking-[-0.025em] text-[#141416] dark:text-white sm:text-[24px]">
              Welcome back, {firstName.charAt(0).toUpperCase() + firstName.slice(1)}
            </h2>
            <p className="m-0 mt-1 max-w-[520px] text-[12.5px] font-light leading-[1.5] text-black/55 dark:text-white/50">
              {s
                ? `Named in ${s.named} of ${s.answers} answers (${s.namedRate}%) as of the scan on ${formatDate(report?.scan?.finishedAt ?? report?.scan?.createdAt)}.`
                : scanning
                  ? "Your first scan is running now."
                  : "Run your first scan to see where AI leaves you out."}
            </p>
          </div>
          <Link
            href="/dashboard/actions"
            className="inline-flex h-[34px] shrink-0 items-center gap-1.5 rounded-[9px] bg-[#E85D26] px-3.5 text-[12px] font-medium text-white no-underline transition-opacity hover:opacity-85"
          >
            Open this week&apos;s plan
          </Link>
        </div>

        {actions.length > 0 && (
          <div className="flex items-start gap-2.5 px-1 text-[12.5px] text-black/65 dark:text-white/65">
            <Lightbulb className="mt-[1px] h-[15px] w-[15px] shrink-0 text-[#E85D26]" />
            <p className="m-0">
              <span className="font-medium text-[#141416] dark:text-white">Top suggestion:</span> {actions[0].title}
              {actions[0].why ? ` — ${actions[0].why}` : ""}
            </p>
          </div>
        )}

        {scanning && (
          <Card>
            <p className="m-0 text-[13px] text-black/60 dark:text-white/60">
              A scan is running: {scan.tasks.done + scan.tasks.failed} of{" "}
              {scan.tasks.queued + scan.tasks.running + scan.tasks.done + scan.tasks.failed} answers so far. Results appear here as they come in.
            </p>
            <p className="m-0 mt-1 text-[11.5px] font-light text-black/40 dark:text-white/40">
              A full scan usually takes a few minutes. Larger ones can take longer — feel free to close this and check back; nothing is lost.
            </p>
          </Card>
        )}

        {!s ? (
          !scanning && (
            <EmptyState
              title="No scan results yet"
              body={scan?.status === "failed" ? `The last scan failed: ${scan.error ?? "unknown error"}. Check the engine keys and run it again.` : "Run your first scan from the top right. It asks ChatGPT, Gemini and Perplexity your buyer questions."}
            />
          )
        ) : (
          <>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <Stat
                label="Named in AI answers"
                value={`${s.named} of ${s.answers}`}
                sub={`${s.namedRate}% of answers${s.averagePosition ? ` · average position ${s.averagePosition}` : ""}`}
              />
              <Stat
                label="Cited pages that list you"
                value={`${s.coverage.listsYou} of ${s.coverage.checked}`}
                sub={`${s.coverage.cited} pages cited, ${s.coverage.checked} checked so far`}
              />
              <Stat label="Source gaps" value={s.gaps.length} sub="Cited pages that leave you out" />
              <Stat
                label="AI-readiness"
                value={readiness?.score ?? "–"}
                sub={readiness ? `Checked ${formatDate(readiness.checkedAt)}${readiness.previousScore !== null && readiness.previousScore !== readiness.score ? ` · was ${readiness.previousScore}` : ""}` : "Not checked yet"}
              />
            </div>
            <p className="m-0 px-1 text-[11.5px] font-light text-black/40 dark:text-white/40">
              From the scan of {formatDate(report?.scan?.finishedAt ?? report?.scan?.createdAt)}. AI answers change between runs, so read these as a starting picture.
            </p>
          </>
        )}

        {trend && (
          <Card>
            <CardTitle
              title="Named in AI answers over time"
              hint="Each dot is one scan. Numbered lines are days you marked an action done. They sit side by side here; that does not prove one caused the other."
            />
            <TrendChart trend={trend} />
          </Card>
        )}

        <Card>
          <CardTitle
            title="This week's actions"
            hint="Picked from your scan and site check."
            right={
              <Link href="/dashboard/actions" className="text-[12px] font-medium text-[#E85D26] no-underline">
                Open plan
              </Link>
            }
          />
          {actions.length === 0 ? (
            <p className="m-0 text-[12.5px] text-black/45 dark:text-white/45">No actions yet. They appear after your first scan or site check.</p>
          ) : (
            <div className="space-y-2.5">
              {actions.slice(0, 3).map((a) => (
                <ActionCard key={a.id} action={a} brandId={brand.id} brandName={brand.name} compact />
              ))}
            </div>
          )}
        </Card>

        {s && (
          <div className="grid gap-4 lg:grid-cols-2">
            <Card>
              <CardTitle title="Who AI names instead" hint="Share of answers that named each competitor." />
              {s.rivals.length === 0 ? (
                <p className="m-0 text-[12.5px] text-black/45 dark:text-white/45">No competitors were named.</p>
              ) : (
                <ul className="m-0 list-none space-y-3 p-0">
                  {s.rivals.slice(0, 6).map((r, i) => (
                    <li key={r.name} className="text-[12.5px]">
                      <div className="flex items-center gap-2.5">
                        <CompetitorLogo name={r.name} domain={domainByCompetitor.get(r.name)} size={22} />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-baseline justify-between gap-2">
                            <span className="truncate font-medium text-[#141416] dark:text-white">{r.name}</span>
                            <span className="shrink-0 tabular-nums text-black/50 dark:text-white/50">
                              {r.answers} answers · {r.share}%
                            </span>
                          </div>
                          <div className="mt-1.5 h-[6px] overflow-hidden rounded-[3px] bg-black/[0.06] dark:bg-white/10">
                            <div
                              className="h-full rounded-[3px]"
                              style={{
                                width: `${Math.min(100, r.share)}%`,
                                background: i === 0 ? "linear-gradient(90deg, #E85D26, #f08a5c)" : "linear-gradient(90deg, #141416, #3a3a3d)",
                              }}
                            />
                          </div>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
            <Card>
              <CardTitle
                title="Biggest source gaps"
                right={
                  <Link href="/dashboard/citations" className="text-[12px] font-medium text-[#E85D26] no-underline">
                    All sources
                  </Link>
                }
              />
              {s.gaps.length === 0 ? (
                <p className="m-0 text-[12.5px] text-black/45 dark:text-white/45">
                  {s.coverage.checked < s.coverage.cited
                    ? "Cited pages are still being checked — a few land every few minutes, this list fills in on its own."
                    : "No checked page leaves you out."}
                </p>
              ) : (
                <ul className="m-0 list-none space-y-2.5 p-0">
                  {s.gaps.slice(0, 4).map((g) => (
                    <li
                      key={g.source.id}
                      className="rounded-[10px] border border-black/[0.05] bg-black/[0.015] p-2.5 dark:border-white/[0.06] dark:bg-white/[0.02]"
                    >
                      <div className="flex items-center gap-2">
                        <Pill tone={g.priority === 1 ? "orange" : "neutral"}>P{g.priority}</Pill>
                        <img
                          src={`https://www.google.com/s2/favicons?domain=${g.source.host}&sz=32`}
                          alt=""
                          width={14}
                          height={14}
                          className="shrink-0 rounded-[3px]"
                        />
                        <a
                          href={g.source.url}
                          target="_blank"
                          rel="noreferrer"
                          className="truncate text-[12.5px] font-medium text-[#141416] no-underline hover:underline dark:text-white"
                        >
                          {g.source.title ?? g.source.host}
                        </a>
                      </div>
                      <p className="m-0 mt-1.5 pl-[2px] text-[12px] font-light leading-[1.5] text-black/50 dark:text-white/50">{g.why}</p>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          </div>
        )}
      </div>
    );
  });
}
