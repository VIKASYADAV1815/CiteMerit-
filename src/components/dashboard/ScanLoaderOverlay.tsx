"use client";

import { useEffect, useRef, useState } from "react";
import { HardwareScrews, MagneticHousing, METALLIC_PLATE_STYLE } from "@/components/landing/visibility-gap/HardwarePrimitives";
import { EngineLogo } from "./ui";

interface Progress {
  status: string;
  done: number;
  total: number;
  answers: number;
  named: number;
}

/*
 * The "Run scan" loading overlay. Visually in the same metallic, machined style as the rest of
 * the product, but every number on it is read from the real scan in progress — no fixed timer,
 * no made-up stage names. It polls /api/scans/[id] until the scan is no longer queued or
 * running, then calls onComplete.
 */
export function ScanLoaderOverlay({
  scanId,
  domain,
  engines,
  onComplete,
}: {
  scanId: string;
  domain: string;
  engines: string[];
  onComplete: () => void;
}) {
  const [progress, setProgress] = useState<Progress>({ status: "queued", done: 0, total: 0, answers: 0, named: 0 });
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout>;

    const poll = async () => {
      const response = await fetch(`/api/scans/${scanId}`, { cache: "no-store" }).catch(() => null);
      const data = await response?.json().catch(() => null);
      if (cancelled) return;
      if (data?.scan && data?.tasks) {
        const done = data.tasks.done + data.tasks.failed;
        const total = data.tasks.queued + data.tasks.running + data.tasks.done + data.tasks.failed;
        setProgress({ status: data.scan.status, done, total, answers: data.answers ?? 0, named: data.brandNamed ?? 0 });
        if (data.scan.status !== "queued" && data.scan.status !== "running") {
          timer = setTimeout(() => onCompleteRef.current(), 700);
          return;
        }
      }
      timer = setTimeout(poll, 1500);
    };
    poll();

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [scanId]);

  const pct = progress.total > 0 ? Math.round((progress.done / progress.total) * 100) : 4;
  const litSegments = Math.max(1, Math.round((pct / 100) * 20));
  const finished = progress.status !== "queued" && progress.status !== "running";

  return (
    <div className="mx-auto flex min-h-[calc(100dvh-100px)] max-w-[480px] flex-col items-center justify-center px-5 py-10">
      <div className="w-full">
        {engines.length > 0 && (
          <div className="grid gap-2.5 px-1" style={{ gridTemplateColumns: `repeat(${engines.length}, minmax(0, 1fr))` }}>
            {engines.map((label) => (
              <div
                key={label}
                className="relative flex flex-col items-center gap-1.5 rounded-[12px] px-1.5 py-2.5 transition-opacity duration-200 dark:text-white"
                style={METALLIC_PLATE_STYLE}
              >
                <span className={`absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full ${finished ? "bg-emerald-500" : "animate-pulse bg-[#E85D26]"}`} />
                <EngineLogo label={label} size={22} />
                <span className="truncate text-[10px] font-medium text-[#141416]/75">{label}</span>
              </div>
            ))}
          </div>
        )}

        <MagneticHousing maxX={5} maxY={3}>
          <div className="relative mt-5 rounded-[15px] px-5 py-5 dark:text-white" style={METALLIC_PLATE_STYLE}>
            <HardwareScrews inset={8} />

            <div className="flex items-center justify-between gap-2 px-1">
              <div className="flex items-center gap-2">
                <span className="relative flex h-2 w-2">
                  <span className={`absolute inline-flex h-full w-full rounded-full bg-[#E85D26] opacity-75 ${finished ? "" : "animate-ping"}`} />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-[#E85D26]" />
                </span>
                <span className="font-mono text-[10px] font-medium uppercase tracking-[0.08em] text-black/55">
                  {finished ? "Scan finished" : "Scanning now"}
                </span>
              </div>
              <span className="rounded-[6px] bg-white/85 px-2 py-0.5 font-mono text-[11px] font-medium text-[#141416] shadow-[inset_0_1px_0_rgba(255,255,255,0.95)]">
                {domain}
              </span>
            </div>

            <div className="mt-3.5 rounded-[11px] bg-white/80 p-3.5 shadow-[inset_0_1px_2px_rgba(0,0,0,0.06)]">
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0 flex-1 truncate text-[12.5px] font-medium text-[#141416]">
                  {progress.total > 0 ? `${progress.done} of ${progress.total} answers` : "Starting…"}
                </div>
                <span className="shrink-0 font-mono text-[12px] font-medium tabular-nums text-[#E85D26]">{pct}%</span>
              </div>

              <div className="mt-2.5 flex items-center justify-between gap-[3px]">
                {Array.from({ length: 20 }).map((_, i) => {
                  const lit = i < litSegments;
                  return (
                    <span
                      key={i}
                      className="h-[6px] flex-1 rounded-[2px] transition-colors duration-200"
                      style={{ backgroundColor: lit ? (i === litSegments - 1 ? "#E85D26" : "rgba(232, 93, 38, 0.72)") : "rgba(20, 20, 22, 0.08)" }}
                    />
                  );
                })}
              </div>

              <div className="mt-3 grid grid-cols-2 gap-2 border-t border-black/[0.06] pt-3">
                <div className="rounded-[8px] bg-[#f4f5f8] px-2.5 py-2">
                  <div className="font-mono text-[9.5px] uppercase tracking-[0.05em] text-black/40">Answers in</div>
                  <div className="mt-0.5 font-mono text-[12.5px] font-medium tabular-nums text-[#141416]">{progress.answers}</div>
                </div>
                <div className="rounded-[8px] bg-[#f4f5f8] px-2.5 py-2">
                  <div className="font-mono text-[9.5px] uppercase tracking-[0.05em] text-black/40">Named so far</div>
                  <div className="mt-0.5 font-mono text-[12.5px] font-medium tabular-nums text-[#E85D26]">{progress.named}</div>
                </div>
              </div>
            </div>
          </div>
        </MagneticHousing>

        <div className="mt-4 flex justify-center">
          <button type="button" onClick={onComplete} className="text-[11.5px] font-normal text-black/40 transition-colors hover:text-[#141416] dark:text-white/50 dark:hover:text-white">
            Keep working, I&apos;ll check back →
          </button>
        </div>
      </div>
    </div>
  );
}
