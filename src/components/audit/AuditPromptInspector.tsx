"use client";

import { useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, CheckCircle2 } from "lucide-react";
import { ChannelIconBadge, EngineIconBadge } from "./AuditChannelBadge";
import type { AuditReport } from "@/lib/audit/types";

function renderHighlightedAnswer(
  text: string,
  brandName: string,
  competitorNames: string[]
): ReactNode {
  const escaped = [brandName, ...competitorNames]
    .filter(Boolean)
    .map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  if (escaped.length === 0) return text;

  const regex = new RegExp(`(${escaped.join("|")})`, "g");
  const parts = text.split(regex);

  return parts.map((part, idx) => {
    if (part === brandName) {
      return (
        <span
          key={`${part}-${idx}`}
          className="rounded-[5px] bg-emerald-500/15 px-1.5 py-0.5 font-medium text-emerald-800"
        >
          {part}
        </span>
      );
    }
    if (competitorNames.includes(part)) {
      return (
        <span
          key={`${part}-${idx}`}
          className="rounded-[5px] bg-[#E85D26]/10 px-1.5 py-0.5 font-medium text-[#b53e12]"
        >
          {part}
        </span>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

export function AuditPromptInspector({
  report,
  activeModel,
  onChangeModel,
}: {
  report: AuditReport;
  activeModel: "chatgpt" | "perplexity";
  onChangeModel: (model: "chatgpt" | "perplexity") => void;
}) {
  const [selectedPromptId, setSelectedPromptId] = useState(
    report.prompts[0]?.id ?? "p1"
  );

  const activePrompt =
    report.prompts.find((p) => p.id === selectedPromptId) ?? report.prompts[0];

  if (!activePrompt) return null;

  const competitorNames = report.competitors
    .filter((c) => !c.isTarget)
    .map((c) => c.name);
  const isBrandCitedHere = activePrompt.mentionedEngines.includes(activeModel);

  return (
    <section id="prompts" className="scroll-mt-20 pt-10">
      <div className="mb-4 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
        <div>
          <h2 className="text-[19px] font-medium tracking-[-0.025em] text-[#141416]">
            Live Buyer Prompt Inspector
          </h2>
          <p className="mt-0.5 text-[12.5px] font-light text-black/45">
            Select any buyer question to inspect exact AI recommendations and
            grounded sources.
          </p>
        </div>
        <span className="font-mono text-[10.5px] uppercase tracking-[0.06em] text-black/40">
          {report.prompts.length} prompts audited
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12 xl:items-start">
        {/* Left: Boxless Open Prompt Selector */}
        <div className="space-y-1.5 xl:col-span-5">
          {report.prompts.map((prompt) => {
            const selected = prompt.id === activePrompt.id;
            const mentionCount = prompt.mentionedEngines.length;
            return (
              <button
                key={prompt.id}
                type="button"
                onClick={() => setSelectedPromptId(prompt.id)}
                className="relative block w-full rounded-[14px] p-3.5 text-left transition-colors hover:bg-black/[0.025]"
              >
                {selected && (
                  <motion.span
                    layoutId="audit-prompt-active"
                    transition={{ type: "spring", stiffness: 430, damping: 34 }}
                    className="pointer-events-none absolute inset-0 rounded-[14px] bg-white"
                  />
                )}
                <div className="relative z-10">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`rounded-[6px] px-2 py-0.5 text-[10.5px] font-medium ${
                        prompt.intentTag === "High-Intent Switch"
                          ? "bg-rose-500/10 text-rose-600"
                          : prompt.intentTag === "Direct Buyer"
                            ? "bg-amber-500/10 text-amber-700"
                            : prompt.intentTag === "Comparison"
                              ? "bg-sky-500/10 text-sky-700"
                              : prompt.intentTag === "Branded Eval"
                                ? "bg-emerald-500/10 text-emerald-700"
                                : "bg-indigo-500/10 text-indigo-700"
                      }`}
                    >
                      {prompt.intentTag}
                    </span>
                    <span
                      className={`font-mono text-[11px] tabular-nums ${
                        mentionCount === 0
                          ? "font-medium text-rose-600"
                          : "text-black/45"
                      }`}
                    >
                      {mentionCount}/5 engines
                    </span>
                  </div>
                  <p
                    className={`mt-2 text-[13px] leading-[1.42] ${
                      selected
                        ? "font-medium text-[#141416]"
                        : "font-normal text-black/60"
                    }`}
                  >
                    &ldquo;{prompt.query}&rdquo;
                  </p>
                  <div className="mt-2 flex items-center justify-between text-[11px] text-black/40">
                    <span>
                      Top pick:{" "}
                      <span className="font-medium text-black/65">
                        {prompt.topWinner}
                      </span>
                    </span>
                    <span>{prompt.citations.length} cited</span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Right: Borderless Locked-Height AI Response + Citations Stage */}
        <div className="rounded-[20px] bg-[#e4e5e9] p-1 xl:col-span-7">
          <div className="flex min-h-[404px] flex-col justify-between rounded-[16px] bg-white p-5 sm:p-6">
            <div>
              {/* Top Engine Switcher */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="inline-flex rounded-[10px] bg-[#f2f3f6] p-1">
                  {(
                    [
                      { id: "chatgpt", label: "ChatGPT Search" },
                      { id: "perplexity", label: "Perplexity Sonar" },
                    ] as const
                  ).map((tab) => {
                    const active = activeModel === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => onChangeModel(tab.id)}
                        className="relative inline-flex items-center gap-1.5 rounded-[8px] px-3 py-1.5 text-[12px] font-medium"
                      >
                        {active && (
                          <motion.span
                            layoutId="audit-answer-engine-pill"
                            transition={{
                              type: "spring",
                              stiffness: 440,
                              damping: 32,
                            }}
                            className="absolute inset-0 rounded-[8px] bg-white"
                          />
                        )}
                        <span className="relative z-10 inline-flex items-center gap-1.5">
                          <EngineIconBadge engine={tab.id} size="xs" />
                          <span
                            className={
                              active ? "text-[#141416]" : "text-black/50"
                            }
                          >
                            {tab.label}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Brand Citation Status */}
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium ${
                    isBrandCitedHere
                      ? "bg-emerald-500/10 text-emerald-700"
                      : "bg-[#E85D26]/10 text-[#E85D26]"
                  }`}
                >
                  {isBrandCitedHere ? (
                    <>
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {report.brandName} mentioned
                    </>
                  ) : (
                    <>
                      <AlertTriangle className="h-3.5 w-3.5" />
                      {report.brandName} missing
                    </>
                  )}
                </span>
              </div>

              {/* Prompt Query */}
              <div className="mt-5 min-h-[48px]">
                <span className="font-mono text-[10px] uppercase tracking-[0.06em] text-black/40">
                  Buyer query
                </span>
                <p className="mt-1 text-[14.5px] font-medium leading-[1.4] text-[#141416]">
                  {activePrompt.query}
                </p>
              </div>

              {/* Smooth Crossfading AI Answer Body (Fixed min-height = 0px jump) */}
              <div className="mt-3.5 min-h-[126px] rounded-[13px] bg-[#f5f6f8] p-4">
                <AnimatePresence mode="wait">
                  <motion.p
                    key={`${activePrompt.id}-${activeModel}`}
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.18 }}
                    className="m-0 text-[13px] font-normal leading-[1.68] text-[#141416]/85"
                  >
                    {renderHighlightedAnswer(
                      activePrompt.answers[activeModel],
                      report.brandName,
                      competitorNames
                    )}
                  </motion.p>
                </AnimatePresence>
              </div>
            </div>

            {/* Grounded Sources Strip */}
            <div className="mt-5">
              <div className="mb-2 flex items-center justify-between">
                <span className="font-mono text-[10px] uppercase tracking-[0.06em] text-black/40">
                  Cited sources retrieved
                </span>
                <span className="text-[11px] font-light text-black/40">
                  Competitors highlighted above
                </span>
              </div>
              <div className="space-y-1.5">
                {activePrompt.citations.map((cit) => (
                  <div
                    key={`${cit.channel}-${cit.title}`}
                    className="flex items-center justify-between gap-3 rounded-[10px] bg-[#f5f6f8] px-3 py-2 transition-colors hover:bg-[#eff1f5]"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <ChannelIconBadge channel={cit.channel} size="sm" />
                      <span className="shrink-0 text-[12px] font-medium text-[#141416]">
                        {cit.handle}
                      </span>
                      <span className="truncate text-[12px] font-light text-black/55">
                        {cit.title}
                      </span>
                    </div>
                    <span className="shrink-0 rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-medium text-emerald-700">
                      Open
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
