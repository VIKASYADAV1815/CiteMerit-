"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { RimButton } from "@/components/ui/rim-button/rim-button";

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
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-[background-color,box-shadow] duration-200 lg:absolute lg:bg-transparent lg:shadow-none ${
        scrolled || menuOpen
          ? "bg-[#E85D26] shadow-[0_8px_24px_-12px_rgba(112,30,5,0.45)]"
          : ""
      } ${menuOpen ? "pb-3 lg:pb-0" : ""}`}
    >
      <div className="mx-auto grid h-[64px] lg:h-[76px] max-w-[1120px] grid-cols-[1fr_auto] items-center gap-6 px-5 sm:px-8 lg:grid-cols-[1fr_auto_1fr]">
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
        <div className="flex items-center justify-self-end gap-2.5 sm:gap-3.5">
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
          <button
            type="button"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            onClick={() => setMenuOpen((open) => !open)}
            className="grid h-10 w-10 place-items-center rounded-[9px] bg-white/[0.16] text-white lg:hidden"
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
          {[...NAV_LINKS, { label: "Log in", href: "/login" }].map((item) => (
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
