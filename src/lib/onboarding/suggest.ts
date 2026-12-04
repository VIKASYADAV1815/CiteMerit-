import { postJson } from "@/lib/scan/providers/http";
import type { SiteRead } from "./fetchSite";

/* Turns what the site says into a starting setup the founder edits: summary, rivals, buyer questions. */

export const INTENTS = ["discovery", "comparison", "alternative", "buyer"] as const;
export type Intent = (typeof INTENTS)[number];

export interface Suggestion {
  name: string;
  summary: string;
  category: string;
  audience: string;
  competitors: { name: string; domain: string }[];
  prompts: { text: string; intent: Intent }[];
}

const SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["name", "summary", "category", "audience", "competitors", "prompts"],
  properties: {
    name: { type: "string", description: "The product's name as the site writes it" },
    summary: { type: "string", description: "One or two plain sentences: what it does and for whom" },
    category: { type: "string", description: "Short category a buyer would search, e.g. 'animated icon library'" },
    audience: { type: "string", description: "Who buys it" },
    competitors: {
      type: "array",
      description: "Up to 6 real products buyers compare it with. Only products you are confident exist.",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["name", "domain"],
        properties: { name: { type: "string" }, domain: { type: "string", description: "Their site, or empty if unsure" } },
      },
    },
    prompts: {
      type: "array",
      description: "10 questions a real buyer would ask an AI assistant before choosing a tool like this. Do not name this product.",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["text", "intent"],
        properties: { text: { type: "string" }, intent: { type: "string", enum: [...INTENTS] } },
      },
    },
  },
} as const;

export function buildInstructions(site: SiteRead): string {
  const pages = site.pages
    .map((p) => `URL: ${p.url}\nTitle: ${p.title}\nDescription: ${p.description}\nText:\n${p.text}`)
    .join("\n\n---\n\n");
  return [
    `Website: ${site.domain}`,
    "Using only the page text below (and general knowledge for competitors), describe this product and suggest a starting setup.",
    "Rules: be factual; if the text does not say something, keep that field short and general; never invent features or prices.",
    "Buyer questions must be natural, varied (best tools, alternatives, comparisons, specific use cases) and must not mention the product itself.",
    "",
    pages || "(The site could not be read. Use the domain name only and keep everything general.)",
  ].join("\n");
}

const clip = (value: unknown, max: number) => (typeof value === "string" ? value.replace(/\s+/g, " ").trim().slice(0, max) : "");

/* Never trust model output: trim, cap, dedupe and drop anything malformed */
export function cleanSuggestion(raw: unknown, domain: string): Suggestion {
  const data = (raw ?? {}) as Record<string, unknown>;
  const seen = new Set<string>();
  const competitors = (Array.isArray(data.competitors) ? data.competitors : [])
    .map((c) => ({ name: clip((c as Record<string, unknown>)?.name, 80), domain: clip((c as Record<string, unknown>)?.domain, 253).toLowerCase() }))
    .filter((c) => {
      const key = c.name.toLowerCase();
      if (!c.name || seen.has(key) || c.domain === domain || key === clip(data.name, 80).toLowerCase()) return false;
      seen.add(key);
      return true;
    })
    .slice(0, 8);
  const promptSeen = new Set<string>();
  const prompts = (Array.isArray(data.prompts) ? data.prompts : [])
    .map((p) => {
      const item = p as Record<string, unknown>;
      const intent = INTENTS.includes(item?.intent as Intent) ? (item.intent as Intent) : "discovery";
      return { text: clip(item?.text, 200), intent };
    })
    .filter((p) => {
      const key = p.text.toLowerCase();
      if (p.text.length < 8 || promptSeen.has(key)) return false;
      promptSeen.add(key);
      return true;
    })
    .slice(0, 12);

  return {
    name: clip(data.name, 80) || domain.split(".")[0],
    summary: clip(data.summary, 600),
    category: clip(data.category, 120),
    audience: clip(data.audience, 300),
    competitors,
    prompts,
  };
}

interface ResponsesBody {
  output?: { type: string; content?: { type?: string; text?: string }[] }[];
}

export async function suggestSetup(
  site: SiteRead,
  { key, model, send }: { key: string; model: string; send?: typeof fetch }
): Promise<Suggestion> {
  const data = await postJson<ResponsesBody>(
    "OpenAI",
    "https://api.openai.com/v1/responses",
    { Authorization: `Bearer ${key}` },
    {
      model,
      input: buildInstructions(site),
      text: { format: { type: "json_schema", name: "citemerit_onboarding", strict: true, schema: SCHEMA } },
    },
    { send, signal: AbortSignal.timeout(45_000) }
  );
  const text = (data.output ?? [])
    .filter((o) => o.type === "message")
    .flatMap((o) => o.content ?? [])
    .map((c) => c.text ?? "")
    .join("");
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error("The AI reply was not valid JSON.");
  }
  return cleanSuggestion(parsed, site.domain);
}
