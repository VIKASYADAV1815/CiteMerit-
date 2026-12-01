"use client";

import { RimButton } from "@/components/ui/rim-button/rim-button";

export function HeroSecondaryButton() {
  return (
    <RimButton
      white
      onClick={() => {
        document
          .getElementById("visibility-gap")
          ?.scrollIntoView({ behavior: "smooth" });
      }}
    >
      See live citations
    </RimButton>
  );
}
