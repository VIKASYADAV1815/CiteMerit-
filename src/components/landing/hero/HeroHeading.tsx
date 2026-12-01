"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  OpenAiIcon,
  PerplexityIcon,
  ClaudeIcon,
  GeminiIcon,
  GrokIcon,
} from "./AiEngineIcons";

const MODELS = [
  { id: "chatgpt", name: "ChatGPT" },
  { id: "perplexity", name: "Perplexity" },
  { id: "claude", name: "Claude" },
  { id: "gemini", name: "Gemini" },
  { id: "grok", name: "Grok" },
] as const;

/* Official full-color crisp brand badges framed cleanly for maximum clarity on the orange Hero */
function HeroModelIcon({ id }: { id: (typeof MODELS)[number]["id"] }) {
  if (id === "claude") {
    return (
      <span className="inline-grid h-[0.78em] w-[0.78em] shrink-0 place-items-center overflow-hidden rounded-[0.2em] ring-1 ring-white/35">
        <ClaudeIcon className="h-full w-full" />
      </span>
    );
  }
  return (
    <span className="inline-grid h-[0.78em] w-[0.78em] shrink-0 place-items-center rounded-[0.2em] bg-white p-[0.13em] shadow-[0_2px_8px_-2px_rgba(0,0,0,0.22)]">
      {id === "chatgpt" && <OpenAiIcon className="h-full w-full text-[#141416]" />}
      {id === "perplexity" && (
        <PerplexityIcon className="h-full w-full text-[#1b808d]" />
      )}
      {id === "gemini" && <GeminiIcon className="h-full w-full" />}
      {id === "grok" && <GrokIcon className="h-full w-full text-[#141416]" />}
    </span>
  );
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
      <span className="mt-1.5 inline-flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1.5">
        <span>when buyers ask</span>
        {/* Static, minimal, borderless translucent container — box stays steady while ONLY logo + text dissolve inside */}
        <span className="relative inline-flex h-[1.24em] min-w-[5.9em] items-center justify-center overflow-hidden rounded-[12px] bg-white/[0.15] px-3.5 align-middle backdrop-blur-sm">
          <AnimatePresence mode="wait">
            <motion.span
              key={current.id}
              initial={{ opacity: 0, y: 8, filter: "blur(6px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: -8, filter: "blur(6px)" }}
              transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
              className="inline-flex items-center gap-2.5"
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
