import Link from "next/link";
import { withBrand } from "@/components/dashboard/Gate";
import { DraftEditor, NewComparisonDraft } from "@/components/dashboard/Interactive";
import { Card, CardTitle, EmptyState, formatDate, Pill } from "@/components/dashboard/ui";
import { loadBilling, loadDrafts, loadSetup } from "@/lib/dashboard/data";

export const dynamic = "force-dynamic";

const KIND = { comparison_page: "Comparison page", outreach_email: "Email", reply: "Reply" } as Record<string, string>;

export default function ContentPage({ searchParams }: { searchParams: Promise<{ draft?: string }> }) {
  return withBrand(async (brand) => {
    const [{ draft: selectedId }, drafts, setup, billing] = await Promise.all([
      searchParams,
      loadDrafts(brand.id),
      loadSetup(brand.id),
      loadBilling(brand.workspaceId),
    ]);
    const selected = drafts.find((d) => d.id === selectedId) ?? drafts[0];

    return (
      <div className="space-y-4">
        <Card>
          <CardTitle
            title="Drafts"
            hint="Nothing here is sent or published for you. Edit, check the list at the bottom of each draft, then send or publish it yourself."
            right={<NewComparisonDraft brandId={brand.id} rivals={setup.competitors.map((c) => c.name)} />}
          />
        </Card>
        {drafts.length === 0 || !selected ? (
          <EmptyState title="No drafts yet" body="Create one from an action, a source gap, or the comparison button above." />
        ) : (
          <div className="grid gap-4 lg:grid-cols-[280px_1fr]">
            <Card>
              <ul className="m-0 list-none space-y-1 p-0">
                {drafts.map((d) => (
                  <li key={d.id}>
                    <Link
                      href={`/dashboard/content?draft=${d.id}`}
                      className={`block rounded-[10px] px-2.5 py-2 no-underline ${d.id === selected.id ? "bg-[#f2f3f6] dark:bg-white/10" : "hover:bg-[#f7f8fa] dark:hover:bg-white/5"}`}
                    >
                      <div className="flex items-center gap-1.5">
                        <Pill>{KIND[d.kind] ?? d.kind}</Pill>
                        {d.status !== "draft" && <Pill tone="green">{d.status}</Pill>}
                      </div>
                      <div className="mt-1 truncate text-[12.5px] font-medium text-[#141416] dark:text-white">{d.title}</div>
                      <div className="text-[11px] text-black/40 dark:text-white/40">{formatDate(d.updatedAt)}</div>
                    </Link>
                  </li>
                ))}
              </ul>
            </Card>
            <Card>
              <DraftEditor key={selected.id} draft={selected} agentPromptEnabled={billing.plan === "pro"} />
            </Card>
          </div>
        )}
      </div>
    );
  });
}
