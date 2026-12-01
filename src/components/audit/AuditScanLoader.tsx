"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  HardwareScrews,
  MagneticHousing,
  METALLIC_PLATE_STYLE,
} from "@/components/landing/visibility-gap/HardwarePrimitives";
import { TaperedCometBeam } from "@/components/landing/visibility-gap/FlowCircuitTraces";
import { ChannelIconBadge, EngineIconBadge } from "./AuditChannelBadge";
import type { AiEngineId, SourceChannelId } from "@/lib/audit/types";

const ENGINES: { id: AiEngineId; label: string }[] = [
  { id: "chatgpt", label: "ChatGPT" },
  { id: "perplexity", label: "Perplexity" },
  { id: "claude", label: "Claude" },
  { id: "gemini", label: "Gemini" },
  { id: "grok", label: "Grok" },
];

const CHANNELS: { id: SourceChannelId; label: string }[] = [
  { id: "x", label: "X" },
  { id: "producthunt", label: "Product Hunt" },
  { id: "reddit", label: "Reddit" },
  { id: "hn", label: "Ask HN" },
];

const STATUS_LINES = [
  "Extracting brand DNA & category competitors",
  "Querying 5 AI answer engines on buyer prompts",
  "Cross-matching X, Product Hunt, Reddit & Ask HN",
  "Verifying comparison pages & JSON-LD schema",
];

/* 5 precision architectural rails converging from top 5 chips (x: 48, 144, 240, 336, 432) into center hub (x: 240, y: 74) */
const BUS_RAILS = [
  {
    d: "M 48 0 L 48 28 Q 48 40 60 40 L 228 40 Q 240 40 240 52 L 240 74",
    curveStart: 0.2,
    curveEnd: 0.72,
    delayMs: 0,
  },
  {
    d: "M 144 0 L 144 22 Q 144 34 156 34 L 228 34 Q 240 34 240 46 L 240 74",
    curveStart: 0.24,
    curveEnd: 0.68,
    delayMs: 220,
  },
  {
    d: "M 240 0 L 240 74",
    curveStart: 0.35,
    curveEnd: 0.55,
    delayMs: 420,
  },
  {
    d: "M 336 0 L 336 22 Q 336 34 324 34 L 252 34 Q 240 34 240 46 L 240 74",
    curveStart: 0.24,
    curveEnd: 0.68,
    delayMs: 140,
  },
  {
    d: "M 432 0 L 432 28 Q 432 40 420 40 L 252 40 Q 240 40 240 52 L 240 74",
    curveStart: 0.2,
    curveEnd: 0.72,
    delayMs: 320,
  },
];

export function AuditScanLoader({
  domain,
  onComplete,
}: {
  domain: string;
  onComplete: () => void;
}) {
  const [stage, setStage] = useState(0);
  const [progress, setProgress] = useState(16);
  const [elapsedTenths, setElapsedTenths] = useState(3);

  useEffect(() => {
    const clock = setInterval(() => {
      setElapsedTenths((prev) => Math.min(24, prev + 1));
    }, 100);

    const t1 = setTimeout(() => {
      setStage(1);
      setProgress(46);
    }, 560);
    const t2 = setTimeout(() => {
      setStage(2);
      setProgress(78);
    }, 1180);
    const t3 = setTimeout(() => {
      setStage(3);
      setProgress(96);
    }, 1780);
    const t4 = setTimeout(() => {
      setProgress(100);
      onComplete();
    }, 2400);

    return () => {
      clearInterval(clock);
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      clearTimeout(t4);
    };
  }, [onComplete]);

  const litSegments = Math.max(2, Math.round((progress / 100) * 20));
  const promptsDone = Math.min(5, stage + 2);
  const threadsFound = stage === 0 ? 4 : stage === 1 ? 11 : stage === 2 ? 17 : 21;
  const schemaStatus =
    stage < 2 ? "Queued" : stage === 2 ? "Auditing" : "Verified";

  return (
    <div className="mx-auto flex min-h-[calc(100dvh-100px)] max-w-[520px] flex-col items-center justify-center px-5 py-10">
      <div className="w-full">
        {/* Top Row: 5 Machined Brushed-Aluminum Engine Chips */}
        <div className="grid grid-cols-5 gap-2.5 px-1">
          {ENGINES.map((eng, idx) => {
            const done = idx <= stage;
            const active = idx === stage + 1;
            return (
              <div
                key={eng.id}
                className="relative flex flex-col items-center rounded-[12px] px-1.5 py-2.5 transition-opacity duration-200"
                style={{
                  ...METALLIC_PLATE_STYLE,
                  opacity: done || active ? 1 : 0.65,
                }}
              >
                <span
                  className={`absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full transition-colors duration-300 ${
                    done
                      ? "bg-emerald-500"
                      : active
                        ? "animate-pulse bg-[#E85D26]"
                        : "bg-black/15"
                  }`}
                />
                <EngineIconBadge engine={eng.id} size="sm" />
                <span className="mt-1.5 truncate text-[10px] font-medium text-[#141416]/75">
                  {eng.label}
                </span>
              </div>
            );
          })}
        </div>

        {/* Middle 5-Rail Collector Bus using Hero-below 60fps TaperedCometBeam physics */}
        <div className="relative mx-auto h-[74px] w-full">
          <svg
            viewBox="0 0 480 74"
            fill="none"
            className="h-full w-full"
            aria-hidden="true"
          >
            {BUS_RAILS.map((rail, idx) => (
              <g key={idx}>
                <path
                  d={rail.d}
                  stroke="rgba(20,20,22,0.14)"
                  strokeWidth="1.25"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <TaperedCometBeam
                  d={rail.d}
                  durationMs={1250}
                  pauseMs={360}
                  delayMs={rail.delayMs}
                  curveStart={rail.curveStart}
                  curveEnd={rail.curveEnd}
                  minCurveSpeed={0.3}
                  exitSpeed={2.15}
                  tailLengthPx={28}
                  scale={1.05}
                />
              </g>
            ))}

            {/* Entry port ring + center LED dot */}
            <circle
              cx="240"
              cy="70"
              r="4.2"
              fill="#ffffff"
              stroke="rgba(20,20,22,0.18)"
              strokeWidth="1"
            />
            <circle cx="240" cy="70" r="2.1" fill="#E85D26" />
          </svg>
        </div>

        {/* Detailed Central Machined Brushed-Aluminum Core Plate */}
        <MagneticHousing maxX={5} maxY={3}>
          <div
            className="relative rounded-[15px] px-5 py-5"
            style={METALLIC_PLATE_STYLE}
          >
            <HardwareScrews inset={8} />

            {/* Plate Top Header */}
            <div className="flex items-center justify-between gap-2 px-1">
              <div className="flex items-center gap-2">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#E85D26] opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-[#E85D26]" />
                </span>
                <span className="font-mono text-[10px] font-medium uppercase tracking-[0.08em] text-black/55">
                  Citation Engine // Live
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-[10px] tabular-nums text-black/40">
                  {(elapsedTenths / 10).toFixed(1)}s
                </span>
                <span className="rounded-[7px] bg-white/85 px-2 py-0.5 font-mono text-[11px] font-medium text-[#141416] shadow-[inset_0_1px_0_rgba(255,255,255,0.95)]">
                  {domain}
                </span>
              </div>
            </div>

            {/* Inner Recessed Telemetry Readout */}
            <div className="mt-3.5 rounded-[11px] bg-white/80 p-3.5 shadow-[inset_0_1px_2px_rgba(0,0,0,0.06)]">
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0 flex-1 overflow-hidden">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={stage}
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.18 }}
                      className="truncate text-[12.5px] font-medium text-[#141416]"
                    >
                      {STATUS_LINES[stage]}
                    </motion.div>
                  </AnimatePresence>
                </div>
                <span className="shrink-0 font-mono text-[12px] font-medium tabular-nums text-[#E85D26]">
                  {progress}%
                </span>
              </div>

              {/* Precision 20-Segment Hardware LED Bar */}
              <div className="mt-2.5 flex items-center justify-between gap-[3px]">
                {Array.from({ length: 20 }).map((_, i) => {
                  const lit = i < litSegments;
                  return (
                    <span
                      key={i}
                      className="h-[6px] flex-1 rounded-[2px] transition-colors duration-200"
                      style={{
                        backgroundColor: lit
                          ? i === litSegments - 1
                            ? "#E85D26"
                            : "rgba(232, 93, 38, 0.72)"
                          : "rgba(20, 20, 22, 0.08)",
                      }}
                    />
                  );
                })}
              </div>

              {/* Detailed Live 3-Cell Pipeline Telemetry Counters */}
              <div className="mt-3 grid grid-cols-3 gap-2 border-t border-black/[0.06] pt-3">
                <div className="rounded-[8px] bg-[#f4f5f8] px-2.5 py-2">
                  <div className="font-mono text-[9.5px] uppercase tracking-[0.05em] text-black/40">
                    Prompts
                  </div>
                  <div className="mt-0.5 font-mono text-[12.5px] font-medium tabular-nums text-[#141416]">
                    {promptsDone} / 5
                  </div>
                </div>
                <div className="rounded-[8px] bg-[#f4f5f8] px-2.5 py-2">
                  <div className="font-mono text-[9.5px] uppercase tracking-[0.05em] text-black/40">
                    Sources
                  </div>
                  <div className="mt-0.5 font-mono text-[12.5px] font-medium tabular-nums text-[#E85D26]">
                    {threadsFound} found
                  </div>
                </div>
                <div className="rounded-[8px] bg-[#f4f5f8] px-2.5 py-2">
                  <div className="font-mono text-[9.5px] uppercase tracking-[0.05em] text-black/40">
                    GEO Schema
                  </div>
                  <div
                    className={`mt-0.5 font-mono text-[12px] font-medium ${
                      stage >= 3 ? "text-emerald-700" : "text-black/60"
                    }`}
                  >
                    {schemaStatus}
                  </div>
                </div>
              </div>

              {/* Channel Crawl Status Strip */}
              <div className="mt-2.5 flex flex-wrap items-center justify-between gap-1.5 pt-1">
                {CHANNELS.map((ch, idx) => {
                  const synced = idx <= stage;
                  return (
                    <span
                      key={ch.id}
                      className={`inline-flex items-center gap-1.5 rounded-[7px] px-2 py-1 text-[10.5px] font-medium transition-opacity ${
                        synced
                          ? "bg-[#f4f5f8] text-[#141416] opacity-100"
                          : "bg-[#f4f5f8]/50 text-black/40 opacity-55"
                      }`}
                    >
                      <ChannelIconBadge channel={ch.id} size="sm" />
                      <span>{ch.label}</span>
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          synced ? "bg-emerald-500" : "bg-black/15"
                        }`}
                      />
                    </span>
                  );
                })}
              </div>
            </div>
          </div>
        </MagneticHousing>

        {/* Quiet Skip Action */}
        <div className="mt-4 flex justify-center">
          <button
            type="button"
            onClick={onComplete}
            className="text-[11.5px] font-normal text-black/40 transition-colors hover:text-[#141416]"
          >
            Skip to report →
          </button>
        </div>
      </div>
    </div>
  );
}
