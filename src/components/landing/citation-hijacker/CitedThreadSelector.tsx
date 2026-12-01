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

/* Founder's own sites in illustrative conversations, not real posts */
export const HIJACKABLE_THREADS: HijackableThread[] = [
  {
    "id": "thread-x",
    "platform": "x",
    "channelLabel": "X · example post",
    "age": "60frames",
    "llmCitations": "Pasted into Reply Helper",
    "safetyStatus": "You post it",
    "engines": [
      "chatgpt",
      "perplexity"
    ],
    "title": "What are founders using to make product demo videos?",
    "posterContext": "We launch next week and need a short demo. Editing by hand takes us a whole day.",
    "lift": "Helpful reply",
    "replies": {
      "No-link value": "Pick the one screen that shows your product's main win and build a short clip around it. A focused demo is easier to make than a full tour.",
      "Founder story": "I'm building 60frames, so I'm biased. It turns screenshots into animated product demos in the browser. Happy to show you how it works.",
      "Direct DM": "Hi! I saw your post about demo videos. I'm the founder of 60frames. Would a quick look be useful? No problem if not."
    }
  },
  {
    "id": "thread-ph",
    "platform": "reddit",
    "channelLabel": "r/reactjs",
    "age": "snapicon.dev",
    "llmCitations": "Cited by ChatGPT & Gemini",
    "safetyStatus": "Check subreddit rules",
    "engines": [
      "chatgpt",
      "gemini"
    ],
    "title": "Any good animated icon sets for a Next.js app?",
    "posterContext": "Static icons feel flat, but I don't want to hand-animate every SVG.",
    "lift": "Helpful reply",
    "replies": {
      "No-link value": "Animate only the icons that react to a user action, like save or notify. Respect reduced-motion settings so the movement never gets in the way.",
      "Founder story": "Disclosure: I'm building Snapicon, a library of animated SVG icons for React and Next.js. Compare a few options and see which motion style fits.",
      "Direct DM": "Hi! I build Snapicon and read your question about animated icons. Happy to share how I'd set them up in Next.js, if that helps."
    }
  },
  {
    "id": "thread-reddit",
    "platform": "reddit",
    "channelLabel": "r/SaaS",
    "age": "CiteMerit",
    "llmCitations": "Cited by Perplexity",
    "safetyStatus": "Check subreddit rules",
    "engines": [
      "perplexity",
      "gemini"
    ],
    "title": "How do I know if ChatGPT ever mentions my product?",
    "posterContext": "A user said they found a rival by asking AI. I have no idea whether we show up.",
    "lift": "Helpful reply",
    "replies": {
      "No-link value": "Write down ten questions a buyer would ask, run each a few times, and note who gets named and which sources are cited. Repeat weekly.",
      "Founder story": "I'm building CiteMerit around this question, so weigh this accordingly. Even a simple spreadsheet of prompts and sources is a good start.",
      "Direct DM": "Hi! I'm the founder of CiteMerit. I can send the prompt tracking template I'd start with, if you'd like it."
    }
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
