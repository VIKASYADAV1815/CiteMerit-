import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/AuthShell";

export const metadata: Metadata = {
  title: "Start 7-Day Free Trial — CiteSniper",
  description:
    "Create your CiteSniper workspace to track 5 AI engines, deploy 24/7 buyer agents, and publish GEO comparison pages.",
};

export default async function SignupPage({
  searchParams,
}: {
  searchParams: Promise<{ domain?: string }>;
}) {
  const { domain } = await searchParams;
  return <AuthShell initialMode="signup" prefillDomain={domain} />;
}
