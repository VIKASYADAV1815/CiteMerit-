import Link from "next/link";
import { BrandMark, BrandWordmark } from "@/components/brand/BrandMark";

export function NavbarBrand() {
  return (
    <Link
      href="/"
      className="inline-flex items-center gap-2.5 justify-self-start text-[#141416] no-underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-black/40"
    >
      <BrandMark className="h-[18px] w-auto" />
      <BrandWordmark className="text-[20px]" />
    </Link>
  );
}
