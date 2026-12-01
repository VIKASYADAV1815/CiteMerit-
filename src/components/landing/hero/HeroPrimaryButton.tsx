"use client";

import { RimButton } from "@/components/ui/rim-button/rim-button";

export function HeroPrimaryButton({
  type = "submit",
  onClick,
  className = "",
}: {
  type?: "button" | "submit";
  onClick?: () => void;
  className?: string;
}) {
  return (
    <RimButton type={type} withArrow onClick={onClick} className={className}>
      See sample
    </RimButton>
  );
}
