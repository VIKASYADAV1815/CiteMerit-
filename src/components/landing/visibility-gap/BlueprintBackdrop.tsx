"use client";

import { useEffect, useRef, useState, type CSSProperties, type MouseEvent } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";

const LEFT_TYPEWRITER_LOGS = [
  "chatgpt_search -> cited #1",
  "perplexity_sonar -> gap found",
  "ask_hn -> 96/100 buyer intent",
  "x_radar -> competitor churn",
];

const RIGHT_TYPEWRITER_LOGS = [
  "mod_rules: 0 external links",
  "schema: FAQPage JSON-LD ok",
  "slack_ping -> sent in 14s",
  "peer_tone -> verified safe",
];

function useSmoothTypewriter(phrases: string[], speed = 48, hold = 1800) {
  const [idx, setIdx] = useState(0);
  const [text, setText] = useState("");
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const target = phrases[idx % phrases.length];
    const isAtFull = !deleting && text.length === target.length;
    const delay = isAtFull ? hold : deleting ? 22 : speed;

    const timer = setTimeout(() => {
      if (!deleting && text.length < target.length) {
        setText(target.slice(0, text.length + 1));
      } else if (isAtFull) {
        setDeleting(true);
      } else if (deleting && text.length > 0) {
        setText(target.slice(0, text.length - 1));
      } else if (deleting && text.length === 0) {
        setDeleting(false);
        setIdx((p) => (p + 1) % phrases.length);
      }
    }, delay);

    return () => clearTimeout(timer);
  }, [text, deleting, idx, phrases, speed, hold]);

  return text;
}

/* Soft low-opacity brushed-metal finish for compact side hardware plates */
const MINI_METALLIC_STYLE: CSSProperties = {
  border: "1px solid transparent",
  background:
    "linear-gradient(150deg, rgba(255,255,255,0.85) 0%, rgba(235,237,241,0.75) 55%, rgba(224,226,232,0.72) 100%) padding-box, linear-gradient(140deg, rgba(255,255,255,0.9) 0%, rgba(160,165,175,0.5) 50%, rgba(225,227,232,0.75) 100%) border-box",
  boxShadow:
    "inset 0 1px 0 rgba(255,255,255,0.85), 0 4px 10px -6px rgba(0,0,0,0.12)",
};

/* Higher-opacity machined brushed-metal finish for the interactive Founder Profile 2x2 Box */
const PROFILE_METALLIC_STYLE: CSSProperties = {
  border: "1.15px solid transparent",
  background:
    "repeating-linear-gradient(90deg, rgba(255,255,255,0.14) 0px, rgba(255,255,255,0.14) 1px, rgba(0,0,0,0.012) 1px, rgba(0,0,0,0.012) 2px) padding-box, linear-gradient(150deg, rgba(255,255,255,0.96) 0%, rgba(240,242,246,0.92) 48%, rgba(228,230,236,0.9) 100%) padding-box, linear-gradient(140deg, #ffffff 0%, #b5bac4 34%, #f4f5f8 58%, #9ca1ae 82%, #e0e3e9 100%) border-box",
  boxShadow:
    "inset 0 1px 0 rgba(255,255,255,0.95), inset 0 -1px 0 rgba(0,0,0,0.06), 0 8px 18px -10px rgba(0,0,0,0.14), 0 2px 4px -1px rgba(0,0,0,0.05)",
};

/* Feathered low-opacity dotted pattern patch localized strictly inside outer side lanes */
const SIDE_DOT_PATCH_STYLE: CSSProperties = {
  backgroundImage:
    "radial-gradient(rgba(0, 0, 0, 0.14) 0.9px, transparent 0.9px)",
  backgroundSize: "10px 10px",
  WebkitMaskImage:
    "radial-gradient(ellipse 72% 72% at 50% 50%, #000 35%, transparent 100%)",
  maskImage:
    "radial-gradient(ellipse 72% 72% at 50% 50%, #000 35%, transparent 100%)",
};

function MiniScrews({ inset = 5 }: { inset?: number }) {
  return (
    <>
      <span
        className="pointer-events-none absolute h-[3.5px] w-[3.5px] rounded-full bg-black/25"
        style={{ top: inset, left: inset }}
      />
      <span
        className="pointer-events-none absolute h-[3.5px] w-[3.5px] rounded-full bg-black/25"
        style={{ top: inset, right: inset }}
      />
      <span
        className="pointer-events-none absolute h-[3.5px] w-[3.5px] rounded-full bg-black/25"
        style={{ bottom: inset, left: inset }}
      />
      <span
        className="pointer-events-none absolute h-[3.5px] w-[3.5px] rounded-full bg-black/25"
        style={{ bottom: inset, right: inset }}
      />
    </>
  );
}

/* Interactive Brushed-Metal Founder Profile 2x2 Box:
   - Higher opacity, subtle machined corner radius, 4 recessed corner screws
   - Smooth bounded Framer Motion cursor-follow hover glide inside its clean column slot */
function InteractiveProfileMetallicBox() {
  const boxRef = useRef<HTMLDivElement | null>(null);
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, { stiffness: 260, damping: 24, mass: 0.55 });
  const y = useSpring(rawY, { stiffness: 260, damping: 24, mass: 0.55 });

  const handleMove = (e: MouseEvent<HTMLDivElement>) => {
    const el = boxRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    rawX.set(Math.max(-1, Math.min(1, nx)) * 4.5);
    rawY.set(Math.max(-1, Math.min(1, ny)) * 3.5);
  };

  const handleLeave = () => {
    rawX.set(0);
    rawY.set(0);
  };

  return (
    <div
      ref={boxRef}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      className="pointer-events-auto relative w-full overflow-hidden rounded-[10px] p-1"
    >
      <motion.div
        style={{ ...PROFILE_METALLIC_STYLE, x, y }}
        className="relative w-full rounded-[9px] p-2.5 opacity-[0.92] will-change-transform"
      >
        <MiniScrews inset={5} />
        <div className="grid grid-cols-2 gap-1.5">
          {/* Founder Profile Tile with subtle corner radius + crisp double-thin border */}
          <div className="flex h-[66px] flex-col items-center justify-center rounded-[6px] border border-black/[0.08] bg-white/85 p-1 shadow-[inset_0_1px_0_rgba(255,255,255,0.9)]">
            <div className="rounded-[5px] border border-black/20 bg-white p-[2px]">
              <div className="h-[29px] w-[29px] overflow-hidden rounded-[3px] border border-black/20">
                <img
                  src="/images/founder-vikas.jpg"
                  alt="Vikas Yadav"
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
            <span className="mt-1 font-mono text-[6.5px] font-medium tracking-[0.02em] text-black/60">
              vikas · op
            </span>
          </div>

          <div className="flex h-[66px] flex-col justify-between rounded-[6px] border border-black/[0.07] bg-white/75 p-2">
            <span className="font-mono text-[6.5px] text-black/40">SOURCES</span>
            <div>
              <div className="font-mono text-[9.5px] font-medium text-black/65 tabular-nums">
                Reddit·HN
              </div>
              <div className="mt-1 h-[2px] w-full bg-black/[0.08]">
                <div className="h-full w-[72%] bg-[#E85D26]/65" />
              </div>
            </div>
          </div>

          <div className="flex h-[66px] flex-col justify-between rounded-[6px] border border-black/[0.07] bg-white/75 p-2">
            <span className="font-mono text-[6.5px] text-black/40">
              GEO DOCS
            </span>
            <div>
              <div className="font-mono text-[9.5px] font-medium text-black/65 tabular-nums">
                JSON-LD
              </div>
              <div className="mt-1 h-[2px] w-full bg-black/[0.08]">
                <div className="h-full w-[80%] bg-black/35" />
              </div>
            </div>
          </div>

          <div className="flex h-[66px] flex-col justify-between rounded-[6px] border border-black/[0.07] bg-white/75 p-2">
            <span className="font-mono text-[6.5px] text-black/40">
              BAN RISK
            </span>
            <div>
              <div className="font-mono text-[9.5px] font-medium text-[#146c32] tabular-nums">
                0.0%
              </div>
              <div className="mt-0.5 font-mono text-[6.5px] text-black/40">
                mod-safe
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

/* Grid-Locked Side-Only Architectural Backdrop:
   - Strictly aligned inside Column 1 (0–20%) and Column 5 (80–100%) with equal 14px gutters
   - ZERO modules crossing vertical hairlines, ZERO overlaps, uniform stack spacing */
export function BlueprintBackdrop() {
  const leftLog = useSmoothTypewriter(LEFT_TYPEWRITER_LOGS, 46, 1750);
  const rightLog = useSmoothTypewriter(RIGHT_TYPEWRITER_LOGS, 52, 1950);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-10 select-none overflow-hidden"
    >
      {/* 5-Column Architectural Vertical Grid Rails (200px lanes on 1000px stage) */}
      <div className="mx-auto grid h-full max-w-[1000px] grid-cols-3 md:grid-cols-5">
        <div className="border-r border-black/[0.045]" />
        <div className="border-r border-black/[0.045]" />
        <div className="border-r border-black/[0.045]" />
        <div className="hidden border-r border-black/[0.045] md:block" />
        <div className="hidden md:block" />
      </div>

      {/* Inner coordinate wrapper matched to 1000px */}
      <div className="absolute inset-0 mx-auto max-w-[1000px]">
        {/* Localized Dotted Patches strictly inside Column 1 & Column 5 */}
        <div
          className="absolute left-0 top-[14%] hidden h-[210px] w-[20%] opacity-60 lg:block"
          style={SIDE_DOT_PATCH_STYLE}
        />
        <div
          className="absolute right-0 top-[14%] hidden h-[210px] w-[20%] opacity-60 lg:block"
          style={SIDE_DOT_PATCH_STYLE}
        />

        {/* ================================================================
            COLUMN 1 (LEFT LANE: 0%..20%) — Clean Flex Stack, 100% Aligned Edges
           ================================================================ */}
        <div className="absolute left-[14px] top-[24px] hidden w-[calc(20%-28px)] flex-col gap-3.5 lg:flex">
          {/* Top-Left Faded Typewriter Box */}
          <div className="w-full rounded-[10px] border border-black/[0.055] bg-white/35 p-3 opacity-75">
            <div className="ml-auto grid w-fit grid-cols-3 gap-1 opacity-30">
              {Array.from({ length: 6 }).map((_, i) => (
                <span
                  key={i}
                  className="h-2 w-2 rounded-full border border-black/35"
                />
              ))}
            </div>
            <p className="mt-2.5 font-mono text-[8px] leading-[1.45] tracking-[0.06em] text-black/40">
              AI VISIBILITY
              <br />+ LIVE RADAR.
            </p>
            <div className="mt-2 h-[22px] overflow-hidden border-t border-black/[0.05] pt-1.5 font-mono text-[8px] leading-[1.35] text-black/40">
              <span>&gt; {leftLog}</span>
              <span className="ml-0.5 inline-block h-2 w-[1px] animate-pulse bg-black/30 align-middle" />
            </div>
          </div>

          {/* Mid-Left Upgraded Metallic Founder Profile 2x2 Box with Bounded Hover Glide */}
          <InteractiveProfileMetallicBox />

          {/* Lower-Left Compact Metallic Mini-Plate */}
          <div
            className="relative flex w-full items-center justify-center gap-2 rounded-[6px] px-3 py-2 opacity-55"
            style={MINI_METALLIC_STYLE}
          >
            <MiniScrews />
            <span className="h-1.5 w-1.5 rounded-full bg-[#E85D26]/70" />
            <span className="font-mono text-[8.5px] tracking-[0.04em] text-black/55">
              RADAR · 24/7
            </span>
          </div>

          {/* Bottom-Left Diagonal Hatch Block */}
          <div
            className="h-[72px] w-full rounded-[8px] opacity-55"
            style={{
              backgroundImage:
                "repeating-linear-gradient(45deg, rgba(0,0,0,0.085) 0px, rgba(0,0,0,0.085) 1px, transparent 1px, transparent 7px)",
            }}
          />
        </div>

        {/* ================================================================
            COLUMN 5 (RIGHT LANE: 80%..100%) — Clean Flex Stack, 100% Aligned Edges
           ================================================================ */}
        <div className="absolute right-[14px] top-[24px] hidden w-[calc(20%-28px)] flex-col gap-3.5 lg:flex">
          {/* Top-Right Compact Diagonal Hatch Block */}
          <div
            className="h-[68px] w-full rounded-[8px] opacity-55"
            style={{
              backgroundImage:
                "repeating-linear-gradient(-45deg, rgba(0,0,0,0.085) 0px, rgba(0,0,0,0.085) 1px, transparent 1px, transparent 7px)",
            }}
          />

          {/* Upper-Right Compact Metallic Mini-Plate */}
          <div
            className="relative flex w-full items-center justify-center gap-2 rounded-[6px] px-3 py-2 opacity-55"
            style={MINI_METALLIC_STYLE}
          >
            <MiniScrews />
            <span className="h-1.5 w-1.5 rounded-full bg-[#19bd55]/70" />
            <span className="font-mono text-[8.5px] tracking-[0.04em] text-black/55">
              SCHEMA · SYNC
            </span>
          </div>

          {/* Mid-Right Faded Typewriter Guardrail Box */}
          <div className="w-full rounded-[10px] border border-black/[0.055] bg-white/35 p-3 opacity-75">
            <div className="ml-auto grid w-fit grid-cols-3 gap-1 opacity-30">
              {Array.from({ length: 6 }).map((_, i) => (
                <span
                  key={i}
                  className="h-2 w-2 rounded-full border border-black/35"
                />
              ))}
            </div>
            <p className="mt-2.5 font-mono text-[8px] leading-[1.45] tracking-[0.06em] text-black/40">
              MULTI-CHANNEL
              <br />
              CITATIONS &amp;
              <br />
              BUYER ALERTS.
            </p>
            <div className="mt-2 h-[22px] overflow-hidden border-t border-black/[0.05] pt-1.5 font-mono text-[8px] leading-[1.35] text-black/40">
              <span>&gt; {rightLog}</span>
              <span className="ml-0.5 inline-block h-2 w-[1px] animate-pulse bg-black/30 align-middle" />
            </div>
            <div className="mt-2 flex gap-[2.5px] opacity-35">
              {Array.from({ length: 20 }).map((_, i) => (
                <span
                  key={i}
                  className="w-[1px] bg-black/45"
                  style={{ height: i % 4 === 0 ? 8 : 4 }}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Subtle Top Horizontal Alignment Ornament Dead-Aligned to Top Engine Chip Center (y=48px) */}
        <div className="absolute left-1/2 top-[48px] hidden w-[390px] -translate-x-1/2 -translate-y-1/2 items-center justify-between opacity-30 md:flex">
          <div className="flex items-center gap-2.5">
            <span className="h-[1px] w-6 bg-black/25" />
            <span
              className="h-2.5 w-4"
              style={{
                backgroundImage:
                  "repeating-linear-gradient(45deg, rgba(0,0,0,0.35) 0 1px, transparent 1px 4px)",
              }}
            />
            <span className="h-1.5 w-1.5 rotate-45 border border-black/30" />
          </div>
          <div className="flex items-center gap-2.5">
            <span className="h-1.5 w-1.5 rotate-45 border border-black/30" />
            <div className="flex flex-col gap-[2.5px]">
              <span className="h-[1px] w-5 bg-black/30" />
              <span className="h-[1px] w-3.5 bg-black/25" />
              <span className="h-[1px] w-5 bg-black/30" />
            </div>
            <span className="h-[1px] w-6 bg-black/25" />
          </div>
        </div>
      </div>
    </div>
  );
}
