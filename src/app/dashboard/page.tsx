import type { Metadata } from "next";
import { OverviewView } from "@/components/dashboard/OverviewView";

export const metadata: Metadata = {
  title: "Command Center — CiteSniper",
  description:
    "Track weekly AI search visibility, live buyer leads, and verified citations.",
};

export default function DashboardOverviewPage() {
  return <OverviewView />;
}
