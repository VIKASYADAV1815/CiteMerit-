import type { Metadata } from "next";
import {
  generateAuditReport,
  normalizeDomainInput,
} from "@/lib/audit/generateAuditReport";
import { AuditReportClient } from "@/components/audit/AuditReportClient";

interface AuditPageProps {
  params: Promise<{ domain: string }>;
  searchParams: Promise<{ instant?: string }>;
}

export async function generateMetadata({
  params,
}: AuditPageProps): Promise<Metadata> {
  const { domain: rawDomain } = await params;
  const domain = normalizeDomainInput(rawDomain);
  const report = generateAuditReport(domain);

  return {
    title: `${report.brandName} AI Visibility Audit (${report.visibilityScore}/100) — CiteSniper`,
    description: `${report.brandName} (${report.domain}) is missing from ${report.totalPrompts - report.mentionedPrompts} of ${report.totalPrompts} buyer prompts across ChatGPT, Perplexity, Claude, Gemini & Grok. View ${report.totalCitedSourcesFound} open cited sources ready to capture.`,
  };
}

export default async function AuditDomainPage({
  params,
  searchParams,
}: AuditPageProps) {
  const { domain: rawDomain } = await params;
  const { instant } = await searchParams;
  const report = generateAuditReport(rawDomain);

  return (
    <AuditReportClient report={report} initialInstant={instant === "1"} />
  );
}
