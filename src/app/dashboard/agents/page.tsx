import type { Metadata } from "next";
import { AgentsView } from "@/components/dashboard/AgentsView";

export const metadata: Metadata = {
  title: "24/7 Autonomous Agents — CiteSniper",
  description:
    "Manage autonomous X, Product Hunt, Reddit, and Ask HN buyer intent & competitor churn agents.",
};

export default function DashboardAgentsPage() {
  return <AgentsView />;
}
