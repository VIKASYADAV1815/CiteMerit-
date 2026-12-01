"use client";

import type { FaqEntry } from "./faqData";

interface FaqItemProps {
  item: FaqEntry;
  isOpen: boolean;
  onToggle: () => void;
}

export function FaqItem({ item, isOpen, onToggle }: FaqItemProps) {
  const panelId = `faq-panel-${item.id}`;
  const buttonId = `faq-trigger-${item.id}`;

  return (
    <div
      className={`rounded-[15px] transition-colors duration-200 ${
        isOpen ? "bg-white" : "bg-white/75 hover:bg-white"
      }`}
      style={{
        boxShadow: isOpen
          ? "inset 0 0 0 1px rgba(0, 0, 0, 0.075)"
          : "inset 0 0 0 1px rgba(0, 0, 0, 0.045)",
      }}
    >
      <button
        id={buttonId}
        type="button"
        aria-expanded={isOpen}
        aria-controls={panelId}
        onClick={onToggle}
        className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#141416]"
      >
        <div className="flex min-w-0 flex-col gap-1">
          <span className="font-mono text-[10px] uppercase tracking-[0.06em] text-black/38">
            {item.tag}
          </span>
          <span className="text-[14.5px] font-normal leading-[1.35] tracking-[-0.015em] text-[#141416]">
            {item.question}
          </span>
        </div>

        <span
          aria-hidden="true"
          className={`grid h-7 w-7 shrink-0 place-items-center rounded-[7px] transition-colors duration-200 ${
            isOpen
              ? "bg-[#141416] text-[#F05A28]"
              : "bg-[#f2f2f5] text-[#141416]"
          }`}
        >
          <svg
            viewBox="0 0 14 14"
            fill="none"
            className={`h-3 w-3 transition-transform duration-200 ${
              isOpen ? "rotate-45" : "rotate-0"
            }`}
          >
            <path
              d="M7 2.2V11.8M2.2 7H11.8"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinecap="round"
            />
          </svg>
        </span>
      </button>

      <div
        id={panelId}
        role="region"
        aria-labelledby={buttonId}
        className={`grid transition-[grid-template-rows,opacity] duration-200 ease-out ${
          isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
        }`}
      >
        <div className="overflow-hidden">
          <div className="border-t border-black/[0.045] px-5 pb-4 pt-3 text-[13.5px] font-normal leading-[1.6] text-black/52">
            {item.answer}
          </div>
        </div>
      </div>
    </div>
  );
}
