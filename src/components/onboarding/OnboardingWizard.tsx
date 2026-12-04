"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  Bell,
  Check,
  Globe,
  Mail,
  MessageSquare,
  Plus,
  Radar,
  Send,
  X,
} from "lucide-react";
import { RimButton } from "@/components/ui/rim-button/rim-button";
import { BrandMark } from "@/components/brand/BrandMark";
import {
  HardwareScrews,
  METALLIC_PLATE_STYLE,
} from "@/components/landing/visibility-gap/HardwarePrimitives";
import {
  ChannelIconBadge,
  EngineIconBadge,
} from "@/components/audit/AuditChannelBadge";
import { normalizeDomainInput } from "@/lib/audit/generateAuditReport";
import type { SourceChannelId } from "@/lib/audit/types";

const STEP_LABELS = [
  { num: 1, label: "Domain" },
  { num: 2, label: "Strategy" },
  { num: 3, label: "Alerts" },
] as const;

const CHANNEL_OPTIONS: {
  id: SourceChannelId;
  name: string;
  desc: string;
}[] = [
  { id: "x", name: "X", desc: "Real-time buyer & churn posts" },
  {
    id: "producthunt",
    name: "Product Hunt",
    desc: "Launch & category discussions",
  },
  { id: "reddit", name: "Reddit", desc: "High-weight cited threads" },
  { id: "hn", name: "Hacker News", desc: "Ask HN & technical evals" },
];

function IosToggle({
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
      className={`relative inline-flex h-[24px] w-[42px] shrink-0 items-center rounded-full p-[2px] transition-colors duration-200 ${
        checked ? "bg-[#34C759]" : "bg-black/[0.14]"
      }`}
    >
      <motion.span
        layout
        transition={{ type: "spring", stiffness: 520, damping: 32 }}
        className={`block h-[20px] w-[20px] rounded-full bg-white shadow-[0_1px_3px_rgba(0,0,0,0.2)] ${
          checked ? "ml-auto" : "ml-0"
        }`}
      />
    </button>
  );
}

export function OnboardingWizard({
  initialDomain,
}: {
  initialDomain?: string;
}) {
  const initialClean = initialDomain ? normalizeDomainInput(initialDomain) : "";

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [domainInput, setDomainInput] = useState(initialClean);
  const [isExtracting, setIsExtracting] = useState(false);
  const [extractProgress, setExtractProgress] = useState(20);

  const [brandName, setBrandName] = useState("");
  const [category, setCategory] = useState("");
  const [summary, setSummary] = useState("");
  const [audience, setAudience] = useState("");
  const [competitors, setCompetitors] = useState<string[]>([]);
  const [competitorDomains, setCompetitorDomains] = useState<Record<string, string>>({});
  const [newCompetitor, setNewCompetitor] = useState("");

  const [prompts, setPrompts] = useState<
    { id: string; text: string; enabled: boolean; intent?: string }[]
  >([]);
  const [error, setError] = useState("");
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [result, setResult] = useState<{
    scan: { scanId: string; tasks: number } | null;
    note: string;
    engines: string[];
  } | null>(null);
  const [newPrompt, setNewPrompt] = useState("");

  const [channels, setChannels] = useState<SourceChannelId[]>([
    "x",
    "producthunt",
    "reddit",
    "hn",
  ]);

  /* Only the weekly email is planned for the first version; Slack and Telegram come later */
  const [alerts, setAlerts] = useState({
    slack: false,
    slackTarget: "#ai-growth-alerts",
    telegram: false,
    telegramTarget: "@founder_radar",
    email: true,
    emailTarget: "",
  });

  const [launched, setLaunched] = useState(false);

  const activeDomain = normalizeDomainInput(domainInput || "");

  /* Reads the real site and asks for suggestions; the founder edits everything on the next step */
  const handleAnalyzeDomain = async (e: FormEvent) => {
    e.preventDefault();
    const cleaned = normalizeDomainInput(domainInput);
    if (!cleaned) return;
    setDomainInput(cleaned);
    setError("");
    setNote("");
    setIsExtracting(true);
    setExtractProgress(18);
    const ticker = setInterval(
      () => setExtractProgress((p) => (p < 90 ? p + 4 : p)),
      700
    );

    try {
      const response = await fetch("/api/onboarding/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ domain: cleaned }),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok || !data) {
        setError(data?.error ?? "Could not read that site. Check the address and try again.");
        return;
      }
      const s = data.suggestion as {
        name: string;
        summary: string;
        category: string;
        audience: string;
        competitors: { name: string; domain: string }[];
        prompts: { text: string; intent: string }[];
      } | null;
      setDomainInput(data.domain);
      setBrandName(s?.name || data.title?.split(/[|\-–—:]/)[0]?.trim() || data.domain.split(".")[0]);
      setCategory(s?.category ?? "");
      setSummary(s?.summary ?? "");
      setAudience(s?.audience ?? "");
      setCompetitors((s?.competitors ?? []).map((c) => c.name));
      setCompetitorDomains(
        Object.fromEntries((s?.competitors ?? []).map((c) => [c.name, c.domain]))
      );
      setPrompts(
        (s?.prompts ?? []).map((p, i) => ({
          id: `suggested-${i}`,
          text: p.text,
          intent: p.intent,
          enabled: true,
        }))
      );
      const skippedNote = (data.skipped as { url: string; reason: string }[])
        .filter((x) => x.reason !== "not found")
        .map((x) => `${x.url}: ${x.reason}`)
        .join(". ");
      setNote([data.note, skippedNote].filter(Boolean).join(" "));
      setExtractProgress(100);
      setStep(2);
    } catch {
      setError("Could not connect. Check your internet and try again.");
    } finally {
      clearInterval(ticker);
      setIsExtracting(false);
    }
  };

  /* Saves the setup to the workspace and starts the first real scan */
  const handleLaunch = async () => {
    setSaving(true);
    setError("");
    try {
      const response = await fetch("/api/onboarding/confirm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          domain: activeDomain,
          name: brandName,
          summary,
          category,
          audience,
          competitors: competitors.map((name) => ({ name, domain: competitorDomains[name] ?? "" })),
          prompts: prompts
            .filter((p) => p.enabled)
            .map((p) => ({ text: p.text, intent: p.intent })),
        }),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok || !data) {
        setError(data?.error ?? "Could not save your setup. Please try again.");
        return;
      }
      setResult({ scan: data.scan, note: data.note, engines: data.engines ?? [] });
      setLaunched(true);
    } catch {
      setError("Could not connect. Check your internet and try again.");
    } finally {
      setSaving(false);
    }
  };

  const handleAddCompetitor = () => {
    const val = newCompetitor.trim();
    if (!val || competitors.includes(val)) return;
    setCompetitors((prev) => [...prev, val]);
    setNewCompetitor("");
  };

  const handleAddPrompt = () => {
    const val = newPrompt.trim();
    if (!val) return;
    setPrompts((prev) => [
      ...prev,
      { id: `custom-${Date.now()}`, text: val, enabled: true },
    ]);
    setNewPrompt("");
  };

  const toggleChannel = (id: SourceChannelId) => {
    setChannels((prev) =>
      prev.includes(id)
        ? prev.length > 1
          ? prev.filter((c) => c !== id)
          : prev
        : [...prev, id]
    );
  };

  const enabledPromptsCount = prompts.filter((p) => p.enabled).length;

  return (
    <div className="min-h-dvh bg-[#ededed] text-[#141416]">
      {/* Minimal Borderless Top Header */}
      <header className="mx-auto flex h-[72px] max-w-[920px] items-center justify-between px-5 sm:px-8">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-[#141416] no-underline transition-opacity hover:opacity-75"
        >
          <BrandMark className="h-[26px] w-[26px]" />
          <span
            translate="no"
            className="text-[14.5px] font-medium tracking-[-0.02em] text-[#141416]"
          >
            CiteMerit
          </span>
        </Link>

        {/* Compact 3-Step Indicator */}
        {!launched && (
          <div className="inline-flex items-center gap-1 rounded-[11px] bg-[#e4e5e9] p-1">
            {STEP_LABELS.map((s) => {
              const active = step === s.num;
              const done = step > s.num;
              return (
                <button
                  key={s.num}
                  type="button"
                  disabled={s.num > step}
                  onClick={() => {
                    if (s.num < step) setStep(s.num);
                  }}
                  className="relative inline-flex items-center gap-1.5 rounded-[8px] px-2.5 py-1 text-[11.5px] font-medium disabled:cursor-default"
                >
                  {active && (
                    <motion.span
                      layoutId="onboarding-step-pill"
                      transition={{
                        type: "spring",
                        stiffness: 450,
                        damping: 34,
                      }}
                      className="absolute inset-0 rounded-[8px] bg-white"
                    />
                  )}
                  <span
                    className={`relative z-10 inline-flex items-center gap-1.5 ${
                      active
                        ? "text-[#141416]"
                        : done
                          ? "text-emerald-700"
                          : "text-black/40"
                    }`}
                  >
                    <span className="font-mono text-[10px]">
                      {done ? "✓" : `0${s.num}`}
                    </span>
                    <span className="hidden sm:inline">{s.label}</span>
                  </span>
                </button>
              );
            })}
          </div>
        )}

        <Link
          href="/dashboard"
          className="text-[12px] font-normal text-black/45 no-underline transition-colors hover:text-[#141416]"
        >
          Dashboard →
        </Link>
      </header>

      <main className="mx-auto max-w-[660px] px-5 pb-20 pt-6 sm:px-8">
        {step === 2 && !launched && error && (
          <p role="alert" className="mb-4 mt-0 rounded-[10px] bg-[#fff1eb] px-3 py-2 text-[12.5px] text-[#b8430f]">
            {error}
          </p>
        )}
        <AnimatePresence mode="wait">
          {launched ? (
            <motion.div
              key="launched"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="rounded-[22px] bg-[#e4e5e9] p-1"
            >
              <div className="rounded-[18px] bg-white p-7 text-center sm:p-9">
                <div className="mx-auto inline-grid h-12 w-12 place-items-center rounded-[14px] bg-emerald-500/15 text-emerald-700">
                  <Check className="h-6 w-6" />
                </div>
                <span className="mt-4 inline-block rounded-full bg-[#E85D26]/10 px-2.5 py-0.5 font-mono text-[10.5px] font-medium text-[#E85D26]">
                  Setup saved
                </span>
                <h1 className="mt-2.5 text-[24px] font-medium tracking-[-0.028em] text-[#141416]">
                  {brandName} is set up
                </h1>
                <p className="mx-auto mt-1.5 max-w-[420px] text-[13px] font-light leading-[1.55] text-black/50">
                  <strong className="font-medium text-[#141416]">
                    {enabledPromptsCount} buyer questions
                  </strong>
                  {competitors.length > 0 && <> against {competitors.join(", ")}</>}.{" "}
                  {result?.scan ? (
                    <>
                      Your first scan is running:{" "}
                      <strong className="font-medium text-[#141416]">
                        {result.scan.tasks} answers
                      </strong>{" "}
                      from {result.engines.join(", ")}. It can take a few minutes.
                    </>
                  ) : (
                    <>The first scan has not started: {result?.note || "no AI engine is set up yet."}</>
                  )}
                </p>

                <div className="mt-6 flex flex-col items-center justify-center gap-2.5 sm:flex-row">
                  <Link href="/dashboard" className="no-underline">
                    <RimButton withArrow>Open dashboard</RimButton>
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setLaunched(false);
                      setStep(2);
                    }}
                    className="rounded-[10px] bg-[#f5f6f8] px-4 py-2.5 text-[12.5px] font-medium text-[#141416] transition-colors hover:bg-[#eceef3]"
                  >
                    Edit setup
                  </button>
                </div>

                <p className="mt-4 text-[11.5px] font-light text-black/40">
                  Results show up in your dashboard as the answers come in.
                </p>
              </div>
            </motion.div>
          ) : step === 1 ? (
            <motion.div
              key="step-1"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22 }}
            >
              <div className="mb-6 text-center">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 font-mono text-[10.5px] uppercase tracking-[0.06em] text-black/50">
                  <Radar className="h-3 w-3 text-[#E85D26]" />
                  Setup
                </span>
                <h1 className="mt-3 text-[26px] font-medium tracking-[-0.03em] text-[#141416] sm:text-[30px]">
                  Which product are we growing?
                </h1>
                <p className="mt-1.5 text-[13.5px] font-light text-black/45">
                  Enter your site. We read your home and pricing pages and
                  suggest competitors and buyer questions for you to check.
                </p>
              </div>

              {isExtracting ? (
                <div
                  className="relative rounded-[18px] p-6"
                  style={METALLIC_PLATE_STYLE}
                >
                  <HardwareScrews inset={9} />
                  <div className="flex items-center justify-between px-1">
                    <div className="flex items-center gap-2">
                      <span className="relative flex h-2 w-2">
                        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#E85D26] opacity-75" />
                        <span className="relative inline-flex h-2 w-2 rounded-full bg-[#E85D26]" />
                      </span>
                      <span className="font-mono text-[10.5px] uppercase tracking-[0.07em] text-black/55">
                        Reading your site
                      </span>
                    </div>
                    <span className="font-mono text-[12px] font-medium tabular-nums text-[#E85D26]">
                      {extractProgress}%
                    </span>
                  </div>

                  <div className="mt-4 rounded-[12px] bg-white/85 p-4">
                    <div className="flex items-center justify-between text-[12.5px]">
                      <span className="font-medium text-[#141416]">
                        Analyzing {activeDomain}...
                      </span>
                      <div className="flex items-center gap-1">
                        {(
                          [
                            "chatgpt",
                            "perplexity",
                            "gemini",
                          ] as const
                        ).map((e) => (
                          <EngineIconBadge key={e} engine={e} size="xs" />
                        ))}
                      </div>
                    </div>
                    <div className="mt-3 flex items-center justify-between gap-[3px]">
                      {Array.from({ length: 18 }).map((_, i) => {
                        const lit =
                          i < Math.round((extractProgress / 100) * 18);
                        return (
                          <span
                            key={i}
                            className="h-[6px] flex-1 rounded-[2px] transition-colors duration-200"
                            style={{
                              backgroundColor: lit
                                ? "#E85D26"
                                : "rgba(20,20,22,0.08)",
                            }}
                          />
                        );
                      })}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="rounded-[22px] bg-[#e4e5e9] p-1">
                  <form
                    onSubmit={handleAnalyzeDomain}
                    className="rounded-[18px] bg-white p-6 sm:p-7"
                  >
                    <label
                      htmlFor="onboarding-domain"
                      className="block text-[12px] font-medium text-black/60"
                    >
                      Website URL
                    </label>
                    <div className="mt-2 flex items-center gap-2 rounded-[12px] bg-[#f5f6f8] px-3.5 py-3 focus-within:bg-[#eff1f5] focus-within:ring-2 focus-within:ring-[#E85D26]/20">
                      <Globe className="h-4 w-4 shrink-0 text-[#E85D26]" />
                      <span className="text-[13.5px] text-black/35">
                        https://
                      </span>
                      <input
                        id="onboarding-domain"
                        type="text"
                        required
                        spellCheck={false}
                        value={domainInput}
                        onChange={(e) => setDomainInput(e.target.value)}
                        placeholder="yourstartup.com"
                        className="w-full min-w-0 bg-transparent text-[14px] font-normal text-[#141416] placeholder:text-black/30 focus:outline-none"
                      />
                    </div>

                    {/* Quick Test Presets */}
                    <div className="mt-3 flex flex-wrap items-center gap-1.5 text-[11.5px]">
                      <span className="text-black/40">Try:</span>
                      {["snapicon.dev", "60frames.studio", "citemerit.com"].map(
                        (ex) => (
                          <button
                            key={ex}
                            type="button"
                            onClick={() => setDomainInput(ex)}
                            className="rounded-full bg-[#f5f6f8] px-2.5 py-1 font-mono text-[11px] text-black/60 transition-colors hover:bg-[#ebedf2] hover:text-[#141416]"
                          >
                            {ex}
                          </button>
                        )
                      )}
                    </div>

                    <div className="mt-6 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-1.5">
                        {(
                          ["chatgpt", "perplexity", "gemini"] as const
                        ).map((e) => (
                          <EngineIconBadge key={e} engine={e} size="xs" />
                        ))}
                      </div>
                      <div className="text-[13px]">
                        <RimButton type="submit" withArrow>
                          Read my site
                        </RimButton>
                      </div>
                    </div>
                    {error && (
                      <p role="alert" className="mb-0 mt-4 rounded-[10px] bg-[#fff1eb] px-3 py-2 text-[12.5px] text-[#b8430f]">
                        {error}
                      </p>
                    )}
                  </form>
                </div>
              )}
            </motion.div>
          ) : step === 2 ? (
            <motion.div
              key="step-2"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22 }}
              className="space-y-4"
            >
              <div className="mb-2 flex flex-wrap items-end justify-between gap-2">
                <div>
                  <h1 className="m-0 text-[23px] font-medium tracking-[-0.028em] text-[#141416]">
                    Check {brandName || "your product"}&apos;s setup
                  </h1>
                  <p className="mt-1 text-[12.5px] font-light text-black/45">
                    Suggested for{" "}
                    <span className="font-normal text-[#141416]">
                      {activeDomain}
                    </span>
                    {category ? ` (${category})` : ""}. Suggestions can be wrong, so edit anything below.
                  </p>
                </div>
              </div>

              {note && (
                <p className="m-0 rounded-[12px] bg-white px-4 py-3 text-[12.5px] leading-[1.5] text-black/55">
                  {note}
                </p>
              )}

              {/* Card 0: Product basics */}
              <div className="rounded-[20px] bg-[#e4e5e9] p-1">
                <div className="grid gap-3 rounded-[16px] bg-white p-5 sm:grid-cols-2">
                  <label className="block text-[12px] font-medium text-black/60">
                    Product name
                    <input
                      type="text"
                      value={brandName}
                      maxLength={80}
                      onChange={(e) => setBrandName(e.target.value)}
                      className="mt-1.5 w-full rounded-[9px] bg-[#f5f6f8] px-3 py-2 text-[13px] text-[#141416] focus:outline-none focus:ring-2 focus:ring-[#E85D26]/20"
                    />
                  </label>
                  <label className="block text-[12px] font-medium text-black/60">
                    Category
                    <input
                      type="text"
                      value={category}
                      maxLength={120}
                      placeholder="e.g. animated icon library"
                      onChange={(e) => setCategory(e.target.value)}
                      className="mt-1.5 w-full rounded-[9px] bg-[#f5f6f8] px-3 py-2 text-[13px] text-[#141416] placeholder:text-black/30 focus:outline-none focus:ring-2 focus:ring-[#E85D26]/20"
                    />
                  </label>
                  <label className="block text-[12px] font-medium text-black/60 sm:col-span-2">
                    What it does
                    <textarea
                      value={summary}
                      rows={2}
                      maxLength={600}
                      onChange={(e) => setSummary(e.target.value)}
                      className="mt-1.5 w-full resize-none rounded-[9px] bg-[#f5f6f8] px-3 py-2 text-[13px] text-[#141416] focus:outline-none focus:ring-2 focus:ring-[#E85D26]/20"
                    />
                  </label>
                </div>
              </div>

              {/* Card A: Competitors */}
              <div className="rounded-[20px] bg-[#e4e5e9] p-1">
                <div className="rounded-[16px] bg-white p-5">
                  <div className="flex items-center justify-between">
                    <h2 className="text-[14.5px] font-medium text-[#141416]">
                      Competitors to compare with
                    </h2>
                    <span className="font-mono text-[11px] text-black/40">
                      {competitors.length} tracked
                    </span>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    {competitors.map((comp) => (
                      <span
                        key={comp}
                        className="inline-flex items-center gap-1.5 rounded-[9px] bg-[#f5f6f8] px-3 py-1.5 text-[12.5px] font-medium text-[#141416]"
                      >
                        {comp}
                        <button
                          type="button"
                          onClick={() =>
                            setCompetitors((prev) =>
                              prev.filter((c) => c !== comp)
                            )
                          }
                          aria-label={`Remove ${comp}`}
                          className="text-black/35 transition-colors hover:text-rose-600"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </span>
                    ))}

                    <div className="inline-flex items-center gap-1 rounded-[9px] bg-[#f5f6f8] px-2.5 py-1">
                      <input
                        type="text"
                        value={newCompetitor}
                        onChange={(e) => setNewCompetitor(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            handleAddCompetitor();
                          }
                        }}
                        placeholder="Add rival..."
                        className="w-[104px] bg-transparent text-[12px] text-[#141416] placeholder:text-black/35 focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={handleAddCompetitor}
                        className="inline-grid h-5 w-5 place-items-center rounded-[6px] bg-white text-[#141416] transition-colors hover:text-[#E85D26]"
                        aria-label="Add competitor"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Card B: Buyer Prompts */}
              <div className="rounded-[20px] bg-[#e4e5e9] p-1">
                <div className="rounded-[16px] bg-white p-5">
                  <div className="flex items-center justify-between">
                    <h2 className="text-[14.5px] font-medium text-[#141416]">
                      Buyer questions to ask AI
                    </h2>
                    <span className="font-mono text-[11px] text-emerald-700">
                      {enabledPromptsCount} active
                    </span>
                  </div>

                  <div className="mt-3 space-y-1.5">
                    {prompts.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() =>
                          setPrompts((prev) =>
                            prev.map((item) =>
                              item.id === p.id
                                ? { ...item, enabled: !item.enabled }
                                : item
                            )
                          )
                        }
                        className={`flex w-full items-center gap-2.5 rounded-[11px] px-3 py-2.5 text-left text-[12.5px] transition-colors ${
                          p.enabled
                            ? "bg-[#f5f6f8] text-[#141416]"
                            : "bg-[#f5f6f8]/45 text-black/40"
                        }`}
                      >
                        <span
                          className={`inline-grid h-4 w-4 shrink-0 place-items-center rounded-[5px] transition-colors ${
                            p.enabled
                              ? "bg-[#E85D26] text-white"
                              : "bg-black/10 text-transparent"
                          }`}
                        >
                          <Check className="h-2.5 w-2.5 stroke-[3]" />
                        </span>
                        <span className="min-w-0 flex-1">{p.text}</span>
                      </button>
                    ))}
                  </div>

                  <div className="mt-3 flex items-center gap-2 rounded-[10px] bg-[#f5f6f8] px-3 py-2">
                    <input
                      type="text"
                      value={newPrompt}
                      onChange={(e) => setNewPrompt(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          handleAddPrompt();
                        }
                      }}
                      placeholder="Add a question a buyer would ask (e.g. Best CRM for small agencies?)"
                      className="w-full min-w-0 bg-transparent text-[12.5px] text-[#141416] placeholder:text-black/35 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={handleAddPrompt}
                      className="shrink-0 rounded-[7px] bg-white px-2.5 py-1 text-[11.5px] font-medium text-[#141416] transition-colors hover:text-[#E85D26]"
                    >
                      + Add
                    </button>
                  </div>
                </div>
              </div>

              {/* Card C: Live Channels */}
              <div className="rounded-[20px] bg-[#e4e5e9] p-1">
                <div className="rounded-[16px] bg-white p-5">
                  <div className="flex items-center justify-between">
                    <h2 className="text-[14.5px] font-medium text-[#141416]">
                      Community channels
                    </h2>
                    <span className="font-mono text-[11px] text-black/40">
                      Coming later, not saved yet
                    </span>
                  </div>

                  <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {CHANNEL_OPTIONS.map((ch) => {
                      const active = channels.includes(ch.id);
                      return (
                        <button
                          key={ch.id}
                          type="button"
                          onClick={() => toggleChannel(ch.id)}
                          className={`flex items-center justify-between gap-2.5 rounded-[12px] p-3 text-left transition-colors ${
                            active
                              ? "bg-[#f5f6f8] ring-1 ring-inset ring-[#141416]/10"
                              : "bg-[#f5f6f8]/45 opacity-60 hover:opacity-85"
                          }`}
                        >
                          <div className="flex min-w-0 items-center gap-2.5">
                            <ChannelIconBadge channel={ch.id} size="md" />
                            <div className="min-w-0">
                              <div className="text-[13px] font-medium text-[#141416]">
                                {ch.name}
                              </div>
                              <div className="truncate text-[11px] font-light text-black/45">
                                {ch.desc}
                              </div>
                            </div>
                          </div>
                          <span
                            className={`inline-grid h-5 w-5 shrink-0 place-items-center rounded-full ${
                              active
                                ? "bg-emerald-500/15 text-emerald-700"
                                : "bg-black/[0.06] text-transparent"
                            }`}
                          >
                            <Check className="h-3 w-3 stroke-[2.5]" />
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Footer Actions */}
              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="inline-flex items-center gap-1.5 rounded-[10px] bg-white px-3.5 py-2 text-[12.5px] font-medium text-black/60 transition-colors hover:text-[#141416]"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Back
                </button>
                <div className="text-[13px]">
                  <RimButton
                    withArrow
                    onClick={() => {
                      if (!brandName.trim()) return setError("Enter your product's name.");
                      if (!prompts.some((p) => p.enabled)) return setError("Keep at least one buyer question.");
                      setError("");
                      setStep(3);
                    }}
                  >
                    Next
                  </RimButton>
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="step-3"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22 }}
              className="space-y-4"
            >
              <div className="mb-2">
                <h1 className="m-0 text-[23px] font-medium tracking-[-0.028em] text-[#141416]">
                  How should we keep you posted?
                </h1>
                <p className="mt-1 text-[12.5px] font-light text-black/45">
                  The weekly email comes first. Slack and Telegram come later.
                </p>
              </div>

              {/* Apple Settings-Style Grouped Alert Routing */}
              <div className="rounded-[20px] bg-[#e4e5e9] p-1">
                <div className="divide-y divide-black/[0.05] rounded-[16px] bg-white px-5">
                  {/* Slack */}
                  <div className="py-4">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <span className="inline-grid h-9 w-9 place-items-center rounded-[10px] bg-sky-500/10 text-sky-700">
                          <MessageSquare className="h-4 w-4" />
                        </span>
                        <div>
                          <div className="text-[13.5px] font-medium text-[#141416]">
                            Slack alerts
                          </div>
                          <div className="text-[11.5px] font-light text-black/45">
                            Coming later
                          </div>
                        </div>
                      </div>
                      <IosToggle
                        checked={false}
                        onChange={() => {}}
                      />
                    </div>
                    {alerts.slack && (
                      <div className="mt-3 pl-12">
                        <input
                          type="text"
                          value={alerts.slackTarget}
                          onChange={(e) =>
                            setAlerts((a) => ({
                              ...a,
                              slackTarget: e.target.value,
                            }))
                          }
                          className="w-full rounded-[9px] bg-[#f5f6f8] px-3 py-2 font-mono text-[12px] text-[#141416] focus:outline-none focus:ring-2 focus:ring-[#E85D26]/20"
                        />
                      </div>
                    )}
                  </div>

                  {/* Telegram */}
                  <div className="py-4">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <span className="inline-grid h-9 w-9 place-items-center rounded-[10px] bg-indigo-500/10 text-indigo-700">
                          <Send className="h-4 w-4" />
                        </span>
                        <div>
                          <div className="text-[13.5px] font-medium text-[#141416]">
                            Telegram alerts
                          </div>
                          <div className="text-[11.5px] font-light text-black/45">
                            Coming later
                          </div>
                        </div>
                      </div>
                      <IosToggle
                        checked={false}
                        onChange={() => {}}
                      />
                    </div>
                    {alerts.telegram && (
                      <div className="mt-3 pl-12">
                        <input
                          type="text"
                          value={alerts.telegramTarget}
                          onChange={(e) =>
                            setAlerts((a) => ({
                              ...a,
                              telegramTarget: e.target.value,
                            }))
                          }
                          className="w-full rounded-[9px] bg-[#f5f6f8] px-3 py-2 font-mono text-[12px] text-[#141416] focus:outline-none focus:ring-2 focus:ring-[#E85D26]/20"
                        />
                      </div>
                    )}
                  </div>

                  {/* Email */}
                  <div className="py-4">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <span className="inline-grid h-9 w-9 place-items-center rounded-[10px] bg-amber-500/10 text-amber-700">
                          <Mail className="h-4 w-4" />
                        </span>
                        <div>
                          <div className="text-[13.5px] font-medium text-[#141416]">
                            Weekly email
                          </div>
                          <div className="text-[11.5px] font-light text-black/45">
                            What changed and your top 3 actions, to your sign-in email
                          </div>
                        </div>
                      </div>
                      <IosToggle
                        checked={alerts.email}
                        onChange={() =>
                          setAlerts((a) => ({ ...a, email: !a.email }))
                        }
                      />
                    </div>

                  </div>
                </div>
              </div>

              {/* Compact Summary Strip */}
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-[14px] bg-white px-4 py-3 text-[12px] text-black/55">
                <span className="inline-flex items-center gap-2">
                  <Bell className="h-3.5 w-3.5 text-[#E85D26]" />
                  <span>
                    Monitoring{" "}
                    <strong className="font-medium text-[#141416]">
                      {activeDomain}
                    </strong>{" "}
                    with {enabledPromptsCount} buyer questions
                  </span>
                </span>
                <span className="font-mono text-[11px] text-emerald-700">
                  Weekly scan
                </span>
              </div>

              {/* Footer Actions */}
              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="inline-flex items-center gap-1.5 rounded-[10px] bg-white px-3.5 py-2 text-[12.5px] font-medium text-black/60 transition-colors hover:text-[#141416]"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Back
                </button>
                <div className="text-[13px]">
                  <RimButton withArrow onClick={handleLaunch}>
                    {saving ? "Saving..." : "Save and run first scan"}
                  </RimButton>
                </div>
              </div>
              {error && (
                <p role="alert" className="m-0 rounded-[10px] bg-[#fff1eb] px-3 py-2 text-[12.5px] text-[#b8430f]">
                  {error}
                </p>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
