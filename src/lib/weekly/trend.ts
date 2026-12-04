/*
 * The trend over time: how often the brand was named in each finished scan, with the days
 * actions were marked done drawn on the same timeline. The chart only puts them side by side;
 * it never says an action caused a change.
 */

export interface TrendPoint {
  scanId: string;
  at: string;
  answers: number;
  named: number;
  rate: number;
}

export interface TrendMarker {
  title: string;
  at: string;
}

export interface Trend {
  points: TrendPoint[];
  markers: TrendMarker[];
  start: number;
  end: number;
}

export function buildTrend(
  scans: { id: string; at: string; answers: number; named: number }[],
  actionsDone: { title: string; doneAt: string }[]
): Trend | null {
  const points = scans
    .filter((s) => s.answers > 0)
    .map((s) => ({ scanId: s.id, at: s.at, answers: s.answers, named: s.named, rate: Math.round((s.named / s.answers) * 100) }))
    .sort((a, b) => Date.parse(a.at) - Date.parse(b.at));
  if (points.length === 0) return null;

  const start = Date.parse(points[0].at);
  /* Only actions finished since the first scan fit on the timeline */
  const markers = actionsDone
    .filter((a) => Date.parse(a.doneAt) >= start)
    .map((a) => ({ title: a.title, at: a.doneAt }))
    .sort((a, b) => Date.parse(a.at) - Date.parse(b.at));
  const end = Math.max(Date.parse(points[points.length - 1].at), ...markers.map((m) => Date.parse(m.at)));
  return { points, markers, start, end };
}

/* Position on a 0..1 scale; a single moment sits in the middle */
export function timeX(trend: Pick<Trend, "start" | "end">, iso: string): number {
  const span = trend.end - trend.start;
  return span <= 0 ? 0.5 : (Date.parse(iso) - trend.start) / span;
}
