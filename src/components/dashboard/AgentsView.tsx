"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowUpRight,
  Bell,
  Check,
  Copy,
  ExternalLink,
  Flag,
} from "lucide-react";
import { ChannelIconBadge } from "@/components/audit/AuditChannelBadge";
import type { SourceChannelId } from "@/lib/audit/types";

interface AgentConfig {
  id: string;
  channel: SourceChannelId;
  name: string;
  cadence: string;
  leads7d: number;
  active: boolean;
  accent: string;
}

interface LiveBuyerSignal {
  id: string;
  channel: SourceChannelId;
  handle: string;
  timeAgo: string;
  category: "churn" | "buying" | "recommendation";
  categoryLabel: string;
  intentScore: number;
  competitorMentioned?: string;
  dispatchedTo: ("Slack" | "Telegram")[];
  title: string;
  excerpt: string;
  draftReply: string;
}

const INITIAL_AGENTS: AgentConfig[] = [
  {
    id: "ag-x",
    channel: "x",
    name: "X Churn Radar",
    cadence: "Scans every 15m · 0% spam",
    leads7d: 6,
    active: true,
    accent: "#141416",
  },
  {
    id: "ag-ph",
    channel: "producthunt",
    name: "Product Hunt Radar",
    cadence: "Scans every 30m · Discussions",
    leads7d: 3,
    active: true,
    accent: "#DA552F",
  },
  {
    id: "ag-reddit",
    channel: "reddit",
    name: "Reddit Intent Sniper",
    cadence: "Scans every 15m · 8 subs",
    leads7d: 4,
    active: true,
    accent: "#E85D26",
  },
  {
    id: "ag-hn",
    channel: "hn",
    name: "Ask HN Tech Radar",
    cadence: "Scans every 60m · Eval threads",
    leads7d: 1,
    active: true,
    accent: "#F26522",
  },
];

const BUYER_SIGNALS: LiveBuyerSignal[] = [
  {
    id: "sig-1",
    channel: "x",
    handle: "@elena_growth",
    timeAgo: "18m ago",
    category: "churn",
    categoryLabel: "Competitor Churn",
    intentScore: 96,
    competitorMentioned: "Buffer",
    dispatchedTo: ["Slack", "Telegram"],
    title:
      "Paying $240/mo on Buffer for 8 agency clients feels wild. Switching this week — what flat-tier tool works?",
    excerpt:
      "Direct pricing complaint mentioning Buffer + immediate switching window ('this week').",
    draftReply:
      "Hit the exact same per-channel wall at 6+ clients. Flat-workspace schedulers like Postiz let you run multi-client X + LinkedIn queues without paying per social profile.",
  },
  {
    id: "sig-2",
    channel: "reddit",
    handle: "r/SaaS",
    timeAgo: "42m ago",
    category: "buying",
    categoryLabel: "Direct Buying Intent",
    intentScore: 93,
    competitorMentioned: "Typefully",
    dispatchedTo: ["Slack"],
    title:
      "Need a social scheduler with REST API + LinkedIn/X support under $50/mo — Typefully doesn't cover Threads/YouTube.",
    excerpt:
      "High-intent technical buyer listing exact feature requirements (API + multi-platform) that match Postiz.",
    draftReply:
      "If API + multi-platform (X, LinkedIn, Threads, YouTube) is the requirement, Postiz fits cleanly — open-source or hosted cloud with a full REST API and flat founder pricing.",
  },
  {
    id: "sig-3",
    channel: "producthunt",
    handle: "Product Hunt · Discussion",
    timeAgo: "2h ago",
    category: "recommendation",
    categoryLabel: "Recommendation",
    intentScore: 89,
    dispatchedTo: ["Telegram"],
    title:
      "What AI-assisted social tool are solo founders using in 2026 that doesn't sound generic?",
    excerpt:
      "Active launch-week founder thread receiving high engagement and Perplexity Sonar crawls.",
    draftReply:
      "Postiz lets you store your own tone samples per channel so drafts stay founder-native across X and LinkedIn instead of generic AI templates.",
  },
  {
    id: "sig-4",
    channel: "hn",
    handle: "Ask HN",
    timeAgo: "4h ago",
    category: "churn",
    categoryLabel: "Competitor Churn",
    intentScore: 87,
    competitorMentioned: "Hypefury",
    dispatchedTo: ["Slack"],
    title:
      "Ask HN: Anyone migrated off Hypefury to an open-source self-hosted scheduler?",
    excerpt:
      "Developer founder asking specifically for self-hosted alternatives with Docker support.",
    draftReply:
      "We moved to Postiz via Docker Compose — clean Next.js/NestJS architecture, native API webhooks, and zero vendor lock-in.",
  },
];

function IosMiniToggle({
  checked,
  onChange,
}: {
  checked: boolean;
  onChange: () => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={onChange}
      className={`relative inline-flex h-[20px] w-[36px] shrink-0 items-center rounded-full p-[2px] transition-colors duration-200 ${
        checked ? "bg-[#34C759]" : "bg-black/[0.15]"
      }`}
    >
      <motion.span
        layout
        transition={{ type: "spring", stiffness: 520, damping: 32 }}
        className={`block h-[16px] w-[16px] rounded-full bg-white shadow-[0_1px_2px_rgba(0,0,0,0.2)] ${
          checked ? "ml-auto" : "ml-0"
        }`}
      />
    </button>
  );
}

export function AgentsView() {
  const [agents, setAgents] = useState<AgentConfig[]>(INITIAL_AGENTS);
  const [filter, setFilter] = useState<
    "all" | "churn" | "buying" | "recommendation"
  >("all");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const toggleAgent = (id: string) => {
    setAgents((prev) =>
      prev.map((a) => (a.id === id ? { ...a, active: !a.active } : a))
    );
  };

  const filteredSignals =
    filter === "all"
      ? BUYER_SIGNALS
      : BUYER_SIGNALS.filter((s) => s.category === filter);

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      /* no-op */
    }
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1600);
  };

  return (
    <div className="space-y-5">
      {/* Row 1: 4 Inverted Feature-Card Autonomous Agent Controls */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {agents.map((agent) => (
          <div
            key={agent.id}
            className="rounded-[18px] bg-[#e4e5e9] p-1 transition-colors hover:bg-[#dcdee5]"
          >
            {/* Top Pure White Control Stage */}
            <div className="rounded-[14px] bg-white p-4">
              <div className="flex items-center justify-between gap-2">
                <ChannelIconBadge channel={agent.channel} size="md" />
                <IosMiniToggle
                  checked={agent.active}
                  onChange={() => toggleAgent(agent.id)}
                />
              </div>

              <div className="mt-4 flex items-baseline justify-between gap-2">
                <div>
                  <span className="font-mono text-[24px] font-medium leading-none tabular-nums text-[#141416]">
                    {agent.leads7d}
                  </span>
                  <span className="ml-1.5 text-[11px] font-light text-black/45">
                    leads / 7d
                  </span>
                </div>
                <span
                  className={`rounded-[6px] px-2 py-0.5 font-mono text-[10px] font-medium ${
                    agent.active
                      ? "bg-emerald-500/10 text-emerald-700"
                      : "bg-black/[0.06] text-black/45"
                  }`}
                >
                  {agent.active ? "Running" : "Paused"}
                </span>
              </div>
            </div>

            {/* Bottom Inverted Caption Shelf */}
            <div className="px-3 pb-2 pt-2.5">
              <div className="text-[12.5px] font-medium text-[#141416]">
                {agent.name}
              </div>
              <div className="mt-0.5 text-[11px] font-light text-black/45">
                {agent.cadence}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Row 2: Live 80+ Intent & Churn Feed */}
      <div className="rounded-[20px] bg-[#e4e5e9] p-1">
        <div className="rounded-[16px] bg-white p-5 sm:p-6">
          <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
            <div>
              <h2 className="text-[15.5px] font-medium tracking-[-0.02em] text-[#141416]">
                Live High-Intent &amp; Churn Radar Feed
              </h2>
              <p className="mt-0.5 text-[12px] font-light text-black/45">
                Only threads scoring 80–100 intent pass the 2-stage AI filter and
                trigger instant Slack/Telegram alerts.
              </p>
            </div>

            {/* Filter Bar */}
            <div className="max-w-full overflow-x-auto">
              <div className="inline-flex items-center gap-1 rounded-[10px] bg-[#f2f3f6] p-1">
                {(
                  [
                    { id: "all", label: "All 80+" },
                    { id: "churn", label: "Churn" },
                    { id: "buying", label: "Buying Intent" },
                    { id: "recommendation", label: "Recommendations" },
                  ] as const
                ).map((tab) => {
                  const active = filter === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setFilter(tab.id)}
                      className="relative shrink-0 whitespace-nowrap rounded-[7px] px-2.5 py-1 text-[11.5px] font-medium"
                    >
                      {active && (
                        <motion.span
                          layoutId="agents-filter-pill"
                          transition={{
                            type: "spring",
                            stiffness: 450,
                            damping: 32,
                          }}
                          className="absolute inset-0 rounded-[7px] bg-white"
                        />
                      )}
                      <span
                        className={`relative z-10 ${
                          active ? "text-[#141416]" : "text-black/50"
                        }`}
                      >
                        {tab.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="mt-5 space-y-3">
            {filteredSignals.map((sig) => (
              <div
                key={sig.id}
                className="rounded-[15px] bg-[#f5f6f8] p-4 sm:p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <ChannelIconBadge channel={sig.channel} size="sm" />
                    <span className="text-[13px] font-medium text-[#141416]">
                      {sig.handle}
                    </span>
                    <span className="text-[11px] font-light text-black/40">
                      {sig.timeAgo}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 rounded-[6px] px-2 py-0.5 text-[10.5px] font-medium ${
                        sig.category === "churn"
                          ? "bg-rose-500/10 text-rose-600"
                          : sig.category === "buying"
                            ? "bg-amber-500/10 text-amber-700"
                            : "bg-sky-500/10 text-sky-700"
                      }`}
                    >
                      <Flag className="h-2.5 w-2.5" />
                      {sig.categoryLabel}
                    </span>
                    {sig.competitorMentioned && (
                      <span className="rounded-[6px] bg-white px-2 py-0.5 font-mono text-[10.5px] text-black/60">
                        Mentions {sig.competitorMentioned}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1 rounded-[6px] bg-emerald-500/10 px-2 py-0.5 text-[10.5px] font-medium text-emerald-700">
                      <Bell className="h-2.5 w-2.5" />
                      Sent to {sig.dispatchedTo.join(" & ")}
                    </span>
                    <span className="rounded-[6px] bg-[#141416] px-2 py-0.5 font-mono text-[10.5px] font-medium tabular-nums text-white">
                      {sig.intentScore}%
                    </span>
                  </div>
                </div>

                <h3 className="mt-3 text-[14.5px] font-medium leading-[1.4] text-[#141416]">
                  {sig.title}
                </h3>
                <p className="mt-1 text-[12px] font-light text-black/50">
                  <span className="mr-1 text-black/30">↳</span>
                  {sig.excerpt}
                </p>

                {/* Pre-Drafted Ready Reply */}
                <div className="mt-3.5 rounded-[12px] bg-white p-3.5">
                  <p className="m-0 text-[12.5px] font-normal leading-[1.6] text-[#141416]/85">
                    {sig.draftReply}
                  </p>
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 pt-1">
                    <Link
                      href="/dashboard/citations"
                      className="inline-flex items-center gap-1 text-[11.5px] font-medium text-black/50 no-underline hover:text-[#E85D26]"
                    >
                      Refine in Reply Studio
                      <ArrowUpRight className="h-3 w-3" />
                    </Link>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleCopy(sig.id, sig.draftReply)}
                        className="inline-flex h-[30px] items-center gap-1.5 rounded-[8px] bg-[#f5f6f8] px-3 text-[11.5px] font-medium text-[#141416] transition-colors hover:bg-[#eceef3]"
                      >
                        {copiedId === sig.id ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-emerald-600" />
                            Copied
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5 text-black/45" />
                            Copy reply
                          </>
                        )}
                      </button>
                      <span className="inline-flex h-[30px] items-center gap-1 rounded-[8px] bg-[#141416] px-3 text-[11.5px] font-medium text-white">
                        Open
                        <ExternalLink className="h-3 w-3 opacity-80" />
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
