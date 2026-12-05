import type { ActionRow } from "@/lib/actions/weekly";
import { ActionStatus, ApiButton } from "./Interactive";
import { Pill } from "./ui";

/* One weekly action with its reason, steps, status and the matching draft button */
export function ActionCard({ action, brandId, brandName, compact = false }: { action: ActionRow; brandId: string; brandName: string; compact?: boolean }) {
  const rival = action.title.startsWith(`Publish a page: ${brandName} vs `) ? action.title.slice(`Publish a page: ${brandName} vs `.length) : null;
  const draft = action.title.startsWith(`Get ${brandName} onto `)
    ? { kind: "outreach_email", actionId: action.id, label: "Draft the email" }
    : rival
      ? { kind: "comparison_page", actionId: action.id, rival, label: "Draft the page" }
      : null;

  return (
    <article className={`rounded-[14px] bg-[#f7f8fa] p-4 dark:bg-white/[0.03] ${action.status === "done" || action.status === "skipped" ? "opacity-60" : ""}`}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <Pill tone={action.priority === 1 ? "orange" : action.priority === 2 ? "amber" : "neutral"}>Priority {action.priority}</Pill>
            {action.effort && <Pill>{action.effort} effort</Pill>}
          </div>
          <h3 className="m-0 mt-2 text-[14px] font-medium leading-snug tracking-[-0.01em] text-[#141416] dark:text-white">{action.title}</h3>
          <p className="m-0 mt-1 text-[12.5px] font-light leading-[1.55] text-black/55 dark:text-white/55">{action.why}</p>
        </div>
        <ActionStatus id={action.id} status={action.status} />
      </div>
      {!compact && action.steps && (
        <pre className="m-0 mt-3 whitespace-pre-wrap font-sans text-[12.5px] leading-[1.6] text-black/70 dark:text-white/70">{action.steps}</pre>
      )}
      {draft && action.status !== "done" && action.status !== "skipped" && (
        <div className="mt-3">
          <ApiButton
            url={`/api/brands/${brandId}/drafts`}
            body={{ kind: draft.kind, actionId: draft.actionId, ...("rival" in draft ? { rival: draft.rival } : {}) }}
            label={draft.label}
            busyLabel="Drafting"
            goTo="/dashboard/content"
          />
        </div>
      )}
    </article>
  );
}
