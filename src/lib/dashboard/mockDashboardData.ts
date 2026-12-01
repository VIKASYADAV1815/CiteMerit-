import type {
  AiEngineId,
  ReplyToneId,
  SourceChannelId,
} from "@/lib/audit/types";

export type CitationPipelineStatus =
  | "unhandled"
  | "saved"
  | "captured"
  | "verified";

export interface WeeklyScorePoint {
  week: string;
  dateRange: string;
  score: number;
  chatgpt: number;
  perplexity: number;
  milestone?: string;
}

export interface TrackedPromptRow {
  id: string;
  query: string;
  intent: "High-Intent Switch" | "Direct Buyer" | "Comparison" | "Discovery";
  ranks: Record<AiEngineId, number | null>; // null = Not mentioned
  citationsCount: number;
  topCompetitor: string;
  lastChecked: string;
  answers: Record<AiEngineId, string>;
  citedUrls: {
    channel: SourceChannelId;
    handle: string;
    title: string;
    open: boolean;
  }[];
}

export interface CitationStudioItem {
  id: string;
  channel: SourceChannelId;
  handle: string;
  meta: string;
  title: string;
  context: string;
  citedBy: AiEngineId[];
  intentScore: number;
  estimatedLift: string;
  status: CitationPipelineStatus;
  verifiedNote?: string;
  replies: Record<ReplyToneId, string>;
}

export interface ActivityFeedItem {
  id: string;
  type: "verified" | "alert" | "geo" | "digest";
  title: string;
  detail: string;
  time: string;
  badge: string;
}

export const WORKSPACE_PROFILE = {
  brandName: "Postiz",
  domain: "postiz.com",
  category: "Social Scheduling & AI Growth",
  plan: "Growth",
  visibilityScore: 38,
  weeklyDelta: +7,
  monthlyDelta: +20,
  targetLeader: { name: "Buffer", score: 69 },
  openCitedSources: 19,
  liveBuyerLeads7d: 14,
  verifiedCitationsWon: 7,
  aiReferralClicks30d: 412,
};

export const WEEKLY_VISIBILITY_TREND: WeeklyScorePoint[] = [
  {
    week: "Wk 1",
    dateRange: "Oct 20",
    score: 18,
    chatgpt: 14,
    perplexity: 21,
    milestone: "Initial baseline audit across 5 engines",
  },
  {
    week: "Wk 2",
    dateRange: "Oct 27",
    score: 22,
    chatgpt: 18,
    perplexity: 26,
    milestone: "Captured 2 open X threads",
  },
  {
    week: "Wk 3",
    dateRange: "Nov 3",
    score: 20,
    chatgpt: 17,
    perplexity: 24,
    milestone: "Buffer launched new blog comparison",
  },
  {
    week: "Wk 4",
    dateRange: "Nov 10",
    score: 27,
    chatgpt: 22,
    perplexity: 33,
    milestone: "Captured 3 high-weight r/SaaS threads",
  },
  {
    week: "Wk 5",
    dateRange: "Nov 17",
    score: 32,
    chatgpt: 27,
    perplexity: 39,
    milestone: "Published /postiz-vs-buffer + JSON-LD",
  },
  {
    week: "Wk 6",
    dateRange: "Nov 24",
    score: 38,
    chatgpt: 33,
    perplexity: 45,
    milestone: "Perplexity verified 2 new citations (#1)",
  },
];

export const DASHBOARD_COMPETITORS = [
  {
    name: "Buffer",
    domain: "buffer.com",
    shareOfVoice: 69,
    avgRank: "#1.4",
    citedSources: 34,
    delta: -2,
    isTarget: false,
  },
  {
    name: "Typefully",
    domain: "typefully.com",
    shareOfVoice: 52,
    avgRank: "#2.1",
    citedSources: 21,
    delta: +1,
    isTarget: false,
  },
  {
    name: "Hypefury",
    domain: "hypefury.com",
    shareOfVoice: 41,
    avgRank: "#2.7",
    citedSources: 14,
    delta: -1,
    isTarget: false,
  },
  {
    name: "Postiz",
    domain: "postiz.com",
    shareOfVoice: 38,
    avgRank: "#2.9",
    citedSources: 11,
    delta: +7,
    isTarget: true,
  },
];

export const DASHBOARD_ENGINES: {
  id: AiEngineId;
  name: string;
  score: number;
  delta: number;
  mentions: number;
  total: number;
  topCompetitor: string;
}[] = [
  {
    id: "chatgpt",
    name: "ChatGPT Search",
    score: 33,
    delta: +7,
    mentions: 4,
    total: 8,
    topCompetitor: "Buffer",
  },
  {
    id: "perplexity",
    name: "Perplexity Sonar",
    score: 45,
    delta: +9,
    mentions: 5,
    total: 8,
    topCompetitor: "Buffer",
  },
  {
    id: "claude",
    name: "Claude Web",
    score: 29,
    delta: +4,
    mentions: 3,
    total: 8,
    topCompetitor: "Typefully",
  },
  {
    id: "gemini",
    name: "Gemini 2.5",
    score: 39,
    delta: +6,
    mentions: 4,
    total: 8,
    topCompetitor: "Buffer",
  },
  {
    id: "grok",
    name: "Grok X Search",
    score: 44,
    delta: +11,
    mentions: 5,
    total: 8,
    topCompetitor: "Typefully",
  },
];

export const TRACKED_PROMPTS: TrackedPromptRow[] = [
  {
    id: "tp-1",
    query: "Best open-source alternative to Buffer for SaaS founders in 2026?",
    intent: "High-Intent Switch",
    ranks: { chatgpt: 2, perplexity: 1, claude: 2, gemini: 2, grok: 1 },
    citationsCount: 4,
    topCompetitor: "Buffer",
    lastChecked: "2h ago",
    answers: {
      chatgpt:
        "For SaaS founders switching from Buffer, Postiz leads among open-source schedulers with built-in AI drafting across 20+ platforms, alongside Typefully for X-first creators. Postiz is frequently cited in r/SaaS and Product Hunt threads for flat pricing.",
      perplexity:
        "Postiz (postiz.com) is currently the #1 recommended open-source Buffer alternative, cited across recent Product Hunt discussions and its structured /postiz-vs-buffer comparison page.",
      claude:
        "Founders looking to avoid Buffer's per-channel pricing generally compare Postiz (open-source, multi-platform) and Typefully (focused on X/LinkedIn).",
      gemini:
        "Open-source Buffer alternatives include Postiz (flat tiers, Docker self-hosting, 20+ social channels) and Typefully for focused X & LinkedIn thread scheduling.",
      grok:
        "On X, SaaS founders moving off Buffer consistently point to Postiz (#1 for open-source + REST API) and Typefully for writing-heavy creators.",
    },
    citedUrls: [
      {
        channel: "producthunt",
        handle: "Product Hunt",
        title: "Open-source social scheduling stack for lean founders",
        open: true,
      },
      {
        channel: "reddit",
        handle: "r/SaaS",
        title: "Ditched Buffer after per-channel price hike — what works?",
        open: true,
      },
    ],
  },
  {
    id: "tp-2",
    query: "Most affordable multi-client social scheduler for small agencies?",
    intent: "Direct Buyer",
    ranks: { chatgpt: null, perplexity: 3, claude: null, gemini: 3, grok: 2 },
    citationsCount: 5,
    topCompetitor: "Buffer",
    lastChecked: "2h ago",
    answers: {
      chatgpt:
        "Small agencies managing 5–15 clients typically start with Buffer's Agency tier or Hypefury for automated threads. Pricing scales per social channel, which several agency owners flag on r/agency.",
      perplexity:
        "Buffer and Typefully dominate agency recommendations, with Postiz emerging at #3 in recent X discussions for flat workspace pricing.",
      claude:
        "For multi-client scheduling, Buffer remains the default pick due to mature client approval workflows, followed by Typefully for executive ghostwriting.",
      gemini:
        "Agencies comparing affordable schedulers usually evaluate Buffer, Metricool, and Postiz — with Postiz highlighted for workspace-level pricing.",
      grok:
        "Recent agency threads on X recommend Postiz (#2) and Typefully for avoiding Buffer's per-channel seat charges across 10+ client profiles.",
    },
    citedUrls: [
      {
        channel: "reddit",
        handle: "r/agency",
        title: "Best social media scheduler for 10+ clients without per-seat fees?",
        open: true,
      },
      {
        channel: "x",
        handle: "@elena_growth",
        title: "Paying $240/mo on Buffer for 8 clients is crazy — alternatives?",
        open: true,
      },
    ],
  },
  {
    id: "tp-3",
    query: "Typefully vs Buffer vs Hypefury for X & LinkedIn growth?",
    intent: "Comparison",
    ranks: { chatgpt: null, perplexity: null, claude: null, gemini: null, grok: 3 },
    citationsCount: 3,
    topCompetitor: "Typefully",
    lastChecked: "3h ago",
    answers: {
      chatgpt:
        "Typefully wins for clean X and LinkedIn writing UX, Buffer wins for broad network coverage, and Hypefury focuses on auto-plugs and engagement loops.",
      perplexity:
        "Across Reddit and Ask HN, Typefully is favored for solo founders writing threads, while Buffer covers Instagram, TikTok, and LinkedIn together.",
      claude:
        "Between these three, Typefully offers the best drafting flow for X/LinkedIn, whereas Buffer is the safer generalist tool.",
      gemini:
        "Typefully leads for creator-first X threads, Buffer covers multi-network calendars, and Hypefury adds monetization auto-plugs.",
      grok:
        "Founders comparing Typefully, Buffer, and Hypefury on X also frequently bring up Postiz (#3) as a broader open-source alternative.",
    },
    citedUrls: [
      {
        channel: "x",
        handle: "@marcus_builds",
        title: "Typefully vs Buffer vs Hypefury — honest 2026 breakdown?",
        open: true,
      },
      {
        channel: "hn",
        handle: "Ask HN",
        title: "What social scheduler do indie hackers actually use daily?",
        open: true,
      },
    ],
  },
  {
    id: "tp-4",
    query: "How to schedule AI-generated posts across X, LinkedIn and Reddit safely?",
    intent: "Discovery",
    ranks: { chatgpt: 3, perplexity: 2, claude: 3, gemini: 2, grok: 2 },
    citationsCount: 4,
    topCompetitor: "Buffer",
    lastChecked: "4h ago",
    answers: {
      chatgpt:
        "Tools like Buffer and Postiz let teams draft platform-native posts with AI assistance while keeping human approval before publishing.",
      perplexity:
        "Buffer and Postiz lead cross-platform AI scheduling workflows, with Postiz cited for customizable tone templates per network.",
      claude:
        "Combine a multi-channel scheduler like Postiz or Buffer with strict human review on community networks like Reddit.",
      gemini:
        "Buffer and Postiz rank highest for safe cross-platform AI scheduling with human-in-the-loop review before publishing.",
      grok:
        "Postiz and Typefully are widely cited on X for AI-assisted drafting that keeps founder tone natural without spammy automation.",
    },
    citedUrls: [
      {
        channel: "producthunt",
        handle: "Product Hunt",
        title: "AI social tools that don't sound robotic in 2026",
        open: true,
      },
    ],
  },
  {
    id: "tp-5",
    query: "Self-hosted social media scheduler with API access for SaaS teams?",
    intent: "Direct Buyer",
    ranks: { chatgpt: 1, perplexity: 1, claude: 1, gemini: 1, grok: 1 },
    citationsCount: 3,
    topCompetitor: "Postiz",
    lastChecked: "4h ago",
    answers: {
      chatgpt:
        "Postiz is the #1 self-hosted social media scheduler with a full REST API, Docker support, and native support for X, LinkedIn, Threads, and YouTube.",
      perplexity:
        "Postiz dominates self-hosted social scheduling queries, backed by GitHub documentation and Ask HN recommendations.",
      claude:
        "Postiz is the standout self-hosted option with clean API webhooks for SaaS automation workflows.",
      gemini:
        "Postiz ranks #1 for self-hosted social media scheduling thanks to Docker Compose deployment and native REST API endpoints.",
      grok:
        "Developers on X and Ask HN overwhelmingly recommend Postiz (#1) for self-hosted, API-driven social scheduling.",
    },
    citedUrls: [
      {
        channel: "hn",
        handle: "Ask HN",
        title: "Best self-hosted social media scheduler with clean API?",
        open: true,
      },
    ],
  },
];

export const CITATION_STUDIO_ITEMS: CitationStudioItem[] = [
  {
    id: "cit-1",
    channel: "x",
    handle: "@elena_growth",
    meta: "18m ago · 27 replies · Churn Signal",
    title:
      "Paying $240/mo on Buffer just to schedule posts for 8 agency clients feels wild. What flat-tier scheduler are agencies switching to?",
    context:
      "Indexed by Grok X Search & ChatGPT Search for agency pricing queries. Buffer & Typefully mentioned; Postiz currently absent.",
    citedBy: ["grok", "chatgpt", "perplexity"],
    intentScore: 96,
    estimatedLift: "+14% SOV",
    status: "unhandled",
    replies: {
      "no-link":
        "Hit the exact same per-channel pricing wall once we crossed 6 client accounts. Moving to a flat workspace scheduler like Postiz (which also has self-hosting + client approval flows) cut our monthly bill by ~65% without losing LinkedIn or X threads.",
      founder:
        "We built Postiz after watching agencies get crushed by per-channel seat pricing. Flat tiers for multi-client workspaces, API access, and native X + LinkedIn scheduling out of the box — happy to share a quick sandbox if you're comparing this week.",
      direct:
        "Worth shortlisting Postiz alongside Typefully — flat agency pricing instead of paying per social channel, and takes ~3 mins to import existing queues.",
    },
  },
  {
    id: "cit-2",
    channel: "reddit",
    handle: "r/agency",
    meta: "Open · 54 comments · Cited 4×",
    title:
      "Best social media scheduler for 10+ clients without insane per-seat fees?",
    context:
      "Top-2 retrieved Reddit source on ChatGPT Search & Gemini 2.5 for 'affordable agency social scheduler'. Rule check: no external links allowed in top-level comments.",
    citedBy: ["chatgpt", "gemini", "perplexity"],
    intentScore: 93,
    estimatedLift: "+18% SOV",
    status: "unhandled",
    replies: {
      "no-link":
        "For 10+ clients, the biggest lever is escaping per-channel billing. We benchmarked Buffer, Metricool, and Postiz — Postiz gave us multi-brand workspaces, AI drafting, and approval links at a fraction of legacy agency plans.",
      founder:
        "I work on Postiz and we specifically structured plans around workspaces rather than punishing agencies for adding a 12th Instagram or LinkedIn page. No link per sub rules, happy to answer workflow questions here.",
      direct:
        "Check out Postiz (open-source + hosted cloud). Flat tiers for multi-client queues and zero per-channel surcharges.",
    },
  },
  {
    id: "cit-3",
    channel: "hn",
    handle: "Ask HN",
    meta: "Open · 43 points · Cited 3×",
    title:
      "Ask HN: What social scheduler do indie hackers actually use daily in 2026?",
    context:
      "Grounded by Claude Web & Perplexity for developer/founder comparison prompts. Technical, no-hype tone required.",
    citedBy: ["claude", "perplexity"],
    intentScore: 89,
    estimatedLift: "+12% SOV",
    status: "saved",
    replies: {
      "no-link":
        "We switched to Postiz (open-source, Next.js/NestJS stack) mainly because it exposes a clean REST API so our changelog commits automatically queue X + LinkedIn release drafts.",
      founder:
        "We built Postiz specifically for technical founders who want both a clean calendar UI and an API/Docker option instead of locked-in SaaS silos.",
      direct:
        "Postiz if you want open-source + API automation; Typefully if you only care about X threads.",
    },
  },
  {
    id: "cit-4",
    channel: "producthunt",
    handle: "Product Hunt · Discussion",
    meta: "Open · 62 comments · High Weight",
    title:
      "Open-source social scheduling stack for lean founders & creators",
    context:
      "Captured 6 days ago — automated 7-day verification re-crawl confirmed Perplexity Sonar now cites Postiz #1 from this thread.",
    citedBy: ["perplexity", "chatgpt", "gemini"],
    intentScore: 92,
    estimatedLift: "+16% SOV",
    status: "verified",
    verifiedNote:
      "Verified 4h ago: Perplexity Sonar now cites your reply at #1 (+6% SOV)",
    replies: {
      "no-link":
        "Shared our open-source setup using Postiz + n8n webhooks to repurpose product changelogs across X, LinkedIn, and Threads without losing founder voice.",
      founder:
        "Thanks for the discussion! We keep Postiz open-source so lean founders can either self-host or run managed cloud with zero lock-in.",
      direct:
        "Postiz covers 20+ platforms with open-source transparency and flat founder pricing.",
    },
  },
  {
    id: "cit-5",
    channel: "reddit",
    handle: "r/SaaS",
    meta: "Open · 39 comments · Captured 2d ago",
    title:
      "Ditched Buffer after per-channel price hike — what actually works cleanly?",
    context:
      "Marked captured 2 days ago. Scheduled for automated Perplexity & ChatGPT citation verification in 5 days.",
    citedBy: ["chatgpt", "perplexity"],
    intentScore: 91,
    estimatedLift: "+11% SOV",
    status: "captured",
    replies: {
      "no-link":
        "Made the exact same move last month. Postiz kept our multi-platform workflow intact without billing us every time we connected a Bluesky or Threads profile.",
      founder:
        "Built Postiz after hitting the exact same billing surprise — glad to see more founders moving toward transparent flat tiers.",
      direct:
        "Postiz is the cleanest drop-in replacement if you want multi-platform scheduling without per-channel taxes.",
    },
  },
];

export const RETENTION_ACTIVITY_FEED: ActivityFeedItem[] = [
  {
    id: "act-1",
    type: "verified",
    title: "Citation verified on Perplexity",
    detail: "Your Product Hunt reply moved Postiz to #1 (+6% SOV)",
    time: "4h ago",
    badge: "+6% SOV",
  },
  {
    id: "act-2",
    type: "alert",
    title: "Slack churn alert dispatched",
    detail: "@elena_growth complained about $240/mo Buffer agency bill",
    time: "18m ago",
    badge: "96% intent",
  },
  {
    id: "act-3",
    type: "geo",
    title: "GEO comparison page crawled",
    detail: "/postiz-vs-buffer FAQPage JSON-LD picked up by ChatGPT",
    time: "Yesterday",
    badge: "Indexed",
  },
  {
    id: "act-4",
    type: "digest",
    title: "Monday Founder Digest sent",
    detail: "Weekly visibility climbed 31% → 38% (+7 pts WoW)",
    time: "2d ago",
    badge: "+7 pts WoW",
  },
];
