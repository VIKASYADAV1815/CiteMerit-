import type { Metadata } from "next";
import { OnboardingWizard } from "@/components/onboarding/OnboardingWizard";
import { DemoBanner } from "@/components/DemoBanner";

export const metadata: Metadata = {
  title: "Setup preview | CiteMerit",
  description: "A preview of CiteMerit setup using example data.",
  robots: { index: false, follow: false },
};

export default async function OnboardingPage({
  searchParams,
}: {
  searchParams: Promise<{ domain?: string }>;
}) {
  const { domain } = await searchParams;
  return (
    <>
      <OnboardingWizard initialDomain={domain} />
      <DemoBanner />
    </>
  );
}
