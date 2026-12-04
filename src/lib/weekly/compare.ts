/*
 * Before and after: what changed between two scans of the same brand. Changes are reported as
 * they are; nothing here claims an action caused a change. "Same" and "down" are shown too.
 */
import type { ScanSummary } from "@/lib/analysis/summary";

export type Direction = "up" | "same" | "down" | "new";

export interface Change {
  before: number | null;
  after: number;
  direction: Direction;
}

export interface WeekComparison {
  namedRate: Change;
  listsYou: Change;
  gaps: Change;
  readiness: Change | null;
  closedGaps: string[];
  newGaps: string[];
  questionsWon: string[];
  questionsLost: string[];
}

/* Small wobbles are normal between runs; under this many points counts as "same" */
const RATE_NOISE = 5;

export function change(before: number | null | undefined, after: number, noise = 0): Change {
  if (before === null || before === undefined) return { before: null, after, direction: "new" };
  const diff = after - before;
  return { before, after, direction: Math.abs(diff) <= noise ? "same" : diff > 0 ? "up" : "down" };
}

export function compareWeeks(input: {
  previous: ScanSummary | null;
  current: ScanSummary;
  readinessBefore: number | null;
  readinessAfter: number | null;
}): WeekComparison {
  const { previous, current } = input;
  const prevGaps = new Set((previous?.gaps ?? []).map((g) => g.source.host));
  const currGaps = new Set(current.gaps.map((g) => g.source.host));
  const prevPrompts = new Map((previous?.byPrompt ?? []).map((p) => [p.prompt, p.named > 0]));

  return {
    namedRate: change(previous?.namedRate, current.namedRate, RATE_NOISE),
    listsYou: change(previous?.coverage.listsYou, current.coverage.listsYou),
    gaps: change(previous?.gaps.length, current.gaps.length),
    readiness: input.readinessAfter === null ? null : change(input.readinessBefore, input.readinessAfter),
    closedGaps: previous ? [...prevGaps].filter((host) => !currGaps.has(host)) : [],
    newGaps: previous ? [...currGaps].filter((host) => !prevGaps.has(host)) : [],
    questionsWon: current.byPrompt.filter((p) => p.named > 0 && prevPrompts.get(p.prompt) === false).map((p) => p.prompt),
    questionsLost: current.byPrompt.filter((p) => p.named === 0 && prevPrompts.get(p.prompt) === true).map((p) => p.prompt),
  };
}

export function describeChange(label: string, c: Change, unit = ""): string {
  const after = `${c.after}${unit}`;
  if (c.direction === "new") return `${label}: ${after} (first week)`;
  if (c.direction === "same") return `${label}: ${after}, about the same as last week (${c.before}${unit})`;
  return `${label}: ${after}, ${c.direction} from ${c.before}${unit}`;
}
