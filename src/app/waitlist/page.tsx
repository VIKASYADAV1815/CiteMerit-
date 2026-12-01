import type { Metadata } from "next";
import Link from "next/link";
import { WaitlistForm } from "@/components/waitlist/WaitlistForm";

export const metadata: Metadata = {
  title: "Join the waitlist | CiteMerit",
  description:
    "CiteMerit is in early development. Join the waitlist to hear about early access.",
};

export default function WaitlistPage() {
  return (
    <main
      id="main-content"
      className="flex min-h-dvh flex-col items-center justify-center bg-[#ededed] px-4 py-10"
    >
      <Link
        href="/"
        className="text-[15px] font-medium tracking-[-0.02em] text-[#141416] no-underline"
      >
        CiteMerit
      </Link>

      <div className="mt-6 w-full max-w-[420px] rounded-[20px] bg-[#e4e5e9] p-1">
        <div className="rounded-[16px] bg-white p-5 sm:p-7">
          <h1 className="m-0 text-center text-[24px] font-medium leading-[1.2] tracking-[-0.025em] text-[#141416] sm:text-[27px]">
            Join the waitlist
          </h1>
          <p className="mx-auto mb-6 mt-2 max-w-[320px] text-center text-[13.5px] leading-[1.55] text-black/50">
            CiteMerit is still being built, so accounts are not open yet. Leave
            your details to hear about early access.
          </p>
          <WaitlistForm />
        </div>
      </div>

      <Link href="/" className="mt-5 text-[12.5px] text-black/45 underline">
        Back to home
      </Link>
    </main>
  );
}
