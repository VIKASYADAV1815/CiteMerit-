"use client";

import { useEffect, useState } from "react";

/* Always the real number from the database, zero included */
function line(count: number, joined: boolean) {
  const total = count.toLocaleString("en-US");
  if (count === 0) return "0 people waiting";
  if (joined) {
    return count === 1
      ? "You're the first one on the list"
      : `${total} founders are waiting, including you`;
  }
  return count === 1
    ? "1 founder like you is already waiting"
    : `${total} founders like you are already waiting`;
}

/* joined: shown after signup, when the real count already includes this person */
export function WaitlistCount({ joined = false }: { joined?: boolean }) {
  const [count, setCount] = useState<number | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/waitlist", { signal: controller.signal, cache: "no-store" })
      .then((response) => (response.ok ? response.json() : null))
      .then((data) => {
        if (typeof data?.count === "number") setCount(data.count);
      })
      .catch(() => {});
    return () => controller.abort();
  }, []);

  /* Hidden only while loading or when the count cannot be read */
  if (count === null) return null;

  return (
    <div className="mb-3 flex justify-center">
      <span className="inline-flex items-center gap-1.5 rounded-[7px] bg-[#fff1eb] px-2.5 py-1 text-[12px] font-medium text-[#b8430f]">
        <span className="h-1.5 w-1.5 rounded-full bg-[#E85D26]" />
        {line(count, joined)}
      </span>
    </div>
  );
}
