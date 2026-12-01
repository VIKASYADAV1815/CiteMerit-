"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Check, Link2, RotateCw, Search } from "lucide-react";
import { RimButton } from "@/components/ui/rim-button/rim-button";
import { normalizeDomainInput } from "@/lib/audit/generateAuditReport";

export function AuditTopBar({
  currentDomain,
  onRerunScan,
  onStartTrial,
}: {
  currentDomain: string;
  onRerunScan: () => void;
  onStartTrial: () => void;
}) {
  const router = useRouter();
  const [inputDomain, setInputDomain] = useState(currentDomain);
  const [copiedLink, setCopiedLink] = useState(false);

  const handleRescan = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = normalizeDomainInput(inputDomain);
    if (cleaned === currentDomain) {
      onRerunScan();
      return;
    }
    router.push(`/audit/${encodeURIComponent(cleaned)}`);
  };

  const handleShare = async () => {
    try {
      const shareUrl =
        typeof window !== "undefined"
          ? `${window.location.origin}/audit/${encodeURIComponent(currentDomain)}`
          : `/audit/${encodeURIComponent(currentDomain)}`;
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 1800);
    } catch {
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 1800);
    }
  };

  return (
    <header className="sticky top-0 z-30">
      {/* Apple-style Progressive Blur + Soft Top Fade (Zero sharp hard cut line) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -bottom-6 bg-gradient-to-b from-[#ededed] via-[#ededed]/85 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -bottom-6 backdrop-blur-[12px]"
        style={{
          maskImage:
            "linear-gradient(to bottom, rgba(0,0,0,1) 0%, rgba(0,0,0,0.92) 56%, rgba(0,0,0,0) 100%)",
          WebkitMaskImage:
            "linear-gradient(to bottom, rgba(0,0,0,1) 0%, rgba(0,0,0,0.92) 56%, rgba(0,0,0,0) 100%)",
        }}
      />

      <div className="relative z-10 mx-auto flex h-[66px] max-w-[1060px] items-center justify-between gap-2.5 px-4 sm:px-7">
        {/* Mobile/Tablet Brand (Desktop brand lives in Sidebar) */}
        <Link
          href="/"
          className="inline-flex shrink-0 items-center gap-2 text-[#141416] no-underline lg:hidden"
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
            className="hidden text-[14.5px] font-medium tracking-[-0.02em] text-[#141416] sm:inline"
          >
            CiteSniper
          </span>
        </Link>

        {/* Responsive Borderless Tonal Domain Switcher */}
        <form
          onSubmit={handleRescan}
          className="flex min-w-0 max-w-[330px] flex-1 items-center rounded-[12px] bg-[#e4e5e9]/90 p-1"
        >
          <div className="flex min-w-0 flex-1 items-center gap-1.5 rounded-[9px] bg-white px-2.5 py-1.5">
            <Search className="h-3.5 w-3.5 shrink-0 text-black/35" />
            <input
              type="text"
              value={inputDomain}
              onChange={(e) => setInputDomain(e.target.value)}
              placeholder="Scan domain..."
              aria-label="Scan another domain"
              spellCheck={false}
              className="w-full min-w-0 bg-transparent text-[12.5px] font-normal text-[#141416] placeholder:text-black/35 focus:outline-none"
            />
            <button
              type="submit"
              className="inline-flex h-5 shrink-0 items-center gap-1 rounded-[6px] bg-[#f2f3f6] px-2 text-[11px] font-medium text-[#141416] transition-colors hover:bg-[#e5e7ec]"
            >
              <span className="hidden sm:inline">Scan</span>
              <ArrowRight className="h-2.5 w-2.5" />
            </button>
          </div>
        </form>

        {/* Right Utility Actions */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={onRerunScan}
            title="Re-run live scan"
            className="inline-flex h-[34px] items-center gap-1.5 rounded-[10px] bg-white/95 px-2.5 text-[12px] font-medium text-black/65 transition-colors hover:bg-white hover:text-[#141416] sm:px-3"
          >
            <RotateCw className="h-3.5 w-3.5 text-black/45" />
            <span className="hidden md:inline">Re-scan</span>
          </button>

          <button
            type="button"
            onClick={handleShare}
            className="inline-flex h-[34px] items-center gap-1.5 rounded-[10px] bg-white/95 px-2.5 text-[12px] font-medium text-[#141416] transition-colors hover:bg-white sm:px-3"
          >
            {copiedLink ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-600" />
                <span className="hidden sm:inline">Copied</span>
              </>
            ) : (
              <>
                <Link2 className="h-3.5 w-3.5 text-black/45" />
                <span className="hidden sm:inline">Share</span>
              </>
            )}
          </button>

          <div className="text-[12px] sm:text-[12.5px]">
            <RimButton withArrow onClick={onStartTrial}>
              <span className="hidden sm:inline">Start 7-day trial</span>
              <span className="sm:hidden">Trial</span>
            </RimButton>
          </div>
        </div>
      </div>
    </header>
  );
}
