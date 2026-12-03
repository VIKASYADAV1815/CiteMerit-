import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/auth/LoginForm";
import { createAuthClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Sign in | CiteMerit",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  try {
    const supabase = await createAuthClient();
    const { data } = await supabase.auth.getUser();
    if (data.user) redirect("/dashboard");
  } catch (error) {
    /* redirect() works by throwing, so let it through. A missing config just shows the form. */
    if (error instanceof Error && error.message.endsWith("is not set")) {
      return <LoginForm error="config" />;
    }
    throw error;
  }

  const { error } = await searchParams;
  return <LoginForm error={error} />;
}
