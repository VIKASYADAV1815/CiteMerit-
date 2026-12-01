"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  OpenAiIcon,
  PerplexityIcon,
  RedditIcon,
} from "@/components/landing/hero/AiEngineIcons";

const SOURCES = {
  reddit: {
    id: "reddit" as const,
    pill: "r/SaaS",
    title: "Best self-hosted AI social scheduler with API?",
    meta: "Reddit · 47 replies · Cited #1 by ChatGPT",
    dotColor: "#FF4500",
  },
  guide: {
    id: "guide" as const,
    pill: "vs-buffer",
    title: "Postiz vs Buffer (2027 Pricing & MCP Breakdown)",
    meta: "Comparison Page · FAQPage Schema · Perplexity #1",
    dotColor: "#1FB8CD",
  },
};

export function FeatureCitationScannerCard() {
  const [activeSource, setActiveSource] = useState<"reddit" | "guide">(
    "reddit"
  );
  const current = SOURCES[activeSource];

  return (
    <article className="group flex flex-col justify-between rounded-[20px] bg-[#e4e5e9] p-1 transition-colors duration-200 hover:bg-[#d6d8df]">
      {/* TOP: Pure White Stage — Authentic ChatGPT/Perplexity Inline Citation Answer */}
      <div className="relative flex h-[244px] flex-col justify-between overflow-hidden rounded-[16px] bg-white p-4">
        {/* Top-Right Soft Apple Prompt Bubble */}
        <div className="flex justify-end">
          <div className="rounded-[14px] rounded-br-[4px] bg-[#eef0f4] px-3 py-1.5 text-[11px] font-normal text-[#141416]">
            Best social scheduler with API?
          </div>
        </div>

        {/* Clean Editorial AI Answer Excerpt with Interactive Inline Citation Pills */}
        <div className="my-2 flex items-start gap-2.5">
          <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-[7px] bg-[#10a37f] text-white">
            <OpenAiIcon className="h-3.5 w-3.5" />
          </span>
          <p className="text-[11.8px] font-normal leading-[1.58] tracking-[-0.01em] text-[#141416]/85">
            For teams needing API control and native MCP workflows,{" "}
            <span className="font-medium text-[#141416]">Postiz</span>{" "}
            <button
              type="button"
              onMouseEnter={() => setActiveSource("reddit")}
              onClick={() => setActiveSource("reddit")}
              className={`inline-flex items-center gap-1 rounded-[6px] px-1.5 py-[1px] align-baseline font-mono text-[9.5px] font-medium transition-colors ${
                activeSource === "reddit"
                  ? "bg-[#ff4500] text-white"
                  : "bg-[#eef0f4] text-[#141416]/75 hover:bg-[#e4e7ee]"
              }`}
            >
              <span
                className="h-1.5 w-1.5 rounded-full"
                style={{
                  background:
                    activeSource === "reddit" ? "#ffffff" : "#FF4500",
                }}
              />
              r/SaaS
            </button>{" "}
            is cited most often over Buffer{" "}
            <button
              type="button"
              onMouseEnter={() => setActiveSource("guide")}
              onClick={() => setActiveSource("guide")}
              className={`inline-flex items-center gap-1 rounded-[6px] px-1.5 py-[1px] align-baseline font-mono text-[9.5px] font-medium transition-colors ${
                activeSource === "guide"
                  ? "bg-[#1fb8cd] text-white"
                  : "bg-[#eef0f4] text-[#141416]/75 hover:bg-[#e4e7ee]"
              }`}
            >
              <span
                className="h-1.5 w-1.5 rounded-full"
                style={{
                  background:
                    activeSource === "guide" ? "#ffffff" : "#1FB8CD",
                }}
              />
              vs-buffer
            </button>{" "}
            for self-hosting.
          </p>
        </div>

        {/* Plush Apple-Style Source Preview Card (Hovering either citation pill swaps cleanly) */}
        <div className="relative min-h-[60px]">
          <AnimatePresence mode="wait">
            <motion.div
              key={current.id}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="flex items-center gap-2.5 rounded-[13px] bg-[#eff1f5] px-3 py-2.5"
            >
              {current.id === "reddit" ? (
                <RedditIcon className="h-8 w-8 shrink-0" />
              ) : (
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-[9px] bg-[#1fb8cd] text-white shadow-sm">
                  <PerplexityIcon className="h-4 w-4" />
                </span>
              )}
              <div className="min-w-0 flex-1">
                <div className="truncate text-[11px] font-medium tracking-[-0.01em] text-[#141416]">
                  {current.title}
                </div>
                <div className="mt-0.5 truncate text-[10px] font-normal text-black/45">
                  {current.meta}
                </div>
              </div>
              <span className="shrink-0 font-mono text-[10px] text-black/35">
                ↗
              </span>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* BOTTOM: Original Soft Gray Caption Tray — Medium Heading + Thin Small Subheading */}
      <div className="px-3 pb-3 pt-3">
        <h3 className="text-[15px] font-medium leading-[1.25] tracking-[-0.02em] text-[#141416]">
          Reverse-engineer AI citations
        </h3>
        <p className="mt-1 text-[12px] font-light leading-[1.5] text-black/45">
          Expose every exact Reddit thread and comparison page ChatGPT,
          Perplexity, and Gemini read before recommending competitors.
        </p>
      </div>
    </article>
  );
}
