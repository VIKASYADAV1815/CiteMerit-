import { withBrand } from "@/components/dashboard/Gate";
import { ApiButton } from "@/components/dashboard/Interactive";
import { Card, CardTitle, EmptyState, EngineLogo, Pill } from "@/components/dashboard/ui";
import { loadReport } from "@/lib/dashboard/data";

export const dynamic = "force-dynamic";

const STATUS = {
  missing_you: { label: "Leaves you out", tone: "orange" },
  lists_you: { label: "Lists you", tone: "green" },
  not_checked: { label: "Not checked yet", tone: "neutral" },
  could_not_check: { label: "Could not check", tone: "amber" },
} as const;

const THREAD_HOSTS = /(^|\.)(reddit\.com|news\.ycombinator\.com|x\.com|twitter\.com|quora\.com|indiehackers\.com|producthunt\.com)$/;

export default function SourceGapsPage() {
  return withBrand(async (brand) => {
    const report = await loadReport(brand.id);
    const s = report?.summary;
    if (!s) return <EmptyState title="No cited pages yet" body="After a scan, the pages AI answers cited show up here, with which of them leave you out." />;

    return (
      <div className="space-y-4">
        <Card>
          <CardTitle
            title="Cited pages"
            hint={`${s.coverage.cited} pages were cited. ${s.coverage.checked} checked: ${s.coverage.listsYou} list you, ${s.gaps.length} leave you out. Pages that need JavaScript are marked "could not check" rather than guessed.`}
          />
          {s.sources.length === 0 ? (
            <p className="m-0 text-[12.5px] text-black/45 dark:text-white/45">The answers in this scan did not cite any pages.</p>
          ) : (
            <div className="space-y-2">
              {s.sources.map((source) => {
                const gap = s.gaps.find((g) => g.source.id === source.id);
                const status = STATUS[source.status];
                const isThread = THREAD_HOSTS.test(source.host);
                return (
                  <article key={source.id} className="rounded-[12px] bg-[#f7f8fa] px-3.5 py-3 dark:bg-white/[0.03]">
                    <div className="flex flex-wrap items-center gap-2">
                      <Pill tone={status.tone}>{status.label}</Pill>
                      {gap && <Pill tone={gap.priority === 1 ? "orange" : "neutral"}>P{gap.priority}</Pill>}
                      <a href={source.url} target="_blank" rel="noreferrer" className="min-w-0 flex-1 truncate text-[13px] font-medium text-[#141416] dark:text-white">
                        {source.title ?? source.host}
                      </a>
                      <span className="flex items-center gap-1.5 text-[11.5px] tabular-nums text-black/45 dark:text-white/45">
                        cited {source.citedIn}×
                        <span className="flex items-center gap-1">
                          {source.engines.map((e) => (
                            <EngineLogo key={e} label={e} size={16} />
                          ))}
                        </span>
                      </span>
                    </div>
                    <p className="m-0 mt-1.5 text-[12px] font-light leading-[1.5] text-black/55 dark:text-white/55">
                      {gap?.why ?? (source.rivalsListed.length ? `Lists ${source.rivalsListed.join(", ")}.` : source.host)}
                    </p>
                    {source.status === "missing_you" && (
                      <div className="mt-2.5">
                        <ApiButton
                          url={`/api/brands/${brand.id}/drafts`}
                          body={{ kind: isThread ? "reply" : "outreach_email", sourceId: source.id }}
                          label={isThread ? "Draft a reply" : "Draft an email to the author"}
                          busyLabel="Drafting"
                          goTo="/dashboard/content"
                        />
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </Card>
      </div>
    );
  });
}
