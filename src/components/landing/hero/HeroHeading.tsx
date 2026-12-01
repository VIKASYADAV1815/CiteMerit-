"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  OpenAiIcon,
  PerplexityIcon,
  GeminiIcon,
} from "./AiEngineIcons";

const MODELS = [
  { id: "chatgpt", name: "ChatGPT" },
  { id: "perplexity", name: "Perplexity" },
  { id: "gemini", name: "Gemini" },
] as const;

/* Free-floating original brand-colored icons — no white box framing */
function HeroModelIcon({ id }: { id: (typeof MODELS)[number]["id"] }) {
  if (id === "chatgpt") {
    return (
      <OpenAiIcon className="h-[0.76em] w-[0.76em] shrink-0 text-[#141416]" />
    );
  }
  if (id === "perplexity") {
    return (
      <PerplexityIcon className="h-[0.76em] w-[0.76em] shrink-0 text-[#1b808d]" />
    );
  }
  return <GeminiIcon className="h-[0.78em] w-[0.78em] shrink-0" />;
}

export function HeroHeading() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % MODELS.length);
    }, 2200);
    return () => clearInterval(timer);
  }, []);

  const current = MODELS[index];

  return (
    <h1 className="mx-auto max-w-[820px]">
      <span className="block">Get recommended first</span>
      <span className="mt-1.5 inline-flex flex-wrap items-center justify-center gap-x-2 gap-y-2 sm:gap-x-2.5 sm:gap-y-1.5">
        <span>when buyers ask</span>
        {/* Static, minimal, borderless translucent container — box stays steady while ONLY logo + text dissolve inside */}
        <span className="relative inline-flex h-[1.22em] min-w-[5.2em] items-center justify-center overflow-hidden rounded-[10px] bg-white/[0.15] px-2.5 align-middle backdrop-blur-sm sm:h-[1.24em] sm:min-w-[5.9em] sm:rounded-[12px] sm:px-3.5">
          <AnimatePresence mode="wait">
            <motion.span
              key={current.id}
              initial={{ opacity: 0, y: 8, filter: "blur(6px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: -8, filter: "blur(6px)" }}
              transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
              className="inline-flex items-center gap-2 sm:gap-2.5"
            >
              <HeroModelIcon id={current.id} />
              <span translate="no" className="text-white">
                {current.name}
              </span>
            </motion.span>
          </AnimatePresence>
        </span>
      </span>
    </h1>
  );
}
