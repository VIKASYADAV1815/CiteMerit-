import type { AskOptions, EngineAnswer } from "../types";
import { postJson, uniqueSources } from "./http";

interface GeminiBody {
  candidates?: {
    content?: { parts?: { text?: string }[] };
    groundingMetadata?: {
      webSearchQueries?: string[];
      groundingChunks?: { web?: { uri?: string; title?: string } }[];
    };
  }[];
  usageMetadata?: { promptTokenCount?: number; candidatesTokenCount?: number };
}

/*
 * Gemini generateContent with Grounding with Google Search.
 * Source links come back as Google redirect URLs; the title is usually the site's domain.
 * Both are kept, and the real page is resolved later when sources are checked.
 * Search calls here count the queries Gemini reports, which Google says is not the billed count.
 */
export async function askGemini(question: string, { key, model, send, signal }: AskOptions): Promise<EngineAnswer> {
  const data = await postJson<GeminiBody>(
    "Gemini",
    `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
    { "x-goog-api-key": key },
    { contents: [{ parts: [{ text: question }] }], tools: [{ google_search: {} }] },
    { send, signal }
  );
  const candidate = data.candidates?.[0];
  const grounding = candidate?.groundingMetadata;

  return {
    engine: "gemini",
    model,
    answer: (candidate?.content?.parts ?? []).map((p) => p.text ?? "").join("").trim(),
    sources: uniqueSources(
      (grounding?.groundingChunks ?? []).flatMap((chunk) =>
        chunk.web?.uri ? [{ url: chunk.web.uri, title: chunk.web.title }] : []
      )
    ),
    usage: {
      inputTokens: data.usageMetadata?.promptTokenCount ?? 0,
      outputTokens: data.usageMetadata?.candidatesTokenCount ?? 0,
      searchCalls: grounding?.webSearchQueries?.length ?? 0,
    },
  };
}
