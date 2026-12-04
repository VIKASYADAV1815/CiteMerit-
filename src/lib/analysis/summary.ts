/*
 * Turns one scan's stored rows into what the founder needs to see: how often AI named them,
 * who it named instead, which pages it cited, and which of those pages leave them out.
 * Pure function: no database, no network. Every number comes from the rows given.
 */

export interface AnswerRow {
  id: string;
  engine: string;
  promptText: string;
  brandNamed: boolean;
  brandPosition: number | null;
}

export interface MentionRow {
  answerId: string;
  name: string;
  isBrand: boolean;
}

export interface CitationRow {
  answerId: string;
  sourceId: string;
}

export interface SourceRow {
  id: string;
  url: string;
  resolvedUrl: string | null;
  host: string;
  title: string | null;
  brandListed: boolean | null;
  competitorsListed: string[];
  lastCheckedAt: string | null;
  checkError: string | null;
}

export const ENGINE_LABELS: Record<string, string> = {
  openai: "OpenAI API",
  gemini: "Gemini API",
  perplexity: "Perplexity API",
  manual: "Manual",
};

const label = (engine: string) => ENGINE_LABELS[engine] ?? engine;
const rate = (part: number, whole: number) => (whole ? Math.round((part / whole) * 1000) / 10 : 0);

export interface SourceSummary {
  id: string;
  url: string;
  host: string;
  title: string | null;
  citedIn: number;
  engines: string[];
  rivalsInAnswers: string[];
  status: "lists_you" | "missing_you" | "not_checked" | "could_not_check";
  rivalsListed: string[];
}

export interface Gap {
  source: SourceSummary;
  priority: 1 | 2 | 3;
  why: string;
}

export interface ScanSummary {
  answers: number;
  named: number;
  namedRate: number;
  averagePosition: number | null;
  byEngine: { engine: string; answers: number; named: number; namedRate: number }[];
  byPrompt: { prompt: string; answers: number; named: number; topRival: string | null }[];
  rivals: { name: string; answers: number; share: number }[];
  sources: SourceSummary[];
  gaps: Gap[];
  coverage: { cited: number; checked: number; listsYou: number };
}

export function summarizeScan(input: {
  brandName: string;
  answers: AnswerRow[];
  mentions: MentionRow[];
  citations: CitationRow[];
  sources: SourceRow[];
}): ScanSummary {
  const { answers, mentions, citations, sources, brandName } = input;
  const named = answers.filter((a) => a.brandNamed);
  const positions = named.map((a) => a.brandPosition).filter((p): p is number => typeof p === "number");

  const engines = [...new Set(answers.map((a) => a.engine))];
  const byEngine = engines.map((engine) => {
    const list = answers.filter((a) => a.engine === engine);
    const hits = list.filter((a) => a.brandNamed).length;
    return { engine: label(engine), answers: list.length, named: hits, namedRate: rate(hits, list.length) };
  });

  const rivalsByAnswer = new Map<string, string[]>();
  for (const m of mentions) {
    if (m.isBrand) continue;
    rivalsByAnswer.set(m.answerId, [...(rivalsByAnswer.get(m.answerId) ?? []), m.name]);
  }

  const prompts = [...new Set(answers.map((a) => a.promptText))];
  const byPrompt = prompts.map((prompt) => {
    const list = answers.filter((a) => a.promptText === prompt);
    const counts = new Map<string, number>();
    list.forEach((a) => (rivalsByAnswer.get(a.id) ?? []).forEach((n) => counts.set(n, (counts.get(n) ?? 0) + 1)));
    const top = [...counts.entries()].sort((a, b) => b[1] - a[1])[0];
    return { prompt, answers: list.length, named: list.filter((a) => a.brandNamed).length, topRival: top?.[0] ?? null };
  });

  const rivalCounts = new Map<string, number>();
  rivalsByAnswer.forEach((names) => new Set(names).forEach((n) => rivalCounts.set(n, (rivalCounts.get(n) ?? 0) + 1)));
  const rivals = [...rivalCounts.entries()]
    .map(([name, count]) => ({ name, answers: count, share: rate(count, answers.length) }))
    .sort((a, b) => b.answers - a.answers || a.name.localeCompare(b.name));

  const answerById = new Map(answers.map((a) => [a.id, a]));
  const sourceSummaries: SourceSummary[] = sources
    .map((source) => {
      const cites = citations.filter((c) => c.sourceId === source.id && answerById.has(c.answerId));
      const citedAnswers = cites.map((c) => answerById.get(c.answerId)!);
      const status: SourceSummary["status"] = source.lastCheckedAt
        ? source.brandListed === true
          ? "lists_you"
          : source.brandListed === false
            ? "missing_you"
            : "could_not_check"
        : "not_checked";
      return {
        id: source.id,
        url: source.resolvedUrl ?? source.url,
        host: source.host,
        title: source.title,
        citedIn: new Set(cites.map((c) => c.answerId)).size,
        engines: [...new Set(citedAnswers.map((a) => label(a.engine)))],
        rivalsInAnswers: [...new Set(citedAnswers.flatMap((a) => rivalsByAnswer.get(a.id) ?? []))],
        status,
        rivalsListed: source.competitorsListed,
      };
    })
    .filter((s) => s.citedIn > 0)
    .sort((a, b) => b.citedIn - a.citedIn || a.host.localeCompare(b.host));

  const gaps: Gap[] = sourceSummaries
    .filter((s) => s.status === "missing_you")
    .map((source) => {
      const rivalsThere = source.rivalsListed;
      const priority: Gap["priority"] = source.citedIn >= 3 || (source.citedIn >= 2 && rivalsThere.length > 0) ? 1 : source.citedIn >= 2 || rivalsThere.length > 0 ? 2 : 3;
      const parts = [
        `Cited in ${source.citedIn} ${source.citedIn === 1 ? "answer" : "answers"} (${source.engines.join(", ")}).`,
        rivalsThere.length ? `It lists ${rivalsThere.slice(0, 4).join(", ")}${rivalsThere.length > 4 ? " and others" : ""}.` : "",
        `${brandName} is not on it.`,
      ];
      return { source, priority, why: parts.filter(Boolean).join(" ") };
    })
    .sort((a, b) => a.priority - b.priority || b.source.citedIn - a.source.citedIn);

  const checked = sourceSummaries.filter((s) => s.status === "lists_you" || s.status === "missing_you");
  return {
    answers: answers.length,
    named: named.length,
    namedRate: rate(named.length, answers.length),
    averagePosition: positions.length ? Math.round((positions.reduce((a, b) => a + b, 0) / positions.length) * 10) / 10 : null,
    byEngine,
    byPrompt,
    rivals,
    sources: sourceSummaries,
    gaps,
    coverage: { cited: sourceSummaries.length, checked: checked.length, listsYou: checked.filter((s) => s.status === "lists_you").length },
  };
}
