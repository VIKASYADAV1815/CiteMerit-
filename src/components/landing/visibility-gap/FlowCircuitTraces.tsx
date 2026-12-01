"use client";

import { useEffect, useMemo, useRef } from "react";

interface VelocityLUT {
  s: Float32Array;
  v: Float32Array;
}

/* Precomputes a C²-smooth time->distance lookup table for:
   Normal cruise -> Decelerate smoothly through the curve -> Accelerate fast exiting the curve */
function buildCurvePhysicsLUT(
  curveStart: number,
  curveEnd: number,
  minSpeed = 0.26,
  exitSpeed = 2.25,
  samples = 240
): VelocityLUT {
  const rawS = new Float32Array(samples + 1);
  const rawV = new Float32Array(samples + 1);
  const cumT = new Float32Array(samples + 1);

  for (let i = 0; i <= samples; i++) {
    const s = i / samples;
    rawS[i] = s;
    let speed = 1.0;

    if (s >= curveStart && s <= curveEnd && curveEnd > curveStart) {
      const u = (s - curveStart) / (curveEnd - curveStart);
      const bell = 0.5 * (1 - Math.cos(2 * Math.PI * u));
      speed = 1.0 - (1.0 - minSpeed) * bell;
    } else if (s > curveEnd && curveEnd < 1) {
      const e = (s - curveEnd) / (1 - curveEnd);
      const smooth = e * e * (3 - 2 * e);
      speed = 1.0 + (exitSpeed - 1.0) * smooth;
    }

    rawV[i] = speed;
    if (i > 0) {
      const ds = 1 / samples;
      const avgV = 0.5 * (rawV[i - 1] + speed);
      cumT[i] = cumT[i - 1] + ds / avgV;
    }
  }

  const totalT = cumT[samples] || 1;
  for (let i = 0; i <= samples; i++) {
    cumT[i] /= totalT;
  }

  const outS = new Float32Array(samples + 1);
  const outV = new Float32Array(samples + 1);
  let cursor = 0;

  for (let i = 0; i <= samples; i++) {
    const targetT = i / samples;
    while (cursor < samples - 1 && cumT[cursor + 1] < targetT) {
      cursor++;
    }
    const t0 = cumT[cursor];
    const t1 = cumT[cursor + 1];
    const frac = t1 > t0 ? (targetT - t0) / (t1 - t0) : 0;
    outS[i] = rawS[cursor] + (rawS[cursor + 1] - rawS[cursor]) * frac;
    outV[i] = rawV[cursor] + (rawV[cursor + 1] - rawV[cursor]) * frac;
  }

  return { s: outS, v: outV };
}

const TAIL_SEGMENTS = 14;

/* Sleek razor-clean tapered comet beam following any SVG path at 60fps:
   - Normal-width crisp white head (NO fat round orb!)
   - Tail smoothly narrows from head thickness down to a razor-thin translucent tip
   - Normal speed -> Smooth deceleration on curves -> Crisp fast burst exiting bends */
export function TaperedCometBeam({
  d,
  durationMs = 2050,
  pauseMs = 950,
  delayMs = 0,
  curveStart = 0.34,
  curveEnd = 0.66,
  minCurveSpeed = 0.26,
  exitSpeed = 2.25,
  tailLengthPx = 30,
  scale = 1,
}: {
  d: string;
  durationMs?: number;
  pauseMs?: number;
  delayMs?: number;
  curveStart?: number;
  curveEnd?: number;
  minCurveSpeed?: number;
  exitSpeed?: number;
  tailLengthPx?: number;
  scale?: number;
}) {
  const pathRef = useRef<SVGPathElement | null>(null);
  const segRefs = useRef<(SVGLineElement | null)[]>([]);
  const rimRef = useRef<SVGCircleElement | null>(null);
  const headRef = useRef<SVGCircleElement | null>(null);

  const lut = useMemo(
    () =>
      buildCurvePhysicsLUT(curveStart, curveEnd, minCurveSpeed, exitSpeed),
    [curveStart, curveEnd, minCurveSpeed, exitSpeed]
  );

  // Sleek tapered line-profile: normal width white head -> razor-thin fading orange tail
  const segStyles = useMemo(() => {
    return Array.from({ length: TAIL_SEGMENTS }, (_, idx) => {
      const f = idx / TAIL_SEGMENTS;
      const width = Number(((1.65 * Math.pow(1 - f, 1.35) + 0.25) * scale).toFixed(3));
      const baseAlpha = Math.pow(1 - f, 1.55) * 0.95;
      const stroke =
        f < 0.14
          ? "#ffffff"
          : f < 0.32
          ? "#ffc4a3"
          : "#E85D26";
      return { width, baseAlpha, stroke };
    });
  }, [scale]);

  useEffect(() => {
    const pathEl = pathRef.current;
    if (!pathEl) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const totalLen = pathEl.getTotalLength();
    if (!totalLen) return;

    const cycleMs = durationMs + pauseMs;
    const startTime = performance.now() - delayMs;
    let rafId = 0;

    const hideAll = () => {
      for (let i = 0; i < TAIL_SEGMENTS; i++) {
        const seg = segRefs.current[i];
        if (seg) seg.setAttribute("opacity", "0");
      }
      rimRef.current?.setAttribute("opacity", "0");
      headRef.current?.setAttribute("opacity", "0");
    };

    const tick = (now: number) => {
      const elapsed = ((now - startTime) % cycleMs + cycleMs) % cycleMs;

      if (elapsed > durationMs) {
        hideAll();
        rafId = requestAnimationFrame(tick);
        return;
      }

      const t = elapsed / durationMs;
      const maxIdx = lut.s.length - 1;
      const fIdx = t * maxIdx;
      const i0 = Math.min(maxIdx - 1, Math.floor(fIdx));
      const frac = fIdx - i0;
      const s = lut.s[i0] + (lut.s[i0 + 1] - lut.s[i0]) * frac;
      const speed = lut.v[i0] + (lut.v[i0 + 1] - lut.v[i0]) * frac;

      const dynamicTail = tailLengthPx * (0.72 + 0.34 * Math.min(speed, 2.0));
      const travelSpan = totalLen + dynamicTail * 0.9;
      const headDist = s * travelSpan;

      const headVisible = headDist >= 0 && headDist <= totalLen;
      const headEntryFade = Math.min(1, headDist / 8);
      const headExitFade =
        headDist > totalLen - 5
          ? Math.max(0, 1 - (headDist - (totalLen - 5)) / 6)
          : 1;
      const headAlpha = headVisible ? headEntryFade * headExitFade : 0;

      if (headVisible) {
        const pt = pathEl.getPointAtLength(
          Math.max(0, Math.min(totalLen, headDist))
        );
        rimRef.current?.setAttribute("cx", pt.x.toFixed(2));
        rimRef.current?.setAttribute("cy", pt.y.toFixed(2));
        rimRef.current?.setAttribute("opacity", (headAlpha * 0.42).toFixed(3));

        headRef.current?.setAttribute("cx", pt.x.toFixed(2));
        headRef.current?.setAttribute("cy", pt.y.toFixed(2));
        headRef.current?.setAttribute("opacity", headAlpha.toFixed(3));
      } else {
        rimRef.current?.setAttribute("opacity", "0");
        headRef.current?.setAttribute("opacity", "0");
      }

      const step = dynamicTail / TAIL_SEGMENTS;
      for (let i = 0; i < TAIL_SEGMENTS; i++) {
        const seg = segRefs.current[i];
        if (!seg) continue;

        const dA = headDist - i * step;
        const dB = headDist - (i + 1) * step;

        if (dA <= 0 || dB >= totalLen) {
          seg.setAttribute("opacity", "0");
          continue;
        }

        const cA = Math.max(0, Math.min(totalLen, dA));
        const cB = Math.max(0, Math.min(totalLen, dB));
        if (Math.abs(cA - cB) < 0.05) {
          seg.setAttribute("opacity", "0");
          continue;
        }

        const pA = pathEl.getPointAtLength(cA);
        const pB = pathEl.getPointAtLength(cB);

        const segFade =
          dA < 6
            ? Math.max(0, dA / 6)
            : dB > totalLen - 6
            ? Math.max(0, (totalLen - dB) / 6)
            : 1;

        seg.setAttribute("x1", pB.x.toFixed(2));
        seg.setAttribute("y1", pB.y.toFixed(2));
        seg.setAttribute("x2", pA.x.toFixed(2));
        seg.setAttribute("y2", pA.y.toFixed(2));
        seg.setAttribute(
          "opacity",
          (segStyles[i].baseAlpha * segFade).toFixed(3)
        );
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [d, durationMs, pauseMs, delayMs, lut, tailLengthPx, segStyles]);

  return (
    <g>
      <path ref={pathRef} d={d} fill="none" stroke="none" />
      {segStyles.map((st, idx) => (
        <line
          key={idx}
          ref={(el) => {
            segRefs.current[idx] = el;
          }}
          stroke={st.stroke}
          strokeWidth={st.width}
          strokeLinecap="round"
          opacity={0}
        />
      ))}
      {/* Subtle tight rim matching line weight — zero fat bead */}
      <circle ref={rimRef} r={1.85 * scale} fill="#E85D26" opacity={0} />
      {/* Normal-width crisp pure white photon tip */}
      <circle ref={headRef} r={1.05 * scale} fill="#ffffff" opacity={0} />
    </g>
  );
}

/* Vertical 3-rail delicate architectural circuit trace connecting center nodes seamlessly. */
export function VerticalCircuitTrace({
  height = 52,
  delayMs = 0,
  jogSide = "right",
}: {
  height?: number;
  delayMs?: number;
  jogSide?: "left" | "right";
}) {
  const leftRail = `M 14 0 V ${height * 0.3} Q 14 ${height * 0.44} 8 ${
    height * 0.5
  } Q 2 ${height * 0.56} 2 ${height * 0.7} V ${height}`;
  const centerRail = `M 22 0 V ${height}`;
  const rightRail = `M 30 0 V ${height * 0.3} Q 30 ${height * 0.44} 36 ${
    height * 0.5
  } Q 42 ${height * 0.56} 42 ${height * 0.7} V ${height}`;

  return (
    <div
      aria-hidden="true"
      className="relative flex items-center justify-center"
      style={{ height }}
    >
      <svg
        width="44"
        height={height}
        viewBox={`0 0 44 ${height}`}
        fill="none"
        className="overflow-visible"
      >
        <path d={leftRail} stroke="rgba(0,0,0,0.09)" strokeWidth="1" />
        <path d={centerRail} stroke="rgba(0,0,0,0.12)" strokeWidth="1" />
        <path d={rightRail} stroke="rgba(0,0,0,0.09)" strokeWidth="1" />

        <TaperedCometBeam
          d={centerRail}
          durationMs={1450}
          pauseMs={1200}
          delayMs={delayMs}
          curveStart={0.35}
          curveEnd={0.58}
          minCurveSpeed={0.55}
          exitSpeed={1.9}
          tailLengthPx={24}
          scale={0.95}
        />

        <TaperedCometBeam
          d={jogSide === "right" ? rightRail : leftRail}
          durationMs={1750}
          pauseMs={1850}
          delayMs={delayMs + 650}
          curveStart={0.26}
          curveEnd={0.68}
          minCurveSpeed={0.25}
          exitSpeed={2.25}
          tailLengthPx={20}
          scale={0.82}
        />
      </svg>
    </div>
  );
}

/* Precision Right-Angled S-Curve Trace connecting exact right edge of Status Pill (y=19)
   directly to the exact left input port of the Action Output Card (y=54). */
export function RightBranchTrace({ width = 108 }: { width?: number }) {
  const c1 = Math.round(width * 0.36);
  const midX = Math.round(width * 0.54);
  const c2 = Math.round(width * 0.72);
  const pathD = `M 0 19 H ${c1} Q ${midX - 4} 19 ${midX} 32 L ${
    midX + 4
  } 42 Q ${midX + 8} 54 ${c2} 54 H ${width}`;

  return (
    <svg
      aria-hidden="true"
      width={width}
      height={64}
      viewBox={`0 0 ${width} 64`}
      fill="none"
      className="pointer-events-none block overflow-visible"
    >
      <path
        d={`M 0 24 H ${c1 - 4} Q ${midX - 9} 24 ${midX - 5} 36 L ${
          midX - 1
        } 46 Q ${midX + 3} 59 ${c2 - 2} 59 H ${width}`}
        stroke="rgba(0,0,0,0.05)"
        strokeWidth="1"
      />

      <path d={pathD} stroke="rgba(0,0,0,0.13)" strokeWidth="1" />

      <TaperedCometBeam
        d={pathD}
        durationMs={2050}
        pauseMs={950}
        delayMs={850}
        curveStart={0.3}
        curveEnd={0.68}
        minCurveSpeed={0.24}
        exitSpeed={2.35}
        tailLengthPx={32}
        scale={1.0}
      />
    </svg>
  );
}
