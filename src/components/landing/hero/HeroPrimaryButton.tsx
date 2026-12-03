"use client";

import { RimButton } from "@/components/ui/rim-button/rim-button";

export function HeroPrimaryButton({
  type = "submit",
  onClick,
}: {
  type?: "button" | "submit";
  onClick?: () => void;
}) {
  return (
    <RimButton type={type} withArrow onClick={onClick}>
      Get early access
    </RimButton>
  );
}
