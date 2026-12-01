"use client";

import { useState } from "react";
import { CitationHijackerHeading } from "./CitationHijackerHeading";
import {
  CitedThreadSelector,
  HIJACKABLE_THREADS,
} from "./CitedThreadSelector";
import { AntiBanReplyComposer } from "./AntiBanReplyComposer";

export function CitationHijacker() {
  const [selectedThreadId, setSelectedThreadId] = useState(
    HIJACKABLE_THREADS[0].id
  );
  const activeThread =
    HIJACKABLE_THREADS.find((t) => t.id === selectedThreadId) ||
    HIJACKABLE_THREADS[0];

  return (
    <section
      id="citation-hijacker"
      className="scroll-mt-16 bg-[#ededed] px-4 py-20 sm:px-6"
    >
      <div className="mx-auto max-w-[1080px]">
        <CitationHijackerHeading />

        <div className="mt-10 grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
          {/* LEFT COLUMN: Clean, Open & Boxless (No Orange Grain Box or Background Image) */}
          <div className="flex flex-col justify-center lg:col-span-5">
            <CitedThreadSelector
              threads={HIJACKABLE_THREADS}
              selectedId={selectedThreadId}
              onSelect={setSelectedThreadId}
            />
          </div>

          {/* RIGHT COLUMN: Matching Outer Tray Shell (#e4e5e9 p-1, Zero Drop Shadow) */}
          <div className="lg:col-span-7">
            <AntiBanReplyComposer thread={activeThread} />
          </div>
        </div>
      </div>
    </section>
  );
}
