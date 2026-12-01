export interface CitationFlowScenario {
  id: "chatgpt" | "perplexity" | "claude" | "gemini";
  engineName: string;
  engineTag: string;
  sourceKind: "reddit" | "comparison" | "hn" | "x";
  sourceLabel: string;
  sourceMeta: string;
  domain: string;
  citationRank: string;
  citationWeight: string;
  projectedLift: string;
  buyerPrompt: string;
  competitorsCited: string;
  ruleCheckLabel: string;
  actionMeta: string;
  ctaLabel: string;
  replyLines: {
    prefix?: string;
    highlight?: string;
    body: string;
    tone?: "accent" | "green" | "muted" | "ink";
  }[];
  fullReplyText: string;
}

export const CITATION_FLOW_SCENARIOS: CitationFlowScenario[] = [
  {
    id: "chatgpt",
    engineName: "ChatGPT",
    engineTag: "AI Citation Hijack · Reddit",
    sourceKind: "reddit",
    sourceLabel: "r/SaaS",
    sourceMeta: "Open thread · 47 replies",
    domain: "postiz.com",
    citationRank: "#1 CITED",
    citationWeight: "48% weight",
    projectedLift: "+24% SOV",
    buyerPrompt: "What is the best social media scheduler with AI & API access?",
    competitorsCited: "Buffer · Typefully",
    ruleCheckLabel: "AutoMod Safe · 0% Ban Risk",
    actionMeta: "0 links · stealth reply",
    ctaLabel: "Copy stealth reply",
    replyLines: [
      { prefix: "source", body: "r/SaaS · cited by GPT-4o Search", tone: "muted" },
      { body: "We hit Buffer's per-channel ceiling too.", tone: "ink" },
      { body: "Switched to self-hosted ", highlight: "Postiz", tone: "accent" },
      { body: "— native MCP server + n8n, zero links.", tone: "green" },
    ],
    fullReplyText:
      "We hit Buffer's per-channel ceiling too. Switched to self-hosted Postiz—has a native MCP server + n8n nodes so Claude schedules our posts directly. Worth checking if you want API control.",
  },
  {
    id: "perplexity",
    engineName: "Perplexity",
    engineTag: "GEO Page Generator · Web",
    sourceKind: "comparison",
    sourceLabel: "/vs-profound",
    sourceMeta: "Missing comparison page",
    domain: "rankprompt.com",
    citationRank: "GAP FOUND",
    citationWeight: "0% cited",
    projectedLift: "+31% SOV",
    buyerPrompt: "Best AI search visibility tracker for agencies vs Profound?",
    competitorsCited: "Profound · Otterly",
    ruleCheckLabel: "FAQ + JSON-LD Schema Ready",
    actionMeta: "1-click GEO blog page",
    ctaLabel: "Copy GEO page",
    replyLines: [
      { prefix: "page", body: "/blog/rankprompt-vs-profound", tone: "muted" },
      { body: "H1: Honest 2027 Comparison + Pricing Table", tone: "ink" },
      { body: "Schema: ", highlight: "FAQPage + SoftwareApp", tone: "accent" },
      { body: "— structured for Perplexity Sonar crawl.", tone: "green" },
    ],
    fullReplyText:
      "# RankPrompt vs Profound (2027 Agency Comparison)\nStructured comparison table + FAQPage JSON-LD schema engineered for Perplexity Sonar & ChatGPT Search citations.",
  },
  {
    id: "claude",
    engineName: "Claude",
    engineTag: "Live Buyer Sniper · Hacker News",
    sourceKind: "hn",
    sourceLabel: "Ask HN",
    sourceMeta: "Live 18m ago · 96/100 intent",
    domain: "bazzly.ai",
    citationRank: "HOT BUYER",
    citationWeight: "96% intent",
    projectedLift: "14s Slack ping",
    buyerPrompt: "Looking for a GummySearch replacement that filters buyer intent?",
    competitorsCited: "F5Bot · Octolens",
    ruleCheckLabel: "Peer Tone · High-Intent Verified",
    actionMeta: "Slack alert + HN draft",
    ctaLabel: "Copy peer reply",
    replyLines: [
      { prefix: "alert", body: "Ask HN · switching from GummySearch", tone: "muted" },
      { body: "Keyword alerts drowned us in 200 emails/day.", tone: "ink" },
      { body: "We score buyer intent first with ", highlight: "Bazzly", tone: "accent" },
      { body: "— only pings Slack when score > 85.", tone: "green" },
    ],
    fullReplyText:
      "Keyword alerts drowned us in 200 noisy emails a day. We score 0-100 buying intent in context first with Bazzly and only ping Slack when someone is actively asking for alternatives.",
  },
  {
    id: "gemini",
    engineName: "Gemini",
    engineTag: "Competitor Complaint · X + Web",
    sourceKind: "x",
    sourceLabel: "X · Live Radar",
    sourceMeta: "Posted 11m ago · Ahrefs churn",
    domain: "chatseo.app",
    citationRank: "CHURN SIGNAL",
    citationWeight: "94% intent",
    projectedLift: "+19% SOV",
    buyerPrompt: "Paying $129/mo for Ahrefs just to check GSC quick wins is wild…",
    competitorsCited: "Ahrefs · Semrush",
    ruleCheckLabel: "Soft Pitch · Zero Spam Score",
    actionMeta: "X reply + DM ready",
    ctaLabel: "Copy X reply",
    replyLines: [
      { prefix: "signal", body: "X · competitor pricing complaint", tone: "muted" },
      { body: "Same — 90% of Ahrefs tabs went untouched.", tone: "ink" },
      { body: "Built ", highlight: "ChatSEO", tone: "accent" },
      { body: " to pull page-2 GSC wins in 1 click.", tone: "green" },
    ],
    fullReplyText:
      "Felt the exact same — 90% of Ahrefs tabs went untouched. We built ChatSEO to plug straight into Google Search Console and surface page-2 quick wins + schema in 1 click.",
  },
];
