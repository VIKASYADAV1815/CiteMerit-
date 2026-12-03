"use client";

import { useState, type FormEvent } from "react";
import { RimButton } from "@/components/ui/rim-button/rim-button";
import { WaitlistCount } from "./WaitlistCount";

const FIELD =
  "mt-1.5 w-full rounded-[10px] border border-black/[0.1] bg-[#f7f8fb] px-3 py-2.5 text-[14px] text-[#141416] placeholder:text-black/30 focus:border-[#E85D26] focus:bg-white focus:outline-none";

export function WaitlistForm({ productUrl = "" }: { productUrl?: string }) {
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");
  const [error, setError] = useState("");

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (state === "sending") return;
    const values = Object.fromEntries(new FormData(event.currentTarget));
    setState("sending");
    setError("");

    try {
      const response = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const result = await response.json().catch(() => null);
      if (response.ok && result?.ok) {
        setState("done");
        return;
      }
      setError(result?.error ?? "Something went wrong. Please try again.");
    } catch {
      setError("Could not connect. Check your internet and try again.");
    }
    setState("idle");
  };

  if (state === "done") {
    return (
      <div role="status" className="py-6 text-center">
        <p className="m-0 text-[20px] font-medium text-[#141416]">
          You&apos;re on the list.
        </p>
        <p className="mx-auto mt-2 max-w-[320px] text-[13.5px] leading-[1.55] text-black/50">
          We&apos;ll email you about early access to CiteMerit.
        </p>
        <div className="mt-4">
          <WaitlistCount joined />
        </div>
      </div>
    );
  }

  return (
    <>
    <WaitlistCount />
    <form onSubmit={submit} className="space-y-4 text-left">
      <label className="block text-[12.5px] font-medium text-[#141416]">
        Email
        <input
          name="email"
          type="email"
          required
          maxLength={254}
          autoComplete="email"
          placeholder="you@yourstartup.com"
          className={FIELD}
        />
      </label>

      <label className="block text-[12.5px] font-medium text-[#141416]">
        Product website
        <input
          name="productUrl"
          type="text"
          inputMode="url"
          required
          maxLength={300}
          defaultValue={productUrl}
          placeholder="yourstartup.com"
          className={FIELD}
        />
      </label>

      <label className="block text-[12.5px] font-medium text-[#141416]">
        Biggest problem right now{" "}
        <span className="font-normal text-black/40">(optional)</span>
        <textarea
          name="problem"
          rows={3}
          maxLength={1000}
          placeholder="e.g. AI never mentions my product"
          className={`${FIELD} resize-none`}
        />
      </label>

      {/* Honeypot for bots, hidden from people */}
      <input
        name="company"
        type="text"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="absolute -left-[9999px] h-0 w-0 opacity-0"
      />

      {error && (
        <p role="alert" className="m-0 text-[12.5px] text-[#b42318]">
          {error}
        </p>
      )}

      <div className="text-[14px]">
        <RimButton type="submit" withArrow className="!w-full justify-center">
          {state === "sending" ? "Joining..." : "Join the waitlist"}
        </RimButton>
      </div>

      <p className="m-0 text-center text-[11.5px] leading-[1.5] text-black/40">
        We store your email, website and note only to contact you about
        CiteMerit.
      </p>
    </form>
    </>
  );
}
