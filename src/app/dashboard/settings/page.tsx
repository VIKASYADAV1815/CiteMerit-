import type { Metadata } from "next";
import { SettingsView } from "@/components/dashboard/SettingsView";

export const metadata: Metadata = {
  title: "Workspace, Alerts & Plan — CiteSniper",
  description:
    "Configure tracked competitors, Slack/Telegram alerts, AI referral attribution, and billing.",
};

export default function DashboardSettingsPage() {
  return <SettingsView />;
}
