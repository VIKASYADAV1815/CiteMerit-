"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  OpenAiIcon,
  PerplexityIcon,
  ClaudeIcon,
  GeminiIcon,
  GrokIcon,
  RedditIcon,
} from "@/components/landing/hero/AiEngineIcons";

const ENGINE_OPTIONS = [
  {
    id: "gemini",
    name: "Gemini 2.5",
    metric: "21x",
    accent: "#4f46e5",
    promptHint: "GSC quick-win schema",
  },
  {
    id: "chatgpt",
    name: "ChatGPT Search",
    metric: "18x",
    accent: "#10a37f",
    promptHint: "best AI social scheduler",
  },
  {
    id: "claude",
    name: "Claude Web",
    metric: "14x",
    accent: "#d77655",
    promptHint: "GummySearch replacement",
  },
  {
    id: "grok",
    name: "Grok X Search",
    metric: "19x",
    accent: "#141416",
    promptHint: "Ahrefs churn threads on X",
  },
  {
    id: "reddit",
    name: "Reddit + PH",
    metric: "142",
    accent: "#ff4500",
    promptHint: "unlocked buyer threads",
  },
] as const;

type EngineId = (typeof ENGINE_OPTIONS)[number]["id"];

function MenuBrandLogo({ id }: { id: EngineId }) {
  if (id === "gemini") return <GeminiIcon className="h-3.5 w-3.5" />;
  if (id === "chatgpt") {
    return <OpenAiIcon className="h-3.5 w-3.5 text-[#141416]" />;
  }
  if (id === "claude") return <ClaudeIcon className="h-3.5 w-3.5" />;
  if (id === "grok") return <GrokIcon className="h-3.5 w-3.5 text-[#141416]" />;
  return <RedditIcon className="h-3.5 w-3.5" />;
}

export function FeatureMultiPlatformClusterCard() {
  const [selectedId, setSelectedId] = useState<EngineId>("chatgpt");
  const active =
    ENGINE_OPTIONS.find((item) => item.id === selectedId) ?? ENGINE_OPTIONS[1];

  return (
    <article className="group flex flex-col justify-between rounded-[20px] bg-[#e4e5e9] p-1 transition-colors duration-200 hover:bg-[#d6d8df]">
      {/* TOP: Pure White Stage — Attached Popover + Borderless Plush Composer + Clean Left Scope Column */}
      <div className="relative flex h-[244px] flex-col justify-end overflow-hidden rounded-[16px] bg-white px-3.5 pb-3.5 pt-3">
        {/* Upper Row: Clean Left Spec Column + Tight-Shadow Popover Attached Flush to Prompt Box */}
        <div className="relative z-20 -mb-2 flex items-end justify-between gap-2">
          {/* Refined Left Scope Telemetry (Cleanly Anchored Above Prompt Box) */}
          <div className="flex flex-col gap-2 pb-4 pl-1">
            <div>
              <div className="text-[10px] font-medium tracking-[-0.01em] text-[#141416]">
                Active Scope
              </div>
              <div className="mt-0.5 font-mono text-[8.5px] text-black/40">
                15m live sync
              </div>
            </div>

            <div className="space-y-1.5 border-l border-black/10 pl-2">
              <div className="flex items-center gap-1.5 text-[9.5px] text-black/60">
                <span className="h-1.5 w-1.5 rounded-full bg-[#10b981]" />
                <span>9 AI engines</span>
              </div>
              <div className="flex items-center gap-1.5 text-[9.5px] text-black/60">
                <span className="h-1.5 w-1.5 rounded-full bg-[#ff4500]" />
                <span>4 communities</span>
              </div>
              <div className="flex items-center gap-1.5 text-[9.5px] text-black/50">
                <span className="h-1.5 w-1.5 rounded-full bg-[#4f46e5]" />
                <span>GEO pages</span>
              </div>
            </div>
          </div>

          {/* Floating Engine Popover Attached Directly to Prompt Box with Tight Subtle Shadow */}
          <div
            className="w-[192px] shrink-0 rounded-[12px] border border-black/[0.06] bg-white p-1"
            style={{
              boxShadow:
                "0 4px 12px -4px rgba(15,23,42,0.10), 0 1px 2px rgba(0,0,0,0.04)",
            }}
          >
            {ENGINE_OPTIONS.map((item) => {
              const isSelected = item.id === selectedId;
              return (
                <button
                  key={item.id}
                  type="button"
                  onMouseEnter={() => setSelectedId(item.id)}
                  onClick={() => setSelectedId(item.id)}
                  className="relative flex w-full items-center justify-between rounded-[7px] px-2 py-[4.5px] text-left transition-colors"
                >
                  {isSelected && (
                    <motion.span
                      layoutId="feature-card3-menu-bg"
                      transition={{
                        type: "spring",
                        stiffness: 420,
                        damping: 32,
                      }}
                      className="pointer-events-none absolute inset-0 rounded-[7px] bg-[#eff1f5]"
                    />
                  )}
                  <span className="relative z-10 flex items-center gap-2">
                    <MenuBrandLogo id={item.id} />
                    <span
                      className={`text-[11px] tracking-[-0.01em] ${
                        isSelected
                          ? "font-medium text-[#141416]"
                          : "font-normal text-black/60"
                      }`}
                    >
                      {item.name}
                    </span>
                  </span>
                  <span
                    className={`relative z-10 font-mono text-[9.5px] tabular-nums ${
                      isSelected
                        ? "font-medium text-[#141416]"
                        : "text-black/35"
                    }`}
                  >
                    {item.metric}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Bottom Borderless Plush Prompt Composer Box (Attached Directly Under Popover) */}
        <div className="relative z-10 rounded-[13px] bg-[#eff1f5] px-3 pb-2.5 pt-3.5">
          <div className="truncate text-[10.5px] font-normal text-black/40">
            Scan prompt:{" "}
            <span className="text-black/70">“{active.promptHint}”</span>
          </div>
          <div className="mt-2 flex items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-2">
              <span className="inline-flex shrink-0 items-center gap-1 rounded-[6px] bg-white px-2 py-0.5 text-[9.5px] font-medium text-black/55">
                <span className="h-1.5 w-1.5 rounded-full bg-[#10b981]" />
                Audit
              </span>

              <AnimatePresence mode="wait">
                <motion.span
                  key={active.id}
                  initial={{ opacity: 0, y: 2 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -2 }}
                  transition={{ duration: 0.16 }}
                  className="inline-flex items-center gap-1.5 truncate text-[10.5px] font-medium text-[#141416]"
                >
                  <MenuBrandLogo id={active.id} />
                  <span className="truncate">{active.name}</span>
                </motion.span>
              </AnimatePresence>
            </div>

            <span
              aria-hidden="true"
              className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-[#141416] text-white"
            >
              <svg
                viewBox="0 0 12 12"
                fill="none"
                className="h-2.5 w-2.5"
                aria-hidden="true"
              >
                <path
                  d="M6 9.2V2.8M3.2 5.4L6 2.6L8.8 5.4"
                  stroke="currentColor"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
          </div>
        </div>
      </div>

      {/* BOTTOM: Original Soft Gray Caption Tray — Medium Heading + Thin Small Subheading */}
      <div className="px-3 pb-3 pt-3">
        <h3 className="text-[15px] font-medium leading-[1.25] tracking-[-0.02em] text-[#141416]">
          Every engine, one workspace
        </h3>
        <p className="mt-1 text-[12px] font-light leading-[1.5] text-black/45">
          Audit ChatGPT, Perplexity, Claude, Gemini, and live Reddit/HN threads
          from one calm command bar.
        </p>
      </div>
    </article>
  );
}
