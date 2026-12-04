import Link from "next/link";
import { ActionCard } from "@/components/dashboard/ActionCard";
import { TrendChart } from "@/components/dashboard/TrendChart";
import { withBrand } from "@/components/dashboard/Gate";
import { Card, CardTitle, EmptyState, formatDate, Pill, Stat } from "@/components/dashboard/ui";
import { loadLatestScan, loadReadiness, loadReport, loadTrend, loadWeeklyActions } from "@/lib/dashboard/data";

export const dynamic = "force-dynamic";

export default function OverviewPage() {
  return withBrand(async (brand) => {
    const [report, readiness, scan, actions, trend] = await Promise.all([
      loadReport(brand.id),
      loadReadiness(brand.id),
      loadLatestScan(brand.id),
      loadWeeklyActions(brand),
      loadTrend(brand.id),
    ]);
    const s = report?.summary ?? null;
    const scanning = scan && (scan.status === "queued" || scan.status === "running");

    return (
      <div className="space-y-4">
        {scanning && (
          <Card>
            <p className="m-0 text-[13px] text-black/60">
              A scan is running: {scan.tasks.done + scan.tasks.failed} of{" "}
              {scan.tasks.queued + scan.tasks.running + scan.tasks.done + scan.tasks.failed} answers so far. Results appear here when it finishes.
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
            <p className="m-0 px-1 text-[11.5px] font-light text-black/40">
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
            <p className="m-0 text-[12.5px] text-black/45">No actions yet. They appear after your first scan or site check.</p>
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
                <p className="m-0 text-[12.5px] text-black/45">No competitors were named.</p>
              ) : (
                <ul className="m-0 list-none space-y-2 p-0">
                  {s.rivals.slice(0, 6).map((r) => (
                    <li key={r.name} className="text-[12.5px]">
                      <div className="flex justify-between">
                        <span className="font-medium text-[#141416]">{r.name}</span>
                        <span className="tabular-nums text-black/50">{r.answers} answers · {r.share}%</span>
                      </div>
                      <div className="mt-1 h-[5px] rounded-full bg-black/[0.06]">
                        <div className="h-full rounded-full bg-[#141416]/70" style={{ width: `${Math.min(100, r.share)}%` }} />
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
                <p className="m-0 text-[12.5px] text-black/45">
                  {s.coverage.checked < s.coverage.cited ? "Cited pages are still being checked." : "No checked page leaves you out."}
                </p>
              ) : (
                <ul className="m-0 list-none space-y-3 p-0">
                  {s.gaps.slice(0, 4).map((g) => (
                    <li key={g.source.id}>
                      <div className="flex items-center gap-2">
                        <Pill tone={g.priority === 1 ? "orange" : "neutral"}>P{g.priority}</Pill>
                        <a href={g.source.url} target="_blank" rel="noreferrer" className="truncate text-[12.5px] font-medium text-[#141416]">
                          {g.source.title ?? g.source.host}
                        </a>
                      </div>
                      <p className="m-0 mt-1 text-[12px] font-light leading-[1.5] text-black/50">{g.why}</p>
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
