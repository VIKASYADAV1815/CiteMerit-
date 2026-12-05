"use client";

import { useCallback, useRef, useState, type CSSProperties } from "react";
import { motion } from "framer-motion";
import { RimButton } from "@/components/ui/rim-button/rim-button";
import { openWaitlist } from "@/components/waitlist/WaitlistModal";
import {
  ClaudeIcon,
  GeminiIcon,
  OpenAiIcon,
  PerplexityIcon,
  RedditIcon,
  XIcon,
} from "@/components/landing/hero/AiEngineIcons";

type BrandIconId =
  | "chatgpt"
  | "gemini"
  | "perplexity"
  | "claude"
  | "x"
  | "reddit";

/* Concise bullet points for the info popover, plus brand icons (never text names) below */
interface InfoSpec {
  title?: string;
  points: string[];
  icons?: BrandIconId[];
  iconsLabel?: string;
}

interface PlanSpec {
  id: string;
  name: string;
  tagline: string;
  monthlyPrice: number;
  yearlyMonthlyEquivalent: number;
  yearlyTotal: string;
  popular?: boolean;
  ctaLabel: string;
  limitsSummary: string;
  /* Explains the limitsSummary's numbers, e.g. the scans x answers-per-scan math */
  limitsInfo?: InfoSpec;
  features: { label: string; detail?: string; info?: InfoSpec }[];
}

const BRAND_ICON_LABELS: Record<BrandIconId, string> = {
  chatgpt: "ChatGPT",
  gemini: "Gemini",
  perplexity: "Perplexity",
  claude: "Claude",
  x: "X",
  reddit: "Reddit",
};

const PLANS: PlanSpec[] = [
  {
    id: "free",
    name: "Free",
    tagline: "Set up your product and look around before you pay for anything.",
    monthlyPrice: 0,
    yearlyMonthlyEquivalent: 0,
    yearlyTotal: "",
    ctaLabel: "Join waitlist",
    limitsSummary: "1 domain · 3 prompts · no scans yet",
    limitsInfo: {
      points: [
        "1 product with up to 3 buyer questions",
        "Every dashboard screen stays visible",
        "Running live scans needs a paid plan",
      ],
    },
    features: [
      {
        label: "Set up your product and buyer questions",
        info: {
          points: [
            "Enter your product domain",
            "We read your homepage and pricing page",
            "Suggests rivals and prompts to review",
          ],
        },
      },
      {
        label: "See every dashboard screen",
        info: {
          points: [
            "Overview, Visibility, Source Gaps, Actions, Content & Settings",
            "Explore the full workspace layout",
            "Live scan data unlocks on a paid plan",
          ],
        },
      },
      {
        label: "AI-readiness check",
        info: {
          points: [
            "Free 0–100 technical crawlability score",
            "Checks robots.txt, sitemap, and page text",
            "Confirms AI crawlers can read your site",
          ],
        },
      },
      {
        label: "Weekly AI visibility scan",
        detail: "Needs a paid plan",
        info: {
          points: [
            "Runs your buyer questions every week",
            "Tracks whether your brand gets named",
            "Not included on Free",
          ],
          icons: ["chatgpt", "gemini"],
          iconsLabel: "AI engines",
        },
      },
      {
        label: "Source gaps & actions",
        detail: "Needs a paid plan",
        info: {
          points: [
            "Finds cited pages that leave you out",
            "Builds your weekly 3-action plan",
            "Requires at least one live scan",
          ],
        },
      },
    ],
  },
  {
    id: "starter",
    name: "Starter",
    tagline: "For a solo founder who wants to know where AI leaves them out.",
    monthlyPrice: 39,
    yearlyMonthlyEquivalent: 31,
    yearlyTotal: "$372 yearly · planned",
    ctaLabel: "Join waitlist",
    limitsSummary: "1 domain · 10 prompts · up to 480 AI answers checked a month",
    limitsInfo: {
      title: "Monthly scan math",
      points: [
        "4 scans/month × up to 120 answers each",
        "Up to 480 AI answers checked monthly",
        "Combined across tracked engines",
      ],
      icons: ["chatgpt", "gemini"],
      iconsLabel: "AI engines",
    },
    features: [
      {
        label: "Weekly AI visibility scan",
        info: {
          points: [
            "Runs automatically every Monday",
            "Checks who gets named for buyer questions",
            "Counts toward your 4 scans/month",
          ],
          icons: ["chatgpt", "gemini"],
          iconsLabel: "AI engines",
        },
      },
      {
        label: "Source gaps & AI-readiness check",
        info: {
          points: [
            "Checks every cited page for your brand, prioritized",
            "Includes the 0–100 AI crawler readiness score",
            "Re-check technical readiness anytime",
          ],
        },
      },
      {
        label: "Top 3 actions every week",
        info: {
          points: [
            "Picked from biggest gaps & rival wins",
            "Flags blockers in your readiness score",
            "Shows why it matters, effort & a ready draft",
          ],
        },
      },
      {
        label: "Launch Kit & Replies",
        detail: "Soon",
        info: {
          points: [
            "Planned for V1.5 — not built yet",
            "Not charged now or part of today's plan",
          ],
        },
      },
      {
        label: "Comparison page drafts",
        info: {
          points: [
            "Honest side-by-side draft from real scan data",
            "Includes a facts checklist to verify",
            "You review & publish — never auto-posted",
          ],
        },
      },
      {
        label: "50 reply drafts / month",
        detail: "Soon",
        info: {
          points: [
            "Planned for V1.5 once reply drafting ships",
            "Not available yet",
          ],
          icons: ["x", "reddit"],
          iconsLabel: "Channels",
        },
      },
      {
        label: "300 X posts / month",
        detail: "Soon",
        info: {
          points: ["Planned for V1.5 — not available yet"],
          icons: ["x"],
          iconsLabel: "Channel",
        },
      },
      {
        label: "Weekly email with what changed",
        info: {
          points: [
            "Sent every Monday after your scan finishes",
            "Shows named-rate shift since last week",
            "Delivers your top 3 actions in one brief",
          ],
        },
      },
    ],
  },
  {
    id: "pro",
    name: "Pro",
    tagline: "For founders working on more prompts, products and conversations.",
    monthlyPrice: 99,
    yearlyMonthlyEquivalent: 79,
    yearlyTotal: "$948 yearly · planned",
    popular: true,
    ctaLabel: "Join waitlist",
    limitsSummary: "3 domains · 15 prompts · up to 2,400 AI answers checked a month",
    limitsInfo: {
      title: "Monthly scan math",
      points: [
        "20 scans/month × up to 120 answers each",
        "Up to 2,400 AI answers checked monthly",
        "Share across 3 products or scan more often",
      ],
      icons: ["chatgpt", "gemini"],
      iconsLabel: "AI engines",
    },
    features: [
      {
        label: "Weekly AI visibility scan + limited extra scans",
        info: {
          points: [
            "Automatic Monday scan, plus manual reruns",
            "Up to 20 total scans per month",
            "Recheck fast right after shipping fixes",
          ],
          icons: ["chatgpt", "gemini"],
          iconsLabel: "AI engines",
        },
      },
      {
        label: "Source gaps & AI-readiness check",
        info: {
          points: [
            "Checks every cited page for your brand, prioritized",
            "Includes the 0–100 AI crawler readiness score",
            "Re-check technical readiness anytime",
          ],
        },
      },
      {
        label: "Top 3 actions every week",
        info: {
          points: [
            "Picked from biggest gaps & rival wins",
            "Flags blockers in your readiness score",
            "Shows why it matters, effort & a ready draft",
          ],
        },
      },
      {
        label: "Launch Kit & Replies",
        detail: "Soon",
        info: {
          points: [
            "Planned for V1.5 — not built yet",
            "Not charged now or part of today's plan",
          ],
        },
      },
      {
        label: "Comparison page drafts",
        info: {
          points: [
            "Honest side-by-side draft from real scan data",
            "Includes a facts checklist to verify",
            "You review & publish — never auto-posted",
          ],
        },
      },
      {
        label: "Copy as agent prompt",
        info: {
          points: [
            "Pro-only: turns any draft into an agent prompt",
            "Finds the right contact or thread to finish the fix",
            "Always pauses for your approval before posting",
          ],
          icons: ["claude", "chatgpt"],
          iconsLabel: "Works with",
        },
      },
      {
        label: "200 reply drafts / month",
        detail: "Soon",
        info: {
          points: [
            "Planned for V1.5 once reply drafting ships",
            "Not available yet",
          ],
          icons: ["x", "reddit"],
          iconsLabel: "Channels",
        },
      },
      {
        label: "1,000 X posts / month",
        detail: "Soon",
        info: {
          points: ["Planned for V1.5 — not available yet"],
          icons: ["x"],
          iconsLabel: "Channel",
        },
      },
      {
        label: "Weekly email with what changed",
        info: {
          points: [
            "Sent every Monday after your scan finishes",
            "Shows named-rate shift since last week",
            "Delivers your top 3 actions in one brief",
          ],
        },
      },
    ],
  },
  {
    id: "agency",
    name: "Agency",
    tagline: "For agencies managing AI visibility across client brands.",
    monthlyPrice: 0,
    yearlyMonthlyEquivalent: 0,
    yearlyTotal: "",
    ctaLabel: "Coming soon",
    limitsSummary: "Planned for a later version",
    limitsInfo: {
      points: [
        "Planned for a future release (V3)",
        "Limits will be finalized once scoped",
      ],
    },
    features: [
      {
        label: "Client workspaces & team seats",
        info: {
          points: [
            "Planned for V3 — not built yet",
            "Separate workspace per client brand",
            "Invite team members onto each brand",
          ],
        },
      },
      {
        label: "White-label reports",
        info: {
          points: [
            "Planned for V3 — not built yet",
            "Weekly digest styled with your agency branding",
          ],
        },
      },
      {
        label: "PDF exports",
        info: {
          points: [
            "Planned for V3 — not built yet",
            "Export client-ready PDF visibility reports",
          ],
        },
      },
    ],
  },
];

/* Subtle brushed-metal border highlight for the recommended Pro outer tray */
const POPULAR_TRAY_STYLE: CSSProperties = {
  background:
    "linear-gradient(155deg, #eceef3 0%, #dfe2ea 52%, #d6dae4 100%)",
  boxShadow: "inset 0 0 0 1px rgba(232, 93, 38, 0.28)",
};

function BrandBadgeIcon({ id }: { id: BrandIconId }) {
  const icon =
    id === "chatgpt" ? (
      <OpenAiIcon className="h-3.5 w-3.5 text-white" />
    ) : id === "gemini" ? (
      <GeminiIcon className="h-3.5 w-3.5" />
    ) : id === "perplexity" ? (
      <PerplexityIcon className="h-3.5 w-3.5 text-white" />
    ) : id === "claude" ? (
      <ClaudeIcon className="h-3.5 w-3.5" />
    ) : id === "reddit" ? (
      <RedditIcon className="h-3.5 w-3.5 rounded-[3px]" />
    ) : (
      <XIcon className="h-3 w-3 text-white" />
    );

  return (
    <span
      title={BRAND_ICON_LABELS[id]}
      aria-label={BRAND_ICON_LABELS[id]}
      className="grid h-6 w-6 place-items-center rounded-[7px] bg-white/[0.08] ring-1 ring-white/[0.09]"
    >
      {icon}
    </span>
  );
}

/* Crisp bullet-pointed info popover with brand icons and automatic viewport-edge clamping. */
function InfoTooltip({
  info,
  label,
}: {
  info: InfoSpec;
  label: string;
}) {
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const [shiftX, setShiftX] = useState(0);

  const clampToViewport = useCallback(() => {
    const el = triggerRef.current;
    if (!el || typeof window === "undefined") return;
    const rect = el.getBoundingClientRect();
    const tooltipWidth = 264;
    const margin = 12;
    const center = rect.left + rect.width / 2;
    const leftEdge = center - tooltipWidth / 2;
    const rightEdge = center + tooltipWidth / 2;

    if (leftEdge < margin) {
      setShiftX(Math.round(margin - leftEdge));
    } else if (rightEdge > window.innerWidth - margin) {
      setShiftX(Math.round(window.innerWidth - margin - rightEdge));
    } else {
      setShiftX(0);
    }
  }, []);

  return (
    <span
      className="group/tip relative inline-flex shrink-0"
      onMouseEnter={clampToViewport}
      onFocus={clampToViewport}
    >
      <button
        ref={triggerRef}
        type="button"
        aria-label={`More details about ${label}`}
        className="grid h-[16px] w-[16px] place-items-center rounded-full bg-black/[0.06] font-mono text-[9.5px] font-medium leading-none text-black/45 ring-1 ring-black/[0.05] transition-colors duration-150 hover:bg-[#141416] hover:text-white hover:ring-[#141416] focus-visible:bg-[#141416] focus-visible:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E85D26] focus-visible:ring-offset-1"
      >
        i
      </button>

      <div
        role="tooltip"
        style={{
          transform: `translateX(calc(-50% + ${shiftX}px))`,
        }}
        className="pointer-events-none invisible absolute bottom-full left-1/2 z-50 mb-2.5 w-[264px] rounded-[13px] border border-white/[0.1] bg-[#141416] p-3.5 text-left font-sans opacity-0 shadow-[0_18px_40px_-10px_rgba(0,0,0,0.45),0_4px_12px_-2px_rgba(0,0,0,0.22),inset_0_1px_0_rgba(255,255,255,0.08)] transition-[opacity,visibility] duration-150 ease-out group-hover/tip:visible group-hover/tip:opacity-100 group-focus-within/tip:visible group-focus-within/tip:opacity-100"
      >
        {info.title && (
          <div className="mb-2 font-mono text-[9.5px] font-medium uppercase tracking-[0.06em] text-white/45">
            {info.title}
          </div>
        )}

        <ul className="m-0 list-none space-y-2 p-0">
          {info.points.map((point) => (
            <li
              key={point}
              className="flex items-start gap-2 text-[11.5px] font-normal leading-[1.46] tracking-[-0.005em] text-white/85"
            >
              <span
                aria-hidden="true"
                className="mt-[6px] h-[4px] w-[4px] shrink-0 rounded-full bg-[#f06a35]"
              />
              <span>{point}</span>
            </li>
          ))}
        </ul>

        {info.icons && info.icons.length > 0 && (
          <div className="mt-3 flex items-center justify-between gap-2 border-t border-white/[0.08] pt-2.5">
            <span className="font-mono text-[9.5px] uppercase tracking-[0.05em] text-white/40">
              {info.iconsLabel ?? "AI engines"}
            </span>
            <div className="flex items-center gap-1.5">
              {info.icons.map((id) => (
                <BrandBadgeIcon key={id} id={id} />
              ))}
            </div>
          </div>
        )}

        {/* Bottom pointer caret stays locked to the trigger button */}
        <span
          aria-hidden="true"
          style={{
            transform: `translateX(calc(-50% - ${shiftX}px)) rotate(45deg)`,
          }}
          className="pointer-events-none absolute -bottom-[4.5px] left-1/2 h-[9px] w-[9px] border-b border-r border-white/[0.1] bg-[#141416]"
        />
      </div>
    </span>
  );
}

function CheckMark({ accent }: { accent?: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={`mt-[2px] grid h-4 w-4 shrink-0 place-items-center rounded-[5px] ${
        accent
          ? "bg-[#fff1eb] text-[#E85D26]"
          : "bg-[#eaf8ee] text-[#15803d]"
      }`}
    >
      <svg viewBox="0 0 12 12" fill="none" className="h-2.5 w-2.5">
        <path
          d="M2.5 6.3L4.9 8.6L9.5 3.8"
          stroke="currentColor"
          strokeWidth="1.65"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}

export function PricingSection() {
  const [period, setPeriod] = useState<"monthly" | "yearly">("monthly");

  return (
    <section
      id="pricing"
      className="scroll-mt-16 bg-[#ededed] px-4 py-20 text-[#141416] sm:px-6"
    >
      <div className="mx-auto max-w-[1080px]">
        {/* Header Row: Left Value Pitch + Right Smooth Sliding Billing Switch */}
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-[540px]">
            <h2 className="m-0 text-[34px] font-medium leading-[1.12] tracking-[-0.03em] text-[#141416]">
              Simple pricing, zero bloat
            </h2>
            <p className="mt-2.5 text-[14.5px] font-light leading-[1.55] text-black/50">
              CiteMerit is in early development. These are planned prices
              and limits, and they may change before launch.
            </p>
          </div>

          {/* Sliding Framer Motion Billing Toggle */}
          <div
            role="radiogroup"
            aria-label="Billing period"
            className="inline-flex items-center rounded-[11px] bg-[#e2e3e8] p-1"
          >
            {(
              [
                { id: "monthly", label: "Monthly" },
                { id: "yearly", label: "Yearly", badge: "Save 20%" },
              ] as const
            ).map((opt) => {
              const selected = period === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => setPeriod(opt.id)}
                  className={`relative inline-flex h-[34px] items-center gap-1.5 rounded-[8px] px-3.5 text-[13px] transition-colors ${
                    selected
                      ? "font-medium text-[#141416]"
                      : "font-normal text-black/50 hover:text-[#141416]"
                  }`}
                >
                  {selected && (
                    <motion.span
                      layoutId="pricing-period-pill"
                      transition={{
                        type: "spring",
                        stiffness: 420,
                        damping: 32,
                      }}
                      className="pointer-events-none absolute inset-0 rounded-[8px] bg-white shadow-[0_1px_3px_rgba(0,0,0,0.08)]"
                    />
                  )}
                  <span className="relative z-10">{opt.label}</span>
                  {"badge" in opt && (
                    <span className="relative z-10 rounded-[5px] bg-[#fff1eb] px-1.5 py-0.5 font-mono text-[10px] font-medium text-[#d64a17]">
                      {opt.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* 4 Detailed Architectural Pricing Cards (Matching Site #e4e5e9 p-1 Shell, Zero Drop Shadows) */}
        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {PLANS.map((plan) => {
            const displayPrice =
              period === "yearly"
                ? plan.yearlyMonthlyEquivalent
                : plan.monthlyPrice;

            return (
              <article
                key={plan.id}
                className={`flex flex-col rounded-[20px] p-1 transition-colors duration-200 ${
                  plan.popular
                    ? ""
                    : "bg-[#e4e5e9] hover:bg-[#d8dae1]"
                }`}
                style={plan.popular ? POPULAR_TRAY_STYLE : undefined}
              >
                <div className="flex flex-1 flex-col justify-between rounded-[16px] bg-white p-6">
                  <div>
                    {/* Plan Name + Recommended Badge */}
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="m-0 text-[16px] font-medium tracking-[-0.02em] text-[#141416]">
                        {plan.name}
                      </h3>
                      {plan.popular ? (
                        <span className="rounded-[6px] bg-[#fff1eb] px-2 py-0.5 font-mono text-[10px] font-medium text-[#d64a17]">
                          Recommended
                        </span>
                      ) : (
                        <span className="font-mono text-[10px] text-black/35">
                          {plan.id === "free" ? "Preview" : plan.id === "starter" ? "Solo" : "Teams"}
                        </span>
                      )}
                    </div>

                    <p className="mt-1.5 min-h-[38px] text-[12.5px] font-light leading-[1.48] text-black/45">
                      {plan.tagline}
                    </p>

                    {/* Crisp Price Block */}
                    <div className="mt-5 flex items-baseline gap-1.5">
                      <span className="text-[38px] font-medium leading-none tracking-[-0.04em] text-[#141416] tabular-nums">
                        {plan.id === "agency" ? "Soon" : `$${displayPrice}`}
                      </span>
                      <span className="text-[13px] font-normal text-black/45">
                        {plan.id === "agency" ? "" : "/ month"}
                      </span>
                    </div>
                    <div className="mt-1 font-mono text-[10.5px] text-black/40">
                      {plan.id === "agency"
                        ? "Not available yet"
                        : plan.id === "free"
                        ? "Always free"
                        : period === "yearly"
                        ? plan.yearlyTotal
                        : "Planned price · not on sale yet"}
                    </div>

                    {/* Limits Summary Strip */}
                    <div className="mt-4 flex items-start justify-between gap-2 rounded-[10px] bg-[#f4f5f8] px-3 py-2.5 font-mono text-[10.5px] font-medium leading-[1.45] text-[#141416]/75">
                      <span>{plan.limitsSummary}</span>
                      {plan.limitsInfo && (
                        <span className="mt-[1px] shrink-0">
                          <InfoTooltip
                            info={plan.limitsInfo}
                            label={`${plan.name} plan limits`}
                          />
                        </span>
                      )}
                    </div>

                    {/* CTA Button (Signature Brushed-Metal RimButton) */}
                    <div className="mt-4">
                      {plan.popular ? (
                        <RimButton
                          withArrow
                          onClick={() => openWaitlist()}
                          className="!w-full justify-center"
                        >
                          {plan.ctaLabel}
                        </RimButton>
                      ) : (
                        <RimButton
                          white
                          onClick={() => {
                            if (plan.id !== "agency") openWaitlist();
                          }}
                          className="!w-full justify-center"
                        >
                          {plan.ctaLabel}
                        </RimButton>
                      )}
                    </div>

                    {/* Detailed Feature Checklist */}
                    <div className="mt-6 border-t border-black/[0.06] pt-5">
                      <div className="font-mono text-[9.5px] uppercase tracking-[0.06em] text-black/35">
                        What’s included
                      </div>
                      <ul className="mt-3.5 space-y-3">
                        {plan.features.map((feat) => (
                          <li
                            key={feat.label}
                            className="flex items-start gap-2.5 text-[12.6px] leading-[1.45] text-[#141416]/85"
                          >
                            <CheckMark accent={plan.popular} />
                            <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-1.5 gap-y-1">
                              <span>{feat.label}</span>
                              {feat.detail && (
                                <span className="inline-block rounded-[4px] bg-[#f3f4f7] px-1.5 py-[1px] font-mono text-[9.5px] text-black/45">
                                  {feat.detail}
                                </span>
                              )}
                            </div>
                            {feat.info && (
                              <span className="mt-[2px] shrink-0">
                                <InfoTooltip
                                  info={feat.info}
                                  label={feat.label}
                                />
                              </span>
                            )}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {/* Clean Bottom Trust & Custom Seats Strip */}
        <div className="mt-7 flex flex-col items-start justify-between gap-3 border-t border-black/[0.06] pt-5 text-[12.5px] text-black/45 sm:flex-row sm:items-center">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span>✓ Waitlist open for early access</span>
            <span>✓ You approve every post</span>
            <span>✓ No bot accounts</span>
          </div>
          <div>
            Running an agency?{" "}
            <a
              href="#faq"
              className="font-medium text-[#141416] underline decoration-black/25 underline-offset-4 hover:decoration-[#E85D26]"
            >
              See the FAQ
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
