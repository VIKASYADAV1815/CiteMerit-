"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Bell,
  Bot,
  Code2,
  Compass,
  FileCode2,
  Globe,
  LayoutGrid,
  MessageSquareQuote,
  Radar,
  Zap,
} from "lucide-react";

export type AuditNavSectionId =
  | "overview"
  | "prompts"
  | "sources"
  | "geo-gap";

interface AuditSidebarProps {
  domain: string;
  brandName: string;
  activeSection: AuditNavSectionId;
  promptCount: number;
  sourcesCount: number;
  missingGeoCount: number;
  onSelectSection: (id: AuditNavSectionId) => void;
  onUnlockClick: () => void;
}

const LOCKED_WORKSPACE_ITEMS = [
  { id: "agents", label: "24/7 AI Agents", icon: Bot },
  { id: "geo-studio", label: "GEO Page Studio", icon: FileCode2 },
  { id: "alerts", label: "Live Alert Routing", icon: Bell },
  { id: "radar", label: "Competitor Radar", icon: Radar },
] as const;

/* Warm golden-yellow gradient lock icon for Pro Workspace items */
function GoldenLockIcon({ idSuffix }: { idSuffix: string }) {
  const gradId = `gold-lock-${idSuffix}`;
  return (
    <span className="inline-grid h-[20px] w-[20px] shrink-0 place-items-center rounded-[6px] bg-amber-400/15">
      <svg
        viewBox="0 0 24 24"
        fill="none"
        className="h-[11.5px] w-[11.5px]"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="24" y2="24" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FACC15" />
            <stop offset="55%" stopColor="#F59E0B" />
            <stop offset="100%" stopColor="#D97706" />
          </linearGradient>
        </defs>
        <path
          d="M7 11V7.5a5 5 0 0 1 10 0V11"
          stroke={`url(#${gradId})`}
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <rect
          x="4.5"
          y="10.5"
          width="15"
          height="10.5"
          rx="3"
          fill={`url(#${gradId})`}
        />
        <circle cx="12" cy="15.5" r="1.4" fill="#FFFBEB" />
      </svg>
    </span>
  );
}

export function AuditSidebar({
  domain,
  brandName,
  activeSection,
  promptCount,
  sourcesCount,
  missingGeoCount,
  onSelectSection,
  onUnlockClick,
}: AuditSidebarProps) {
  const reportNav: {
    id: AuditNavSectionId;
    label: string;
    icon: typeof LayoutGrid;
    badge?: string;
    accent?: boolean;
  }[] = [
    { id: "overview", label: "Overview", icon: LayoutGrid },
    {
      id: "prompts",
      label: "Buyer Prompts",
      icon: Compass,
      badge: String(promptCount),
    },
    {
      id: "sources",
      label: "Cited Sources",
      icon: MessageSquareQuote,
      badge: String(sourcesCount),
      accent: true,
    },
    {
      id: "geo-gap",
      label: "GEO Schema Gap",
      icon: Code2,
      badge: `${missingGeoCount}`,
    },
  ];

  const remainingSources = Math.max(1, sourcesCount - 2);

  return (
    <aside className="hidden w-[240px] shrink-0 lg:block">
      <div className="sticky top-0 flex h-dvh flex-col justify-between px-4 py-5">
        <div>
          {/* Brand Row */}
          <div className="flex items-center justify-between px-2">
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-[#141416] no-underline transition-opacity hover:opacity-75"
            >
              <svg
                viewBox="0 0 22 22"
                fill="none"
                className="h-[19px] w-[19px]"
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
                className="text-[14.5px] font-medium tracking-[-0.02em] text-[#141416]"
              >
                CiteSniper
              </span>
            </Link>
            <span className="inline-flex items-center gap-1 rounded-full bg-white/85 px-2 py-0.5 font-mono text-[9.5px] uppercase tracking-[0.06em] text-black/45">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Audit
            </span>
          </div>

          {/* Inverted Feature-Card Style Target Domain Box */}
          <div className="mt-5 rounded-[16px] bg-[#e4e5e9] p-1">
            <div className="flex items-center gap-2.5 rounded-[12px] bg-white px-3 py-2.5">
              <span className="inline-grid h-7 w-7 shrink-0 place-items-center rounded-[8px] bg-[#f5f6f8] text-[#E85D26]">
                <Globe className="h-3.5 w-3.5" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="truncate text-[13px] font-medium leading-tight text-[#141416]">
                  {brandName}
                </div>
                <div className="truncate text-[11px] font-light text-black/45">
                  {domain}
                </div>
              </div>
            </div>
            <div className="flex items-center justify-between px-2.5 pb-1.5 pt-2 text-[10.5px]">
              <span className="font-medium text-black/55">Public snapshot</span>
              <span className="inline-flex items-center gap-1 font-mono text-[10px] text-emerald-700">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                Live
              </span>
            </div>
          </div>

          {/* Section 1: Audit Report Nav */}
          <div className="mt-6">
            <div className="px-2.5 text-[10.5px] font-medium uppercase tracking-[0.06em] text-black/35">
              Audit Report
            </div>
            <nav aria-label="Audit sections" className="mt-2 space-y-0.5">
              {reportNav.map((item) => {
                const Icon = item.icon;
                const active = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelectSection(item.id)}
                    className="relative flex w-full items-center justify-between rounded-[11px] px-2.5 py-2 text-left text-[13px] transition-colors"
                  >
                    {active && (
                      <motion.span
                        layoutId="audit-sidebar-active"
                        transition={{
                          type: "spring",
                          stiffness: 430,
                          damping: 34,
                        }}
                        className="pointer-events-none absolute inset-0 rounded-[11px] bg-white"
                      />
                    )}
                    <span
                      className={`relative z-10 flex items-center gap-2.5 ${
                        active
                          ? "font-medium text-[#141416]"
                          : "font-normal text-black/55 hover:text-[#141416]"
                      }`}
                    >
                      <Icon
                        className={`h-[15px] w-[15px] ${
                          active ? "text-[#E85D26]" : "text-black/40"
                        }`}
                      />
                      {item.label}
                    </span>
                    {item.badge && (
                      <span
                        className={`relative z-10 rounded-full px-1.5 py-0.5 font-mono text-[10px] tabular-nums ${
                          item.accent
                            ? "bg-[#E85D26]/10 font-medium text-[#E85D26]"
                            : active
                              ? "bg-[#f2f3f6] text-black/60"
                              : "text-black/40"
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Section 2: Full Workspace Preview with Golden-Yellow Gradient Lock Icons */}
          <div className="mt-6">
            <div className="flex items-center justify-between px-2.5">
              <span className="text-[10.5px] font-medium uppercase tracking-[0.06em] text-black/35">
                Full Workspace
              </span>
              <span className="rounded-full bg-amber-400/15 px-1.5 py-0.5 font-mono text-[9px] font-medium text-amber-700">
                PRO
              </span>
            </div>
            <div className="mt-2 space-y-0.5">
              {LOCKED_WORKSPACE_ITEMS.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={onUnlockClick}
                    className="group flex w-full items-center justify-between rounded-[11px] px-2.5 py-2 text-left text-[13px] text-black/50 transition-colors hover:bg-white/70 hover:text-[#141416]"
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="h-[15px] w-[15px] text-black/35 transition-colors group-hover:text-black/65" />
                      <span>{item.label}</span>
                    </span>
                    <GoldenLockIcon idSuffix={item.id} />
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Bottom Clean White Upgrade Card with Smoothly Moving Orange Gradient Border */}
        <div className="relative overflow-hidden rounded-[17px] bg-[#e4e5e9] p-[2px]">
          {/* Animated Orbiting Warm Orange Gradient Border */}
          <motion.div
            aria-hidden="true"
            animate={{ rotate: 360 }}
            transition={{
              duration: 5.5,
              repeat: Infinity,
              ease: "linear",
            }}
            className="pointer-events-none absolute -inset-[80%]"
            style={{
              background:
                "conic-gradient(from 0deg, transparent 0deg, transparent 205deg, rgba(251,146,60,0.45) 250deg, #E85D26 295deg, #FBBF24 330deg, transparent 360deg)",
            }}
          />

          {/* Crisp White Inner Card Surface */}
          <div className="relative z-10 rounded-[15px] bg-white p-3.5">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-[11.5px] font-medium text-[#141416]">
                <span className="inline-grid h-5 w-5 place-items-center rounded-[6px] bg-[#E85D26]/10 text-[#E85D26]">
                  <Zap className="h-3 w-3" />
                </span>
                Free Snapshot
              </span>
              <span className="rounded-full bg-[#f5f6f8] px-2 py-0.5 font-mono text-[10px] tabular-nums text-black/50">
                2/{sourcesCount}
              </span>
            </div>

            <div className="mt-2.5 text-[13px] font-medium leading-[1.3] tracking-[-0.015em] text-[#141416]">
              Unlock {remainingSources} hidden sources
            </div>
            <p className="mt-1 text-[11.5px] font-light leading-[1.45] text-black/45">
              24/7 AI buyer agents &amp; GEO pages for{" "}
              <span className="font-normal text-[#141416]">{domain}</span>.
            </p>

            <button
              type="button"
              onClick={onUnlockClick}
              className="group mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-[10px] bg-[#141416] px-3 py-2 text-[12px] font-medium text-white transition-colors hover:bg-[#232327]"
            >
              <span>Unlock workspace</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5" />
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
}
