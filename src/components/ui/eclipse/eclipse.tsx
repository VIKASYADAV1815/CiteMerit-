"use client";

import type { ReactNode } from "react";
import "./eclipse.css";

/* Symmetrical SVG Light-Mode Horizon (Mathematically locked at x=720 / 50% exact center) */
export function Eclipse({ children }: { children: ReactNode }) {
  return (
    <section className="dh-eclipse">
      <div className="dh-eclipse-content">{children}</div>

      {/* 100% Symmetrical Full-Width SVG Horizon Arc — Apex locked at exact 50% (x=720 of 1440) */}
      <div className="dh-eclipse-horizon" aria-hidden="true">
        <svg
          viewBox="0 0 1440 240"
          preserveAspectRatio="none"
          className="dh-eclipse-svg"
        >
          <defs>
            {/* Symmetrical Central Radial Lime Corona locked at cx=50% */}
            <radialGradient
              id="cs-eclipse-corona"
              cx="50%"
              cy="46%"
              r="48%"
              fx="50%"
              fy="46%"
            >
              <stop offset="0%" stopColor="#F05A28" stopOpacity="0.52" />
              <stop offset="42%" stopColor="#F05A28" stopOpacity="0.20" />
              <stop offset="78%" stopColor="#F05A28" stopOpacity="0.04" />
              <stop offset="100%" stopColor="#F05A28" stopOpacity="0" />
            </radialGradient>

            <filter
              id="cs-horizon-blur"
              x="-15%"
              y="-40%"
              width="130%"
              height="180%"
            >
              <feGaussianBlur stdDeviation="16" />
            </filter>
          </defs>

          {/* Outer Soft Symmetrical Signal Orange Aura */}
          <ellipse
            cx="720"
            cy="128"
            rx="680"
            ry="105"
            fill="url(#cs-eclipse-corona)"
          />

          {/* Soft Blurred Horizon Rim Glow (Symmetric Quadratic Bezier: 0 -> 720 -> 1440) */}
          <path
            d="M -40 218 Q 720 -8 1480 218"
            fill="none"
            stroke="#F05A28"
            strokeWidth="22"
            strokeOpacity="0.48"
            filter="url(#cs-horizon-blur)"
          />

          {/* Planet Body Fill in Exact #ededed so it merges seamlessly into the Footer below */}
          <path
            d="M -40 218 Q 720 -8 1480 218 L 1480 245 L -40 245 Z"
            fill="#ededed"
          />

          {/* Crisp Symmetrical #F05A28 Horizon Rim Line */}
          <path
            d="M -40 218 Q 720 -8 1480 218"
            fill="none"
            stroke="#F05A28"
            strokeWidth="2.4"
          />

          {/* Inner Specular White Rim Highlight */}
          <path
            d="M -40 220 Q 720 -6 1480 220"
            fill="none"
            stroke="rgba(255, 255, 255, 0.75)"
            strokeWidth="1"
          />
        </svg>
      </div>
    </section>
  );
}
