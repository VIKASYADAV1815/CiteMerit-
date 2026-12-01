"use client";

import { useState } from "react";
import { SegmentedControl } from "@/components/ui/segmented-control/segmented-control";
import { RimButton } from "@/components/ui/rim-button/rim-button";
import { Status } from "@/components/ui/status-dot/status-dot";
import type { HijackableThread } from "./CitedThreadSelector";

const REPLY_MODES: (keyof HijackableThread["replies"])[] = [
  "No-link value",
  "Founder story",
  "Direct DM",
];

export interface AntiBanReplyComposerProps {
  thread: HijackableThread;
}

export function AntiBanReplyComposer({ thread }: AntiBanReplyComposerProps) {
  const [mode, setMode] =
    useState<keyof HijackableThread["replies"]>("No-link value");
  const [copied, setCopied] = useState(false);

  const replyText = thread.replies[mode];

  const handleCopy = () => {
    navigator.clipboard?.writeText(replyText);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    /* Outer Tray Matching Top Feature Cards (#e4e5e9 p-1, Zero Drop Shadow, Fixed Min-Height = Zero Jump!) */
    <div className="h-full rounded-[20px] bg-[#e4e5e9] p-1">
      <div className="flex h-full min-h-[430px] flex-col justify-between rounded-[16px] bg-white p-6">
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[13px] font-medium text-black/50">
              {thread.channelLabel} · Original thread
            </span>
            <Status state="live">{thread.safetyStatus}</Status>
          </div>

          <div className="mt-2.5 min-h-[108px]">
            <h3 className="text-[17px] font-medium leading-[1.32] tracking-[-0.02em] text-[#141416]">
              {thread.title}
            </h3>

            <p className="mt-1.5 text-[13.5px] font-light leading-relaxed text-black/50">
              “{thread.posterContext}”
            </p>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <span className="text-[13px] font-medium text-[#141416]">
              AI Agent draft tone
            </span>
            <SegmentedControl
              label="Reply tone"
              options={REPLY_MODES}
              value={mode}
              onChange={(val) =>
                setMode(val as keyof HijackableThread["replies"])
              }
            />
          </div>

          {/* Fixed min-height reply preview well so switching threads/tones never resizes the card */}
          <div className="mt-4 min-h-[124px] rounded-[12px] bg-[#f5f6f9] p-4">
            <p className="m-0 text-[13.5px] leading-[1.6] text-[#141416]">
              {replyText}
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 pt-2">
          <span className="text-[13px] text-black/50">
            Estimated visibility lift:{" "}
            <strong className="font-medium text-[#141416]">
              {thread.lift}
            </strong>
          </span>

          <div className="flex items-center gap-2 text-[14px]">
            <RimButton white onClick={handleCopy}>
              {copied ? "Copied" : "Copy reply"}
            </RimButton>
            <RimButton withArrow onClick={handleCopy}>
              Open thread
            </RimButton>
          </div>
        </div>
      </div>
    </div>
  );
}
