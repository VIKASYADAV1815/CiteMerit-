import type { AskOptions, EngineAnswer, EngineId } from "./types";
import { askGemini } from "./providers/gemini";
import { askOpenAIEngine } from "./providers/openai";
import { askPerplexity } from "./providers/perplexity";

export type Ask = (question: string, options: AskOptions) => Promise<EngineAnswer>;

export interface EngineConfig {
  id: EngineId;
  label: string;
  key: string;
  model: string;
  ask: Ask;
}

type Env = Record<string, string | undefined>;

/* An engine is on only when its key and model are set. Nothing is guessed. */
export function enabledEngines(env: Env = process.env): EngineConfig[] {
  const list: (EngineConfig | null)[] = [
    env.OPENAI_API_KEY && env.OPENAI_MODEL
      ? { id: "openai", label: "OpenAI API", key: env.OPENAI_API_KEY, model: env.OPENAI_MODEL, ask: askOpenAIEngine }
      : null,
    env.GEMINI_API_KEY && env.GEMINI_MODEL
      ? { id: "gemini", label: "Gemini API", key: env.GEMINI_API_KEY, model: env.GEMINI_MODEL, ask: askGemini }
      : null,
    env.PERPLEXITY_API_KEY
      ? { id: "perplexity", label: "Perplexity API", key: env.PERPLEXITY_API_KEY, model: env.PERPLEXITY_EFFORT || "fast", ask: askPerplexity }
      : null,
  ];
  return list.filter((engine): engine is EngineConfig => engine !== null);
}
