"use client";

import { SegmentedControl } from "@/components/ui/segmented-control/segmented-control";
import { Status } from "@/components/ui/status-dot/status-dot";

export const ENGINE_OPTIONS = ["Perplexity", "ChatGPT", "Gemini"];

export interface EngineSelectorBarProps {
  selectedEngine: string;
  onSelectEngine: (engine: string) => void;
}

export function EngineSelectorBar({
  selectedEngine,
  onSelectEngine,
}: EngineSelectorBarProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4">
      <Status state="live">Live citation index · Updated 4 mins ago</Status>
      <SegmentedControl
        label="Select AI search engine"
        options={ENGINE_OPTIONS}
        value={selectedEngine}
        onChange={onSelectEngine}
      />
    </div>
  );
}
