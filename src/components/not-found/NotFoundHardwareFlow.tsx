"use client";

import Link from "next/link";
import { ArrowUpRight, Compass, Unlink2 } from "lucide-react";
import { RimButton } from "@/components/ui/rim-button/rim-button";
import {
  HardwareScrews,
  MagneticHousing,
  METALLIC_PLATE_STYLE,
} from "@/components/landing/visibility-gap/HardwarePrimitives";
import { TaperedCometBeam } from "@/components/landing/visibility-gap/FlowCircuitTraces";
import {
  OpenAiIcon,
  PerplexityIcon,
} from "@/components/landing/hero/AiEngineIcons";

/* Logical 404 Metallic Hardware Flow:
   Query Node (Left) -> TaperedCometBeam races along trace -> Hits Open Circuit Break (404 Fault LED)
   -> Reroutes cleanly into Central Brushed-Aluminum Recovery Plate */
const LEFT_QUERY_TRACE = "M 36 28 L 178 28";
const RIGHT_REROUTE_TRACE =
  "M 262 28 L 368 28 Q 382 28 382 42 L 382 68";
const CENTER_DROP_TRACE = "M 220 44 L 220 74";

export function NotFoundHardwareFlow() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center bg-[#ededed] px-5 py-12 text-[#141416]">
      <div className="w-full max-w-[520px]">
        {/* Top Brand Link */}
        <div className="mb-8 flex justify-center">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-[#141416] no-underline transition-opacity hover:opacity-75"
          >
            <svg
              viewBox="0 0 22 22"
              fill="none"
              className="h-[20px] w-[20px]"
              aria-hidden="true"
            >
              <rect
                x="1.5"
                y="1.5"
                width="19"
                height="19"
                rx="5.5"
                fill="#141416"
              />
              <circle
                cx="11"
                cy="11"
                r="4.25"
                stroke="#E85D26"
                strokeWidth="1.6"
              />
              <circle cx="11" cy="11" r="1.4" fill="#E85D26" />
            </svg>
            <span
              translate="no"
              className="text-[15px] font-medium tracking-[-0.02em] text-[#141416]"
            >
              CiteSniper
            </span>
          </Link>
        </div>

        {/* Top Row: Query Source Node -> Broken Trace Junction -> Recovery Node */}
        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 px-1">
          {/* Left Metallic Query Chip */}
          <div
            className="flex items-center justify-between gap-2 rounded-[12px] px-3 py-2.5"
            style={METALLIC_PLATE_STYLE}
          >
            <div className="flex items-center gap-1.5">
              <span className="inline-grid h-5 w-5 place-items-center rounded-[5px] bg-white p-[3px]">
                <OpenAiIcon className="h-full w-full text-[#141416]" />
              </span>
              <span className="inline-grid h-5 w-5 place-items-center rounded-[5px] bg-white p-[3px]">
                <PerplexityIcon className="h-full w-full text-[#1b808d]" />
              </span>
            </div>
            <span className="font-mono text-[10px] font-medium uppercase tracking-[0.06em] text-black/55">
              Crawl Req
            </span>
          </div>

          {/* Center Disconnected 404 Fault Node */}
          <div className="inline-flex items-center gap-1.5 rounded-full border border-[#E85D26]/25 bg-white px-3 py-1.5 font-mono text-[10.5px] font-medium text-[#E85D26]">
            <Unlink2 className="h-3.5 w-3.5" />
            <span>404 · GAP</span>
          </div>

          {/* Right Metallic Reroute Chip */}
          <div
            className="flex items-center justify-between gap-2 rounded-[12px] px-3 py-2.5"
            style={METALLIC_PLATE_STYLE}
          >
            <span className="inline-grid h-5 w-5 place-items-center rounded-[5px] bg-emerald-500/15 text-emerald-700">
              <Compass className="h-3 w-3" />
            </span>
            <span className="font-mono text-[10px] font-medium uppercase tracking-[0.06em] text-emerald-700">
              Reroute Ready
            </span>
          </div>
        </div>

        {/* Logical Circuit SVG Showing Signal Reaching Break & Rerouting Downward */}
        <div className="relative mx-auto h-[74px] w-full">
          <svg
            viewBox="0 0 440 74"
            fill="none"
            className="h-full w-full"
            aria-hidden="true"
          >
            {/* Left trace ending abruptly at broken gap */}
            <path
              d={LEFT_QUERY_TRACE}
              stroke="rgba(20,20,22,0.16)"
              strokeWidth="1.25"
              strokeLinecap="round"
            />
            <TaperedCometBeam
              d={LEFT_QUERY_TRACE}
              durationMs={1150}
              pauseMs={700}
              curveStart={0.4}
              curveEnd={0.6}
              tailLengthPx={26}
              scale={1.05}
            />

            {/* Broken gap dashed fault zone */}
            <line
              x1="184"
              y1="28"
              x2="256"
              y2="28"
              stroke="rgba(232,93,38,0.45)"
              strokeWidth="1.25"
              strokeDasharray="3 5"
            />
            <circle cx="180" cy="28" r="2.6" fill="#E85D26" />
            <circle cx="260" cy="28" r="2.6" fill="rgba(20,20,22,0.22)" />

            {/* Center drop trace into hardware core */}
            <path
              d={CENTER_DROP_TRACE}
              stroke="rgba(20,20,22,0.15)"
              strokeWidth="1.25"
              strokeDasharray="2 4"
            />

            {/* Right reroute rail */}
            <path
              d={RIGHT_REROUTE_TRACE}
              stroke="rgba(20,20,22,0.14)"
              strokeWidth="1.25"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <TaperedCometBeam
              d={RIGHT_REROUTE_TRACE}
              durationMs={1250}
              pauseMs={600}
              delayMs={550}
              curveStart={0.55}
              curveEnd={0.8}
              tailLengthPx={24}
              scale={0.95}
            />

            <circle
              cx="220"
              cy="70"
              r="3.8"
              fill="#ffffff"
              stroke="rgba(20,20,22,0.18)"
              strokeWidth="1"
            />
            <circle cx="220" cy="70" r="1.9" fill="#E85D26" />
          </svg>
        </div>

        {/* Central 4-Screw Brushed-Aluminum 404 Recovery Plate */}
        <MagneticHousing maxX={5} maxY={3}>
          <div
            className="relative rounded-[16px] p-6 sm:p-7"
            style={METALLIC_PLATE_STYLE}
          >
            <HardwareScrews inset={9} />

            <div className="flex items-center justify-between gap-2 px-1">
              <span className="inline-flex items-center gap-2 font-mono text-[10.5px] font-medium uppercase tracking-[0.08em] text-[#E85D26]">
                <span className="h-2 w-2 rounded-full bg-[#E85D26]" />
                ERR // 404 · UNINDEXED PATH
              </span>
              <span className="rounded-[6px] bg-white/85 px-2 py-0.5 font-mono text-[10px] text-black/50">
                0 citations
              </span>
            </div>

            <div className="mt-4 rounded-[12px] bg-white/85 p-5 shadow-[inset_0_1px_2px_rgba(0,0,0,0.05)]">
              <h1 className="m-0 text-[22px] font-medium leading-[1.2] tracking-[-0.028em] text-[#141416] sm:text-[25px]">
                This citation route doesn&apos;t exist.
              </h1>
              <p className="mt-2 text-[13px] font-light leading-[1.58] text-black/50">
                Even AI search engines hit a dead end on a missing URL. Head
                back to your workspace or run a live citation audit on any
                domain.
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-2.5">
                <Link href="/" className="no-underline">
                  <RimButton withArrow>Return to CiteSniper</RimButton>
                </Link>
                <Link
                  href="/dashboard"
                  className="inline-flex h-[38px] items-center gap-1.5 rounded-[10px] bg-[#f2f3f6] px-4 text-[12.5px] font-medium text-[#141416] no-underline transition-colors hover:bg-[#e7e9ef]"
                >
                  Open Dashboard
                  <ArrowUpRight className="h-3.5 w-3.5 text-black/45" />
                </Link>
              </div>
            </div>
          </div>
        </MagneticHousing>
      </div>
    </main>
  );
}
