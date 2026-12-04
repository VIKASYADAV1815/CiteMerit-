import { ActionCard } from "@/components/dashboard/ActionCard";
import { withBrand } from "@/components/dashboard/Gate";
import { ApiButton } from "@/components/dashboard/Interactive";
import { Card, CardTitle, formatDate } from "@/components/dashboard/ui";
import { loadWeeklyActions } from "@/lib/dashboard/data";

export const dynamic = "force-dynamic";

export default function ActionPlanPage() {
  return withBrand(async (brand) => {
    const actions = await loadWeeklyActions(brand);
    const open = actions.filter((a) => a.status === "todo" || a.status === "doing").length;
    const done = actions.filter((a) => a.status === "done").length;

    return (
      <div className="space-y-4">
        <Card>
          <CardTitle
            title={actions[0] ? `Week of ${formatDate(actions[0].week_of)}` : "This week"}
            hint={actions.length ? `${done} done, ${open} open. Each action says why, using numbers from your scan or site check.` : "Actions appear after your first scan or site check."}
            right={
              open < 3 ? (
                <ApiButton url={`/api/brands/${brand.id}/actions`} label="Suggest more" busyLabel="Thinking" />
              ) : undefined
            }
          />
          <div className="space-y-3">
            {actions.map((a) => (
              <ActionCard key={a.id} action={a} brandId={brand.id} brandName={brand.name} />
            ))}
          </div>
        </Card>
      </div>
    );
  });
}
