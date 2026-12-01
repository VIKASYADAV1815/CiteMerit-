import { Navbar } from "@/components/landing/navbar/Navbar";
import { Hero } from "@/components/landing/hero/Hero";
import { VisibilityGap } from "@/components/landing/visibility-gap/VisibilityGap";
import { FeatureGrid } from "@/components/landing/feature-grid/FeatureGrid";
import { CitationHijacker } from "@/components/landing/citation-hijacker/CitationHijacker";
import { AppHub } from "@/components/landing/app-hub/AppHub";
import { PricingSection } from "@/components/landing/pricing/PricingSection";
import { FaqSection } from "@/components/landing/faq/FaqSection";
import { FounderNoteSection } from "@/components/landing/founder-note/FounderNoteSection";
import { PreFooterEclipse } from "@/components/landing/pre-footer/PreFooterEclipse";
import { Footer } from "@/components/landing/footer/Footer";

export default function LandingPage() {
  return (
    <div className="relative min-h-screen bg-[#ededed] text-[#141416]">
      <Navbar />
      <main id="main-content">
        <Hero />
        <VisibilityGap />
        <FeatureGrid />
        <CitationHijacker />
        <AppHub />
        <PricingSection />
        <FaqSection />
        <FounderNoteSection />
        <PreFooterEclipse />
      </main>
      <Footer />
    </div>
  );
}
