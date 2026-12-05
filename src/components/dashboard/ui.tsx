import Link from "next/link";
import type { ReactNode } from "react";

/* Shared dashboard building blocks in the existing style: grey rim, white inner card. Dark mode
   follows a manual class toggle (see DashboardShell), not the OS setting. */

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <section className={`rounded-[20px] bg-[#e4e5e9] p-1 dark:bg-[#0B0B0B] ${className}`}>
      <div className="h-full rounded-[16px] bg-white p-5 dark:bg-[#171717]">{children}</div>
    </section>
  );
}

export function CardTitle({ title, hint, right }: { title: string; hint?: string; right?: ReactNode }) {
  return (
    <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
      <div className="min-w-0">
        <h2 className="m-0 text-[14.5px] font-medium tracking-[-0.01em] text-[#141416] dark:text-white">{title}</h2>
        {hint && <p className="m-0 mt-0.5 text-[12px] font-light leading-[1.5] text-black/45 dark:text-white/45">{hint}</p>}
      </div>
      {right}
    </div>
  );
}

export function Stat({ label, value, sub }: { label: string; value: ReactNode; sub?: ReactNode }) {
  return (
    <Card>
      <div className="text-[11.5px] font-medium text-black/45 dark:text-white/45">{label}</div>
      <div className="mt-1.5 text-[26px] font-medium leading-none tracking-[-0.03em] text-[#141416] tabular-nums dark:text-white">{value}</div>
      {sub && <div className="mt-2 text-[11.5px] font-light leading-[1.45] text-black/45 dark:text-white/40">{sub}</div>}
    </Card>
  );
}

const TONES = {
  neutral: "bg-[#f2f3f6] text-black/60 dark:bg-white/[0.06] dark:text-white/60",
  orange: "bg-[#E85D26]/10 text-[#c94b1f] dark:bg-[#E85D26]/15 dark:text-[#ff9a6b]",
  green: "bg-emerald-500/10 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400",
  red: "bg-rose-500/10 text-rose-700 dark:bg-rose-500/15 dark:text-rose-400",
  amber: "bg-amber-500/10 text-amber-700 dark:bg-amber-500/15 dark:text-amber-400",
} as const;

/* A short tag of text, e.g. a status or priority. Square-ish with a small radius, not a capsule. */
export function Pill({ children, tone = "neutral" }: { children: ReactNode; tone?: keyof typeof TONES }) {
  return <span className={`inline-flex items-center rounded-[6px] px-2 py-0.5 text-[10.5px] font-medium ${TONES[tone]}`}>{children}</span>;
}

export function EmptyState({ title, body, href, cta }: { title: string; body: ReactNode; href?: string; cta?: string }) {
  return (
    <Card>
      <div className="py-6 text-center">
        <h2 className="m-0 text-[16px] font-medium tracking-[-0.02em] text-[#141416] dark:text-white">{title}</h2>
        <p className="mx-auto mb-0 mt-1.5 max-w-[440px] text-[13px] font-light leading-[1.55] text-black/50 dark:text-white/45">{body}</p>
        {href && cta && (
          <Link
            href={href}
            className="mt-4 inline-flex rounded-[10px] bg-[#141416] px-4 py-2 text-[12.5px] font-medium text-white no-underline transition-opacity hover:opacity-85 dark:bg-white dark:text-[#141416]"
          >
            {cta}
          </Link>
        )}
      </div>
    </Card>
  );
}

export function formatDate(iso: string | null | undefined): string {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

/* The three engines we actually scan with. Logos are small inline SVGs (no network fetch), so
   this never breaks or shows a broken image. Matches by looking for the engine's name in
   whatever label string the caller has ("OpenAI API", "openai", "Gemini API", ...). */
function OpenAiMark({ className = "h-full w-full" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M22.282 9.821a5.985 5.985 0 0 0-.516-4.91 6.046 6.046 0 0 0-6.51-2.9A6.065 6.065 0 0 0 4.981 4.18a5.985 5.985 0 0 0-4.013 2.9 6.046 6.046 0 0 0 .743 7.097 5.98 5.98 0 0 0 .51 4.911 6.051 6.051 0 0 0 6.515 2.9A5.985 5.985 0 0 0 13.26 24a6.056 6.056 0 0 0 5.772-4.206 5.99 5.99 0 0 0 4.013-2.9 6.056 6.056 0 0 0-.763-7.073zM13.26 22.43a4.476 4.476 0 0 1-2.876-1.04l.141-.08 4.779-2.758a.795.795 0 0 0 .392-.681v-6.737l2.02 1.168a.071.071 0 0 1 .038.055v5.583a4.504 4.504 0 0 1-4.494 4.49zm-9.66-4.125a4.47 4.47 0 0 1-.535-3.014l.142.085 4.783 2.759a.771.771 0 0 0 .78 0l5.843-3.369v2.332a.08.08 0 0 1-.033.062L9.74 19.95a4.5 4.5 0 0 1-6.14-1.645zM2.34 7.896a4.485 4.485 0 0 1 2.366-1.973V11.6a.766.766 0 0 0 .388.677l5.815 3.355-2.02 1.168a.076.076 0 0 1-.071 0l-4.83-2.786A4.504 4.504 0 0 1 2.34 7.896zm16.597 3.855-5.833-3.387L15.119 7.2a.076.076 0 0 1 .071 0l4.83 2.791a4.494 4.494 0 0 1-.676 8.105v-5.678a.79.79 0 0 0-.407-.667zm2.01-3.023-.141-.085-4.774-2.782a.776.776 0 0 0-.785 0l-5.843 3.369V6.897a.067.067 0 0 1 .028-.061l4.83-2.787a4.5 4.5 0 0 1 6.68 4.66zm-12.64 4.16-2.02-1.164a.08.08 0 0 1-.038-.057V6.075a4.5 4.5 0 0 1 7.375-3.453l-.142.08-4.778 2.758a.795.795 0 0 0-.393.681zm1.097-2.365 2.598-1.5 2.604 1.5v2.999l-2.599 1.5-2.603-1.5z" />
    </svg>
  );
}

function GeminiMark({ className = "h-full w-full" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        fill="currentColor"
        d="M12 2c0 4.08 1.18 7.18 3.4 9.4C17.62 13.6 20.72 14.8 24 16c-4.08 0-7.18 1.18-9.4 3.4C12.38 21.62 11.18 24.72 12 28c0-4.08-1.18-7.18-3.4-9.4C6.38 16.38 3.28 15.18 0 16c4.08 0 7.18-1.18 9.4-3.4C11.62 10.38 12.82 7.28 12 2z"
        transform="scale(0.78) translate(1,1)"
      />
    </svg>
  );
}

function PerplexityMark({ className = "h-full w-full" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
      <path d="M12 3v18M6 7.5 12 3l6 4.5M6 16.5 12 21l6-4.5M5 7.5v9M19 7.5v9" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const ENGINE_MARKS: { test: RegExp; Icon: typeof OpenAiMark; bg: string }[] = [
  { test: /openai|chatgpt/i, Icon: OpenAiMark, bg: "bg-[#10A37F] text-white" },
  { test: /gemini/i, Icon: GeminiMark, bg: "bg-[#4285F4] text-white" },
  { test: /perplexity/i, Icon: PerplexityMark, bg: "bg-[#20808D] text-white" },
];

/* A small round logo for whichever engine a label names ("OpenAI API", "openai", ...). Falls
   back to nothing (just the text) for a label that matches none, rather than guessing. */
export function EngineLogo({ label, size = 16 }: { label: string; size?: number }) {
  const match = ENGINE_MARKS.find((m) => m.test.test(label));
  if (!match) return null;
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-full p-[3px] ${match.bg}`}
      style={{ width: size, height: size }}
    >
      <match.Icon />
    </span>
  );
}

export function EngineLabel({ label, size = 16, className = "" }: { label: string; size?: number; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-1.5 ${className}`}>
      <EngineLogo label={label} size={size} />
      <span>{label}</span>
    </span>
  );
}

/* A competitor's favicon, fetched from Google's public favicon service (no key, no account —
   see src/components/dashboard/ui.tsx). A competitor with no known domain gets a plain initial
   instead of a guessed or made-up logo. */
export function CompetitorLogo({ name, domain, size = 20 }: { name: string; domain?: string | null; size?: number }) {
  const style = { width: size, height: size };
  if (domain) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- tiny favicon, not a page asset worth next/image's overhead
      <img
        src={`https://www.google.com/s2/favicons?domain=${encodeURIComponent(domain)}&sz=64`}
        alt=""
        width={size}
        height={size}
        className="shrink-0 rounded-full bg-white object-cover ring-1 ring-black/[0.06] dark:ring-white/10"
        style={style}
      />
    );
  }
  return (
    <span
      className="inline-flex shrink-0 items-center justify-center rounded-full bg-[#f2f3f6] text-[9.5px] font-medium text-black/50 dark:bg-white/10 dark:text-white/50"
      style={style}
      aria-hidden="true"
    >
      {name.charAt(0).toUpperCase()}
    </span>
  );
}
