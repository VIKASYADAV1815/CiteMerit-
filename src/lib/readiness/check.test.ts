import { describe, expect, it, vi } from "vitest";
import { checkReadiness, scoreItems, type ReadinessItem } from "./check";

const resolve = vi.fn(async () => ["93.184.216.34"]);
const html = (body: string, headers: Record<string, string> = {}) =>
  new Response(body, { status: 200, headers: { "content-type": "text/html", ...headers } });
const text = (body: string) => new Response(body, { status: 200, headers: { "content-type": "text/plain" } });
const xml = (body: string) => new Response(body, { status: 200, headers: { "content-type": "application/xml" } });

function site(pages: Record<string, () => Response>) {
  return vi.fn(async (input: URL | RequestInfo) => {
    const url = String(input instanceof Request ? input.url : input);
    return pages[url]?.() ?? new Response("", { status: 404 });
  });
}

const words = (n: number) => Array.from({ length: n }, (_, i) => `word${i}`).join(" ");

const goodHome = `<!doctype html><html><head>
<title>Snapicon: animated React icons</title>
<meta name="description" content="1,671 animated icons for React and Next.js.">
<link rel="canonical" href="https://snapicon.dev/">
<script type="application/ld+json">{"@context":"https://schema.org","@graph":[{"@type":"Organization","name":"Snapicon"},{"@type":"SoftwareApplication","name":"Snapicon"}]}</script>
</head><body><h1>Animated icons</h1><p>${words(200)}</p></body></html>`;

const goodSite = {
  "https://snapicon.dev/robots.txt": () => text("User-agent: *\nAllow: /\nSitemap: https://snapicon.dev/sitemap.xml"),
  "https://snapicon.dev/": () => html(goodHome),
  "https://snapicon.dev/sitemap.xml": () => xml("<urlset><url><loc>https://snapicon.dev/</loc></url></urlset>"),
  "https://snapicon.dev/pricing": () => html(`<p>Personal $29 one-time. ${words(50)}</p>`),
};

const status = (items: ReadinessItem[], id: string) => items.find((i) => i.id === id)?.status;

describe("checkReadiness", () => {
  it("passes a well set up site", async () => {
    const result = await checkReadiness("https://www.snapicon.dev", { send: site(goodSite), resolve });
    expect(result.domain).toBe("snapicon.dev");
    expect(result.score).toBe(100);
    expect(result.items.filter((i) => i.weight > 0).every((i) => i.status === "pass")).toBe(true);
    expect(status(result.items, "llms_txt")).toBe("warn");
    expect(result.items.find((i) => i.id === "structured")?.detail).toBe("Found Organization, SoftwareApplication.");
  });

  it("fails when robots.txt blocks AI search crawlers, and only warns for training crawlers", async () => {
    const send = site({
      ...goodSite,
      "https://snapicon.dev/robots.txt": () => text("User-agent: PerplexityBot\nDisallow: /\n\nUser-agent: GPTBot\nDisallow: /\n\nUser-agent: *\nAllow: /"),
    });
    const result = await checkReadiness("snapicon.dev", { send, resolve });
    expect(status(result.items, "search_bots")).toBe("fail");
    expect(result.items.find((i) => i.id === "search_bots")?.detail).toContain("PerplexityBot");
    expect(status(result.items, "training_bots")).toBe("warn");
    expect(result.score).toBeLessThan(100);
  });

  it("catches noindex, JavaScript-only pages, missing basics and a foreign canonical", async () => {
    const send = site({
      ...goodSite,
      "https://snapicon.dev/": () =>
        html(`<html><head><link rel="canonical" href="https://other.test/"></head><body><div id="root"></div><script>render()</script></body></html>`, {
          "x-robots-tag": "noindex",
        }),
    });
    const { items } = await checkReadiness("snapicon.dev", { send, resolve });
    expect(status(items, "indexable")).toBe("fail");
    expect(status(items, "text")).toBe("fail");
    expect(status(items, "title")).toBe("fail");
    expect(status(items, "structured")).toBe("warn");
    expect(status(items, "canonical")).toBe("fail");
    expect(items.find((i) => i.id === "text")?.fix).toContain("server");
  });

  it("reports broken JSON-LD, a missing sitemap and a price it cannot read", async () => {
    const send = site({
      "https://snapicon.dev/": () => html(goodHome.replace('{"@context"', '{oops')),
      "https://snapicon.dev/pricing": () => html(`<div id="app"></div>`),
    });
    const { items } = await checkReadiness("snapicon.dev", { send, resolve });
    expect(status(items, "structured")).toBe("fail");
    expect(status(items, "sitemap")).toBe("warn");
    expect(status(items, "pricing")).toBe("warn");
  });

  it("marks page checks unknown when the home page is unreachable, and keeps them out of the score", async () => {
    const { items, score } = await checkReadiness("snapicon.dev", { send: site({}), resolve });
    expect(status(items, "home")).toBe("fail");
    expect(status(items, "text")).toBe("unknown");
    expect(status(items, "pricing")).toBe("unknown");
    expect(score).toBe(Math.round((3 / (3 + 2 + 1)) * 100 + 0.5 * (1 / 6) * 100));
  });

  it("refuses an address that is not a public site", async () => {
    await expect(checkReadiness("localhost")).rejects.toThrow("public website");
  });
});

describe("scoreItems", () => {
  const i = (status: ReadinessItem["status"], weight: number): ReadinessItem => ({ id: "x", label: "x", status, detail: "", fix: "", weight });
  it("weights pass 1, warn 0.5, fail 0 and ignores unknown and zero-weight items", () => {
    expect(scoreItems([i("pass", 2), i("warn", 2), i("fail", 1), i("unknown", 5), i("warn", 0)])).toBe(60);
  });
  it("returns null when nothing could be scored", () => {
    expect(scoreItems([i("unknown", 3)])).toBeNull();
  });
});
