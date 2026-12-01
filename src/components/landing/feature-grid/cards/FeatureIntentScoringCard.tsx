"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  RedditIcon,
  PerplexityIcon,
} from "@/components/landing/hero/AiEngineIcons";

const STACKED_ALERTS = [
  {
    title: "3 High-Intent Buyers",
    time: "14m ago",
    summary:
      "Founders switching from Ahrefs & Buffer on Ask HN, r/SaaS, and X — stealth drafts queued.",
  },
  {
    title: "Competitor Churn Alert",
    time: "28m ago",
    summary:
      "r/indiehackers thread asking for GummySearch alternatives; 96% buying intent verified.",
  },
  {
    title: "New AI Citation Gap",
    time: "41m ago",
    summary:
      "Perplexity Sonar cited 2 unlocked Reddit threads mentioning competitors without your brand.",
  },
];

export function FeatureIntentScoringCard() {
  const [stackHovered, setStackHovered] = useState(false);
  const [stackIdx, setStackIdx] = useState(0);

  const activeAlert = STACKED_ALERTS[stackIdx];

  return (
    <article className="group flex flex-col justify-between rounded-[20px] bg-[#e4e5e9] p-1 transition-colors duration-200 hover:bg-[#d6d8df]">
      {/* TOP: Pure White Stage — Apple iOS Notification Summary & 3D Stacked Deck */}
      <div className="relative flex h-[244px] flex-col justify-center gap-2 overflow-hidden rounded-[16px] bg-white px-4 py-3">
        {/* TOP NOTIFICATION TILE: Plush Borderless iOS Card with Official 3D Reddit Icon */}
        <div className="flex items-start gap-2.5 rounded-[15px] bg-[#eceef2] px-3 py-2">
          <RedditIcon className="mt-0.5 h-7 w-7 shrink-0" />
          <div className="min-w-0 flex-1">
            <div className="flex items-baseline justify-between gap-2">
              <span className="truncate text-[11px] font-medium tracking-[-0.01em] text-[#141416]">
                r/SaaS · Buyer Signal
              </span>
              <span className="shrink-0 text-[9.5px] font-normal text-black/35">
                6m ago
              </span>
            </div>
            <p className="mt-0.5 line-clamp-2 text-[10.2px] font-normal leading-[1.35] text-black/65">
              ↳ Buffer wants $120/mo; asking for an AI scheduler with API.
            </p>
          </div>
        </div>

        {/* MIDDLE 3D STACKED NOTIFICATION DECK (Real Layered Cards Peeking Underneath!) */}
        <div
          className="relative pb-[10px]"
          onMouseEnter={() => setStackHovered(true)}
          onMouseLeave={() => setStackHovered(false)}
        >
          {/* Back Stacked Layer #2 */}
          <motion.div
            aria-hidden="true"
            animate={{ y: stackHovered ? 4 : 0 }}
            transition={{ type: "spring", stiffness: 360, damping: 28 }}
            className="pointer-events-none absolute inset-x-[14px] bottom-0 h-[26px] rounded-b-[14px] bg-[#d4d8e0]"
          />
          {/* Middle Stacked Layer #1 */}
          <motion.div
            aria-hidden="true"
            animate={{ y: stackHovered ? 2 : 0 }}
            transition={{ type: "spring", stiffness: 360, damping: 28 }}
            className="pointer-events-none absolute inset-x-[7px] bottom-[5px] h-[28px] rounded-b-[14px] bg-[#dfe2e9]"
          />

          {/* Front Interactive Stacked Card (Click to cycle through the 3 stacked buyer alerts) */}
          <button
            type="button"
            onClick={() =>
              setStackIdx((prev) => (prev + 1) % STACKED_ALERTS.length)
            }
            title="Click to cycle stacked buyer alerts"
            className="relative z-10 flex w-full items-start gap-2.5 rounded-[15px] bg-[#eceef2] px-3 py-2.5 text-left transition-colors hover:bg-[#e7e9ef]"
          >
            <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-[8px] bg-[#141416] text-white shadow-sm">
              <PerplexityIcon className="h-3.5 w-3.5" />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex items-baseline justify-between gap-2">
                <span className="truncate text-[11px] font-medium tracking-[-0.01em] text-[#141416]">
                  {activeAlert.title}
                </span>
                <span className="shrink-0 text-[9.5px] font-normal text-black/35">
                  {activeAlert.time}
                </span>
              </div>
              <p className="mt-0.5 line-clamp-2 text-[10.2px] font-normal leading-[1.38] text-black/70">
                ↳ {activeAlert.summary}
              </p>
            </div>
          </button>
        </div>

        {/* BOTTOM NOTIFICATION TILE: Founder Avatar with Overlapped Green Verified Badge */}
        <div className="flex items-start gap-2.5 rounded-[15px] bg-[#eceef2] px-3 py-2">
          <div className="relative mt-0.5 shrink-0">
            <div className="h-7 w-7 overflow-hidden rounded-full bg-white">
              <img
                src="/images/founder-vikas.jpg"
                alt="Vikas Yadav"
                className="h-full w-full object-cover"
              />
            </div>
            {/* Authentic iMessage-style Tiny Green Status Badge Overlapped at Bottom-Right */}
            <span className="absolute -bottom-0.5 -right-0.5 grid h-3.5 w-3.5 place-items-center rounded-full border-[1.5px] border-[#eceef2] bg-[#22c55e] text-white">
              <svg
                viewBox="0 0 12 12"
                fill="none"
                className="h-2 w-2"
                aria-hidden="true"
              >
                <path
                  d="M2.5 6.2L4.8 8.5L9.5 3.8"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-baseline justify-between gap-2">
              <span className="truncate text-[11px] font-medium tracking-[-0.01em] text-[#141416]">
                Vikas Yadav
              </span>
              <span className="shrink-0 text-[9.5px] font-normal text-black/35">
                1h ago
              </span>
            </div>
            <p className="mt-0.5 truncate text-[10.2px] font-normal leading-[1.35] text-black/65">
              ↳ Stealth reply live in r/bigseo · 0 links, AutoMod safe.
            </p>
          </div>
        </div>
      </div>

      {/* BOTTOM: Original Soft Gray Caption Tray — Medium Heading + Thin Small Subheading */}
      <div className="px-3 pb-3 pt-3">
        <h3 className="text-[15px] font-medium leading-[1.25] tracking-[-0.02em] text-[#141416]">
          Meaning, not keyword noise
        </h3>
        <p className="mt-1 text-[12px] font-light leading-[1.5] text-black/45">
          High-intent Reddit, X, and Hacker News buyers land in a calm summary
          stack—filtering out 90% of irrelevant chatter.
        </p>
      </div>
    </article>
  );
}
