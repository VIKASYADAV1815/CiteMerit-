/*
 * The weekly plan: the 3 most useful things to do this week, picked from the latest scan's
 * source gaps, the questions where rivals win, and the AI-readiness check.
 * Pure function. Every action says why (with the numbers behind it), what to do, and effort.
 * Actions done or already planned in recent weeks are not suggested again.
 */
import type { ScanSummary } from "@/lib/analysis/summary";
import type { ReadinessItem } from "@/lib/readiness/check";

export type Effort = "small" | "medium" | "large";
export type ActionKind = "readiness" | "get_listed" | "comparison_page" | "check_source";

export interface PlannedAction {
  kind: ActionKind;
  title: string;
  why: string;
  steps: string;
  effort: Effort;
  priority: 1 | 2 | 3;
  sourceId: string | null;
  /* Internal ranking; higher first */
  impact: number;
}

export interface PlanInput {
  brandName: string;
  summary: ScanSummary | null;
  readiness: ReadinessItem[] | null;
  /* Titles of actions done, skipped or still open in recent weeks */
  recentTitles: string[];
  limit?: number;
}

const steps = (...lines: string[]) => lines.map((line, i) => `${i + 1}. ${line}`).join("\n");

function readinessActions(items: ReadinessItem[]): PlannedAction[] {
  return items
    .filter((i) => i.weight > 0 && (i.status === "fail" || (i.status === "warn" && i.weight >= 2)))
    .map((i) => ({
      kind: "readiness" as const,
      title: `Fix: ${i.label}`,
      why: `AI-readiness check: ${i.detail}`,
      steps: steps(i.fix, "Run the AI-readiness check again to confirm."),
      effort: "small" as const,
      priority: (i.status === "fail" && i.weight >= 3 ? 1 : i.status === "fail" ? 2 : 3) as 1 | 2 | 3,
      sourceId: null,
      /* A blocker (search crawlers blocked, noindex, no readable text) outranks everything else */
      impact: i.status === "fail" ? (i.weight >= 3 ? 100 : 15 * i.weight) : 4 * i.weight,
    }));
}

function gapActions(summary: ScanSummary, brand: string): PlannedAction[] {
  return summary.gaps.map((gap) => ({
    kind: "get_listed" as const,
    title: `Get ${brand} onto ${gap.source.host}`,
    why: gap.why,
    steps: steps(
      `Open ${gap.source.url} and read how it picks tools${gap.source.rivalsListed.length ? ` (it already lists ${gap.source.rivalsListed.slice(0, 3).join(", ")})` : ""}.`,
      "Find the author or an update form. Look for a contact page or the author's profile.",
      `Send a short, personal note: what ${brand} does, who it is for, and one fact that makes it fit the list. No bulk email.`,
      "Mark this done when sent, and note any reply."
    ),
    effort: "small" as const,
    priority: gap.priority,
    sourceId: gap.source.id,
    impact: 8 * gap.source.citedIn + 3 * gap.source.rivalsListed.length + (4 - gap.priority) * 4,
  }));
}

function comparisonActions(summary: ScanSummary, brand: string): PlannedAction[] {
  const rivalWins = new Map<string, { questions: string[]; answers: number }>();
  for (const p of summary.byPrompt) {
    if (p.named > 0 || !p.topRival || p.answers === 0) continue;
    const entry = rivalWins.get(p.topRival) ?? { questions: [], answers: 0 };
    entry.questions.push(p.prompt);
    entry.answers += p.answers;
    rivalWins.set(p.topRival, entry);
  }
  return [...rivalWins.entries()].map(([rival, data]) => ({
    kind: "comparison_page" as const,
    title: `Publish a page: ${brand} vs ${rival}`,
    why: `${brand} was named in 0 of ${data.answers} answers to ${data.questions.length === 1 ? `"${data.questions[0]}"` : `${data.questions.length} questions`}, where ${rival} came up most.`,
    steps: steps(
      `Create a draft from the Content tab: an honest ${brand} vs ${rival} page.`,
      "Check every fact and price against both sites; say where the rival is the better choice.",
      "Publish it on your site, link it from your pricing or features page, and add it to your sitemap.",
      "Mark this done when the page is live."
    ),
    effort: "large" as const,
    priority: (data.answers >= 6 ? 1 : 2) as 1 | 2,
    sourceId: null,
    impact: 5 * data.answers,
  }));
}

function checkActions(summary: ScanSummary): PlannedAction[] {
  return summary.sources
    .filter((s) => s.status === "could_not_check" && s.citedIn >= 2)
    .map((s) => ({
      kind: "check_source" as const,
      title: `Check ${s.host} by hand`,
      why: `Cited in ${s.citedIn} answers, but the page could not be read automatically (it may need JavaScript or block bots).`,
      steps: steps(`Open ${s.url} in your browser.`, "If it lists rivals and not you, treat it like any other list: find the author and ask to be considered."),
      effort: "small" as const,
      priority: 3 as const,
      sourceId: s.id,
      impact: 3 * s.citedIn,
    }));
}

export function planWeek({ brandName, summary, readiness, recentTitles, limit = 3 }: PlanInput): PlannedAction[] {
  const taken = new Set(recentTitles.map((t) => t.trim().toLowerCase()));
  const candidates = [
    ...(readiness ? readinessActions(readiness) : []),
    ...(summary ? gapActions(summary, brandName) : []),
    ...(summary ? comparisonActions(summary, brandName) : []),
    ...(summary ? checkActions(summary) : []),
  ]
    .filter((a) => !taken.has(a.title.toLowerCase()))
    .sort((a, b) => a.priority - b.priority || b.impact - a.impact || a.title.localeCompare(b.title));

  /* Keep the week varied: at most 2 of the same kind while other kinds are available */
  const picked: PlannedAction[] = [];
  for (const action of candidates) {
    if (picked.length >= limit) break;
    if (picked.filter((p) => p.kind === action.kind).length >= 2 && candidates.some((c) => !picked.includes(c) && c.kind !== action.kind)) continue;
    picked.push(action);
  }
  for (const action of candidates) {
    if (picked.length >= limit) break;
    if (!picked.includes(action)) picked.push(action);
  }
  return picked;
}

/* Monday of the week (UTC) as YYYY-MM-DD, the plan's week_of */
export function weekOf(now = new Date()): string {
  const day = now.getUTCDay();
  const monday = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - ((day + 6) % 7)));
  return monday.toISOString().slice(0, 10);
}
