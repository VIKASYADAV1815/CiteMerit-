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
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="#ffffff"/><g transform="translate(10,10) scale(1.833)" fill="none" stroke="#1b808d" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.5V21.5"/><path d="M12 8.75L5.75 3.5V9.5L12 14.5L18.25 9.5V3.5L12 8.75Z"/><path d="M3.5 9.5H20.5V16.75H16.25V20.5L12 16.75L7.75 20.5V16.75H3.5V9.5Z"/><path d="M7.75 16.75L12 13L16.25 16.75"/></g></svg>`
    ),
  },
  {
    id: "gemini",
    name: "Gemini",
    src: svgDataUrl(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 65 65" fill="none"><rect width="65" height="65" fill="#ffffff"/><g transform="translate(10.5,10.5) scale(0.68)"><mask id="gm" style="mask-type:alpha" maskUnits="userSpaceOnUse" x="0" y="0" width="65" height="65"><path d="M32.447 0c.68 0 1.273.465 1.439 1.125a38.904 38.904 0 001.999 5.905c2.152 5 5.105 9.376 8.854 13.125 3.751 3.75 8.126 6.703 13.125 8.855a38.98 38.98 0 005.906 1.999c.66.166 1.124.758 1.124 1.438 0 .68-.464 1.273-1.125 1.439a38.902 38.902 0 00-5.905 1.999c-5 2.152-9.375 5.105-13.125 8.854-3.749 3.751-6.702 8.126-8.854 13.125a38.973 38.973 0 00-2 5.906 1.485 1.485 0 01-1.438 1.124c-.68 0-1.272-.464-1.438-1.125a38.913 38.913 0 00-2-5.905c-2.151-5-5.103-9.375-8.854-13.125-3.75-3.749-8.125-6.702-13.125-8.854a38.973 38.973 0 00-5.905-2A1.485 1.485 0 010 32.448c0-.68.465-1.272 1.125-1.438a38.903 38.903 0 005.905-2c5-2.151 9.376-5.104 13.125-8.854 3.75-3.749 6.703-8.125 8.855-13.125a38.972 38.972 0 001.999-5.905A1.485 1.485 0 0132.447 0z" fill="#000"/></mask><g mask="url(#gm)"><g filter="url(#gf0)"><path d="M-5.859 50.734c7.498 2.663 16.116-2.33 19.249-11.152 3.133-8.821-.406-18.131-7.904-20.794-7.498-2.663-16.116 2.33-19.25 11.151-3.132 8.822.407 18.132 7.905 20.795z" fill="#FFE432"/></g><g filter="url(#gf1)"><path d="M27.433 21.649c10.3 0 18.651-8.535 18.651-19.062 0-10.528-8.35-19.062-18.651-19.062S8.78-7.94 8.78 2.587c0 10.527 8.35 19.062 18.652 19.062z" fill="#FC413D"/></g><g filter="url(#gf2)"><path d="M20.184 82.608c10.753-.525 18.918-12.244 18.237-26.174-.68-13.93-9.95-24.797-20.703-24.271C6.965 32.689-1.2 44.407-.519 58.337c.681 13.93 9.95 24.797 20.703 24.271z" fill="#00B95C"/></g><g filter="url(#gf3)"><path d="M30.954 74.181c9.014-5.485 11.427-17.976 5.389-27.9-6.038-9.925-18.241-13.524-27.256-8.04-9.015 5.486-11.428 17.977-5.39 27.902 6.04 9.924 18.242 13.523 27.257 8.038z" fill="#00B95C"/></g><g filter="url(#gf4)"><path d="M67.391 42.993c10.132 0 18.346-7.91 18.346-17.666 0-9.757-8.214-17.667-18.346-17.667s-18.346 7.91-18.346 17.667c0 9.757 8.214 17.666 18.346 17.666z" fill="#3186FF"/></g><g filter="url(#gf5)"><path d="M-13.065 40.944c9.33 7.094 22.959 4.869 30.442-4.972 7.483-9.84 5.987-23.569-3.343-30.663C4.704-1.786-8.924.439-16.408 10.28c-7.483 9.84-5.986 23.57 3.343 30.664z" fill="#FBBC04"/></g><g filter="url(#gf6)"><path d="M34.74 51.43c11.135 7.656 25.896 5.524 32.968-4.764 7.073-10.287 3.779-24.832-7.357-32.488C49.215 6.52 34.455 8.654 27.382 18.94c-7.072 10.288-3.779 24.833 7.357 32.49z" fill="#3186FF"/></g><g filter="url(#gf7)"><path d="M31.727 16.104C43.053 5.598 46.94-8.626 40.41-15.666c-6.53-7.04-21.006-4.232-32.332 6.274s-15.214 24.73-8.683 31.77c6.53 7.04 21.006 4.232 32.332-6.274z" fill="#FC413D"/></g></g><defs><filter id="gf0" x="-20" y="13" width="40" height="44" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="2.5"/></filter><filter id="gf1" x="-15" y="-40" width="85" height="86" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="11.9"/></filter><filter id="gf2" x="-21" y="12" width="80" height="91" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="10.1"/></filter><filter id="gf3" x="-20" y="15" width="80" height="82" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="10.1"/></filter><filter id="gf4" x="30" y="-12" width="75" height="74" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="9.6"/></filter><filter id="gf5" x="-39" y="-16" width="78" height="79" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="8.7"/></filter><filter id="gf6" x="8" y="-6" width="79" height="78" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="7.8"/></filter><filter id="gf7" x="-16" y="-31" width="71" height="69" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="5.9"/></filter></defs></g></svg>`
    ),
  },
  {
    id: "x",
    name: "X",
    src: svgDataUrl(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="#141416"/><g transform="translate(15,16.5) scale(0.0664)" fill="#ffffff"><path d="M403.229 0h78.506L310.219 196.04 512 462.799H354.002L230.261 301.007 88.669 462.799h-78.56l183.455-209.683L0 0h161.999l111.856 147.88L403.229 0zm-27.556 415.805h43.505L138.363 44.527h-46.68l283.99 371.278z"/></g></svg>`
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

        <div className="shrink-0 text-[12.5px] sm:text-[13.5px]">
          <HeroPrimaryButton type="submit" />
        </div>
      </form>

      {/* Boxless dissolve-ui AvatarStack + Clean Floating Telemetry Caption (Zero outer box) */}
      <div
        className="mt-4 flex items-center justify-center gap-2.5 whitespace-nowrap text-[11px] sm:gap-3 sm:text-[12.5px] font-normal text-white/90"
        style={STACK_VARS}
      >
        {/* The stack box is as wide as its spread state. The negative margin hides that spare room,
            so the closed row stays centred and hovering spreads the icons leftwards without moving anything.
            Very narrow phones have no room to spread, so it is switched off there. */}
        <div className="-ml-[50px] flex h-7 shrink-0 max-[374px]:pointer-events-none">
          <AvatarStack avatars={ENGINE_AVATARS} max={5} size="sm" spreadGap={4} />
        </div>
        <span className="text-center font-medium text-[#141416] sm:font-normal sm:text-white">
          Early access ·<span className="hidden sm:inline"> 3 AI engines ·</span> Claude{" "}
          <span className="hidden sm:inline">coming </span>soon
        </span>
      </div>
    </div>
  );
}
