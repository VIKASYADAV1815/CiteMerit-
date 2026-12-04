/*
 * Opens pages that AI answers cited and records whether they list the brand and which rivals
 * they list. Same safe reader as onboarding (public sites only, robots.txt, timeouts).
 * A page that needs JavaScript to show its text is marked "could not check", never "missing".
 */
import { extractText, robotsAllows, safeGet, type FetchDeps } from "@/lib/onboarding/fetchSite";
import { firstIndex } from "@/lib/scan/mentions";

export interface SourceToCheck {
  id: string;
  url: string;
  brands: { name: string; aliases: string[] }[];
  competitors: { name: string; aliases: string[] }[];
}

export interface SourceCheck {
  resolvedUrl: string | null;
  title: string | null;
  brandListed: boolean | null;
  competitorsListed: string[];
  error: string | null;
}

export interface SourceRepo {
  claimSources(limit: number): Promise<SourceToCheck[]>;
  saveCheck(id: string, check: SourceCheck): Promise<void>;
}

/* Below this much readable text the page is probably built in the browser, so we cannot judge it */
export const MIN_TEXT = 400;

export async function checkSource(source: SourceToCheck, deps: FetchDeps & { robotsCache?: Map<string, string> } = {}): Promise<SourceCheck> {
  const fail = (error: string, resolvedUrl: string | null = null): SourceCheck => ({
    resolvedUrl,
    title: null,
    brandListed: null,
    competitorsListed: [],
    error: error.slice(0, 300),
  });

  let page;
  try {
    page = await safeGet(source.url, deps);
  } catch (error) {
    return fail(error instanceof Error ? error.message : "could not be read");
  }
  if (!page) return fail("page not found");
  if (!page.type.includes("html") && !page.type.includes("text/plain")) return fail("not a web page", page.url);

  const finalUrl = new URL(page.url);
  const cache = deps.robotsCache ?? new Map<string, string>();
  if (!cache.has(finalUrl.host)) {
    try {
      const robots = await safeGet(`${finalUrl.protocol}//${finalUrl.host}/robots.txt`, deps);
      cache.set(finalUrl.host, robots && robots.type.includes("text") ? robots.body : "");
    } catch {
      cache.set(finalUrl.host, "");
    }
  }
  if (!robotsAllows(cache.get(finalUrl.host) ?? "", finalUrl.pathname)) {
    return fail("robots.txt asks bots not to read it", page.url);
  }

  const { title, text } = extractText(page.body, page.url, 80_000);
  if (text.length < MIN_TEXT) return { ...fail("page shows too little text without JavaScript", page.url), title: title || null };

  const haystack = `${title}\n${text}`;
  return {
    resolvedUrl: page.url === source.url ? null : page.url,
    title: title || null,
    brandListed: source.brands.some((b) => firstIndex(haystack, [b.name, ...b.aliases]) >= 0),
    competitorsListed: source.competitors.filter((c) => firstIndex(haystack, [c.name, ...c.aliases]) >= 0).map((c) => c.name),
    error: null,
  };
}

/* One pass: check a few pages at a time until the time budget is used */
export async function checkPendingSources(
  repo: SourceRepo,
  { budgetMs = 15_000, batchSize = 3, clock = () => Date.now(), ...deps }: FetchDeps & { budgetMs?: number; batchSize?: number; clock?: () => number } = {}
): Promise<{ checked: number }> {
  const started = clock();
  const robotsCache = new Map<string, string>();
  let checked = 0;
  while (clock() - started < budgetMs) {
    const batch = await repo.claimSources(batchSize);
    if (batch.length === 0) break;
    await Promise.all(
      batch.map(async (source) => repo.saveCheck(source.id, await checkSource(source, { ...deps, robotsCache })))
    );
    checked += batch.length;
  }
  return { checked };
}
