"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowUpRight,
  Bell,
  CheckCircle2,
  Code2,
  Flag,
  Mail,
  TrendingUp,
} from "lucide-react";
import {
  ChannelIconBadge,
  EngineIconBadge,
} from "@/components/audit/AuditChannelBadge";
import {
  CITATION_STUDIO_ITEMS,
  DASHBOARD_COMPETITORS,
  RETENTION_ACTIVITY_FEED,
  WEEKLY_VISIBILITY_TREND,
  WORKSPACE_PROFILE,
} from "@/lib/dashboard/mockDashboardData";

const SOV_COLORS = [
  { hex: "#3B82F6", softBg: "bg-blue-500/10", text: "text-blue-700" },
  { hex: "#14B8A6", softBg: "bg-teal-500/10", text: "text-teal-700" },
  { hex: "#F59E0B", softBg: "bg-amber-500/10", text: "text-amber-700" },
  { hex: "#E85D26", softBg: "bg-[#E85D26]/10", text: "text-[#E85D26]" },
];

function MiniDonut({ percent, color }: { percent: number; color: string }) {
  const r = 7;
  const c = 2 * Math.PI * r;
  const offset = c - (Math.min(100, Math.max(0, percent)) / 100) * c;
  return (
    <svg
      viewBox="0 0 18 18"
      className="h-[18px] w-[18px] shrink-0 -rotate-90"
      aria-hidden="true"
    >
      <circle
        cx="9"
        cy="9"
        r={r}
        fill="none"
        stroke="rgba(0,0,0,0.08)"
        strokeWidth="2.2"
      />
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

/* Smooth Catmull-Rom cubic Bezier SVG path builder */
function buildSmoothBezierPath(pts: { x: number; y: number }[]): string {
  if (pts.length === 0) return "";
  if (pts.length === 1) return `M ${pts[0].x} ${pts[0].y}`;
  let d = `M ${pts[0].x} ${pts[0].y}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(pts.length - 1, i + 2)];
    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;
    d += ` C ${cp1x.toFixed(2)} ${cp1y.toFixed(2)}, ${cp2x.toFixed(2)} ${cp2y.toFixed(2)}, ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`;
  }
  return d;
}

export function OverviewView() {
  const [selectedWeekIdx, setSelectedWeekIdx] = useState(
    WEEKLY_VISIBILITY_TREND.length - 1
  );
  const [trendSeries, setTrendSeries] = useState<
    "score" | "perplexity" | "chatgpt"
  >("score");
  const [hoveredComp, setHoveredComp] = useState<string | null>(null);

  const activeWeek = WEEKLY_VISIBILITY_TREND[selectedWeekIdx];
  const topActions = CITATION_STUDIO_ITEMS.filter(
    (item) => item.status === "unhandled" || item.status === "saved"
  ).slice(0, 3);

  // Build 32-tick Work Time spectrum array for SOV
  const totalSovSum = DASHBOARD_COMPETITORS.reduce(
    (sum, c) => sum + c.shareOfVoice,
    0
  );
  const totalTicks = 32;
  const spectrumTicks: { domain: string; color: string }[] = [];
  DASHBOARD_COMPETITORS.forEach((comp, idx) => {
    const color = comp.isTarget
      ? "#E85D26"
      : SOV_COLORS[idx]?.hex ?? "#71717a";
    const count =
      idx === DASHBOARD_COMPETITORS.length - 1
        ? Math.max(1, totalTicks - spectrumTicks.length)
        : Math.max(
            1,
            Math.round((comp.shareOfVoice / Math.max(1, totalSovSum)) * totalTicks)
          );
    for (let i = 0; i < count && spectrumTicks.length < totalTicks; i += 1) {
      spectrumTicks.push({ domain: comp.domain, color });
    }
  });

  // Normalized 0..100 coordinates so SVG curve + HTML circular dots align 100% accurately with zero oval distortion
  const maxAxisVal = 50;
  const chartPoints = WEEKLY_VISIBILITY_TREND.map((pt, i) => {
    const val = pt[trendSeries];
    const xPct =
      6 + (i / Math.max(1, WEEKLY_VISIBILITY_TREND.length - 1)) * 88;
    const yPct = 92 - (Math.min(maxAxisVal, val) / maxAxisVal) * 80;
    return { x: xPct, y: yPct, val, ...pt };
  });
  const linePath = buildSmoothBezierPath(chartPoints);
  const areaPath = `${linePath} L ${chartPoints[chartPoints.length - 1].x} 100 L ${chartPoints[0].x} 100 Z`;
  const activePoint = chartPoints[selectedWeekIdx];
  const seriesColor =
    trendSeries === "perplexity"
      ? "#0EA5E9"
      : trendSeries === "chatgpt"
        ? "#10B981"
        : "#E85D26";

  return (
    <div className="space-y-4">
      {/* Row 0: Free, Boxless Editorial Founder Greeting + Profile Avatar directly on #ededed */}
      <div className="flex flex-col justify-between gap-4 px-1 pb-2 pt-1 lg:flex-row lg:items-end">
        <div className="flex items-start gap-4">
          {/* Subtle Double-Hairline Founder Avatar (Free on #ededed, zero heavy shadow) */}
          <div className="mt-0.5 shrink-0 rounded-[14px] border border-black/[0.08] bg-[#f4f4f6] p-[3px]">
            <img
              src="/images/founder-vikas.jpg"
              alt="Vikas Yadav"
              width={52}
              height={52}
              className="block h-[52px] w-[52px] rounded-[11px] border border-black/[0.08] object-cover"
            />
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 font-mono text-[10.5px] text-black/40">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              <span>
                {WORKSPACE_PROFILE.brandName} · {WORKSPACE_PROFILE.domain}
              </span>
              <span>·</span>
              <span>Synced 2h ago</span>
            </div>

            <h2 className="m-0 mt-1 text-[27px] font-medium leading-[1.12] tracking-[-0.032em] text-[#141416] sm:text-[30px]">
              Welcome back, Vikas
            </h2>

            <p className="m-0 mt-1 max-w-[530px] text-[12px] font-light leading-[1.52] text-black/50">
              AI visibility climbed{" "}
              <span className="font-medium text-emerald-700">
                +{WORKSPACE_PROFILE.weeklyDelta} pts
              </span>{" "}
              to{" "}
              <span className="font-medium text-[#141416]">
                {WORKSPACE_PROFILE.visibilityScore}%
              </span>{" "}
              this week — 2 new citations verified on Perplexity &amp;{" "}
              <span className="font-medium text-[#E85D26]">
                4 churn threads
              </span>{" "}
              ready today.
            </p>
          </div>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <Link
            href="/dashboard/citations"
            className="inline-flex h-[34px] items-center gap-1.5 rounded-[10px] bg-[#141416] px-3.5 text-[12px] font-medium text-white no-underline transition-colors hover:bg-[#232328]"
          >
            Jump to top lead
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
          <Link
            href={`/audit/${encodeURIComponent(WORKSPACE_PROFILE.domain)}?instant=1`}
            className="inline-flex h-[34px] items-center gap-1.5 rounded-[10px] bg-white px-3 text-[12px] font-medium text-[#141416] no-underline transition-colors hover:bg-[#f6f7f9]"
          >
            Share audit
          </Link>
        </div>
      </div>

      {/* Row 1: 4 Clean KPI Cards */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[
          {
            label: "AI Visibility Score",
            value: `${WORKSPACE_PROFILE.visibilityScore}%`,
            delta: `+${WORKSPACE_PROFILE.weeklyDelta} pts WoW`,
            deltaClass: "bg-emerald-500/10 text-emerald-700",
            sub: "Up from 18% 4 weeks ago",
            donutPct: WORKSPACE_PROFILE.visibilityScore,
            donutColor: "#E85D26",
            href: "/dashboard/ai-visibility",
          },
          {
            label: "Open Cited Sources",
            value: String(WORKSPACE_PROFILE.openCitedSources),
            delta: "6 high-weight",
            deltaClass: "bg-sky-500/10 text-sky-700",
            sub: "Across X, PH, Reddit & HN",
            donutPct: 68,
            donutColor: "#0EA5E9",
            href: "/dashboard/citations",
          },
          {
            label: "Live Buyer Leads (7d)",
            value: String(WORKSPACE_PROFILE.liveBuyerLeads7d),
            delta: "4 churn alerts",
            deltaClass: "bg-amber-500/10 text-amber-700",
            sub: "Scored 80–100 intent",
            donutPct: 76,
            donutColor: "#F59E0B",
            href: "/dashboard/agents",
          },
          {
            label: "Verified Citations Won",
            value: String(WORKSPACE_PROFILE.verifiedCitationsWon),
            delta: "+3 this week",
            deltaClass: "bg-emerald-500/10 text-emerald-700",
            sub: `${WORKSPACE_PROFILE.aiReferralClicks30d} est. AI clicks / 30d`,
            donutPct: 84,
            donutColor: "#10B981",
            href: "/dashboard/citations",
          },
        ].map((kpi) => (
          <Link
            key={kpi.label}
            href={kpi.href}
            className="group rounded-[18px] bg-[#e4e5e9] p-1 no-underline transition-colors hover:bg-[#d8dae2]"
          >
            {/* Top Pure White Metric Stage */}
            <div className="rounded-[14px] bg-white px-4 py-3.5">
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`rounded-[6px] px-2 py-0.5 font-mono text-[10.5px] font-medium ${kpi.deltaClass}`}
                >
                  {kpi.delta}
                </span>
                <MiniDonut percent={kpi.donutPct} color={kpi.donutColor} />
              </div>

              <div className="mt-3.5 flex items-baseline justify-between gap-2">
                <span className="text-[30px] font-medium leading-none tracking-[-0.035em] tabular-nums text-[#141416]">
                  {kpi.value}
                </span>
                <ArrowUpRight className="h-4 w-4 shrink-0 text-black/25 transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#E85D26]" />
              </div>
            </div>

            {/* Bottom Inverted Feature-Card Caption Shelf */}
            <div className="px-3 pb-2 pt-2.5">
              <div className="truncate text-[12.5px] font-medium text-[#141416]">
                {kpi.label}
              </div>
              <div className="mt-0.5 truncate text-[11px] font-light text-black/45">
                {kpi.sub}
              </div>
            </div>
          </Link>
        ))}
      </div>

      {/* Row 2: Weekly Visibility Retention Trend (7 cols) + Competitor SOV (5 cols) */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        {/* Weekly AI Visibility Progression */}
        <div className="rounded-[20px] bg-[#e4e5e9] p-1 xl:col-span-7">
          <div className="flex h-full flex-col justify-between rounded-[16px] bg-white p-5 sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-[15px] font-medium tracking-[-0.02em] text-[#141416]">
                    Weekly AI Visibility Trend
                  </h2>
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-0.5 font-mono text-[10px] font-medium text-emerald-700">
                    <TrendingUp className="h-2.5 w-2.5" />+
                    {WORKSPACE_PROFILE.monthlyDelta} pts
                  </span>
                </div>
                <p className="mt-0.5 text-[12px] font-light text-black/45">
                  6-week progression · click any point to inspect milestones
                </p>
              </div>

              {/* Clean Curve Series Switcher */}
              <div className="inline-flex rounded-[9px] bg-[#f2f3f6] p-0.5">
                {(
                  [
                    { id: "score", label: "Overall" },
                    { id: "perplexity", label: "Perplexity" },
                    { id: "chatgpt", label: "ChatGPT" },
                  ] as const
                ).map((s) => {
                  const active = trendSeries === s.id;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setTrendSeries(s.id)}
                      className="relative rounded-[7px] px-2.5 py-1 text-[11px] font-medium"
                    >
                      {active && (
                        <motion.span
                          layoutId="trend-series-pill"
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
                        {s.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Crisp Zero-Distortion Smooth Cubic Bezier Chart + Perfectly Round HTML Nodes */}
            <div className="mt-4 rounded-[14px] bg-[#f5f6f8] px-4 pb-3 pt-5">
              <div className="flex gap-3">
                {/* Quiet Y-Axis Scale */}
                <div className="flex h-[136px] shrink-0 flex-col justify-between pb-1 text-right font-mono text-[9.5px] text-black/35">
                  <span>50%</span>
                  <span>25%</span>
                  <span>0%</span>
                </div>

                {/* Plot Area */}
                <div className="relative h-[136px] flex-1">
                  {/* Horizontal dashed gridlines */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 flex flex-col justify-between py-2"
                  >
                    <span className="h-px w-full border-t border-dashed border-black/[0.06]" />
                    <span className="h-px w-full border-t border-dashed border-black/[0.06]" />
                    <span className="h-px w-full border-t border-dashed border-black/[0.08]" />
                  </div>

                  {/* Active Vertical Crosshair */}
                  <motion.div
                    aria-hidden="true"
                    animate={{ left: `${activePoint.x}%` }}
                    transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                    className="pointer-events-none absolute bottom-0 top-1 w-px -translate-x-1/2 border-l border-dashed border-black/15"
                  />

                  {/* Smooth Bezier Curve + Soft Area Fill (vectorEffect prevents stroke skew!) */}
                  <svg
                    viewBox="0 0 100 100"
                    preserveAspectRatio="none"
                    className="absolute inset-0 h-full w-full overflow-visible"
                    aria-label="Weekly AI Visibility Curve"
                  >
                    <defs>
                      <linearGradient
                        id="weekly-trend-fill"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop
                          offset="0%"
                          stopColor={seriesColor}
                          stopOpacity="0.22"
                        />
                        <stop
                          offset="100%"
                          stopColor={seriesColor}
                          stopOpacity="0"
                        />
                      </linearGradient>
                    </defs>

                    <path d={areaPath} fill="url(#weekly-trend-fill)" />
                    <path
                      d={linePath}
                      fill="none"
                      stroke={seriesColor}
                      strokeWidth="2.2"
                      vectorEffect="non-scaling-stroke"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>

                  {/* Perfectly Circular HTML Nodes + Floating Value Tooltip */}
                  {chartPoints.map((pt, idx) => {
                    const active = idx === selectedWeekIdx;
                    return (
                      <button
                        key={pt.week}
                        type="button"
                        onClick={() => setSelectedWeekIdx(idx)}
                        style={{ left: `${pt.x}%`, top: `${pt.y}%` }}
                        aria-label={`${pt.dateRange}: ${pt.val}%`}
                        className="group absolute z-10 -translate-x-1/2 -translate-y-1/2 p-2"
                      >
                        {active && (
                          <span
                            className="pointer-events-none absolute -top-7 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-[6px] bg-[#141416] px-1.5 py-0.5 font-mono text-[10px] font-medium tabular-nums text-white"
                          >
                            {pt.val}%
                          </span>
                        )}
                        <span
                          className={`block rounded-full transition-all duration-200 ${
                            active
                              ? "h-[11px] w-[11px] ring-4 ring-white"
                              : "h-[8px] w-[8px] bg-white ring-2 group-hover:scale-125"
                          }`}
                          style={{
                            backgroundColor: active ? seriesColor : "#ffffff",
                            boxShadow: active
                              ? `0 0 0 3px ${seriesColor}26`
                              : `inset 0 0 0 2px ${seriesColor}`,
                          }}
                        />
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Clean 6-Week X-Axis Selector Strip */}
              <div className="mt-2 grid grid-cols-6 gap-1 pl-9">
                {chartPoints.map((pt, idx) => {
                  const active = idx === selectedWeekIdx;
                  return (
                    <button
                      key={pt.week}
                      type="button"
                      onClick={() => setSelectedWeekIdx(idx)}
                      className={`rounded-[8px] py-1 text-center transition-colors ${
                        active
                          ? "bg-white text-[#141416]"
                          : "text-black/45 hover:bg-white/60 hover:text-[#141416]"
                      }`}
                    >
                      <div className="font-mono text-[9.5px]">
                        {pt.dateRange}
                      </div>
                      <div className="font-mono text-[11px] font-medium tabular-nums">
                        {pt.val}%
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Selected Week Milestone Readout */}
            <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 rounded-[12px] bg-[#f5f6f8] px-3.5 py-2.5 text-[12px]">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                <span className="font-medium text-[#141416]">
                  {activeWeek.week}:
                </span>
                <span className="font-light text-black/60">
                  {activeWeek.milestone}
                </span>
              </div>
              <div className="flex items-center gap-2 font-mono text-[11px] text-black/50">
                <span>ChatGPT {activeWeek.chatgpt}%</span>
                <span>·</span>
                <span>Perplexity {activeWeek.perplexity}%</span>
              </div>
            </div>
          </div>
        </div>

        {/* Competitor SOV Spectrum */}
        <div className="rounded-[20px] bg-[#e4e5e9] p-1 xl:col-span-5">
          <div className="flex h-full flex-col justify-between rounded-[16px] bg-white p-5 sm:p-6">
            <div>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="text-[15px] font-medium tracking-[-0.02em] text-[#141416]">
                    Competitor Share of Voice
                  </h2>
                  <p className="mt-0.5 text-[12px] font-light text-black/45">
                    Weekly shift vs top 3 rivals
                  </p>
                </div>
                <Link
                  href="/dashboard/ai-visibility"
                  className="text-[11.5px] font-medium text-[#E85D26] no-underline hover:opacity-80"
                >
                  Details →
                </Link>
              </div>

              {/* 32-Tick Multi-Hue Spectrum Bar */}
              <div className="mt-5 flex items-center justify-between gap-[3px]">
                {spectrumTicks.map((tick, idx) => {
                  const dimmed =
                    hoveredComp !== null && hoveredComp !== tick.domain;
                  return (
                    <motion.span
                      key={idx}
                      onMouseEnter={() => setHoveredComp(tick.domain)}
                      onMouseLeave={() => setHoveredComp(null)}
                      animate={{
                        scaleY: dimmed ? 0.72 : 1,
                        opacity: dimmed ? 0.22 : 1,
                      }}
                      transition={{ duration: 0.2 }}
                      className="h-[16px] flex-1 cursor-pointer rounded-[3px]"
                      style={{ backgroundColor: tick.color }}
                    />
                  );
                })}
              </div>

              {/* Ranked Rows */}
              <div className="mt-4 space-y-2">
                {DASHBOARD_COMPETITORS.map((comp, idx) => {
                  const colorScheme = comp.isTarget
                    ? SOV_COLORS[3]
                    : SOV_COLORS[idx] ?? SOV_COLORS[0];
                  const isHovered = hoveredComp === comp.domain;
                  return (
                    <div
                      key={comp.domain}
                      onMouseEnter={() => setHoveredComp(comp.domain)}
                      onMouseLeave={() => setHoveredComp(null)}
                      className={`flex items-center justify-between gap-2 rounded-[11px] px-3 py-2.5 transition-colors ${
                        comp.isTarget
                          ? "bg-[#E85D26]/[0.07]"
                          : isHovered
                            ? "bg-[#eff1f5]"
                            : "bg-[#f5f6f8]"
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-2">
                        <span
                          className="h-2.5 w-2.5 shrink-0 rounded-[3px]"
                          style={{ backgroundColor: colorScheme.hex }}
                        />
                        <span className="truncate text-[13px] font-medium text-[#141416]">
                          {comp.name}
                        </span>
                        {comp.isTarget && (
                          <span className="rounded-full bg-[#E85D26] px-1.5 py-0.5 text-[9.5px] font-medium text-white">
                            You
                          </span>
                        )}
                      </div>

                      <div className="flex shrink-0 items-center gap-2.5 font-mono text-[11.5px]">
                        <span
                          className={`rounded-[5px] px-1.5 py-0.5 text-[10px] font-medium ${
                            comp.delta >= 0
                              ? "bg-emerald-500/10 text-emerald-700"
                              : "bg-rose-500/10 text-rose-600"
                          }`}
                        >
                          {comp.delta >= 0 ? `+${comp.delta}%` : `${comp.delta}%`}
                        </span>
                        <span className="w-9 text-right font-medium tabular-nums text-[#141416]">
                          {comp.shareOfVoice}%
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Row 3: Today's Top Actions (7 cols) + Closed-Loop Retention Feed (5 cols) */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        {/* Today's Priority Actions */}
        <div className="rounded-[20px] bg-[#e4e5e9] p-1 xl:col-span-7">
          <div className="rounded-[16px] bg-white p-5 sm:p-6">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="text-[15px] font-medium tracking-[-0.02em] text-[#141416]">
                  Today&apos;s Highest-Impact Actions
                </h2>
                <p className="mt-0.5 text-[12px] font-light text-black/45">
                  Prioritized by buyer intent score &amp; AI engine citation weight
                </p>
              </div>
              <Link
                href="/dashboard/citations"
                className="text-[11.5px] font-medium text-[#E85D26] no-underline hover:opacity-80"
              >
                Open studio →
              </Link>
            </div>

            <div className="mt-4 space-y-2.5">
              {topActions.map((item) => (
                <Link
                  key={item.id}
                  href={`/dashboard/citations?select=${item.id}`}
                  className="group block rounded-[13px] bg-[#f5f6f8] p-3.5 no-underline transition-colors hover:bg-[#eff1f5]"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <ChannelIconBadge channel={item.channel} size="sm" />
                      <span className="text-[12.5px] font-medium text-[#141416]">
                        {item.handle}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-[6px] bg-amber-500/10 px-1.5 py-0.5 font-mono text-[10px] font-medium text-amber-700">
                        <Flag className="h-2.5 w-2.5" />
                        {item.intentScore}% intent
                      </span>
                      <span className="rounded-[6px] bg-emerald-500/10 px-1.5 py-0.5 font-mono text-[10px] font-medium text-emerald-700">
                        {item.estimatedLift}
                      </span>
                    </div>

                    <div className="flex items-center gap-1">
                      {item.citedBy.map((eng) => (
                        <EngineIconBadge key={eng} engine={eng} size="xs" />
                      ))}
                    </div>
                  </div>

                  <div className="mt-2 flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="m-0 truncate text-[13px] font-medium text-[#141416]">
                        {item.title}
                      </p>
                      <p className="m-0 mt-0.5 truncate text-[11.5px] font-light text-black/45">
                        <span className="mr-1 text-black/30">↳</span>
                        {item.context}
                      </p>
                    </div>
                    <ArrowUpRight className="mt-0.5 h-4 w-4 shrink-0 text-black/30 transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#E85D26]" />
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* Closed-Loop Verification & Live Agent Activity */}
        <div className="rounded-[20px] bg-[#e4e5e9] p-1 xl:col-span-5">
          <div className="h-full rounded-[16px] bg-white p-5 sm:p-6">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="text-[15px] font-medium tracking-[-0.02em] text-[#141416]">
                  Live Verification &amp; Agent Feed
                </h2>
                <p className="mt-0.5 text-[12px] font-light text-black/45">
                  Automated 7-day citation checks &amp; instant alerts
                </p>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-0.5 font-mono text-[10px] font-medium text-emerald-700">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                Live
              </span>
            </div>

            <div className="mt-4 space-y-2.5">
              {RETENTION_ACTIVITY_FEED.map((act) => {
                const iconEl =
                  act.type === "verified" ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  ) : act.type === "alert" ? (
                    <Bell className="h-4 w-4 text-amber-600" />
                  ) : act.type === "geo" ? (
                    <Code2 className="h-4 w-4 text-sky-600" />
                  ) : (
                    <Mail className="h-4 w-4 text-[#E85D26]" />
                  );

                const iconBg =
                  act.type === "verified"
                    ? "bg-emerald-500/10"
                    : act.type === "alert"
                      ? "bg-amber-500/10"
                      : act.type === "geo"
                        ? "bg-sky-500/10"
                        : "bg-[#E85D26]/10";

                return (
                  <div
                    key={act.id}
                    className="flex items-start gap-3 rounded-[12px] bg-[#f5f6f8] p-3"
                  >
                    <span
                      className={`mt-0.5 inline-grid h-8 w-8 shrink-0 place-items-center rounded-[9px] ${iconBg}`}
                    >
                      {iconEl}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate text-[12.5px] font-medium text-[#141416]">
                          {act.title}
                        </span>
                        <span className="shrink-0 font-mono text-[10px] text-black/40">
                          {act.time}
                        </span>
                      </div>
                      <p className="m-0 mt-0.5 text-[11.5px] font-light leading-[1.45] text-black/50">
                        {act.detail}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
