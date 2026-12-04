import { describe, expect, it } from "vitest";
import { summarizeScan, type AnswerRow, type CitationRow, type MentionRow, type SourceRow } from "./summary";

const answers: AnswerRow[] = [
  { id: "a1", engine: "openai", promptText: "best icons?", brandNamed: true, brandPosition: 2 },
  { id: "a2", engine: "openai", promptText: "icons for next?", brandNamed: false, brandPosition: null },
  { id: "a3", engine: "gemini", promptText: "best icons?", brandNamed: false, brandPosition: null },
  { id: "a4", engine: "gemini", promptText: "icons for next?", brandNamed: true, brandPosition: 1 },
];

const mentions: MentionRow[] = [
  { answerId: "a1", name: "Lordicon", isBrand: false },
  { answerId: "a1", name: "Snapicon", isBrand: true },
  { answerId: "a2", name: "Lordicon", isBrand: false },
  { answerId: "a2", name: "Rive", isBrand: false },
  { answerId: "a3", name: "Lordicon", isBrand: false },
];

const source = (id: string, over: Partial<SourceRow> = {}): SourceRow => ({
  id,
  url: `https://${id}.test/list`,
  resolvedUrl: null,
  host: `${id}.test`,
  title: null,
  brandListed: null,
  competitorsListed: [],
  lastCheckedAt: null,
  checkError: null,
  ...over,
});

const sources: SourceRow[] = [
  source("big", { brandListed: false, competitorsListed: ["Lordicon", "Rive"], lastCheckedAt: "2026-12-04" }),
  source("mine", { brandListed: true, lastCheckedAt: "2026-12-04" }),
  source("fresh"),
  source("broken", { lastCheckedAt: "2026-12-04", checkError: "403" }),
  source("unused"),
];

const citations: CitationRow[] = [
  { answerId: "a1", sourceId: "big" },
  { answerId: "a2", sourceId: "big" },
  { answerId: "a3", sourceId: "big" },
  { answerId: "a4", sourceId: "mine" },
  { answerId: "a3", sourceId: "fresh" },
  { answerId: "a2", sourceId: "broken" },
  { answerId: "gone", sourceId: "unused" },
];

const summary = summarizeScan({ brandName: "Snapicon", answers, mentions, citations, sources });

describe("summarizeScan", () => {
  it("counts how often the brand was named and where", () => {
    expect(summary).toMatchObject({ answers: 4, named: 2, namedRate: 50, averagePosition: 1.5 });
    expect(summary.byEngine).toEqual([
      { engine: "OpenAI API", answers: 2, named: 1, namedRate: 50 },
      { engine: "Gemini API", answers: 2, named: 1, namedRate: 50 },
    ]);
  });

  it("shows the top rival for each question", () => {
    expect(summary.byPrompt).toEqual([
      { prompt: "best icons?", answers: 2, named: 1, topRival: "Lordicon" },
      { prompt: "icons for next?", answers: 2, named: 1, topRival: "Lordicon" },
    ]);
  });

  it("ranks rivals by how many answers named them", () => {
    expect(summary.rivals).toEqual([
      { name: "Lordicon", answers: 3, share: 75 },
      { name: "Rive", answers: 1, share: 25 },
    ]);
  });

  it("lists only cited pages, most cited first, with their check status", () => {
    expect(summary.sources.map((s) => [s.host, s.citedIn, s.status])).toEqual([
      ["big.test", 3, "missing_you"],
      ["broken.test", 1, "could_not_check"],
      ["fresh.test", 1, "not_checked"],
      ["mine.test", 1, "lists_you"],
    ]);
    expect(summary.coverage).toEqual({ cited: 4, checked: 2, listsYou: 1 });
  });

  it("turns pages that leave the brand out into gaps with a plain reason", () => {
    expect(summary.gaps).toHaveLength(1);
    expect(summary.gaps[0]).toMatchObject({
      priority: 1,
      why: "Cited in 3 answers (OpenAI API, Gemini API). It lists Lordicon, Rive. Snapicon is not on it.",
    });
  });

  it("handles an empty scan without dividing by zero", () => {
    expect(summarizeScan({ brandName: "X", answers: [], mentions: [], citations: [], sources: [] })).toMatchObject({
      answers: 0,
      namedRate: 0,
      averagePosition: null,
      gaps: [],
    });
  });
});
