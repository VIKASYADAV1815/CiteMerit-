import { describe, expect, it } from "vitest";
import { buildAgentPrompt } from "./agentPrompt";

describe("buildAgentPrompt", () => {
  it("includes the draft title and body", () => {
    const prompt = buildAgentPrompt({ kind: "outreach_email", title: "Email: Example page", body: "Hi there, ..." });
    expect(prompt).toContain("Email: Example page");
    expect(prompt).toContain("Hi there, ...");
    expect(prompt).toContain("find the right contact");
  });

  it("falls back to a generic task for an unknown kind", () => {
    const prompt = buildAgentPrompt({ kind: "something_else", title: "T", body: "B" });
    expect(prompt).toContain("complete the task below");
  });

  it("never tells the agent to send or post without a go-ahead", () => {
    const prompt = buildAgentPrompt({ kind: "reply", title: "T", body: "B" });
    expect(prompt).toContain("wait for my go-ahead");
  });
});
