import Link from "next/link";
import type { ReactNode } from "react";

/* Shared dashboard building blocks in the existing style: grey rim, white inner card. */

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <section className={`rounded-[20px] bg-[#e4e5e9] p-1 ${className}`}>
      <div className="h-full rounded-[16px] bg-white p-5">{children}</div>
    </section>
  );
}

export function CardTitle({ title, hint, right }: { title: string; hint?: string; right?: ReactNode }) {
  return (
    <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
      <div className="min-w-0">
        <h2 className="m-0 text-[14.5px] font-medium tracking-[-0.01em] text-[#141416]">{title}</h2>
        {hint && <p className="m-0 mt-0.5 text-[12px] font-light leading-[1.5] text-black/45">{hint}</p>}
      </div>
      {right}
    </div>
  );
}

export function Stat({ label, value, sub }: { label: string; value: ReactNode; sub?: ReactNode }) {
  return (
    <Card>
      <div className="text-[11.5px] font-medium text-black/45">{label}</div>
      <div className="mt-1.5 text-[26px] font-medium leading-none tracking-[-0.03em] text-[#141416] tabular-nums">{value}</div>
      {sub && <div className="mt-2 text-[11.5px] font-light leading-[1.45] text-black/45">{sub}</div>}
    </Card>
  );
}

const TONES = {
  neutral: "bg-[#f2f3f6] text-black/60",
  orange: "bg-[#E85D26]/10 text-[#c94b1f]",
  green: "bg-emerald-500/10 text-emerald-700",
  red: "bg-rose-500/10 text-rose-700",
  amber: "bg-amber-500/10 text-amber-700",
} as const;

export function Pill({ children, tone = "neutral" }: { children: ReactNode; tone?: keyof typeof TONES }) {
  return <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10.5px] font-medium ${TONES[tone]}`}>{children}</span>;
}

export function EmptyState({ title, body, href, cta }: { title: string; body: ReactNode; href?: string; cta?: string }) {
  return (
    <Card>
      <div className="py-6 text-center">
        <h2 className="m-0 text-[16px] font-medium tracking-[-0.02em] text-[#141416]">{title}</h2>
        <p className="mx-auto mb-0 mt-1.5 max-w-[440px] text-[13px] font-light leading-[1.55] text-black/50">{body}</p>
        {href && cta && (
          <Link
            href={href}
            className="mt-4 inline-flex rounded-[10px] bg-[#141416] px-4 py-2 text-[12.5px] font-medium text-white no-underline transition-opacity hover:opacity-85"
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
