"use client";

import { openWaitlist } from "@/components/waitlist/WaitlistModal";
import { useCallback, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { RimButton } from "@/components/ui/rim-button/rim-button";
import type { AiEngineId, AuditReport } from "@/lib/audit/types";
import { AuditSidebar, type AuditNavSectionId } from "./AuditSidebar";
import { AuditTopBar } from "./AuditTopBar";
import { AuditScanLoader } from "./AuditScanLoader";
import { AuditScoreOverview } from "./AuditScoreOverview";
import { AuditPromptInspector } from "./AuditPromptInspector";
import { AuditCitedSources } from "./AuditCitedSources";

export function AuditReportClient({
  report,
  initialInstant = false,
}: {
  report: AuditReport;
  initialInstant?: boolean;
}) {
  const router = useRouter();
  const [isScanning, setIsScanning] = useState(!initialInstant);
  const [activeSection, setActiveSection] =
    useState<AuditNavSectionId>("overview");
  const [inspectorModel, setInspectorModel] = useState<
    "chatgpt" | "perplexity"
  >("chatgpt");
  const [showTrialModal, setShowTrialModal] = useState(false);
  const [trialEmail, setTrialEmail] = useState("");

  const handleScanComplete = useCallback(() => {
    setIsScanning(false);
  }, []);

  const handleRerunScan = () => {
    setIsScanning(true);
  };

  /* No trial yet: every upgrade button leads to the waitlist */
  const openTrialModal = () => {
    openWaitlist();
  };

  const onboardingUrl = `/onboarding?domain=${encodeURIComponent(report.domain)}`;

  const scrollToSection = (section: AuditNavSectionId) => {
    setActiveSection(section);
    if (section === "overview") {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    const el = document.getElementById(section);
    el?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleJumpToPrompts = (engine?: AiEngineId) => {
    if (engine === "perplexity") {
      setInspectorModel("perplexity");
    } else if (engine === "chatgpt") {
      setInspectorModel("chatgpt");
    }
    scrollToSection("prompts");
  };

  const missingGeoCount = report.geoGap.missingChecks.filter(
    (c) => !c.present
  ).length;

  return (
    <div className="min-h-screen bg-[#ededed] text-[#141416]">
      <AnimatePresence mode="wait">
        {isScanning ? (
          <motion.div
            key="scanner"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.25 }}
          >
            <AuditTopBar
              currentDomain={report.domain}
              onRerunScan={handleRerunScan}
              onStartTrial={openTrialModal}
            />
            <AuditScanLoader
              domain={report.domain}
              onComplete={handleScanComplete}
            />
          </motion.div>
        ) : (
          <motion.div
            key="workspace"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3 }}
            className="mx-auto flex max-w-[1360px]"
          >
            {/* Minimal Borderless Left Sidebar */}
            <AuditSidebar
              domain={report.domain}
              brandName={report.brandName}
              activeSection={activeSection}
              promptCount={report.prompts.length}
              sourcesCount={report.totalCitedSourcesFound}
              missingGeoCount={missingGeoCount}
              onSelectSection={scrollToSection}
              onUnlockClick={openTrialModal}
            />

            {/* Main Content Column */}
            <div className="min-w-0 flex-1">
              <AuditTopBar
                currentDomain={report.domain}
                onRerunScan={handleRerunScan}
                onStartTrial={openTrialModal}
              />

              <main
                id="main-content"
                className="mx-auto max-w-[1060px] px-4 pb-20 pt-3 sm:px-7"
              >
                {/* Compact, Clean Workspace Header (Zero Double Clutter) */}
                <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h1 className="m-0 text-[23px] font-medium leading-[1.15] tracking-[-0.028em] text-[#141416] sm:text-[26px]">
                        {report.brandName} AI Search Audit
                      </h1>
                      <span className="rounded-full bg-[#e4e5e9] px-2.5 py-0.5 font-mono text-[11px] text-black/55">
                        {report.domain}
                      </span>
                    </div>
                    <p className="mt-1 text-[12.5px] font-light text-black/45">
                      {report.category} · {report.scannedAtLabel}
                    </p>
                  </div>

                  {/* Mobile Quick Section Pills */}
                  <div className="flex items-center gap-1.5 lg:hidden">
                    {(
                      [
                        { id: "overview", label: "Overview" },
                        { id: "prompts", label: "Prompts" },
                        { id: "sources", label: "Sources" },
                      ] as const
                    ).map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => scrollToSection(item.id)}
                        className={`rounded-full px-2.5 py-1 text-[11.5px] font-medium ${
                          activeSection === item.id
                            ? "bg-white text-[#141416]"
                            : "bg-[#e4e5e9] text-black/50"
                        }`}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* 1. Score, 5-Engine Matrix, Competitor SOV & GEO Gap */}
                <AuditScoreOverview
                  report={report}
                  onJumpToPrompts={handleJumpToPrompts}
                  onJumpToSources={() => scrollToSection("sources")}
                  onUnlockClick={openTrialModal}
                />

                {/* 2. Live Buyer Prompts & AI Answer Inspector */}
                <AuditPromptInspector
                  report={report}
                  activeModel={inspectorModel}
                  onChangeModel={setInspectorModel}
                />

                {/* 3. High-Weight Cited Sources (2 Unlocked + Conversion Wall) */}
                <AuditCitedSources
                  report={report}
                  onUnlockClick={openTrialModal}
                />
              </main>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Clean Light-Mode Trial / Unlock Preview Modal */}
      <AnimatePresence>
        {showTrialModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4 backdrop-blur-[2px]"
            onClick={() => setShowTrialModal(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.97, y: 6 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 6 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-[430px] rounded-[22px] bg-[#e4e5e9] p-1.5"
            >
              <div className="relative rounded-[17px] bg-white p-6">
                <button
                  type="button"
                  onClick={() => setShowTrialModal(false)}
                  aria-label="Close modal"
                  className="absolute right-4 top-4 inline-grid h-7 w-7 place-items-center rounded-[8px] text-black/40 transition-colors hover:bg-[#f2f3f6] hover:text-[#141416]"
                >
                  <X className="h-4 w-4" />
                </button>

                <span className="inline-block rounded-full bg-[#E85D26]/10 px-2.5 py-0.5 font-mono text-[10.5px] font-medium text-[#E85D26]">
                  7-Day Free Trial
                </span>
                <h3 className="mt-2.5 text-[18px] font-medium tracking-[-0.025em] text-[#141416]">
                  Unlock full workspace for {report.brandName}
                </h3>
                <p className="mt-1 text-[12.5px] font-light leading-[1.55] text-black/50">
                  Access all {report.totalCitedSourcesFound} cited X, Product
                  Hunt, Reddit &amp; HN sources, 24/7 autonomous buyer agents,
                  and 1-click GEO comparison pages.
                </p>

                <button
                  type="button"
                  onClick={() => router.push(onboardingUrl)}
                  className="mt-4 flex w-full items-center justify-center gap-2.5 rounded-[11px] bg-[#f5f6f8] px-4 py-2.5 text-[13px] font-medium text-[#141416] transition-colors hover:bg-[#eceef3]"
                >
                  <svg
                    viewBox="0 0 24 24"
                    className="h-4 w-4 shrink-0"
                    aria-hidden="true"
                  >
                    <path
                      fill="#4285F4"
                      d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.3h6.44a5.5 5.5 0 0 1-2.39 3.61v3h3.87c2.26-2.08 3.57-5.15 3.57-8.64Z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 24c3.24 0 5.95-1.07 7.93-2.91l-3.87-3c-1.07.72-2.44 1.15-4.06 1.15-3.12 0-5.77-2.11-6.72-4.95H1.29v3.1A12 12 0 0 0 12 24Z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.28 14.29A7.2 7.2 0 0 1 4.9 12c0-.8.14-1.57.38-2.29V6.61H1.29A12 12 0 0 0 0 12c0 1.94.46 3.77 1.29 5.39l3.99-3.1Z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 4.76c1.76 0 3.34.61 4.59 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.29 6.61l3.99 3.1C6.23 6.87 8.88 4.76 12 4.76Z"
                    />
                  </svg>
                  Continue with Google
                </button>

                <div className="my-4 flex items-center gap-3">
                  <span className="h-px flex-1 bg-black/[0.06]" />
                  <span className="font-mono text-[10px] uppercase tracking-[0.06em] text-black/35">
                    or email
                  </span>
                  <span className="h-px flex-1 bg-black/[0.06]" />
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    router.push(onboardingUrl);
                  }}
                  className="space-y-3"
                >
                  <div>
                    <label
                      htmlFor="trial-email"
                      className="sr-only"
                    >
                      Work email
                    </label>
                    <input
                      id="trial-email"
                      type="email"
                      required
                      value={trialEmail}
                      onChange={(e) => setTrialEmail(e.target.value)}
                      placeholder={`founder@${report.domain}`}
                      className="w-full rounded-[10px] bg-[#f5f6f8] px-3 py-2.5 text-[13.5px] text-[#141416] placeholder:text-black/35 focus:bg-[#eff1f5] focus:outline-none focus:ring-2 focus:ring-[#E85D26]/25"
                    />
                  </div>

                  <div className="pt-0.5 text-[13px]">
                    <RimButton
                      type="submit"
                      withArrow
                      className="!w-full justify-center"
                    >
                      Continue to 30s setup
                    </RimButton>
                  </div>
                </form>

                <div className="mt-3.5 flex items-center justify-between text-[11.5px] text-black/45">
                  <span className="font-light">No credit card required</span>
                  <Link
                    href={`/login?domain=${encodeURIComponent(report.domain)}`}
                    className="font-medium text-[#141416] no-underline hover:text-[#E85D26]"
                  >
                    Log in →
                  </Link>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
