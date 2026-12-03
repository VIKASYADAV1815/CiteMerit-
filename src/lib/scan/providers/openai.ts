import type { Answer } from "../types";

interface OpenAIOptions {
  key: string;
  model: string;
  send?: typeof fetch;
}

interface ResponsesContent {
  text?: string;
  annotations?: { url?: string }[];
}

interface ResponsesOutput {
  type: string;
  content?: ResponsesContent[];
}

/* Asks one buyer question through the OpenAI Responses API with web search on.
   This is the API, not the ChatGPT app, so the engine is labelled that way. */
export async function askOpenAI(question: string, { key, model, send = fetch }: OpenAIOptions): Promise<Answer> {
  const response = await send("https://api.openai.com/v1/responses", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ model, tools: [{ type: "web_search" }], input: question }),
  });
  if (!response.ok) {
    throw new Error(`OpenAI ${response.status}: ${(await response.text()).slice(0, 300)}`);
  }

  const data = (await response.json()) as {
    output?: ResponsesOutput[];
    usage?: { input_tokens?: number; output_tokens?: number };
  };
  const output = data.output ?? [];
  const parts = output.flatMap((item) => (item.type === "message" ? item.content ?? [] : []));

  return {
    engine: `OpenAI API (${model})`,
    question,
    answer: parts.map((part) => part.text ?? "").join("\n").trim(),
    sources: [
      ...new Set(parts.flatMap((part) => (part.annotations ?? []).flatMap((a) => (a.url ? [a.url] : [])))),
    ],
    usage: {
      inputTokens: data.usage?.input_tokens ?? 0,
      outputTokens: data.usage?.output_tokens ?? 0,
      searchCalls: output.filter((item) => item.type === "web_search_call").length,
    },
  };
}
