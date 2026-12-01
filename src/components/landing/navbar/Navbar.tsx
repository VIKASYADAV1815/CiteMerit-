"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { RimButton } from "@/components/ui/rim-button/rim-button";
import { BrandMark } from "@/components/brand/BrandMark";

const NAV_LINKS = [
  { label: "Citations", href: "#visibility-gap" },
  { label: "Reply Helper", href: "#citation-hijacker" },
  { label: "Features", href: "#features" },
  { label: "Engines", href: "#engines" },
  { label: "Pricing", href: "#pricing" },
];

/* Non-fixed free-floating white Navbar over the rich orange Hero with Framer Motion sliding translucent hover box */
export function Navbar() {
  const [hoveredHref, setHoveredHref] = useState<string | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="absolute inset-x-0 top-0 z-50">
      <div className="mx-auto grid h-[66px] max-w-[1120px] grid-cols-[1fr_auto] items-center gap-4 px-4 sm:h-[76px] sm:gap-6 sm:px-8 lg:grid-cols-[1fr_auto_1fr]">
        {/* Brand */}
        <Link
          href="/"
          className="inline-flex items-center gap-2 justify-self-start text-white no-underline transition-opacity hover:opacity-90 sm:gap-2.5"
        >
          <BrandMark onOrange className="h-[25px] w-[25px] sm:h-[28px] sm:w-[28px]" />
          <span
            translate="no"
            className="font-['Open_Runde',system-ui,sans-serif] text-[19px] leading-none font-medium tracking-[-0.032em] text-white sm:text-[22px]"
          >
            CiteMerit
          </span>
        </Link>

        {/* Center Nav Links with Smooth Framer Motion Sliding Translucent Hover Box */}
        <nav
          aria-label="Primary"
          onMouseLeave={() => setHoveredHref(null)}
          className="hidden items-center gap-1 lg:flex"
        >
          {NAV_LINKS.map((item) => {
            const isHovered = hoveredHref === item.href;
            return (
              <a
                key={item.href}
                href={item.href}
                onMouseEnter={() => setHoveredHref(item.href)}
                onFocus={() => setHoveredHref(item.href)}
                className="relative px-3.5 py-1.5 text-[13.5px] font-normal text-white/90 no-underline transition-colors duration-150 hover:text-white"
              >
                {isHovered && (
                  <motion.span
                    layoutId="navbar-hover-rect"
                    transition={{
                      type: "spring",
                      stiffness: 440,
                      damping: 32,
                      mass: 0.7,
                    }}
                    className="pointer-events-none absolute inset-0 rounded-[8px] bg-white/[0.16] backdrop-blur-sm"
                  />
                )}
                <span className="relative z-10">{item.label}</span>
              </a>
            );
          })}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center justify-self-end gap-2 sm:gap-3.5">
          <div className="text-[12.5px] sm:text-[13.5px]">
            <Link href="/waitlist" className="no-underline">
              <RimButton white>Join waitlist</RimButton>
            </Link>
          </div>
          <button
            type="button"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            onClick={() => setMenuOpen((open) => !open)}
            className="grid h-9 w-9 place-items-center rounded-[9px] bg-white/[0.16] text-white sm:h-10 sm:w-10 lg:hidden"
          >
            <svg viewBox="0 0 20 20" fill="none" className="h-5 w-5" aria-hidden="true">
              <path
                d={menuOpen ? "M5 5l10 10M15 5L5 15" : "M3 6h14M3 10h14M3 14h14"}
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav
          id="mobile-menu"
          aria-label="Mobile"
          className="mx-5 max-w-[360px] rounded-[14px] sm:ml-auto sm:mr-8 bg-white p-2 shadow-[0_20px_44px_-14px_rgba(112,30,5,0.35)] lg:hidden"
        >
          {[...NAV_LINKS, { label: "Join waitlist", href: "/waitlist" }].map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={() => setMenuOpen(false)}
              className="block rounded-[9px] px-3 py-2.5 text-[15px] text-[#141416] no-underline hover:bg-black/[0.05]"
            >
              {item.label}
            </a>
          ))}
        </nav>
      )}
    </header>
  );
}
