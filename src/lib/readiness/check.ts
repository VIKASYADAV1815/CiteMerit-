/*
 * AI-readiness check: can AI search engines reach and understand the founder's site?
 * Every check reads the live site with the safe reader (public sites only, timeouts, size cap).
 * A check that cannot run is "unknown" and leaves the score alone; nothing is guessed.
 */
import { cleanDomain, extractText, robotsAllows, safeGet, type FetchDeps } from "@/lib/onboarding/fetchSite";

export type CheckStatus = "pass" | "warn" | "fail" | "unknown";

export interface ReadinessItem {
  id: string;
  label: string;
  status: CheckStatus;
  detail: string;
  /* What to do about it; empty when it passes */
  fix: string;
  weight: number;
}

export interface ReadinessResult {
  domain: string;
  checkedUrl: string | null;
  score: number | null;
  items: ReadinessItem[];
}

/* Search crawlers that feed AI answers, and crawlers that collect training data. Blocking the
   first group keeps you out of answers; blocking the second is a business choice. */
export const SEARCH_BOTS = ["Googlebot", "Bingbot", "OAI-SearchBot", "PerplexityBot"];
export const TRAINING_BOTS = ["GPTBot", "ClaudeBot", "Google-Extended"];

const item = (id: string, label: string, weight: number, status: CheckStatus, detail: string, fix = ""): ReadinessItem => ({
  id,
  label,
  status,
  detail,
  fix: status === "pass" ? "" : fix,
  weight,
});

export function scoreItems(items: ReadinessItem[]): number | null {
  const counted = items.filter((i) => i.status !== "unknown" && i.weight > 0);
  const total = counted.reduce((sum, i) => sum + i.weight, 0);
  if (total === 0) return null;
  const earned = counted.reduce((sum, i) => sum + i.weight * (i.status === "pass" ? 1 : i.status === "warn" ? 0.5 : 0), 0);
  return Math.round((earned / total) * 100);
}

function jsonLdTypes(html: string): string[] {
  const types = new Set<string>();
  for (const match of html.matchAll(/<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)) {
    try {
      const visit = (node: unknown) => {
        if (Array.isArray(node)) return node.forEach(visit);
        if (!node || typeof node !== "object") return;
        const record = node as Record<string, unknown>;
        const t = record["@type"];
        (Array.isArray(t) ? t : [t]).forEach((x) => typeof x === "string" && types.add(x));
        if (record["@graph"]) visit(record["@graph"]);
      };
      visit(JSON.parse(match[1]));
    } catch {
      /* Broken JSON-LD is reported by the structured data check */
      types.add("(invalid)");
    }
  }
  return [...types];
}

const meta = (html: string, name: string) =>
  html.match(new RegExp(`<meta[^>]+name=["']${name}["'][^>]*content=["']([^"']*)["']`, "i"))?.[1] ??
  html.match(new RegExp(`<meta[^>]+content=["']([^"']*)["'][^>]*name=["']${name}["']`, "i"))?.[1] ??
  "";

export async function checkReadiness(domainInput: string, deps: FetchDeps = {}): Promise<ReadinessResult> {
  const domain = cleanDomain(domainInput);
  if (!domain) throw new Error("That does not look like a public website address.");
  const items: ReadinessItem[] = [];

  /* robots.txt */
  let robots = "";
  let robotsFound = false;
  try {
    const res = await safeGet(`https://${domain}/robots.txt`, deps);
    if (res && res.type.includes("text")) {
      robots = res.body;
      robotsFound = true;
    }
  } catch {
    /* treated as no robots.txt */
  }
  const blockedSearch = SEARCH_BOTS.filter((bot) => !robotsAllows(robots, "/", bot.toLowerCase()));
  const blockedTraining = TRAINING_BOTS.filter((bot) => !robotsAllows(robots, "/", bot.toLowerCase()));
  items.push(
    item(
      "search_bots",
      "AI search crawlers can read your site",
      3,
      blockedSearch.length ? "fail" : "pass",
      blockedSearch.length
        ? `robots.txt blocks ${blockedSearch.join(", ")}. Answers from those engines may leave you out.`
        : `robots.txt ${robotsFound ? "allows" : "is missing, which allows"} ${SEARCH_BOTS.join(", ")}.`,
      `Remove the Disallow rules for ${blockedSearch.join(", ")} in robots.txt.`
    ),
    item(
      "training_bots",
      "AI training crawlers",
      0,
      blockedTraining.length ? "warn" : "pass",
      blockedTraining.length
        ? `robots.txt blocks ${blockedTraining.join(", ")}. That is your choice; it does not stop search answers, but models learn less about you.`
        : `${TRAINING_BOTS.join(", ")} are allowed.`,
      "Allow them only if you are happy for AI models to train on your public pages."
    )
  );

  /* Home page */
  let home: Awaited<ReturnType<typeof safeGet>> = null;
  let homeError = "";
  try {
    home = await safeGet(`https://${domain}/`, deps);
  } catch (error) {
    homeError = error instanceof Error ? error.message : "could not be read";
  }
  const homeOk = Boolean(home && home.type.includes("html"));
  items.push(
    item(
      "home",
      "Home page loads over HTTPS",
      2,
      homeOk ? "pass" : "fail",
      homeOk ? `${home!.url} answered ${home!.status}.` : home ? "The home page is not an HTML page." : `The home page could not be read: ${homeError || "not found"}.`,
      "Make sure https://" + domain + " loads without errors for visitors that do not run JavaScript."
    )
  );

  if (!homeOk || !home) {
    for (const [id, label] of [
      ["indexable", "Search engines may index the page"],
      ["text", "Content is readable without JavaScript"],
      ["title", "Clear title and description"],
      ["structured", "Structured data"],
      ["canonical", "Canonical link"],
    ]) {
      items.push(item(id, label, 1, "unknown", "Skipped because the home page could not be read."));
    }
  } else {
    const html = home.body;
    const robotsMeta = meta(html, "robots").toLowerCase();
    const robotsHeader = (home.headers.get("x-robots-tag") ?? "").toLowerCase();
    const noindex = robotsMeta.includes("noindex") || robotsHeader.includes("noindex");
    items.push(
      item(
        "indexable",
        "Search engines may index the page",
        3,
        noindex ? "fail" : "pass",
        noindex ? "The home page says noindex, so search engines and AI search will drop it." : "No noindex on the home page.",
        "Remove noindex from the robots meta tag or the X-Robots-Tag header."
      )
    );

    const page = extractText(html, home.url, 80_000);
    const words = page.text.split(/\s+/).filter(Boolean).length;
    items.push(
      item(
        "text",
        "Content is readable without JavaScript",
        3,
        words >= 150 ? "pass" : words >= 40 ? "warn" : "fail",
        `${words} words of text are in the page before any script runs.`,
        "Render the main content on the server (or pre-render it) so crawlers that do not run JavaScript can read what you do, who it is for and the price."
      )
    );

    const description = meta(html, "description").trim();
    const h1 = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i)?.[1]?.replace(/<[^>]+>/g, "").trim() ?? "";
    const basics = [page.title ? "" : "a title", description ? "" : "a meta description", h1 ? "" : "an H1 heading"].filter(Boolean);
    items.push(
      item(
        "title",
        "Clear title and description",
        2,
        basics.length === 0 ? "pass" : basics.length === 1 ? "warn" : "fail",
        basics.length ? `Missing ${basics.join(", ")}.` : `Title: "${page.title.slice(0, 80)}".`,
        "Add a title, a one-sentence meta description and an H1 that say plainly what the product is and who it is for."
      )
    );

    const types = jsonLdTypes(html);
    const useful = types.filter((t) => ["Organization", "SoftwareApplication", "WebApplication", "Product", "FAQPage", "WebSite"].includes(t));
    items.push(
      item(
        "structured",
        "Structured data",
        2,
        types.includes("(invalid)") ? "fail" : useful.length ? "pass" : "warn",
        types.includes("(invalid)")
          ? "A JSON-LD block on the home page is not valid JSON."
          : useful.length
            ? `Found ${useful.join(", ")}.`
            : types.length
              ? `Found ${types.join(", ")}, but no Organization or SoftwareApplication.`
              : "No JSON-LD structured data on the home page.",
        "Add JSON-LD for Organization and SoftwareApplication (name, URL, description, price) to the home page."
      )
    );

    const canonical = html.match(/<link[^>]+rel=["']canonical["'][^>]*href=["']([^"']+)["']/i)?.[1] ?? "";
    let canonicalHost = "";
    try {
      canonicalHost = canonical ? new URL(canonical, home.url).hostname.replace(/^www\./, "") : "";
    } catch {
      canonicalHost = "invalid";
    }
    items.push(
      item(
        "canonical",
        "Canonical link",
        1,
        !canonical ? "warn" : canonicalHost === domain ? "pass" : "fail",
        !canonical ? "No canonical link on the home page." : canonicalHost === domain ? `Points to ${canonical}.` : `Points to another site: ${canonical}.`,
        "Add <link rel=\"canonical\"> pointing to your own home page URL."
      )
    );
  }

  /* Sitemap */
  const sitemapUrl = robots.match(/^\s*sitemap\s*:\s*(\S+)/im)?.[1] ?? `https://${domain}/sitemap.xml`;
  let sitemapOk = false;
  try {
    const res = await safeGet(sitemapUrl, deps);
    sitemapOk = Boolean(res && /<(urlset|sitemapindex)[\s>]/i.test(res.body));
  } catch {
    sitemapOk = false;
  }
  items.push(
    item(
      "sitemap",
      "Sitemap",
      1,
      sitemapOk ? "pass" : "warn",
      sitemapOk ? `Found ${sitemapUrl}.` : "No sitemap found in robots.txt or at /sitemap.xml.",
      "Publish /sitemap.xml and list it in robots.txt so crawlers find your pages."
    )
  );

  /* Pricing */
  let pricingOk = false;
  let pricingDetail = "";
  try {
    const res = await safeGet(`https://${domain}/pricing`, deps);
    if (res && res.type.includes("html")) {
      const text = extractText(res.body, res.url).text;
      pricingOk = /[$€£₹]\s?\d|\bfree\b|\bper (month|year|seat|user)\b/i.test(text);
      pricingDetail = pricingOk ? "/pricing shows prices in plain text." : "/pricing exists but no price is readable without JavaScript.";
    }
  } catch {
    /* fall back to the home page */
  }
  if (!pricingDetail && homeOk && home) {
    pricingOk = /[$€£₹]\s?\d|\bper (month|year|seat|user)\b/i.test(extractText(home.body, home.url, 80_000).text);
    pricingDetail = pricingOk ? "The home page shows a price in plain text." : "No pricing page and no readable price on the home page.";
  }
  items.push(
    item(
      "pricing",
      "Price is easy to find",
      2,
      pricingDetail ? (pricingOk ? "pass" : "warn") : "unknown",
      pricingDetail || "Pricing could not be checked.",
      "Add a /pricing page (or a price on the home page) in plain text. AI answers often compare on price."
    )
  );

  /* llms.txt is optional and most engines ignore it; shown as information only */
  let llms = false;
  try {
    const res = await safeGet(`https://${domain}/llms.txt`, deps);
    llms = Boolean(res && res.type.includes("text") && res.body.trim().length > 0);
  } catch {
    llms = false;
  }
  items.push(
    item(
      "llms_txt",
      "llms.txt (optional)",
      0,
      llms ? "pass" : "warn",
      llms ? "Found /llms.txt." : "No /llms.txt. It is optional and most AI engines do not use it, so it does not affect the score.",
      "Optional: add a short /llms.txt that describes the product and links your key pages."
    )
  );

  return { domain, checkedUrl: home?.url ?? null, score: scoreItems(items), items };
}
