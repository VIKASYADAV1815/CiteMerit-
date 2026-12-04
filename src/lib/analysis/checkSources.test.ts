import { describe, expect, it, vi } from "vitest";
import { checkPendingSources, checkSource, type SourceRepo, type SourceToCheck } from "./checkSources";

const resolve = vi.fn(async () => ["93.184.216.34"]);
const longText = (extra: string) => `<html><head><title>Best animated icon libraries</title></head><body><p>${"Intro text. ".repeat(60)}</p>${extra}</body></html>`;

const source: SourceToCheck = {
  id: "s1",
  url: "https://list.test/best-icons",
  brands: [{ name: "Snapicon", aliases: ["snapicon.dev"] }],
  competitors: [
    { name: "Lordicon", aliases: [] },
    { name: "lucide-animated", aliases: ["lucide animated"] },
    { name: "Rive", aliases: [] },
  ],
};

function site(pages: Record<string, Response | (() => Response)>) {
  return vi.fn(async (input: URL | RequestInfo) => {
    const url = String(input instanceof Request ? input.url : input);
    const page = pages[url];
    if (!page) return new Response("", { status: 404 });
    return typeof page === "function" ? page() : page.clone();
  });
}

const html = (body: string, headers: Record<string, string> = {}) =>
  new Response(body, { status: 200, headers: { "content-type": "text/html", ...headers } });

describe("checkSource", () => {
  it("records which rivals the page lists and that the brand is missing", async () => {
    const send = site({ "https://list.test/best-icons": html(longText("<li>Lordicon</li><li>Lucide Animated</li><li>Driver</li>")) });
    expect(await checkSource(source, { send, resolve })).toEqual({
      resolvedUrl: null,
      title: "Best animated icon libraries",
      brandListed: false,
      competitorsListed: ["Lordicon", "lucide-animated"],
      error: null,
    });
  });

  it("follows a redirect (like Gemini's links) and finds the brand by domain", async () => {
    const send = site({
      "https://list.test/best-icons": new Response("", { status: 302, headers: { location: "https://real.test/post" } }),
      "https://real.test/post": html(longText("<p>Try snapicon.dev</p>")),
    });
    expect(await checkSource(source, { send, resolve })).toMatchObject({ resolvedUrl: "https://real.test/post", brandListed: true });
  });

  it("does not call a page missing when it needs JavaScript to show text", async () => {
    const send = site({ "https://list.test/best-icons": html("<html><body><div id=root></div></body></html>") });
    expect(await checkSource(source, { send, resolve })).toMatchObject({ brandListed: null, error: "page shows too little text without JavaScript" });
  });

  it("respects robots.txt and reports failures without guessing", async () => {
    const blocked = site({
      "https://list.test/best-icons": html(longText("Snapicon")),
      "https://list.test/robots.txt": new Response("User-agent: *\nDisallow: /best", { headers: { "content-type": "text/plain" } }),
    });
    expect(await checkSource(source, { send: blocked, resolve })).toMatchObject({ brandListed: null, error: "robots.txt asks bots not to read it" });
    expect(await checkSource(source, { send: site({}), resolve })).toMatchObject({ brandListed: null, error: "page not found" });
    expect(await checkSource(source, { send: vi.fn(), resolve: async () => ["10.0.0.5"] })).toMatchObject({ brandListed: null });
  });
});

describe("checkPendingSources", () => {
  it("checks claimed pages and saves each result", async () => {
    const queue = [source, { ...source, id: "s2" }];
    const saved: string[] = [];
    const repo: SourceRepo = {
      claimSources: vi.fn(async (n: number) => queue.splice(0, n)),
      saveCheck: vi.fn(async (id: string) => void saved.push(id)),
    };
    const send = site({ "https://list.test/best-icons": () => html(longText("Snapicon")) });
    expect(await checkPendingSources(repo, { send, resolve, batchSize: 1 })).toEqual({ checked: 2 });
    expect(saved).toEqual(["s1", "s2"]);
  });
});
