"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Copy, ExternalLink, Lock, ShieldCheck } from "lucide-react";
import { RimButton } from "@/components/ui/rim-button/rim-button";
import {
  ChannelIconBadge,
  EngineIconBadge,
  getChannelLabel,
} from "./AuditChannelBadge";
import type {
  AuditReport,
  CitedSourceOpportunity,
  ReplyToneId,
  SourceChannelId,
} from "@/lib/audit/types";

const CHANNEL_FILTERS: { id: "all" | SourceChannelId; label: string }[] = [
  { id: "all", label: "All" },
  { id: "x", label: "X" },
  { id: "producthunt", label: "Product Hunt" },
  { id: "reddit", label: "Reddit" },
  { id: "hn", label: "Hacker News" },
];

const REPLY_TONES: { id: ReplyToneId; label: string }[] = [
  { id: "no-link", label: "No-link value" },
  { id: "founder", label: "Founder story" },
  { id: "direct", label: "Direct reply" },
];

function UnlockedSourceCard({ source }: { source: CitedSourceOpportunity }) {
  const [tone, setTone] = useState<ReplyToneId>("no-link");
  const [copied, setCopied] = useState(false);
  const [captured, setCaptured] = useState(false);

  const replyText = source.replies[tone];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(replyText);
    } catch {
      /* no-op fallback */
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="rounded-[20px] bg-[#e4e5e9] p-1">
      <div className="rounded-[16px] bg-white p-5 sm:p-6">
        {/* Top Meta */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <ChannelIconBadge channel={source.channel} size="md" />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                <span className="truncate text-[13.5px] font-medium text-[#141416]">
                  {source.handle}
                </span>
                <span className="text-[11.5px] font-light text-black/40">
                  {source.meta}
                </span>
              </div>
              <div className="mt-0.5 flex items-center gap-1.5">
                <span className="text-[11px] font-light text-black/45">
                  Cited by
                </span>
                <div className="flex items-center gap-1">
                  {source.citedBy.map((eng) => (
                    <EngineIconBadge key={eng} engine={eng} size="xs" />
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <span className="rounded-[7px] bg-amber-500/10 px-2.5 py-1 font-mono text-[11px] font-medium tabular-nums text-amber-700">
              {source.intentScore}% intent
            </span>
            <span className="rounded-[7px] bg-emerald-500/10 px-2.5 py-1 font-mono text-[11px] font-medium text-emerald-700">
              {source.estimatedLift}
            </span>
          </div>
        </div>

        {/* Thread Title & Context */}
        <h3 className="mt-4 text-[15px] font-medium leading-[1.42] tracking-[-0.015em] text-[#141416]">
          {source.title}
        </h3>
        <p className="mt-1 text-[12.5px] font-light leading-[1.55] text-black/45">
          {source.snippet}
        </p>

        {/* Borderless Tonal 3-Tone Reply Studio */}
        <div className="mt-4 rounded-[14px] bg-[#f5f6f8] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="inline-flex items-center gap-1.5 text-[11.5px] font-medium text-emerald-700">
              <ShieldCheck className="h-3.5 w-3.5" />
              Rule-checked draft ({getChannelLabel(source.channel)})
            </div>

            <div className="inline-flex max-w-full overflow-x-auto rounded-[9px] bg-[#e9ecf1] p-0.5">
              {REPLY_TONES.map((t) => {
                const active = tone === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTone(t.id)}
                    className="relative shrink-0 whitespace-nowrap rounded-[7px] px-2.5 py-1 text-[11.5px] font-medium"
                  >
                    {active && (
                      <motion.span
                        layoutId={`tone-pill-${source.id}`}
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
                      {t.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-3 min-h-[62px]">
            <AnimatePresence mode="wait">
              <motion.p
                key={tone}
                initial={{ opacity: 0, y: 3 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -3 }}
                transition={{ duration: 0.16 }}
                className="m-0 text-[13px] font-normal leading-[1.6] text-[#141416]/85"
              >
                {replyText}
              </motion.p>
            </AnimatePresence>
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 pt-2">
            <button
              type="button"
              onClick={() => setCaptured((prev) => !prev)}
              className={`inline-flex h-[32px] items-center gap-1.5 rounded-[8px] px-3 text-[12px] font-medium transition-colors ${
                captured
                  ? "bg-emerald-500/15 text-emerald-700"
                  : "bg-white text-black/55 hover:text-[#141416]"
              }`}
            >
              <Check className="h-3.5 w-3.5" />
              {captured ? "Marked captured" : "Mark captured"}
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex h-[32px] items-center gap-1.5 rounded-[8px] bg-white px-3 text-[12px] font-medium text-[#141416] transition-colors hover:bg-[#eff1f5]"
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
              <span className="inline-flex h-[32px] items-center gap-1.5 rounded-[8px] bg-[#141416] px-3 text-[12px] font-medium text-white">
                Open thread
                <ExternalLink className="h-3 w-3 opacity-80" />
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function AuditCitedSources({
  report,
  onUnlockClick,
}: {
  report: AuditReport;
  onUnlockClick: () => void;
}) {
  const [filter, setFilter] = useState<"all" | SourceChannelId>("all");

  const filtered =
    filter === "all"
      ? report.citedSources
      : report.citedSources.filter((s) => s.channel === filter);

  const unlocked = filtered.filter((s) => !s.locked);
  const locked = filtered.filter((s) => s.locked);
  const allLockedPool = report.citedSources.filter((s) => s.locked);
  // Guarantee at least 3 blurred backdrop cards so the overlay card NEVER overflows or touches the section header
  const blurredBackdropCards =
    locked.length >= 3
      ? locked.slice(0, 3)
      : [
          ...locked,
          ...allLockedPool.filter((item) => !locked.some((l) => l.id === item.id)),
        ].slice(0, 3);

  const remainingCount = Math.max(
    locked.length,
    report.totalCitedSourcesFound - 2
  );

  return (
    <section id="sources" className="scroll-mt-20 pt-10">
      <div className="mb-4 flex flex-col justify-between gap-3 md:flex-row md:items-end">
        <div className="min-w-0">
          <h2 className="text-[19px] font-medium tracking-[-0.025em] text-[#141416]">
            High-Weight Cited Sources Ready to Capture
          </h2>
          <p className="mt-0.5 text-[12.5px] font-light text-black/45">
            First 2 live threads unlocked with ready-to-post drafts across X,
            Product Hunt, Reddit &amp; Ask HN.
          </p>
        </div>

        {/* Single-Row Scroll-Safe Filter Strip (Never wraps/collides) */}
        <div className="max-w-full overflow-x-auto">
          <div className="inline-flex items-center gap-1 rounded-[12px] bg-[#e4e5e9] p-1">
            {CHANNEL_FILTERS.map((item) => {
              const active = filter === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setFilter(item.id)}
                  className="relative shrink-0 whitespace-nowrap rounded-[9px] px-2.5 py-1 text-[12px] font-medium"
                >
                  {active && (
                    <motion.span
                      layoutId="audit-channel-filter"
                      transition={{
                        type: "spring",
                        stiffness: 450,
                        damping: 34,
                      }}
                      className="absolute inset-0 rounded-[9px] bg-white"
                    />
                  )}
                  <span
                    className={`relative z-10 ${
                      active ? "text-[#141416]" : "text-black/50"
                    }`}
                  >
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Unlocked Live Opportunities */}
      {unlocked.length > 0 && (
        <div className="space-y-4">
          {unlocked.map((source) => (
            <UnlockedSourceCard key={source.id} source={source} />
          ))}
        </div>
      )}

      {/* Locked Sources + Containment-Safe Conversion Wall (Zero overlap on ANY filter or viewport) */}
      {locked.length > 0 && (
        <div className="relative mt-4 flex min-h-[360px] items-center justify-center overflow-hidden rounded-[22px] p-4 sm:p-6">
          {/* Guaranteed Full-Height Blurred Backdrop Cards */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 select-none space-y-3 overflow-hidden opacity-75 blur-[5px]"
          >
            {blurredBackdropCards.map((source) => (
              <div
                key={`blur-${source.id}`}
                className="rounded-[20px] bg-[#e4e5e9] p-1"
              >
                <div className="rounded-[16px] bg-white p-5">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <ChannelIconBadge channel={source.channel} size="md" />
                      <span className="text-[13px] font-medium text-[#141416]">
                        {source.handle}
                      </span>
                      <span className="text-[11.5px] text-black/40">
                        {source.meta}
                      </span>
                    </div>
                    <span className="rounded-full bg-[#E85D26]/10 px-2.5 py-1 font-mono text-[11px] font-medium text-[#E85D26]">
                      {source.estimatedLift}
                    </span>
                  </div>
                  <p className="mt-3 text-[14.5px] font-medium text-[#141416]">
                    {source.title}
                  </p>
                  <p className="mt-1 text-[12px] text-black/50">
                    {source.snippet}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Centered Flow-Contained Conversion Card (Never overflows parent bounds) */}
          <div className="relative z-10 w-full max-w-[460px] rounded-[22px] bg-[#e4e5e9] p-1.5">
            <div className="rounded-[17px] bg-white p-6 text-center sm:p-7">
              <div
                className="mx-auto inline-grid h-10 w-10 place-items-center rounded-[12px] shadow-[inset_0_1px_0_rgba(255,255,255,0.6)]"
                style={{
                  background:
                    "linear-gradient(145deg, #FEF08A 0%, #FACC15 48%, #EAB308 100%)",
                }}
              >
                <Lock className="h-4 w-4 stroke-[2.2] text-[#713F12]" />
              </div>

              <h3 className="mt-3.5 text-[18px] font-medium tracking-[-0.025em] text-[#141416]">
                Unlock {remainingCount} more cited sources for{" "}
                {report.brandName}
              </h3>
              <p className="mx-auto mt-1.5 max-w-[360px] text-[12.5px] font-light leading-[1.55] text-black/50">
                Access every open X, Product Hunt, Reddit &amp; Ask HN thread,
                24/7 autonomous buyer agents, and 1-click GEO comparison pages
                for{" "}
                <span className="font-normal text-[#141416]">
                  {report.domain}
                </span>
                .
              </p>

              <div className="mt-5 flex justify-center">
                <div className="text-[13px]">
                  <RimButton withArrow onClick={onUnlockClick}>
                    Unlock full audit &amp; start trial
                  </RimButton>
                </div>
              </div>

              <p className="mt-3 text-[11.5px] font-light text-black/40">
                7-day free trial · Cancel anytime · No spam automation
              </p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
