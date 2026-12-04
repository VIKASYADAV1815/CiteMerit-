import { describe, expect, it } from "vitest";
import { buildTrend, timeX } from "./trend";

describe("buildTrend", () => {
  it("orders scans by date, works out the rate, and skips empty scans", () => {
    const trend = buildTrend(
      [
        { id: "b", at: "2026-12-08T04:00:00Z", answers: 20, named: 7 },
        { id: "a", at: "2026-12-01T04:00:00Z", answers: 24, named: 4 },
        { id: "x", at: "2026-12-02T04:00:00Z", answers: 0, named: 0 },
      ],
      [
        { title: "Old action", doneAt: "2026-11-20T10:00:00Z" },
        { title: "Pitched uigoodies.com", doneAt: "2026-12-03T10:00:00Z" },
      ]
    )!;
    expect(trend.points.map((p) => [p.scanId, p.rate])).toEqual([
      ["a", 17],
      ["b", 35],
    ]);
    expect(trend.markers).toEqual([{ title: "Pitched uigoodies.com", at: "2026-12-03T10:00:00Z" }]);
    expect(timeX(trend, "2026-12-01T04:00:00Z")).toBe(0);
    expect(timeX(trend, "2026-12-08T04:00:00Z")).toBe(1);
  });

  it("stretches the timeline to an action done after the last scan", () => {
    const trend = buildTrend([{ id: "a", at: "2026-12-01T00:00:00Z", answers: 10, named: 1 }], [{ title: "t", doneAt: "2026-12-05T00:00:00Z" }])!;
    expect(trend.end).toBe(Date.parse("2026-12-05T00:00:00Z"));
    expect(timeX(trend, "2026-12-03T00:00:00Z")).toBe(0.5);
  });

  it("returns nothing without a finished scan, and centres a single moment", () => {
    expect(buildTrend([], [])).toBeNull();
    const one = buildTrend([{ id: "a", at: "2026-12-01T00:00:00Z", answers: 10, named: 1 }], [])!;
    expect(timeX(one, one.points[0].at)).toBe(0.5);
  });
});
