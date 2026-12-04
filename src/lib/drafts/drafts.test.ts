import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { DRAFT_RULES, polishDraft } from "./ai";
import { comparisonPage, outreachEmail, reply, type BrandFacts } from "./templates";

const brand: BrandFacts = {
  name: "Snapicon",
  domain: "snapicon.dev",
  summary: "1,671 animated icons for React and Next.js.",
  category: "animated icon library",
  audience: "React developers",
};

describe("templates", () => {
  it("writes an outreach email that discloses the founder and leaves facts to fill in", () => {
    const d = outreachEmail(brand, { url: "https://withicons.com/blog", host: "withicons.com", title: "Best animated icon libraries", rivalsListed: ["Lordicon", "Rive", "LottieFiles", "Iconscout"] });
    expect(d.kind).toBe("outreach_email");
    expect(d.body).toContain('Subject: A tool for your "Best animated icon libraries" list');
    expect(d.body).toContain("I'm the founder of Snapicon (https://snapicon.dev), so I'm biased.");
    expect(d.body).toContain("Lordicon, Rive, LottieFiles side by side");
    expect(d.body).toContain("[one specific, checkable fact");
    expect(d.checklist.join(" ")).toContain("Do not send in bulk");
  });

  it("falls back to brackets when facts are missing", () => {
    const d = outreachEmail({ ...brand, summary: "", category: "", audience: "" }, { url: "https://x.test", host: "x.test", title: null, rivalsListed: [] });
    expect(d.body).toContain("your list on x.test");
    expect(d.body).toContain("It is a [category] for [who it is for].");
  });

  it("builds an honest comparison page with a section for where the rival wins", () => {
    const d = comparisonPage(brand, { name: "lucide-animated", domain: "lucide-animated.com" });
    expect(d.title).toBe("Snapicon vs lucide-animated: which animated icon library should you choose?");
    expect(d.body).toContain("## Where lucide-animated is the better choice");
    expect(d.body).toContain("*Written by the team behind Snapicon. Facts about lucide-animated come from https://lucide-animated.com");
    expect(d.body).toContain("| Price | [your price] | [their price, from their pricing page] |");
    expect(d.checklist[0]).toContain("Check every lucide-animated fact");
  });

  it("writes a reply that keeps the disclosure", () => {
    const d = reply(brand, { url: "https://reddit.test/r/x/1", title: "Best icon pack?" });
    expect(d.title).toBe("Reply on Best icon pack?");
    expect(d.body).toContain("Disclosure: I'm the founder of Snapicon, so I'm biased.");
    expect(d.checklist.join(" ")).toContain("Never post from another account");
  });
});

describe("polishDraft", () => {
  const base = outreachEmail(brand, { url: "https://a.test", host: "a.test", title: "List", rivalsListed: [] });
  const respond = (text: string) => vi.fn(async () => Response.json({ output: [{ type: "message", content: [{ text }] }] }));

  it("uses the AI rewrite and passes the rules and facts", async () => {
    const send = respond("Hi [name], I'm the founder of Snapicon...");
    const d = await polishDraft(base, { brand, pageText: "page words" }, { key: "k", model: "m", send });
    expect(d.body).toBe("Hi [name], I'm the founder of Snapicon...");
    const body = JSON.parse((send.mock.calls[0] as unknown as [string, RequestInit])[1].body as string);
    expect(body.input).toContain(DRAFT_RULES);
    expect(body.input).toContain("What it does: 1,671 animated icons");
    expect(body.input).toContain("page words");
  });

  it("keeps the template when the rewrite is empty or drops the brand", async () => {
    expect((await polishDraft(base, { brand }, { key: "k", model: "m", send: respond("") })).body).toBe(base.body);
    expect((await polishDraft(base, { brand }, { key: "k", model: "m", send: respond("Hello, buy now!") })).body).toBe(base.body);
  });
});

describe("parseDraftRequest", () => {
  it("accepts known kinds and valid ids only", async () => {
    const { parseDraftRequest, withChecklist } = await import("./create");
    expect(parseDraftRequest({ kind: "reply", sourceId: "11111111-1111-4111-8111-111111111111", actionId: "nope" })).toEqual({
      kind: "reply",
      sourceId: "11111111-1111-4111-8111-111111111111",
      actionId: undefined,
      rival: undefined,
    });
    expect(parseDraftRequest({ kind: "tweet" })).toBeNull();
    expect(parseDraftRequest({ kind: "comparison_page", rival: "  Lordicon " })?.rival).toBe("Lordicon");
    expect(withChecklist({ kind: "reply", title: "t", body: "Body", checklist: ["One", "Two"] })).toBe(
      "Body\n\n---\nBefore you send or publish:\n- One\n- Two"
    );
  });
});
