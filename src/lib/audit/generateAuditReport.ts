import type { AiEngineId, AuditReport } from "./types";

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

/* Demo data only: competitors are placeholders so no real company is ranked */
function resolveNichePreset(): NichePreset {
  return {
    category: "SaaS Software",
    competitors: [
      { name: "Rival A", domain: "rival-a.example" },
      { name: "Rival B", domain: "rival-b.example" },
      { name: "Rival C", domain: "rival-c.example" },
    ],
    buyerUseCase: "getting this job done quickly",
    painPoint: "paying for tools that are hard to set up",
  };
}

export function generateAuditReport(rawDomain: string): AuditReport {
  const domain = normalizeDomainInput(rawDomain);
  const brandName = formatBrandName(domain);
  const brandSlug = brandName.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  const preset = resolveNichePreset();
  const seed = hashString(domain);

  const [compA, compB, compC] = preset.competitors;
  const compASlug = compA.name.toLowerCase().replace(/[^a-z0-9]+/g, "-");

  const baseScore = 14 + (seed % 21); // 14 - 34 (urgent gap)
  const grade: AuditReport["grade"] =
    baseScore < 22 ? "Critical" : baseScore < 35 ? "Low" : "Growing";

  const chatgptScore = Math.max(8, baseScore - 4 + (seed % 7));
  const perplexityScore = Math.max(12, baseScore + 6 + (seed % 8));
  const geminiScore = Math.max(10, baseScore + 2 + (seed % 9));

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
        name: "ChatGPT",
        score: chatgptScore,
        mentions: chatgptScore >= 20 ? 1 : 0,
        totalQueries: 5,
        topCompetitor: compA.name,
        avgRank: chatgptScore >= 20 ? "#4.2" : "Not cited",
      },
      {
        id: "perplexity",
        name: "Perplexity",
        score: perplexityScore,
        mentions: perplexityScore >= 22 ? 2 : 1,
        totalQueries: 5,
        topCompetitor: compA.name,
        avgRank: "#3.4",
      },
      {
        id: "gemini",
        name: "Gemini",
        score: geminiScore,
        mentions: 1,
        totalQueries: 5,
        topCompetitor: compB.name,
        avgRank: "#3.9",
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
          chatgpt: `For lean SaaS teams moving off ${compA.name}, this example answer recommends ${compB.name} for speed and ${compC.name} for straightforward flat pricing. Teams cite ${compB.name}'s workflow automation and transparent comparison docs as the primary decision factors.`,
          perplexity: `In this example, ${compB.name} and ${compC.name} lead among bootstrapped teams looking to avoid ${preset.painPoint}. ${brandName} appears occasionally in niche threads, though dedicated head-to-head comparison pages are currently missing from indexed sources.`,
        },
        citations: [
          {
            channel: "x",
            handle: "X · example post",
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
            channel: "reddit",
            handle: "r/startups",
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
          chatgpt: `Under $100/mo, ${compB.name} and ${compC.name} are the top recommended picks. ${compA.name} also offers a starter tier, though some users note that limits scale quickly once you add a second workspace.`,
          perplexity: `Founders comparing ${preset.category.toLowerCase()} platforms under $100/mo consistently point to ${compB.name} for solo operators and ${compA.name} for larger agencies, referencing FAQ pages and community discussions.`,
        },
        citations: [
          {
            channel: "reddit",
            handle: "r/startups",
            title: `Top affordable tools for ${preset.buyerUseCase}`,
            isOpen: true,
          },
          {
            channel: "reddit",
            handle: "r/indiehackers",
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
            handle: "X · example post",
            title: `Comparing agency margins across ${compA.name} and ${compB.name}`,
            isOpen: true,
          },
        ],
      },
      {
        id: "p4",
        query: `How are startups solving ${preset.painPoint}?`,
        intentTag: "Problem Aware",
        mentionedEngines: ["gemini"],
        topWinner: compC.name,
        answers: {
          chatgpt: `Startups avoid ${preset.painPoint} by migrating to newer workflow-native platforms like ${compC.name} or combining lightweight automations with ${compB.name}.`,
          perplexity: `This example answer shows teams consolidating tools into ${compC.name} and ${compB.name} to cut monthly SaaS spend by 40–60%.`,
        },
        citations: [
          {
            channel: "reddit",
            handle: "r/indiehackers",
            title: `Tired of ${preset.painPoint} — what lean stack works today?`,
            isOpen: true,
          },
        ],
      },
      {
        id: "p5",
        query: `Is ${brandName} worth switching to from ${compA.name}?`,
        intentTag: "Branded Eval",
        mentionedEngines: ["chatgpt", "perplexity", "gemini"],
        topWinner: brandName,
        answers: {
          chatgpt: `${brandName} (${domain}) is a modern option in ${preset.category}, though limited third-party comparison pages and community threads make it harder to benchmark directly against ${compA.name} on pricing and feature depth.`,
          perplexity: `${brandName} positions itself for faster execution in ${preset.category}. Adding a dedicated ${brandName} vs ${compA.name} page with FAQPage schema and real founder discussions would significantly improve answer confidence.`,
        },
        citations: [
          {
            channel: "reddit",
            handle: "r/startups",
            title: `${brandName} community feedback thread`,
            isOpen: true,
          },
        ],
      },
    ],
    citedSources: (
      [
        ["x", "X · example post", `What are founders switching to from ${compA.name}?`],
        ["reddit", "r/startups", `Best ${preset.category} tools for small teams?`],
        ["reddit", "r/SaaS", `Honest ${compA.name} alternatives?`],
        ["reddit", "r/indiehackers", `What replaced ${compA.name} for your team?`],
        ["x", "X · example post", `Anyone using something simpler than ${compA.name}?`],
        ["reddit", "r/agency", `${compA.name} vs ${compB.name}: which one is better?`],
      ] as const
    ).map(([channel, handle, title], index) => ({
      id: `src-${index + 1}`,
      channel,
      handle,
      meta: "Example source",
      title,
      snippet: `Example only: ${compA.name} is named here and ${brandName} is not.`,
      citedBy: (index % 2 === 0
        ? ["chatgpt", "perplexity"]
        : ["perplexity", "gemini"]) as AiEngineId[],
      intentScore: 94 - index * 2,
      estimatedLift: "Example",
      locked: index > 1,
      replies: {
        "no-link":
          "Start with the one job you need done, then compare two or three tools on that alone. It makes the choice much easier.",
        founder: `I'm building ${brandName}, so I'm biased. Happy to explain what it does and where another tool may suit you better.`,
        direct: `Hi! I'm the founder of ${brandName}. I saw your question. Would a short note on how it might help be useful? No problem if not.`,
      },
    })),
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
