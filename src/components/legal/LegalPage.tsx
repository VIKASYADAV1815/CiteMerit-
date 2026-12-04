import Link from "next/link";
import type { ReactNode } from "react";
import { BrandMark } from "@/components/brand/BrandMark";

/* Shared shell for Privacy and Terms: same background and type as the rest of the site,
   plain prose rather than the landing page's visual sections. */
export function LegalPage({ title, updated, children }: { title: string; updated: string; children: ReactNode }) {
  return (
    <main id="main-content" className="min-h-dvh bg-[#ededed] px-4 py-10 text-[#141416] sm:py-16">
      <div className="mx-auto max-w-[720px]">
        <Link href="/" className="inline-flex items-center gap-2 text-[14.5px] font-medium tracking-[-0.02em] text-[#141416] no-underline">
          <BrandMark className="h-[26px] w-[26px]" />
          <span translate="no">CiteMerit</span>
        </Link>

        <h1 className="m-0 mt-8 text-[30px] font-medium tracking-[-0.025em] sm:text-[36px]">{title}</h1>
        <p className="m-0 mt-2 text-[13px] text-black/45">Last updated {updated}</p>

        <div className="legal-prose mt-8 space-y-5">{children}</div>
      </div>
    </main>
  );
}

export function H2({ children }: { children: ReactNode }) {
  return <h2 className="m-0 mb-2 mt-9 text-[18px] font-medium tracking-[-0.015em] first:mt-0">{children}</h2>;
}

export function P({ children }: { children: ReactNode }) {
  return <p className="m-0 text-[14.5px] font-light leading-[1.7] text-black/70">{children}</p>;
}

export function Ul({ children }: { children: ReactNode }) {
  return <ul className="m-0 list-disc space-y-1.5 pl-5 text-[14.5px] font-light leading-[1.7] text-black/70">{children}</ul>;
}
