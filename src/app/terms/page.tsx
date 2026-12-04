import type { Metadata } from "next";
import { H2, LegalPage, P, Ul } from "@/components/legal/LegalPage";

export const metadata: Metadata = {
  title: "Terms of Service | CiteMerit",
  description: "The terms for using CiteMerit.",
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return (
    <LegalPage title="Terms of Service" updated="4 December 2026">
      <P>
        These terms cover your use of CiteMerit (citemerit.com), run by a single founder in India. By creating an
        account you agree to them. Questions go to{" "}
        <a href="mailto:support@citemerit.com" className="text-[#141416] underline decoration-black/25 underline-offset-2">
          support@citemerit.com
        </a>
        .
      </P>

      <H2>The service</H2>
      <P>
        CiteMerit is an early-stage product, currently invite-only. It asks public AI engines your buyer questions and
        shows you how often your brand is named, which pages those answers cite, and suggested actions. AI answers come
        from third parties we do not control, change between runs, and are not guaranteed to be accurate, complete, or
        reproducible. We make no promise about where or whether your brand will be named by any AI engine, now or after
        acting on our suggestions.
      </P>

      <H2>Accounts</H2>
      <P>
        Accounts are by invitation. Sign-in is a one-time link sent to your email; keep access to that inbox secure,
        since anyone with it can sign in as you. Each account gets one workspace for one website.
      </P>

      <H2>Subscriptions and billing</H2>
      <P>
        Paid plans are billed monthly through Dodo Payments, acting as the merchant of record. You can cancel at any
        time from the billing portal in Settings; your plan stays active until the end of the period you already paid
        for, and we do not offer partial refunds for a part-used period. Prices shown on the site are current prices
        and may change for future billing periods with notice.
      </P>

      <H2>Acceptable use</H2>
      <Ul>
        <li>Use CiteMerit for your own website or one you are authorized to manage.</li>
        <li>Do not scrape, reverse-engineer, resell, or use the service to build a competing product.</li>
        <li>Do not use it in a way that violates the terms of the AI providers or websites it reads.</li>
        <li>Do not attempt to bypass rate limits, plan limits, or the invite system.</li>
      </Ul>

      <H2>Your content</H2>
      <P>
        You own the website details, competitors, buyer questions and drafts you add. We may use anonymized, aggregated
        data (for example, overall scan volumes) to run and improve the product, but never your identified data for any
        other purpose.
      </P>

      <H2>No guarantees</H2>
      <P>
        CiteMerit is provided &ldquo;as is&rdquo;, without warranty of any kind. We do not guarantee uninterrupted access, that
        acting on our suggestions will change how AI engines answer, or that any AI engine will stop naming a competitor
        or start naming you. To the extent the law allows, our total liability to you is limited to the amount you paid
        us in the three months before a claim.
      </P>

      <H2>Ending your account</H2>
      <P>
        You can delete your account at any time from Settings; this removes your data as described in the{" "}
        <a href="/privacy" className="text-[#141416] underline decoration-black/25 underline-offset-2">
          Privacy Policy
        </a>
        . We may suspend or end an account that breaks these terms, abuses the service, or has a payment that fails and
        stays unpaid.
      </P>

      <H2>Changes to these terms</H2>
      <P>If these terms change in a way that matters, we will update the date above and, where we can, tell you by email.</P>

      <H2>Governing law</H2>
      <P>These terms are governed by the laws of India.</P>
    </LegalPage>
  );
}
