import type { Answer, AskOptions, EngineAnswer } from "../types";
import { postJson, uniqueSources } from "./http";

interface ResponsesContent {
  text?: string;
  annotations?: { url?: string; title?: string }[];
}

interface ResponsesOutput {
  type: string;
  content?: ResponsesContent[];
}

interface ResponsesBody {
  output?: ResponsesOutput[];
  usage?: { input_tokens?: number; output_tokens?: number };
}

/* OpenAI Responses API with the web search tool. This is the API, not the ChatGPT app. */
export async function askOpenAIEngine(question: string, { key, model, send, signal }: AskOptions): Promise<EngineAnswer> {
  const data = await postJson<ResponsesBody>(
    "OpenAI",
    "https://api.openai.com/v1/responses",
    { Authorization: `Bearer ${key}` },
    { model, tools: [{ type: "web_search" }], input: question },
    { send, signal }
  );
  const output = data.output ?? [];
  const parts = output.flatMap((item) => (item.type === "message" ? item.content ?? [] : []));

  return {
    engine: "openai",
    model,
    answer: parts.map((part) => part.text ?? "").join("\n").trim(),
    sources: uniqueSources(
      parts.flatMap((part) =>
        (part.annotations ?? []).flatMap((a) => (a.url ? [{ url: a.url, title: a.title }] : []))
      )
    ),
    usage: {
      inputTokens: data.usage?.input_tokens ?? 0,
      outputTokens: data.usage?.output_tokens ?? 0,
      searchCalls: output.filter((item) => item.type === "web_search_call").length,
    },
  };
}

/* The shape the manual audit script stores (engine label includes the model) */
export async function askOpenAI(question: string, options: AskOptions): Promise<Answer> {
  const result = await askOpenAIEngine(question, options);
  return {
    engine: `OpenAI API (${options.model})`,
    question,
    answer: result.answer,
    sources: result.sources.map((s) => s.url),
    usage: result.usage,
  };
}
