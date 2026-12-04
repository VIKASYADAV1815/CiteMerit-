import { hostOf } from "./analyse";

const escapeRegExp = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/* Index of the first whole-name match of any alias, or -1. Same matching rule as mentions(). */
export function firstIndex(text: string, aliases: string[]): number {
  let best = -1;
  for (const alias of aliases.map((a) => a.trim()).filter(Boolean)) {
    const match = new RegExp(`(^|[^a-z0-9-])(${escapeRegExp(alias)})($|[^a-z0-9-])`, "i").exec(text);
    if (match) {
      const at = match.index + match[1].length;
      if (best === -1 || at < best) best = at;
    }
  }
  return best;
}

export interface NamedThing {
  name: string;
  aliases: string[];
  competitorId?: string;
}

export interface Mention {
  name: string;
  isBrand: boolean;
  competitorId?: string;
  /* 1 = named first in the answer */
  position: number;
}

/* Who the answer names, in the order they first appear */
export function findMentions(
  text: string,
  brand: { name: string; domain: string; aliases: string[] },
  competitors: NamedThing[]
): Mention[] {
  const found = [
    { name: brand.name, isBrand: true, at: firstIndex(text, [brand.name, brand.domain, ...brand.aliases]) },
    ...competitors.map((c) => ({
      name: c.name,
      isBrand: false,
      competitorId: c.competitorId,
      at: firstIndex(text, [c.name, ...c.aliases]),
    })),
  ]
    .filter((m) => m.at >= 0)
    .sort((a, b) => a.at - b.at);

  return found.map((m, i) => ({
    name: m.name,
    isBrand: m.isBrand,
    ...("competitorId" in m ? { competitorId: m.competitorId } : {}),
    position: i + 1,
  }));
}

/* The site a cited link points to. Gemini links are Google redirects whose title is the domain. */
export function sourceHost(url: string, title?: string): string {
  const host = hostOf(url) ?? "unknown";
  if (host.endsWith("vertexaisearch.cloud.google.com") && title && /^[a-z0-9.-]+\.[a-z]{2,}$/i.test(title.trim())) {
    return title.trim().toLowerCase().replace(/^www\./, "");
  }
  return host;
}
