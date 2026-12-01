"use client";

import {
  useRef,
  type CSSProperties,
  type MouseEvent,
  type ReactNode,
} from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";

/* 4 Machined Recessed Brushed-Steel Corner Screws (used exclusively on the top 2 metallic hardware cards) */
export function HardwareScrews({ inset = 7 }: { inset?: number }) {
  const positions = [
    { top: inset, left: inset, rot: 34 },
    { top: inset, right: inset, rot: -26 },
    { bottom: inset, left: inset, rot: -42 },
    { bottom: inset, right: inset, rot: 20 },
  ];

  return (
    <>
      {positions.map((pos, i) => (
        <span
          key={i}
          aria-hidden="true"
          className="pointer-events-none absolute z-20 grid h-[7px] w-[7px] place-items-center rounded-full"
          style={{
            top: pos.top,
            left: pos.left,
            right: pos.right,
            bottom: pos.bottom,
            background:
              "radial-gradient(circle at 35% 28%, #ffffff 0%, #d1d4dc 54%, #9196a1 100%)",
            boxShadow:
              "inset 0 0.5px 1px rgba(0,0,0,0.34), 0 0.5px 0 rgba(255,255,255,0.92)",
          }}
        >
          <span
            className="block h-[0.9px] w-[4.4px] bg-black/45"
            style={{ transform: `rotate(${pos.rot}deg)` }}
          />
        </span>
      ))}
    </>
  );
}

/* Sharp 0px-radius architectural containment housing with strictly clamped cursor-follow glide.
   Inner card translates smoothly toward cursor without EVER clipping or leaking outside the sharp frame. */
export function MagneticHousing({
  children,
  className = "",
  maxX = 6,
  maxY = 4,
}: {
  children: ReactNode;
  className?: string;
  maxX?: number;
  maxY?: number;
}) {
  const boxRef = useRef<HTMLDivElement | null>(null);
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);

  const x = useSpring(rawX, { stiffness: 250, damping: 24, mass: 0.55 });
  const y = useSpring(rawY, { stiffness: 250, damping: 24, mass: 0.55 });

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    const el = boxRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    rawX.set(Math.max(-1, Math.min(1, nx)) * maxX);
    rawY.set(Math.max(-1, Math.min(1, ny)) * maxY);
  };

  const handleMouseLeave = () => {
    rawX.set(0);
    rawY.set(0);
  };

  return (
    <div
      ref={boxRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`group relative overflow-hidden rounded-none border border-black/[0.09] bg-black/[0.015] p-2.5 transition-colors duration-200 hover:border-black/20 ${className}`}
    >
      {/* Crisp 0px technical corner crosshair brackets */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute left-0 top-0 h-2 w-2 border-l border-t border-black/30 transition-colors duration-200 group-hover:border-[#E85D26]/75"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute right-0 top-0 h-2 w-2 border-r border-t border-black/30 transition-colors duration-200 group-hover:border-[#E85D26]/75"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-0 h-2 w-2 border-b border-l border-black/30 transition-colors duration-200 group-hover:border-[#E85D26]/75"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 right-0 h-2 w-2 border-b border-r border-black/30 transition-colors duration-200 group-hover:border-[#E85D26]/75"
      />

      <motion.div style={{ x, y }} className="will-change-transform">
        {children}
      </motion.div>
    </div>
  );
}

/* Machined brushed-aluminum surface for the top 2 hardware plates:
   - Subtle specular metallic sheen & double-bevel machined rim
   - Tight, controlled foreground elevation shadow so they clearly float ABOVE the faded backdrop */
export const METALLIC_PLATE_STYLE: CSSProperties = {
  border: "1.25px solid transparent",
  background:
    "repeating-linear-gradient(90deg, rgba(255,255,255,0.16) 0px, rgba(255,255,255,0.16) 1px, rgba(0,0,0,0.014) 1px, rgba(0,0,0,0.014) 2px) padding-box, linear-gradient(148deg, #ffffff 0%, #f1f2f5 36%, #e3e5eb 68%, #f4f5f8 100%) padding-box, linear-gradient(138deg, #ffffff 0%, #b1b6c1 28%, #f8f9fb 52%, #9298a5 76%, #dfe2e8 100%) border-box",
  boxShadow:
    "inset 0 1px 0 rgba(255, 255, 255, 0.98), inset 0 -1px 0 rgba(0, 0, 0, 0.08), 0 12px 26px -12px rgba(0, 0, 0, 0.16), 0 2px 6px -2px rgba(0, 0, 0, 0.07)",
};
