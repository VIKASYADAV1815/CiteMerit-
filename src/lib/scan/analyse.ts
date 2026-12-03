import type { Analysis, Answer, ScanConfig, SourceCount } from "./types";

const escapeRegExp = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/* True when any alias appears as a whole word or name, case ignored.
   "lucide" does not match inside "lucide-animated", and "snapicon" does not match "snapicons". */
export function mentions(text: string, aliases: string[]): boolean {
  return aliases
    .filter((alias) => alias.trim())
    .some((alias) =>
      new RegExp(`(^|[^a-z0-9-])${escapeRegExp(alias.trim())}($|[^a-z0-9-])`, "i").test(text)
    );
}

export function hostOf(url: string): string | null {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return null;
  }
}

export function analyse(config: ScanConfig, answers: Answer[]): Analysis {
  const brand = [config.brand, config.domain, ...(config.aliases ?? [])];
  const rivals = config.competitors ?? [];
  const engines: Analysis["engines"] = {};
  const rivalCount = new Map(rivals.map((rival) => [rival.name, 0]));
  const sources = new Map<string, SourceCount>();
  const rows: Analysis["rows"] = [];
  const ownHost = hostOf(`https://${config.domain}`);

  for (const item of answers.filter((a) => a.answer?.trim())) {
    const named = mentions(item.answer, brand);
    const seen = rivals
      .filter((rival) => mentions(item.answer, [rival.name, ...(rival.aliases ?? [])]))
      .map((rival) => rival.name);
    seen.forEach((name) => rivalCount.set(name, (rivalCount.get(name) ?? 0) + 1));

    engines[item.engine] ??= { total: 0, named: 0 };
    engines[item.engine].total += 1;
    if (named) engines[item.engine].named += 1;

    for (const url of new Set(item.sources ?? [])) {
      const host = hostOf(url);
      if (!host) continue;
      const entry = sources.get(url) ?? { url, host, count: 0, own: host === ownHost };
      entry.count += 1;
      sources.set(url, entry);
    }

    rows.push({
      engine: item.engine,
      question: item.question,
      named,
      rivals: seen,
      sourceCount: (item.sources ?? []).length,
    });
  }

  return {
    total: rows.length,
    named: rows.filter((row) => row.named).length,
    engines,
    rivals: [...rivalCount.entries()].sort((a, b) => b[1] - a[1]),
    sources: [...sources.values()].sort((a, b) => b.count - a.count),
    rows,
  };
}
