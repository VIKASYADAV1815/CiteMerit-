const KIND_TASK: Record<string, string> = {
  outreach_email: "find the right contact for the page below and send them this email",
  reply: "find the thread below and post this reply myself after reviewing it",
  comparison_page: "publish this page on my own site and link it from my pricing or features page",
};

/*
 * Turns an existing draft into a self-contained prompt the user can paste into an AI agent
 * (Claude, ChatGPT with browsing, or their own tool) that can browse and act. The agent still
 * does the finding and drafting-adjacent work; CiteMerit never sends or posts anything itself.
 */
export function buildAgentPrompt(draft: { kind: string; title: string; body: string }): string {
  const task = KIND_TASK[draft.kind] ?? "complete the task below";
  return [
    `I want to ${task}. Here is the context and the text I already drafted:`,
    "",
    `Title: ${draft.title}`,
    "",
    draft.body,
    "",
    "Steps:",
    "1. Find the specific page, contact, or thread this refers to (search if the URL isn't given above).",
    "2. Check the text above still fits what you find — adjust facts if anything has changed, but keep the tone and the founder disclosure if one is present.",
    "3. Show me the final version and exactly where you'd send or post it, and wait for my go-ahead before doing anything irreversible (sending, posting, publishing).",
  ].join("\n");
}
