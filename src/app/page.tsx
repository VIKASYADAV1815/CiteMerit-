import type { Metadata } from "next";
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

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

const SITE = "https://www.citemerit.com";

/* Structured data for search and AI engines. Only facts that are true today: the product is in
   early access, so no price offer is listed. */
const STRUCTURED_DATA = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${SITE}/#organization`,
      name: "CiteMerit",
      url: SITE,
      logo: `${SITE}/email/logo.png`,
      email: "support@citemerit.com",
    },
    {
      "@type": "WebSite",
      "@id": `${SITE}/#website`,
      name: "CiteMerit",
      url: SITE,
      publisher: { "@id": `${SITE}/#organization` },
    },
    {
      "@type": "SoftwareApplication",
      "@id": `${SITE}/#software`,
      name: "CiteMerit",
      url: SITE,
      applicationCategory: "BusinessApplication",
      operatingSystem: "Web",
      description:
        "An early-access Answer Engine Optimization (AEO) tool for founders: see who ChatGPT, Gemini and Perplexity recommend instead of you, which pages they cite, and what to fix each week.",
      publisher: { "@id": `${SITE}/#organization` },
    },
  ],
};

export default function LandingPage() {
  return (
    <div className="relative min-h-screen bg-[#ededed] text-[#141416]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(STRUCTURED_DATA).replace(/</g, "\\u003c") }}
      />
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
