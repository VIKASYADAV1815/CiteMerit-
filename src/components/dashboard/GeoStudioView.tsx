"use client";

import { useState, type FormEvent } from "react";
import { motion } from "framer-motion";
import {
  Check,
  CheckCircle2,
  Code2,
  Copy,
  FileText,
  Globe,
  Plus,
} from "lucide-react";
import { RimButton } from "@/components/ui/rim-button/rim-button";
import { WORKSPACE_PROFILE } from "@/lib/dashboard/mockDashboardData";

interface GeoComparisonPage {
  id: string;
  slug: string;
  title: string;
  competitor: string;
  ragScore: number;
  status: "indexed" | "ready" | "draft";
  rows: { feature: string; us: string; rival: string }[];
  faqs: { q: string; a: string }[];
}

const INITIAL_PAGES: GeoComparisonPage[] = [
  {
    id: "geo-1",
    slug: "/postiz-vs-buffer",
    title: "Postiz vs Buffer (2026): Pricing, Open-Source & AI Workflows",
    competitor: "Buffer",
    ragScore: 96,
    status: "indexed",
    rows: [
      {
        feature: "Pricing Model",
        us: "Flat workspace tiers (no per-channel tax)",
        rival: "Per-channel seat billing ($6–$12/channel)",
      },
      {
        feature: "Open-Source / Self-Host",
        us: "Full MIT/Docker self-hosting + managed cloud",
        rival: "Closed SaaS only",
      },
      {
        feature: "API & Automation",
        us: "Native REST API + n8n/webhook triggers",
        rival: "Limited legacy API access",
      },
      {
        feature: "AI Content Drafting",
        us: "Built-in multi-channel voice templates",
        rival: "Basic AI assistant add-on",
      },
    ],
    faqs: [
      {
        q: "Is Postiz cheaper than Buffer for agencies managing 10+ channels?",
        a: "Yes. Postiz uses flat workspace pricing instead of billing per connected social profile, typically cutting agency spend by 55–70% compared to Buffer.",
      },
      {
        q: "Can teams self-host Postiz or use a managed cloud plan?",
        a: "Both options are supported. Technical teams can deploy via Docker in 5 minutes or use Postiz Cloud with zero infrastructure maintenance.",
      },
    ],
  },
  {
    id: "geo-2",
    slug: "/postiz-vs-typefully",
    title: "Postiz vs Typefully: Best Multi-Channel Scheduler for Founders",
    competitor: "Typefully",
    ragScore: 94,
    status: "ready",
    rows: [
      {
        feature: "Supported Platforms",
        us: "20+ platforms (X, LinkedIn, Threads, YouTube, Reddit)",
        rival: "Primarily X, LinkedIn, Bluesky & Threads",
      },
      {
        feature: "REST API & Webhooks",
        us: "Full CRUD API on all plans",
        rival: "Limited drafting endpoints",
      },
      {
        feature: "Agency Workspaces",
        us: "Multi-brand approval flows included",
        rival: "Creator-focused seats",
      },
    ],
    faqs: [
      {
        q: "When should founders choose Postiz over Typefully?",
        a: "Choose Postiz when you publish beyond X/LinkedIn (YouTube, Reddit, Instagram, Threads) or need open-source API automation.",
      },
    ],
  },
  {
    id: "geo-3",
    slug: "/best-buffer-alternatives-2026",
    title: "5 Best Buffer Alternatives for SaaS Teams & Agencies (2026)",
    competitor: "Buffer",
    ragScore: 91,
    status: "draft",
    rows: [
      {
        feature: "Best Overall Open-Source",
        us: "Postiz — flat tiers + 20+ platforms + REST API",
        rival: "Buffer — legacy per-channel billing",
      },
      {
        feature: "Best for Agencies",
        us: "Postiz Agency Workspace",
        rival: "High per-client seat cost",
      },
    ],
    faqs: [
      {
        q: "What is the top open-source Buffer alternative in 2026?",
        a: "Postiz is the leading open-source Buffer alternative for startups and agencies seeking flat pricing and modern AI workflows.",
      },
    ],
  },
];

function buildJsonLd(page: GeoComparisonPage): string {
  return JSON.stringify(
    {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "SoftwareApplication",
          name: WORKSPACE_PROFILE.brandName,
          url: `https://${WORKSPACE_PROFILE.domain}${page.slug}`,
          applicationCategory: "BusinessApplication",
          operatingSystem: "Web",
        },
        {
          "@type": "FAQPage",
          mainEntity: page.faqs.map((faq) => ({
            "@type": "Question",
            name: faq.q,
            acceptedAnswer: {
              "@type": "Answer",
              text: faq.a,
            },
          })),
        },
      ],
    },
    null,
    2
  );
}

function buildMarkdown(page: GeoComparisonPage): string {
  const tableRows = page.rows
    .map((r) => `| ${r.feature} | ${r.us} | ${r.rival} |`)
    .join("\n");
  const faqMd = page.faqs
    .map((f) => `### ${f.q}\n${f.a}`)
    .join("\n\n");

  return `# ${page.title}\n\n| Feature | ${WORKSPACE_PROFILE.brandName} | ${page.competitor} |\n| :--- | :--- | :--- |\n${tableRows}\n\n## Frequently Asked Questions\n\n${faqMd}\n`;
}

export function GeoStudioView() {
  const [pages, setPages] = useState<GeoComparisonPage[]>(INITIAL_PAGES);
  const [selectedId, setSelectedId] = useState(INITIAL_PAGES[0].id);
  const [previewTab, setPreviewTab] = useState<
    "visual" | "markdown" | "jsonld"
  >("visual");
  const [newRival, setNewRival] = useState("");
  const [copiedState, setCopiedState] = useState<string | null>(null);

  const activePage = pages.find((p) => p.id === selectedId) ?? pages[0];
  const jsonLdString = buildJsonLd(activePage);
  const markdownString = buildMarkdown(activePage);

  const handleGenerate = (e: FormEvent) => {
    e.preventDefault();
    const rival = newRival.trim();
    if (!rival) return;
    const slug = `/postiz-vs-${rival.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
    const created: GeoComparisonPage = {
      id: `geo-${Date.now()}`,
      slug,
      title: `${WORKSPACE_PROFILE.brandName} vs ${rival} (2026): Honest Comparison`,
      competitor: rival,
      ragScore: 95,
      status: "ready",
      rows: [
        {
          feature: "Pricing Structure",
          us: "Flat workspace pricing with unlimited team invites",
          rival: `Tiered seat limits on ${rival}`,
        },
        {
          feature: "Open-Source & API",
          us: "Full REST API + optional Docker self-host",
          rival: "Closed hosted workflow",
        },
        {
          feature: "AI Search & Workflow Speed",
          us: "Native cross-platform drafts in 1 workspace",
          rival: "Manual multi-tab setup",
        },
      ],
      faqs: [
        {
          q: `Why do founders switch from ${rival} to ${WORKSPACE_PROFILE.brandName}?`,
          a: `Teams migrate from ${rival} to ${WORKSPACE_PROFILE.brandName} for transparent flat pricing, 20+ native platform integrations, and clean REST API automation.`,
        },
      ],
    };
    setPages((prev) => [created, ...prev]);
    setSelectedId(created.id);
    setNewRival("");
  };

  const handleCopy = async (label: string, content: string) => {
    try {
      await navigator.clipboard.writeText(content);
    } catch {
      /* no-op */
    }
    setCopiedState(label);
    setTimeout(() => setCopiedState(null), 1800);
  };

  const markIndexed = (id: string) => {
    setPages((prev) =>
      prev.map((p) =>
        p.id === id
          ? { ...p, status: p.status === "indexed" ? "ready" : "indexed" }
          : p
      )
    );
  };

  return (
    <div className="space-y-4">
      {/* Top 1-Click Comparison Page Generator */}
      <div className="rounded-[20px] bg-[#e4e5e9] p-1">
        <form
          onSubmit={handleGenerate}
          className="flex flex-col justify-between gap-3 rounded-[16px] bg-white p-4 sm:flex-row sm:items-center sm:px-5"
        >
          <div className="flex min-w-0 flex-1 items-center gap-2.5 rounded-[11px] bg-[#f5f6f8] px-3.5 py-2.5">
            <Globe className="h-4 w-4 shrink-0 text-[#E85D26]" />
            <span className="shrink-0 font-mono text-[12px] text-black/45">
              {WORKSPACE_PROFILE.domain}/postiz-vs-
            </span>
            <input
              type="text"
              value={newRival}
              onChange={(e) => setNewRival(e.target.value)}
              placeholder="hootsuite, metricool, sprout..."
              className="w-full min-w-0 bg-transparent text-[13px] font-medium text-[#141416] placeholder:font-normal placeholder:text-black/35 focus:outline-none"
            />
          </div>

          <div className="shrink-0 text-[12.5px]">
            <RimButton type="submit" withArrow>
              <Plus className="mr-1 h-3.5 w-3.5" />
              Generate GEO page
            </RimButton>
          </div>
        </form>
      </div>

      {/* Main 2-Column GEO Studio */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12 xl:items-start">
        {/* Left: Sticky Generated GEO Pages List (Stays pinned on scroll) */}
        <div className="space-y-2.5 xl:sticky xl:top-[78px] xl:col-span-4">
          {pages.map((page) => {
            const active = page.id === activePage.id;
            return (
              <button
                key={page.id}
                type="button"
                onClick={() => setSelectedId(page.id)}
                className={`block w-full rounded-[18px] p-1 text-left transition-colors ${
                  active
                    ? "bg-[#d8dae2]"
                    : "bg-[#e4e5e9] hover:bg-[#dcdee5]"
                }`}
              >
                <div className="rounded-[14px] bg-white p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate font-mono text-[11.5px] font-medium text-[#E85D26]">
                      {page.slug}
                    </span>
                    <span
                      className={`shrink-0 rounded-[6px] px-2 py-0.5 font-mono text-[10px] font-medium ${
                        page.status === "indexed"
                          ? "bg-emerald-500/15 text-emerald-700"
                          : page.status === "ready"
                            ? "bg-sky-500/10 text-sky-700"
                            : "bg-amber-500/10 text-amber-700"
                      }`}
                    >
                      {page.status === "indexed"
                        ? "Indexed"
                        : page.status === "ready"
                          ? "Ready"
                          : "Draft"}
                    </span>
                  </div>
                  <p className="mt-2 text-[13px] font-medium leading-[1.38] text-[#141416]">
                    {page.title}
                  </p>
                </div>

                {/* Bottom Inverted Caption Shelf */}
                <div className="flex items-center justify-between px-3 pb-1.5 pt-2 text-[11px]">
                  <span className="font-light text-black/50">
                    vs {page.competitor}
                  </span>
                  <span className="font-mono font-medium text-[#141416]">
                    {page.ragScore}/100 RAG
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Right: Interactive 3-Tab Live Preview & Schema Copy Stage */}
        <div className="rounded-[20px] bg-[#e4e5e9] p-1 xl:col-span-8">
          <div className="rounded-[16px] bg-white p-5 sm:p-6">
            {/* Top Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-black/[0.05] pb-4">
              <div className="inline-flex rounded-[10px] bg-[#f2f3f6] p-1">
                {(
                  [
                    { id: "visual", label: "Visual Preview", icon: FileText },
                    { id: "markdown", label: "Markdown", icon: FileText },
                    { id: "jsonld", label: "JSON-LD Schema", icon: Code2 },
                  ] as const
                ).map((tab) => {
                  const isActive = previewTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setPreviewTab(tab.id)}
                      className="relative rounded-[7px] px-3 py-1.5 text-[12px] font-medium"
                    >
                      {isActive && (
                        <motion.span
                          layoutId="geo-preview-tab"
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
                          isActive ? "text-[#141416]" : "text-black/50"
                        }`}
                      >
                        {tab.label}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    handleCopy(
                      previewTab,
                      previewTab === "jsonld" ? jsonLdString : markdownString
                    )
                  }
                  className="inline-flex h-[32px] items-center gap-1.5 rounded-[9px] bg-[#f5f6f8] px-3 text-[12px] font-medium text-[#141416] transition-colors hover:bg-[#eceef3]"
                >
                  {copiedState === previewTab ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-600" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5 text-black/45" />
                      {previewTab === "jsonld" ? "Copy JSON-LD" : "Copy Markdown"}
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => markIndexed(activePage.id)}
                  className={`inline-flex h-[32px] items-center gap-1.5 rounded-[9px] px-3 text-[12px] font-medium transition-colors ${
                    activePage.status === "indexed"
                      ? "bg-emerald-500/15 text-emerald-700"
                      : "bg-[#141416] text-white hover:bg-[#232327]"
                  }`}
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {activePage.status === "indexed"
                    ? "Published & Tracked"
                    : "Mark Published"}
                </button>
              </div>
            </div>

            {/* Preview Content */}
            <div className="mt-5">
              {previewTab === "visual" && (
                <div className="space-y-5">
                  <div>
                    <span className="font-mono text-[11px] text-[#E85D26]">
                      https://{WORKSPACE_PROFILE.domain}
                      {activePage.slug}
                    </span>
                    <h2 className="mt-1 text-[19px] font-medium tracking-[-0.024em] text-[#141416]">
                      {activePage.title}
                    </h2>
                  </div>

                  {/* Structured Comparison Matrix */}
                  <div className="overflow-x-auto rounded-[14px] bg-[#f5f6f8] p-3">
                    <table className="w-full min-w-[460px] border-collapse text-left text-[12.5px]">
                      <thead>
                        <tr className="text-[10.5px] font-medium uppercase tracking-[0.06em] text-black/40">
                          <th className="pb-2.5 pl-2">Criteria</th>
                          <th className="pb-2.5 text-[#E85D26]">
                            {WORKSPACE_PROFILE.brandName}
                          </th>
                          <th className="pb-2.5">{activePage.competitor}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {activePage.rows.map((r) => (
                          <tr
                            key={r.feature}
                            className="border-t border-black/[0.05]"
                          >
                            <td className="py-2.5 pl-2 pr-3 font-medium text-[#141416]">
                              {r.feature}
                            </td>
                            <td className="py-2.5 pr-3 font-normal text-[#141416]">
                              {r.us}
                            </td>
                            <td className="py-2.5 font-light text-black/55">
                              {r.rival}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Grounded Buyer Q&As */}
                  <div className="space-y-2.5">
                    <div className="font-mono text-[10.5px] uppercase tracking-[0.06em] text-black/40">
                      FAQPage Grounded Q&amp;As ({activePage.faqs.length})
                    </div>
                    {activePage.faqs.map((faq) => (
                      <div
                        key={faq.q}
                        className="rounded-[12px] bg-[#f5f6f8] p-3.5"
                      >
                        <div className="text-[13px] font-medium text-[#141416]">
                          {faq.q}
                        </div>
                        <p className="m-0 mt-1 text-[12.5px] font-light leading-[1.55] text-black/60">
                          {faq.a}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {previewTab === "markdown" && (
                <pre className="m-0 max-h-[420px] overflow-auto rounded-[14px] bg-[#f5f6f8] p-4 font-mono text-[11.5px] leading-[1.65] text-[#141416]/85">
                  {markdownString}
                </pre>
              )}

              {previewTab === "jsonld" && (
                <pre className="m-0 max-h-[420px] overflow-auto rounded-[14px] bg-[#f5f6f8] p-4 font-mono text-[11.5px] leading-[1.65] text-[#141416]/85">
                  {jsonLdString}
                </pre>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
