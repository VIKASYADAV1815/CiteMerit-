"use client";

import { RimButton } from "@/components/ui/rim-button/rim-button";

export function PreFooterButtons() {
  return (
    <div className="dh-rim-row mt-6 text-[15px]">
      <RimButton
        withArrow
        onClick={() => {
          window.location.assign("/audit/citemerit.com");
        }}
      >
        See a sample report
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
