import type { Metadata } from "next";
import { CitationsStudioView } from "@/components/dashboard/CitationsStudioView";

export const metadata: Metadata = {
  title: "Cited Sources & Reply Studio — CiteSniper",
  description:
    "Capture high-weight AI-cited threads across X, Product Hunt, Reddit, and Ask HN with rule-safe replies.",
};

export default async function DashboardCitationsPage({
  searchParams,
}: {
  searchParams: Promise<{ select?: string }>;
}) {
  const { select } = await searchParams;
  return <CitationsStudioView initialSelectId={select} />;
}
