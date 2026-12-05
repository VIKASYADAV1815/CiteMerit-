"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Compass, FileText, Globe, LayoutGrid, ListChecks, Menu, MessageSquareQuote, Moon, RotateCw, Settings, Sun, X } from "lucide-react";
import { BrandMark, BrandWordmark } from "@/components/brand/BrandMark";
import { ScanLoaderOverlay } from "./ScanLoaderOverlay";

export interface ShellProps {
  email: string | null;
  brand: { id: string; name: string; domain: string } | null;
  scan: { status: string; done: number; total: number; finishedAt: string | null; scanId: string | null } | null;
  engines: string[];
  children: ReactNode;
}

const THEME_KEY = "citemerit-theme";

/* Manual light/dark toggle (not the OS setting), persisted per browser. Runs once on mount so
   the page never flashes the wrong theme after a refresh. */
function useTheme() {
  const [dark, setDark] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem(THEME_KEY);
    const isDark = saved ? saved === "dark" : window.matchMedia("(prefers-color-scheme: dark)").matches;
    setDark(isDark);
    document.documentElement.classList.toggle("dark", isDark);
  }, []);

  const toggle = () => {
    setDark((prev) => {
      const next = !prev;
      document.documentElement.classList.toggle("dark", next);
      localStorage.setItem(THEME_KEY, next ? "dark" : "light");
      return next;
    });
  };

  return { dark, toggle };
}

const NAV = [
  { section: "Insights", items: [
    { href: "/dashboard", label: "Overview", icon: LayoutGrid, exact: true },
    { href: "/dashboard/ai-visibility", label: "AI Visibility", icon: Compass },
    { href: "/dashboard/citations", label: "Source Gaps", icon: MessageSquareQuote },
  ] },
  { section: "Work", items: [
    { href: "/dashboard/actions", label: "Action Plan", icon: ListChecks },
    { href: "/dashboard/content", label: "Content", icon: FileText },
    { href: "/dashboard/settings", label: "Settings", icon: Settings },
  ] },
] as const;

const TITLES: Record<string, { title: string; subtitle: string }> = {
  "/dashboard/ai-visibility": { title: "AI Visibility", subtitle: "How often AI named you, by engine and by question" },
  "/dashboard/citations": { title: "Source Gaps", subtitle: "Pages AI cites, and which of them leave you out" },
  "/dashboard/actions": { title: "Action Plan", subtitle: "This week's top 3 things to do" },
  "/dashboard/content": { title: "Content", subtitle: "Drafts you edit, then send or publish yourself" },
  "/dashboard/settings": { title: "Settings", subtitle: "Your product, competitors, questions and site check" },
};

function scanLine(scan: ShellProps["scan"]): string {
  if (!scan) return "No scan yet";
  if (scan.status === "queued" || scan.status === "running") return `Scanning: ${scan.done} of ${scan.total} answers`;
  if (scan.status === "failed") return "Last scan failed";
  return scan.finishedAt ? `Last scan ${new Date(scan.finishedAt).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}` : "Last scan done";
}

function SidebarContent({ pathname, brand, email, scan, onNavigate }: Omit<ShellProps, "children" | "engines"> & { pathname: string; onNavigate?: () => void }) {
  const isActive = (href: string, exact?: boolean) => (exact ? pathname === href : pathname.startsWith(href));
  const initial = (email ?? "?").trim().charAt(0).toUpperCase() || "?";

  return (
    <div className="flex h-full flex-col justify-between px-3.5 py-5">
      <div>
        <div className="flex items-center justify-between px-2">
          <Link href="/" onClick={onNavigate} className="inline-flex items-center gap-1.5 no-underline transition-opacity hover:opacity-75">
            <BrandMark className="h-[15px] w-auto" />
            <BrandWordmark darkInvert className="text-[16px]" />
          </Link>
          <span className="rounded-[6px] bg-white/90 px-2 py-0.5 font-mono text-[9.5px] font-medium uppercase tracking-[0.06em] text-[#E85D26] dark:bg-white/10">Early access</span>
        </div>

        <div className="mt-5 rounded-[16px] bg-[#e4e5e9] p-1 dark:bg-[#242424]">
          <div className="flex items-center gap-2.5 rounded-[12px] bg-white px-3 py-2.5 dark:bg-[#171717]">
            <span className="inline-grid h-7 w-7 shrink-0 place-items-center rounded-[8px] bg-[#f5f6f8] text-[#E85D26] dark:bg-white/10">
              {brand ? (
                // eslint-disable-next-line @next/next/no-img-element -- tiny favicon, not a page asset worth next/image's overhead
                <img
                  src={`https://www.google.com/s2/favicons?domain=${encodeURIComponent(brand.domain)}&sz=64`}
                  alt=""
                  width={16}
                  height={16}
                  className="rounded-[3px]"
                />
              ) : (
                <Globe className="h-3.5 w-3.5" />
              )}
            </span>
            <div className="min-w-0">
              <div className="truncate text-[13px] font-medium leading-tight text-[#141416] dark:text-white">{brand?.name ?? "No product yet"}</div>
              <div className="truncate text-[11px] font-light text-black/45 dark:text-white/45">{brand?.domain ?? "Set it up to start"}</div>
            </div>
          </div>
          <Link href={brand ? `/onboarding?domain=${encodeURIComponent(brand.domain)}` : "/onboarding"} onClick={onNavigate} className="block px-2.5 pb-1.5 pt-2 text-[11px] font-medium text-black/55 dark:text-white/55 no-underline transition-colors hover:text-[#141416] dark:hover:text-white">
            {brand ? "Edit setup" : "Set up your product"}
          </Link>
        </div>

        {NAV.map((group) => (
          <div key={group.section} className="mt-6">
            <div className="px-2.5 text-[10px] font-medium uppercase tracking-[0.07em] text-black/35 dark:text-white/35">{group.section}</div>
            <nav aria-label={group.section} className="mt-2 space-y-1">
              {group.items.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.href, "exact" in item && item.exact);
                return (
                  <Link key={item.href} href={item.href} onClick={onNavigate} className="relative flex w-full items-center gap-2 rounded-[11px] px-2.5 py-2 text-[13px] no-underline transition-colors hover:bg-black/[0.03]">
                    {active && (
                      <motion.span layoutId="dash-sidebar-active" transition={{ type: "spring", stiffness: 430, damping: 34 }} className="pointer-events-none absolute inset-0 rounded-[11px] bg-white dark:bg-[#171717]" />
                    )}
                    <span className={`relative z-10 flex min-w-0 items-center gap-2.5 whitespace-nowrap ${active ? "font-medium text-[#141416] dark:text-white" : "font-normal text-black/55 dark:text-white/55 hover:text-[#141416] dark:hover:text-white"}`}>
                      <span className={`h-3.5 w-[2.5px] shrink-0 rounded-full transition-opacity ${active ? "bg-[#E85D26] opacity-100" : "opacity-0"}`} />
                      <Icon className={`h-[15px] w-[15px] shrink-0 ${active ? "text-[#E85D26]" : "text-black/40 dark:text-white/40"}`} />
                      <span className="truncate">{item.label}</span>
                    </span>
                  </Link>
                );
              })}
            </nav>
          </div>
        ))}
      </div>

      <div className="space-y-3">
        <div className="rounded-[16px] bg-[#e4e5e9] p-1 dark:bg-[#242424]">
          <div className="rounded-[12px] bg-white px-3 py-2.5 dark:bg-[#171717]">
            <div className="flex items-center justify-between text-[11.5px]">
              <span className="font-medium text-[#141416] dark:text-white">{scanLine(scan)}</span>
            </div>
            {scan && scan.total > 0 && (
              <div className="mt-2.5 h-[6px] w-full rounded-[2px] bg-black/[0.08] dark:bg-white/10">
                <div className="h-full rounded-[2px] bg-[#E85D26]" style={{ width: `${Math.round((scan.done / scan.total) * 100)}%` }} />
              </div>
            )}
          </div>
          <div className="px-2.5 pb-1.5 pt-2 text-[10.5px] font-light text-black/45 dark:text-white/45">Weekly scan and email come next</div>
        </div>

        <div className="flex items-center gap-2.5 px-2 py-0.5">
          <span className="inline-grid h-[32px] w-[32px] shrink-0 place-items-center rounded-[9px] bg-white text-[12px] font-medium text-[#141416] dark:bg-white/10 dark:text-white">{initial}</span>
          <div className="min-w-0 flex-1 truncate text-[11.5px] font-light text-black/55 dark:text-white/55">{email ?? "Not signed in"}</div>
          {email && (
            <form action="/auth/signout" method="post" className="shrink-0">
              <button type="submit" className="rounded-[7px] bg-rose-500/10 px-2 py-1 text-[10.5px] font-medium text-rose-600 transition-colors hover:bg-rose-500/15 dark:bg-rose-500/15 dark:text-rose-400 dark:hover:bg-rose-500/20">
                Sign out
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

function ThemeToggle() {
  const { dark, toggle } = useTheme();
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
      className="inline-grid h-[34px] w-[34px] shrink-0 place-items-center rounded-[10px] bg-white text-[#E85D26] transition-colors hover:bg-[#f6f7f9] dark:bg-white/10 dark:hover:bg-white/15"
    >
      {dark ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
    </button>
  );
}

function RunScanButton({
  brandId,
  domain,
  engines,
  busy,
}: {
  brandId: string | null;
  domain: string | null;
  engines: string[];
  busy: boolean;
}) {
  const router = useRouter();
  const [state, setState] = useState<"idle" | "sending" | "error">("idle");
  const [message, setMessage] = useState("");
  const [runningScanId, setRunningScanId] = useState<string | null>(null);

  const run = async () => {
    if (!brandId) return;
    setState("sending");
    const response = await fetch("/api/scans", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ brandId }),
    }).catch(() => null);
    const data = await response?.json().catch(() => null);
    if (!response?.ok) {
      setState("error");
      setMessage(data?.error ?? "Could not start the scan.");
      return;
    }
    setState("idle");
    if (data?.scanId) setRunningScanId(data.scanId);
    router.refresh();
  };

  return (
    <div className="flex items-center gap-2">
      {state === "error" && <span className="hidden max-w-[260px] truncate text-[11.5px] text-[#b8430f] sm:inline">{message}</span>}
      <button
        type="button"
        onClick={run}
        disabled={!brandId || busy || state === "sending"}
        className="inline-flex h-[34px] items-center gap-1.5 rounded-[10px] bg-white px-3 text-[12px] font-medium text-[#141416] dark:bg-white/10 dark:text-white transition-colors hover:bg-[#f6f7f9] dark:hover:bg-white/15 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <RotateCw className={`h-3.5 w-3.5 text-[#E85D26] ${busy || state === "sending" ? "animate-spin" : ""}`} />
        <span className="hidden sm:inline">{busy ? "Scanning" : state === "sending" ? "Starting" : "Run scan"}</span>
      </button>

      <AnimatePresence>
        {runningScanId && domain && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#ededed]/90 backdrop-blur-md dark:bg-[#0B0B0B]/92"
          >
            <ScanLoaderOverlay
              scanId={runningScanId}
              domain={domain}
              engines={engines}
              onComplete={() => {
                setRunningScanId(null);
                router.refresh();
              }}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function DashboardShell({ email, brand, scan, engines, children }: ShellProps) {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const meta = TITLES[pathname] ?? { title: "Overview", subtitle: brand ? `${brand.name} · AI visibility this week` : "Set up your product to start" };
  const busy = scan?.status === "queued" || scan?.status === "running";

  return (
    <div className="min-h-dvh bg-[#ededed] text-[#141416] dark:bg-[#0B0B0B] dark:text-white">
      <div className="mx-auto flex max-w-[1400px]">
        <aside className="relative hidden w-[248px] shrink-0 lg:block">
          <div className="sticky top-0 h-dvh">
            <SidebarContent pathname={pathname} brand={brand} email={email} scan={scan} />
            <div aria-hidden="true" className="pointer-events-none absolute right-0 top-6 bottom-6 w-px bg-gradient-to-b from-transparent via-black/[0.07] to-transparent" />
          </div>
        </aside>

        <div className="min-w-0 flex-1">
          <header className="sticky top-0 z-30">
            <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 -bottom-6 bg-gradient-to-b from-[#ededed] via-[#ededed]/85 to-transparent dark:from-[#0B0B0B] dark:via-[#0B0B0B]/85" />
            <div className="relative z-10 mx-auto flex h-[68px] max-w-[1100px] items-center justify-between gap-3 px-4 sm:px-7">
              <div className="flex min-w-0 items-center gap-3">
                <button type="button" onClick={() => setMobileMenuOpen(true)} aria-label="Open navigation" className="inline-grid h-9 w-9 shrink-0 place-items-center rounded-[10px] bg-white text-[#141416] dark:bg-white/10 dark:text-white lg:hidden">
                  <Menu className="h-4 w-4" />
                </button>
                <div className="min-w-0">
                  <h1 className="m-0 truncate text-[18px] font-medium leading-tight tracking-[-0.024em] text-[#141416] dark:text-white sm:text-[20px]">{meta.title}</h1>
                  <p className="m-0 hidden truncate text-[12px] font-light text-black/45 dark:text-white/45 sm:block">{meta.subtitle}</p>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <ThemeToggle />
                <RunScanButton brandId={brand?.id ?? null} domain={brand?.domain ?? null} engines={engines} busy={busy} />
              </div>
            </div>
          </header>

          <main id="main-content" className="mx-auto max-w-[1100px] px-4 pb-20 pt-2 sm:px-7">
            {children}
          </main>
        </div>
      </div>

      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 bg-black/30 backdrop-blur-[2px] lg:hidden" onClick={() => setMobileMenuOpen(false)}>
            <motion.div
              initial={{ x: -260 }}
              animate={{ x: 0 }}
              exit={{ x: -260 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="relative h-full w-[256px] bg-[#ededed] dark:bg-[#0B0B0B]"
            >
              <button type="button" onClick={() => setMobileMenuOpen(false)} aria-label="Close navigation" className="absolute right-3 top-4 z-10 inline-grid h-8 w-8 place-items-center rounded-[9px] bg-white text-black/60 dark:bg-white/10 dark:text-white/60">
                <X className="h-4 w-4" />
              </button>
              <SidebarContent pathname={pathname} brand={brand} email={email} scan={scan} onNavigate={() => setMobileMenuOpen(false)} />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
