import { describe, expect, it } from "vitest";
import { analyse, hostOf, mentions } from "./analyse";
import { toMarkdown } from "./report";
import type { ScanConfig } from "./types";

const config: ScanConfig = {
  brand: "Snapicon",
  domain: "snapicon.dev",
  aliases: ["snap icon"],
  competitors: [{ name: "lucide-animated", aliases: ["lucide animated"] }, { name: "Lordicon" }, { name: "Rive" }],
  questions: [],
};

describe("mentions", () => {
  it("matches whole names, case ignored", () => {
    expect(mentions("Try SNAPICON for React", ["Snapicon"])).toBe(true);
    expect(mentions("See snapicon.dev today", ["snapicon.dev"])).toBe(true);
  });

  it("does not match inside a longer name", () => {
    expect(mentions("lucide-animated is free", ["lucide"])).toBe(false);
    expect(mentions("snapicons pack", ["Snapicon"])).toBe(false);
    expect(mentions("Driver tools", ["Rive"])).toBe(false);
  });

  it("treats regex characters literally and skips empty aliases", () => {
    expect(mentions("use a.b.c here", ["a+b"])).toBe(false);
    expect(mentions("anything", ["", "  "])).toBe(false);
  });
});

describe("hostOf", () => {
  it("drops www and rejects bad URLs", () => {
    expect(hostOf("https://www.withicons.com/blog")).toBe("withicons.com");
    expect(hostOf("not a url")).toBeNull();
  });
});

describe("analyse", () => {
  const answers = [
    { engine: "Gemini", question: "best animated icons?", answer: "Lordicon and lucide animated are popular.", sources: ["https://www.a.com/list", "https://a.com/list", "https://www.a.com/list"] },
    { engine: "Gemini", question: "icons for Next.js?", answer: "Snapicon works with Next.js. Lordicon too.", sources: ["https://snapicon.dev/docs", "bad url"] },
    { engine: "Perplexity", question: "best animated icons?", answer: "Rive is great.", sources: [] },
    { engine: "Perplexity", question: "empty", answer: "   " },
  ];
  const result = analyse(config, answers);

  it("counts named answers per engine and skips empty answers", () => {
    expect(result.total).toBe(3);
    expect(result.named).toBe(1);
    expect(result.engines).toEqual({ Gemini: { total: 2, named: 1 }, Perplexity: { total: 1, named: 0 } });
  });

  it("counts rivals and sorts them", () => {
    expect(result.rivals).toEqual([["Lordicon", 2], ["lucide-animated", 1], ["Rive", 1]]);
  });

  it("counts each source once per answer and marks own pages", () => {
    const own = result.sources.find((s) => s.host === "snapicon.dev");
    expect(own?.own).toBe(true);
    expect(result.sources.filter((s) => s.host === "a.com").map((s) => s.count)).toEqual([1, 1]);
  });

  it("writes a report from the same numbers", () => {
    const md = toMarkdown(config, result, "2026-12-03", "2 searches");
    expect(md).toContain("**Snapicon was named in 1 of 3 answers.**");
    expect(md).toContain("| Gemini | 1 of 2 |");
    expect(md).toContain("## Cost");
  });
});
