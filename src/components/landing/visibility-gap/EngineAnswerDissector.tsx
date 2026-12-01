import { Badge } from "@/components/ui/badge/badge";
import { ProgressBar } from "@/components/ui/progress-bar/progress-bar";

export interface EngineDissectionData {
  engine: string;
  query: string;
  answerExcerpt: string;
  competitorsRecommended: { name: string; share: number }[];
  citedSources: {
    id: string;
    subreddit: string;
    title: string;
    weight: string;
    comments: string;
  }[];
}

export const ENGINE_DISSECTIONS: Record<string, EngineDissectionData> = {
  Perplexity: {
    engine: "Perplexity",
    query: "What is the best social media scheduler with AI and API access?",
    answerExcerpt:
      "For teams needing API control and AI drafting, Buffer and Typefully are the most cited options across r/SaaS and r/selfhosted, followed by Postiz for open-source workflows.",
    competitorsRecommended: [
      { name: "Buffer", share: 84 },
      { name: "Typefully", share: 68 },
      { name: "Your brand (before hijack)", share: 18 },
    ],
    citedSources: [
      {
        id: "r/SaaS",
        subreddit: "reddit.com/r/SaaS",
        title: "What social scheduler are you guys using in 2026 instead of Buffer?",
        weight: "48% citation weight",
        comments: "47 comments · Open",
      },
      {
        id: "r/selfhosted",
        subreddit: "reddit.com/r/selfhosted",
        title: "Open-source Buffer alternative that supports LinkedIn, X and Reddit?",
        weight: "34% citation weight",
        comments: "62 comments · Open",
      },
      {
        id: "r/marketing",
        subreddit: "reddit.com/r/marketing",
        title: "Cheaper alternative to Sprout Social for a 4-person agency?",
        weight: "18% citation weight",
        comments: "39 comments · Open",
      },
    ],
  },
  ChatGPT: {
    engine: "ChatGPT",
    query: "Best Reddit lead generation tool now that GummySearch is shutting down?",
    answerExcerpt:
      "Founders looking to replace GummySearch most frequently recommend F5Bot for free keyword alerts, Octolens for B2B tracking, or Bazzly for automated Reddit replies.",
    competitorsRecommended: [
      { name: "Octolens", share: 79 },
      { name: "F5Bot", share: 71 },
      { name: "Your brand (before hijack)", share: 14 },
    ],
    citedSources: [
      {
        id: "r/indiehackers",
        subreddit: "reddit.com/r/indiehackers",
        title: "Now that GummySearch is shutting down, what's the best Reddit lead finder?",
        weight: "54% citation weight",
        comments: "38 comments · Open",
      },
      {
        id: "r/SaaS",
        subreddit: "reddit.com/r/SaaS",
        title: "How are you finding your first 50 paying SaaS customers on Reddit?",
        weight: "29% citation weight",
        comments: "81 comments · Open",
      },
      {
        id: "r/startups",
        subreddit: "reddit.com/r/startups",
        title: "Tools that monitor competitor complaints on Reddit and Hacker News?",
        weight: "17% citation weight",
        comments: "44 comments · Open",
      },
    ],
  },
  Gemini: {
    engine: "Gemini",
    query: "Best AI SEO tool that connects to Google Search Console for quick wins?",
    answerExcerpt:
      "Google Search Console users often pair Ahrefs or Semrush with lighter AI assistants like ChatSEO to identify page-two keywords and update metadata automatically.",
    competitorsRecommended: [
      { name: "Ahrefs", share: 88 },
      { name: "Semrush", share: 82 },
      { name: "Your brand (before hijack)", share: 24 },
    ],
    citedSources: [
      {
        id: "r/SEO",
        subreddit: "reddit.com/r/SEO",
        title: "Any lightweight GSC tool that just tells me which Page-2 pages to fix?",
        weight: "51% citation weight",
        comments: "54 comments · Open",
      },
      {
        id: "r/bigseo",
        subreddit: "reddit.com/r/bigseo",
        title: "How are agencies tracking client share-of-voice in ChatGPT & Gemini?",
        weight: "32% citation weight",
        comments: "63 comments · Open",
      },
      {
        id: "r/TechSEO",
        subreddit: "reddit.com/r/TechSEO",
        title: "Does structured JSON-LD comparison schema actually improve LLM citations?",
        weight: "17% citation weight",
        comments: "29 comments · Open",
      },
    ],
  },
};

export interface EngineAnswerDissectorProps {
  data: EngineDissectionData;
}

export function EngineAnswerDissector({ data }: EngineAnswerDissectorProps) {
  return (
    <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-12">
      {/* Left 5 Columns: LeadsRun Soft Borderless Box (#f6f6f9) */}
      <div className="flex flex-col justify-between rounded-[16px] bg-[#f6f6f9] p-6 lg:col-span-5">
        <div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-[13px] font-medium text-[#6b6b6b]">
              Buyer question asked on {data.engine}
            </span>
            <Badge tone="blue">{data.engine}</Badge>
          </div>

          <h3 className="mt-3 text-[17px] font-medium leading-[1.35] tracking-[-0.01em] text-[#171717]">
            “{data.query}”
          </h3>

          <p className="mt-3 text-[14px] leading-[1.55] text-[#6b6b6b]">
            {data.answerExcerpt}
          </p>
        </div>

        <div className="mt-6 space-y-3.5 rounded-[12px] bg-white p-4 shadow-lr-soft">
          <div className="text-[13px] font-medium text-[#171717]">
            Share of voice in this answer
          </div>
          {data.competitorsRecommended.map((item) => (
            <ProgressBar
              key={item.name}
              label={item.name}
              value={item.share}
            />
          ))}
        </div>
      </div>

      {/* Right 7 Columns: LeadsRun Soft Borderless Container (#f7f7f8) with White Inner Cards */}
      <div className="flex flex-col justify-between rounded-[16px] bg-[#f7f7f8] p-6 lg:col-span-7">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-4">
          <span className="text-[15px] font-medium text-[#171717]">
            Unlocked Reddit threads feeding this answer
          </span>
          <Badge tone="green">3 threads open for reply</Badge>
        </div>

        <div className="space-y-3">
          {data.citedSources.map((src) => (
            <div
              key={src.title}
              className="flex flex-col justify-between gap-3 rounded-[12px] bg-white p-4 shadow-lr-soft transition-transform duration-150 hover:-translate-y-0.5 sm:flex-row sm:items-center"
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 text-[12px] text-[#6b6b6b]">
                  <span className="font-medium text-[#171717]">
                    {src.subreddit}
                  </span>
                  <span>·</span>
                  <span>{src.comments}</span>
                </div>
                <h4 className="mt-1 text-[15px] font-medium text-[#171717]">
                  {src.title}
                </h4>
              </div>

              <div className="shrink-0">
                <Badge tone="lime">{src.weight}</Badge>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
