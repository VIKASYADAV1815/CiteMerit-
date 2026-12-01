/* Shown on screens that still run on made-up data */
export function DemoBanner() {
  return (
    <div
      role="note"
      className="fixed inset-x-3 bottom-3 z-[100] mx-auto max-w-[640px] rounded-[12px] bg-[#141416] px-4 py-2.5 text-center text-[12px] leading-[1.45] text-white shadow-[0_12px_30px_-10px_rgba(0,0,0,0.5)] sm:text-[12.5px]"
    >
      <strong className="font-semibold text-[#ff9a6b]">
        Demo preview, not real data.
      </strong>{" "}
      Everything here is made-up example content. CiteMerit is still being
      built.{" "}
      <a href="/waitlist" className="underline">
        Join the waitlist
      </a>
    </div>
  );
}
