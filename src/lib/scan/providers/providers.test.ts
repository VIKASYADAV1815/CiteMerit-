import { describe, expect, it, vi } from "vitest";
import { enabledEngines } from "../engines";
import { askGemini } from "./gemini";
import { ProviderError } from "./http";
import { askPerplexity } from "./perplexity";

const call = (send: ReturnType<typeof vi.fn>) => send.mock.calls[0] as unknown as [string, RequestInit];

describe("askGemini", () => {
  it("reads the answer, grounded sources and token counts", async () => {
    const send = vi.fn(async () =>
      Response.json({
        candidates: [
          {
            content: { parts: [{ text: "Lordicon " }, { text: "and Rive." }] },
            groundingMetadata: {
              webSearchQueries: ["best animated icons"],
              groundingChunks: [
                { web: { uri: "https://vertexaisearch.cloud.google.com/grounding-api-redirect/a", title: "uithings.com" } },
                { web: { uri: "https://vertexaisearch.cloud.google.com/grounding-api-redirect/a", title: "uithings.com" } },
                {},
              ],
            },
          },
        ],
        usageMetadata: { promptTokenCount: 12, candidatesTokenCount: 40 },
      })
    );
    const result = await askGemini("best icons?", { key: "g", model: "gemini-x", send });

    expect(result).toEqual({
      engine: "gemini",
      model: "gemini-x",
      answer: "Lordicon and Rive.",
      sources: [{ url: "https://vertexaisearch.cloud.google.com/grounding-api-redirect/a", title: "uithings.com" }],
      usage: { inputTokens: 12, outputTokens: 40, searchCalls: 1 },
    });
    const [url, init] = call(send);
    expect(url).toBe("https://generativelanguage.googleapis.com/v1beta/models/gemini-x:generateContent");
    expect((init.headers as Record<string, string>)["x-goog-api-key"]).toBe("g");
    expect(JSON.parse(init.body as string)).toEqual({ contents: [{ parts: [{ text: "best icons?" }] }], tools: [{ google_search: {} }] });
  });

  it("copes with an answer that has no grounding", async () => {
    const send = vi.fn(async () => Response.json({ candidates: [{ content: { parts: [{ text: "No idea." }] } }] }));
    const result = await askGemini("q", { key: "g", model: "m", send });
    expect(result.sources).toEqual([]);
    expect(result.usage).toEqual({ inputTokens: 0, outputTokens: 0, searchCalls: 0 });
  });
});

describe("askPerplexity", () => {
  it("reads the Agent API message text and search results", async () => {
    const send = vi.fn(async () =>
      Response.json({
        model: "openai/x",
        output: [
          { type: "search_results", results: [{ id: 1, url: "https://a.test", title: "A" }, { id: 2, url: "https://b.test" }] },
          { type: "message", content: [{ type: "output_text", text: "Lordicon [1] and Rive [2]." }] },
        ],
      })
    );
    const result = await askPerplexity("best icons?", { key: "p", model: "fast", send });

    expect(result).toEqual({
      engine: "perplexity",
      model: "fast (openai/x)",
      answer: "Lordicon [1] and Rive [2].",
      sources: [{ url: "https://a.test", title: "A" }, { url: "https://b.test", title: undefined }],
      usage: { inputTokens: 0, outputTokens: 0, searchCalls: 1 },
    });
    const [url, init] = call(send);
    expect(url).toBe("https://api.perplexity.ai/v1/agent");
    expect(JSON.parse(init.body as string)).toEqual({ effort: "fast", input: "best icons?" });
  });

  it("marks rate limits and server errors as retryable, bad requests as not", async () => {
    const reply = (status: number) => vi.fn(async () => new Response("nope", { status }));
    await expect(askPerplexity("q", { key: "p", model: "fast", send: reply(429) })).rejects.toMatchObject({ retryable: true });
    await expect(askPerplexity("q", { key: "p", model: "fast", send: reply(503) })).rejects.toMatchObject({ retryable: true });
    await expect(askPerplexity("q", { key: "p", model: "fast", send: reply(401) })).rejects.toMatchObject({ retryable: false });
    await expect(
      askPerplexity("q", { key: "p", model: "fast", send: vi.fn(async () => { throw new Error("offline"); }) })
    ).rejects.toBeInstanceOf(ProviderError);
  });
});

describe("enabledEngines", () => {
  it("turns on only engines with both a key and a model", () => {
    expect(enabledEngines({}).map((e) => e.id)).toEqual([]);
    expect(
      enabledEngines({ OPENAI_API_KEY: "o", OPENAI_MODEL: "m", GEMINI_API_KEY: "g", PERPLEXITY_API_KEY: "p" }).map((e) => `${e.id}:${e.model}`)
    ).toEqual(["openai:m", "perplexity:fast"]);
  });
});
