"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  OpenAiIcon,
  PerplexityIcon,
  GeminiIcon,
  RedditIcon,
  XIcon,
} from "@/components/landing/hero/AiEngineIcons";

const AGENT_VIEWS = {
  threads: {
    title: "Weekly run",
    subtitle: "Scout, Analyst and Strategist turn a scan into your plan.",
    pct: 60,
    usedLabel: "3 of 5 steps",
    leftLabel: "2 left",
    barGradient: "linear-gradient(90deg, #10b981 0%, #06b6d4 52%, #6366f1 100%)",
  },
  pages: {
    title: "Drafts for review",
    subtitle: "Writer and Connector prepare drafts. You approve and post.",
    pct: 40,
    usedLabel: "2 of 5 reviewed",
    leftLabel: "3 waiting",
    barGradient: "linear-gradient(90deg, #E85D26 0%, #ec4899 52%, #6366f1 100%)",
  },
} as const;

export function FeatureGeoSchemaBuilderCard() {
  const [view, setView] = useState<"threads" | "pages">("threads");
  const current = AGENT_VIEWS[view];

  return (
    <article className="group flex flex-col justify-between rounded-[20px] bg-[#e4e5e9] p-1 transition-colors duration-200 hover:bg-[#d6d8df]">
      {/* TOP: Pure White Stage — Clean Light Usage-Style AI Agent Coverage Card With Real Logos & Icons */}
      <div className="relative h-[244px] overflow-hidden rounded-[16px] bg-white px-5 pt-4">
        {/* Smooth Bottom Fade Mask into Pure White */}
        <div
          className="h-full w-full"
          style={{
            WebkitMaskImage:
              "linear-gradient(180deg, #000 72%, rgba(0,0,0,0.48) 90%, transparent 100%)",
            maskImage:
              "linear-gradient(180deg, #000 72%, rgba(0,0,0,0.48) 90%, transparent 100%)",
          }}
        >
          {/* Floating Crisp Light Panel */}
          <div
            className="mx-auto h-full max-w-[264px] rounded-t-[15px] border-x border-t border-black/[0.08] bg-[#fafbfe] p-4"
            style={{
              boxShadow:
                "0 8px 22px -14px rgba(15,23,42,0.12), inset 0 1px 0 rgba(255,255,255,1)",
            }}
          >
            {/* Top Header with Live Radar Dot + Real Engine Logos */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <span className="grid h-4 w-4 place-items-center rounded-[5px] bg-[#E85D26]/10">
                  <svg viewBox="0 0 16 16" fill="none" className="h-3 w-3" aria-hidden="true">
                    <circle cx="8" cy="8" r="5" stroke="#E85D26" strokeWidth="1.5" />
                    <circle cx="8" cy="8" r="2" fill="#E85D26" />
                  </svg>
                </span>
                <span className="text-[10px] font-medium text-black/55">
                  5 Agents · Example
                </span>
              </div>

              <div className="flex items-center gap-1">
                <span className="grid h-4 w-4 place-items-center rounded-[4px] bg-white text-[#141416] shadow-[inset_0_0_0_1px_rgba(0,0,0,0.06)]">
                  <OpenAiIcon className="h-2.5 w-2.5" />
                </span>
                <PerplexityIcon className="h-4 w-4" />
                <span className="grid h-4 w-4 place-items-center rounded-[4px] bg-white shadow-[inset_0_0_0_1px_rgba(0,0,0,0.06)]">
                  <GeminiIcon className="h-3 w-3" />
                </span>
              </div>
            </div>

            {/* Hero Metric Row */}
            <div className="mt-2.5 flex items-baseline justify-between gap-2">
              <span className="text-[12.5px] font-medium tracking-[-0.015em] text-[#141416]">
                {current.title}
              </span>
              <span className="font-mono text-[12px] font-medium text-[#141416] tabular-nums">
                {current.pct}%
              </span>
            </div>

            <p className="mt-1 text-[10px] font-normal leading-[1.42] text-black/45">
              {current.subtitle}
            </p>

            {/* Lush Multi-Hue Gradient Progress Bar */}
            <div className="mt-3 h-[6px] w-full overflow-hidden rounded-full bg-[#e6e9f2]">
              <motion.div
                initial={false}
                animate={{ width: `${current.pct}%` }}
                transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
                className="h-full rounded-full"
                style={{ background: current.barGradient }}
              />
            </div>

            {/* Progress Metadata Row */}
            <div className="mt-1.5 flex items-center justify-between font-mono text-[9px] tabular-nums">
              <span className="text-black/40">{current.usedLabel}</span>
              <span className="font-medium text-[#15803d]">
                {current.leftLabel}
              </span>
            </div>

            {/* Twin Recessed Interactive Stat Wells with Authentic Platform & Schema Icons */}
            <div className="mt-3 grid grid-cols-2 gap-2">
              <button
                type="button"
                onMouseEnter={() => setView("threads")}
                onClick={() => setView("threads")}
                className={`rounded-[10px] border p-2.5 text-left transition-colors ${
                  view === "threads"
                    ? "border-black/10 bg-white shadow-[0_2px_6px_-2px_rgba(15,23,42,0.08)]"
                    : "border-black/[0.05] bg-[#f2f4f8]/80 hover:bg-white"
                }`}
              >
                <div className="text-[9px] text-black/45">Sources</div>
                <div className="mt-1 flex items-center justify-between">
                  <span className="font-mono text-[12px] font-medium text-[#141416] tabular-nums">
                    12
                  </span>
                  <span className="flex items-center -space-x-1">
                    <span className="grid h-4 w-4 place-items-center rounded-[4px] border border-white bg-[#141416] text-white">
                      <XIcon className="h-2 w-2" />
                    </span>
                    <RedditIcon className="h-4 w-4 rounded-[4px] border border-white" />
                  </span>
                </div>
              </button>

              <button
                type="button"
                onMouseEnter={() => setView("pages")}
                onClick={() => setView("pages")}
                className={`rounded-[10px] border p-2.5 text-left transition-colors ${
                  view === "pages"
                    ? "border-black/10 bg-white shadow-[0_2px_6px_-2px_rgba(15,23,42,0.08)]"
                    : "border-black/[0.05] bg-[#f2f4f8]/80 hover:bg-white"
                }`}
              >
                <div className="text-[9px] text-black/45">Drafts</div>
                <div className="mt-1 flex items-center justify-between">
                  <span className="font-mono text-[12px] font-medium text-[#141416] tabular-nums">
                    5
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-[4px] bg-[#eef2ff] px-1.5 py-[1px] font-mono text-[8px] font-medium text-[#4f46e5]">
                    <span>{`{}`}</span>
                    <span>LD</span>
                  </span>
                </div>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* BOTTOM: Original Soft Gray Caption Tray — Medium Heading + Thin Small Subheading */}
      <div className="px-3 pb-3 pt-3">
        <h3 className="text-[15px] font-medium leading-[1.25] tracking-[-0.02em] text-[#141416]">
          Five agents, you stay in control
        </h3>
        <p className="mt-1 text-[12px] font-light leading-[1.5] text-black/45">
          Scout, Analyst, Strategist, Writer and Connector do the
          research and drafts. Nothing is posted without you.
        </p>
      </div>
    </article>
  );
}
