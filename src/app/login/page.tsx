import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/AuthShell";

export const metadata: Metadata = {
  title: "Log in — CiteSniper",
  description:
    "Sign in to track AI search citations, live buyer threads, and GEO comparison pages.",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ domain?: string }>;
}) {
  const { domain } = await searchParams;
  return <AuthShell initialMode="login" prefillDomain={domain} />;
}
