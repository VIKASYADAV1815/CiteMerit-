"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, Check, Eye, EyeOff, Link2, Lock, Mail, User } from "lucide-react";
import { DitherField } from "@/components/ui/dither-field/dither-field";
import { RimButton } from "@/components/ui/rim-button/rim-button";
import { METALLIC_PLATE_STYLE } from "@/components/landing/visibility-gap/HardwarePrimitives";

function GoogleColorIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-[16px] w-[16px] shrink-0" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.3h6.44a5.5 5.5 0 0 1-2.39 3.61v3h3.87c2.26-2.08 3.57-5.15 3.57-8.64Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.07 7.93-2.91l-3.87-3c-1.07.72-2.44 1.15-4.06 1.15-3.12 0-5.77-2.11-6.72-4.95H1.29v3.1A12 12 0 0 0 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.29A7.2 7.2 0 0 1 4.9 12c0-.8.14-1.57.38-2.29V6.61H1.29A12 12 0 0 0 0 12c0 1.94.46 3.77 1.29 5.39l3.99-3.1Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.76c1.76 0 3.34.61 4.59 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.29 6.61l3.99 3.1C6.23 6.87 8.88 4.76 12 4.76Z"
      />
    </svg>
  );
}

/* Machined brushed-aluminum app emblem inside subtle dot-matrix halo (100% CiteSniper hardware DNA) */
function BrushedAuthEmblem() {
  return (
    <div className="relative mx-auto flex h-[64px] w-[64px] items-center justify-center">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-35"
        style={{
          backgroundImage:
            "radial-gradient(rgba(232,93,38,0.5) 1px, transparent 1px)",
          backgroundSize: "10px 10px",
          maskImage:
            "radial-gradient(circle at center, black 26%, transparent 72%)",
          WebkitMaskImage:
            "radial-gradient(circle at center, black 26%, transparent 72%)",
        }}
      />
      <div
        className="relative z-10 grid h-[44px] w-[44px] place-items-center rounded-[13px]"
        style={METALLIC_PLATE_STYLE}
      >
        <svg
          viewBox="0 0 22 22"
          fill="none"
          className="h-[22px] w-[22px]"
          aria-hidden="true"
        >
          <circle
            cx="11"
            cy="11"
            r="5.25"
            stroke="#E85D26"
            strokeWidth="1.9"
          />
          <circle cx="11" cy="11" r="1.9" fill="#141416" />
        </svg>
      </div>
    </div>
  );
}

export function AuthShell({
  initialMode,
  prefillDomain,
}: {
  initialMode: "login" | "signup";
  prefillDomain?: string;
}) {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "signup">(initialMode);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [magicSent, setMagicSent] = useState(false);

  const onboardingHref = prefillDomain
    ? `/onboarding?domain=${encodeURIComponent(prefillDomain)}`
    : "/onboarding";

  const toggleMode = () => {
    const next = mode === "login" ? "signup" : "login";
    setMode(next);
    setMagicSent(false);
    const query = prefillDomain
      ? `?domain=${encodeURIComponent(prefillDomain)}`
      : "";
    router.replace(`/${next}${query}`, { scroll: false });
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    router.push(onboardingHref);
  };

  return (
    <DitherField bare>
      <div className="relative flex min-h-dvh w-full flex-col justify-between overflow-hidden px-4 py-5 sm:px-8 sm:py-6">
        {/* Subtle Concentric Hairline Arcs Behind Centered Card */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1200 800"
          fill="none"
          className="pointer-events-none absolute left-1/2 top-1/2 h-[820px] w-[1240px] -translate-x-1/2 -translate-y-1/2 opacity-40"
        >
          <circle
            cx="600"
            cy="430"
            r="270"
            stroke="rgba(255,255,255,0.42)"
            strokeWidth="1"
          />
          <circle
            cx="600"
            cy="430"
            r="390"
            stroke="rgba(255,255,255,0.24)"
            strokeWidth="1"
          />
          <circle
            cx="600"
            cy="430"
            r="520"
            stroke="rgba(255,255,255,0.14)"
            strokeWidth="1"
          />
        </svg>

        {/* Top Floating Brand & Back Link */}
        <header className="relative z-10 mx-auto flex w-full max-w-[1200px] items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-white no-underline transition-opacity hover:opacity-85"
          >
            <svg
              viewBox="0 0 22 22"
              fill="none"
              className="h-[22px] w-[22px]"
              aria-hidden="true"
            >
              <rect
                x="1.5"
                y="1.5"
                width="19"
                height="19"
                rx="5.5"
                fill="#ffffff"
              />
              <circle
                cx="11"
                cy="11"
                r="4.25"
                stroke="#E85D26"
                strokeWidth="1.7"
              />
              <circle cx="11" cy="11" r="1.4" fill="#E85D26" />
            </svg>
            <span
              translate="no"
              className="text-[15.5px] font-medium tracking-[-0.02em] text-white"
            >
              CiteSniper
            </span>
          </Link>

          <Link
            href={
              prefillDomain
                ? `/audit/${encodeURIComponent(prefillDomain)}?instant=1`
                : "/"
            }
            className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3.5 py-1.5 text-[12px] font-medium text-white no-underline backdrop-blur-md transition-colors hover:bg-white/25"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            {prefillDomain ? "Back to audit" : "Back home"}
          </Link>
        </header>

        {/* Center Floating Double-Tray Card (100% CiteSniper #e4e5e9 + #ffffff + #E85D26 Theme) */}
        <main className="relative z-10 mx-auto my-auto flex w-full max-w-[408px] flex-col items-center py-6">
          {prefillDomain && (
            <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-black/20 px-3 py-1 text-[11.5px] font-medium text-white backdrop-blur-md">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              <span>Preloading audit for {prefillDomain}</span>
            </div>
          )}

          {/* Outer CiteSniper Signature Tray (#e4e5e9) */}
          <div className="w-full rounded-[24px] bg-[#e4e5e9]/95 p-1.5 backdrop-blur-xl">
            {/* Inner Pure White Stage */}
            <div className="rounded-[19px] bg-white px-6 py-7 sm:px-7">
              <BrushedAuthEmblem />

              <AnimatePresence mode="wait">
                {magicSent ? (
                  <motion.div
                    key="magic-sent"
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.18 }}
                    className="py-5 text-center"
                  >
                    <div className="mx-auto inline-grid h-10 w-10 place-items-center rounded-[12px] bg-emerald-500/15 text-emerald-700">
                      <Check className="h-5 w-5" />
                    </div>
                    <h1 className="mt-3.5 text-[19px] font-medium tracking-[-0.025em] text-[#141416]">
                      Magic link sent
                    </h1>
                    <p className="mx-auto mt-1 max-w-[260px] text-[12.5px] font-light leading-[1.5] text-black/45">
                      Check{" "}
                      <strong className="font-medium text-[#141416]">
                        {email || "your inbox"}
                      </strong>{" "}
                      to sign in instantly.
                    </p>
                    <div className="mt-5 text-[13px]">
                      <RimButton
                        withArrow
                        onClick={() => router.push(onboardingHref)}
                        className="!w-full justify-center"
                      >
                        Continue to setup
                      </RimButton>
                    </div>
                    <button
                      type="button"
                      onClick={() => setMagicSent(false)}
                      className="mt-3 text-[12px] font-normal text-black/45 transition-colors hover:text-[#141416]"
                    >
                      Back to sign in
                    </button>
                  </motion.div>
                ) : (
                  <motion.div
                    key={mode}
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.18 }}
                  >
                    {/* Centered Title & Subtitle */}
                    <div className="mt-2 text-center">
                      <h1 className="m-0 text-[20px] font-medium leading-[1.2] tracking-[-0.026em] text-[#141416]">
                        {mode === "login"
                          ? "Sign in to continue"
                          : "Start winning AI search"}
                      </h1>
                      <p className="mx-auto mt-1.5 max-w-[270px] text-[12.5px] font-light leading-[1.5] text-black/45">
                        {mode === "login"
                          ? "Access your AI search citations, live buyer alerts, and GEO pages."
                          : "7-day free trial across 5 AI engines & 4 live buyer channels."}
                      </p>
                    </div>

                    {/* Form */}
                    <form onSubmit={handleSubmit} className="mt-5 space-y-2.5">
                      {mode === "signup" && (
                        <div className="flex items-center gap-2.5 rounded-[11px] bg-[#f5f6f8] px-3.5 py-2.5 transition-colors focus-within:bg-[#eff1f5] focus-within:ring-2 focus-within:ring-[#E85D26]/20">
                          <User className="h-4 w-4 shrink-0 text-black/35" />
                          <input
                            type="text"
                            required
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Full name"
                            aria-label="Full name"
                            className="w-full min-w-0 bg-transparent text-[13.5px] font-normal text-[#141416] placeholder:text-black/35 focus:outline-none"
                          />
                        </div>
                      )}

                      <div className="flex items-center gap-2.5 rounded-[11px] bg-[#f5f6f8] px-3.5 py-2.5 transition-colors focus-within:bg-[#eff1f5] focus-within:ring-2 focus-within:ring-[#E85D26]/20">
                        <Mail className="h-4 w-4 shrink-0 text-black/35" />
                        <input
                          type="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder={
                            prefillDomain
                              ? `founder@${prefillDomain}`
                              : "Work email"
                          }
                          aria-label="Email"
                          className="w-full min-w-0 bg-transparent text-[13.5px] font-normal text-[#141416] placeholder:text-black/35 focus:outline-none"
                        />
                      </div>

                      <div className="flex items-center gap-2.5 rounded-[11px] bg-[#f5f6f8] px-3.5 py-2.5 transition-colors focus-within:bg-[#eff1f5] focus-within:ring-2 focus-within:ring-[#E85D26]/20">
                        <Lock className="h-4 w-4 shrink-0 text-black/35" />
                        <input
                          type={showPassword ? "text" : "password"}
                          required
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="Password"
                          aria-label="Password"
                          className="w-full min-w-0 bg-transparent text-[13.5px] font-normal text-[#141416] placeholder:text-black/35 focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((prev) => !prev)}
                          aria-label={
                            showPassword ? "Hide password" : "Show password"
                          }
                          className="shrink-0 text-black/35 transition-colors hover:text-black/70"
                        >
                          {showPassword ? (
                            <EyeOff className="h-4 w-4" />
                          ) : (
                            <Eye className="h-4 w-4" />
                          )}
                        </button>
                      </div>

                      {mode === "login" && (
                        <div className="flex justify-end pt-0.5">
                          <button
                            type="button"
                            onClick={() => setMagicSent(true)}
                            className="text-[11.5px] font-normal text-black/45 transition-colors hover:text-[#E85D26]"
                          >
                            Forgot password?
                          </button>
                        </div>
                      )}

                      {/* Signature CiteSniper Vermilion RimButton */}
                      <div className="pt-1.5 text-[13.5px]">
                        <RimButton
                          type="submit"
                          withArrow
                          className="!w-full justify-center"
                        >
                          {mode === "login" ? "Sign in" : "Start 7-day trial"}
                        </RimButton>
                      </div>
                    </form>

                    {/* Subtle Dashed Divider */}
                    <div className="my-5 flex items-center gap-3">
                      <span className="h-px flex-1 border-t border-dashed border-black/10" />
                      <span className="text-[11px] font-light text-black/40">
                        Or continue with
                      </span>
                      <span className="h-px flex-1 border-t border-dashed border-black/10" />
                    </div>

                    {/* Theme-Native Borderless Tonal Auth Options (Real Supabase Flows: Google + Magic Link) */}
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => router.push(onboardingHref)}
                        className="flex h-[40px] items-center justify-center gap-2 rounded-[11px] bg-[#f5f6f8] px-3 text-[12.5px] font-medium text-[#141416] transition-colors hover:bg-[#eceef3]"
                      >
                        <GoogleColorIcon />
                        <span>Google</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setMagicSent(true)}
                        className="flex h-[40px] items-center justify-center gap-2 rounded-[11px] bg-[#f5f6f8] px-3 text-[12.5px] font-medium text-[#141416] transition-colors hover:bg-[#eceef3]"
                      >
                        <Link2 className="h-3.5 w-3.5 text-[#E85D26]" />
                        <span>Magic link</span>
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Built-In Bottom Tray Footer Switcher */}
            <div className="py-3 text-center text-[12px] text-black/50">
              {mode === "login" ? (
                <>
                  Don&apos;t have an account?{" "}
                  <button
                    type="button"
                    onClick={toggleMode}
                    className="font-medium text-[#E85D26] transition-opacity hover:opacity-80"
                  >
                    Sign up
                  </button>
                </>
              ) : (
                <>
                  Already have an account?{" "}
                  <button
                    type="button"
                    onClick={toggleMode}
                    className="font-medium text-[#E85D26] transition-opacity hover:opacity-80"
                  >
                    Sign in
                  </button>
                </>
              )}
            </div>
          </div>
        </main>

        {/* Quiet Bottom Strip */}
        <footer className="relative z-10 mx-auto flex w-full max-w-[1200px] items-center justify-between text-[11.5px] font-light text-black/45">
          <span>© {new Date().getFullYear()} CiteSniper</span>
          <div className="flex items-center gap-4">
            <Link
              href="/#pricing"
              className="no-underline transition-colors hover:text-[#141416]"
            >
              Pricing
            </Link>
            <Link
              href="/audit/postiz.com"
              className="no-underline transition-colors hover:text-[#141416]"
            >
              Sample audit
            </Link>
          </div>
        </footer>
      </div>
    </DitherField>
  );
}
