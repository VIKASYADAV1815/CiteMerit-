import { describe, expect, it } from "vitest";
import type { ScanSummary } from "@/lib/analysis/summary";
import { change, compareWeeks, describeChange } from "./compare";

const gap = (host: string) => ({
  priority: 1 as const,
  why: "",
  source: { id: host, url: `https://${host}`, host, title: null, citedIn: 1, engines: [], rivalsInAnswers: [], status: "missing_you" as const, rivalsListed: [] },
});

const summary = (over: Partial<ScanSummary>): ScanSummary => ({
  answers: 10,
  named: 2,
  namedRate: 20,
  averagePosition: null,
  byEngine: [],
  byPrompt: [],
  rivals: [],
  sources: [],
  gaps: [],
  coverage: { cited: 5, checked: 5, listsYou: 1 },
  ...over,
});

describe("change", () => {
  it("labels up, down, same and first week", () => {
    expect(change(20, 30, 5)).toEqual({ before: 20, after: 30, direction: "up" });
    expect(change(30, 20, 5)).toEqual({ before: 30, after: 20, direction: "down" });
    expect(change(20, 23, 5)).toEqual({ before: 20, after: 23, direction: "same" });
    expect(change(null, 5)).toEqual({ before: null, after: 5, direction: "new" });
  });
});

describe("compareWeeks", () => {
  it("reports what moved, including what got worse", () => {
    const result = compareWeeks({
      previous: summary({
        namedRate: 10,
        gaps: [gap("a.test"), gap("b.test")],
        byPrompt: [
          { prompt: "q1", answers: 3, named: 0, topRival: "R" },
          { prompt: "q2", answers: 3, named: 2, topRival: null },
        ],
      }),
      current: summary({
        namedRate: 30,
        coverage: { cited: 6, checked: 6, listsYou: 2 },
        gaps: [gap("b.test"), gap("c.test")],
        byPrompt: [
          { prompt: "q1", answers: 3, named: 1, topRival: "R" },
          { prompt: "q2", answers: 3, named: 0, topRival: "R" },
        ],
      }),
      readinessBefore: 89,
      readinessAfter: 100,
    });
    expect(result.namedRate.direction).toBe("up");
    expect(result.listsYou).toEqual({ before: 1, after: 2, direction: "up" });
    expect(result.readiness).toEqual({ before: 89, after: 100, direction: "up" });
    expect(result.closedGaps).toEqual(["a.test"]);
    expect(result.newGaps).toEqual(["c.test"]);
    expect(result.questionsWon).toEqual(["q1"]);
    expect(result.questionsLost).toEqual(["q2"]);
  });

  it("treats the first week as a baseline", () => {
    const result = compareWeeks({ previous: null, current: summary({ gaps: [gap("a.test")] }), readinessBefore: null, readinessAfter: null });
    expect(result.namedRate.direction).toBe("new");
    expect(result.readiness).toBeNull();
    expect(result.closedGaps).toEqual([]);
    expect(result.newGaps).toEqual([]);
  });
});

describe("describeChange", () => {
  it("writes plain sentences", () => {
    expect(describeChange("Named in answers", change(10, 30, 5), "%")).toBe("Named in answers: 30%, up from 10%");
    expect(describeChange("Named in answers", change(20, 22, 5), "%")).toBe("Named in answers: 22%, about the same as last week (20%)");
    expect(describeChange("Gaps", change(null, 3))).toBe("Gaps: 3 (first week)");
  });
});
