"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  Bookmark,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  ShieldCheck,
} from "lucide-react";
import { RimButton } from "@/components/ui/rim-button/rim-button";
import {
  ChannelIconBadge,
  EngineIconBadge,
  getChannelLabel,
} from "@/components/audit/AuditChannelBadge";
import {
  CITATION_STUDIO_ITEMS,
  type CitationPipelineStatus,
  type CitationStudioItem,
} from "@/lib/dashboard/mockDashboardData";
import type { ReplyToneId, SourceChannelId } from "@/lib/audit/types";

const STATUS_TABS: { id: "all" | CitationPipelineStatus; label: string }[] = [
  { id: "all", label: "All" },
  { id: "unhandled", label: "Unhandled" },
  { id: "saved", label: "Saved" },
  { id: "captured", label: "Captured" },
  { id: "verified", label: "Verified Cited" },
];

const CHANNEL_FILTERS: { id: "all" | SourceChannelId; label: string }[] = [
  { id: "all", label: "All channels" },
  { id: "x", label: "X" },
  { id: "producthunt", label: "Product Hunt" },
  { id: "reddit", label: "Reddit" },
  { id: "hn", label: "Ask HN" },
];

const TONES: { id: ReplyToneId; label: string }[] = [
  { id: "no-link", label: "No-link value" },
  { id: "founder", label: "Founder story" },
  { id: "direct", label: "Direct reply" },
];

function StatusPill({ status }: { status: CitationPipelineStatus }) {
  if (status === "verified") {
    return (
      <span className="inline-flex items-center gap-1 rounded-[6px] bg-emerald-500/15 px-2 py-0.5 text-[10px] font-medium text-emerald-700">
        <CheckCircle2 className="h-3 w-3" />
        Verified Cited
      </span>
    );
  }
  if (status === "captured") {
    return (
      <span className="rounded-[6px] bg-sky-500/10 px-2 py-0.5 text-[10px] font-medium text-sky-700">
        Captured · 7d check
      </span>
    );
  }
  if (status === "saved") {
    return (
      <span className="rounded-[6px] bg-amber-500/10 px-2 py-0.5 text-[10px] font-medium text-amber-700">
        Saved
      </span>
    );
  }
  return (
    <span className="rounded-[6px] bg-[#E85D26]/10 px-2 py-0.5 text-[10px] font-medium text-[#E85D26]">
      Action needed
    </span>
  );
}

export function CitationsStudioView({
  initialSelectId,
}: {
  initialSelectId?: string;
}) {
  const [items, setItems] = useState<CitationStudioItem[]>(
    CITATION_STUDIO_ITEMS
  );
  const [statusFilter, setStatusFilter] = useState<
    "all" | CitationPipelineStatus
  >("all");
  const [channelFilter, setChannelFilter] = useState<"all" | SourceChannelId>(
    "all"
  );
  const [selectedId, setSelectedId] = useState(
    initialSelectId && CITATION_STUDIO_ITEMS.some((i) => i.id === initialSelectId)
      ? initialSelectId
      : CITATION_STUDIO_ITEMS[0].id
  );
  const [tone, setTone] = useState<ReplyToneId>("no-link");
  const [customDrafts, setCustomDrafts] = useState<Record<string, string>>({});
  const [copied, setCopied] = useState(false);

  const filtered = items.filter((item) => {
    if (statusFilter !== "all" && item.status !== statusFilter) return false;
    if (channelFilter !== "all" && item.channel !== channelFilter) return false;
    return true;
  });

  const activeItem =
    filtered.find((i) => i.id === selectedId) ??
    filtered[0] ??
    items.find((i) => i.id === selectedId) ??
    items[0];

  const draftKey = `${activeItem.id}:${tone}`;
  const currentDraft = customDrafts[draftKey] ?? activeItem.replies[tone];

  const updateStatus = (id: string, nextStatus: CitationPipelineStatus) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, status: nextStatus } : item
      )
    );
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(currentDraft);
    } catch {
      /* no-op */
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const countFor = (status: "all" | CitationPipelineStatus) =>
    status === "all"
      ? items.length
      : items.filter((i) => i.status === status).length;

  return (
    <div className="space-y-4">
      {/* Top Pipeline Status & Channel Filter Strip */}
      <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
        <div className="max-w-full overflow-x-auto">
          <div className="inline-flex items-center gap-1 rounded-[12px] bg-[#e4e5e9] p-1">
            {STATUS_TABS.map((tab) => {
              const active = statusFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setStatusFilter(tab.id)}
                  className="relative shrink-0 whitespace-nowrap rounded-[9px] px-3 py-1.5 text-[12px] font-medium"
                >
                  {active && (
                    <motion.span
                      layoutId="citation-status-tab"
                      transition={{
                        type: "spring",
                        stiffness: 450,
                        damping: 34,
                      }}
                      className="absolute inset-0 rounded-[9px] bg-white"
                    />
                  )}
                  <span
                    className={`relative z-10 inline-flex items-center gap-1.5 ${
                      active ? "text-[#141416]" : "text-black/50"
                    }`}
                  >
                    <span>{tab.label}</span>
                    <span className="font-mono text-[10.5px] opacity-60">
                      {countFor(tab.id)}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="max-w-full overflow-x-auto">
          <div className="inline-flex items-center gap-1 rounded-[11px] bg-white p-1">
            {CHANNEL_FILTERS.map((ch) => {
              const active = channelFilter === ch.id;
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => setChannelFilter(ch.id)}
                  className={`shrink-0 whitespace-nowrap rounded-[8px] px-2.5 py-1 text-[11.5px] font-medium transition-colors ${
                    active
                      ? "bg-[#141416] text-white"
                      : "text-black/50 hover:text-[#141416]"
                  }`}
                >
                  {ch.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Split Studio */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12 xl:items-start">
        {/* Left: Cited Threads Queue */}
        <div className="space-y-2 xl:col-span-5">
          {filtered.length === 0 ? (
            <div className="rounded-[20px] bg-[#e4e5e9] p-1">
              <div className="rounded-[16px] bg-white p-8 text-center">
                <p className="text-[13.5px] font-medium text-[#141416]">
                  No threads match this filter
                </p>
                <p className="mt-1 text-[12px] font-light text-black/45">
                  Try switching back to All channels or status tabs.
                </p>
              </div>
            </div>
          ) : (
            filtered.map((item) => {
              const selected = item.id === activeItem.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedId(item.id)}
                  className="relative block w-full rounded-[15px] p-4 text-left transition-colors hover:bg-black/[0.025]"
                >
                  {selected && (
                    <motion.span
                      layoutId="studio-selected-card"
                      transition={{
                        type: "spring",
                        stiffness: 430,
                        damping: 34,
                      }}
                      className="pointer-events-none absolute inset-0 rounded-[15px] bg-white"
                    />
                  )}
                  <div className="relative z-10">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <ChannelIconBadge channel={item.channel} size="sm" />
                        <span className="text-[12.5px] font-medium text-[#141416]">
                          {item.handle}
                        </span>
                      </div>
                      <StatusPill status={item.status} />
                    </div>

                    <p
                      className={`mt-2 text-[13px] leading-[1.42] ${
                        selected
                          ? "font-medium text-[#141416]"
                          : "font-normal text-black/65"
                      }`}
                    >
                      {item.title}
                    </p>

                    <div className="mt-2.5 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1">
                        {item.citedBy.map((eng) => (
                          <EngineIconBadge key={eng} engine={eng} size="xs" />
                        ))}
                      </div>
                      <div className="flex items-center gap-1.5 font-mono text-[10.5px]">
                        <span className="rounded-[5px] bg-amber-500/10 px-1.5 py-0.5 font-medium text-amber-700">
                          {item.intentScore}%
                        </span>
                        <span className="rounded-[5px] bg-emerald-500/10 px-1.5 py-0.5 font-medium text-emerald-700">
                          {item.estimatedLift}
                        </span>
                      </div>
                    </div>
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* Right: Locked-Height Interactive 3-Tone Anti-Ban Reply Composer */}
        <div className="rounded-[20px] bg-[#e4e5e9] p-1 xl:sticky xl:top-[76px] xl:col-span-7">
          <div className="flex min-h-[470px] flex-col justify-between rounded-[16px] bg-white p-5 sm:p-6">
            <div>
              {/* Composer Header */}
              <div className="flex flex-wrap items-center justify-between gap-2.5">
                <div className="flex items-center gap-2.5">
                  <ChannelIconBadge channel={activeItem.channel} size="md" />
                  <div>
                    <div className="text-[13.5px] font-medium text-[#141416]">
                      {activeItem.handle}
                    </div>
                    <div className="text-[11px] font-light text-black/45">
                      {activeItem.meta}
                    </div>
                  </div>
                </div>
                <StatusPill status={activeItem.status} />
              </div>

              {/* Verified Citation Win Banner (Closed-Loop Retention Proof) */}
              {activeItem.status === "verified" && activeItem.verifiedNote && (
                <div className="mt-4 flex items-center gap-2 rounded-[11px] bg-emerald-500/10 px-3.5 py-2.5 text-[12px] font-medium text-emerald-800">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                  <span>{activeItem.verifiedNote}</span>
                </div>
              )}

              {/* Thread Title + AI Retrieval Context (Locked Min-Height) */}
              <div className="mt-4 min-h-[96px]">
                <h2 className="m-0 text-[16px] font-medium leading-[1.38] tracking-[-0.02em] text-[#141416]">
                  {activeItem.title}
                </h2>
                <p className="mt-1.5 text-[12.5px] font-light leading-[1.55] text-black/50">
                  {activeItem.context}
                </p>
              </div>

              {/* Tone Selector + Rule Check */}
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2.5">
                <span className="inline-flex items-center gap-1.5 text-[11.5px] font-medium text-emerald-700">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Rule-checked for {getChannelLabel(activeItem.channel)}
                </span>

                <div className="inline-flex rounded-[10px] bg-[#f2f3f6] p-0.5">
                  {TONES.map((t) => {
                    const active = tone === t.id;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setTone(t.id)}
                        className="relative rounded-[8px] px-2.5 py-1 text-[11.5px] font-medium"
                      >
                        {active && (
                          <motion.span
                            layoutId="studio-tone-pill"
                            transition={{
                              type: "spring",
                              stiffness: 450,
                              damping: 32,
                            }}
                            className="absolute inset-0 rounded-[8px] bg-white"
                          />
                        )}
                        <span
                          className={`relative z-10 ${
                            active ? "text-[#141416]" : "text-black/50"
                          }`}
                        >
                          {t.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Editable Reply Well */}
              <div className="mt-3 rounded-[14px] bg-[#f5f6f8] p-3.5 focus-within:ring-2 focus-within:ring-[#E85D26]/20">
                <textarea
                  rows={5}
                  value={currentDraft}
                  onChange={(e) =>
                    setCustomDrafts((prev) => ({
                      ...prev,
                      [draftKey]: e.target.value,
                    }))
                  }
                  aria-label="Editable reply draft"
                  className="w-full resize-none bg-transparent text-[13px] font-normal leading-[1.65] text-[#141416] focus:outline-none"
                />
                <div className="mt-2 flex items-center justify-between text-[11px] text-black/40">
                  <span className="inline-flex items-center gap-1">
                    <Check className="h-3 w-3 text-emerald-600" />
                    Editable · No spammy links detected
                  </span>
                  <span className="font-mono tabular-nums">
                    {currentDraft.length} chars
                  </span>
                </div>
              </div>
            </div>

            {/* Bottom Pipeline & Copy Action Bar */}
            <div className="mt-5 flex flex-wrap items-center justify-between gap-2.5 pt-2">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    updateStatus(
                      activeItem.id,
                      activeItem.status === "saved" ? "unhandled" : "saved"
                    )
                  }
                  className={`inline-flex h-[34px] items-center gap-1.5 rounded-[9px] px-3 text-[12px] font-medium transition-colors ${
                    activeItem.status === "saved"
                      ? "bg-amber-500/15 text-amber-800"
                      : "bg-[#f5f6f8] text-black/60 hover:text-[#141416]"
                  }`}
                >
                  <Bookmark className="h-3.5 w-3.5" />
                  {activeItem.status === "saved" ? "Saved" : "Save"}
                </button>

                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex h-[34px] items-center gap-1.5 rounded-[9px] bg-[#f5f6f8] px-3 text-[12px] font-medium text-[#141416] transition-colors hover:bg-[#eceef3]"
                >
                  {copied ? (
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
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    updateStatus(
                      activeItem.id,
                      activeItem.status === "captured"
                        ? "unhandled"
                        : "captured"
                    )
                  }
                  className={`inline-flex h-[34px] items-center gap-1.5 rounded-[9px] px-3 text-[12px] font-medium transition-colors ${
                    activeItem.status === "captured" ||
                    activeItem.status === "verified"
                      ? "bg-emerald-500/15 text-emerald-700"
                      : "bg-[#141416] text-white hover:bg-[#242429]"
                  }`}
                >
                  <Check className="h-3.5 w-3.5" />
                  {activeItem.status === "verified"
                    ? "Verified"
                    : activeItem.status === "captured"
                      ? "Captured (7d check)"
                      : "Mark captured"}
                </button>

                <div className="text-[12px]">
                  <RimButton onClick={handleCopy}>
                    Open thread
                    <ExternalLink className="ml-1.5 h-3 w-3" />
                  </RimButton>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
