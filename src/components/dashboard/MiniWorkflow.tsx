import { ListChecks, MessageSquareQuote, SearchCheck } from "lucide-react";

const STEPS = [
  { Icon: MessageSquareQuote, label: "Buyer asks AI" },
  { Icon: SearchCheck, label: "We check who it names" },
  { Icon: ListChecks, label: "You get the fix" },
] as const;

/* A small decorative strip of the product's actual loop, free-floating (no card box) so it
   reads as part of the page background rather than another panel. Pure CSS line animation,
   no physics or canvas — this is flavor, not a feature. */
export function MiniWorkflow() {
  return (
    <div className="hidden items-center gap-0 px-1 opacity-90 sm:flex" aria-hidden="true">
      {STEPS.map((step, i) => (
        <div key={step.label} className="flex items-center">
          <div className="flex flex-col items-center gap-1.5">
            <span className="inline-grid h-8 w-8 place-items-center rounded-[9px] text-[#E85D26] ring-1 ring-[#E85D26]/25">
              <step.Icon className="h-[15px] w-[15px]" />
            </span>
            <span className="whitespace-nowrap text-[10px] font-medium text-black/40 dark:text-white/35">{step.label}</span>
          </div>
          {i < STEPS.length - 1 && (
            <svg width="52" height="8" viewBox="0 0 52 8" className="mx-1 mb-4 shrink-0 overflow-visible">
              <line x1="2" y1="4" x2="50" y2="4" stroke="currentColor" strokeWidth="1.5" strokeDasharray="4 4" className="text-black/15 dark:text-white/15" />
              <circle r="2" fill="#E85D26">
                <animateMotion dur="2.4s" repeatCount="indefinite" path="M2,4 L50,4" begin={`${i * 0.5}s`} />
              </circle>
            </svg>
          )}
        </div>
      ))}
    </div>
  );
}
