"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  OpenAiIcon,
  ClaudeIcon,
  GeminiIcon,
  RedditIcon,
  XIcon,
} from "@/components/landing/hero/AiEngineIcons";

type EngineKey = "chatgpt" | "perplexity" | "gemini";
type ChannelKey = "x" | "ph" | "reddit";

const INTERCEPT_EVENTS: {
  engineId: EngineKey;
  engineName: string;
  time: string;
  channelId: ChannelKey;
  channelTitle: string;
  threadTitle: string;
  draftSnippet: string;
  actionTag: string;
  intent: string;
  lift: string;
}[] = [
  {
    engineId: "chatgpt",
    engineName: "ChatGPT Search",
    time: "Just now",
    channelId: "x",
    channelTitle: "X · @sarah_saas live",
    threadTitle: "Paying $129/mo for Ahrefs just to track AI mentions?",
    draftSnippet:
      "Track the exact 10 prompts ChatGPT cites—we jumped to #1 in 7 days…",
    actionTag: "X Reply Draft",
    intent: "96% Intent",
    lift: "+26% SOV",
  },
  {
    engineId: "perplexity",
    engineName: "Perplexity Sonar",
    time: "2m ago",
    channelId: "ph",
    channelTitle: "Product Hunt · Discussion",
    threadTitle: "Best AI search & lead tool now that GummySearch closed?",
    draftSnippet:
      "We score 0–100 buyer intent across X, PH & Reddit to cut 90% noise…",
    actionTag: "Peer Comment",
    intent: "94% Intent",
    lift: "+28% SOV",
  },
  {
    engineId: "gemini",
    engineName: "Gemini Grounding",
    time: "4m ago",
    channelId: "reddit",
    channelTitle: "r/SaaS · thread unlocked",
    threadTitle: "What self-hosted social scheduler has native MCP & API?",
    draftSnippet:
      "Moved from Buffer to self-hosted Postiz—native MCP + n8n, 0 links…",
    actionTag: "Stealth Reply",
    intent: "92% Intent",
    lift: "+22% SOV",
  },
];

/* Brushed-aluminum metallic surface for the 4 outer engine/channel tiles */
const METALLIC_NODE_TILE: CSSProperties = {
  border: "1.1px solid transparent",
  background:
    "repeating-linear-gradient(90deg, rgba(255,255,255,0.2) 0px, rgba(255,255,255,0.2) 1px, rgba(0,0,0,0.014) 1px, rgba(0,0,0,0.014) 2px) padding-box, linear-gradient(150deg, #ffffff 0%, #f1f3f7 45%, #e3e6ee 100%) padding-box, linear-gradient(138deg, #ffffff 0%, #b4bac6 34%, #f7f8fb 58%, #989fae 84%, #e2e5ec 100%) border-box",
  boxShadow:
    "inset 0 1px 0 rgba(255,255,255,0.96), 0 8px 18px -10px rgba(15,23,42,0.18), 0 2px 4px -1px rgba(15,23,42,0.06)",
};

/* Sculpted machined brushed-metal center router core */
const CORE_METAL_STYLE: CSSProperties = {
  border: "1.25px solid transparent",
  background:
    "repeating-linear-gradient(90deg, rgba(255,255,255,0.18) 0px, rgba(255,255,255,0.18) 1px, rgba(0,0,0,0.015) 1px, rgba(0,0,0,0.015) 2px) padding-box, radial-gradient(circle at 30% 24%, #ffffff 0%, #eef0f5 50%, #dce0e8 100%) padding-box, linear-gradient(142deg, #ffffff 0%, #a8aebc 34%, #f7f8fb 56%, #8b92a1 82%, #e2e5ec 100%) border-box",
  boxShadow:
    "inset 0 1px 0 rgba(255,255,255,0.98), inset 0 -1px 0 rgba(0,0,0,0.08), 0 12px 24px -12px rgba(15,23,42,0.22), 0 2px 6px -2px rgba(15,23,42,0.07)",
};

/* Machined metallic Live Sync pill */
const SYNC_BUTTON_METAL: CSSProperties = {
  border: "1px solid transparent",
  background:
    "linear-gradient(155deg, #ffffff 0%, #f0f2f6 52%, #e2e5ed 100%) padding-box, linear-gradient(140deg, #ffffff 0%, #b2b8c4 45%, #e1e4ec 100%) border-box",
  boxShadow:
    "inset 0 1px 0 rgba(255,255,255,0.96), 0 4px 10px -5px rgba(15,23,42,0.18)",
};

/* Smooth time->distance LUT for Normal -> Slow on Curves -> Fast Exit physics */
function buildBeamLUT(
  curveWindows: [number, number][],
  minSpeed = 0.3,
  exitSpeed = 1.9,
  samples = 200
) {
  const rawS = new Float32Array(samples + 1);
  const rawV = new Float32Array(samples + 1);
  const cumT = new Float32Array(samples + 1);

  for (let i = 0; i <= samples; i++) {
    const s = i / samples;
    rawS[i] = s;
    let speed = 1.0;

    for (const [c0, c1] of curveWindows) {
      if (s >= c0 && s <= c1 && c1 > c0) {
        const u = (s - c0) / (c1 - c0);
        const bell = 0.5 * (1 - Math.cos(2 * Math.PI * u));
        speed = Math.min(speed, 1.0 - (1.0 - minSpeed) * bell);
      }
    }

    const lastEnd = curveWindows.length
      ? curveWindows[curveWindows.length - 1][1]
      : 0.65;
    if (s > lastEnd && lastEnd < 1) {
      const e = (s - lastEnd) / (1 - lastEnd);
      const smooth = e * e * (3 - 2 * e);
      speed = 1.0 + (exitSpeed - 1.0) * smooth;
    }

    rawV[i] = speed;
    if (i > 0) {
      const ds = 1 / samples;
      cumT[i] = cumT[i - 1] + ds / (0.5 * (rawV[i - 1] + speed));
    }
  }

  const totalT = cumT[samples] || 1;
  for (let i = 0; i <= samples; i++) cumT[i] /= totalT;

  const outS = new Float32Array(samples + 1);
  const outV = new Float32Array(samples + 1);
  let cursor = 0;
  for (let i = 0; i <= samples; i++) {
    const t = i / samples;
    while (cursor < samples - 1 && cumT[cursor + 1] < t) cursor++;
    const t0 = cumT[cursor];
    const t1 = cumT[cursor + 1];
    const f = t1 > t0 ? (t - t0) / (t1 - t0) : 0;
    outS[i] = rawS[cursor] + (rawS[cursor + 1] - rawS[cursor]) * f;
    outV[i] = rawV[cursor] + (rawV[cursor + 1] - rawV[cursor]) * f;
  }
  return { s: outS, v: outV };
}

const TAIL_SEGS = 12;

/* Razor-clean white-headed tapered comet beam matching VisibilityGap physics */
function HubCometBeam({
  d,
  active,
  color = "#E85D26",
  durationMs = 2000,
  pauseMs = 850,
  delayMs = 0,
  tailLen = 42,
  curveKey = "single",
}: {
  d: string;
  active: boolean;
  color?: string;
  durationMs?: number;
  pauseMs?: number;
  delayMs?: number;
  tailLen?: number;
  curveKey?: "single" | "arch";
}) {
  const pathRef = useRef<SVGPathElement | null>(null);
  const segRefs = useRef<(SVGLineElement | null)[]>([]);
  const rimRef = useRef<SVGCircleElement | null>(null);
  const headRef = useRef<SVGCircleElement | null>(null);

  const lut = useMemo(
    () =>
      curveKey === "arch"
        ? buildBeamLUT(
            [
              [0.1, 0.28],
              [0.72, 0.88],
            ],
            0.28,
            2.1
          )
        : buildBeamLUT([[0.32, 0.58]], 0.52, 1.95),
    [curveKey]
  );

  const segStyles = useMemo(
    () =>
      Array.from({ length: TAIL_SEGS }, (_, idx) => {
        const f = idx / TAIL_SEGS;
        return {
          width: 2.0 * Math.pow(1 - f, 1.35) + 0.35,
          alpha: Math.pow(1 - f, 1.55) * 0.94,
          stroke: f < 0.18 ? "#ffffff" : color,
        };
      }),
    [color]
  );

  useEffect(() => {
    const pathEl = pathRef.current;
    if (!pathEl) return;

    const hideAll = () => {
      for (let i = 0; i < TAIL_SEGS; i++) {
        segRefs.current[i]?.setAttribute("opacity", "0");
      }
      rimRef.current?.setAttribute("opacity", "0");
      headRef.current?.setAttribute("opacity", "0");
    };

    if (!active) {
      hideAll();
      return;
    }

    const totalLen = pathEl.getTotalLength();
    if (!totalLen) return;

    const cycleMs = durationMs + pauseMs;
    const startTime = performance.now() - delayMs;
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = ((now - startTime) % cycleMs + cycleMs) % cycleMs;
      if (elapsed > durationMs) {
        hideAll();
        rafId = requestAnimationFrame(tick);
        return;
      }

      const t = elapsed / durationMs;
      const maxIdx = lut.s.length - 1;
      const fIdx = t * maxIdx;
      const i0 = Math.min(maxIdx - 1, Math.floor(fIdx));
      const frac = fIdx - i0;
      const s = lut.s[i0] + (lut.s[i0 + 1] - lut.s[i0]) * frac;
      const speed = lut.v[i0] + (lut.v[i0 + 1] - lut.v[i0]) * frac;

      const dynTail = tailLen * (0.72 + 0.32 * Math.min(speed, 2.0));
      const headDist = s * (totalLen + dynTail * 0.85);

      const headVisible = headDist >= 0 && headDist <= totalLen;
      const headFade =
        Math.min(1, headDist / 12) *
        (headDist > totalLen - 10
          ? Math.max(0, (totalLen - headDist) / 10)
          : 1);

      if (headVisible) {
        const pt = pathEl.getPointAtLength(
          Math.max(0, Math.min(totalLen, headDist))
        );
        rimRef.current?.setAttribute("cx", pt.x.toFixed(1));
        rimRef.current?.setAttribute("cy", pt.y.toFixed(1));
        rimRef.current?.setAttribute("opacity", (headFade * 0.45).toFixed(3));

        headRef.current?.setAttribute("cx", pt.x.toFixed(1));
        headRef.current?.setAttribute("cy", pt.y.toFixed(1));
        headRef.current?.setAttribute("opacity", headFade.toFixed(3));
      } else {
        rimRef.current?.setAttribute("opacity", "0");
        headRef.current?.setAttribute("opacity", "0");
      }

      const step = dynTail / TAIL_SEGS;
      for (let i = 0; i < TAIL_SEGS; i++) {
        const seg = segRefs.current[i];
        if (!seg) continue;
        const dA = headDist - i * step;
        const dB = headDist - (i + 1) * step;
        if (dA <= 0 || dB >= totalLen) {
          seg.setAttribute("opacity", "0");
          continue;
        }
        const cA = Math.max(0, Math.min(totalLen, dA));
        const cB = Math.max(0, Math.min(totalLen, dB));
        if (Math.abs(cA - cB) < 0.1) {
          seg.setAttribute("opacity", "0");
          continue;
        }
        const pA = pathEl.getPointAtLength(cA);
        const pB = pathEl.getPointAtLength(cB);
        const fade =
          dA < 10
            ? Math.max(0, dA / 10)
            : dB > totalLen - 10
            ? Math.max(0, (totalLen - dB) / 10)
            : 1;
        seg.setAttribute("x1", pB.x.toFixed(1));
        seg.setAttribute("y1", pB.y.toFixed(1));
        seg.setAttribute("x2", pA.x.toFixed(1));
        seg.setAttribute("y2", pA.y.toFixed(1));
        seg.setAttribute("opacity", (segStyles[i].alpha * fade).toFixed(3));
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [active, d, durationMs, pauseMs, delayMs, lut, tailLen, segStyles]);

  return (
    <g>
      <path ref={pathRef} d={d} fill="none" stroke="none" />
      {segStyles.map((st, idx) => (
        <line
          key={idx}
          ref={(el) => {
            segRefs.current[idx] = el;
          }}
          stroke={st.stroke}
          strokeWidth={st.width}
          strokeLinecap="round"
          opacity={0}
        />
      ))}
      <circle ref={rimRef} r={2.3} fill={color} opacity={0} />
      <circle ref={headRef} r={1.35} fill="#ffffff" opacity={0} />
    </g>
  );
}

function MiniNodeRivets() {
  return (
    <>
      <span className="pointer-events-none absolute left-[4px] top-[4px] h-[2.5px] w-[2.5px] rounded-full bg-black/20" />
      <span className="pointer-events-none absolute right-[4px] top-[4px] h-[2.5px] w-[2.5px] rounded-full bg-black/20" />
      <span className="pointer-events-none absolute bottom-[4px] left-[4px] h-[2.5px] w-[2.5px] rounded-full bg-black/20" />
      <span className="pointer-events-none absolute bottom-[4px] right-[4px] h-[2.5px] w-[2.5px] rounded-full bg-black/20" />
    </>
  );
}

function ChannelSquircle({ id }: { id: ChannelKey }) {
  if (id === "x") {
    return (
      <span className="grid h-7 w-7 shrink-0 place-items-center rounded-[8px] bg-[#141416] text-white">
        <XIcon className="h-3.5 w-3.5" />
      </span>
    );
  }
  if (id === "ph") {
    return (
      <span className="grid h-7 w-7 shrink-0 place-items-center rounded-[8px] bg-[#DA552F] font-sans text-[12px] font-semibold text-white">
        P
      </span>
    );
  }
  return <RedditIcon className="h-7 w-7 shrink-0" />;
}

export function AppHub() {
  const [syncing, setSyncing] = useState(true);
  const [eventIdx, setEventIdx] = useState(0);
  const [typedDraft, setTypedDraft] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);
  const [copiedDraft, setCopiedDraft] = useState(false);

  const currentEvent = INTERCEPT_EVENTS[eventIdx];
  const nextEvent = INTERCEPT_EVENTS[(eventIdx + 1) % INTERCEPT_EVENTS.length];

  const handleSelectEvent = (idx: number) => {
    setEventIdx(idx);
    setTypedDraft("");
    setIsDeleting(false);
    setCopiedDraft(false);
  };

  const handleCopyDraft = () => {
    navigator.clipboard?.writeText(currentEvent.draftSnippet).catch(() => {});
    setCopiedDraft(true);
    setTimeout(() => setCopiedDraft(false), 1400);
  };

  useEffect(() => {
    const target = currentEvent.draftSnippet;
    const isAtFull = !isDeleting && typedDraft.length === target.length;
    const delay = isAtFull ? 1650 : isDeleting ? 16 : 32;

    const timer = setTimeout(() => {
      if (!isDeleting && typedDraft.length < target.length) {
        setTypedDraft(target.slice(0, typedDraft.length + 1));
      } else if (isAtFull) {
        setIsDeleting(true);
      } else if (isDeleting && typedDraft.length > 0) {
        setTypedDraft(target.slice(0, typedDraft.length - 1));
      } else if (isDeleting && typedDraft.length === 0) {
        setIsDeleting(false);
        setEventIdx((prev) => (prev + 1) % INTERCEPT_EVENTS.length);
      }
    }, delay);

    return () => clearTimeout(timer);
  }, [typedDraft, isDeleting, eventIdx, currentEvent.draftSnippet]);

  return (
    <section
      id="engines"
      className="relative scroll-mt-16 overflow-hidden bg-[#ededed] px-4 py-20 sm:px-6"
    >
      <div className="mx-auto max-w-[1080px]">
        {/* Section Heading */}
        <div className="mx-auto max-w-[540px] text-center">
          <h2 className="m-0 text-[34px] font-medium leading-[1.12] tracking-[-0.03em] text-[#141416]">
            Wired into every answer engine
          </h2>
          <p className="mt-2.5 text-[14.5px] font-light leading-[1.55] text-black/45">
            One continuous pipeline connecting ChatGPT, Perplexity, and Gemini
            citations to live X, Product Hunt, and Reddit buyers.
          </p>
        </div>

        {/* 2-Card Architectural Row */}
        <div className="mt-10 grid grid-cols-1 gap-4 lg:grid-cols-12">
          {/* ================================================================
              LEFT CARD (7 Cols): Original 5-Node Architecture Upgraded with
              Brushed-Metal Nodes, Layered Receiver Deck & Tapered White-Head Beams
             ================================================================ */}
          <article className="group flex flex-col justify-between rounded-[20px] bg-[#e4e5e9] p-1 transition-colors duration-200 hover:bg-[#d6d8df] lg:col-span-7">
            <div className="relative flex h-[304px] flex-col justify-between overflow-hidden rounded-[16px] bg-white px-5 pb-4 pt-4">
              {/* Subtle Radial Micro-Dot Halo Behind Flow */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-45"
                style={{
                  backgroundImage:
                    "radial-gradient(rgba(0,0,0,0.09) 0.75px, transparent 0.75px)",
                  backgroundSize: "14px 14px",
                  WebkitMaskImage:
                    "radial-gradient(ellipse 78% 70% at 50% 42%, #000 35%, transparent 100%)",
                  maskImage:
                    "radial-gradient(ellipse 78% 70% at 50% 42%, #000 35%, transparent 100%)",
                }}
              />

              {/* Original Locked 5-Node Coordinate Canvas (14%, 31%, 50%, 69%, 86% at Y=106px) */}
              <div className="relative z-10 h-[218px] w-full">
                <svg
                  viewBox="0 0 600 218"
                  preserveAspectRatio="none"
                  fill="none"
                  className="pointer-events-none absolute inset-0 h-full w-full"
                  aria-hidden="true"
                >
                  {/* Top outer feed rails into Node 1 (84) & Node 5 (516) */}
                  <path
                    d="M 84 12 V 106 M 516 12 V 106"
                    stroke="rgba(0,0,0,0.1)"
                    strokeWidth="1.15"
                  />
                  {/* Upper arch connecting Node 2 (186) & Node 4 (414) */}
                  <path
                    d="M 186 106 V 42 Q 186 28 200 28 H 400 Q 414 28 414 42 V 106"
                    stroke="rgba(0,0,0,0.11)"
                    strokeWidth="1.15"
                  />
                  {/* Main horizontal bus across all 5 nodes */}
                  <path
                    d="M 84 106 H 516"
                    stroke="rgba(0,0,0,0.12)"
                    strokeWidth="1.15"
                  />
                  {/* Lower collector loop from Node 2 (186) & Node 4 (414) */}
                  <path
                    d="M 186 106 V 162 Q 186 174 200 174 H 284 M 414 106 V 162 Q 414 174 400 174 H 316"
                    stroke="rgba(0,0,0,0.09)"
                    strokeWidth="1.1"
                  />
                  {/* Original 5-channel parallel vertical bus dropping into receiver deck */}
                  <path
                    d="M 284 106 V 218 M 292 106 V 218 M 300 106 V 218 M 308 106 V 218 M 316 106 V 218"
                    stroke="rgba(0,0,0,0.12)"
                    strokeWidth="1.1"
                  />

                  {/* Upgraded Razor-Clean Tapered White-Head Comet Beams (Normal -> Curve-Slow -> Fast Exit) */}
                  <HubCometBeam
                    d="M 84 106 H 300"
                    active={syncing}
                    color="#10a37f"
                    durationMs={1650}
                    pauseMs={1050}
                    delayMs={0}
                    tailLen={36}
                    curveKey="single"
                  />
                  <HubCometBeam
                    d="M 516 106 H 300"
                    active={syncing}
                    color="#E85D26"
                    durationMs={1650}
                    pauseMs={1050}
                    delayMs={350}
                    tailLen={36}
                    curveKey="single"
                  />
                  <HubCometBeam
                    d="M 186 106 V 42 Q 186 28 200 28 H 400 Q 414 28 414 42 V 106"
                    active={syncing}
                    color="#E85D26"
                    durationMs={2650}
                    pauseMs={950}
                    delayMs={600}
                    tailLen={46}
                    curveKey="arch"
                  />
                  <HubCometBeam
                    d="M 300 136 V 218"
                    active={syncing}
                    color="#E85D26"
                    durationMs={1100}
                    pauseMs={1500}
                    delayMs={1100}
                    tailLen={26}
                    curveKey="single"
                  />
                </svg>

                {/* NODE 1: ChatGPT Brushed-Metal Tile (14%) */}
                <div
                  className="absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center"
                  style={{ left: "14%", top: "106px" }}
                >
                  <div
                    className="relative grid h-11 w-11 place-items-center rounded-[11px]"
                    style={METALLIC_NODE_TILE}
                  >
                    <MiniNodeRivets />
                    <OpenAiIcon className="h-[19px] w-[19px] text-[#141416]" />
                  </div>
                  <span className="mt-1.5 text-[10.5px] font-normal text-black/50">
                    ChatGPT
                  </span>
                </div>

                {/* NODE 2: Claude Brushed-Metal Tile (31%) */}
                <div
                  className="absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center"
                  style={{ left: "31%", top: "106px" }}
                >
                  <div
                    className="relative grid h-11 w-11 place-items-center rounded-[11px]"
                    style={METALLIC_NODE_TILE}
                  >
                    <MiniNodeRivets />
                    <ClaudeIcon className="h-[21px] w-[21px]" />
                  </div>
                  <span className="mt-1.5 text-[10.5px] font-normal text-black/50">
                    Claude
                  </span>
                </div>

                {/* NODE 3: Sculpted Brushed-Metal Center Router Core (50%) */}
                <div
                  className="absolute -translate-x-1/2 -translate-y-1/2"
                  style={{ left: "50%", top: "106px" }}
                >
                  <div
                    className="relative grid h-[60px] w-[60px] place-items-center rounded-[15px]"
                    style={CORE_METAL_STYLE}
                  >
                    <span className="absolute left-[6px] top-[6px] h-[3.5px] w-[3.5px] rounded-full bg-black/25" />
                    <span className="absolute right-[6px] top-[6px] h-[3.5px] w-[3.5px] rounded-full bg-black/25" />
                    <span className="absolute bottom-[6px] left-[6px] h-[3.5px] w-[3.5px] rounded-full bg-black/25" />
                    <span className="absolute bottom-[6px] right-[6px] h-[3.5px] w-[3.5px] rounded-full bg-black/25" />
                    <GeminiIcon className="h-6 w-6" />
                  </div>
                </div>

                {/* NODE 4: X Brushed-Metal Tile (69%) */}
                <div
                  className="absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center"
                  style={{ left: "69%", top: "106px" }}
                >
                  <div
                    className="relative grid h-11 w-11 place-items-center rounded-[11px]"
                    style={METALLIC_NODE_TILE}
                  >
                    <MiniNodeRivets />
                    <XIcon className="h-4 w-4 text-[#141416]" />
                  </div>
                  <span className="mt-1.5 text-[10.5px] font-normal text-black/50">
                    X Radar
                  </span>
                </div>

                {/* NODE 5: Reddit Brushed-Metal Tile (86%) */}
                <div
                  className="absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center"
                  style={{ left: "86%", top: "106px" }}
                >
                  <div
                    className="relative grid h-11 w-11 place-items-center rounded-[11px]"
                    style={METALLIC_NODE_TILE}
                  >
                    <MiniNodeRivets />
                    <RedditIcon className="h-[22px] w-[22px]" />
                  </div>
                  <span className="mt-1.5 text-[10.5px] font-normal text-black/50">
                    Reddit
                  </span>
                </div>
              </div>

              {/* Layered 2-Sheet Metallic Receiver Deck (Preserving Original Depth Stack!) */}
              <div className="relative z-10 mt-1 pt-2">
                {/* Back Layered Receiver Sheet */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-4 top-0 h-5 rounded-t-[10px] border border-black/[0.06] bg-[#eef0f5]"
                />
                {/* Front Receiver Bar */}
                <div className="relative flex items-center justify-between rounded-[11px] border border-black/[0.07] bg-[#f7f8fb] px-3.5 py-2">
                  <div className="flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-[2px] bg-[#FF4500]/75" />
                    <span className="h-2 w-2 rounded-[2px] bg-[#10a37f]/75" />
                    <span className="ml-1 font-mono text-[10.5px] text-black/50">
                      citation-router.ts
                    </span>
                  </div>

                  {/* Dead-Center Brushed-Metal Live Sync Toggle */}
                  <button
                    type="button"
                    onClick={() => setSyncing((s) => !s)}
                    className="inline-flex items-center gap-1.5 rounded-[8px] px-3 py-1 text-[11px] font-medium text-[#141416] transition-transform active:scale-[0.98]"
                    style={SYNC_BUTTON_METAL}
                  >
                    <span
                      aria-hidden="true"
                      className={`h-1.5 w-1.5 rounded-full ${
                        syncing ? "bg-[#E85D26]" : "bg-black/25"
                      }`}
                    />
                    <span>{syncing ? "Live Sync" : "Paused"}</span>
                  </button>

                  <span className="hidden font-mono text-[10.5px] text-black/45 tabular-nums sm:inline">
                    148 citations synced
                  </span>
                </div>
              </div>
            </div>

            {/* Bottom Tray Caption */}
            <div className="px-3.5 pb-3 pt-3">
              <h3 className="text-[15.5px] font-medium leading-[1.25] tracking-[-0.02em] text-[#141416]">
                Integrations with AI &amp; buyer channels
              </h3>
              <p className="mt-1 text-[12px] font-light leading-[1.5] text-black/45">
                Seamlessly sync citations across ChatGPT, Perplexity, and Gemini
                with live X, Product Hunt, and Reddit buyer threads.
              </p>
            </div>
          </article>

          {/* ================================================================
              RIGHT CARD (5 Cols): Pure Apple-Styled Borderless Plush Dispatch Stack
             ================================================================ */}
          <article className="group flex flex-col justify-between rounded-[20px] bg-[#e4e5e9] p-1 transition-colors duration-200 hover:bg-[#d6d8df] lg:col-span-5">
            <div className="relative flex h-[304px] flex-col justify-between overflow-hidden rounded-[16px] bg-white p-5">
              {/* Top Borderless Apple Segmented Channel Switcher */}
              <div className="flex items-center justify-between gap-2">
                <div className="inline-flex items-center rounded-[11px] bg-[#eff1f5] p-1">
                  {INTERCEPT_EVENTS.map((ev, idx) => {
                    const active = idx === eventIdx;
                    return (
                      <button
                        key={ev.channelId}
                        type="button"
                        onClick={() => handleSelectEvent(idx)}
                        className={`relative inline-flex items-center rounded-[8px] px-2.5 py-1 text-[10.5px] transition-colors ${
                          active
                            ? "font-medium text-[#141416]"
                            : "font-normal text-black/45 hover:text-[#141416]"
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="apphub-right-channel-pill"
                            transition={{
                              type: "spring",
                              stiffness: 420,
                              damping: 32,
                            }}
                            className="pointer-events-none absolute inset-0 rounded-[8px] bg-white"
                            style={{
                              boxShadow: "0 1px 3px rgba(15,23,42,0.08)",
                            }}
                          />
                        )}
                        <span className="relative z-10">
                          {ev.channelId === "x"
                            ? "X"
                            : ev.channelId === "ph"
                            ? "Product Hunt"
                            : "Reddit"}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <span className="inline-flex items-center gap-1.5 text-[10.5px] text-black/40">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#10b981]" />
                  <span>{currentEvent.time}</span>
                </span>
              </div>

              {/* Center Apple 3D Borderless Plush Dispatch Stack (Zero Harsh 1px Borders!) */}
              <div className="relative my-auto pb-[13px] pt-2">
                {/* Back Stacked Plush Layer #2 */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-[22px] bottom-0 h-[28px] rounded-b-[18px] bg-[#dce0e8]"
                />
                {/* Middle Stacked Plush Layer #1 */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-[11px] bottom-[6px] h-[30px] rounded-b-[19px] bg-[#e6e9f0]"
                />

                {/* Front Main Borderless Apple Squircle Sheet */}
                <div className="relative z-10 rounded-[20px] bg-[#eff1f5] p-4">
                  {/* Top Row: Authentic 32px Channel Icon + Engine Context + Clean Intent Pill */}
                  <div className="flex items-center justify-between gap-2.5">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <ChannelSquircle id={currentEvent.channelId} />
                      <div className="min-w-0">
                        <div className="truncate text-[12px] font-medium leading-tight tracking-[-0.01em] text-[#141416]">
                          {currentEvent.channelTitle}
                        </div>
                        <div className="mt-0.5 flex items-center gap-1 truncate text-[10px] text-black/45">
                          <span>Cited by</span>
                          <span className="font-medium text-black/65">
                            {currentEvent.engineName}
                          </span>
                        </div>
                      </div>
                    </div>

                    <span className="shrink-0 rounded-full bg-[#dcfce7] px-2 py-0.5 font-mono text-[9.5px] font-medium text-[#15803d]">
                      {currentEvent.intent}
                    </span>
                  </div>

                  {/* Clean Readable Buyer Prompt */}
                  <p className="mt-3 line-clamp-2 text-[12px] font-medium leading-[1.42] tracking-[-0.01em] text-[#141416]/90">
                    “{currentEvent.threadTitle}”
                  </p>

                  {/* Soft Pure-White Borderless Apple Reply Bubble Inside Sheet */}
                  <div
                    className="mt-3 rounded-[14px] bg-white px-3.5 py-2.5"
                    style={{
                      boxShadow: "0 3px 12px -6px rgba(15, 23, 42, 0.10)",
                    }}
                  >
                    <div className="min-h-[32px] text-[11px] font-normal leading-[1.46] text-black/70">
                      <span className="line-clamp-2">
                        {typedDraft}
                        <span
                          aria-hidden="true"
                          className="ml-0.5 inline-block h-3 w-[1.5px] align-middle animate-pulse bg-[#E85D26]"
                        />
                      </span>
                    </div>

                    <div className="mt-2 flex items-center justify-between pt-1">
                      <div className="flex items-center gap-2 text-[10px]">
                        <span className="font-mono font-medium text-[#d64a17]">
                          {currentEvent.lift}
                        </span>
                        <span className="text-black/35">·</span>
                        <span className="text-black/45">
                          {currentEvent.actionTag}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={handleCopyDraft}
                        className="rounded-full bg-[#eff1f5] px-2.5 py-0.5 text-[10px] font-medium text-[#141416] transition-colors hover:bg-[#141416] hover:text-white"
                      >
                        {copiedDraft ? "Copied ✓" : "Copy"}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Tray Caption */}
            <div className="px-3.5 pb-3 pt-3">
              <h3 className="text-[15.5px] font-medium leading-[1.25] tracking-[-0.02em] text-[#141416]">
                Ready before competitors notice
              </h3>
              <p className="mt-1 text-[12px] font-light leading-[1.5] text-black/45">
                While you build, autonomous agents extract cited X, Product
                Hunt, and Reddit discussions and draft replies automatically.
              </p>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
