import { postJson } from "@/lib/scan/providers/http";
import type { BrandFacts, Draft } from "./templates";

/*
 * Optional AI polish for a template draft. The model rewrites the template in plain English
 * using only facts it is given, and keeps [square brackets] for anything it cannot confirm.
 * If the AI is not set up or fails, the template is used as it is.
 */

export const DRAFT_RULES = [
  "Rewrite the draft below so it reads naturally and specifically, for the founder to edit and send or publish themselves.",
  "Use only the facts given here. Do not invent features, prices, numbers, customers, reviews or quotes.",
  "Keep anything you cannot confirm as a [square bracket] for the founder to fill in.",
  "Keep the founder disclosure. Keep it short, polite and honest; no hype, no pressure, no bulk-email tone.",
  "Return only the rewritten draft text, in the same format (email, Markdown page or reply).",
].join("\n");

interface ResponsesBody {
  output?: { type: string; content?: { text?: string }[] }[];
}

export async function polishDraft(
  draft: Draft,
  context: { brand: BrandFacts; pageText?: string },
  { key, model, send }: { key: string; model: string; send?: typeof fetch }
): Promise<Draft> {
  const input = [
    DRAFT_RULES,
    "",
    `Product: ${context.brand.name} (https://${context.brand.domain})`,
    `What it does: ${context.brand.summary || "(not given)"}`,
    `Category: ${context.brand.category || "(not given)"}`,
    `Audience: ${context.brand.audience || "(not given)"}`,
    ...(context.pageText ? ["", "Text of the page this is about (for context only, do not copy it):", context.pageText.slice(0, 4000)] : []),
    "",
    "Draft:",
    draft.body,
  ].join("\n");

  const data = await postJson<ResponsesBody>(
    "OpenAI",
    "https://api.openai.com/v1/responses",
    { Authorization: `Bearer ${key}` },
    { model, input },
    { send, signal: AbortSignal.timeout(45_000) }
  );
  const text = (data.output ?? [])
    .filter((o) => o.type === "message")
    .flatMap((o) => o.content ?? [])
    .map((c) => c.text ?? "")
    .join("")
    .trim();
  /* A reply that dropped the disclosure or came back empty is not used */
  if (!text || (draft.kind !== "comparison_page" && !text.includes(context.brand.name))) return draft;
  return { ...draft, body: text.slice(0, 50_000) };
}
