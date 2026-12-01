export interface FaqEntry {
  id: string;
  tag: string;
  question: string;
  answer: string;
}

export const FAQ_ITEMS: FaqEntry[] = [
  {
    id: "how-citations-work",
    tag: "Discovery",
    question:
      "How does CiteSniper know which Reddit threads ChatGPT and Perplexity cite?",
    answer:
      "We run real buyer-intent prompts in your category across 9 answer engines—including ChatGPT Search, Perplexity Sonar, Gemini Grounding, and Claude—and extract every cited URL. We then filter for unlocked Google Page-1 Reddit threads and comparison pages where your competitors are recommended ahead of you.",
  },
  {
    id: "anti-ban-safety",
    tag: "Safety",
    question: "Will replying to these Reddit threads get my account banned?",
    answer:
      "No. CiteSniper never auto-spams links or uses bot networks. Every suggested reply is checked against that specific subreddit’s moderation rules, avoids promotional links, and uses a helpful peer-to-peer structure—mentioning your brand naturally alongside real benchmarks so mods approve it and LLMs index it.",
  },
  {
    id: "indexing-speed",
    tag: "Results",
    question:
      "How fast do AI search engines pick up my brand after I reply?",
    answer:
      "Real-time retrieval engines like Perplexity Sonar and ChatGPT Search typically re-crawl active high-ranking Reddit threads within 3 to 10 days. CiteSniper re-runs your tracked buyer prompts automatically so you can watch your brand move from unmentioned to cited.",
  },
  {
    id: "vs-keyword-alerts",
    tag: "Comparison",
    question:
      "How is CiteSniper different from F5Bot, GummySearch, or traditional SEO tools?",
    answer:
      "Keyword monitors flood your inbox with irrelevant chatter and have zero visibility into what LLMs cite. Traditional SEO tools track blue links, not AI answers. CiteSniper combines both: reverse-engineering evergreen Reddit threads already feeding ChatGPT plus 15-minute semantic alerts for new high-intent buyer posts.",
  },
  {
    id: "reddit-account-required",
    tag: "Privacy",
    question: "Do I need to connect my Reddit account to use CiteSniper?",
    answer:
      "Never. You don’t hand over Reddit OAuth tokens or passwords. CiteSniper finds the exact unlocked threads, drafts the rule-verified response, and sends you a 1-click link via Slack, Telegram, or the dashboard so you post natively from your own founder or team account.",
  },
  {
    id: "agencies-multidomain",
    tag: "Agencies",
    question:
      "Can SEO agencies run white-label citation audits for multiple clients?",
    answer:
      "Yes. On the Agency plan you can track unlimited client domains, generate shareable 30-second AI visibility gap reports for sales calls, and export prioritized unlocked Reddit thread lists for each client workspace.",
  },
];
