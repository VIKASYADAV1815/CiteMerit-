"use client";

import { motion } from "framer-motion";
import {
  OpenAiIcon,
  PerplexityIcon,
  GeminiIcon,
  RedditIcon,
  XIcon,
} from "@/components/landing/hero/AiEngineIcons";

export interface HijackableThread {
  id: string;
  platform: "x" | "producthunt" | "reddit";
  channelLabel: string;
  age: string;
  llmCitations: string;
  safetyStatus: string;
  engines: ("chatgpt" | "perplexity" | "gemini")[];
  title: string;
  posterContext: string;
  lift: string;
  replies: {
    "No-link value": string;
    "Founder story": string;
    "Direct DM": string;
  };
}

export const HIJACKABLE_THREADS: HijackableThread[] = [
  {
    id: "thread-x",
    platform: "x",
    channelLabel: "X · @sarah_saas",
    age: "14m ago",
    llmCitations: "Indexed by ChatGPT & Perplexity",
    safetyStatus: "Peer tone · Zero spam score",
    engines: ["chatgpt", "perplexity"],
    title:
      "Paying $129/mo for Ahrefs just to track AI search mentions is wild—what are founders using?",
    posterContext:
      "We do $18k MRR from Google SEO, but every new demo call says they asked ChatGPT or Perplexity first. Need visibility + real buyer alerts.",
    lift: "+26%",
    replies: {
      "No-link value":
        "Traditional backlink suites miss LLM grounding completely. Track the exact 10–15 buyer prompts in ChatGPT & Perplexity, pull the cited discussions & missing comparison pages, and answer those first—we saw citation share jump inside 7 days.",
      "Founder story":
        "Felt the exact same pain with Ahrefs tabs going untouched. Built our AI agent to audit ChatGPT/Perplexity citations AND surface live buyer threads on X, Product Hunt & Reddit in one workspace.",
      "Direct DM":
        "Hey Sarah—saw your post on AI search visibility. I ran a quick 30-second citation audit on your domain showing the exact sources ChatGPT cites for your competitors. Want me to send the link?",
    },
  },
  {
    id: "thread-ph",
    platform: "producthunt",
    channelLabel: "Product Hunt · Discussion",
    age: "41 replies",
    llmCitations: "Cited by ChatGPT & Gemini",
    safetyStatus: "PH native tone · Verified safe",
    engines: ["chatgpt", "gemini"],
    title:
      "Best AI search visibility & lead tool now that GummySearch is shutting down?",
    posterContext:
      "Looking for something that monitors X, Product Hunt, Hacker News, and Reddit without drowning us in 200 noisy keyword alerts a day.",
    lift: "+24%",
    replies: {
      "No-link value":
        "Keyword alerts fail because 90% of matches are tutorials or noise. Switching to an intent-scoring agent (0–100 buyer context across X, PH, HN, and Reddit) cut our alert noise by 90% while surfacing actual competitor churn.",
      "Founder story":
        "We hit this exact gap when GummySearch announced its shutdown—so we combined 24/7 multi-platform buyer intent agents with live ChatGPT & Perplexity citation tracking.",
      "Direct DM":
        "Hey! Drop your landing page URL and top 2 competitors—happy to spin up a free live Slack/Telegram feed of high-intent X, Product Hunt & Reddit buyers for you to test.",
    },
  },
  {
    id: "thread-reddit",
    platform: "reddit",
    channelLabel: "r/agency",
    age: "63 replies",
    llmCitations: "Cited by Perplexity & Google AI",
    safetyStatus: "AutoMod checked · No external link",
    engines: ["perplexity", "gemini"],
    title:
      "Clients keep asking why they don't show up in ChatGPT. What are agencies offering?",
    posterContext:
      "We run a 7-person SEO agency. Clients keep sending screenshots of ChatGPT recommending their competitors and asking for a GEO retainer.",
    lift: "+31%",
    replies: {
      "No-link value":
        "We packaged an AI Search & Citation retainer: audit 25 buyer prompts across ChatGPT & Perplexity, publish structured comparison pages with FAQPage JSON-LD, and join the exact cited threads with helpful answers. Clients see measurable share-of-voice movement in 2–3 weeks.",
      "Founder story":
        "We built shareable 30-second client audit links specifically for SEO agencies running into this question—enter any prospect's domain before a sales call to show their exact AI visibility gap.",
      "Direct DM":
        "Hey! Read your r/agency thread. We have a white-label AI Visibility & Citation report you can run on any client prospect in 30 seconds—happy to share a sample link.",
    },
  },
];

function PlatformSquircle({
  platform,
  active,
}: {
  platform: HijackableThread["platform"];
  active: boolean;
}) {
  if (platform === "x") {
    return (
      <span
        className={`grid h-7 w-7 shrink-0 place-items-center rounded-[8px] transition-opacity ${
          active
            ? "bg-[#141416] text-white opacity-100"
            : "bg-[#141416] text-white opacity-60 group-hover:opacity-90"
        }`}
      >
        <XIcon className="h-3 w-3" />
      </span>
    );
  }
  if (platform === "producthunt") {
    return (
      <span
        className={`grid h-7 w-7 shrink-0 place-items-center rounded-[8px] bg-[#DA552F] font-sans text-[12px] font-semibold text-white transition-opacity ${
          active ? "opacity-100" : "opacity-65 group-hover:opacity-90"
        }`}
      >
        P
      </span>
    );
  }
  return (
    <RedditIcon
      className={`h-7 w-7 shrink-0 transition-opacity ${
        active ? "opacity-100" : "opacity-70 group-hover:opacity-95"
      }`}
    />
  );
}

function MiniEngineIcon({
  engine,
}: {
  engine: "chatgpt" | "perplexity" | "gemini";
}) {
  if (engine === "chatgpt") {
    return <OpenAiIcon className="h-3 w-3 text-[#141416]" />;
  }
  if (engine === "perplexity") {
    return <PerplexityIcon className="h-3 w-3 text-[#1fb8cd]" />;
  }
  return <GeminiIcon className="h-3 w-3" />;
}

export interface CitedThreadSelectorProps {
  threads: HijackableThread[];
  selectedId: string;
  onSelect: (id: string) => void;
}

export function CitedThreadSelector({
  threads,
  selectedId,
  onSelect,
}: CitedThreadSelectorProps) {
  return (
    <div className="space-y-2">
      {threads.map((thread) => {
        const active = thread.id === selectedId;
        return (
          <button
            key={thread.id}
            type="button"
            onClick={() => onSelect(thread.id)}
            className="group relative block w-full rounded-[16px] p-4 text-left transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#808080]"
          >
            {/* Smooth Sliding Crisp White Active Surface (Open & Boxless on Inactive Items!) */}
            {active ? (
              <motion.span
                layoutId="hijacker-active-card"
                transition={{ type: "spring", stiffness: 380, damping: 32 }}
                className="pointer-events-none absolute inset-0 rounded-[16px] border border-black/[0.07] bg-white"
              />
            ) : (
              <span className="pointer-events-none absolute inset-0 rounded-[16px] bg-transparent transition-colors group-hover:bg-black/[0.035]" />
            )}

            <div className="relative z-10 flex items-start gap-3">
              <PlatformSquircle platform={thread.platform} active={active} />

              <div className="min-w-0 flex-1">
                {/* Top Meta Row */}
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`truncate text-[12.5px] transition-colors ${
                      active
                        ? "font-medium text-[#141416]"
                        : "font-normal text-black/60"
                    }`}
                  >
                    {thread.channelLabel}
                  </span>
                  <span className="shrink-0 font-mono text-[10.5px] text-black/40">
                    {thread.age}
                  </span>
                </div>

                {/* Crisp 2-Line Question Title */}
                <div
                  className={`mt-1 line-clamp-2 text-[13.5px] leading-[1.42] tracking-[-0.015em] transition-colors ${
                    active
                      ? "font-medium text-[#141416]"
                      : "font-normal text-black/55 group-hover:text-[#141416]"
                  }`}
                >
                  {thread.title}
                </div>

                {/* Bottom Engine Stack + Active Direction Cue */}
                <div className="mt-2.5 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <div className="flex items-center -space-x-1">
                      {thread.engines.map((eng) => (
                        <span
                          key={eng}
                          className="grid h-[18px] w-[18px] place-items-center rounded-full border border-black/[0.06] bg-white"
                        >
                          <MiniEngineIcon engine={eng} />
                        </span>
                      ))}
                    </div>
                    <span
                      className={`text-[11px] transition-colors ${
                        active ? "font-medium text-[#d64a17]" : "text-black/45"
                      }`}
                    >
                      {thread.llmCitations}
                    </span>
                  </div>

                  {active && (
                    <span className="font-mono text-[11px] text-[#E85D26]">
                      →
                    </span>
                  )}
                </div>
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );
}
