import Link from "next/link";

export function NavbarBrand() {
  return (
    <Link
      href="/"
      className="inline-flex items-center gap-2 justify-self-start text-[#000000] no-underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-black/40"
    >
      <svg
        viewBox="0 0 22 22"
        fill="none"
        className="h-[20px] w-[20px]"
        aria-hidden="true"
      >
        <rect
          x="1.5"
          y="1.5"
          width="19"
          height="19"
          rx="5.5"
          fill="#0A0A0A"
        />
        <circle cx="11" cy="11" r="4.25" stroke="#F05A28" strokeWidth="1.6" />
        <circle cx="11" cy="11" r="1.4" fill="#F05A28" />
      </svg>
      <span
        translate="no"
        className="text-[15px] font-semibold tracking-[-0.02em] text-[#000000]"
      >
        CiteSniper
      </span>
    </Link>
  );
}
