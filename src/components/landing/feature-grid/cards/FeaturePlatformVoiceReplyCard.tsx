"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

const TONES = [
  {
    id: "nolink",
    label: "No-link",
    part1: "Self-hosting with ",
    hl1: "native MCP",
    part2: " and ",
    hl2: "open API",
    part3: " cut our Buffer spend to $0 across 12 channels.",
    tip: "0 external links · matches r/SaaS peer tone & AutoMod rules…",
  },
  {
    id: "founder",
    label: "Founder",
    part1: "We hit the same wall after ",
    hl1: "GummySearch",
    part2: ", so we built ",
    hl2: "intent scoring",
    part3: " for Perplexity-cited threads.",
    tip: "Disclosed builder angle · zero promo flags detected…",
  },
  {
    id: "concise",
    label: "Concise",
    part1: "Switched to Docker-hosted ",
    hl1: "Postiz + n8n",
    part2: " for ",
    hl2: "API control",
    part3: " without per-seat pricing ceilings.",
    tip: "Short technical benchmark · highest upvote survival rate…",
  },
] as const;

export function FeaturePlatformVoiceReplyCard() {
  const [toneIdx, setToneIdx] = useState(0);
  const [copied, setCopied] = useState(false);
  const active = TONES[toneIdx];

  const handleCopy = () => {
    setCopied(true);
    setTimeout(() => setCopied(false), 1400);
  };

  return (
    <article className="group flex flex-col justify-between rounded-[20px] bg-[#e4e5e9] p-1 transition-colors duration-200 hover:bg-[#d6d8df]">
      {/* TOP: Pure White Stage — Apple Double-Rim iPhone + Clean Thin Glassmorphic Rule Card */}
      <div className="relative h-[244px] overflow-hidden rounded-[16px] bg-white px-5 pt-3.5">
        <div
          className="h-full w-full"
          style={{
            WebkitMaskImage:
              "linear-gradient(180deg, #000 76%, rgba(0,0,0,0.52) 92%, transparent 100%)",
            maskImage:
              "linear-gradient(180deg, #000 76%, rgba(0,0,0,0.52) 92%, transparent 100%)",
          }}
        >
          {/* Clean Apple Double-Rim iPhone Shell */}
          <div className="mx-auto h-full max-w-[248px] rounded-t-[28px] border-x border-t border-black/15 bg-[#f2f3f6] p-[4px] pb-0">
            <div className="h-full w-full rounded-t-[24px] border-x border-t border-black/[0.06] bg-white px-3.5 pt-2.5">
              {/* iOS Status Bar */}
              <div className="flex items-center justify-between px-1 text-[8.5px] font-medium text-[#141416]/75">
                <span className="tabular-nums">9:41</span>
                <span className="h-[10px] w-[42px] rounded-full bg-[#141416]/[0.08]" />
                <div className="flex items-center gap-1">
                  <span className="h-[5px] w-[8px] rounded-[1.5px] bg-[#141416]/50" />
                  <span className="h-[6px] w-[11px] rounded-[2px] border border-[#141416]/40 p-[1px]">
                    <span className="block h-full w-3/4 rounded-[1px] bg-[#10b981]" />
                  </span>
                </div>
              </div>

              {/* App Header + Top Tone Toggle */}
              <div className="mt-2.5 flex items-center justify-between gap-2">
                <span className="text-[11px] font-medium tracking-[-0.01em] text-[#141416]">
                  Reply Writer
                </span>
                <div className="flex items-center rounded-[7px] bg-[#eff1f5] p-[2px]">
                  {TONES.map((t, idx) => {
                    const selected = idx === toneIdx;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setToneIdx(idx)}
                        className={`relative rounded-[5px] px-1.5 py-[2px] text-[8.5px] transition-colors ${
                          selected
                            ? "font-medium text-[#141416]"
                            : "font-normal text-black/45 hover:text-[#141416]"
                        }`}
                      >
                        {selected && (
                          <motion.span
                            layoutId="feature-card4-phone-tone"
                            transition={{
                              type: "spring",
                              stiffness: 420,
                              damping: 32,
                            }}
                            className="pointer-events-none absolute inset-0 rounded-[5px] bg-white"
                            style={{
                              boxShadow: "0 1px 2px rgba(0,0,0,0.08)",
                            }}
                          />
                        )}
                        <span className="relative z-10">{t.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Editorial Highlighted Draft Copy */}
              <AnimatePresence mode="wait">
                <motion.p
                  key={active.id}
                  initial={{ opacity: 0, y: 2 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -2 }}
                  transition={{ duration: 0.18 }}
                  className="mt-2.5 text-[10.2px] font-normal leading-[1.48] text-black/75"
                >
                  {active.part1}
                  <span className="rounded-[3px] bg-[#eef2ff] px-1 py-[0.5px] font-medium text-[#4f46e5]">
                    {active.hl1}
                  </span>
                  {active.part2}
                  <span className="rounded-[3px] bg-[#e0f7fa] px-1 py-[0.5px] font-medium text-[#0e7490]">
                    {active.hl2}
                  </span>
                  {active.part3}
                </motion.p>
              </AnimatePresence>

              {/* Thin Glassmorphic AutoMod Card (Clean Frosted Tint + Subtle Thin Glass Border — No Spinning Beam) */}
              <div
                className="relative mt-3 overflow-hidden rounded-[12px] p-2.5 backdrop-blur-md"
                style={{
                  background:
                    "linear-gradient(135deg, rgba(238,242,255,0.72) 0%, rgba(255,255,255,0.82) 48%, rgba(255,241,235,0.72) 100%)",
                  border: "1px solid rgba(255, 255, 255, 0.9)",
                  boxShadow:
                    "0 0 0 1px rgba(15, 23, 42, 0.07), 0 6px 16px -8px rgba(79, 70, 229, 0.16), inset 0 1px 0 rgba(255, 255, 255, 0.95)",
                }}
              >
                <div className="flex items-center gap-1.5">
                  <svg
                    viewBox="0 0 16 16"
                    className="h-3 w-3 shrink-0"
                    aria-hidden="true"
                  >
                    <defs>
                      <linearGradient
                        id="ai-spark-card4"
                        x1="0"
                        y1="0"
                        x2="16"
                        y2="16"
                      >
                        <stop offset="0%" stopColor="#6366f1" />
                        <stop offset="100%" stopColor="#E85D26" />
                      </linearGradient>
                    </defs>
                    <path
                      fill="url(#ai-spark-card4)"
                      d="M8 1C8.6 4.8 11.2 7.4 15 8C11.2 8.6 8.6 11.2 8 15C7.4 11.2 4.8 8.6 1 8C4.8 7.4 7.4 4.8 8 1Z"
                    />
                  </svg>
                  <span className="text-[9.5px] font-medium text-[#141416]">
                    AutoMod Verified
                  </span>
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="ml-auto rounded-[5px] bg-white/85 px-1.5 py-[1px] font-mono text-[8px] font-medium text-[#141416] shadow-[inset_0_0_0_1px_rgba(0,0,0,0.06)] transition-colors hover:bg-[#dcfce7] hover:text-[#15803d]"
                  >
                    {copied ? "Copied ✓" : "Copy"}
                  </button>
                </div>
                <p className="mt-1 line-clamp-2 text-[9px] font-normal leading-[1.4] text-black/55">
                  {active.tip}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* BOTTOM: Original Soft Gray Caption Tray — Medium Heading + Thin Small Subheading */}
      <div className="px-3 pb-3 pt-3">
        <h3 className="text-[15px] font-medium leading-[1.25] tracking-[-0.02em] text-[#141416]">
          Anti-ban replies in your voice
        </h3>
        <p className="mt-1 text-[12px] font-light leading-[1.5] text-black/45">
          Drafts value-first comments checked against each subreddit’s rules so
          mods approve them and AI crawlers index your brand.
        </p>
      </div>
    </article>
  );
}
