import type { Metadata } from "next";
import { OnboardingWizard } from "@/components/onboarding/OnboardingWizard";

export const metadata: Metadata = {
  title: "Setup Workspace — CiteSniper",
  description:
    "Configure your domain, competitors, buyer prompts, and 24/7 alert routing in 30 seconds.",
};

export default async function OnboardingPage({
  searchParams,
}: {
  searchParams: Promise<{ domain?: string }>;
}) {
  const { domain } = await searchParams;
  return <OnboardingWizard initialDomain={domain} />;
}
