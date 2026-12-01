"use client";

import { useEffect, useState } from "react";

/* The line stays hidden until at least this many real people have joined */
const MIN_TO_SHOW = 1;

export function WaitlistCount() {
  const [count, setCount] = useState<number | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/waitlist", { signal: controller.signal })
      .then((response) => (response.ok ? response.json() : null))
      .then((data) => {
        if (typeof data?.count === "number") setCount(data.count);
      })
      .catch(() => {});
    return () => controller.abort();
  }, []);

  /* Fixed height so the form does not move when the number arrives */
  return (
    <div className="mb-4 flex h-6 items-center justify-center">
      {count !== null && count >= MIN_TO_SHOW && (
        <span className="inline-flex items-center gap-1.5 rounded-[7px] bg-[#fff1eb] px-2.5 py-1 text-[12px] font-medium text-[#b8430f]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#E85D26]" />
          {count === 1
            ? "1 person on the waitlist"
            : `${count.toLocaleString("en-US")} people on the waitlist`}
        </span>
      )}
    </div>
  );
}
