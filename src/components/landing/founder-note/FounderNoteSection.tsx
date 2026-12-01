import { Caveat } from "next/font/google";

const caveat = Caveat({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  display: "swap",
});

export function FounderNoteSection() {
  return (
    <section
      id="story"
      className="scroll-mt-16 bg-[#ededed] px-6 py-16 text-[#141416]"
    >
      <div className="mx-auto max-w-[580px]">
        <div className="border-t border-black/[0.07] pt-12">
          <h2 className="m-0 text-[30px] font-semibold leading-[1.1] tracking-[-0.032em] text-[#141416] sm:text-[34px]">
            How it began
          </h2>

          <div className="mt-5 space-y-4 text-[15.5px] font-normal leading-[1.7] text-black/55">
            <p className="m-0">
              We asked ChatGPT for the best tool in our own category—and watched
              it hand buyers to three older competitors from a single unlocked
              Reddit thread. Nobody was tracking which threads actually feed AI
              answers.
            </p>
            <p className="m-0">
              Instead of spamming links or drowning in keyword alerts, we built
              CiteSniper to find those exact high-weight threads and help
              founders leave helpful, rule-safe replies before the next crawl.
            </p>
          </div>

          <div className="mt-8 flex items-center justify-between gap-4 border-t border-black/[0.06] pt-6">
            <span className="font-mono text-[11px] uppercase tracking-[0.06em] text-black/40">
              Built for founders &amp; agencies
            </span>

            <div className="flex items-center gap-3">
              {/* Quiet, Subtle Double-Thin-Bordered Founder Avatar (Zero Heavy Shadow) */}
              <div className="shrink-0 rounded-[12px] border border-black/[0.08] bg-[#f4f4f6] p-[2.5px]">
                <img
                  src="/images/founder-vikas.jpg"
                  alt="Vikas Yadav"
                  width={40}
                  height={40}
                  className="block h-[40px] w-[40px] rounded-[9px] border border-black/[0.08] object-cover"
                />
              </div>
              <div className="flex flex-col items-start">
                <div className="flex items-center gap-1.5">
                  <span
                    className={`${caveat.className} inline-block -skew-x-6 text-[25px] font-bold leading-none tracking-[-0.01em] text-[#141416]`}
                  >
                    Vikas Yadav
                  </span>
                  <svg
                    viewBox="0 0 22 22"
                    fill="none"
                    className="h-[16px] w-[16px] translate-y-[1px] text-[#141416]"
                    aria-hidden="true"
                  >
                    <circle cx="7.5" cy="8.5" r="1.3" fill="currentColor" />
                    <circle cx="14.5" cy="8.2" r="1.3" fill="currentColor" />
                    <path
                      d="M6 13.5 C8.5 17, 13.5 17, 16.2 13"
                      stroke="currentColor"
                      strokeWidth="1.75"
                      strokeLinecap="round"
                    />
                  </svg>
                </div>
                <span className="mt-0.5 text-[11.5px] font-normal text-black/45">
                  Founder, CiteSniper
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
