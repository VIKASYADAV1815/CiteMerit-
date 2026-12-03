"use client";

import { useActionState } from "react";
import Link from "next/link";
import { sendSignInLink } from "@/app/login/actions";
import { BrandMark } from "@/components/brand/BrandMark";
import { RimButton } from "@/components/ui/rim-button/rim-button";

const ERRORS: Record<string, string> = {
  link: "That sign-in link did not work. It may have expired or been opened in another browser. Ask for a new one.",
  config: "Sign-in is not available yet.",
};

export function LoginForm({ error }: { error?: string }) {
  const [state, action, pending] = useActionState(sendSignInLink, null);
  const notice = state?.message ?? (error ? ERRORS[error] ?? ERRORS.link : "");

  return (
    <main id="main-content" className="flex min-h-dvh items-center justify-center bg-[#ededed] px-4 py-12 text-[#141416]">
      <div className="w-full max-w-[400px] rounded-[20px] bg-[#e4e5e9] p-1 shadow-[0_30px_70px_-30px_rgba(0,0,0,0.35)]">
        <div className="rounded-[16px] bg-white p-6 sm:p-8">
          <Link href="/" className="mx-auto mb-5 flex w-fit items-center gap-2 no-underline">
            <BrandMark className="h-[28px] w-[28px]" />
            <span translate="no" className="text-[15px] font-medium text-[#141416]">CiteMerit</span>
          </Link>

          <h1 className="m-0 text-center text-[22px] font-medium tracking-[-0.025em]">Sign in</h1>
          <p className="mx-auto mb-5 mt-2 max-w-[300px] text-center text-[13px] leading-[1.55] text-black/50">
            CiteMerit is invite only for now. We email you a link, no password needed.
          </p>

          <form action={action} className="space-y-4">
            <label className="block text-[12.5px] font-medium">
              Email
              <input
                name="email"
                type="email"
                required
                maxLength={254}
                autoComplete="email"
                placeholder="you@yourstartup.com"
                className="mt-1.5 w-full rounded-[10px] border border-black/[0.1] bg-[#f7f8fb] px-3 py-2.5 text-[14px] placeholder:text-black/30 focus:border-[#E85D26] focus:bg-white focus:outline-none"
              />
            </label>

            {notice && (
              <p
                role={state?.ok ? "status" : "alert"}
                className={`m-0 rounded-[10px] px-3 py-2 text-[12.5px] leading-[1.5] ${
                  state?.ok ? "bg-[#eaf8ee] text-[#146c32]" : "bg-[#fff1eb] text-[#b8430f]"
                }`}
              >
                {notice}
              </p>
            )}

            <div className="text-[14px]">
              <RimButton type="submit" withArrow className="!w-full justify-center">
                {pending ? "Sending..." : "Email me a sign-in link"}
              </RimButton>
            </div>
          </form>

          <p className="mb-0 mt-5 text-center text-[12.5px] text-black/45">
            Not invited yet?{" "}
            <Link href="/waitlist" className="font-medium text-[#141416] underline decoration-black/25 underline-offset-4">
              Join the waitlist
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}
