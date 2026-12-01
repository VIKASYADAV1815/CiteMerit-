"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { RimButton } from "@/components/ui/rim-button/rim-button";
import {
  OpenAiIcon,
  PerplexityIcon,
  ClaudeIcon,
  GeminiIcon,
  RedditIcon,
  XIcon,
} from "@/components/landing/hero/AiEngineIcons";
import {
  CITATION_FLOW_SCENARIOS,
  type CitationFlowScenario,
} from "./citationFlowData";
import { BlueprintBackdrop } from "./BlueprintBackdrop";
import {
  VerticalCircuitTrace,
  RightBranchTrace,
} from "./FlowCircuitTraces";
import {
  HardwareScrews,
  MagneticHousing,
  METALLIC_PLATE_STYLE,
} from "./HardwarePrimitives";

function EngineLogo({
  id,
  className = "h-3.5 w-3.5",
}: {
  id: CitationFlowScenario["id"];
  className?: string;
}) {
  if (id === "chatgpt") return <OpenAiIcon className={className} />;
  if (id === "perplexity") return <PerplexityIcon className={className} />;
  if (id === "claude") return <ClaudeIcon className={className} />;
  return <GeminiIcon className={className} />;
}

function SourceIcon({ kind }: { kind: CitationFlowScenario["sourceKind"] }) {
  if (kind === "reddit") {
    return <RedditIcon className="h-[18px] w-[18px]" />;
  }
  if (kind === "comparison") {
    return (
      <svg
        viewBox="0 0 16 16"
        fill="none"
        className="h-[14px] w-[14px] text-[#E85D26]"
        aria-hidden="true"
      >
        <rect
          x="2.2"
          y="2.2"
          width="11.6"
          height="11.6"
          rx="2"
          stroke="currentColor"
          strokeWidth="1.35"
        />
        <path
          d="M5 6h6M5 8.5h4.2M5 11h2.8"
          stroke="currentColor"
          strokeWidth="1.3"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  if (kind === "hn") {
    return (
      <span className="font-mono text-[12px] font-bold leading-none text-[#E85D26]">
        Y
      </span>
    );
  }
  return <XIcon className="h-[12.5px] w-[12.5px] text-[#141416]" />;
}

export function VisibilityGap() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [copied, setCopied] = useState(false);

  const scenario = CITATION_FLOW_SCENARIOS[activeIndex];

  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % CITATION_FLOW_SCENARIOS.length);
    }, 4600);
    return () => clearInterval(timer);
  }, [isPaused]);

  const handleSelectEngine = (idx: number) => {
    setActiveIndex(idx);
    setIsPaused(true);
    setCopied(false);
  };

  const handleCopyReply = () => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(scenario.fullReplyText).catch(() => {});
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <section
      id="visibility-gap"
      className="relative scroll-mt-16 overflow-hidden bg-[#ededed] px-4 py-16 sm:px-6"
    >
      {/* Clear Product-Value Section Header */}
      <div className="relative z-10 mx-auto max-w-[560px] text-center">
        <h2 className="m-0 text-[31px] font-medium leading-[1.12] tracking-[-0.03em] text-[#141416]">
          Track AI answers, hijack cited sources, win buyers
        </h2>
        <p className="mt-2 text-[14px] font-normal leading-[1.55] text-black/45">
          CiteSniper audits ChatGPT, Perplexity, Claude, and Gemini—then turns
          cited Reddit threads, Hacker News &amp; X buyer posts, and missing
          comparison pages into ready-to-ship wins.
        </p>

        {/* Minimal Engine Selector Strip */}
        <div className="mt-5 inline-flex flex-wrap items-center justify-center gap-1 rounded-[9px] bg-black/[0.045] p-1">
          {CITATION_FLOW_SCENARIOS.map((item, idx) => {
            const active = idx === activeIndex;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectEngine(idx)}
                className={`relative inline-flex items-center gap-1.5 rounded-[6px] px-2.5 py-1 text-[11.5px] font-normal transition-colors ${
                  active
                    ? "text-[#141416]"
                    : "text-black/50 hover:text-[#141416]"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="citation-flow-tab"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    className="pointer-events-none absolute inset-0 rounded-[6px] bg-white"
                    style={{
                      boxShadow: "0 1px 4px rgba(0,0,0,0.06)",
                    }}
                  />
                )}
                <span className="relative z-10 inline-flex items-center gap-1.5">
                  <EngineLogo id={item.id} className="h-3 w-3" />
                  <span>{item.engineName}</span>
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* =====================================================================
          COMPACT ARCHITECTURAL BLUEPRINT FLOW STAGE (max-w-[1000px])
          - Tighter scaled-down proportions for crisp precision
          - Closer textured backdrop with symmetric clearance & ZERO overlap
          - Razor-thin white-headed comet beams with curve-slow physics
         ===================================================================== */}
      <div
        className="relative mx-auto mt-8 max-w-[1000px] pt-4 pb-8 lg:pb-[168px]"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
      >
        {/* LAYER 0: Closer Textured & Softly Faded Architectural Backdrop */}
        <BlueprintBackdrop />

        {/* LAYER 1 & 2: Central Flow Spine + Pixel-Locked Output Branch */}
        <div className="pointer-events-none relative z-20 flex flex-col items-center">
          {/* NODE 1 (METALLIC #1): Compact Machined Engine Chip inside Sharp 0px Magnetic Housing */}
          <MagneticHousing className="pointer-events-auto" maxX={5} maxY={3.5}>
            <button
              type="button"
              onClick={() =>
                handleSelectEngine(
                  (activeIndex + 1) % CITATION_FLOW_SCENARIOS.length
                )
              }
              title="Click to switch AI engine"
              className="relative flex h-[44px] min-w-[116px] items-center justify-center gap-2 rounded-[6px] px-4 text-[#141416] transition-transform active:scale-[0.98]"
              style={METALLIC_PLATE_STYLE}
            >
              <HardwareScrews inset={4} />
              <AnimatePresence mode="wait">
                <motion.span
                  key={scenario.id}
                  initial={{ opacity: 0, y: 3, filter: "blur(3px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  exit={{ opacity: 0, y: -3, filter: "blur(3px)" }}
                  transition={{ duration: 0.25 }}
                  className="inline-flex items-center gap-1.5"
                >
                  <EngineLogo
                    id={scenario.id}
                    className="h-[15px] w-[15px] text-[#141416]"
                  />
                  <span className="font-mono text-[11.5px] font-medium tracking-[-0.01em] text-[#141416]">
                    {scenario.engineName}
                  </span>
                </motion.span>
              </AnimatePresence>
            </button>
          </MagneticHousing>

          {/* Animated Vertical 3-Track Circuit Spine 1 */}
          <VerticalCircuitTrace height={48} delayMs={0} jogSide="right" />

          {/* NODE 2 (METALLIC #2): Compact Machined Citation & Signal Plate inside Sharp 0px Housing */}
          <MagneticHousing
            className="pointer-events-auto w-full max-w-[372px]"
            maxX={6}
            maxY={4.5}
          >
            <div
              className="relative w-full overflow-hidden rounded-[7px] px-5 py-4"
              style={METALLIC_PLATE_STYLE}
            >
              <HardwareScrews inset={6} />

              <AnimatePresence mode="wait">
                <motion.div
                  key={scenario.id}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                  className="px-1 py-0.5"
                >
                  {/* Top Row: Dynamic Channel Icon (Reddit / GEO Page / HN / X) + Status Tag */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="grid h-7 w-7 place-items-center rounded-[5px] bg-white shadow-[inset_0_0_0_1px_rgba(0,0,0,0.08)]">
                        <SourceIcon kind={scenario.sourceKind} />
                      </span>
                      <div className="text-left">
                        <div className="text-[12.5px] font-medium leading-tight text-[#141416]">
                          {scenario.sourceLabel}
                        </div>
                        <div className="text-[10.5px] font-normal text-black/45">
                          {scenario.sourceMeta}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 rounded-[4px] bg-[#fff1eb] px-2 py-0.5 font-mono text-[9.5px] font-medium tracking-[0.04em] text-[#d64a17] shadow-[inset_0_0_0_1px_rgba(232,93,38,0.18)]">
                      <span className="h-1 w-1 rounded-[1px] bg-[#E85D26]" />
                      <span>{scenario.citationRank}</span>
                    </div>
                  </div>

                  {/* Center Prompt */}
                  <div className="my-4 text-left">
                    <div className="font-mono text-[9px] uppercase tracking-[0.07em] text-black/40">
                      {scenario.engineTag}
                    </div>
                    <p className="mt-1 text-[13.5px] font-normal leading-[1.45] tracking-[-0.015em] text-[#141416]">
                      “{scenario.buyerPrompt}”
                    </p>
                  </div>

                  {/* Bottom Spec Metadata Row */}
                  <div className="flex items-end justify-between border-t border-black/[0.07] pt-2.5">
                    <div className="text-left">
                      <div className="text-[10px] font-normal text-black/45">
                        {scenario.domain} · vs {scenario.competitorsCited}
                      </div>
                      <div className="mt-0.5 font-mono text-[11.5px] font-medium tracking-[-0.01em] text-[#141416] tabular-nums">
                        {scenario.citationWeight} · Page 1
                      </div>
                    </div>

                    <div className="text-right">
                      <div className="text-[9.5px] font-normal text-black/45">
                        Est. impact
                      </div>
                      <div className="mt-0.5 font-mono text-[12px] font-medium text-[#E85D26] tabular-nums">
                        {scenario.projectedLift}
                      </div>
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </MagneticHousing>

          {/* Animated Vertical 3-Track Circuit Spine 2 */}
          <VerticalCircuitTrace height={58} delayMs={420} jogSide="left" />

          {/* =====================================================================
              LOWER ROW: Compact Status Pill + Pixel-Locked S-Curve + Action Output Card
             ===================================================================== */}
          <div className="pointer-events-auto relative flex flex-col items-center lg:flex-row lg:items-start">
            {/* NODE 3: Compact Crisp Status Pill */}
            <div
              className="relative z-10 inline-flex h-[38px] items-center gap-2 rounded-[8px] border border-black/[0.09] bg-white px-4 text-[11px] font-normal text-[#141416]"
              style={{
                boxShadow:
                  "0 8px 20px -8px rgba(0, 0, 0, 0.14), 0 2px 5px -1px rgba(0, 0, 0, 0.05), inset 0 1px 0 rgba(255, 255, 255, 1)",
              }}
            >
              <span
                aria-hidden="true"
                className="h-1 w-1 rounded-full bg-black/20"
              />
              <span className="grid h-3.5 w-3.5 place-items-center rounded-[3px] bg-[#eaf8ee] text-[#146c32]">
                <svg
                  viewBox="0 0 14 14"
                  fill="none"
                  className="h-2.5 w-2.5"
                  aria-hidden="true"
                >
                  <path
                    d="M3.2 7.2L5.8 9.8L10.8 4.4"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
              <AnimatePresence mode="wait">
                <motion.span
                  key={scenario.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="whitespace-nowrap font-mono text-[10.5px] tracking-[-0.01em] text-[#141416]"
                >
                  {scenario.ruleCheckLabel}
                </motion.span>
              </AnimatePresence>
              <span
                aria-hidden="true"
                className="h-1 w-1 rounded-full bg-black/20"
              />
            </div>

            {/* PIXEL-LOCKED RIGHT S-CURVE TRACE (Starts y=19 -> Lands y=54) */}
            <div className="pointer-events-none absolute left-full top-0 hidden lg:block xl:hidden">
              <RightBranchTrace width={56} />
            </div>
            <div className="pointer-events-none absolute left-full top-0 hidden xl:block">
              <RightBranchTrace width={104} />
            </div>

            {/* NODE 4: Compact Elevated Action Output Card */}
            <div className="relative z-20 mt-5 w-full max-w-[324px] lg:absolute lg:left-[calc(100%+56px)] lg:top-[-6px] lg:mt-0 lg:w-[296px] xl:left-[calc(100%+104px)] xl:w-[324px]">
              <div
                className="relative rounded-[9px] border border-black/[0.09] bg-white p-4"
                style={{
                  boxShadow:
                    "0 14px 32px -12px rgba(0, 0, 0, 0.15), 0 3px 7px -2px rgba(0, 0, 0, 0.06), inset 0 1px 0 rgba(255, 255, 255, 1)",
                }}
              >
                {/* Exact Receiving Port Dot on Left Edge (top = 54 + 6 - 3.5 = 56.5px!) */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -left-[3.5px] top-[56.5px] hidden h-[7px] w-[7px] items-center justify-center rounded-full border border-black/15 bg-white shadow-sm lg:flex"
                >
                  <span className="h-[3px] w-[3px] rounded-full bg-[#E85D26]" />
                </span>

                {/* Line-Numbered Ready Output */}
                <AnimatePresence mode="wait">
                  <motion.div
                    key={scenario.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.25 }}
                    className="space-y-1 font-mono text-[10.5px] leading-[1.6]"
                  >
                    {scenario.replyLines.map((line, i) => (
                      <div key={i} className="flex items-start gap-2.5">
                        <span className="w-2.5 shrink-0 select-none text-right text-black/25 tabular-nums">
                          {i + 1}
                        </span>
                        <div className="min-w-0 flex-1 text-left">
                          {line.prefix && (
                            <span className="mr-1.5 text-[#E85D26]">
                              {line.prefix}:
                            </span>
                          )}
                          <span
                            className={
                              line.tone === "muted"
                                ? "text-black/45"
                                : line.tone === "green"
                                ? "text-[#146c32]"
                                : "text-[#141416]"
                            }
                          >
                            {line.body}
                          </span>
                          {line.highlight && (
                            <span className="rounded-[3px] bg-[#fff1eb] px-1 py-0.5 font-medium text-[#d64a17]">
                              {line.highlight}
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </motion.div>
                </AnimatePresence>

                {/* Bottom Action Row */}
                <div className="mt-3.5 flex items-center justify-between gap-2 border-t border-black/[0.06] pt-2.5">
                  <span className="font-mono text-[9.5px] text-black/45">
                    {scenario.actionMeta}
                  </span>
                  <div className="text-[11.5px]">
                    <RimButton withArrow={!copied} onClick={handleCopyReply}>
                      {copied ? "Copied ✓" : scenario.ctaLabel}
                    </RimButton>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
