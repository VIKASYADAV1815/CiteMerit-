import type { Metadata } from "next";
import Link from "next/link";
import { generateAuditReport } from "@/lib/audit/generateAuditReport";
import { AuditReportClient } from "@/components/audit/AuditReportClient";

interface AuditPageProps {
  params: Promise<{ domain: string }>;
  searchParams: Promise<{ instant?: string }>;
}

/* The report below is mock data, so the metadata must not state findings about a real domain */
export const metadata: Metadata = {
  title: "Sample report (example data) | CiteMerit",
  description:
    "A preview of how a CiteMerit report could look. All numbers, competitors and sources are example data, not a real scan.",
  robots: { index: false, follow: false },
};

export default async function AuditDomainPage({
  params,
  searchParams,
}: AuditPageProps) {
  const { domain: rawDomain } = await params;
  const { instant } = await searchParams;
  const report = generateAuditReport(rawDomain);

  return (
    <>
      <AuditReportClient report={report} initialInstant={instant === "1"} />
      <div
        role="note"
        className="fixed inset-x-3 bottom-3 z-[100] mx-auto max-w-[640px] rounded-[12px] bg-[#141416] px-4 py-2.5 text-center text-[12.5px] leading-[1.45] text-white shadow-[0_12px_30px_-10px_rgba(0,0,0,0.5)]"
      >
        <strong className="font-semibold text-[#ff9a6b]">
          Demo preview, not a real scan.
        </strong>{" "}
        Every score, competitor, source and draft here is made-up example data.
        CiteMerit is still being built. <Link href="/" className="underline">Back to home</Link>
      </div>
    </>
  );
}
