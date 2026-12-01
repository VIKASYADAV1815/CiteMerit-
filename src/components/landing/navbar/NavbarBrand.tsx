import Link from "next/link";
import { BrandMark } from "@/components/brand/BrandMark";

export function NavbarBrand() {
  return (
    <Link
      href="/"
      className="inline-flex items-center gap-2.5 justify-self-start text-[#141416] no-underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-black/40"
    >
      <BrandMark className="h-[26px] w-[26px]" />
      <span
        translate="no"
        className="font-['Open_Runde',system-ui,sans-serif] text-[20px] leading-none font-medium tracking-[-0.032em] text-[#141416]"
      >
        CiteMerit
      </span>
    </Link>
  );
}
