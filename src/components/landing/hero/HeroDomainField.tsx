"use client";

import { useEffect, useState, type CSSProperties, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { HeroPrimaryButton } from "./HeroPrimaryButton";
import {
  AvatarStack,
  type AvatarStackItem,
} from "@/components/dissolve/avatar-stack";
import { normalizeDomainInput } from "@/lib/audit/generateAuditReport";

const TYPEWRITER_DOMAINS = [
  "citemerit.com",
  "60frames.studio",
  "snapicon.dev",
];

function svgDataUrl(svg: string) {
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

/* Official AI engine & community SVG badges for dissolve-ui AvatarStack (3 engines + 2 channels) */
const ENGINE_AVATARS: AvatarStackItem[] = [
  {
    id: "chatgpt",
    name: "ChatGPT",
    src: svgDataUrl(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" fill="#ffffff"/><g transform="translate(88,88) scale(0.656)" fill="#141416"><path fill-rule="nonzero" d="M473.85 197.63c11.59-43.43.35-91.69-33.72-125.77-34.07-34.07-82.32-45.31-125.76-33.72C282.55 6.39 235.15-8 188.6 4.47c-46.54 12.47-80.4 48.64-92.08 92.05-43.41 11.68-79.58 45.54-92.05 92.08C-8 235.15 6.39 282.55 38.15 314.37c-11.59 43.43-.35 91.69 33.72 125.76 34.07 34.07 82.32 45.32 125.76 33.73 31.82 31.75 79.23 46.14 125.77 33.67 46.54-12.47 80.4-48.64 92.08-92.05 43.41-11.68 79.58-45.54 92.05-92.08 12.47-46.54-1.92-93.95-33.68-125.77zM419.21 92.79c23.09 23.09 32.61 54.6 28.57 84.64l-108.43-62.6a14.762 14.762 0 00-14.77 0l-126.95 73.3v-48.07c0-3.37 1.8-6.52 4.73-8.21l96.67-55.81c38.3-21.4 87.63-15.81 120.19 16.75h-.01zM256 188.6l58.38 33.7v67.41L256 323.41l-58.38-33.7V222.3L256 188.6zm-134.34-59.84c.62-43.87 30.12-83.79 74.6-95.71 31.54-8.45 63.59-.94 87.59 17.58l-108.43 62.6a14.783 14.783 0 00-7.39 12.79v146.59l-41.62-24.03a9.505 9.505 0 01-4.75-8.2V128.75v.01zm-88.61 67.5c8.44-31.54 30.98-55.54 59.02-67.06v125.2c0 5.28 2.81 10.15 7.38 12.79l126.96 73.3-41.63 24.03a9.478 9.478 0 01-9.47.01l-96.68-55.81c-37.68-22.47-57.5-67.99-45.58-112.46zm59.74 222.96c-23.09-23.09-32.61-54.61-28.57-84.65l108.43 62.6c4.57 2.64 10.2 2.64 14.77 0l126.95-73.29v48.06c0 3.37-1.8 6.52-4.73 8.21l-96.67 55.81c-38.3 21.4-87.63 15.81-120.19-16.74h.01zm297.55-35.98c-.62 43.87-30.12 83.8-74.6 95.72-31.54 8.44-63.59.93-87.59-17.59l108.43-62.6a14.75 14.75 0 007.39-12.79V239.39l41.62 24.03c2.92 1.69 4.75 4.83 4.75 8.2v111.63-.01zm88.61-67.5c-8.45 31.54-30.98 55.54-59.02 67.06V257.6c0-5.27-2.81-10.15-7.38-12.79l-126.96-73.3 41.63-24.03c2.92-1.68 6.55-1.7 9.47-.01l96.68 55.81c37.68 22.48 57.5 67.99 45.58 112.46z"/></g></svg>`
    ),
  },
  {
    id: "perplexity",
    name: "Perplexity",
    src: svgDataUrl(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="#1b808d"/><text x="32" y="43" text-anchor="middle" font-family="Arial, sans-serif" font-size="32" font-weight="700" fill="#ffffff">P</text></svg>`
    ),
  },
  {
    id: "gemini",
    name: "Gemini",
    src: svgDataUrl(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 65 65"><rect width="65" height="65" fill="#ffffff"/><g transform="translate(11,11) scale(0.66)"><path d="M32.447 0c.68 0 1.273.465 1.439 1.125a38.904 38.904 0 001.999 5.905c2.152 5 5.105 9.376 8.854 13.125 3.751 3.75 8.126 6.703 13.125 8.855a38.98 38.98 0 005.906 1.999c.66.166 1.124.758 1.124 1.438 0 .68-.464 1.273-1.125 1.439a38.902 38.902 0 00-5.905 1.999c-5 2.152-9.375 5.105-13.125 8.854-3.749 3.751-6.702 8.126-8.854 13.125a38.973 38.973 0 00-2 5.906 1.485 1.485 0 01-1.438 1.124c-.68 0-1.272-.464-1.438-1.125a38.913 38.913 0 00-2-5.905c-2.151-5-5.103-9.375-8.854-13.125-3.75-3.749-8.125-6.702-13.125-8.854a38.973 38.973 0 00-5.905-2A1.485 1.485 0 010 32.448c0-.68.465-1.272 1.125-1.438a38.903 38.903 0 005.905-2c5-2.151 9.376-5.104 13.125-8.854 3.75-3.749 6.703-8.125 8.855-13.125a38.972 38.972 0 001.999-5.905A1.485 1.485 0 0132.447 0z" fill="url(#g)"/><defs><linearGradient id="g" x1="8" y1="54" x2="54" y2="10" gradientUnits="userSpaceOnUse"><stop stop-color="#00B95C"/><stop offset=".35" stop-color="#FBBC04"/><stop offset=".68" stop-color="#FC413D"/><stop offset="1" stop-color="#3186FF"/></linearGradient></defs></g></svg>`
    ),
  },
  {
    id: "x",
    name: "X",
    src: svgDataUrl(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="#141416"/><text x="32" y="43" text-anchor="middle" font-family="Arial, sans-serif" font-size="32" font-weight="700" fill="#ffffff">X</text></svg>`
    ),
  },
  {
    id: "reddit",
    name: "Reddit",
    src: svgDataUrl(
      `<svg viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg"><rect width="512" height="512" fill="#ff4500"/><g transform="translate(1.249 1.608) scale(1.99024)"><circle cx="200.6" cy="123.7" r="29.9" fill="#ffffff"/><circle cx="55.4" cy="123.7" r="29.9" fill="#ffffff"/><ellipse cx="128.1" cy="149.3" rx="85.3" ry="64" fill="#ffffff"/><circle cx="90" cy="141" r="14" fill="#ff4500"/><circle cx="166" cy="141" r="14" fill="#ff4500"/><path d="M128.1 166.2c-10.4 0-20.3.5-29.5 1.4-1.6.2-2.6 1.8-2 3.2 5.2 12.3 17.3 21 31.5 21s26.3-8.6 31.5-21c.6-1.5-.4-3.1-2-3.2-9.2-.8-19.1-1.4-29.5-1.4z" fill="#172e35"/><circle cx="174.8" cy="55.5" r="21.2" fill="#ffffff"/><path d="M127.8 88c-2.5 0-4.6-1.1-4.6-2.7 0-19 15.4-34.4 34.4-34.4 2.5 0 4.6 2.1 4.6 4.6 0 2.5-2.1 4.6-4.6 4.6-13.9 0-25.2 11.3-25.2 25.2 0 1.7-2.1 2.7-4.6 2.7z" fill="#172e35"/></g></svg>`
    ),
  },
];

const STACK_VARS = {
  "--dissolve-background": "#E85D26",
  "--dissolve-foreground": "#141416",
  "--dissolve-surface-2": "#ffffff",
  "--dissolve-border": "rgba(255, 255, 255, 0.45)",
} as CSSProperties;

export function HeroDomainField() {
  const router = useRouter();
  const [domain, setDomain] = useState("");
  const [isFocused, setIsFocused] = useState(false);
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [typedText, setTypedText] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (isFocused || domain.length > 0) return;

    const currentPhrase = TYPEWRITER_DOMAINS[phraseIndex];
    const speed = isDeleting ? 32 : 65;

    const timer = setTimeout(() => {
      if (!isDeleting && typedText.length < currentPhrase.length) {
        setTypedText(currentPhrase.slice(0, typedText.length + 1));
      } else if (!isDeleting && typedText.length === currentPhrase.length) {
        setTimeout(() => setIsDeleting(true), 1500);
      } else if (isDeleting && typedText.length > 0) {
        setTypedText(currentPhrase.slice(0, typedText.length - 1));
      } else if (isDeleting && typedText.length === 0) {
        setIsDeleting(false);
        setPhraseIndex((prev) => (prev + 1) % TYPEWRITER_DOMAINS.length);
      }
    }, speed);

    return () => clearTimeout(timer);
  }, [typedText, isDeleting, phraseIndex, isFocused, domain]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const rawTarget = domain.trim() || TYPEWRITER_DOMAINS[phraseIndex] || "citemerit.com";
    const cleanDomain = normalizeDomainInput(rawTarget);
    router.push(`/audit/${encodeURIComponent(cleanDomain)}`);
  };

  return (
    <div className="mx-auto mt-6 w-full max-w-[360px] sm:mt-7 sm:max-w-[440px]">
      {/* Compact solid-white floating domain bar (stacked touch-friendly card on <640px, horizontal pill on sm+) */}
      <form
        onSubmit={handleSubmit}
        className="flex w-full flex-col items-stretch gap-2 rounded-[14px] bg-white p-2 transition-all duration-150 sm:flex-row sm:items-center sm:gap-1.5 sm:rounded-[12px] sm:p-1.5"
        style={{
          boxShadow:
            "0 20px 44px -14px rgba(112, 30, 5, 0.32), 0 2px 6px rgba(112, 30, 5, 0.10), inset 0 1px 0 rgba(255, 255, 255, 1)",
        }}
      >
        <label htmlFor="hero-domain-input" className="sr-only">
          Enter your domain
        </label>

        <div className="relative flex min-w-0 flex-1 items-center overflow-hidden rounded-[9px] bg-black/[0.03] py-2.5 pl-3 pr-2.5 sm:rounded-none sm:bg-transparent sm:py-1 sm:pl-3 sm:pr-2">
          <span
            aria-hidden="true"
            className="mr-1.5 shrink-0 select-none text-[14px] font-normal text-black/35 sm:text-[13.5px]"
          >
            https://
          </span>
          <div className="relative min-w-0 flex-1 overflow-hidden">
            <input
              id="hero-domain-input"
              name="domain"
              type="text"
              inputMode="url"
              autoComplete="off"
              spellCheck={false}
              value={domain}
              onFocus={() => setIsFocused(true)}
              onBlur={() => setIsFocused(false)}
              onChange={(e) => setDomain(e.target.value)}
              placeholder={isFocused ? "yourstartup.com" : ""}
              className="w-full min-w-0 bg-transparent text-[16px] font-normal text-[#141416] placeholder:text-black/30 focus:outline-none sm:text-[14px]"
            />
            {!isFocused && domain.length === 0 && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 flex items-center overflow-hidden whitespace-nowrap text-[15px] font-normal text-black/30 sm:text-[14px]"
              >
                <span className="truncate">{typedText}</span>
                <span className="ml-0.5 inline-block h-3.5 w-[1px] shrink-0 animate-pulse bg-black/30" />
              </span>
            )}
          </div>
        </div>

        <div className="w-full shrink-0 text-[14px] sm:w-auto sm:text-[13.5px]">
          <HeroPrimaryButton
            type="submit"
            className="w-full justify-center sm:w-auto"
          />
        </div>
      </form>

      {/* Boxless dissolve-ui AvatarStack + Clean Floating Telemetry Caption (Zero outer box) */}
      <div
        className="mt-4 flex items-center justify-center gap-2 whitespace-nowrap text-[11.5px] font-normal text-white/95 sm:gap-3 sm:text-[12.5px] sm:text-white/90"
        style={STACK_VARS}
      >
        {/* The stack box is as wide as its spread state. The negative margin hides that spare room,
            so the closed row stays centred and hovering spreads the icons leftwards without moving anything.
            Very narrow phones have no room to spread, so it is switched off there. */}
        <div className="-ml-[46px] flex h-7 shrink-0 max-[374px]:pointer-events-none sm:-ml-[50px]">
          <AvatarStack avatars={ENGINE_AVATARS} max={5} size="sm" spreadGap={4} />
        </div>
        <span className="text-center font-normal text-white">
          3 AI engines · Claude <span className="hidden sm:inline">coming </span>soon
          <span className="hidden sm:inline"> · X &amp; Reddit</span>
        </span>
      </div>
    </div>
  );
}
