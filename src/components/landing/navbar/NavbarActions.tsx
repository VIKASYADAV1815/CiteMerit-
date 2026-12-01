"use client";

import { RimButton } from "@/components/ui/rim-button/rim-button";

export function NavbarActions() {
  return (
    <div className="flex items-center gap-4 justify-self-end text-[14px]">
      <a
        href="#pricing"
        className="hidden text-[14px] font-medium text-black/50 no-underline transition-colors duration-150 hover:text-black sm:inline"
      >
        Log in
      </a>
      <RimButton
        onClick={() => {
          const input = document.getElementById("hero-domain-input");
          input?.focus();
        }}
      >
        Get started
      </RimButton>
    </div>
  );
}
