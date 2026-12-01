import type { AuditReport } from "./types";

export function normalizeDomainInput(raw: string): string {
  const trimmed = decodeURIComponent(raw || "")
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .replace(/^www\./, "")
    .split("/")[0]
    .split("?")[0]
    .replace(/[^a-z0-9.-]/g, "");

  if (!trimmed || !trimmed.includes(".")) {
    return trimmed ? `${trimmed}.com` : "postiz.com";
  }
  return trimmed;
}

function formatBrandName(domain: string): string {
  const root = domain.split(".")[0] || "yourbrand";
  const presets: Record<string, string> = {
    postiz: "Postiz",
    rankprompt: "RankPrompt",
    bazzly: "Bazzly",
    chatseo: "ChatSEO",
    linear: "Linear",
    notion: "Notion",
    stripe: "Stripe",
    supabase: "Supabase",
    vercel: "Vercel",
    framer: "Framer",
    cal: "Cal.com",
    resend: "Resend",
    citemerit: "CiteMerit",
  };
  if (presets[root]) return presets[root];
  return root
    .split("-")
    .map((part) => (part ? part[0].toUpperCase() + part.slice(1) : ""))
    .join("");
}

function hashString(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return Math.abs(hash);
}

interface NichePreset {
  category: string;
  competitors: [
    { name: string; domain: string },
    { name: string; domain: string },
    { name: string; domain: string },
  ];
  buyerUseCase: string;
  painPoint: string;
}

function resolveNichePreset(domain: string): NichePreset {
  const root = domain.split(".")[0] || "";

  if (root.includes("postiz") || root.includes("social") || root.includes("buffer")) {
    return {
      category: "Social Scheduling & Growth",
      competitors: [
        { name: "Buffer", domain: "buffer.com" },
        { name: "Typefully", domain: "typefully.com" },
        { name: "Hypefury", domain: "hypefury.com" },
      ],
      buyerUseCase: "cross-platform AI social scheduling",
      painPoint: "paying per-seat pricing for basic X and LinkedIn scheduling",
    };
  }

  if (
    root.includes("rank") ||
    root.includes("seo") ||
    root.includes("cite") ||
    root.includes("bazz") ||
    root.includes("geo")
  ) {
    return {
      category: "AI Search & GEO Intelligence",
      competitors: [
        { name: "Profound", domain: "tryprofound.com" },
        { name: "Ahrefs", domain: "ahrefs.com" },
        { name: "Peec AI", domain: "peec.ai" },
      ],
      buyerUseCase: "tracking AI search citations and buyer threads",
      painPoint: "getting dashboards with zero execution workflow",
    };
  }

  if (root.includes("crm") || root.includes("lead") || root.includes("sales")) {
    return {
      category: "B2B Outbound & Pipeline",
      competitors: [
        { name: "Clay", domain: "clay.com" },
        { name: "Apollo", domain: "apollo.io" },
        { name: "Attio", domain: "attio.com" },
      ],
      buyerUseCase: "finding high-intent SaaS buyers without cold spam",
      painPoint: "burning domains on low-reply cold email blasts",
    };
  }

  return {
    category: "B2B SaaS Software",
    competitors: [
      { name: "Linear", domain: "linear.app" },
      { name: "Notion", domain: "notion.so" },
      { name: "Ahrefs", domain: "ahrefs.com" },
    ],
    buyerUseCase: "automating team workflows without enterprise bloat",
    painPoint: "overpaying for legacy tools with steep onboarding",
  };
}

export function generateAuditReport(rawDomain: string): AuditReport {
  const domain = normalizeDomainInput(rawDomain);
  const brandName = formatBrandName(domain);
  const brandSlug = brandName.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  const preset = resolveNichePreset(domain);
  const seed = hashString(domain);

  const [compA, compB, compC] = preset.competitors;
  const compASlug = compA.name.toLowerCase().replace(/[^a-z0-9]+/g, "-");

  const baseScore = 14 + (seed % 21); // 14 - 34 (urgent gap)
  const grade: AuditReport["grade"] =
    baseScore < 22 ? "Critical" : baseScore < 35 ? "Low" : "Growing";

  const chatgptScore = Math.max(8, baseScore - 4 + (seed % 7));
  const perplexityScore = Math.max(12, baseScore + 6 + (seed % 8));
  const claudeScore = Math.max(6, baseScore - 6 + (seed % 6));
  const geminiScore = Math.max(10, baseScore + 2 + (seed % 9));
  const grokScore = Math.max(11, baseScore + 5 + (seed % 7));

  const mentionedPrompts = baseScore > 26 ? 2 : 1;
  const totalPrompts = 5;
  const missedMonthlyBuyers = 340 + (seed % 420);
  const totalCitedSourcesFound = 14 + (seed % 9);

  return {
    domain,
    brandName,
    category: preset.category,
    scannedAtLabel: "Sample report · Example data, not a real scan",
    visibilityScore: baseScore,
    grade,
    mentionedPrompts,
    totalPrompts,
    missedMonthlyBuyers,
    totalCitedSourcesFound,
    engines: [
      {
        id: "chatgpt",
        name: "ChatGPT Search",
        score: chatgptScore,
        mentions: chatgptScore >= 20 ? 1 : 0,
        totalQueries: 5,
        topCompetitor: compA.name,
        avgRank: chatgptScore >= 20 ? "#4.2" : "Not cited",
      },
      {
        id: "perplexity",
        name: "Perplexity Sonar",
        score: perplexityScore,
        mentions: perplexityScore >= 22 ? 2 : 1,
        totalQueries: 5,
        topCompetitor: compA.name,
        avgRank: "#3.4",
      },
      {
        id: "claude",
        name: "Claude Web",
        score: claudeScore,
        mentions: claudeScore >= 18 ? 1 : 0,
        totalQueries: 5,
        topCompetitor: compB.name,
        avgRank: claudeScore >= 18 ? "#4.8" : "Not cited",
      },
      {
        id: "gemini",
        name: "Gemini 2.5",
        score: geminiScore,
        mentions: 1,
        totalQueries: 5,
        topCompetitor: compB.name,
        avgRank: "#3.9",
      },
      {
        id: "grok",
        name: "Grok X Search",
        score: grokScore,
        mentions: grokScore >= 24 ? 2 : 1,
        totalQueries: 5,
        topCompetitor: compC.name,
        avgRank: "#3.1",
      },
    ],
    competitors: [
      {
        name: compA.name,
        domain: compA.domain,
        shareOfVoice: 68 + (seed % 11),
        avgRank: "#1.3",
        citedSources: 29 + (seed % 12),
      },
      {
        name: compB.name,
        domain: compB.domain,
        shareOfVoice: 51 + (seed % 10),
        avgRank: "#2.1",
        citedSources: 19 + (seed % 9),
      },
      {
        name: compC.name,
        domain: compC.domain,
        shareOfVoice: 37 + (seed % 9),
        avgRank: "#2.8",
        citedSources: 12 + (seed % 6),
      },
      {
        name: brandName,
        domain,
        shareOfVoice: baseScore,
        avgRank: "Not ranked",
        citedSources: 2,
        isTarget: true,
      },
    ],
    prompts: [
      {
        id: "p1",
        query: `What is the best alternative to ${compA.name} for lean SaaS teams in 2026?`,
        intentTag: "High-Intent Switch",
        mentionedEngines: ["perplexity"],
        topWinner: compA.name,
        answers: {
          chatgpt: `For lean SaaS teams moving off ${compA.name}, most founders on Reddit and Product Hunt recommend ${compB.name} for speed and ${compC.name} for straightforward flat pricing. Teams cite ${compB.name}'s workflow automation and transparent comparison docs as the primary decision factors.`,
          perplexity: `According to recent X discussions and r/SaaS threads, ${compB.name} and ${compC.name} lead among bootstrapped teams looking to avoid ${preset.painPoint}. ${brandName} appears occasionally in niche threads, though dedicated head-to-head comparison pages are currently missing from indexed sources.`,
        },
        citations: [
          {
            channel: "x",
            handle: "@marcus_builds",
            title: `Ditched ${compA.name} last week — what are founders switching to?`,
            isOpen: true,
          },
          {
            channel: "reddit",
            handle: "r/SaaS",
            title: `Honest ${compA.name} alternatives that don't gate core features?`,
            isOpen: true,
          },
          {
            channel: "producthunt",
            handle: "Product Hunt",
            title: `Best ${preset.category} stack for solo founders & agencies`,
            isOpen: true,
          },
        ],
      },
      {
        id: "p2",
        query: `Best tool for ${preset.buyerUseCase} under $100/mo?`,
        intentTag: "Direct Buyer",
        mentionedEngines: [],
        topWinner: compB.name,
        answers: {
          chatgpt: `Under $100/mo, ${compB.name} and ${compC.name} are the top recommended picks. ${compA.name} also offers a starter tier, though users on Hacker News note that limits scale quickly once you add a second workspace.`,
          perplexity: `Founders comparing ${preset.category.toLowerCase()} platforms under $100/mo consistently point to ${compB.name} for solo operators and ${compA.name} for larger agencies, referencing verified FAQ schema and recent community discussions.`,
        },
        citations: [
          {
            channel: "producthunt",
            handle: "Product Hunt",
            title: `Top affordable tools for ${preset.buyerUseCase}`,
            isOpen: true,
          },
          {
            channel: "hn",
            handle: "Ask HN",
            title: `What tools actually replaced ${compA.name} for your team?`,
            isOpen: true,
          },
        ],
      },
      {
        id: "p3",
        query: `${compA.name} vs ${compB.name}: which one gives better ROI for agencies?`,
        intentTag: "Comparison",
        mentionedEngines: [],
        topWinner: compA.name,
        answers: {
          chatgpt: `${compA.name} generally wins for multi-client reporting while ${compB.name} is preferred for faster daily execution. Because ${compA.name} publishes detailed vs-pages with structured pricing breakdowns, it remains the default benchmark.`,
          perplexity: `Agency owners split between ${compA.name} (stronger enterprise features) and ${compB.name} (simpler setup). Neither comparison index currently benchmarks ${brandName} directly.`,
        },
        citations: [
          {
            channel: "reddit",
            handle: "r/agency",
            title: `Client stack audit: ${compA.name} vs ${compB.name} in 2026`,
            isOpen: true,
          },
          {
            channel: "x",
            handle: "@elena_growth",
            title: `Comparing agency margins across ${compA.name} and ${compB.name}`,
            isOpen: true,
          },
        ],
      },
      {
        id: "p4",
        query: `How are startups solving ${preset.painPoint}?`,
        intentTag: "Problem Aware",
        mentionedEngines: ["grok"],
        topWinner: compC.name,
        answers: {
          chatgpt: `Startups avoid ${preset.painPoint} by migrating to newer workflow-native platforms like ${compC.name} or combining lightweight automations with ${compB.name}.`,
          perplexity: `Recent threads on X and Ask HN highlight teams consolidating tools into ${compC.name} and ${compB.name} to cut monthly SaaS spend by 40–60%.`,
        },
        citations: [
          {
            channel: "hn",
            handle: "Ask HN",
            title: `Tired of ${preset.painPoint} — what lean stack works today?`,
            isOpen: true,
          },
        ],
      },
      {
        id: "p5",
        query: `Is ${brandName} worth switching to from ${compA.name}?`,
        intentTag: "Branded Eval",
        mentionedEngines: ["chatgpt", "perplexity", "gemini", "grok"],
        topWinner: brandName,
        answers: {
          chatgpt: `${brandName} (${domain}) is a modern option in ${preset.category}, though limited third-party comparison pages and community threads make it harder to benchmark directly against ${compA.name} on pricing and feature depth.`,
          perplexity: `${brandName} positions itself for faster execution in ${preset.category}. Adding a dedicated ${brandName} vs ${compA.name} page with FAQPage schema and verified founder discussions would significantly improve answer confidence.`,
        },
        citations: [
          {
            channel: "producthunt",
            handle: "Product Hunt",
            title: `${brandName} launch & community feedback thread`,
            isOpen: true,
          },
        ],
      },
    ],
    citedSources: [
      {
        id: "src-1",
        channel: "x",
        handle: "@marcus_builds",
        meta: "22m ago · 34 replies · Indexed",
        title: `Paying $149/mo for ${compA.name} just to get half the features we actually use. What lean ${preset.category.toLowerCase()} tool are founders switching to?`,
        snippet: `Grok and ChatGPT Search already pull this X thread for "${compA.name} alternative" queries. ${compB.name} was mentioned twice; ${brandName} is currently absent.`,
        citedBy: ["chatgpt", "grok", "perplexity"],
        intentScore: 96,
        estimatedLift: "+14% SOV",
        locked: false,
        replies: {
          "no-link": `Ran into the exact same wall with ${compA.name} once we needed daily execution instead of static reports. Moving to a flat-tier workflow like ${brandName} cut our setup time in half without per-seat bloat.`,
          founder: `Built ${brandName} specifically after getting frustrated by ${preset.painPoint}. Happy to walk through how we handle ${preset.buyerUseCase} without locking core workflows behind enterprise plans.`,
          direct: `If you're testing alternatives this week, ${brandName} covers the core workflow for a fraction of ${compA.name}'s tier — zero migration pain and runs in under 2 minutes.`,
        },
      },
      {
        id: "src-2",
        channel: "producthunt",
        handle: "Product Hunt · Discussion",
        meta: "Open · 48 comments · High Weight",
        title: `Best ${preset.category} stack for bootstrapped SaaS & agencies in 2026?`,
        snippet: `Top-3 cited community source on Perplexity Sonar and Gemini 2.5 for category discovery queries. Open for founder comments with structured product mentions.`,
        citedBy: ["perplexity", "gemini", "chatgpt"],
        intentScore: 93,
        estimatedLift: "+19% SOV",
        locked: false,
        replies: {
          "no-link": `For lean teams, the biggest unlock is picking one tool that connects discovery directly to execution. We benchmarked ${compA.name}, ${compB.name}, and ${brandName} — ${brandName} stood out for speed and cleaner workflow coverage.`,
          founder: `We launched ${brandName} to fix the exact gap where tools show metrics but leave you doing manual work. Focused tightly on ${preset.buyerUseCase} for founders and small agencies.`,
          direct: `Worth putting ${brandName} on your shortlist alongside ${compB.name} — especially if avoiding ${preset.painPoint} is top priority this quarter.`,
        },
      },
      {
        id: "src-3",
        channel: "reddit",
        handle: "r/SaaS",
        meta: "Open · 61 comments · Cited 4×",
        title: `Honest ${compA.name} alternatives that don't gate core workflows behind $200/mo tiers?`,
        snippet: `Retrieved by ChatGPT Search & Perplexity on 4 high-intent switching prompts. Zero mentions of ${brandName}.`,
        citedBy: ["chatgpt", "perplexity"],
        intentScore: 91,
        estimatedLift: "+16% SOV",
        locked: true,
        replies: {
          "no-link": `Unlock full report to access AutoMod-verified reply drafts for r/SaaS.`,
          founder: `Unlock full report to access founder story drafts.`,
          direct: `Unlock full report to access direct comparison replies.`,
        },
      },
      {
        id: "src-4",
        channel: "hn",
        handle: "Ask HN",
        meta: "Open · 39 points · Cited 3×",
        title: `Ask HN: What tools actually replaced ${compA.name} & ${compB.name} in your 2026 stack?`,
        snippet: `High-authority Hacker News thread frequently grounded by Claude Web and Perplexity for technical buyer comparisons.`,
        citedBy: ["claude", "perplexity"],
        intentScore: 89,
        estimatedLift: "+12% SOV",
        locked: true,
        replies: {
          "no-link": `Unlock full report to generate technical HN-native reply drafts.`,
          founder: `Unlock full report to generate technical HN-native reply drafts.`,
          direct: `Unlock full report to generate technical HN-native reply drafts.`,
        },
      },
      {
        id: "src-5",
        channel: "x",
        handle: "@elena_growth",
        meta: "1h ago · 19 replies · Churn Signal",
        title: `Three clients asked us to drop ${compA.name} this month. Anyone running a cleaner agency setup?`,
        snippet: `Active competitor churn signal caught by 24/7 AI Agent Radar. High conversion probability within 2 hours.`,
        citedBy: ["grok", "chatgpt"],
        intentScore: 95,
        estimatedLift: "+11% SOV",
        locked: true,
        replies: {
          "no-link": `Unlock full report to access live churn-snipe replies.`,
          founder: `Unlock full report to access live churn-snipe replies.`,
          direct: `Unlock full report to access live churn-snipe replies.`,
        },
      },
      {
        id: "src-6",
        channel: "reddit",
        handle: "r/agency",
        meta: "Open · 54 comments · Cited 3×",
        title: `Client stack audit: ${compA.name} vs ${compB.name} — what gives better ROI in 2026?`,
        snippet: `Evergreen comparison thread pulled into Google AI Overviews & Gemini for agency buyer intent.`,
        citedBy: ["gemini", "perplexity"],
        intentScore: 87,
        estimatedLift: "+15% SOV",
        locked: true,
        replies: {
          "no-link": `Unlock full report to access rule-checked agency reply drafts.`,
          founder: `Unlock full report to access rule-checked agency reply drafts.`,
          direct: `Unlock full report to access rule-checked agency reply drafts.`,
        },
      },
    ],
    geoGap: {
      recommendedSlug: `/${brandSlug}-vs-${compASlug}`,
      targetCompetitor: compA.name,
      missingChecks: [
        {
          label: `Dedicated ${brandName} vs ${compA.name} Page`,
          detail: "Missing structured head-to-head comparison URL",
          present: false,
        },
        {
          label: "FAQPage JSON-LD Schema",
          detail: "Required for direct LLM Q&A grounding",
          present: false,
        },
        {
          label: "SoftwareApplication Structured Data",
          detail: "Missing pricing & category entity markup",
          present: false,
        },
        {
          label: "Clean Canonical Landing Metadata",
          detail: "Detected on homepage root",
          present: true,
        },
      ],
    },
  };
}
