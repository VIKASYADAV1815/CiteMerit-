"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { RimButton } from "@/components/ui/rim-button/rim-button";

const NAV_LINKS = [
  { label: "Citations", href: "#visibility-gap" },
  { label: "Reply Coach", href: "#citation-hijacker" },
  { label: "Features", href: "#features" },
  { label: "Engines", href: "#engines" },
  { label: "Pricing", href: "#pricing" },
];

/* Non-fixed free-floating white Navbar over the rich orange Hero with Framer Motion sliding translucent hover box */
export function Navbar() {
  const [hoveredHref, setHoveredHref] = useState<string | null>(null);

  return (
    <header className="absolute inset-x-0 top-0 z-50">
      <div className="mx-auto grid h-[76px] max-w-[1120px] grid-cols-[1fr_auto] items-center gap-6 px-8 md:grid-cols-[1fr_auto_1fr]">
        {/* Brand */}
        <Link
          href="/"
          className="inline-flex items-center gap-2 justify-self-start text-white no-underline transition-opacity hover:opacity-90"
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
              fill="#ffffff"
            />
            <circle
              cx="11"
              cy="11"
              r="4.25"
              stroke="#E85D26"
              strokeWidth="1.6"
            />
            <circle cx="11" cy="11" r="1.4" fill="#E85D26" />
          </svg>
          <span
            translate="no"
            className="text-[15.5px] font-medium tracking-[-0.02em] text-white"
          >
            CiteSniper
          </span>
        </Link>

        {/* Center Nav Links with Smooth Framer Motion Sliding Translucent Hover Box */}
        <nav
          aria-label="Primary"
          onMouseLeave={() => setHoveredHref(null)}
          className="hidden items-center gap-1 md:flex"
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
        <div className="flex items-center justify-self-end gap-3.5">
          <Link
            href="/login"
            className="hidden rounded-[8px] px-3 py-1.5 text-[13.5px] font-normal text-white/90 no-underline transition-colors hover:bg-white/[0.14] hover:text-white sm:inline-block"
          >
            Log in
          </Link>
          <div className="text-[13.5px]">
            <Link href="/signup" className="no-underline">
              <RimButton white>Get started</RimButton>
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}
