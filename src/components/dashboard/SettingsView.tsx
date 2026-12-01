"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Check,
  Code2,
  Copy,
  CreditCard,
  ExternalLink,
  Mail,
  MessageSquare,
  Plus,
  Send,
  X,
} from "lucide-react";
import { RimButton } from "@/components/ui/rim-button/rim-button";
import { WORKSPACE_PROFILE } from "@/lib/dashboard/mockDashboardData";

function IosSwitch({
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
      className={`relative inline-flex h-[22px] w-[40px] shrink-0 items-center rounded-full p-[2px] transition-colors duration-200 ${checked ? "bg-[#34C759]" : "bg-black/[0.14]"
        }`}
    >
      <motion.span
        layout
        transition={{ type: "spring", stiffness: 520, damping: 32 }}
        className={`block h-[18px] w-[18px] rounded-full bg-white shadow-[0_1px_2px_rgba(0,0,0,0.2)] ${checked ? "ml-auto" : "ml-0"
          }`}
      />
    </button>
  );
}

export function SettingsView() {
  const [competitors, setCompetitors] = useState([
    "Buffer",
    "Typefully",
    "Hypefury",
  ]);
  const [newComp, setNewComp] = useState("");

  const [alerts, setAlerts] = useState({
    slack: true,
    slackUrl: "https://hooks.slack.com/services/T07/B09/citesniper",
    telegram: true,
    telegramHandle: "@founder_radar",
    digest: true,
    digestEmail: "founder@postiz.com",
  });

  const [pingSent, setPingSent] = useState(false);
  const [copiedSnippet, setCopiedSnippet] = useState(false);
  const [copiedAuditLink, setCopiedAuditLink] = useState(false);

  const referralSnippet = `<script src="https://cdn.citesniper.com/ai-ref.js" data-site="${WORKSPACE_PROFILE.domain}" defer></script>`;

  const handleAddCompetitor = () => {
    const val = newComp.trim();
    if (!val || competitors.includes(val)) return;
    setCompetitors((prev) => [...prev, val]);
    setNewComp("");
  };

  const handleTestPing = () => {
    setPingSent(true);
    setTimeout(() => setPingSent(false), 2200);
  };

  const handleCopySnippet = async () => {
    try {
      await navigator.clipboard.writeText(referralSnippet);
    } catch {
      /* no-op */
    }
    setCopiedSnippet(true);
    setTimeout(() => setCopiedSnippet(false), 1800);
  };

  const handleCopyAudit = async () => {
    try {
      const url =
        typeof window !== "undefined"
          ? `${window.location.origin}/audit/${WORKSPACE_PROFILE.domain}`
          : `/audit/${WORKSPACE_PROFILE.domain}`;
      await navigator.clipboard.writeText(url);
    } catch {
      /* no-op */
    }
    setCopiedAuditLink(true);
    setTimeout(() => setCopiedAuditLink(false), 1800);
  };

  return (
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-12 xl:items-start">
      {/* Left Column (7 cols): Competitors, Alerts & AI Referral Snippet */}
      <div className="space-y-4 xl:col-span-7">
        {/* Card 1: Tracked Competitors */}
        <div className="rounded-[20px] bg-[#e4e5e9] p-1">
          <div className="rounded-[16px] bg-white p-5 sm:p-6">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="text-[15px] font-medium tracking-[-0.02em] text-[#141416]">
                  Workspace &amp; Tracked Competitors
                </h2>
                <p className="mt-0.5 text-[12px] font-light text-black/45">
                  Competitors benchmarked weekly across 5 AI engines &amp; churn
                  radars.
                </p>
              </div>
              <span className="rounded-full bg-[#f5f6f8] px-2.5 py-1 font-mono text-[10.5px] text-black/50">
                {WORKSPACE_PROFILE.domain}
              </span>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-2">
              {competitors.map((comp) => (
                <span
                  key={comp}
                  className="inline-flex items-center gap-1.5 rounded-[9px] bg-[#f5f6f8] px-3 py-1.5 text-[12.5px] font-medium text-[#141416]"
                >
                  {comp}
                  <button
                    type="button"
                    onClick={() =>
                      setCompetitors((prev) => prev.filter((c) => c !== comp))
                    }
                    aria-label={`Remove ${comp}`}
                    className="text-black/35 hover:text-rose-600"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </span>
              ))}

              <div className="inline-flex items-center gap-1 rounded-[9px] bg-[#f5f6f8] px-2.5 py-1">
                <input
                  type="text"
                  value={newComp}
                  onChange={(e) => setNewComp(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleAddCompetitor();
                    }
                  }}
                  placeholder="Add competitor..."
                  className="w-[118px] bg-transparent text-[12px] text-[#141416] placeholder:text-black/35 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleAddCompetitor}
                  aria-label="Add competitor"
                  className="inline-grid h-5 w-5 place-items-center rounded-[6px] bg-white text-[#141416] hover:text-[#E85D26]"
                >
                  <Plus className="h-3 w-3" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Card 2: 24/7 Alert Routing & Monday Founder Digest */}
        <div className="rounded-[20px] bg-[#e4e5e9] p-1">
          <div className="rounded-[16px] bg-white p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-[15px] font-medium tracking-[-0.02em] text-[#141416]">
                  Alert Webhooks &amp; Weekly Digest
                </h2>
                <p className="mt-0.5 text-[12px] font-light text-black/45">
                  Instant 80+ intent buyer pings + automated Monday 9 AM founder
                  summary.
                </p>
              </div>

              <button
                type="button"
                onClick={handleTestPing}
                className="inline-flex h-[32px] items-center gap-1.5 rounded-[9px] bg-[#f5f6f8] px-3 text-[12px] font-medium text-[#141416] transition-colors hover:bg-[#eceef3]"
              >
                {pingSent ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                    Test ping sent
                  </>
                ) : (
                  <>
                    <Send className="h-3 w-3 text-[#E85D26]" />
                    Send test ping
                  </>
                )}
              </button>
            </div>

            <div className="mt-4 divide-y divide-black/[0.05]">
              {/* Slack */}
              <div className="py-3.5">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span className="inline-grid h-8 w-8 place-items-center rounded-[9px] bg-sky-500/10 text-sky-700">
                      <MessageSquare className="h-4 w-4" />
                    </span>
                    <div>
                      <div className="text-[13px] font-medium text-[#141416]">
                        Slack Webhook
                      </div>
                      <div className="text-[11px] font-light text-black/45">
                        15-min buyer &amp; competitor churn alerts
                      </div>
                    </div>
                  </div>
                  <IosSwitch
                    checked={alerts.slack}
                    onChange={() =>
                      setAlerts((a) => ({ ...a, slack: !a.slack }))
                    }
                  />
                </div>
                {alerts.slack && (
                  <input
                    type="text"
                    value={alerts.slackUrl}
                    onChange={(e) =>
                      setAlerts((a) => ({ ...a, slackUrl: e.target.value }))
                    }
                    className="mt-2.5 w-full rounded-[9px] bg-[#f5f6f8] px-3 py-2 font-mono text-[11.5px] text-[#141416] focus:outline-none focus:ring-2 focus:ring-[#E85D26]/20"
                  />
                )}
              </div>

              {/* Telegram */}
              <div className="py-3.5">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span className="inline-grid h-8 w-8 place-items-center rounded-[9px] bg-indigo-500/10 text-indigo-700">
                      <Send className="h-4 w-4" />
                    </span>
                    <div>
                      <div className="text-[13px] font-medium text-[#141416]">
                        Telegram Instant Bot
                      </div>
                      <div className="text-[11px] font-light text-black/45">
                        1-tap reply drafts straight to mobile
                      </div>
                    </div>
                  </div>
                  <IosSwitch
                    checked={alerts.telegram}
                    onChange={() =>
                      setAlerts((a) => ({ ...a, telegram: !a.telegram }))
                    }
                  />
                </div>
                {alerts.telegram && (
                  <input
                    type="text"
                    value={alerts.telegramHandle}
                    onChange={(e) =>
                      setAlerts((a) => ({
                        ...a,
                        telegramHandle: e.target.value,
                      }))
                    }
                    className="mt-2.5 w-full rounded-[9px] bg-[#f5f6f8] px-3 py-2 font-mono text-[11.5px] text-[#141416] focus:outline-none focus:ring-2 focus:ring-[#E85D26]/20"
                  />
                )}
              </div>

              {/* Monday Digest */}
              <div className="pt-3.5">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span className="inline-grid h-8 w-8 place-items-center rounded-[9px] bg-amber-500/10 text-amber-700">
                      <Mail className="h-4 w-4" />
                    </span>
                    <div>
                      <div className="text-[13px] font-medium text-[#141416]">
                        Monday 9 AM Visibility Digest
                      </div>
                      <div className="text-[11px] font-light text-black/45">
                        Weekly score delta, verified citations &amp; top gaps
                      </div>
                    </div>
                  </div>
                  <IosSwitch
                    checked={alerts.digest}
                    onChange={() =>
                      setAlerts((a) => ({ ...a, digest: !a.digest }))
                    }
                  />
                </div>
                {alerts.digest && (
                  <input
                    type="email"
                    value={alerts.digestEmail}
                    onChange={(e) =>
                      setAlerts((a) => ({ ...a, digestEmail: e.target.value }))
                    }
                    className="mt-2.5 w-full rounded-[9px] bg-[#f5f6f8] px-3 py-2 font-mono text-[11.5px] text-[#141416] focus:outline-none focus:ring-2 focus:ring-[#E85D26]/20"
                  />
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Card 3: Optional 1-Line AI Referral Tracker (Retention Loop 4) */}
        <div className="rounded-[20px] bg-[#e4e5e9] p-1">
          <div className="rounded-[16px] bg-white p-5 sm:p-6">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="inline-grid h-8 w-8 place-items-center rounded-[9px] bg-[#E85D26]/10 text-[#E85D26]">
                  <Code2 className="h-4 w-4" />
                </span>
                <div>
                  <h2 className="text-[15px] font-medium tracking-[-0.02em] text-[#141416]">
                    AI Referral Attribution Snippet
                  </h2>
                  <p className="mt-0.5 text-[12px] font-light text-black/45">
                    Optional cookie-free tag to track real visitors from ChatGPT,
                    Perplexity, Claude &amp; Gemini.
                  </p>
                </div>
              </div>
              <span className="shrink-0 whitespace-nowrap rounded-full bg-emerald-500/10 px-2.5 py-0.5 font-mono text-[10px] font-medium text-emerald-700">
                412 clicks / 30d
              </span>
            </div>

            <div className="mt-4 flex items-center justify-between gap-2 rounded-[12px] bg-[#f5f6f8] p-3">
              <code className="no-scrollbar overflow-x-auto whitespace-nowrap font-mono text-[11px] text-[#141416]/85">
                {referralSnippet}
              </code>
              <button
                type="button"
                onClick={handleCopySnippet}
                className="inline-flex h-[30px] shrink-0 items-center gap-1 rounded-[8px] bg-white px-2.5 text-[11.5px] font-medium text-[#141416] hover:text-[#E85D26]"
              >
                {copiedSnippet ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5 text-black/45" />
                    Copy
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Right Column (5 cols): Sticky Plan Usage & Shareable Public Audit */}
      <div className="space-y-4 xl:sticky xl:top-[78px] xl:col-span-5">
        {/* Plan & Usage Card */}
        <div className="rounded-[20px] bg-[#e4e5e9] p-1">
          <div className="rounded-[16px] bg-white p-5 sm:p-6">
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="rounded-full bg-[#E85D26]/10 px-2.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-[0.06em] text-[#E85D26]">
                  Current Plan
                </span>
                <h2 className="mt-2 text-[22px] font-medium tracking-[-0.03em] text-[#141416]">
                  Growth · $79
                  <span className="text-[13px] font-light text-black/45">
                    /mo
                  </span>
                </h2>
              </div>
              <span className="inline-grid h-9 w-9 place-items-center rounded-[10px] bg-[#f5f6f8] text-black/55">
                <CreditCard className="h-4 w-4" />
              </span>
            </div>

            <div className="mt-5 space-y-3.5">
              {[
                { label: "Tracked buyer prompts", used: 8, max: 50, pct: 16 },
                { label: "GEO comparison pages", used: 3, max: 10, pct: 30 },
                { label: "Active 24/7 channels", used: 4, max: 4, pct: 100 },
              ].map((meter) => (
                <div key={meter.label}>
                  <div className="flex items-center justify-between text-[12px]">
                    <span className="font-normal text-black/60">
                      {meter.label}
                    </span>
                    <span className="font-mono text-[11.5px] font-medium tabular-nums text-[#141416]">
                      {meter.used} / {meter.max}
                    </span>
                  </div>
                  <div className="mt-1.5 flex items-center gap-[3px]">
                    {Array.from({ length: 16 }).map((_, i) => {
                      const lit = i < Math.max(1, Math.round((meter.pct / 100) * 16));
                      return (
                        <span
                          key={i}
                          className="h-[6px] flex-1 rounded-[2px]"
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
              ))}
            </div>

            <div className="mt-6 text-[13px]">
              <Link href="/#pricing" className="no-underline">
                <RimButton withArrow className="!w-full justify-center">
                  Upgrade to Agency ($149/mo)
                </RimButton>
              </Link>
            </div>
          </div>
        </div>

        {/* Inverted Public Shareable Audit Link Card */}
        <div className="rounded-[20px] bg-[#e4e5e9] p-1">
          <div className="rounded-[16px] bg-white p-5">
            <h3 className="m-0 text-[14.5px] font-medium text-[#141416]">
              Public Shareable Audit Link
            </h3>
            <p className="mt-1 text-[12px] font-light text-black/45">
              Share a live snapshot of {WORKSPACE_PROFILE.brandName}&apos;s AI
              visibility with your team or clients.
            </p>
            <div className="mt-3.5 flex items-center justify-between gap-2 rounded-[10px] bg-[#f5f6f8] px-3 py-2">
              <span className="truncate font-mono text-[11.5px] text-[#141416]">
                /audit/{WORKSPACE_PROFILE.domain}
              </span>
              <button
                type="button"
                onClick={handleCopyAudit}
                className="inline-flex shrink-0 items-center gap-1 rounded-[7px] bg-white px-2.5 py-1 text-[11px] font-medium text-[#141416] hover:text-[#E85D26]"
              >
                {copiedAuditLink ? (
                  <>
                    <Check className="h-3 w-3 text-emerald-600" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3 text-black/45" />
                    Copy
                  </>
                )}
              </button>
            </div>
          </div>

          <Link
            href={`/audit/${encodeURIComponent(WORKSPACE_PROFILE.domain)}?instant=1`}
            className="flex items-center justify-between px-4 pb-2.5 pt-2.5 text-[11.5px] font-medium text-black/55 no-underline transition-colors hover:text-[#141416]"
          >
            <span>Open public audit view</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
