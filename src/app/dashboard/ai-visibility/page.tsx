import type { Metadata } from "next";
import { AiVisibilityView } from "@/components/dashboard/AiVisibilityView";

export const metadata: Metadata = {
  title: "AI Search Visibility — CiteSniper",
  description:
    "Monitor buyer prompt rankings and raw AI responses across ChatGPT, Perplexity, Claude, Gemini & Grok.",
};

export default function DashboardAiVisibilityPage() {
  return <AiVisibilityView />;
}
