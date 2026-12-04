import { describe, expect, it } from "vitest";
import type { ScanSummary, SourceSummary } from "@/lib/analysis/summary";
import type { ReadinessItem } from "@/lib/readiness/check";
import { planWeek, weekOf } from "./plan";

const src = (id: string, over: Partial<SourceSummary> = {}): SourceSummary => ({
  id,
  url: `https://${id}.test/list`,
  host: `${id}.test`,
  title: null,
  citedIn: 1,
  engines: ["OpenAI API"],
  rivalsInAnswers: [],
  status: "missing_you",
  rivalsListed: [],
  ...over,
});

const summary: ScanSummary = {
  answers: 12,
  named: 2,
  namedRate: 16.7,
  averagePosition: 2,
  byEngine: [],
  byPrompt: [
    { prompt: "best animated icons?", answers: 6, named: 0, topRival: "Lordicon" },
    { prompt: "icons for next.js?", answers: 3, named: 0, topRival: "Lordicon" },
    { prompt: "free icon packs?", answers: 3, named: 2, topRival: "Rive" },
  ],
  rivals: [],
  sources: [
    src("withicons", { citedIn: 4, rivalsListed: ["Lordicon", "Rive"] }),
    src("uigoodies", { citedIn: 1 }),
    src("spa", { citedIn: 3, status: "could_not_check" }),
  ],
  gaps: [
    { source: src("withicons", { citedIn: 4, rivalsListed: ["Lordicon", "Rive"] }), priority: 1, why: "Cited in 4 answers (OpenAI API). It lists Lordicon, Rive. Snapicon is not on it." },
    { source: src("uigoodies", { citedIn: 1 }), priority: 3, why: "Cited in 1 answer (OpenAI API). Snapicon is not on it." },
  ],
  coverage: { cited: 3, checked: 2, listsYou: 0 },
};

const readiness = (over: Partial<ReadinessItem>[]): ReadinessItem[] =>
  over.map((o, i) => ({ id: `r${i}`, label: `Check ${i}`, status: "pass", detail: "detail", fix: "do the fix", weight: 2, ...o }));

describe("planWeek", () => {
  it("picks the 3 most useful actions with their reasons", () => {
    const plan = planWeek({ brandName: "Snapicon", summary, readiness: readiness([{}]), recentTitles: [] });
    expect(plan.map((a) => a.title)).toEqual([
      "Get Snapicon onto withicons.test",
      "Publish a page: Snapicon vs Lordicon",
      "Get Snapicon onto uigoodies.test",
    ]);
    expect(plan[1].why).toBe("Snapicon was named in 0 of 9 answers to 2 questions, where Lordicon came up most.");
    expect(plan[0]).toMatchObject({ kind: "get_listed", effort: "small", priority: 1, sourceId: "withicons" });
    expect(plan[0].steps).toContain("1. Open https://withicons.test/list");
    expect(plan[0].steps).toContain("it already lists Lordicon, Rive");
  });

  it("puts a blocking readiness problem first", () => {
    const plan = planWeek({
      brandName: "Snapicon",
      summary,
      readiness: readiness([{ label: "AI search crawlers can read your site", status: "fail", weight: 3, detail: "robots.txt blocks PerplexityBot." }]),
      recentTitles: [],
    });
    expect(plan[0]).toMatchObject({ kind: "readiness", priority: 1, title: "Fix: AI search crawlers can read your site" });
    expect(plan[0].why).toBe("AI-readiness check: robots.txt blocks PerplexityBot.");
  });

  it("ignores passing, optional and minor readiness items", () => {
    const plan = planWeek({
      brandName: "S",
      summary: null,
      readiness: readiness([{ status: "pass" }, { status: "warn", weight: 0 }, { status: "warn", weight: 1 }, { status: "unknown" }]),
      recentTitles: [],
    });
    expect(plan).toEqual([]);
  });

  it("does not suggest what was already planned or done recently", () => {
    const plan = planWeek({ brandName: "Snapicon", summary, readiness: null, recentTitles: ["publish a page: snapicon vs lordicon", "Get Snapicon onto withicons.test"] });
    expect(plan.map((a) => a.title)).toEqual(["Get Snapicon onto uigoodies.test", "Check spa.test by hand"]);
  });

  it("returns nothing when there is no data yet", () => {
    expect(planWeek({ brandName: "S", summary: null, readiness: null, recentTitles: [] })).toEqual([]);
  });
});

describe("weekOf", () => {
  it.each([
    ["2026-12-04T10:00:00Z", "2026-11-30"],
    ["2026-11-30T00:00:00Z", "2026-11-30"],
    ["2026-12-06T23:59:00Z", "2026-11-30"],
    ["2026-12-07T00:00:00Z", "2026-12-07"],
  ])("gives the Monday of the week for %s", (now, monday) => {
    expect(weekOf(new Date(now))).toBe(monday);
  });
});
