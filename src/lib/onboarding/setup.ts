import { cleanDomain } from "./fetchSite";
import { INTENTS, type Intent } from "./suggest";

/* What the founder confirms at the end of onboarding, checked before anything is saved */

export interface SetupInput {
  domain: string;
  name: string;
  summary: string;
  category: string;
  audience: string;
  competitors: { name: string; domain: string }[];
  prompts: { text: string; intent: Intent }[];
}

export const SETUP_LIMITS = { competitors: 10, prompts: 15 };

const text = (value: unknown, max: number) => (typeof value === "string" ? value.replace(/\s+/g, " ").trim().slice(0, max) : "");

export function validateSetup(raw: unknown): { ok: true; value: SetupInput } | { ok: false; error: string } {
  const data = (raw ?? {}) as Record<string, unknown>;
  const domain = cleanDomain(text(data.domain, 300));
  if (!domain) return { ok: false, error: "Enter your product's website." };
  const name = text(data.name, 80);
  if (!name) return { ok: false, error: "Enter your product's name." };

  const seen = new Set<string>();
  const competitors = (Array.isArray(data.competitors) ? data.competitors : [])
    .map((c) => {
      const item = (typeof c === "string" ? { name: c } : c) as Record<string, unknown>;
      return { name: text(item?.name, 80), domain: cleanDomain(text(item?.domain, 253)) ?? "" };
    })
    .filter((c) => c.name && c.name.toLowerCase() !== name.toLowerCase() && !seen.has(c.name.toLowerCase()) && seen.add(c.name.toLowerCase()));
  if (competitors.length > SETUP_LIMITS.competitors) return { ok: false, error: `Keep it to ${SETUP_LIMITS.competitors} competitors.` };

  const promptSeen = new Set<string>();
  const prompts = (Array.isArray(data.prompts) ? data.prompts : [])
    .map((p) => {
      const item = (typeof p === "string" ? { text: p } : p) as Record<string, unknown>;
      const intent = INTENTS.includes(item?.intent as Intent) ? (item.intent as Intent) : "discovery";
      return { text: text(item?.text, 300), intent };
    })
    .filter((p) => p.text.length >= 3 && !promptSeen.has(p.text.toLowerCase()) && promptSeen.add(p.text.toLowerCase()));
  if (prompts.length === 0) return { ok: false, error: "Keep at least one buyer question." };
  if (prompts.length > SETUP_LIMITS.prompts) return { ok: false, error: `Keep it to ${SETUP_LIMITS.prompts} buyer questions.` };

  return {
    ok: true,
    value: {
      domain,
      name,
      summary: text(data.summary, 2000),
      category: text(data.category, 120),
      audience: text(data.audience, 500),
      competitors,
      prompts,
    },
  };
}
