"use client";

import {
  OpenAiIcon,
  PerplexityIcon,
  ClaudeIcon,
  GeminiIcon,
  GrokIcon,
  XIcon,
  RedditIcon,
} from "@/components/landing/hero/AiEngineIcons";
import type { AiEngineId, SourceChannelId } from "@/lib/audit/types";

export function EngineIconBadge({
  engine,
  size = "sm",
}: {
  engine: AiEngineId;
  size?: "xs" | "sm" | "md";
}) {
  const box =
    size === "xs"
      ? "h-5 w-5 rounded-[6px] p-[3px]"
      : size === "md"
        ? "h-8 w-8 rounded-[9px] p-[5px]"
        : "h-6 w-6 rounded-[7px] p-[4px]";

  if (engine === "claude") {
    return (
      <span
        title="Claude Web"
        className={`inline-grid shrink-0 place-items-center overflow-hidden border border-black/[0.06] ${
          size === "xs"
            ? "h-5 w-5 rounded-[6px]"
            : size === "md"
              ? "h-8 w-8 rounded-[9px]"
              : "h-6 w-6 rounded-[7px]"
        }`}
      >
        <ClaudeIcon className="h-full w-full" />
      </span>
    );
  }

  return (
    <span
      title={engine}
      className={`inline-grid shrink-0 place-items-center border border-black/[0.07] bg-white ${box}`}
    >
      {engine === "chatgpt" && <OpenAiIcon className="h-full w-full text-[#141416]" />}
      {engine === "perplexity" && (
        <PerplexityIcon className="h-full w-full text-[#1b808d]" />
      )}
      {engine === "gemini" && <GeminiIcon className="h-full w-full" />}
      {engine === "grok" && <GrokIcon className="h-full w-full text-[#141416]" />}
    </span>
  );
}

export function ChannelIconBadge({
  channel,
  size = "sm",
}: {
  channel: SourceChannelId;
  size?: "sm" | "md";
}) {
  const dim = size === "md" ? "h-7 w-7 rounded-[8px]" : "h-5 w-5 rounded-[6px]";

  if (channel === "x") {
    return (
      <span
        className={`inline-grid shrink-0 place-items-center bg-[#141416] text-white ${dim} ${
          size === "md" ? "p-1.5" : "p-1"
        }`}
        title="X"
      >
        <XIcon className="h-full w-full" />
      </span>
    );
  }

  if (channel === "reddit") {
    return (
      <span
        className={`inline-grid shrink-0 place-items-center overflow-hidden ${dim}`}
        title="Reddit"
      >
        <RedditIcon className="h-full w-full" />
      </span>
    );
  }

  if (channel === "producthunt") {
    return (
      <span
        className={`inline-grid shrink-0 place-items-center bg-[#DA552F] font-semibold text-white ${dim} ${
          size === "md" ? "text-[13px]" : "text-[11px]"
        }`}
        title="Product Hunt"
      >
        P
      </span>
    );
  }

  return (
    <span
      className={`inline-grid shrink-0 place-items-center bg-[#F26522] font-mono font-semibold text-white ${dim} ${
        size === "md" ? "text-[12px]" : "text-[10px]"
      }`}
      title="Hacker News"
    >
      Y
    </span>
  );
}

export function getChannelLabel(channel: SourceChannelId): string {
  switch (channel) {
    case "x":
      return "X";
    case "producthunt":
      return "Product Hunt";
    case "reddit":
      return "Reddit";
    case "hn":
      return "Hacker News";
  }
}
