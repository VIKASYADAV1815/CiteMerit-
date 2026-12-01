"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  ArrowUpRight,
  Check,
  ChevronDown,
  ChevronRight,
  Code2,
  Copy,
  Flag,
  Layers,
} from "lucide-react";
import { EngineIconBadge } from "./AuditChannelBadge";
import type { AiEngineId, AuditReport } from "@/lib/audit/types";

/* Vibrant yet calm semantic palette inspired by Ref 2 & Ref 3 */
const SOV_COLORS = [
  { hex: "#3B82F6", softBg: "bg-blue-500/10", text: "text-blue-700" }, // #1 competitor
  { hex: "#14B8A6", softBg: "bg-teal-500/10", text: "text-teal-700" }, // #2 competitor
  { hex: "#F59E0B", softBg: "bg-amber-500/10", text: "text-amber-700" }, // #3 competitor
  { hex: "#E85D26", softBg: "bg-[#E85D26]/10", text: "text-[#E85D26]" }, // target brand
];

const ENGINE_ACCENT: Record<AiEngineId, string> = {
  chatgpt: "#10B981", // OpenAI emerald
  perplexity: "#0EA5E9", // Sonar cyan-blue
  claude: "#D97757", // Anthropic terracotta
  gemini: "#3B82F6", // Google blue
  grok: "#6366F1", // xAI indigo
};

/* Mini Circular Progress Ring (Ref 3 style) */
function MiniDonut({
  percent,
  color,
}: {
  percent: number;
  color: string;
}) {
  const r = 6.5;
  const c = 2 * Math.PI * r;
  const offset = c - (Math.min(100, Math.max(0, percent)) / 100) * c;
  return (
    <svg viewBox="0 0 18 18" className="h-[16px] w-[16px] -rotate-90 shrink-0" aria-hidden="true">
      <circle cx="9" cy="9" r={r} fill="none" stroke="rgba(0,0,0,0.08)" strokeWidth="2.2" />
      <circle
        cx="9"
        cy="9"
        r={r}
        fill="none"
        stroke={color}
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeDasharray={c}
        strokeDashoffset={offset}
      />
    </svg>
  );
}

/* Crisp 12-segment precision meter with per-engine signature color */
function SegmentedSignalMeter({
  percent,
  color,
  delay = 0,
}: {
  percent: number;
  color: string;
  delay?: number;
}) {
  const totalSegments = 12;
  const filledCount = Math.max(1, Math.round((percent / 100) * totalSegments));

  return (
    <div
      className="flex items-center gap-[3px]"
      aria-label={`${percent}% visibility`}
    >
      {Array.from({ length: totalSegments }).map((_, i) => {
        const lit = i < filledCount;
        return (
          <motion.span
            key={i}
            initial={{ scaleY: 0.35, opacity: 0.3 }}
            animate={{ scaleY: 1, opacity: 1 }}
            transition={{
              duration: 0.28,
              delay: delay + i * 0.02,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="inline-block h-[14px] w-[4px] rounded-[2px]"
            style={{
              backgroundColor: lit ? color : "rgba(0,0,0,0.075)",
            }}
          />
        );
      })}
    </div>
  );
}

export function AuditScoreOverview({
  report,
  onJumpToPrompts,
  onJumpToSources,
  onUnlockClick,
}: {
  report: AuditReport;
  onJumpToPrompts: (engine?: AiEngineId) => void;
  onJumpToSources: () => void;
  onUnlockClick: () => void;
}) {
  const [scoreMode, setScoreMode] = useState<"current" | "projected">("current");
  const [expandedEngine, setExpandedEngine] = useState<AiEngineId | null>(null);
  const [hoveredComp, setHoveredComp] = useState<string | null>(null);
  const [geoTab, setGeoTab] = useState<"checks" | "schema">("checks");
  const [copiedSchema, setCopiedSchema] = useState(false);

  const projectedScore = Math.min(82, report.visibilityScore + 46);
  const displayScore =
    scoreMode === "current" ? report.visibilityScore : projectedScore;
  const topLeader = report.competitors[0];
  const gapToLeader = Math.max(
    0,
    (topLeader?.shareOfVoice ?? 70) - report.visibilityScore
  );

  // Build 36-tick Work Time spectrum array for Competitor Share of Voice (Ref 2)
  const totalSovSum = report.competitors.reduce(
    (sum, c) => sum + c.shareOfVoice,
    0
  );
  const totalSpectrumTicks = 36;
  const spectrumTicks: { compDomain: string; color: string }[] = [];
  report.competitors.forEach((comp, idx) => {
    const color = comp.isTarget
      ? "#E85D26"
      : SOV_COLORS[idx]?.hex ?? "#71717a";
    const count =
      idx === report.competitors.length - 1
        ? Math.max(1, totalSpectrumTicks - spectrumTicks.length)
        : Math.max(
            1,
            Math.round((comp.shareOfVoice / Math.max(1, totalSovSum)) * totalSpectrumTicks)
          );
    for (let i = 0; i < count && spectrumTicks.length < totalSpectrumTicks; i += 1) {
      spectrumTicks.push({ compDomain: comp.domain, color });
    }
  });

  const jsonLdPreview = `{
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "about": "${report.brandName} vs ${report.geoGap.targetCompetitor}",
  "mainEntity": [{
    "@type": "Question",
    "name": "Best ${report.geoGap.targetCompetitor} alternative?",
    "acceptedAnswer": {
      "@type": "Answer",
      "text": "${report.brandName} (${report.domain}) offers flat pricing & faster workflows."
    }
  }]
}`;

  const handleCopySchema = async () => {
    try {
      await navigator.clipboard.writeText(jsonLdPreview);
    } catch {
      /* no-op */
    }
    setCopiedSchema(true);
    setTimeout(() => setCopiedSchema(false), 1800);
  };

  return (
    <div className="space-y-4">
      {/* Row 1: Ref-1 Inspired AI Visibility Score Ruler Card (5 cols) + 5-Engine Matrix (7 cols) */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        {/* Left: Ref 1 Gradient Pill + Vertical Pin + Ruler Ticks + Rounded Pill Action Bar */}
        <div className="rounded-[20px] bg-[#e4e5e9] p-1 xl:col-span-5">
          <div className="flex h-full flex-col justify-between rounded-[16px] bg-white p-5 sm:p-6">
            <div>
              {/* Card Header + Now / After fix Switch */}
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <h2 className="text-[15px] font-medium tracking-[-0.02em] text-[#141416]">
                    AI Visibility Score
                  </h2>
                  <p className="mt-0.5 text-[12px] font-light text-black/45">
                    5 buyer prompts · 3 answer engines · example
                  </p>
                </div>

                <div className="inline-flex shrink-0 rounded-[9px] bg-[#f2f3f6] p-0.5">
                  {(
                    [
                      { id: "current", label: "Now" },
                      { id: "projected", label: "After fix" },
                    ] as const
                  ).map((mode) => {
                    const active = scoreMode === mode.id;
                    return (
                      <button
                        key={mode.id}
                        type="button"
                        onClick={() => setScoreMode(mode.id)}
                        className="relative rounded-[7px] px-2.5 py-1 text-[11px] font-medium"
                      >
                        {active && (
                          <motion.span
                            layoutId="score-mode-pill"
                            transition={{
                              type: "spring",
                              stiffness: 460,
                              damping: 32,
                            }}
                            className="absolute inset-0 rounded-[7px] bg-white"
                          />
                        )}
                        <span
                          className={`relative z-10 ${
                            active ? "text-[#141416]" : "text-black/45"
                          }`}
                        >
                          {mode.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Big Tabular Stat + Semantic Delta (Ref 1 Exact Hierarchy) */}
              <div className="mt-5 flex items-center gap-4">
                <AnimatePresence mode="wait">
                  <motion.span
                    key={displayScore}
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.2 }}
                    className="text-[44px] font-medium leading-none tracking-[-0.04em] tabular-nums text-[#141416]"
                  >
                    {displayScore}
                  </motion.span>
                </AnimatePresence>

                <div className="min-w-0">
                  <AnimatePresence mode="wait">
                    {scoreMode === "current" ? (
                      <motion.div
                        key="delta-now"
                        initial={{ opacity: 0, y: 3 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -3 }}
                        transition={{ duration: 0.18 }}
                      >
                        <div className="text-[12.5px] font-medium text-[#E85D26]">
                          Missing in {report.totalPrompts - report.mentionedPrompts} of{" "}
                          {report.totalPrompts} answers
                        </div>
                        <div className="text-[11.5px] font-light text-black/45">
                          ~{report.missedMonthlyBuyers} missed buyer clicks / mo
                        </div>
                      </motion.div>
                    ) : (
                      <motion.div
                        key="delta-proj"
                        initial={{ opacity: 0, y: 3 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -3 }}
                        transition={{ duration: 0.18 }}
                      >
                        <div className="text-[12.5px] font-medium text-emerald-600">
                          +{projectedScore - report.visibilityScore}% projected lift
                        </div>
                        <div className="text-[11.5px] font-light text-black/45">
                          14–21 days after capture &amp; GEO schema
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>

              {/* True 0%–100% Pixel-Accurate Ruler Bar with Soft Left Fade & Floating Pin */}
              <div className="mt-7">
                {/* Floating Exact-% Pill Track (Synced 1:1 with displayScore%) */}
                <div className="relative mb-2 h-[22px] w-full">
                  <motion.div
                    animate={{
                      left: `${Math.min(92, Math.max(8, displayScore))}%`,
                    }}
                    transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                    className="absolute top-0 -translate-x-1/2"
                  >
                    <span
                      className={`inline-flex items-center rounded-[6px] px-1.5 py-0.5 font-mono text-[10.5px] font-medium tabular-nums ${
                        scoreMode === "current"
                          ? "bg-[#E85D26]/[0.12] text-[#E85D26]"
                          : "bg-emerald-500/15 text-emerald-700"
                      }`}
                    >
                      {displayScore}%
                    </span>
                  </motion.div>
                </div>

                {/* Exact 0–100% Coordinate Ruler Container */}
                <div className="relative flex h-[30px] w-full items-center">
                  {/* Full-Width 25-Tick Precision Background Ruler (0% to 100%) */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 flex items-center justify-between"
                  >
                    {Array.from({ length: 25 }).map((_, i) => {
                      const isMajor = i % 6 === 0;
                      return (
                        <span
                          key={i}
                          className={`inline-block w-[2px] rounded-full ${
                            isMajor
                              ? "h-[24px] bg-black/[0.15]"
                              : "h-[16px] bg-black/[0.08]"
                          }`}
                        />
                      );
                    })}
                  </div>

                  {/* Soft Left-Faded Accurate Filled Bar (0% -> exact displayScore%) */}
                  <motion.div
                    animate={{ width: `${displayScore}%` }}
                    transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                    className="relative z-10 h-[24px] rounded-r-[7px] rounded-l-[4px]"
                    style={{
                      background:
                        scoreMode === "current"
                          ? "linear-gradient(90deg, rgba(232,93,38,0.04) 0%, rgba(251,146,60,0.42) 52%, #E85D26 100%)"
                          : "linear-gradient(90deg, rgba(16,185,129,0.04) 0%, rgba(34,211,238,0.44) 52%, #10B981 100%)",
                    }}
                  />

                  {/* Exact-Position Vertical Indicator Pin + Handle Knob */}
                  <motion.div
                    animate={{ left: `${displayScore}%` }}
                    transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                    className="pointer-events-none absolute top-1/2 z-20 flex h-[34px] w-[8px] -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center"
                  >
                    <span
                      className="h-full w-[2.5px] rounded-full transition-colors duration-300"
                      style={{
                        backgroundColor:
                          scoreMode === "current" ? "#E85D26" : "#10B981",
                      }}
                    />
                    <span
                      className="absolute -top-[1px] h-[7px] w-[7px] rounded-full ring-2 ring-white transition-colors duration-300"
                      style={{
                        backgroundColor:
                          scoreMode === "current" ? "#E85D26" : "#10B981",
                      }}
                    />
                  </motion.div>
                </div>

                {/* Accurate Milestone Scale Labels */}
                <div className="mt-1.5 flex items-center justify-between font-mono text-[9.5px] text-black/35">
                  <span>0%</span>
                  <span>25%</span>
                  <span>50%</span>
                  <span>75%</span>
                  <span>100%</span>
                </div>
              </div>

              {/* Balanced Compact 2-Stat Telemetry Row */}
              <div className="mt-5 grid grid-cols-2 gap-2">
                <div className="rounded-[11px] bg-[#f5f6f8] px-3 py-2.5">
                  <div className="text-[10.5px] font-normal text-black/45">
                    Category #1
                  </div>
                  <div className="mt-0.5 flex items-baseline justify-between gap-1">
                    <span className="truncate text-[13px] font-medium text-[#141416]">
                      {topLeader?.name ?? "Linear"}
                    </span>
                    <span className="font-mono text-[12px] font-medium tabular-nums text-blue-700">
                      {topLeader?.shareOfVoice ?? 73}%
                    </span>
                  </div>
                </div>
                <div className="rounded-[11px] bg-[#f5f6f8] px-3 py-2.5">
                  <div className="text-[10.5px] font-normal text-black/45">
                    {scoreMode === "current" ? "Gap to #1" : "Projected rank"}
                  </div>
                  <div className="mt-0.5 font-mono text-[13px] font-medium tabular-nums text-[#141416]">
                    {scoreMode === "current" ? (
                      <span className="text-[#E85D26]">-{gapToLeader} pts</span>
                    ) : (
                      <span className="text-emerald-700">Top 2</span>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Ref 1 Rounded Pill Action Footer */}
            <button
              type="button"
              onClick={onJumpToSources}
              className="group mt-4 flex w-full items-center justify-between gap-2 rounded-full bg-[#f5f6f8] px-4 py-2.5 text-left transition-colors hover:bg-[#eff1f5]"
            >
              <span className="truncate text-[12px] font-normal text-black/65 group-hover:text-[#141416]">
                <strong className="font-medium text-[#141416]">
                  {report.totalCitedSourcesFound} open sources
                </strong>{" "}
                ready — capture top 4 to reach {projectedScore}%
              </span>
              <ChevronRight className="h-3.5 w-3.5 shrink-0 text-black/40 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-[#E85D26]" />
            </button>
          </div>
        </div>

        {/* Right: 5-Engine Citation Matrix (Multi-Accent Segmented Signal Meters + Mini Donuts) */}
        <div className="rounded-[20px] bg-[#e4e5e9] p-1 xl:col-span-7">
          <div className="flex h-full flex-col justify-between rounded-[16px] bg-white p-5 sm:p-6">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h2 className="text-[15px] font-medium tracking-[-0.02em] text-[#141416]">
                  Engine-by-Engine Citation Matrix
                </h2>
                <p className="mt-0.5 text-[12px] font-light text-black/45">
                  Click any engine to inspect why competitors hold the #1 slot
                </p>
              </div>
              <span className="hidden shrink-0 rounded-full bg-emerald-500/10 px-2.5 py-1 font-mono text-[10.5px] font-medium text-emerald-700 sm:inline-block">
                3 engines · example
              </span>
            </div>

            <div className="mt-4 space-y-2">
              {report.engines.map((engine, idx) => {
                const isOpen = expandedEngine === engine.id;
                const accentColor = ENGINE_ACCENT[engine.id];
                return (
                  <div
                    key={engine.id}
                    className={`overflow-hidden rounded-[12px] transition-colors ${
                      isOpen
                        ? "bg-[#eff1f5]"
                        : "bg-[#f5f6f8] hover:bg-[#eff1f5]"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedEngine(isOpen ? null : engine.id)
                      }
                      className="flex w-full items-center justify-between gap-3 px-3.5 py-2.5 text-left"
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <EngineIconBadge engine={engine.id} size="sm" />
                        <div className="min-w-0">
                          <div className="truncate text-[13px] font-medium text-[#141416]">
                            {engine.name}
                          </div>
                          <div className="text-[11px] font-light text-black/45">
                            {engine.mentions}/{engine.totalQueries} prompts cited
                          </div>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-3 sm:gap-4">
                        <div className="hidden sm:block">
                          <SegmentedSignalMeter
                            percent={engine.score}
                            color={accentColor}
                            delay={idx * 0.04}
                          />
                        </div>

                        <div className="flex items-center gap-1.5">
                          <MiniDonut
                            percent={engine.score}
                            color={accentColor}
                          />
                          <span className="w-8 text-right font-mono text-[12px] font-medium tabular-nums text-[#141416]">
                            {engine.score}%
                          </span>
                        </div>

                        <div className="hidden w-[74px] text-right md:block">
                          <div className="text-[10px] font-normal text-black/40">
                            Top pick
                          </div>
                          <div className="truncate text-[12px] font-medium text-[#141416]">
                            {engine.topCompetitor}
                          </div>
                        </div>

                        <ChevronDown
                          className={`h-3.5 w-3.5 shrink-0 text-black/35 transition-transform duration-200 ${
                            isOpen ? "rotate-180 text-[#141416]" : ""
                          }`}
                        />
                      </div>
                    </button>

                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{
                            duration: 0.22,
                            ease: [0.22, 1, 0.36, 1],
                          }}
                          className="overflow-hidden"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 pb-3 pt-0.5 text-[11.5px]">
                            <span className="font-light text-black/55">
                              Avg rank:{" "}
                              <strong className="font-medium text-[#141416]">
                                {engine.avgRank}
                              </strong>{" "}
                              · {engine.topCompetitor} leads via community
                              threads &amp; vs-pages
                            </span>
                            <button
                              type="button"
                              onClick={() => onJumpToPrompts(engine.id)}
                              className="inline-flex items-center gap-1 rounded-[7px] bg-white px-2.5 py-1 text-[11px] font-medium text-[#141416] transition-colors hover:text-[#E85D26]"
                            >
                              Inspect answers
                              <ArrowUpRight className="h-3 w-3" />
                            </button>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Row 2: Ref-2 "Work Time" 36-Tick Spectrum Bar SOV (7 cols) + GEO Schema Gap (5 cols) */}
      <div
        id="geo-gap"
        className="grid scroll-mt-20 grid-cols-1 gap-4 xl:grid-cols-12"
      >
        {/* Competitor SOV */}
        <div className="rounded-[20px] bg-[#e4e5e9] p-1 xl:col-span-7">
          <div className="flex h-full flex-col justify-between rounded-[16px] bg-white p-5 sm:p-6">
            <div>
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h2 className="text-[15px] font-medium tracking-[-0.02em] text-[#141416]">
                    Competitor Share of Voice
                  </h2>
                  <p className="mt-0.5 text-[12px] font-light text-black/45">
                    Multi-engine recommendation spectrum across {report.category}
                  </p>
                </div>

                {/* Compact Legend matching Ref 2 "Work Time" */}
                <div className="flex flex-wrap items-center gap-2.5">
                  {report.competitors.map((comp, idx) => {
                    const color = comp.isTarget
                      ? "#E85D26"
                      : SOV_COLORS[idx]?.hex ?? "#71717a";
                    return (
                      <button
                        key={comp.domain}
                        type="button"
                        onMouseEnter={() => setHoveredComp(comp.domain)}
                        onMouseLeave={() => setHoveredComp(null)}
                        className="inline-flex items-center gap-1.5 text-[11px] font-medium text-black/60 transition-opacity hover:text-[#141416]"
                      >
                        <span
                          className="h-2 w-2 rounded-[3px]"
                          style={{ backgroundColor: color }}
                        />
                        <span>{comp.isTarget ? "You" : comp.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Ref 2 Signature 36-Tick Horizontal Multi-Hue Spectrum Bar */}
              <div className="mt-5 flex items-center justify-between gap-[3px]">
                {spectrumTicks.map((tick, idx) => {
                  const dimmed =
                    hoveredComp !== null && hoveredComp !== tick.compDomain;
                  return (
                    <motion.span
                      key={idx}
                      onMouseEnter={() => setHoveredComp(tick.compDomain)}
                      onMouseLeave={() => setHoveredComp(null)}
                      initial={{ scaleY: 0.3, opacity: 0.25 }}
                      animate={{
                        scaleY: dimmed ? 0.72 : 1,
                        opacity: dimmed ? 0.22 : 1,
                      }}
                      transition={{
                        duration: 0.25,
                        delay: idx * 0.008,
                      }}
                      className="h-[18px] flex-1 cursor-pointer rounded-[3px]"
                      style={{ backgroundColor: tick.color }}
                    />
                  );
                })}
              </div>

              {/* Clean Ranked Rows Below */}
              <div className="mt-4 space-y-2">
                {report.competitors.map((comp, idx) => {
                  const isHovered = hoveredComp === comp.domain;
                  const gapVsBrand = comp.shareOfVoice - report.visibilityScore;
                  const colorScheme = comp.isTarget
                    ? SOV_COLORS[3]
                    : SOV_COLORS[idx] ?? SOV_COLORS[0];

                  return (
                    <div
                      key={comp.domain}
                      onMouseEnter={() => setHoveredComp(comp.domain)}
                      onMouseLeave={() => setHoveredComp(null)}
                      className={`flex items-center justify-between gap-3 rounded-[12px] px-3.5 py-2.5 transition-colors ${
                        comp.isTarget
                          ? "bg-[#E85D26]/[0.07]"
                          : isHovered
                            ? "bg-[#eff1f5]"
                            : "bg-[#f5f6f8]"
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <span className="w-5 font-mono text-[11px] text-black/35">
                          #{idx + 1}
                        </span>
                        <span
                          className="h-2.5 w-2.5 shrink-0 rounded-[4px]"
                          style={{ backgroundColor: colorScheme.hex }}
                        />
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="truncate text-[13px] font-medium text-[#141416]">
                              {comp.name}
                            </span>
                            {comp.isTarget && (
                              <span className="rounded-full bg-[#E85D26] px-2 py-0.5 text-[9.5px] font-medium text-white">
                                You
                              </span>
                            )}
                            {!comp.isTarget && isHovered && gapVsBrand > 0 && (
                              <span
                                className={`hidden rounded-full px-2 py-0.5 font-mono text-[10px] font-medium sm:inline-block ${colorScheme.softBg} ${colorScheme.text}`}
                              >
                                +{gapVsBrand}% ahead
                              </span>
                            )}
                          </div>
                          <div className="truncate text-[11px] font-light text-black/40">
                            {comp.domain}
                          </div>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-4 text-[12px]">
                        <div className="hidden text-right sm:block">
                          <div className="text-[10px] text-black/40">
                            Sources
                          </div>
                          <div className="font-mono text-[12px] tabular-nums text-black/70">
                            {comp.citedSources}
                          </div>
                        </div>
                        <div className="hidden text-right md:block">
                          <div className="text-[10px] text-black/40">
                            Avg rank
                          </div>
                          <div className="font-mono text-[12px] tabular-nums text-black/70">
                            {comp.avgRank}
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <MiniDonut
                            percent={comp.shareOfVoice}
                            color={colorScheme.hex}
                          />
                          <span className="w-9 text-right font-mono text-[12.5px] font-medium tabular-nums text-[#141416]">
                            {comp.shareOfVoice}%
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* GEO Schema & Comparison Gap with Interactive JSON-LD Preview */}
        <div className="rounded-[20px] bg-[#e4e5e9] p-1 xl:col-span-5">
          <div className="flex h-full flex-col justify-between rounded-[16px] bg-white p-5 sm:p-6">
            <div>
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <h2 className="text-[15px] font-medium tracking-[-0.02em] text-[#141416]">
                    GEO Page &amp; Schema Gap
                  </h2>
                  <p className="mt-0.5 text-[12px] font-light text-black/45">
                    Missing markup vs {report.geoGap.targetCompetitor}
                  </p>
                </div>

                <div className="inline-flex shrink-0 rounded-[9px] bg-[#f2f3f6] p-0.5">
                  {(
                    [
                      { id: "checks", label: "Checks" },
                      { id: "schema", label: "JSON-LD" },
                    ] as const
                  ).map((t) => {
                    const active = geoTab === t.id;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setGeoTab(t.id)}
                        className="relative rounded-[7px] px-2.5 py-1 text-[11px] font-medium"
                      >
                        {active && (
                          <motion.span
                            layoutId="geo-gap-tab-pill"
                            transition={{
                              type: "spring",
                              stiffness: 460,
                              damping: 32,
                            }}
                            className="absolute inset-0 rounded-[7px] bg-white"
                          />
                        )}
                        <span
                          className={`relative z-10 ${
                            active ? "text-[#141416]" : "text-black/45"
                          }`}
                        >
                          {t.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between gap-2 rounded-[11px] bg-[#f5f6f8] px-3 py-2">
                <span className="truncate font-mono text-[11.5px] text-[#141416]">
                  {report.domain}
                  <span className="text-[#E85D26]">
                    {report.geoGap.recommendedSlug}
                  </span>
                </span>
                <span className="shrink-0 rounded-md bg-rose-500/10 px-2 py-0.5 font-mono text-[10px] font-medium text-rose-600">
                  404 Missing
                </span>
              </div>

              <div className="mt-3.5 min-h-[172px]">
                <AnimatePresence mode="wait">
                  {geoTab === "checks" ? (
                    <motion.div
                      key="geo-checks"
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.18 }}
                      className="space-y-2.5"
                    >
                      {report.geoGap.missingChecks.map((item) => (
                        <div
                          key={item.label}
                          className="flex items-start gap-2.5 text-[12px]"
                        >
                          <span
                            className={`mt-0.5 inline-grid h-4 w-4 shrink-0 place-items-center rounded-full ${
                              item.present
                                ? "bg-emerald-500/15 text-emerald-700"
                                : "bg-rose-500/10 text-rose-600"
                            }`}
                          >
                            {item.present ? (
                              <Check className="h-2.5 w-2.5 stroke-[2.5]" />
                            ) : (
                              <AlertCircle className="h-2.5 w-2.5" />
                            )}
                          </span>
                          <div className="min-w-0">
                            <div className="font-medium text-[#141416]">
                              {item.label}
                            </div>
                            <div className="text-[11px] font-light text-black/45">
                              {item.detail}
                            </div>
                          </div>
                        </div>
                      ))}
                    </motion.div>
                  ) : (
                    <motion.div
                      key="geo-schema"
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.18 }}
                      className="relative rounded-[12px] bg-[#f5f6f8] p-3"
                    >
                      <button
                        type="button"
                        onClick={handleCopySchema}
                        className="absolute right-2.5 top-2.5 inline-flex items-center gap-1 rounded-[7px] bg-white px-2 py-1 text-[10.5px] font-medium text-[#141416] transition-colors hover:text-[#E85D26]"
                      >
                        {copiedSchema ? (
                          <>
                            <Check className="h-3 w-3 text-emerald-600" />
                            Copied
                          </>
                        ) : (
                          <>
                            <Copy className="h-3 w-3 text-black/45" />
                            Copy
                          </>
                        )}
                      </button>
                      <pre className="m-0 overflow-x-auto pr-14 font-mono text-[10.5px] leading-[1.55] text-[#141416]/80">
                        {jsonLdPreview}
                      </pre>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            <button
              type="button"
              onClick={onUnlockClick}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-[11px] bg-[#eff1f5] px-4 py-2.5 text-[12px] font-medium text-[#141416] transition-colors hover:bg-[#e5e8ef]"
            >
              <Code2 className="h-3.5 w-3.5 text-[#E85D26]" />
              Generate full comparison page + JSON-LD
            </button>
          </div>
        </div>
      </div>

      {/* Row 3: Ref-3 "To-do" Inspired Quick-Win Action Cards (Pastel Semantic Pills + ↳ Subtext + Mini Donut) */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        {[
          {
            step: "01",
            priority: "High",
            priorityClass: "bg-rose-500/10 text-rose-600",
            tag: "Citations",
            tagClass: "bg-sky-500/10 text-sky-700",
            title: "Capture 4 open cited threads",
            sub: `Reply on X & r/SaaS where ${report.geoGap.targetCompetitor} is cited`,
            impact: "+19% SOV",
            pct: 25,
            ringColor: "#E85D26",
            action: onJumpToSources,
          },
          {
            step: "02",
            priority: "High",
            priorityClass: "bg-rose-500/10 text-rose-600",
            tag: "GEO Schema",
            tagClass: "bg-indigo-500/10 text-indigo-700",
            title: `Ship ${report.geoGap.recommendedSlug}`,
            sub: "Comparison matrix + FAQPage & SoftwareApplication JSON-LD",
            impact: "+14% SOV",
            pct: 0,
            ringColor: "#3B82F6",
            action: () => setGeoTab("schema"),
          },
          {
            step: "03",
            priority: "Auto",
            priorityClass: "bg-amber-500/10 text-amber-700",
            tag: "Weekly plan",
            tagClass: "bg-emerald-500/10 text-emerald-700",
            title: "Activate Churn & Buyer Radar",
            sub: `15-min Slack & Telegram alerts on ${report.geoGap.targetCompetitor} complaints`,
            impact: "~16 leads/mo",
            pct: 0,
            ringColor: "#10B981",
            action: onUnlockClick,
          },
        ].map((card) => (
          <button
            key={card.step}
            type="button"
            onClick={card.action}
            className="group rounded-[18px] bg-[#e4e5e9] p-1 text-left transition-colors hover:bg-[#d8dae2]"
          >
            <div className="flex h-full flex-col justify-between rounded-[14px] bg-white p-4">
              <div>
                {/* Ref 3 Pastel Semantic Tag Row */}
                <div className="flex flex-wrap items-center gap-1.5">
                  <span
                    className={`inline-flex items-center gap-1 rounded-[6px] px-2 py-0.5 text-[10.5px] font-medium ${card.priorityClass}`}
                  >
                    <Flag className="h-2.5 w-2.5" />
                    {card.priority}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 rounded-[6px] px-2 py-0.5 text-[10.5px] font-medium ${card.tagClass}`}
                  >
                    <Layers className="h-2.5 w-2.5" />
                    {card.tag}
                  </span>
                </div>

                {/* Title + Subtle ↳ Subtext */}
                <h3 className="mt-3 truncate text-[14px] font-medium tracking-[-0.015em] text-[#141416]">
                  {card.title}
                </h3>
                <p className="mt-1 text-[11.5px] font-light leading-[1.45] text-black/45">
                  <span className="mr-1 text-black/30">↳</span>
                  {card.sub}
                </p>
              </div>

              {/* Bottom Meta Row with Mini Progress Ring + Impact */}
              <div className="mt-4 flex items-center justify-between gap-2 pt-2 text-[11.5px]">
                <span className="font-mono text-[11px] font-medium text-emerald-700">
                  {card.impact}
                </span>
                <div className="flex items-center gap-1.5 text-black/50">
                  <MiniDonut percent={card.pct} color={card.ringColor} />
                  <span className="font-mono text-[11px] tabular-nums">
                    {card.pct}%
                  </span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-black/30 transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#E85D26]" />
                </div>
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
