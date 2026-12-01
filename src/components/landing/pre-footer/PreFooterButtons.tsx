"use client";

import { RimButton } from "@/components/ui/rim-button/rim-button";
import { openWaitlist } from "@/components/waitlist/WaitlistModal";

export function PreFooterButtons() {
  return (
    <div className="dh-rim-row mt-6 text-[15px]">
      <RimButton
        withArrow
        onClick={() => {
          openWaitlist();
        }}
      >
        Join the waitlist
      </RimButton>
      <RimButton
        white
        onClick={() => {
          document
            .getElementById("pricing")
            ?.scrollIntoView({ behavior: "smooth" });
        }}
      >
        Compare plans
      </RimButton>
    </div>
  );
}
