"use client";

import { useState } from "react";
import { FAQ_ITEMS } from "./faqData";
import { FaqHeading } from "./FaqHeading";
import { FaqItem } from "./FaqItem";

export function FaqSection() {
  const [openId, setOpenId] = useState<string | null>(FAQ_ITEMS[0].id);

  return (
    <section
      id="faq"
      className="scroll-mt-16 bg-[#ededed] px-4 py-16 text-[#141416] sm:px-6"
    >
      <div className="mx-auto max-w-[1040px]">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Left Sticky Heading & Quick Audit Box */}
          <div className="lg:col-span-4">
            <FaqHeading />
          </div>

          {/* Right Unified #DFDFDF Container Holding Accordion Cards */}
          <div className="lg:col-span-8">
            <div className="rounded-[22px] bg-[#DFDFDF] p-2 sm:p-2.5">
              <div className="space-y-2">
                {FAQ_ITEMS.map((item) => (
                  <FaqItem
                    key={item.id}
                    item={item}
                    isOpen={openId === item.id}
                    onToggle={() =>
                      setOpenId((prev) => (prev === item.id ? null : item.id))
                    }
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
