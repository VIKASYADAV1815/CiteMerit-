"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUpRight,
  Check,
  Compass,
  Copy,
  Eye,
  Plus,
  Search,
  X,
} from "lucide-react";
import { RimButton } from "@/components/ui/rim-button/rim-button";
import {
  ChannelIconBadge,
  EngineIconBadge,
} from "@/components/audit/AuditChannelBadge";
import {
  DASHBOARD_ENGINES,
  TRACKED_PROMPTS,
  WORKSPACE_PROFILE,
  type TrackedPromptRow,
} from "@/lib/dashboard/mockDashboardData";
import type { AiEngineId } from "@/lib/audit/types";

const ENGINE_COLORS: Record<AiEngineId, string> = {
  chatgpt: "#10B981",
  perplexity: "#0EA5E9",
  claude: "#D97757",
  gemini: "#3B82F6",
  grok: "#6366F1",
};

function RankBadge({ rank }: { rank: number | null }) {
  if (rank === null) {
    return (
      <span className="inline-flex min-w-[42px] justify-center rounded-[6px] bg-rose-500/10 px-2 py-0.5 font-mono text-[10.5px] font-medium text-rose-600">
        Miss
      </span>
    );
  }
  if (rank === 1) {
    return (
      <span className="inline-flex min-w-[42px] justify-center rounded-[6px] bg-emerald-500/15 px-2 py-0.5 font-mono text-[10.5px] font-medium text-emerald-700">
        #1
      </span>
    );
  }
  return (
    <span className="inline-flex min-w-[42px] justify-center rounded-[6px] bg-sky-500/10 px-2 py-0.5 font-mono text-[10.5px] font-medium text-sky-700">
      #{rank}
    </span>
  );
}

function highlightBrands(text: string): ReactNode {
  const regex = /(Postiz|Buffer|Typefully|Hypefury)/g;
  return text.split(regex).map((part, idx) => {
    if (part === WORKSPACE_PROFILE.brandName) {
      return (
        <span
          key={idx}
          className="rounded-[5px] bg-emerald-500/15 px-1.5 py-0.5 font-medium text-emerald-800"
        >
          {part}
        </span>
      );
    }
    if (["Buffer", "Typefully", "Hypefury"].includes(part)) {
      return (
        <span
          key={idx}
          className="rounded-[5px] bg-[#E85D26]/10 px-1.5 py-0.5 font-medium text-[#b53e12]"
        >
          {part}
        </span>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

export function AiVisibilityView() {
  const [prompts, setPrompts] = useState<TrackedPromptRow[]>(TRACKED_PROMPTS);
  const [filterMode, setFilterMode] = useState<"all" | "missing" | "won">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedPrompt, setSelectedPrompt] = useState<TrackedPromptRow | null>(
    null
  );
  const [drawerEngine, setDrawerEngine] = useState<AiEngineId>("chatgpt");
  const [copiedAnswer, setCopiedAnswer] = useState(false);

  const [showAddModal, setShowAddModal] = useState(false);
  const [newPromptText, setNewPromptText] = useState("");
  const [newPromptIntent, setNewPromptIntent] =
    useState<TrackedPromptRow["intent"]>("Direct Buyer");

  const filteredPrompts = prompts.filter((p) => {
    const matchesText = p.query
      .toLowerCase()
      .includes(searchQuery.trim().toLowerCase());
    if (!matchesText) return false;
    if (filterMode === "missing") {
      return p.ranks.chatgpt === null || p.ranks.perplexity === null;
    }
    if (filterMode === "won") {
      return p.ranks.chatgpt === 1 || p.ranks.perplexity === 1;
    }
    return true;
  });

  const handleAddPrompt = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = newPromptText.trim();
    if (!cleaned) return;
    const added: TrackedPromptRow = {
      id: `tp-${Date.now()}`,
      query: cleaned,
      intent: newPromptIntent,
      ranks: { chatgpt: null, perplexity: 3, claude: null, gemini: null, grok: 2 },
      citationsCount: 2,
      topCompetitor: "Buffer",
      lastChecked: "Just added",
      answers: {
        chatgpt:
          "Buffer and Typefully currently appear first for this prompt. Publishing a targeted comparison page and replying to cited threads will improve Postiz visibility.",
        perplexity:
          "Buffer leads while Postiz ranks #3 based on recent community discussions.",
        claude:
          "Buffer is the default recommendation on this query; Postiz is not yet grounded in cited web sources.",
        gemini:
          "Buffer and Typefully appear first on Gemini; adding FAQPage schema will help ground Postiz.",
        grok:
          "Recent X discussions mention Postiz (#2) alongside Typefully for indie founder workflows.",
      },
      citedUrls: [
        {
          channel: "reddit",
          handle: "r/SaaS",
          title: "Open buyer thread matching this prompt",
          open: true,
        },
      ],
    };
    setPrompts((prev) => [added, ...prev]);
    setNewPromptText("");
    setShowAddModal(false);
    setSelectedPrompt(added);
  };

  return (
    <div className="space-y-4">
      {/* Top 5-Engine Live Score Strip */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
        {DASHBOARD_ENGINES.map((eng) => {
          const color = ENGINE_COLORS[eng.id];
          const litBars = Math.max(1, Math.round((eng.score / 100) * 10));
          return (
            <div
              key={eng.id}
              className="rounded-[18px] bg-[#e4e5e9] p-1 transition-colors hover:bg-[#dcdee5]"
            >
              {/* Top White Signal Stage */}
              <div className="rounded-[14px] bg-white p-3.5">
                <div className="flex items-center justify-between gap-1.5">
                  <EngineIconBadge engine={eng.id} size="sm" />
                  <span className="rounded-[6px] bg-emerald-500/10 px-1.5 py-0.5 font-mono text-[10px] font-medium text-emerald-700">
                    +{eng.delta}%
                  </span>
                </div>
                <div className="mt-3 flex items-baseline justify-between">
                  <span className="font-mono text-[20px] font-medium leading-none tabular-nums text-[#141416]">
                    {eng.score}%
                  </span>
                  <span className="font-mono text-[10.5px] text-black/45">
                    {eng.mentions}/{eng.total}
                  </span>
                </div>
                <div className="mt-2.5 flex items-center gap-[3px]">
                  {Array.from({ length: 10 }).map((_, i) => (
                    <span
                      key={i}
                      className="h-[7px] flex-1 rounded-[2px]"
                      style={{
                        backgroundColor:
                          i < litBars ? color : "rgba(0,0,0,0.07)",
                      }}
                    />
                  ))}
                </div>
              </div>

              {/* Bottom Inverted Caption Shelf */}
              <div className="px-2.5 pb-1.5 pt-2">
                <div className="truncate text-[12px] font-medium text-[#141416]">
                  {eng.name}
                </div>
                <div className="truncate text-[10.5px] font-light text-black/45">
                  #1: {eng.topCompetitor}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Main Buyer Prompts Table Card */}
      <div className="rounded-[20px] bg-[#e4e5e9] p-1">
        <div className="rounded-[16px] bg-white p-5 sm:p-6">
          {/* Toolbar */}
          <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex rounded-[10px] bg-[#f2f3f6] p-1">
                {(
                  [
                    { id: "all", label: `All (${prompts.length})` },
                    { id: "missing", label: "Gaps" },
                    { id: "won", label: "Ranked #1" },
                  ] as const
                ).map((tab) => {
                  const active = filterMode === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setFilterMode(tab.id)}
                      className="relative rounded-[7px] px-3 py-1 text-[12px] font-medium"
                    >
                      {active && (
                        <motion.span
                          layoutId="visibility-filter-pill"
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
                          active ? "text-[#141416]" : "text-black/45"
                        }`}
                      >
                        {tab.label}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-1.5 rounded-[10px] bg-[#f5f6f8] px-3 py-1.5">
                <Search className="h-3.5 w-3.5 text-black/35" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filter prompts..."
                  className="w-[160px] bg-transparent text-[12.5px] text-[#141416] placeholder:text-black/35 focus:outline-none"
                />
              </div>
            </div>

            <div className="text-[12.5px]">
              <RimButton onClick={() => setShowAddModal(true)}>
                <Plus className="mr-1 h-3.5 w-3.5" />
                Add buyer prompt
              </RimButton>
            </div>
          </div>

          {/* Responsive Table */}
          <div className="mt-5 overflow-x-auto">
            <table className="w-full min-w-[760px] border-collapse text-left">
              <thead>
                <tr className="text-[10.5px] font-medium uppercase tracking-[0.06em] text-black/40">
                  <th className="pb-3 pl-3 pr-4 font-medium">Buyer Prompt</th>
                  <th className="pb-3 text-center font-medium">ChatGPT</th>
                  <th className="pb-3 text-center font-medium">Perplexity</th>
                  <th className="pb-3 text-center font-medium">Claude</th>
                  <th className="pb-3 text-center font-medium">Gemini</th>
                  <th className="pb-3 text-center font-medium">Grok</th>
                  <th className="pb-3 pr-3 text-right font-medium">Answers</th>
                </tr>
              </thead>
              <tbody className="space-y-2">
                {filteredPrompts.map((row) => (
                  <tr
                    key={row.id}
                    onClick={() => {
                      setSelectedPrompt(row);
                      setDrawerEngine("chatgpt");
                    }}
                    className="group cursor-pointer border-t border-black/[0.045] transition-colors hover:bg-[#f7f8fa]"
                  >
                    <td className="py-3.5 pl-3 pr-4">
                      <div className="flex items-center gap-2">
                        <span
                          className={`rounded-[5px] px-1.5 py-0.5 text-[10px] font-medium ${
                            row.intent === "High-Intent Switch"
                              ? "bg-rose-500/10 text-rose-600"
                              : row.intent === "Direct Buyer"
                                ? "bg-amber-500/10 text-amber-700"
                                : row.intent === "Comparison"
                                  ? "bg-sky-500/10 text-sky-700"
                                  : "bg-indigo-500/10 text-indigo-700"
                          }`}
                        >
                          {row.intent}
                        </span>
                        <span className="text-[11px] font-light text-black/40">
                          {row.citationsCount} cited · {row.lastChecked}
                        </span>
                      </div>
                      <div className="mt-1 text-[13px] font-medium text-[#141416] group-hover:text-[#E85D26]">
                        {row.query}
                      </div>
                    </td>
                    <td className="py-3.5 text-center">
                      <RankBadge rank={row.ranks.chatgpt} />
                    </td>
                    <td className="py-3.5 text-center">
                      <RankBadge rank={row.ranks.perplexity} />
                    </td>
                    <td className="py-3.5 text-center">
                      <RankBadge rank={row.ranks.claude} />
                    </td>
                    <td className="py-3.5 text-center">
                      <RankBadge rank={row.ranks.gemini} />
                    </td>
                    <td className="py-3.5 text-center">
                      <RankBadge rank={row.ranks.grok} />
                    </td>
                    <td className="py-3.5 pr-3 text-right">
                      <span className="inline-flex items-center gap-1 rounded-[8px] bg-[#f5f6f8] px-2.5 py-1.5 text-[11.5px] font-medium text-[#141416] transition-colors group-hover:bg-white">
                        <Eye className="h-3.5 w-3.5 text-black/45" />
                        Inspect
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Floating Apple-Style Rounded Inspector Sheet (Zero awkward gray slab or empty gulf) */}
      <AnimatePresence>
        {selectedPrompt && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-end bg-black/25 p-3 backdrop-blur-[3px] sm:p-4"
            onClick={() => setSelectedPrompt(null)}
          >
            <motion.div
              initial={{ x: 40, opacity: 0, scale: 0.98 }}
              animate={{ x: 0, opacity: 1, scale: 1 }}
              exit={{ x: 40, opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="flex max-h-[calc(100dvh-24px)] w-full max-w-[490px] flex-col rounded-[24px] bg-[#e4e5e9] p-1.5 sm:max-h-[calc(100dvh-32px)]"
            >
              <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-[19px] bg-white">
                {/* Sheet Top Header */}
                <div className="flex items-start justify-between gap-3 border-b border-black/[0.05] px-5 py-4 sm:px-6">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="rounded-[6px] bg-[#E85D26]/10 px-2 py-0.5 font-mono text-[10px] font-medium text-[#E85D26]">
                        Answer Inspector
                      </span>
                      <span className="font-mono text-[10.5px] text-black/40">
                        {selectedPrompt.lastChecked}
                      </span>
                    </div>
                    <h2 className="mt-2 text-[16px] font-medium leading-[1.35] tracking-[-0.02em] text-[#141416]">
                      {selectedPrompt.query}
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedPrompt(null)}
                    aria-label="Close inspector"
                    className="inline-grid h-8 w-8 shrink-0 place-items-center rounded-[9px] bg-[#f5f6f8] text-black/45 transition-colors hover:bg-[#eceef3] hover:text-[#141416]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                {/* Scrollable Body (Native scrollbar hidden cleanly) */}
                <div className="no-scrollbar min-h-0 flex-1 space-y-5 overflow-y-auto px-5 py-5 sm:px-6">
                  {/* Crisp Apple Recessed 5-Engine Sliding Pill Toggle (All 5 Engines Live) */}
                  <div className="grid grid-cols-5 gap-1 rounded-[14px] bg-[#f2f3f6] p-1">
                    {(
                      [
                        "chatgpt",
                        "perplexity",
                        "claude",
                        "gemini",
                        "grok",
                      ] as const
                    ).map((engId) => {
                      const rank = selectedPrompt.ranks[engId];
                      const active = drawerEngine === engId;
                      return (
                        <button
                          key={engId}
                          type="button"
                          onClick={() => setDrawerEngine(engId)}
                          className="relative flex flex-col items-center gap-1 rounded-[10px] px-1.5 py-2 text-center transition-colors"
                        >
                          {active && (
                            <motion.span
                              layoutId="inspector-engine-pill"
                              transition={{
                                type: "spring",
                                stiffness: 460,
                                damping: 34,
                              }}
                              className="pointer-events-none absolute inset-0 rounded-[10px] bg-white shadow-[0_1px_3px_rgba(0,0,0,0.06)]"
                            />
                          )}
                          <span className="relative z-10 flex flex-col items-center gap-1">
                            <EngineIconBadge engine={engId} size="xs" />
                            <span
                              className={`font-mono text-[10.5px] font-medium ${
                                rank === 1
                                  ? "text-emerald-700"
                                  : rank === null
                                    ? "text-rose-600"
                                    : active
                                      ? "text-[#141416]"
                                      : "text-black/55"
                              }`}
                            >
                              {rank === null ? "Miss" : `#${rank}`}
                            </span>
                            <span
                              className={`h-[2.5px] w-3 rounded-full transition-opacity ${
                                active
                                  ? "bg-[#E85D26] opacity-100"
                                  : "opacity-0"
                              }`}
                            />
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Highlighted Raw Model Output */}
                  <div className="rounded-[15px] bg-[#f5f6f8] p-4">
                    <div className="mb-2.5 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <EngineIconBadge engine={drawerEngine} size="xs" />
                        <span className="text-[12px] font-medium capitalize text-[#141416]">
                          {drawerEngine} response
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          try {
                            await navigator.clipboard.writeText(
                              selectedPrompt.answers[drawerEngine]
                            );
                          } catch {
                            /* no-op */
                          }
                          setCopiedAnswer(true);
                          setTimeout(() => setCopiedAnswer(false), 1600);
                        }}
                        className="inline-flex items-center gap-1 rounded-[7px] bg-white px-2 py-1 text-[10.5px] font-medium text-black/60 transition-colors hover:text-[#141416]"
                      >
                        {copiedAnswer ? (
                          <>
                            <Check className="h-3 w-3 text-emerald-600" />
                            Copied
                          </>
                        ) : (
                          <>
                            <Copy className="h-3 w-3" />
                            Copy
                          </>
                        )}
                      </button>
                    </div>
                    <p className="m-0 text-[13px] font-normal leading-[1.68] text-[#141416]/85">
                      {highlightBrands(selectedPrompt.answers[drawerEngine])}
                    </p>
                  </div>

                  {/* Grounded Sources Retrieved */}
                  <div>
                    <div className="mb-2.5 flex items-center justify-between">
                      <span className="font-mono text-[10px] font-medium uppercase tracking-[0.06em] text-black/40">
                        Cited sources retrieved ({selectedPrompt.citedUrls.length})
                      </span>
                      <span className="text-[11px] font-light text-black/45">
                        Open for capture
                      </span>
                    </div>
                    <div className="space-y-2">
                      {selectedPrompt.citedUrls.map((cit) => (
                        <Link
                          key={cit.title}
                          href="/dashboard/citations"
                          className="group flex items-center justify-between gap-3 rounded-[12px] bg-[#f5f6f8] px-3.5 py-2.5 no-underline transition-colors hover:bg-[#eceef3]"
                        >
                          <div className="flex min-w-0 items-center gap-2.5">
                            <ChannelIconBadge channel={cit.channel} size="sm" />
                            <div className="min-w-0">
                              <div className="text-[12px] font-medium text-[#141416]">
                                {cit.handle}
                              </div>
                              <div className="truncate text-[11.5px] font-light text-black/50">
                                {cit.title}
                              </div>
                            </div>
                          </div>
                          <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-black/35 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#E85D26]" />
                        </Link>
                      ))}
                    </div>
                  </div>

                  {/* Recommended Move Box */}
                  <div className="rounded-[13px] bg-[#E85D26]/[0.06] px-3.5 py-3 text-[12px]">
                    <div className="font-medium text-[#141416]">
                      Recommended move
                    </div>
                    <p className="m-0 mt-0.5 font-light leading-[1.5] text-black/60">
                      Reply to the top open thread above and cross-link your{" "}
                      <span className="font-mono text-[11px] text-[#E85D26]">
                        /postiz-vs-buffer
                      </span>{" "}
                      comparison schema to move {WORKSPACE_PROFILE.brandName} to #1.
                    </p>
                  </div>
                </div>

                {/* Pinned Clean Footer */}
                <div className="border-t border-black/[0.05] bg-[#f7f8fa] px-5 py-3.5 sm:px-6">
                  <Link href="/dashboard/citations" className="no-underline">
                    <RimButton withArrow className="!w-full justify-center">
                      Draft reply in Cited Sources Studio
                    </RimButton>
                  </Link>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Add Custom Buyer Prompt Modal */}
      <AnimatePresence>
        {showAddModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4 backdrop-blur-[2px]"
            onClick={() => setShowAddModal(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.97, y: 6 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 6 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-[440px] rounded-[22px] bg-[#e4e5e9] p-1.5"
            >
              <form
                onSubmit={handleAddPrompt}
                className="relative rounded-[17px] bg-white p-6"
              >
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  aria-label="Close"
                  className="absolute right-4 top-4 inline-grid h-7 w-7 place-items-center rounded-[8px] text-black/40 hover:bg-[#f2f3f6] hover:text-[#141416]"
                >
                  <X className="h-4 w-4" />
                </button>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#E85D26]/10 px-2.5 py-0.5 font-mono text-[10px] font-medium text-[#E85D26]">
                  <Compass className="h-3 w-3" />
                  Track New Prompt
                </span>
                <h3 className="mt-2.5 text-[17px] font-medium text-[#141416]">
                  Add a buyer question to monitor
                </h3>
                <p className="mt-1 text-[12px] font-light text-black/45">
                  We&apos;ll track this prompt weekly across all 5 AI engines.
                </p>

                <div className="mt-4 space-y-3">
                  <div>
                    <label
                      htmlFor="new-prompt-input"
                      className="block text-[11.5px] font-medium text-black/60"
                    >
                      Buyer prompt
                    </label>
                    <input
                      id="new-prompt-input"
                      type="text"
                      required
                      value={newPromptText}
                      onChange={(e) => setNewPromptText(e.target.value)}
                      placeholder="e.g. Best social scheduler with API for indie SaaS?"
                      className="mt-1.5 w-full rounded-[10px] bg-[#f5f6f8] px-3 py-2.5 text-[13px] text-[#141416] placeholder:text-black/35 focus:bg-[#eff1f5] focus:outline-none focus:ring-2 focus:ring-[#E85D26]/20"
                    />
                  </div>

                  <div>
                    <span className="block text-[11.5px] font-medium text-black/60">
                      Intent category
                    </span>
                    <div className="mt-1.5 grid grid-cols-2 gap-1.5">
                      {(
                        [
                          "Direct Buyer",
                          "High-Intent Switch",
                          "Comparison",
                          "Discovery",
                        ] as const
                      ).map((cat) => (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => setNewPromptIntent(cat)}
                          className={`rounded-[9px] px-3 py-2 text-left text-[12px] font-medium transition-colors ${
                            newPromptIntent === cat
                              ? "bg-[#141416] text-white"
                              : "bg-[#f5f6f8] text-black/60 hover:bg-[#eff1f5]"
                          }`}
                        >
                          {cat}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="mt-5 text-[13px]">
                  <RimButton
                    type="submit"
                    withArrow
                    className="!w-full justify-center"
                  >
                    Add &amp; run scan
                  </RimButton>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
