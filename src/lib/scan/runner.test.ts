import { describe, expect, it, vi } from "vitest";
import type { EngineConfig } from "./engines";
import { findMentions, sourceHost } from "./mentions";
import { ProviderError } from "./providers/http";
import {
  monthStart,
  processQueue,
  ScanError,
  startScan,
  type BrandSetup,
  type ScanRepo,
  type ScanTask,
  type StoredResult,
} from "./runner";
import type { EngineAnswer } from "./types";

const setup: BrandSetup = {
  workspaceId: "ws",
  brand: { id: "b1", name: "Snapicon", domain: "snapicon.dev", aliases: [] },
  prompts: [
    { id: "p1", text: "best animated icons?" },
    { id: "p2", text: "icons for Next.js?" },
  ],
  competitors: [
    { name: "Lordicon", aliases: [], competitorId: "c1" },
    { name: "lucide-animated", aliases: ["lucide animated"], competitorId: "c2" },
  ],
};

function answer(text: string, sources = ["https://list.test/a"]): EngineAnswer {
  return { engine: "openai", model: "m", answer: text, sources: sources.map((url) => ({ url })), usage: { inputTokens: 10, outputTokens: 5, searchCalls: 1 } };
}

function engine(ask: EngineConfig["ask"], id: EngineConfig["id"] = "openai"): EngineConfig {
  return { id, label: `${id} API`, key: "k", model: "m", ask };
}

function fakeRepo(overrides: Partial<ScanRepo> = {}) {
  const queue: ScanTask[] = [];
  const saved: { task: ScanTask; result: StoredResult }[] = [];
  const failed: { task: ScanTask; error: string; retry: boolean }[] = [];
  const repo: ScanRepo = {
    getBrandSetup: vi.fn(async () => setup),
    getScanSetup: vi.fn(async () => setup),
    countUsage: vi.fn(async () => 0),
    createScan: vi.fn(async (_scan: Parameters<ScanRepo["createScan"]>[0], tasks: Parameters<ScanRepo["createScan"]>[1]) => {
      tasks.forEach((t, i) => queue.push({ id: `t${i}`, workspaceId: "ws", scanId: "s1", promptId: t.promptId, promptText: t.promptText, engine: t.engine, runIndex: t.runIndex, attempts: 0 }));
      return "s1";
    }),
    claimTasks: vi.fn(async (limit: number) => queue.splice(0, limit).map((t) => ({ ...t, attempts: t.attempts + 1 }))),
    findRecentAnswer: vi.fn(async () => null),
    saveResult: vi.fn(async (task: ScanTask, result: StoredResult) => void saved.push({ task, result })),
    failTask: vi.fn(async (task: ScanTask, error: string, retry: boolean) => {
      failed.push({ task, error, retry });
      if (retry) queue.push(task);
    }),
    finishScans: vi.fn(async () => queue.length),
    ...overrides,
  };
  return { repo, queue, saved, failed };
}

describe("startScan", () => {
  it("creates one task per question, engine and run", async () => {
    const { repo, queue } = fakeRepo();
    const result = await startScan(repo, { brandId: "b1", trigger: "manual" }, [engine(vi.fn()), engine(vi.fn(), "gemini")], { monthlyLimit: 300 });
    expect(result).toEqual({ scanId: "s1", tasks: 12 });
    expect(queue.filter((t) => t.engine === "gemini" && t.promptId === "p2").map((t) => t.runIndex)).toEqual([1, 2, 3]);
  });

  it.each([
    [{ getBrandSetup: vi.fn(async () => null) }, "no_brand"],
    [{ getBrandSetup: vi.fn(async () => ({ ...setup, prompts: [] })) }, "no_prompts"],
    [{ countUsage: vi.fn(async () => 295) }, "over_limit"],
  ])("refuses when something is missing or over the limit", async (overrides, code) => {
    const { repo } = fakeRepo(overrides as Partial<ScanRepo>);
    await expect(startScan(repo, { brandId: "b1", trigger: "manual" }, [engine(vi.fn())], { monthlyLimit: 300 })).rejects.toMatchObject({ code });
  });

  it("refuses with no engines and with too many answers", async () => {
    const manyPrompts = { ...setup, prompts: Array.from({ length: 5 }, (_, i) => ({ id: `p${i}`, text: `question ${i}` })) };
    const { repo } = fakeRepo({ getBrandSetup: vi.fn(async () => manyPrompts) });
    await expect(startScan(repo, { brandId: "b1", trigger: "manual" }, [], { monthlyLimit: 300 })).rejects.toBeInstanceOf(ScanError);
    await expect(
      startScan(repo, { brandId: "b1", trigger: "manual", runsPerPrompt: 10 }, [engine(vi.fn()), engine(vi.fn(), "gemini"), engine(vi.fn(), "perplexity")], { monthlyLimit: 9999 })
    ).rejects.toMatchObject({ code: "too_big" });
  });

  it("counts the month from the first day, in UTC", () => {
    expect(monthStart(new Date("2026-12-04T10:00:00Z")).toISOString()).toBe("2026-12-01T00:00:00.000Z");
  });
});

describe("processQueue", () => {
  it("asks the engine and stores who was named and what was cited", async () => {
    const { repo, saved } = fakeRepo();
    const ask = vi.fn(async () => answer("Try lucide animated, then Snapicon. Lordicon is paid."));
    await startScan(repo, { brandId: "b1", trigger: "manual", runsPerPrompt: 1 }, [engine(ask)], { monthlyLimit: 300 });

    const result = await processQueue(repo, [engine(ask)]);

    expect(result).toEqual({ processed: 2, queued: 0, outcomes: { done: 2 } });
    expect(saved[0].result.mentions).toEqual([
      { name: "lucide-animated", isBrand: false, competitorId: "c2", position: 1 },
      { name: "Snapicon", isBrand: true, position: 2 },
      { name: "Lordicon", isBrand: false, competitorId: "c1", position: 3 },
    ]);
    expect(saved[0].result.sources).toEqual([{ url: "https://list.test/a", title: undefined, host: "list.test", position: 1 }]);
  });

  it("retries rate limits up to three times, then gives up", async () => {
    const { repo, failed } = fakeRepo();
    const ask = vi.fn(async () => { throw new ProviderError("OpenAI 429: slow down", true); });
    await startScan(repo, { brandId: "b1", trigger: "manual", runsPerPrompt: 1 }, [engine(ask)], { monthlyLimit: 300 });

    const result = await processQueue(repo, [engine(ask)], { batchSize: 10 });

    expect(ask).toHaveBeenCalledTimes(6);
    expect(failed.filter((f) => !f.retry)).toHaveLength(2);
    expect(result.outcomes).toEqual({ retry: 4, failed: 2 });
  });

  it("does not retry a bad key", async () => {
    const { repo, failed } = fakeRepo();
    const ask = vi.fn(async () => { throw new ProviderError("OpenAI 401: invalid key", false); });
    await startScan(repo, { brandId: "b1", trigger: "manual", runsPerPrompt: 1 }, [engine(ask)], { monthlyLimit: 300 });
    await processQueue(repo, [engine(ask)]);
    expect(ask).toHaveBeenCalledTimes(2);
    expect(failed.every((f) => !f.retry)).toBe(true);
  });

  it("reuses a same-day answer instead of paying again", async () => {
    const cached = { answerId: "a-old", result: answer("Snapicon is great.") };
    const { repo, saved } = fakeRepo({ findRecentAnswer: vi.fn(async () => cached) });
    const ask = vi.fn();
    await startScan(repo, { brandId: "b1", trigger: "manual", runsPerPrompt: 1 }, [engine(ask)], { monthlyLimit: 300 });
    const result = await processQueue(repo, [engine(ask)]);
    expect(ask).not.toHaveBeenCalled();
    expect(result.outcomes).toEqual({ cached: 2 });
    expect(saved[0].result.cachedFrom).toBe("a-old");
  });

  it("treats an empty answer as a failure worth retrying", async () => {
    const { repo, failed } = fakeRepo();
    const ask = vi.fn(async () => answer(""));
    await startScan(repo, { brandId: "b1", trigger: "manual", runsPerPrompt: 1 }, [engine(ask)], { monthlyLimit: 300 });
    await processQueue(repo, [engine(ask)], { batchSize: 1 });
    expect(failed[0]).toMatchObject({ retry: true });
  });

  it("stops claiming work when the time budget is used", async () => {
    const { repo } = fakeRepo();
    let t = 0;
    const ask = vi.fn(async () => answer("Snapicon"));
    await startScan(repo, { brandId: "b1", trigger: "manual" }, [engine(ask)], { monthlyLimit: 300 });
    const result = await processQueue(repo, [engine(ask)], { batchSize: 2, budgetMs: 10, clock: () => (t += 6) });
    expect(result.processed).toBe(2);
    expect(result.queued).toBe(4);
  });
});

describe("mentions", () => {
  it("orders names by where they first appear and ignores names inside longer words", () => {
    expect(findMentions("Lordicon first. Not lucide-animatedx. Snapicon.dev second.", setup.brand, setup.competitors)).toEqual([
      { name: "Lordicon", isBrand: false, competitorId: "c1", position: 1 },
      { name: "Snapicon", isBrand: true, position: 2 },
    ]);
  });

  it("uses the title as the site for Gemini's redirect links", () => {
    expect(sourceHost("https://vertexaisearch.cloud.google.com/grounding-api-redirect/abc", "www.UIthings.com")).toBe("uithings.com");
    expect(sourceHost("https://vertexaisearch.cloud.google.com/grounding-api-redirect/abc", "Some title")).toBe("vertexaisearch.cloud.google.com");
    expect(sourceHost("https://www.withicons.com/blog")).toBe("withicons.com");
  });
});
