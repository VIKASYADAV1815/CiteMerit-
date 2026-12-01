"use client";

import { useCallback, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUpRight,
  Bell,
  Bot,
  Check,
  Compass,
  ExternalLink,
  FileCode2,
  Globe,
  LayoutGrid,
  Menu,
  MessageSquareQuote,
  Plus,
  RotateCw,
  Settings,
  X,
} from "lucide-react";
import { AuditScanLoader } from "@/components/audit/AuditScanLoader";
import { WORKSPACE_PROFILE } from "@/lib/dashboard/mockDashboardData";

const PRIMARY_NAV = [
  {
    href: "/dashboard",
    label: "Overview",
    icon: LayoutGrid,
    exact: true,
  },
  {
    href: "/dashboard/ai-visibility",
    label: "AI Visibility",
    icon: Compass,
    badge: "5",
  },
  {
    href: "/dashboard/citations",
    label: "Cited Sources",
    icon: MessageSquareQuote,
    badge: "19",
    accent: true,
  },
] as const;

const AUTOMATION_NAV = [
  {
    href: "/dashboard/agents",
    label: "24/7 AI Agents",
    icon: Bot,
    badge: "Live",
    liveDot: true,
  },
  {
    href: "/dashboard/geo-pages",
    label: "GEO Page Studio",
    icon: FileCode2,
    badge: "3",
  },
  {
    href: "/dashboard/settings",
    label: "Alerts & Settings",
    icon: Settings,
  },
] as const;

function getPageTitle(pathname: string): { title: string; subtitle: string } {
  if (pathname === "/dashboard/ai-visibility") {
    return {
      title: "AI Search Visibility",
      subtitle: "Track buyer prompt rankings & raw answers across 5 engines",
    };
  }
  if (pathname === "/dashboard/citations") {
    return {
      title: "Cited Sources & Reply Studio",
      subtitle: "Capture high-weight threads & track closed-loop verification",
    };
  }
  if (pathname === "/dashboard/agents") {
    return {
      title: "24/7 Autonomous Agents",
      subtitle: "Live buyer intent & competitor churn alerts across 4 channels",
    };
  }
  if (pathname === "/dashboard/geo-pages") {
    return {
      title: "GEO Comparison & Schema Studio",
      subtitle: "Ship structured comparison pages & JSON-LD in 1 click",
    };
  }
  if (pathname === "/dashboard/settings") {
    return {
      title: "Workspace, Alerts & Plan",
      subtitle: "Manage competitors, Slack/Telegram webhooks, tracking & billing",
    };
  }
  return {
    title: "Command Center",
    subtitle: `${WORKSPACE_PROFILE.brandName} · Weekly AI visibility & daily buyer capture`,
  };
}

function SidebarContent({
  pathname,
  onNavigate,
}: {
  pathname: string;
  onNavigate?: () => void;
}) {
  const isActive = (href: string, exact?: boolean) =>
    exact ? pathname === href : pathname.startsWith(href);

  return (
    <div className="flex h-full flex-col justify-between px-3.5 py-5">
      <div>
        {/* Brand Row */}
        <div className="flex items-center justify-between px-2">
          <Link
            href="/"
            onClick={onNavigate}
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
          <span className="rounded-full bg-white/90 px-2 py-0.5 font-mono text-[9.5px] font-medium uppercase tracking-[0.06em] text-[#E85D26]">
            {WORKSPACE_PROFILE.plan}
          </span>
        </div>

        {/* Inverted Feature-Card Style Workspace Box (Top White Stage + Bottom #e4e5e9 Caption Shelf) */}
        <div className="mt-5 rounded-[16px] bg-[#e4e5e9] p-1 transition-colors hover:bg-[#dcdee5]">
          {/* Top Pure White Stage */}
          <div className="flex items-center justify-between gap-2 rounded-[12px] bg-white px-3 py-2.5">
            <div className="flex min-w-0 items-center gap-2.5">
              <span className="inline-grid h-7 w-7 shrink-0 place-items-center rounded-[8px] bg-[#f5f6f8] text-[#E85D26]">
                <Globe className="h-3.5 w-3.5" />
              </span>
              <div className="min-w-0">
                <div className="truncate text-[13px] font-medium leading-tight text-[#141416]">
                  {WORKSPACE_PROFILE.brandName}
                </div>
                <div className="truncate text-[11px] font-light text-black/45">
                  {WORKSPACE_PROFILE.domain}
                </div>
              </div>
            </div>
            <Link
              href={`/audit/${encodeURIComponent(WORKSPACE_PROFILE.domain)}?instant=1`}
              title="Open public shareable audit"
              className="inline-grid h-6 w-6 shrink-0 place-items-center rounded-[7px] bg-[#f5f6f8] text-black/40 transition-colors hover:bg-[#ebedf2] hover:text-[#141416]"
            >
              <ExternalLink className="h-3 w-3" />
            </Link>
          </div>

          {/* Bottom Inverted Caption Shelf */}
          <Link
            href="/onboarding"
            onClick={onNavigate}
            className="group flex items-center justify-between px-2.5 pb-1.5 pt-2 text-[11px] font-medium text-black/55 no-underline transition-colors hover:text-[#141416]"
          >
            <span className="inline-flex items-center gap-1.5">
              <Plus className="h-3 w-3 text-[#E85D26]" />
              Audit new domain
            </span>
            <ArrowUpRight className="h-3 w-3 text-black/35 transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#E85D26]" />
          </Link>
        </div>

        {/* Section 1: Core Intelligence */}
        <div className="mt-6">
          <div className="px-2.5 text-[10px] font-medium uppercase tracking-[0.07em] text-black/35">
            Intelligence
          </div>
          <nav aria-label="Dashboard primary" className="mt-2 space-y-1">
            {PRIMARY_NAV.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href, "exact" in item && item.exact);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onNavigate}
                  className="relative flex w-full items-center justify-between gap-2 rounded-[11px] px-2.5 py-2 text-[13px] no-underline transition-colors hover:bg-black/[0.03]"
                >
                  {active && (
                    <motion.span
                      layoutId="dash-sidebar-active"
                      transition={{
                        type: "spring",
                        stiffness: 430,
                        damping: 34,
                      }}
                      className="pointer-events-none absolute inset-0 rounded-[11px] bg-white"
                    />
                  )}
                  <span
                    className={`relative z-10 flex min-w-0 items-center gap-2.5 whitespace-nowrap ${
                      active
                        ? "font-medium text-[#141416]"
                        : "font-normal text-black/55 hover:text-[#141416]"
                    }`}
                  >
                    <span
                      className={`h-3.5 w-[2.5px] shrink-0 rounded-full transition-opacity ${
                        active ? "bg-[#E85D26] opacity-100" : "opacity-0"
                      }`}
                    />
                    <Icon
                      className={`h-[15px] w-[15px] shrink-0 ${
                        active ? "text-[#E85D26]" : "text-black/40"
                      }`}
                    />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {"badge" in item && item.badge && (
                    <span
                      className={`relative z-10 shrink-0 rounded-full px-2 py-0.5 font-mono text-[10px] tabular-nums ${
                        "accent" in item && item.accent
                          ? "bg-[#E85D26]/10 font-medium text-[#E85D26]"
                          : active
                            ? "bg-[#f2f3f6] font-medium text-black/65"
                            : "text-black/40"
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Section 2: Automation & Execution */}
        <div className="mt-6">
          <div className="px-2.5 text-[10px] font-medium uppercase tracking-[0.07em] text-black/35">
            Automation
          </div>
          <nav aria-label="Dashboard automation" className="mt-2 space-y-1">
            {AUTOMATION_NAV.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onNavigate}
                  className="relative flex w-full items-center justify-between gap-2 rounded-[11px] px-2.5 py-2 text-[13px] no-underline transition-colors hover:bg-black/[0.03]"
                >
                  {active && (
                    <motion.span
                      layoutId="dash-sidebar-active"
                      transition={{
                        type: "spring",
                        stiffness: 430,
                        damping: 34,
                      }}
                      className="pointer-events-none absolute inset-0 rounded-[11px] bg-white"
                    />
                  )}
                  <span
                    className={`relative z-10 flex min-w-0 items-center gap-2.5 whitespace-nowrap ${
                      active
                        ? "font-medium text-[#141416]"
                        : "font-normal text-black/55 hover:text-[#141416]"
                    }`}
                  >
                    <span
                      className={`h-3.5 w-[2.5px] shrink-0 rounded-full transition-opacity ${
                        active ? "bg-[#E85D26] opacity-100" : "opacity-0"
                      }`}
                    />
                    <Icon
                      className={`h-[15px] w-[15px] shrink-0 ${
                        active ? "text-[#E85D26]" : "text-black/40"
                      }`}
                    />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {"badge" in item && item.badge && (
                    <span
                      className={`relative z-10 inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 font-mono text-[10px] ${
                        "liveDot" in item && item.liveDot
                          ? "bg-emerald-500/10 font-medium text-emerald-700"
                          : active
                            ? "bg-[#f2f3f6] font-medium text-black/65"
                            : "text-black/40"
                      }`}
                    >
                      {"liveDot" in item && item.liveDot && (
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                      )}
                      {item.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Bottom Inverted Feature-Card Style Radar Status + Founder Strip */}
      <div className="space-y-3">
        <div className="rounded-[16px] bg-[#e4e5e9] p-1">
          {/* Top White Visual Stage */}
          <div className="rounded-[12px] bg-white px-3 py-2.5">
            <div className="flex items-center justify-between text-[11.5px]">
              <span className="inline-flex items-center gap-1.5 font-medium text-[#141416]">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-65" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
                </span>
                24/7 Radar Live
              </span>
              <span className="font-mono text-[10px] tabular-nums text-emerald-700">
                11m
              </span>
            </div>

            {/* Compact 12-tick live activity meter */}
            <div className="mt-2.5 flex items-center gap-[3px]">
              {Array.from({ length: 12 }).map((_, i) => (
                <span
                  key={i}
                  className="h-[6px] flex-1 rounded-[2px]"
                  style={{
                    backgroundColor:
                      i < 9 ? "#10B981" : "rgba(20,20,22,0.08)",
                  }}
                />
              ))}
            </div>
          </div>

          {/* Bottom Inverted Caption Shelf */}
          <div className="px-2.5 pb-1.5 pt-2">
            <div className="text-[11px] font-medium leading-tight text-[#141416]/80">
              Slack &amp; Telegram synced
            </div>
            <div className="mt-0.5 text-[10.5px] font-light text-black/45">
              Monday 9 AM founder digest on
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5 px-2 py-0.5">
          <div className="shrink-0 rounded-[10px] border border-black/[0.08] bg-[#f4f4f6] p-[2px]">
            <img
              src="/images/founder-vikas.jpg"
              alt="Vikas Yadav"
              width={28}
              height={28}
              className="block h-[28px] w-[28px] rounded-[7px] object-cover"
            />
          </div>
          <div className="min-w-0 flex-1">
            <div className="truncate text-[12px] font-medium text-[#141416]">
              Vikas Yadav
            </div>
            <div className="truncate text-[10.5px] font-light text-black/45">
              founder@postiz.com
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function DashboardShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showMetallicScan, setShowMetallicScan] = useState(false);
  const [recentlySynced, setRecentlySynced] = useState(false);

  const pageMeta = getPageTitle(pathname);

  const handleScanComplete = useCallback(() => {
    setShowMetallicScan(false);
    setRecentlySynced(true);
    setTimeout(() => setRecentlySynced(false), 2400);
  }, []);

  return (
    <div className="min-h-dvh bg-[#ededed] text-[#141416]">
      <div className="mx-auto flex max-w-[1400px]">
        {/* Persistent Desktop Left Minimal Sidebar */}
        <aside className="relative hidden w-[248px] shrink-0 lg:block">
          <div className="sticky top-0 h-dvh">
            <SidebarContent pathname={pathname} />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute right-0 top-6 bottom-6 w-px bg-gradient-to-b from-transparent via-black/[0.07] to-transparent"
            />
          </div>
        </aside>

        {/* Main Column */}
        <div className="min-w-0 flex-1">
          {/* Apple Progressive Blur Sticky Header */}
          <header className="sticky top-0 z-30">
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

            <div className="relative z-10 mx-auto flex h-[68px] max-w-[1100px] items-center justify-between gap-3 px-4 sm:px-7">
              <div className="flex min-w-0 items-center gap-3">
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(true)}
                  aria-label="Open navigation"
                  className="inline-grid h-9 w-9 shrink-0 place-items-center rounded-[10px] bg-white text-[#141416] lg:hidden"
                >
                  <Menu className="h-4 w-4" />
                </button>
                <div className="min-w-0">
                  <h1 className="m-0 truncate text-[18px] font-medium leading-tight tracking-[-0.024em] text-[#141416] sm:text-[20px]">
                    {pageMeta.title}
                  </h1>
                  <p className="m-0 hidden truncate text-[12px] font-light text-black/45 sm:block">
                    {pageMeta.subtitle}
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <Link
                  href="/dashboard/agents"
                  className="relative inline-grid h-[34px] w-[34px] place-items-center rounded-[10px] bg-white text-black/55 transition-colors hover:text-[#141416]"
                  title="24/7 Live Alerts"
                >
                  <Bell className="h-4 w-4" />
                  <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-[#E85D26]" />
                </Link>

                <button
                  type="button"
                  onClick={() => setShowMetallicScan(true)}
                  className="inline-flex h-[34px] items-center gap-1.5 rounded-[10px] bg-white px-3 text-[12px] font-medium text-[#141416] transition-colors hover:bg-[#f6f7f9]"
                >
                  {recentlySynced ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-600" />
                      <span>Synced</span>
                    </>
                  ) : (
                    <>
                      <RotateCw className="h-3.5 w-3.5 text-[#E85D26]" />
                      <span className="hidden sm:inline">Re-run scan</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </header>

          <main
            id="main-content"
            className="mx-auto max-w-[1100px] px-4 pb-20 pt-2 sm:px-7"
          >
            {children}
          </main>
        </div>
      </div>

      {/* Metallic Hardware Workflow Scan Overlay (Triggered by Re-run scan) */}
      <AnimatePresence>
        {showMetallicScan && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#ededed]/90 backdrop-blur-md"
          >
            <AuditScanLoader
              domain={WORKSPACE_PROFILE.domain}
              onComplete={handleScanComplete}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Slide-Over Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/30 backdrop-blur-[2px] lg:hidden"
            onClick={() => setMobileMenuOpen(false)}
          >
            <motion.div
              initial={{ x: -260 }}
              animate={{ x: 0 }}
              exit={{ x: -260 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="relative h-full w-[256px] bg-[#ededed]"
            >
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation"
                className="absolute right-3 top-4 z-10 inline-grid h-8 w-8 place-items-center rounded-[9px] bg-white text-black/60"
              >
                <X className="h-4 w-4" />
              </button>
              <SidebarContent
                pathname={pathname}
                onNavigate={() => setMobileMenuOpen(false)}
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
