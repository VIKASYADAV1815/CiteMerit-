import type { AskOptions, EngineAnswer } from "../types";
import { postJson, uniqueSources } from "./http";

interface AgentBody {
  model?: string;
  output?: {
    type: string;
    content?: { type?: string; text?: string }[];
    results?: { url?: string; title?: string }[];
  }[];
  usage?: { input_tokens?: number; output_tokens?: number };
}

/*
 * Perplexity Agent API (Sonar chat completions ended on 2026-09-27).
 * "model" here is the effort level, e.g. "fast", which searches the web by default.
 * Usage fields are not documented on the migration pages, so they are read only if present.
 */
export async function askPerplexity(question: string, { key, model, send, signal }: AskOptions): Promise<EngineAnswer> {
  const data = await postJson<AgentBody>(
    "Perplexity",
    "https://api.perplexity.ai/v1/agent",
    { Authorization: `Bearer ${key}` },
    { effort: model, input: question },
    { send, signal }
  );
  const output = data.output ?? [];

  return {
    engine: "perplexity",
    model: data.model ? `${model} (${data.model})` : model,
    answer: output
      .filter((item) => item.type === "message")
      .flatMap((item) => item.content ?? [])
      .map((c) => c.text ?? "")
      .join("\n")
      .trim(),
    sources: uniqueSources(
      output
        .filter((item) => item.type === "search_results")
        .flatMap((item) => item.results ?? [])
        .flatMap((r) => (r.url ? [{ url: r.url, title: r.title }] : []))
    ),
    usage: {
      inputTokens: data.usage?.input_tokens ?? 0,
      outputTokens: data.usage?.output_tokens ?? 0,
      searchCalls: output.some((item) => item.type === "search_results") ? 1 : 0,
    },
  };
}
