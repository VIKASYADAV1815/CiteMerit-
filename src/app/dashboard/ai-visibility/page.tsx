import { withBrand } from "@/components/dashboard/Gate";
import { Card, CardTitle, EmptyState, EngineLabel, formatDate, Pill } from "@/components/dashboard/ui";
import { ENGINE_LABELS } from "@/lib/analysis/summary";
import { loadAnswers, loadReport } from "@/lib/dashboard/data";

export const dynamic = "force-dynamic";

export default function AiVisibilityPage() {
  return withBrand(async (brand) => {
    const report = await loadReport(brand.id);
    const s = report?.summary;
    if (!report?.scan || !s) {
      return <EmptyState title="No scan results yet" body="Run a scan to see how often ChatGPT, Gemini and Perplexity name you." />;
    }
    const answers = await loadAnswers(report.scan.id);

    return (
      <div className="space-y-4">
        <p className="m-0 px-1 text-[12px] font-light text-black/45 dark:text-white/45">
          Scan of {formatDate(report.scan.finishedAt ?? report.scan.createdAt)}: {s.answers} answers. Engines are the providers&apos; APIs, which can differ from their consumer apps.
          {report.scan.error ? ` ${report.scan.error}` : ""}
        </p>

        <div className="grid gap-4 lg:grid-cols-[1fr_1.4fr]">
          <Card>
            <CardTitle title="By engine" />
            <table className="w-full text-[12.5px]">
              <thead>
                <tr className="text-left text-[11px] text-black/40 dark:text-white/40">
                  <th className="pb-2 font-medium">Engine</th>
                  <th className="pb-2 text-right font-medium">Named</th>
                </tr>
              </thead>
              <tbody>
                {s.byEngine.map((e) => (
                  <tr key={e.engine} className="border-t border-black/[0.05] dark:border-white/[0.08]">
                    <td className="py-2 font-medium text-[#141416] dark:text-white">
                      <EngineLabel label={e.engine} />
                    </td>
                    <td className="py-2 text-right tabular-nums text-black/60 dark:text-white/60">
                      {e.named} of {e.answers} <span className="text-black/35 dark:text-white/35">({e.namedRate}%)</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
          <Card>
            <CardTitle title="By buyer question" hint="Top rival is the competitor named most in that question's answers." />
            <table className="w-full text-[12.5px]">
              <thead>
                <tr className="text-left text-[11px] text-black/40 dark:text-white/40">
                  <th className="pb-2 font-medium">Question</th>
                  <th className="pb-2 text-right font-medium">Named</th>
                  <th className="pb-2 pl-3 text-right font-medium">Top rival</th>
                </tr>
              </thead>
              <tbody>
                {s.byPrompt.map((p) => (
                  <tr key={p.prompt} className="border-t border-black/[0.05] align-top">
                    <td className="py-2 pr-2 text-[#141416] dark:text-white">{p.prompt}</td>
                    <td className="whitespace-nowrap py-2 text-right tabular-nums text-black/60 dark:text-white/60">
                      {p.named} of {p.answers}
                    </td>
                    <td className="py-2 pl-3 text-right text-black/60 dark:text-white/60">{p.topRival ?? "–"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        </div>

        <Card>
          <CardTitle title="Every answer" hint="The full text each engine gave, so you can check the numbers yourself." />
          <div className="space-y-2">
            {answers.map((a) => (
              <details key={a.id} className="group rounded-[12px] bg-[#f7f8fa] px-3.5 py-2.5 dark:bg-white/[0.03]">
                <summary className="flex cursor-pointer list-none flex-wrap items-center gap-2 text-[12.5px]">
                  <Pill tone={a.named ? "green" : "neutral"}>{a.named ? `Named${a.position ? ` #${a.position}` : ""}` : "Not named"}</Pill>
                  <EngineLabel label={ENGINE_LABELS[a.engine] ?? a.engine} className="font-medium text-[#141416] dark:text-white" />
                  <span className="text-black/40 dark:text-white/40">run {a.runIndex}</span>
                  <span className="min-w-0 flex-1 truncate text-black/60 dark:text-white/60">{a.prompt}</span>
                </summary>
                <pre className="m-0 mt-2.5 whitespace-pre-wrap font-sans text-[12.5px] leading-[1.6] text-black/70 dark:text-white/70">{a.text}</pre>
              </details>
            ))}
          </div>
        </Card>
      </div>
    );
  });
}
