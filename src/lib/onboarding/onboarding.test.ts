import { describe, expect, it, vi } from "vitest";
import { cleanDomain, extractText, isPrivateAddress, readSite, robotsAllows, safeGet } from "./fetchSite";
import { validateSetup } from "./setup";
import { buildInstructions, cleanSuggestion, suggestSetup } from "./suggest";

const publicDns = vi.fn(async () => ["93.184.216.34"]);
const html = (status: number, body: string, headers: Record<string, string> = { "content-type": "text/html" }) =>
  new Response(body, { status, headers });

describe("cleanDomain", () => {
  it.each([
    ["https://www.Snapicon.dev/pricing?x=1", "snapicon.dev"],
    ["snapicon.dev", "snapicon.dev"],
    ["  App.Example.co.uk ", "app.example.co.uk"],
  ])("keeps public hostnames (%s)", (input, expected) => expect(cleanDomain(input)).toBe(expected));

  it.each(["localhost", "http://127.0.0.1", "intranet.local", "not a domain", "", "ftp//x"])("rejects %s", (input) =>
    expect(cleanDomain(input)).toBeNull()
  );
});

describe("isPrivateAddress", () => {
  it.each(["10.0.0.1", "127.0.0.1", "169.254.169.254", "172.20.1.1", "192.168.1.5", "100.64.0.1", "::1", "fd00::1", "fe80::1", "::ffff:10.0.0.1"])(
    "blocks %s",
    (address) => expect(isPrivateAddress(address)).toBe(true)
  );
  it.each(["93.184.216.34", "1.1.1.1", "2606:4700::1111", "172.32.0.1"])("allows %s", (address) => expect(isPrivateAddress(address)).toBe(false));
});

describe("safeGet", () => {
  it("refuses a site whose name points at a private address", async () => {
    await expect(safeGet("https://evil.test/", { send: vi.fn(), resolve: async () => ["169.254.169.254"] })).rejects.toThrow("Blocked");
  });

  it("checks every redirect hop", async () => {
    const send = vi.fn(async () => html(302, "", { location: "http://localhost:8080/admin" }));
    await expect(safeGet("https://ok.test/", { send, resolve: publicDns })).rejects.toThrow("Blocked");
  });

  it("follows a safe redirect and reads the page", async () => {
    const send = vi
      .fn()
      .mockResolvedValueOnce(html(301, "", { location: "https://www.ok.test/" }))
      .mockResolvedValueOnce(html(200, "<title>Ok</title>"));
    expect(await safeGet("https://ok.test/", { send, resolve: publicDns })).toMatchObject({ url: "https://www.ok.test/", body: "<title>Ok</title>" });
  });
});

describe("robotsAllows", () => {
  const robots = `User-agent: *\nDisallow: /private\nDisallow: /pricing\nAllow: /pricing/public\n\nUser-agent: GPTBot\nDisallow: /`;
  it("follows the * group when there is none for us", () => {
    expect(robotsAllows(robots, "/")).toBe(true);
    expect(robotsAllows(robots, "/pricing")).toBe(false);
    expect(robotsAllows(robots, "/pricing/public")).toBe(true);
  });
  it("uses a group that names our bot", () => {
    expect(robotsAllows("User-agent: CiteMeritBot\nDisallow: /\n\nUser-agent: *\nDisallow:", "/")).toBe(false);
  });
  it("allows everything with no rules", () => expect(robotsAllows("", "/pricing")).toBe(true));
});

describe("extractText", () => {
  it("keeps the words and drops scripts, styles and markup", () => {
    const page = extractText(
      `<html><head><title>Snapicon &amp; friends</title><meta name="description" content="Animated icons"></head>
       <body><script>alert(1)</script><style>.a{}</style><h1>1,671 icons</h1><p>For React &#8212; free tier</p></body></html>`,
      "https://snapicon.dev/"
    );
    expect(page.title).toBe("Snapicon & friends");
    expect(page.description).toBe("Animated icons");
    expect(page.text).toBe("1,671 icons\nFor React — free tier");
  });
});

describe("readSite", () => {
  it("reads home and pricing, and skips what robots.txt or a 404 rules out", async () => {
    const send = vi.fn(async (url: URL | RequestInfo) => {
      const path = new URL(url instanceof Request ? url.url : url).pathname;
      if (path === "/robots.txt") return html(200, "User-agent: *\nDisallow: /pricing", { "content-type": "text/plain" });
      return html(200, "<title>Home</title><p>Hello</p>");
    });
    const site = await readSite("snapicon.dev", { send, resolve: publicDns });
    expect(site.pages.map((p) => p.title)).toEqual(["Home"]);
    expect(site.skipped).toEqual([{ url: "https://snapicon.dev/pricing", reason: "robots.txt asks bots not to read it" }]);
  });

  it("rejects an address that is not a public website", async () => {
    await expect(readSite("localhost")).rejects.toThrow("public website");
  });
});

describe("suggestions", () => {
  it("cleans model output: trims, dedupes, drops itself and junk", () => {
    const s = cleanSuggestion(
      {
        name: " Snapicon ",
        summary: "Animated   icons.",
        category: "icons",
        audience: "devs",
        competitors: [{ name: "Lordicon", domain: "Lordicon.com" }, { name: "lordicon", domain: "" }, { name: "Snapicon", domain: "" }, { name: "", domain: "x" }, { name: "Self", domain: "snapicon.dev" }],
        prompts: [{ text: "Best animated icons for React?", intent: "discovery" }, { text: "best animated icons for react?", intent: "buyer" }, { text: "hi", intent: "x" }, { text: "Lordicon alternatives?", intent: "weird" }],
      },
      "snapicon.dev"
    );
    expect(s.name).toBe("Snapicon");
    expect(s.summary).toBe("Animated icons.");
    expect(s.competitors).toEqual([{ name: "Lordicon", domain: "lordicon.com" }]);
    expect(s.prompts).toEqual([
      { text: "Best animated icons for React?", intent: "discovery" },
      { text: "Lordicon alternatives?", intent: "discovery" },
    ]);
  });

  it("asks OpenAI for structured output and parses it", async () => {
    const send = vi.fn(async () =>
      Response.json({ output: [{ type: "message", content: [{ type: "output_text", text: JSON.stringify({ name: "Snapicon", summary: "", category: "", audience: "", competitors: [], prompts: [{ text: "Best icon packs?", intent: "discovery" }] }) }] }] })
    );
    const site = { domain: "snapicon.dev", pages: [{ url: "https://snapicon.dev/", title: "Snapicon", description: "", text: "icons" }], skipped: [] };
    const result = await suggestSetup(site, { key: "k", model: "m", send });
    expect(result.prompts).toEqual([{ text: "Best icon packs?", intent: "discovery" }]);
    const body = JSON.parse((send.mock.calls[0] as unknown as [string, RequestInit])[1].body as string);
    expect(body.text.format).toMatchObject({ type: "json_schema", strict: true });
    expect(buildInstructions(site)).toContain("Website: snapicon.dev");
  });

  it("fails clearly on a reply that is not JSON", async () => {
    const send = vi.fn(async () => Response.json({ output: [{ type: "message", content: [{ text: "sorry" }] }] }));
    await expect(suggestSetup({ domain: "a.io", pages: [], skipped: [] }, { key: "k", model: "m", send })).rejects.toThrow("not valid JSON");
  });
});

describe("validateSetup", () => {
  const base = { domain: "https://snapicon.dev", name: "Snapicon", competitors: ["Lordicon", { name: "Rive", domain: "rive.app" }], prompts: ["Best icons?"] };

  it("accepts and cleans a good setup", () => {
    const result = validateSetup(base);
    expect(result).toEqual({
      ok: true,
      value: {
        domain: "snapicon.dev",
        name: "Snapicon",
        summary: "",
        category: "",
        audience: "",
        competitors: [{ name: "Lordicon", domain: "" }, { name: "Rive", domain: "rive.app" }],
        prompts: [{ text: "Best icons?", intent: "discovery" }],
      },
    });
  });

  it.each([
    [{ ...base, domain: "localhost" }, "website"],
    [{ ...base, name: " " }, "name"],
    [{ ...base, prompts: [] }, "at least one"],
    [{ ...base, prompts: Array.from({ length: 16 }, (_, i) => `question ${i}`) }, "15"],
    [{ ...base, competitors: Array.from({ length: 11 }, (_, i) => `rival ${i}`) }, "10"],
  ])("rejects a bad setup", (input, message) => {
    const result = validateSetup(input);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toContain(message);
  });
});
