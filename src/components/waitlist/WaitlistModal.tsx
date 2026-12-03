"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { WaitlistForm } from "./WaitlistForm";

export const OPEN_WAITLIST_EVENT = "open-waitlist";

/* productUrl, when given, is filled into the form's website field */
export function openWaitlist(productUrl?: string) {
  window.dispatchEvent(
    new CustomEvent(OPEN_WAITLIST_EVENT, { detail: { productUrl } })
  );
}

/* One popup for the whole site. It opens from any link to /waitlist, from openWaitlist(), or from ?waitlist=1 */
export function WaitlistModal() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [productUrl, setProductUrl] = useState("");
  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    const show = (event?: Event) => {
      const detail = (event as CustomEvent<{ productUrl?: string }> | undefined)?.detail;
      setProductUrl(detail?.productUrl ?? "");
      setOpen(true);
    };

    /* Capture on window so this runs before the link navigates */
    const onClick = (event: MouseEvent) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey) return;
      const link = (event.target as Element | null)?.closest?.('a[href="/waitlist"]');
      if (!link) return;
      event.preventDefault();
      show();
    };
    const showFromEvent = (event: Event) => show(event);

    window.addEventListener("click", onClick, true);
    window.addEventListener(OPEN_WAITLIST_EVENT, showFromEvent);

    const url = new URL(window.location.href);
    if (url.searchParams.get("waitlist") === "1") {
      show();
      url.searchParams.delete("waitlist");
      window.history.replaceState(null, "", url.pathname + url.search + url.hash);
    }

    return () => {
      window.removeEventListener("click", onClick, true);
      window.removeEventListener(OPEN_WAITLIST_EVENT, showFromEvent);
    };
  }, []);

  useEffect(() => {
    const element = dialog.current;
    if (!open || !element) return;
    if (!element.open) element.showModal();
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);

  if (!open) return null;

  return (
    <dialog
      ref={dialog}
      aria-labelledby="waitlist-title"
      onClose={close}
      onClick={(event) => {
        /* A click on the dialog element itself is a click on the backdrop */
        if (event.target === event.currentTarget) close();
      }}
      className="m-auto max-h-[calc(100dvh-24px)] w-[calc(100%-24px)] max-w-[420px] overflow-y-auto rounded-[20px] bg-[#e4e5e9] p-1 text-[#141416] shadow-[0_30px_70px_-20px_rgba(0,0,0,0.45)] backdrop:bg-black/50 backdrop:backdrop-blur-[3px]"
    >
      <div className="relative rounded-[16px] bg-white p-5 sm:p-7">
        <button
          type="button"
          aria-label="Close"
          onClick={close}
          className="absolute right-3 top-3 grid h-8 w-8 place-items-center rounded-[8px] text-black/45 transition-colors hover:bg-black/[0.05] hover:text-[#141416]"
        >
          <svg viewBox="0 0 20 20" fill="none" className="h-4 w-4" aria-hidden="true">
            <path d="M5 5l10 10M15 5L5 15" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        </button>

        <h2
          id="waitlist-title"
          className="m-0 px-6 text-center text-[22px] font-medium leading-[1.2] tracking-[-0.025em] sm:text-[25px]"
        >
          Join the waitlist
        </h2>
        <p className="mx-auto mb-4 mt-2 max-w-[320px] text-center text-[13px] leading-[1.55] text-black/50">
          CiteMerit is still being built, so accounts are not open yet. Leave
          your details to hear about early access.
        </p>

        <WaitlistForm productUrl={productUrl} />
      </div>
    </dialog>
  );
}
