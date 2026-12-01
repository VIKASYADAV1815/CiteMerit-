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
  "postiz.com",
  "rankprompt.com",
  "bazzly.ai",
  "chatseo.app",
];

function svgDataUrl(svg: string) {
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

/* Official AI engine & community SVG badges for dissolve-ui AvatarStack (5 shown + "+4" chip = 9 engines) */
const ENGINE_AVATARS: AvatarStackItem[] = [
  {
    id: "chatgpt",
    name: "ChatGPT Search",
    src: svgDataUrl(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" fill="#ffffff"/><g transform="translate(88,88) scale(0.656)" fill="#141416"><path fill-rule="nonzero" d="M473.85 197.63c11.59-43.43.35-91.69-33.72-125.77-34.07-34.07-82.32-45.31-125.76-33.72C282.55 6.39 235.15-8 188.6 4.47c-46.54 12.47-80.4 48.64-92.08 92.05-43.41 11.68-79.58 45.54-92.05 92.08C-8 235.15 6.39 282.55 38.15 314.37c-11.59 43.43-.35 91.69 33.72 125.76 34.07 34.07 82.32 45.32 125.76 33.73 31.82 31.75 79.23 46.14 125.77 33.67 46.54-12.47 80.4-48.64 92.08-92.05 43.41-11.68 79.58-45.54 92.05-92.08 12.47-46.54-1.92-93.95-33.68-125.77zM419.21 92.79c23.09 23.09 32.61 54.6 28.57 84.64l-108.43-62.6a14.762 14.762 0 00-14.77 0l-126.95 73.3v-48.07c0-3.37 1.8-6.52 4.73-8.21l96.67-55.81c38.3-21.4 87.63-15.81 120.19 16.75h-.01zM256 188.6l58.38 33.7v67.41L256 323.41l-58.38-33.7V222.3L256 188.6zm-134.34-59.84c.62-43.87 30.12-83.79 74.6-95.71 31.54-8.45 63.59-.94 87.59 17.58l-108.43 62.6a14.783 14.783 0 00-7.39 12.79v146.59l-41.62-24.03a9.505 9.505 0 01-4.75-8.2V128.75v.01zm-88.61 67.5c8.44-31.54 30.98-55.54 59.02-67.06v125.2c0 5.28 2.81 10.15 7.38 12.79l126.96 73.3-41.63 24.03a9.478 9.478 0 01-9.47.01l-96.68-55.81c-37.68-22.47-57.5-67.99-45.58-112.46zm59.74 222.96c-23.09-23.09-32.61-54.61-28.57-84.65l108.43 62.6c4.57 2.64 10.2 2.64 14.77 0l126.95-73.29v48.06c0 3.37-1.8 6.52-4.73 8.21l-96.67 55.81c-38.3 21.4-87.63 15.81-120.19-16.74h.01zm297.55-35.98c-.62 43.87-30.12 83.8-74.6 95.72-31.54 8.44-63.59.93-87.59-17.59l108.43-62.6a14.75 14.75 0 007.39-12.79V239.39l41.62 24.03c2.92 1.69 4.75 4.83 4.75 8.2v111.63-.01zm88.61-67.5c-8.45 31.54-30.98 55.54-59.02 67.06V257.6c0-5.27-2.81-10.15-7.38-12.79l-126.96-73.3 41.63-24.03c2.92-1.68 6.55-1.7 9.47-.01l96.68 55.81c37.68 22.48 57.5 67.99 45.58 112.46z"/></g></svg>`
    ),
  },
  {
    id: "claude",
    name: "Anthropic Claude",
    src: svgDataUrl(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 509.64"><rect width="512" height="509.64" fill="#D77655"/><path fill="#FCF2EE" fill-rule="nonzero" d="M142.27 316.619l73.655-41.326 1.238-3.589-1.238-1.996-3.589-.001-12.31-.759-42.084-1.138-36.498-1.516-35.361-1.896-8.897-1.895-8.34-10.995.859-5.484 7.482-5.03 10.717.935 23.683 1.617 35.537 2.452 25.782 1.517 38.193 3.968h6.064l.86-2.451-2.073-1.517-1.618-1.517-36.776-24.922-39.81-26.338-20.852-15.166-11.273-7.683-5.687-7.204-2.451-15.721 10.237-11.273 13.75.935 3.513.936 13.928 10.716 29.749 23.027 38.848 28.612 5.687 4.727 2.275-1.617.278-1.138-2.553-4.271-21.13-38.193-22.546-38.848-10.035-16.101-2.654-9.655c-.935-3.968-1.617-7.304-1.617-11.374l11.652-15.823 6.445-2.073 15.545 2.073 6.547 5.687 9.655 22.092 15.646 34.78 24.265 47.291 7.103 14.028 3.791 12.992 1.416 3.968 2.449-.001v-2.275l1.997-26.641 3.69-32.707 3.589-42.084 1.239-11.854 5.863-14.206 11.652-7.683 9.099 4.348 7.482 10.716-1.036 6.926-4.449 28.915-8.72 45.294-5.687 30.331h3.313l3.792-3.791 15.342-20.372 25.782-32.227 11.374-12.789 13.27-14.129 8.517-6.724 16.1-.001 11.854 17.617-5.307 18.199-16.581 21.029-13.75 17.819-19.716 26.54-12.309 21.231 1.138 1.694 2.932-.278 44.536-9.479 24.062-4.347 28.714-4.928 12.992 6.066 1.416 6.167-5.106 12.613-30.71 7.583-36.018 7.204-53.636 12.689-.657.48.758.935 24.164 2.275 10.337.556h25.301l47.114 3.514 12.309 8.139 7.381 9.959-1.238 7.583-18.957 9.655-25.579-6.066-59.702-14.205-20.474-5.106-2.83-.001v1.694l17.061 16.682 31.266 28.233 39.152 36.397 1.997 8.999-5.03 7.102-5.307-.758-34.401-25.883-13.27-11.651-30.053-25.302-1.996-.001v2.654l6.926 10.136 36.574 54.975 1.895 16.859-2.653 5.485-9.479 3.311-10.414-1.895-21.408-30.054-22.092-33.844-17.819-30.331-2.173 1.238-10.515 113.261-4.929 5.788-11.374 4.348-9.478-7.204-5.03-11.652 5.03-23.027 6.066-30.052 4.928-23.886 4.449-29.674 2.654-9.858-.177-.657-2.173.278-22.37 30.71-34.021 45.977-26.919 28.815-6.445 2.553-11.173-5.789 1.037-10.337 6.243-9.2 37.257-47.392 22.47-29.371 14.508-16.961-.101-2.451h-.859l-98.954 64.251-17.618 2.275-7.583-7.103.936-11.652 3.589-3.791 29.749-20.474-.101.102.024.101z"/></svg>`
    ),
  },
  {
    id: "gemini",
    name: "Google Gemini",
    src: svgDataUrl(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 65 65"><rect width="65" height="65" fill="#ffffff"/><g transform="translate(11,11) scale(0.66)"><path d="M32.447 0c.68 0 1.273.465 1.439 1.125a38.904 38.904 0 001.999 5.905c2.152 5 5.105 9.376 8.854 13.125 3.751 3.75 8.126 6.703 13.125 8.855a38.98 38.98 0 005.906 1.999c.66.166 1.124.758 1.124 1.438 0 .68-.464 1.273-1.125 1.439a38.902 38.902 0 00-5.905 1.999c-5 2.152-9.375 5.105-13.125 8.854-3.749 3.751-6.702 8.126-8.854 13.125a38.973 38.973 0 00-2 5.906 1.485 1.485 0 01-1.438 1.124c-.68 0-1.272-.464-1.438-1.125a38.913 38.913 0 00-2-5.905c-2.151-5-5.103-9.375-8.854-13.125-3.75-3.749-8.125-6.702-13.125-8.854a38.973 38.973 0 00-5.905-2A1.485 1.485 0 010 32.448c0-.68.465-1.272 1.125-1.438a38.903 38.903 0 005.905-2c5-2.151 9.376-5.104 13.125-8.854 3.75-3.749 6.703-8.125 8.855-13.125a38.972 38.972 0 001.999-5.905A1.485 1.485 0 0132.447 0z" fill="url(#g)"/><defs><linearGradient id="g" x1="8" y1="54" x2="54" y2="10" gradientUnits="userSpaceOnUse"><stop stop-color="#00B95C"/><stop offset=".35" stop-color="#FBBC04"/><stop offset=".68" stop-color="#FC413D"/><stop offset="1" stop-color="#3186FF"/></linearGradient></defs></g></svg>`
    ),
  },
  {
    id: "grok",
    name: "xAI Grok",
    src: svgDataUrl(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" fill="#ffffff"/><g transform="translate(96,102) scale(0.625)"><path fill-rule="evenodd" clip-rule="evenodd" d="M197.76 315.52l170.197-125.803c8.342-6.186 20.267-3.776 24.256 5.803 20.907 50.539 11.563 111.253-30.08 152.939-41.621 41.685-99.562 50.816-152.512 29.994l-57.834 26.816c82.965 56.768 183.701 42.731 246.656-20.33 49.941-50.006 65.408-118.166 50.944-179.627l.128.149c-20.971-90.282 5.162-126.378 58.666-200.17 1.28-1.75 2.56-3.499 3.819-5.291l-70.421 70.507v-.214l-243.883 245.27m-35.072 30.528c-59.563-56.96-49.28-145.088 1.515-195.926 37.568-37.61 99.136-52.97 152.874-30.4l57.707-26.666a166.554 166.554 0 00-39.019-21.334 191.467 191.467 0 00-208.042 41.942c-54.038 54.101-71.04 137.301-41.856 208.298 21.802 53.056-13.931 90.582-49.92 128.47C23.104 463.915 10.304 477.333 0 491.541l162.56-145.386" fill="#000"/></g></svg>`
    ),
  },
  {
    id: "reddit",
    name: "Reddit Threads",
    src: svgDataUrl(
      `<svg viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg"><rect width="512" height="512" fill="#ff4500"/><g transform="translate(1.249 1.608) scale(1.99024)"><circle cx="200.6" cy="123.7" r="29.9" fill="#ffffff"/><circle cx="55.4" cy="123.7" r="29.9" fill="#ffffff"/><ellipse cx="128.1" cy="149.3" rx="85.3" ry="64" fill="#ffffff"/><circle cx="90" cy="141" r="14" fill="#ff4500"/><circle cx="166" cy="141" r="14" fill="#ff4500"/><path d="M128.1 166.2c-10.4 0-20.3.5-29.5 1.4-1.6.2-2.6 1.8-2 3.2 5.2 12.3 17.3 21 31.5 21s26.3-8.6 31.5-21c.6-1.5-.4-3.1-2-3.2-9.2-.8-19.1-1.4-29.5-1.4z" fill="#172e35"/><circle cx="174.8" cy="55.5" r="21.2" fill="#ffffff"/><path d="M127.8 88c-2.5 0-4.6-1.1-4.6-2.7 0-19 15.4-34.4 34.4-34.4 2.5 0 4.6 2.1 4.6 4.6 0 2.5-2.1 4.6-4.6 4.6-13.9 0-25.2 11.3-25.2 25.2 0 1.7-2.1 2.7-4.6 2.7z" fill="#172e35"/></g></svg>`
    ),
  },
  { id: "perplexity", name: "Perplexity Sonar" },
  { id: "x", name: "X Discussions" },
  { id: "ph", name: "Product Hunt" },
  { id: "hn", name: "Hacker News" },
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
    const rawTarget = domain.trim() || TYPEWRITER_DOMAINS[phraseIndex] || "postiz.com";
    const cleanDomain = normalizeDomainInput(rawTarget);
    router.push(`/audit/${encodeURIComponent(cleanDomain)}`);
  };

  return (
    <div className="mx-auto mt-7 w-full max-w-[440px]">
      {/* Compact solid-white floating domain bar (restored original 440px width & visible https://) */}
      <form
        onSubmit={handleSubmit}
        className="flex w-full items-center gap-1.5 rounded-[12px] bg-white p-1.5 transition-all duration-150"
        style={{
          boxShadow:
            "0 20px 44px -14px rgba(112, 30, 5, 0.32), 0 2px 6px rgba(112, 30, 5, 0.10), inset 0 1px 0 rgba(255, 255, 255, 1)",
        }}
      >
        <label htmlFor="hero-domain-input" className="sr-only">
          Enter your domain
        </label>

        <div className="relative flex min-w-0 flex-1 items-center overflow-hidden py-1 pl-3 pr-2">
          <span
            aria-hidden="true"
            className="mr-1.5 shrink-0 select-none text-[13.5px] font-normal text-black/35"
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
              className="w-full min-w-0 bg-transparent text-[14px] font-normal text-[#141416] placeholder:text-black/30 focus:outline-none"
            />
            {!isFocused && domain.length === 0 && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 flex items-center overflow-hidden whitespace-nowrap text-[14px] font-normal text-black/30"
              >
                <span className="truncate">{typedText}</span>
                <span className="ml-0.5 inline-block h-3.5 w-[1px] shrink-0 animate-pulse bg-black/30" />
              </span>
            )}
          </div>
        </div>

        <div className="shrink-0 text-[13.5px]">
          <HeroPrimaryButton type="submit" />
        </div>
      </form>

      {/* Boxless dissolve-ui AvatarStack + Clean Floating Telemetry Caption (Zero outer box) */}
      <div
        className="mt-4 flex flex-wrap items-center justify-center gap-3 text-[12.5px] font-normal text-white/90"
        style={STACK_VARS}
      >
        <AvatarStack avatars={ENGINE_AVATARS} max={5} size="sm" />
        <span className="text-white/85">
          5 AI engines · 4 live channels · 30s free audit
        </span>
      </div>
    </div>
  );
}
