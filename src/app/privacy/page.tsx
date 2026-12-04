import type { Metadata } from "next";
import { H2, LegalPage, P, Ul } from "@/components/legal/LegalPage";

export const metadata: Metadata = {
  title: "Privacy Policy | CiteMerit",
  description: "What CiteMerit collects, why, and how to have it deleted.",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy Policy" updated="4 December 2026">
      <P>
        CiteMerit (citemerit.com) is an early-stage, invite-only product built and run by a single founder in India. This
        page explains what we collect, why, who else handles it, and how to have your data removed. If anything here is
        unclear, write to{" "}
        <a href="mailto:support@citemerit.com" className="text-[#141416] underline decoration-black/25 underline-offset-2">
          support@citemerit.com
        </a>{" "}
        and we will answer directly.
      </P>

      <H2>What we collect</H2>
      <Ul>
        <li>Waitlist: the email, website and problem description you type in, and nothing else.</li>
        <li>
          Account: your email address. We do not use passwords; sign-in is a one-time link sent to your email, and only
          emails we have invited can create an account.
        </li>
        <li>Your product setup: the website, competitors and buyer questions you add, and any comparison or outreach drafts you create.</li>
        <li>
          Scan results: what public AI engines (currently OpenAI, Google Gemini and Perplexity) answer to your buyer
          questions, and the web pages those answers cite.
        </li>
        <li>Billing: handled by Dodo Payments, our payment provider. We never see or store your card number.</li>
        <li>Basic request logs (IP address, timestamps) kept briefly to stop abuse, such as repeated sign-in attempts.</li>
      </Ul>

      <H2>Why we collect it</H2>
      <P>
        To run the waitlist and, once you are invited, to run the product itself: scanning AI answers on your behalf,
        showing you the results, sending the weekly summary email (which you can turn off), and billing your
        subscription. We do not sell your data, and we do not run advertising on CiteMerit.
      </P>

      <H2>Who else handles it</H2>
      <P>Each of these is used only to run CiteMerit, under its own privacy terms:</P>
      <Ul>
        <li>Supabase — database and sign-in.</li>
        <li>Vercel — hosting.</li>
        <li>Resend — sending the emails CiteMerit sends you.</li>
        <li>Dodo Payments — billing, as the merchant of record.</li>
        <li>OpenAI, Google and Perplexity — asked your buyer questions as part of a scan, the same way a person would search.</li>
      </Ul>

      <H2>Cookies</H2>
      <P>
        CiteMerit sets one cookie to keep you signed in. We use a privacy-friendly analytics tool that does not use
        cookies or track you across other sites; it only counts page views. We do not use advertising trackers.
      </P>

      <H2>How long we keep it, and deleting it</H2>
      <P>
        You can permanently delete your account and everything in it — your website setup, scans, actions and drafts —
        from Settings in the dashboard. This cannot be undone. A waitlist entry that never becomes an account is kept
        until you ask us to remove it; email us and we will delete it within a few days. Billing records we are
        required to keep for tax purposes are kept for as long as the law requires, even after account deletion.
      </P>

      <H2>Your rights</H2>
      <P>
        You can ask us, at any time, what we hold about you, to correct it, or to delete it, by writing to{" "}
        <a href="mailto:support@citemerit.com" className="text-[#141416] underline decoration-black/25 underline-offset-2">
          support@citemerit.com
        </a>
        . Deleting your account yourself from Settings is usually faster.
      </P>

      <H2>Children</H2>
      <P>CiteMerit is a business tool for founders and is not directed at children, and we do not knowingly collect data from anyone under 16.</P>

      <H2>Security</H2>
      <P>
        Data is stored with access rules that keep each account&rsquo;s data visible only to that account, connections are
        encrypted in transit, and we never ask for or store your password since there isn&rsquo;t one.
      </P>

      <H2>Changes to this policy</H2>
      <P>If this policy changes in a way that matters, we will update the date above and, where we can, tell you by email.</P>
    </LegalPage>
  );
}
