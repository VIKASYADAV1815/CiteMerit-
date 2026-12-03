import { describe, expect, it, vi } from "vitest";
import { askOpenAI } from "./openai";

describe("askOpenAI", () => {
  it("returns the answer text, unique cited URLs and usage", async () => {
    const send = vi.fn(async () =>
      Response.json({
        output: [
          { type: "web_search_call" },
          {
            type: "message",
            content: [
              { text: "Lordicon is popular.", annotations: [{ url: "https://a.com" }, { url: "https://a.com" }, {}] },
              { text: "Rive too.", annotations: [{ url: "https://b.com" }] },
            ],
          },
        ],
        usage: { input_tokens: 120, output_tokens: 80 },
      })
    );

    const answer = await askOpenAI("best icons?", { key: "k", model: "m", send });

    expect(answer).toEqual({
      engine: "OpenAI API (m)",
      question: "best icons?",
      answer: "Lordicon is popular.\nRive too.",
      sources: ["https://a.com", "https://b.com"],
      usage: { inputTokens: 120, outputTokens: 80, searchCalls: 1 },
    });
    const [url, init] = send.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("https://api.openai.com/v1/responses");
    expect(JSON.parse(init.body as string)).toEqual({ model: "m", tools: [{ type: "web_search" }], input: "best icons?" });
  });

  it("throws with the status when the API fails", async () => {
    const send = vi.fn(async () => new Response("quota exceeded", { status: 429 }));
    await expect(askOpenAI("q", { key: "k", model: "m", send })).rejects.toThrow("OpenAI 429: quota exceeded");
  });
});
